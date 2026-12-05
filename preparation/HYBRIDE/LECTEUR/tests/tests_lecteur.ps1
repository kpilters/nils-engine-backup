# tests_lecteur.ps1 -- epreuves hors ligne du lecteur S1 (LX-1 a LX-10, LX-12 a LX-16, LX-18) sur donnees inventees, racine fictive, cle fictive. Fichier ASCII.
# Usage : tests_lecteur.ps1 -Temp <dossier sous le dossier temporaire local du compte, hors depot, sous devos_lec>. N'ouvre aucune connexion ; ne lance jamais le mode reel.
# Cree sous -Temp un repertoire de passage neuf a nom aleatoire (fichiers de cle a contenu invente, D-376) et le detruit en fin de passage.
# LX-18 (garde de racine de test, SEC-LEC-C5) cree une jonction entre deux dossiers du repertoire de passage et la retire, sans recursion, avant la destruction.
# Aucun passage avant l'accord de Kris et la confirmation de QUALYS prevus par SEC-LEC-C5_avis.md, paragraphes 3 et 4.
param([Parameter(Mandatory = $true)][string]$Temp, [switch]$Details)
Set-PSDebug -Off
$ErrorActionPreference = 'Stop'
$PSDefaultParameterValues = @{}
$env:LEC_SIM_SCENARIO = $null

$dossierLecteur = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$fEntree = Join-Path $dossierLecteur 'lire_executions_s1.ps1'
$fCommun = Join-Path $dossierLecteur 'lire_executions_s1_commun.ps1'
$fProfil = Join-Path $dossierLecteur 'profil_s1.json'
$fModule = [System.IO.Path]::GetFullPath((Join-Path $dossierLecteur '..\..\..\outils\n8n_acces_commun.ps1'))
$fAcces = [System.IO.Path]::GetFullPath((Join-Path $dossierLecteur '..\..\..\outils\n8n_acces.ps1'))
$fSim = Join-Path $PSScriptRoot 'simulateur_transport.ps1'
$utf8 = New-Object System.Text.UTF8Encoding($false)

. $fCommun
. $fModule
. $fSim
# Garde reseau en processus : tout appel au transport reel est compte et echoue.
$global:LecReseau = 0
function Invoke-N8nTransportReel { param($Req) $global:LecReseau++; throw 'reseau interdit en test' }

$plein = [System.IO.Path]::GetFullPath($Temp)
if ($plein -notmatch 'devos_lec|qualys|security') { throw 'dossier temporaire inattendu' }
if (Test-N8nSousDossier -Chemin $plein -Dossier $script:DepotRacine) { throw 'dossier temporaire dans le depot' }
if (Test-N8nSousDossier -Chemin $plein -Dossier 'C:\NILS\restreint') { throw 'dossier temporaire dans le dossier restreint' }
# Le lecteur n'admet en test que des racines sous le dossier temporaire local du compte (base jamais tiree de TEMP).
$baseTemp = [System.IO.Path]::GetFullPath([System.Environment]::GetFolderPath('LocalApplicationData') + '\Temp').TrimEnd('\') + '\'
if (-not ($plein.TrimEnd('\') + '\').StartsWith($baseTemp, [System.StringComparison]::OrdinalIgnoreCase)) { throw 'dossier temporaire hors du dossier temporaire local du compte (a donner en forme longue)' }
$bac = Join-Path $plein ('run_' + [guid]::NewGuid().ToString('N'))
if ([System.IO.Directory]::Exists($bac) -or [System.IO.File]::Exists($bac)) { throw 'racine de passage deja presente' }
[void][System.IO.Directory]::CreateDirectory($bac)
$bacDetruit = $false
$jonction = $null
# Tout le passage est sous try : le finally detruit $bac, seul repertoire de passage cree ici, y compris sur erreur.
try {

$profilT = [System.IO.File]::ReadAllText($fProfil, $utf8) | ConvertFrom-Json
$PB = $profilT.banc.noeuds
$PC = $profilT.candidat.noeuds
$formes = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'jeux\formes_x3.json'), $utf8) | ConvertFrom-Json
$empreinteAvant = @((Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($fModule))), (Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($fAcces))))
$CLE = 'CLE-FICTIVE-0123456789abcdefXY'
$GO = 'GO-FICTIF-D-OUT-1'
$CAMP = 'CAMP-BANC-S1-20261203'
$VER = 'nils.s1.banc@1'
$T0 = [DateTime]::SpecifyKind([DateTime]'2026-12-10T10:00:00', 'Utc')

$script:res = [ordered]@{}
$script:echecs = New-Object System.Collections.ArrayList
$script:violations = 0
function Verif {
    param([string]$Id, $Cond, [string]$Libelle)
    if (-not $script:res.Contains($Id)) { $script:res[$Id] = @(0, 0) }
    if (($Cond -is [bool]) -and $Cond) { $script:res[$Id][0]++; if ($Details) { Write-Output ('ok    ' + $Id + ' ' + $Libelle) | Out-Host } }
    else { $script:res[$Id][1]++; [void]$script:echecs.Add($Id + ' : ' + $Libelle) }
}
function J { param($V) return (ConvertTo-Json -InputObject $V -Compress -Depth 20) }
function Egal { param($A, $B) return ((J $A) -ceq (J $B)) }
function D { param([int]$S, [int]$Ms = 0) return $T0.AddSeconds($S).AddMilliseconds($Ms).ToString('yyyy-MM-ddTHH:mm:ss.fffZ', [System.Globalization.CultureInfo]::InvariantCulture) }

# ---------------------------------------------------------------- fabrique de donnees inventees
function P {
    param($Json, $Meta, $Err, [switch]$SansItem)
    if ($SansItem) { $main = @(, @()) } else { $main = @(, @([ordered]@{ json = $Json })) }
    $p = [ordered]@{ startTime = 1; executionStatus = 'success'; data = [ordered]@{ main = $main } }
    if ($null -ne $Meta) { $p['metadata'] = $Meta }
    if ($null -ne $Err) { $p['error'] = $Err; $p['executionStatus'] = 'error' }
    return $p
}
function Meta { param([string]$Id, [string]$Wf) return [ordered]@{ subExecution = [ordered]@{ executionId = $Id; workflowId = $Wf } } }
function Detail {
    param([string]$Id, [string]$Wf, [string]$Statut, [int]$Debut, [int]$Fin, $RunData, $Dernier, $Erreur, [string]$Mode = 'webhook')
    $rd = [ordered]@{ runData = $RunData; lastNodeExecuted = $Dernier }
    if ($null -ne $Erreur) { $rd['error'] = $Erreur }
    return [ordered]@{ id = $Id; workflowId = $Wf; status = $Statut; mode = $Mode; startedAt = (D $Debut); stoppedAt = (D $Fin); data = [ordered]@{ resultData = $rd } }
}
function Usage { param($E = 1200, $S = 340, $Lu = 100, $Ecrit = 50) return [ordered]@{ input_tokens = $E; output_tokens = $S; input_tokens_details = [ordered]@{ cached_tokens = $Lu; cache_write_tokens = $Ecrit } } }
function Redaction { param($Usage = (Usage), [string]$Modele = 'gpt-6.2-sol') return [ordered]@{ model = $Modele; error = $null; usage = $Usage; output = @() } }

function New-Monde {
    return @{
        Banc = (New-Object System.Collections.ArrayList); Cand = (New-Object System.Collections.ArrayList); Appels = (New-Object System.Collections.ArrayList); Envois = (New-Object System.Collections.ArrayList)
        Liste = [ordered]@{
            go_ref = $GO; campagne = $CAMP; version_banc = $VER
            workflows = [ordered]@{ banc = 'WBANC1'; candidat = 'WCAND1'; appels = 'WAPPELS1' }
            borne_basse = '2026-12-09T00:00:00Z'; marge_s = 60
            fenetres = @(([ordered]@{ nom = 'constat'; debut = (D -7200); fin = (D -3600) }), ([ordered]@{ nom = 'campagne'; debut = (D 0); fin = (D 36000) }))
        }
        N = 0
    }
}
function Add-Envoi { param($M, [string]$Id, [int]$Passe, [int]$S, [string]$Nature = 'campagne', [string]$Fenetre = 'campagne') [void]$M.Envois.Add([ordered]@{ rang = ($M.Envois.Count + 1); fenetre = $Fenetre; id = $Id; passe = $Passe; emis_a = (D $S); nature = $Nature }) }

function Add-Tour {
    # Un tour complet : banc, candidat, "Appels". $Forme : jeu F0..F7.
    param($M, [string]$Id, [int]$Passe = 1, [int]$S = 100, [string]$Forme = 'F1', [switch]$SansEnvoi, [switch]$SansReference, [string]$Nature = 'campagne')
    $M.N++
    $b = [string](1000 + $M.N); $c = [string](20000 + $M.N); $a = [string](30000 + $M.N)
    $f = $formes.$Forme
    if ($f.aucun_item) { $pa = P $null (Meta $a 'WAPPELS1') $null -SansItem } else { $pa = P $f.appels_json (Meta $a 'WAPPELS1') $null }
    $final = [ordered]@{ v = 1; statut = 'ok'; delta = @($f.delta); reponse_fanzone = [ordered]@{ reponse = 'texte invente'; passages_utilises = @($f.passages_utilises) }
        traces = [ordered]@{ besoins = @([ordered]@{ capacite = 'eos.consulter'; justification = 'x' }); identite = [ordered]@{ mode = 'aucune'; data_autorisee = $false } } }
    $rc = [ordered]@{}
    $rc[$PC[0]] = @(P ([ordered]@{ message = 'invente' }))
    $rc['Comprendre et s' + [char]0xE9 + 'lectionner'] = @(P ([ordered]@{ appels = @([ordered]@{ capacite = 'eos.consulter' }) }))
    $rc[$profilT.candidat.noeuds_appels[0]] = @($pa)
    $rc[$profilT.candidat.noeuds_modele[0]] = @(P (Redaction))
    $rc[$profilT.candidat.temoins_apres_modele[0].temoin] = @(P ([ordered]@{ type = 'message' }))
    $rc[$profilT.candidat.complement] = @(P ([ordered]@{ complement = [ordered]@{ accepte = $false } }))
    $rc['Sortie'] = @(P $final)
    $rc[$profilT.candidat.sorties_finales[0]] = @(P $final)
    $cand = Detail $c 'WCAND1' 'success' ($S + 2) ($S + 18) $rc $profilT.candidat.sorties_finales[0] $null 'integrated'
    if ($f.appels_en_erreur) { $ra = Detail $a 'WAPPELS1' 'error' ($S + 3) ($S + 5) ([ordered]@{ 'noeud inconnu' = @() }) 'noeud inconnu' ([ordered]@{ message = 'erreur inventee' }) 'integrated' }
    else { $ra = Detail $a 'WAPPELS1' 'success' ($S + 3) ($S + 5) ([ordered]@{ 'noeud inconnu' = @() }) 'noeud inconnu' $null 'integrated' }
    $rb = [ordered]@{}
    $rb[$PB[0]] = @(P ([ordered]@{ headers = [ordered]@{ host = 'x' }; body = [ordered]@{} }))
    $rb[$PB[1]] = @(P ([ordered]@{ go_ref = $GO }))
    $rb[$PB[2]] = @(P ([ordered]@{ ok = $true; campagne = $CAMP; id = $Id; passe = $Passe; appel = [ordered]@{ v = 1 }; t0 = 1 }))
    $rb[$PB[3]] = @(P ([ordered]@{ ok = $true }))
    $rb[$PB[4]] = @(P ([ordered]@{ v = 1 }))
    $meta = $null; if (-not $SansReference) { $meta = Meta $c 'WCAND1' }
    $rb[$PB[5]] = @(P ([ordered]@{ statut = 'ok' }) $meta)
    $rb[$PB[6]] = @(P ([ordered]@{ ok = $true; version = $VER; campagne = $CAMP; id = $Id; passe = $Passe; sortie = [ordered]@{ statut = 'ok' }; erreur = $null }))
    $rb[$PB[7]] = @(P ([ordered]@{ ok = $true }))
    $banc = Detail $b 'WBANC1' 'success' $S ($S + 20) $rb $PB[7] $null
    [void]$M.Banc.Add($banc); [void]$M.Cand.Add($cand); [void]$M.Appels.Add($ra)
    if (-not $SansEnvoi) { Add-Envoi $M $Id $Passe ($S - 1) $Nature }
    return @{ Banc = $banc; Cand = $cand; Appels = $ra }
}

function Add-RefusBanc {
    param($M, [int]$S, [switch]$SansEnvoi, [string]$Id = 'CAS-REFUS')
    $M.N++
    $rb = [ordered]@{}
    $rb[$PB[0]] = @(P ([ordered]@{ body = [ordered]@{} }))
    $rb[$PB[1]] = @(P ([ordered]@{ go_ref = $GO }))
    $rb[$PB[2]] = @(P ([ordered]@{ ok = $false; refus = 'compteur_cout'; t0 = 1 }))
    $rb[$PB[3]] = @(P ([ordered]@{ ok = $false }))
    $rb[$PB[8]] = @(P ([ordered]@{ ok = $false }))
    $banc = Detail ([string](1000 + $M.N)) 'WBANC1' 'success' $S ($S + 1) $rb $PB[8] $null
    [void]$M.Banc.Add($banc)
    if (-not $SansEnvoi) { Add-Envoi $M $Id 1 ($S - 1) 'constat' }
    return @{ Banc = $banc }
}

function Add-RefusProvoque {
    # Refus budgetaire du candidat avant tout appel au modele.
    param($M, [int]$S, [string]$Id = 'CONSTAT-REFUS', $Texte = 'GARDE_BUDGET : invente - aucun appel payant lance [line 5]')
    $t = Add-Tour $M $Id 1 $S 'F1' -Nature 'refus_provoque'
    $nGarde = $PC | Where-Object { $_ -like 'Garde budget (r*daction)' }
    $rc = [ordered]@{}
    foreach ($k in @($PC[0], ('Comprendre et s' + [char]0xE9 + 'lectionner'), $profilT.candidat.noeuds_appels[0])) { $rc[$k] = $t.Cand.data.resultData.runData[$k] }
    $err = [ordered]@{ message = $Texte; node = [ordered]@{ name = $nGarde } }
    $rc[$nGarde] = @(P $null $null ([ordered]@{ message = $Texte }) -SansItem)
    $t.Cand.status = 'error'
    $t.Cand.data = [ordered]@{ resultData = [ordered]@{ runData = $rc; lastNodeExecuted = $nGarde; error = $err } }
    $rb = $t.Banc.data.resultData.runData
    $rb[$PB[5]] = @(P ([ordered]@{ error = [ordered]@{ message = $Texte } }) (Meta $t.Cand.id 'WCAND1'))
    $rb[$PB[6]] = @(P ([ordered]@{ ok = $true; version = $VER; campagne = $CAMP; id = $Id; passe = 1; sortie = $null; erreur = 'garde_budget_refus' }))
    return $t
}

function Resume { param($X) return [ordered]@{ id = $X.id; workflowId = $X.workflowId; status = $X.status; mode = $X.mode; startedAt = $X.startedAt; stoppedAt = $X.stoppedAt } }
function Rep { param($Objet, [int]$Statut = 200) return @{ statut = $Statut; corps = (ConvertTo-Json -InputObject $Objet -Compress -Depth 40) } }
function Chemin-Liste { param([string]$Wf, [string]$Curseur) $c = '/executions?workflowId=' + $Wf + '&limit=250&includeData=false'; if ($Curseur) { $c += '&cursor=' + $Curseur }; return $c }
function Chemin-Detail { param($Id) return ('/executions/' + $Id + '?includeData=true') }

function Get-Routes {
    param($M, [int]$TaillePage = 250, [int]$Graine = 7)
    $routes = New-Object System.Collections.Hashtable ([System.StringComparer]::Ordinal)
    $hasard = New-Object System.Random($Graine)
    foreach ($paire in @(@('WBANC1', $M.Banc), @('WCAND1', $M.Cand))) {
        $wf = $paire[0]
        $tous = @($paire[1] | Sort-Object { $hasard.Next() })
        $n = $tous.Count; $page = 0; $i = 0
        do {
            $lot = @()
            if ($n -gt 0) { $lot = @($tous[$i..([Math]::Min($i + $TaillePage, $n) - 1)] | ForEach-Object { Resume $_ }) }
            $i += $TaillePage
            $suivant = $null; if ($i -lt $n) { $suivant = 'c' + ($page + 1) }
            $cur = $null; if ($page -gt 0) { $cur = 'c' + $page }
            $routes[(Chemin-Liste $wf $cur)] = Rep ([ordered]@{ data = $lot; nextCursor = $suivant })
            $page++
        } while ($i -lt $n)
        foreach ($s in @('running', 'waiting')) {
            $lot = @($tous | Where-Object { $_.status -eq $s } | ForEach-Object { Resume $_ })
            $routes[((Chemin-Liste $wf '') + '&status=' + $s)] = Rep ([ordered]@{ data = $lot; nextCursor = $null })
        }
    }
    foreach ($x in @($M.Banc) + @($M.Cand) + @($M.Appels)) { $routes[(Chemin-Detail $x.id)] = Rep $x }
    return $routes
}

$script:nRun = 0
function New-Racine {
    $script:nRun++
    $r = Join-Path $bac ('r' + $script:nRun)
    if ([System.IO.Directory]::Exists($r) -or [System.IO.File]::Exists($r)) { throw 'racine d epreuve deja presente' }
    [void][System.IO.Directory]::CreateDirectory($r)
    [System.IO.File]::WriteAllText((Join-Path $r 'cle_api.txt'), $CLE, $utf8)
    [System.IO.File]::WriteAllText((Join-Path $r 'url_base.txt'), 'https://fictif.invalid', $utf8)
    return $r
}
function Ecrire-Entrees {
    param($M, [string]$Racine, $ListeTexte, $EnvoisTexte)
    $fl = Join-Path $Racine 'liste.json'; $fe = Join-Path $Racine 'envois.json'
    if ($null -eq $ListeTexte) { $ListeTexte = ConvertTo-Json -InputObject $M.Liste -Depth 10 }
    if ($null -eq $EnvoisTexte) { $EnvoisTexte = ConvertTo-Json -InputObject ([ordered]@{ campagne = $CAMP; envois = @($M.Envois.ToArray()) }) -Depth 10 }
    [System.IO.File]::WriteAllText($fl, $ListeTexte, $utf8)
    [System.IO.File]::WriteAllText($fe, $EnvoisTexte, $utf8)
    return @{ Liste = $fl; Envois = $fe; Sha = (Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($fl))) }
}

function Lancer {
    param($M, [string]$Operation = 'fenetre', [string]$Fenetre = 'campagne', [string]$Rang, $Routes, $Surcharge = @{}, [string]$Profil = $fProfil, $ListeTexte, $EnvoisTexte, [string]$Racine)
    if (-not $Racine) { $Racine = New-Racine }
    $in = Ecrire-Entrees $M $Racine $ListeTexte $EnvoisTexte
    if ($null -eq $Routes) { $Routes = Get-Routes $M }
    $t = New-LecSimTransport -Routes $Routes
    $p = @{ Agent = 'QUALYS'; Operation = $Operation; Liste = $in.Liste; ListeSha256 = $in.Sha; Envois = $in.Envois; DossierSortie = (Join-Path $Racine 'sortie'); ModeTest = $true; RacineTest = $Racine; Transport = $t
        FichierEntree = $fEntree; FichierCommun = $fCommun; FichierModule = $fModule; FichierProfil = $Profil }
    if ($Operation -eq 'fenetre') { $p['Fenetre'] = $Fenetre } else { $p['Rang'] = $Rang }
    foreach ($k in $Surcharge.Keys) { $p[$k] = $Surcharge[$k] }
    $r = Invoke-LecLecture @p
    $json = $null; $texte = $null
    $l = @($r.Lignes | Where-Object { $_ -like 'empreinte de la sortie*' })
    if ($l.Count -eq 1) {
        $sha = ($l[0] -split ': ')[1]
        $f = Join-Path $p.DossierSortie ('lecture_' + $p.Operation + '_' + $sha.Substring(0, 16) + '.json')
        $texte = [System.IO.File]::ReadAllText($f, $utf8)
        $json = $texte | ConvertFrom-Json
    }
    $script:violations += $global:LecSim.Violations.Count
    return @{ Code = $r.Code; Lignes = ($r.Lignes -join "`n"); Json = $json; Texte = $texte; Requetes = $r.Requetes; Chemins = @($global:LecSim.Chemins); Violations = $global:LecSim.Violations.Count; Racine = $Racine }
}

# ================================================================ LX-4 : pagination
foreach ($n in @(0, 1, 250, 251, 600)) {
    $m = New-Monde
    for ($i = 0; $i -lt $n; $i++) { [void](Add-RefusBanc $m (10 + 50 * $i)) }
    $r = Lancer $m
    $pages = [Math]::Max(1, [Math]::Ceiling($n / 250))
    Verif 'LX-4' ($r.Json.comptes.banc_listees -eq $n -and $r.Json.comptes.banc_dans_fenetre -eq $n) ($n.ToString() + ' executions listees et lues')
    Verif 'LX-4' (@($r.Chemins | Where-Object { $_ -clike '*workflowId=WBANC1&*' -and $_ -cnotlike '*status=*' }).Count -eq $pages) ($n.ToString() + ' : ' + $pages + ' page(s) demandee(s)')
    $att = 'egal_en_nombre'; if ($n -eq 0) { $att = 'sans_ecart' }
    Verif 'LX-4' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq $att -and $r.Json.verdicts.complet -eq $true) ($n.ToString() + ' : recoupement ' + $att)
}
$m = New-Monde
for ($i = 0; $i -lt 120; $i++) { [void](Add-Tour $m ('CAS-' + $i) 1 (100 + 200 * $i) 'F1') }
for ($i = 0; $i -lt 12; $i++) { [void](Add-RefusBanc $m (30000 + 120 * $i)) }
$r = Lancer $m -Routes (Get-Routes $m 17 99)
Verif 'LX-4' ($r.Json.comptes.envois_inscrits -eq 132 -and $r.Json.comptes.envois_apparies -eq 120 -and $r.Json.comptes.envois_apparies_en_nombre -eq 12) '132 envois et constats apparies (120 par couple, 12 en nombre), pages desordonnees'
Verif 'LX-4' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq 'egal_en_nombre' -and $r.Json.comptes.candidat_rattachees -eq 120 -and $r.Json.comptes.candidat_non_rattachees -eq 0) '120 candidats rattaches par reference'
# troncatures
$m = New-Monde; for ($i = 0; $i -lt 25; $i++) { [void](Add-RefusBanc $m (10 + 50 * $i)) }
$r = Lancer $m -Routes (Get-Routes $m 1)
Verif 'LX-4' ($r.Code -eq 3 -and $r.Json.verdicts.troncature -eq $true -and $r.Json.verdicts.recoupement -ceq 'non_etabli' -and (@($r.Json.verdicts.manques) -ccontains 'troncature:pages')) 'plus de 20 pages : troncature'
Verif 'LX-4' (@($r.Chemins | Where-Object { $_ -clike '*workflowId=WBANC1&*' -and $_ -cnotlike '*status=*' }).Count -eq 20) 'aucune 21e page'
$m = New-Monde; [void](Add-RefusBanc $m 10); [void](Add-RefusBanc $m 60)
$rt = Get-Routes $m 1; $rt[(Chemin-Liste 'WBANC1' 'c1')] = Rep ([ordered]@{ data = @(Resume $m.Banc[1]); nextCursor = 'c1' })
$r = Lancer $m -Routes $rt
Verif 'LX-4' ($r.Code -eq 3 -and (@($r.Json.verdicts.manques) -ccontains 'troncature:curseur_repete') -and $r.Json.verdicts.recoupement -ceq 'non_etabli') 'curseur repete'
$m = New-Monde; [void](Add-RefusBanc $m 10)
$rt = Get-Routes $m; $rt[(Chemin-Liste 'WBANC1' '')] = Rep ([ordered]@{ data = @((Resume $m.Banc[0]), (Resume $m.Banc[0])); nextCursor = $null })
$r = Lancer $m -Routes $rt
Verif 'LX-4' ($r.Code -eq 3 -and (@($r.Json.verdicts.manques) -ccontains 'troncature:doublon') -and $r.Json.verdicts.troncature -eq $true) 'doublon d identifiant'

# ================================================================ LX-5 : recoupement
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); [void](Add-Tour $m 'CAS-1' 2 200)
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq 'sans_ecart' -and $r.Json.verdicts.complet -eq $true) 'sans_ecart'
Verif 'LX-5' (Egal @($r.Json.executions | ForEach-Object { $_.banc.rang }) @(1, 2)) 'rangs apparies'
$r = Lancer $m -Fenetre 'toutes'
Verif 'LX-5' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq 'sans_ecart') 'fenetre toutes'
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); [void](Add-RefusBanc $m 300)
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq 'egal_en_nombre' -and $r.Json.executions[1].banc.id -ceq 'non_etabli' -and $r.Json.executions[1].banc.appariement -ceq 'par_nombre' -and $r.Json.executions[1].banc.code_refus -ceq 'compteur_cout') 'egal_en_nombre : refus du banc'
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); [void](Add-Tour $m 'CAS-2' 1 200 -SansEnvoi)
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'ecart' -and $r.Json.comptes.executions_sans_envoi -eq 1 -and $r.Json.executions[1].banc.id -ceq 'id_non_inscrit') 'une execution en trop'
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); Add-Envoi $m 'CAS-2' 1 200
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'ecart' -and $r.Json.comptes.envois_sans_execution -eq 1 -and (Egal @($r.Json.envois_sans_execution_rangs) @(2))) 'un envoi en trop'
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); [void](Add-RefusBanc $m 50000 -SansEnvoi)
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'ecart' -and $r.Json.comptes.banc_hors_fenetre -eq 1) 'execution hors fenetre'
foreach ($cas in @(@(36060, 0, 1, 'fin + marge : dedans'), @(36060, 1, 0, 'fin + marge + 1 ms : hors'), @(-60, 0, 1, 'debut - marge : dedans'), @(-61, 999, 0, 'debut - marge - 1 ms : hors'))) {
    $m = New-Monde; $x = Add-RefusBanc $m 0
    $x.Banc.startedAt = D $cas[0] $cas[1]; $x.Banc.stoppedAt = D ($cas[0] + 1)
    $r = Lancer $m
    Verif 'LX-5' ($r.Json.comptes.banc_dans_fenetre -eq $cas[2] -and $r.Json.comptes.banc_hors_fenetre -eq (1 - $cas[2])) $cas[3]
}
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); $t = Add-Tour $m 'CAS-2' 1 200
$t.Banc.status = 'running'; $t.Banc.stoppedAt = $null
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'non_etabli' -and $r.Json.comptes.banc_en_cours -eq 1) 'une execution du banc en cours'
Verif 'LX-5' (@($r.Chemins | Where-Object { $_ -ceq (Chemin-Detail $t.Banc.id) }).Count -eq 0) 'fenetre : aucun detail lu pour l execution en cours'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $t.Cand.status = 'waiting'; $t.Cand.stoppedAt = $null
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'non_etabli' -and $r.Json.comptes.candidat_en_cours -eq 1) 'candidat en attente'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $intrus = Detail '29999' 'WCAND1' 'success' 500 510 ([ordered]@{}) $null $null 'integrated'; [void]$m.Cand.Add($intrus)
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'ecart' -and $r.Json.comptes.candidat_non_rattachees -eq 1) 'candidat non rattache dans la fenetre'
Verif 'LX-5' (@($r.Chemins | Where-Object { $_ -ceq (Chemin-Detail '29999') }).Count -eq 0) 'aucun detail d un candidat non rattache'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100 -SansReference
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 0 -and $r.Json.executions[0].candidat.rattachement -ceq 'temporel') 'repli temporel marque'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100 -SansReference; [void]$m.Cand.Add((Detail '29998' 'WCAND1' 'success' 105 110 ([ordered]@{}) $null $null 'integrated'))
$r = Lancer $m
Verif 'LX-5' ($r.Json.executions[0].candidat.rattachement -ceq 'non_rattachee' -and $r.Code -eq 3 -and @($r.Chemins | Where-Object { $_ -clike '/executions/2*' }).Count -eq 0) 'deux candidats dans l intervalle : non rattache, aucun detail'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100 -SansReference; $t2 = Add-Tour $m 'CAS-2' 1 101 -SansReference; $t2.Cand.startedAt = D 500; $t2.Cand.stoppedAt = D 501
$r = Lancer $m
Verif 'LX-5' (@($r.Json.executions | Where-Object { $_.candidat.rattachement -ceq 'temporel' }).Count -eq 0) 'candidat dans deux intervalles du banc : non rattache'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $t.Banc.data.resultData.runData[$PB[5]][0].metadata.subExecution.executionId = '29997'
$r = Lancer $m
Verif 'LX-5' ($r.Json.executions[0].candidat.rattachement -ceq 'non_rattachee' -and @($r.Chemins | Where-Object { $_ -clike '*29997*' }).Count -eq 0) 'reference hors liste : ni repli ni lecture'
$m = New-Monde; [void](Add-RefusProvoque $m 100)
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq 'sans_ecart') 'refus provoque : nature concordante'
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100 -Nature 'refus_provoque')
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'ecart' -and (@($r.Json.verdicts.manques) -ccontains 'nature_differente')) 'nature differente'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $rt = Get-Routes $m; $x = Resume $t.Banc; $t.Banc.data = $null; $rt[(Chemin-Detail $t.Banc.id)] = Rep $t.Banc
$r = Lancer $m -Routes $rt
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'non_etabli' -and $r.Json.executions[0].execution.lisible -eq $false) 'execution non lisible isolee'
$m = New-Monde; $x = Add-RefusBanc $m 100; $x.Banc.startedAt = 'hier'
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'non_etabli') 'forme illisible (debut)'

$m = New-Monde; $x = Add-RefusBanc $m 100; $x.Banc.data.resultData.runData.Remove($PB[2])
$r = Lancer $m
Verif 'LX-5' ($r.Code -eq 3 -and $r.Json.verdicts.recoupement -ceq 'non_etabli' -and (@($r.Json.verdicts.manques) -ccontains 'profil_noeud_absent:banc:3')) 'noeud de garde absent d une execution reussie : nomme par son rang'

# tour
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); [void](Add-Tour $m 'CAS-2' 1 200); [void](Add-RefusBanc $m 400)
$r = Lancer $m -Operation 'tour' -Rang '2'
Verif 'LX-5' ($r.Code -eq 0 -and @($r.Json.executions).Count -eq 1 -and $r.Json.executions[0].banc.rang -eq 2 -and $r.Json.executions[0].banc.appariement -ceq 'par_id' -and $null -eq $r.Json.verdicts.recoupement) 'tour par (id, passe)'
$r = Lancer $m -Operation 'tour' -Rang '3'
Verif 'LX-5' ($r.Code -eq 0 -and $r.Json.executions[0].banc.appariement -ceq 'par_intervalle') 'tour par intervalle (refus du banc)'
Add-Envoi $m 'CAS-9' 1 900
$r = Lancer $m -Operation 'tour' -Rang '4'
Verif 'LX-5' ($r.Code -eq 3 -and (@($r.Json.verdicts.manques) -ccontains 'tour_non_etabli') -and @($r.Json.executions).Count -eq 0) 'tour : zero execution'
$m = New-Monde; Add-Envoi $m 'CAS-9' 1 99; [void](Add-RefusBanc $m 100 -SansEnvoi); [void](Add-RefusBanc $m 110 -SansEnvoi)
$r = Lancer $m -Operation 'tour' -Rang '1'
Verif 'LX-5' ($r.Code -eq 3 -and (@($r.Json.verdicts.manques) -ccontains 'tour_non_etabli')) 'tour : deux executions illisibles'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100
$rt = Get-Routes $m; $fini = Rep $t.Cand; $t.Cand.status = 'running'; $t.Cand.stoppedAt = $null
$rt[(Chemin-Detail $t.Cand.id)] = @((Rep $t.Cand), $fini)
$r = Lancer $m -Operation 'tour' -Rang '1' -Routes $rt
Verif 'LX-5' ($r.Code -eq 0 -and @($r.Chemins | Where-Object { $_ -ceq (Chemin-Detail $t.Cand.id) }).Count -eq 2 -and $r.Json.executions[0].candidat.statut_tour -ceq 'ok') 'tour : attente puis fin (2 lectures)'
$rt = Get-Routes $m
$r = Lancer $m -Operation 'tour' -Rang '1' -Routes $rt
Verif 'LX-5' ($r.Code -eq 3 -and @($r.Chemins | Where-Object { $_ -ceq (Chemin-Detail $t.Cand.id) }).Count -eq 3 -and $r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli' -and (@($r.Json.verdicts.manques) -ccontains 'execution_en_cours')) 'tour : toujours en cours, 3 lectures au plus'

# ================================================================ LX-6 : jetons
function Jetons-De { param($Usage, [string]$Modele = 'gpt-6.2-sol') $m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]] = @(P (Redaction $Usage $Modele)); return (Lancer $m) }
$r = Jetons-De (Usage)
$a = $r.Json.executions[0].candidat.appels_modele[0]
Verif 'LX-6' ($r.Code -eq 0 -and $a.jetons_entree_cache_inclus -eq 1200 -and $a.jetons_sortie -eq 340 -and $a.jetons_cache_lu -eq 100 -and $a.jetons_cache_ecrit -eq 50 -and $a.modele_attendu -eq $true) 'jetons presents'
$r = Jetons-De (Usage 10 0 0 0)
Verif 'LX-6' ($r.Code -eq 0 -and $r.Json.executions[0].candidat.appels_modele[0].jetons_cache_lu -is [int] -and $r.Json.executions[0].candidat.appels_modele[0].jetons_sortie -eq 0) 'zero reellement lu rendu 0'
$r = Jetons-De $null
$a = $r.Json.executions[0].candidat.appels_modele[0]
Verif 'LX-6' ($r.Code -eq 3 -and $a.jetons_entree_cache_inclus -ceq 'non_mesure' -and $a.jetons_sortie -ceq 'non_mesure' -and $a.jetons_cache_lu -ceq 'non_mesure' -and $a.jetons_cache_ecrit -ceq 'non_mesure') 'jetons absents : non_mesure'
$r = Jetons-De ([ordered]@{ input_tokens = 12 })
$a = $r.Json.executions[0].candidat.appels_modele[0]
Verif 'LX-6' ($r.Code -eq 3 -and $a.jetons_entree_cache_inclus -eq 12 -and $a.jetons_sortie -ceq 'non_mesure' -and $a.jetons_cache_ecrit -ceq 'non_mesure') 'jetons partiels'
$r = Jetons-De ([ordered]@{ input_tokens = '12'; output_tokens = -1; input_tokens_details = [ordered]@{ cached_tokens = 1.5; cache_write_tokens = $true } })
$a = $r.Json.executions[0].candidat.appels_modele[0]
Verif 'LX-6' ($r.Code -eq 3 -and $null -eq $a.jetons_entree_cache_inclus -and $null -eq $a.jetons_sortie -and $null -eq $a.jetons_cache_lu -and $null -eq $a.jetons_cache_ecrit -and (@($r.Json.verdicts.manques) -ccontains 'forme_inattendue:jetons_sortie')) 'jetons non numeriques, negatif, decimal, booleen : null'
$r = Jetons-De ([ordered]@{ input_tokens = 5; output_tokens = 6; cache_write_tokens = 7; input_tokens_details = [ordered]@{ cached_tokens = 1 } })
Verif 'LX-6' ($r.Json.executions[0].candidat.appels_modele[0].jetons_cache_ecrit -eq 7) 'cache ecrit au second chemin'
$r = Jetons-De (Usage) 'autre-modele'
Verif 'LX-6' ($r.Code -eq 3 -and $r.Json.executions[0].candidat.appels_modele[0].modele_attendu -eq $false) 'modele inattendu'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100
$t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]] = @((P (Redaction)), (P (Redaction (Usage 2000 400 0 0))))
$t.Cand.data.resultData.runData[$profilT.candidat.complement] = @((P ([ordered]@{ complement = [ordered]@{ accepte = $true; appel = [ordered]@{ capacite = 'eos.rechercher' } } })), (P ([ordered]@{ complement = [ordered]@{ accepte = $false } })))
$r = Lancer $m
Verif 'LX-6' ($r.Code -eq 0 -and $r.Json.executions[0].candidat.nombre_appels_modele -eq 2 -and $r.Json.executions[0].candidat.appels_modele[1].jetons_entree_cache_inclus -eq 2000 -and (Egal @($r.Json.executions[0].candidat.eos.complement_accepte) @('eos.rechercher'))) 'deux appels (complement)'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]] = @(P ([ordered]@{ error = [ordered]@{ message = 'erreur inventee' } }))
$r = Lancer $m
Verif 'LX-6' ($r.Code -eq 3 -and $r.Json.executions[0].candidat.modele_redaction_appele -ceq 'oui' -and $r.Json.executions[0].candidat.appels_modele[0].jetons_sortie -ceq 'non_mesure' -and $r.Json.executions[0].candidat.execution.classe_erreur -ceq 'autre') 'appel au modele en erreur : oui, non_mesure, classe autre'

# ================================================================ LX-7 : refus provoque
$m = New-Monde; $t = Add-RefusProvoque $m 100
$r = Lancer $m
$c = $r.Json.executions[0].candidat
Verif 'LX-7' ($c.modele_redaction_appele -ceq 'non' -and $c.nombre_appels_modele -eq 0 -and $c.execution.classe_erreur -ceq 'garde_budget' -and $c.execution.garde_budget -eq $true) 'refus provoque : non, garde_budget'
Verif 'LX-7' ($r.Json.executions[0].execution.garde_budget -eq $true -and $r.Json.executions[0].execution.classe_erreur -ceq 'garde_budget' -and $r.Json.executions[0].execution.rang_noeud_erreur -eq 6) 'banc : garde_budget au rang du noeud appelant'
Verif 'LX-7' ($c.execution.rang_noeud_erreur -is [int] -and $c.statut_tour -ceq 'non_etabli' -and (Egal @($c.eos.capacites_planifiees) @('eos.consulter'))) 'rang au profil, tour non etabli, plan lu a la selection'
function Doute { param([scriptblock]$Mutation) $m = New-Monde; $t = Add-RefusProvoque $m 100; . $Mutation; return (Lancer $m) }
$r = Doute { $t.Cand.data = $null }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli' -and $r.Code -eq 3) 'donnees absentes : non_etabli'
$r = Doute { $t.Cand.status = 'running'; $t.Cand.stoppedAt = $null }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'en cours : non_etabli'
$r = Doute { $t.Banc.data.resultData.runData[$PB[5]][0].metadata.subExecution.executionId = 'x' }
Verif 'LX-7' ($r.Json.executions[0].candidat.rattachement -ceq 'non_rattachee' -and $r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'non rattachee : non_etabli'
$r = Doute { $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]] = 'illisible' }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'noeud de modele illisible : non_etabli'
$r = Doute { $t.Cand.data.resultData.runData['noeud hors profil'] = @() }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'noeud hors profil : non_etabli'
$r = Doute { $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0].ToUpperInvariant()] = @() }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'nom de noeud de modele d une autre casse : non_etabli'
$r = Doute { $t.Cand.data.resultData.lastNodeExecuted = 'Sortie' }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'dernier noeud absent des donnees : non_etabli'
$r = Doute { $t.Cand.status = 'crashed' }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'execution plantee : non_etabli'
$r = Doute { $t.Cand.data.resultData.runData[$profilT.candidat.temoins_apres_modele[0].temoin] = @(P ([ordered]@{})) }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'adaptateur sans noeud de modele : non_etabli'
$r = Doute { $t.Cand.data.resultData.runData.Remove($PC[0]) }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli') 'declencheur absent : non_etabli'
$r = Doute { $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]] = @(P (Redaction)) }
Verif 'LX-7' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'oui') 'noeud de modele execute : oui'
$m = New-Monde; [void](Add-RefusBanc $m 100); $r = Lancer $m
Verif 'LX-7' ($r.Json.executions[0].banc.candidat_appele -ceq 'non' -and $r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non') 'candidat non appele et etabli tel : non'
$m = New-Monde; $x = Add-RefusBanc $m 100; $x.Banc.data.resultData.runData['inconnu'] = @(); $r = Lancer $m
Verif 'LX-7' ($r.Json.executions[0].banc.candidat_appele -ceq 'non_etabli' -and $r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non_etabli' -and $r.Code -eq 3) 'banc douteux : non_etabli'

# ================================================================ LX-8 : formes F0 a F7
foreach ($nom in @('F0', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7')) {
    $m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100 $nom)
    $r = Lancer $m
    $e = $r.Json.executions[0].candidat.eos
    $att = $formes.$nom.attendu
    $etats = @($e.elements | Where-Object { $null -ne $_ } | ForEach-Object { $_.statut })
    Verif 'LX-8' (Egal $etats @($att.etats)) ($nom + ' etats')
    Verif 'LX-8' (Egal $e.appels_muet $att.muet) ($nom + ' appels_muet')
    Verif 'LX-8' (Egal $e.passages_resultats $att.passages) ($nom + ' passages des resultats')
    Verif 'LX-8' (Egal $e.passages_utilises $att.utilises) ($nom + ' passages_utilises')
    Verif 'LX-8' (Egal $e.delta_eos $att.delta_eos) ($nom + ' delta_eos')
    $ap = $r.Json.executions[0].candidat.appels[0]
    if ($nom -eq 'F5') { Verif 'LX-8' ($ap.rattachement -ceq 'reference' -and $ap.statut -ceq 'error' -and $ap.classe_erreur -ceq 'autre' -and $ap.origine -ceq 'autre') 'F5 profil livre : origine autre' }
    else { Verif 'LX-8' ($ap.rattachement -ceq 'reference' -and $ap.statut -ceq 'success' -and $null -eq $ap.origine) ($nom + ' Appels sans erreur : origine nulle') }
}
# Motifs INVENTES, profil de test seulement : le profil livre n'en porte aucun pour "Appels".
$pt = [System.IO.File]::ReadAllText($fProfil, $utf8) | ConvertFrom-Json
$pt.motifs.cible_fermee = @('MOTIF-INVENTE-CIBLE'); $pt.motifs.refus_appelant = @('MOTIF-INVENTE-APPELANT'); $pt.motifs.delai = @('MOTIF-INVENTE-DELAI')
$fProfilT = Join-Path $bac 'profil_motifs_inventes.json'
[System.IO.File]::WriteAllText($fProfilT, (ConvertTo-Json -InputObject $pt -Depth 20), $utf8)
function Origine {
    param([string]$MsgAppels, $MsgAppelant, [switch]$SansRef)
    $m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100 'F5'
    $t.Appels.data.resultData.error.message = $MsgAppels
    $n = $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_appels[0]][0]
    if ($null -eq $MsgAppelant) { $MsgAppelant = $MsgAppels }
    $n.data.main[0][0].json = [ordered]@{ error = [ordered]@{ message = $MsgAppelant } }
    if ($SansRef) { $n.Remove('metadata') }
    $r = Lancer $m -Profil $fProfilT
    return $r.Json.executions[0].candidat.appels[0]
}
Verif 'LX-8' ((Origine 'x MOTIF-INVENTE-CIBLE y').origine -ceq 'cible_fermee') 'origine cible_fermee (motif invente)'
Verif 'LX-8' ((Origine 'MOTIF-INVENTE-APPELANT').origine -ceq 'refus_appelant') 'origine refus_appelant'
Verif 'LX-8' ((Origine 'MOTIF-INVENTE-DELAI').origine -ceq 'delai') 'origine delai'
Verif 'LX-8' ((Origine 'MOTIF-INVENTE-CIBLE MOTIF-INVENTE-APPELANT').origine -ceq 'autre') 'deux motifs : autre'
Verif 'LX-8' ((Origine 'MOTIF-INVENTE-CIBLE' 'MOTIF-INVENTE-APPELANT').origine -ceq 'autre') 'messages discordants : autre'
Verif 'LX-8' ((Origine 'MOTIF-INVENTE-CIBLE' 'message inconnu').origine -ceq 'autre') 'un message non reconnu : autre'
$x = Origine 'MOTIF-INVENTE-CIBLE' -SansRef
Verif 'LX-8' ($x.rattachement -ceq 'non_rattachee' -and $x.origine -ceq 'autre' -and $x.statut -ceq 'non_etabli') 'non rattachee : jamais cible_fermee'
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100 'F7'; $t.Cand.status = 'running'; $t.Cand.stoppedAt = $null; $r = Lancer $m
Verif 'LX-8' ($r.Code -eq 3 -and $null -eq $r.Json.executions[0].candidat.eos) 'F7 en delai : rien d etabli'

# ================================================================ LX-9 : erreurs et refus
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100)
function Refus { param($Surcharge, [string]$Motif, $ListeTexte, $EnvoisTexte, [string]$Operation = 'fenetre', [string]$Fenetre = 'campagne', [string]$Rang)
    $r = Lancer $m -Surcharge $Surcharge -ListeTexte $ListeTexte -EnvoisTexte $EnvoisTexte -Operation $Operation -Fenetre $Fenetre -Rang $Rang
    Verif 'LX-9' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and $r.Chemins.Count -eq 0 -and $r.Lignes -clike ('*motif=' + $Motif + '*') -and $null -eq $r.Json) ('refus sans requete : ' + $Motif)
}
Refus @{ Agent = 'ZEUS' } 'parametre_agent'
Refus @{ Operation = 'lister' } 'parametre_operation'
Refus @{ Liste = (Join-Path $script:DepotRacine 'x.json') } 'chemin_liste'
Refus @{ Envois = 'C:\NILS\restreint\x.json' } 'chemin_envois'
Refus @{ DossierSortie = (Join-Path $script:DepotRacine 'x') } 'chemin_sortie'
Refus @{ DossierSortie = 'relatif' } 'chemin_sortie'
Refus @{ ListeSha256 = ('0' * 64) } 'empreinte_liste'
Refus @{ ListeSha256 = 'abc' } 'parametre_empreinte'
Refus @{ ReferenceGo = 'AUTRE' } 'reference_go'
Refus @{ RacineTest = (Join-Path $script:DepotRacine 'x') } 'racine_ou_url'
Refus @{} 'fenetre_inconnue' -Fenetre 'absente'
Refus @{} 'rang_inconnu' -Operation 'tour' -Rang '99'
Refus @{} 'parametre_rang' -Operation 'tour' -Rang 'x'
Refus @{ Fenetre = '' } 'parametre_fenetre'
$lt = ConvertTo-Json -InputObject $m.Liste -Depth 10
Refus @{} 'liste_invalide' -ListeTexte ($lt -replace '"go_ref"', '"inconnue": 1, "go_ref"')
Refus @{} 'liste_invalide' -ListeTexte ($lt -replace '"marge_s":  60', '"marge_s":  301')
Refus @{} 'liste_invalide' -ListeTexte ($lt -replace 'WCAND1', 'W/../x')
Refus @{} 'liste_invalide' -ListeTexte 'pas du json'
$et = ConvertTo-Json -InputObject ([ordered]@{ campagne = $CAMP; envois = @($m.Envois.ToArray()) }) -Depth 10
Refus @{} 'campagne_differente' -EnvoisTexte ($et -replace $CAMP, 'AUTRE')
Refus @{} 'envois_invalides' -EnvoisTexte ($et -replace '"fenetre":  "campagne"', '"x": 1, "fenetre":  "campagne"')
Refus @{} 'envois_invalides' -EnvoisTexte ($et -replace '"passe":  1', '"passe":  3')
$e1 = $m.Envois[0]
Refus @{} 'envois_doublon' -EnvoisTexte (ConvertTo-Json -InputObject ([ordered]@{ campagne = $CAMP; envois = @($e1, $e1) }) -Depth 10)
# verrou pris
$racine = New-Racine; [void][System.IO.Directory]::CreateDirectory((Join-Path $racine 'sortie'))
$v = New-Object System.IO.FileStream((Join-Path $racine 'sortie\lecteur_s1.lock'), [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
try { $r = Lancer $m -Racine $racine } finally { $v.Dispose() }
Verif 'LX-9' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and $r.Lignes -clike '*verrou_pris*') 'verrou pris'
# cle non fictive
$racine = New-Racine; [System.IO.File]::WriteAllText((Join-Path $racine 'cle_api.txt'), 'AUTRE-CHAINE-INVENTEE-0123456789', $utf8)
$r = Lancer $m -Racine $racine
Verif 'LX-9' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and $r.Lignes -clike '*cle_non_fictive*') 'cle non fictive refusee en test'
# mode reel : controle de la reference seul (le mode reel n'est jamais lance)
$x = $null; try { Assert-LecReferenceGo -Reference '' -GoRef $GO -ModeTest $false } catch { $x = $_.Exception.Data['lec_code'] }
Verif 'LX-9' ($x -ceq 'reference_go') 'hors test : reference obligatoire (fonction seule)'
$x = $null; try { Assert-LecReferenceGo -Reference 'AUTRE' -GoRef $GO -ModeTest $false } catch { $x = $_.Exception.Data['lec_code'] }
Verif 'LX-9' ($x -ceq 'reference_go') 'hors test : reference differente (fonction seule)'
# erreurs techniques et refus en cours de lecture : une seule requete apres la liste fautive, aucune sortie
function Erreur {
    param($Reponse, [string]$Motif, [int]$Code = 1)
    $rt = Get-Routes $m; $rt[(Chemin-Liste 'WBANC1' '')] = $Reponse
    $r = Lancer $m -Routes $rt
    Verif 'LX-9' ($r.Code -eq $Code -and $r.Requetes -eq 1 -and $r.Lignes -clike ('*motif=' + $Motif + '*') -and $null -eq $r.Json) ('code ' + $Code + ' : ' + $Motif)
}
Erreur @{ statut = 401; corps = '{}' } 'refus_instance'
Erreur @{ statut = 403; corps = '{}' } 'refus_instance'
Erreur @{ statut = 302; corps = '' } 'redirection'
Erreur @{ statut = 500; corps = '{}' } 'statut_inattendu'
Erreur @{ statut = 200; corps = '{ invalide' } 'json_invalide'
Erreur @{ statut = 200; corps = '{"data":{}}' } 'reponse_inattendue'
Erreur @{ lancer = 'echec invente' } 'connexion'
Erreur (Rep ([ordered]@{ data = @([ordered]@{ id = '1'; workflowId = 'AUTRE' }); nextCursor = $null })) 'workflow_different' 2
Erreur (Rep ([ordered]@{ data = @(); nextCursor = 'a b&x=1' })) 'curseur_non_conforme' 2
Erreur (Rep ([ordered]@{ data = @(); nextCursor = 5 })) 'curseur_non_conforme' 2
# seuil abaisse pour l epreuve, au-dessus de la taille des fichiers d entree et du profil
$ancien = $script:LecJsonMax; $script:LecJsonMax = 40000
Erreur (Rep ([ordered]@{ data = @(); nextCursor = $null; bourrage = ('a' * 50000) })) 'json_trop_grand'
$script:LecJsonMax = $ancien
$rt = Get-Routes $m; $x = $m.Banc[0]; $copie = [ordered]@{ id = $x.id; workflowId = $x.workflowId; status = $x.status; mode = $x.mode; startedAt = $x.startedAt; stoppedAt = $x.stoppedAt; data = 'texte' }
$rt[(Chemin-Detail $x.id)] = Rep $copie
$r = Lancer $m -Routes $rt
Verif 'LX-9' ($r.Code -eq 1 -and $r.Lignes -clike '*data_format_texte*' -and $r.Chemins[-1] -ceq (Chemin-Detail $x.id) -and $null -eq $r.Json) 'data en texte : arret'
$copie['data'] = $x.data; $copie['workflowId'] = 'AUTRE'; $rt[(Chemin-Detail $x.id)] = Rep $copie
$r = Lancer $m -Routes $rt
Verif 'LX-9' ($r.Code -eq 2 -and $r.Lignes -clike '*workflow_different*' -and $r.Chemins[-1] -ceq (Chemin-Detail $x.id)) 'detail d un autre workflow : refus'
$rt = Get-Routes $m; $rt[(Chemin-Detail $x.id)] = @{ statut = 404; corps = '{}' }
$r = Lancer $m -Routes $rt
Verif 'LX-9' ($r.Code -eq 1 -and $r.Lignes -clike '*statut_inattendu*') 'detail introuvable : erreur 1'
$racine = New-Racine; [void][System.IO.Directory]::CreateDirectory((Join-Path $racine 'sortie\lecteur_s1_journal.jsonl'))
$r = Lancer $m -Racine $racine
Verif 'LX-9' ($r.Code -eq 1 -and $null -eq $r.Json -and $r.Lignes -clike '*journal_non_ecrit*') 'ecriture impossible : code 1, aucun resultat presente'
$r = Lancer $m
$lj = @([System.IO.File]::ReadAllLines((Join-Path $r.Racine 'sortie\lecteur_s1_journal.jsonl'), $utf8))
Verif 'LX-9' ($lj.Count -eq 1 -and ($lj[0] | ConvertFrom-Json).code -eq 0 -and ($lj[0] | ConvertFrom-Json).agent -ceq 'QUALYS') 'journal : une ligne par lancement'

# ================================================================ LX-2 : simulateur et table
$t = New-LecSimTransport -Routes @{}
foreach ($cas in @(@('POST', '/executions/1?includeData=true'), @('GET', '/workflows/WBANC1'), @('GET', '/executions/1'), @('GET', '/executions?workflowId=W&limit=20'))) {
    $leve = $false
    try { [void](& $t @{ Methode = $cas[0]; Url = ('https://fictif.invalid/api/v1' + $cas[1]); Chemin = $cas[1]; Corps = $null; Entetes = @{ 'X-N8N-API-KEY' = $CLE; Accept = 'application/json' } }) } catch { $leve = $true }
    Verif 'LX-2' $leve ('le simulateur refuse ' + $cas[0] + ' ' + $cas[1])
}
$source = [System.IO.File]::ReadAllText($fCommun) + [System.IO.File]::ReadAllText($fEntree)
Verif 'LX-2' (-not ($source -cmatch 'Invoke-WebRequest|Invoke-RestMethod|System\.Net|WebClient|HttpClient')) 'aucun autre moyen reseau dans le lecteur'
Verif 'LX-2' (([regex]::Matches($source, 'Invoke-N8nTransportReel')).Count -eq 1 -and -not ($source -cmatch "Methode = '(POST|PUT|DELETE|PATCH)'")) 'un seul usage du transport reel, GET seulement'

# ================================================================ LX-10 : module et table
Verif 'LX-10' (-not ($source -cmatch 'Invoke-N8nAcces|Invoke-N8nOperation|Send-N8n|TableApi|Read-N8nPolitique')) 'interfaces interdites absentes du lecteur'
$avant = ConvertTo-N8nCanon -V $script:TableApi
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); $r = Lancer $m
Verif 'LX-10' ($r.Code -eq 0 -and (ConvertTo-N8nCanon -V $script:TableApi) -ceq $avant) 'TableApi inchangee apres execution'
Verif 'LX-10' ($r.Json.entete.empreintes.module -ceq $script:LecEmpreinteModule) 'empreinte du module dans la sortie'

function Enfant {
    # Lance le point d'entree dans un processus neuf ; capture les deux flux.
    param([string]$Entree, [string[]]$Arguments, [string]$Scenario)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = Join-Path $PSHOME 'powershell.exe'
    $psi.Arguments = '-NoProfile -NonInteractive -File "' + $Entree + '" ' + (@($Arguments | ForEach-Object { if ($_ -match '^-') { $_ } else { '"' + $_ + '"' } }) -join ' ')
    $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true
    if ($Scenario) { $psi.EnvironmentVariables['LEC_SIM_SCENARIO'] = $Scenario }
    $p = [System.Diagnostics.Process]::Start($psi)
    $te = $p.StandardError.ReadToEndAsync()
    $o = $p.StandardOutput.ReadToEnd()
    $p.WaitForExit()
    return @{ Code = $p.ExitCode; Sortie = $o; Erreur = $te.Result }
}
function Bout {
    # Lancement de bout en bout (mode test) avec scenario ecrit hors de la racine de test.
    param($M, $Routes, [string]$Operation = 'fenetre', [string[]]$Plus = @('-Fenetre', 'campagne'), [string]$Entree = $fEntree, $ListeTexte)
    $racine = New-Racine
    $in = Ecrire-Entrees $M $racine $ListeTexte $null
    if ($null -eq $Routes) { $Routes = Get-Routes $M }
    $sc = [ordered]@{}; foreach ($k in $Routes.Keys) { $sc[$k] = @($Routes[$k]) }
    $fs = Join-Path $bac ('scenario_' + $script:nRun + '.json')
    [System.IO.File]::WriteAllText($fs, (ConvertTo-Json -InputObject $sc -Depth 10), $utf8)
    $a = @('-Agent', 'QUALYS', '-Operation', $Operation, '-Liste', $in.Liste, '-ListeSha256', $in.Sha, '-Envois', $in.Envois, '-DossierSortie', (Join-Path $racine 'sortie'), '-ModeTest', '-RacineTest', $racine, '-SimulateurTest', $fSim) + $Plus
    $r = Enfant $Entree $a $fs
    $r['Racine'] = $racine
    return $r
}
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100)
$r = Bout $m
Verif 'LX-9' ($r.Code -eq 0 -and $r.Sortie -clike '*recoupement=sans_ecart*' -and $r.Erreur.Length -eq 0) 'point d entree : code 0'
$r = Bout $m -Plus @('-Fenetre', 'constat')
Verif 'LX-9' ($r.Code -eq 0) 'point d entree : fenetre constat vide'
$r = Bout $m -Operation 'tour' -Plus @('-Rang', '1')
Verif 'LX-9' ($r.Code -eq 0) 'point d entree : tour'
$r = Bout $m -Plus @('-Fenetre', 'absente')
Verif 'LX-9' ($r.Code -eq 2) 'point d entree : code 2'
$r = Bout $m -Plus @('-Fenetre', 'campagne', '-Inconnu', 'x')
Verif 'LX-9' ($r.Code -eq 2 -and $r.Sortie -clike '*parametre_inconnu*') 'point d entree : parametre inconnu'
# module a une autre empreinte : copie du lecteur dans un arbre temporaire
$arbre = Join-Path $bac 'arbre'
$dl = Join-Path $arbre 'preparation\HYBRIDE\LECTEUR'
[void][System.IO.Directory]::CreateDirectory($dl); [void][System.IO.Directory]::CreateDirectory((Join-Path $arbre 'outils'))
foreach ($f in @($fEntree, $fCommun, $fProfil)) { [System.IO.File]::Copy($f, (Join-Path $dl ([System.IO.Path]::GetFileName($f)))) }
$fm2 = Join-Path $arbre 'outils\n8n_acces_commun.ps1'
[System.IO.File]::Copy($fModule, $fm2)
$r = Bout $m -Entree (Join-Path $dl 'lire_executions_s1.ps1')
Verif 'LX-10' ($r.Code -eq 0) 'temoin : copie fidele acceptee'
[System.IO.File]::AppendAllText($fm2, "# une ligne de plus`n")
$r = Bout $m -Entree (Join-Path $dl 'lire_executions_s1.ps1')
Verif 'LX-10' ($r.Code -eq 2 -and $r.Sortie -clike '*module_empreinte*' -and -not [System.IO.Directory]::Exists((Join-Path $r.Racine 'sortie'))) 'module a une empreinte differente : refus'

# ================================================================ LX-3 : temoin
$S = 'TEMOIN9Qx7Zk3SECRET'
$script:lx3 = 0
function Chercher {
    # $EntreePorteuse : fichiers d'entree que l'epreuve remplit elle-meme avec la chaine cherchee (non produits par le lecteur).
    param($R, [string]$Libelle, [int]$CodeAttendu, [string[]]$EntreePorteuse = @())
    $textes = New-Object System.Collections.ArrayList
    [void]$textes.Add($R.Sortie); [void]$textes.Add($R.Erreur)
    # Fichiers de la racine de test (bac cree par ce test), hors le fichier de cle fictive.
    $fichiers = @([System.IO.Directory]::GetFiles($R.Racine, '*', [System.IO.SearchOption]::AllDirectories))
    foreach ($f in $fichiers) { $n = [System.IO.Path]::GetFileName($f); [void]$textes.Add($n); if ($n -cne 'cle_api.txt' -and $EntreePorteuse -cnotcontains $n) { [void]$textes.Add([System.IO.File]::ReadAllText($f, $utf8)) } }
    $tout = $textes.ToArray() -join "`n"
    $bad = ($tout.IndexOf($S, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) -or ($tout.IndexOf($CLE, [System.StringComparison]::OrdinalIgnoreCase) -ge 0)
    # echappements : formes \uXXXX du premier caractere
    $bad = $bad -or ($tout.IndexOf('\u0054EMOIN', [System.StringComparison]::OrdinalIgnoreCase) -ge 0)
    Verif 'LX-3' (-not $bad) ($Libelle + ' : aucune occurrence (flux, sortie, journal, fichiers : ' + $fichiers.Count + ')')
    Verif 'LX-3' ($R.Code -eq $CodeAttendu) ($Libelle + ' : code ' + $CodeAttendu + ' (obtenu ' + $R.Code + ')')
    $script:lx3++
}
function Monde-Temoin {
    # Secret dans le webhook, les erreurs, les messages, un noeud hors profil, les champs non listes.
    $m = New-Monde; $t = Add-RefusProvoque $m 100 -Texte ('GARDE_BUDGET : ' + $S)
    $u = Add-Tour $m 'CAS-1' 1 200 'F0'
    foreach ($x in @($t, $u)) {
        $rb = $x.Banc.data.resultData.runData
        $rb[$PB[0]] = @(P ([ordered]@{ headers = [ordered]@{ 'x-secret' = $S; $S = $S }; body = [ordered]@{ message = $S }; webhookUrl = ('https://fictif.invalid/webhook/' + $S); params = [ordered]@{ path = $S } }) $null ([ordered]@{ message = $S }))
        $rb[$PB[1]][0].data.main[0][0].json['autre'] = $S
        $rb[$PB[2]][0].data.main[0][0].json['appel'] = [ordered]@{ message = $S }
        $rb[$PB[2]][0].data.main[0][0].json[$S] = $S
        $x.Banc['workflowData'] = [ordered]@{ name = $S; nodes = @([ordered]@{ name = $S; parameters = [ordered]@{ path = $S } }) }
        $x.Cand['workflowData'] = [ordered]@{ name = $S }
        $x.Cand.data.resultData.runData[$PC[0]][0].data.main[0][0].json['message'] = $S
        $x.Cand.data['executionData'] = [ordered]@{ contextData = $S }
    }
    $t.Cand.data.resultData.error = [ordered]@{ message = ('GARDE_BUDGET : ' + $S); stack = $S; description = $S; node = [ordered]@{ name = $S; parameters = [ordered]@{ jsCode = $S }; credentials = $S } }
    $t.Cand.data.resultData.runData[$S] = @(P ([ordered]@{ v = $S }) $null ([ordered]@{ message = $S }))
    $u.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]][0].data.main[0][0].json['output'] = @($S)
    $u.Appels.data.resultData.error = [ordered]@{ message = $S }
    $u.Appels.status = 'error'
    return @{ M = $m; T = $t; U = $u }
}
$w = Monde-Temoin
$r = Bout $w.M
Chercher $r 'temoin structurel' 3
Verif 'LX-3' ($r.Sortie -clike '*recoupement=*') 'temoin structurel : resultat produit'
$r = Bout $w.M -Operation 'tour' -Plus @('-Rang', '2')
Chercher $r 'temoin structurel, tour' 0
# secret dans chaque champ liste de type chaine
$w = Monde-Temoin; $u = $w.U; $t = $w.T
$u.Banc.mode = $S; $u.Banc.stoppedAt = $S
$u.Banc.data.resultData.lastNodeExecuted = $S
$rb = $u.Banc.data.resultData.runData
$rb[$PB[2]][0].data.main[0][0].json['id'] = $S
$rb[$PB[2]][0].data.main[0][0].json['campagne'] = $S
$rb[$PB[6]][0].data.main[0][0].json['version'] = $S
$rb[$PB[6]][0].data.main[0][0].json['campagne'] = $S
$rb[$PB[6]][0].data.main[0][0].json['erreur'] = $S
$u.Cand.mode = $S
$rc = $u.Cand.data.resultData.runData
$f = [ordered]@{ statut = $S; delta = @([ordered]@{ op = $S; cle = ('eos_exercice_' + $S) }); reponse_fanzone = [ordered]@{ reponse = $S; passages_utilises = @($S) }; traces = [ordered]@{ besoins = @([ordered]@{ capacite = ('eos.' + $S); justification = $S }, [ordered]@{ capacite = $S }); identite = [ordered]@{ data_autorisee = $S; motif = $S }; complement = $S } }
$rc[$profilT.candidat.sorties_finales[0]] = @(P $f)
$rc[$profilT.candidat.complement] = @(P ([ordered]@{ complement = [ordered]@{ accepte = $true; motif = $S; appel = [ordered]@{ capacite = ('eos.' + $S) } } }))
$rc[$profilT.candidat.noeuds_appels[0]][0].data.main[0][0].json = [ordered]@{ resultats = @([ordered]@{ capacite = ('eos.' + $S); competence = $S; cc2 = [ordered]@{ statut = $S; resultat = [ordered]@{ passages = @($S) } } }, [ordered]@{ capacite = 'eos.consulter'; competence = $S; cc2 = [ordered]@{ statut = $S; resultat = $S } }) }
$rc[$profilT.candidat.noeuds_modele[0]] = @(P ([ordered]@{ model = $S; error = $null; usage = [ordered]@{ input_tokens = $S; output_tokens = $S; input_tokens_details = $S } }))
$t.Banc.data.resultData.runData[$PB[2]][0].data.main[0][0].json = [ordered]@{ ok = $false; refus = $S; cle = $S }
$r = Bout $w.M
Chercher $r 'champs listes de type chaine' 3
$w = Monde-Temoin; $w.U.Banc.status = $S; $w.T.Cand.status = $S; $w.U.Cand.startedAt = $S
$r = Bout $w.M
Chercher $r 'statut et dates' 3
$w = Monde-Temoin; $w.U.Banc.data.resultData.runData[$PB[5]][0].metadata.subExecution.executionId = $S
$w.T.Cand.data.resultData.runData[$profilT.candidat.noeuds_appels[0]][0].metadata.subExecution.workflowId = $S
$r = Bout $w.M
Chercher $r 'reference de sous-execution' 3
$w = Monde-Temoin
$rt = Get-Routes $w.M; $liste = @($w.M.Banc | ForEach-Object { Resume $_ }) + @([ordered]@{ id = $S; workflowId = 'WBANC1'; status = $S; mode = $S; startedAt = $S; stoppedAt = $S; data = $S; nom = $S })
$rt[(Chemin-Liste 'WBANC1' '')] = Rep ([ordered]@{ data = $liste; nextCursor = $S })
$rt[(Chemin-Liste 'WBANC1' $S)] = Rep ([ordered]@{ data = @(); nextCursor = $null })
$r = Bout $w.M -Routes $rt
Chercher $r 'liste et curseur conforme portant le temoin' 3
foreach ($cas in @(
        @('curseur non conforme', (Rep ([ordered]@{ data = @(); nextCursor = ($S + ' &') })), 2),
        @('curseur non chaine', (Rep ([ordered]@{ data = @(); nextCursor = @($S) })), 2),
        @('workflowId different', (Rep ([ordered]@{ data = @([ordered]@{ id = '1'; workflowId = $S }); nextCursor = $null })), 2),
        @('corps 401', @{ statut = 401; corps = ('{"message":"' + $S + '"}') }, 1),
        @('corps 500', @{ statut = 500; corps = $S }, 1),
        @('JSON invalide', @{ statut = 200; corps = ('{"data": [ ' + $S) }, 1),
        @('JSON invalide (cle)', @{ statut = 200; corps = ('{"' + $S + '" ' ) }, 1),
        @('exception du transport', @{ lancer = ('echec ' + $S + ' https://fictif.invalid/' + $S) }, 1),
        @('cles ne differant que par la casse', @{ statut = 200; corps = ('{"data":[],"nextCursor":null,"' + $S + '":1,"' + $S.ToLowerInvariant() + '":2,"Data":"' + $S + '"}') }, 0)
    )) {
    $m = New-Monde
    $rt = Get-Routes $m; $rt[(Chemin-Liste 'WBANC1' '')] = $cas[1]
    $r = Bout $m -Routes $rt
    Chercher $r $cas[0] $cas[2]
}
$m = New-Monde; $u = Add-Tour $m 'CAS-1' 1 100; $x = $u.Banc
$rt = Get-Routes $m; $rt[(Chemin-Detail $x.id)] = Rep ([ordered]@{ id = $x.id; workflowId = 'WBANC1'; status = 'success'; data = $S })
$r = Bout $m -Routes $rt
Chercher $r 'data en format texte' 1
$m = New-Monde; $u = Add-Tour $m 'CAS-1' 1 100
$rt = Get-Routes $m; $rt[(Chemin-Detail $u.Banc.id)] = Rep ([ordered]@{ id = $S; workflowId = 'WBANC1'; data = $null })
$r = Bout $m -Routes $rt
Chercher $r 'identifiant de detail different' 1
# garde ultime : une entree qui porterait la cle ne sort pas
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); $m.Liste.go_ref = $CLE
$r = Bout $m
Chercher $r 'fuite : cle en go_ref' 1 -EntreePorteuse @('liste.json')
Verif 'LX-3' ($r.Sortie -clike '*fuite_detectee*') 'fuite_detectee'

# ================================================================ LX-12 : passages et exercices des resultats EOS (E-1)
function Res { param($Cc2, [string]$Cap = 'eos.consulter', [switch]$SansCc2) $r = [ordered]@{ capacite = $Cap; competence = ($Cap -split '\.')[0] }; if (-not $SansCc2) { $r['cc2'] = $Cc2 }; return $r }
function Liste-De { param([int]$N) $l = @(); for ($i = 0; $i -lt $N; $i++) { $l += [ordered]@{ texte = 'CONTENU-INVENTE' } }; return , $l }
function Cc2 { param($P = 0, $X = 0) return [ordered]@{ statut = 'ok'; resultat = [ordered]@{ passages = (Liste-De $P) }; prescriptions = (Liste-De $X) } }
function Eos-De {
    param([object[]]$Initial, [object[]]$Complement)
    $m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100
    $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_appels[0]][0].data.main[0][0].json = [ordered]@{ resultats = @($Initial) }
    if ($Complement) {
        $t.Cand.data.resultData.runData[$profilT.candidat.noeuds_appels[1]] = @(P ([ordered]@{ resultats = @($Complement) }) (Meta '39001' 'WAPPELS1'))
        [void]$m.Appels.Add((Detail '39001' 'WAPPELS1' 'success' 110 112 ([ordered]@{ 'noeud inconnu' = @() }) 'noeud inconnu' $null 'integrated'))
    }
    return (Lancer $m)
}
function Verif-Eos {
    # Attendus par element : @(passages, exercices) ; totaux ; code de sortie ; code de manque eventuel.
    param($R, [string]$Libelle, $Elements, $Passages, $Exercices, [int]$Code, [string]$Manque)
    $e = $R.Json.executions[0].candidat.eos
    $obtenus = @($e.elements | ForEach-Object { (J $_.passages_resultats) + '/' + (J $_.exercices_resultats) }) -join ' '
    $voulus = @($Elements | ForEach-Object { (J $_[0]) + '/' + (J $_[1]) }) -join ' '
    Verif 'LX-12' ($obtenus -ceq $voulus) ($Libelle + ' : par element (obtenu ' + $obtenus + ')')
    Verif 'LX-12' ((Egal $e.passages_resultats $Passages) -and (Egal $e.exercices_resultats $Exercices)) ($Libelle + ' : totaux (obtenu ' + (J $e.passages_resultats) + '/' + (J $e.exercices_resultats) + ')')
    Verif 'LX-12' ($R.Code -eq $Code -and (-not $Manque -or (@($R.Json.verdicts.manques) -ccontains $Manque))) ($Libelle + ' : code ' + $Code + ' ' + $Manque)
    Verif 'LX-12' ($R.Texte -cnotlike '*CONTENU-INVENTE*') ($Libelle + ' : comptes seuls')
}
Verif-Eos (Eos-De @(Res (Cc2 0 0))) 'zero' @(, @(0, 0)) 0 0 0
Verif-Eos (Eos-De @(Res (Cc2 1 1))) 'un' @(, @(1, 1)) 1 1 0
Verif-Eos (Eos-De @((Res (Cc2 3 2)), (Res (Cc2 2 0) 'eos.exercices'))) 'plusieurs' @(@(3, 2), @(2, 0)) 5 2 0
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok' }))) 'listes absentes' @(, @(0, 0)) 0 0 0
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok'; resultat = [ordered]@{ action = 'x' }; explications = (Liste-De 2) }))) 'repli explications' @(, @(2, 0)) 2 0 0
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok'; explications = (Liste-De 1) }))) 'repli explications sans resultat' @(, @(1, 0)) 1 0 0
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok'; resultat = [ordered]@{ passages = @() }; explications = (Liste-De 4) }))) 'passages presents et vides : pas de repli' @(, @(0, 0)) 0 0 0
Verif-Eos (Eos-De @(Res (Cc2 1 1)) @(Res (Cc2 2 3))) 'deux noeuds Appels' @(@(1, 1), @(2, 3)) 3 4 0
Verif-Eos (Eos-De @((Res (Cc2 1 1)), (Res (Cc2 7 7) 'data.dossier'))) 'element hors EOS non compte' @(, @(1, 1)) 1 1 0
Verif-Eos (Eos-De @((Res (Cc2 1 1)), (Res $null -SansCc2))) 'cc2 absent' @(@(1, 1), @('non_etabli', 'non_etabli')) 'non_etabli' 'non_etabli' 3 'statut_element_absent'
Verif-Eos (Eos-De @(Res (Cc2 1 1)) @(Res $null -SansCc2)) 'cc2 absent au complement' @(@(1, 1), @('non_etabli', 'non_etabli')) 'non_etabli' 'non_etabli' 3
Verif-Eos (Eos-De @(Res 'texte')) 'cc2 mal type' @(, @($null, $null)) 'non_etabli' 'non_etabli' 3 'forme_inattendue:cc2'
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok'; resultat = [ordered]@{ passages = 'texte' }; explications = (Liste-De 2); prescriptions = (Liste-De 1) }))) 'passages mal types : ni repli ni 0' @(, @($null, 1)) 'non_etabli' 1 3 'forme_inattendue:passages'
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok'; explications = [ordered]@{ a = 1 } }))) 'explications mal typees' @(, @($null, 0)) 'non_etabli' 0 3 'forme_inattendue:passages'
Verif-Eos (Eos-De @(Res ([ordered]@{ statut = 'ok'; resultat = 'texte' }))) 'resultat mal type' @(, @($null, 0)) 'non_etabli' 0 3 'forme_inattendue:resultat'
Verif-Eos (Eos-De @((Res (Cc2 2 2)), (Res ([ordered]@{ statut = 'ok'; prescriptions = 5 })))) 'prescriptions mal typees' @(@(2, 2), @(0, $null)) 2 'non_etabli' 3 'forme_inattendue:exercices'

# ================================================================ LX-13 : statuts de tour (E-3)
function Statut-De { param($Valeur) $m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $t.Cand.data.resultData.runData[$profilT.candidat.sorties_finales[0]][0].data.main[0][0].json['statut'] = $Valeur; return (Lancer $m) }
foreach ($st in @('ok', 'refus', 'echec', 'appel_invalide', 'aiguillage_seul')) {
    $r = Statut-De $st
    $anormal = (@('appel_invalide', 'aiguillage_seul') -ccontains $st)
    $c = 0; if ($anormal) { $c = 3 }
    Verif 'LX-13' ($r.Json.executions[0].candidat.statut_tour -ceq $st) ($st + ' : restitue')
    Verif 'LX-13' ($r.Code -eq $c -and ((@($r.Json.verdicts.manques) -ccontains 'statut_tour_anormal') -eq $anormal) -and -not (@($r.Json.verdicts.manques) -ccontains 'forme_inattendue:statut_tour')) ($st + ' : code ' + $c)
    Verif 'LX-13' ($r.Json.executions[0].candidat.modele_redaction_appele -ceq 'oui') ($st + ' : regle du modele inchangee')
}
foreach ($st in @('TEMOIN-STATUT-SIX', 'Aiguillage_seul')) {
    $r = Statut-De $st
    Verif 'LX-13' ($r.Code -eq 3 -and $null -eq $r.Json.executions[0].candidat.statut_tour -and (@($r.Json.verdicts.manques) -ccontains 'forme_inattendue:statut_tour') -and -not (@($r.Json.verdicts.manques) -ccontains 'statut_tour_anormal')) ($st + ' : valeur refusee')
    Verif 'LX-13' ($r.Texte -cnotlike ('*' + $st + '*') -and $r.Lignes -cnotlike ('*' + $st + '*')) ($st + ' : sans echo')
}
# Sortie terminale (aiguillage) : aucun noeud de modele execute.
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100
$nTerm = $profilT.candidat.sorties_finales[1]
$rc = [ordered]@{}; $rc[$PC[0]] = $t.Cand.data.resultData.runData[$PC[0]]; $rc[$nTerm] = @(P ([ordered]@{ v = 1; statut = 'aiguillage_seul'; delta = @() }))
$t.Cand.data.resultData.runData = $rc; $t.Cand.data.resultData.lastNodeExecuted = $nTerm
$r = Lancer $m
Verif 'LX-13' ($r.Code -eq 3 -and $r.Json.executions[0].candidat.statut_tour -ceq 'aiguillage_seul' -and $r.Json.executions[0].candidat.modele_redaction_appele -ceq 'non' -and (@($r.Json.verdicts.manques) -ccontains 'statut_tour_anormal')) 'sortie terminale : aiguillage_seul, modele non'

# ================================================================ LX-14 : cache ecrit (E-4)
function Usage-De { param([switch]$SansEntree, [switch]$SansSortie, [switch]$SansLu, [switch]$SansEcrit)
    $u = Usage
    if ($SansEntree) { $u.Remove('input_tokens') }
    if ($SansSortie) { $u.Remove('output_tokens') }
    if ($SansLu) { $u.input_tokens_details.Remove('cached_tokens') }
    if ($SansEcrit) { $u.input_tokens_details.Remove('cache_write_tokens') }
    return $u
}
function Verif-Cache { param($R, [string]$Libelle, $Ecrit, [bool]$Reserve, [int]$Code)
    $a = $R.Json.executions[0].candidat.appels_modele[0]
    $res = @($R.Json.verdicts.reserves)
    $okRes = $(if ($Reserve) { $res.Count -eq 1 -and $res[0] -ceq 'cache_ecrit_absent' } else { $res.Count -eq 0 })
    Verif 'LX-14' ((Egal $a.jetons_cache_ecrit $Ecrit) -and $okRes -and $R.Code -eq $Code) ($Libelle + ' (code ' + $R.Code + ', ecrit ' + (J $a.jetons_cache_ecrit) + ', reserves ' + $res.Count + ')')
}
Verif-Cache (Jetons-De (Usage-De)) 'etablis, ecrit present' 50 $false 0
$r = Jetons-De (Usage-De -SansEcrit)
Verif-Cache $r 'etablis, ecrit absent : reserve seule, code 0' 'non_mesure' $true 0
Verif 'LX-14' (@($r.Json.verdicts.manques).Count -eq 0 -and $r.Json.verdicts.complet -eq $true -and $r.Json.verdicts.recoupement -ceq 'sans_ecart' -and $r.Lignes -clike '*reserves : cache_ecrit_absent*') 'reserve : aucun manque, affichee a l ecran'
Verif-Cache (Jetons-De (Usage-De -SansEntree)) 'entree absente, ecrit present' 50 $false 3
$r = Jetons-De (Usage-De -SansEntree -SansEcrit)
Verif-Cache $r 'entree absente, ecrit absent' 'non_mesure' $false 3
Verif 'LX-14' (@($r.Json.verdicts.manques) -ccontains 'jetons_non_mesures') 'entree et ecrit absents : jetons_non_mesures'
Verif-Cache (Jetons-De (Usage-De -SansSortie -SansEcrit)) 'sortie absente, ecrit absent' 'non_mesure' $false 3
Verif-Cache (Jetons-De (Usage-De -SansLu -SansEcrit)) 'cache lu absent, ecrit absent' 'non_mesure' $false 3
$u = Usage-De; $u.input_tokens = '12'; $u.input_tokens_details.Remove('cache_write_tokens')
Verif-Cache (Jetons-De $u) 'entree mal typee, ecrit absent' 'non_mesure' $false 3
$u = Usage-De; $u.input_tokens_details.cache_write_tokens = 'x'
Verif-Cache (Jetons-De $u) 'ecrit mal type : inchange' $null $false 3
$u = Usage-De; $u.input_tokens_details.cache_write_tokens = $null
Verif-Cache (Jetons-De $u) 'ecrit present et nul : inchange, pas de reserve' 'non_mesure' $false 3
$u = Usage-De -SansEcrit; $u['cache_write_tokens'] = 7
Verif-Cache (Jetons-De $u) 'ecrit au second chemin' 7 $false 0
$m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100
$t.Cand.data.resultData.runData[$profilT.candidat.noeuds_modele[0]] = @((P (Redaction (Usage-De -SansEcrit))), (P (Redaction (Usage-De -SansEcrit))))
$r = Lancer $m
Verif-Cache $r 'deux appels sans cache ecrit : une seule reserve' 'non_mesure' $true 0

# ================================================================ LX-15 : bloc forme et modele_forme (E-5)
$cles = @('data', 'resultData', 'runData', 'dernier_noeud', 'erreur_message', 'erreur_noeud_nom', 'noeud_passages', 'passage_main', 'element_json', 'sous_execution', 'sous_execution_id', 'sous_execution_workflow', 'jetons_entree_cache_inclus', 'jetons_sortie', 'jetons_cache_lu', 'jetons_cache_ecrit')
$etatsForme = @('present', 'absent', 'type_inattendu', 'non_examine')
function Forme-Cand { param($R) return $R.Json.executions[0].candidat.execution.forme }
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100); $r = Lancer $m
$f = Forme-Cand $r
Verif 'LX-15' (Egal @($f.PSObject.Properties | ForEach-Object { $_.Name }) $cles) 'cles fixes'
Verif 'LX-15' (@($cles | Where-Object { $_ -cnotlike 'erreur_*' -and $f.$_ -cne 'present' }).Count -eq 0 -and $f.erreur_message -ceq 'non_examine' -and $f.erreur_noeud_nom -ceq 'non_examine') 'temoin : candidat reussi, tout present, erreur non examinee'
$fb = $r.Json.executions[0].execution.forme
Verif 'LX-15' ($fb.sous_execution -ceq 'present' -and $fb.sous_execution_id -ceq 'present' -and $fb.jetons_sortie -ceq 'non_examine') 'banc : reference presente, jetons non examines'
$fa = $r.Json.executions[0].candidat.appels[0].execution.forme
Verif 'LX-15' ($fa.runData -ceq 'present' -and $fa.noeud_passages -ceq 'non_examine' -and $fa.jetons_sortie -ceq 'non_examine') 'Appels : aucun noeud au profil, non examine'
$m = New-Monde; [void](Add-RefusProvoque $m 100); $r = Lancer $m; $f = Forme-Cand $r
Verif 'LX-15' ($f.erreur_message -ceq 'present' -and $f.erreur_noeud_nom -ceq 'present') 'temoin : candidat en erreur'

$nAp = $profilT.candidat.noeuds_appels[0]; $nMod = $profilT.candidat.noeuds_modele[0]
function Muter {
    param([string]$Champ, [string]$Attendu, [scriptblock]$Mutation, [switch]$EnErreur)
    $m = New-Monde
    if ($EnErreur) { $t = Add-RefusProvoque $m 100 } else { $t = Add-Tour $m 'CAS-1' 1 100 }
    $rd = $t.Cand.data.resultData; $run = $rd.runData
    . $Mutation
    $r = Lancer $m
    $obtenu = (Forme-Cand $r).$Champ
    Verif 'LX-15' ($obtenu -ceq $Attendu) ($Champ + ' : ' + $Attendu + ' (obtenu ' + $obtenu + ')')
}
Muter 'data' 'absent' { $t.Cand.Remove('data') }
Muter 'data' 'type_inattendu' { $t.Cand.data = 5 }
Muter 'resultData' 'absent' { $t.Cand.data.Remove('resultData') }
Muter 'resultData' 'type_inattendu' { $t.Cand.data.resultData = 'x' }
Muter 'runData' 'absent' { $rd.Remove('runData') }
Muter 'runData' 'type_inattendu' { $rd.runData = 'x' }
Muter 'dernier_noeud' 'absent' { $rd.Remove('lastNodeExecuted') }
Muter 'dernier_noeud' 'type_inattendu' { $rd.lastNodeExecuted = 5 }
Muter 'erreur_message' 'absent' { $rd.Remove('error') } -EnErreur
Muter 'erreur_message' 'absent' { $rd.error.Remove('message') } -EnErreur
Muter 'erreur_message' 'type_inattendu' { $rd.error.message = 5 } -EnErreur
Muter 'erreur_noeud_nom' 'absent' { $rd.error.Remove('node') } -EnErreur
Muter 'erreur_noeud_nom' 'absent' { $rd.error.node.Remove('name') } -EnErreur
Muter 'erreur_noeud_nom' 'type_inattendu' { $rd.error.node.name = 5 } -EnErreur
Muter 'noeud_passages' 'absent' { $rd.runData = [ordered]@{ 'autre nom' = @() } }
Muter 'noeud_passages' 'type_inattendu' { $run[$nMod] = 'x' }
Muter 'passage_main' 'absent' { $run[$nMod][0].data.Remove('main') }
Muter 'passage_main' 'type_inattendu' { $run[$nMod][0].data.main = 'x' }
Muter 'element_json' 'absent' { $run[$nMod][0].data.main[0][0].Remove('json') }
Muter 'element_json' 'type_inattendu' { $run[$nMod][0].data.main[0][0].json = 5 }
Muter 'sous_execution' 'absent' { $run[$nAp][0].Remove('metadata') }
Muter 'sous_execution' 'type_inattendu' { $run[$nAp][0].metadata.subExecution = 'x' }
Muter 'sous_execution_id' 'absent' { $run[$nAp][0].metadata.subExecution.Remove('executionId') }
Muter 'sous_execution_id' 'type_inattendu' { $run[$nAp][0].metadata.subExecution.executionId = 'x' }
Muter 'sous_execution_workflow' 'absent' { $run[$nAp][0].metadata.subExecution.Remove('workflowId') }
Muter 'sous_execution_workflow' 'type_inattendu' { $run[$nAp][0].metadata.subExecution.workflowId = 5 }
Muter 'jetons_entree_cache_inclus' 'absent' { $run[$nMod][0].data.main[0][0].json.usage.Remove('input_tokens') }
Muter 'jetons_entree_cache_inclus' 'type_inattendu' { $run[$nMod][0].data.main[0][0].json.usage.input_tokens = 'x' }
Muter 'jetons_sortie' 'absent' { $run[$nMod][0].data.main[0][0].json.usage.Remove('output_tokens') }
Muter 'jetons_sortie' 'type_inattendu' { $run[$nMod][0].data.main[0][0].json.usage.output_tokens = -1 }
Muter 'jetons_cache_lu' 'absent' { $run[$nMod][0].data.main[0][0].json.usage.input_tokens_details.Remove('cached_tokens') }
Muter 'jetons_cache_lu' 'type_inattendu' { $run[$nMod][0].data.main[0][0].json.usage.input_tokens_details.cached_tokens = 1.5 }
Muter 'jetons_cache_ecrit' 'absent' { $run[$nMod][0].data.main[0][0].json.usage.input_tokens_details.Remove('cache_write_tokens') }
Muter 'jetons_cache_ecrit' 'type_inattendu' { $run[$nMod][0].data.main[0][0].json.usage.input_tokens_details.cache_write_tokens = 'x' }
# Plusieurs occurrences : la plus defavorable l'emporte.
Muter 'jetons_sortie' 'absent' { $u = Usage; $u.Remove('output_tokens'); $run[$nMod] = @((P (Redaction)), (P (Redaction $u))) }

function Modele-De { param($Valeur, [switch]$Retirer) $m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100; $j = $t.Cand.data.resultData.runData[$nMod][0].data.main[0][0].json; if ($Retirer) { $j.Remove('model') } else { $j['model'] = $Valeur }; return (Lancer $m) }
foreach ($cas in @(@('gpt-6.2-sol', 'exact', $true, 0), @('gpt-6.2-sol-2026-11-30', 'suffixe_date', $false, 3), @('gpt-6.2-sol-20261130', 'autre', $false, 3), @('gpt-6.2-sol-2026-11-30x', 'autre', $false, 3), @('GPT-6.2-SOL', 'autre', $false, 3), @('gpt-6x2-sol-2026-11-30', 'autre', $false, 3))) {
    $r = Modele-De $cas[0]; $a = $r.Json.executions[0].candidat.appels_modele[0]
    Verif 'LX-15' ($a.modele_forme -ceq $cas[1] -and $a.modele_attendu -eq $cas[2] -and $r.Code -eq $cas[3]) ('modele_forme ' + $cas[1] + ' : ' + $cas[0])
}
$r = Modele-De 5; Verif 'LX-15' ($r.Json.executions[0].candidat.appels_modele[0].modele_forme -ceq 'autre' -and $null -eq $r.Json.executions[0].candidat.appels_modele[0].modele_attendu) 'modele non chaine : autre'
$r = Modele-De $null -Retirer; Verif 'LX-15' ($r.Json.executions[0].candidat.appels_modele[0].modele_forme -ceq 'absent' -and $r.Code -eq 3) 'modele absent'

# Temoin LX-3 rejoue : rien de lu dans "forme" ni "modele_forme".
function Verif-Temoin-Forme {
    param($W, [string]$Libelle)
    $r = Lancer $W.M
    $formesLues = New-Object System.Collections.ArrayList; $modeles = New-Object System.Collections.ArrayList
    foreach ($x in $r.Json.executions) {
        foreach ($e in @($x.execution, $x.candidat.execution) + @($x.candidat.appels | ForEach-Object { $_.execution })) { if ($null -ne $e) { [void]$formesLues.Add($e.forme) } }
        foreach ($a in $x.candidat.appels_modele) { if ($null -ne $a) { [void]$modeles.Add($a.modele_forme) } }
    }
    $t = (J $formesLues.ToArray()) + (J $modeles.ToArray())
    Verif 'LX-15' ($formesLues.Count -ge 3 -and $t.IndexOf($S, [System.StringComparison]::OrdinalIgnoreCase) -lt 0 -and $t.IndexOf($CLE, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) ($Libelle + ' : zero occurrence dans ' + $formesLues.Count + ' blocs forme et ' + $modeles.Count + ' modele_forme')
    $hors = 0
    foreach ($fo in $formesLues) { if (-not (Egal @($fo.PSObject.Properties | ForEach-Object { $_.Name }) $cles)) { $hors++ }; foreach ($p in $fo.PSObject.Properties) { if ($etatsForme -cnotcontains $p.Value) { $hors++ } } }
    foreach ($v in $modeles) { if (@('exact', 'suffixe_date', 'autre', 'absent') -cnotcontains $v) { $hors++ } }
    Verif 'LX-15' ($hors -eq 0 -and $r.Texte.IndexOf($S, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) ($Libelle + ' : cles et valeurs des listes fermees, sortie sans temoin')
}
Verif-Temoin-Forme (Monde-Temoin) 'temoin structurel'
$w = Monde-Temoin
$j = $w.U.Cand.data.resultData.runData[$nMod][0].data.main[0][0].json; $j['model'] = ('gpt-6.2-sol-' + $S); $j.usage[$S] = $S; $j.usage.output_tokens = $S
$w.U.Cand.data.resultData.runData[$nAp][0].metadata.subExecution[$S] = $S
$w.U.Cand.data.resultData.runData[$nAp][0].data.main[0][0].json = [ordered]@{ resultats = @([ordered]@{ capacite = 'eos.consulter'; competence = 'eos'; cc2 = [ordered]@{ statut = 'ok'; resultat = [ordered]@{ passages = $S }; explications = @($S); prescriptions = $S } }) }
$w.U.Cand.data.resultData.runData[$PC[1]] = $S
$w.U.Cand.data.resultData.lastNodeExecuted = $S
Verif-Temoin-Forme $w 'temoin dans les champs diagnostiques'
$r = Bout $w.M
Chercher $r 'temoin des champs de D-OUT-1b, point d entree' 3

# ================================================================ LX-16 : cible fermee (E-2)
Verif 'LX-16' (@($profilT.motifs.cible_fermee).Count -eq 0 -and @($profilT.motifs.refus_appelant).Count -eq 0 -and @($profilT.motifs.refus_fournisseur).Count -eq 0 -and @($profilT.motifs.authentification).Count -eq 0 -and @($profilT.motifs.delai).Count -eq 0) 'profil livre : aucun motif hors GARDE_BUDGET'
foreach ($texte in @('cible fermee (texte invente)', 'MOTIF-INVENTE-CIBLE', 'refus invente 403')) {
    $m = New-Monde; $t = Add-Tour $m 'CAS-1' 1 100 'F5'; $t.Appels.data.resultData.error.message = $texte
    $r = Lancer $m
    $ap = $r.Json.executions[0].candidat.appels[0]
    Verif 'LX-16' ($ap.rattachement -ceq 'reference' -and $ap.classe_erreur -ceq 'autre' -and $ap.origine -ceq 'autre') ('profil livre : origine autre (' + $texte + ')')
}

# ================================================================ LX-18 : garde de racine de test (SEC-LEC-C5, par. 2 (b))
# Cibles inventees seulement : aucun alias du dossier restreint, aucun subst, partage ni lien physique.
$m = New-Monde; [void](Add-Tour $m 'CAS-1' 1 100)
function Garde-Refus {
    param([string]$RacineLue, [string]$Libelle)
    $avantLectures = $global:LecLectures
    $r = Lancer $m -Surcharge @{ RacineTest = $RacineLue }
    Verif 'LX-18' ($r.Code -eq 2 -and $r.Lignes -clike '*motif=racine_test*' -and $r.Requetes -eq 0 -and $r.Chemins.Count -eq 0 -and $null -eq $r.Json) ($Libelle + ' : code 2, motif racine_test, aucune requete')
    Verif 'LX-18' ($global:LecLectures -eq $avantLectures -and -not [System.IO.Directory]::Exists((Join-Path $r.Racine 'sortie'))) ($Libelle + ' : ni cle ni URL lue, aucun dossier de sortie')
    Verif 'LX-18' ($RacineLue.Length -eq 0 -or $r.Lignes.IndexOf($RacineLue, [System.StringComparison]::OrdinalIgnoreCase) -lt 0) ($Libelle + ' : chemin absent du message')
}
function Garde-Admise {
    param([string]$RacineLue, [string]$Libelle)
    $r = Lancer $m -Surcharge @{ RacineTest = $RacineLue }
    Verif 'LX-18' ($r.Code -eq 0 -and $r.Json.verdicts.recoupement -ceq 'sans_ecart') ($Libelle + ' : racine admise, code 0 (obtenu ' + $r.Code + ')')
}

# Deux dossiers du repertoire de passage : une racine complete, qui porte elle-meme une sous-racine complete.
$cible = New-Racine
$sousCible = Join-Path $cible 'sous'
if ([System.IO.Directory]::Exists($sousCible)) { throw 'racine d epreuve deja presente' }
[void][System.IO.Directory]::CreateDirectory($sousCible)
[System.IO.File]::WriteAllText((Join-Path $sousCible 'cle_api.txt'), $CLE, $utf8)
[System.IO.File]::WriteAllText((Join-Path $sousCible 'url_base.txt'), 'https://fictif.invalid', $utf8)
$vide = Join-Path $bac 'dossier_sans_fichiers'
[void][System.IO.Directory]::CreateDirectory($vide)
$horsBase = 'C:\chemin-fictif-lec-' + [guid]::NewGuid().ToString('N')
$lettre = 'Q'; if ($baseTemp.StartsWith('Q', [System.StringComparison]::OrdinalIgnoreCase)) { $lettre = 'R' }
$autreLettre = $lettre + $baseTemp.Substring(1) + 'racine-fictive'

# Temoins : les memes dossiers, designes directement, sont admis.
Garde-Admise $cible 'temoin : racine sous le repertoire de passage'
Garde-Admise $sousCible 'temoin : sous-racine'

# Pendant les refus, la lecture de la cle et de l'URL est remplacee par un compteur qui echoue.
$global:LecLectures = 0
$lectureCle = ${function:Read-N8nCle}; $lectureUrl = ${function:Read-N8nUrlBase}
$dossierCourant = [System.Environment]::CurrentDirectory
try {
    ${function:Read-N8nCle} = { param($Fichier) $global:LecLectures++; throw 'lecture interdite pendant les refus' }
    ${function:Read-N8nUrlBase} = { param($Fichier) $global:LecLectures++; throw 'lecture interdite pendant les refus' }
    # le compteur voit bien une lecture quand la racine est admise
    $r = Lancer $m -Surcharge @{ RacineTest = $cible }
    Verif 'LX-18' ($r.Code -eq 1 -and $global:LecLectures -eq 1 -and $r.Requetes -eq 0) 'temoin du compteur : racine admise, lecture tentee'
    # point 1 : texte brut
    [System.Environment]::CurrentDirectory = $bac
    Garde-Refus ('r' + $script:nRun) 'chemin relatif'
    [System.Environment]::CurrentDirectory = $dossierCourant
    Garde-Refus ($cible.Replace('\', '/')) 'separateurs obliques'
    Garde-Refus ($cible + ':flux') 'second deux-points'
    Garde-Refus '\\serveur-fictif.invalid\partage\racine' 'UNC en .invalid'
    Garde-Refus '\\?\C:\chemin-fictif-lec\racine' 'prefixe de peripherique \\?\'
    Garde-Refus '\\.\C:\chemin-fictif-lec\racine' 'prefixe de peripherique \\.\'
    # point 2 : liste d'admission
    Garde-Refus $horsBase 'dossier inexistant hors base'
    Garde-Refus $autreLettre 'autre lettre, meme suite de chemin'
    # point 3 : presence et attributs
    Garde-Refus (Join-Path $bac 'dossier_absent') 'dossier absent sous la base'
    Garde-Refus $vide 'fichiers de cle et d URL absents'
    # point 3 : jonction entre deux dossiers du repertoire de passage
    $jonction = Join-Path $bac 'jonction_garde'
    if ([System.IO.Directory]::Exists($jonction) -or [System.IO.File]::Exists($jonction)) { throw 'jonction deja presente' }
    [void](New-Item -ItemType Junction -Path $jonction -Target $cible)
    Verif 'LX-18' ([System.IO.File]::GetAttributes($jonction).HasFlag([System.IO.FileAttributes]::ReparsePoint)) 'jonction creee'
    Garde-Refus $jonction 'racine de test en jonction'
    Garde-Refus (Join-Path $jonction 'sous') 'jonction en composant intermediaire'
} finally {
    [System.Environment]::CurrentDirectory = $dossierCourant
    ${function:Read-N8nCle} = $lectureCle
    ${function:Read-N8nUrlBase} = $lectureUrl
}

# Base d'admission independante de TEMP et TMP.
$ancienTemp = $env:TEMP; $ancienTmp = $env:TMP
try {
    $env:TEMP = $lettre + ':\temp-fictif'; $env:TMP = $env:TEMP
    Garde-Admise $cible 'TEMP et TMP detournes : racine sous la base toujours admise'
    $r = Lancer $m -Surcharge @{ RacineTest = ($env:TEMP + '\racine') }
    Verif 'LX-18' ($r.Code -eq 2 -and $r.Lignes -clike '*motif=racine_test*' -and $r.Requetes -eq 0) 'TEMP et TMP detournes : racine sous ces variables refusee'
} finally { $env:TEMP = $ancienTemp; $env:TMP = $ancienTmp }

# Point d'entree, processus neuf : meme refus sur la jonction.
$racine = New-Racine; $in = Ecrire-Entrees $m $racine $null $null
$r = Enfant $fEntree @('-Agent', 'QUALYS', '-Operation', 'fenetre', '-Fenetre', 'campagne', '-Liste', $in.Liste, '-ListeSha256', $in.Sha, '-Envois', $in.Envois, '-DossierSortie', (Join-Path $racine 'sortie'), '-ModeTest', '-RacineTest', $jonction, '-SimulateurTest', $fSim) $null
Verif 'LX-18' ($r.Code -eq 2 -and $r.Sortie -clike '*motif=racine_test*' -and $r.Erreur.Length -eq 0 -and -not [System.IO.Directory]::Exists((Join-Path $racine 'sortie'))) 'point d entree : jonction refusee, code 2'

# Retrait de la jonction seule (sans recursion) : la cible reste entiere.
[System.IO.Directory]::Delete($jonction, $false)
Verif 'LX-18' (-not [System.IO.Directory]::Exists($jonction) -and [System.IO.File]::Exists((Join-Path $cible 'cle_api.txt')) -and [System.IO.File]::Exists((Join-Path $sousCible 'url_base.txt'))) 'jonction retiree, cible intacte'

# ================================================================ LX-1, LX-2 : bilan
$apres = @((Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($fModule))), (Get-LecSha256Octets ([System.IO.File]::ReadAllBytes($fAcces))))
Verif 'LX-1' (Egal $empreinteAvant $apres) 'les deux fichiers d outils lus : empreintes identiques avant et apres'
Verif 'LX-2' ($global:LecReseau -eq 0) 'transport reel jamais appele'
Verif 'LX-2' ($script:violations -eq 0) ('requetes en processus toutes dans la table (violations ' + $script:violations + ')')

$total = 0; $rates = 0
foreach ($k in ($script:res.Keys | Sort-Object { [int]($_ -replace 'LX-', '') })) {
    $ok = $script:res[$k][0]; $ko = $script:res[$k][1]; $total += $ok + $ko; $rates += $ko
    Write-Output ($k + ' : ' + $ok + ' reussis, ' + $ko + ' echoues')
}
foreach ($e in $script:echecs) { Write-Output ('ECHEC ' + $e) }
Write-Output ('total : ' + $total + ' verifications, ' + $rates + ' echecs ; bac : ' + $bac)
$global:LecSim = $null
}
finally {
    $motifDestruction = $null
    # La jonction de LX-18 est retiree seule, sans recursion, avant la destruction. Si elle subsiste, aucune destruction recursive.
    $jonctionRestante = $false
    if ($null -ne $jonction) {
        try { if ([System.IO.Directory]::Exists($jonction)) { [System.IO.Directory]::Delete($jonction, $false) } }
        catch { $motifDestruction = $_.Exception.GetType().Name }
        $jonctionRestante = [System.IO.Directory]::Exists($jonction)
        if ($jonctionRestante) { Write-Output ('jonction : ECHEC du retrait, destruction non tentee : ' + $jonction) }
    }
    try { if (-not $jonctionRestante -and [System.IO.Directory]::Exists($bac)) { [System.IO.Directory]::Delete($bac, $true) } }
    catch { $motifDestruction = $_.Exception.GetType().Name }
    $bacDetruit = -not [System.IO.Directory]::Exists($bac)
    if ($bacDetruit) { Write-Output ('destruction : repertoire de passage absent : ' + $bac) }
    else { Write-Output ('destruction : ECHEC, repertoire de passage encore present (' + $motifDestruction + ') : ' + $bac) }
}
if (($rates -gt 0) -or (-not $bacDetruit)) { exit 1 }
exit 0
