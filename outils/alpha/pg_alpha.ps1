<#
.SYNOPSIS
  Acces encadre de POSEIDON (et QUALYS en lecture) a PostgreSQL Alpha dedie (NILS ENGINE, CONTRAT_ALPHA v2 §2.1 et §2.1.1). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Operations (liste fermee) :
      verifier    garde G1 a G4 seule (EOS ou FANZONE), transaction READ ONLY annulee
      lire        EOS : -Requete <SQL> (READ ONLY, annulee) ; FANZONE : -Nom <requete_nommee> seulement (main)
      executer    -Fichier <fichier.sql> ; empreinte sha256 dans outils/alpha/pg_alpha/liste_sql_alpha.json LU SUR main
      ajuster     EOS SEUL : -Requete <DML sur schema engine seul>
    -Essai (executer et ajuster) : meme enveloppe, terminee par ROLLBACK.
  - -Agent POSEIDON ou QUALYS obligatoire. QUALYS : verifier et lire SEULEMENT.
  - Execution depuis le dossier d acces dedie ; racine du depot constante (C:\NILS\nils-engine) ; secrets lus au chemin constant.
  - Codes de sortie : 0 succes, 2 refus (politique ou garde), 1 erreur technique.

.EXAMPLE
  .\pg_alpha.ps1 -Agent POSEIDON -Operation verifier -Cible EOS
  .\pg_alpha.ps1 -Agent QUALYS -Operation lire -Cible FANZONE -Nom comptes_actifs
  .\pg_alpha.ps1 -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "UPDATE engine.parametres SET valeur = '30' WHERE cle = 'purge_jours'" -Essai
#>
param(
    [Parameter(Mandatory = $true)][string]$Agent,
    [Parameter(Mandatory = $true)][string]$Operation,
    [string]$Cible,
    [string]$Fichier,
    [string]$Requete,
    [string]$Nom,
    [switch]$Essai
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'pg_alpha_commun.ps1')

$res = Invoke-PgAlpha -Agent $Agent -Operation $Operation -Cible $Cible -Fichier $Fichier -Requete $Requete -Nom $Nom -Essai:$Essai
if ($res.Texte) { Write-Output $res.Texte }
exit $res.Code
