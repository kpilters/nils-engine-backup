<#
.SYNOPSIS
  Acces encadre de HEPHAISTOS/BUILDER (ecriture) et QUALYS/VERIFIER (lecture + bancs + sonde) a l'instance n8n dediee Alpha (NILS ENGINE, CONTRAT_ALPHA §2, §2.2, §6.2). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Liste fermee de 11 operations :
      lister, lire, creer, modifier, publier, depublier, supprimer, executions, execution,
      appeler_banc (-Banc conversation|refus -Fichier <json>),
      sonder_entree (requete sans authentification sur le chat, attendu : refus HTTP 401/403).
    Toute autre operation (credentials, users, variables, tags, suppression d'executions) est refusee (code 2).
  - -Agent HEPHAISTOS|QUALYS|BUILDER|VERIFIER obligatoire (declaratif, journalise).
    QUALYS et VERIFIER : lecture, appeler_banc et sonder_entree seulement (ecriture refusee, code 2).
  - Garde "instance dediee" : hote different de hote_instance_partagee (jamais affiche) ET tout workflow de l'instance commence par "NILS ENGINE <tiret cadratin> ".
  - Execution prevue depuis C:\NILS\acces\ ; racine du depot en constante (C:\NILS\nils-engine) ; secrets dans C:\NILS\restreint\alpha\n8n\ ; journaux dans C:\NILS\journaux\alpha_n8n.
  - Codes de sortie : 0 succes, 2 refus de politique, 1 erreur technique.

.EXAMPLE
  .\n8n_alpha.ps1 -Agent BUILDER -Operation lister
  .\n8n_alpha.ps1 -Agent VERIFIER -Operation sonder_entree
  .\n8n_alpha.ps1 -Agent QUALYS -Operation appeler_banc -Banc refus -Fichier C:\temp\payload.json
#>
param(
    [Parameter(Mandatory = $true)][string]$Agent,
    [Parameter(Mandatory = $true)][string]$Operation,
    [string]$Id,
    [string]$Fichier,
    [string]$Suffixe,
    [string]$Banc
)
Set-PSDebug -Off
$ErrorActionPreference = 'Stop'
$PSDefaultParameterValues = @{}
. (Join-Path $PSScriptRoot 'n8n_alpha_commun.ps1')

$res = Invoke-N8nAlpha -Agent $Agent -Operation $Operation -Id $Id -Fichier $Fichier -Suffixe $Suffixe -Banc $Banc
if ($res.Texte) { Write-Output $res.Texte }
exit $res.Code
