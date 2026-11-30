<#
.SYNOPSIS
  Reproduction locale du conducteur v0.4 : assemblage du candidat et tests hors ligne, dans une
  extraction neuve du depot. Mission ALP-I4-EXEC-PREP (D-062, contrat 5.5.2, EX-1 a EX-10).
  EXECUTE PAR KRIS, HORS DE CLAUDE, apres l'autorisation de ZEUS. PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  Etapes (arret a la premiere erreur, EX-8) :
   1. controle des parametres (Node : chemin absolu, existant, sans "hermes" quelle que soit la casse) ;
   2. version de Node (--version) comparee a v22.23.5 ; arret si elle differe ;
   3. git clone --no-hardlinks du depot vers l'extraction (EX-4) ; l'extraction ne doit pas exister ;
   4. manifeste SHA-256 AVANT de toute l'extraction, hors dossier .git (EX-7) ;
   5. dans engine/conducteur/V04_28-11/ : assemblage, puis empreinte du candidat comparee a
      daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b ;
   6. tests hors ligne ; code de sortie ; comptes lus dans tests/PREUVES_TESTS_HORS_LIGNE_v0_4.json
      (champs total, ok, ko, resultats[].ok, resultats[].nom ; rien d'autre n'est affiche) ;
   7. manifeste APRES ; differences autorisees seulement sous candidat/ et tests/ de V04_28-11/ ;
      git status --porcelain hors de ces dossiers doit etre vide (EX-7) ;
   8. recapitulatif court a recopier a ZEUS.
  Les sorties completes de Node (assemblage, tests) et les manifestes sont ecrits dans
  <Extraction>\.git\journaux_repro\ : dossier exclu des manifestes et du git status, a ne pas faire
  lire aux agents. Seules les lignes du recapitulatif sont affichees.
  Le script n'ecrit rien dans le depot source. Le clone ne contient que ce qui est valide (commit) sur la
  branche demandee : les modifications non validees du depot source ne sont pas reproduites.

.PARAMETER Node
  Chemin absolu de node.exe (obligatoire). Refuse si le chemin contient "hermes" (casse ignoree).
.PARAMETER Depot
  Depot source. Defaut C:\NILS\nils-engine.
.PARAMETER Extraction
  Dossier de l'extraction neuve. Defaut C:\NILS\repro_v04. Ne doit pas exister.
.PARAMETER Branche
  Branche a cloner. Defaut main.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$Node,
    [string]$Depot = 'C:\NILS\nils-engine',
    [string]$Extraction = 'C:\NILS\repro_v04',
    [string]$Branche = 'main'
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$VersionAttendue = 'v22.23.5'
$ShaCandidatAttendu = 'daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b'
$RelV04 = 'engine/conducteur/V04_28-11'
$Autorises = @(($RelV04 + '/candidat/'), ($RelV04 + '/tests/'))

# --- etat du recapitulatif (rempli au fil de l'execution) ---
$R = [ordered]@{
    Node = '(non lu)'; Assemblage = '(non fait)'; Tests = '(non faits)'; ExitTests = '(n/a)'; Ex7 = '(non evalue)'; Statut = 'ARRET'
}

function Afficher-Recap([string]$motif) {
    Write-Host ''
    Write-Host '################ RECAPITULATIF A RECOPIER A ZEUS ################'
    Write-Host ('Node : ' + $R.Node + ' (attendu ' + $VersionAttendue + ')')
    Write-Host ('Assemblage : ' + $R.Assemblage)
    Write-Host ('Tests : ' + $R.Tests + ' | code de sortie=' + $R.ExitTests)
    Write-Host ('EX-7 : ' + $R.Ex7)
    if ($motif -ne '') { Write-Host ('ARRET : ' + $motif) }
    Write-Host ('STATUT : ' + $R.Statut)
    Write-Host '################ FIN DU RECAPITULATIF ################'
}

function Arreter([string]$motif, [int]$code) {
    $R.Statut = 'ARRET (EX-8)'
    Afficher-Recap $motif
    exit $code
}

function Get-Sha([string]$chemin) {
    return (Get-FileHash -LiteralPath $chemin -Algorithm SHA256).Hash.ToLowerInvariant()
}

# Manifeste : table chemin relatif ('/') -> sha256, hors dossier .git de l'extraction.
function Get-Manifeste([string]$racine) {
    $t = @{}
    $prefixe = $racine.TrimEnd('\') + '\'
    $exclu = $prefixe + '.git\'
    foreach ($f in (Get-ChildItem -LiteralPath $racine -Recurse -File -Force)) {
        if ($f.FullName.StartsWith($exclu, [StringComparison]::OrdinalIgnoreCase)) { continue }
        $rel = $f.FullName.Substring($prefixe.Length).Replace('\', '/')
        $t[$rel] = Get-Sha $f.FullName
    }
    return $t
}

function Ecrire-Manifeste($table, [string]$fichier) {
    $u = New-Object System.Text.UTF8Encoding($false)
    $lignes = @()
    foreach ($k in ($table.Keys | Sort-Object { $_ } )) { $lignes += ($table[$k] + '  ' + $k) }
    [IO.File]::WriteAllText($fichier, (($lignes -join "`n") + "`n"), $u)
}

function Est-Autorise([string]$rel) {
    foreach ($a in $Autorises) { if ($rel.StartsWith($a, [StringComparison]::Ordinal)) { return $true } }
    return $false
}

# Lance Node sans fenetre, sorties completes dans des fichiers ; renvoie le code de sortie.
function Lancer-Node([string[]]$arguments, [string]$dossier, [string]$sortie, [string]$erreur) {
    $liste = ($arguments | ForEach-Object { '"' + $_ + '"' }) -join ' '
    $p = Start-Process -FilePath $Node -ArgumentList $liste -WorkingDirectory $dossier -NoNewWindow -Wait -PassThru `
        -RedirectStandardOutput $sortie -RedirectStandardError $erreur
    $p.WaitForExit()
    return [int]$p.ExitCode
}

# ---------------- 1. parametres ----------------
if ($Node -match '(?i)hermes') { Write-Host 'REFUS : le chemin de Node contient "hermes".'; $R.Statut = 'REFUS'; Afficher-Recap 'chemin Node refuse'; exit 2 }
if (-not [IO.Path]::IsPathRooted($Node)) { Write-Host 'REFUS : -Node doit etre un chemin absolu.'; Afficher-Recap 'Node non absolu'; exit 2 }
$Node = [IO.Path]::GetFullPath($Node)
if ($Node -match '(?i)hermes') { Write-Host 'REFUS : le chemin de Node contient "hermes".'; $R.Statut = 'REFUS'; Afficher-Recap 'chemin Node refuse'; exit 2 }
if (-not (Test-Path -LiteralPath $Node -PathType Leaf)) { Write-Host 'REFUS : node.exe introuvable.'; Afficher-Recap 'Node introuvable'; exit 2 }
if (-not [IO.Path]::IsPathRooted($Depot) -or -not [IO.Path]::IsPathRooted($Extraction)) { Write-Host 'REFUS : -Depot et -Extraction doivent etre absolus.'; Afficher-Recap 'chemins non absolus'; exit 2 }
$Depot = [IO.Path]::GetFullPath($Depot).TrimEnd('\')
$Extraction = [IO.Path]::GetFullPath($Extraction).TrimEnd('\')
if (Test-Path -LiteralPath $Extraction) { Write-Host 'REFUS : l extraction existe deja (elle doit etre neuve).'; Afficher-Recap 'extraction existante'; exit 2 }
if (-not (Test-Path -LiteralPath (Join-Path $Depot '.git'))) { Write-Host 'REFUS : depot source introuvable (pas de .git).'; Afficher-Recap 'depot invalide'; exit 2 }
if ($Branche -notmatch '^[A-Za-z0-9._/-]+$' -or $Branche.StartsWith('-')) { Write-Host 'REFUS : nom de branche invalide.'; Afficher-Recap 'branche invalide'; exit 2 }

try {
    # ---------------- 2. version de Node ----------------
    $vOut = & $Node --version
    $v = ($vOut | Select-Object -First 1).ToString().Trim()
    $R.Node = $v
    Write-Host ('Version de Node : ' + $v)
    if ($v -ne $VersionAttendue) { Arreter ('version de Node differente de ' + $VersionAttendue) 1 }

    # ---------------- 3. extraction neuve (EX-4) ----------------
    Write-Host 'Clonage (git clone --no-hardlinks)...'
    $null = & git clone --quiet --no-hardlinks --branch $Branche -- $Depot $Extraction
    if ($LASTEXITCODE -ne 0) { Arreter 'git clone a echoue' 1 }
    $journaux = Join-Path $Extraction '.git\journaux_repro'
    New-Item -ItemType Directory -Path $journaux | Out-Null
    $commit = (& git -C $Extraction rev-parse HEAD | Select-Object -First 1).ToString().Trim()
    Write-Host ('Commit extrait : ' + $commit)

    $dirV04 = Join-Path $Extraction ($RelV04.Replace('/', '\'))
    if (-not (Test-Path -LiteralPath $dirV04 -PathType Container)) { Arreter 'dossier V04_28-11 absent de l extraction' 1 }

    # ---------------- 4. manifeste avant (EX-7) ----------------
    $avant = Get-Manifeste $Extraction
    Ecrire-Manifeste $avant (Join-Path $journaux 'manifeste_avant.txt')
    Write-Host ('Manifeste avant : ' + $avant.Count + ' fichiers')

    # ---------------- 5. assemblage ----------------
    $argExport = '../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json'
    $codeAss = Lancer-Node @('build/assembler_candidat.js', $argExport) $dirV04 (Join-Path $journaux 'assemblage_stdout.txt') (Join-Path $journaux 'assemblage_stderr.txt')
    Write-Host ('Assemblage : code de sortie ' + $codeAss)
    if ($codeAss -ne 0) { $R.Assemblage = 'code de sortie ' + $codeAss; Arreter 'l assemblage a echoue' 1 }
    $fCand = Join-Path $dirV04 'candidat\workflow_conducteur_v0_4_0_cand.json'
    if (-not (Test-Path -LiteralPath $fCand -PathType Leaf)) { $R.Assemblage = 'candidat non produit'; Arreter 'candidat non produit' 1 }
    $shaCand = Get-Sha $fCand
    if ($shaCand -eq $ShaCandidatAttendu) { $R.Assemblage = 'code 0 ; empreinte du candidat EGALE a l attendue (' + $shaCand.Substring(0, 8) + ')' }
    else { $R.Assemblage = 'code 0 ; empreinte du candidat DIFFERENTE (obtenue ' + $shaCand + ')'; Arreter 'empreinte du candidat differente de l attendue' 1 }
    Write-Host ('Assemblage : ' + $R.Assemblage)

    # ---------------- 6. tests ----------------
    $codeTests = Lancer-Node @('tests/run_tests_hors_ligne.js') $dirV04 (Join-Path $journaux 'tests_stdout.txt') (Join-Path $journaux 'tests_stderr.txt')
    $R.ExitTests = [string]$codeTests
    Write-Host ('Tests : code de sortie ' + $codeTests)
    $fPreuves = Join-Path $dirV04 'tests\PREUVES_TESTS_HORS_LIGNE_v0_4.json'
    if (-not (Test-Path -LiteralPath $fPreuves -PathType Leaf)) { $R.Tests = 'fichier de preuves absent'; Arreter 'fichier de preuves absent' 1 }
    $j = Get-Content -LiteralPath $fPreuves -Raw -Encoding UTF8 | ConvertFrom-Json
    $total = [int]$j.total
    $res = @($j.resultats)
    $reussis = @($res | Where-Object { $_.ok -eq $true }).Count
    $echoues = @($res | Where-Object { $_.ok -eq $false }).Count
    $ignores = $total - $reussis - $echoues
    $noms = @($res | Where-Object { $_.ok -ne $true } | ForEach-Object { [string]$_.nom })
    $R.Tests = 'reussis=' + $reussis + ' echoues=' + $echoues + ' ignores=' + $ignores + ' (total=' + $total + ', attendu 97)'
    if ($noms.Count -gt 0) { $R.Tests = $R.Tests + ' | en echec ou non reussis : ' + ($noms -join ' ; ') }
    $testsOk = ($codeTests -eq 0) -and ($echoues -eq 0) -and ($ignores -eq 0) -and ($reussis -eq $total) -and ($total -eq 97)

    # ---------------- 7. manifeste apres, EX-7 ----------------
    $apres = Get-Manifeste $Extraction
    Ecrire-Manifeste $apres (Join-Path $journaux 'manifeste_apres.txt')
    $hors = @()
    foreach ($k in $apres.Keys) {
        if (-not $avant.ContainsKey($k)) { if (-not (Est-Autorise $k)) { $hors += ('AJOUTE   ' + $k) } }
        elseif ($avant[$k] -ne $apres[$k]) { if (-not (Est-Autorise $k)) { $hors += ('MODIFIE  ' + $k) } }
    }
    foreach ($k in $avant.Keys) { if (-not $apres.ContainsKey($k)) { if (-not (Est-Autorise $k)) { $hors += ('SUPPRIME ' + $k) } } }
    $st = @(& git -C $Extraction status --porcelain --untracked-files=all)
    $horsGit = @()
    foreach ($l in $st) {
        $s = ([string]$l)
        if ($s.Length -lt 4) { continue }
        $chemin = $s.Substring(3).Trim('"')
        if ($chemin.Contains(' -> ')) { $chemin = $chemin.Substring($chemin.IndexOf(' -> ') + 4).Trim('"') }
        if (-not (Est-Autorise $chemin)) { $horsGit += $s }
    }
    $ex7 = ($hors.Count -eq 0) -and ($horsGit.Count -eq 0)
    if ($ex7) { $R.Ex7 = 'CONFORME (aucune difference hors candidat/ et tests/ ; git status vide hors de ces dossiers)' }
    else {
        $R.Ex7 = 'NON CONFORME : ' + $hors.Count + ' difference(s) de manifeste, ' + $horsGit.Count + ' ligne(s) de git status hors dossiers autorises'
        foreach ($h in $hors) { Write-Host ('  ' + $h) }
        foreach ($h in $horsGit) { Write-Host ('  git: ' + $h) }
    }

    if ($testsOk -and $ex7) { $R.Statut = 'CONFORME (codes de sortie 0, 97/97, EX-7 conforme)' ; Afficher-Recap ''; exit 0 }
    $R.Statut = 'NON CONFORME'
    Afficher-Recap ''
    exit 1
}
catch {
    $m = $_.Exception.Message
    Arreter ('erreur : ' + $m) 1
}
