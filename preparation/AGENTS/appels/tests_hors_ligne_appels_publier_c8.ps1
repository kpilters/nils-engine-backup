# tests_hors_ligne_appels_publier_c8.ps1 -- tests hors ligne de la cible C8GrPyxjt2ZQcyGs de outils\appels_publier.ps1 (mission GR-PUB-C8, O-5).
# n8n est SIMULE : aucun reseau, cle et adresse FICTIVES, definition SYNTHETIQUE, aucune sortie hors d'un dossier temporaire.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1
# -CopieLue <fichier> (facultatif) : controle EN MEMOIRE d'une copie de lecture de la cible ; rien n'en est ecrit ni affiche.
param([string]$CopieLue)
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\appels_publier_commun.ps1')
$U8 = New-Object System.Text.UTF8Encoding($false)
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('publier_c8_tests_' + [guid]::NewGuid().ToString('N'))
$Racine = Join-Path $Tmp 'n8n'
[void](New-Item -ItemType Directory -Force -Path $Racine)
$Cle = 'CLE-FICTIVE-publier-0123456789abcdef'
$Hote = 'n8n-fictif.exemple.test'
[System.IO.File]::WriteAllText((Join-Path $Racine 'cle_api.txt'), $Cle, $U8)
[System.IO.File]::WriteAllText((Join-Path $Racine 'url_base.txt'), ('https://' + $Hote), $U8)
$C8 = 'C8GrPyxjt2ZQcyGs'
$Fiches = 'ahNoCB9QJL9cEMRG'
$Memoire = 'sTxAGrW9Zt5mpnQn'
$Cred = 'RnVmtAcnLn3TDf0f'

$script:Resultats = New-Object System.Collections.ArrayList
$script:Toutes = New-Object System.Collections.ArrayList
function T {
    param([string]$E, [string]$Nom, [scriptblock]$Bloc)
    $ok = $false; $msg = ''
    try { $s = @(& $Bloc); if ($s.Count -ge 1 -and $s[$s.Count - 1] -eq $true) { $ok = $true } else { $msg = 'resultat faux' } }
    catch { $msg = 'exception : ' + $_.Exception.Message }
    [void]$script:Resultats.Add(@{ E = $E; Nom = $Nom; Ok = $ok })
    if (-not $ok) { Write-Output ('ECHEC ' + $E + ' : ' + $Nom + ' -- ' + $msg) }
}

# ------------------------------------------------------------------ definition synthetique et instance simulee
function New-Pg {
    param([string]$Nom, [string]$Credentials = ('{"postgres":{"id":"' + $Cred + '","name":"CRED_FICTIF"}}'), [string]$Type = 'n8n-nodes-base.postgres')
    $t = '{"name":"' + $Nom + '","type":"' + $Type + '","typeVersion":2.6,"parameters":{"query":"select CONTENU_DE_NOEUD"}'
    if ($Credentials) { $t += ',"credentials":' + $Credentials }
    return ($t + '}')
}
function New-Noeud { param([string]$Nom, [string]$Type) return ('{"name":"' + $Nom + '","type":"' + $Type + '","typeVersion":2,"parameters":{}}') }
$Declencheur = New-Noeud 'Appel' 'n8n-nodes-base.executeWorkflowTrigger'
$Autres = @((New-Noeud 'Code' 'n8n-nodes-base.code'), (New-Noeud 'Si' 'n8n-nodes-base.if'),
    '{"name":"Http","type":"n8n-nodes-base.httpRequest","typeVersion":4.2,"parameters":{},"credentials":{"openAiApi":{"id":"FICTIF0000000001","name":"CRED_FICTIF_2"}}}',
    (New-Noeud 'Note' 'n8n-nodes-base.stickyNote'))
function New-Noeuds {
    param([string]$Pg1 = (New-Pg 'Lire A'), [string]$Pg2 = (New-Pg 'Lire B'), [string[]]$Extra = @(), [string]$Entree = $Declencheur)
    return ('[' + ((@($Entree) + $Autres + @($Pg1, $Pg2) + $Extra | Where-Object { $_ }) -join ',') + ']')
}
$NoeudsDefaut = New-Noeuds
$Liens = '{"Appel":{"main":[[{"node":"Code","type":"main","index":0}]]}}'
$ReglagesAvant = '{"executionOrder":"v1","availableInMCP":true,"saveDataSuccessExecution":"all","executionTimeout":30,"callerPolicy":"workflowsFromSameOwner"}'
$ReglagesPublies = '{"executionOrder":"v1","availableInMCP":false,"saveDataSuccessExecution":"none","executionTimeout":30,"callerPolicy":"workflowsFromAList","callerIds":"QsgMYbHgIoSNeYG2","saveDataErrorExecution":"none","saveManualExecutions":false,"saveExecutionProgress":false}'
function New-Wf {
    param([hashtable]$Maj = @{})
    $w = @{ id = $C8; nom = '"NOM_FICTIF (RECETTE)"'; noeuds = $NoeudsDefaut; liens = $Liens; reglages = $ReglagesAvant; actif = $false; version = 'v-1'; publiee = $null; archive = $false; extra = '' }
    foreach ($k in $Maj.Keys) { $w[$k] = $Maj[$k] }
    return $w
}
function ConvertTo-Wf {
    param($W)
    $t = '{"id":"' + $W.id + '","name":' + $W.nom + ',"active":' + ([string]$W.actif).ToLower() + ',"isArchived":' + ([string]$W.archive).ToLower() + ',"versionId":"' + $W.version + '",'
    if ($W.publiee) { $t += '"activeVersionId":"' + $W.publiee + '","activeVersion":{"versionId":"' + $W.publiee + '","nodes":' + $W.noeuds + ',"connections":' + $W.liens + '},' }
    else { $t += '"activeVersionId":null,"activeVersion":null,' }
    $t += '"nodes":' + $W.noeuds + ',"connections":' + $W.liens + ',"settings":' + $W.reglages
    if ($W.extra) { $t += ',' + $W.extra }
    return ($t + '}')
}
$script:Sim = $null
function Reset-Sim {
    param($Wf = $null)
    if ($null -eq $Wf) { $Wf = New-Wf }
    $script:Sim = @{ Wf = $Wf; Req = (New-Object System.Collections.ArrayList); Put = @(); Activer = 'ok'; Desactiver = 'ok'; Api = 'ok'; NbPut = 0 }
}
function Invoke-Sim {
    # Put : liste, par PUT, de 'ok', 'refus' ou d'un bloc appliquant une alteration. Activer : 'ok', 'refus', 'sans_effet', 'applique_puis_500' ou un bloc.
    param($Req)
    $s = $script:Sim
    [void]$s.Req.Add($Req)
    $m = [regex]::Match($Req.Chemin, '^/workflows/([A-Za-z0-9]+)(/activate|/deactivate)?$')
    if (-not $m.Success -or $m.Groups[1].Value -cne $s.Wf.id) { return @{ Statut = 404; Corps = '{}' } }
    $w = $s.Wf
    if ($Req.Methode -ceq 'GET') { return @{ Statut = 200; Corps = (ConvertTo-Wf $w) } }
    if ($Req.Methode -ceq 'POST' -and $m.Groups[2].Value -ceq '/activate') {
        $a = $s.Activer
        if ($a -is [string] -and $a -ceq 'refus') { return @{ Statut = 400; Corps = '{}' } }
        if ($a -is [string] -and $a -ceq 'sans_effet') { return @{ Statut = 200; Corps = '{}' } }
        $w.actif = $true; $w.publiee = $w.version
        if ($a -is [scriptblock]) { & $a $w }
        elseif ($a -ceq 'applique_puis_500') { return @{ Statut = 500; Corps = '{}' } }
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    if ($Req.Methode -ceq 'POST') {
        if ($s.Desactiver -ceq 'refus') { return @{ Statut = 400; Corps = '{}' } }
        $w.actif = $false; $w.publiee = $null
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    if ($Req.Methode -ceq 'PUT') {
        $s.NbPut++
        $mode = $(if ($s.NbPut -le @($s.Put).Count) { @($s.Put)[$s.NbPut - 1] } else { 'ok' })
        if ($mode -is [string] -and $mode -ceq 'refus') { return @{ Statut = 400; Corps = ('{"message":"refus simule ' + $Hote + '"}') } }
        if ($s.Api -ceq 'refuse_mcp' -and $Req.Corps.Contains('"availableInMCP"')) { return @{ Statut = 400; Corps = '{}' } }
        foreach ($x in (Get-AppelsMembres $Req.Corps)) {
            if ($x.Nom -ceq 'name') { $w.nom = $x.Valeur } elseif ($x.Nom -ceq 'nodes') { $w.noeuds = $x.Valeur }
            elseif ($x.Nom -ceq 'connections') { $w.liens = $x.Valeur }
            elseif ($x.Nom -ceq 'settings') {
                $liste = Get-AppelsMembres $x.Valeur
                $anciens = Get-AppelsMembres $w.reglages
                if ($s.Api -ceq 'ignore_mcp') { $liste = @($liste | Where-Object { $_.Nom -cne 'availableInMCP' }) + @($anciens | Where-Object { $_.Nom -ceq 'availableInMCP' }) }
                $w.reglages = ConvertTo-AppelsObjetTexte $liste
            }
        }
        $w.version = 'v-' + (1 + $s.NbPut)
        if ($mode -is [scriptblock]) { & $mode $w }
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    return @{ Statut = 405; Corps = '{}' }
}
$Transport = { param($r) Invoke-Sim $r }
$script:NbDossier = 0
function New-Base { $script:NbDossier++; return (Join-Path $Tmp ('s' + $script:NbDossier)) }
function Outil {
    param([hashtable]$P = @{}, [string]$Base = (New-Base))
    $r = Invoke-AppelsPublier @P -ModeTest -RacineTest $Racine -SortieTest $Base -Transport $Transport
    [void]$script:Toutes.Add($r.Texte); $r.Base = $Base; return $r
}
function Get-Etat { param($W) return (Get-AppelsEmpreinteEtat (ConvertFrom-Json -InputObject (ConvertTo-Wf $W))) }
$script:NbGo = 0
function New-Go { $script:NbGo++; return ('GO_PUB_C8TEST' + $script:NbGo) }
function Ecrire {
    param([string]$Base = (New-Base), [hashtable]$Maj = @{})
    $p = @{ Mode = 'ecrire'; Cible = $script:Sim.Wf.id; GoRef = (New-Go); EtatAttendu = (Get-Etat $script:Sim.Wf) }
    foreach ($k in $Maj.Keys) { $p[$k] = $Maj[$k] }
    return (Outil -P $p -Base $Base)
}
function Get-Verbes { return ((@($script:Sim.Req) | ForEach-Object { if ($_.Chemin -cmatch '/activate$') { 'ACT' } elseif ($_.Chemin -cmatch '/deactivate$') { 'DES' } else { $_.Methode } }) -join ',') }
function Get-Fichiers { param($Base, [string]$Sous) $d = Join-Path $Base $Sous; if (-not (Test-Path $d)) { return @() }; return @(Get-ChildItem -LiteralPath $d -Recurse -File) }
function Get-Sauvegardes { param($Base) return @(Get-Fichiers $Base 'apports\sauvegardes') }
function Get-Consommes { param($Base) return @(Get-Fichiers $Base 'journal\go' | Where-Object { $_.Name -clike 'GO_PUB_*.consomme' }) }
function Test-Marque { param($Base) return (Test-Path (Join-Path $Base ('journal\go\publication_' + $C8 + '.ecrit'))) }
function Test-NonPublie { return ((-not $script:Sim.Wf.actif) -and (-not $script:Sim.Wf.publiee)) }
function Get-CanonTexte { param([string]$T) return (ConvertTo-N8nCanon -V (ConvertFrom-Json -InputObject $T)) }
function Test-Origine {
    $w = $script:Sim.Wf; $o = New-Wf
    return ((Test-NonPublie) -and $w.noeuds -ceq $o.noeuds -and $w.liens -ceq $o.liens -and $w.nom -ceq $o.nom -and (Get-CanonTexte $w.reglages) -ceq (Get-CanonTexte $o.reglages))
}

# ================================================================== structure
T 'S' 'cibles : exactement trois ; reglees : fiches et competence seulement' {
    (($script:PublierCibles -join ',') -ceq ($Fiches + ',' + $Memoire + ',' + $C8)) -and (($script:PublierCiblesReglees -join ',') -ceq ($Fiches + ',' + $C8))
}
T 'S' 'reglages forces : liste et valeurs exactes d O-5' {
    $v = (@($script:PublierReglagesFiches.Keys) | ForEach-Object { $_ + '=' + $script:PublierReglagesFiches[$_] }) -join ';'
    $v -ceq 'callerPolicy="workflowsFromAList";callerIds="QsgMYbHgIoSNeYG2";saveDataSuccessExecution="none";saveDataErrorExecution="none";saveManualExecutions=false;saveExecutionProgress=false;availableInMCP=false'
}
T 'S' 'credential exige et types admis : constantes exactes' {
    ($script:PublierCredentialPostgres -ceq $Cred) -and (($script:PublierTypesCompetence -join ',') -ceq 'n8n-nodes-base.executeWorkflowTrigger,n8n-nodes-base.code,n8n-nodes-base.if,n8n-nodes-base.httpRequest,n8n-nodes-base.postgres,n8n-nodes-base.stickyNote')
}
T 'S' 'point d ecriture : PUT admis sur la competence, refuse sur la memoire ; Appels et autre casse refuses' {
    Reset-Sim; New-AppelsContexte; $script:Ctx.Transport = $Transport; $script:Ctx.Base = 'https://n8n-fictif.exemple.test/api/v1'; $c = @()
    foreach ($x in @(@('remplacer', $Memoire), @('remplacer', 'QsgMYbHgIoSNeYG2'), @('publier', 'QsgMYbHgIoSNeYG2'), @('publier', $C8.ToLower()), @('supprimer', $C8))) {
        try { [void](Send-PubliEcriture -Action $x[0] -Cible $x[1] -Corps '{}') } catch { $c += $_.Exception.Data['n8n_code'] }
    }
    $n = $script:Sim.Req.Count
    $st = Send-PubliEcriture -Action 'remplacer' -Cible $C8 -Corps '{}'
    $script:Ctx = $null
    (($c -join ',') -ceq 'P2,P2,P2,P2,P1') -and ($n -eq 0) -and ($st -eq 200) -and ((Get-Verbes) -ceq 'PUT')
}
T 'S' 'nom de sauvegarde de la competence admis par le motif' { ('publication_20261203T010000000Z_' + $C8 + '_GO_PUB_XXXX_ecriture.json') -cmatch $script:PublierMotifSauvegarde }

# ================================================================== lecture et refus avant ecriture
T 'L' 'lire : un GET sur la cible ; conditions remplies sur l etat non publie ouvert ; aucun contenu' {
    Reset-Sim; $r = Outil -P @{ Cible = $C8 }
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET') -and ($script:Sim.Req[0].Chemin -ceq ('/workflows/' + $C8)) -and $r.Texte.Contains('conditions_non_remplies=aucune') -and
        $r.Texte.Contains('succes=all erreur=absent manuelles=absent progression=absent connecteur=true') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and ($r.Texte -cnotmatch 'CONTENU_DE_NOEUD|NOM_FICTIF|CRED_FICTIF')
}
$z = '0' * 64
$params = [ordered]@{
    'connecteur maintenu sur la competence' = @{ P = @{ Mode = 'ecrire_connecteur_maintenu'; Cible = $C8; GoRef = 'GO_PUB_XXXX'; EtatAttendu = $z }; C = 'P2' }
    'competence en autre casse' = @{ P = @{ Cible = $C8.ToUpper() }; C = 'P2' }
    'competence et fiches ensemble' = @{ P = @{ Cible = ($C8 + ',' + $Fiches) }; C = 'P2' }
    'ecrire sans -GoRef' = @{ P = @{ Mode = 'ecrire'; Cible = $C8; EtatAttendu = $z }; C = 'P3' }
    'ecrire sans -EtatAttendu' = @{ P = @{ Mode = 'ecrire'; Cible = $C8; GoRef = 'GO_PUB_XXXX' }; C = 'P5' }
}
foreach ($k in $params.Keys) {
    $script:Cas = $params[$k]
    T 'L' ($k + ' : refus, aucune requete') { Reset-Sim; $r = Outil -P $script:Cas.P; ($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS ' + $script:Cas.C + ' ')) -and ($script:Sim.Req.Count -eq 0) -and (@(Get-Consommes $r.Base).Count -eq 0) }
}
T 'L' 'etat different de l attendu : refus P5 apres un GET' { Reset-Sim; $r = Ecrire -Maj @{ EtatAttendu = $z }; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P5') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) }

$refus = [ordered]@{}
foreach ($t in @('n8n-nodes-base.webhook', 'n8n-nodes-base.scheduleTrigger', 'n8n-nodes-base.manualTrigger', 'n8n-nodes-base.errorTrigger', 'n8n-nodes-base.formTrigger', '@n8n/n8n-nodes-langchain.chatTrigger', '@n8n/n8n-nodes-langchain.mcpTrigger', 'n8n-nodes-base.cron')) {
    $refus['declencheur en plus ' + $t] = @{ N = (New-Noeuds -Extra @(New-Noeud 'X' $t)); C = 'DECLENCHEUR_NON_ADMIS' }
}
foreach ($t in @('n8n-nodes-base.emailReadImap', 'n8n-nodes-base.wait', 'n8n-nodes-base.form', 'n8n-nodes-base.Code', 'n8n-nodes-base.postgresTool', 'communaute.inconnu')) {
    $refus['type hors liste ' + $t] = @{ N = (New-Noeuds -Extra @(New-Noeud 'X' $t)); C = 'TYPE_DE_NOEUD_NON_ADMIS' }
}
$refus['webhook desactive'] = @{ N = (New-Noeuds -Extra @('{"name":"W","type":"n8n-nodes-base.webhook","disabled":true,"parameters":{}}')); C = 'DECLENCHEUR_NON_ADMIS' }
$refus['sans declencheur d appel'] = @{ N = (New-Noeuds -Entree ''); C = 'DECLENCHEUR_NON_ADMIS' }
$K = 'CREDENTIAL_POSTGRES_NON_CONFORME'
$refus['credential autre sur un des deux noeuds'] = @{ N = (New-Noeuds -Pg2 (New-Pg 'Lire B' '{"postgres":{"id":"FICTIF0000000002","name":"CRED_FICTIF"}}')); C = $K }
$refus['credential absent'] = @{ N = (New-Noeuds -Pg1 (New-Pg 'Lire A' '')); C = $K }
$refus['credential d un autre type seulement'] = @{ N = (New-Noeuds -Pg1 (New-Pg 'Lire A' ('{"mySql":{"id":"' + $Cred + '"}}'))); C = $K }
$refus['identifiant en autre casse'] = @{ N = (New-Noeuds -Pg1 (New-Pg 'Lire A' ('{"postgres":{"id":"' + $Cred.ToLower() + '"}}'))); C = $K }
$refus['cle Postgres en autre casse'] = @{ N = (New-Noeuds -Pg1 (New-Pg 'Lire A' ('{"Postgres":{"id":"' + $Cred + '"}}'))); C = $K }
$refus['identifiant en tableau'] = @{ N = (New-Noeuds -Pg1 (New-Pg 'Lire A' ('{"postgres":{"id":["' + $Cred + '"]}}'))); C = $K }
$refus['nom exact mais identifiant absent'] = @{ N = (New-Noeuds -Pg1 (New-Pg 'Lire A' ('{"postgres":{"name":"' + $Cred + '"}}'))); C = $K }
$refus['aucun noeud PostgreSQL'] = @{ N = (New-Noeuds -Pg1 '' -Pg2 ''); C = $K }
$refus['autre noeud portant un credential postgres different'] = @{ N = (New-Noeuds -Extra @(New-Pg 'C' '{"postgres":{"id":"FICTIF0000000002"}}' 'n8n-nodes-base.code')); C = $K }
foreach ($k in $refus.Keys) {
    $script:Cas = $refus[$k]
    T 'L' ($k + ' : refus P6, un GET, aucune ecriture ; annonce aussi par lire') {
        Reset-Sim (New-Wf @{ noeuds = $script:Cas.N }); $r = Ecrire; $v = Get-Verbes
        Reset-Sim (New-Wf @{ noeuds = $script:Cas.N }); $l = Outil -P @{ Cible = $C8 }
        ($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS P6 : [^\n]*' + $script:Cas.C)) -and ($v -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and ($l.Texte -cmatch ('conditions_non_remplies=[^\n]*' + $script:Cas.C))
    }
}
$etats = [ordered]@{
    'deja publie' = @{ M = @{ actif = $true; publiee = 'v-1' }; C = 'DEJA_PUBLIE' }
    'archive' = @{ M = @{ archive = $true }; C = 'ARCHIVE' }
    'donnees epinglees' = @{ M = @{ extra = '"pinData":{"Appel":[1]}' }; C = 'DONNEES_EPINGLEES' }
    'donnees statiques' = @{ M = @{ extra = '"staticData":{"a":1}' }; C = 'DONNEES_STATIQUES' }
}
foreach ($k in $etats.Keys) {
    $script:Cas = $etats[$k]
    T 'L' ($k + ' : refus P6') { Reset-Sim (New-Wf $script:Cas.M); $r = Ecrire; ($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS P6 : [^\n]*' + $script:Cas.C)) -and ((Get-Verbes) -ceq 'GET') }
}
T 'L' 'fiches et memoire : ni liste de types ni credential exiges (comportement inchange)' {
    $n = New-Noeuds -Pg1 (New-Pg 'Lire A' '{"postgres":{"id":"FICTIF0000000002"}}') -Extra @(New-Noeud 'S' 'n8n-nodes-base.set')
    Reset-Sim (New-Wf @{ id = $Fiches; noeuds = $n }); $a = Outil -P @{ Cible = $Fiches }
    Reset-Sim (New-Wf @{ id = $Memoire; noeuds = $n; reglages = '{"callerPolicy":"workflowsFromAList","callerIds":"QsgMYbHgIoSNeYG2"}' }); $b = Outil -P @{ Cible = $Memoire }
    $a.Texte.Contains('conditions_non_remplies=aucune') -and $b.Texte.Contains('conditions_non_remplies=aucune')
}

# ================================================================== publication nominale
T 'N' 'GET, PUT, GET, activation, GET sur la seule cible ; corps exact ; noeuds a l octet ; reglages forces relus ; autres reglages gardes' {
    Reset-Sim; $r = Ecrire
    $put = @($script:Sim.Req | Where-Object { $_.Methode -ceq 'PUT' })[0]
    $att = '{"name":"NOM_FICTIF (RECETTE)","nodes":' + $NoeudsDefaut + ',"connections":' + $Liens + ',"settings":' + $ReglagesPublies + '}'
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET,ACT,GET') -and (@($script:Sim.Req | Where-Object { $_.Chemin -cnotmatch ('^/workflows/' + $C8 + '(/activate)?$') }).Count -eq 0) -and
        ($put.Corps -ceq $att) -and $script:Sim.Wf.actif -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) -and ($script:Sim.Wf.reglages -ceq $ReglagesPublies) -and
        $r.Texte.Contains('PUBLICATION CONFIRMEE : noeuds inchanges ; appelant unique, conservation coupee, connecteur coupe.') -and $r.Texte.Contains('succes=none erreur=none manuelles=false progression=false connecteur=false') -and (Test-Marque $r.Base)
}
T 'N' 'sauvegarde de l etat d avant, a l octet, nom de la cible ; sorties sans contenu' {
    Reset-Sim; $r = Ecrire; $s = @(Get-Sauvegardes $r.Base); $t = [System.IO.File]::ReadAllText($s[0].FullName, $U8)
    ($s.Count -eq 1) -and ($s[0].Name -cmatch $script:PublierMotifSauvegarde) -and $s[0].Name.Contains($C8) -and $t.Contains('"nodes":' + $NoeudsDefaut) -and $t.Contains('"settings":' + $ReglagesAvant) -and ($r.Texte -cnotmatch 'CONTENU_DE_NOEUD|NOM_FICTIF|CRED_FICTIF')
}
T 'N' 'second lancement refuse P4 ; admis avec -RelanceKris apres retour ; autres cibles non marquees' {
    $b = New-Base; Reset-Sim; $a = Ecrire -Base $b; Reset-Sim; $c = Ecrire -Base $b; $n = $script:Sim.Req.Count; Reset-Sim; $d = Ecrire -Base $b -Maj @{ RelanceKris = 'KRIS_GR_A_2' }
    ($a.Code -eq 0) -and ($c.Code -eq 2) -and ($c.Texte -match 'REFUS P4') -and ($n -eq 0) -and ($d.Code -eq 0) -and (-not (Test-Path (Join-Path $b ('journal\go\publication_' + $Fiches + '.ecrit'))))
}

# ================================================================== connecteur
T 'M' 'API refusant availableInMCP : jamais publie, code 1, cible non marquee' {
    Reset-Sim; $script:Sim.Api = 'refuse_mcp'; $r = Ecrire
    ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and (Test-Origine) -and (-not (Test-Marque $r.Base))
}
T 'M' 'API ignorant availableInMCP : jamais publie, reglages retablis, code 3' {
    Reset-Sim; $script:Sim.Api = 'ignore_mcp'; $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,GET,PUT,GET') -and (Test-Origine) -and $r.Texte.Contains('NON PUBLIE : acces par connecteur non coupe')
}

# ================================================================== reglages, noeuds et credential relus : ecarts
$alterations = [ordered]@{
    'politique perdue' = { param($w) $w.reglages = $w.reglages.Replace('workflowsFromAList', 'workflowsFromSameOwner') }
    'appelant en plus' = { param($w) $w.reglages = $w.reglages.Replace('"callerIds":"QsgMYbHgIoSNeYG2"', '"callerIds":"QsgMYbHgIoSNeYG2,FICTIF0000000003"') }
    'conservation des succes' = { param($w) $w.reglages = $w.reglages.Replace('"saveDataSuccessExecution":"none"', '"saveDataSuccessExecution":"all"') }
    'conservation des erreurs' = { param($w) $w.reglages = $w.reglages.Replace('"saveDataErrorExecution":"none"', '"saveDataErrorExecution":"all"') }
    'conservation des manuelles' = { param($w) $w.reglages = $w.reglages.Replace('"saveManualExecutions":false', '"saveManualExecutions":true') }
    'progression' = { param($w) $w.reglages = $w.reglages.Replace(',"saveExecutionProgress":false', '') }
    'delai d execution' = { param($w) $w.reglages = $w.reglages.Replace('"executionTimeout":30', '"executionTimeout":3000') }
    'credential change' = { param($w) $w.noeuds = $w.noeuds.Replace($Cred, 'FICTIF0000000002') }
    'declencheur ajoute' = { param($w) $w.noeuds = $w.noeuds.TrimEnd(']') + ',{"name":"W","type":"n8n-nodes-base.webhook","parameters":{}}]' }
}
foreach ($k in $alterations.Keys) {
    $script:Cas = $alterations[$k]
    T 'E' ('au PUT, ' + $k + ' : aucune activation, etat d origine, code 3') {
        Reset-Sim; $script:Sim.Put = @($script:Cas); $r = Ecrire
        ($r.Code -eq 3) -and ((Get-Verbes) -notmatch 'ACT') -and ($script:Sim.NbPut -eq 2) -and (Test-Origine) -and $r.Texte.Contains('RETOUR CONFIRME')
    }
    T 'E' ('a la publication, ' + $k + ' : depublication puis retablissement, une seule activation, code 3') {
        Reset-Sim; $script:Sim.Activer = $script:Cas; $r = Ecrire
        ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,ACT,GET,GET,DES,GET,PUT,GET') -and (Test-Origine)
    }
}
foreach ($a in @('refus', 'sans_effet', 'applique_puis_500')) {
    $script:Cas = $a
    T 'E' ('activation ' + $a + ' : retour a l origine, une seule activation, code 3') {
        Reset-Sim; $script:Sim.Activer = $script:Cas; $r = Ecrire; $v = Get-Verbes
        ($r.Code -eq 3) -and (([regex]::Matches($v, 'ACT')).Count -eq 1) -and ($v -cmatch 'ACT,.*DES') -and (Test-Origine)
    }
}
T 'E' 'depublication refusee : code 4, aucun PUT de retablissement, reglages restreints restes' {
    Reset-Sim; $script:Sim.Activer = $alterations['credential change']; $script:Sim.Desactiver = 'refus'; $r = Ecrire
    ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 1) -and $r.Texte.Contains('non_publie=NON_CONFIRME') -and $script:Sim.Wf.reglages.Contains('"availableInMCP":false')
}
T 'E' 'retablissement refuse : code 4, non publie, sauvegarde indiquee' {
    Reset-Sim; $script:Sim.Put = @($alterations['progression'], 'refus'); $r = Ecrire
    ($r.Code -eq 4) -and (Test-NonPublie) -and $r.Texte.Contains((Get-Sauvegardes $r.Base)[0].Name)
}

# ================================================================== restaurer : n'active jamais
function New-Ecrit {
    Reset-Sim; $r = Ecrire
    if ($r.Code -ne 0) { throw 'publication de test en echec' }
    $s = @(Get-Sauvegardes $r.Base)[0]
    $script:Sim.Req.Clear(); $script:Sim.NbPut = 0
    return @{ Base = $r.Base; P = @{ Mode = 'restaurer'; Cible = $C8; GoRef = (New-Go); EtatAttendu = (Get-Etat $script:Sim.Wf); Sauvegarde = $s.Name; EmpreinteSauvegarde = (Get-AppelsShaFichier $s.FullName) } }
}
T 'R' 'publiee : GET, depublication, GET, PUT d origine, GET ; aucune activation ; code 0' {
    $e = New-Ecrit; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET,PUT,GET') -and (Test-Origine)
}
$directs = [ordered]@{ 'credential change' = $alterations['credential change']; 'declencheur ajoute' = $alterations['declencheur ajoute']; 'delai d execution modifie' = $alterations['delai d execution'] }
foreach ($k in $directs.Keys) {
    $script:Cas = $directs[$k]
    T 'R' ($k + ' en direct : depublication quand meme, aucun PUT, aucune activation, code 4') {
        $e = New-Ecrit; & $script:Cas $script:Sim.Wf; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
        ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET') -and (Test-NonPublie)
    }
}
T 'R' 'sauvegarde de la competence refusee pour une autre cible : P8, aucune requete' {
    $e = New-Ecrit; $e.P.Cible = $Fiches; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P8') -and ($script:Sim.Req.Count -eq 0)
}
T 'R' 'depublication refusee : code 4, aucun PUT, aucune activation' {
    $e = New-Ecrit; $script:Sim.Desactiver = 'refus'; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET') -and $r.Texte.Contains('NON_CONFIRME')
}

# ================================================================== copie de lecture (facultatif, en memoire)
if ($CopieLue) {
    T 'C' 'copie lue : conditions remplies ; corps du PUT : seuls les reglages forces changent ; aucun motif de secret' {
        $octets = [System.IO.File]::ReadAllBytes($CopieLue)
        $texte = $U8.GetString($octets).TrimStart([char]0xFEFF)
        $wf = ConvertFrom-Json -InputObject $texte
        New-AppelsContexte
        $pre = Get-PubliPrealables -Cible $C8 -Wf $wf
        $corps = New-PubliCorps -Texte $texte -Modifs $script:PublierReglagesFiches
        $c = ConvertFrom-Json -InputObject $corps
        $egaux = @(@('name', 'nodes', 'connections') | Where-Object { (Get-AppelsCanon $c $_) -ceq (Get-AppelsCanon $wf $_) }).Count -eq 3
        $s = Get-N8nBrut $c 'settings'
        $hors = @(Get-PubliClesDifferentes (Get-N8nBrut $wf 'settings') $s | Where-Object { @($script:PublierReglagesFiches.Keys) -cnotcontains $_ })
        $forces = @(@($script:PublierReglagesFiches.Keys) | Where-Object { (Get-PubliCanonCle $s $_) -ceq ('=' + $script:PublierReglagesFiches[$_]) }).Count -eq 7
        $motifs = Find-AppelsSecrets -Texte (ConvertTo-AppelsObjetTexte (Select-AppelsMembres (Get-AppelsMembres $texte) $script:PublierChampsSauvegarde))
        $script:Ctx = $null
        Write-Host ('copie lue sha256=' + (Get-AppelsShaOctets $octets) + ' conditions_non_remplies=' + $(if ($pre.Count) { $pre -join ',' } else { 'aucune' }))
        ((Get-N8nChaine $wf 'id') -ceq $C8) -and ($pre.Count -eq 0) -and $egaux -and ($hors.Count -eq 0) -and $forces -and ($motifs.Count -eq 0)
    }
}

T 'P' 'aucune sortie de la serie ne contient la cle, l adresse, l hote ni un contenu de noeud' {
    @((($script:Toutes -join "`n") -split "`n") | Where-Object { $_ -cmatch 'CLE-FICTIVE-publier|n8n-fictif|exemple\.test|CONTENU_DE_NOEUD|NOM_FICTIF|CRED_FICTIF' }).Count -eq 0
}
try { Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue } catch { }
$total = $script:Resultats.Count
$ko = @($script:Resultats | Where-Object { -not $_.Ok }).Count
foreach ($e in @('S', 'L', 'N', 'M', 'E', 'R', 'C', 'P')) { Write-Output ('  ' + $e + ' : ' + @($script:Resultats | Where-Object { $_.E -ceq $e }).Count + ' tests ; ' + @($script:Resultats | Where-Object { $_.E -ceq $e -and -not $_.Ok }).Count + ' echec(s)') }
Write-Output ('Total : ' + $total + ' tests, ' + $ko + ' echec(s).')
if ($ko -gt 0) { exit 1 }
exit 0
