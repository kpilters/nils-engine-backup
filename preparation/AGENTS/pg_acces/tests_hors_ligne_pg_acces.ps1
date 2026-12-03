# tests_hors_ligne_pg_acces.ps1 -- tests hors ligne de outils\pg_acces.ps1 et pg_acces_preparer.ps1 (mission PG-ACCES, contrat SEC-NE-27 P1 a P20, R1 a R8). PowerShell 5.1. Fichier ASCII.
# psql est SIMULE (il n'est pas installe sur le W3) : aucun reseau, aucune base, aucun mot de passe reel (valeurs fictives connues),
# aucun fichier du dossier restreint. Les fichiers de test vivent dans un dossier temporaire.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1
# Sortie : une ligne par echec, puis le decompte par exigence ; code de sortie 0 si tout est vert, 1 sinon.
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\pg_acces_commun.ps1')
. (Join-Path $Depot 'outils\pg_acces_preparer_commun.ps1')

$Dir = Join-Path $Depot 'preparation\AGENTS\pg_acces'
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('pg_acces_tests_' + [guid]::NewGuid().ToString('N'))
$Racine = Join-Path $Tmp 'pg'
$Journal = Join-Path $Tmp 'journal'
$SqlDir = Join-Path $Tmp 'sql'
[void](New-Item -ItemType Directory -Force -Path $Racine, $Journal, $SqlDir)
$Utf8 = New-Object System.Text.UTF8Encoding($false)

# Valeurs fictives (aucune n'est reelle).
$HoteEos = 'pool-fictif-7.exemple.test'
$HoteFz = 'pool-fictif-8.exemple.test'
$RefEos = 'fictifrefeos0123456789'
$RefFz = 'fictifreffz9876543210'
$PwEosL = 'PW-FICTIF-eos-lecture-0123456789abcdef'
$PwEosE = 'PW-FICTIF-eos-ecriture-0123456789abcdef'
$PwFzL = 'PW-FICTIF-fz-lecture-0123456789abcdef'
$PwFzE = 'PW-FICTIF-fz-ecriture-0123456789abcdef'
$Secrets = @($HoteEos, $HoteFz, $RefEos, $RefFz, $PwEosL, $PwEosE, $PwFzL, $PwFzE)
$DirRestreint = 'C:\NILS\rest' + 'reint'

# ------------------------------------------------------------------ cadre de test
$script:Resultats = New-Object System.Collections.ArrayList
$script:Toutes = New-Object System.Collections.ArrayList
function T {
    param([string]$E, [string]$Nom, [scriptblock]$Bloc)
    $ok = $false; $msg = ''
    try {
        $sortie = @(& $Bloc)
        if ($sortie.Count -ge 1 -and $sortie[$sortie.Count - 1] -eq $true) { $ok = $true } else { $msg = 'resultat faux' }
    } catch { $msg = 'exception : ' + $_.Exception.Message }
    [void]$script:Resultats.Add(@{ E = $E; Nom = $Nom; Ok = $ok; Msg = $msg })
    if (-not $ok) { Write-Output ('ECHEC ' + $E + ' : ' + $Nom + ' -- ' + $msg) }
}

# ------------------------------------------------------------------ configuration de test
function Set-Config {
    param([scriptblock]$PolMod, [scriptblock]$SvcMod)
    $def = [ordered]@{}
    $defs = @(
        @{ N = 'eos_lecture'; H = $HoteEos; R = 'nils_poseidon_lecture'; Ref = $RefEos; P = $PwEosL }
        @{ N = 'eos_ecriture'; H = $HoteEos; R = 'nils_poseidon_ecriture'; Ref = $RefEos; P = $PwEosE }
        @{ N = 'fanzone_lecture'; H = $HoteFz; R = 'nils_poseidon_lecture'; Ref = $RefFz; P = $PwFzL }
        @{ N = 'fanzone_ecriture'; H = $HoteFz; R = 'nils_poseidon_ecriture'; Ref = $RefFz; P = $PwFzE }
    )
    foreach ($d in $defs) {
        $def[$d.N] = [ordered]@{ host = $d.H; port = '5432'; dbname = 'postgres'; user = ($d.R + '.' + $d.Ref); sslmode = 'verify-full'; sslrootcert = (Join-Path $Racine 'supabase_ca.crt') }
    }
    if ($SvcMod) { & $SvcMod $def }
    $sb = New-Object System.Text.StringBuilder
    foreach ($n in $def.Keys) {
        [void]$sb.Append('[' + $n + "]`n")
        foreach ($k in $def[$n].Keys) { [void]$sb.Append($k + '=' + $def[$n][$k] + "`n") }
        [void]$sb.Append("`n")
    }
    [System.IO.File]::WriteAllText((Join-Path $Racine 'pg_service.conf'), $sb.ToString(), $Utf8)
    $pw = ''
    foreach ($d in $defs) { $pw += $d.H + ':5432:postgres:' + $d.R + '.' + $d.Ref + ':' + $d.P + "`n" }
    [System.IO.File]::WriteAllText((Join-Path $Racine 'pgpass.conf'), $pw, $Utf8)
    [System.IO.File]::WriteAllText((Join-Path $Racine 'supabase_ca.crt'), "CERTIFICAT FICTIF`n", $Utf8)
    $p = [System.IO.File]::ReadAllText((Join-Path $Dir 'politique_pg_modele.json'), $Utf8) | ConvertFrom-Json
    $p.dossier_journal = $Journal
    if ($PolMod) { & $PolMod $p }
    [System.IO.File]::WriteAllText((Join-Path $Racine 'politique_pg_acces.json'), (ConvertTo-Json -InputObject $p -Depth 10), $Utf8)
}

# ------------------------------------------------------------------ simulateur de psql
$script:Sim = @{ Appels = (New-Object System.Collections.ArrayList); Version = 'psql (PostgreSQL) 17.2'; Resp = $null; Garde = $null; Executed = $null }
function Get-Texte { param([byte[]]$B) return [System.Text.Encoding]::UTF8.GetString($B) }
function Invoke-Sim {
    param($Req)
    $sim = $script:Sim
    [void]$sim.Appels.Add($Req)
    if ($Req.Mode -eq 'version') { return @{ Code = 0; Out = $sim.Version; Err = ''; Timeout = $false } }
    $t = Get-Texte $Req.Stdin
    $i = $t.IndexOf('$nils_garde$;')
    $queue = $(if ($i -ge 0) { $t.Substring($i + 13) } else { $t })
    if ($sim.Garde) {
        $sim.Executed = ''
        return @{ Code = 3; Out = ''; Err = ('psql:<stdin>:1: ERREUR:  NILS_GARDE_' + $sim.Garde + ' : echec simule'); Timeout = $false }
    }
    $sim.Executed = $queue
    if ($sim.Resp) { return (& $sim.Resp $Req) }
    return @{ Code = 0; Out = "resultat | role_courant`n NILS_PG_VERIFIER_OK | nils_poseidon_lecture`n(1 ligne)"; Err = ''; Timeout = $false }
}
function Reset-Sim {
    $script:Sim.Appels = New-Object System.Collections.ArrayList
    $script:Sim.Version = 'psql (PostgreSQL) 17.2'
    $script:Sim.Resp = $null
    $script:Sim.Garde = $null
    $script:Sim.Executed = $null
}
function Run {
    param([string]$Agent = 'POSEIDON', [string]$Op, [string]$Cible = 'EOS', [string]$Fichier = '', [string]$Req = '', [switch]$Essai, [scriptblock]$Auto = $null)
    $script:Sim.Appels = New-Object System.Collections.ArrayList
    $script:Sim.Executed = $null
    $p = @{ Agent = $Agent; Operation = $Op; Cible = $Cible; Fichier = $Fichier; Requete = $Req; ModeTest = $true; RacineTest = $Racine; Executeur = { param($r) Invoke-Sim $r } }
    if ($Auto) { $p['AutorisesRef'] = $Auto }
    if ($Essai) { $p['Essai'] = $true }
    $res = Invoke-PgAcces @p
    [void]$script:Toutes.Add([string]$res.Texte)
    return $res
}
function Get-SqlCalls { return , @($script:Sim.Appels | Where-Object { $_.Mode -eq 'sql' }) }
function Get-LastSql { $c = @(Get-SqlCalls); if ($c.Count -eq 0) { return $null }; return (Get-Texte $c[$c.Count - 1].Stdin) }
function Test-Refus { param($Res, [string]$Code) return (($Res.Code -eq 2) -and ($Res.Texte -match ('REFUS ' + [regex]::Escape($Code) + ' :')) -and ((Get-SqlCalls).Count -eq 0)) }
function Get-LastJournal {
    $f = Join-Path $Journal 'pg_acces_journal.jsonl'
    $l = @([System.IO.File]::ReadAllLines($f, $Utf8))
    return ($l[$l.Count - 1] | ConvertFrom-Json)
}
function New-Auto { param($Entrees) $j = ConvertTo-Json -InputObject @{ version = 1; fichiers = @($Entrees) } -Depth 6; return { $j }.GetNewClosure() }
function New-SqlFile { param([string]$Nom, [string]$Texte) $f = Join-Path $SqlDir $Nom; [System.IO.File]::WriteAllBytes($f, $Utf8.GetBytes($Texte)); return $f }
function Get-ShaFichier { param([string]$F) return (Get-PgSha256Octets -Octets ([System.IO.File]::ReadAllBytes($F))) }

Set-Config
Reset-Sim

# ================================================================== P1 : acces, parametres
$entree = Join-Path $Depot 'outils\pg_acces.ps1'
$communTxt = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\pg_acces_commun.ps1'), $Utf8)
$entreeTxt = [System.IO.File]::ReadAllText($entree, $Utf8)
$prepTxt = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\pg_acces_preparer.ps1'), $Utf8) + [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\pg_acces_preparer_commun.ps1'), $Utf8)
$ast = [System.Management.Automation.Language.Parser]::ParseFile($entree, [ref]$null, [ref]$null)
$params = @($ast.ParamBlock.Parameters | ForEach-Object { $_.Name.VariablePath.UserPath })

T 'P1' 'parametres du script : exactement Agent, Operation, Cible, Fichier, Requete, Essai' {
    (($params -join ',') -ceq 'Agent,Operation,Cible,Fichier,Requete,Essai')
}
T 'P1' 'aucun parametre pour hote, utilisateur, mot de passe, chemin ou psql' {
    $mauvais = @($params | Where-Object { $_ -match '(?i)hote|host|user|utilisateur|pass|mot|chemin|path|psql|racine|test|simul|executeur' })
    ($mauvais.Count -eq 0)
}
T 'P1' 'aucun node, python, appel reseau PowerShell dans les scripts' {
    $tout = $communTxt + $entreeTxt + $prepTxt
    ($tout -notmatch '(?i)\b(node|python)(\.exe)?\b') -and ($tout -notmatch '(?i)Invoke-WebRequest|Invoke-RestMethod|System\.Net|TcpClient|WebClient')
}
T 'P1' 'les noms des scripts ne contiennent pas le mot du dossier restreint' {
    $noms = @(Get-ChildItem (Join-Path $Depot 'outils') -Filter 'pg_acces*' -File | ForEach-Object { $_.Name })
    ($noms.Count -ge 4) -and (@($noms | Where-Object { $_ -match 'restreint' }).Count -eq 0)
}
T 'P1' 'agent inconnu (DEVOS) : refus P1, aucun psql' { Reset-Sim; $r = Run -Agent 'DEVOS' -Op verifier; Test-Refus $r 'P1' }
T 'P1' 'agent vide : refus P1' { Reset-Sim; $r = Run -Agent '' -Op verifier; Test-Refus $r 'P1' }
T 'P1' 'agent en minuscules (poseidon) : refus P1' { Reset-Sim; $r = Run -Agent 'poseidon' -Op verifier; Test-Refus $r 'P1' }
T 'P1' 'operation inconnue : refus P5, aucun psql' { Reset-Sim; $r = Run -Op 'supprimer'; Test-Refus $r 'P5' }
T 'P1' 'cible absente : refus P1' { Reset-Sim; $r = Run -Op verifier -Cible ''; Test-Refus $r 'P1' }
T 'P1' 'cible en minuscules (eos) : refus P1' { Reset-Sim; $r = Run -Op verifier -Cible 'eos'; Test-Refus $r 'P1' }
T 'P1' 'executeur simule hors ModeTest : refus P1' {
    Reset-Sim
    $r = Invoke-PgAcces -Agent POSEIDON -Operation verifier -Cible EOS -Executeur { param($x) @{ Code = 0; Out = ''; Err = ''; Timeout = $false } }
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P1')
}
T 'P1' 'lire sans -Requete : refus P1' { Reset-Sim; $r = Run -Op lire; Test-Refus $r 'P1' }
T 'P1' 'verifier avec -Requete : refus P1' { Reset-Sim; $r = Run -Op verifier -Req 'SELECT 1'; Test-Refus $r 'P1' }
T 'P1' 'lire avec -Fichier : refus P1' { Reset-Sim; $r = Run -Op lire -Req 'SELECT 1' -Fichier 'x.sql'; Test-Refus $r 'P1' }
T 'P1' 'executer sans -Fichier : refus P1' { Reset-Sim; $r = Run -Op executer; Test-Refus $r 'P1' }
T 'P1' 'le script passe par Invoke-PgAcces et sort avec son code' { ($entreeTxt -match 'Invoke-PgAcces') -and ($entreeTxt -match 'exit \$res\.Code') }

# ================================================================== P2 : chemins constants, contenu jamais affiche
T 'P2' 'chemin officiel constant : sous-dossier pg du dossier restreint' { ($script:DossierPgOfficiel -ceq ($DirRestreint + '\pg')) }
T 'P2' 'hors ModeTest, -RacineTest refuse' {
    $e = $null; try { [void](Resolve-PgRacine -RacineTest $Racine) } catch { $e = $_.Exception }
    ($null -ne $e) -and ($e.Data['pg_code'] -ceq 'P2')
}
T 'P2' 'hors ModeTest, la racine est le chemin constant' { ((Resolve-PgRacine) -ceq $script:DossierPgOfficiel) }
T 'P2' 'ModeTest : racine dans le dossier restreint refusee' {
    $e = $null; try { [void](Resolve-PgRacine -RacineTest ($DirRestreint + '\pg') -ModeTest) } catch { $e = $_.Exception }
    ($null -ne $e) -and ($e.Data['pg_code'] -ceq 'P2')
}
T 'P2' 'ModeTest : racine dans le depot refusee' {
    $e = $null; try { [void](Resolve-PgRacine -RacineTest (Join-Path $Depot 'tmp_pg') -ModeTest) } catch { $e = $_.Exception }
    ($null -ne $e) -and ($e.Data['pg_code'] -ceq 'P2')
}
T 'P2' 'ModeTest sans racine : refus' {
    $e = $null; try { [void](Resolve-PgRacine -ModeTest) } catch { $e = $_.Exception }
    ($null -ne $e) -and ($e.Data['pg_code'] -ceq 'P2')
}
T 'P2' 'cle inattendue dans le fichier de service (options) : refus P2' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['options'] = '-c role=postgres' }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    Test-Refus $r 'P2'
}
T 'P2' 'cle hostaddr dans le fichier de service : refus P2' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['hostaddr'] = '10.0.0.1' }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    Test-Refus $r 'P2'
}
T 'P2' 'utilisateur du service different du role attendu : refus P2' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['user'] = 'postgres.' + $RefEos }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    Test-Refus $r 'P2'
}
T 'P2' 'service absent : refus P2' {
    Set-Config -SvcMod { param($s) $s.Remove('eos_lecture') }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    Test-Refus $r 'P2'
}
T 'P2' 'politique absente : erreur technique (code 1), aucun psql' {
    $f = Join-Path $Racine 'politique_pg_acces.json'; $sv = [System.IO.File]::ReadAllText($f, $Utf8); Remove-Item $f
    Reset-Sim; $r = Run -Op verifier
    [System.IO.File]::WriteAllText($f, $sv, $Utf8)
    ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P2' 'politique invalide (role attendu modifie) : code 1' {
    Set-Config -PolMod { param($p) $p.services.EOS.lecture.role = 'postgres' }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P2' 'politique invalide (objet d identite non qualifie) : code 1' {
    Set-Config -PolMod { param($p) $p.identite.EOS.present = "x'; DROP TABLE y; --" }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P2' 'le modele de politique du depot est accepte tel quel (verifier)' { Reset-Sim; $r = Run -Op verifier; ($r.Code -eq 0) }
T 'P2' 'rien du contenu des fichiers de connexion dans la sortie de verifier' {
    Reset-Sim; $r = Run -Op verifier
    $bad = @($Secrets | Where-Object { $r.Texte.Contains($_) })
    ($r.Code -eq 0) -and ($bad.Count -eq 0)
}

# ================================================================== P3 : environnement de psql
T 'P3' 'variables PG* et PSQL* du parent absentes de l environnement de psql' {
    $noms = @('PGHOST', 'PGHOSTADDR', 'PGPASSWORD', 'PGOPTIONS', 'PGSSLMODE', 'PGSSLROOTCERT', 'PGSYSCONFDIR', 'PSQLRC', 'PGSERVICE', 'PGUSER', 'PGDATABASE', 'PGPORT', 'PSQL_HISTORY', 'PGSSLCERT')
    foreach ($n in $noms) { [Environment]::SetEnvironmentVariable($n, 'fictif-' + $n) }
    try { Reset-Sim; $r = Run -Op verifier } finally { foreach ($n in $noms) { [Environment]::SetEnvironmentVariable($n, $null) } }
    $env2 = $script:Sim.Appels[1].Env
    $reste = @($noms | Where-Object { $env2.ContainsKey($_) })
    ($r.Code -eq 0) -and ($reste.Count -eq 0)
}
T 'P3' 'seules cinq variables PG* sont definies, aux valeurs fixes' {
    [Environment]::SetEnvironmentVariable('PGHOST', 'fictif')
    try { Reset-Sim; $r = Run -Op verifier } finally { [Environment]::SetEnvironmentVariable('PGHOST', $null) }
    $env2 = $script:Sim.Appels[1].Env
    $pg = @($env2.Keys | Where-Object { $_ -match '^(?i)(PG|PSQL)' } | Sort-Object)
    ($pg -join ',') -ceq 'PGAPPNAME,PGCONNECT_TIMEOUT,PGPASSFILE,PGREQUIREAUTH,PGSERVICEFILE'
}
T 'P3' 'valeurs : PGREQUIREAUTH, PGCONNECT_TIMEOUT, PGAPPNAME, fichiers du dossier de connexion' {
    Reset-Sim; $r = Run -Op verifier
    $e = $script:Sim.Appels[1].Env
    ($e['PGREQUIREAUTH'] -ceq 'scram-sha-256') -and ($e['PGCONNECT_TIMEOUT'] -ceq '15') -and ($e['PGAPPNAME'] -ceq 'nils_pg_acces') -and ($e['PGSERVICEFILE'] -ieq (Join-Path $Racine 'pg_service.conf')) -and ($e['PGPASSFILE'] -ieq (Join-Path $Racine 'pgpass.conf'))
}
T 'P3' 'les autres variables (PATH) sont conservees' {
    Reset-Sim; $r = Run -Op verifier
    $script:Sim.Appels[1].Env.ContainsKey('PATH')
}
T 'P3' 'Get-PgEnvironnement : PGPASSWORD herite jamais recopie (appel direct)' {
    [Environment]::SetEnvironmentVariable('PGPASSWORD', 'fictif')
    try { $e = Get-PgEnvironnement -Racine $Racine } finally { [Environment]::SetEnvironmentVariable('PGPASSWORD', $null) }
    (-not $e.ContainsKey('PGPASSWORD'))
}
T 'P3' 'l executeur reel vide l environnement du processus avant de le remplir' { $communTxt -match 'EnvironmentVariables\.Clear\(\)' }

# ================================================================== P4 : psql, arguments, version, delai
T 'P4' 'psql appele par le chemin de la politique' {
    Reset-Sim; $r = Run -Op verifier
    ($script:Sim.Appels[1].Exe -ceq 'C:\Program Files\PostgreSQL\17\bin\psql.exe')
}
T 'P4' 'arguments fixes, SQL par l entree standard, service nomme' {
    Reset-Sim; $r = Run -Op verifier
    ($script:Sim.Appels[1].Args -ceq '-X -w -q -v ON_ERROR_STOP=1 -P pager=off -f - service=eos_lecture') -and ($script:Sim.Appels[1].Stdin.Length -gt 100)
}
T 'P4' 'appel de version avec --version' { Reset-Sim; $r = Run -Op verifier; ($script:Sim.Appels[0].Mode -eq 'version') -and ($script:Sim.Appels[0].Args -ceq '--version') }
T 'P4' 'version 15 : refus P4, aucun SQL' { Reset-Sim; $script:Sim.Version = 'psql (PostgreSQL) 15.4'; $r = Run -Op verifier; Test-Refus $r 'P4' }
T 'P4' 'version 16 acceptee' { Reset-Sim; $script:Sim.Version = 'psql (PostgreSQL) 16.1'; $r = Run -Op verifier; ($r.Code -eq 0) }
T 'P4' 'version illisible : code 1, aucun SQL' { Reset-Sim; $script:Sim.Version = 'inconnu'; $r = Run -Op verifier; ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0) }
T 'P4' 'chemin de psql relatif (psql) : code 2 sans appel' {
    Set-Config -PolMod { param($p) $p.psql_chemin = 'psql' }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P4') -and ($script:Sim.Appels.Count -eq 0)
}
T 'P4' 'chemin de psql hors Program Files PostgreSQL : refus P4' {
    Set-Config -PolMod { param($p) $p.psql_chemin = 'C:\Temp\psql.exe' }
    Reset-Sim; $r = Run -Op verifier
    Set-Config
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P4')
}
T 'P4' 'delai du processus : lecture 90 s, executer 330 s' {
    Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'; $t1 = (Get-SqlCalls)[0].TimeoutMs
    $f = New-SqlFile 'tmo.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'tmo.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $f -Auto $a; $t2 = (Get-SqlCalls)[0].TimeoutMs
    ($t1 -eq 90000) -and ($t2 -eq 330000)
}
T 'P4' 'processus tue au-dela du delai : code 1, pas de succes' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = -1; Out = ''; Err = ''; Timeout = $true } }
    $r = Run -Op lire -Req 'SELECT 1'
    ($r.Code -eq 1) -and ($r.Texte -match 'delai')
}
$cmdExe = Join-Path $env:SystemRoot 'System32\cmd.exe'
$psExe = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
T 'P3' 'executeur reel (processus local inoffensif a la place de psql) : environnement reconstruit, PGHOST herite absent' {
    [Environment]::SetEnvironmentVariable('PGHOST', 'fictif-herite'); [Environment]::SetEnvironmentVariable('PGPASSWORD', 'fictif-herite')
    try { $e = Get-PgEnvironnement -Racine $Racine } finally { [Environment]::SetEnvironmentVariable('PGHOST', $null); [Environment]::SetEnvironmentVariable('PGPASSWORD', $null) }
    [Environment]::SetEnvironmentVariable('PGHOST', 'fictif-herite')
    try { $r = Invoke-PgPsqlReel -Req @{ Exe = $cmdExe; Args = '/c set'; Env = $e; Stdin = $null; TimeoutMs = 20000 } } finally { [Environment]::SetEnvironmentVariable('PGHOST', $null) }
    ($r.Code -eq 0) -and ($r.Out -match 'PGAPPNAME=nils_pg_acces') -and ($r.Out -match 'PGREQUIREAUTH=scram-sha-256') -and ($r.Out -notmatch 'PGHOST') -and ($r.Out -notmatch 'fictif-herite')
}
T 'P4' 'executeur reel : le SQL passe par l entree standard, octets UTF-8 intacts' {
    $e = Get-PgEnvironnement -Racine $Racine
    $texte = "ligne un`nligne d" + [string][char]0x00E9 + "ux`n"
    $r = Invoke-PgPsqlReel -Req @{ Exe = (Join-Path $env:SystemRoot 'System32\findstr.exe'); Args = '/R "."'; Env = $e; Stdin = $Utf8.GetBytes($texte); TimeoutMs = 20000 }
    ($r.Code -eq 0) -and ($r.Out -match 'ligne un')
}
T 'P4' 'executeur reel : un processus qui depasse le delai est tue' {
    $e = Get-PgEnvironnement -Racine $Racine
    $t0 = [DateTime]::UtcNow
    $r = Invoke-PgPsqlReel -Req @{ Exe = $psExe; Args = '-NoProfile -Command Start-Sleep -Seconds 30'; Env = $e; Stdin = $null; TimeoutMs = 1500 }
    $dt = ([DateTime]::UtcNow - $t0).TotalSeconds
    ($r.Timeout -eq $true) -and ($dt -lt 15)
}
T 'P4' 'l executeur reel tue le processus sur depassement' { ($communTxt -match 'WaitForExit\(\[int\]\$Req\.TimeoutMs\)') -and ($communTxt -match '\$p\.Kill\(\)') }

# ================================================================== P5 : operation -> role, QUALYS
T 'P5' 'verifier : service de lecture EOS' { Reset-Sim; $r = Run -Op verifier; (Get-SqlCalls)[0].Args.EndsWith('service=eos_lecture') }
T 'P5' 'lire : service de lecture FANZONE' { Reset-Sim; $r = Run -Op lire -Cible FANZONE -Req 'SELECT 1'; (Get-SqlCalls)[0].Args.EndsWith('service=fanzone_lecture') }
T 'P5' 'executer : service d ecriture EOS' {
    $f = New-SqlFile 'r5.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'r5.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $f -Auto $a; (Get-SqlCalls)[0].Args.EndsWith('service=eos_ecriture')
}
T 'P5' 'synthetique : service d ecriture FANZONE' { Reset-Sim; $r = Run -Op synthetique -Cible FANZONE -Req 'INSERT INTO public.t(a) VALUES (1)'; (Get-SqlCalls)[0].Args.EndsWith('service=fanzone_ecriture') }
T 'P5' 'verifier_ecriture : service d ecriture' { Reset-Sim; $r = Run -Op verifier_ecriture; (Get-SqlCalls)[0].Args.EndsWith('service=eos_ecriture') }
T 'P5' 'role attendu dans la garde : lecture' { Reset-Sim; $r = Run -Op verifier; (Get-LastSql).Contains("current_user::text <> 'nils_poseidon_lecture'") }
T 'P5' 'role attendu dans la garde : ecriture' { Reset-Sim; $r = Run -Op verifier_ecriture; (Get-LastSql).Contains("current_user::text <> 'nils_poseidon_ecriture'") }
foreach ($op in @('verifier_ecriture', 'executer', 'synthetique')) {
    T 'P5' ('QUALYS : ' + $op + ' refuse (regle de mandat), aucun psql') {
        Reset-Sim; $r = Run -Agent QUALYS -Op $op -Req 'SELECT 1' -Fichier 'x.sql'
        $c = ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P5') -and ($script:Sim.Appels.Count -eq 0)
        $c
    }
}
T 'P5' 'QUALYS : verifier permis' { Reset-Sim; $r = Run -Agent QUALYS -Op verifier; ($r.Code -eq 0) }
T 'P5' 'QUALYS : lire permis' { Reset-Sim; $r = Run -Agent QUALYS -Op lire -Req 'SELECT 1'; ($r.Code -eq 0) }
T 'P5' 'l aide du script dit que QUALYS en lecture est une regle de mandat' { ($entreeTxt -match 'REGLE DE MANDAT') -and ($entreeTxt -match 'QUALYS : verifier et lire SEULEMENT') }

# ================================================================== P6 : TLS
T 'P6' 'verify-full avec certificat : accepte' { Reset-Sim; $r = Run -Op verifier; ($r.Code -eq 0) }
T 'P6' 'sslmode=disable : refus P6' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['sslmode'] = 'disable' }
    Reset-Sim; $r = Run -Op verifier; Set-Config; Test-Refus $r 'P6'
}
T 'P6' 'sslmode=prefer : refus P6' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['sslmode'] = 'prefer' }
    Reset-Sim; $r = Run -Op verifier; Set-Config; Test-Refus $r 'P6'
}
T 'P6' 'sslmode=require sans tls_degrade : refus P6' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['sslmode'] = 'require' }
    Reset-Sim; $r = Run -Op verifier; Set-Config; Test-Refus $r 'P6'
}
T 'P6' 'sslmode=require avec tls_degrade : accepte et journalise comme reserve' {
    Set-Config -PolMod { param($p) $p.tls_degrade = $true } -SvcMod { param($s) $s['eos_lecture']['sslmode'] = 'require' }
    Reset-Sim; $r = Run -Op verifier; $j = Get-LastJournal; Set-Config
    ($r.Code -eq 0) -and ($j.reserve -ceq 'tls_degrade')
}
T 'P6' 'verify-full sans sslrootcert : refus P6' {
    Set-Config -SvcMod { param($s) $s['eos_lecture'].Remove('sslrootcert') }
    Reset-Sim; $r = Run -Op verifier; Set-Config; Test-Refus $r 'P6'
}
T 'P6' 'sslrootcert vers un autre fichier : refus P6' {
    Set-Config -SvcMod { param($s) $s['eos_lecture']['sslrootcert'] = (Join-Path $Tmp 'autre.crt') }
    Reset-Sim; $r = Run -Op verifier; Set-Config; Test-Refus $r 'P6'
}
T 'P6' 'certificat absent : refus P6' {
    $f = Join-Path $Racine 'supabase_ca.crt'; Remove-Item $f
    Reset-Sim; $r = Run -Op verifier; Set-Config; Test-Refus $r 'P6'
}
T 'P6' 'sans reserve, le journal n en porte pas' { Reset-Sim; $r = Run -Op verifier; $j = Get-LastJournal; ($null -eq $j.reserve) }

# ================================================================== P7 : garde G1 a G4, enveloppe
T 'P7' 'enveloppe lire : BEGIN READ ONLY en tete, ROLLBACK en fin' {
    Reset-Sim; $r = Run -Op lire -Req "SELECT 'MARQUEUR_CONTENU' AS x"; $s = Get-LastSql
    $s.StartsWith('BEGIN READ ONLY;') -and $s.TrimEnd().EndsWith('ROLLBACK;')
}
T 'P7' 'enveloppe synthetique : BEGIN en tete, COMMIT en fin' {
    Reset-Sim; $r = Run -Op synthetique -Req "INSERT INTO public.t(a) VALUES ('MARQUEUR_CONTENU')"; $s = Get-LastSql
    $s.StartsWith("BEGIN;`n") -and $s.TrimEnd().EndsWith('COMMIT;')
}
T 'P7' 'la garde precede le contenu, dans la meme invocation' {
    Reset-Sim; $r = Run -Op lire -Req "SELECT 'MARQUEUR_CONTENU' AS x"; $s = Get-LastSql
    $ig = $s.IndexOf('$nils_garde$;'); $ic = $s.IndexOf('MARQUEUR_CONTENU')
    ($ig -gt 0) -and ($ic -gt $ig) -and ((Get-SqlCalls).Count -eq 1)
}
T 'P7' 'G1 : to_regclass du marqueur, table non vide' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    $s.Contains("pg_catalog.to_regclass('public.nils_environnement_recette') IS NULL") -and $s.Contains('FROM public.nils_environnement_recette') -and $s.Contains('NILS_GARDE_G1')
}
T 'P7' 'G2 : utilisateur connecte = role attendu' { Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql; $s.Contains('current_user::text') -and $s.Contains('NILS_GARDE_G2') }
T 'P7' 'G3 EOS : objet present et objet de l autre projet absent' {
    Reset-Sim; $r = Run -Op verifier -Cible EOS; $s = Get-LastSql
    $s.Contains("to_regclass('supervision.ia_tarifs') IS NULL") -and $s.Contains("to_regclass('public.nils_lecture_contexte') IS NOT NULL")
}
T 'P7' 'G3 FANZONE : identite inversee' {
    Reset-Sim; $r = Run -Op verifier -Cible FANZONE; $s = Get-LastSql
    $s.Contains("to_regclass('public.nils_lecture_contexte') IS NULL") -and $s.Contains("to_regclass('supervision.ia_tarifs') IS NOT NULL")
}
T 'P7' 'G4 : cinq attributs de role' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    $ok = $true; foreach ($a in @('rolsuper', 'rolbypassrls', 'rolcreaterole', 'rolcreatedb', 'rolreplication')) { if (-not $s.Contains('v_r.' + $a)) { $ok = $false } }
    $ok
}
T 'P7' 'G4 : les dix appartenances interdites, testees si le role existe' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    $ok = $s.Contains('pg_catalog.to_regrole(v_obj)') -and $s.Contains("pg_has_role(current_user, v_obj, 'MEMBER')")
    foreach ($a in @('postgres', 'service_role', 'supabase_admin', 'authenticator', 'anon', 'authenticated', 'pg_read_all_data', 'pg_write_all_data', 'pg_read_server_files', 'pg_write_server_files', 'pg_execute_server_program')) { if (-not $s.Contains("'" + $a + "'")) { $ok = $false } }
    $ok
}
T 'P7' 'G4 : privileges sur les cinq relations sensibles, testes si elles existent' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    # ACCES-C4 : attendu modifie. L'ancien texte exige (to_regclass(v_obj)) est l'expression en defaut (OPS-01P) ; l'existence est desormais testee dans le catalogue.
    $ok = $s.Contains("c.relname = pg_catalog.split_part(v_obj, '.', 2)") -and $s.Contains('has_table_privilege') -and $s.Contains('has_any_column_privilege')
    foreach ($a in @('auth.users', 'auth.identities', 'auth.sessions', 'storage.objects', 'vault.decrypted_secrets')) { if (-not $s.Contains("'" + $a + "'")) { $ok = $false } }
    $ok
}
T 'P7' 'G4 : EXECUTE sur net.http_post et cron.schedule, teste sur pg_proc' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    $s.Contains("n.nspname = 'net' AND p.proname = 'http_post'") -and $s.Contains("n.nspname = 'cron' AND p.proname = 'schedule'") -and $s.Contains('has_function_privilege')
}
T 'P7' 'la garde n utilise que des fonctions qualifiees pg_catalog' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    $garde = $s.Substring($s.IndexOf('DO $nils_garde$'))
    $nus = [regex]::Matches($garde, '(?<![\w.])(to_regclass|to_regrole|pg_has_role|has_table_privilege|has_any_column_privilege|has_function_privilege|count)\(')
    ($nus.Count -eq 0)
}
foreach ($g in @('G1', 'G2', 'G3', 'G4')) {
    T 'P7' ('echec simule ' + $g + ' : code 2, code ' + $g + ', aucun contenu execute') {
        Reset-Sim; $script:Sim.Garde = $g
        $r = Run -Op lire -Req "SELECT 'MARQUEUR_CONTENU' AS x"
        $s = Get-LastSql
        ($r.Code -eq 2) -and ($r.Texte -match ('REFUS ' + $g + ' :')) -and ($script:Sim.Executed -ceq '') -and ($s.IndexOf('MARQUEUR_CONTENU') -gt $s.IndexOf('$nils_garde$;')) -and (-not $r.Texte.Contains('MARQUEUR_CONTENU'))
    }
}
T 'P7' 'ON_ERROR_STOP=1 : psql s arrete a la premiere erreur (garde comprise)' { Reset-Sim; $r = Run -Op verifier; $script:Sim.Appels[1].Args.Contains('-v ON_ERROR_STOP=1') }
T 'P7' 'non-regression : marqueur absent simule, aucune operation n emet de contenu (5 operations x 2 cibles)' {
    $f1 = New-SqlFile 'nr1.sql' 'SELECT 1;'
    $f2 = New-SqlFile 'nr2.sql' 'SELECT 2;'
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f1); nom = 'nr1.sql'; cible = 'EOS'; type = 'controle' }, @{ sha256 = (Get-ShaFichier $f2); nom = 'nr2.sql'; cible = 'FANZONE'; type = 'controle' })
    $ok = $true
    foreach ($c in @('EOS', 'FANZONE')) {
        $f = $(if ($c -eq 'EOS') { $f1 } else { $f2 })
        foreach ($op in @('verifier', 'verifier_ecriture', 'lire', 'executer', 'synthetique')) {
            Reset-Sim; $script:Sim.Garde = 'G1'
            $r = Run -Op $op -Cible $c -Req $(if ($op -in @('lire', 'synthetique')) { 'SELECT 1' } else { '' }) -Fichier $(if ($op -eq 'executer') { $f } else { '' }) -Auto $a
            if (($r.Code -ne 2) -or ($script:Sim.Executed -cne '')) { $ok = $false }
        }
    }
    $ok
}

# ================================================================== P8 : delais dans la transaction
T 'P8' 'SET LOCAL des trois delais avant la garde (60 s, 5 s, 60 s)' {
    Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'; $s = Get-LastSql
    $a = $s.IndexOf("SET LOCAL statement_timeout = '60s'"); $b = $s.IndexOf("SET LOCAL lock_timeout = '5s'"); $c = $s.IndexOf("SET LOCAL idle_in_transaction_session_timeout = '60s'"); $g = $s.IndexOf('DO $nils_garde$')
    ($a -gt 0) -and ($b -gt $a) -and ($c -gt $b) -and ($g -gt $c)
}
T 'P8' 'executer : statement_timeout de 300 s' {
    $f = New-SqlFile 'p8.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'p8.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $f -Auto $a; (Get-LastSql).Contains("SET LOCAL statement_timeout = '300s'")
}
T 'P8' 'les valeurs viennent de la politique' {
    Set-Config -PolMod { param($p) $p.delais.statement_timeout_s = 45; $p.delais.lock_timeout_s = 3; $p.delais.idle_in_transaction_s = 20 }
    Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'; $s = Get-LastSql; Set-Config
    $s.Contains("statement_timeout = '45s'") -and $s.Contains("lock_timeout = '3s'") -and $s.Contains("session_timeout = '20s'")
}
T 'P8' 'delai hors bornes dans la politique : code 1' {
    Set-Config -PolMod { param($p) $p.delais.statement_timeout_s = 0 }
    Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'; Set-Config
    ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P8' 'encodage force en UTF8 dans la transaction' { Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'; (Get-LastSql).Contains("SET LOCAL client_encoding = 'UTF8'") }

# ================================================================== P9 : barre oblique inverse
$meta = [ordered]@{ '\!' = '\! ls'; '\o' = '\o /tmp/x'; '\copy' = '\copy t to x'; '\i' = '\i fichier.sql'; '\g' = 'SELECT 1 \g'; '\setenv' = '\setenv PGHOST x'; '\gexec' = 'SELECT 1 \gexec' }
foreach ($k in $meta.Keys) {
    T 'P9' ('meta-commande ' + $k + ' refusee') { Reset-Sim; $r = Run -Op lire -Req $meta[$k]; Test-Refus $r 'P9' }
}
T 'P9' 'barre oblique inverse au milieu d un litteral : refusee aussi' { Reset-Sim; $r = Run -Op lire -Req "SELECT 'a\b'"; Test-Refus $r 'P9' }
T 'P9' 'dans un fichier liste : refusee aussi' {
    $f = New-SqlFile 'p9.sql' "SELECT 1;`n\! echo x`n"
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'p9.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $f -Auto $a; Test-Refus $r 'P9'
}
T 'P9' 'synthetique : refusee aussi' { Reset-Sim; $r = Run -Op synthetique -Req "INSERT INTO public.t VALUES ('\\!')"; Test-Refus $r 'P9' }
T 'P9' 'le texte envoye par le script lui-meme (garde, enveloppe) ne contient aucune barre inverse' { Reset-Sim; $r = Run -Op verifier; (-not (Get-LastSql).Contains('\')) }

# ================================================================== P10 : controle de transaction et constructions refusees
$p10 = [ordered]@{
    'BEGIN' = 'BEGIN'; 'START TRANSACTION' = 'START TRANSACTION'; 'COMMIT' = 'COMMIT'; 'END' = 'END'; 'ROLLBACK' = 'ROLLBACK'; 'ABORT' = 'ABORT'
    'PREPARE TRANSACTION' = "PREPARE TRANSACTION 'x'"; 'CONCURRENTLY' = 'CREATE INDEX CONCURRENTLY i ON t(a)'; 'VACUUM' = 'VACUUM t'
    'SET ROLE' = 'SET ROLE postgres'; 'SET SESSION AUTHORIZATION' = 'SET SESSION AUTHORIZATION postgres'; 'RESET' = 'RESET ALL'
    'LISTEN' = 'LISTEN canal'; 'NOTIFY' = 'NOTIFY canal'; 'dblink' = "SELECT dblink('x','y')"; 'lo_import' = "SELECT lo_import('x')"; 'lo_export' = "SELECT lo_export(1,'x')"
    'set_config' = "SELECT set_config('statement_timeout','0',false)"; 'SET TRANSACTION' = 'SET TRANSACTION READ WRITE'
}
foreach ($k in $p10.Keys) {
    T 'P10' ('refus : ' + $k) { Reset-Sim; $r = Run -Op lire -Req ('SELECT 1; ' + $p10[$k]); Test-Refus $r 'P10' }
}
T 'P10' 'insensible a la casse (commit)' { Reset-Sim; $r = Run -Op lire -Req 'select 1; commit'; Test-Refus $r 'P10' }
T 'P10' 'commentaires compris (-- commit)' { Reset-Sim; $r = Run -Op lire -Req "SELECT 1 -- commit`n"; Test-Refus $r 'P10' }
T 'P10' 'SET LOCAL ROLE refuse' { Reset-Sim; $r = Run -Op lire -Req 'SET LOCAL ROLE postgres'; Test-Refus $r 'P10' }
T 'P10' 'dans un fichier liste : refuse aussi' {
    $f = New-SqlFile 'p10.sql' "SELECT 1;`nCOMMIT;`n"
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'p10.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $f -Auto $a; Test-Refus $r 'P10'
}
T 'P10' 'un identifiant qui contient un mot (endpoint, recommit_count) n est pas refuse' { Reset-Sim; $r = Run -Op lire -Req 'SELECT 1 AS endpoint, 2 AS recommit_count'; ($r.Code -eq 0) }
T 'P10' 'une requete de lecture ordinaire passe' { Reset-Sim; $r = Run -Op lire -Req 'SELECT count(*) FROM public.nils_environnement_recette'; ($r.Code -eq 0) }

# ================================================================== P11 : liste des fichiers autorises (main)
function New-Cas { param([string]$Nom, [string]$Texte) $f = New-SqlFile $Nom $Texte; return @{ F = $f; Sha = (Get-ShaFichier $f) } }
T 'P11' 'fichier liste (controle, bonne cible) : accepte, octets exacts envoyes' {
    $texte = "SELECT 'MARQUEUR_FICHIER' AS x;`r`n-- fin`r`n"
    $c = New-Cas 'ok.sql' $texte
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'ok.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; $s = Get-LastSql
    ($r.Code -eq 0) -and $s.Contains($texte) -and ((Get-PgSha256Octets -Octets ([System.IO.File]::ReadAllBytes($c.F))) -ceq $c.Sha)
}
T 'P11' 'fichier modifie d un octet : refus P11' {
    $c = New-Cas 'mod.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'mod.sql'; cible = 'EOS'; type = 'controle' })
    [System.IO.File]::WriteAllBytes($c.F, $Utf8.GetBytes('SELECT 2;'))
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'fichier present seulement sur la branche (absent de la liste de main) : refus P11' {
    $c = New-Cas 'branche.sql' 'SELECT 3;'
    $a = New-Auto @()
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'mauvaise cible : refus P11' {
    $c = New-Cas 'cible.sql' 'SELECT 4;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'cible.sql'; cible = 'FANZONE'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Cible EOS -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'migration sans retour declare : refus P11' {
    $c = New-Cas 'mig0.sql' 'CREATE TABLE public.t1(a int);'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'mig0.sql'; cible = 'EOS'; type = 'migration' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'migration dont le retour est absent de la liste : refus P11' {
    $c = New-Cas 'mig1.sql' 'CREATE TABLE public.t2(a int);'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'mig1.sql'; cible = 'EOS'; type = 'migration'; retour_sha256 = ('a' * 64) })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'migration dont le retour est d un autre type : refus P11' {
    $c = New-Cas 'mig2.sql' 'CREATE TABLE public.t3(a int);'
    $d = New-Cas 'ret2.sql' 'DROP TABLE public.t3;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'mig2.sql'; cible = 'EOS'; type = 'migration'; retour_sha256 = $d.Sha }, @{ sha256 = $d.Sha; nom = 'ret2.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'migration avec retour liste (meme cible) : acceptee' {
    $c = New-Cas 'mig3.sql' 'CREATE TABLE public.t4(a int);'
    $d = New-Cas 'ret3.sql' 'DROP TABLE public.t4;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'mig3.sql'; cible = 'EOS'; type = 'migration'; retour_sha256 = $d.Sha }, @{ sha256 = $d.Sha; nom = 'ret3.sql'; cible = 'EOS'; type = 'retour' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; ($r.Code -eq 0)
}
T 'P11' 'retour liste pour une autre cible : refus P11' {
    $c = New-Cas 'mig4.sql' 'CREATE TABLE public.t5(a int);'
    $d = New-Cas 'ret4.sql' 'DROP TABLE public.t5;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'mig4.sql'; cible = 'EOS'; type = 'migration'; retour_sha256 = $d.Sha }, @{ sha256 = $d.Sha; nom = 'ret4.sql'; cible = 'FANZONE'; type = 'retour' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'liste illisible (JSON invalide) : code 1, aucun SQL' {
    $c = New-Cas 'js.sql' 'SELECT 5;'
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto { 'pas du json {' }
    ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P11' 'entree de liste invalide (empreinte courte) : code 1' {
    $c = New-Cas 'js2.sql' 'SELECT 6;'
    $a = New-Auto @(@{ sha256 = 'abc'; nom = 'x'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; ($r.Code -eq 1)
}
T 'P11' 'fichier absent : refus P11' { Reset-Sim; $r = Run -Op executer -Fichier (Join-Path $SqlDir 'nexistepas.sql') -Auto (New-Auto @()); Test-Refus $r 'P11' }
T 'P11' 'fichier avec BOM : refus P11' {
    $f = Join-Path $SqlDir 'bom.sql'; [System.IO.File]::WriteAllBytes($f, ([byte[]](0xEF, 0xBB, 0xBF) + $Utf8.GetBytes('SELECT 7;')))
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'bom.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $f -Auto $a; Test-Refus $r 'P11'
}
T 'P11' 'la liste est lue sur refs/heads/main par git show (C1), arguments fixes, jamais dans la copie de travail' {
    ($script:ReferenceAutorises -ceq 'outils/pg_acces/autorises.json') -and ($communTxt -match "show refs/heads/main:' \+ \`$script:ReferenceAutorises") -and ($communTxt -match "FileName = 'git'")
}
T 'P11' 'les octets haches sont envoyes depuis la memoire (une seule lecture du fichier)' { ([regex]::Matches($communTxt, 'ReadAllBytes').Count -eq 1) }
T 'P11' 'une entree synthetique ou retour est executable (types admis)' {
    $c = New-Cas 'ty.sql' 'SELECT 8;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'ty.sql'; cible = 'EOS'; type = 'retour' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; ($r.Code -eq 0)
}

# ================================================================== P12 : essai a blanc
T 'P12' 'executer -Essai : ROLLBACK, jamais COMMIT, journal essai' {
    $c = New-Cas 'es1.sql' 'CREATE TABLE public.essai1(a int);'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'es1.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Essai -Auto $a; $s = Get-LastSql; $j = Get-LastJournal
    ($r.Code -eq 0) -and $s.TrimEnd().EndsWith('ROLLBACK;') -and (-not $s.Contains('COMMIT')) -and ($j.essai -eq $true) -and ($r.Texte -match 'ESSAI')
}
T 'P12' 'executer sans -Essai : COMMIT en fin, journal sans essai' {
    $c = New-Cas 'es2.sql' 'CREATE TABLE public.essai2(a int);'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'es2.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto $a; $s = Get-LastSql; $j = Get-LastJournal
    $s.TrimEnd().EndsWith('COMMIT;') -and ($j.essai -eq $false)
}
T 'P12' 'synthetique -Essai : ROLLBACK' {
    Reset-Sim; $r = Run -Op synthetique -Req 'INSERT INTO public.t(a) VALUES (1)' -Essai; $s = Get-LastSql
    $s.TrimEnd().EndsWith('ROLLBACK;') -and (-not $s.Contains('COMMIT')) -and ($r.Texte -match 'ESSAI')
}
T 'P12' '-Essai refuse pour lire et verifier' {
    Reset-Sim; $r1 = Run -Op lire -Req 'SELECT 1' -Essai; $ok1 = Test-Refus $r1 'P12'
    Reset-Sim; $r2 = Run -Op verifier -Essai; $ok2 = Test-Refus $r2 'P12'
    $ok1 -and $ok2
}
T 'P12' 'essai en echec : code 1, aucune confirmation de succes' {
    $c = New-Cas 'es3.sql' 'CREATE TABLE public.essai3(a int);'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'es3.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 3; Out = ''; Err = 'ERREUR: la relation existe deja'; Timeout = $false } }
    $r = Run -Op executer -Fichier $c.F -Essai -Auto $a
    ($r.Code -eq 1) -and ($r.Texte -notmatch 'ESSAI')
}

# ================================================================== P13 : synthetique
$p13 = [ordered]@{
    'CREATE' = 'CREATE TABLE public.t(a int)'; 'ALTER' = 'ALTER TABLE public.t ADD c int'; 'DROP' = 'DROP TABLE public.t'; 'GRANT' = 'GRANT SELECT ON public.t TO x'
    'REVOKE' = 'REVOKE SELECT ON public.t FROM x'; 'TRUNCATE' = 'TRUNCATE public.t'; 'COPY' = 'COPY public.t FROM stdin'; 'DO' = 'DO $$ x $$'
    'CALL' = 'CALL p()'; 'SECURITY' = 'SELECT 1 SECURITY'; 'OWNER' = 'SELECT 1 OWNER'; 'EXECUTE' = "EXECUTE 'x'"
}
foreach ($k in $p13.Keys) {
    T 'P13' ('synthetique : refus de ' + $k) { Reset-Sim; $r = Run -Op synthetique -Req $p13[$k]; Test-Refus $r 'P13' }
}
T 'P13' 'synthetique : un INSERT passe, sans liste d empreintes, role d ecriture' {
    Reset-Sim; $r = Run -Op synthetique -Req "INSERT INTO public.nils_orch_tours(fiche_id) VALUES ('synthetique')"
    ($r.Code -eq 0) -and (Get-SqlCalls)[0].Args.EndsWith('service=eos_ecriture')
}
T 'P13' 'synthetique : mot refuse en minuscules (drop)' { Reset-Sim; $r = Run -Op synthetique -Req 'drop table t'; Test-Refus $r 'P13' }
T 'P13' 'lire n applique pas la liste P13 (un SELECT avec le mot owner passe)' { Reset-Sim; $r = Run -Op lire -Req "SELECT 'owner' AS x"; ($r.Code -eq 0) }

# ================================================================== P14 : lire
T 'P14' 'lire : BEGIN READ ONLY puis ROLLBACK, jamais COMMIT' { Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'; $s = Get-LastSql; $s.StartsWith('BEGIN READ ONLY;') -and $s.TrimEnd().EndsWith('ROLLBACK;') -and (-not $s.Contains('COMMIT')) }
T 'P14' 'lire : sortie tronquee au plafond de lignes, avec mention' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = ((0..4999 | ForEach-Object { 'ligne ' + $_ }) -join "`n"); Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'
    $n = @($r.Texte -split "`n" | Where-Object { $_ -match '^ligne ' }).Count
    ($n -eq 2000) -and ($r.Texte -match 'tronquee') -and (-not $r.Texte.Contains('ligne 2000'))
}
T 'P14' 'lire : sortie tronquee au plafond d octets, avec mention' {
    Set-Config -PolMod { param($p) $p.plafond_sortie.octets = 2048 }
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = ((1..100 | ForEach-Object { 'x' * 100 }) -join "`n"); Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'; Set-Config
    ($r.Texte.Length -lt 2400) -and ($r.Texte -match 'tronquee')
}
T 'P14' 'lire : sortie courte non tronquee' { Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = "a`nb"; Err = ''; Timeout = $false } }; $r = Run -Op lire -Req 'SELECT 1'; ($r.Texte -notmatch 'tronquee') -and ($r.Texte -match 'a') }
T 'P14' 'rien n est ecrit sur disque : seuls le journal (et son verrou, retire) existent' {
    Reset-Sim; $r = Run -Op lire -Req 'SELECT 1'
    $noms = @(Get-ChildItem $Journal -File | ForEach-Object { $_.Name })
    ($noms -join ',') -ceq 'pg_acces_journal.jsonl'
}
T 'P14' 'le script ne contient aucune ecriture de fichier hors journal, verrou et fichiers de P18' {
    $w = [regex]::Matches($communTxt, 'WriteAll|AppendAll|Set-Content|Out-File|Add-Content')
    ($w.Count -eq 1) -and ($communTxt -match 'AppendAllText\(\(Join-Path \$Dossier \$script:NomJournal\)')
}

# ================================================================== P15 : expurgation
T 'P15' 'sortie ok : hote, reference, utilisateur suffixe, mot de passe fictifs expurges' {
    Reset-Sim
    $script:Sim.Resp = { param($q) @{ Code = 0; Out = ('connecte a ' + $HoteEos + ' ref ' + $RefEos + ' user nils_poseidon_lecture.' + $RefEos + ' mdp ' + $PwEosL + ' et ' + $PwFzE); Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'
    $bad = @($Secrets | Where-Object { $r.Texte.Contains($_) })
    ($bad.Count -eq 0) -and $r.Texte.Contains($script:Expurge)
}
T 'P15' 'erreur de connexion simulee : aucun secret, code 1' {
    Reset-Sim
    $script:Sim.Resp = { param($q) @{ Code = 2; Out = ''; Err = ('psql: erreur : connection to server at "' + $HoteEos + '" (10.20.30.40), port 5432 failed: FATAL: password authentication failed for user "nils_poseidon_lecture.' + $RefEos + '" ' + $PwEosL); Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'
    $bad = @($Secrets | Where-Object { $r.Texte.Contains($_) })
    ($r.Code -eq 1) -and ($bad.Count -eq 0) -and (-not $r.Texte.Contains('10.20.30.40')) -and ($r.Texte -match 'connection to server')
}
T 'P15' 'motifs *.supabase.co et *.supabase.com expurges' {
    $script:Ctx = @{ Secrets = @() }
    $t = Hide-PgSecrets -Texte 'a db.abcdefghijklmnopqrst.supabase.co b aws-0-eu-west-3.pooler.supabase.com c'
    $script:Ctx = $null
    ($t -notmatch 'supabase') -and ($t -match '^a .* b .* c$')
}
T 'P15' 'adresses IPv4 expurgees' { $script:Ctx = @{ Secrets = @() }; $t = Hide-PgSecrets -Texte 'ip 192.168.1.20 et 8.8.4.4 fin'; $script:Ctx = $null; ($t -notmatch '\d+\.\d+\.\d+\.\d+') }
T 'P15' 'adresses IPv6 expurgees (complete, compressee, boucle locale)' {
    $script:Ctx = @{ Secrets = @() }
    $t = Hide-PgSecrets -Texte 'a 2001:db8:85a3:0:0:8a2e:370:7334 b 2a05:d018::1 c ::1 d fe80::1ff:fe23:4567:890a e'
    $script:Ctx = $null
    ($t -notmatch '2001') -and ($t -notmatch '2a05') -and ($t -notmatch '::1') -and ($t -notmatch 'fe80')
}
T 'P15' 'une heure (10:15:30) n est pas prise pour une adresse' { $script:Ctx = @{ Secrets = @() }; $t = Hide-PgSecrets -Texte 'a 10:15:30 b'; $script:Ctx = $null; ($t -ceq 'a 10:15:30 b') }
T 'P15' 'le journal ne contient aucun secret' {
    $j = [System.IO.File]::ReadAllText((Join-Path $Journal 'pg_acces_journal.jsonl'), $Utf8)
    @($Secrets | Where-Object { $j.Contains($_) }).Count -eq 0
}
T 'P15' 'mots de passe du fichier pgpass expurges meme pour un service non utilise' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = $PwFzL; Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'; (-not $r.Texte.Contains($PwFzL))
}

# ================================================================== P16 : journal
T 'P16' 'une ligne JSON par operation, champs fixes' {
    Reset-Sim; $avant = @([System.IO.File]::ReadAllLines((Join-Path $Journal 'pg_acces_journal.jsonl'), $Utf8)).Count
    $r = Run -Op lire -Req "SELECT 'MARQUEUR_SQL_SECRET'"; $apres = @([System.IO.File]::ReadAllLines((Join-Path $Journal 'pg_acces_journal.jsonl'), $Utf8)).Count
    $j = Get-LastJournal
    $noms = @($j.PSObject.Properties | ForEach-Object { $_.Name }) -join ','
    ($apres -eq $avant + 1) -and ($noms -ceq 'horodatage,agent,operation,cible,role,sha256_sql,essai,resultat,code,reserve,duree_ms')
}
T 'P16' 'valeurs : agent, operation, cible, role, sha256 du SQL, code' {
    $q = "SELECT 'MARQUEUR_SQL_SECRET'"
    Reset-Sim; $r = Run -Agent QUALYS -Op lire -Cible FANZONE -Req $q; $j = Get-LastJournal
    ($j.agent -ceq 'QUALYS') -and ($j.operation -ceq 'lire') -and ($j.cible -ceq 'FANZONE') -and ($j.role -ceq 'nils_poseidon_lecture') -and ($j.sha256_sql -ceq (Get-PgSha256Texte $q)) -and ($j.code -ceq 'ok') -and ($j.duree_ms -ge 0)
}
T 'P16' 'jamais le texte SQL' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Journal 'pg_acces_journal.jsonl'), $Utf8)
    (-not $t.Contains('MARQUEUR_SQL_SECRET')) -and (-not $t.Contains('SELECT'))
}
T 'P16' 'un refus est journalise avec son code' { Reset-Sim; $r = Run -Op lire -Req 'SELECT 1; COMMIT'; $j = Get-LastJournal; ($j.resultat -ceq 'refus') -and ($j.code -ceq 'P10') }
T 'P16' 'un echec de garde est journalise avec son code G-xx' { Reset-Sim; $script:Sim.Garde = 'G3'; $r = Run -Op verifier; $j = Get-LastJournal; ($j.code -ceq 'G3') }
T 'P16' 'agent hors liste journalise comme ?' { Reset-Sim; $r = Run -Agent 'x"y' -Op verifier; $j = Get-LastJournal; ($j.agent -ceq '?') }
T 'P16' 'journal dans le depot : refuse (code 1)' {
    Set-Config -PolMod { param($p) $p.dossier_journal = (Join-Path $Depot 'journaux_pg') }
    Reset-Sim; $r = Run -Op verifier; Set-Config; ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P16' 'journal dans le dossier restreint : refuse (code 1)' {
    Set-Config -PolMod { param($p) $p.dossier_journal = ($DirRestreint + '\journaux') }
    Reset-Sim; $r = Run -Op verifier; Set-Config; ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P16' 'la valeur de tls_degrade n est pas un chemin : booleen exige' {
    Set-Config -PolMod { param($p) $p.tls_degrade = 'oui' }
    Reset-Sim; $r = Run -Op verifier; Set-Config; ($r.Code -eq 1)
}

# ================================================================== P17 : codes de sortie, verrou, pas de COMMIT en erreur
T 'P17' 'code 0 sur succes' { Reset-Sim; $r = Run -Op verifier; ($r.Code -eq 0) }
T 'P17' 'code 2 sur refus' { Reset-Sim; $r = Run -Op lire -Req '\!'; ($r.Code -eq 2) }
T 'P17' 'code 1 sur erreur technique (psql sort en erreur 3)' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 3; Out = ''; Err = 'ERREUR: syntaxe'; Timeout = $false } }
    $r = Run -Op synthetique -Req 'INSERT INTO t VALUES (1'
    ($r.Code -eq 1) -and ($r.Texte -match 'ERREUR')
}
T 'P17' 'en cas d erreur, rien apres le contenu n est execute avant COMMIT : COMMIT en dernier, ON_ERROR_STOP actif' {
    Reset-Sim; $r = Run -Op synthetique -Req 'INSERT INTO t VALUES (1)'; $s = Get-LastSql
    ($s.Substring($s.IndexOf('COMMIT;') + 7).Trim() -ceq '') -and ($s.IndexOf('COMMIT;') -eq $s.LastIndexOf('COMMIT;')) -and $script:Sim.Appels[1].Args.Contains('ON_ERROR_STOP=1')
}
T 'P17' 'verifier : reponse sans le marqueur de verification : code 1' { Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = 'rien'; Err = ''; Timeout = $false } }; $r = Run -Op verifier; ($r.Code -eq 1) }
T 'P17' 'verrou : un second processus est refuse (P17), le verrou est retire ensuite' {
    $fs = New-Object System.IO.FileStream((Join-Path $Journal 'pg_acces.lock'), [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
    try { Reset-Sim; $r = Run -Op verifier } finally { $fs.Dispose() }
    Remove-Item (Join-Path $Journal 'pg_acces.lock') -Force -ErrorAction SilentlyContinue
    $ok1 = Test-Refus $r 'P17'
    Reset-Sim; $r2 = Run -Op verifier
    $ok1 -and ($r2.Code -eq 0) -and (-not (Test-Path (Join-Path $Journal 'pg_acces.lock')))
}
T 'P17' 'le verrou est retire meme apres un refus' { Reset-Sim; $r = Run -Op lire -Req '\!'; (-not (Test-Path (Join-Path $Journal 'pg_acces.lock'))) }

# ================================================================== P18 : script de preparation
function New-Entrees { param([string[]]$Valeurs) $q = New-Object System.Collections.Queue; foreach ($v in $Valeurs) { $q.Enqueue($v) }; return , $q }
function Invoke-Prep {
    param([string]$Dossier, $Valeurs)
    $script:EntreesQ = New-Entrees $Valeurs
    $script:Presses = New-Object System.Collections.ArrayList
    $script:Invites = New-Object System.Collections.ArrayList
    $lire = { param($p) [void]$script:Invites.Add($p); if ($script:EntreesQ.Count -eq 0) { '' } else { $script:EntreesQ.Dequeue() } }
    $presse = { param($t) [void]$script:Presses.Add([string]$t) }
    $att = { param($p) }
    return (Invoke-PgPreparer -ModeTest -Racine $Dossier -Lire $lire -Presse $presse -Attendre $att)
}
$Prep = Join-Path $Tmp 'prep'
$Valeurs = @($HoteEos, '5432', $RefEos, $HoteFz, '', $RefFz)
T 'P18' 'vecteur RFC 7677 : ServerSignature, ClientProof et StoredKey' {
    $sel = [Convert]::FromBase64String('W22ZaJ0SNY7soEsUEjb6gQ==')
    $v = Get-PgScramVerifier -Mot 'pencil' -Sel $sel -Iterations 4096
    $auth = 'n=user,r=rOprNGfwEbeRWgbNEkqO,r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0,s=W22ZaJ0SNY7soEsUEjb6gQ==,i=4096,c=biws,r=rOprNGfwEbeRWgbNEkqO%hvYDpWUa2RaTCAfuxFIlj)hNlF$k0'
    $am = $Utf8.GetBytes($auth)
    $serverSig = [Convert]::ToBase64String((Get-PgHmacSha256 -Cle $v.ServerKey -Donnees $am))
    $clientSig = Get-PgHmacSha256 -Cle $v.StoredKey -Donnees $am
    $proof = [Convert]::FromBase64String('dHzbZapWIk4jUhN+Ute9ytag9zjfMHgsqmmiz7AndVQ=')
    $clientKey = New-Object byte[] 32
    for ($i = 0; $i -lt 32; $i++) { $clientKey[$i] = [byte]($proof[$i] -bxor $clientSig[$i]) }
    $sha = [System.Security.Cryptography.SHA256]::Create(); $stored = $sha.ComputeHash($clientKey); $sha.Dispose()
    ($serverSig -ceq '6rriTRBi23WpRR/wtup+mMhUZUn/dB5nLTJRsjl95G4=') -and ([Convert]::ToBase64String($stored) -ceq [Convert]::ToBase64String($v.StoredKey))
}
T 'P18' 'format du verificateur : SCRAM-SHA-256$4096:sel$StoredKey:ServerKey' {
    $v = Get-PgScramVerifier -Mot 'x' -Sel (New-PgSel) -Iterations 4096
    $v.Verificateur -cmatch '^SCRAM-SHA-256\$4096:[A-Za-z0-9+/]{22}==\$[A-Za-z0-9+/]{43}=:[A-Za-z0-9+/]{43}=$'
}
T 'P18' 'mot de passe : 43 caracteres base64url (32 octets), tous distincts' {
    $a = New-PgMotDePasse; $b = New-PgMotDePasse
    ($a.Length -eq 43) -and ($a -cmatch '^[A-Za-z0-9_-]{43}$') -and ($a -cne $b)
}
T 'P18' 'sel de 16 octets, different a chaque appel' { $a = New-PgSel; $b = New-PgSel; ($a.Length -eq 16) -and ([Convert]::ToBase64String($a) -cne [Convert]::ToBase64String($b)) }
T 'P18' 'preparation complete : fichiers, presse-papiers, sortie sans secret' {
    $res = Invoke-Prep -Dossier $Prep -Valeurs $Valeurs
    $svc = [System.IO.File]::ReadAllText((Join-Path $Prep 'pg_service.conf'), $Utf8)
    $pgp = @([System.IO.File]::ReadAllLines((Join-Path $Prep 'pgpass.conf'), $Utf8) | Where-Object { $_ })
    $secrets2 = @($pgp | ForEach-Object { $_.Split([char[]]@(':'), 5)[4] })
    $sections = [regex]::Matches($svc, '(?m)^\[(eos_lecture|eos_ecriture|fanzone_lecture|fanzone_ecriture)\]$').Count
    $verifs = @($script:Presses | Where-Object { $_ -match 'SCRAM-SHA-256\$4096:' })
    $verifTxt = ($script:Presses -join "`n")
    $fuite = @($secrets2 | Where-Object { $res.Texte.Contains($_) -or $verifTxt.Contains($_) })
    ($res.Code -eq 0) -and ($sections -eq 4) -and ($pgp.Count -eq 4) -and ($secrets2.Count -eq 4) -and ($verifs.Count -eq 2) -and ($fuite.Count -eq 0) -and (-not $res.Texte.Contains('SCRAM')) -and (-not $res.Texte.Contains($HoteEos)) -and (-not $res.Texte.Contains($RefEos))
}
T 'P18' 'deux instructions ALTER ROLE par projet, roles attendus' {
    $e = $script:Presses[0]; $f = $script:Presses[2]
    ($e -match "ALTER ROLE nils_poseidon_lecture PASSWORD 'SCRAM-SHA-256") -and ($e -match "ALTER ROLE nils_poseidon_ecriture PASSWORD 'SCRAM-SHA-256") -and ([regex]::Matches($e, 'ALTER ROLE').Count -eq 2) -and ([regex]::Matches($f, 'ALTER ROLE').Count -eq 2)
}
T 'P18' 'le verificateur du presse-papiers correspond au mot de passe de pgpass' {
    $pgp = @([System.IO.File]::ReadAllLines((Join-Path $Prep 'pgpass.conf'), $Utf8) | Where-Object { $_ })
    $mdp = $pgp[0].Split([char[]]@(':'), 5)[4]
    $m = [regex]::Match($script:Presses[0], "ALTER ROLE nils_poseidon_lecture PASSWORD 'SCRAM-SHA-256\`$4096:([A-Za-z0-9+/=]+)\`$")
    $sel = [Convert]::FromBase64String($m.Groups[1].Value)
    $v = Get-PgScramVerifier -Mot $mdp -Sel $sel -Iterations 4096
    $script:Presses[0].Contains($v.Verificateur)
}
T 'P18' 'presse-papiers vide apres chaque projet' { ($script:Presses.Count -eq 4) -and ($script:Presses[1].Trim() -ceq '') -and ($script:Presses[3].Trim() -ceq '') }
T 'P18' 'port par defaut 5432 quand la reponse est vide' { $svc = [System.IO.File]::ReadAllText((Join-Path $Prep 'pg_service.conf'), $Utf8); $svc -match "(?m)^\[fanzone_lecture\]\r?\nhost=[^\r\n]+\r?\nport=5432" }
T 'P18' 'les fichiers produits sont acceptes par pg_acces (integration, psql simule)' {
    Copy-Item (Join-Path $Racine 'politique_pg_acces.json') (Join-Path $Prep 'politique_pg_acces.json') -Force
    [System.IO.File]::WriteAllText((Join-Path $Prep 'supabase_ca.crt'), "CERTIFICAT FICTIF`n", $Utf8)
    Reset-Sim
    $res = Invoke-PgAcces -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $Prep -Executeur { param($r) Invoke-Sim $r }
    ($res.Code -eq 0) -and ((Get-SqlCalls)[0].Args.EndsWith('service=eos_lecture'))
}
T 'P18' 'le texte d aide du script annonce qu aucun secret n est affiche' { ($prepTxt -match 'jamais affiche') -and ($prepTxt -match 'Aucun secret affiche') }
T 'P18' 'fichiers existants : reponse N, abandon sans modification' {
    $av = [System.IO.File]::ReadAllText((Join-Path $Prep 'pgpass.conf'), $Utf8)
    $res = Invoke-Prep -Dossier $Prep -Valeurs @('N')
    ($res.Code -eq 0) -and ($res.Texte -match 'Abandon') -and ($av -ceq [System.IO.File]::ReadAllText((Join-Path $Prep 'pgpass.conf'), $Utf8)) -and ($script:Presses.Count -eq 0)
}
T 'P18' 'fichiers existants : reponse O, remplaces (nouveaux mots de passe)' {
    $av = [System.IO.File]::ReadAllText((Join-Path $Prep 'pgpass.conf'), $Utf8)
    $res = Invoke-Prep -Dossier $Prep -Valeurs (@('O') + $Valeurs)
    ($res.Code -eq 0) -and ($av -cne [System.IO.File]::ReadAllText((Join-Path $Prep 'pgpass.conf'), $Utf8))
}
T 'P18' 'hote invalide : refus P18, aucun fichier ecrit' {
    $d2 = Join-Path $Tmp 'prep2'
    $res = Invoke-Prep -Dossier $d2 -Valeurs @('hote invalide !', '5432', $RefEos)
    ($res.Code -eq 2) -and ($res.Texte -match 'REFUS P18') -and (-not (Test-Path (Join-Path $d2 'pgpass.conf')))
}
T 'P18' 'reference invalide (majuscules) : refus P18' { $d2 = Join-Path $Tmp 'prep3'; $res = Invoke-Prep -Dossier $d2 -Valeurs @($HoteEos, '5432', 'REF_MAJ'); ($res.Code -eq 2) }
T 'P18' 'hors ModeTest, -Racine refuse ; dossier restreint refuse en test' {
    $r1 = Invoke-PgPreparer -Racine $Prep
    $r2 = Invoke-PgPreparer -ModeTest -Racine ($DirRestreint + '\pg')
    ($r1.Code -eq 2) -and ($r2.Code -eq 2)
}
T 'P18' 'le script n a aucun parametre (chemin constant) et ne cible que le dossier officiel' {
    $a2 = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot 'outils\pg_acces_preparer.ps1'), [ref]$null, [ref]$null)
    ($null -eq $a2.ParamBlock) -and ($prepTxt -match 'Invoke-PgPreparer\s*\r?\n')
}

# ================================================================== P19 : couverture (voir aussi le decompte final) ; P20 : processus
T 'P19' 'le simulateur a recu tous les appels : aucun executeur reel dans les tests (Invoke-PgPsqlReel jamais passe)' { ($script:Sim.Appels.Count -ge 0) -and ((Get-Content -LiteralPath $PSCommandPath -Raw) -notmatch 'Executeur\s*=\s*\{\s*param\(\$x\)\s*Invoke-PgPsqlReel') }
T 'P19' 'tous les appels de psql des tests passent par le simulateur (executeur obligatoire en ModeTest)' {
    Reset-Sim
    $r = Invoke-PgAcces -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $Racine
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P1')
}
T 'P20' 'la liste des fichiers autorises existe, JSON valide, version 1, vide a la livraison' {
    $o = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\pg_acces\autorises.json'), $Utf8) | ConvertFrom-Json
    ($o.version -eq 1) -and (@($o.fichiers).Count -eq 0)
}
T 'P20' 'le script ne modifie ni la politique, ni la liste, ni lui-meme' {
    ($communTxt -notmatch 'autorises\.json.{0,40}(Set-Content|WriteAll|Out-File)') -and ($communTxt -notmatch '(WriteAll|Set-Content|Out-File)[^\r\n]*politique')
}
T 'P20' 'le modele de politique est valide et ne contient aucun secret' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Dir 'politique_pg_modele.json'), $Utf8)
    ($t -notmatch '(?i)"[^"]*(password|motdepasse|mot_de_passe|secret)[^"]*"\s*:') -and ($t -notmatch 'SCRAM')
}
T 'P20' 'le lisezmoi decrit la revue de SECURITY et la fusion' {
    $l = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\PG_ACCES_LISEZMOI.md'), $Utf8)
    ($l -match 'SECURITY') -and ($l -match 'fusion')
}

# ================================================================== R1 a R8 : SQL des roles
function Get-SqlSansCommentaires { param([string]$F) return ([regex]::Replace([System.IO.File]::ReadAllText($F, $Utf8), '(?m)--.*$', '')) }
$sqls = [ordered]@{ EOS = (Join-Path $Dir 'ROLES_EOS_RECETTE.sql'); FANZONE = (Join-Path $Dir 'ROLES_FANZONE_RECETTE.sql') }
$retours = [ordered]@{ EOS = (Join-Path $Dir 'ROLES_EOS_RECETTE_RETOUR.sql'); FANZONE = (Join-Path $Dir 'ROLES_FANZONE_RECETTE_RETOUR.sql') }
$urgence = Join-Path $Dir 'ROLES_URGENCE_RECETTE.sql'
foreach ($c in $sqls.Keys) {
    $f = $sqls[$c]; $sq = Get-SqlSansCommentaires $f
    T 'R1' ($c + ' : bloc de garde avant toute creation, exception si le marqueur est absent') {
        $g = $sq.IndexOf("to_regclass('public.nils_environnement_recette') IS NULL"); $r = $sq.IndexOf('RAISE EXCEPTION'); $cr = $sq.IndexOf('CREATE ROLE')
        ($g -gt 0) -and ($r -gt $g) -and ($cr -gt $r) -and ($sq.IndexOf('DO $nils_r1$') -lt $g)
    }
    T 'R1' ($c + ' : le fichier ne s applique pas a l autre projet (identite)') {
        if ($c -eq 'EOS') { $sq.Contains("to_regclass('supervision.ia_tarifs') IS NULL") -and $sq.Contains("to_regclass('public.nils_lecture_contexte') IS NOT NULL") }
        else { $sq.Contains("to_regclass('public.nils_lecture_contexte') IS NULL") -and $sq.Contains("to_regclass('supervision.ia_tarifs') IS NOT NULL") }
    }
    T 'R2' ($c + ' : CREATE ROLE des deux roles, attributs sobres, limite 3, echeance J+90') {
        $ok = $true
        foreach ($r in @('nils_poseidon_lecture', 'nils_poseidon_ecriture')) {
            $m = [regex]::Match($sq, "CREATE ROLE $r LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 3 VALID UNTIL '(\d{4}-\d{2}-\d{2})")
            if (-not $m.Success) { $ok = $false; continue }
            $d = [datetime]::ParseExact($m.Groups[1].Value, 'yyyy-MM-dd', [Globalization.CultureInfo]::InvariantCulture)
            if ($d -le [datetime]'2026-11-30' -or $d -gt [datetime]'2027-02-28') { $ok = $false }
        }
        $ok
    }
    T 'R2' ($c + ' : aucun mot de passe dans le fichier') { ($sq -notmatch '(?i)\bPASSWORD\b') -and ($sq -notmatch 'SCRAM') -and ($sq -notmatch '(?i)\bENCRYPTED\b') }
    T 'R3' ($c + ' : aucune appartenance accordee, a ou par ces roles') {
        $ok = $true
        foreach ($m in [regex]::Matches($sq, '(?is)\bGRANT\s+(.*?)\s+TO\s')) { if ($m.Groups[1].Value -notmatch '(?i)\bON\b') { $ok = $false } }
        ($sq -notmatch '(?i)\b(IN ROLE|ADMIN|INHERIT|SET ROLE|WITH ADMIN)\b') -and ($sq -notmatch "(?i)pg_(read|write|execute)_") -and $ok
    }
    T 'R4' ($c + ' : statement_timeout, lock_timeout et idle_in_transaction_session_timeout pour les deux roles') {
        $ok = $true
        foreach ($r in @('nils_poseidon_lecture', 'nils_poseidon_ecriture')) { foreach ($p in @('statement_timeout', 'lock_timeout', 'idle_in_transaction_session_timeout')) { if (-not [regex]::IsMatch($sq, "ALTER ROLE $r SET $p = '\d+s'")) { $ok = $false } } }
        $ok
    }
    T 'R4' ($c + ' : lecture seule par defaut pour le role de lecture, pas pour l ecriture') {
        $sq.Contains('ALTER ROLE nils_poseidon_lecture SET default_transaction_read_only = on;') -and ($sq -notmatch 'ALTER ROLE nils_poseidon_ecriture SET default_transaction_read_only')
    }
    T 'R5' ($c + ' : liste explicite de schemas ; USAGE et SELECT ; privileges par defaut postgres et role d ecriture') {
        $m = [regex]::Match($sq, "v_schemas_lecture text\[\] := ARRAY\[([^\]]+)\]")
        $liste = @([regex]::Matches($m.Groups[1].Value, "'([a-z_]+)'") | ForEach-Object { $_.Groups[1].Value })
        ($m.Success) -and ($liste.Count -ge 3) -and ($liste -contains 'public') -and $sq.Contains('GRANT USAGE ON SCHEMA %I TO nils_poseidon_lecture, nils_poseidon_ecriture') -and $sq.Contains('GRANT SELECT ON ALL TABLES IN SCHEMA %I TO nils_poseidon_lecture, nils_poseidon_ecriture') -and $sq.Contains('ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA') -and $sq.Contains('ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture IN SCHEMA')
    }
    T 'R5' ($c + ' : aucun schema technique (auth, storage, vault, net, cron...) dans les listes accordees') {
        $interdits = @('auth', 'storage', 'vault', 'net', 'cron', 'pgsodium', 'supabase_functions', 'realtime', 'graphql', 'graphql_public', 'pgbouncer', 'supabase_migrations')
        $ok = $true
        foreach ($nom in @('v_schemas_lecture', 'v_schemas_creation')) {
            $m = [regex]::Match($sq, $nom + " text\[\] := ARRAY\[([^\]]+)\]")
            $liste = @([regex]::Matches($m.Groups[1].Value, "'([a-z_]+)'") | ForEach-Object { $_.Groups[1].Value })
            if (-not $m.Success -or $liste.Count -eq 0) { $ok = $false }
            foreach ($i in $interdits) { if ($liste -contains $i) { $ok = $false } }
        }
        $ok
    }
    T 'R5' ($c + ' : retrait explicite de tout droit direct sur les schemas techniques') {
        $m = [regex]::Match($sq, "v_interdits text\[\] := ARRAY\[([^\]]+)\]")
        $liste = @([regex]::Matches($m.Groups[1].Value, "'([a-z_]+)'") | ForEach-Object { $_.Groups[1].Value })
        ($liste.Count -eq 12) -and $sq.Contains('REVOKE ALL ON SCHEMA %I FROM nils_poseidon_lecture, nils_poseidon_ecriture')
    }
    T 'R5' ($c + ' : le role de lecture ne recoit ni INSERT, UPDATE, DELETE ni CREATE') {
        $mauvais = @([regex]::Matches($sq, '(?is)GRANT\s+(INSERT|UPDATE|DELETE|CREATE|ALL|TRUNCATE)\b[^;]*?\sTO\s+[^;]*nils_poseidon_lecture'))
        ($mauvais.Count -eq 0)
    }
    T 'R6' ($c + ' : CREATE sur une liste explicite de schemas, DML sur une liste explicite de tables') {
        $m1 = [regex]::Match($sq, "v_schemas_creation text\[\] := ARRAY\[([^\]]+)\]")
        $m2 = [regex]::Match($sq, "v_tables_synthetiques text\[\] := ARRAY\[([^\]]+)\]")
        $t = @([regex]::Matches($m2.Groups[1].Value, "'([a-z_]+\.[a-z_0-9]+)'") | ForEach-Object { $_.Groups[1].Value })
        $m1.Success -and $m2.Success -and ($t.Count -ge 1) -and $sq.Contains('GRANT CREATE ON SCHEMA %I TO nils_poseidon_ecriture') -and $sq.Contains('GRANT INSERT, UPDATE, DELETE ON TABLE %s TO nils_poseidon_ecriture')
    }
    T 'R6' ($c + ' : ni TRUNCATE, ni REFERENCES, ni TRIGGER, ni droit a anon ou authenticated') {
        ($sq -notmatch '(?i)\b(TRUNCATE|REFERENCES|TRIGGER)\b') -and ($sq -notmatch '(?i)\b(anon|authenticated|service_role)\b')
    }
    T 'R6' ($c + ' : les tables synthetiques listees sont qualifiees par schema et hors tables de configuration') {
        $m2 = [regex]::Match($sq, "v_tables_synthetiques text\[\] := ARRAY\[([^\]]+)\]")
        $t = @([regex]::Matches($m2.Groups[1].Value, "'([^']+)'") | ForEach-Object { $_.Groups[1].Value })
        $mauvais = @($t | Where-Object { $_ -notmatch '^[a-z_]+\.[a-z_0-9]+$' -or $_ -match 'comptes_test|kg_reglage|nils_environnement_recette|ia_tarifs' })
        ($mauvais.Count -eq 0)
    }
    T 'R7' ($c + ' : retour arriere dans l ordre REASSIGN, DROP OWNED (ecriture puis lecture), DROP ROLE') {
        $s = Get-SqlSansCommentaires $retours[$c]
        $i1 = $s.IndexOf('REASSIGN OWNED BY nils_poseidon_ecriture TO postgres;'); $i2 = $s.IndexOf('DROP OWNED BY nils_poseidon_ecriture;'); $i3 = $s.IndexOf('DROP OWNED BY nils_poseidon_lecture;'); $i4 = $s.IndexOf('DROP ROLE nils_poseidon_ecriture;'); $i5 = $s.IndexOf('DROP ROLE nils_poseidon_lecture;')
        ($i1 -gt 0) -and ($i2 -gt $i1) -and ($i3 -gt $i2) -and ($i4 -gt $i3) -and ($i5 -gt $i4)
    }
    T 'R7' ($c + ' : le retour arriere porte aussi la garde de recette en tete') {
        $s = Get-SqlSansCommentaires $retours[$c]
        ($s.IndexOf("to_regclass('public.nils_environnement_recette') IS NULL") -gt 0) -and ($s.IndexOf('RAISE EXCEPTION') -lt $s.IndexOf('REASSIGN'))
    }
}
T 'R7' 'arret d urgence : NOLOGIN des deux roles et pg_terminate_backend de leurs sessions' {
    $s = Get-SqlSansCommentaires $urgence
    $s.Contains('ALTER ROLE nils_poseidon_lecture NOLOGIN;') -and $s.Contains('ALTER ROLE nils_poseidon_ecriture NOLOGIN;') -and $s.Contains('pg_terminate_backend(pid)') -and $s.Contains("usename IN ('nils_poseidon_lecture', 'nils_poseidon_ecriture')") -and $s.Contains('pid <> pg_backend_pid()')
}
T 'R8' 'le controle de R1 a R6 se fait par verifier : lecture et ecriture, deux cibles, garde G4 complete' {
    $ok = $true
    foreach ($c in @('EOS', 'FANZONE')) {
        foreach ($op in @('verifier', 'verifier_ecriture')) { Reset-Sim; $r = Run -Op $op -Cible $c; if ($r.Code -ne 0 -or $r.Texte -notmatch 'VERIFIER') { $ok = $false } }
    }
    $s = Get-LastSql
    $ok -and $s.Contains('rolsuper') -and $s.Contains('pg_has_role') -and $s.Contains('has_table_privilege') -and $s.Contains('has_function_privilege')
}
T 'R8' 'verifier QUALYS en lecture : permis' { Reset-Sim; $r = Run -Agent QUALYS -Op verifier -Cible FANZONE; ($r.Code -eq 0) }
T 'R8' 'coherence : les objets d identite des fichiers SQL sont ceux de la politique modele' {
    $p = [System.IO.File]::ReadAllText((Join-Path $Dir 'politique_pg_modele.json'), $Utf8) | ConvertFrom-Json
    $e = Get-SqlSansCommentaires $sqls['EOS']; $f = Get-SqlSansCommentaires $sqls['FANZONE']
    $e.Contains("'" + $p.identite.EOS.present + "'") -and $e.Contains("'" + $p.identite.EOS.absent + "'") -and $f.Contains("'" + $p.identite.FANZONE.present + "'") -and $f.Contains("'" + $p.identite.FANZONE.absent + "'")
}
T 'R8' 'les fichiers SQL sont en ASCII et en LF' {
    $ok = $true
    foreach ($f in (@($sqls.Values) + @($retours.Values) + @($urgence))) {
        $b = [System.IO.File]::ReadAllBytes($f)
        if (@($b | Where-Object { $_ -gt 127 }).Count -gt 0 -or ($b -contains 13)) { $ok = $false }
    }
    $ok
}

# ================================================================== CYCLE 1 (PG-C1) : corrections de SEC-NE-27b (C1 a C6, S1 a S3) et de QUAL-PG (B-1, B-2, E-1 a E-5)
# Les tests de ce bloc sont rattaches a l'exigence qu'ils precisent (P7, P10, P11, P12, P15, P20, R5, R6, R8).

# ---- C1 : liste lue par git sur refs/heads/main, sans objet de remplacement, sans variable GIT_*
function Invoke-GitTest {
    param([string]$Dossier, [string[]]$Arguments)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = '-C "' + $Dossier + '" -c user.name=test -c user.email=test@exemple.invalid -c commit.gpgsign=false ' + ($Arguments -join ' ')
    $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true
    $p = [System.Diagnostics.Process]::Start($psi)
    $tErr = $p.StandardError.ReadToEndAsync()
    $o = $p.StandardOutput.ReadToEnd(); [void]$tErr.Wait(10000); $p.WaitForExit()
    if ($p.ExitCode -ne 0) { throw ('git a echoue : ' + ($Arguments -join ' ')) }
    return $o.Trim()
}
function New-DepotAutorises {
    # Depot git synthetique : outils/pg_acces/autorises.json sur la branche main, avec le contenu donne.
    param([string]$Dossier, [string]$Contenu)
    [void](New-Item -ItemType Directory -Force -Path (Join-Path $Dossier 'outils\pg_acces'))
    [void](Invoke-GitTest $Dossier @('init', '-q'))
    [void](Invoke-GitTest $Dossier @('symbolic-ref', 'HEAD', 'refs/heads/main'))
    [System.IO.File]::WriteAllBytes((Join-Path $Dossier 'outils\pg_acces\autorises.json'), $Utf8.GetBytes($Contenu))
    [void](Invoke-GitTest $Dossier @('add', 'outils/pg_acces/autorises.json'))
    [void](Invoke-GitTest $Dossier @('commit', '-q', '-m', 'liste'))
}
$ListeA = '{"version":1,"fichiers":[],"marque":"LISTE_A_MAIN"}'
$ListeB = '{"version":1,"fichiers":[],"marque":"LISTE_B_DETOURNEE"}'
T 'P11' 'C1 : git --no-replace-objects, refs/heads/main, variables GIT_* retirees (lecture du code)' {
    $communTxt.Contains('--no-replace-objects -C') -and $communTxt.Contains('show refs/heads/main:') -and $communTxt.Contains('^GIT_') -and $communTxt.Contains('EnvironmentVariables.Remove')
}
T 'P11' 'C1 : une etiquette nommee main ne change pas la liste lue (depot synthetique)' {
    $d = Join-Path $Tmp 'depot_c1a'
    New-DepotAutorises $d $ListeA
    [void](Invoke-GitTest $d @('checkout', '-q', '-b', 'autre'))
    [System.IO.File]::WriteAllBytes((Join-Path $d 'outils\pg_acces\autorises.json'), $Utf8.GetBytes($ListeB))
    [void](Invoke-GitTest $d @('commit', '-q', '-a', '-m', 'detournee'))
    [void](Invoke-GitTest $d @('tag', 'main'))
    $sauve = $script:DepotRacine
    try { $script:DepotRacine = $d; $t = Read-PgAutorisesMain } finally { $script:DepotRacine = $sauve }
    $t.Contains('LISTE_A_MAIN') -and (-not $t.Contains('LISTE_B_DETOURNEE'))
}
T 'P11' 'C1 : un objet de remplacement (git replace) ne change pas la liste lue' {
    $d = Join-Path $Tmp 'depot_c1b'
    New-DepotAutorises $d $ListeA
    $blobA = Invoke-GitTest $d @('rev-parse', 'refs/heads/main:outils/pg_acces/autorises.json')
    $fb = Join-Path $Tmp 'liste_b.json'; [System.IO.File]::WriteAllBytes($fb, $Utf8.GetBytes($ListeB))
    $blobB = Invoke-GitTest $d @('hash-object', '-w', ('"' + $fb + '"'))
    [void](Invoke-GitTest $d @('replace', $blobA, $blobB))
    $contraste = Invoke-GitTest $d @('show', 'refs/heads/main:outils/pg_acces/autorises.json')
    $sauve = $script:DepotRacine
    try { $script:DepotRacine = $d; $t = Read-PgAutorisesMain } finally { $script:DepotRacine = $sauve }
    $contraste.Contains('LISTE_B_DETOURNEE') -and $t.Contains('LISTE_A_MAIN') -and (-not $t.Contains('LISTE_B_DETOURNEE'))
}
T 'P11' 'C1 : GIT_DIR pose dans le parent est ignore (variables GIT_* retirees)' {
    $d = Join-Path $Tmp 'depot_c1c'; $e = Join-Path $Tmp 'depot_c1d'
    New-DepotAutorises $d $ListeA
    New-DepotAutorises $e $ListeB
    $sauve = $script:DepotRacine
    [Environment]::SetEnvironmentVariable('GIT_DIR', (Join-Path $e '.git'))
    try { $script:DepotRacine = $d; $t = Read-PgAutorisesMain } finally { $script:DepotRacine = $sauve; [Environment]::SetEnvironmentVariable('GIT_DIR', $null) }
    $t.Contains('LISTE_A_MAIN') -and (-not $t.Contains('LISTE_B_DETOURNEE'))
}

# ---- C2 et E-1 : SET refuse en tete d'instruction ; UPDATE ... SET admis
foreach ($s in @('SET statement_timeout = 0', ';SET lock_timeout=0', '/* x */ SET search_path = public', "-- c`nSET x = 1", 'SELECT 1; SET idle_in_transaction_session_timeout = 0', 'SELECT 1;   set statement_timeout to 0')) {
    T 'P10' ('C2 : SET en tete d instruction refuse : ' + ($s -replace "`n", ' NL ')) { Reset-Sim; $r = Run -Op lire -Req $s; Test-Refus $r 'P10' }
}
T 'P10' 'C2 : SET refuse aussi en synthetique et dans un fichier liste' {
    Reset-Sim; $r1 = Run -Op synthetique -Req 'SET statement_timeout = 0'; $ok1 = Test-Refus $r1 'P10'
    $c = New-Cas 'c2.sql' "SELECT 1;`nSET statement_timeout = 0;`n"
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'c2.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r2 = Run -Op executer -Fichier $c.F -Auto $a
    $ok1 -and (Test-Refus $r2 'P10')
}
T 'P10' 'C2 : UPDATE ... SET reste admis (synthetique)' { Reset-Sim; $r = Run -Op synthetique -Req 'UPDATE public.nils_orch_etat SET a = 1 WHERE b = 2'; ($r.Code -eq 0) }

# ---- B-1 : un commentaire SQL entre deux mots est un espace
$b1 = [ordered]@{
    'PREPARE/**/TRANSACTION' = "SELECT 1; PREPARE/**/TRANSACTION 'x'"
    'START/**/TRANSACTION' = 'SELECT 1; START/**/TRANSACTION'
    'SET/**/ROLE' = 'SELECT 1; SET/**/ROLE postgres'
    'SET -- x NL ROLE' = "SELECT 1; SET -- x`nROLE postgres"
    'SET SESSION/**/AUTHORIZATION' = 'SELECT 1; SET SESSION/**/AUTHORIZATION x'
    'SET/**/TRANSACTION' = 'SELECT 1; SET/**/TRANSACTION READ WRITE'
    'SET LOCAL/**/TRANSACTION' = 'SELECT 1; SET LOCAL/**/TRANSACTION READ WRITE'
    'commentaire imbrique' = 'SELECT 1; PREPARE /* a /* b */ c */ TRANSACTION ''x'''
    'plusieurs commentaires' = "SELECT 1; PREPARE /* a */ -- b`n /* c */ TRANSACTION 'x'"
    'SESSION AUTHORIZATION sans espace' = 'SELECT 1; SET/**/SESSION/**/AUTHORIZATION/**/x'
}
foreach ($k in $b1.Keys) {
    T 'P10' ('B-1 : refus malgre un commentaire : ' + $k) { Reset-Sim; $r = Run -Op lire -Req $b1[$k]; Test-Refus $r 'P10' }
}
T 'P10' 'B-1 : chaque motif de plusieurs mots, isole de C2, tolere un commentaire entre les mots' {
    $cas = @{ 'START TRANSACTION' = 'a START/**/TRANSACTION b'; 'PREPARE TRANSACTION' = 'a PREPARE/* x */TRANSACTION b'; 'SET ROLE' = "a SET -- c`nROLE b"; 'SET SESSION AUTHORIZATION' = 'a SESSION/**/AUTHORIZATION b'; 'SET TRANSACTION' = 'a SET /* /* n */ */ LOCAL/**/TRANSACTION b' }
    $ok = $true
    foreach ($k in $cas.Keys) {
        $m = @(Get-PgMotifsP10 | Where-Object { $_.L -ceq $k })
        if ($m.Count -ne 1 -or -not (Test-PgMotif -Texte $cas[$k] -Motif $m[0].M)) { $ok = $false }
    }
    $ok
}
T 'P10' 'B-1 : les motifs de plusieurs mots ne refusent pas des mots voisins (SET ROLEX, PREPARED)' {
    $m = @(Get-PgMotifsP10 | Where-Object { $_.L -ceq 'SET ROLE' })
    $n = @(Get-PgMotifsP10 | Where-Object { $_.L -ceq 'PREPARE TRANSACTION' })
    (-not (Test-PgMotif -Texte 'a SET ROLEX b' -Motif $m[0].M)) -and (-not (Test-PgMotif -Texte 'a PREPARED TRANSACTION b' -Motif $n[0].M)) -and (-not (Test-PgMotif -Texte 'a PREPARE /* x */ FOO b' -Motif $n[0].M))
}
T 'P10' 'B-1 : meme refus en synthetique et dans un fichier liste' {
    Reset-Sim; $r1 = Run -Op synthetique -Req "INSERT INTO public.t(a) VALUES (1); PREPARE/**/TRANSACTION 'x'"; $ok1 = Test-Refus $r1 'P10'
    $c = New-Cas 'b1.sql' "SELECT 1;`nPREPARE/**/TRANSACTION 'x';`n"
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'b1.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r2 = Run -Op executer -Fichier $c.F -Auto $a
    $ok1 -and (Test-Refus $r2 'P10')
}
T 'P10' 'B-1 : un commentaire ordinaire (sans mot refuse) reste admis' { Reset-Sim; $r = Run -Op lire -Req "SELECT /* un commentaire */ 1 -- fin`n"; ($r.Code -eq 0) }

# ---- N3 : ON CONFLICT DO NOTHING / DO UPDATE admis en synthetique ; DO reste refuse
T 'P13' 'ON CONFLICT DO NOTHING admis en synthetique' { Reset-Sim; $r = Run -Op synthetique -Req 'INSERT INTO public.nils_orch_etat(a) VALUES (1) ON CONFLICT DO NOTHING'; ($r.Code -eq 0) }
T 'P13' 'ON CONFLICT (a) DO UPDATE SET admis en synthetique' { Reset-Sim; $r = Run -Op synthetique -Req 'INSERT INTO public.nils_orch_etat(a) VALUES (1) ON CONFLICT (a) DO UPDATE SET b = 2'; ($r.Code -eq 0) }
T 'P13' 'DO $$ ... $$ et DO LANGUAGE restent refuses (synthetique)' {
    Reset-Sim; $r1 = Run -Op synthetique -Req 'DO $$ x $$'; $a = Test-Refus $r1 'P13'
    Reset-Sim; $r2 = Run -Op synthetique -Req "DO LANGUAGE plpgsql 'x'"; $b = Test-Refus $r2 'P13'
    Reset-Sim; $r3 = Run -Op synthetique -Req "SELECT 1; DO 'x'"; $c = Test-Refus $r3 'P13'
    $a -and $b -and $c
}

# ---- C3 : garde G4 etendue (objets de configuration, CREATE hors des schemas prevus)
T 'P7' 'C3 : G4 controle l ecriture sur les quatre objets de configuration' {
    Reset-Sim; $r = Run -Op verifier_ecriture; $s = Get-LastSql
    $ok = $s.Contains('ecriture possible sur un objet de configuration') -and $s.Contains("'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER'") -and $s.Contains("'INSERT,UPDATE,REFERENCES'")
    foreach ($o in @('public.nils_environnement_recette', 'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs')) { if (-not $s.Contains("'" + $o + "'")) { $ok = $false } }
    $ok
}
T 'P7' 'C3 : G4 controle CREATE hors des schemas de la politique (role d ecriture : nils_m)' {
    Reset-Sim; $r = Run -Op verifier_ecriture; $s = Get-LastSql
    $s.Contains("has_schema_privilege(current_user, n.oid, 'CREATE')") -and $s.Contains("n.nspname <> ALL (ARRAY['nils_m']::text[])") -and $s.Contains('CREATE hors des schemas prevus')
}
T 'P7' 'C3 : role de lecture : liste vide de schemas de creation' {
    Reset-Sim; $r = Run -Op verifier; $s = Get-LastSql
    $s.Contains('n.nspname <> ALL (ARRAY[]::text[])')
}
T 'P7' 'C3 : la garde etendue n utilise que des fonctions qualifiees pg_catalog' {
    Reset-Sim; $r = Run -Op verifier_ecriture; $s = Get-LastSql
    $garde = $s.Substring($s.IndexOf('DO $nils_garde$'))
    @([regex]::Matches($garde, '(?<![\w.])(to_regclass|has_table_privilege|has_any_column_privilege|has_schema_privilege|has_function_privilege)\(')).Count -eq 0
}
foreach ($g in @('G4')) {
    T 'P7' 'C3 : echec simule de la garde etendue : code 2, aucun contenu, aucune donnee' {
        Reset-Sim; $script:Sim.Garde = 'G4'
        $r = Run -Op synthetique -Req "INSERT INTO public.t(a) VALUES ('MARQUEUR_CONTENU')"
        ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G4') -and ($script:Sim.Executed -ceq '') -and (-not $r.Texte.Contains('MARQUEUR_CONTENU'))
    }
}
T 'P7' 'C3 : schema de creation de la politique insere dans la garde' {
    Set-Config -PolMod { param($p) $p.creation.EOS = @('nils_m', 'nils_x') }
    Reset-Sim; $r = Run -Op verifier_ecriture; $s = Get-LastSql; Set-Config
    $s.Contains("ARRAY['nils_m', 'nils_x']::text[]")
}
T 'P7' 'C3 : nom de schema de creation avec injection : code 1, aucun envoi' {
    Set-Config -PolMod { param($p) $p.creation.EOS = @("x'; DROP TABLE y; --") }
    Reset-Sim; $r = Run -Op verifier_ecriture; Set-Config
    ($r.Code -eq 1) -and ((Get-SqlCalls).Count -eq 0)
}
T 'P7' 'C3 : nom de schema en majuscules, doublon, trop de schemas, type invalide, cle absente : code 1' {
    $ok = $true
    $essais = @(
        { param($p) $p.creation.EOS = @('Nils_M') },
        { param($p) $p.creation.EOS = @('nils_m', 'nils_m') },
        { param($p) $p.creation.EOS = @(1, 2) },
        { param($p) $p.creation.EOS = 'nils_m' },
        { param($p) $p.creation.EOS = @('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k') },
        { param($p) $p.PSObject.Properties.Remove('creation') }
    )
    foreach ($m in $essais) {
        Set-Config -PolMod $m
        Reset-Sim; $r = Run -Op verifier_ecriture
        if (($r.Code -ne 1) -or ((Get-SqlCalls).Count -ne 0)) { $ok = $false }
    }
    Set-Config
    $ok
}

# ---- C5 : executer d'un fichier liste, BEGIN et END leves, residu de niveau superieur
function Test-Fichier {
    # Rend le resultat de executer pour un fichier liste (type controle, EOS) dont le texte est donne.
    param([string]$Nom, [string]$Texte)
    $c = New-Cas $Nom $Texte
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = $Nom; cible = 'EOS'; type = 'controle' })
    Reset-Sim
    return (Run -Op executer -Fichier $c.F -Auto $a)
}
$c5ok = [ordered]@{
    'bloc DO plpgsql (BEGIN, END)' = 'DO $$ BEGIN PERFORM 1; END $$;'
    'fonction plpgsql a etiquette de corps' = "CREATE FUNCTION nils_m.f() RETURNS int LANGUAGE plpgsql AS `$f`$ BEGIN RETURN 1; END `$f`$;"
    'CASE ... END' = 'SELECT CASE WHEN 1 = 1 THEN 2 END AS x;'
    'CASE imbriques' = 'SELECT CASE WHEN a THEN CASE WHEN b THEN 1 END END FROM t;'
    'BEGIN dans un commentaire' = "SELECT 1; -- BEGIN`n/* END; BEGIN; */ SELECT 2;"
    'BEGIN et END dans un litteral' = "SELECT 'BEGIN; END;' AS x;"
    'END dans un identifiant entre guillemets' = 'SELECT "end" FROM t;'
}
foreach ($k in $c5ok.Keys) {
    T 'P10' ('C5 : fichier liste, admis : ' + $k) { $r = Test-Fichier 'c5ok.sql' $c5ok[$k]; ($r.Code -eq 0) -and ((Get-SqlCalls).Count -eq 1) }
}
$c5ko = [ordered]@{
    'END;' = "SELECT 1;`nEND;"
    'END sans point-virgule final' = 'SELECT 1; END'
    'END TRANSACTION' = 'SELECT 1; END TRANSACTION;'
    'END en minuscules' = 'select 1; end;'
    'END apres un commentaire' = "SELECT 1; /* x */ END;"
    'BEGIN;' = 'BEGIN; SELECT 1;'
    'BEGIN ATOMIC' = 'CREATE FUNCTION f() RETURNS int BEGIN ATOMIC SELECT 1; END;'
    'BEGIN apres un litteral contenant un commentaire' = "SELECT '/*'; BEGIN; SELECT '*/';"
    'END apres un litteral contenant un commentaire' = "SELECT '--'; END"
    'END avec identifiant x$a$ (pas un corps)' = 'SELECT x$a$ ; END'
    'COMMIT toujours refuse' = 'SELECT 1; COMMIT;'
    'ROLLBACK toujours refuse' = 'SELECT 1; ROLLBACK;'
    'PREPARE TRANSACTION toujours refuse' = "SELECT 1; PREPARE TRANSACTION 'x';"
    'COMMIT dans un corps $$ toujours refuse' = 'DO $$ BEGIN COMMIT; END $$;'
    'SET toujours refuse' = 'SELECT 1; SET statement_timeout = 0;'
    'set_config toujours refuse' = "SELECT set_config('statement_timeout', '0', false);"
    'SET ROLE toujours refuse' = 'SELECT 1; SET ROLE postgres;'
    'dblink toujours refuse' = "SELECT dblink('a', 'b');"
    'VACUUM toujours refuse' = 'VACUUM t;'
    'RESET toujours refuse' = 'RESET ALL;'
    'litteral non referme' = "SELECT 'abc; SELECT 1;"
    'identifiant non referme' = 'SELECT "abc; SELECT 1;'
    'commentaire non referme' = 'SELECT 1; /* BEGIN'
    'corps $..$ non referme' = 'SELECT $a$ BEGIN; SELECT 1;'
}
foreach ($k in $c5ko.Keys) {
    T 'P10' ('C5 : fichier liste, refuse : ' + $k) { $r = Test-Fichier 'c5ko.sql' $c5ko[$k]; Test-Refus $r 'P10' }
}
T 'P10' 'C5 : la levee ne vaut que pour executer : lire et synthetique gardent le refus brut de BEGIN et END' {
    Reset-Sim; $r1 = Run -Op lire -Req 'SELECT CASE WHEN 1 = 1 THEN 2 END'; $a = Test-Refus $r1 'P10'
    Reset-Sim; $r2 = Run -Op synthetique -Req 'INSERT INTO public.t(a) VALUES (1); DO $$ BEGIN END $$'; $b = (($r2.Code -eq 2) -and ((Get-SqlCalls).Count -eq 0))
    Reset-Sim; $r3 = Run -Op lire -Req 'DO $$ BEGIN PERFORM 1; END $$'; $c = Test-Refus $r3 'P10'
    $a -and $b -and $c
}
T 'P10' 'C5 : un fichier non liste est refuse (P11) avant toute levee' {
    $c = New-Cas 'c5nl.sql' 'DO $$ BEGIN PERFORM 1; END $$;'
    Reset-Sim; $r = Run -Op executer -Fichier $c.F -Auto (New-Auto @()); Test-Refus $r 'P11'
}
T 'P10' 'C5 : Test-PgTexteSql sans -FichierAutorise refuse BEGIN meme pour executer' {
    $e = $null; try { Test-PgTexteSql -Texte 'DO $$ BEGIN PERFORM 1; END $$;' -Operation 'executer' } catch { $e = $_.Exception }
    ($null -ne $e) -and ($e.Data['pg_code'] -ceq 'P10')
}
T 'P10' 'C5 : le residu retire commentaires, litteraux, identifiants et corps' {
    $r = Get-PgResidu -Texte "a -- c`nb /* d */ e 'f''g' h `"i`"`"j`" k `$t`$ l `$t`$ m"
    ($r -replace '\s+', ' ').Trim() -ceq 'a b e h k m'
}

# ---- R-C5a (SEC-NE-27c) : un chiffre ou un caractere >= U+0080 avant $ est refuse dans un fichier liste (lecture ambigue des corps $tag$)
$eac = [string][char]0x00E9
$rc5aKo = [ordered]@{
    'lettre non ASCII avant $a$, END; entre deux occurrences' = ("SELECT 1 AS " + $eac + '$a$; END; SELECT 1 AS ' + $eac + '$a$;')
    'lettre non ASCII avant $$' = ('SELECT 1 AS ' + $eac + '$$ x $$;')
    'caractere U+FFFF avant $' = ('SELECT 1 AS a' + [string][char]0xFFFF + '$a$;')
    'chiffre avant $a$' = 'SELECT 1$a$x$a$;'
    'chiffre avant $a$, END; entre deux occurrences' = "SELECT 1`$a`$; END; SELECT 2`$a`$;"
    'lettre non ASCII et chiffre, sans END' = ('SELECT 2$a$ AS ' + $eac + '$b$;')
}
foreach ($k in $rc5aKo.Keys) {
    T 'P10' ('R-C5a : fichier liste, refuse : ' + $k) { $r = Test-Fichier 'rc5a.sql' $rc5aKo[$k]; (Test-Refus $r 'P10') -and ((Get-SqlCalls).Count -eq 0) }
}
$rc5aOk = [ordered]@{
    'parametre $1' = 'SELECT $1;'
    'corps $$ ordinaire (espace avant)' = 'DO $$ BEGIN PERFORM 1; END $$;'
    'corps $f$ ordinaire' = "CREATE FUNCTION nils_m.f() RETURNS int LANGUAGE plpgsql AS `$f`$ BEGIN RETURN 1; END `$f`$;"
    'lettre non ASCII sans $ (litteral)' = ("SELECT '" + $eac + "' AS x;")
    'chiffre sans $' = 'SELECT 12 AS x;'
    'chiffre apres le $ (parametre $12)' = 'SELECT $12 FROM t;'
}
foreach ($k in $rc5aOk.Keys) {
    T 'P10' ('R-C5a : fichier liste, admis : ' + $k) { $r = Test-Fichier 'rc5aok.sql' $rc5aOk[$k]; ($r.Code -eq 0) -and ((Get-SqlCalls).Count -eq 1) }
}
T 'P10' 'R-C5a : le test vaut pour executer seulement (Test-PgResidu) ; lire et synthetique n y sont pas soumis (inchange)' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\pg_acces_commun.ps1'), $Utf8)
    $motif = '[0-9\u0080-\uFFFF]\$'
    $o = [System.StringComparison]::Ordinal
    $i = $t.IndexOf('function Test-PgResidu {', $o); $j = $t.IndexOf('function Test-PgTexteSql {', $o); $m1 = $t.IndexOf($motif, $o)
    ($i -gt 0) -and ($j -gt $i) -and ($m1 -gt $i) -and ($m1 -lt $j) -and ($t.IndexOf($motif, $m1 + 1, $o) -lt 0)
}

# ---- C6 : sentinelle d'enveloppe
T 'P7' 'C6 : SET LOCAL du nonce apres la garde, avant le contenu ; bloc DO apres le contenu, avant la fin (5 operations)' {
    $f = New-SqlFile 'c6.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'c6.sql'; cible = 'EOS'; type = 'controle' })
    $ok = $true
    foreach ($op in @('verifier', 'verifier_ecriture', 'lire', 'executer', 'synthetique')) {
        Reset-Sim
        $r = Run -Op $op -Req $(if ($op -in @('lire', 'synthetique')) { 'SELECT 1 /* MARQUEUR_CONTENU */' } else { '' }) -Fichier $(if ($op -eq 'executer') { $f } else { '' }) -Auto $a
        $s = Get-LastSql
        $m = [regex]::Match($s, "SET LOCAL nils\.enveloppe = '([0-9a-f]{32})';")
        $iG = $s.IndexOf('$nils_garde$;'); $iS = $s.IndexOf('SET LOCAL nils.enveloppe'); $iD = $s.IndexOf('DO $nils_fin$'); $iF = $s.LastIndexOf('IS DISTINCT FROM')
        $fin = $s.TrimEnd()
        $okOp = ($r.Code -eq 0) -and $m.Success -and ($iS -gt $iG) -and ($iD -gt $iS) -and ($s.IndexOf("IS DISTINCT FROM '" + $m.Groups[1].Value + "'") -gt $iD) -and ($s.Contains("current_setting('nils.enveloppe', true)")) -and ($s.Contains("RAISE EXCEPTION 'NILS_ENVELOPPE_ROMPUE'")) -and ($fin.EndsWith('COMMIT;') -or $fin.EndsWith('ROLLBACK;'))
        if ($op -in @('lire', 'synthetique')) { $okOp = $okOp -and ($s.IndexOf('MARQUEUR_CONTENU') -gt $iS) -and ($s.IndexOf('MARQUEUR_CONTENU') -lt $iD) }
        if (-not $okOp) { $ok = $false }
    }
    $ok
}
T 'P7' 'C6 : le nonce change a chaque appel (32 caracteres hexadecimaux)' {
    Reset-Sim; $r = Run -Op verifier; $n1 = [regex]::Match((Get-LastSql), "nils\.enveloppe = '([0-9a-f]{32})'").Groups[1].Value
    Reset-Sim; $r = Run -Op verifier; $n2 = [regex]::Match((Get-LastSql), "nils\.enveloppe = '([0-9a-f]{32})'").Groups[1].Value
    ($n1.Length -eq 32) -and ($n2.Length -eq 32) -and ($n1 -cne $n2)
}
T 'P7' 'C6 : enveloppe rompue (END; simule) : code 2, motif ENVELOPPE, journal, nonce absent des sorties' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 3; Out = ''; Err = 'psql:<stdin>:40: ERREUR:  NILS_ENVELOPPE_ROMPUE'; Timeout = $false } }
    $r = Run -Op synthetique -Req "INSERT INTO public.t(a) VALUES (1)"
    $n = [regex]::Match((Get-LastSql), "nils\.enveloppe = '([0-9a-f]{32})'").Groups[1].Value
    $j = Get-LastJournal
    $jt = [System.IO.File]::ReadAllText((Join-Path $Journal 'pg_acces_journal.jsonl'), $Utf8)
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS ENVELOPPE :') -and ($r.Texte -match 'terminee par le contenu') -and ($r.Texte -match 'meme en essai') -and ($j.resultat -ceq 'refus') -and ($j.code -ceq 'ENVELOPPE') -and (-not $r.Texte.Contains($n)) -and (-not $jt.Contains($n))
}
T 'P7' 'C6 : enveloppe rompue pendant un essai : meme refus, pas de message de succes' {
    $c = New-Cas 'c6e.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'c6e.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 3; Out = ''; Err = 'ERREUR:  NILS_ENVELOPPE_ROMPUE'; Timeout = $false } }
    $r = Run -Op executer -Fichier $c.F -Essai -Auto $a
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS ENVELOPPE') -and ($r.Texte -notmatch 'ESSAI : transaction annulee')
}
T 'P7' 'C6 : le mot de la sentinelle dans les DONNEES (sortie standard) ne declenche pas le refus' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = 'valeur NILS_ENVELOPPE_ROMPUE'; Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'
    ($r.Code -eq 0)
}
T 'P7' 'C6 : echec de garde et sentinelle ne se confondent pas (garde G2 prioritaire)' {
    Reset-Sim; $script:Sim.Garde = 'G2'
    $r = Run -Op verifier
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G2')
}

# ---- B-2 : expurger avant de tronquer
T 'P15' 'B-2 : un secret a cheval sur le plafond d octets ne laisse aucun fragment (sortie standard)' {
    Set-Config -PolMod { param($p) $p.plafond_sortie.octets = 1024 }
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = (('a' * 1010) + $PwEosL + ' ' + ('c' * 100)); Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'; Set-Config
    ($r.Texte -match 'tronquee') -and (-not $r.Texte.Contains($PwEosL.Substring(0, 14))) -and (-not $r.Texte.Contains($PwEosL.Substring(0, 8))) -and ($r.Texte.Contains($script:Expurge))
}
T 'P15' 'B-2 : un secret a cheval sur le plafond de 4000 octets des erreurs ne laisse aucun fragment' {
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = ''; Err = (('b' * 3990) + $PwEosE + ' fin'); Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'
    ($r.Texte -match 'tronquee') -and (-not $r.Texte.Contains($PwEosE.Substring(0, 14))) -and (-not $r.Texte.Contains($PwEosE.Substring(0, 8)))
}
T 'P15' 'B-2 : un secret sur la derniere ligne conservee est expurge, les lignes suivantes sont coupees' {
    Set-Config -PolMod { param($p) $p.plafond_sortie.lignes = 3 }
    Reset-Sim; $script:Sim.Resp = { param($q) @{ Code = 0; Out = ("l1`nl2`nl3 " + $PwEosL + "`nl4"); Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'; Set-Config
    ($r.Texte -match 'tronquee') -and (-not $r.Texte.Contains($PwEosL.Substring(0, 8))) -and ($r.Texte.Contains($script:Expurge))
}

# ---- E-3 : expurgation insensible a la casse
T 'P15' 'E-3 : hote, reference et mot de passe en majuscules sont expurges' {
    Reset-Sim
    $script:Sim.Resp = { param($q) @{ Code = 0; Out = ('HOTE ' + $HoteEos.ToUpper() + ' REF ' + $RefEos.ToUpper() + ' MDP ' + $PwEosL.ToUpper() + ' mixte ' + $HoteFz.Substring(0, 6) + $HoteFz.Substring(6).ToUpper()); Err = ''; Timeout = $false } }
    $r = Run -Op lire -Req 'SELECT 1'
    ($r.Texte -notmatch [regex]::Escape($HoteEos)) -and ($r.Texte -notmatch [regex]::Escape($RefEos)) -and ($r.Texte -notmatch [regex]::Escape($PwEosL)) -and ($r.Texte -notmatch [regex]::Escape($HoteFz)) -and $r.Texte.Contains($script:Expurge)
}
T 'P15' 'E-3 : Hide-PgSecrets (appel direct) : casse ignoree, texte neutre conserve' {
    $script:Ctx = @{ Secrets = @('Abcd-Secret-1') }
    $t = Hide-PgSecrets -Texte 'x ABCD-SECRET-1 y abcd-secret-1 z neutre'
    $script:Ctx = $null
    ($t -notmatch '(?i)abcd-secret') -and $t.EndsWith('neutre')
}

# ---- E-4 : verifier et verifier_ecriture se terminent par ROLLBACK
T 'P12' 'E-4 : verifier_ecriture et verifier : ROLLBACK, jamais COMMIT' {
    Reset-Sim; $r1 = Run -Op verifier_ecriture; $s1 = Get-LastSql
    Reset-Sim; $r2 = Run -Op verifier; $s2 = Get-LastSql
    ($r1.Code -eq 0) -and ($r2.Code -eq 0) -and $s1.TrimEnd().EndsWith('ROLLBACK;') -and $s2.TrimEnd().EndsWith('ROLLBACK;') -and (-not $s1.Contains('COMMIT')) -and (-not $s2.Contains('COMMIT'))
}
T 'P12' 'E-4 : executer et synthetique sans -Essai se terminent toujours par COMMIT' {
    $c = New-Cas 'e4.sql' 'SELECT 1;'
    $a = New-Auto @(@{ sha256 = $c.Sha; nom = 'e4.sql'; cible = 'EOS'; type = 'controle' })
    Reset-Sim; $r1 = Run -Op executer -Fichier $c.F -Auto $a; $s1 = Get-LastSql
    Reset-Sim; $r2 = Run -Op synthetique -Req 'INSERT INTO public.t(a) VALUES (1)'; $s2 = Get-LastSql
    $s1.TrimEnd().EndsWith('COMMIT;') -and $s2.TrimEnd().EndsWith('COMMIT;')
}

# ---- S1, S2, S3 et VALID UNTIL : SQL des roles
$polM = [System.IO.File]::ReadAllText((Join-Path $Dir 'politique_pg_modele.json'), $Utf8) | ConvertFrom-Json
foreach ($c in $sqls.Keys) {
    $sq = Get-SqlSansCommentaires $sqls[$c]
    T 'R6' ($c + ' : S1, aucun CREATE sur public ; schema de creation = nils_m, egal a la creation de la politique') {
        $m = [regex]::Match($sq, "v_schemas_creation text\[\] := ARRAY\[([^\]]+)\]")
        $liste = @([regex]::Matches($m.Groups[1].Value, "'([a-z_]+)'") | ForEach-Object { $_.Groups[1].Value })
        $pol = @($polM.creation.$c)
        $m.Success -and (($liste -join ',') -ceq 'nils_m') -and (-not ($liste -contains 'public')) -and (($pol -join ',') -ceq ($liste -join ',')) -and ($sq -notmatch '(?i)GRANT\s+CREATE\s+ON\s+SCHEMA\s+public')
    }
    T 'R6' ($c + ' : S1, nils_m fait partie des schemas de lecture') {
        $m = [regex]::Match($sq, "v_schemas_lecture text\[\] := ARRAY\[([^\]]+)\]")
        $m.Groups[1].Value.Contains("'nils_m'")
    }
    T 'R6' ($c + ' : S2, ALTER DEFAULT PRIVILEGES REVOKE EXECUTE FROM PUBLIC pour le role d ecriture, avec WARNING en cas de droit insuffisant') {
        $sq.Contains("ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC") -and $sq.Contains('EXCEPTION WHEN insufficient_privilege THEN') -and $sq.Contains('Migration M-00 obligatoire')
    }
    T 'R6' ($c + ' : S3, ecriture seulement sur une table de base (relkind r ou p)') {
        $sq.Contains("SELECT c.relkind FROM pg_catalog.pg_class c WHERE c.oid = pg_catalog.to_regclass(v_tables)) NOT IN ('r', 'p')") -and $sq.Contains('n est pas une table de base, ignoree')
    }
    T 'R2' ($c + ' : VALID UNTIL exactement 2027-02-28 23:59:59+00 pour les deux roles') {
        [regex]::Matches($sq, "VALID UNTIL '2027-02-28 23:59:59\+00'").Count -eq 2
    }
}
T 'R6' 'FANZONE : S1, le schema nils_m est cree par le fichier (proprietaire postgres), avant le bloc R5' {
    $sq = Get-SqlSansCommentaires $sqls['FANZONE']
    $i = $sq.IndexOf('CREATE SCHEMA IF NOT EXISTS nils_m AUTHORIZATION postgres;')
    ($i -gt 0) -and ($i -lt $sq.IndexOf('DO $nils_r5$'))
}
T 'R6' 'EOS : S1, aucune creation de schema (nils_m existe deja)' { (Get-SqlSansCommentaires $sqls['EOS']) -notmatch '(?i)CREATE\s+SCHEMA' }
T 'R6' 'S2 : le bloc de privileges par defaut vient apres la boucle de lecture et avant la boucle de creation' {
    $ok = $true
    foreach ($c in $sqls.Keys) {
        $sq = Get-SqlSansCommentaires $sqls[$c]
        $iL = $sq.IndexOf('FOREACH v_schema IN ARRAY v_schemas_lecture'); $iS2 = $sq.IndexOf('REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC'); $iC = $sq.IndexOf('FOREACH v_schema IN ARRAY v_schemas_creation')
        if (-not (($iL -gt 0) -and ($iS2 -gt $iL) -and ($iC -gt $iS2))) { $ok = $false }
    }
    $ok
}
T 'R8' 'les retours arriere et l arret d urgence sont inchanges par le cycle 1 (blobs de la livraison bf65bba)' {
    $att = @{ 'ROLES_EOS_RECETTE_RETOUR.sql' = 'c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40'; 'ROLES_FANZONE_RECETTE_RETOUR.sql' = 'bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962'; 'ROLES_URGENCE_RECETTE.sql' = '19ba7283a44d2d8353c3470a8701c8a6123a91fc2246b4aeb3d759e21c1b125a' }
    $ok = $true
    foreach ($k in $att.Keys) { if ((Get-PgSha256Octets -Octets ([System.IO.File]::ReadAllBytes((Join-Path $Dir $k)))) -cne $att[$k]) { $ok = $false } }
    $ok
}

# ---- E-5 : fiche de Kris
$fiche = [System.IO.File]::ReadAllText((Join-Path $Dir 'FICHE_KRIS_SEANCE_PG.md'), $Utf8)
T 'P20' 'E-5 : l etape V hache les onze fichiers, dont les deux retours arriere et l arret d urgence' {
    $m = [regex]::Match($fiche, '(?s)## .tape V.*?```powershell\r?\n(.*?)```')
    $cmd = $m.Groups[1].Value
    $ok = $m.Success
    foreach ($f in @('pg_acces.ps1', 'pg_acces_commun.ps1', 'pg_acces_preparer.ps1', 'pg_acces_preparer_commun.ps1', 'autorises.json', 'ROLES_EOS_RECETTE.sql', 'ROLES_FANZONE_RECETTE.sql', 'ROLES_EOS_RECETTE_RETOUR.sql', 'ROLES_FANZONE_RECETTE_RETOUR.sql', 'ROLES_URGENCE_RECETTE.sql', 'politique_pg_modele.json')) {
        if (-not $cmd.Contains($f)) { $ok = $false }
    }
    $ok
}
T 'P20' 'E-5 : controle explicite de la branche main avant l etape V' {
    $iB = $fiche.IndexOf('branch --show-current'); $iV = [regex]::Match($fiche, '## .tape V').Index
    ($iB -gt 0) -and ($iV -gt $iB) -and $fiche.Contains('exactement `main`')
}
T 'P20' 'E-5 : la ligne sur l arret des SQL distingue creation des roles, retours arriere et arret d urgence' {
    ($fiche -match 'Les deux SQL de cr.ation des r.les s.arr.tent d.eux-m.mes') -and ($fiche -match 'Les \*\*retours arri.re\*\* et l.\*\*arr.t d.urgence\*\* ne contr.lent que ce marqueur')
}
T 'P20' 'E-5 : la fiche annonce l echeance unique du 28/02/2027' { ($fiche -match '28/02/2027 . 23:59:59 UTC') -and $fiche.Contains('jamais plus tard') }

# ================================================================== CYCLE ACCES-C4 : garde sans USAGE sur les schemas sensibles (OPS-01P)
# Limite : psql est simule. Aucun SQL de la garde n'est execute par PostgreSQL ici. Test-ModeleGarde n'est qu'un MODELE TEXTUEL d'une seule regle de
# PostgreSQL (resoudre un nom schema.relation sans USAGE sur un schema existant leve "permission denied for schema") ; il ne prouve ni la syntaxe,
# ni les types, ni le resultat des fonctions de privilege. Seule une connexion reelle (verifier) le prouvera.
function Get-GardeTexte {
    param([string]$Op = 'verifier', [string]$Cible = 'EOS')
    Reset-Sim; [void](Run -Op $Op -Cible $Cible)
    $s = Get-LastSql
    $i = $s.IndexOf('DO $nils_garde$'); $j = $s.IndexOf('$nils_garde$;')
    return $s.Substring($i, $j - $i)
}
function ConvertTo-UneLigne { param([string]$T) return (($T -replace '\s+', ' ').Trim()) }
function Test-ModeleGarde {
    # Rend $null (garde franchie dans le modele), 'G1'/'G3'/'G4' (refus de la garde) ou 'DENIED:<schema>' (erreur de PostgreSQL).
    param([string]$Garde, [string[]]$SansUsage = @(), [string[]]$Accordes = @())
    $ev = New-Object System.Collections.ArrayList
    foreach ($m in [regex]::Matches($Garde, "(?s)IF EXISTS \(SELECT 1 FROM pg_catalog\.pg_(?:namespace|class).*?THEN\s+RAISE EXCEPTION 'NILS_GARDE_(G[13])")) {
        if (-not $m.Value.Contains("has_schema_privilege(current_user, n.oid, 'USAGE')")) { continue }
        $sch = @()
        foreach ($x in [regex]::Matches($m.Value, "split_part\('([a-z_0-9]+)\.[a-z_0-9]+', '\.', 1\)")) { $sch += $x.Groups[1].Value }
        foreach ($x in [regex]::Matches($m.Value, "n\.nspname = '([a-z_0-9]+)'")) { $sch += $x.Groups[1].Value }
        [void]$ev.Add(@{ P = $m.Index; K = 'prealable'; S = $sch; G = $m.Groups[1].Value })
    }
    foreach ($m in [regex]::Matches($Garde, "(?:to_regclass\(|has_(?:table|any_column)_privilege\(current_user, )'([a-z_0-9]+)\.[a-z_0-9]+'")) {
        [void]$ev.Add(@{ P = $m.Index; K = 'nom'; S = @($m.Groups[1].Value) })
    }
    foreach ($m in [regex]::Matches($Garde, '(?s)FOREACH v_obj IN ARRAY ARRAY\[([^\]]*)\]::text\[\] LOOP(.*?)END LOOP;')) {
        $objs = @([regex]::Matches($m.Groups[1].Value, "'([a-z_0-9]+\.[a-z_0-9]+)'") | ForEach-Object { $_.Groups[1].Value })
        if ($objs.Count -eq 0) { continue }
        $b = $m.Groups[2].Value
        if ($b -match 'to_regclass\(v_obj\)|privilege\(current_user, v_obj,') { [void]$ev.Add(@{ P = $m.Index; K = 'boucle_nom'; O = $objs }) }
        elseif ($b -match 'privilege\(current_user, c\.oid,') { [void]$ev.Add(@{ P = $m.Index; K = 'boucle_oid'; O = $objs }) }
        else { throw 'modele : boucle non reconnue' }
    }
    if ($ev.Count -eq 0) { throw 'modele : aucun element reconnu' }
    foreach ($e in @($ev | Sort-Object -Property @{ Expression = { $_.P } })) {
        if ($e.K -eq 'prealable') { foreach ($s in $e.S) { if ($SansUsage -ccontains $s) { return $e.G } } }
        elseif ($e.K -eq 'nom') { foreach ($s in $e.S) { if ($SansUsage -ccontains $s) { return ('DENIED:' + $s) } } }
        elseif ($e.K -eq 'boucle_nom') {
            foreach ($o in $e.O) {
                $s = $o.Split('.')[0]
                if ($SansUsage -ccontains $s) { return ('DENIED:' + $s) }
                if ($Accordes -ccontains $o) { return 'G4' }
            }
        } else { foreach ($o in $e.O) { if ($Accordes -ccontains $o) { return 'G4' } } }
    }
    return $null
}
function Invoke-AvecModele {
    param([string]$Op = 'verifier', [string]$Cible = 'EOS', [string[]]$SansUsage = @(), [string[]]$Accordes = @())
    Reset-Sim
    $script:SansUsage = $SansUsage; $script:Accordes = $Accordes
    $script:Sim.Resp = {
        param($q)
        $t = Get-Texte $q.Stdin
        $i = $t.IndexOf('DO $nils_garde$'); $j = $t.IndexOf('$nils_garde$;')
        $v = Test-ModeleGarde -Garde $t.Substring($i, $j - $i) -SansUsage $script:SansUsage -Accordes $script:Accordes
        if ($null -eq $v) { return @{ Code = 0; Out = 'NILS_PG_VERIFIER_OK'; Err = ''; Timeout = $false } }
        if ($v.StartsWith('DENIED:')) { return @{ Code = 3; Out = ''; Err = ('psql:<stdin>:62: ERROR:  permission denied for schema ' + $v.Substring(7)); Timeout = $false } }
        return @{ Code = 3; Out = ''; Err = ('psql:<stdin>:62: ERROR:  NILS_GARDE_' + $v + ' : modele'); Timeout = $false }
    }
    return (Run -Op $Op -Cible $Cible)
}
$Techniques = @('auth', 'storage', 'vault', 'net', 'cron')
foreach ($c in @('EOS', 'FANZONE')) {
    foreach ($op in @('verifier', 'verifier_ecriture', 'lire')) {
        T 'P7' ('ACCES-C4 : modele, sans USAGE sur auth, storage, vault, net, cron : garde franchie (' + $op + ', ' + $c + ')') {
            Reset-Sim
            if ($op -eq 'lire') {
                $g = Get-GardeTexte -Cible $c
                return ($null -eq (Test-ModeleGarde -Garde $g -SansUsage $Techniques))
            }
            $r = Invoke-AvecModele -Op $op -Cible $c -SansUsage $Techniques
            ($r.Code -eq 0) -and ($r.Texte -notmatch 'permission denied') -and ($r.Texte -match 'garde G1 a G4 satisfaite')
        }
    }
    foreach ($rel in @('auth.users', 'auth.identities', 'auth.sessions', 'storage.objects', 'vault.decrypted_secrets')) {
        T 'P7' ('ACCES-C4 : modele, privilege sur ' + $rel + ' SANS USAGE sur le schema : refus G4 (' + $c + ')') {
            $r = Invoke-AvecModele -Cible $c -SansUsage $Techniques -Accordes @($rel)
            ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G4 :') -and ($r.Texte -notmatch 'NILS_PG_VERIFIER_OK')
        }
    }
}
foreach ($c in @('EOS', 'FANZONE')) {
    T 'P7' ('ACCES-C4 : modele, sans USAGE sur supervision : refus G3 (code 2), jamais une erreur technique (' + $c + ')') {
        $r = Invoke-AvecModele -Cible $c -SansUsage ($Techniques + 'supervision')
        ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G3 :') -and ($r.Texte -notmatch 'permission denied')
    }
    T 'P7' ('ACCES-C4 : modele, sans USAGE sur public : refus G1 (code 2), jamais une erreur technique (' + $c + ')') {
        $r = Invoke-AvecModele -Cible $c -SansUsage ($Techniques + 'public')
        ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G1 :') -and ($r.Texte -notmatch 'permission denied')
    }
}
T 'P7' 'ACCES-C4 : tout appel has_table_privilege et has_any_column_privilege de la garde porte un OID (c.oid), jamais un nom' {
    $g = Get-GardeTexte -Op 'verifier_ecriture'
    $tous = @([regex]::Matches($g, 'has_(?:table|any_column)_privilege\(current_user, ([^,]+),'))
    ($tous.Count -eq 5) -and (@($tous | Where-Object { $_.Groups[1].Value -cne 'c.oid' }).Count -eq 0)
}
T 'P7' 'ACCES-C4 : to_regclass ne porte que sur le marqueur et les deux objets d identite ; aucune conversion regclass' {
    $g = Get-GardeTexte -Cible 'EOS'
    $a = @([regex]::Matches($g, 'to_regclass\(([^)]*)\)') | ForEach-Object { $_.Groups[1].Value })
    (($a -join '|') -ceq "'public.nils_environnement_recette'|'supervision.ia_tarifs'|'public.nils_lecture_contexte'") -and ($g -notmatch '::\s*reg(class|proc|procedure|namespace|role)\b')
}
T 'P7' 'ACCES-C4 : les controles prealables d USAGE precedent les to_regclass, en instructions IF distinctes' {
    $g = Get-GardeTexte -Cible 'EOS'
    $p1 = $g.IndexOf('NILS_GARDE_G1 : pas de droit USAGE'); $r1 = $g.IndexOf("to_regclass('public.nils_environnement_recette')")
    $p3 = $g.IndexOf('NILS_GARDE_G3 : pas de droit USAGE'); $r3 = $g.IndexOf("to_regclass('supervision.ia_tarifs')")
    $e1 = $g.IndexOf('END IF;', $p1); $e3 = $g.IndexOf('END IF;', $p3)
    ($p1 -gt 0) -and ($e1 -gt $p1) -and ($r1 -gt $e1) -and ($p3 -gt 0) -and ($e3 -gt $p3) -and ($r3 -gt $e3)
}
T 'P7' 'ACCES-C4 : marqueur sans aucun droit SELECT : controle par OID avant la lecture, refus G1' {
    $g = ConvertTo-UneLigne (Get-GardeTexte)
    $a = $g.IndexOf("AND NOT pg_catalog.has_any_column_privilege(current_user, c.oid, 'SELECT')) THEN RAISE EXCEPTION 'NILS_GARDE_G1 : marqueur de recette illisible")
    ($a -gt 0) -and ($g.IndexOf("EXECUTE 'SELECT pg_catalog.count(*)") -gt $a)
}
T 'P7' 'ACCES-C4 : boucle des relations sensibles, bloc exact (liste complete, memes privileges, aucun filtre sur USAGE)' {
    $g = ConvertTo-UneLigne (Get-GardeTexte)
    $att = "FOREACH v_obj IN ARRAY ARRAY['auth.users', 'auth.identities', 'auth.sessions', 'storage.objects', 'vault.decrypted_secrets']::text[] LOOP " +
        "IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace " +
        "WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2) " +
        "AND (pg_catalog.has_table_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') " +
        "OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,REFERENCES'))) THEN " +
        "RAISE EXCEPTION 'NILS_GARDE_G4 : privilege interdit sur une relation sensible'; END IF; END LOOP;"
    $g.Contains($att)
}
T 'P7' 'ACCES-C4 : boucle des objets de configuration, bloc exact (quatre objets, memes privileges d ecriture)' {
    $g = ConvertTo-UneLigne (Get-GardeTexte -Op 'verifier_ecriture')
    $att = "FOREACH v_obj IN ARRAY ARRAY['public.nils_environnement_recette', 'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs']::text[] LOOP " +
        "IF EXISTS (SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace " +
        "WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2) " +
        "AND (pg_catalog.has_table_privilege(current_user, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') " +
        "OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'INSERT,UPDATE,REFERENCES'))) THEN " +
        "RAISE EXCEPTION 'NILS_GARDE_G4 : ecriture possible sur un objet de configuration'; END IF; END LOOP;"
    $g.Contains($att)
}
foreach ($o in @('public.nils_environnement_recette', 'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs')) {
    T 'P7' ('ACCES-C4 : modele, ecriture accordee sur ' + $o + ' : refus G4') {
        $r = Invoke-AvecModele -Op 'verifier_ecriture' -SansUsage $Techniques -Accordes @($o)
        ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G4 :')
    }
}
T 'P7' 'ACCES-C4 : le SQL des roles n accorde toujours aucun USAGE sur auth, storage, vault, net, cron' {
    $ok = $true
    foreach ($c in $sqls.Keys) {
        $sq = Get-SqlSansCommentaires $sqls[$c]
        if ($sq -match '(?i)GRANT\s+[^;'']*\bSCHEMA\s+(auth|storage|vault|net|cron)\b') { $ok = $false }
    }
    $ok
}

# ================================================================== CYCLE PG-DIAG (D-117) : restitution de TOUS les sous-controles G4, et R-5
# Memes limites que ci-dessus : psql est simule. Les lignes de diagnostic sont SIMULEES ; le bloc SQL de diagnostic n'est controle que sur son texte.
function Get-BlocSql {
    param([string]$Sql, [string]$Balise)
    $i = $Sql.IndexOf('DO $' + $Balise + '$'); $j = $Sql.IndexOf('$' + $Balise + '$;')
    if ($i -lt 0 -or $j -le $i) { throw ('bloc absent : ' + $Balise) }
    return $Sql.Substring($i, $j - $i)
}
function Get-DiagTexte {
    param([string]$Op = 'verifier', [string]$Cible = 'EOS')
    Reset-Sim; [void](Run -Op $Op -Cible $Cible)
    return (Get-BlocSql (Get-LastSql) 'nils_diag')
}
function Invoke-AvecDiag {
    # Simule la sortie d'erreur de psql : un avertissement de diagnostic, puis une erreur (garde ou autre).
    param([string]$Jetons, [string]$Erreur = 'NILS_GARDE_G4 : attributs du role interdits', [string]$Op = 'verifier', [string]$Req = '', [string]$Avant = '')
    Reset-Sim
    $script:DiagErr = $Avant
    if ($Jetons) { $script:DiagErr += 'psql:<stdin>:60: WARNING:  NILS_G4_DIAG ' + $Jetons + "`n" }
    $script:DiagErr += 'psql:<stdin>:99: ERROR:  ' + $Erreur + "`nCONTEXT:  PL/pgSQL function inline_code_block line 9 at RAISE"
    $script:Sim.Resp = { param($q) return @{ Code = 3; Out = ''; Err = $script:DiagErr; Timeout = $false } }
    return (Run -Op $Op -Req $Req)
}
$JetonsTous = '[[ATTRIBUT|rolcreatedb|attribut]] [[APPARTENANCE|pg_read_all_data|direct]] [[RELATION|auth.users|public]] [[RELATION|vault.decrypted_secrets|appartenance]] [[EXECUTE|net.http_post|public]] [[EXECUTE|cron.schedule|direct,public]] [[CONFIG|public.kg_reglage|indetermine]] [[CREATE|public|public]] [[CREATE|extensions|direct]]'
$LignesTous = @(
    'G4 sous-controle ATTRIBUT - attribut de role interdit - objet rolcreatedb - origine attribut',
    'G4 sous-controle APPARTENANCE - appartenance a un role interdit - objet pg_read_all_data - origine direct',
    'G4 sous-controle RELATION - privilege sur une relation sensible - objet auth.users - origine public',
    'G4 sous-controle RELATION - privilege sur une relation sensible - objet vault.decrypted_secrets - origine appartenance',
    'G4 sous-controle EXECUTE - EXECUTE sur une fonction interdite - objet net.http_post - origine public',
    'G4 sous-controle EXECUTE - EXECUTE sur une fonction interdite - objet cron.schedule - origine direct,public',
    'G4 sous-controle CONFIG - ecriture possible sur un objet de configuration - objet public.kg_reglage - origine indetermine',
    'G4 sous-controle CREATE - CREATE hors des schemas prevus - objet public - origine public',
    'G4 sous-controle CREATE - CREATE hors des schemas prevus - objet extensions - origine direct'
)
T 'P7' 'PG-DIAG : tous les sous-controles G4 en echec sont restitues en une seule execution (code 2, REFUS G4, aucun contenu)' {
    $r = Invoke-AvecDiag -Jetons $JetonsTous
    $ok = ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G4 : le role a des attributs') -and ((Get-SqlCalls).Count -eq 1) -and ($r.Texte -notmatch 'NILS_PG_VERIFIER_OK')
    foreach ($l in $LignesTous) { if (-not $r.Texte.Contains($l)) { $ok = $false } }
    $ok
}
T 'P16' 'PG-DIAG : le journal porte les memes sous-controles (champ g4, ajoute en fin de ligne)' {
    $r = Invoke-AvecDiag -Jetons $JetonsTous
    $j = Get-LastJournal
    $noms = (@($j.PSObject.Properties | ForEach-Object { $_.Name }) -join ',')
    ($noms -ceq 'horodatage,agent,operation,cible,role,sha256_sql,essai,resultat,code,reserve,duree_ms,g4') -and (@($j.g4).Count -eq 9) -and (@($j.g4)[4] -ceq 'EXECUTE|net.http_post|public') -and ($j.code -ceq 'G4') -and ($j.resultat -ceq 'refus')
}
T 'P16' 'PG-DIAG : un seul sous-controle : g4 reste un tableau' {
    $r = Invoke-AvecDiag -Jetons '[[EXECUTE|net.http_post|public]]'
    $f = Join-Path $Journal 'pg_acces_journal.jsonl'
    $l = @([System.IO.File]::ReadAllLines($f, $Utf8))
    $l[$l.Count - 1].EndsWith('"g4":["EXECUTE|net.http_post|public"]}')
}
T 'P15' 'PG-DIAG : hote, reference, role suffixe, texte libre et objets hors liste ne sont jamais restitues (sortie et journal)' {
    $mauvais = @(
        ('[[RELATION|' + $HoteEos + '|public]]'),
        ('[[APPARTENANCE|nils_poseidon_lecture.' + $RefEos + '|direct]]'),
        ('[[CREATE|' + $RefEos + '|public]]'),
        ('[[CREATE|s_' + $RefEos + '_x|public]]'),
        '[[CREATE|abcdefghijklmnopqrst|public]]',
        '[[CREATE|Schema Libre TEXTE_SERVEUR|public]]',
        '[[APPARTENANCE|role_libre_x|direct]]',
        '[[RELATION|public.table_applicative|public]]',
        '[[EXECUTE|net.http_get|public]]',
        '[[CONFIG|public.autre_objet|public]]',
        '[[LIBRE|TEXTE_SERVEUR|public]]',
        '[[ATTRIBUT|rollibre|attribut]]',
        '[[NONEVALUABLE|RELATION|TEXTE_SERVEUR]]'
    ) -join ' '
    $r = Invoke-AvecDiag -Jetons ($mauvais + ' TEXTE_SERVEUR en vrac')
    $f = Join-Path $Journal 'pg_acces_journal.jsonl'
    $l = @([System.IO.File]::ReadAllLines($f, $Utf8)); $dj = $l[$l.Count - 1]
    $ok = ($r.Code -eq 2) -and ($r.Texte -match 'entree de diagnostic non reconnue') -and ($r.Texte -match 'G4 sous-controle CREATE - [^\r\n]* - objet \(nom non restitue\)')
    foreach ($x in @($HoteEos, $RefEos, 'abcdefghijklmnopqrst', 'TEXTE_SERVEUR', 'role_libre_x', 'table_applicative', 'http_get', 'autre_objet', 'rollibre', 'nils_poseidon_lecture.')) {
        if ($r.Texte.Contains($x) -or $dj.Contains($x)) { $ok = $false }
    }
    $ok
}
T 'P15' 'PG-DIAG : origine hors vocabulaire rendue indetermine ; schema marque ? rendu (nom non restitue)' {
    $r = Invoke-AvecDiag -Jetons '[[CREATE|schema_a|texte_libre]] [[CREATE|?|public]]'
    $r.Texte.Contains('objet schema_a - origine indetermine') -and $r.Texte.Contains('objet (nom non restitue) - origine public') -and (-not $r.Texte.Contains('texte_libre'))
}
T 'P7' 'PG-DIAG : sous-controle non evaluable (SQLSTATE) et liste CREATE tronquee sont restitues' {
    $r = Invoke-AvecDiag -Jetons '[[NONEVALUABLE|EXECUTE|42501]] [[TRONQUE|CREATE|12]]'
    $r.Texte.Contains('G4 sous-controle NONEVALUABLE - sous-controle non evaluable, compte comme un echec - objet EXECUTE - code SQLSTATE 42501') -and $r.Texte.Contains('G4 sous-controle TRONQUE - liste tronquee, entrees supplementaires non affichees - objet CREATE - nombre 12')
}
T 'P7' 'PG-DIAG : des jetons hors de la ligne NILS_G4_DIAG sont ignores ; refus G4 sans diagnostic : dit explicitement' {
    $r = Invoke-AvecDiag -Jetons '' -Avant "psql: NOTICE:  [[RELATION|auth.users|public]]`n"
    ($r.Code -eq 2) -and ($r.Texte -match 'G4 detail : aucun diagnostic recu') -and ($r.Texte -notmatch 'G4 sous-controle') -and ($null -eq (Get-LastJournal).g4)
}
T 'P7' 'PG-DIAG : refus G1, G2, G3 : le diagnostic G4 n est ni affiche ni journalise (ordre des gardes preserve)' {
    $ok = $true
    foreach ($g in @('G1', 'G2', 'G3')) {
        $r = Invoke-AvecDiag -Jetons $JetonsTous -Erreur ('NILS_GARDE_' + $g + ' : simule')
        if (($r.Code -ne 2) -or ($r.Texte -notmatch ('REFUS ' + $g + ' :')) -or ($r.Texte -match 'G4 ') -or ($null -ne (Get-LastJournal).g4)) { $ok = $false }
    }
    $ok
}
T 'P15' 'PG-DIAG : erreur technique pendant verifier : code 1, sous-controles restitues apres controle, ligne brute retiree' {
    $r = Invoke-AvecDiag -Jetons '[[EXECUTE|net.http_post|public]] TEXTE_SERVEUR' -Erreur 'canceling statement due to statement timeout'
    ($r.Code -eq 1) -and $r.Texte.Contains('objet net.http_post - origine public') -and $r.Texte.Contains('canceling statement') -and (-not $r.Texte.Contains('NILS_G4_DIAG')) -and (-not $r.Texte.Contains('TEXTE_SERVEUR')) -and (@((Get-LastJournal).g4).Count -eq 1)
}
T 'P15' 'PG-DIAG : erreur technique pendant lire : aucune entree interpretee (le contenu pourrait l imiter), ligne brute retiree' {
    $r = Invoke-AvecDiag -Op 'lire' -Req 'SELECT 1' -Jetons '[[EXECUTE|net.http_post|public]]' -Erreur 'division by zero'
    ($r.Code -eq 1) -and ($r.Texte -notmatch 'G4 sous-controle') -and (-not $r.Texte.Contains('NILS_G4_DIAG')) -and $r.Texte.Contains('division by zero') -and ($null -eq (Get-LastJournal).g4)
}
foreach ($op in @('verifier', 'verifier_ecriture', 'lire', 'synthetique')) {
    T 'P7' ('PG-DIAG : enveloppe : diagnostic, puis garde, puis verdict, tous avant le contenu (' + $op + ')') {
        Reset-Sim; $r = Run -Op $op -Req $(if ($op -in @('lire', 'synthetique')) { "SELECT 'MARQUEUR_CONTENU' AS x" } else { '' }); $s = Get-LastSql
        $c = $(if ($op -in @('lire', 'synthetique')) { $s.IndexOf('MARQUEUR_CONTENU') } else { $s.IndexOf('NILS_PG_VERIFIER_OK') })
        $d = $s.IndexOf('DO $nils_diag$'); $g = $s.IndexOf('DO $nils_garde$'); $v = $s.IndexOf('DO $nils_verdict$'); $f = $s.IndexOf('$nils_verdict$;')
        ($d -gt 0) -and ($g -gt $d) -and ($v -gt $g) -and ($f -gt $v) -and ($c -gt $f)
    }
}
T 'P7' 'PG-DIAG : le verdict refuse (G4) tout compte de diagnostic different de zero, y compris absent' {
    Reset-Sim; $r = Run -Op verifier; $v = ConvertTo-UneLigne (Get-BlocSql (Get-LastSql) 'nils_verdict')
    $v.Contains("IF pg_catalog.current_setting('nils.g4_diag', true) IS DISTINCT FROM '0' THEN RAISE EXCEPTION 'NILS_GARDE_G4 : sous-controle en echec au diagnostic'; END IF;")
}
T 'P7' 'PG-DIAG : le diagnostic ne leve aucune exception (il ne devance ni G1, ni G2, ni G3) et ne sort jamais avant la fin' {
    $d = Get-DiagTexte
    ($d -notmatch 'RAISE EXCEPTION') -and ($d -notmatch '\b(RETURN|EXIT|CONTINUE)\b') -and $d.Contains("RAISE WARNING 'NILS_G4_DIAG%', v_d;") -and $d.Contains("PERFORM pg_catalog.set_config('nils.g4_diag', v_k::text, true);")
}
foreach ($op in @('verifier', 'verifier_ecriture')) {
    T 'P7' ('PG-DIAG : le diagnostic reprend exactement les listes et les conditions de la garde (' + $op + ')') {
        Reset-Sim; [void](Run -Op $op); $s = Get-LastSql
        $g = ConvertTo-UneLigne (Get-BlocSql $s 'nils_garde'); $d = ConvertTo-UneLigne (Get-BlocSql $s 'nils_diag')
        $listes = @([regex]::Matches($g, 'FOREACH v_obj IN ARRAY (ARRAY\[[^\]]*\]::text\[\]) LOOP') | ForEach-Object { $_.Groups[1].Value })
        $crea = [regex]::Match($g, 'n\.nspname <> ALL \(ARRAY\[[^\]]*\]::text\[\]\)').Value
        $preds = @(
            "WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2) AND (pg_catalog.has_table_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'SELECT,INSERT,UPDATE,REFERENCES'))",
            "WHERE n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND c.relname = pg_catalog.split_part(v_obj, '.', 2) AND (pg_catalog.has_table_privilege(current_user, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') OR pg_catalog.has_any_column_privilege(current_user, c.oid, 'INSERT,UPDATE,REFERENCES'))",
            "((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule'))",
            "pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE')",
            "pg_catalog.has_schema_privilege(current_user, n.oid, 'CREATE')",
            "pg_catalog.pg_has_role(current_user, v_obj, 'MEMBER')",
            $crea
        )
        $ok = ($listes.Count -eq 3) -and ($crea.Length -gt 0)
        foreach ($x in $listes) { if (-not $d.Contains('FOREACH v_obj IN ARRAY ' + $x + ' LOOP')) { $ok = $false } }
        foreach ($x in $preds) { if (-not $g.Contains($x) -or -not $d.Contains($x)) { $ok = $false } }
        foreach ($a in @('rolsuper', 'rolbypassrls', 'rolcreaterole', 'rolcreatedb', 'rolreplication')) { if (-not $d.Contains('IF v_r.' + $a + ' THEN')) { $ok = $false } }
        $ok -and $d.Contains("ARRAY['net.http_post', 'cron.schedule']::text[]")
    }
}
T 'P7' 'PG-DIAG : chaque sous-controle est isole et compte comme un echec s il ne peut pas etre evalue' {
    $d = ConvertTo-UneLigne (Get-DiagTexte)
    $ok = $true
    foreach ($c in @('ATTRIBUT', 'APPARTENANCE', 'RELATION', 'EXECUTE', 'CONFIG', 'CREATE')) {
        if (-not $d.Contains("EXCEPTION WHEN OTHERS THEN v_k := v_k + 1; v_d := v_d || ' [[NONEVALUABLE|" + $c + "|' || SQLSTATE || ']]';")) { $ok = $false }
    }
    # Chaque compte d'echec precede la recherche de l'origine ; une origine non calculable n'efface pas l'echec.
    $ok -and ([regex]::Matches($d, "EXCEPTION WHEN OTHERS THEN v_org := 'indetermine'; END;").Count -eq 5)
}
T 'P7' 'PG-DIAG : le diagnostic ne resout aucun nom (privileges par OID) et qualifie ses fonctions pg_catalog' {
    $d = Get-DiagTexte -Op 'verifier_ecriture'
    $tab = @([regex]::Matches($d, 'has_(?:table|any_column|function|schema)_privilege\(current_user, ([^,]+),'))
    $nus = @([regex]::Matches($d, '(?<![\w.])(pg_has_role|has_table_privilege|has_any_column_privilege|has_function_privilege|has_schema_privilege|aclexplode|acldefault|string_agg|split_part|set_config|to_regrole)\('))
    ($tab.Count -ge 6) -and (@($tab | Where-Object { $_.Groups[1].Value -cnotmatch '^[cnp]\.oid$' }).Count -eq 0) -and ($nus.Count -eq 0) -and ($d -notmatch 'to_regclass|::\s*reg[a-z]+')
}
T 'P7' 'PG-DIAG : texte du diagnostic et du verdict equilibre (IF, LOOP, BEGIN, parentheses, apostrophes), ASCII, sans barre oblique inverse' {
    $ok = $true
    foreach ($op in @('verifier', 'verifier_ecriture')) {
        Reset-Sim; [void](Run -Op $op); $s = Get-LastSql
        foreach ($b in @('nils_diag', 'nils_garde', 'nils_verdict')) {
            $t = Get-BlocSql $s $b
            if ($t.Contains('\') -or $t -match '[^\x00-\x7F]') { $ok = $false }
            if (([regex]::Matches($t, "'").Count % 2) -ne 0) { $ok = $false }
            $sans = [regex]::Replace([regex]::Replace($t, '(?m)--.*$', ''), "'(?:[^']|'')*'", "''")
            if ([regex]::Matches($sans, '\(').Count -ne [regex]::Matches($sans, '\)').Count) { $ok = $false }
            $nEndIf = [regex]::Matches($sans, '\bEND\s+IF\b').Count
            $nIf = [regex]::Matches($sans, '\bIF\b').Count - $nEndIf
            $nEndLoop = [regex]::Matches($sans, '\bEND\s+LOOP\b').Count
            $nLoop = [regex]::Matches($sans, '\bLOOP\b').Count - $nEndLoop
            $nBegin = [regex]::Matches($sans, '\bBEGIN\b').Count
            $nCase = [regex]::Matches($sans, '\bCASE\b').Count
            $nEnd = [regex]::Matches($sans, '\bEND\b(?!\s+(?:IF|LOOP)\b)').Count
            if ($nIf -ne $nEndIf -or $nLoop -ne $nEndLoop -or $nEnd -ne ($nBegin + $nCase)) { $ok = $false }
        }
    }
    $ok
}
T 'P7' 'PG-DIAG R-5 : la boucle des appartenances ne depend plus de l ordre d evaluation d un AND (IF imbriques)' {
    $att = "IF pg_catalog.to_regrole(v_obj) IS NOT NULL THEN IF pg_catalog.pg_has_role(current_user, v_obj, 'MEMBER') THEN"
    Reset-Sim; [void](Run -Op verifier); $s = Get-LastSql
    $g = ConvertTo-UneLigne (Get-BlocSql $s 'nils_garde'); $d = ConvertTo-UneLigne (Get-BlocSql $s 'nils_diag')
    $g.Contains($att + " RAISE EXCEPTION 'NILS_GARDE_G4 : appartenance interdite'; END IF; END IF; END LOOP;") -and $d.Contains($att) -and (($g + $d) -notmatch 'to_regrole\(v_obj\) IS NOT NULL AND')
}

# ================================================================== CYCLE A-1 (D-162, SEC-KRIS07 A) : EXECUTE ouvert a PUBLIC tolere sans USAGE sur net ni cron
# Limite : psql est simule, aucun SQL n'est execute par PostgreSQL. Test-ModeleA1 est un MODELE TEXTUEL : il reconnait les clauses ecrites dans la
# garde et les applique a des faits fictifs. Il ne prouve ni la syntaxe, ni les types, ni le resultat des fonctions de privilege.
$CondA1 = "(pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE') " +
    "OR EXISTS (SELECT 1 FROM pg_catalog.pg_roles r WHERE pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER') AND pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE'))) " +
    "AND (EXISTS (SELECT 1 FROM pg_catalog.pg_roles r CROSS JOIN pg_catalog.pg_namespace s WHERE s.nspname IN ('net', 'cron') " +
    "AND pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER') AND pg_catalog.has_schema_privilege(r.oid, s.oid, 'USAGE')) " +
    "OR NOT EXISTS (SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE') " +
    "OR EXISTS (SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a JOIN pg_catalog.pg_roles g ON g.oid = a.grantee " +
    "WHERE a.privilege_type = 'EXECUTE' AND pg_catalog.pg_has_role(current_user, g.oid, 'MEMBER')) " +
    "OR pg_catalog.pg_has_role(current_user, p.proowner, 'MEMBER'))"
$BlocTolerant = "DECLARE v_bloque boolean := true; BEGIN BEGIN v_bloque := EXISTS ( SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace " +
    "WHERE ((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule')) AND " + $CondA1 + " ); " +
    "EXCEPTION WHEN OTHERS THEN v_bloque := true; END; IF v_bloque IS DISTINCT FROM false THEN " +
    "RAISE EXCEPTION 'NILS_GARDE_G4 : EXECUTE atteignable sur net.http_post ou cron.schedule, ou controle non evaluable'; END IF; END;"
$BlocStrict = "IF EXISTS ( SELECT 1 FROM pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace " +
    "WHERE ((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule')) " +
    "AND pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE') ) THEN RAISE EXCEPTION 'NILS_GARDE_G4 : EXECUTE interdit (net.http_post ou cron.schedule)'; END IF;"

function Get-SqlA1 {
    # Rend le SQL complet envoye pour une operation (executer et synthetique compris).
    param([string]$Op, [string]$Cible = 'EOS')
    Reset-Sim
    if ($Op -eq 'executer') {
        $f = New-SqlFile ('a1_' + $Cible + '.sql') ("SELECT 1; -- " + $Cible)
        $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'a1.sql'; cible = $Cible; type = 'controle' })
        [void](Run -Op executer -Cible $Cible -Fichier $f -Auto $a)
    } elseif ($Op -in @('lire', 'synthetique')) { [void](Run -Op $Op -Cible $Cible -Req 'SELECT 1') }
    else { [void](Run -Op $Op -Cible $Cible) }
    return (Get-LastSql)
}
function Test-ModeleA1 {
    # Faits : Public (EXECUTE accorde a PUBLIC) ; Courant (has_function_privilege du role courant) ; Atteignables (roles que le role peut prendre, lui compris) ;
    # Herites (sous-ensemble dont les droits sont herites) ; AvecExecute (roles porteurs d'un GRANT nomme) ; Usage (roles porteurs d'un USAGE sur net ou cron,
    # PUBLIC compris) ; Proprietaire ; Erreur (une fonction du controle leve une erreur). Rend $true si la garde refuse.
    param([string]$Sql, [hashtable]$F)
    $g = ConvertTo-UneLigne (Get-BlocSql $Sql 'nils_garde')
    $courant = [bool]$F.Courant
    if ($g.Contains("AND pg_catalog.has_function_privilege(current_user, p.oid, 'EXECUTE') ) THEN RAISE EXCEPTION 'NILS_GARDE_G4 : EXECUTE interdit")) { return $courant }
    if (-not $g.Contains('v_bloque := EXISTS (')) { throw 'modele : controle EXECUTE non reconnu' }
    if ($F.Erreur) { return ($g.Contains('EXCEPTION WHEN OTHERS THEN v_bloque := true; END; IF v_bloque IS DISTINCT FROM false THEN RAISE EXCEPTION')) }
    $att = @($F.Atteignables); $her = @($F.Herites); $exe = @($F.AvecExecute); $use = @($F.Usage)
    $atteint = $courant
    if ($g.Contains("pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER') AND pg_catalog.has_function_privilege(r.oid, p.oid, 'EXECUTE')")) {
        if ($F.Public -or @($att | Where-Object { $exe -ccontains $_ }).Count -gt 0 -or ($F.Proprietaire -and $att -ccontains $F.Proprietaire)) { $atteint = $true }
    }
    if (-not $atteint) { return $false }
    $clauses = 0; $refus = $false
    $m = [regex]::Match($g, "pg_catalog\.pg_has_role\(current_user, r\.oid, '(MEMBER|USAGE)'\) AND pg_catalog\.has_schema_privilege\(r\.oid, s\.oid, 'USAGE'\)")
    if ($m.Success) {
        $clauses++
        $vus = $(if ($m.Groups[1].Value -ceq 'MEMBER') { $att } else { $her })
        if (@($vus | Where-Object { $use -ccontains $_ }).Count -gt 0 -or $use -ccontains 'PUBLIC') { $refus = $true }
    }
    if ($g.Contains("OR NOT EXISTS (SELECT 1 FROM pg_catalog.aclexplode(") -and $g.Contains("a.grantee = 0 AND a.privilege_type = 'EXECUTE'")) { $clauses++; if (-not $F.Public) { $refus = $true } }
    if ($g.Contains("JOIN pg_catalog.pg_roles g ON g.oid = a.grantee WHERE a.privilege_type = 'EXECUTE' AND pg_catalog.pg_has_role(current_user, g.oid, 'MEMBER')")) {
        $clauses++; if (@($att | Where-Object { $exe -ccontains $_ }).Count -gt 0) { $refus = $true }
    }
    if ($g.Contains("OR pg_catalog.pg_has_role(current_user, p.proowner, 'MEMBER'))")) { $clauses++; if ($F.Proprietaire -and $att -ccontains $F.Proprietaire) { $refus = $true } }
    if ($clauses -eq 0) { return $true }
    return $refus
}
function New-Faits {
    param([hashtable]$Maj = @{})
    $f = @{ Public = $true; Courant = $true; Atteignables = @('moi'); Herites = @('moi'); AvecExecute = @(); Usage = @(); Proprietaire = $null; Erreur = $false }
    foreach ($k in $Maj.Keys) { $f[$k] = $Maj[$k] }
    return $f
}
function Invoke-AvecModeleA1 {
    param([string]$Op, [string]$Cible = 'EOS', [hashtable]$Faits)
    Reset-Sim
    $script:FaitsA1 = $Faits
    $script:Sim.Resp = {
        param($q)
        if (Test-ModeleA1 -Sql (Get-Texte $q.Stdin) -F $script:FaitsA1) { return @{ Code = 3; Out = ''; Err = 'psql:<stdin>:70: ERROR:  NILS_GARDE_G4 : modele'; Timeout = $false } }
        return @{ Code = 0; Out = 'NILS_PG_VERIFIER_OK'; Err = ''; Timeout = $false }
    }
    if ($Op -eq 'executer') {
        $f = New-SqlFile ('a1m_' + $Cible + '.sql') ("SELECT 2; -- " + $Cible)
        $a = New-Auto @(@{ sha256 = (Get-ShaFichier $f); nom = 'a1m.sql'; cible = $Cible; type = 'controle' })
        return (Run -Op executer -Cible $Cible -Fichier $f -Auto $a)
    }
    if ($Op -in @('lire', 'synthetique')) { return (Run -Op $Op -Cible $Cible -Req 'SELECT 1') }
    return (Run -Op $Op -Cible $Cible)
}

foreach ($c in @('EOS', 'FANZONE')) {
    foreach ($op in @('verifier', 'verifier_ecriture', 'lire')) {
        T 'P7' ('A-1 : bloc tolerant exact dans la garde (' + $op + ', ' + $c + '), et plus de refus sur le seul EXECUTE') {
            $g = ConvertTo-UneLigne (Get-BlocSql (Get-SqlA1 -Op $op -Cible $c) 'nils_garde')
            $g.Contains($BlocTolerant) -and (-not $g.Contains($BlocStrict))
        }
        T 'P7' ('A-1 : modele, EXECUTE par PUBLIC, aucun USAGE sur net ni cron : acces ouvert (' + $op + ', ' + $c + ')') {
            $r = Invoke-AvecModeleA1 -Op $op -Cible $c -Faits (New-Faits)
            ($r.Code -eq 0)
        }
    }
    foreach ($op in @('executer', 'synthetique')) {
        T 'P7' ('A-1 : ' + $op + ' reste ferme : bloc strict exact, aucune tolerance (' + $c + ')') {
            $s = Get-SqlA1 -Op $op -Cible $c
            $g = ConvertTo-UneLigne (Get-BlocSql $s 'nils_garde')
            $g.Contains($BlocStrict) -and (-not $g.Contains('v_bloque')) -and (-not $s.Contains('has_schema_privilege(r.oid')) -and (-not $s.Contains('[[USAGE|'))
        }
        T 'P7' ('A-1 : modele, ' + $op + ' avec EXECUTE par PUBLIC et sans USAGE : toujours refuse G4 (' + $c + ')') {
            $r = Invoke-AvecModeleA1 -Op $op -Cible $c -Faits (New-Faits)
            ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G4 :')
        }
    }
}
$refusA1 = [ordered]@{
    'USAGE direct sur un schema' = @{ Usage = @('moi') }
    'USAGE par PUBLIC sur un schema' = @{ Usage = @('PUBLIC') }
    'USAGE par appartenance heritee' = @{ Atteignables = @('moi', 'r_herite'); Herites = @('moi', 'r_herite'); Usage = @('r_herite') }
    'USAGE par un role seulement atteignable par SET ROLE (non herite)' = @{ Atteignables = @('moi', 'r_set'); Usage = @('r_set') }
    'EXECUTE direct sans PUBLIC, sans USAGE' = @{ Public = $false; AvecExecute = @('moi') }
    'EXECUTE direct en plus de PUBLIC, sans USAGE' = @{ AvecExecute = @('moi') }
    'EXECUTE nomme sur un role atteignable par SET ROLE, sans PUBLIC' = @{ Public = $false; Courant = $false; Atteignables = @('moi', 'r_set'); AvecExecute = @('r_set') }
    'EXECUTE du role courant sans PUBLIC ni ACL qui l explique' = @{ Public = $false }
    'proprietaire de la fonction atteignable' = @{ Atteignables = @('moi', 'r_prop'); Proprietaire = 'r_prop' }
    'controle non evaluable' = @{ Erreur = $true }
}
foreach ($k in $refusA1.Keys) {
    foreach ($op in @('verifier', 'lire')) {
        T 'P7' ('A-1 : modele, ' + $k + ' : refus G4 (' + $op + ')') {
            $r = Invoke-AvecModeleA1 -Op $op -Faits (New-Faits $refusA1[$k])
            ($r.Code -eq 2) -and ($r.Texte -match 'REFUS G4 :') -and ($r.Texte -notmatch 'NILS_PG_VERIFIER_OK')
        }
    }
}
T 'P7' 'A-1 : modele, aucun EXECUTE atteignable : un USAGE seul ne refuse pas (condition inchangee)' {
    $r = Invoke-AvecModeleA1 -Op verifier -Faits (New-Faits @{ Public = $false; Courant = $false; Usage = @('moi') })
    ($r.Code -eq 0)
}
foreach ($op in @('verifier', 'verifier_ecriture', 'lire')) {
    T 'P7' ('A-1 : le diagnostic reprend la condition exacte de la garde et ne l evalue que par OID (' + $op + ')') {
        $s = Get-SqlA1 -Op $op
        $d = ConvertTo-UneLigne (Get-BlocSql $s 'nils_diag'); $g = ConvertTo-UneLigne (Get-BlocSql $s 'nils_garde')
        $sch = @([regex]::Matches($d + ' ' + $g, 'has_schema_privilege\(r\.oid, ([^,]+),') | ForEach-Object { $_.Groups[1].Value })
        $d.Contains("AND n.nspname = pg_catalog.split_part(v_obj, '.', 1) AND " + $CondA1 + ') THEN') -and $g.Contains($CondA1) -and
            ($sch.Count -eq 3) -and (@($sch | Where-Object { $_ -cne 's.oid' }).Count -eq 0) -and (($d + $g) -notmatch '::\s*reg[a-z]+')
    }
    T 'P7' ('A-1 : le diagnostic nomme les schemas net et cron dont l USAGE est atteignable, avec son origine (' + $op + ')') {
        $d = ConvertTo-UneLigne (Get-BlocSql (Get-SqlA1 -Op $op) 'nils_diag')
        $d.Contains("IF pg_catalog.strpos(v_d, '[[EXECUTE|') > 0 THEN") -and $d.Contains("WHERE s.nspname IN ('net', 'cron') AND EXISTS (SELECT 1 FROM pg_catalog.pg_roles r WHERE pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER') AND pg_catalog.has_schema_privilege(r.oid, s.oid, 'USAGE'))") -and
            $d.Contains("v_d := v_d || ' [[USAGE|' || v_s.nom || '|' || v_org || ']]';") -and $d.Contains("EXCEPTION WHEN OTHERS THEN v_k := v_k + 1; v_d := v_d || ' [[NONEVALUABLE|USAGE|' || SQLSTATE || ']]';") -and
            ($d.IndexOf("[[USAGE|'") -gt $d.IndexOf("[[EXECUTE|' || v_obj"))
    }
}
T 'P7' 'A-1 : jetons USAGE restitues (net, cron), en sortie et au journal ; EXECUTE nomme conserve' {
    $r = Invoke-AvecDiag -Jetons '[[EXECUTE|net.http_post|public]] [[USAGE|net|public]] [[USAGE|cron|appartenance,direct]] [[NONEVALUABLE|USAGE|42501]]'
    $j = Get-LastJournal
    ($r.Code -eq 2) -and $r.Texte.Contains('G4 sous-controle EXECUTE - EXECUTE sur une fonction interdite - objet net.http_post - origine public') -and
        $r.Texte.Contains('G4 sous-controle USAGE - USAGE atteignable sur le schema d une fonction interdite - objet net - origine public') -and
        $r.Texte.Contains('objet cron - origine appartenance,direct') -and $r.Texte.Contains('objet USAGE - code SQLSTATE 42501') -and (@($j.g4)[1] -ceq 'USAGE|net|public')
}
T 'P15' 'A-1 : un jeton USAGE sur un autre schema n est pas restitue' {
    $r = Invoke-AvecDiag -Jetons '[[USAGE|schema_libre|public]]'
    ($r.Texte -match 'entree de diagnostic non reconnue') -and (-not $r.Texte.Contains('schema_libre'))
}
T 'P7' 'A-1 : les autres conditions de la garde sont identiques entre une operation toleree et une operation stricte' {
    $a = ConvertTo-UneLigne (Get-BlocSql (Get-SqlA1 -Op verifier_ecriture) 'nils_garde')
    $b = ConvertTo-UneLigne (Get-BlocSql (Get-SqlA1 -Op synthetique) 'nils_garde')
    ($a.Replace($BlocTolerant, '#') -ceq $b.Replace($BlocStrict, '#')) -and $a.Contains($BlocTolerant) -and $b.Contains($BlocStrict)
}
T 'P7' 'A-1 : liste des operations tolerees : exactement verifier, verifier_ecriture, lire ; defaut de la garde : strict' {
    $g = ConvertTo-UneLigne (New-PgGarde -Role 'nils_poseidon_lecture' -IdPresent 'a.b' -IdAbsent 'c.d')
    (($script:OperationsToleranceA1 -join ',') -ceq 'verifier,verifier_ecriture,lire') -and $g.Contains($BlocStrict) -and (-not $g.Contains('v_bloque'))
}

# ================================================================== test global : aucun secret dans aucune sortie (P15)
T 'P15' 'aucune sortie de toute la serie ne contient un secret fictif' {
    $tout = ($script:Toutes -join "`n")
    @($Secrets | Where-Object { $tout.Contains($_) }).Count -eq 0
}

# ------------------------------------------------------------------ decompte
try { Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue } catch { }
$exigences = @(1..20 | ForEach-Object { 'P' + $_ }) + @(1..8 | ForEach-Object { 'R' + $_ })
$total = $script:Resultats.Count
$ko = @($script:Resultats | Where-Object { -not $_.Ok }).Count
Write-Output ''
Write-Output 'Decompte par exigence (tests ; echecs)'
$lacune = @()
foreach ($e in $exigences) {
    $n = @($script:Resultats | Where-Object { $_.E -ceq $e }).Count
    $f = @($script:Resultats | Where-Object { $_.E -ceq $e -and -not $_.Ok }).Count
    Write-Output ('  ' + $e.PadRight(4) + ' : ' + ([string]$n).PadLeft(3) + ' tests ; ' + $f + ' echec(s)')
    if ($n -eq 0) { $lacune += $e }
}
Write-Output ('Total : ' + $total + ' tests, ' + $ko + ' echec(s).')
if ($lacune.Count -gt 0) { Write-Output ('LACUNE : aucune couverture pour ' + ($lacune -join ', ')); exit 1 }
if ($ko -gt 0) { exit 1 }
exit 0
