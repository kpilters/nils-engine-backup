<#
.SYNOPSIS
  Lecture metier de la PRODUCTION FanZone et EOS (ACC-FACTORY, proposition SECURITY section 4, mission ACC-PREP). PowerShell 5.1. Fichier ASCII.
  NON OUVERT : sans la phrase d accord de Kris, l installation de la base et les parametres, ce script ne doit joindre aucune base.

.DESCRIPTION
  -Agent POSEIDON|DEVOS|QUALYS (declaratif, journalise : regle de mandat) ; -Cible FANZONE|EOS ; -Operation :
    verifier    garde seule
    lire        -Requete <SQL> ou -Fichier <f.sql> ; sortie en session plafonnee a 500 lignes
    extraire    -Requete ou -Fichier ; UNE instruction SELECT ou WITH sans point-virgule ; CSV et notice sous extraits_prod\donnees (50000 lignes au plus)
    catalogue   definitions, droits et dependances sous extraits_prod\catalogue\<cible> (remplace a chaque export)
  Chaque envoi : BEGIN READ ONLY, delais SET LOCAL (15 s ; 60 s pour extraire et catalogue), garde dans la meme transaction (role nils_lecture,
  absence du marqueur de recette, identite de la cible, role sans attribut ni appartenance, controle de la section 3 contre la liste jugee), ROLLBACK.
  Parametres de connexion et politique au chemin constant ci-dessous ; sslmode=verify-full seul. Aucun parametre ne permet d en donner un autre.
  Journal hors depot : agent et texte SQL, jamais de resultat. Un appel a la fois. Extraits purges apres 30 jours (a chaque appel).
  Les fonctions de pg_acces_commun.ps1 sont reutilisees ; pg_acces*.ps1 ne sont pas modifies.
  Codes de sortie : 0 succes, 2 refus, 1 erreur technique.
  Le dot-sourcing de ce fichier ne fait que definir des fonctions (essais hors ligne, -ModeTest de Invoke-PgProd).

.EXAMPLE
  .\pg_prod_lecture.ps1 -Agent DEVOS -Cible FANZONE -Operation verifier
  .\pg_prod_lecture.ps1 -Agent POSEIDON -Cible FANZONE -Operation lire -Requete 'select count(*) from resultats__epreuves'
#>
param(
    [string]$Agent,
    [string]$Cible,
    [string]$Operation,
    [string]$Requete,
    [string]$Fichier
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'pg_acces_commun.ps1')

# ---------------------------------------------------------------- constantes

$script:ProdDossier = 'C:\NILS\restreint\pg_prod'
$script:ProdPolitique = 'politique_pg_prod.json'
$script:ProdJournal = 'pg_prod_journal.jsonl'
$script:ProdVerrou = 'pg_prod.lock'
$script:ProdRole = 'nils_lecture'
$script:ProdAgents = @('POSEIDON', 'DEVOS', 'QUALYS')
$script:ProdCibles = @('FANZONE', 'EOS')
$script:ProdOperations = @('verifier', 'lire', 'extraire', 'catalogue')
$script:ProdLignesSession = 500
$script:ProdOctetsSession = 262144
$script:ProdLignesExtrait = 50000
$script:ProdJoursExtrait = 30
$script:ProdDelaiCourt = 15
$script:ProdDelaiLong = 60
# Identite de la cible : vue presente sur elle et absente de l autre.
$script:ProdIdentite = @{
    'FANZONE' = @{ Present = 'resultats__joueurs'; Absent = 'public__conseil_fiches' }
    'EOS' = @{ Present = 'public__conseil_fiches'; Absent = 'resultats__joueurs' }
}
# Ligne de la liste jugee : genre|objet. definer_ecrit n est jamais admis.
$script:ProdMotifJugee = '^(relation|definer_lit|schema_sensible|creation)\|[A-Za-z0-9_ ."(),\[\]]{1,300}\z'
# Texte retenu au catalogue : motif de secret (P0 de la proposition) ou courriel.
$script:ProdMotifSecret = '(xkeysib-|xsmtpsib-|eyJ[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|bearer\s+[A-Za-z0-9._-]{16,}|(secret|token|api_?key|password)\w*[^;=\n]{0,30}:?=\s*''[^'']{8,}'')'
$script:ProdMotifSecretCsv = '(xkeysib-|xsmtpsib-|eyJ[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|bearer\s+[A-Za-z0-9._-]{16,}|(secret|token|api_?key|password)\w*[^;=\n]{0,30}:?=\s*''{1,2}[^'']{8,}'')'
$script:ProdMotifCourriel = '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
$script:ProdMotifDeclencheur = '(authorization|apikey|secret)'
$script:ProdRetenu = '[texte retenu : motif de secret ou de courriel]'

# ---------------------------------------------------------------- chemins, politique, service

function Read-ProdPolitique {
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-PgTech 'politique absente (deposee par Kris).' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 262144) { Stop-PgTech 'politique trop longue.' }
    try { $o = [System.IO.File]::ReadAllText($Fichier, $script:Utf8) | ConvertFrom-Json } catch { Stop-PgTech 'politique illisible (JSON invalide).' }
    if (-not (Test-PgObjet $o)) { Stop-PgTech 'politique invalide.' }
    $psql = Get-PgProp $o 'psql_chemin'
    if ($psql -isnot [string] -or $psql -cnotmatch '^[A-Za-z]:\\[^"<>|*?]+\\psql\.exe$' -or $psql.Contains('..')) { Stop-PgRefus 'POLITIQUE' 'chemin absolu vers psql.exe attendu.' }
    if (-not (Test-PgSousDossier -Chemin $psql -Dossier $script:PrefixeBinairesPg)) { Stop-PgRefus 'POLITIQUE' 'psql doit se trouver sous C:\Program Files\PostgreSQL.' }
    $services = @{}
    $jugee = @{}
    foreach ($c in $script:ProdCibles) {
        $nom = Get-PgProp (Get-PgProp $o 'services') $c
        if ($nom -isnot [string] -or $nom -cnotmatch '^[a-z0-9_]{1,40}$') { Stop-PgTech ('politique invalide : service de ' + $c + '.') }
        $services[$c] = $nom
        $jo = Get-PgProp $o 'jugee'
        $prop = $null
        if (Test-PgObjet $jo) { $prop = $jo.PSObject.Properties[$c] }
        if ($null -eq $prop -or $prop.Value -isnot [System.Array] -or @($prop.Value).Count -gt 500) { Stop-PgTech ('politique invalide : liste jugee de ' + $c + ' (tableau attendu, vide admis).') }
        $l = @()
        foreach ($x in @($prop.Value)) {
            if ($x -isnot [string] -or $x -cnotmatch $script:ProdMotifJugee) { Stop-PgRefus 'POLITIQUE' ('liste jugee de ' + $c + ' : ligne non admise.') }
            $l += $x
        }
        $jugee[$c] = $l
    }
    if ($services['FANZONE'] -ceq $services['EOS']) { Stop-PgTech 'politique invalide : un service par cible.' }
    $dj = Get-PgProp $o 'dossier_journal'
    if ($dj -isnot [string] -or $dj -cnotmatch '^[A-Za-z]:[\\/]') { Stop-PgTech 'politique invalide : dossier du journal (chemin absolu attendu).' }
    $djp = [System.IO.Path]::GetFullPath($dj)
    if (Test-PgSousDossier -Chemin $djp -Dossier $script:DepotRacine) { Stop-PgTech 'politique invalide : le journal ne doit pas etre dans le depot.' }
    if (Test-PgSousDossier -Chemin $djp -Dossier $script:DossierRestreint) { Stop-PgTech 'politique invalide : le journal ne doit pas etre dans le dossier restreint.' }
    return @{ Psql = $psql; Services = $services; Jugee = $jugee; DossierJournal = $djp }
}

function Get-ProdService {
    param([string]$Racine, [string]$Cible, $Pol)
    $nom = $Pol.Services[$Cible]
    $tous = Read-PgServices -Fichier (Join-Path $Racine $script:NomFichierService)
    $mots = Read-PgPgpassMots -Fichier (Join-Path $Racine $script:NomFichierPgpass)
    foreach ($n in $tous.Keys) {
        $s = $tous[$n]
        foreach ($k in @('host', 'user')) { if ($s.ContainsKey($k)) { $script:Ctx.Secrets += $s[$k] } }
        if ($s.ContainsKey('user') -and $s['user'].Contains('.')) { $script:Ctx.Secrets += $s['user'].Substring($s['user'].IndexOf('.') + 1) }
    }
    foreach ($m in $mots) { $script:Ctx.Secrets += $m }
    if (-not $tous.ContainsKey($nom)) { Stop-PgRefus 'SERVICE' ('service absent du fichier de service : ' + $nom + '.') }
    $s = $tous[$nom]
    foreach ($k in @('host', 'port', 'dbname', 'user', 'sslmode', 'sslrootcert')) { if (-not $s.ContainsKey($k) -or -not $s[$k]) { Stop-PgRefus 'SERVICE' ('champ manquant (' + $k + ').') } }
    if ($s['host'] -cnotmatch '^[A-Za-z0-9.-]{3,253}$' -or $s['port'] -cnotmatch '^[0-9]{1,5}$' -or $s['dbname'] -cnotmatch '^[A-Za-z0-9_]{1,63}$') { Stop-PgRefus 'SERVICE' 'valeur invalide.' }
    if ($s['user'] -cne $script:ProdRole -and -not $s['user'].StartsWith($script:ProdRole + '.', [System.StringComparison]::Ordinal)) { Stop-PgRefus 'SERVICE' 'l utilisateur n est pas le role de lecture.' }
    if ($s['sslmode'] -cne 'verify-full') { Stop-PgRefus 'TLS' 'sslmode=verify-full exige.' }
    $ca = Join-Path $Racine $script:NomFichierCa
    if ($s['sslrootcert'] -ine $ca) { Stop-PgRefus 'TLS' 'sslrootcert doit designer le certificat du dossier de connexion.' }
    if (-not (Test-Path -LiteralPath $ca -PathType Leaf)) { Stop-PgRefus 'TLS' 'certificat d autorite absent.' }
    return $nom
}

# ---------------------------------------------------------------- SQL

function New-ProdGarde {
    # Bloc DO dans la meme transaction, avant le contenu. Execute avec search_path = pg_catalog : les noms sortent qualifies.
    param([string]$Cible, [string[]]$Jugee = @())
    foreach ($x in @($Jugee)) { if ($x -cnotmatch $script:ProdMotifJugee) { Stop-PgTech 'garde : ligne jugee invalide.' } }
    $liste = (@($Jugee) | ForEach-Object { "'" + $_ + "'" }) -join ', '
    $id = $script:ProdIdentite[$Cible]
    $g = @'
DO $nils_garde$
DECLARE
  v_r pg_catalog.pg_roles%ROWTYPE;
  v_n bigint;
BEGIN
  IF current_user::text <> '{ROLE}' OR session_user::text <> '{ROLE}' THEN
    RAISE EXCEPTION 'NILS_PROD_G1 : utilisateur connecte different du role de lecture';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'nils_environnement_recette') THEN
    RAISE EXCEPTION 'NILS_PROD_G2 : marqueur de recette present';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'nils_lecture' AND c.relname = '{PRESENT}')
     OR EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'nils_lecture' AND c.relname = '{ABSENT}') THEN
    RAISE EXCEPTION 'NILS_PROD_G3 : identite de la base differente de la cible';
  END IF;
  SELECT * INTO v_r FROM pg_roles WHERE rolname = current_user;
  IF NOT FOUND OR v_r.rolsuper OR v_r.rolinherit OR v_r.rolbypassrls OR v_r.rolcreaterole OR v_r.rolcreatedb OR v_r.rolreplication
     OR EXISTS (SELECT 1 FROM pg_auth_members m WHERE m.member = v_r.oid) THEN
    RAISE EXCEPTION 'NILS_PROD_G4 : le role a un attribut ou une appartenance';
  END IF;
  SELECT count(*) INTO v_n FROM (
    SELECT 'relation|' || c.oid::regclass::text AS ligne FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace
     WHERE c.relkind IN ('r','v','m','p','f') AND s.nspname !~ '^(pg_|information_schema|nils_lecture$)' AND has_schema_privilege(v_r.oid, s.oid, 'usage')
       AND (has_table_privilege(v_r.oid, c.oid, 'select,insert,update,delete,truncate') OR has_any_column_privilege(v_r.oid, c.oid, 'select,insert,update'))
    UNION ALL
    SELECT CASE WHEN p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' THEN 'definer_ecrit|' ELSE 'definer_lit|' END || p.oid::regprocedure::text
      FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace
     WHERE p.prosecdef AND p.prorettype NOT IN ('trigger'::regtype, 'event_trigger'::regtype) AND s.nspname !~ '^(pg_|information_schema)'
       AND has_schema_privilege(v_r.oid, s.oid, 'usage') AND has_function_privilege(v_r.oid, p.oid, 'execute')
    UNION ALL
    SELECT 'schema_sensible|' || s.nspname::text FROM pg_namespace s WHERE s.nspname IN ('auth','vault','net','cron') AND has_schema_privilege(v_r.oid, s.oid, 'usage')
    UNION ALL
    SELECT 'creation|' || s.nspname::text FROM pg_namespace s WHERE has_schema_privilege(v_r.oid, s.oid, 'create') AND s.nspname !~ '^pg_'
  ) k WHERE k.ligne <> ALL (ARRAY[{JUGEE}]::text[]);
  IF v_n <> 0 THEN
    RAISE EXCEPTION 'NILS_PROD_G5 : % ligne(s) du controle hors de la liste jugee', v_n;
  END IF;
END
$nils_garde$;
'@
    $g = $g.Replace('{ROLE}', $script:ProdRole).Replace('{PRESENT}', $id.Present).Replace('{ABSENT}', $id.Absent).Replace('{JUGEE}', $liste)
    return ($g -replace "`r", '')
}

function New-ProdEnveloppe {
    param([string]$Cible, [string[]]$Jugee, [string]$Contenu, [int]$Delai, [string]$Nonce)
    if ($Nonce -cnotmatch '^[0-9a-f]{32}$') { Stop-PgTech 'enveloppe : nonce invalide.' }
    $pre = "BEGIN READ ONLY;`nSET LOCAL client_encoding = 'UTF8';`n"
    $pre += "SET LOCAL statement_timeout = '" + $Delai + "s';`nSET LOCAL lock_timeout = '1s';`nSET LOCAL idle_in_transaction_session_timeout = '30s';`n"
    $pre += "SET LOCAL search_path = pg_catalog;`n"
    $pre += (New-ProdGarde -Cible $Cible -Jugee $Jugee) + "`n"
    $pre += "SET LOCAL search_path = nils_lecture, pg_catalog;`n"
    $pre += "SET LOCAL nils.enveloppe = '" + $Nonce + "';`n"
    $fin = "`n;`nDO `$nils_fin`$`nBEGIN`n  IF pg_catalog.current_setting('nils.enveloppe', true) IS DISTINCT FROM '" + $Nonce + "' THEN`n    RAISE EXCEPTION 'NILS_ENVELOPPE_ROMPUE';`n  END IF;`nEND`n`$nils_fin`$;`nROLLBACK;`n"
    return $script:Utf8.GetBytes($pre + $Contenu + $fin)
}

function Test-ProdSql {
    # Refus : barre oblique inverse, controle de transaction, SET, set_config ; END admis seulement s il ferme un CASE (regles reutilisees de pg_acces).
    param([string]$Texte)
    Test-PgTexteSql -Texte $Texte -Operation 'lire' -FichierAutorise
}

function ConvertTo-ProdExtraction {
    # Une seule instruction SELECT ou WITH, parentheses equilibrees, puis plafond pose cote serveur (une ligne de plus pour constater la troncature).
    param([string]$Texte)
    $res = Get-PgResidu -Texte $Texte
    if ($null -eq $res) { Stop-PgRefus 'EXTRAIRE' 'commentaire, litteral ou identifiant non referme.' }
    if ($res.Contains(';')) { Stop-PgRefus 'EXTRAIRE' 'une seule instruction, sans point-virgule.' }
    if ($res.TrimStart(' ', "`t", "`r", "`n", '(') -notmatch '^(?i)(SELECT|WITH)\b') { Stop-PgRefus 'EXTRAIRE' 'SELECT ou WITH attendu.' }
    $n = 0
    foreach ($ch in $res.ToCharArray()) {
        if ($ch -eq '(') { $n++ } elseif ($ch -eq ')') { $n--; if ($n -lt 0) { Stop-PgRefus 'EXTRAIRE' 'parentheses non equilibrees.' } }
    }
    if ($n -ne 0) { Stop-PgRefus 'EXTRAIRE' 'parentheses non equilibrees.' }
    return "SELECT * FROM (`n" + $Texte + "`n) AS nils_extrait LIMIT " + ($script:ProdLignesExtrait + 1)
}

function Get-ProdCatalogue {
    # Liste fermee de requetes de catalogue. Le texte portant un motif est retenu cote serveur (et reverifie a la reception).
    $q = [ordered]@{}
    $hors = "s.nspname !~ '^(pg_|information_schema)' AND s.nspname <> 'vault'"
    $ext = "NOT EXISTS (SELECT 1 FROM pg_catalog.pg_depend d WHERE d.objid = {0}.oid AND d.deptype = 'e')"
    $m = "'" + $script:ProdMotifSecret.Replace("'", "''") + "|" + $script:ProdMotifCourriel + "'"
    $ret = { param($e) "CASE WHEN (" + $e + ") ~* " + $m + " THEN '" + $script:ProdRetenu + "' ELSE (" + $e + ") END" }
    $q['fonctions'] = "SELECT p.oid::regprocedure::text AS objet, l.lanname AS langage, p.prosecdef AS security_definer, p.provolatile AS volatilite, pg_get_userbyid(p.proowner) AS proprietaire, " + (& $ret "CASE WHEN p.prokind IN ('f','p') THEN pg_get_functiondef(p.oid) ELSE '' END") + " AS definition FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace JOIN pg_language l ON l.oid = p.prolang WHERE " + $hors + " AND " + ($ext -f 'p') + " ORDER BY 1"
    $q['vues'] = "SELECT c.oid::regclass::text AS objet, c.relkind AS genre, " + (& $ret "pg_get_viewdef(c.oid)") + " AS definition FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE c.relkind IN ('v','m') AND " + $hors + " AND " + ($ext -f 'c') + " ORDER BY 1"
    $d = "pg_get_triggerdef(t.oid)"
    $q['declencheurs'] = "SELECT t.tgrelid::regclass::text || ' : ' || t.tgname AS objet, CASE WHEN " + $d + " ~* " + $m + " OR " + $d + " ~* '" + $script:ProdMotifDeclencheur + "' THEN '" + $script:ProdRetenu + "' ELSE " + $d + " END AS definition FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace s ON s.oid = c.relnamespace WHERE NOT t.tgisinternal AND " + $hors + " ORDER BY 1"
    $q['politiques'] = "SELECT schemaname || '.' || tablename || ' : ' || policyname AS objet, cmd, roles::text AS roles, " + (& $ret "coalesce(qual,'') || ' | check : ' || coalesce(with_check,'')") + " AS expression FROM pg_policies ORDER BY 1"
    $q['colonnes'] = "SELECT c.oid::regclass::text AS objet, a.attnum AS rang, a.attname AS colonne, format_type(a.atttypid, a.atttypmod) AS type, a.attnotnull AS non_nul, " + (& $ret "coalesce(pg_get_expr(f.adbin, f.adrelid),'')") + " AS defaut FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace JOIN pg_attribute a ON a.attrelid = c.oid AND a.attnum > 0 AND NOT a.attisdropped LEFT JOIN pg_attrdef f ON f.adrelid = c.oid AND f.adnum = a.attnum WHERE c.relkind IN ('r','v','m','p','f') AND " + $hors + " ORDER BY 1, 2"
    $q['contraintes'] = "SELECT k.conrelid::regclass::text || ' : ' || k.conname AS objet, " + (& $ret "pg_get_constraintdef(k.oid)") + " AS definition FROM pg_constraint k JOIN pg_namespace s ON s.oid = k.connamespace WHERE k.conrelid <> 0 AND " + $hors + " ORDER BY 1"
    $q['index'] = "SELECT schemaname || '.' || indexname AS objet, " + (& $ret "indexdef") + " AS definition FROM pg_indexes WHERE schemaname !~ '^(pg_|information_schema)' AND schemaname <> 'vault' ORDER BY 1"
    $q['droits'] = "SELECT 'relation' AS genre, c.oid::regclass::text AS objet, pg_get_userbyid(c.relowner) AS proprietaire, coalesce(c.relacl::text,'') AS droits, c.relrowsecurity::text AS rls FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE c.relkind IN ('r','v','m','p','f','S') AND " + $hors + " UNION ALL SELECT 'fonction', p.oid::regprocedure::text, pg_get_userbyid(p.proowner), coalesce(p.proacl::text,''), '' FROM pg_proc p JOIN pg_namespace s ON s.oid = p.pronamespace WHERE " + $hors + " AND " + ($ext -f 'p') + " UNION ALL SELECT 'schema', s.nspname::text, pg_get_userbyid(s.nspowner), coalesce(s.nspacl::text,''), '' FROM pg_namespace s WHERE " + $hors + " ORDER BY 1, 2"
    $q['dependances'] = "SELECT DISTINCT 'vue' AS genre, r.ev_class::regclass::text AS objet, d.refobjid::regclass::text AS depend_de FROM pg_rewrite r JOIN pg_depend d ON d.classid = 'pg_rewrite'::regclass AND d.objid = r.oid AND d.refclassid = 'pg_class'::regclass AND d.refobjid <> r.ev_class JOIN pg_class c ON c.oid = r.ev_class JOIN pg_namespace s ON s.oid = c.relnamespace WHERE " + $hors + " UNION ALL SELECT 'cle_etrangere', k.conrelid::regclass::text, k.confrelid::regclass::text FROM pg_constraint k JOIN pg_namespace s ON s.oid = k.connamespace WHERE k.contype = 'f' AND " + $hors + " UNION ALL SELECT 'declencheur', t.tgrelid::regclass::text, t.tgfoid::regprocedure::text FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace s ON s.oid = c.relnamespace WHERE NOT t.tgisinternal AND " + $hors + " ORDER BY 1, 2, 3"
    return $q
}

# ---------------------------------------------------------------- sorties

function Hide-ProdSecrets {
    # Sur les donnees et le journal : seules les valeurs des fichiers de connexion et les hotes du fournisseur sont masques
    # (le masquage large de pg_acces, adresses IPv6 comprises, abimerait le SQL du type x::date).
    param([string]$Texte)
    $t = [string]$Texte
    if ($null -ne $script:Ctx) {
        $opt = [System.Text.RegularExpressions.RegexOptions]::IgnoreCase -bor [System.Text.RegularExpressions.RegexOptions]::CultureInvariant
        $liste = @($script:Ctx.Secrets | Where-Object { $_ -and ([string]$_).Length -ge 4 } | Sort-Object -Property @{ Expression = { ([string]$_).Length }; Descending = $true })
        foreach ($s in $liste) { $t = [regex]::Replace($t, [regex]::Escape([string]$s), $script:Expurge, $opt) }
    }
    return [regex]::Replace($t, '(?i)[a-z0-9._-]*\bsupabase\.(?:co|com)\b', $script:Expurge)
}

function Split-ProdCsv {
    # Decoupe un CSV en enregistrements (un saut de ligne entre guillemets ne separe pas). -Max : arret apres Max enregistrements.
    param([string]$Texte, [int]$Max)
    $res = New-Object 'System.Collections.Generic.List[string]'
    $debut = 0; $i = 0; $dans = $false; $n = $Texte.Length
    $marques = [char[]]@('"', "`n")
    while ($i -lt $n -and $res.Count -lt $Max) {
        $k = $Texte.IndexOfAny($marques, $i)
        if ($k -lt 0) { break }
        if ($Texte[$k] -eq '"') { $dans = -not $dans }
        elseif (-not $dans) { $res.Add($Texte.Substring($debut, $k - $debut).TrimEnd("`r")); $debut = $k + 1 }
        $i = $k + 1
    }
    if ($debut -lt $n -and $res.Count -lt $Max) { $res.Add($Texte.Substring($debut).TrimEnd("`r")) }
    return , $res
}

function Protect-ProdCatalogue {
    # Seconde barriere : un enregistrement portant encore un motif est remplace (nom de l objet seul, s il est lui-meme sans motif).
    param([string]$Csv, [string]$Genre)
    $enr = Split-ProdCsv -Texte $Csv -Max ([int]::MaxValue)
    $sortie = New-Object 'System.Collections.Generic.List[string]'
    $retenus = 0
    foreach ($e in $enr) {
        $touche = ($e -imatch $script:ProdMotifSecretCsv) -or ($e -imatch $script:ProdMotifCourriel) -or ($Genre -ceq 'declencheurs' -and $e -imatch $script:ProdMotifDeclencheur)
        if ($touche -and $sortie.Count -gt 0) {
            $m = [regex]::Match($e, '^(?:"(?:[^"]|"")*"|[^",]*)')
            $nom = $m.Value
            if ($nom -imatch $script:ProdMotifSecretCsv -or $nom -imatch $script:ProdMotifCourriel -or $nom -imatch $script:ProdMotifDeclencheur) { $nom = '(nom retenu)' }
            $sortie.Add($nom + ',"' + $script:ProdRetenu + '"')
            $retenus++
        } else {
            if ($e.Contains($script:ProdRetenu)) { $retenus++ }
            $sortie.Add($e)
        }
    }
    return @{ Texte = (($sortie -join "`n") + "`n"); Retenus = $retenus; Lignes = [Math]::Max(0, $sortie.Count - 1) }
}

function Test-ProdIgnore {
    param([string]$Depot)
    $f = Join-Path $Depot '.gitignore'
    if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { return $false }
    return (@([System.IO.File]::ReadAllLines($f) | Where-Object { $_.Trim() -ceq 'extraits_prod/' }).Count -gt 0)
}

function Remove-ProdAnciens {
    # Purge : seuls les fichiers au nom produit par ce script, directement dans le dossier des donnees, plus vieux que 30 jours (date du nom).
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier -PathType Container)) { return 0 }
    $limite = [DateTime]::UtcNow.AddDays(-$script:ProdJoursExtrait)
    $n = 0
    foreach ($f in @(Get-ChildItem -LiteralPath $Dossier -File)) {
        $m = [regex]::Match($f.Name, '^(?:FANZONE|EOS)_([0-9]{8}T[0-9]{9}Z)_(?:POSEIDON|DEVOS|QUALYS)\.(?:csv|notice\.txt)\z')
        if (-not $m.Success) { continue }
        $d = [DateTime]::MinValue
        $styles = [System.Globalization.DateTimeStyles]::AssumeUniversal -bor [System.Globalization.DateTimeStyles]::AdjustToUniversal
        if (-not [DateTime]::TryParseExact($m.Groups[1].Value, "yyyyMMdd'T'HHmmssfff'Z'", [System.Globalization.CultureInfo]::InvariantCulture, $styles, [ref]$d)) { continue }
        if ($d -lt $limite) { Remove-Item -LiteralPath $f.FullName -Force; $n++ }
    }
    return $n
}

function Write-ProdJournal {
    param([string]$Dossier, [string]$Agent, [string]$Operation, [string]$Cible, [string]$Sql, [string]$Resultat, [string]$Code, [long]$DureeMs)
    $ligne = [ordered]@{
        horodatage = [DateTimeOffset]::UtcNow.ToString('o')
        agent = $Agent
        operation = $Operation
        cible = $Cible
        sql = $(if ($Sql) { Hide-ProdSecrets -Texte $Sql } else { $null })
        resultat = $Resultat
        code = $Code
        duree_ms = $DureeMs
    }
    [System.IO.File]::AppendAllText((Join-Path $Dossier $script:ProdJournal), ((ConvertTo-Json -InputObject $ligne -Compress) + "`n"), $script:Utf8)
}

function Lock-ProdAcces {
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier $script:ProdVerrou
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { Stop-PgRefus 'VERROU' 'un autre appel est en cours (un seul a la fois).' }
    return @{ flux = $fs; chemin = $f }
}

# ---------------------------------------------------------------- envoi

function Invoke-ProdEnvoi {
    # Un envoi a psql : enveloppe, interpretation des refus. Rend la sortie standard brute.
    param($Exec, $Pol, [string]$Racine, [string]$Service, [string]$Cible, [string]$Contenu, [int]$Delai, [bool]$Csv)
    $nonce = New-PgNonce
    $stdin = New-ProdEnveloppe -Cible $Cible -Jugee $Pol.Jugee[$Cible] -Contenu $Contenu -Delai $Delai -Nonce $nonce
    $envP = Get-PgEnvironnement -Racine $Racine
    $envP['PGAPPNAME'] = 'nils_pg_prod'
    $fmt = $(if ($Csv) { '--csv ' } else { '' })
    $script:Ctx.NbSql++
    $r = & $Exec @{ Mode = 'sql'; Exe = $Pol.Psql; Args = ('-X -w -q ' + $fmt + '-v ON_ERROR_STOP=1 -P pager=off -f - service=' + $Service); Env = $envP; Stdin = $stdin; TimeoutMs = (($Delai + 30) * 1000) }
    if ($r.Timeout) { Stop-PgTech 'delai du processus depasse : psql arrete.' }
    $err = [string]$r.Err
    $g = [regex]::Match($err, 'NILS_PROD_(G[1-5])(?: : ([^\r\n]{0,200}))?')
    if ($g.Success) { Stop-PgRefus $g.Groups[1].Value ('garde : ' + $g.Groups[2].Value) }
    if ($err.Contains('NILS_ENVELOPPE_ROMPUE')) { Stop-PgRefus 'ENVELOPPE' 'la transaction a ete terminee par le contenu. Arret et compte rendu.' }
    if ([int]$r.Code -ne 0) {
        $e2 = Hide-PgSecrets -Texte $err
        if ($e2.Length -gt 800) { $e2 = $e2.Substring(0, 800) }
        Stop-PgTech ('psql a echoue (code ' + [int]$r.Code + ') : ' + $e2.Trim())
    }
    return [string]$r.Out
}

function Invoke-PgProd {
    # Rend @{ Code ; Texte ; Requetes }. -RacineTest et -Executeur : -ModeTest seulement (psql simule) ; absents des parametres du script.
    param([string]$Agent, [string]$Cible, [string]$Operation, [string]$Requete, [string]$Fichier, [switch]$ModeTest, [string]$RacineTest, [scriptblock]$Executeur)
    $script:Ctx = @{ Secrets = @(); Sortie = (New-Object System.Collections.ArrayList); NbSql = 0; ShaSql = $null; Reserve = $null; G4 = @() }
    $code = 0; $resultat = 'ok'; $codeRefus = 'ok'; $verrou = $null; $dossierJournal = $null; $sql = $null
    $t0 = [DateTime]::UtcNow
    try {
        try {
            if (-not $ModeTest -and ($Executeur -or $RacineTest)) { Stop-PgRefus 'ARGUMENT' 'executeur et racine simules : -ModeTest seulement.' }
            if ($script:ProdAgents -cnotcontains $Agent) { Stop-PgRefus 'ARGUMENT' '-Agent POSEIDON, DEVOS ou QUALYS est obligatoire.' }
            if ($script:ProdCibles -cnotcontains $Cible) { Stop-PgRefus 'ARGUMENT' '-Cible FANZONE ou EOS est obligatoire.' }
            if ($script:ProdOperations -cnotcontains $Operation) { Stop-PgRefus 'ARGUMENT' '-Operation verifier, lire, extraire ou catalogue.' }
            if ($ModeTest) {
                $racine = Resolve-PgRacine -RacineTest $RacineTest -ModeTest
                if ($null -eq $Executeur) { Stop-PgRefus 'ARGUMENT' 'en -ModeTest, un executeur simule est obligatoire.' }
                $depot = Join-Path $racine 'depot'
            } else {
                $racine = $script:ProdDossier
                $depot = $script:DepotRacine
            }
            $extraits = Join-Path $depot 'extraits_prod'
            $pol = Read-ProdPolitique -Fichier (Join-Path $racine $script:ProdPolitique)
            $verrou = Lock-ProdAcces -Dossier $pol.DossierJournal
            $dossierJournal = $pol.DossierJournal
            $purges = Remove-ProdAnciens -Dossier (Join-Path $extraits 'donnees')
            if ($purges -gt 0) { Write-PgLigne ('PURGE : ' + $purges + ' fichier(s) d extrait de plus de ' + $script:ProdJoursExtrait + ' jours supprime(s).') }

            $avecSql = @('lire', 'extraire') -ccontains $Operation
            if (-not $avecSql -and ($Requete -or $Fichier)) { Stop-PgRefus 'ARGUMENT' '-Requete et -Fichier ne servent qu a lire et extraire.' }
            $contenu = $null
            if ($avecSql) {
                if ([bool]$Requete -eq [bool]$Fichier) { Stop-PgRefus 'ARGUMENT' 'une requete : -Requete ou -Fichier, un seul des deux.' }
                if ($Fichier) {
                    $chemin = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Fichier)
                    if ($chemin -notmatch '(?i)\.sql\z' -or (Test-PgSousDossier -Chemin $chemin -Dossier $script:DossierRestreint) -or -not (Test-Path -LiteralPath $chemin -PathType Leaf)) { Stop-PgRefus 'ARGUMENT' 'fichier .sql absent ou non admis.' }
                    if ((Get-Item -LiteralPath $chemin).Length -gt 100000) { Stop-PgRefus 'ARGUMENT' 'fichier trop long.' }
                    $contenu = [System.IO.File]::ReadAllText($chemin, $script:Utf8)
                } else { $contenu = $Requete }
                if (-not $contenu.Trim() -or $contenu.Length -gt 100000) { Stop-PgRefus 'ARGUMENT' 'requete vide ou trop longue.' }
                $sql = $contenu
                Test-ProdSql -Texte $contenu
                if ($Operation -ceq 'extraire') { $contenu = ConvertTo-ProdExtraction -Texte $contenu }
            }
            if (@('extraire', 'catalogue') -ccontains $Operation -and -not (Test-ProdIgnore -Depot $depot)) { Stop-PgRefus 'GIT' 'la ligne extraits_prod/ manque dans .gitignore : aucun extrait ecrit.' }
            $service = Get-ProdService -Racine $racine -Cible $Cible -Pol $pol

            if ($ModeTest) { $exec = $Executeur } else {
                if (-not (Test-Path -LiteralPath $pol.Psql -PathType Leaf)) { Stop-PgTech 'psql absent du chemin de la politique.' }
                $exec = { param($Req) Invoke-PgPsqlReel -Req $Req }
            }
            $rv = & $exec @{ Mode = 'version'; Exe = $pol.Psql; Args = '--version'; Env = (Get-PgEnvironnement -Racine $racine); Stdin = $null; TimeoutMs = 15000 }
            if ((Get-PgVersionPsql -Texte ([string]$rv.Out)) -lt $script:VersionPsqlMin) { Stop-PgRefus 'PSQL' 'psql 16 au moins requis.' }
            $commun = @{ Exec = $exec; Pol = $pol; Racine = $racine; Service = $service; Cible = $Cible }
            $horo = [DateTime]::UtcNow.ToString("yyyyMMdd'T'HHmmssfff'Z'", [System.Globalization.CultureInfo]::InvariantCulture)

            if ($Operation -ceq 'verifier') {
                $out = Invoke-ProdEnvoi @commun -Contenu "SELECT 'NILS_PROD_VERIFIER_OK' AS resultat, current_user AS role_courant" -Delai $script:ProdDelaiCourt -Csv $false
                if (-not $out.Contains('NILS_PROD_VERIFIER_OK')) { Stop-PgTech 'verification : reponse inattendue.' }
                Write-PgLigne ('VERIFIER : garde satisfaite (' + $Cible + ', ' + $script:ProdRole + ').')
            } elseif ($Operation -ceq 'lire') {
                $out = Invoke-ProdEnvoi @commun -Contenu $contenu -Delai $script:ProdDelaiCourt -Csv $false
                # Expurger avant de tronquer.
                $t = Format-PgSortie -Texte (Hide-ProdSecrets -Texte $out) -Plafond @{ Lignes = $script:ProdLignesSession; Octets = $script:ProdOctetsSession }
                [void]$script:Ctx.Sortie.Add($t)
            } elseif ($Operation -ceq 'extraire') {
                $out = Invoke-ProdEnvoi @commun -Contenu $contenu -Delai $script:ProdDelaiLong -Csv $true
                # En-tete + plafond + une ligne temoin.
                $enr = Split-ProdCsv -Texte (Hide-ProdSecrets -Texte $out) -Max ($script:ProdLignesExtrait + 2)
                $tronque = ($enr.Count -gt ($script:ProdLignesExtrait + 1))
                if ($tronque) { $enr.RemoveRange($script:ProdLignesExtrait + 1, $enr.Count - $script:ProdLignesExtrait - 1) }
                $lignes = [Math]::Max(0, $enr.Count - 1)
                $dd = Join-Path $extraits 'donnees'
                [void](New-Item -ItemType Directory -Force -Path $dd)
                $base = $Cible + '_' + $horo + '_' + $Agent
                [System.IO.File]::WriteAllText((Join-Path $dd ($base + '.csv')), (($enr -join "`n") + "`n"), $script:Utf8)
                $notice = "base : $Cible (production)`ndate (UTC) : $horo`nagent : $Agent`nlignes : $lignes`ntronque au plafond de $($script:ProdLignesExtrait) : $(if ($tronque) { 'OUI' } else { 'non' })`npurge : apres $($script:ProdJoursExtrait) jours`nrequete :`n$(Hide-ProdSecrets -Texte $sql)`n"
                [System.IO.File]::WriteAllText((Join-Path $dd ($base + '.notice.txt')), $notice, $script:Utf8)
                Write-PgLigne ('EXTRAIT : ' + (Join-Path $dd ($base + '.csv')) + ' (' + $lignes + ' lignes' + $(if ($tronque) { ', TRONQUE' } else { '' }) + ').')
            } else {
                $dc = Join-Path (Join-Path $extraits 'catalogue') $Cible
                $res = [ordered]@{}
                $q = Get-ProdCatalogue
                foreach ($k in $q.Keys) {
                    $out = Invoke-ProdEnvoi @commun -Contenu $q[$k] -Delai $script:ProdDelaiLong -Csv $true
                    $res[$k] = Protect-ProdCatalogue -Csv (Hide-ProdSecrets -Texte $out) -Genre $k
                }
                # Ecriture seulement si toutes les requetes ont abouti : l export remplace le precedent.
                [void](New-Item -ItemType Directory -Force -Path $dc)
                $notice = "base : $Cible (production)`ndate (UTC) : $horo`nagent : $Agent`nversement dans Git : avis SECURITY`n"
                foreach ($k in $res.Keys) {
                    [System.IO.File]::WriteAllText((Join-Path $dc ($k + '.csv')), $res[$k].Texte, $script:Utf8)
                    $notice += "$k : $($res[$k].Lignes) enregistrement(s), $($res[$k].Retenus) texte(s) retenu(s)`n"
                }
                [System.IO.File]::WriteAllText((Join-Path $dc 'notice.txt'), $notice, $script:Utf8)
                Write-PgLigne ('CATALOGUE : ' + $dc)
                Write-PgLigne $notice.TrimEnd()
            }
        } catch {
            $ex = $_.Exception
            if ($ex.Data['pg_type'] -eq 'refus') {
                $code = 2; $resultat = 'refus'; $codeRefus = [string]$ex.Data['pg_code']
                Write-PgLigne ('REFUS ' + $codeRefus + ' : ' + [string]$ex.Data['pg_msg'])
            } else {
                $code = 1; $resultat = 'erreur'; $codeRefus = 'technique'
                $m = [string]$ex.Data['pg_msg']
                if ([string]::IsNullOrEmpty($m)) { $m = 'erreur inattendue (' + $ex.GetType().Name + ').' }
                Write-PgLigne ('ERREUR : ' + $m)
            }
        }
        if ($null -ne $dossierJournal) {
            try {
                Write-ProdJournal -Dossier $dossierJournal -Agent $Agent -Operation $Operation -Cible $Cible -Sql $sql -Resultat $resultat -Code $codeRefus -DureeMs ([long]([DateTime]::UtcNow - $t0).TotalMilliseconds)
            } catch { if ($code -eq 0) { $code = 1 }; Write-PgLigne 'ERREUR : journal non ecrit.' }
        }
    } finally {
        Unlock-PgAcces -Verrou $verrou
    }
    $r = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbSql }
    $script:Ctx = $null
    return $r
}

if ($MyInvocation.InvocationName -ne '.') {
    $res = Invoke-PgProd -Agent $Agent -Cible $Cible -Operation $Operation -Requete $Requete -Fichier $Fichier
    if ($res.Texte) { Write-Output $res.Texte }
    exit $res.Code
}
