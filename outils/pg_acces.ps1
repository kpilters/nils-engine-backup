<#
.SYNOPSIS
  Acces encadre de POSEIDON (et QUALYS en lecture) a PostgreSQL de RECETTE (NILS ENGINE, mission PG-ACCES, contrat SEC-NE-27 P1 a P20, decision D-112). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Operations (liste fermee) :
      verifier           garde seule, avec le role de lecture (lecture)
      verifier_ecriture  garde seule, avec le role d'ecriture (ecriture)
      lire               -Requete <SQL> ; transaction READ ONLY, toujours annulee ; sortie tronquee au plafond de la politique
      executer           -Fichier <fichier.sql> ; seulement si son empreinte sha256 figure dans outils/pg_acces/autorises.json LU SUR main
      synthetique        -Requete <SQL de donnees synthetiques> ; DML seulement, sans liste d'empreintes
    -Essai (executer et synthetique) : meme enveloppe, terminee par ROLLBACK.
  - Roles : nils_poseidon_lecture pour verifier et lire ; nils_poseidon_ecriture pour verifier_ecriture, executer et synthetique.
  - -Agent POSEIDON ou QUALYS est obligatoire (declaratif, journalise). QUALYS : verifier et lire SEULEMENT. C'est une REGLE DE MANDAT,
    pas une isolation technique : le script choisit le role d'apres -Agent, qui est declaratif, et tout agent qui dispose de PowerShell peut techniquement
    l'executer. La borne technique est cote base : droits des roles, echeance VALID UNTIL, absence de ces roles en production.
  - Garde executee dans la MEME transaction, avant le contenu : G1 marqueur de recette present et non vide ; G2 utilisateur connecte = role attendu ;
    G3 identite du projet = cible ; G4 attributs, appartenances et privileges du role. Echec = refus (code 2).
  - Les parametres de connexion sont lus au chemin constant du sous-dossier pg du dossier restreint. Aucun parametre ne permet d'indiquer un hote, un utilisateur,
    un mot de passe, un chemin de parametres ou le chemin de psql. psql est lance par le chemin de la politique, avec un environnement sans variable PG* ni PSQL* heritee.
  - Tout texte SQL contenant une barre oblique inverse est refuse. Le journal (une ligne JSON par operation) ne contient ni le SQL, ni donnees, ni secret.
  - Codes de sortie : 0 succes, 2 refus (politique ou garde), 1 erreur technique. Un seul processus a la fois (verrou).
  - Ne pas lancer psql directement, ne definir aucune variable PG*, ne pas modifier ce script, la liste des fichiers SQL autorises ni la politique.

.EXAMPLE
  .\pg_acces.ps1 -Agent POSEIDON -Operation verifier -Cible EOS
  .\pg_acces.ps1 -Agent QUALYS -Operation lire -Cible FANZONE -Requete 'SELECT count(*) FROM public.nils_environnement_recette'
  .\pg_acces.ps1 -Agent POSEIDON -Operation executer -Cible EOS -Fichier C:\chemin\M_01.sql -Essai
#>
param(
    [Parameter(Mandatory = $true)][string]$Agent,
    [Parameter(Mandatory = $true)][string]$Operation,
    [string]$Cible,
    [string]$Fichier,
    [string]$Requete,
    [switch]$Essai
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'pg_acces_commun.ps1')

$res = Invoke-PgAcces -Agent $Agent -Operation $Operation -Cible $Cible -Fichier $Fichier -Requete $Requete -Essai:$Essai
if ($res.Texte) { Write-Output $res.Texte }
exit $res.Code
