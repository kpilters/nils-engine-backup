<#
.SYNOPSIS
  Lecteur des executions du banc S1 (mission D-OUT-1). GET seulement, sortie en liste blanche. PowerShell 5.1. Fichier ASCII.
.DESCRIPTION
  EMPLOI REEL APRES GO DE COMPARAISON SEULEMENT, apres qualification et controle. Voir LISEZMOI_LECTEUR.md.
  Operations : fenetre (-Fenetre <nom|toutes>), tour (-Rang <n>). Codes de sortie : 0, 1, 2, 3.
  -ModeTest (-RacineTest, -SimulateurTest) : tests hors ligne, cle fictive CLE-FICTIVE-..., transport simule, aucun reseau.
#>
param(
    [string]$Agent,
    [string]$Operation,
    [string]$Liste,
    [string]$ListeSha256,
    [string]$Envois,
    [string]$Fenetre,
    [string]$Rang,
    [string]$DossierSortie,
    [string]$ReferenceGo,
    [switch]$ModeTest,
    [string]$RacineTest,
    [string]$SimulateurTest
)
Set-PSDebug -Off
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$VerbosePreference = 'SilentlyContinue'
$DebugPreference = 'SilentlyContinue'
$WarningPreference = 'SilentlyContinue'
$PSDefaultParameterValues = @{}
$codeSortie = 1
try {
    if ($args.Count -gt 0) { Write-Output 'lecteur : code 2 motif=parametre_inconnu'; exit 2 }
    if ($SimulateurTest -and -not $ModeTest) { Write-Output 'lecteur : code 2 motif=simulateur_hors_test'; exit 2 }
    . (Join-Path $PSScriptRoot 'lire_executions_s1_commun.ps1')
    $module = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..\outils\n8n_acces_commun.ps1'))
    try { Assert-LecModule $module } catch { Write-Output 'lecteur : code 2 motif=module_empreinte'; exit 2 }
    . $module
    $transport = $null
    if ($SimulateurTest) { $transport = & $SimulateurTest }
    $res = Invoke-LecLecture -Agent $Agent -Operation $Operation -Liste $Liste -ListeSha256 $ListeSha256 -Envois $Envois -Fenetre $Fenetre -Rang $Rang `
        -DossierSortie $DossierSortie -ReferenceGo $ReferenceGo -ModeTest:$ModeTest -RacineTest $RacineTest -Transport $transport `
        -FichierEntree $PSCommandPath -FichierCommun (Join-Path $PSScriptRoot 'lire_executions_s1_commun.ps1') -FichierModule $module -FichierProfil (Join-Path $PSScriptRoot 'profil_s1.json')
    foreach ($l in $res.Lignes) { Write-Output $l }
    $codeSortie = $res.Code
} catch {
    Write-Output 'lecteur : code 1 motif=erreur_inattendue'
    $codeSortie = 1
}
$global:Error.Clear()
exit $codeSortie
