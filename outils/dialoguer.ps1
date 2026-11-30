<#
.SYNOPSIS
  Dialogue libre de Kris avec le conducteur v0.4.1 en recette, via le webhook de campagne CAMP-DIALOGUE-KRIS.
  Mission S2-CAMPAGNES. PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  - Saisir un message par ligne. Commandes : /fin (quitter), /profil <eteint|demo|demo_selection> (change le profil de
    drapeaux ; le profil par defaut vient du fichier de campagne), /nouvelle (nouvelle session), /cout (cumul).
  - Jeton lu dans -FichierJeton (hors depot), jamais affiche ni journalise. Seule URL appelee : -Webhook.
  - Sortie (hors depot) : <RacineSorties>\CAMP-DIALOGUE-KRIS\<horodatage>\ : transcript.md, tours\T<nn>.json, journal.log.
  - Plafond de la campagne (5 USD proposes) applique par le registre de la recette ; le script s'arrete aussi a
    l'enveloppe du fichier de campagne.
  - -Messages (fichier texte, une ligne = un message) : entree non interactive, utilisee par les tests.
  - -ModeTest : URL http://127.0.0.1 ou localhost seulement ; racine de sortie libre (hors depot).
#>
param(
    [Parameter(Mandatory = $true)][string]$Campagne,
    [Parameter(Mandatory = $true)][string]$Webhook,
    [Parameter(Mandatory = $true)][string]$FichierJeton,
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
if (@('eteint', 'demo', 'demo_selection') -notcontains $Profil) { throw 'REFUS : profil inconnu.' }
[void](Test-UrlWebhook -Url $Webhook -ModeTest:$ModeTest)
$jeton = Lire-Jeton -Fichier $FichierJeton
$racine = Resolve-RacineSorties -Racine $RacineSorties -ModeTest:$ModeTest
$stamp = (Get-Date).ToString('yyyyMMdd-HHmmss')
$sortie = Join-Path (Join-Path $racine $camp.campagne) $stamp
$journal = Join-Path $sortie 'journal.log'
$transcript = Join-Path $sortie 'transcript.md'
Ajouter-Journal $journal ('debut ' + $camp.campagne + ' ' + $GoRef + ' hote=' + ([Uri]$Webhook).Host)
Ecrire-Texte -Chemin $transcript ('# Dialogue ' + $camp.campagne + ' (' + $stamp + ')' + "`r`n`r`n")
$entree = $null; if ($Messages) { $entree = [System.IO.File]::ReadAllLines((Resolve-Path -LiteralPath $Messages).Path, $script:Utf8SansBom) }
$k = 0; $n = 0; $coutTotal = 0.0; $cumul = $null; $consec = 0
$etat = Nouvel-Etat -SessionId (('dlg-' + $stamp) -replace '[^A-Za-z0-9_-]', '-')
Write-Host ('Dialogue ' + $camp.campagne + ' -- profil ' + $Profil + ' -- enveloppe ' + $camp.enveloppe_usd + ' USD. /fin pour quitter.')
while ($true) {
    if ($null -ne $entree) { if ($k -ge $entree.Count) { break }; $msg = $entree[$k]; $k++ } else { $msg = Read-Host 'Vous' }
    if ($null -eq $msg) { break }
    $msg = $msg.Trim()
    if (-not $msg) { continue }
    if ($msg -eq '/fin') { break }
    if ($msg -eq '/cout') { Write-Host ('Cout de cette session : ' + [Math]::Round($coutTotal, 4) + ' USD ; cumul du registre : ' + $(if ($null -ne $cumul) { [string]$cumul } else { 'inconnu' }) + ' USD'); continue }
    if ($msg -eq '/nouvelle') { $etat = Nouvel-Etat -SessionId (('dlg-' + (Get-Date).ToString('yyyyMMdd-HHmmss')) -replace '[^A-Za-z0-9_-]', '-'); Write-Host 'Nouvelle session.'; continue }
    if ($msg -match '^/profil\s+(\S+)$') {
        if (@('eteint', 'demo', 'demo_selection') -contains $Matches[1]) { $Profil = $Matches[1]; Write-Host ('Profil : ' + $Profil) } else { Write-Host 'Profil inconnu.' }
        continue
    }
    if ($msg.StartsWith('/')) { Write-Host 'Commande inconnue.'; continue }
    $n++
    $r = Envoyer-Tour -Etat $etat -Message $msg -Profil $Profil -Campagne $camp.campagne -GoRef $GoRef -Url $Webhook -Jeton $jeton -TimeoutSec $TimeoutSec
    $rep = $r.reponse
    $texte = '(pas de reponse)'; $cout = 0.0; $note = ''
    if ($rep) {
        Ecrire-Texte -Chemin (Join-Path (Join-Path $sortie 'tours') ('T' + $n.ToString('000') + '.json')) -Texte $r.texte_brut
        $c = Get-Prop $rep 'cout'; if ($c -and $null -ne (Get-Prop $c 'total_usd')) { $cout = [double](Get-Prop $c 'total_usd'); $coutTotal += $cout }
        $reg = Get-Prop $rep 'campagne_registre'; if ($reg -and $null -ne (Get-Prop $reg 'cumul_apres_usd')) { $cumul = [double](Get-Prop $reg 'cumul_apres_usd') }
        if (Get-Prop $rep 'refus') { $note = 'REFUS : ' + (Get-Prop $rep 'refus') } elseif ((Get-Prop $rep 'ok') -eq $true) { $texte = [string](Get-Prop $rep 'texte'); $consec = 0 } else { $er = Get-Prop $rep 'erreur'; $note = 'ERREUR : ' + (Get-Prop $er 'code'); $consec++ }
    } else { $note = 'ERREUR : transport (http ' + $r.http + ')'; $consec++; Ajouter-Journal $journal ('transport http=' + $r.http + ' ' + $r.transport) }
    Write-Host ''
    Write-Host ('NILS : ' + $texte)
    if ($note) { Write-Host $note }
    Write-Host ('   [' + $r.ms + ' ms ; ' + [Math]::Round($cout, 4) + ' USD ; session ' + [Math]::Round($coutTotal, 4) + ' / ' + $camp.enveloppe_usd + ' USD]')
    [System.IO.File]::AppendAllText($transcript, ('**Kris** : ' + $msg + "`r`n`r`n" + '**NILS** : ' + $texte + $(if ($note) { ' (' + $note + ')' } else { '' }) + "`r`n`r`n"), $script:Utf8SansBom)
    Ajouter-Journal $journal ('T' + $n + ' http=' + $r.http + ' ms=' + $r.ms + ' cout=' + $cout + $(if ($note) { ' ' + $note } else { '' }))
    if ($rep -and (Get-Prop $rep 'refus')) { break }
    if ($consec -ge 2) { Write-Host 'Deux erreurs consecutives : arret.'; break }
    if ($coutTotal -ge [double]$camp.enveloppe_usd) { Write-Host 'Enveloppe atteinte : arret.'; break }
}
Ajouter-Journal $journal ('fin tours=' + $n + ' cout=' + [Math]::Round($coutTotal, 6))
Write-Host ('Fin : ' + $n + ' tour(s), ' + [Math]::Round($coutTotal, 4) + ' USD. Transcript : ' + $transcript)
exit 0
