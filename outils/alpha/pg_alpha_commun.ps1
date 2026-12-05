# pg_alpha_commun.ps1 -- fonctions de pg_alpha.ps1 (NILS ENGINE, CONTRAT_ALPHA v2 §2.1 et §2.1.1).
# A charger par "dot-sourcing" (. .\pg_alpha_commun.ps1). PowerShell 5.1. Fichier ASCII.
# Aucun effet de bord a l'import : des fonctions et des constantes seulement.
#
# Regles tenues ici :
#  - execution prevue depuis C:\NILS\acces\ ; racine du depot en constante (C:\NILS\nils-engine) ;
#  - secrets lus au chemin constant C:\NILS\restreint\alpha\pg\ (points d'entree de test reserves a -ModeTest, absents de pg_alpha.ps1) ;
#  - listes et requetes nommees lues sur refs/heads/main (--no-replace-objects, sans variables GIT_*) ;
#  - psql lance par le chemin de la politique, environnement reconstruit (variables PG* et PSQL* heritees retirees) ;
#  - gardes G1 a G4 (§1.5 et §2.1) executees dans la MEME transaction avant le contenu (tolerance net._http_response / net.http_request_queue sur FANZONE seul) ;
#  - levee [v2] §2.1.1 (set_config + request.jwt) UNIQUEMENT si executer + FANZONE + nils_deploiement_fz + entree et retour marques porte=true + Test-PgAlphaResidu ;
#  - aucun secret ne sort : tout texte affiche ou journalise passe par Hide-PgAlphaSecrets.

$script:DepotRacine = 'C:\NILS\nils-engine'
$script:Utf8 = New-Object System.Text.UTF8Encoding($false)
$script:Expurge = '[expurg' + [string][char]0x00E9 + ']'

# Chemins constants (§2).
$script:DossierRestreint = 'C:\NILS\restreint'
$script:DossierPgOfficiel = 'C:\NILS\restreint\alpha\pg'
$script:NomFichierService = 'pg_service.conf'
$script:NomFichierPgpass = 'pgpass.conf'
$script:NomFichierCa = 'supabase_ca.crt'
$script:NomFichierPolitique = 'politique_pg_alpha.json'
$script:NomJournal = 'pg_alpha_journal.jsonl'
$script:NomVerrou = 'pg_alpha.lock'
$script:ReferenceAutorises = 'outils/alpha/pg_alpha/liste_sql_alpha.json'
$script:ReferenceRequetesNommees = 'outils/alpha/pg_alpha/requetes_nommees_fanzone.json'
$script:PrefixeBinairesPg = 'C:\Program Files\PostgreSQL\'

# Listes fermees (§2.1).
$script:Agents = @('POSEIDON', 'QUALYS')
$script:Operations = @('verifier', 'lire', 'executer', 'ajuster')
$script:OperationsQualys = @('verifier', 'lire')
$script:Cibles = @('EOS', 'FANZONE')
$script:RolesAttendus = @{ 'EOS' = 'nils_deploiement_eos'; 'FANZONE' = 'nils_deploiement_fz' }
$script:SchemasPropres = @{ 'EOS' = 'engine'; 'FANZONE' = 'nils_consultation' }
$script:VersionPsqlMin = 16
$script:TypesFichier = @('migration', 'retour', 'controle')
$script:ClesServiceAdmises = @('host', 'port', 'dbname', 'user', 'sslmode', 'sslrootcert')

# Motifs P10 + refus Alpha (net. et request.jwt).
# Lev = $true : leve pour executer d'un fichier liste (remplace par Test-PgAlphaResidu).
# LevPorte = $true : leve UNIQUEMENT pour la voie porte [v2] §2.1.1 (executer + FANZONE + nils_deploiement_fz + porte=true + controle de forme).
$script:MotifsP10 = @(
    @{ L = 'BEGIN'; M = '\bBEGIN\b'; Lev = $true; LevPorte = $false }
    @{ L = 'START TRANSACTION'; M = '\bSTART\s+TRANSACTION\b'; Lev = $false; LevPorte = $false }
    @{ L = 'COMMIT'; M = '\bCOMMIT\b'; Lev = $false; LevPorte = $false }
    @{ L = 'END'; M = '\bEND\b'; Lev = $true; LevPorte = $false }
    @{ L = 'ROLLBACK'; M = '\bROLLBACK\b'; Lev = $false; LevPorte = $false }
    @{ L = 'ABORT'; M = '\bABORT\b'; Lev = $false; LevPorte = $false }
    @{ L = 'PREPARE TRANSACTION'; M = '\bPREPARE\s+TRANSACTION\b'; Lev = $false; LevPorte = $false }
    @{ L = 'CONCURRENTLY'; M = '\bCONCURRENTLY\b'; Lev = $false; LevPorte = $false }
    @{ L = 'VACUUM'; M = '\bVACUUM\b'; Lev = $false; LevPorte = $false }
    @{ L = 'SET ROLE'; M = '\bSET\s+(?:(?:LOCAL|SESSION)\s+)?ROLE\b'; Lev = $false; LevPorte = $false }
    @{ L = 'SET SESSION AUTHORIZATION'; M = '\bSESSION\s+AUTHORIZATION\b'; Lev = $false; LevPorte = $false }
    @{ L = 'RESET'; M = '\bRESET\b'; Lev = $false; LevPorte = $false }
    @{ L = 'LISTEN'; M = '\bLISTEN\b'; Lev = $false; LevPorte = $false }
    @{ L = 'NOTIFY'; M = '\bNOTIFY\b'; Lev = $false; LevPorte = $false }
    @{ L = 'dblink'; M = 'dblink'; Lev = $false; LevPorte = $false }
    @{ L = 'lo_import'; M = 'lo_import'; Lev = $false; LevPorte = $false }
    @{ L = 'lo_export'; M = 'lo_export'; Lev = $false; LevPorte = $false }
    @{ L = 'set_config'; M = '\bset_config\b'; Lev = $false; LevPorte = $true }
    @{ L = 'SET TRANSACTION'; M = '\bSET\s+(?:(?:LOCAL|SESSION)\s+)?TRANSACTION\b'; Lev = $false; LevPorte = $false }
    @{ L = 'SET (instruction)'; M = '(?:^|;)\s*SET\b'; Lev = $false; LevPorte = $false }
    @{ L = 'net.'; M = '\bnet\s*\.'; Lev = $false; LevPorte = $false }
    @{ L = 'request.jwt'; M = '\brequest\s*\.\s*jwt\b'; Lev = $false; LevPorte = $true }
)
$script:MotifsP10Tol = $null

# Mots refuses pour ajuster (DML seul sur engine ; ON CONFLICT DO NOTHING / DO UPDATE admis).
$script:MotifP13 = '\b(CREATE|ALTER|DROP|GRANT|REVOKE|TRUNCATE|COPY|DO(?!\s+(?:NOTHING|UPDATE)\b)|CALL|SECURITY|OWNER|EXECUTE)\b'
$script:DelaiRegexMs = 5000

$script:MessagesGarde = @{
    'G1' = 'le schema propre ou ses objets attendus sont absents ou n appartiennent pas au role attendu.'
    'G2' = 'l utilisateur connecte n est pas le role de deploiement attendu.'
    'G3' = 'l identite de la base ne correspond pas a la cible demandee (EOS ou FANZONE).'
    'G4' = 'le role a des attributs, des appartenances, des privileges ou une propriete interdits (controle §1.5).'
}

$script:Ctx = $null

# ---------------------------------------------------------------- utilitaires

function Get-PgAlphaProp {
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    if ($Objet -is [System.Collections.IDictionary]) { if ($Objet.Contains($Nom)) { return $Objet[$Nom] } else { return $null } }
    $p = $Objet.PSObject.Properties[$Nom]
    if ($null -eq $p) { return $null }
    return $p.Value
}

function Test-PgAlphaObjet {
    param($V)
    return (($null -ne $V) -and ($V -isnot [string]) -and ($V -isnot [System.Array]) -and ($V -isnot [ValueType]) -and (($V -is [System.Collections.IDictionary]) -or ($V -is [System.Management.Automation.PSCustomObject])))
}

function Test-PgAlphaSousDossier {
    param([string]$Chemin, [string]$Dossier)
    $c = [System.IO.Path]::GetFullPath($Chemin).TrimEnd('\') + '\'
    $d = [System.IO.Path]::GetFullPath($Dossier).TrimEnd('\') + '\'
    return $c.StartsWith($d, [System.StringComparison]::OrdinalIgnoreCase)
}

function Get-PgAlphaSha256Octets {
    param([byte[]]$Octets)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($Octets) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower())
}

function New-PgAlphaNonce {
    $b = New-Object byte[] 16
    $g = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $g.GetBytes($b) } finally { $g.Dispose() }
    return (([System.BitConverter]::ToString($b) -replace '-', '').ToLower())
}

function Stop-PgAlphaRefus {
    param([string]$Code, [string]$Message)
    $e = New-Object System.Exception($Code + ' : ' + $Message)
    $e.Data['pg_type'] = 'refus'
    $e.Data['pg_code'] = $Code
    $e.Data['pg_msg'] = $Message
    throw $e
}

function Stop-PgAlphaTech {
    param([string]$Message)
    $e = New-Object System.Exception($Message)
    $e.Data['pg_type'] = 'tech'
    $e.Data['pg_code'] = 'technique'
    $e.Data['pg_msg'] = $Message
    throw $e
}

# ---------------------------------------------------------------- expurgation

function Hide-PgAlphaSecrets {
    param([string]$Texte)
    $t = [string]$Texte
    if ($null -ne $script:Ctx) {
        $liste = @($script:Ctx.Secrets | Where-Object { $_ -and ([string]$_).Length -ge 4 } | Sort-Object -Property @{ Expression = { ([string]$_).Length }; Descending = $true })
        $opt = [System.Text.RegularExpressions.RegexOptions]::IgnoreCase -bor [System.Text.RegularExpressions.RegexOptions]::CultureInvariant
        foreach ($s in $liste) { $t = [regex]::Replace($t, [regex]::Escape([string]$s), $script:Expurge, $opt) }
    }
    $t = [regex]::Replace($t, '(?i)[a-z0-9._-]*\bsupabase\.(?:co|com)\b', $script:Expurge)
    $t = [regex]::Replace($t, '(?<![0-9.])(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?![0-9])', $script:Expurge)
    $ipv6 = '(?i)(?<![0-9a-f:])(?:(?:[0-9a-f]{1,4}:){7}[0-9a-f]{1,4}|(?:[0-9a-f]{1,4}:){1,7}:(?:[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})?|::[0-9a-f]{1,4}(?::[0-9a-f]{1,4}){0,6})(?![0-9a-f:])'
    $t = [regex]::Replace($t, $ipv6, $script:Expurge)
    return $t
}

function Write-PgAlphaLigne {
    param([string]$Texte)
    if ($null -ne $script:Ctx) { [void]$script:Ctx.Sortie.Add((Hide-PgAlphaSecrets -Texte $Texte)) }
}

# ---------------------------------------------------------------- chemins et politique

function Resolve-PgAlphaRacine {
    param([string]$RacineTest, [switch]$ModeTest)
    if (-not $ModeTest) {
        if ($RacineTest) { Stop-PgAlphaRefus 'P2' 'aucun parametre de chemin hors -ModeTest.' }
        return $script:DossierPgOfficiel
    }
    if (-not $RacineTest) { Stop-PgAlphaRefus 'P2' 'en -ModeTest, -RacineTest est obligatoire (dossier de test fictif).' }
    $plein = [System.IO.Path]::GetFullPath($RacineTest)
    if (Test-PgAlphaSousDossier -Chemin $plein -Dossier $script:DossierRestreint) { Stop-PgAlphaRefus 'P2' 'en -ModeTest, le dossier restreint officiel est refuse.' }
    if (Test-PgAlphaSousDossier -Chemin $plein -Dossier $script:DepotRacine) { Stop-PgAlphaRefus 'P2' 'en -ModeTest, la racine de test doit etre hors du depot.' }
    return $plein
}

function Get-PgAlphaEntier {
    param($V, [int]$Min, [int]$Max, [string]$Nom)
    if (($V -is [bool]) -or (($V -isnot [int]) -and ($V -isnot [long]))) { Stop-PgAlphaTech ('politique invalide : ' + $Nom + '.') }
    $n = [int]$V
    if ($n -lt $Min -or $n -gt $Max) { Stop-PgAlphaTech ('politique invalide : ' + $Nom + ' hors bornes.') }
    return $n
}

function Read-PgAlphaPolitique {
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgAlphaTech 'politique absente (installer_alpha.ps1 par Kris requis).' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 65536) { Stop-PgAlphaTech 'politique trop longue.' }
    try { $o = [System.IO.File]::ReadAllText($Fichier, $script:Utf8) | ConvertFrom-Json } catch { Stop-PgAlphaTech 'politique illisible (JSON invalide).' }
    if (-not (Test-PgAlphaObjet $o)) { Stop-PgAlphaTech 'politique invalide.' }
    $psql = Get-PgAlphaProp $o 'psql_chemin'
    if ($psql -isnot [string] -or $psql -cnotmatch '^[A-Za-z]:\\[^"<>|*?]+\\psql\.exe$' -or $psql.Contains('..')) { Stop-PgAlphaRefus 'P4' 'politique : le chemin de psql doit etre un chemin absolu vers psql.exe.' }
    if (-not (Test-PgAlphaSousDossier -Chemin $psql -Dossier $script:PrefixeBinairesPg)) { Stop-PgAlphaRefus 'P4' 'politique : psql doit se trouver sous C:\Program Files\PostgreSQL.' }
    $services = @{}
    foreach ($c in $script:Cibles) {
        $sc = Get-PgAlphaProp (Get-PgAlphaProp $o 'services') $c
        if (-not (Test-PgAlphaObjet $sc)) { Stop-PgAlphaTech ('politique invalide : service de ' + $c + '.') }
        $nom = Get-PgAlphaProp $sc 'service'
        $role = Get-PgAlphaProp $sc 'role'
        if ($nom -isnot [string] -or $nom -cnotmatch '^[a-z0-9_]{1,40}$') { Stop-PgAlphaTech ('politique invalide : nom de service ' + $c + '.') }
        if ($role -cne $script:RolesAttendus[$c]) { Stop-PgAlphaTech ('politique invalide : role attendu ' + $c + '.') }
        $services[$c] = @{ Service = $nom; Role = $role }
    }
    $d = Get-PgAlphaProp $o 'delais'
    $delais = @{
        Statement = (Get-PgAlphaEntier (Get-PgAlphaProp $d 'statement_timeout_s') 1 600 'statement_timeout_s')
        Lock = (Get-PgAlphaEntier (Get-PgAlphaProp $d 'lock_timeout_s') 1 600 'lock_timeout_s')
        Idle = (Get-PgAlphaEntier (Get-PgAlphaProp $d 'idle_in_transaction_s') 1 600 'idle_in_transaction_s')
        Executer = (Get-PgAlphaEntier (Get-PgAlphaProp $d 'executer_statement_timeout_s') 1 900 'executer_statement_timeout_s')
    }
    $pl = Get-PgAlphaProp $o 'plafond_sortie'
    $plafond = @{
        Lignes = (Get-PgAlphaEntier (Get-PgAlphaProp $pl 'lignes') 1 100000 'plafond lignes')
        Octets = (Get-PgAlphaEntier (Get-PgAlphaProp $pl 'octets') 1024 10485760 'plafond octets')
    }
    $tls = Get-PgAlphaProp $o 'tls_degrade'
    if ($tls -isnot [bool]) { Stop-PgAlphaTech 'politique invalide : tls_degrade (booleen attendu).' }
    $dj = Get-PgAlphaProp $o 'dossier_journal'
    if ($dj -isnot [string] -or $dj -cnotmatch '^[A-Za-z]:[\\/]') { Stop-PgAlphaTech 'politique invalide : dossier du journal (chemin absolu attendu).' }
    $djp = [System.IO.Path]::GetFullPath($dj)
    if (Test-PgAlphaSousDossier -Chemin $djp -Dossier $script:DepotRacine) { Stop-PgAlphaTech 'politique invalide : le journal ne doit pas etre dans le depot.' }
    if (Test-PgAlphaSousDossier -Chemin $djp -Dossier $script:DossierRestreint) { Stop-PgAlphaTech 'politique invalide : le journal ne doit pas etre dans le dossier restreint.' }
    return @{ Psql = $psql; Services = $services; Delais = $delais; Plafond = $plafond; TlsDegrade = $tls; DossierJournal = $djp }
}

function Read-PgAlphaServices {
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgAlphaTech 'fichier de service absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 65536) { Stop-PgAlphaTech 'fichier de service trop long.' }
    $res = @{}
    $courant = $null
    foreach ($l in ([System.IO.File]::ReadAllText($Fichier, $script:Utf8) -split "\r?\n")) {
        $t = $l.Trim().TrimStart([char]0xFEFF).Trim()
        if (-not $t -or $t.StartsWith('#')) { continue }
        $m = [regex]::Match($t, '^\[([A-Za-z0-9_]{1,40})\]$')
        if ($m.Success) { $courant = $m.Groups[1].Value; if (-not $res.ContainsKey($courant)) { $res[$courant] = @{} }; continue }
        $i = $t.IndexOf('=')
        if ($null -eq $courant -or $i -lt 1) { Stop-PgAlphaRefus 'P2' 'fichier de service illisible.' }
        $k = $t.Substring(0, $i).Trim()
        $v = $t.Substring($i + 1).Trim()
        if ($script:ClesServiceAdmises -cnotcontains $k) { Stop-PgAlphaRefus 'P2' ('fichier de service : cle non admise (' + $k + ').') }
        $res[$courant][$k] = $v
    }
    return $res
}

function Read-PgAlphaPgpassMots {
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgAlphaTech 'fichier de mots de passe absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 65536) { Stop-PgAlphaTech 'fichier de mots de passe trop long.' }
    $mots = @()
    foreach ($l in ([System.IO.File]::ReadAllText($Fichier, $script:Utf8) -split "\r?\n")) {
        $t = $l.Trim().TrimStart([char]0xFEFF).Trim()
        if (-not $t -or $t.StartsWith('#')) { continue }
        $p = $t.Split([char[]]@(':'), 5)
        if ($p.Count -ne 5) { Stop-PgAlphaTech 'fichier de mots de passe illisible.' }
        $mots += $p[4]
    }
    return $mots
}

function Get-PgAlphaService {
    param([string]$Racine, [string]$Cible, $Pol)
    $nom = $Pol.Services[$Cible].Service
    $attendu = $Pol.Services[$Cible].Role
    $tous = Read-PgAlphaServices -Fichier (Join-Path $Racine $script:NomFichierService)
    $mots = Read-PgAlphaPgpassMots -Fichier (Join-Path $Racine $script:NomFichierPgpass)
    foreach ($n in $tous.Keys) {
        $s = $tous[$n]
        foreach ($k in @('host', 'user')) { if ($s.ContainsKey($k)) { $script:Ctx.Secrets += $s[$k] } }
        if ($s.ContainsKey('user') -and $s['user'].Contains('.')) { $script:Ctx.Secrets += $s['user'].Substring($s['user'].IndexOf('.') + 1) }
    }
    foreach ($m in $mots) { $script:Ctx.Secrets += $m }
    if (-not $tous.ContainsKey($nom)) { Stop-PgAlphaRefus 'P2' ('service absent du fichier de service : ' + $nom + '.') }
    $s = $tous[$nom]
    foreach ($k in @('host', 'port', 'dbname', 'user', 'sslmode')) { if (-not $s.ContainsKey($k) -or -not $s[$k]) { Stop-PgAlphaRefus 'P2' ('service ' + $nom + ' : champ manquant (' + $k + ').') } }
    if ($s['host'] -cnotmatch '^[A-Za-z0-9.-]{3,253}$' -or $s['port'] -cnotmatch '^[0-9]{1,5}$' -or $s['dbname'] -cnotmatch '^[A-Za-z0-9_]{1,63}$') { Stop-PgAlphaRefus 'P2' ('service ' + $nom + ' : valeur invalide.') }
    if ($s['user'] -cne $attendu -and -not $s['user'].StartsWith($attendu + '.', [System.StringComparison]::Ordinal)) { Stop-PgAlphaRefus 'P2' ('service ' + $nom + ' : l utilisateur ne correspond pas au role attendu.') }
    $reserve = $null
    if ($s['sslmode'] -ceq 'verify-full') {
        $ca = Join-Path $Racine $script:NomFichierCa
        if (-not $s.ContainsKey('sslrootcert') -or -not $s['sslrootcert']) { Stop-PgAlphaRefus 'P6' ('service ' + $nom + ' : sslrootcert manquant avec sslmode=verify-full.') }
        if ($s['sslrootcert'] -ine $ca) { Stop-PgAlphaRefus 'P6' ('service ' + $nom + ' : sslrootcert doit designer le certificat du dossier de connexion.') }
        if (-not (Test-Path -LiteralPath $ca -PathType Leaf)) { Stop-PgAlphaRefus 'P6' 'certificat d autorite absent.' }
    } elseif ($s['sslmode'] -ceq 'require' -and $Pol.TlsDegrade) {
        $reserve = 'tls_degrade'
    } else {
        Stop-PgAlphaRefus 'P6' ('service ' + $nom + ' : sslmode=verify-full exige (require seulement si la politique marque tls_degrade).')
    }
    return @{ Service = $nom; Reserve = $reserve }
}

# ---------------------------------------------------------------- environnement et psql

function Get-PgAlphaEnvironnement {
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
    $env2['PGAPPNAME'] = 'nils_pg_alpha'
    return $env2
}

function Invoke-PgAlphaPsqlReel {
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

function Get-PgAlphaVersionPsql {
    param([string]$Texte)
    $m = [regex]::Match([string]$Texte, 'PostgreSQL\)\s+([0-9]+)')
    if (-not $m.Success) { return -1 }
    return [int]$m.Groups[1].Value
}

# ---------------------------------------------------------------- gardes G1 a G4 (§1.5 et §2.1)

function New-PgAlphaGarde {
    # Bloc DO execute dans la meme transaction, avant le contenu.
    # G1 : schema propre present et objets attendus appartenant au role.
    # G2 : current_user egal au role attendu.
    # G3 : EOS = engine.orch_tours present et nils_consultation absent ; FANZONE = inverse.
    # G4 : controle §1.5 du role (attributs, 0 appartenance, 0 ecriture hors schema propre avec tolerance net._http_response/net.http_request_queue
    #      sur FANZONE seul, 0 ecriture sur comptes_alpha sur FANZONE, 0 fonction SECURITY DEFINER ecrivante executable hors schema propre,
    #      0 CREATE hors schema propre, proprietaire d aucun objet hors schema propre).
    param([string]$Cible, [string]$Role)
    $monSchema = $script:SchemasPropres[$Cible]
    if ($Cible -ceq 'EOS') {
        $blocG1 = @'
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = 'engine' AND n.nspowner = v_moi) THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : schema engine absent ou non detenu par nils_deploiement_eos';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                 WHERE n.nspname = 'engine' AND c.relname = 'orch_tours' AND c.relowner = v_moi) THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : engine.orch_tours absent ou non detenu par nils_deploiement_eos';
  END IF;
'@
        $blocG3 = @'
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                 WHERE n.nspname = 'engine' AND c.relname = 'orch_tours')
     OR EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = 'nils_consultation') THEN
    RAISE EXCEPTION 'NILS_GARDE_G3 : identite EOS non satisfaite (engine.orch_tours requis, nils_consultation absent)';
  END IF;
'@
        $excepNet = ''
        $checkComptesAlpha = ''
        $checkProprSchema = "AND n.nspname <> 'engine'"
    } else {
        $blocG1 = @'
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = 'nils_consultation') THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : schema nils_consultation absent';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                 WHERE n.nspname = 'nils_consultation' AND c.relname = 'comptes_alpha') THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : nils_consultation.comptes_alpha absent';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
                 WHERE n.nspname = 'nils_consultation' AND p.proname = 'consulter' AND p.proowner = v_moi)
     OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
                    WHERE n.nspname = 'nils_consultation' AND p.proname = '_appeler' AND p.proowner = v_moi) THEN
    RAISE EXCEPTION 'NILS_GARDE_G1 : fonctions de la porte (consulter, _appeler) absentes ou non detenues par nils_deploiement_fz';
  END IF;
'@
        $blocG3 = @'
  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n WHERE n.nspname = 'nils_consultation')
     OR EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
                WHERE n.nspname = 'engine' AND c.relname = 'orch_tours') THEN
    RAISE EXCEPTION 'NILS_GARDE_G3 : identite FANZONE non satisfaite (nils_consultation requis, engine.orch_tours absent)';
  END IF;
'@
        $excepNet = "AND NOT (n.nspname = 'net' AND c.relname IN ('_http_response', 'http_request_queue'))"
        $checkComptesAlpha = @'
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
             WHERE n.nspname = 'nils_consultation' AND c.relname = 'comptes_alpha'
               AND (pg_catalog.has_table_privilege(current_user, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
                 OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'INSERT,UPDATE,REFERENCES')
                 OR c.relowner = v_moi)) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : ecriture ou propriete interdite sur nils_consultation.comptes_alpha';
  END IF;
'@
        $checkProprSchema = ''
    }

    $g = @'
DO $nils_garde$
DECLARE
  v_r pg_catalog.pg_roles%ROWTYPE;
  v_moi oid;
BEGIN
  IF current_user::text <> '{ROLE}' THEN
    RAISE EXCEPTION 'NILS_GARDE_G2 : utilisateur connecte different du role attendu';
  END IF;
  SELECT * INTO v_r FROM pg_catalog.pg_roles WHERE rolname = current_user;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'NILS_GARDE_G2 : role courant introuvable';
  END IF;
  v_moi := v_r.oid;
{G1}
{G3}
  IF v_r.rolsuper OR v_r.rolbypassrls OR v_r.rolcreaterole OR v_r.rolcreatedb OR v_r.rolreplication OR v_r.rolinherit THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : attributs du role interdits';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_auth_members m WHERE m.member = v_moi) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : appartenance a un role interdite';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relkind IN ('r','p','v','m','f')
      AND n.nspname !~ '^pg_' AND n.nspname <> 'information_schema'
      AND n.nspname <> '{SCHEMA}'
      {EXCEP_NET}
      AND (pg_catalog.has_table_privilege(current_user, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
        OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'INSERT,UPDATE,REFERENCES'))
  ) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : privilege d ecriture hors schema propre';
  END IF;
{COMPTES_ALPHA}
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE p.prosecdef
      AND p.prorettype NOT IN ('trigger'::regtype, 'event_trigger'::regtype)
      AND n.nspname !~ '^pg_' AND n.nspname <> 'information_schema'
      AND n.nspname <> '{SCHEMA}'
      AND p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
      AND pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE')
  ) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : fonction SECURITY DEFINER ecrivante executable hors schema propre';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_namespace n
    WHERE pg_catalog.has_schema_privilege(current_user, n.oid, 'CREATE')
      AND n.nspname <> '{SCHEMA}'
  ) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : CREATE hors schema propre';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_catalog.pg_namespace n
    WHERE n.nspowner = v_moi {PROPR_SCHEMA}
  ) OR EXISTS (
    SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
    WHERE c.relowner = v_moi AND n.nspname <> '{SCHEMA}'
  ) OR EXISTS (
    SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
    WHERE p.proowner = v_moi AND n.nspname <> '{SCHEMA}'
  ) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : propriete d un objet hors schema propre';
  END IF;
END
$nils_garde$;
'@
    $g = $g.Replace('{ROLE}', $Role).Replace('{SCHEMA}', $monSchema)
    $g = $g.Replace('{G1}', $blocG1.TrimEnd("`r", "`n")).Replace('{G3}', $blocG3.TrimEnd("`r", "`n"))
    $g = $g.Replace('{EXCEP_NET}', $excepNet).Replace('{COMPTES_ALPHA}', $checkComptesAlpha.TrimEnd("`r", "`n"))
    $g = $g.Replace('{PROPR_SCHEMA}', $checkProprSchema)
    return ($g -replace "`r", '')
}

function New-PgAlphaEnveloppe {
    param([string]$Cible, [string]$Role, $Delais, [bool]$LectureSeule, [bool]$Annuler, [byte[]]$Contenu, [bool]$Long, [string]$Nonce)
    if ($Nonce -cnotmatch '^[0-9a-f]{32}$') { Stop-PgAlphaTech 'enveloppe : nonce invalide.' }
    $st = $(if ($Long) { $Delais.Executer } else { $Delais.Statement })
    $pre = $(if ($LectureSeule) { "BEGIN READ ONLY;`n" } else { "BEGIN;`n" })
    $pre += "SET LOCAL client_encoding = 'UTF8';`n"
    $pre += "SET LOCAL statement_timeout = '" + $st + "s';`n"
    $pre += "SET LOCAL lock_timeout = '" + $Delais.Lock + "s';`n"
    $pre += "SET LOCAL idle_in_transaction_session_timeout = '" + $Delais.Idle + "s';`n"
    $pre += (New-PgAlphaGarde -Cible $Cible -Role $Role) + "`n"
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

# ---------------------------------------------------------------- contenu SQL (P9, P10, P11, P13, §2.1.1 [v2])

function Get-PgAlphaSeparateur {
    param([int]$N)
    $c = '/\*(?>[^/*]+|/(?!\*)|\*(?!/)|(?<o' + $N + '>/\*)|(?<-o' + $N + '>\*/))*(?(o' + $N + ')(?!))\*/'
    return '(?:\s|--(?>[^\r\n]*)|' + $c + ')'
}

function ConvertTo-PgAlphaMotifTolerant {
    param([string]$M)
    $sb = New-Object System.Text.StringBuilder
    $i = 0
    $n = 0
    foreach ($x in [regex]::Matches($M, '\\s[+*]')) {
        [void]$sb.Append($M.Substring($i, $x.Index - $i))
        $n++
        [void]$sb.Append((Get-PgAlphaSeparateur -N $n))
        [void]$sb.Append($x.Value.Substring(2))
        $i = $x.Index + $x.Length
    }
    [void]$sb.Append($M.Substring($i))
    return $sb.ToString()
}

function Get-PgAlphaMotifsP10 {
    if ($null -eq $script:MotifsP10Tol) {
        $script:MotifsP10Tol = @($script:MotifsP10 | ForEach-Object { @{ L = $_.L; M = (ConvertTo-PgAlphaMotifTolerant -M $_.M); Lev = ($_.Lev -eq $true); LevPorte = ($_.LevPorte -eq $true) } })
    }
    return $script:MotifsP10Tol
}

function Test-PgAlphaMotif {
    param([string]$Texte, [string]$Motif)
    $opt = [System.Text.RegularExpressions.RegexOptions]::IgnoreCase -bor [System.Text.RegularExpressions.RegexOptions]::CultureInvariant
    try { return [regex]::IsMatch($Texte, $Motif, $opt, [TimeSpan]::FromMilliseconds($script:DelaiRegexMs)) }
    catch [System.Text.RegularExpressions.RegexMatchTimeoutException] { Stop-PgAlphaTech 'controle du texte SQL : delai depasse (texte refuse par prudence).' }
}

function Get-PgAlphaResidu {
    # Residu de niveau superieur : retire commentaires (-- et /* */), litteraux '...', identifiants "..." et corps $tag$...$tag$.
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
    # Controle du residu de niveau superieur.
    # Si -PorteAutorisee : chaque instruction non vide doit commencer par
    #   create or replace function nils_consultation.consulter(
    #   ou create or replace function nils_consultation._appeler(
    # (CONTRAT_ALPHA v2 §2.1.1). Toute autre instruction est refusee.
    param([string]$Texte, [switch]$PorteAutorisee)
    if (Test-PgAlphaMotif -Texte $Texte -Motif '[0-9\u0080-\uFFFF]\$') { Stop-PgAlphaRefus 'P10' 'fichier : un $ precede d un chiffre ou d un caractere non ASCII est refuse (lecture ambigue des corps $..$).' }
    $res = Get-PgAlphaResidu -Texte $Texte
    if ($null -eq $res) { Stop-PgAlphaRefus 'P10' 'fichier : commentaire, litteral, identifiant ou corps $..$ non referme.' }
    $nbInstr = 0
    foreach ($st in $res.Split(';')) {
        if (Test-PgAlphaMotif -Texte $st -Motif '\bBEGIN\b') { Stop-PgAlphaRefus 'P10' 'mot ou construction refuse : BEGIN au niveau superieur.' }
        $nEnd = [regex]::Matches($st, '\bEND\b', 'IgnoreCase').Count
        $nCase = [regex]::Matches($st, '\bCASE\b', 'IgnoreCase').Count
        if ($nEnd -gt $nCase) { Stop-PgAlphaRefus 'P10' 'mot ou construction refuse : END au niveau superieur (hors CASE).' }
        $trim = $st.Trim()
        if ($trim.Length -gt 0) {
            $nbInstr++
            if ($PorteAutorisee) {
                $okPorte = Test-PgAlphaMotif -Texte $trim -Motif '^create\s+or\s+replace\s+function\s+nils_consultation\.(?:consulter|_appeler)\s*\('
                if (-not $okPorte) {
                    Stop-PgAlphaRefus 'P10' 'fichier porte (§2.1.1) : instruction non autorisee (seules create or replace function nils_consultation.consulter( et _appeler( sont admises).'
                }
            }
        }
    }
    if ($PorteAutorisee -and $nbInstr -eq 0) {
        Stop-PgAlphaRefus 'P10' 'fichier porte (§2.1.1) : aucune instruction de fonction porte detectee.'
    }
}

function Test-PgAlphaAjuster {
    # Controle statique pour ajuster (EOS seul) : DML (INSERT/UPDATE/DELETE) sur le schema engine exclusivement.
    param([string]$Texte)
    $mm = [regex]::Match($Texte, $script:MotifP13, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if ($mm.Success) { Stop-PgAlphaRefus 'P13' ('operation ajuster : mot refuse (' + $mm.Value.ToUpper() + ').') }
    $res = Get-PgAlphaResidu -Texte $Texte
    if ($null -eq $res) { Stop-PgAlphaRefus 'P13' 'operation ajuster : commentaire ou litteral non referme.' }
    $nb = 0
    foreach ($st in $res.Split(';')) {
        $t = $st.Trim()
        if (-not $t) { continue }
        $nb++
        $okCible = (Test-PgAlphaMotif -Texte $t -Motif '^insert\s+into\s+engine\.[a-z_][a-z0-9_]*\b') -or
                   (Test-PgAlphaMotif -Texte $t -Motif '^update\s+(?:only\s+)?engine\.[a-z_][a-z0-9_]*\b') -or
                   (Test-PgAlphaMotif -Texte $t -Motif '^delete\s+from\s+(?:only\s+)?engine\.[a-z_][a-z0-9_]*\b')
        if (-not $okCible) {
            Stop-PgAlphaRefus 'P13' 'operation ajuster : seul le DML (INSERT/UPDATE/DELETE) qualifie sur le schema engine est admis.'
        }
        # Refuse toute table d un autre schema dans FROM / JOIN / USING.
        foreach ($m in [regex]::Matches($t, '(?i)\b(?:from|join|using)\s+(?:only\s+)?([a-z_][a-z0-9_]*)\.([a-z_][a-z0-9_]*)')) {
            if ($m.Groups[1].Value.ToLowerInvariant() -cne 'engine') {
                Stop-PgAlphaRefus 'P13' ('operation ajuster : reference a un schema hors engine refusee (' + $m.Groups[1].Value + ').')
            }
        }
    }
    if ($nb -eq 0) { Stop-PgAlphaRefus 'P13' 'operation ajuster : aucune instruction DML.' }
}

function Test-PgAlphaTexteSql {
    param([string]$Texte, [string]$Operation, [switch]$FichierAutorise, [switch]$PorteAutorisee, [switch]$RequeteNommeeMain)
    if ($RequeteNommeeMain) {
        # Requete fixe lue sur refs/heads/main : P9 verifie sur le residu (les regex PostgreSQL \m...\s+ dans les litteraux restent admises).
        $resNom = Get-PgAlphaResidu -Texte $Texte
        if ($null -eq $resNom -or $resNom.Contains('\')) { Stop-PgAlphaRefus 'P9' 'la requete nommee contient une barre oblique inverse hors litteral.' }
    } else {
        if ($Texte.Contains('\')) { Stop-PgAlphaRefus 'P9' 'le texte SQL contient une barre oblique inverse (meta-commandes psql refusees).' }
    }
    foreach ($m in (Get-PgAlphaMotifsP10)) {
        if ($FichierAutorise -and $m.Lev) { continue }
        if ($PorteAutorisee -and $m.LevPorte) { continue }
        if (Test-PgAlphaMotif -Texte $Texte -Motif $m.M) { Stop-PgAlphaRefus 'P10' ('mot ou construction refuse : ' + $m.L + '.') }
    }
    if ($FichierAutorise) { Test-PgResidu -Texte $Texte -PorteAutorisee:$PorteAutorisee }
    if ($Operation -ceq 'ajuster') { Test-PgAlphaAjuster -Texte $Texte }
}

# ---------------------------------------------------------------- lectures sur refs/heads/main

function Read-PgAlphaFichierMain {
    param([string]$CheminRelatif, [string]$Libelle)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = '--no-replace-objects -C "' + $script:DepotRacine + '" show refs/heads/main:' + $CheminRelatif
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
    if ($p.ExitCode -ne 0) { Stop-PgAlphaTech ($Libelle + ' illisible sur refs/heads/main.') }
    return $out
}

function ConvertFrom-PgAlphaAutorises {
    param([string]$Texte)
    try { $o = $Texte | ConvertFrom-Json } catch { Stop-PgAlphaTech 'liste des fichiers autorises : JSON invalide.' }
    if (-not (Test-PgAlphaObjet $o)) { Stop-PgAlphaTech 'liste des fichiers autorises invalide.' }
    $d = New-Object 'System.Collections.Generic.Dictionary[string,object]' ([System.StringComparer]::Ordinal)
    foreach ($e in @(Get-PgAlphaProp $o 'fichiers')) {
        if ($null -eq $e) { continue }
        $sha = Get-PgAlphaProp $e 'sha256'
        $ty = Get-PgAlphaProp $e 'type'
        $ci = Get-PgAlphaProp $e 'cible'
        if ($sha -isnot [string] -or $sha -cnotmatch '^[0-9a-f]{64}$') { Stop-PgAlphaTech 'liste des fichiers autorises : empreinte invalide.' }
        if ($script:TypesFichier -cnotcontains $ty -or $script:Cibles -cnotcontains $ci) { Stop-PgAlphaTech 'liste des fichiers autorises : type ou cible invalide.' }
        $pVal = Get-PgAlphaProp $e 'porte'
        $porte = $false
        if ($null -ne $pVal) {
            if ($pVal -isnot [bool]) { Stop-PgAlphaRefus 'P11' 'liste invalide : le champ porte doit etre un booleen.' }
            $porte = [bool]$pVal
        }
        if ($porte) {
            if ($ci -cne 'FANZONE') { Stop-PgAlphaRefus 'P11' 'liste invalide (§2.1.1) : marque porte admise uniquement sur FANZONE.' }
            if ($ty -cne 'migration' -and $ty -cne 'retour') { Stop-PgAlphaRefus 'P11' 'liste invalide (§2.1.1) : marque porte admise uniquement pour type migration ou retour.' }
        }
        $d[$sha] = @{ Sha = $sha; Nom = [string](Get-PgAlphaProp $e 'nom'); Cible = $ci; Type = $ty; Retour = [string](Get-PgAlphaProp $e 'retour_sha256'); Porte = $porte }
    }
    return $d
}

function Test-PgAlphaFichierAutorise {
    param([string]$Sha, [string]$Cible, $Liste)
    if (-not $Liste.ContainsKey($Sha)) { Stop-PgAlphaRefus 'P11' 'empreinte du fichier absente de la liste autorisee (main).' }
    $e = $Liste[$Sha]
    if ($e.Cible -cne $Cible) { Stop-PgAlphaRefus 'P11' 'la cible du fichier autorise differe de -Cible.' }
    if ($e.Type -ceq 'migration') {
        if ($e.Retour -cnotmatch '^[0-9a-f]{64}$') { Stop-PgAlphaRefus 'P11' 'migration sans retour arriere declare.' }
        if (-not $Liste.ContainsKey($e.Retour)) { Stop-PgAlphaRefus 'P11' 'le retour arriere de la migration est absent de la liste.' }
        $r = $Liste[$e.Retour]
        if ($r.Type -cne 'retour' -or $r.Cible -cne $Cible) { Stop-PgAlphaRefus 'P11' 'le retour arriere declare n est pas un retour de la meme cible.' }
        if ($e.Porte -and -not $r.Porte) { Stop-PgAlphaRefus 'P11' 'migration porte (§2.1.1) : le retour arriere doit aussi porter la marque porte=true.' }
        if (-not $e.Porte -and $r.Porte) { Stop-PgAlphaRefus 'P11' 'migration non porte : le retour arriere ne peut pas porter la marque porte=true.' }
    }
    return $e
}

function Get-PgAlphaRequeteNommee {
    param([string]$Nom, [string]$TexteJson)
    if ($Nom -cnotmatch '^[a-z0-9_]{1,64}$') { Stop-PgAlphaRefus 'P11' 'nom de requete nommee invalide.' }
    try { $o = $TexteJson | ConvertFrom-Json } catch { Stop-PgAlphaTech 'requetes nommees FanZone : JSON invalide.' }
    $reqs = Get-PgAlphaProp $o 'requetes'
    if (-not (Test-PgAlphaObjet $reqs)) { Stop-PgAlphaTech 'requetes nommees FanZone : objet requetes absent.' }
    $sql = Get-PgAlphaProp $reqs $Nom
    if ($sql -isnot [string] -or -not $sql.Trim()) { Stop-PgAlphaRefus 'P11' ('requete nommee absente de la liste FanZone (main) : ' + $Nom + '.') }
    return $sql
}

# ---------------------------------------------------------------- journal et verrou

function Write-PgAlphaJournal {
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
        porte = $script:Ctx.Porte
        resultat = $Resultat
        code = $Code
        reserve = $script:Ctx.Reserve
        duree_ms = $DureeMs
    }
    $txt = Hide-PgAlphaSecrets -Texte (ConvertTo-Json -InputObject $ligne -Compress)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    [System.IO.File]::AppendAllText((Join-Path $Dossier $script:NomJournal), ($txt + "`n"), $script:Utf8)
}

function Lock-PgAlpha {
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier $script:NomVerrou
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { Stop-PgAlphaRefus 'P17' 'un autre processus pg_alpha est en cours (verrou exclusif).' }
    return @{ flux = $fs; chemin = $f }
}

function Unlock-PgAlpha {
    param($Verrou)
    if ($null -eq $Verrou) { return }
    try { $Verrou.flux.Dispose() } catch { }
    try { Remove-Item -LiteralPath $Verrou.chemin -Force -ErrorAction Stop } catch { }
}

# ---------------------------------------------------------------- sortie

function Format-PgAlphaSortie {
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

function Invoke-PgAlpha {
    # Rend @{ Code = 0|1|2 ; Texte = sortie complete (expurgee) ; Requetes = nombre d'envois SQL a psql }.
    # -Executeur, -AutorisesRef, -RequetesNommeesRef et -RacineTest sont reserves a -ModeTest (absents de pg_alpha.ps1).
    param(
        [string]$Agent, [string]$Operation, [string]$Cible, [string]$Fichier, [string]$Requete, [string]$Nom, [switch]$Essai,
        [switch]$ModeTest, [string]$RacineTest, [scriptblock]$Executeur, [scriptblock]$AutorisesRef, [scriptblock]$RequetesNommeesRef
    )
    $script:Ctx = @{ Secrets = @(); Sortie = (New-Object System.Collections.ArrayList); NbSql = 0; ShaSql = $null; Reserve = $null; Porte = $false }
    $code = 0
    $resultat = 'ok'
    $codeRefus = 'ok'
    $verrou = $null
    $dossierJournal = $null
    $role = $null
    $t0 = [DateTime]::UtcNow
    try {
        try {
            if (-not $ModeTest -and ($Executeur -or $AutorisesRef -or $RequetesNommeesRef)) { Stop-PgAlphaRefus 'P1' 'executeur et listes simules : -ModeTest seulement.' }
            $racine = Resolve-PgAlphaRacine -RacineTest $RacineTest -ModeTest:$ModeTest
            $pol = Read-PgAlphaPolitique -Fichier (Join-Path $racine $script:NomFichierPolitique)
            $dossierJournal = $pol.DossierJournal
            if ($script:Agents -cnotcontains $Agent) { Stop-PgAlphaRefus 'P1' '-Agent POSEIDON ou QUALYS est obligatoire.' }
            if ($script:Operations -cnotcontains $Operation) { Stop-PgAlphaRefus 'P5' 'operation non autorisee (liste fermee : verifier, lire, executer, ajuster).' }
            if ($Agent -ceq 'QUALYS' -and $script:OperationsQualys -cnotcontains $Operation) { Stop-PgAlphaRefus 'P5' 'QUALYS : verifier et lire seulement (regle de mandat).' }
            if ($script:Cibles -cnotcontains $Cible) { Stop-PgAlphaRefus 'P1' '-Cible EOS ou FANZONE est obligatoire.' }
            if ($Operation -ceq 'ajuster' -and $Cible -cne 'EOS') { Stop-PgAlphaRefus 'P5' 'operation ajuster refusee sur FANZONE (EOS seul).' }
            $role = $pol.Services[$Cible].Role

            # Validation stricte des parametres par operation et cible.
            if ($Operation -ceq 'verifier') {
                if ($Requete -or $Fichier -or $Nom) { Stop-PgAlphaRefus 'P1' 'verifier n accepte ni -Requete, ni -Fichier, ni -Nom.' }
                if ($Essai) { Stop-PgAlphaRefus 'P12' '-Essai ne sert qu a executer et ajuster.' }
            } elseif ($Operation -ceq 'lire') {
                if ($Fichier) { Stop-PgAlphaRefus 'P1' '-Fichier ne sert qu a executer.' }
                if ($Essai) { Stop-PgAlphaRefus 'P12' '-Essai ne sert qu a executer et ajuster.' }
                if ($Cible -ceq 'EOS') {
                    if ($Nom) { Stop-PgAlphaRefus 'P1' '-Nom ne sert qu a lire sur FANZONE.' }
                    if (-not $Requete -or -not $Requete.Trim()) { Stop-PgAlphaRefus 'P1' '-Requete est obligatoire pour lire sur EOS.' }
                } else {
                    if ($Requete) { Stop-PgAlphaRefus 'P5' 'SQL libre refuse sur FANZONE : utiliser -Nom (requetes nommees sur main).' }
                    if (-not $Nom -or -not $Nom.Trim()) { Stop-PgAlphaRefus 'P1' '-Nom est obligatoire pour lire sur FANZONE.' }
                }
            } elseif ($Operation -ceq 'executer') {
                if ($Requete -or $Nom) { Stop-PgAlphaRefus 'P1' 'executer n accepte ni -Requete ni -Nom.' }
                if (-not $Fichier) { Stop-PgAlphaRefus 'P1' '-Fichier est obligatoire pour executer.' }
            } elseif ($Operation -ceq 'ajuster') {
                if ($Fichier -or $Nom) { Stop-PgAlphaRefus 'P1' 'ajuster n accepte ni -Fichier ni -Nom.' }
                if (-not $Requete -or -not $Requete.Trim()) { Stop-PgAlphaRefus 'P1' '-Requete est obligatoire pour ajuster.' }
            }

            $verrou = Lock-PgAlpha -Dossier $dossierJournal
            $svc = Get-PgAlphaService -Racine $racine -Cible $Cible -Pol $pol
            $script:Ctx.Reserve = $svc.Reserve

            # Preparation et controle du contenu SQL.
            if ($Operation -ceq 'verifier') {
                $octets = $script:Utf8.GetBytes("SELECT 'NILS_PG_ALPHA_VERIFIER_OK' AS resultat, current_user AS role_courant, current_setting('statement_timeout') AS statement_timeout;")
            } elseif ($Operation -ceq 'lire' -and $Cible -ceq 'FANZONE') {
                $refNom = $(if ($RequetesNommeesRef) { & $RequetesNommeesRef } else { Read-PgAlphaFichierMain -CheminRelatif $script:ReferenceRequetesNommees -Libelle 'liste des requetes nommees FanZone' })
                $sqlNom = Get-PgAlphaRequeteNommee -Nom $Nom -TexteJson ([string]$refNom)
                Test-PgAlphaTexteSql -Texte $sqlNom -Operation 'lire' -RequeteNommeeMain
                $octets = $script:Utf8.GetBytes($sqlNom)
            } elseif ($Operation -ceq 'executer') {
                $chemin = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Fichier)
                if (-not (Test-Path -LiteralPath $chemin -PathType Leaf)) { Stop-PgAlphaRefus 'P11' 'fichier SQL absent.' }
                if ((Get-Item -LiteralPath $chemin).Length -gt 1048576) { Stop-PgAlphaRefus 'P11' 'fichier SQL trop long (1 Mo au plus).' }
                $octets = [System.IO.File]::ReadAllBytes($chemin)
                $sha = Get-PgAlphaSha256Octets -Octets $octets
                $ref = $(if ($AutorisesRef) { & $AutorisesRef } else { Read-PgAlphaFichierMain -CheminRelatif $script:ReferenceAutorises -Libelle 'liste des fichiers SQL autorises' })
                $entree = Test-PgAlphaFichierAutorise -Sha $sha -Cible $Cible -Liste (ConvertFrom-PgAlphaAutorises -Texte ([string]$ref))
                if ($octets.Length -ge 3 -and $octets[0] -eq 0xEF -and $octets[1] -eq 0xBB -and $octets[2] -eq 0xBF) { Stop-PgAlphaRefus 'P11' 'fichier SQL avec BOM : non admis.' }
                try { $texte = (New-Object System.Text.UTF8Encoding($false, $true)).GetString($octets) } catch { Stop-PgAlphaRefus 'P11' 'fichier SQL non UTF-8.' }
                $porteAutorisee = ($Cible -ceq 'FANZONE' -and $role -ceq 'nils_deploiement_fz' -and ($entree.Porte -eq $true))
                $script:Ctx.Porte = $porteAutorisee
                Test-PgAlphaTexteSql -Texte $texte -Operation $Operation -FichierAutorise -PorteAutorisee:$porteAutorisee
            } else {
                if ($Requete.Length -gt 100000) { Stop-PgAlphaRefus 'P1' '-Requete trop longue.' }
                Test-PgAlphaTexteSql -Texte $Requete -Operation $Operation
                $octets = $script:Utf8.GetBytes($Requete)
            }
            $script:Ctx.ShaSql = Get-PgAlphaSha256Octets -Octets $octets

            # Verification de psql.
            if ($ModeTest) {
                if ($null -eq $Executeur) { Stop-PgAlphaRefus 'P1' 'en -ModeTest, un executeur simule est obligatoire (aucun psql).' }
                $exec = $Executeur
            } else {
                if (-not (Test-Path -LiteralPath $pol.Psql -PathType Leaf)) { Stop-PgAlphaTech 'psql absent du chemin de la politique.' }
                $exec = { param($Req) Invoke-PgAlphaPsqlReel -Req $Req }
            }
            $envP = Get-PgAlphaEnvironnement -Racine $racine
            $rv = & $exec @{ Mode = 'version'; Exe = $pol.Psql; Args = '--version'; Env = $envP; Stdin = $null; TimeoutMs = 15000 }
            $ver = Get-PgAlphaVersionPsql -Texte ([string]$rv.Out)
            if ($ver -lt 0) { Stop-PgAlphaTech 'version de psql illisible.' }
            if ($ver -lt $script:VersionPsqlMin) { Stop-PgAlphaRefus 'P4' 'psql trop ancien (version 16 au moins requise).' }

            $lecture = ($Operation -ceq 'verifier' -or $Operation -ceq 'lire')
            $annuler = ($Essai.IsPresent -or $lecture)
            $long = ($Operation -ceq 'executer')
            $nonce = New-PgAlphaNonce
            $script:Ctx.Secrets += $nonce
            $stdin = New-PgAlphaEnveloppe -Cible $Cible -Role $role -Delais $pol.Delais -LectureSeule $lecture -Annuler $annuler -Contenu $octets -Long $long -Nonce $nonce
            $tmo = ($(if ($long) { $pol.Delais.Executer } else { $pol.Delais.Statement }) + 30) * 1000
            $script:Ctx.NbSql++
            $r = & $exec @{ Mode = 'sql'; Exe = $pol.Psql; Args = ('-X -w -q -v ON_ERROR_STOP=1 -P pager=off -f - service=' + $svc.Service); Env = $envP; Stdin = $stdin; TimeoutMs = $tmo }
            if ($r.Timeout) { Stop-PgAlphaTech 'delai du processus depasse : psql arrete (aucun COMMIT confirme).' }
            $out = [string]$r.Out
            $err = [string]$r.Err
            $g = [regex]::Match($err + "`n" + $out, 'NILS_GARDE_(G[1-4])')
            if ($g.Success) { Stop-PgAlphaRefus $g.Groups[1].Value $script:MessagesGarde[$g.Groups[1].Value] }
            if ($err.Contains('NILS_ENVELOPPE_ROMPUE')) { Stop-PgAlphaRefus 'ENVELOPPE' 'la transaction a ete terminee par le contenu : arret immediat.' }
            if ([int]$r.Code -ne 0) {
                $e2 = Hide-PgAlphaSecrets -Texte $err
                if ($e2.Length -gt 800) { $e2 = $e2.Substring(0, 800) }
                Stop-PgAlphaTech ('psql a echoue (code ' + [int]$r.Code + ') : ' + $e2.Trim())
            }
            if ($Operation -ceq 'verifier' -and -not $out.Contains('NILS_PG_ALPHA_VERIFIER_OK')) { Stop-PgAlphaTech 'verification : reponse inattendue.' }
            if ($Essai) { Write-PgAlphaLigne 'ESSAI : transaction annulee (ROLLBACK), rien n est conserve.' }
            if ($out.Trim()) { Write-PgAlphaLigne (Format-PgAlphaSortie -Texte (Hide-PgAlphaSecrets -Texte $out) -Plafond $pol.Plafond) }
            if ($err.Trim()) { Write-PgAlphaLigne ('[psql] ' + (Format-PgAlphaSortie -Texte (Hide-PgAlphaSecrets -Texte $err) -Plafond @{ Lignes = 20; Octets = 4000 })) }
            if ($Operation -ceq 'verifier') { Write-PgAlphaLigne ('VERIFIER : gardes G1 a G4 satisfaites (' + $Cible + ', ' + $role + ').') }
        } catch {
            $ex = $_.Exception
            $type = $ex.Data['pg_type']
            if ($type -eq 'refus') {
                $code = 2; $resultat = 'refus'; $codeRefus = [string]$ex.Data['pg_code']
                Write-PgAlphaLigne ('REFUS ' + $codeRefus + ' : ' + [string]$ex.Data['pg_msg'])
            } else {
                $code = 1; $resultat = 'erreur'; $codeRefus = 'technique'
                $m = [string]$ex.Data['pg_msg']
                if ([string]::IsNullOrEmpty($m)) { $m = 'erreur inattendue (' + $ex.GetType().Name + ').' }
                Write-PgAlphaLigne ('ERREUR : ' + $m)
            }
        }
        if ($null -ne $dossierJournal) {
            try {
                $ms = [long]([DateTime]::UtcNow - $t0).TotalMilliseconds
                Write-PgAlphaJournal -Dossier $dossierJournal -Agent $Agent -Operation $Operation -Cible $Cible -Role $role -Essai ([bool]$Essai.IsPresent) -Resultat $resultat -Code $codeRefus -DureeMs $ms
            } catch { if ($code -eq 0) { $code = 1 }; Write-PgAlphaLigne 'ERREUR : journal non ecrit.' }
        }
    } finally {
        Unlock-PgAlpha -Verrou $verrou
    }
    $res = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbSql }
    $script:Ctx = $null
    return $res
}
