# appels_publier.ps1 -- publication, en recette, de trois enveloppes fixees dans le code : ahNoCB9QJL9cEMRG (phrase R1) et sTxAGrW9Zt5mpnQn (phrase R2), D-173 ;
# C8GrPyxjt2ZQcyGs (GO GR-A, O-5, D-230, D-250).
# Lancement seulement apres outil valide par QUALYS et SECURITY, fusion et GO de ZEUS : regles de mandat. Une cible par lancement.
#   -Mode lire     (defaut) -Cible <id>   : GET seul ; etat, empreinte, conservation, conditions non remplies.
#   -Mode ecrire   -Cible <id> -GoRef GO_PUB_... -EtatAttendu <empreinte relue par SECURITY> [-RelanceKris KRIS_...]
#   -Mode ecrire_connecteur_maintenu -Cible ahNoCB9QJL9cEMRG -GoRef GO_PUB_... -EtatAttendu <empreinte> -Constat <fichier SEC-CONNECTEUR-...md> -EmpreinteConstat <sha256> [-RelanceKris KRIS_...]
#   -Mode restaurer -Cible <id> -GoRef GO_PUB_... -EtatAttendu <empreinte actuelle> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>   (depublie ; n'active jamais)
# Aucun parametre d'URL ni de cle ; -Cible n'admet que les trois identifiants.
# Codes de sortie : 0 succes ; 1 echec technique sans changement ; 2 refus avant ecriture ; 3 ecart, retour confirme ; 4 etat NON conforme ou non confirme.
[CmdletBinding()]
param(
    [string]$Mode = 'lire',
    [string]$Cible,
    [string]$GoRef,
    [string]$EtatAttendu,
    [string]$Sauvegarde,
    [string]$EmpreinteSauvegarde,
    [string]$Constat,
    [string]$EmpreinteConstat,
    [string]$RelanceKris
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
. (Join-Path $PSScriptRoot 'appels_publier_commun.ps1')
foreach ($f in @('appels_publier.ps1', 'appels_publier_commun.ps1', 'appels_lire_commun.ps1', 'n8n_acces_commun.ps1')) { Write-Output ('outil ' + $f + ' sha256=' + (Get-AppelsShaFichier (Join-Path $PSScriptRoot $f))) }
$res = Invoke-AppelsPublier -Mode $Mode -Cible $Cible -GoRef $GoRef -EtatAttendu $EtatAttendu -Sauvegarde $Sauvegarde -EmpreinteSauvegarde $EmpreinteSauvegarde -Constat $Constat -EmpreinteConstat $EmpreinteConstat -RelanceKris $RelanceKris
Write-Output $res.Texte
exit $res.Code
