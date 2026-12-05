# Essais hors ligne d ACC-PREP : outils\pg_prod_lecture.ps1 contre un psql SIMULE, et coherence du perimetre avec les definitions.
# Aucune base, aucun psql, aucun acces au dossier restreint. N ecrit que sous -Travail (hors depot). PowerShell 5.1. Fichier ASCII.
param([Parameter(Mandatory = $true)][string]$Travail, [string]$Definitions = 'C:\NILS\depot_cartes\core')
$ErrorActionPreference = 'Stop'
$depotReel = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..'))
$acces = Join-Path $depotReel 'engine\acces_factory'
$scriptProd = Join-Path $depotReel 'outils\pg_prod_lecture.ps1'
$plein = [System.IO.Path]::GetFullPath($Travail)
if ($plein.StartsWith($depotReel, [System.StringComparison]::OrdinalIgnoreCase)) { throw 'le dossier de travail doit etre hors du depot' }
. $scriptProd

$script:nOk = 0
$script:echecs = New-Object System.Collections.ArrayList
function Assert-Vrai { param([string]$Nom, $Cond) if ($Cond) { $script:nOk++ } else { [void]$script:echecs.Add($Nom); Write-Host ('ECHEC ' + $Nom) } }

$utf8 = New-Object System.Text.UTF8Encoding($false)
$racine = Join-Path $plein ('run_' + [DateTime]::UtcNow.ToString('yyyyMMddHHmmssfff'))
$depot = Join-Path $racine 'depot'
$journal = Join-Path $racine 'journal'
[void](New-Item -ItemType Directory -Force -Path $depot, $journal)
function Set-Fichier { param([string]$Chemin, [string]$Texte) [System.IO.File]::WriteAllText($Chemin, $Texte, $utf8) }
$mdp = 'motdepasse-fictif-0001'
function Set-Service {
    param([string]$Mode = 'verify-full', [string]$User = 'nils_lecture.reffictive000')
    $ca = Join-Path $racine 'supabase_ca.crt'
    $t = ''
    foreach ($s in @('nils_prod_fanzone', 'nils_prod_eos')) { $t += "[$s]`nhost=base.fictive.invalid`nport=5432`ndbname=postgres`nuser=$User`nsslmode=$Mode`nsslrootcert=$ca`n" }
    Set-Fichier (Join-Path $racine 'pg_service.conf') $t
}
Set-Service
Set-Fichier (Join-Path $racine 'pgpass.conf') ("base.fictive.invalid:5432:postgres:nils_lecture.reffictive000:" + $mdp + "`n")
Set-Fichier (Join-Path $racine 'supabase_ca.crt') 'certificat fictif'
function Set-Politique {
    param([string[]]$Jugee = @('definer_lit|public.fictive(uuid)'))
    $o = [ordered]@{ psql_chemin = 'C:\Program Files\PostgreSQL\16\bin\psql.exe'; services = @{ FANZONE = 'nils_prod_fanzone'; EOS = 'nils_prod_eos' }; jugee = @{ FANZONE = [object[]]$Jugee; EOS = [object[]]@() }; dossier_journal = $journal }
    Set-Fichier (Join-Path $racine 'politique_pg_prod.json') (ConvertTo-Json -InputObject $o -Depth 5)
}
Set-Politique
Set-Fichier (Join-Path $depot '.gitignore') "*.log`nextraits_prod/`n"

$envois = New-Object System.Collections.ArrayList
$rep = @{ Out = ''; Err = ''; Code = 0 }
$simule = {
    param($Req)
    if ($Req.Mode -eq 'version') { return @{ Code = 0; Out = 'psql (PostgreSQL) 16.4'; Err = ''; Timeout = $false } }
    $t = [System.Text.Encoding]::UTF8.GetString($Req.Stdin)
    [void]$envois.Add(@{ Sql = $t; Args = $Req.Args; App = $Req.Env['PGAPPNAME'] })
    return @{ Code = $rep.Code; Out = $rep.Out; Err = $rep.Err; Timeout = $false }
}
function Invoke-Essai {
    param([string]$Agent = 'DEVOS', [string]$Cible = 'FANZONE', [string]$Op = 'lire', [string]$Requete, [string]$Fichier, [string]$Out = '', [string]$Err = '', [int]$Code = 0)
    $envois.Clear(); $rep.Out = $Out; $rep.Err = $Err; $rep.Code = $Code
    return (Invoke-PgProd -Agent $Agent -Cible $Cible -Operation $Op -Requete $Requete -Fichier $Fichier -ModeTest -RacineTest $racine -Executeur $simule)
}

# --- arguments
foreach ($cas in @(@('ATHENA', 'FANZONE', 'lire'), @('', 'FANZONE', 'lire'), @('DEVOS', 'RECETTE', 'lire'), @('DEVOS', 'FANZONE', 'executer'), @('DEVOS', 'FANZONE', 'synthetique'))) {
    $r = Invoke-Essai -Agent $cas[0] -Cible $cas[1] -Op $cas[2] -Requete 'select 1'
    Assert-Vrai ('argument refuse ' + ($cas -join '/')) ($r.Code -eq 2 -and $r.Requetes -eq 0)
}
foreach ($a in @('POSEIDON', 'DEVOS', 'QUALYS')) { $r = Invoke-Essai -Agent $a -Requete 'select 1' -Out 'x'; Assert-Vrai ('agent admis ' + $a) ($r.Code -eq 0) }
$r = Invoke-Essai -Op lire; Assert-Vrai 'lire sans requete' ($r.Code -eq 2)
$r = Invoke-Essai -Op verifier -Requete 'select 1'; Assert-Vrai 'verifier avec requete' ($r.Code -eq 2)

# --- SQL refuse sans aucun envoi
$refus = [ordered]@{
    'barre oblique' = 'select 1 \! dir'; 'commit' = 'select 1; COMMIT'; 'commit commente' = 'select 1; com/**/mit; commit'
    'rollback' = 'rollback; select 1'; 'set_config' = "select set_config('a.b','1',true)"; 'set' = 'select 1; set transaction_read_only = off'
    'begin' = 'begin; select 1'; 'end seul' = 'select 1; end'; 'end transaction' = 'select 1; end transaction'; 'reset' = 'reset all'
}
foreach ($k in $refus.Keys) { $r = Invoke-Essai -Requete $refus[$k]; Assert-Vrai ('sql refuse : ' + $k) ($r.Code -eq 2 -and $r.Requetes -eq 0) }
$r = Invoke-Essai -Requete 'select case when 1 = 1 then 2 else 3 end' -Out "2`n"
Assert-Vrai 'CASE END admis' ($r.Code -eq 0 -and $r.Requetes -eq 1)

# --- enveloppe
$s = $envois[0].Sql
Assert-Vrai 'BEGIN READ ONLY en tete' ($s.StartsWith("BEGIN READ ONLY;"))
Assert-Vrai 'ROLLBACK en fin, aucun COMMIT' ($s.TrimEnd().EndsWith('ROLLBACK;') -and $s -notmatch '(?im)^\s*COMMIT')
Assert-Vrai 'delai 15 s' ($s.Contains("SET LOCAL statement_timeout = '15s'"))
Assert-Vrai 'garde avant contenu' ($s.IndexOf('NILS_PROD_G5') -lt $s.IndexOf('select case'))
Assert-Vrai 'garde : marqueur, identite, liste jugee' ($s.Contains('nils_environnement_recette') -and $s.Contains("c.relname = 'resultats__joueurs'") -and $s.Contains("ARRAY['definer_lit|public.fictive(uuid)']::text[]"))
Assert-Vrai 'service FanZone et application' ($envois[0].Args.EndsWith('service=nils_prod_fanzone') -and $envois[0].App -ceq 'nils_pg_prod')
$r = Invoke-Essai -Cible EOS -Op verifier -Out "resultat | role`nNILS_PROD_VERIFIER_OK | nils_lecture`n"
Assert-Vrai 'verifier EOS' ($r.Code -eq 0 -and $envois[0].Sql.Contains("c.relname = 'public__conseil_fiches'") -and $envois[0].Sql.Contains('ARRAY[]::text[]'))
foreach ($g in 1..5) {
    $r = Invoke-Essai -Op verifier -Err ("ERROR:  NILS_PROD_G$g : motif") -Code 3
    Assert-Vrai ('refus de garde G' + $g) ($r.Code -eq 2 -and $r.Texte.Contains("REFUS G$g"))
}
$r = Invoke-Essai -Requete 'select 1' -Err 'ERROR:  NILS_ENVELOPPE_ROMPUE' -Code 3
Assert-Vrai 'enveloppe rompue' ($r.Code -eq 2 -and $r.Texte.Contains('REFUS ENVELOPPE'))
$r = Invoke-Essai -Requete 'select 1' -Err ('could not connect to base.fictive.invalid password ' + $mdp) -Code 2
Assert-Vrai 'erreur expurgee' ($r.Code -eq 1 -and -not $r.Texte.Contains($mdp) -and -not $r.Texte.Contains('base.fictive.invalid'))

# --- plafond de session
$long = ((1..900 | ForEach-Object { 'ligne-resultat-' + $_ }) -join "`n")
$r = Invoke-Essai -Requete 'select 1' -Out $long
$l = $r.Texte -split "`n"
Assert-Vrai 'session plafonnee a 500 lignes' ($l.Count -eq 501 -and $l[499] -ceq 'ligne-resultat-500' -and $l[500].Contains('tronquee'))

# --- journal
$j = [System.IO.File]::ReadAllText((Join-Path $journal 'pg_prod_journal.jsonl'))
Assert-Vrai 'journal : agent et texte SQL' ($j.Contains('"agent":"DEVOS"') -and $j.Contains('select case when 1 = 1'))
Assert-Vrai 'journal : ni resultat ni mot de passe' (-not $j.Contains('ligne-resultat-') -and -not $j.Contains($mdp))

# --- extraire
$dd = Join-Path $depot 'extraits_prod\donnees'
Set-Fichier (Join-Path $depot '.gitignore') "*.log`n"
$r = Invoke-Essai -Op extraire -Requete 'select 1' -Out "a`n1`n"
Assert-Vrai 'extraire refuse sans .gitignore' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and -not (Test-Path -LiteralPath $dd))
Set-Fichier (Join-Path $depot '.gitignore') "extraits_prod/`n"
foreach ($q in @('select 1; select 2', 'delete from t', 'select 1) to stdout --', 'select (1', "select 'a")) {
    $r = Invoke-Essai -Op extraire -Requete $q
    Assert-Vrai ('extraction refusee : ' + $q) ($r.Code -eq 2 -and $r.Requetes -eq 0)
}
[void](New-Item -ItemType Directory -Force -Path $dd)
$vieux = 'FANZONE_' + [DateTime]::UtcNow.AddDays(-31).ToString("yyyyMMdd'T'HHmmssfff'Z'") + '_DEVOS.csv'
$recent = 'FANZONE_' + [DateTime]::UtcNow.AddDays(-29).ToString("yyyyMMdd'T'HHmmssfff'Z'") + '_DEVOS.csv'
foreach ($f in @($vieux, $recent, 'autre.csv')) { Set-Fichier (Join-Path $dd $f) 'x' }
$sqlF = Join-Path $racine 'req.sql'
Set-Fichier $sqlF "select a, b from resultats__epreuves -- commentaire"
$r = Invoke-Essai -Op extraire -Fichier $sqlF -Out "a,b`n1,`"deux`nlignes`"`n2,x::date`n"
$csv = @(Get-ChildItem -LiteralPath $dd -Filter '*.csv' | Where-Object { $_.Name -ne $recent -and $_.Name -ne 'autre.csv' })
Assert-Vrai 'extrait ecrit' ($r.Code -eq 0 -and $csv.Count -eq 1)
Assert-Vrai 'extrait intact et compte (saut de ligne entre guillemets)' ($r.Texte.Contains('(2 lignes)') -and [System.IO.File]::ReadAllText($csv[0].FullName).Contains('x::date'))
$notice = [System.IO.File]::ReadAllText($csv[0].FullName.Replace('.csv', '.notice.txt'))
Assert-Vrai 'notice : requete, date, base' ($notice.Contains('base : FANZONE') -and $notice.Contains('date (UTC)') -and $notice.Contains('from resultats__epreuves'))
Assert-Vrai 'session sans les donnees' (-not $r.Texte.Contains('deux'))
Assert-Vrai 'enveloppe extraction : csv, 60 s, plafond serveur' ($envois[0].Args.Contains('--csv') -and $envois[0].Sql.Contains("statement_timeout = '60s'") -and $envois[0].Sql.Contains('AS nils_extrait LIMIT 50001'))
Assert-Vrai 'purge : ancien supprime, recent et tiers gardes' (-not (Test-Path -LiteralPath (Join-Path $dd $vieux)) -and (Test-Path -LiteralPath (Join-Path $dd $recent)) -and (Test-Path -LiteralPath (Join-Path $dd 'autre.csv')))
Remove-Item -LiteralPath $csv[0].FullName
$gros = "n`n" + ((1..50010 | ForEach-Object { $_ }) -join "`n") + "`n"
$r = Invoke-Essai -Op extraire -Requete 'select n from t' -Out $gros
$csv = @(Get-ChildItem -LiteralPath $dd -Filter '*.csv' | Where-Object { $_.Name -ne $recent -and $_.Name -ne 'autre.csv' })
$nl = @([System.IO.File]::ReadAllLines($csv[0].FullName))
Assert-Vrai 'extrait plafonne a 50000' ($r.Texte.Contains('50000 lignes, TRONQUE') -and $nl.Count -eq 50001 -and $nl[50000] -ceq '50000')

# --- catalogue
$faux = 'xkeysib-' + ('0' * 30)
$sortieCat = "objet,definition`npublic.saine(),`"select 1`"`npublic.fuite(),`"select '$faux'`"`npublic.courrier(),`"-- ecrire a personne@exemple.invalid`"`n"
$r = Invoke-Essai -Op catalogue -Out $sortieCat
$dc = Join-Path $depot 'extraits_prod\catalogue\FANZONE'
Assert-Vrai 'catalogue : 9 envois, 9 fichiers' ($r.Code -eq 0 -and $r.Requetes -eq 9 -and @(Get-ChildItem -LiteralPath $dc -Filter '*.csv').Count -eq 9)
$tout = (@(Get-ChildItem -LiteralPath $dc -File | ForEach-Object { [System.IO.File]::ReadAllText($_.FullName) }) -join "`n")
Assert-Vrai 'catalogue : secret et courriel retenus' (-not $tout.Contains($faux) -and -not $tout.Contains('personne@exemple') -and $tout.Contains('public.fuite(),"[texte retenu') -and $tout.Contains('public.saine()'))
Assert-Vrai 'catalogue : filtre pose aussi cote serveur' ($envois[0].Sql.Contains('xkeysib-') -and $envois[0].Sql.Contains('texte retenu'))
Assert-Vrai 'catalogue : sortie sans definition' (-not $r.Texte.Contains('select 1'))
$r = Invoke-Essai -Op catalogue -Cible EOS -Err 'ERROR:  boum' -Code 3
Assert-Vrai 'catalogue en echec : rien ecrit' ($r.Code -eq 1 -and -not (Test-Path -LiteralPath (Join-Path $depot 'extraits_prod\catalogue\EOS')))

# --- connexion et politique
Set-Service -Mode 'require'; $r = Invoke-Essai -Requete 'select 1'; Assert-Vrai 'require refuse' ($r.Code -eq 2 -and $r.Texte.Contains('REFUS TLS') -and $r.Requetes -eq 0)
Set-Service -User 'postgres'; $r = Invoke-Essai -Requete 'select 1'; Assert-Vrai 'autre utilisateur refuse' ($r.Code -eq 2 -and $r.Requetes -eq 0)
Set-Service
Set-Politique -Jugee @('definer_ecrit|public.x()'); $r = Invoke-Essai -Requete 'select 1'; Assert-Vrai 'definer_ecrit jamais juge' ($r.Code -eq 2 -and $r.Requetes -eq 0)
Set-Politique -Jugee @("relation|a') or true --"); $r = Invoke-Essai -Requete 'select 1'; Assert-Vrai 'ligne jugee injectee refusee' ($r.Code -eq 2 -and $r.Requetes -eq 0)
Set-Politique
$verrou = New-Object System.IO.FileStream((Join-Path $journal 'pg_prod.lock'), [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
$r = Invoke-Essai -Requete 'select 1'; Assert-Vrai 'un appel a la fois' ($r.Code -eq 2 -and $r.Requetes -eq 0)
$verrou.Dispose()
$r = Invoke-PgProd -Agent DEVOS -Cible FANZONE -Operation lire -Requete 'select 1' -Executeur $simule
Assert-Vrai 'executeur simule refuse hors ModeTest' ($r.Code -eq 2 -and $r.Requetes -eq 0)
$cmd = (Get-Command $scriptProd).Parameters.Keys
Assert-Vrai 'aucun parametre de chemin ou de connexion' (@($cmd | Where-Object { $_ -match 'Racine|Executeur|ModeTest|Host|Service|Politique' }).Count -eq 0)
Assert-Vrai 'script en ASCII' (@([System.IO.File]::ReadAllBytes($scriptProd) | Where-Object { $_ -gt 127 }).Count -eq 0)

# --- perimetre : CSV, SQL et definitions
$sqlC = [System.IO.File]::ReadAllText((Join-Path $acces 'sql\02_creation.sql'))
$per = @{}
foreach ($base in @('FANZONE', 'EOS')) {
    $bloc = [regex]::Match($sqlC, "(?s)-- PERIMETRE $base \(debut\)(.*?)-- PERIMETRE $base \(fin\)").Groups[1].Value
    $per[$base] = @{}
    foreach ($m in [regex]::Matches($bloc, "\('([a-z_]+\.[a-z0-9_]+)','\{([^}]*)\}','\{([^}]*)\}',(true|false),'([a-z_]+)'\)")) {
        $per[$base][$m.Groups[1].Value] = @{ Garder = @($m.Groups[2].Value.Split(',') | Where-Object { $_ }); Ecarter = @($m.Groups[3].Value.Split(',') | Where-Object { $_ }); Indiv = ($m.Groups[4].Value -eq 'true'); ColJ = $m.Groups[5].Value }
    }
}
$liste = @(Import-Csv -LiteralPath (Join-Path $acces 'PERIMETRE.csv') -Delimiter ';')
foreach ($base in @('FANZONE', 'EOS')) {
    $inc = @($liste | Where-Object { $_.base -eq $base -and $_.statut -eq 'inclus' } | ForEach-Object { $_.objet } | Sort-Object)
    $dansSql = @($per[$base].Keys | Sort-Object)
    Assert-Vrai ("perimetre $base : CSV = SQL (" + $inc.Count + ')') (($inc -join ',') -ceq ($dansSql -join ','))
}
$tables = @{}
foreach ($f in @('01_tables_cartes.sql', 'calendrier\03_tables_calendrier.sql')) {
    foreach ($ligne in [System.IO.File]::ReadAllLines((Join-Path $Definitions $f))) {
        $m = [regex]::Match($ligne, '^create table (?:if not exists )?([a-z_]+\.[a-z0-9_]+) \((.*)\);\s*$')
        if ($m.Success) {
            $cols = [ordered]@{}; $n = 0; $cur = ''
            foreach ($ch in ($m.Groups[2].Value + ',').ToCharArray()) {
                if ($ch -eq '(' -or $ch -eq '[') { $n++ } elseif ($ch -eq ')' -or $ch -eq ']') { $n-- }
                if ($ch -eq ',' -and $n -eq 0) { $p = $cur.Trim() -split '\s+'; $cols[$p[0].Trim('"')] = $p[1]; $cur = '' } else { $cur += $ch }
            }
            $tables[$m.Groups[1].Value] = $cols
            continue
        }
        $m = [regex]::Match($ligne, '^alter table ([a-z_]+\.[a-z0-9_]+) add column if not exists ([a-z_]+) ([a-z]+)')
        if ($m.Success -and $tables.ContainsKey($m.Groups[1].Value)) { $tables[$m.Groups[1].Value][$m.Groups[2].Value] = $m.Groups[3].Value }
    }
}
$vues = @()
foreach ($ligne in [System.IO.File]::ReadAllLines((Join-Path $Definitions 'calendrier\02_vues_calendrier.sql'))) {
    $m = [regex]::Match($ligne, '^create (?:materialized )?view ([a-z_]+\.[a-z0-9_]+)'); if ($m.Success) { $vues += $m.Groups[1].Value }
}
$connus = @($liste | Where-Object { $_.base -eq 'FANZONE' } | ForEach-Object { $_.objet })
$oublis = @(@($tables.Keys) + $vues | Where-Object { $connus -cnotcontains $_ })
Assert-Vrai ('toute table ou vue des definitions est classee (' + $tables.Count + ' tables) : ' + ($oublis -join ',')) ($oublis.Count -eq 0 -and $tables.Count -ge 70)

# --- filtre des colonnes rejoue sur les definitions (approximation hors base de regenerer())
$ban = [regex]::Match($sqlC, "ban constant text := '([^']+)';").Groups[1].Value
$exposees = @(); $fautes = @()
foreach ($o in @($per['FANZONE'].Keys | Sort-Object)) {
    if (-not $tables.ContainsKey($o)) { continue }
    $p = $per['FANZONE'][$o]; $cols = $tables[$o]; $out = @(); $hors = @()
    foreach ($x in @($p.Garder + $p.Ecarter)) { if (-not $cols.Contains($x)) { $fautes += "$o : colonne inconnue $x" } }
    foreach ($c in $cols.Keys) {
        if ($c -cmatch 'licence') { $out += $c + '_p' }
        elseif ($c -ceq 'membre_id') { $out += 'membre_p' }
        elseif ($p.Ecarter -ccontains $c) { $hors += $c }
        elseif ($p.Garder -ccontains $c) { $out += $c }
        elseif ($c -cmatch $ban -or $cols[$c] -match '^json') { $hors += $c }
        else { $out += $c }
    }
    if ($p.Indiv -and -not ($cols.Contains($p.ColJ) -or @($cols.Keys | Where-Object { $_ -match 'licence' }).Count -gt 0)) { $fautes += "$o : filtre mineurs non etablissable" }
    if (-not $p.Indiv -and @($out | Where-Object { $_ -match '^(joueur_id|membre_p)$|licence' }).Count -gt 0) { $fautes += "$o : lignes par joueur sans filtre mineurs" }
    foreach ($c in $out) { if ($c -match '(prenom|mail|phone|telephone|adresse|token|naissance|user_id|joueur_texte|player_|full_name|nom_ffgolf|nom_norm|licence(?!.*_p$)|^membre_id$)') { $fautes += "$o : colonne interdite $c" } }
    if (@('resultats.joueurs', 'public.merit_players') -ccontains $o -and $out -ccontains 'nom') { $fautes += "$o : nom de joueur expose" }
    $exposees += "$o | exposees : $($out -join ', ') | ecartees : $($hors -join ', ')"
}
foreach ($f in $fautes) { Write-Host $f }
Assert-Vrai 'filtre des colonnes : aucune faute' ($fautes.Count -eq 0)
Set-Fichier (Join-Path $racine 'colonnes_exposees_theoriques.txt') (($exposees -join "`n") + "`n")

Write-Host ("RESULTAT : $($script:nOk) reussis, $($script:echecs.Count) echecs. Traces : $racine")
if ($script:echecs.Count -gt 0) { exit 1 }
exit 0
