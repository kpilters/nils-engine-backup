<#
.SYNOPSIS
  Lanceur : enchaine les cinq lots de copie en quarantaine (I0-integrite, I1-A, I1-B, I1-MEM, I3)
  et produit un recapitulatif unique. Execute par Kris, hors de Claude. PowerShell 5.1. Fichier ASCII.
  Les listes sont lues dans preparation\LOT-I\listes\ (a cote de ce depot).
  Les racines sources sont celles de LISTES_I1_I3.md (ZEUS, mandat ALP-COPIE-01) ; I0 : laboratoire F00.
#>
[CmdletBinding()]
param(
    [string]$BaseQuarantaine = 'C:\NILS\quarantaine\LOT-I',
    [string]$DossierListes = '',
    [switch]$Simulation
)

$ErrorActionPreference = 'Stop'
$outil = Join-Path $PSScriptRoot 'copie_quarantaine.ps1'
if ($DossierListes -eq '') { $DossierListes = Join-Path (Split-Path -Parent $PSScriptRoot) 'preparation\LOT-I\listes' }

$S = 'G:\Mon Drive\NILS SHARED'
$lots = @(
    @{ Lot = 'I0-integrite'; Liste = 'LISTE_I0-integrite.tsv'; Racine = 'C:\NILS\laboratory\F00' },
    @{ Lot = 'I1-A';   Liste = 'LISTE_I1-A.tsv';   Racine = ($S + '\01_CORE\INTEGRATION_MNEMO_E1') },
    @{ Lot = 'I1-B';   Liste = 'LISTE_I1-B.tsv';   Racine = ($S + '\06_SECURITY\INTEGRATION_MNEMO_E1') },
    @{ Lot = 'I1-MEM'; Liste = 'LISTE_I1-MEM.tsv'; Racine = ($S + '\03_MEMORY_PROGRESSION') },
    @{ Lot = 'I3';     Liste = 'LISTE_I3.tsv';     Racine = $S }
)

$res = @()
$pire = 0
foreach ($l in $lots) {
    $r = $null
    $global:LASTEXITCODE = 0
    if ($Simulation) { $r = & $outil -Liste (Join-Path $DossierListes $l.Liste) -Racine $l.Racine -Lot $l.Lot -BaseQuarantaine $BaseQuarantaine -Objet -Simulation }
    else { $r = & $outil -Liste (Join-Path $DossierListes $l.Liste) -Racine $l.Racine -Lot $l.Lot -BaseQuarantaine $BaseQuarantaine -Objet }
    $code = $LASTEXITCODE
    if ($code -ne 0 -and $code -gt $pire) { $pire = $code }
    if ($r -is [array]) { $r = $r[-1] }
    if ($null -eq $r -or $null -eq ($r.PSObject.Properties['Lot'])) {
        $r = [pscustomobject]@{ Lot = $l.Lot; Entrees = '-'; Copies = '-'; Absents = '-'; CopieDifferente = '-'
            Egaux = '-'; DifferentsAttendu = '-'; SansManifeste = '-'; Erreurs = '-'; Ecarts = @('LOT_NON_EXECUTE')
            ShaManifeste = '(aucun)'; Code = $code }
    }
    $res += $r
}

Write-Host ''
if ($Simulation) {
    Write-Host ''
    Write-Host '################ RECAPITULATIF DE SIMULATION A RECOPIER A ZEUS ################'
    foreach ($r in $res) {
        if ($null -ne $r.PSObject.Properties['Presents']) {
            Write-Host ($r.Lot + ' | liste=' + $r.Entrees + ' presents=' + $r.Presents + ' absents=' + $r.Absents + ' trop_longs=' + $r.TropLongs + ' code=' + $r.Code)
        } else {
            Write-Host ($r.Lot + ' | NON EXECUTE code=' + $r.Code)
        }
        foreach ($e in $r.Ecarts) { Write-Host ('    ' + $e) }
    }
    if ($pire -eq 0) { Write-Host 'GLOBAL : aucun ecart' } else { Write-Host ('GLOBAL : ECART (code ' + $pire + ')') }
    Write-Host 'SIMULATION : rien n a ete ecrit.'
    Write-Host '################ FIN DU RECAPITULATIF ################'
    exit $pire
}

Write-Host '################ RECAPITULATIF A RECOPIER A ZEUS ################'
foreach ($r in $res) {
    Write-Host ($r.Lot + ' | liste=' + $r.Entrees + ' copies=' + $r.Copies + ' absents=' + $r.Absents +
        ' copie<>source=' + $r.CopieDifferente + ' egaux=' + $r.Egaux + ' differents=' + $r.DifferentsAttendu +
        ' sans_manifeste=' + $r.SansManifeste + ' erreurs=' + $r.Erreurs + ' code=' + $r.Code)
    foreach ($e in $r.Ecarts) { Write-Host ('    ' + $e) }
}
if ($pire -eq 0) { Write-Host 'GLOBAL : aucun ecart' } else { Write-Host ('GLOBAL : ECART (code ' + $pire + ')') }
Write-Host '################ FIN DU RECAPITULATIF ################'
Write-Host ''
Write-Host '################ A NOTER HORS DU W3 (ne pas recopier a ZEUS) ################'
foreach ($r in $res) { Write-Host ($r.Lot + ' : SHA-256 du manifeste source = ' + $r.ShaManifeste) }
Write-Host '################ FIN ################'
exit $pire
