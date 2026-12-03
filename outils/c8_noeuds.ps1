# c8_noeuds.ps1 -- ecrit, en recette, le seul jsCode de deux noeuds ("Lire l'appel (CC-1)", "Sortie (CC-2)") du seul workflow C8GrPyxjt2ZQcyGs (GR-D4).
# Lancement seulement apres outil valide par QUALYS et SECURITY, fusion et GO de ZEUS : regles de mandat.
#   -Mode simuler   (defaut) : un GET ; controle et corps construit en memoire ; aucune ecriture.
#   -Mode ecrire    -GoRef GO_C8N_... -EtatAttendu <empreinte rendue par simuler et relue>
#   -Mode restaurer -GoRef GO_C8N_... -EtatAttendu <empreinte actuelle> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>
# Aucun parametre de cible, de noeud, de code, d'URL ni de cle. N'active et ne publie jamais.
# Codes de sortie : 0 succes ; 1 echec technique sans changement constate ; 2 refus avant ecriture ; 4 ecart ou etat non confirme apres ecriture ;
#                   5 ecriture confirmee mais journal final non ecrit.
[CmdletBinding()]
param(
    [string]$Mode = 'simuler',
    [string]$GoRef,
    [string]$EtatAttendu,
    [string]$Sauvegarde,
    [string]$EmpreinteSauvegarde
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
. (Join-Path $PSScriptRoot 'c8_noeuds_commun.ps1')
foreach ($f in @('c8_noeuds.ps1', 'c8_noeuds_commun.ps1', 'appels_lire_commun.ps1', 'n8n_acces_commun.ps1')) { Write-Output ('outil ' + $f + ' sha256=' + (Get-AppelsShaFichier (Join-Path $PSScriptRoot $f))) }
$res = Invoke-C8Noeuds -Mode $Mode -GoRef $GoRef -EtatAttendu $EtatAttendu -Sauvegarde $Sauvegarde -EmpreinteSauvegarde $EmpreinteSauvegarde
Write-Output $res.Texte
exit $res.Code
