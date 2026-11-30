<#
.SYNOPSIS
  Lanceur du lot I4-R3 : copie en quarantaine de l'entree R3 v1.1 (une ligne) et recapitulatif.
  Mission ALP-I4-EXEC-PREP (D-062). Execute par Kris, hors de Claude. PowerShell 5.1. Fichier ASCII.
  Ne modifie pas copie_lot_I.ps1 ni le comportement des cinq lots existants : il appelle le meme outil
  copie_quarantaine.ps1 avec la liste LISTE_I4-R3.tsv.
  Racine source : copie de reference de JEV, G:\Mon Drive\NILS SHARED\04_JEV\R3_CONDUCTEUR_C5.
  Destination quarantaine : <BaseQuarantaine>\I4-R3\. L'import dans le depot
  (engine/conducteur/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/) est fait plus tard, apres controle.
  -Simulation : ne copie rien, ne cree rien.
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

$lot = 'I4-R3'
$liste = Join-Path $DossierListes 'LISTE_I4-R3.tsv'
$racine = 'G:\Mon Drive\NILS SHARED\04_JEV\R3_CONDUCTEUR_C5'

$global:LASTEXITCODE = 0
if ($Simulation) { $r = & $outil -Liste $liste -Racine $racine -Lot $lot -BaseQuarantaine $BaseQuarantaine -Objet -Simulation }
else { $r = & $outil -Liste $liste -Racine $racine -Lot $lot -BaseQuarantaine $BaseQuarantaine -Objet }
$code = $LASTEXITCODE
if ($r -is [array]) { $r = $r[-1] }
$ok = ($null -ne $r) -and ($null -ne $r.PSObject.Properties['Lot'])

Write-Host ''
if ($Simulation) {
    Write-Host '################ RECAPITULATIF DE SIMULATION A RECOPIER A ZEUS ################'
    if ($ok -and $null -ne $r.PSObject.Properties['Presents']) {
        Write-Host ($r.Lot + ' | liste=' + $r.Entrees + ' presents=' + $r.Presents + ' absents=' + $r.Absents + ' trop_longs=' + $r.TropLongs + ' code=' + $code)
        foreach ($e in $r.Ecarts) { Write-Host ('    ' + $e) }
    } else { Write-Host ($lot + ' | NON EXECUTE code=' + $code) }
    if ($code -eq 0) { Write-Host 'GLOBAL : aucun ecart' } else { Write-Host ('GLOBAL : ECART (code ' + $code + ')') }
    Write-Host 'SIMULATION : rien n a ete ecrit.'
    Write-Host '################ FIN DU RECAPITULATIF ################'
    exit $code
}

Write-Host '################ RECAPITULATIF A RECOPIER A ZEUS ################'
if ($ok) {
    Write-Host ($r.Lot + ' | liste=' + $r.Entrees + ' copies=' + $r.Copies + ' absents=' + $r.Absents +
        ' copie<>source=' + $r.CopieDifferente + ' egaux=' + $r.Egaux + ' differents=' + $r.DifferentsAttendu +
        ' sans_manifeste=' + $r.SansManifeste + ' erreurs=' + $r.Erreurs + ' code=' + $code)
    foreach ($e in $r.Ecarts) { Write-Host ('    ' + $e) }
} else { Write-Host ($lot + ' | NON EXECUTE code=' + $code) }
if ($code -eq 0) { Write-Host 'GLOBAL : aucun ecart' } else { Write-Host ('GLOBAL : ECART (code ' + $code + ')') }
Write-Host '################ FIN DU RECAPITULATIF ################'
if ($ok) {
    Write-Host ''
    Write-Host '################ A NOTER HORS DU W3 (ne pas recopier a ZEUS) ################'
    Write-Host ($r.Lot + ' : SHA-256 du manifeste source = ' + $r.ShaManifeste)
    Write-Host '################ FIN ################'
}
exit $code
