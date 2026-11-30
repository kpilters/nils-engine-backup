<#
.SYNOPSIS
  Acces encadre de HEPHAISTOS (operateur) et de QUALYS (lecture) a l'API n8n (NILS ENGINE, mission N8N-ACCES, contrat SEC-NE-26 E1 a E27, corrections SEC-NE-26b C1 a C6). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - 9 operations seulement (liste fermee) : lister, lire, creer, modifier, publier, depublier, supprimer, executions, execution.
    Toute autre operation est refusee (code 2) sans requete.
  - Perimetre : un workflow n'est touche que si son nom commence par "NILS ENGINE <tiret cadratin> " ET s'il porte le tag nils-engine
    (etat relu avant chaque operation).
  - La cle d'API et l'URL de base sont lues au chemin constant du dossier restreint (sous-dossier n8n), ainsi que la politique
    (listes blanches) copiee par Kris. Aucun parametre ne permet de donner un autre chemin. La cle n'est jamais affichee ni journalisee.
  - -Agent HEPHAISTOS ou QUALYS est obligatoire. ATTENTION : -Agent est DECLARATIF (journalise). Le script ne peut pas identifier l'agent qui l'appelle ;
    n'importe quel agent qui dispose de PowerShell peut declarer HEPHAISTOS. Le profil QUALYS (lister, lire, executions, execution ; toute ecriture est refusee, code 2, E6)
    est donc une REGLE DE MANDAT, pas une protection technique. HEPHAISTOS est l'operateur ; QUALYS n'utilise que la lecture.
  - Un seul processus a la fois (verrou).
  - Journal : une ligne JSON par operation dans le dossier de la politique (jamais la cle, ni les en-tetes, ni les donnees d'execution).
  - Codes de sortie : 0 succes, 2 refus de politique, 1 erreur technique ou reponse inattendue.
  - creer / modifier : -Fichier <workflow.json> ; -Suffixe <texte ASCII simple, 80 caracteres au plus> donne le nom NILS ENGINE <tiret cadratin> <texte> (sinon le nom du fichier doit deja porter le prefixe).
  - creer : availableInMCP a true est force a false (affiche et journalise). Aucune autre operation ne force un reglage.
  - -ModeTest : tests hors ligne seulement (-RacineTest : dossier de test fictif, cle fictive CLE-FICTIVE-... obligatoire ; -SimulateurTest : script qui rend un bloc de transport simule). Aucun reseau.

.EXAMPLE
  .\n8n_acces.ps1 -Agent HEPHAISTOS -Operation lister
  .\n8n_acces.ps1 -Agent QUALYS -Operation lire -Id AbC123
  .\n8n_acces.ps1 -Agent HEPHAISTOS -Operation creer -Fichier C:\chemin\workflow.json -Suffixe 'Conducteur v0.4.2-r-cand'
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
Set-PSDebug -Off
$ErrorActionPreference = 'Stop'
# N1 (SEC-NE-26b, SEC-NE-26c) : la ligne ci-dessus, seule forme admise, coupe toute trace de session (-Trace) heritee de l'appelant avant le chargement du module ;
# pas de valeurs de parametres par defaut heritees de la session appelante (ces mesures reduisent les fuites accidentelles ; elles ne protegent pas contre R1).
$PSDefaultParameterValues = @{}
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
