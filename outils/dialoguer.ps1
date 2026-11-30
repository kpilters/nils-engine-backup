<#
.SYNOPSIS
  Dialogue libre de Kris avec le conducteur v0.4.1 en recette, via le webhook de campagne CAMP-DIALOGUE-KRIS.
  Mission S2-CAMPAGNES (corrigee S2-CAMPAGNES-CORR). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Saisir un message par ligne. Commandes : /fin (quitter), /profil <eteint|demo|demo_selection|redaction> (change le profil de
    drapeaux ; le profil par defaut vient du fichier de campagne), /nouvelle (nouvelle session), /cout (cumul).
  - Jeton lu dans -FichierJeton (hors depot), jamais affiche ni journalise. Seule URL appelee : celle du fichier d'URL de recette
    (-Webhook, facultatif, doit lui etre egal). Ni l'URL ni l'hote ne sont journalises (url_empreinte, N-A).
  - APP-2 / OUT-3 : une reponse du webhook vide, non JSON ou qui n'est pas un objet est signalee clairement (et non plus "transport"),
    tracee dans le fichier de tour (longueur, type de contenu, extrait nettoye) et comptee comme une erreur ; synthese.json est
    reecrite a chaque tour (arret = en_cours) et a la sortie anormale (arret = interrompu) ; les verrous sont toujours liberes.
  - Sortie (hors depot) : <RacineSorties>\CAMP-DIALOGUE-KRIS\<horodatage>\ : transcript.md, tours\T<nn>.json
    (client : message, profil, type de tour, latence ; reponse : reponse brute conservee), synthese.json, journal.log.
  - Enveloppe : celle du fichier de campagne (ENV-KRIS) ; plafond applique par le registre de la recette sur le cumul de
    l'enveloppe ; le script s'arrete aussi a l'enveloppe_usd du fichier et sur cout_non_mesure (B3).
  - Un seul processus par campagne (verrou, N2) et par enveloppe (D-085 b, E8) ; racine des sorties epinglee hors -ModeTest.
  - -FichierJeton facultatif (E5) : par defaut C:\NILS\restreint\K2\jeton_campagne.txt hors -ModeTest ; refuse en -ModeTest.
  - Destination du jeton (R1, OUT-2) : hors -ModeTest, -FichierJeton n'est admis que sous C:\NILS\restreint\K2\ (chemin absolu) et
    l'URL COMPLETE du webhook (schema https, hote, port effectif, chemin ; comparaison ordinale) doit etre egale au contenu de
    C:\NILS\restreint\K2\url_webhook_recette.txt (une ligne, ecrit par Kris) ; sinon refus (code 1) avant toute lecture du jeton,
    sans afficher l'URL ni l'hote. -Webhook est facultatif hors -ModeTest : omis, l'URL du fichier est utilisee.
  - Echeance du canal (E4) : canal_sans_echeance, canal_expire ou echeance_trop_lointaine arretent le dialogue (code 2) avec
    "canal de campagne expire ou sans echeance : revenir a ZEUS".
  - Alerte a 80 % de l'enveloppe (D-085 a) : affichee a chaque tour concerne, non bloquante ; ecrite dans synthese.json et le
    journal ; marqueur ALERTE_ENVELOPPE_80_POURCENT en fin de dialogue.
  - Une conversation interrompue par la garde du conducteur (cout indirect ou embedding non tarifable) n'arrete pas le dialogue.
  - -Messages (fichier texte, une ligne = un message) : entree non interactive, utilisee par les tests.
  - -ModeTest : URL http://127.0.0.1 ou localhost seulement ; racine de sortie libre (hors depot).
#>
param(
    [Parameter(Mandatory = $true)][string]$Campagne,
    [string]$Webhook,
    [string]$FichierJeton,
    [Parameter(Mandatory = $true)][string]$GoRef,
    [string]$Profil,
    [string]$Messages,
    [switch]$ModeTest,
    [string]$RacineSorties = 'C:\NILS\campagnes',
    [int]$TimeoutSec = 120
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'campagne_commun.ps1')

if ($GoRef -notmatch '^GO_CAMP_[A-Za-z0-9_-]{3,40}$') { throw 'REFUS : -GoRef de la forme GO_CAMP_<reference> (GO de Kris).' }
$camp = Lire-Campagne -Fichier $Campagne
if ($camp.mode -ne 'dialogue') { throw 'REFUS : ce fichier n est pas une campagne de dialogue.' }
if (-not $Profil) { $Profil = [string]$camp.profil_par_defaut }
if (@('eteint', 'demo', 'demo_selection', 'redaction') -notcontains $Profil) { throw 'REFUS : profil inconnu.' }
if ($Webhook) { [void](Test-UrlWebhook -Url $Webhook -ModeTest:$ModeTest) }
$FichierJeton = Resolve-FichierJeton -Fichier $FichierJeton -ModeTest:$ModeTest   # E5 : defaut officiel hors -ModeTest ; chemin officiel refuse en -ModeTest, avant toute lecture ; R1 : hors -ModeTest, sous C:\NILS\restreint\K2\ seulement ; N2 : absolu
$Webhook = Resolve-UrlWebhook -Webhook $Webhook -FichierUrl $script:FichierUrlOfficiel -ModeTest:$ModeTest   # OUT-2 : URL complete (schema, hote, port, chemin) = URL de recette enregistree par Kris ; -Webhook omis = l'URL du fichier ; avant toute lecture du jeton
$racine = Resolve-RacineSorties -Racine $RacineSorties -ModeTest:$ModeTest   # E8 : racine epinglee hors -ModeTest
$jeton = Lire-Jeton -Fichier $FichierJeton
$verrou = Prendre-Verrous -Racine $racine -Campagne $camp.campagne -Enveloppe $camp.enveloppe   # N2 + verrou par enveloppe
$stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
$sortie = Join-Path (Join-Path $racine $camp.campagne) $stamp
$journal = Join-Path $sortie 'journal.log'
$transcript = Join-Path $sortie 'transcript.md'
Ajouter-Journal $journal ('debut ' + $camp.campagne + ' ' + $camp.enveloppe + ' ' + $GoRef + ' url_empreinte=' + (Get-EmpreinteUrl -Url $Webhook))   # N-A : empreinte non reversible, jamais l'hote ni l'URL
Ecrire-Texte -Chemin $transcript ('# Dialogue ' + $camp.campagne + ' (' + $stamp + ')' + "`r`n`r`n")
$entree = $null; if ($Messages) { $entree = [System.IO.File]::ReadAllLines((Resolve-Path -LiteralPath $Messages).Path, $script:Utf8SansBom) }
$k = 0; $n = 0; $coutTotal = 0.0; $cumul = $null; $consec = 0; $arret = $null; $alerte = $null; $echeance = $false
$lignes = New-Object System.Collections.ArrayList
$etat = Nouvel-Etat -SessionId (('dlg-' + $stamp) -replace '[^A-Za-z0-9_-]', '-')
$termine = $false
function Sauver-Synthese {
    # Ecrit synthese.json a partir de l'etat courant. -Arret : en_cours a chaque tour, interrompu en cas de sortie anormale, la valeur finale sinon.
    param($Arret)
    $synth = [ordered]@{ campagne = $camp.campagne; enveloppe = $camp.enveloppe; go_ref = $GoRef; debut = $stamp; arret = $Arret; tours = $n; cout_total_usd = [Math]::Round($coutTotal, 6); cout_par_categorie = (Get-CoutCategories -Lignes $lignes); cumul_registre_usd = $cumul; alerte_enveloppe = $alerte; latence_aboutis_par_type = (Get-LatenceParType -Lignes $lignes) }
    Ecrire-Texte -Chemin (Join-Path $sortie 'synthese.json') (ConvertTo-Json -InputObject $synth -Depth 8)
}
Write-Host ('Dialogue ' + $camp.campagne + ' (' + $camp.enveloppe + ') -- profil ' + $Profil + ' -- enveloppe ' + $camp.enveloppe_usd + ' USD. /fin pour quitter.')
try {
while ($true) {
    if ($null -ne $entree) { if ($k -ge $entree.Count) { break }; $msg = $entree[$k]; $k++ } else { $msg = Read-Host 'Vous' }
    if ($null -eq $msg) { break }
    $msg = $msg.Trim()
    if (-not $msg) { continue }
    if ($msg -eq '/fin') { break }
    if ($msg -eq '/cout') { Write-Host ('Cout de cette session : ' + [Math]::Round($coutTotal, 4) + ' USD ; cumul du registre : ' + $(if ($null -ne $cumul) { [string]$cumul } else { 'inconnu' }) + ' USD'); continue }
    if ($msg -eq '/nouvelle') { $etat = Nouvel-Etat -SessionId (('dlg-' + (Get-Date).ToString('yyyyMMdd-HHmmss')) -replace '[^A-Za-z0-9_-]', '-'); Write-Host 'Nouvelle session.'; continue }
    if ($msg -match '^/profil\s+(\S+)$') {
        if (@('eteint', 'demo', 'demo_selection', 'redaction') -contains $Matches[1]) { $Profil = $Matches[1]; Write-Host ('Profil : ' + $Profil) } else { Write-Host 'Profil inconnu.' }
        continue
    }
    if ($msg.StartsWith('/')) { Write-Host 'Commande inconnue.'; continue }
    $n++
    $r = Envoyer-Tour -Etat $etat -Message $msg -Profil $Profil -Campagne $camp.campagne -Enveloppe $camp.enveloppe -GoRef $GoRef -Url $Webhook -Jeton $jeton -TimeoutSec $TimeoutSec
    $rep = $r.reponse
    $texte = '(pas de reponse)'; $cout = 0.0; $note = ''
    $ligne = [ordered]@{ passe = 'dialogue'; scenario = $etat.session_id; tour = $n; profil = $Profil; type_tour = $null; http = $r.http; ok = $r.ok; ms = $r.ms; appelant_ms = $null; conducteur_ms = $null; redaction_ms = $null; cout_usd = 0.0; cout_mesure_usd = 0.0; cout_calcule_usd = 0.0; cout_estime_usd = 0.0; cout_inconnu_n = 0; erreur = $null }
    if ($rep) {
        $ligne.type_tour = Get-Prop $rep 'type_tour'
        $lat = Get-Prop $rep 'latence_ms'; $ligne.appelant_ms = Get-Prop $lat 'appelant'; $ligne.conducteur_ms = Get-Prop $lat 'conducteur'; $ligne.redaction_ms = Get-Prop $lat 'redaction'
        $c = Get-Cout -Reponse $rep
        if ($c.present) { $cout = $c.total; $coutTotal += $cout; $ligne.cout_usd = $c.total; $ligne.cout_mesure_usd = $c.mesure; $ligne.cout_calcule_usd = $c.calcule; $ligne.cout_estime_usd = $c.estime; $ligne.cout_inconnu_n = $c.inconnu_n }
        $reg = Get-Prop $rep 'campagne_registre'; if ($reg -and $null -ne (Get-Prop $reg 'cumul_apres_usd')) { $cumul = [double](Get-Prop $reg 'cumul_apres_usd') }
        $al = Get-AlerteEnveloppe -Reponse $rep   # D-085 (a) : alerte a 80 % de l'enveloppe (non bloquante), calculee par la recette
        if ($al) { if (-not $alerte) { Ajouter-Journal $journal ('ALERTE_80 enveloppe=' + (Get-Prop $al 'enveloppe') + ' cumul=' + (Get-Prop $al 'cumul_usd') + ' plafond=' + (Get-Prop $al 'plafond_usd')) }; $alerte = $al }
        if (Get-Prop $rep 'refus') {
            $note = 'REFUS : ' + (Get-Prop $rep 'refus')
            if (Test-RefusEcheance -Code ([string](Get-Prop $rep 'refus'))) { $echeance = $true; $note = 'ARRET : ' + $script:MessageEcheance + ' (' + (Get-Prop $rep 'refus') + ').' }   # E4
        }
        elseif ((Get-Prop $rep 'ok') -eq $true) {
            $texte = [string](Get-Prop $rep 'texte'); $consec = 0
            if (Test-CoutNonMesure -Reponse $rep) { $note = 'COUT NON MESURE : arret (B3)'; $arret = 'cout_non_mesure' }
        } else {
            $er = Get-Prop $rep 'erreur'; $code = [string](Get-Prop $er 'code'); $ligne.erreur = $code
            if (Test-Interruption -Code $code) { $note = 'CONVERSATION INTERROMPUE : ' + $code + ' (/nouvelle pour recommencer ; le dialogue continue)'; $consec = 0 }
            else { $note = 'ERREUR : ' + $code; $consec++ }
        }
    } else {
        # OUT-3 : une reponse HTTP sans objet JSON n'est plus etiquetee "transport" ; la cause est claire et tracee. Pas de renvoi automatique : un 200 vide ne dit pas que rien n'a ete consomme. Elle compte comme une erreur (deux de suite arretent le dialogue).
        $classe = $(if ($r.classe) { [string]$r.classe } else { 'transport' })
        if ($classe -eq 'reponse_vide') { $note = 'REPONSE VIDE du webhook (http ' + $r.http + ') : le serveur n a rien rendu ; le cout de ce tour n est pas connu (le registre de la recette fait foi) ; renvoyer le message.' }
        elseif ($classe -eq 'reponse_non_objet') { $note = 'REPONSE INATTENDUE du webhook (http ' + $r.http + ', ' + $r.longueur_corps + ' caracteres) : ce n est pas un objet JSON ; le cout de ce tour n est pas connu ; renvoyer le message.' }
        elseif ($classe -eq 'reponse_non_json') { $note = 'REPONSE ILLISIBLE du webhook (http ' + $r.http + ', ' + $r.longueur_corps + ' caracteres) : ce n est pas du JSON ; le cout de ce tour n est pas connu ; renvoyer le message.' }
        else { $note = 'ERREUR : transport (http ' + $r.http + ')' }
        $ligne.erreur = $classe; $consec++
        Ajouter-Journal $journal ($classe + ' http=' + $r.http + ' longueur=' + $r.longueur_corps + ' ' + $r.transport)
    }
    [void]$lignes.Add([pscustomobject]$ligne)
    $client = [ordered]@{ campagne = $camp.campagne; enveloppe = $camp.enveloppe; go_ref = $GoRef; rang = $n; profil = $Profil; session_id = $etat.session_id; message = $msg; type_tour = $ligne.type_tour; http = $r.http; ok = $r.ok; latence_client_ms = $r.ms; horodatage = (Get-Date).ToString('s') }
    Ecrire-Tour -Chemin (Join-Path (Join-Path $sortie 'tours') ('T' + $n.ToString('000') + '.json')) -Client $client -Res $r
    Write-Host ''
    Write-Host ('NILS : ' + $texte)
    if ($note) { Write-Host $note }
    if ($alerte) { Write-Host ('>>> ' + (Format-AlerteEnveloppe -Alerte $alerte)) }
    Write-Host ('   ['+ $r.ms + ' ms ; ' + [Math]::Round($cout, 4) + ' USD ; session ' + [Math]::Round($coutTotal, 4) + ' / ' + $camp.enveloppe_usd + ' USD]')
    [System.IO.File]::AppendAllText($transcript, ('**Kris** : ' + $msg + "`r`n`r`n" + '**NILS** : ' + $texte + $(if ($note) { ' (' + $note + ')' } else { '' }) + "`r`n`r`n"), $script:Utf8SansBom)
    Ajouter-Journal $journal ('T' + $n + ' http=' + $r.http + ' ms=' + $r.ms + ' cout=' + $cout + $(if ($note) { ' ' + $note } else { '' }))
    [void](Sauver-Synthese -Arret 'en_cours')   # OUT-3 : synthese partielle reecrite a chaque tour
    if ($rep -and (Get-Prop $rep 'refus')) { $arret = $(if ($echeance) { 'refus:' + (Get-Prop $rep 'refus') } else { 'refus' }); break }
    if ($arret) { Write-Host ('Arret : ' + $arret + '.'); break }
    if ($consec -ge 2) { Write-Host 'Deux erreurs consecutives : arret.'; $arret = 'deux_erreurs_consecutives'; break }
    if ($coutTotal -ge [double]$camp.enveloppe_usd) { Write-Host 'Enveloppe atteinte : arret.'; $arret = 'enveloppe_atteinte'; break }
}
$catego = Get-CoutCategories -Lignes $lignes
Ajouter-Journal $journal ('fin tours=' + $n + ' cout=' + [Math]::Round($coutTotal, 6) + ' arret=' + $(if ($arret) { $arret } else { 'aucun' }) + $(if ($alerte) { ' ALERTE_80 enveloppe=' + (Get-Prop $alerte 'enveloppe') + ' cumul=' + (Get-Prop $alerte 'cumul_usd') + ' plafond=' + (Get-Prop $alerte 'plafond_usd') } else { '' }))
[void](Sauver-Synthese -Arret $arret)
Write-Host ('Fin : ' + $n + ' tour(s), ' + [Math]::Round($coutTotal, 4) + ' USD (mesure ' + $catego.mesure_usd + ', calcule ' + $catego.calcule_usd + ', estime ' + $catego.estime_usd + '). Transcript : ' + $transcript)
$termine = $true
} finally {
    # OUT-3 : sortie anormale (Ctrl+C, erreur du script) : synthese marquee interrompu, journal, verrous TOUJOURS liberes. Un arret force du processus n'execute pas ce bloc : la synthese en_cours du dernier tour reste.
    if (-not $termine) {
        try { Ajouter-Journal $journal ('fin arret=interrompu tours=' + $n + ' cout=' + [Math]::Round($coutTotal, 6)); [void](Sauver-Synthese -Arret 'interrompu') } catch { }
    }
    Liberer-Verrou -Verrou $verrou
}
# Marqueur explicite de fin : a remonter a ZEUS (Kris veut voir les resultats et decider d'un renouvellement).
if ($alerte) { Write-Host (Format-MarqueurAlerte -Alerte $alerte) }
if ($echeance) { exit 2 }
exit 0
