# appels_ajouter_appelants.ps1 -- ajout de deux identifiants fixes a la liste d'appelants d'"Appels" QsgMYbHgIoSNeYG2, et de ce seul workflow.
# Mission V2-ACCES, D-160 et D-162 (phrase C+D, point 2). Lancement seulement apres constat ecrit de SECURITY (isolation, destinations, outil) : regles de mandat.
#   -Mode lire       (defaut) : GET seul ; affiche l'etat, son empreinte et les conditions non remplies.
#   -Mode ecrire     -GoRef GO_APPELS_... -EtatAttendu <empreinte relue par SECURITY>
#   -Mode restaurer  -GoRef GO_APPELS_... -EtatAttendu <empreinte actuelle> -Sauvegarde <nom de fichier> -EmpreinteSauvegarde <sha256>
# Aucun parametre de cible, d'identifiant, d'URL ni de cle.
# Codes de sortie : 0 succes ; 1 echec technique sans changement ; 2 refus avant ecriture ; 3 ecart, restauration confirmee ; 4 etat NON confirme.
[CmdletBinding()]
param(
    [string]$Mode = 'lire',
    [string]$GoRef,
    [string]$EtatAttendu,
    [string]$Sauvegarde,
    [string]$EmpreinteSauvegarde
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
. (Join-Path $PSScriptRoot 'appels_ajouter_appelants_commun.ps1')
foreach ($f in @('appels_ajouter_appelants.ps1', 'appels_ajouter_appelants_commun.ps1', 'appels_lire_commun.ps1', 'n8n_acces_commun.ps1')) { Write-Output ('outil ' + $f + ' sha256=' + (Get-AppelsShaFichier (Join-Path $PSScriptRoot $f))) }
$res = Invoke-AppelsAjouter -Mode $Mode -GoRef $GoRef -EtatAttendu $EtatAttendu -Sauvegarde $Sauvegarde -EmpreinteSauvegarde $EmpreinteSauvegarde
Write-Output $res.Texte
exit $res.Code
