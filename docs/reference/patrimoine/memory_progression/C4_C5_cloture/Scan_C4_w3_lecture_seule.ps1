# Scan_C4_w3_lecture_seule.ps1 -- MEMORY -- v1 -- 28/11/2026 -- LECTURE SEULE
# Ne modifie rien, n'appelle ni base ni reseau ni modele. N'affiche JAMAIS le contenu d'un fichier ni une valeur de variable :
# uniquement  chemin:numero_de_ligne:mot_cle_trouve  (le mot-cle est l'un des motifs ci-dessous).
# Ne lit pas .env, auth.json, pgpass.conf ni les fichiers de cles. Ne telecharge pas les fichiers OneDrive en ligne seulement.
# Usage : powershell -NoProfile -ExecutionPolicy Bypass -File Scan_C4_w3_lecture_seule.ps1 *> RESULTAT_scan_C4_w3.txt
param([int]$PlafondSecondesParRacine = 240)
$ErrorActionPreference = "SilentlyContinue"

$motif = 'objectif_declarer|carnet_oublier(?!_ligne)|\bas\s+o1\b|(s_memory|s_core)\s*\.\s*r[e\u00e9]initialiser'
$extensions = @('.py','.ps1','.js','.ts','.json','.jsonl','.yaml','.yml','.toml','.bat','.cmd','.sh','.sql','.md','.txt','.log','.ipynb','.cfg','.ini')
$exclusDossiers = '\\(node_modules|__pycache__|\.git|site-packages|venv|\.venv|Lib|\.ollama|\.lmstudio|\.unsloth|\.cache|models|blobs|npm-cache|pip)(\\|$)'
$exclusFichiers = '^(\.env|auth\.json|pgpass\.conf|.*\.(pem|key|pfx|p12|kdbx))$'
$maxOctets = 20MB
$attrsEnLigne = 0x1000 -bor 0x40000 -bor 0x400000   # Offline, RecallOnOpen, RecallOnDataAccess (fichier non present localement)

function Compter-Racine([string]$racine) {
  $script:sw = [System.Diagnostics.Stopwatch]::StartNew()
  $script:coupe = $false
  $script:vus = 0; $script:trouves = 0; $script:enLigne = 0
  Parcourir $racine
  $etat = if ($script:coupe) { "INTERROMPU (plafond $PlafondSecondesParRacine s) : scan INCOMPLET de ce dossier" } else { "termine" }
  Write-Host ("   -> {0} fichiers lus, {1} occurrence(s), {2} fichier(s) en ligne seulement ignores ; {3}" -f $script:vus, $script:trouves, $script:enLigne, $etat)
}

function Tester-Fichier([string]$chemin) {
  $nom = [System.IO.Path]::GetFileName($chemin)
  if ($nom -match $exclusFichiers) { return }
  $ext = [System.IO.Path]::GetExtension($chemin).ToLower()
  if ($extensions -notcontains $ext) { return }
  $attr = [int][System.IO.File]::GetAttributes($chemin)
  if ($attr -band $attrsEnLigne) { $script:enLigne++; return }
  $taille = ([System.IO.FileInfo]$chemin).Length
  if ($taille -gt $maxOctets) { return }
  $script:vus++
  Select-String -LiteralPath $chemin -Pattern $motif -ErrorAction SilentlyContinue | ForEach-Object {
    $script:trouves++
    "{0}:{1}:{2}" -f $_.Path, $_.LineNumber, $_.Matches[0].Value.ToLower()
  }
}

function Parcourir([string]$dossier) {
  if ($script:coupe) { return }
  if ($script:sw.Elapsed.TotalSeconds -gt $PlafondSecondesParRacine) { $script:coupe = $true; return }
  try { $fichiers = [System.IO.Directory]::EnumerateFiles($dossier) } catch { return }
  foreach ($f in $fichiers) { Tester-Fichier $f }
  try { $sous = [System.IO.Directory]::EnumerateDirectories($dossier) } catch { return }
  foreach ($d in $sous) {
    if ($d -match $exclusDossiers) { continue }
    $a = [int][System.IO.File]::GetAttributes($d)
    if ($a -band 0x400) { continue }        # point de reparse (lien) : pas de boucle
    Parcourir $d
  }
}

Write-Host "== Scan C4 W3 -- lecture seule -- $(Get-Date -Format 'yyyy-MM-dd HH:mm') -- machine $env:COMPUTERNAME"
Write-Host "== Motifs : objectif_declarer | carnet_oublier (hors carnet_oublier_ligne) | alias o1 | s_memory/s_core.reinitialiser"
Write-Host "== Sortie : chemin:ligne:mot-cle. Jamais de contenu."

$racines = @(
  "$env:LOCALAPPDATA\hermes", "$env:USERPROFILE\.hermes", "$env:USERPROFILE\Documents\Hermes", "C:\NILS",
  "$env:USERPROFILE\.codex", "$env:USERPROFILE\.agents", "$env:USERPROFILE\.mem0",
  "$env:USERPROFILE\Documents", "$env:USERPROFILE\Desktop", "$env:USERPROFILE\Downloads", "$env:USERPROFILE\OneDrive",
  "$env:APPDATA\DBeaverData", "$env:APPDATA\pgAdmin", "$env:APPDATA\Code\User"
) | Where-Object { Test-Path -LiteralPath $_ }

$n = 1
foreach ($r in $racines) {
  Write-Host "== $n. Dossier : $r"
  Compter-Racine $r
  $n++
}

Write-Host "== $n. Historiques de commandes (numeros de ligne et mot-cle seulement)"
$historiques = @(
  "$env:APPDATA\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt",
  "$env:USERPROFILE\.psql_history", "$env:APPDATA\postgresql\psql_history", "$env:USERPROFILE\.bash_history"
) | Where-Object { Test-Path -LiteralPath $_ }
if (-not $historiques) { Write-Host "   aucun fichier d'historique trouve" }
foreach ($h in $historiques) {
  $k = 0
  Select-String -LiteralPath $h -Pattern $motif -ErrorAction SilentlyContinue | ForEach-Object { $k++; "{0}:{1}:{2}" -f $_.Path, $_.LineNumber, $_.Matches[0].Value.ToLower() }
  Write-Host ("   -> {0} : {1} occurrence(s)" -f $h, $k)
}
$n++

Write-Host "== $n. Profils Hermes : taches planifiees (hermes -p <profil> cron list) -- seulement 'motif trouve' ou 'rien'"
$hermes = Get-Command hermes -ErrorAction SilentlyContinue
$dossierProfils = Join-Path $env:LOCALAPPDATA "hermes\profiles"
if (-not $hermes) { Write-Host "   commande hermes absente du PATH : non verifie" }
elseif (-not (Test-Path -LiteralPath $dossierProfils)) { Write-Host "   dossier des profils absent : non verifie" }
else {
  Get-ChildItem -LiteralPath $dossierProfils -Directory | ForEach-Object {
    $p = $_.Name
    $sortie = (& hermes -p $p cron list 2>&1 | Out-String)
    if ($sortie -match $motif) { Write-Host "   profil $p : MOTIF TROUVE dans cron list (a qualifier)" }
    else { Write-Host "   profil $p : rien" }
  }
}
$n++

Write-Host "== $n. Fin : lecture seule. Un dossier marque INTERROMPU n'est PAS couvert ; ne pas declarer le scan exhaustif."
