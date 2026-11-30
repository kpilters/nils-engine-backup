<#
.SYNOPSIS
  Preparation des parametres de connexion PostgreSQL de recette (mission PG-ACCES, contrat SEC-NE-27 P18). A LANCER PAR KRIS SEUL, dans sa fenetre PowerShell. PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  Pour EOS Recette puis FanZone Recette : demande l'hote du pooler (mode session), le port et la reference du projet ; genere deux mots de passe
  (generateur cryptographique, 32 octets, base64url) ; ecrit pg_service.conf et pgpass.conf dans le sous-dossier pg du dossier restreint
  (chemin constant, aucun parametre) ; place dans le presse-papiers les deux instructions ALTER ROLE ... PASSWORD 'SCRAM-SHA-256$...' calculees localement
  (PBKDF2-SHA256, sel de 16 octets), a coller dans l'editeur SQL du projet de recette. Le mot de passe en clair ne quitte jamais le W3 et n'est jamais affiche.
  Le presse-papiers est vide apres chaque projet. Le certificat d'autorite (supabase_ca.crt) et la politique (politique_pg_acces.json) sont copies a part (fiche de seance).
#>
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'pg_acces_commun.ps1')
. (Join-Path $PSScriptRoot 'pg_acces_preparer_commun.ps1')

$res = Invoke-PgPreparer
if ($res.Texte) { Write-Output $res.Texte }
exit $res.Code
