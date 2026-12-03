# pg_acces_commun.ps1 -- fonctions de pg_acces.ps1 (NILS ENGINE, mission PG-ACCES, contrat SEC-NE-27 P1 a P20, decision D-112).
# A charger par "dot-sourcing" (. .\pg_acces_commun.ps1). PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import : des fonctions et des constantes seulement.
#
# Regles tenues ici :
#  - les parametres de connexion sont lus au chemin constant ci-dessous (sous-dossier pg du dossier restreint) ; aucun parametre ne permet d'en donner un autre
#    (les points d'entree de test sont des parametres de FONCTION, reserves a -ModeTest, absents du script pg_acces.ps1) ;
#  - psql est lance par le chemin de la politique, avec un environnement reconstruit (variables PG* et PSQL* heritees retirees) ;
#  - toute operation porte une garde (marqueur de recette, identite, attributs du role) dans la MEME transaction, avant le contenu ;
#  - aucun texte secret (hote, reference, utilisateur suffixe, mot de passe) ne sort : tout texte affiche ou journalise passe par Hide-PgSecrets ;
#  - le choix du role d'apres -Agent est declaratif : QUALYS en lecture seulement est une REGLE DE MANDAT, pas une isolation technique.

$script:DepotRacine = [System.IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$script:Utf8 = New-Object System.Text.UTF8Encoding($false)
$script:Expurge = '[expurg' + [string][char]0x00E9 + ']'

# P2 : chemins constants (sous-dossier pg du dossier restreint de C:\NILS).
$script:DossierRestreint = 'C:\NILS\restreint'
$script:DossierPgOfficiel = 'C:\NILS\restreint\pg'
$script:NomFichierService = 'pg_service.conf'
$script:NomFichierPgpass = 'pgpass.conf'
$script:NomFichierCa = 'supabase_ca.crt'
$script:NomFichierPolitique = 'politique_pg_acces.json'
$script:NomJournal = 'pg_acces_journal.jsonl'
$script:NomVerrou = 'pg_acces.lock'
$script:ReferenceAutorises = 'outils/pg_acces/autorises.json'
$script:PrefixeBinairesPg = 'C:\Program Files\PostgreSQL\'

# P1, P5 : listes fermees.
$script:Agents = @('POSEIDON', 'QUALYS')
$script:Operations = @('verifier', 'verifier_ecriture', 'lire', 'executer', 'synthetique')
$script:OperationsQualys = @('verifier', 'lire')
$script:RoleDeOperation = @{ 'verifier' = 'lecture'; 'verifier_ecriture' = 'ecriture'; 'lire' = 'lecture'; 'executer' = 'ecriture'; 'synthetique' = 'ecriture' }
$script:Cibles = @('EOS', 'FANZONE')
$script:NomsRoles = @{ 'lecture' = 'nils_poseidon_lecture'; 'ecriture' = 'nils_poseidon_ecriture' }
$script:VersionPsqlMin = 16
$script:TypesFichier = @('migration', 'retour', 'controle', 'synthetique')
$script:ClesServiceAdmises = @('host', 'port', 'dbname', 'user', 'sslmode', 'sslrootcert')

# P10 : mots et constructions refuses dans tout texte SQL (commentaires compris : un faux positif est acceptable).
# set_config et SET TRANSACTION sont un ajout prudent de DEVOS, documente dans le rapport. SET en tete d'instruction : C2 de SEC-NE-27b.
# Dans ces motifs, chaque \s+ ou \s* est elargi (ConvertTo-PgMotifTolerant) a une suite d'espaces ET de commentaires SQL (B-1 de QUAL-PG) :
# PostgreSQL lit un commentaire comme un espace, donc PREPARE/**/TRANSACTION est la meme construction que PREPARE TRANSACTION.
# Lev = $true : motif leve pour executer d'un fichier liste (C5), remplace par la regle du residu de niveau superieur (Test-PgResidu).
$script:MotifsP10 = @(
    @{ L = 'BEGIN'; M = '\bBEGIN\b'; Lev = $true }
    @{ L = 'START TRANSACTION'; M = '\bSTART\s+TRANSACTION\b' }
    @{ L = 'COMMIT'; M = '\bCOMMIT\b' }
    @{ L = 'END'; M = '\bEND\b'; Lev = $true }
    @{ L = 'ROLLBACK'; M = '\bROLLBACK\b' }
    @{ L = 'ABORT'; M = '\bABORT\b' }
    @{ L = 'PREPARE TRANSACTION'; M = '\bPREPARE\s+TRANSACTION\b' }
    @{ L = 'CONCURRENTLY'; M = '\bCONCURRENTLY\b' }
    @{ L = 'VACUUM'; M = '\bVACUUM\b' }
    @{ L = 'SET ROLE'; M = '\bSET\s+(?:(?:LOCAL|SESSION)\s+)?ROLE\b' }
    @{ L = 'SET SESSION AUTHORIZATION'; M = '\bSESSION\s+AUTHORIZATION\b' }
    @{ L = 'RESET'; M = '\bRESET\b' }
    @{ L = 'LISTEN'; M = '\bLISTEN\b' }
    @{ L = 'NOTIFY'; M = '\bNOTIFY\b' }
    @{ L = 'dblink'; M = 'dblink' }
    @{ L = 'lo_import'; M = 'lo_import' }
    @{ L = 'lo_export'; M = 'lo_export' }
    @{ L = 'set_config'; M = '\bset_config\b' }
    @{ L = 'SET TRANSACTION'; M = '\bSET\s+(?:(?:LOCAL|SESSION)\s+)?TRANSACTION\b' }
    @{ L = 'SET (instruction)'; M = '(?:^|;)\s*SET\b' }
)
$script:MotifsP10Tol = $null
# P13 : mots refuses pour l'operation synthetique (controle statique ; la vraie borne, ce sont les droits du role, R6).
# DO n'est refuse que s'il n'est pas suivi de NOTHING ou UPDATE : ON CONFLICT DO NOTHING / DO UPDATE est un DML ordinaire (N3 de SEC-NE-27b) ;
# la commande DO exige un texte entre guillemets ou $..$ apres le mot, jamais NOTHING ni UPDATE.
$script:MotifP13 = '\b(CREATE|ALTER|DROP|GRANT|REVOKE|TRUNCATE|COPY|DO(?!\s+(?:NOTHING|UPDATE)\b)|CALL|SECURITY|OWNER|EXECUTE)\b'
$script:DelaiRegexMs = 5000

# P7 G4 : roles dont le role de travail ne doit pas etre membre, relations et fonctions sans privilege.
$script:RolesInterdits = @('postgres', 'service_role', 'supabase_admin', 'authenticator', 'anon', 'authenticated', 'pg_read_all_data', 'pg_write_all_data', 'pg_read_server_files', 'pg_write_server_files', 'pg_execute_server_program')
$script:RelationsInterdites = @('auth.users', 'auth.identities', 'auth.sessions', 'storage.objects', 'vault.decrypted_secrets')

# PG-DIAG : listes du diagnostic G4 (memes objets que la garde, ou ils sont ecrits en toutes lettres ; un test compare les deux textes).
$script:ObjetsConfiguration = @('public.nils_environnement_recette', 'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs')
$script:FonctionsInterdites = @('net.http_post', 'cron.schedule')
$script:AttributsInterdits = @('rolsuper', 'rolbypassrls', 'rolcreaterole', 'rolcreatedb', 'rolreplication')
$script:ControlesG4 = @('ATTRIBUT', 'APPARTENANCE', 'RELATION', 'EXECUTE', 'CONFIG', 'CREATE', 'USAGE')
# A-1 (D-162, SEC-KRIS07 A) : schemas des deux fonctions interdites, et seules operations ou le droit EXECUTE ouvert a PUBLIC est tolere.
# executer et synthetique ne sont PAS dans la liste : ils gardent la garde stricte (SEC-KRIS07 A, condition 3).
$script:SchemasFonctions = @('net', 'cron')
$script:OperationsToleranceA1 = @('verifier', 'verifier_ecriture', 'lire')
# A-1 : condition de refus d'une fonction interdite p (pg_proc), quand la tolerance s'applique. Texte unique, repris par la garde et par le diagnostic.
# Refus si EXECUTE est atteignable (par le role ou par un role qu'il peut prendre par SET ROLE : pg_has_role MEMBER) ET que l'une de ces conditions tient :
# un role atteignable a USAGE sur net ou cron ; PUBLIC ne porte pas EXECUTE ; EXECUTE est accorde a un role atteignable ; le proprietaire est atteignable.
# Tout est teste par OID : aucun nom n'est resolu, aucun USAGE n'est requis du role.
$script:ConditionExecuteA1 = @'
(pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE')
         OR EXISTS (SELECT 1 FROM pg_catalog.pg_roles r
                    WHERE pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER')
                      AND pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')))
    AND (EXISTS (SELECT 1 FROM pg_catalog.pg_roles r CROSS JOIN pg_catalog.pg_namespace s
                 WHERE s.nspname IN ('net', 'cron')
                   AND pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER')
                   AND pg_catalog.has_schema_privilege(r.oid, s.oid, 'USAGE'))
      OR NOT EXISTS (SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
                     WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE')
      OR EXISTS (SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
                 JOIN pg_catalog.pg_roles g ON g.oid = a.grantee
                 WHERE a.privilege_type = 'EXECUTE' AND pg_catalog.pg_has_role(current_user, g.oid, 'MEMBER'))
      OR pg_catalog.pg_has_role(current_user, p.proowner, 'MEMBER'))
'@
$script:OriginesG4 = @('direct', 'public', 'appartenance', 'indetermine', 'attribut')
$script:LibellesG4 = @{
    'ATTRIBUT' = 'attribut de role interdit'
    'APPARTENANCE' = 'appartenance a un role interdit'
    'RELATION' = 'privilege sur une relation sensible'
    'EXECUTE' = 'EXECUTE sur une fonction interdite'
    'USAGE' = 'USAGE atteignable sur le schema d une fonction interdite'
    'CONFIG' = 'ecriture possible sur un objet de configuration'
    'CREATE' = 'CREATE hors des schemas prevus'
    'NONEVALUABLE' = 'sous-controle non evaluable, compte comme un echec'
    'TRONQUE' = 'liste tronquee, entrees supplementaires non affichees'
    'ILLISIBLE' = 'entree de diagnostic non reconnue, non restituee'
}
$script:MaxEntreesG4 = 80

$script:MessagesGarde = @{
    'G1' = 'le marqueur de recette est absent, vide ou illisible par ce role : le projet n est pas reconnu comme recette.'
    'G2' = 'l utilisateur connecte n est pas le role attendu.'
    'G3' = 'l identite du projet ne correspond pas a la cible demandee ou ne peut pas etre verifiee par ce role.'
    'G4' = 'le role a des attributs, des appartenances ou des privileges interdits.'
}

$script:Ctx = $null

# ---------------------------------------------------------------- utilitaires

function Get-PgProp {
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    if ($Objet -is [System.Collections.IDictionary]) { if ($Objet.Contains($Nom)) { return $Objet[$Nom] } else { return $null } }
    $p = $Objet.PSObject.Properties[$Nom]
    if ($null -eq $p) { return $null }
    return $p.Value
}

function Get-PgNoms {
    param($Objet)
    if ($null -eq $Objet) { return @() }
    if ($Objet -is [System.Collections.IDictionary]) { return @($Objet.Keys | ForEach-Object { [string]$_ }) }
    return @($Objet.PSObject.Properties | ForEach-Object { $_.Name })
}

function Test-PgObjet {
    param($V)
    return (($null -ne $V) -and ($V -isnot [string]) -and ($V -isnot [System.Array]) -and ($V -isnot [ValueType]) -and (($V -is [System.Collections.IDictionary]) -or ($V -is [System.Management.Automation.PSCustomObject])))
}

function Test-PgSousDossier {
    param([string]$Chemin, [string]$Dossier)
    $c = [System.IO.Path]::GetFullPath($Chemin).TrimEnd('\') + '\'
    $d = [System.IO.Path]::GetFullPath($Dossier).TrimEnd('\') + '\'
    return $c.StartsWith($d, [System.StringComparison]::OrdinalIgnoreCase)
}

function Get-PgSha256Octets {
    param([byte[]]$Octets)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($Octets) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower())
}

function Get-PgSha256Texte {
    param([string]$Texte)
    return (Get-PgSha256Octets -Octets $script:Utf8.GetBytes($Texte))
}

function New-PgNonce {
    # C6 : 16 octets d'un generateur cryptographique, en hexadecimal (32 caracteres).
    $b = New-Object byte[] 16
    $g = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $g.GetBytes($b) } finally { $g.Dispose() }
    return (([System.BitConverter]::ToString($b) -replace '-', '').ToLower())
}

function Stop-PgRefus {
    # Refus de politique ou de garde : code de sortie 2 (P17).
    param([string]$Code, [string]$Message)
    $e = New-Object System.Exception($Code + ' : ' + $Message)
    $e.Data['pg_type'] = 'refus'
    $e.Data['pg_code'] = $Code
    $e.Data['pg_msg'] = $Message
    throw $e
}

function Stop-PgTech {
    # Erreur technique : code de sortie 1 (P17).
    param([string]$Message)
    $e = New-Object System.Exception($Message)
    $e.Data['pg_type'] = 'tech'
    $e.Data['pg_code'] = 'technique'
    $e.Data['pg_msg'] = $Message
    throw $e
}

# ---------------------------------------------------------------- expurgation (P15)

function Hide-PgSecrets {
    # P15 : remplace par [expurge] les hotes, references, utilisateurs suffixes et mots de passe lus dans les fichiers de connexion,
    # tout motif *.supabase.co / *.supabase.com, les adresses IPv4 et IPv6.
    param([string]$Texte)
    $t = [string]$Texte
    if ($null -ne $script:Ctx) {
        $liste = @($script:Ctx.Secrets | Where-Object { $_ -and ([string]$_).Length -ge 4 } | Sort-Object -Property @{ Expression = { ([string]$_).Length }; Descending = $true })
        # E-3 : insensible a la casse (un hote affiche en majuscules est aussi masque).
        $opt = [System.Text.RegularExpressions.RegexOptions]::IgnoreCase -bor [System.Text.RegularExpressions.RegexOptions]::CultureInvariant
        foreach ($s in $liste) { $t = [regex]::Replace($t, [regex]::Escape([string]$s), $script:Expurge, $opt) }
    }
    $t = [regex]::Replace($t, '(?i)[a-z0-9._-]*\bsupabase\.(?:co|com)\b', $script:Expurge)
    $t = [regex]::Replace($t, '(?<![0-9.])(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?![0-9])', $script:Expurge)
    $ipv6 = '(?i)(?<![0-9a-f:])(?:(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}|(?:[0-9a-f]{1,4}:){1,7}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?|::[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})(?![0-9a-f:])'
    $t = [regex]::Replace($t, $ipv6, $script:Expurge)
    return $t
}

function Write-PgLigne {
    param([string]$Texte)
    if ($null -ne $script:Ctx) { [void]$script:Ctx.Sortie.Add((Hide-PgSecrets -Texte $Texte)) }
}

# ---------------------------------------------------------------- chemins et politique (P2)

function Resolve-PgRacine {
    # Hors -ModeTest : chemin constant, aucun parametre. En -ModeTest : racine injectee, jamais le dossier restreint officiel ni le depot.
    param([string]$RacineTest, [switch]$ModeTest)
    if (-not $ModeTest) {
        if ($RacineTest) { Stop-PgRefus 'P2' 'aucun parametre de chemin hors -ModeTest.' }
        return $script:DossierPgOfficiel
    }
    if (-not $RacineTest) { Stop-PgRefus 'P2' 'en -ModeTest, -RacineTest est obligatoire (dossier de test fictif).' }
    $plein = [System.IO.Path]::GetFullPath($RacineTest)
    if (Test-PgSousDossier -Chemin $plein -Dossier $script:DossierRestreint) { Stop-PgRefus 'P2' 'en -ModeTest, le dossier restreint officiel est refuse.' }
    if (Test-PgSousDossier -Chemin $plein -Dossier $script:DepotRacine) { Stop-PgRefus 'P2' 'en -ModeTest, la racine de test doit etre hors du depot.' }
    return $plein
}

function Test-PgNomObjet {
    param($S)
    return (($S -is [string]) -and ($S -cmatch '^[a-z_][a-z0-9_]{0,62}\.[a-z_][a-z0-9_]{0,62}$'))
}

function Get-PgEntier {
    param($V, [int]$Min, [int]$Max, [string]$Nom)
    if (($V -is [bool]) -or (($V -isnot [int]) -and ($V -isnot [long]))) { Stop-PgTech ('politique invalide : ' + $Nom + '.') }
    $n = [int]$V
    if ($n -lt $Min -or $n -gt $Max) { Stop-PgTech ('politique invalide : ' + $Nom + ' hors bornes.') }
    return $n
}

function Read-PgPolitique {
    # Politique copiee par Kris (rien de secret). Toute valeur est validee avant usage : ces valeurs sont inserees dans le SQL de garde.
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgTech 'politique absente (copie par Kris requise).' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 65536) { Stop-PgTech 'politique trop longue.' }
    try { $o = [System.IO.File]::ReadAllText($Fichier, $script:Utf8) | ConvertFrom-Json } catch { Stop-PgTech 'politique illisible (JSON invalide).' }
    if (-not (Test-PgObjet $o)) { Stop-PgTech 'politique invalide.' }
    $psql = Get-PgProp $o 'psql_chemin'
    if ($psql -isnot [string] -or $psql -cnotmatch '^[A-Za-z]:\\[^"<>|*?]+\\psql\.exe$' -or $psql.Contains('..')) { Stop-PgRefus 'P4' 'politique : le chemin de psql doit etre un chemin absolu vers psql.exe.' }
    if (-not (Test-PgSousDossier -Chemin $psql -Dossier $script:PrefixeBinairesPg)) { Stop-PgRefus 'P4' 'politique : psql doit se trouver sous C:\Program Files\PostgreSQL.' }
    $services = @{}
    $identite = @{}
    foreach ($c in $script:Cibles) {
        $sc = Get-PgProp (Get-PgProp $o 'services') $c
        if (-not (Test-PgObjet $sc)) { Stop-PgTech ('politique invalide : services de ' + $c + '.') }
        $services[$c] = @{}
        foreach ($r in @('lecture', 'ecriture')) {
            $e = Get-PgProp $sc $r
            $nom = Get-PgProp $e 'service'
            $role = Get-PgProp $e 'role'
            if ($nom -isnot [string] -or $nom -cnotmatch '^[a-z0-9_]{1,40}$') { Stop-PgTech ('politique invalide : nom de service ' + $c + '/' + $r + '.') }
            if ($role -cne $script:NomsRoles[$r]) { Stop-PgTech ('politique invalide : role attendu ' + $c + '/' + $r + '.') }
            $services[$c][$r] = @{ Service = $nom; Role = $role }
        }
        $id = Get-PgProp (Get-PgProp $o 'identite') $c
        $pre = Get-PgProp $id 'present'
        $abs = Get-PgProp $id 'absent'
        if (-not (Test-PgNomObjet $pre) -or -not (Test-PgNomObjet $abs) -or $pre -ceq $abs) { Stop-PgTech ('politique invalide : objets d identite de ' + $c + '.') }
        $identite[$c] = @{ Present = $pre; Absent = $abs }
    }
    # C3 : schemas ou le role d'ecriture peut CREER (liste validee ; inseree dans la garde G4). Le role de lecture n'en a aucun.
    $crea = @{}
    foreach ($c in $script:Cibles) {
        # La valeur est lue directement : un retour de fonction deroulerait un tableau d'un seul element en chaine.
        $cObj = Get-PgProp $o 'creation'
        $cProp = $null
        if (Test-PgObjet $cObj) { $cProp = $cObj.PSObject.Properties[$c] }
        $l = $null
        if ($null -ne $cProp) { $l = $cProp.Value }
        if ($l -isnot [System.Array] -or @($l).Count -gt 10) { Stop-PgTech ('politique invalide : schemas de creation de ' + $c + '.') }
        $noms = @()
        foreach ($n in @($l)) {
            if ($n -isnot [string] -or $n -cnotmatch '^[a-z_][a-z0-9_]{0,62}$' -or $noms -ccontains $n) { Stop-PgTech ('politique invalide : nom de schema de creation de ' + $c + '.') }
            $noms += $n
        }
        $crea[$c] = $noms
    }
    $d = Get-PgProp $o 'delais'
    $delais = @{
        Statement = (Get-PgEntier (Get-PgProp $d 'statement_timeout_s') 1 600 'statement_timeout_s')
        Lock = (Get-PgEntier (Get-PgProp $d 'lock_timeout_s') 1 600 'lock_timeout_s')
        Idle = (Get-PgEntier (Get-PgProp $d 'idle_in_transaction_s') 1 600 'idle_in_transaction_s')
        Executer = (Get-PgEntier (Get-PgProp $d 'executer_statement_timeout_s') 1 900 'executer_statement_timeout_s')
    }
    $pl = Get-PgProp $o 'plafond_sortie'
    $plafond = @{
        Lignes = (Get-PgEntier (Get-PgProp $pl 'lignes') 1 100000 'plafond lignes')
        Octets = (Get-PgEntier (Get-PgProp $pl 'octets') 1024 10485760 'plafond octets')
    }
    $tls = Get-PgProp $o 'tls_degrade'
    if ($tls -isnot [bool]) { Stop-PgTech 'politique invalide : tls_degrade (booleen attendu).' }
    $dj = Get-PgProp $o 'dossier_journal'
    if ($dj -isnot [string] -or $dj -cnotmatch '^[A-Za-z]:[\\/]') { Stop-PgTech 'politique invalide : dossier du journal (chemin absolu attendu).' }
    $djp = [System.IO.Path]::GetFullPath($dj)
    if (Test-PgSousDossier -Chemin $djp -Dossier $script:DepotRacine) { Stop-PgTech 'politique invalide : le journal ne doit pas etre dans le depot.' }
    if (Test-PgSousDossier -Chemin $djp -Dossier $script:DossierRestreint) { Stop-PgTech 'politique invalide : le journal ne doit pas etre dans le dossier restreint.' }
    return @{ Psql = $psql; Services = $services; Identite = $identite; Creation = $crea; Delais = $delais; Plafond = $plafond; TlsDegrade = $tls; DossierJournal = $djp }
}

function Read-PgServices {
    # Fichier de service : sections [nom] et lignes cle=valeur. Seules les cles de $script:ClesServiceAdmises sont admises (aucune option cachee).
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgTech 'fichier de service absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 65536) { Stop-PgTech 'fichier de service trop long.' }
    $res = @{}
    $courant = $null
    foreach ($l in ([System.IO.File]::ReadAllText($Fichier, $script:Utf8) -split "\r?\n")) {
        $t = $l.Trim().TrimStart([char]0xFEFF).Trim()
        if (-not $t -or $t.StartsWith('#')) { continue }
        $m = [regex]::Match($t, '^\[([A-Za-z0-9_]{1,40})\]$')
        if ($m.Success) { $courant = $m.Groups[1].Value; if (-not $res.ContainsKey($courant)) { $res[$courant] = @{} }; continue }
        $i = $t.IndexOf('=')
        if ($null -eq $courant -or $i -lt 1) { Stop-PgRefus 'P2' 'fichier de service illisible.' }
        $k = $t.Substring(0, $i).Trim()
        $v = $t.Substring($i + 1).Trim()
        if ($script:ClesServiceAdmises -cnotcontains $k) { Stop-PgRefus 'P2' ('fichier de service : cle non admise (' + $k + ').') }
        $res[$courant][$k] = $v
    }
    return $res
}

function Read-PgPgpassMots {
    # Rend la liste des mots de passe du fichier pgpass (pour l'expurgation seulement). Format hote:port:base:utilisateur:mot_de_passe.
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgTech 'fichier de mots de passe absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 65536) { Stop-PgTech 'fichier de mots de passe trop long.' }
    $mots = @()
    foreach ($l in ([System.IO.File]::ReadAllText($Fichier, $script:Utf8) -split "\r?\n")) {
        $t = $l.Trim().TrimStart([char]0xFEFF).Trim()
        if (-not $t -or $t.StartsWith('#')) { continue }
        $p = $t.Split([char[]]@(':'), 5)
        if ($p.Count -ne 5) { Stop-PgTech 'fichier de mots de passe illisible.' }
        $mots += $p[4]
    }
    return $mots
}

function Get-PgService {
    # P2, P6 : controle du service de (cible, role) ; alimente la liste d'expurgation (P15) ; rend @{ Service; Reserve }.
    param([string]$Racine, [string]$Cible, [string]$Role, $Pol)
    $nom = $Pol.Services[$Cible][$Role].Service
    $attendu = $Pol.Services[$Cible][$Role].Role
    $tous = Read-PgServices -Fichier (Join-Path $Racine $script:NomFichierService)
    $mots = Read-PgPgpassMots -Fichier (Join-Path $Racine $script:NomFichierPgpass)
    # Tout ce que contiennent les fichiers de connexion est secret, meme pour un service non utilise.
    foreach ($n in $tous.Keys) {
        $s = $tous[$n]
        foreach ($k in @('host', 'user')) { if ($s.ContainsKey($k)) { $script:Ctx.Secrets += $s[$k] } }
        if ($s.ContainsKey('user') -and $s['user'].Contains('.')) { $script:Ctx.Secrets += $s['user'].Substring($s['user'].IndexOf('.') + 1) }
    }
    foreach ($m in $mots) { $script:Ctx.Secrets += $m }
    if (-not $tous.ContainsKey($nom)) { Stop-PgRefus 'P2' ('service absent du fichier de service : ' + $nom + '.') }
    $s = $tous[$nom]
    foreach ($k in @('host', 'port', 'dbname', 'user', 'sslmode')) { if (-not $s.ContainsKey($k) -or -not $s[$k]) { Stop-PgRefus 'P2' ('service ' + $nom + ' : champ manquant (' + $k + ').') } }
    if ($s['host'] -cnotmatch '^[A-Za-z0-9.-]{3,253}$' -or $s['port'] -cnotmatch '^[0-9]{1,5}$' -or $s['dbname'] -cnotmatch '^[A-Za-z0-9_]{1,63}$') { Stop-PgRefus 'P2' ('service ' + $nom + ' : valeur invalide.') }
    if ($s['user'] -cne $attendu -and -not $s['user'].StartsWith($attendu + '.', [System.StringComparison]::Ordinal)) { Stop-PgRefus 'P2' ('service ' + $nom + ' : l utilisateur ne correspond pas au role attendu.') }
    $reserve = $null
    if ($s['sslmode'] -ceq 'verify-full') {
        $ca = Join-Path $Racine $script:NomFichierCa
        if (-not $s.ContainsKey('sslrootcert') -or -not $s['sslrootcert']) { Stop-PgRefus 'P6' ('service ' + $nom + ' : sslrootcert manquant avec sslmode=verify-full.') }
        if ($s['sslrootcert'] -ine $ca) { Stop-PgRefus 'P6' ('service ' + $nom + ' : sslrootcert doit designer le certificat du dossier de connexion.') }
        if (-not (Test-Path -LiteralPath $ca -PathType Leaf)) { Stop-PgRefus 'P6' 'certificat d autorite absent.' }
    } elseif ($s['sslmode'] -ceq 'require' -and $Pol.TlsDegrade) {
        $reserve = 'tls_degrade'
    } else {
        Stop-PgRefus 'P6' ('service ' + $nom + ' : sslmode=verify-full exige (require seulement si la politique marque tls_degrade).')
    }
    return @{ Service = $nom; Reserve = $reserve }
}

# ---------------------------------------------------------------- environnement et psql (P3, P4)

function Get-PgEnvironnement {
    # P3 : copie de l'environnement du processus SANS aucune variable PG* ni PSQL*, puis seulement les cinq variables fixes.
    param([string]$Racine)
    $env2 = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::OrdinalIgnoreCase)
    $parent = [System.Environment]::GetEnvironmentVariables()
    foreach ($k in $parent.Keys) {
        $nom = [string]$k
        if ($nom -match '^(?i)(PG|PSQL)') { continue }
        $env2[$nom] = [string]$parent[$k]
    }
    $env2['PGSERVICEFILE'] = (Join-Path $Racine $script:NomFichierService)
    $env2['PGPASSFILE'] = (Join-Path $Racine $script:NomFichierPgpass)
    $env2['PGREQUIREAUTH'] = 'scram-sha-256'
    $env2['PGCONNECT_TIMEOUT'] = '15'
    $env2['PGAPPNAME'] = 'nils_pg_acces'
    return $env2
}

function Invoke-PgPsqlReel {
    # Seul endroit qui lance psql (et donc qui touche le reseau). Jamais appele en test. $Req : Exe, Args, Env, Stdin (octets), TimeoutMs.
    param($Req)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $Req.Exe
    $psi.Arguments = $Req.Args
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.StandardOutputEncoding = $script:Utf8
    $psi.StandardErrorEncoding = $script:Utf8
    $psi.EnvironmentVariables.Clear()
    foreach ($k in $Req.Env.Keys) { $psi.EnvironmentVariables[[string]$k] = [string]$Req.Env[$k] }
    $p = [System.Diagnostics.Process]::Start($psi)
    $tOut = $p.StandardOutput.ReadToEndAsync()
    $tErr = $p.StandardError.ReadToEndAsync()
    try {
        if ($null -ne $Req.Stdin -and $Req.Stdin.Length -gt 0) { $p.StandardInput.BaseStream.Write($Req.Stdin, 0, $Req.Stdin.Length); $p.StandardInput.BaseStream.Flush() }
    } catch { }
    try { $p.StandardInput.Close() } catch { }
    if (-not $p.WaitForExit([int]$Req.TimeoutMs)) {
        try { $p.Kill() } catch { }
        [void]$p.WaitForExit(5000)
        return @{ Code = -1; Out = ''; Err = ''; Timeout = $true }
    }
    [void]$tOut.Wait(10000)
    [void]$tErr.Wait(10000)
    return @{ Code = [int]$p.ExitCode; Out = [string]$tOut.Result; Err = [string]$tErr.Result; Timeout = $false }
}

function Get-PgVersionPsql {
    param([string]$Texte)
    $m = [regex]::Match([string]$Texte, 'PostgreSQL\)\s+([0-9]+)')
    if (-not $m.Success) { return -1 }
    return [int]$m.Groups[1].Value
}

# ---------------------------------------------------------------- garde de recette (P7, P8)

function New-PgGarde {
    # P7 : bloc DO execute dans la meme transaction, avant le contenu. Toutes les valeurs inserees ont ete validees (roles fixes, objets ^schema.nom$).
    # ACCES-C4 (OPS-01P) : PostgreSQL leve "permission denied for schema" quand un nom qualifie est resolu (to_regclass, has_*_privilege par nom)
    # sans USAGE sur le schema. En G4, les relations sont donc retrouvees dans le catalogue (pg_class, pg_namespace) et les privileges testes par OID :
    # aucun USAGE requis, et un privilege detenu sans USAGE est vu (refus). En G1 et G3, l'absence d'USAGE sur le schema d'un objet d'identite
    # (ou du droit SELECT sur le marqueur) est testee d'abord et rend un refus G1 ou G3 au lieu d'une erreur technique : memes cas bloques.
    # Les tests prealables sont des instructions IF distinctes : PostgreSQL ne garantit pas l'ordre d'evaluation des operandes d'un AND ou d'un OR.
    # A-1 : -ToleranceA1 absent, la garde stricte (tout EXECUTE du role refuse) ; present, la condition $script:ConditionExecuteA1, non evaluable = refus.
    param([string]$Role, [string]$IdPresent, [string]$IdAbsent, [string[]]$Creation = @(), [switch]$ToleranceA1)
    $roles =($script:RolesInterdits | ForEach-Object { "'" + $_ + "'" }) -join ', '
    $rels = ($script:RelationsInterdites | ForEach-Object { "'" + $_ + "'" }) -join ', '
    $g = @'
DO $nils_garde$
DECLARE
  v_n bigint;
  v_r pg_catalog.pg_roles%ROWTYPE;
  v_obj text;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n
             WHERE n.nspname = 'public' AND NOT pg_catalog.has_schema_privilege(current_user, n.oid, 'USAGE')) THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : pas de droit USAGE sur le schema du marqueur de recette';
  END IF;
  IF pg_catalog.to_regclass('public.nils_environnement_recette') IS NULL THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : marqueur de recette absent';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
             WHERE n.nspname = 'public' AND c.relname = 'nils_environnement_recette'
               AND NOT pg_catalog.has_any_column_privilege(current_user, c.oid, 'SELECT')) THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : marqueur de recette illisible (aucun droit SELECT)';
  END IF;
  EXECUTE 'SELECT pg_catalog.count(*) FROM public.nils_environnement_recette' INTO v_n;
  IF v_n = 0 THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : marqueur de recette vide';
  END IF;
  IF current_user::text <> '{ROLE}' THEN
    RAISE EXCEPTION 'NILS_GARDE_G2 : utilisateur connecte different du role attendu';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n
             WHERE n.nspname IN (pg_catalog.split_part('{ID_PRESENT}', '.', 1), pg_catalog.split_part('{ID_ABSENT}', '.', 1))
               AND NOT pg_catalog.has_schema_privilege(current_user, n.oid, 'USAGE')) THEN
    RAISE EXCEPTION 'NILS_GARDE_G3 : pas de droit USAGE sur un schema d identite, identite non verifiable';
  END IF;
  IF pg_catalog.to_regclass('{ID_PRESENT}') IS NULL OR pg_catalog.to_regclass('{ID_ABSENT}') IS NOT NULL THEN
    RAISE EXCEPTION 'NILS_GARDE_G3 : identite du projet differente de la cible';
  END IF;
  SELECT * INTO v_r FROM pg_catalog.pg_roles WHERE rolname = current_user;
  IF NOT FOUND OR v_r.rolsuper OR v_r.rolbypassrls OR v_r.rolcreaterole OR v_r.rolcreatedb OR v_r.rolreplication THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : attributs du role interdits';
  END IF;
  FOREACH v_obj IN ARRAY ARRAY[{ROLES}]::text[] LOOP
    IF pg_catalog.to_regrole(v_obj) IS NOT NULL THEN
      IF pg_catalog.pg_has_role(current_user, v_obj, 'MEMBER') THEN
        RAISE EXCEPTION 'NILS_GARDE_G4 : appartenance interdite';
      END IF;
    END IF;
  END LOOP;
  FOREACH v_obj IN ARRAY ARRAY[{RELATIONS}]::text[] LOOP
    IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
               WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2)
                 AND (pg_catalog.has_table_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
                   OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,REFERENCES'))) THEN
      RAISE EXCEPTION 'NILS_GARDE_G4 : privilege interdit sur une relation sensible';
    END IF;
  END LOOP;
{EXECUTE}
  FOREACH v_obj IN ARRAY ARRAY['public.nils_environnement_recette', 'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs']::text[] LOOP
    IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
               WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2)
                 AND (pg_catalog.has_table_privilege(current_user, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
                   OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'INSERT,UPDATE,REFERENCES'))) THEN
      RAISE EXCEPTION 'NILS_GARDE_G4 : ecriture possible sur un objet de configuration';
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n
             WHERE pg_catalog.has_schema_privilege(current_user, n.oid, 'CREATE')
               AND n.nspname <> ALL (ARRAY[{CREATION}]::text[])) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : CREATE hors des schemas prevus';
  END IF;
END
$nils_garde$;
'@
    # Noms de schemas de creation : valides par Read-PgPolitique (^[a-z_][a-z0-9_]{0,62}$) ; revalides ici avant insertion.
    foreach ($n in @($Creation)) { if ($n -cnotmatch '^[a-z_][a-z0-9_]{0,62}$') { Stop-PgTech 'garde : nom de schema de creation invalide.' } }
    $crea = (@($Creation) | ForEach-Object { "'" + $_ + "'" }) -join ', '
    if ($ToleranceA1) {
        $execute = @'
  DECLARE
    v_bloque boolean := true;
  BEGIN
    BEGIN
      v_bloque := EXISTS (
        SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
        WHERE ((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule'))
          AND {CONDITION}
      );
    EXCEPTION WHEN OTHERS THEN
      v_bloque := true;
    END;
    IF v_bloque IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'NILS_GARDE_G4 : EXECUTE atteignable sur net.http_post ou cron.schedule, ou controle non evaluable';
    END IF;
  END;
'@
        $execute = $execute.Replace('{CONDITION}', $script:ConditionExecuteA1)
    } else {
        $execute = @'
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE ((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule'))
      AND pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE')
  ) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : EXECUTE interdit (net.http_post ou cron.schedule)';
  END IF;
'@
    }
    $g = $g.Replace('{EXECUTE}', $execute.TrimEnd("`r", "`n"))
    return $g.Replace('{ROLE}', $Role).Replace('{ID_PRESENT}', $IdPresent).Replace('{ID_ABSENT}', $IdAbsent).Replace('{ROLES}', $roles).Replace('{RELATIONS}', $rels).Replace('{CREATION}', $crea)
}

# ---------------------------------------------------------------- diagnostic G4 (PG-DIAG, D-117)

function New-PgDiagObjets {
    # Fragment de New-PgDiagG4 : relations (sensibles ou de configuration). Meme condition de detection que la garde, privileges testes par OID.
    # L'origine vient des ACL du catalogue (table et colonnes) : aucun USAGE requis.
    param([string]$Controle, [string[]]$Objets, [string]$PrivTable, [string]$PrivColonne)
    $bloc = @'
  FOREACH v_obj IN ARRAY ARRAY[{LISTE}]::text[] LOOP
    BEGIN
      IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                 WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2)
                   AND (pg_catalog.has_table_privilege(current_user, c.oid, '{PT}')
                     OR pg_catalog.has_any_column_privilege(current_user, c.oid, '{PC}'))) THEN
        v_k := v_k + 1;
        v_org := 'indetermine';
        BEGIN
          SELECT COALESCE(pg_catalog.string_agg(DISTINCT s.o, ',' ORDER BY s.o), 'indetermine') INTO v_org
          FROM (
            SELECT CASE WHEN a.grantee = 0 THEN 'public' WHEN a.grantee = v_moi THEN 'direct'
                        WHEN pg_catalog.pg_has_role(current_user, a.grantee, 'USAGE') THEN 'appartenance' END AS o
            FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
            CROSS JOIN LATERAL pg_catalog.aclexplode(COALESCE(c.relacl, pg_catalog.acldefault('r', c.relowner))) a
            WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2)
              AND a.privilege_type = ANY (pg_catalog.string_to_array('{PT}', ','))
            UNION ALL
            SELECT CASE WHEN a.grantee = 0 THEN 'public' WHEN a.grantee = v_moi THEN 'direct'
                        WHEN pg_catalog.pg_has_role(current_user, a.grantee, 'USAGE') THEN 'appartenance' END AS o
            FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
            JOIN pg_catalog.pg_attribute t ON t.attrelid = c.oid AND t.attnum > 0 AND NOT t.attisdropped
            CROSS JOIN LATERAL pg_catalog.aclexplode(t.attacl) a
            WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2)
              AND a.privilege_type = ANY (pg_catalog.string_to_array('{PC}', ','))
          ) s;
        EXCEPTION WHEN OTHERS THEN
          v_org := 'indetermine';
        END;
        v_d := v_d || ' [[{CODE}|' || v_obj || '|' || v_org || ']]';
      END IF;
    EXCEPTION WHEN OTHERS THEN
      v_k := v_k + 1;
      v_d := v_d || ' [[NONEVALUABLE|{CODE}|' || SQLSTATE || ']]';
    END;
  END LOOP;
'@
    $liste = (@($Objets) | ForEach-Object { "'" + $_ + "'" }) -join ', '
    return $bloc.Replace('{LISTE}', $liste).Replace('{CODE}', $Controle).Replace('{PT}', $PrivTable).Replace('{PC}', $PrivColonne)
}

function New-PgDiagG4 {
    # Bloc DO place AVANT la garde. Il evalue TOUS les sous-controles G4 sans s'arreter au premier, ne leve AUCUNE exception (G1, G2 et G3 gardent la
    # priorite et la garde reste inchangee), emet un avertissement NILS_G4_DIAG a jetons [[CONTROLE|objet|origine]] et pose le compte des echecs dans
    # nils.g4_diag (local a la transaction), relu apres la garde par New-PgVerdictG4. Chaque sous-controle est isole : non evaluable = echec.
    # A-1 : -ToleranceA1 aligne la detection EXECUTE sur la garde (meme condition) et nomme les schemas net ou cron dont l'USAGE est atteignable.
    param([string[]]$Creation = @(), [switch]$ToleranceA1)
    foreach ($n in @($Creation)) { if ($n -cnotmatch '^[a-z_][a-z0-9_]{0,62}$') { Stop-PgTech 'garde : nom de schema de creation invalide.' } }
    $debut = @'
DO $nils_diag$
DECLARE
  v_d text := '';
  v_k integer := 0;
  v_nc integer := 0;
  v_obj text;
  v_org text;
  v_moi oid;
  v_r pg_catalog.pg_roles%ROWTYPE;
  v_s record;
BEGIN
  BEGIN
    SELECT * INTO v_r FROM pg_catalog.pg_roles WHERE rolname = current_user;
    IF NOT FOUND THEN
      v_k := v_k + 1;
      v_d := v_d || ' [[ATTRIBUT|role_introuvable|attribut]]';
    ELSE
      v_moi := v_r.oid;
{ATTRIBUTS}
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_k := v_k + 1;
    v_d := v_d || ' [[NONEVALUABLE|ATTRIBUT|' || SQLSTATE || ']]';
  END;
  FOREACH v_obj IN ARRAY ARRAY[{ROLES}]::text[] LOOP
    BEGIN
      IF pg_catalog.to_regrole(v_obj) IS NOT NULL THEN
        IF pg_catalog.pg_has_role(current_user, v_obj, 'MEMBER') THEN
          v_k := v_k + 1;
          v_org := 'indetermine';
          BEGIN
            IF EXISTS (SELECT 1 FROM pg_catalog.pg_auth_members m JOIN pg_catalog.pg_roles r ON r.oid = m.roleid
                       WHERE m.member = v_moi AND r.rolname = v_obj) THEN
              v_org := 'direct';
            ELSE
              v_org := 'appartenance';
            END IF;
          EXCEPTION WHEN OTHERS THEN
            v_org := 'indetermine';
          END;
          v_d := v_d || ' [[APPARTENANCE|' || v_obj || '|' || v_org || ']]';
        END IF;
      END IF;
    EXCEPTION WHEN OTHERS THEN
      v_k := v_k + 1;
      v_d := v_d || ' [[NONEVALUABLE|APPARTENANCE|' || SQLSTATE || ']]';
    END;
  END LOOP;
'@
    $fonctions = @'
  FOREACH v_obj IN ARRAY ARRAY[{FONCTIONS}]::text[] LOOP
    BEGIN
      IF EXISTS (SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
                 WHERE ((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule'))
                   AND n.nspname = pg_catalog.split_part(v_obj, '.', 1)
                   AND {CONDITION}) THEN
        v_k := v_k + 1;
        v_org := 'indetermine';
        BEGIN
          SELECT COALESCE(pg_catalog.string_agg(DISTINCT s.o, ',' ORDER BY s.o), 'indetermine') INTO v_org
          FROM (
            SELECT CASE WHEN a.grantee = 0 THEN 'public' WHEN a.grantee = v_moi THEN 'direct'
                        WHEN pg_catalog.pg_has_role(current_user, a.grantee, '{ORG_MODE}') THEN 'appartenance' END AS o
            FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
            CROSS JOIN LATERAL pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
            WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND p.proname = pg_catalog.split_part(v_obj, '.', 2){ORG_FILTRE}
              AND a.privilege_type = 'EXECUTE'
          ) s;
        EXCEPTION WHEN OTHERS THEN
          v_org := 'indetermine';
        END;
        v_d := v_d || ' [[EXECUTE|' || v_obj || '|' || v_org || ']]';
      END IF;
    EXCEPTION WHEN OTHERS THEN
      v_k := v_k + 1;
      v_d := v_d || ' [[NONEVALUABLE|EXECUTE|' || SQLSTATE || ']]';
    END;
  END LOOP;
'@
    # A-1 : schemas dont l'USAGE est atteignable, nommes seulement quand une fonction interdite est refusee (le compte d'echecs est deja pose).
    $usage = @'
  IF pg_catalog.strpos(v_d, '[[EXECUTE|') > 0 THEN
    BEGIN
      FOR v_s IN SELECT s.oid AS ident, s.nspname::text AS nom FROM pg_catalog.pg_namespace s
                 WHERE s.nspname IN ('net', 'cron')
                   AND EXISTS (SELECT 1 FROM pg_catalog.pg_roles r
                               WHERE pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER')
                                 AND pg_catalog.has_schema_privilege(r.oid, s.oid, 'USAGE'))
                 ORDER BY s.nspname
      LOOP
        SELECT COALESCE(pg_catalog.string_agg(DISTINCT x.o, ',' ORDER BY x.o), 'indetermine') INTO v_org
        FROM (
          SELECT CASE WHEN a.grantee = 0 THEN 'public' WHEN a.grantee = v_moi THEN 'direct'
                      WHEN pg_catalog.pg_has_role(current_user, a.grantee, 'MEMBER') THEN 'appartenance' END AS o
          FROM pg_catalog.pg_namespace m
          CROSS JOIN LATERAL pg_catalog.aclexplode(COALESCE(m.nspacl, pg_catalog.acldefault('n', m.nspowner))) a
          WHERE m.oid = v_s.ident AND a.privilege_type = 'USAGE'
        ) x;
        v_d := v_d || ' [[USAGE|' || v_s.nom || '|' || v_org || ']]';
      END LOOP;
    EXCEPTION WHEN OTHERS THEN
      v_k := v_k + 1;
      v_d := v_d || ' [[NONEVALUABLE|USAGE|' || SQLSTATE || ']]';
    END;
  END IF;
'@
    if ($ToleranceA1) {
        $fonctions = $fonctions.Replace('{CONDITION}', $script:ConditionExecuteA1).Replace('{ORG_MODE}', 'MEMBER').Replace('{ORG_FILTRE}', '')
    } else {
        $fonctions = $fonctions.Replace('{CONDITION}', "pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE')").Replace('{ORG_MODE}', 'USAGE').Replace('{ORG_FILTRE}', "`n              AND pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE')")
        $usage = ''
    }
    $fin = @'
  BEGIN
    FOR v_s IN SELECT n.oid AS ident, n.nspname::text AS nom FROM pg_catalog.pg_namespace n
               WHERE pg_catalog.has_schema_privilege(current_user, n.oid, 'CREATE')
                 AND n.nspname <> ALL (ARRAY[{CREATION}]::text[])
               ORDER BY n.nspname
    LOOP
      v_k := v_k + 1;
      v_nc := v_nc + 1;
      IF v_nc <= 30 THEN
        v_org := 'indetermine';
        BEGIN
          SELECT COALESCE(pg_catalog.string_agg(DISTINCT s.o, ',' ORDER BY s.o), 'indetermine') INTO v_org
          FROM (
            SELECT CASE WHEN a.grantee = 0 THEN 'public' WHEN a.grantee = v_moi THEN 'direct'
                        WHEN pg_catalog.pg_has_role(current_user, a.grantee, 'USAGE') THEN 'appartenance' END AS o
            FROM pg_catalog.pg_namespace n
            CROSS JOIN LATERAL pg_catalog.aclexplode(COALESCE(n.nspacl, pg_catalog.acldefault('n', n.nspowner))) a
            WHERE n.oid = v_s.ident AND a.privilege_type = 'CREATE'
          ) s;
        EXCEPTION WHEN OTHERS THEN
          v_org := 'indetermine';
        END;
        v_d := v_d || ' [[CREATE|' || CASE WHEN v_s.nom ~ '^[a-z_][a-z0-9_]{0,62}$' THEN v_s.nom ELSE '?' END || '|' || v_org || ']]';
      END IF;
    END LOOP;
    IF v_nc > 30 THEN
      v_d := v_d || ' [[TRONQUE|CREATE|' || (v_nc - 30)::text || ']]';
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_k := v_k + 1;
    v_d := v_d || ' [[NONEVALUABLE|CREATE|' || SQLSTATE || ']]';
  END;
  PERFORM pg_catalog.set_config('nils.g4_diag', v_k::text, true);
  IF v_k > 0 THEN
    RAISE WARNING 'NILS_G4_DIAG%', v_d;
  END IF;
END
$nils_diag$;
'@
    $attributs = (@($script:AttributsInterdits) | ForEach-Object { "      IF v_r." + $_ + " THEN`n        v_k := v_k + 1;`n        v_d := v_d || ' [[ATTRIBUT|" + $_ + "|attribut]]';`n      END IF;" }) -join "`n"
    $roles = (@($script:RolesInterdits) | ForEach-Object { "'" + $_ + "'" }) -join ', '
    $fct = (@($script:FonctionsInterdites) | ForEach-Object { "'" + $_ + "'" }) -join ', '
    $crea = (@($Creation) | ForEach-Object { "'" + $_ + "'" }) -join ', '
    $parts = @(
        $debut.Replace('{ATTRIBUTS}', $attributs).Replace('{ROLES}', $roles)
        (New-PgDiagObjets -Controle 'RELATION' -Objets $script:RelationsInterdites -PrivTable 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER' -PrivColonne 'SELECT,INSERT,UPDATE,REFERENCES')
        $fonctions.Replace('{FONCTIONS}', $fct)
        $usage
        (New-PgDiagObjets -Controle 'CONFIG' -Objets $script:ObjetsConfiguration -PrivTable 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER' -PrivColonne 'INSERT,UPDATE,REFERENCES')
        $fin.Replace('{CREATION}', $crea)
    )
    return ((@($parts | Where-Object { $_ }) -join "`n") -replace "`r", '')
}

function New-PgVerdictG4 {
    # Bloc DO place APRES la garde et avant le contenu : si le diagnostic a compte un echec (ou n'a rien pose), le contenu ne s'execute pas.
    $v = @'
DO $nils_verdict$
BEGIN
  IF pg_catalog.current_setting('nils.g4_diag', true) IS DISTINCT FROM '0' THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : sous-controle en echec au diagnostic';
  END IF;
END
$nils_verdict$;
'@
    return ($v -replace "`r", '')
}

function Format-PgNomSchema {
    # Seul identifiant restitue qui ne vient pas d'une liste fermee. Motif strict ; refus de tout nom contenant un secret connu
    # ou une suite de 20 lettres ou chiffres (forme d'une reference de projet).
    param([string]$Nom)
    $non = '(nom non restitue)'
    if ($Nom -cnotmatch '^[a-z_][a-z0-9_]{0,62}\z' -or $Nom -cmatch '[a-z0-9]{20,}') { return $non }
    if ($null -ne $script:Ctx) {
        foreach ($s in @($script:Ctx.Secrets)) {
            if ($s -and ([string]$s).Length -ge 4 -and $Nom.IndexOf([string]$s, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { return $non }
        }
    }
    return $Nom
}

function Get-PgDiagG4 {
    # Lit les seuls jetons des lignes NILS_G4_DIAG de la sortie d'erreur. Chaque champ est revalide contre une liste fermee (ou le motif strict des
    # schemas) : aucun texte du serveur n'est recopie. Un jeton non reconnu donne une entree ILLISIBLE sans son contenu. Rend des entrees C, O, G.
    param([string]$Err)
    $res = New-Object System.Collections.ArrayList
    $vus = @{}
    foreach ($ligne in ([string]$Err -split "\r?\n")) {
        $i = $ligne.IndexOf('NILS_G4_DIAG ', [System.StringComparison]::Ordinal)
        if ($i -lt 0) { continue }
        foreach ($m in [regex]::Matches($ligne.Substring($i), '\[\[([^\[\]|]{1,30})\|([^\[\]|]{1,70})\|([^\[\]|]{1,60})\]\]')) {
            if ($res.Count -ge $script:MaxEntreesG4) { return $res.ToArray() }
            $c = $m.Groups[1].Value
            $o = $m.Groups[2].Value
            $g = $m.Groups[3].Value
            $ok = $false
            if ($c -ceq 'ATTRIBUT') { $ok = (($script:AttributsInterdits + 'role_introuvable') -ccontains $o) }
            elseif ($c -ceq 'APPARTENANCE') { $ok = ($script:RolesInterdits -ccontains $o) }
            elseif ($c -ceq 'RELATION') { $ok = ($script:RelationsInterdites -ccontains $o) }
            elseif ($c -ceq 'EXECUTE') { $ok = ($script:FonctionsInterdites -ccontains $o) }
            elseif ($c -ceq 'CONFIG') { $ok = ($script:ObjetsConfiguration -ccontains $o) }
            elseif ($c -ceq 'USAGE') { $ok = ($script:SchemasFonctions -ccontains $o) }
            elseif ($c -ceq 'CREATE') { $ok = $true; $o = Format-PgNomSchema -Nom $o }
            elseif ($c -ceq 'NONEVALUABLE') { $ok = (($script:ControlesG4 -ccontains $o) -and ($g -cmatch '^[0-9A-Z]{5}\z')) }
            elseif ($c -ceq 'TRONQUE') { $ok = (($o -ceq 'CREATE') -and ($g -cmatch '^[0-9]{1,6}\z')) }
            if (-not $ok) { $c = 'ILLISIBLE'; $o = '-'; $g = 'indetermine' }
            elseif ($c -cne 'NONEVALUABLE' -and $c -cne 'TRONQUE') {
                if (@($g.Split(',') | Where-Object { $script:OriginesG4 -cnotcontains $_ }).Count -gt 0) { $g = 'indetermine' }
            }
            $cle = $c + '|' + $o + '|' + $g
            # Les schemas non restitues restent comptes un par un.
            if ($vus.ContainsKey($cle) -and $o -cne '(nom non restitue)') { continue }
            $vus[$cle] = $true
            [void]$res.Add(@{ C = $c; O = $o; G = $g })
        }
    }
    return $res.ToArray()
}

function Format-PgLigneG4 {
    param($E)
    $suite = $(if ($E.C -ceq 'NONEVALUABLE') { 'code SQLSTATE ' } elseif ($E.C -ceq 'TRONQUE') { 'nombre ' } else { 'origine ' })
    return ('  G4 sous-controle ' + $E.C + ' - ' + $script:LibellesG4[$E.C] + ' - objet ' + $E.O + ' - ' + $suite + $E.G)
}

function New-PgEnveloppe {
    # P7, P8, P12, P14 : BEGIN [READ ONLY] ; delais ; diagnostic G4, garde, verdict ; contenu (octets exacts) ; COMMIT ou ROLLBACK. Rend les octets envoyes a psql.
    # C6 : une sentinelle (SET LOCAL nils.enveloppe = nonce, puis un bloc DO qui la relit apres le contenu) detecte un contenu qui aurait ferme la transaction.
    param([string]$Role, $Ident, $Delais, [bool]$LectureSeule, [bool]$Annuler, [byte[]]$Contenu, [bool]$Long, [string[]]$Creation = @(), [string]$Nonce, [bool]$ToleranceA1 = $false)
    if ($Nonce -cnotmatch '^[0-9a-f]{32}$') { Stop-PgTech 'enveloppe : nonce invalide.' }
    $st = $(if ($Long) { $Delais.Executer } else { $Delais.Statement })
    $pre = $(if ($LectureSeule) { "BEGIN READ ONLY;`n" } else { "BEGIN;`n" })
    $pre += "SET LOCAL client_encoding = 'UTF8';`n"
    $pre += "SET LOCAL statement_timeout = '" + $st + "s';`n"
    $pre += "SET LOCAL lock_timeout = '" + $Delais.Lock + "s';`n"
    $pre += "SET LOCAL idle_in_transaction_session_timeout = '" + $Delais.Idle + "s';`n"
    $pre += (New-PgDiagG4 -Creation $Creation -ToleranceA1:$ToleranceA1) + "`n"
    $pre += (New-PgGarde -Role $Role -IdPresent $Ident.Present -IdAbsent $Ident.Absent -Creation $Creation -ToleranceA1:$ToleranceA1) + "`n"
    $pre += (New-PgVerdictG4) + "`n"
    $pre += "SET LOCAL nils.enveloppe = '" + $Nonce + "';`n"
    $fin = $(if ($Annuler) { 'ROLLBACK' } else { 'COMMIT' })
    $sentinelle = "DO `$nils_fin`$`nBEGIN`n  IF pg_catalog.current_setting('nils.enveloppe', true) IS DISTINCT FROM '" + $Nonce + "' THEN`n    RAISE EXCEPTION 'NILS_ENVELOPPE_ROMPUE';`n  END IF;`nEND`n`$nils_fin`$;`n"
    $a = $script:Utf8.GetBytes($pre)
    $c = $script:Utf8.GetBytes("`n;`n" + $sentinelle + $fin + ";`n")
    $tout = New-Object byte[] ($a.Length + $Contenu.Length + $c.Length)
    [System.Buffer]::BlockCopy($a, 0, $tout, 0, $a.Length)
    [System.Buffer]::BlockCopy($Contenu, 0, $tout, $a.Length, $Contenu.Length)
    [System.Buffer]::BlockCopy($c, 0, $tout, $a.Length + $Contenu.Length, $c.Length)
    return $tout
}

# ---------------------------------------------------------------- contenu SQL (P9, P10, P11, P13)

function Get-PgSeparateur {
    # Un espace ou un commentaire SQL : -- jusqu'a la fin de ligne, ou /* ... */ imbrique (PostgreSQL les lit comme un espace). $N : suffixe unique du groupe d'equilibrage.
    param([int]$N)
    $c = '/\*(?>[^/*]+|/(?!\*)|\*(?!/)|(?<o' + $N + '>/\*)|(?<-o' + $N + '>\*/))*(?(o' + $N + ')(?!))\*/'
    return '(?:\s|--(?>[^\r\n]*)|' + $c + ')'
}

function ConvertTo-PgMotifTolerant {
    # B-1 : chaque \s+ ou \s* du motif devient une suite d'espaces et de commentaires.
    param([string]$M)
    $sb = New-Object System.Text.StringBuilder
    $i = 0
    $n = 0
    foreach ($x in [regex]::Matches($M, '\\s[+*]')) {
        [void]$sb.Append($M.Substring($i, $x.Index - $i))
        $n++
        [void]$sb.Append((Get-PgSeparateur -N $n))
        [void]$sb.Append($x.Value.Substring(2))
        $i = $x.Index + $x.Length
    }
    [void]$sb.Append($M.Substring($i))
    return $sb.ToString()
}

function Get-PgMotifsP10 {
    if ($null -eq $script:MotifsP10Tol) {
        $script:MotifsP10Tol = @($script:MotifsP10 | ForEach-Object { @{ L = $_.L; M = (ConvertTo-PgMotifTolerant -M $_.M); Lev = ($_.Lev -eq $true) } })
    }
    return $script:MotifsP10Tol
}

function Test-PgMotif {
    # Correspondance insensible a la casse, avec delai : un depassement est une erreur technique (pas d'envoi).
    param([string]$Texte, [string]$Motif)
    $opt = [System.Text.RegularExpressions.RegexOptions]::IgnoreCase -bor [System.Text.RegularExpressions.RegexOptions]::CultureInvariant
    try { return [regex]::IsMatch($Texte, $Motif, $opt, [TimeSpan]::FromMilliseconds($script:DelaiRegexMs)) }
    catch [System.Text.RegularExpressions.RegexMatchTimeoutException] { Stop-PgTech 'controle du texte SQL : delai depasse (texte refuse par prudence).' }
}

function Get-PgResidu {
    # C5 : residu de niveau superieur, en un seul balayage de gauche a droite. Retire les commentaires (--, /* */ non imbrique : lecture prudente),
    # les litteraux '...', les identifiants "..." et les corps $tag$...$tag$ (le $ ouvrant ne doit pas suivre un caractere d'identifiant).
    # Rend $null si une construction n'est pas refermee.
    param([string]$Texte)
    $sb = New-Object System.Text.StringBuilder
    $n = $Texte.Length
    $i = 0
    $speciaux = [char[]]@('-', '/', "'", '"', '$')
    while ($i -lt $n) {
        $k = $Texte.IndexOfAny($speciaux, $i)
        if ($k -lt 0) { [void]$sb.Append($Texte.Substring($i)); break }
        if ($k -gt $i) { [void]$sb.Append($Texte.Substring($i, $k - $i)) }
        $c = $Texte[$k]
        $suiv = $(if ($k + 1 -lt $n) { $Texte[$k + 1] } else { [char]0 })
        if ($c -eq '-' -and $suiv -eq '-') {
            $j = $k + 2
            while ($j -lt $n -and $Texte[$j] -ne [char]10 -and $Texte[$j] -ne [char]13) { $j++ }
            [void]$sb.Append(' ')
            $i = $j
        } elseif ($c -eq '/' -and $suiv -eq '*') {
            $j = $Texte.IndexOf('*/', $k + 2, [System.StringComparison]::Ordinal)
            if ($j -lt 0) { return $null }
            [void]$sb.Append(' ')
            $i = $j + 2
        } elseif ($c -eq "'" -or $c -eq '"') {
            $j = $k + 1
            $ferme = $false
            while ($j -lt $n) {
                if ($Texte[$j] -eq $c) {
                    if ($j + 1 -lt $n -and $Texte[$j + 1] -eq $c) { $j += 2; continue }
                    $ferme = $true; $j++; break
                }
                $j++
            }
            if (-not $ferme) { return $null }
            [void]$sb.Append(' ')
            $i = $j
        } elseif ($c -eq '$') {
            $avant = $(if ($k -gt 0) { $Texte[$k - 1] } else { ' ' })
            $m = ([regex]'\G\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$').Match($Texte, $k)
            if ($m.Success -and ([string]$avant -cnotmatch '^[A-Za-z0-9_$]$')) {
                $tag = $m.Value
                $j = $Texte.IndexOf($tag, $k + $tag.Length, [System.StringComparison]::Ordinal)
                if ($j -lt 0) { return $null }
                [void]$sb.Append(' ')
                $i = $j + $tag.Length
            } else {
                [void]$sb.Append('$')
                $i = $k + 1
            }
        } else {
            [void]$sb.Append($c)
            $i = $k + 1
        }
    }
    return $sb.ToString()
}

function Test-PgResidu {
    # C5 : sur le residu decoupe en ';', refus de toute instruction qui contient BEGIN, ou dont le nombre de END depasse celui de CASE.
    param([string]$Texte)
    # R-C5a (SEC-NE-27c) : pour PostgreSQL, un chiffre ou un caractere >= U+0080 (octets \200-\377) suivi de $ ne peut pas ouvrir un corps $tag$ ;
    # le balayage du residu ne reproduit pas exactement le lexeur dans ces deux cas. Le texte brut est donc refuse (faux positifs acceptes : $1 et $$..$$ ordinaires restent admis).
    if (Test-PgMotif -Texte $Texte -Motif '[0-9\u0080-\uFFFF]\$') { Stop-PgRefus 'P10' 'fichier : un $ precede d un chiffre ou d un caractere non ASCII est refuse (lecture ambigue des corps $..$).' }
    $res = Get-PgResidu -Texte $Texte
    if ($null -eq $res) { Stop-PgRefus 'P10' 'fichier : commentaire, litteral, identifiant ou corps $..$ non referme.' }
    foreach ($st in $res.Split(';')) {
        if (Test-PgMotif -Texte $st -Motif '\bBEGIN\b') { Stop-PgRefus 'P10' 'mot ou construction refuse : BEGIN au niveau superieur.' }
        $nEnd = [regex]::Matches($st, '\bEND\b', 'IgnoreCase').Count
        $nCase = [regex]::Matches($st, '\bCASE\b', 'IgnoreCase').Count
        if ($nEnd -gt $nCase) { Stop-PgRefus 'P10' 'mot ou construction refuse : END au niveau superieur (hors CASE).' }
    }
}

function Test-PgTexteSql {
    # $FichierAutorise : seulement pour executer, apres Test-PgFichierAutorise (C5) : BEGIN et END ne sont plus refuses sur le texte brut,
    # tous les autres motifs restent, et le residu de niveau superieur est controle.
    param([string]$Texte, [string]$Operation, [switch]$FichierAutorise)
    if ($Texte.Contains('\')) { Stop-PgRefus 'P9' 'le texte SQL contient une barre oblique inverse (meta-commandes psql refusees).' }
    foreach ($m in (Get-PgMotifsP10)) {
        if ($FichierAutorise -and $m.Lev) { continue }
        if (Test-PgMotif -Texte $Texte -Motif $m.M) { Stop-PgRefus 'P10' ('mot ou construction refuse : ' + $m.L + '.') }
    }
    if ($FichierAutorise) { Test-PgResidu -Texte $Texte }
    if ($Operation -ceq 'synthetique') {
        $mm = [regex]::Match($Texte, $script:MotifP13, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        if ($mm.Success) { Stop-PgRefus 'P13' ('operation synthetique : mot refuse (' + $mm.Value.ToUpper() + ').') }
    }
}

function Read-PgAutorisesMain {
    # P11 : la liste est lue sur la branche main (git show, arguments fixes), jamais dans la copie de travail.
    # C1 : refs/heads/main (une etiquette nommee main ne l'emporte pas) ; --no-replace-objects (aucun objet de remplacement) ;
    # aucune variable GIT_* heritee (GIT_DIR, GIT_NAMESPACE, GIT_REPLACE_REF_BASE, GIT_OBJECT_DIRECTORY, GIT_ALTERNATE_OBJECT_DIRECTORIES, GIT_CONFIG*...).
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = '--no-replace-objects -C "' + $script:DepotRacine + '" show refs/heads/main:' + $script:ReferenceAutorises
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = $script:Utf8
    foreach ($k in @($psi.EnvironmentVariables.Keys | ForEach-Object { [string]$_ })) {
        if ($k -match '^GIT_') { $psi.EnvironmentVariables.Remove($k) }
    }
    $p = [System.Diagnostics.Process]::Start($psi)
    $tErr = $p.StandardError.ReadToEndAsync()
    $out = $p.StandardOutput.ReadToEnd()
    [void]$tErr.Wait(10000)
    $p.WaitForExit()
    if ($p.ExitCode -ne 0) { Stop-PgTech 'liste des fichiers SQL autorises illisible sur main.' }
    return $out
}

function ConvertFrom-PgAutorises {
    param([string]$Texte)
    try { $o = $Texte | ConvertFrom-Json } catch { Stop-PgTech 'liste des fichiers autorises : JSON invalide.' }
    if (-not (Test-PgObjet $o)) { Stop-PgTech 'liste des fichiers autorises invalide.' }
    $d = New-Object 'System.Collections.Generic.Dictionary[string,object]' ([System.StringComparer]::Ordinal)
    foreach ($e in @(Get-PgProp $o 'fichiers')) {
        if ($null -eq $e) { continue }
        $sha = Get-PgProp $e 'sha256'
        $ty = Get-PgProp $e 'type'
        $ci = Get-PgProp $e 'cible'
        if ($sha -isnot [string] -or $sha -cnotmatch '^[0-9a-f]{64}$') { Stop-PgTech 'liste des fichiers autorises : empreinte invalide.' }
        if ($script:TypesFichier -cnotcontains $ty -or $script:Cibles -cnotcontains $ci) { Stop-PgTech 'liste des fichiers autorises : type ou cible invalide.' }
        $d[$sha] = @{ Sha = $sha; Nom = [string](Get-PgProp $e 'nom'); Cible = $ci; Type = $ty; Retour = [string](Get-PgProp $e 'retour_sha256') }
    }
    return $d
}

function Test-PgFichierAutorise {
    # P11 : empreinte presente, cible egale, et pour une migration le retour (meme cible, type retour) present dans la liste.
    param([string]$Sha, [string]$Cible, $Liste)
    if (-not $Liste.ContainsKey($Sha)) { Stop-PgRefus 'P11' 'empreinte du fichier absente de la liste autorisee (main).' }
    $e = $Liste[$Sha]
    if ($e.Cible -cne $Cible) { Stop-PgRefus 'P11' 'la cible du fichier autorise differe de -Cible.' }
    if ($e.Type -ceq 'migration') {
        if ($e.Retour -cnotmatch '^[0-9a-f]{64}$') { Stop-PgRefus 'P11' 'migration sans retour arriere declare.' }
        if (-not $Liste.ContainsKey($e.Retour)) { Stop-PgRefus 'P11' 'le retour arriere de la migration est absent de la liste.' }
        $r = $Liste[$e.Retour]
        if ($r.Type -cne 'retour' -or $r.Cible -cne $Cible) { Stop-PgRefus 'P11' 'le retour arriere declare n est pas un retour de la meme cible.' }
    }
}

# ---------------------------------------------------------------- journal (P16) et verrou (P17)

function Write-PgJournal {
    # Jamais le texte SQL, ni des donnees, ni un hote, une reference ou un mot de passe : des champs fixes seulement.
    param([string]$Dossier, [string]$Agent, [string]$Operation, [string]$Cible, [string]$Role, [bool]$Essai, [string]$Resultat, [string]$Code, [long]$DureeMs)
    $nomOp = [regex]::Replace(([string]$Operation).Substring(0, [Math]::Min(40, ([string]$Operation).Length)), '[^A-Za-z0-9_-]', '?')
    $ligne = [ordered]@{
        horodatage = [DateTimeOffset]::UtcNow.ToString('o')
        agent = $(if ($script:Agents -ccontains $Agent) { $Agent } else { '?' })
        operation = $nomOp
        cible = $(if ($script:Cibles -ccontains $Cible) { $Cible } else { '?' })
        role = $(if ($Role) { $Role } else { $null })
        sha256_sql = $script:Ctx.ShaSql
        essai = $Essai
        resultat = $Resultat
        code = $Code
        reserve = $script:Ctx.Reserve
        duree_ms = $DureeMs
    }
    # PG-DIAG : champ present seulement quand des sous-controles G4 sont restitues ; valeurs deja revalidees par Get-PgDiagG4.
    if (@($script:Ctx.G4).Count -gt 0) { $ligne['g4'] = @($script:Ctx.G4 | ForEach-Object { $_.C + '|' + $_.O + '|' + $_.G }) }
    $txt = Hide-PgSecrets -Texte (ConvertTo-Json -InputObject $ligne -Compress)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    [System.IO.File]::AppendAllText((Join-Path $Dossier $script:NomJournal), ($txt + "`n"), $script:Utf8)
}

function Lock-PgAcces {
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier $script:NomVerrou
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { Stop-PgRefus 'P17' 'un autre processus d acces PostgreSQL est en cours (un seul a la fois).' }
    return @{ flux = $fs; chemin = $f }
}

function Unlock-PgAcces {
    param($Verrou)
    if ($null -eq $Verrou) { return }
    try { $Verrou.flux.Dispose() } catch { }
    try { Remove-Item -LiteralPath $Verrou.chemin -Force -ErrorAction Stop } catch { }
}

# ---------------------------------------------------------------- sortie (P14, P15)

function Format-PgSortie {
    # P14 : sortie tronquee au plafond (lignes et octets), avec mention. Le texte est ensuite expurge par Write-PgLigne.
    param([string]$Texte, $Plafond)
    $lignes = $Texte -split "\r?\n"
    $tronque = $false
    if ($lignes.Count -gt $Plafond.Lignes) { $lignes = $lignes[0..($Plafond.Lignes - 1)]; $tronque = $true }
    $t = $lignes -join "`n"
    if ($script:Utf8.GetByteCount($t) -gt $Plafond.Octets) {
        $b = $script:Utf8.GetBytes($t)
        $t = $script:Utf8.GetString($b, 0, $Plafond.Octets)
        $tronque = $true
    }
    if ($tronque) { $t += "`n[sortie tronquee au plafond de la politique]" }
    return $t.TrimEnd("`n", "`r")
}

# ---------------------------------------------------------------- point d'entree

function Invoke-PgAcces {
    # Rend @{ Code = 0|1|2 ; Texte = sortie complete (expurgee) ; Requetes = nombre d'envois de SQL a psql }.
    # -Executeur, -AutorisesRef et -RacineTest ne sont admis qu'en -ModeTest (tests hors ligne, psql simule). Ils n'existent PAS dans pg_acces.ps1.
    param(
        [string]$Agent, [string]$Operation, [string]$Cible, [string]$Fichier, [string]$Requete, [switch]$Essai,
        [switch]$ModeTest, [string]$RacineTest, [scriptblock]$Executeur, [scriptblock]$AutorisesRef
    )
    $script:Ctx = @{ Secrets = @(); Sortie = (New-Object System.Collections.ArrayList); NbSql = 0; ShaSql = $null; Reserve = $null; G4 = @() }
    $code = 0
    $resultat = 'ok'
    $codeRefus = 'ok'
    $verrou = $null
    $dossierJournal = $null
    $role = $null
    $t0 = [DateTime]::UtcNow
    try {
        try {
            if (-not $ModeTest -and ($Executeur -or $AutorisesRef)) { Stop-PgRefus 'P1' 'executeur et liste simules : -ModeTest seulement.' }
            $racine = Resolve-PgRacine -RacineTest $RacineTest -ModeTest:$ModeTest
            $pol = Read-PgPolitique -Fichier (Join-Path $racine $script:NomFichierPolitique)
            $dossierJournal = $pol.DossierJournal
            if ($script:Agents -cnotcontains $Agent) { Stop-PgRefus 'P1' '-Agent POSEIDON ou QUALYS est obligatoire.' }
            if ($script:Operations -cnotcontains $Operation) { Stop-PgRefus 'P5' 'operation non autorisee (liste fermee : verifier, verifier_ecriture, lire, executer, synthetique).' }
            if ($Agent -ceq 'QUALYS' -and $script:OperationsQualys -cnotcontains $Operation) { Stop-PgRefus 'P5' 'QUALYS : verifier et lire seulement (regle de mandat).' }
            if ($script:Cibles -cnotcontains $Cible) { Stop-PgRefus 'P1' '-Cible EOS ou FANZONE est obligatoire.' }
            $typeRole = $script:RoleDeOperation[$Operation]
            $role = $script:NomsRoles[$typeRole]
            $avecRequete = @('lire', 'synthetique') -ccontains $Operation
            if ($avecRequete -and (-not $Requete -or -not $Requete.Trim())) { Stop-PgRefus 'P1' '-Requete est obligatoire pour cette operation.' }
            if (-not $avecRequete -and $Requete) { Stop-PgRefus 'P1' '-Requete ne sert qu a lire et synthetique.' }
            if ($Operation -ceq 'executer' -and -not $Fichier) { Stop-PgRefus 'P1' '-Fichier est obligatoire pour executer.' }
            if ($Operation -cne 'executer' -and $Fichier) { Stop-PgRefus 'P1' '-Fichier ne sert qu a executer.' }
            if ($Essai -and @('executer', 'synthetique') -cnotcontains $Operation) { Stop-PgRefus 'P12' '-Essai ne sert qu a executer et synthetique.' }
            $verrou = Lock-PgAcces -Dossier $dossierJournal
            $svc = Get-PgService -Racine $racine -Cible $Cible -Role $typeRole -Pol $pol
            $script:Ctx.Reserve = $svc.Reserve

            # Contenu SQL : octets exacts, envoyes depuis la memoire.
            if ($Operation -cin @('verifier', 'verifier_ecriture')) {
                $octets = $script:Utf8.GetBytes("SELECT 'NILS_PG_VERIFIER_OK' AS resultat, current_user AS role_courant, current_setting('default_transaction_read_only') AS lecture_seule_par_defaut, current_setting('statement_timeout') AS statement_timeout;")
            } elseif ($Operation -ceq 'executer') {
                $chemin = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Fichier)
                if (-not (Test-Path -LiteralPath $chemin -PathType Leaf)) { Stop-PgRefus 'P11' 'fichier SQL absent.' }
                if ((Get-Item -LiteralPath $chemin).Length -gt 1048576) { Stop-PgRefus 'P11' 'fichier SQL trop long (1 Mo au plus).' }
                $octets = [System.IO.File]::ReadAllBytes($chemin)
                $sha = Get-PgSha256Octets -Octets $octets
                $ref = $(if ($AutorisesRef) { & $AutorisesRef } else { Read-PgAutorisesMain })
                Test-PgFichierAutorise -Sha $sha -Cible $Cible -Liste (ConvertFrom-PgAutorises -Texte ([string]$ref))
                if ($octets.Length -ge 3 -and $octets[0] -eq 0xEF -and $octets[1] -eq 0xBB -and $octets[2] -eq 0xBF) { Stop-PgRefus 'P11' 'fichier SQL avec BOM : non admis.' }
                try { $texte = (New-Object System.Text.UTF8Encoding($false, $true)).GetString($octets) } catch { Stop-PgRefus 'P11' 'fichier SQL non UTF-8.' }
                Test-PgTexteSql -Texte $texte -Operation $Operation -FichierAutorise
            } else {
                if ($Requete.Length -gt 100000) { Stop-PgRefus 'P1' '-Requete trop longue.' }
                Test-PgTexteSql -Texte $Requete -Operation $Operation
                $octets = $script:Utf8.GetBytes($Requete)
            }
            $script:Ctx.ShaSql = Get-PgSha256Octets -Octets $octets

            # psql : chemin de la politique, version 16 au moins (P4).
            if ($ModeTest) {
                if ($null -eq $Executeur) { Stop-PgRefus 'P1' 'en -ModeTest, un executeur simule est obligatoire (aucun psql).' }
                $exec = $Executeur
            } else {
                if (-not (Test-Path -LiteralPath $pol.Psql -PathType Leaf)) { Stop-PgTech 'psql absent du chemin de la politique.' }
                $exec = { param($Req) Invoke-PgPsqlReel -Req $Req }
            }
            $envP = Get-PgEnvironnement -Racine $racine
            $rv = & $exec @{ Mode = 'version'; Exe = $pol.Psql; Args = '--version'; Env = $envP; Stdin = $null; TimeoutMs = 15000 }
            $ver = Get-PgVersionPsql -Texte ([string]$rv.Out)
            if ($ver -lt 0) { Stop-PgTech 'version de psql illisible.' }
            if ($ver -lt $script:VersionPsqlMin) { Stop-PgRefus 'P4' ('psql trop ancien (version 16 au moins requise).') }

            $lecture = ($typeRole -ceq 'lecture')
            # E-4 : une operation de controle (verifier, verifier_ecriture) se termine aussi par ROLLBACK.
            $annuler = ($Essai.IsPresent -or $lecture -or ($Operation -cin @('verifier', 'verifier_ecriture')))
            $long = ($Operation -ceq 'executer')
            $creation = @()
            if (-not $lecture) { $creation = @($pol.Creation[$Cible]) }
            $nonce = New-PgNonce
            if ($null -ne $script:Ctx) { $script:Ctx.Secrets += $nonce }
            $tolerance = ($script:OperationsToleranceA1 -ccontains $Operation)
            $stdin = New-PgEnveloppe -Role $role -Ident $pol.Identite[$Cible] -Delais $pol.Delais -LectureSeule $lecture -Annuler $annuler -Contenu $octets -Long $long -Creation $creation -Nonce $nonce -ToleranceA1 $tolerance
            $tmo = ($(if ($long) { $pol.Delais.Executer } else { $pol.Delais.Statement }) + 30) * 1000
            $script:Ctx.NbSql++
            $r = & $exec @{ Mode = 'sql'; Exe = $pol.Psql; Args = ('-X -w -q -v ON_ERROR_STOP=1 -P pager=off -f - service=' + $svc.Service); Env = $envP; Stdin = $stdin; TimeoutMs = $tmo }
            if ($r.Timeout) { Stop-PgTech 'delai du processus depasse : psql arrete (aucun COMMIT confirme).' }
            $out = [string]$r.Out
            $err = [string]$r.Err
            $g = [regex]::Match($err + "`n" + $out, 'NILS_GARDE_(G[1-4])')
            if ($g.Success) {
                # PG-DIAG : les sous-controles ne sont restitues que pour un refus G4 (G1 a G3 : identite non etablie).
                if ($g.Groups[1].Value -ceq 'G4') { $script:Ctx.G4 = @(Get-PgDiagG4 -Err $err) }
                Stop-PgRefus $g.Groups[1].Value $script:MessagesGarde[$g.Groups[1].Value]
            }
            # C6 : sentinelle d'enveloppe (sortie d'erreur seulement) : le contenu a termine la transaction.
            if ($err.Contains('NILS_ENVELOPPE_ROMPUE')) { Stop-PgRefus 'ENVELOPPE' 'la transaction a ete terminee par le contenu : des ecritures ont pu etre conservees, meme en essai. Arret : POSEIDON s arrete et rapporte.' }
            if ([int]$r.Code -ne 0) {
                # PG-DIAG : la ligne brute du diagnostic n'est jamais recopiee. Ses entrees ne sont interpretees que pour verifier*
                # (aucun contenu de l'utilisateur ne peut alors l'imiter).
                if ($Operation -cin @('verifier', 'verifier_ecriture')) { $script:Ctx.G4 = @(Get-PgDiagG4 -Err $err) }
                $e2 = Hide-PgSecrets -Texte ((@($err -split "\r?\n") | Where-Object { -not $_.Contains('NILS_G4_DIAG') }) -join "`n")
                if ($e2.Length -gt 800) { $e2 = $e2.Substring(0, 800) }
                Stop-PgTech ('psql a echoue (code ' + [int]$r.Code + ') : ' + $e2.Trim())
            }
            if ($Operation -cin @('verifier', 'verifier_ecriture') -and -not $out.Contains('NILS_PG_VERIFIER_OK')) { Stop-PgTech 'verification : reponse inattendue.' }
            if ($Essai) { Write-PgLigne 'ESSAI : transaction annulee (ROLLBACK), rien n est conserve.' }
            # B-2 : expurger AVANT de tronquer (un secret a cheval sur la limite ne laisse aucun fragment).
            if ($out.Trim()) { Write-PgLigne (Format-PgSortie -Texte (Hide-PgSecrets -Texte $out) -Plafond $pol.Plafond) }
            if ($err.Trim()) { Write-PgLigne ('[psql] ' + (Format-PgSortie -Texte (Hide-PgSecrets -Texte $err) -Plafond @{ Lignes = 20; Octets = 4000 })) }
            if ($Operation -cin @('verifier', 'verifier_ecriture')) { Write-PgLigne ('VERIFIER : garde G1 a G4 satisfaite (' + $Cible + ', ' + $role + ').') }
        } catch {
            $ex = $_.Exception
            $type = $ex.Data['pg_type']
            if ($type -eq 'refus') {
                $code = 2; $resultat = 'refus'; $codeRefus = [string]$ex.Data['pg_code']
                Write-PgLigne ('REFUS ' + $codeRefus + ' : ' + [string]$ex.Data['pg_msg'])
            } else {
                $code = 1; $resultat = 'erreur'; $codeRefus = 'technique'
                $m = [string]$ex.Data['pg_msg']
                if ([string]::IsNullOrEmpty($m)) { $m = 'erreur inattendue (' + $ex.GetType().Name + ').' }
                Write-PgLigne ('ERREUR : ' + $m)
            }
            foreach ($entree in @($script:Ctx.G4)) { Write-PgLigne (Format-PgLigneG4 -E $entree) }
            if ($codeRefus -ceq 'G4' -and @($script:Ctx.G4).Count -eq 0) { Write-PgLigne '  G4 detail : aucun diagnostic recu (sous-controle inconnu).' }
        }
        if ($null -ne $dossierJournal) {
            try {
                $ms = [long]([DateTime]::UtcNow - $t0).TotalMilliseconds
                Write-PgJournal -Dossier $dossierJournal -Agent $Agent -Operation $Operation -Cible $Cible -Role $role -Essai ([bool]$Essai.IsPresent) -Resultat $resultat -Code $codeRefus -DureeMs $ms
            } catch { if ($code -eq 0) { $code = 1 }; Write-PgLigne 'ERREUR : journal non ecrit.' }
        }
    } finally {
        Unlock-PgAcces -Verrou $verrou
    }
    $res = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbSql }
    $script:Ctx = $null
    return $res
}
