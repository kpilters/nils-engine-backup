# Scan_C4_w3_v3_cible.ps1 -- MEMORY -- v3 -- 28/11/2026 -- LECTURE SEULE, CIBLE SUR LES LACUNES DU SCAN v2
# NON EXECUTE par MEMORY au moment du depot (aucun PowerShell dans l'environnement de MEMORY). Syntaxe a verifier par Kris (voir la procedure).
# Ne refait PAS les 95 688 lectures du scan v2. Les resultats v2 ne sont PAS exhaustifs : ce script ne couvre que les lacunes listees ci-dessous.
# Ce script ne modifie rien (ni base, ni droits, ni Mnemo, ni pilote, ni Hermes). Il n'appelle ni base ni reseau ni modele.
# Seule ecriture : UN fichier de rapport NEUF par execution (RESULTAT_scan_C4_w3_v3_<date>.txt) ; l'execution S'ARRETE si l'ecriture echoue.
# Il n'affiche JAMAIS le contenu d'un fichier ni d'une ligne d'historique : chemin:ligne:mot-cle, ou une classification mecanique (premier mot filtre, longueur).
# Ne lit pas .env, auth.json, pgpass.conf ni les fichiers de cles (listes par chemin seulement, contenu jamais lu).
# Compatible Windows PowerShell 5.1 (et 7). Script ASCII pur. Aucun nom de variable ne differe d'un autre que par la casse (PowerShell est insensible a la casse).
# Usage :
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\Scan_C4_w3_v3_cible.ps1
#   ... -InventaireSeul                       (inventaire, listes, taches, Hermes cron, historique ; sans lire les sous-dossiers Hermes)
#   ... -Reprise .\RESULTAT_scan_C4_w3_v3_<date>.txt   (saute les sous-dossiers deja marques SOUSDOSSIER_TERMINE)
#   ... -Unites "profiles\ptah","skills"       (limite la lecture a ces sous-dossiers, par fragment de nom)
[CmdletBinding()]
param(
  [string]$RapportDossier = $PSScriptRoot,
  [string]$Reprise = "",
  [string[]]$Unites = @(),
  [int]$PlafondUniteSecondes = 300,
  [int]$PlafondTotalSecondes = 1800,
  [int]$PlafondFichierSecondes = 60,
  [int]$ProgressionSecondes = 15,
  [switch]$LireGros,
  [switch]$InventaireSeul
)
$ErrorActionPreference = 'Stop'
trap {
  Write-Host ('ARRET SUR ERREUR NON PREVUE (' + $_.Exception.GetType().Name + ') ligne ' + $_.InvocationInfo.ScriptLineNumber + ' : le rapport peut etre incomplet. Code retour 3.')
  try { if ($script:Rapport -ne $null) { $script:Rapport.WriteLine('ARRET_ERREUR_NON_PREVUE ligne ' + $_.InvocationInfo.ScriptLineNumber) } } catch { }
  exit 3
}

$motifTexte = 'objectif_declarer|carnet_oublier(?!_ligne)|\bas\s+o1\b|(s_memory|s_core)\s*\.\s*r[e\u00e9]initialiser|phase_a_longitudinal'
$rx = New-Object System.Text.RegularExpressions.Regex($motifTexte, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
$extensionsLues = @('.py','.ps1','.js','.mjs','.cjs','.ts','.json','.jsonl','.yaml','.yml','.toml','.bat','.cmd','.sh','.sql','.md','.txt','.log','.ipynb','.cfg','.ini')
$exclusDossiers = '\\(node_modules|__pycache__|\.git|site-packages|venv|\.venv|Lib|\.ollama|\.lmstudio|\.unsloth|\.cache|models|blobs|npm-cache|pip)(\\|$)'
$exclusFichiers = '^(\.env|auth\.json|pgpass\.conf|.*\.(pem|key|pfx|p12|kdbx))$'
$maxOctets = 20MB
$attrsEnLigne = 0x1000 -bor 0x40000 -bor 0x400000

$script:C = @{ Refus = 0; Occurrences = 0; Lus = 0; Reparse = 0; Interrompus = 0; FichiersInterrompus = 0; ErreursHermes = 0; Absents = 0 }
$script:RapportChemin = ""
$script:Rapport = $null
$script:SwTotal = [System.Diagnostics.Stopwatch]::StartNew()
$script:DernierePro = 0

function Inc([string]$cle) { $script:C[$cle] = $script:C[$cle] + 1 }

function Ouvrir-Rapport {
  if ([string]::IsNullOrEmpty($RapportDossier)) { Write-Host 'ARRET : dossier de rapport vide (lancer le script depuis un fichier, ou passer -RapportDossier).'; exit 2 }
  if (-not (Test-Path -LiteralPath $RapportDossier -PathType Container)) { Write-Host ('ARRET : dossier de rapport introuvable : ' + $RapportDossier); exit 2 }
  $nom = 'RESULTAT_scan_C4_w3_v3_' + (Get-Date -Format 'yyyyMMdd_HHmmss') + '.txt'
  $script:RapportChemin = Join-Path $RapportDossier $nom
  try {
    $fs = New-Object System.IO.FileStream($script:RapportChemin, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::Read)
    $script:Rapport = New-Object System.IO.StreamWriter($fs, (New-Object System.Text.UTF8Encoding($true)))
    $script:Rapport.AutoFlush = $true
  } catch {
    Write-Host ('ARRET : impossible de creer le rapport (' + $_.Exception.GetType().Name + ') : ' + $script:RapportChemin)
    exit 2
  }
}

function Ecrire([string]$ligne) {
  Write-Host $ligne
  try { $script:Rapport.WriteLine($ligne) }
  catch { Write-Host ('ARRET : ECHEC D''ECRITURE DU RAPPORT (' + $_.Exception.GetType().Name + '). Resultats NON enregistres a partir d''ici. Code retour 2.'); exit 2 }
}

function Progression([string]$ou, [int]$n) {
  $t = [int]$script:SwTotal.Elapsed.TotalSeconds
  if (($t - $script:DernierePro) -ge $ProgressionSecondes) {
    $script:DernierePro = $t
    Ecrire ('   PROGRES t={0}s : {1} : {2} fichiers' -f $t, $ou, $n)
  }
}

function Inventorier([string]$chemin, [bool]$recursif) {
  $r = @{ Fichiers = 0; Eligibles = 0; Octets = 0; Reparse = 0; Exclus = 0; Erreurs = 0; Gros = @(); Secrets = @(); ReparseListe = @() }
  $pile = New-Object System.Collections.Generic.Stack[string]
  $pile.Push($chemin)
  while ($pile.Count -gt 0) {
    $d = $pile.Pop()
    $fichiers = $null
    try { $fichiers = [System.IO.Directory]::GetFiles($d) } catch { $r.Erreurs++; Ecrire ('   ERREUR_ACCES (' + $_.Exception.GetType().Name + ') : ' + $d); continue }
    foreach ($f in $fichiers) {
      $r.Fichiers++
      $nomF = [System.IO.Path]::GetFileName($f)
      if ($nomF -match $exclusFichiers) { $r.Secrets += $f; continue }
      $ext = [System.IO.Path]::GetExtension($f).ToLower()
      if ($extensionsLues -notcontains $ext) { continue }
      try {
        $fi = New-Object System.IO.FileInfo($f)
        $r.Octets += $fi.Length
        if (([int]$fi.Attributes) -band $attrsEnLigne) { continue }
        if ($fi.Length -gt $maxOctets) { $r.Gros += ('{0}|{1}|{2}|{3}' -f $f, [math]::Round($fi.Length / 1MB, 1), $ext, $fi.LastWriteTimeUtc.ToString('yyyy-MM-dd HH:mm')); continue }
        $r.Eligibles++
      } catch { $r.Erreurs++ }
    }
    if (-not $recursif) { continue }
    $sous = $null
    try { $sous = [System.IO.Directory]::GetDirectories($d) } catch { $r.Erreurs++; Ecrire ('   ERREUR_ACCES (' + $_.Exception.GetType().Name + ') : ' + $d); continue }
    foreach ($s in $sous) {
      if ($s -match $exclusDossiers) { $r.Exclus++; continue }
      $a = 0
      try { $a = [int][System.IO.File]::GetAttributes($s) } catch { $r.Erreurs++; continue }
      if ($a -band 0x400) { $r.Reparse++; $r.ReparseListe += $s; continue }
      $pile.Push($s)
    }
    Progression $chemin $r.Fichiers
  }
  return $r
}

function Lire-Fichier([string]$chemin) {
  $trouves = 0
  $flux = $null
  $lecteur = $null
  try {
    $flux = New-Object System.IO.FileStream($chemin, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::ReadWrite)
    $lecteur = New-Object System.IO.StreamReader($flux, [System.Text.Encoding]::UTF8, $true)
    $num = 0
    $chrono = [System.Diagnostics.Stopwatch]::StartNew()
    while ($true) {
      $ligne = $lecteur.ReadLine()
      if ($ligne -eq $null) { break }
      $num++
      $m = $rx.Match($ligne)
      if ($m.Success) { $trouves++; Ecrire ('{0}:{1}:{2}' -f $chemin, $num, $m.Value.ToLower()) }
      if ((($num % 2000) -eq 0) -and ($chrono.Elapsed.TotalSeconds -gt $PlafondFichierSecondes)) {
        Ecrire ('   FICHIER_INTERROMPU (plafond ' + $PlafondFichierSecondes + ' s, ligne ' + $num + ') : ' + $chemin)
        Inc 'FichiersInterrompus'
        break
      }
    }
  } catch {
    Inc 'Refus'
    Ecrire ('   ERREUR_ACCES (' + $_.Exception.GetType().Name + ') fichier : ' + $chemin)
  } finally {
    if ($lecteur -ne $null) { $lecteur.Dispose() } elseif ($flux -ne $null) { $flux.Dispose() }
  }
  return $trouves
}

function Scanner-Unite([string]$chemin, [bool]$recursif, [System.Diagnostics.Stopwatch]$chronoUnite) {
  $res = @{ Lus = 0; Trouves = 0; Coupe = $false }
  $pile = New-Object System.Collections.Generic.Stack[string]
  $pile.Push($chemin)
  while ($pile.Count -gt 0) {
    $d = $pile.Pop()
    $fichiers = $null
    try { $fichiers = [System.IO.Directory]::GetFiles($d) } catch { Inc 'Refus'; Ecrire ('   ERREUR_ACCES (' + $_.Exception.GetType().Name + ') : ' + $d); continue }
    foreach ($f in $fichiers) {
      if (($chronoUnite.Elapsed.TotalSeconds -gt $PlafondUniteSecondes) -or ($script:SwTotal.Elapsed.TotalSeconds -gt $PlafondTotalSecondes)) { $res.Coupe = $true; return $res }
      $nomF = [System.IO.Path]::GetFileName($f)
      if ($nomF -match $exclusFichiers) { continue }
      $ext = [System.IO.Path]::GetExtension($f).ToLower()
      if ($extensionsLues -notcontains $ext) { continue }
      try {
        $fi = New-Object System.IO.FileInfo($f)
        if (([int]$fi.Attributes) -band $attrsEnLigne) { continue }
        if ($fi.Length -gt $maxOctets) { continue }
      } catch { Inc 'Refus'; continue }
      $res.Lus++
      $res.Trouves += (Lire-Fichier $f)
      Progression $chemin $res.Lus
    }
    if (-not $recursif) { continue }
    $sous = $null
    try { $sous = [System.IO.Directory]::GetDirectories($d) } catch { Inc 'Refus'; continue }
    foreach ($s in $sous) {
      if ($s -match $exclusDossiers) { continue }
      $a = 0
      try { $a = [int][System.IO.File]::GetAttributes($s) } catch { Inc 'Refus'; continue }
      if ($a -band 0x400) { Inc 'Reparse'; continue }
      $pile.Push($s)
    }
  }
  return $res
}

# ---------------------------------------------------------------- demarrage
Ouvrir-Rapport
$empreinteScript = 'indisponible'
try { $empreinteScript = (Get-FileHash -LiteralPath $PSCommandPath -Algorithm SHA256).Hash.ToLower() } catch { }
Ecrire ('== Scan C4 W3 v3 CIBLE -- lecture seule -- {0} -- machine {1} -- PowerShell {2}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm'), $env:COMPUTERNAME, $PSVersionTable.PSVersion.ToString())
Ecrire ('== Empreinte SHA-256 du script execute : ' + $empreinteScript)
Ecrire ('== Rapport (un seul par execution) : ' + $script:RapportChemin)
Ecrire '== ATTENTION : les resultats du scan v2 ne sont pas exhaustifs ; ce rapport ne couvre que les lacunes ciblees ci-dessous.'
Ecrire '== Motifs : objectif_declarer | carnet_oublier (hors carnet_oublier_ligne) | alias o1 | s_memory/s_core.reinitialiser | phase_a_longitudinal (recherche insensible a la casse)'

$dejaFaits = @{}
if ($Reprise -ne '') {
  try {
    foreach ($l in [System.IO.File]::ReadAllLines($Reprise)) {
      if ($l -like 'SOUSDOSSIER_TERMINE|*') { $dejaFaits[$l.Substring(20).ToLower()] = $true }
    }
    Ecrire ('== Reprise : {0} sous-dossier(s) deja termines lus dans {1}' -f $dejaFaits.Count, $Reprise)
  } catch { Ecrire ('ARRET : fichier de reprise illisible : ' + $Reprise); exit 2 }
}

# ---------------------------------------------------------------- 1. inventaire Hermes
$racineHermes = Join-Path $env:LOCALAPPDATA 'hermes'
Ecrire ''
Ecrire ('== 1. Inventaire des sous-dossiers Hermes : ' + $racineHermes + ' (comptage seul, aucun contenu lu ; points de reparse non suivis)')
$unitesHermes = @()
$hermesPresent = Test-Path -LiteralPath $racineHermes -PathType Container
if (-not $hermesPresent) { Ecrire '   dossier Hermes ABSENT (non applicable)'; Inc 'Absents' }
else {
  $unitesHermes += @{ Nom = '(fichiers a la racine)'; Chemin = $racineHermes; Recursif = $false }
  foreach ($d in [System.IO.Directory]::GetDirectories($racineHermes)) {
    $nomD = [System.IO.Path]::GetFileName($d)
    if ($d -match $exclusDossiers) { Ecrire ('   EXCLU PAR CONCEPTION (dependances ou volumineux, non lu) : ' + $nomD); continue }
    if ($nomD -ieq 'profiles') {
      foreach ($p in [System.IO.Directory]::GetDirectories($d)) { $unitesHermes += @{ Nom = ('profiles\' + [System.IO.Path]::GetFileName($p)); Chemin = $p; Recursif = $true } }
    } else { $unitesHermes += @{ Nom = $nomD; Chemin = $d; Recursif = $true } }
  }
  Ecrire '   unite | fichiers | eligibles(ext lues) | Mo | reparse | dossiers exclus | erreurs | gros(>20Mo) | secrets'
  $grosTous = @(); $secretsTous = @(); $reparseTous = @()
  foreach ($u in $unitesHermes) {
    $inv = Inventorier $u.Chemin $u.Recursif
    $u.Inv = $inv
    $grosTous += $inv.Gros; $secretsTous += $inv.Secrets; $reparseTous += $inv.ReparseListe
    $script:C['Reparse'] = $script:C['Reparse'] + $inv.Reparse
    Ecrire ('   {0} | {1} | {2} | {3} | {4} | {5} | {6} | {7} | {8}' -f $u.Nom, $inv.Fichiers, $inv.Eligibles, [math]::Round($inv.Octets / 1MB, 1), $inv.Reparse, $inv.Exclus, $inv.Erreurs, $inv.Gros.Count, $inv.Secrets.Count)
  }
  Ecrire ('   points de reparse non suivis (Hermes) : ' + $reparseTous.Count)
  foreach ($x in ($reparseTous | Select-Object -First 30)) { Ecrire ('      reparse : ' + $x) }
  Ecrire ('   fichiers de plus de 20 Mo (Hermes) : ' + $grosTous.Count + '   [chemin|Mo|ext|derniere ecriture UTC]')
  foreach ($x in $grosTous) { Ecrire ('      gros : ' + $x) }
  Ecrire ('   fichiers secrets exclus (Hermes) : ' + $secretsTous.Count + ' (chemin seulement ; contenu jamais lu ; NON VERIFIES)')
  foreach ($x in $secretsTous) { Ecrire ('      secret : ' + $x) }
}

# qualification des gros fichiers et secrets hors Hermes (.codex), comptage seul
$racineCodex = Join-Path $env:USERPROFILE '.codex'
Ecrire ''
Ecrire ('== 2. Qualification des fichiers exclus de .codex (comptage seul) : ' + $racineCodex)
$grosCodex = @()
if (-not (Test-Path -LiteralPath $racineCodex -PathType Container)) { Ecrire '   .codex ABSENT (non applicable)'; Inc 'Absents' }
else {
  $invC = Inventorier $racineCodex $true
  $grosCodex = $invC.Gros
  Ecrire ('   fichiers {0} ; gros {1} ; secrets {2} ; reparse non suivis {3} ; erreurs {4}' -f $invC.Fichiers, $invC.Gros.Count, $invC.Secrets.Count, $invC.Reparse, $invC.Erreurs)
  foreach ($x in $invC.Gros) { Ecrire ('      gros : ' + $x) }
  foreach ($x in $invC.Secrets) { Ecrire ('      secret : ' + $x) }
}
if ($LireGros) {
  Ecrire '   -LireGros : lecture en flux des gros fichiers (plafond par fichier) :'
  foreach ($x in ($grosTous + $grosCodex)) {
    $cheminG = ($x -split '\|')[0]
    $k = Lire-Fichier $cheminG
    $script:C['Occurrences'] = $script:C['Occurrences'] + $k
    Ecrire ('      lu : ' + $cheminG + ' : ' + $k + ' occurrence(s)')
  }
} else { Ecrire '   gros fichiers NON LUS (relancer avec -LireGros pour les lire en flux) : ils restent NON VERIFIES.' }

# ---------------------------------------------------------------- 3. C:\NILS : inventaire + empreintes
Ecrire ''
Ecrire '== 3. C:\NILS : inventaire des fichiers deployes et comparaison aux manifestes MEMORY (empreintes SHA-256, aucun contenu)'
$attendus = @{
  'phase_a_longitudinal.py'            = '9ec704c0154aae0d2435d73ab343a261eb784534ba9337a0ae6014ec273bff1a'
  'test_v023_oubli_autorite.py'        = '50e649050f19e9392fd40b95182e0fff7a9eb726cff5ec8673d88b5a8151cc0e'
  'verifier_connexion_mnemo_r2v34.py'  = '77c4a523d7ccc1a26075a7771fefdf8905dde9fe43e4944eb91296943970318c'
  'mnemo_v0_2_3_candidat.py'           = '06ec31b774cc9a4cbdc7965dc03fe88612bf2965587b8a2fbca2e86df3cfc59b'
}
$attendusQualif = @('9c6a447a9cfebfe0293fd0a6a8ef7f145d2c15ec88ae11354879e23abf082f79', 'd43b81fde1fac924c875e6930cb5b8995d4c9e06854bfc397925941c513179c1')
if (-not (Test-Path -LiteralPath 'C:\NILS' -PathType Container)) { Ecrire '   C:\NILS ABSENT (non applicable)'; Inc 'Absents' }
else {
  $nbN = 0
  foreach ($f in (Get-ChildItem -LiteralPath 'C:\NILS' -Recurse -File -ErrorAction SilentlyContinue)) {
    if ($f.Name -match $exclusFichiers) { Ecrire ('   secret exclu (non hache) : ' + $f.FullName); continue }
    if ($nbN -ge 400) { Ecrire '   ... inventaire limite a 400 fichiers'; break }
    $nbN++
    $h = 'illisible'
    try { $h = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash.ToLower() } catch { Inc 'Refus' }
    $verdict = 'inconnu_des_manifestes'
    if ($attendus.ContainsKey($f.Name)) { if ($attendus[$f.Name] -eq $h) { $verdict = 'CONFORME_AU_MANIFESTE' } else { $verdict = 'ECART_AVEC_LE_MANIFESTE' } }
    elseif ($f.Name -ieq 'qualification_integree_r2.py') { if ($attendusQualif -contains $h) { $verdict = 'CONFORME_A_UN_MANIFESTE' } else { $verdict = 'ECART_AVEC_LES_MANIFESTES' } }
    Ecrire ('   {0} | {1} o | {2} UTC | {3} | {4}' -f $f.FullName, $f.Length, $f.LastWriteTimeUtc.ToString('yyyy-MM-dd HH:mm'), $h, $verdict)
  }
}

# ---------------------------------------------------------------- 4. taches planifiees Windows (insensible a la casse)
Ecrire ''
Ecrire '== 4. Taches planifiees Windows (actions) : recherche INSENSIBLE A LA CASSE ; seulement nom de tache et mot-cle, jamais la ligne de commande'
$tachesOk = $true
$rxContexte = New-Object System.Text.RegularExpressions.Regex('python|hermes|nils|mnemo|\.py\b', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
try {
  $taches = @(Get-ScheduledTask)
  $kT = 0; $kC = 0
  foreach ($t in $taches) {
    $texte = ''
    foreach ($a in $t.Actions) { $texte += (' ' + $a.Execute + ' ' + $a.Arguments + ' ' + $a.WorkingDirectory) }
    $m = $rx.Match($texte)
    if ($m.Success) { $kT++; Ecrire ('   {0}{1}:tache_planifiee:{2}' -f $t.TaskPath, $t.TaskName, $m.Value.ToLower()) }
    elseif ($rxContexte.IsMatch($texte)) { $kC++; Ecrire ('   contexte (python/hermes/nils/mnemo, sans motif C4) : {0}{1} [{2}]' -f $t.TaskPath, $t.TaskName, $t.State) }
  }
  $script:C['Occurrences'] = $script:C['Occurrences'] + $kT
  Ecrire ('   -> {0} tache(s) lue(s) ; {1} occurrence(s) du motif C4 ; {2} tache(s) de contexte' -f $taches.Count, $kT, $kC)
} catch { $tachesOk = $false; Inc 'Refus'; Ecrire ('   ERREUR (' + $_.Exception.GetType().Name + ') Get-ScheduledTask : taches planifiees NON verifiees') }

# ---------------------------------------------------------------- 5. historique PowerShell : qualification mecanique, sans exposer
Ecrire ''
Ecrire '== 5. Historique PowerShell : qualification mecanique (jamais le contenu : premier mot filtre, longueur, indicateurs)'
$histo = Join-Path $env:APPDATA 'Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt'
$histoOk = $true
if (-not (Test-Path -LiteralPath $histo)) { Ecrire '   fichier d''historique ABSENT (non applicable)'; Inc 'Absents' }
else {
  try {
    $lignes = [System.IO.File]::ReadAllLines($histo)
    for ($i = 0; $i -lt $lignes.Length; $i++) {
      $l = $lignes[$i]
      $m = $rx.Match($l)
      if (-not $m.Success) { continue }
      $mot = $m.Value.ToLower()
      $t = $l.Trim()
      $premier = ($t -split '\s+')[0]
      if ($premier -notmatch '^[A-Za-z][A-Za-z0-9_.\-]{0,30}$') { $premier = '<masque>' }
      $secretPossible = [regex]::IsMatch($l, '(password|passwd|pwd|dsn|token|secret|://[^ ]*@)', 'IgnoreCase')
      $de = [regex]::Match($l, '--de\s+(\d+)'); $aa = [regex]::Match($l, '--a\s+(\d+)')
      $forme = 'autre'
      if ($mot -eq 'phase_a_longitudinal') { if ($t -match '^(python|py|python3)(\.exe)?\s') { $forme = 'lancement_probable' } else { $forme = 'mention' } }
      elseif ($l -match 'has_function_privilege') { $forme = 'controle_catalogue' }
      elseif ($t -match '^(select|psql)\b') { $forme = 'requete_ou_psql' }
      elseif ($t -match '^(python|py|python3)(\.exe)?\s') { $forme = 'script_python' }
      $argsPhaseA = ''
      if ($de.Success -and $aa.Success) { $argsPhaseA = (' --de ' + $de.Groups[1].Value + ' --a ' + $aa.Groups[1].Value) }
      Ecrire ('   ligne {0} : mot={1} ; forme={2}{3} ; premier_mot={4} ; longueur={5} ; secret_possible_non_affiche={6}' -f ($i + 1), $mot, $forme, $argsPhaseA, $premier, $l.Length, $secretPossible)
    }
  } catch { $histoOk = $false; Inc 'Refus'; Ecrire ('   ERREUR (' + $_.Exception.GetType().Name + ') lecture historique : NON verifie') }
}

# ---------------------------------------------------------------- 6. Hermes cron list : codes retour, non destructif
Ecrire ''
Ecrire '== 6. Hermes : cron list (lecture des taches planifiees Hermes), avec code retour et verification locale'
Ecrire '   Documentation Hermes : "hermes cron list" liste les taches (commande de lecture). Ce script le verifie ainsi : (a) aide de la commande, (b) empreinte du dossier cron du profil AVANT et APRES (noms, tailles, dates), (c) code retour. Il ne peut pas prouver l''absence d''appel reseau.'
$cronOk = $true
$cmdH = Get-Command hermes -ErrorAction SilentlyContinue
if (-not $cmdH) { $cronOk = $false; Ecrire '   commande hermes absente du PATH : NON verifie' }
else {
  $exe = $cmdH.Source
  if ([string]::IsNullOrEmpty($exe)) { $exe = $cmdH.Path }
  Ecrire ('   commande : ' + $exe)
  function Lancer-Hermes([string]$arguments) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    if ($exe -like '*.ps1') { $psi.FileName = 'powershell.exe'; $psi.Arguments = ('-NoProfile -ExecutionPolicy Bypass -File "' + $exe + '" ' + $arguments) }
    else { $psi.FileName = $exe; $psi.Arguments = $arguments }
    $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true
    $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true
    $proc = New-Object System.Diagnostics.Process
    $proc.StartInfo = $psi
    $res = @{ Code = -999; Sortie = ''; Delai = $false }
    try {
      [void]$proc.Start()
      $tOut = $proc.StandardOutput.ReadToEndAsync(); $tErr = $proc.StandardError.ReadToEndAsync()
      if (-not $proc.WaitForExit(60000)) { $res.Delai = $true; try { $proc.Kill() } catch { } }
      else { $res.Code = $proc.ExitCode; $res.Sortie = ($tOut.Result + "`n" + $tErr.Result) }
    } catch { $res.Sortie = ('exception ' + $_.Exception.GetType().Name) }
    return $res
  }
  $aide = Lancer-Hermes 'cron --help'
  Ecrire ('   aide "cron --help" : code retour {0} ; sous-commande list citee : {1} ; delai depasse : {2}' -f $aide.Code, ($aide.Sortie -match '\blist\b'), $aide.Delai)
  if (($aide.Code -ne 0) -or $aide.Delai) { $cronOk = $false }
  $profils = @('')
  $dossierProfils = Join-Path $racineHermes 'profiles'
  if (Test-Path -LiteralPath $dossierProfils) { foreach ($p in [System.IO.Directory]::GetDirectories($dossierProfils)) { $profils += [System.IO.Path]::GetFileName($p) } }
  foreach ($nomP in $profils) {
    $etiquette = $nomP; if ($nomP -eq '') { $etiquette = '(profil par defaut)' }
    $dossierCron = Join-Path $racineHermes 'cron'
    if ($nomP -ne '') { $dossierCron = Join-Path (Join-Path $dossierProfils $nomP) 'cron' }
    $avant = ''
    if (Test-Path -LiteralPath $dossierCron) { $avant = (Get-ChildItem -LiteralPath $dossierCron -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName + '|' + $_.Length + '|' + $_.LastWriteTimeUtc.Ticks } | Sort-Object) -join ';' }
    $args2 = 'cron list'; if ($nomP -ne '') { $args2 = ('-p ' + $nomP + ' cron list') }
    $rep = Lancer-Hermes $args2
    $apres = ''
    if (Test-Path -LiteralPath $dossierCron) { $apres = (Get-ChildItem -LiteralPath $dossierCron -Recurse -File -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName + '|' + $_.Length + '|' + $_.LastWriteTimeUtc.Ticks } | Sort-Object) -join ';' }
    $inchange = 'INCHANGE'; if ($avant -ne $apres) { $inchange = 'MODIFIE (a signaler a CORE/SECURITY)' }
    if (-not (Test-Path -LiteralPath $dossierCron)) { $inchange = 'dossier cron absent (empreinte sans objet)' }
    if ($rep.Delai) { $cronOk = $false; Inc 'ErreursHermes'; Ecrire ('   {0} : DELAI DEPASSE (60 s), processus arrete : NON verifie' -f $etiquette); continue }
    if ($rep.Code -ne 0) { $cronOk = $false; Inc 'ErreursHermes'; Ecrire ('   {0} : ECHEC code retour {1} : NON verifie ; dossier cron : {2}' -f $etiquette, $rep.Code, $inchange); continue }
    $nbLignes = @($rep.Sortie -split "`n" | Where-Object { $_.Trim() -ne '' }).Count
    $mH = $rx.Match($rep.Sortie)
    if ($mH.Success) { $script:C['Occurrences'] = $script:C['Occurrences'] + 1; Ecrire ('   {0} : code 0 ; {1} ligne(s) de sortie ; MOTIF TROUVE : {2} (a qualifier) ; dossier cron : {3}' -f $etiquette, $nbLignes, $mH.Value.ToLower(), $inchange) }
    else { Ecrire ('   {0} : code 0 ; {1} ligne(s) de sortie ; aucun motif ; dossier cron : {2}' -f $etiquette, $nbLignes, $inchange) }
  }
}

# ---------------------------------------------------------------- 7. lecture des sous-dossiers Hermes (reprise par sous-dossier)
Ecrire ''
Ecrire ('== 7. Lecture des sous-dossiers Hermes eligibles (plafond par sous-dossier {0} s, total {1} s, par fichier {2} s)' -f $PlafondUniteSecondes, $PlafondTotalSecondes, $PlafondFichierSecondes)
$hermesLu = $true
$nbTermines = 0; $nbRestants = 0
if ($InventaireSeul) { Ecrire '   -InventaireSeul : aucune lecture de contenu dans Hermes (couverture Hermes NON etablie).'; $hermesLu = $false }
elseif (-not $hermesPresent) { Ecrire '   Hermes absent : non applicable.' }
else {
  foreach ($u in $unitesHermes) {
    $cle = $u.Chemin.ToLower()
    if ($Unites.Count -gt 0) {
      $retenu = $false
      foreach ($frag in $Unites) { if ($u.Nom -like ('*' + $frag + '*')) { $retenu = $true } }
      if (-not $retenu) { $nbRestants++; $hermesLu = $false; Ecrire ('   {0} : hors selection -Unites : NON LU' -f $u.Nom); continue }
    }
    if ($u.Inv.Eligibles -eq 0) { Ecrire ('   {0} : aucun fichier eligible : rien a lire' -f $u.Nom); continue }
    if ($u.Recursif -and $dejaFaits.ContainsKey($cle)) { Ecrire ('   {0} : deja TERMINE (reprise) : saute' -f $u.Nom); $nbTermines++; continue }
    if ((-not $u.Recursif) -and $dejaFaits.ContainsKey($cle + '|racine')) { Ecrire ('   {0} : deja TERMINE (reprise) : saute' -f $u.Nom); $nbTermines++; continue }
    if ($script:SwTotal.Elapsed.TotalSeconds -gt $PlafondTotalSecondes) { Ecrire ('   {0} : NON COMMENCE (plafond total atteint)' -f $u.Nom); $nbRestants++; $hermesLu = $false; continue }
    Ecrire ('SOUSDOSSIER_DEBUT|' + $u.Nom)
    $chrono = [System.Diagnostics.Stopwatch]::StartNew()
    $res = Scanner-Unite $u.Chemin $u.Recursif $chrono
    $script:C['Lus'] = $script:C['Lus'] + $res.Lus
    $script:C['Occurrences'] = $script:C['Occurrences'] + $res.Trouves
    if ($res.Coupe) {
      Inc 'Interrompus'; $nbRestants++; $hermesLu = $false
      Ecrire ('SOUSDOSSIER_INTERROMPU|{0}|fichiers_lus={1}|occurrences={2}  -> relancer avec -Unites "{0}" -PlafondUniteSecondes plus grand' -f $u.Nom, $res.Lus, $res.Trouves)
    } else {
      $nbTermines++
      $suffixe = ''; if (-not $u.Recursif) { $suffixe = '|racine' }
      Ecrire ('SOUSDOSSIER_TERMINE|' + $cle + $suffixe)
      Ecrire ('   {0} : {1} fichier(s) lu(s) ; {2} occurrence(s)' -f $u.Nom, $res.Lus, $res.Trouves)
    }
  }
}

# ---------------------------------------------------------------- synthese
Ecrire ''
Ecrire '== 8. Synthese (portee : lacunes ciblees uniquement ; le scan v2 n''est pas rendu exhaustif par ce rapport)'
Ecrire ('   sous-dossiers Hermes termines : {0} ; non lus ou interrompus : {1} ; fichiers lus dans cette execution : {2}' -f $nbTermines, $nbRestants, $script:C['Lus'])
Ecrire ('   occurrences nouvelles : {0} ; erreurs d''acces : {1} ; fichiers interrompus par plafond : {2} ; erreurs Hermes cron : {3} ; absents : {4}' -f $script:C['Occurrences'], $script:C['Refus'], $script:C['FichiersInterrompus'], $script:C['ErreursHermes'], $script:C['Absents'])
Ecrire ('   taches Windows verifiees : {0} ; historique verifie : {1} ; Hermes cron verifie : {2} ; Hermes lu : {3} ; gros fichiers lus : {4}' -f $tachesOk, $histoOk, $cronOk, $hermesLu, [bool]$LireGros)
$complet = $tachesOk -and $histoOk -and $cronOk -and $hermesLu -and ($script:C['Interrompus'] -eq 0) -and ($script:C['Refus'] -eq 0) -and ($script:C['FichiersInterrompus'] -eq 0) -and [bool]$LireGros
if ($complet) { Ecrire 'COUVERTURE_V3 : COMPLETE sur les lacunes ciblees (Hermes lu en totalite, gros fichiers lus, cron, taches, historique). Les secrets exclus restent non lus par conception.' }
else { Ecrire 'COUVERTURE_V3 : INCOMPLETE (au moins un element NON VERIFIE : voir les lignes ci-dessus). Ne pas declarer le scan exhaustif.' }
Ecrire 'FIN_DU_SCAN_V3'
$script:Rapport.Dispose()
# verification de l'enregistrement
try {
  $relu = [System.IO.File]::ReadAllLines($script:RapportChemin)
  if (($relu.Length -gt 0) -and ($relu[$relu.Length - 1] -eq 'FIN_DU_SCAN_V3')) { Write-Host ('RAPPORT_VERIFIE : ' + $script:RapportChemin + ' (' + $relu.Length + ' lignes, derniere ligne FIN_DU_SCAN_V3)') }
  else { Write-Host 'ECHEC_VERIFICATION_RAPPORT : la derniere ligne du rapport n''est pas FIN_DU_SCAN_V3. Code retour 2.'; exit 2 }
} catch { Write-Host 'ECHEC_VERIFICATION_RAPPORT : relecture impossible. Code retour 2.'; exit 2 }
if ($complet) { exit 0 } else { exit 1 }
