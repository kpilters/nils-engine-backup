<#
.SYNOPSIS
  Acces encadre de DEVOS et QUALYS a l'API n8n (NILS ENGINE, mission N8N-ACCES, contrat SEC-NE-26 E1 a E27). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - 9 operations seulement (liste fermee) : lister, lire, creer, modifier, publier, depublier, supprimer, executions, execution.
    Toute autre operation est refusee (code 2) sans requete.
  - Perimetre : un workflow n'est touche que si son nom commence par "NILS ENGINE <tiret cadratin> " ET s'il porte le tag nils-engine
    (etat relu avant chaque operation).
  - La cle d'API et l'URL de base sont lues au chemin constant du dossier restreint (sous-dossier n8n), ainsi que la politique
    (listes blanches) copiee par Kris. Aucun parametre ne permet de donner un autre chemin. La cle n'est jamais affichee ni journalisee.
  - -Agent DEVOS ou QUALYS est obligatoire (declaratif, journalise). Un seul processus a la fois (verrou).
  - Journal : une ligne JSON par operation dans le dossier de la politique (jamais la cle, ni les en-tetes, ni les donnees d'execution).
  - Codes de sortie : 0 succes, 2 refus de politique, 1 erreur technique ou reponse inattendue.
  - creer / modifier : -Fichier <workflow.json> ; -Suffixe <texte ASCII> donne le nom NILS ENGINE <tiret cadratin> <texte> (sinon le nom du fichier doit deja porter le prefixe).
  - -ModeTest : tests hors ligne seulement (-RacineTest : dossier de test fictif, -SimulateurTest : script qui rend un bloc de transport simule). Aucun reseau.

.EXAMPLE
  .\n8n_acces.ps1 -Agent DEVOS -Operation lister
  .\n8n_acces.ps1 -Agent QUALYS -Operation lire -Id AbC123
  .\n8n_acces.ps1 -Agent DEVOS -Operation creer -Fichier C:\chemin\workflow.json -Suffixe 'Conducteur v0.4.2-r-cand'
#>
param(
    [Parameter(Mandatory = $true)][string]$Agent,
    [Parameter(Mandatory = $true)][string]$Operation,
    [string]$Id,
    [string]$Fichier,
    [string]$Suffixe,
    [switch]$ModeTest,
    [string]$RacineTest,
    [string]$SimulateurTest
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'n8n_acces_commun.ps1')

$transport = $null
if ($SimulateurTest) {
    if (-not $ModeTest) {
        Write-Output 'REFUS E3 : -SimulateurTest exige -ModeTest.'
        exit 2
    }
    $transport = & $SimulateurTest
}
$res = Invoke-N8nAcces -Agent $Agent -Operation $Operation -Id $Id -Fichier $Fichier -Suffixe $Suffixe -ModeTest:$ModeTest -RacineTest $RacineTest -Transport $transport
if ($res.Texte) { Write-Output $res.Texte }
exit $res.Code
