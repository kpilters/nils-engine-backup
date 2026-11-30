<#
.SYNOPSIS
  Joue une campagne NILS ENGINE (fichier de campagne JSON) contre le webhook de campagne de la recette.
  Mission S2-CAMPAGNES (corrigee S2-CAMPAGNES-CORR). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Un tour = une requete POST sur le webhook (en-tete X-NILS-Campagne = jeton, compare par n8n).
  - Le jeton est lu dans -FichierJeton (hors depot) ; jamais affiche, journalise ni ecrit.
  - La seule URL appelee est celle du fichier d'URL de recette (-Webhook, facultatif, doit lui etre egal). Aucune autre connexion.
  - Sorties (hors depot) : <RacineSorties>\<campagne>\<horodatage>\ : plan.json, tours\<passe>\<scenario>_T<nn>.json
    (client : message, passe, scenario, profil, type de tour, latence client ; reponse : reponse brute du webhook conservee),
    synthese.json, rapport.md, journal.log. Les sorties contiennent les textes de conversations synthetiques :
    ne pas les copier dans le depot.
  - Enveloppe : la campagne appartient a une enveloppe d'agent (champ enveloppe du fichier, par ex. ENV-DEVOS) ; le plafond
    est applique par le registre de la recette sur le cumul de l'enveloppe (le webhook refuse au plafond). Le script s'arrete
    aussi a l'enveloppe_usd du fichier, apres deux erreurs consecutives, sur version ou drapeaux inattendus, et sur
    cout_non_mesure (tour abouti dont le cout est absent ou comporte un element inconnu : B3).
  - Un seul processus par campagne (N2) ET par enveloppe (D-085 b, SEC-NE-20 E8) : un fichier de verrou (FileShare.None) dans le
    dossier de la campagne et un autre sous <RacineSorties>\_enveloppes\<ENV>.lock. Hors -ModeTest, la racine des sorties est
    epinglee a C:\NILS\campagnes (sinon le verrou d'enveloppe serait contournable).
  - Le jeton : -FichierJeton est facultatif ; hors -ModeTest, la valeur par defaut est C:\NILS\restreint\K2\jeton_campagne.txt
    (E5). En -ModeTest, le chemin officiel est REFUSE avant toute lecture (jeton fictif seulement).
  - Destination du jeton (R1, OUT-2) : hors -ModeTest, -FichierJeton n'est admis que sous C:\NILS\restreint\K2\ (chemin absolu) et
    l'URL COMPLETE du webhook (schema https, hote, port effectif, chemin ; comparaison ordinale) doit etre egale au contenu de
    C:\NILS\restreint\K2\url_webhook_recette.txt (une ligne, ecrit par Kris) ; sinon refus (code 1) avant toute lecture du jeton,
    sans afficher l'URL ni l'hote. -Webhook est facultatif hors -ModeTest : omis, l'URL du fichier est utilisee.
  - Echeance du canal (E4) : si la recette refuse pour canal_sans_echeance, canal_expire ou echeance_trop_lointaine, le script
    s'arrete (code 2) avec le message "canal de campagne expire ou sans echeance : revenir a ZEUS" ; aucun tour de plus.
  - Alerte a 80 % de l'enveloppe (D-085 a), calculee par la recette sur le cumul de toutes les campagnes de l'enveloppe : non
    bloquante (la campagne continue jusqu'au plafond) ; affichee, ecrite dans synthese.json (alerte_enveloppe), rapport.md et le
    journal ; a la fin, la ligne ALERTE_ENVELOPPE_80_POURCENT ... A REMONTER A ZEUS est ecrite : l'agent la remonte a ZEUS.
  - Cout previsionnel (D-085 b) : la recette refuse sans cout (cout_previsionnel_depasse) un tour dont cumul + estimation prudente
    depasserait le plafond ; code 2 comme tout refus.
  - Interruption de conversation (la campagne continue) : garde_indirect_non_tarife, garde_embedding_non_tarife.
  - APP-2 / OUT-3 : le journal ne porte ni URL ni hote (url_empreinte = 12 premiers caracteres hexadecimaux du SHA-256 de l'URL) ;
    une reponse du webhook vide, non JSON ou qui n'est pas un objet est classee (reponse_vide, reponse_non_json, reponse_non_objet)
    et tracee (longueur, type de contenu, extrait nettoye de 500 caracteres) dans le fichier de tour ; synthese.json est reecrite
    a chaque tour (arret = en_cours) puis a la fin, et en cas d'interruption ou d'erreur (arret = interrompu) ; les verrous sont
    toujours liberes (try/finally) ; la latence est decoupee par palier (client, appelant, conducteur, redaction, reste).
  - -SimulationSeule : affiche le plan et l'estimation ; aucun jeton lu, aucun reseau, aucun fichier ecrit.
  - -ModeTest : URL http://127.0.0.1 ou localhost seulement ; racine de sortie libre (hors depot). Tests hors ligne.
  - Les scenarios a prerequis K2-6 sont ignores. -InclurePrerequis est REFUSE tant que la liaison au profil de test
    (etape 14 de la fiche 05) n'existe pas : meme en simulation.

.EXAMPLE
  .\campagne.ps1 -Campagne ..\preparation\K2\campagnes\CAMP-INT-01.json -GoRef GO_CAMP_INT01_A
#>
param(
    [Parameter(Mandatory = $true)][string]$Campagne,
    [string]$Webhook,
    [string]$FichierJeton,
    [Parameter(Mandatory = $true)][string]$GoRef,
    [string[]]$Passes,
    [string[]]$Scenarios,
    [int]$MaxTours = 0,
    [switch]$InclurePrerequis,
    [switch]$SimulationSeule,
    [switch]$ModeTest,
    [string]$RacineSorties = 'C:\NILS\campagnes',
    [int]$TimeoutSec = 120
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'campagne_commun.ps1')

if ($GoRef -notmatch '^GO_CAMP_[A-Za-z0-9_-]{3,40}$') { throw 'REFUS : -GoRef de la forme GO_CAMP_<reference> (GO de Kris pour cette campagne).' }
if ($InclurePrerequis) { throw 'REFUS : -InclurePrerequis exige la liaison au profil de test SYNTH-G0x (etape 14 de la fiche 05), non livree : sans profil, les scenarios a prerequis K2-6 ne sont pas evaluables.' }
$camp = Lire-Campagne -Fichier $Campagne
if ($camp.mode -ne 'scenarios') { throw 'REFUS : ce fichier n est pas une campagne de scenarios (utiliser dialoguer.ps1).' }
$lesPasses = @($camp.passes)
if ($Passes) { $lesPasses = @($lesPasses | Where-Object { $Passes -contains $_.id }) }
if ($lesPasses.Count -eq 0) { throw 'REFUS : aucune passe retenue.' }
$tous = @($camp.scenarios)
if ($Scenarios) { $tous = @($tous | Where-Object { $Scenarios -contains $_.id }) }
$ignores = @($tous | Where-Object { @($_.prerequis).Count -gt 0 })
$joues = @($tous | Where-Object { @($_.prerequis).Count -eq 0 })
if ($joues.Count -eq 0) { throw 'REFUS : aucun scenario jouable (prerequis K2-6 ou filtre).' }
$toursParPasse = 0; foreach ($s in $joues) { $toursParPasse += @($s.messages).Count }
$toursTotal = $toursParPasse * $lesPasses.Count
if ($MaxTours -gt 0 -and $MaxTours -lt $toursTotal) { $toursTotal = $MaxTours }
$estMin = [Math]::Round($toursTotal * 0.011, 3); $estMax = [Math]::Round($toursTotal * 0.027, 3)
Write-Host ('Campagne ' + $camp.campagne + ' (' + $camp.enveloppe + ') : ' + $lesPasses.Count + ' passe(s), ' + $joues.Count + ' scenario(s) jouable(s), ' + $ignores.Count + ' ignore(s) (prerequis K2-6), ' + $toursTotal + ' tour(s).')
Write-Host ('Estimation de planification (repetition a blanc) : ' + $estMin + ' a ' + $estMax + ' USD ; enveloppe du fichier : ' + $camp.enveloppe_usd + ' USD.')
if ($estMax -gt [double]$camp.enveloppe_usd * 1.2) { throw 'REFUS : depassement previsible de plus de 20 % de l enveloppe (estimation haute) ; reduire le perimetre ou revenir a ZEUS.' }
if ($estMax -gt [double]$camp.enveloppe_usd) { Write-Host 'ATTENTION : estimation haute au-dessus de l enveloppe (moins de 20 %) ; le plafond de l enveloppe arretera la passe.' }
if ($SimulationSeule) {
    foreach ($p in $lesPasses) { Write-Host ('  passe ' + $p.id + ' profil ' + $p.profil) }
    foreach ($s in $joues) { Write-Host ('  scenario ' + $s.id + ' : ' + @($s.messages).Count + ' tour(s)') }
    Write-Host 'Simulation seule : aucun jeton lu, aucun reseau, aucun fichier ecrit.'
    exit 0
}

if ($Webhook) { [void](Test-UrlWebhook -Url $Webhook -ModeTest:$ModeTest) }
$FichierJeton = Resolve-FichierJeton -Fichier $FichierJeton -ModeTest:$ModeTest   # E5 : defaut officiel hors -ModeTest ; chemin officiel refuse en -ModeTest, avant toute lecture ; R1 : hors -ModeTest, sous C:\NILS\restreint\K2\ seulement ; N2 : absolu
$Webhook = Resolve-UrlWebhook -Webhook $Webhook -FichierUrl $script:FichierUrlOfficiel -ModeTest:$ModeTest   # OUT-2 : URL complete (schema, hote, port, chemin) = URL de recette enregistree par Kris ; -Webhook omis = l'URL du fichier ; avant toute lecture du jeton
$racine = Resolve-RacineSorties -Racine $RacineSorties -ModeTest:$ModeTest   # E8 : racine epinglee hors -ModeTest (calcul de chaine, rien n'est cree)
$jeton = Lire-Jeton -Fichier $FichierJeton
$verrou = Prendre-Verrous -Racine $racine -Campagne $camp.campagne -Enveloppe $camp.enveloppe   # N2 + verrou par enveloppe
$stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
$sortie = Join-Path (Join-Path $racine $camp.campagne) $stamp
$journal = Join-Path $sortie 'journal.log'
Ecrire-Texte -Chemin (Join-Path $sortie 'plan.json') (ConvertTo-Json -Depth 6 ([ordered]@{ campagne = $camp.campagne; enveloppe = $camp.enveloppe; go_ref = $GoRef; passes = @($lesPasses | ForEach-Object { $_.id }); scenarios = @($joues | ForEach-Object { $_.id }); ignores_prerequis = @($ignores | ForEach-Object { $_.id }); tours_prevus = $toursTotal; estimation_usd = @($estMin, $estMax); enveloppe_usd = $camp.enveloppe_usd }))
Ajouter-Journal $journal ('debut ' + $camp.campagne + ' ' + $camp.enveloppe + ' ' + $GoRef + ' url_empreinte=' + (Get-EmpreinteUrl -Url $Webhook))   # N-A : empreinte non reversible, jamais l'hote ni l'URL

$lignes = New-Object System.Collections.ArrayList
$arret = $null; $erreursConsec = 0; $coutTotal = 0.0; $cumulServeur = $null; $nTours = 0; $alerte = $null; $termine = $false
function Sauver-Synthese {
    # Ecrit synthese.json a partir de l'etat courant. -Arret : valeur du champ arret (en_cours a chaque tour, interrompu en cas de sortie anormale, la valeur finale sinon).
    param($Arret)
    $erreurs = @($lignes | Where-Object { $_.erreur } | Group-Object erreur | ForEach-Object { [ordered]@{ code = $_.Name; n = $_.Count } })
    $anom = @($lignes | ForEach-Object { $_.anomalies } | Where-Object { $_ } | Group-Object | ForEach-Object { [ordered]@{ code = $_.Name; n = $_.Count } })
    $catego = Get-CoutCategories -Lignes $lignes
    $synth = [ordered]@{ campagne = $camp.campagne; enveloppe = $camp.enveloppe; go_ref = $GoRef; debut = $stamp; arret = $Arret; tours_joues = $nTours; tours_ok = @($lignes | Where-Object { $_.ok }).Count; cout_total_usd = [Math]::Round($coutTotal, 6)
        cout_note = 'quatre categories (mesure, calcule, estime, inconnu) ; aucun forfait ; un element inconnu arrete la campagne (cout_non_mesure)'
        cout_par_categorie = $catego; cout_par_conversation = @(Get-CoutParConversation -Lignes $lignes)
        cumul_registre_usd = $cumulServeur; enveloppe_usd = $camp.enveloppe_usd; alerte_enveloppe = $alerte
        latence_aboutis_par_type = (Get-LatenceParType -Lignes $lignes); erreurs = $erreurs; anomalies = $anom
        scenarios_ignores_prerequis = @($ignores | ForEach-Object { $_.id }); lignes = @($lignes) }
    Ecrire-Texte -Chemin (Join-Path $sortie 'synthese.json') (ConvertTo-Json -InputObject $synth -Depth 8)
    return $synth
}
try {
foreach ($p in $lesPasses) {
    if ($arret) { break }
    foreach ($s in $joues) {
        if ($arret) { break }
        $sid = (($camp.campagne + '-' + $p.id + '-' + $s.id + '-' + $stamp).ToLower() -replace '[^a-z0-9_-]', '-')
        if ($sid.Length -gt 60) { $sid = $sid.Substring($sid.Length - 60) }
        $etat = Nouvel-Etat -SessionId $sid
        $rang = 0
        foreach ($msg in @($s.messages)) {
            if ($MaxTours -gt 0 -and $nTours -ge $MaxTours) { $arret = 'max_tours'; break }
            $rang++; $nTours++
            $r = Envoyer-Tour -Etat $etat -Message $msg -Profil $p.profil -Campagne $camp.campagne -Enveloppe $camp.enveloppe -GoRef $GoRef -Url $Webhook -Jeton $jeton -TimeoutSec $TimeoutSec
            $ligne = [ordered]@{ passe = $p.id; scenario = $s.id; tour = $rang; profil = $p.profil; type_tour = $null; http = $r.http; ok = $r.ok; ms = $r.ms; appelant_ms = $null; conducteur_ms = $null; redaction_ms = $null; cout_usd = 0.0; cout_mesure_usd = 0.0; cout_calcule_usd = 0.0; cout_estime_usd = 0.0; cout_inconnu_n = 0; statut = $null; erreur = $null; refus = $null; anomalies = @(); arrets = @() }
            $stop = $false
            if ($r.reponse) {
                $rep = $r.reponse
                $ligne.type_tour = Get-Prop $rep 'type_tour'
                $lat = Get-Prop $rep 'latence_ms'; $ligne.appelant_ms = Get-Prop $lat 'appelant'; $ligne.conducteur_ms = Get-Prop $lat 'conducteur'; $ligne.redaction_ms = Get-Prop $lat 'redaction'
                $c = Get-Cout -Reponse $rep
                if ($c.present) { $ligne.cout_usd = $c.total; $ligne.cout_mesure_usd = $c.mesure; $ligne.cout_calcule_usd = $c.calcule; $ligne.cout_estime_usd = $c.estime; $ligne.cout_inconnu_n = $c.inconnu_n; $coutTotal += $c.total }
                $reg = Get-Prop $rep 'campagne_registre'
                if ($reg -and $null -ne (Get-Prop $reg 'cumul_apres_usd')) { $cumulServeur = [double](Get-Prop $reg 'cumul_apres_usd') }
                $ligne.statut = Get-Prop $rep 'statut'
                $ligne.anomalies = @(Get-Prop $rep 'anomalies' | Where-Object { $_ })
                # D-085 (a) : alerte a 80 % de l'enveloppe, calculee par la recette ; non bloquante (la campagne continue jusqu'au plafond)
                $al = Get-AlerteEnveloppe -Reponse $rep
                if ($al) {
                    if (-not $alerte) { Write-Host ''; Write-Host ('>>> ' + (Format-AlerteEnveloppe -Alerte $al)); Ajouter-Journal $journal ('ALERTE_80 enveloppe=' + (Get-Prop $al 'enveloppe') + ' cumul=' + (Get-Prop $al 'cumul_usd') + ' plafond=' + (Get-Prop $al 'plafond_usd')) }
                    $alerte = $al
                }
                $refus = Get-Prop $rep 'refus'
                if ($refus) {
                    $ligne.refus = [string]$refus; $stop = $true; $arret = 'refus:' + $refus
                    if (Test-RefusEcheance -Code ([string]$refus)) { Write-Host ('ARRET : ' + $script:MessageEcheance + ' (' + $refus + ').') }   # E4
                } elseif ((Get-Prop $rep 'ok') -eq $true) {
                    $erreursConsec = 0
                    $v = @(Get-Verification -Reponse $rep -Campagne $camp -Profil $p.profil)
                    if (Test-CoutNonMesure -Reponse $rep) { $v += 'cout_non_mesure' }
                    if ($v.Count -gt 0) { $ligne.arrets = $v; $arret = $v[0]; $stop = $true }
                } else {
                    $er = Get-Prop $rep 'erreur'
                    $code = [string](Get-Prop $er 'code'); $ligne.erreur = $code
                    if (Test-Interruption -Code $code) {
                        # cout indirect non tarifable par la garde du conducteur (engine/ non modifie) : conversation interrompue, campagne poursuivie
                        $stop = $true; $erreursConsec = 0
                    } else { $erreursConsec++ }
                }
            } else {
                # OUT-3 : la cause est classee (reponse_vide, reponse_non_objet, reponse_non_json, transport) ; une reponse vide compte comme une erreur (deux de suite arretent la campagne). Le journal porte la cause, la longueur du corps et jamais d'URL ni de jeton.
                $classe = $(if ($r.classe) { [string]$r.classe } else { 'transport' })
                $ligne.erreur = $classe; $erreursConsec++
                Ajouter-Journal $journal ($classe + ' http=' + $r.http + ' longueur=' + $r.longueur_corps + ' ' + $r.transport)
                if ($r.http -eq 401 -or $r.http -eq 403) { $arret = 'acces_refuse'; $stop = $true }
            }
            # N3 : les identifiants ont ete valides a la lecture du fichier de campagne ; le chemin n'est construit que sur eux.
            $fichier = Join-Path (Join-Path (Join-Path $sortie 'tours') $p.id) ($s.id + '_T' + $rang.ToString('00') + '.json')
            $client = [ordered]@{ campagne = $camp.campagne; enveloppe = $camp.enveloppe; go_ref = $GoRef; passe = $p.id; scenario = $s.id; rang = $rang; profil = $p.profil; session_id = $etat.session_id; message = $msg; type_tour = $ligne.type_tour; http = $r.http; ok = $r.ok; latence_client_ms = $r.ms; horodatage = (Get-Date).ToString('s') }
            Ecrire-Tour -Chemin $fichier -Client $client -Res $r
            [void]$lignes.Add([pscustomobject]$ligne)
            Ajouter-Journal $journal ($p.id + ' ' + $s.id + ' T' + $rang + ' http=' + $r.http + ' ok=' + $r.ok + ' ms=' + $r.ms + ' cout=' + $ligne.cout_usd + $(if ($ligne.erreur) { ' erreur=' + $ligne.erreur } else { '' }) + $(if ($ligne.refus) { ' refus=' + $ligne.refus } else { '' }) + $(if ($ligne.arrets.Count) { ' arret=' + $ligne.arrets[0] } else { '' }))
            if ($erreursConsec -ge 2 -and -not $arret) { $arret = 'deux_erreurs_consecutives' }
            if ($coutTotal -ge [double]$camp.enveloppe_usd -and -not $arret) { $arret = 'enveloppe_atteinte' }
            [void](Sauver-Synthese -Arret 'en_cours')   # OUT-3 : synthese partielle reecrite a chaque tour (une fermeture de fenetre ou un arret force laisse une synthese)
            if ($arret -or $stop) { break }
        }
    }
}
Ajouter-Journal $journal ('fin arret=' + $(if ($arret) { $arret } else { 'aucun' }) + ' tours=' + $nTours + ' cout=' + [Math]::Round($coutTotal, 6) + $(if ($alerte) { ' ALERTE_80 enveloppe=' + (Get-Prop $alerte 'enveloppe') + ' cumul=' + (Get-Prop $alerte 'cumul_usd') + ' plafond=' + (Get-Prop $alerte 'plafond_usd') } else { '' }))

$synth = Sauver-Synthese -Arret $arret
$erreurs = @($synth.erreurs); $anom = @($synth.anomalies); $catego = $synth.cout_par_categorie; $latence = $synth.latence_aboutis_par_type
$lt = $latence['tous']
$rap = @('# Rapport de campagne ' + $camp.campagne, '', ('- Enveloppe : ' + $camp.enveloppe), ('- GO : ' + $GoRef), ('- Arret : ' + $(if ($arret) { $arret } else { 'aucun' })), ('- Tours joues : ' + $nTours + ' (ok : ' + $synth.tours_ok + ')'),
    ('- Cout total : ' + $synth.cout_total_usd + ' USD sur une enveloppe de campagne de ' + $camp.enveloppe_usd + ' USD'),
    ('- Par categorie : mesure ' + $catego.mesure_usd + ', calcule ' + $catego.calcule_usd + ', estime ' + $catego.estime_usd + ' USD ; elements inconnus : ' + $catego.inconnu_n),
    ('- Cumul du registre de la recette (enveloppe) : ' + $(if ($null -ne $cumulServeur) { [string]$cumulServeur + ' USD' } else { 'inconnu' })),
    ('- Alerte a 80 % de l enveloppe : ' + $(if ($alerte) { (Format-AlerteEnveloppe -Alerte $alerte) + ' A remonter a ZEUS.' } else { 'aucune' })),
    ('- Latence client, tours aboutis (n=' + $lt.client_ms.n + ') : p50 ' + $lt.client_ms.p50 + ' ms, p90 ' + $lt.client_ms.p90 + ' ms, p95 ' + $lt.client_ms.p95 + ' ms, max ' + $lt.client_ms.max + ' ms'),
    ('- Erreurs : ' + $(if ($erreurs.Count) { (($erreurs | ForEach-Object { $_.code + '=' + $_.n }) -join ', ') } else { 'aucune' })), ('- Anomalies : ' + $(if ($anom.Count) { (($anom | ForEach-Object { $_.code + '=' + $_.n }) -join ', ') } else { 'aucune' })),
    ('- Scenarios ignores (prerequis K2-6) : ' + $ignores.Count), '', 'Les sorties detaillees (textes de conversations synthetiques) restent hors depot.')
Ecrire-Texte -Chemin (Join-Path $sortie 'rapport.md') ($rap -join "`r`n")
Write-Host ('Termine : ' + $nTours + ' tour(s), cout ' + $synth.cout_total_usd + ' USD, arret : ' + $(if ($arret) { $arret } else { 'aucun' }) + '. Sorties : ' + $sortie)
$termine = $true
} finally {
    # OUT-3 : sortie anormale (Ctrl+C, erreur du script) : synthese marquee interrompu, journal, et verrous TOUJOURS liberes. Un arret force du processus (fenetre fermee) n'execute pas ce bloc : la synthese en_cours du dernier tour reste.
    if (-not $termine) {
        try { Ajouter-Journal $journal ('fin arret=interrompu tours=' + $nTours + ' cout=' + [Math]::Round($coutTotal, 6)); [void](Sauver-Synthese -Arret 'interrompu') } catch { }
    }
    Liberer-Verrou -Verrou $verrou
}
# Marqueur explicite de fin : l'agent le remonte a ZEUS (Kris veut voir les resultats et decider d'un renouvellement).
if ($alerte) { Write-Host (Format-MarqueurAlerte -Alerte $alerte) }
if ($arret -and $arret -ne 'max_tours') { exit 2 }
exit 0
