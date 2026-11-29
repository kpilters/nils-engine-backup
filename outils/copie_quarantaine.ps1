<#
.SYNOPSIS
  Copie fichier par fichier une liste fermee vers la quarantaine, avec empreintes.
  Execute par Kris, hors de Claude. PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Lit une liste TSV : chemin_relatif<TAB>sha256 | SANS_MANIFESTE (separateur /).
  - Pour chaque ligne : source = Racine + chemin ; cible = Base\Lot\chemin.
  - Copy-Item -LiteralPath, un fichier a la fois, jamais un dossier entier.
  - Empreinte SHA-256 de la source et de la copie.
  - Ecrit <Base>\<Lot>.manifeste_source.tsv (chemin_relatif<TAB>sha256_source ; ABSENT si la source manque).
  - N'affiche AUCUN contenu de fichier, que des chemins relatifs et des totaux.
  - Aucune suppression. Aucune ecriture hors de <Base>.
  - Code de sortie : 0 si tout est propre ; 1 si absence, ecart ou erreur ; 2 si parametres ou liste invalides.

.PARAMETER Liste
  Fichier TSV (UTF-8 sans BOM, LF).
.PARAMETER Racine
  Dossier source absolu.
.PARAMETER Lot
  Nom du lot (lettres, chiffres, point, tiret, souligne). Destination : <Base>\<Lot>\
.PARAMETER BaseQuarantaine
  Defaut C:\NILS\quarantaine\LOT-I. Ne changer que pour les essais synthetiques.
.PARAMETER Objet
  Emet en plus un objet resultat dans le pipeline (utilise par copie_lot_I.ps1).
.PARAMETER Simulation
  Aucune ecriture (ni dossier, ni copie, ni manifeste), aucune empreinte. Teste l'existence
  de chaque source et la longueur des chemins (> 259 = signale). Affiche totaux et ecarts.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][string]$Liste,
    [Parameter(Mandatory = $true)][string]$Racine,
    [Parameter(Mandatory = $true)][string]$Lot,
    [string]$BaseQuarantaine = 'C:\NILS\quarantaine\LOT-I',
    [switch]$Objet,
    [switch]$Simulation
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

function Sortir-Invalide([string]$msg) {
    Write-Host ("ERREUR PARAMETRES : " + $msg)
    exit 2
}

function Get-Sha([string]$chemin) {
    return (Get-FileHash -LiteralPath $chemin -Algorithm SHA256).Hash.ToLowerInvariant()
}

if ($Lot -notmatch '^[A-Za-z0-9._-]+$' -or $Lot -eq '.' -or $Lot -eq '..') { Sortir-Invalide 'nom de lot invalide' }
if (-not [IO.Path]::IsPathRooted($Racine)) { Sortir-Invalide 'Racine doit etre un chemin absolu' }
if (-not [IO.Path]::IsPathRooted($BaseQuarantaine)) { Sortir-Invalide 'BaseQuarantaine doit etre absolu' }
if (-not (Test-Path -LiteralPath $Liste -PathType Leaf)) { Sortir-Invalide 'liste introuvable' }
if (-not (Test-Path -LiteralPath $Racine -PathType Container)) { Sortir-Invalide 'racine source introuvable' }

$racineSrc = [IO.Path]::GetFullPath($Racine).TrimEnd('\')
$base = [IO.Path]::GetFullPath($BaseQuarantaine).TrimEnd('\')
$destLot = $base + '\' + $Lot
$manifestePath = $base + '\' + $Lot + '.manifeste_source.tsv'
$utf8 = New-Object System.Text.UTF8Encoding($false)

# --- lecture et validation de la liste ---
$lignes = [IO.File]::ReadAllLines((Resolve-Path -LiteralPath $Liste).ProviderPath, $utf8)
$entrees = New-Object System.Collections.ArrayList
$n = 0
foreach ($l in $lignes) {
    $n++
    if ($l.Length -eq 0) { continue }
    $p = $l.Split("`t")
    if ($p.Count -ne 2) { Sortir-Invalide ("ligne " + $n + " : format attendu chemin<TAB>empreinte") }
    $rel = $p[0]; $att = $p[1].Trim().ToLowerInvariant()
    if ($att -ne 'sans_manifeste' -and $att -notmatch '^[0-9a-f]{64}$') { Sortir-Invalide ("ligne " + $n + " : empreinte invalide") }
    if ($rel -match '^[/\\]' -or $rel -match ':' -or $rel -match '\\') { Sortir-Invalide ("ligne " + $n + " : chemin non relatif ou separateur invalide") }
    foreach ($seg in $rel.Split('/')) {
        if ($seg -eq '' -or $seg -eq '.' -or $seg -eq '..') { Sortir-Invalide ("ligne " + $n + " : segment de chemin interdit") }
    }
    [void]$entrees.Add([pscustomobject]@{ Rel = $rel; Att = $att })
}
if ($entrees.Count -eq 0) { Sortir-Invalide 'liste vide' }

# --- mode simulation : aucune ecriture, aucune empreinte ---
if ($Simulation) {
    $presents = 0; $absS = 0; $longs = 0
    $ecS = New-Object System.Collections.ArrayList
    foreach ($e in $entrees) {
        $relWin = $e.Rel.Replace('/', '\')
        $src = $racineSrc + '\' + $relWin
        $dst = $destLot + '\' + $relWin
        if (Test-Path -LiteralPath $src -PathType Leaf) { $presents++ }
        else { $absS++; [void]$ecS.Add('ABSENT ' + $e.Rel) }
        if ($src.Length -gt 259 -or $dst.Length -gt 259) { $longs++; [void]$ecS.Add('CHEMIN_TROP_LONG ' + $e.Rel) }
    }
    Write-Host ("=== Lot " + $Lot + " (SIMULATION) ===")
    Write-Host ("Entrees de la liste        : " + $entrees.Count)
    Write-Host ("Presents a la source       : " + $presents)
    Write-Host ("Absents a la source        : " + $absS)
    Write-Host ("Chemins trop longs (>259)  : " + $longs)
    if ($ecS.Count -gt 0) {
        Write-Host "Chemins en ecart :"
        foreach ($c in $ecS) { Write-Host ("  " + $c) }
    }
    Write-Host "SIMULATION : rien n'a ete ecrit."
    $codeS = 0
    if ($absS -gt 0 -or $longs -gt 0) { $codeS = 1 }
    if ($Objet) {
        [pscustomobject]@{
            Lot = $Lot; Simulation = $true; Entrees = $entrees.Count; Presents = $presents
            Absents = $absS; TropLongs = $longs; Ecarts = @($ecS); Code = $codeS
        }
    }
    exit $codeS
}

[void][IO.Directory]::CreateDirectory($base)
[void][IO.Directory]::CreateDirectory($destLot)

$copies = 0; $absents = 0; $copieDiff = 0; $egaux = 0; $diffAtt = 0; $sansMan = 0; $erreurs = 0
$ecarts = New-Object System.Collections.ArrayList
$man = New-Object System.Text.StringBuilder

foreach ($e in $entrees) {
    $relWin = $e.Rel.Replace('/', '\')
    $src = $racineSrc + '\' + $relWin
    $dst = $destLot + '\' + $relWin
    $dstFull = [IO.Path]::GetFullPath($dst)
    $estSansMan = ($e.Att -eq 'sans_manifeste')
    if ($estSansMan) { $sansMan++ }

    if (-not $dstFull.StartsWith($destLot + '\', [StringComparison]::OrdinalIgnoreCase)) {
        $erreurs++; [void]$ecarts.Add('ERREUR_CIBLE ' + $e.Rel)
        [void]$man.Append($e.Rel + "`t" + 'ABSENT' + "`n")
        continue
    }

    if (-not (Test-Path -LiteralPath $src -PathType Leaf)) {
        $absents++; [void]$ecarts.Add('ABSENT ' + $e.Rel)
        [void]$man.Append($e.Rel + "`t" + 'ABSENT' + "`n")
        continue
    }

    $shaSrc = $null
    try {
        $shaSrc = Get-Sha $src
        [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($dstFull))
        Copy-Item -LiteralPath $src -Destination $dstFull -Force
        $copies++
        $shaDst = Get-Sha $dstFull
    } catch {
        $erreurs++; [void]$ecarts.Add('ERREUR ' + $e.Rel)
        $valMan = 'ABSENT'; if ($shaSrc) { $valMan = $shaSrc }
        [void]$man.Append($e.Rel + "`t" + $valMan + "`n")
        continue
    }
    [void]$man.Append($e.Rel + "`t" + $shaSrc + "`n")

    if ($shaDst -ne $shaSrc) { $copieDiff++; [void]$ecarts.Add('COPIE_DIFFERENTE_DE_LA_SOURCE ' + $e.Rel) }
    if (-not $estSansMan) {
        if ($shaSrc -eq $e.Att) { $egaux++ }
        else { $diffAtt++; [void]$ecarts.Add('DIFFERENT_DE_L_ATTENDU ' + $e.Rel) }
    }
}

[IO.File]::WriteAllText($manifestePath, $man.ToString(), $utf8)
$shaManifeste = Get-Sha $manifestePath

Write-Host ("=== Lot " + $Lot + " ===")
Write-Host ("Entrees de la liste        : " + $entrees.Count)
Write-Host ("Copies                     : " + $copies)
Write-Host ("Absents a la source        : " + $absents)
Write-Host ("Copie differente source    : " + $copieDiff)
Write-Host ("Egaux a l'attendu          : " + $egaux)
Write-Host ("Differents de l'attendu    : " + $diffAtt)
Write-Host ("Sans manifeste             : " + $sansMan)
Write-Host ("Erreurs de copie           : " + $erreurs)
if ($ecarts.Count -gt 0) {
    Write-Host "Chemins en ecart :"
    foreach ($c in $ecarts) { Write-Host ("  " + $c) }
}
Write-Host ("SHA-256 du manifeste source: " + $shaManifeste)

$code = 0
if ($absents -gt 0 -or $copieDiff -gt 0 -or $diffAtt -gt 0 -or $erreurs -gt 0) { $code = 1 }

if ($Objet) {
    [pscustomobject]@{
        Lot = $Lot; Entrees = $entrees.Count; Copies = $copies; Absents = $absents
        CopieDifferente = $copieDiff; Egaux = $egaux; DifferentsAttendu = $diffAtt
        SansManifeste = $sansMan; Erreurs = $erreurs; Ecarts = @($ecarts)
        ShaManifeste = $shaManifeste; Code = $code
    }
}
exit $code
