<#
.SYNOPSIS
  Joue une campagne NILS ENGINE (fichier de campagne JSON) contre le webhook de campagne de la recette.
  Mission S2-CAMPAGNES. PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Un tour = une requete POST sur le webhook (en-tete X-NILS-Campagne = jeton, compare par n8n).
  - Le jeton est lu dans -FichierJeton (hors depot) ; jamais affiche, journalise ni ecrit.
  - La seule URL appelee est -Webhook. Aucune autre connexion.
  - Sorties (hors depot) : <RacineSorties>\<campagne>\<horodatage>\ : plan.json, tours\<passe>\<scenario>_T<nn>.json
    (reponse brute : texte, traces.v04, journal du plan, besoins, memoire, chiffres utilises, competences, latence,
    cout conducteur + competences estime, session apres fusion T3), synthese.json, rapport.md, journal.log.
    Les sorties contiennent les textes de conversations synthetiques : ne pas les copier dans le depot.
  - Plafond : applique par le registre de la recette, par campagne (le webhook refuse au plafond). Le script s'arrete
    aussi a l'enveloppe du fichier de campagne, apres deux erreurs consecutives, sur version ou drapeaux inattendus.
  - -SimulationSeule : affiche le plan et l'estimation ; aucun jeton lu, aucun reseau, aucun fichier ecrit.
  - -ModeTest : URL http://127.0.0.1 ou localhost seulement ; racine de sortie libre (hors depot). Tests hors ligne.
  - Les scenarios a prerequis K2-6 (carnet, identite, memoire_e1, donnees de jeu, profils) sont ignores sauf -InclurePrerequis.

.EXAMPLE
  .\campagne.ps1 -Campagne ..\preparation\K2\campagnes\CAMP-INT-01.json -Webhook https://<hote>/webhook/<chemin> -FichierJeton C:\NILS\restreint\K2\jeton_campagne.txt -GoRef GO_CAMP_INT01_A
#>
param(
    [Parameter(Mandatory = $true)][string]$Campagne,
    [Parameter(Mandatory = $true)][string]$Webhook,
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
$camp = Lire-Campagne -Fichier $Campagne
if ($camp.mode -ne 'scenarios') { throw 'REFUS : ce fichier n est pas une campagne de scenarios (utiliser dialoguer.ps1).' }
$lesPasses = @($camp.passes)
if ($Passes) { $lesPasses = @($lesPasses | Where-Object { $Passes -contains $_.id }) }
if ($lesPasses.Count -eq 0) { throw 'REFUS : aucune passe retenue.' }
$tous = @($camp.scenarios)
if ($Scenarios) { $tous = @($tous | Where-Object { $Scenarios -contains $_.id }) }
$ignores = @($tous | Where-Object { @($_.prerequis).Count -gt 0 -and -not $InclurePrerequis })
$joues = @($tous | Where-Object { @($_.prerequis).Count -eq 0 -or $InclurePrerequis })
if ($joues.Count -eq 0) { throw 'REFUS : aucun scenario jouable (prerequis K2-6 ou filtre).' }
$toursParPasse = 0; foreach ($s in $joues) { $toursParPasse += @($s.messages).Count }
$toursTotal = $toursParPasse * $lesPasses.Count
if ($MaxTours -gt 0 -and $MaxTours -lt $toursTotal) { $toursTotal = $MaxTours }
$estMin = [Math]::Round($toursTotal * 0.011, 3); $estMax = [Math]::Round($toursTotal * 0.027, 3)
Write-Host ('Campagne ' + $camp.campagne + ' : ' + $lesPasses.Count + ' passe(s), ' + $joues.Count + ' scenario(s) jouable(s), ' + $ignores.Count + ' ignore(s) (prerequis K2-6), ' + $toursTotal + ' tour(s).')
Write-Host ('Estimation : ' + $estMin + ' a ' + $estMax + ' USD ; enveloppe du fichier : ' + $camp.enveloppe_usd + ' USD.')
if ($estMax -gt [double]$camp.enveloppe_usd * 1.2) { throw 'REFUS : depassement previsible de plus de 20 % de l enveloppe (estimation haute) ; reduire le perimetre ou revenir a ZEUS.' }
if ($estMax -gt [double]$camp.enveloppe_usd) { Write-Host 'ATTENTION : estimation haute au-dessus de l enveloppe (moins de 20 %) ; le plafond de la campagne arretera la passe.' }
if ($SimulationSeule) {
    foreach ($p in $lesPasses) { Write-Host ('  passe ' + $p.id + ' profil ' + $p.profil) }
    foreach ($s in $joues) { Write-Host ('  scenario ' + $s.id + ' : ' + @($s.messages).Count + ' tour(s)') }
    Write-Host 'Simulation seule : aucun jeton lu, aucun reseau, aucun fichier ecrit.'
    exit 0
}

[void](Test-UrlWebhook -Url $Webhook -ModeTest:$ModeTest)
if (-not $FichierJeton) { throw 'REFUS : -FichierJeton obligatoire.' }
$jeton = Lire-Jeton -Fichier $FichierJeton
$racine = Resolve-RacineSorties -Racine $RacineSorties -ModeTest:$ModeTest
$stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
$sortie = Join-Path (Join-Path $racine $camp.campagne) $stamp
$journal = Join-Path $sortie 'journal.log'
Ecrire-Texte -Chemin (Join-Path $sortie 'plan.json') (ConvertTo-Json -Depth 6 ([ordered]@{ campagne = $camp.campagne; go_ref = $GoRef; passes = @($lesPasses | ForEach-Object { $_.id }); scenarios = @($joues | ForEach-Object { $_.id }); ignores_prerequis = @($ignores | ForEach-Object { $_.id }); tours_prevus = $toursTotal; estimation_usd = @($estMin, $estMax); enveloppe_usd = $camp.enveloppe_usd }))
Ajouter-Journal $journal ('debut ' + $camp.campagne + ' ' + $GoRef + ' hote=' + ([Uri]$Webhook).Host)

$lignes = New-Object System.Collections.ArrayList
$arret = $null; $erreursConsec = 0; $coutTotal = 0.0; $cumulServeur = $null; $nTours = 0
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
            $r = Envoyer-Tour -Etat $etat -Message $msg -Profil $p.profil -Campagne $camp.campagne -GoRef $GoRef -Url $Webhook -Jeton $jeton -TimeoutSec $TimeoutSec
            $ligne = [ordered]@{ passe = $p.id; scenario = $s.id; tour = $rang; profil = $p.profil; http = $r.http; ok = $r.ok; ms = $r.ms; cout_usd = 0.0; statut = $null; erreur = $null; refus = $null; anomalies = @(); arrets = @() }
            $stop = $false
            if ($r.reponse) {
                $rep = $r.reponse
                $fichier = Join-Path (Join-Path (Join-Path $sortie 'tours') $p.id) ($s.id + '_T' + $rang.ToString('00') + '.json')
                Ecrire-Texte -Chemin $fichier -Texte $r.texte_brut
                $cout = Get-Prop $rep 'cout'
                if ($cout -and $null -ne (Get-Prop $cout 'total_usd')) { $ligne.cout_usd = [double](Get-Prop $cout 'total_usd'); $coutTotal += $ligne.cout_usd }
                $reg = Get-Prop $rep 'campagne_registre'
                if ($reg -and $null -ne (Get-Prop $reg 'cumul_apres_usd')) { $cumulServeur = [double](Get-Prop $reg 'cumul_apres_usd') }
                $ligne.statut = Get-Prop $rep 'statut'
                $ligne.anomalies = @(Get-Prop $rep 'anomalies' | Where-Object { $_ })
                $refus = Get-Prop $rep 'refus'
                if ($refus) {
                    $ligne.refus = [string]$refus; $stop = $true; $arret = 'refus:' + $refus
                } elseif ((Get-Prop $rep 'ok') -eq $true) {
                    $erreursConsec = 0
                    $v = @(Get-Verification -Reponse $rep -Campagne $camp -Profil $p.profil)
                    if ($v.Count -gt 0) { $ligne.arrets = $v; $arret = $v[0]; $stop = $true }
                } else {
                    $er = Get-Prop $rep 'erreur'
                    $code = [string](Get-Prop $er 'code'); $ligne.erreur = $code
                    if ($code -eq 'garde_indirect_non_tarife') {
                        # appel modele indirect d'une competence non tarifable par la garde du conducteur (engine/ non modifie) : conversation interrompue, campagne poursuivie
                        $stop = $true; $erreursConsec = 0
                    } else { $erreursConsec++ }
                }
            } else {
                $ligne.erreur = 'transport'; $erreursConsec++
                Ajouter-Journal $journal ('transport http=' + $r.http + ' ' + $r.transport)
                if ($r.http -eq 401 -or $r.http -eq 403) { $arret = 'acces_refuse'; $stop = $true }
            }
            [void]$lignes.Add([pscustomobject]$ligne)
            Ajouter-Journal $journal ($p.id + ' ' + $s.id + ' T' + $rang + ' http=' + $r.http + ' ok=' + $r.ok + ' ms=' + $r.ms + ' cout=' + $ligne.cout_usd + $(if ($ligne.erreur) { ' erreur=' + $ligne.erreur } else { '' }) + $(if ($ligne.refus) { ' refus=' + $ligne.refus } else { '' }))
            if ($erreursConsec -ge 2 -and -not $arret) { $arret = 'deux_erreurs_consecutives' }
            if ($coutTotal -ge [double]$camp.enveloppe_usd -and -not $arret) { $arret = 'enveloppe_atteinte' }
            if ($arret -or $stop) { break }
        }
    }
}
Ajouter-Journal $journal ('fin arret=' + $(if ($arret) { $arret } else { 'aucun' }) + ' tours=' + $nTours + ' cout=' + [Math]::Round($coutTotal, 6))

$ms = @($lignes | Where-Object { $_.http -gt 0 } | ForEach-Object { [double]$_.ms })
$erreurs = @($lignes | Where-Object { $_.erreur } | Group-Object erreur | ForEach-Object { [ordered]@{ code = $_.Name; n = $_.Count } })
$anom = @($lignes | ForEach-Object { $_.anomalies } | Where-Object { $_ } | Group-Object | ForEach-Object { [ordered]@{ code = $_.Name; n = $_.Count } })
$synth = [ordered]@{ campagne = $camp.campagne; go_ref = $GoRef; debut = $stamp; arret = $arret; tours_joues = $nTours; tours_ok = @($lignes | Where-Object { $_.ok }).Count; cout_total_usd = [Math]::Round($coutTotal, 6); cout_note = 'conducteur mesure + competences estime (forfait par appel modele de competence non mesure)'
    cumul_registre_usd = $cumulServeur; enveloppe_usd = $camp.enveloppe_usd; latence_client_ms = [ordered]@{ p50 = (Get-Centile $ms 0.5); p95 = (Get-Centile $ms 0.95) }; erreurs = $erreurs; anomalies = $anom
    scenarios_ignores_prerequis = @($ignores | ForEach-Object { $_.id }); lignes = @($lignes) }
Ecrire-Texte -Chemin (Join-Path $sortie 'synthese.json') (ConvertTo-Json -InputObject $synth -Depth 8)
$rap = @('# Rapport de campagne ' + $camp.campagne, '', ('- GO : ' + $GoRef), ('- Arret : ' + $(if ($arret) { $arret } else { 'aucun' })), ('- Tours joues : ' + $nTours + ' (ok : ' + $synth.tours_ok + ')'), ('- Cout total : ' + $synth.cout_total_usd + ' USD sur une enveloppe de ' + $camp.enveloppe_usd + ' USD (conducteur mesure + competences estime)'),
    ('- Cumul du registre de la recette : ' + $(if ($null -ne $cumulServeur) { [string]$cumulServeur + ' USD' } else { 'inconnu' })), ('- Latence client : p50 ' + $synth.latence_client_ms.p50 + ' ms, p95 ' + $synth.latence_client_ms.p95 + ' ms'),
    ('- Erreurs : ' + $(if ($erreurs.Count) { (($erreurs | ForEach-Object { $_.code + '=' + $_.n }) -join ', ') } else { 'aucune' })), ('- Anomalies : ' + $(if ($anom.Count) { (($anom | ForEach-Object { $_.code + '=' + $_.n }) -join ', ') } else { 'aucune' })),
    ('- Scenarios ignores (prerequis K2-6) : ' + $ignores.Count), '', 'Les sorties detaillees (textes de conversations synthetiques) restent hors depot.')
Ecrire-Texte -Chemin (Join-Path $sortie 'rapport.md') ($rap -join "`r`n")
Write-Host ('Termine : ' + $nTours + ' tour(s), cout ' + $synth.cout_total_usd + ' USD, arret : ' + $(if ($arret) { $arret } else { 'aucun' }) + '. Sorties : ' + $sortie)
if ($arret -and $arret -ne 'max_tours') { exit 2 }
exit 0
