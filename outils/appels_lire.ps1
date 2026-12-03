# appels_lire.ps1 -- lecture seule de quatre workflows fixes : QsgMYbHgIoSNeYG2, C8GrPyxjt2ZQcyGs, ahNoCB9QJL9cEMRG, sTxAGrW9Zt5mpnQn.
# Mission V2-ACCES, D-162 (phrase C+D, point 1). GET seulement. AUCUN parametre. Copies reduites hors depot : C:\NILS\apports\APPELS\lecture_<horodatage>\.
# Lancement (HEPHAISTOS, une fois, apres avis de SECURITY et fusion : regles de mandat) :  & C:\NILS\nils-engine\outils\appels_lire.ps1
# Codes de sortie : 0 quatre copies ecrites ; 1 echec technique sur une cible au moins ; 2 refus (motif de secret ou politique).
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
. (Join-Path $PSScriptRoot 'appels_lire_commun.ps1')
foreach ($f in @('appels_lire.ps1', 'appels_lire_commun.ps1', 'n8n_acces_commun.ps1')) { Write-Output ('outil ' + $f + ' sha256=' + (Get-AppelsShaFichier (Join-Path $PSScriptRoot $f))) }
$res = Invoke-AppelsLire
Write-Output $res.Texte
exit $res.Code
