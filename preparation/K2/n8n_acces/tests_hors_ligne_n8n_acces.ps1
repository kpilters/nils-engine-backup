# tests_hors_ligne_n8n_acces.ps1 -- tests hors ligne de outils\n8n_acces.ps1 (mission N8N-ACCES, contrat SEC-NE-26 E1 a E27). PowerShell 5.1. Fichier ASCII.
# Transport HTTP SIMULE : aucune requete hors de la machine, aucune cle reelle (cle fictive connue), aucun fichier du dossier restreint. Les fichiers de test vivent dans un dossier temporaire.
# Une exception (PUB415) : le transport reel est essaye contre un ecouteur ephemere sur la boucle locale 127.0.0.1, avec la cle fictive.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1
# Sortie : une ligne par echec, puis le decompte par exigence ; code de sortie 0 si tout est vert, 1 sinon.
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\n8n_acces_commun.ps1')

$TagId = 'TagNils01'
$Cle = 'CLE-FICTIVE-n8n-0123456789abcdef-SECRET'
$UrlBase = 'https://n8n.exemple.test'
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('n8n_acces_tests_' + [guid]::NewGuid().ToString('N'))
[void](New-Item -ItemType Directory -Force -Path $Tmp)
$Utf8 = New-Object System.Text.UTF8Encoding($false)

# ------------------------------------------------------------------ cadre de test
$script:Resultats = New-Object System.Collections.ArrayList
function T {
    param([string]$E, [string]$Nom, [scriptblock]$Bloc)
    $ok = $false; $msg = ''
    try {
        $sortie = @(& $Bloc)
        if ($sortie.Count -ge 1 -and $sortie[$sortie.Count - 1] -eq $true) { $ok = $true } else { $msg = 'resultat faux' }
    } catch { $msg = 'exception : ' + $_.Exception.Message }
    [void]$script:Resultats.Add(@{ E = $E; Nom = $Nom; Ok = $ok; Msg = $msg })
    if (-not $ok) { Write-Output ('ECHEC ' + $E + ' : ' + $Nom + ' -- ' + $msg) }
}

# ------------------------------------------------------------------ simulateur de transport
function New-Sim {
    return @{ Wf = (New-Object System.Collections.Specialized.OrderedDictionary); Ex = (New-Object System.Collections.Specialized.OrderedDictionary); Req = (New-Object System.Collections.ArrayList); Force = (New-Object System.Collections.Specialized.OrderedDictionary); Seq = 0; ListeTout = $false; LastBody = $null; StatutCreer = 200 }
}
function Get-TagsOk { return @(, @{ id = $TagId; name = 'nils-engine' }) }
function Add-SimWf {
    param($Sim, [string]$Id, [string]$Nom, $Tags, [bool]$Active, $Nodes = @(), $Settings = @{ saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }, $Extra = $null)
    $w = [ordered]@{ id = $Id; name = $Nom; active = $Active; updatedAt = '2026-11-30T10:00:00.000Z'; tags = @($Tags); nodes = @($Nodes); connections = @{}; settings = $Settings }
    if ($Extra) { foreach ($k in $Extra.Keys) { $w[$k] = $Extra[$k] } }
    $Sim.Wf[$Id] = $w
}
function ConvertTo-Js { param($O) return (ConvertTo-Json -InputObject $O -Depth 100 -Compress) }
function Invoke-Sim {
    param($Req)
    $sim = $script:Sim
    [void]$sim.Req.Add($Req)
    $m = [string]$Req.Methode; $c = [string]$Req.Chemin
    $cle = $m + ' ' + $c
    foreach ($k in @($sim.Force.Keys)) {
        if ($cle -like $k) {
            $f = $sim.Force[$k]
            if ($f.Throw) { throw $f.Throw }
            return @{ Statut = $f.Statut; Corps = $f.Corps }
        }
    }
    if ($m -eq 'GET' -and $c -like '/workflows?tags=*') {
        $liste = @()
        foreach ($id in $sim.Wf.Keys) {
            $w = $sim.Wf[$id]
            $tagge = $false
            foreach ($t in @($w.tags)) { if ($t.id -eq $TagId) { $tagge = $true } }
            if ($sim.ListeTout -or $tagge) { $liste += , $w }
        }
        return @{ Statut = 200; Corps = (ConvertTo-Js ([ordered]@{ data = $liste; nextCursor = $null })) }
    }
    $mm = [regex]::Match($c, '^/workflows/([A-Za-z0-9]+)$')
    if ($mm.Success) {
        $id = $mm.Groups[1].Value
        if (-not $sim.Wf.Contains($id)) { return @{ Statut = 404; Corps = '{"message":"not found"}' } }
        if ($m -eq 'GET') { return @{ Statut = 200; Corps = (ConvertTo-Js $sim.Wf[$id]) } }
        if ($m -eq 'DELETE') { $w = $sim.Wf[$id]; $sim.Wf.Remove($id); return @{ Statut = 200; Corps = (ConvertTo-Js $w) } }
        if ($m -eq 'PUT') {
            $sim.LastBody = [string]$Req.Corps
            $b = $Req.Corps | ConvertFrom-Json
            $w = $sim.Wf[$id]
            $w['name'] = $b.name; $w['nodes'] = $b.nodes; $w['connections'] = $b.connections; $w['settings'] = $b.settings
            return @{ Statut = 200; Corps = (ConvertTo-Js $w) }
        }
    }
    if ($m -eq 'POST' -and $c -eq '/workflows') {
        $sim.LastBody = [string]$Req.Corps
        $b = $Req.Corps | ConvertFrom-Json
        $sim.Seq++
        $id = 'NewWf' + $sim.Seq
        $w = [ordered]@{ id = $id; name = $b.name; active = $false; updatedAt = '2026-11-30T10:00:00.000Z'; tags = @(); nodes = $b.nodes; connections = $b.connections; settings = $b.settings }
        $sim.Wf[$id] = $w
        return @{ Statut = $sim.StatutCreer; Corps = (ConvertTo-Js $w) }
    }
    $mm = [regex]::Match($c, '^/workflows/([A-Za-z0-9]+)/tags$')
    if ($mm.Success -and $m -eq 'PUT') {
        $id = $mm.Groups[1].Value
        if (-not $sim.Wf.Contains($id)) { return @{ Statut = 404; Corps = '{"message":"not found"}' } }
        $b = $Req.Corps | ConvertFrom-Json
        $tags = @(); foreach ($t in @($b)) { $tags += , @{ id = $t.id; name = 'nils-engine' } }
        $sim.Wf[$id]['tags'] = $tags
        return @{ Statut = 200; Corps = (ConvertTo-Json -InputObject $tags -Depth 10 -Compress) }
    }
    $mm = [regex]::Match($c, '^/workflows/([A-Za-z0-9]+)/(activate|deactivate)$')
    if ($mm.Success -and $m -eq 'POST') {
        $id = $mm.Groups[1].Value
        if (-not $sim.Wf.Contains($id)) { return @{ Statut = 404; Corps = '{"message":"not found"}' } }
        $sim.Wf[$id]['active'] = ($mm.Groups[2].Value -eq 'activate')
        return @{ Statut = 200; Corps = (ConvertTo-Js $sim.Wf[$id]) }
    }
    $mm = [regex]::Match($c, '^/executions\?workflowId=([A-Za-z0-9]+)&limit=20$')
    if ($mm.Success -and $m -eq 'GET') {
        $liste = @()
        foreach ($k in $sim.Ex.Keys) { $o = $sim.Ex[$k] | ConvertFrom-Json; if ([string]$o.workflowId -eq $mm.Groups[1].Value) { $liste += , $o } }
        return @{ Statut = 200; Corps = (ConvertTo-Js ([ordered]@{ data = $liste; nextCursor = $null })) }
    }
    $mm = [regex]::Match($c, '^/executions/([A-Za-z0-9]+)\?includeData=true$')
    if ($mm.Success -and $m -eq 'GET') {
        $id = $mm.Groups[1].Value
        if (-not $sim.Ex.Contains($id)) { return @{ Statut = 404; Corps = '{"message":"not found"}' } }
        return @{ Statut = 200; Corps = [string]$sim.Ex[$id] }
    }
    return @{ Statut = 404; Corps = '{"message":"route inconnue du simulateur"}' }
}
$TransportSim = { param($Req) Invoke-Sim -Req $Req }
$RefTravail = { [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt'), $Utf8) }
# C3 et C5 : en test, les references lues sur main sont remplacees par les fichiers de la copie de travail (ou par des textes de test).
$RefAppelantTravail = { [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\campagnes\workflow_appelant_campagne.json'), $Utf8) }
$RefCodesTravail = { [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\n8n_acces\CODES_ADMIS_E15.txt'), $Utf8) }

# ------------------------------------------------------------------ politique et dossiers de test
function New-PolHash {
    param([string]$Journal)
    return [ordered]@{
        version = 1; tag = @{ id = $TagId; nom = 'nils-engine' }; prefixe = $script:Prefixe
        credentials = @(
            @{ id = 'RnVmtAcnLn3TDf0f'; nom = 'NILS EOS Recette - n8n'; type = 'postgres' },
            @{ id = 'eOLfM3kwqqTQl6TG'; nom = 'NILS FanZone Recette - n8n'; type = 'postgres' },
            @{ id = 'WSQpdzVhUBRiXYDs'; nom = 'OpenAI NILS recette'; type = 'openAiApi' },
            @{ id = 'JetonCred0001'; nom = 'NILS Campagne - jeton'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' }
        )
        cibles_executeWorkflow = @(@{ id = 'QsgMYbHgIoSNeYG2'; nom = 'Appels' }, @{ id = 'CompRecette01'; nom = 'competence' })
        tables_donnees = @(@{ id = 'TableReg0001'; nom = 'registre' })
        hotes_http = @('api.openai.com')
        plafonds_enveloppes = [ordered]@{ 'ENV-DEVOS' = 10; 'ENV-QUALYS' = 15; 'ENV-BENCH' = 15; 'ENV-KRIS' = 10 }
        bornes_jetons = @{ entree = 40000; sortie = 4000 }; fenetre_requete_usd = 5; dossier_journal = $Journal
    }
}
function New-EnvTest {
    param([string]$Nom, $Pol = $null, [string]$UrlTexte = $UrlBase)
    $r = Join-Path $Tmp $Nom
    [void](New-Item -ItemType Directory -Force -Path $r)
    $j = Join-Path $Tmp ($Nom + '_journal')
    [System.IO.File]::WriteAllText((Join-Path $r 'cle_api.txt'), ($Cle + "`r`n"), $Utf8)
    [System.IO.File]::WriteAllText((Join-Path $r 'url_base.txt'), ($UrlTexte + "`r`n"), $Utf8)
    if ($null -eq $Pol) { $Pol = New-PolHash -Journal $j }
    [System.IO.File]::WriteAllText((Join-Path $r 'politique_n8n_acces.json'), (ConvertTo-Json -InputObject $Pol -Depth 10), $Utf8)
    return @{ Racine = $r; Journal = $j }
}
function Run {
    param($Env, [string]$Op, [string]$Id, [string]$Fichier, [string]$Suffixe, $Sim, [string]$Agent = 'HEPHAISTOS', [scriptblock]$Ref = $null, [scriptblock]$RefApp = $null, [scriptblock]$RefCodes = $null)
    $script:Sim = $Sim
    if ($null -eq $Ref) { $Ref = $RefTravail }
    if ($null -eq $RefApp) { $RefApp = $RefAppelantTravail }
    if ($null -eq $RefCodes) { $RefCodes = $RefCodesTravail }
    return (Invoke-N8nAcces -Agent $Agent -Operation $Op -Id $Id -Fichier $Fichier -Suffixe $Suffixe -ModeTest -RacineTest $Env.Racine -Transport $TransportSim -EmpreintesRef $Ref -AppelantRef $RefApp -CodesAdmisRef $RefCodes)
}
function Get-Journal {
    param($Env)
    $f = Join-Path $Env.Journal 'n8n_acces_journal.jsonl'
    if (-not (Test-Path -LiteralPath $f)) { return @() }
    return @([System.IO.File]::ReadAllLines($f, $Utf8) | Where-Object { $_ } | ForEach-Object { $_ | ConvertFrom-Json })
}
function Get-Reqs { param($Sim) return @($Sim.Req | ForEach-Object { $_.Methode + ' ' + $_.Chemin }) }
function Get-Ecritures { param($Sim) return @($Sim.Req | Where-Object { $_.Methode -ne 'GET' } | ForEach-Object { $_.Methode + ' ' + $_.Chemin }) }
function Test-CleAbsente {
    # La cle fictive n'apparait dans aucun fichier du dossier de test (hors le fichier de cle lui-meme).
    param([string]$Dossier)
    foreach ($f in (Get-ChildItem -LiteralPath $Dossier -Recurse -File)) {
        if ($f.Name -eq 'cle_api.txt') { continue }
        if ([System.IO.File]::ReadAllText($f.FullName, $Utf8).Contains($Cle)) { return $false }
    }
    return $true
}

# ------------------------------------------------------------------ fabrique de contenus
function B { param([string]$T) return ('n8n-nodes-base.' + $T) }
function Nd {
    param([string]$Type, [string]$Nom, $Params = $null, $Creds = $null)
    $n = [ordered]@{ id = [guid]::NewGuid().ToString(); name = $Nom; type = $Type; typeVersion = 1; position = @(0, 0); parameters = $(if ($null -ne $Params) { $Params } else { @{} }) }
    if ($null -ne $Creds) { $n['credentials'] = $Creds }
    return $n
}
function Wf { param([string]$Nom, $Nodes, $Settings = @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }) return [ordered]@{ name = $Nom; nodes = @($Nodes); connections = @{}; settings = $Settings } }
# D-113 (N8N-C6) : reglages de journalisation exiges sur tout workflow ; With3 les ajoute a un jeu de reglages de test.
function With3 { param([hashtable]$H = @{}) $r = @{} + $H; $r['saveDataSuccessExecution'] = 'all'; $r['saveDataErrorExecution'] = 'all'; $r['saveManualExecutions'] = $true; return $r }
function J { param($O) return (ConvertFrom-Json -InputObject (ConvertTo-Json -InputObject $O -Depth 100 -Compress)) }
function New-SimBase {
    $s = New-Sim
    Add-SimWf $s 'ConducteurV042' ($script:Prefixe + 'Conducteur v0.4.2') (Get-TagsOk) $false
    Add-SimWf $s 'ProdWf00001' 'PROD-SECRET-NOM' @() $true @((Nd (B 'code') 'Code prod' @{ jsCode = 'CODE-SECRET-PROD' }))
    Add-SimWf $s 'SansTag00001' ($script:Prefixe + 'sans tag') @() $false
    Add-SimWf $s 'SansPrefixe01' 'Conducteur sans prefixe' (Get-TagsOk) $false
    return $s
}
function Set-Ctx {
    param($Sim, [scriptblock]$Ref = $null, [scriptblock]$RefApp = $null, [scriptblock]$RefCodes = $null)
    $script:Sim = $Sim
    if ($null -eq $Ref) { $Ref = $RefTravail }
    if ($null -eq $RefApp) { $RefApp = $RefAppelantTravail }
    if ($null -eq $RefCodes) { $RefCodes = $RefCodesTravail }
    $script:Ctx = @{ Cle = $Cle; Base = ($UrlBase + '/api/v1'); BaseRacine = $UrlBase; Pol = $script:PolObj; Transport = $TransportSim; EmpreintesRef = $Ref; AppelantRef = $RefApp; CodesAdmisRef = $RefCodes; CodesAdmis = $null; E15Admis = (New-Object System.Collections.ArrayList); ReglageForce = $null; Sortie = (New-Object System.Collections.ArrayList); CacheE8 = @{}; IdCree = $null; IdWf = $null; NomWf = $null; ShaCorps = $null; Incident = $null; NbRequetes = 0 }
}
function Get-CodeRefus {
    param([scriptblock]$B)
    try { [void](& $B); return 'OK' } catch {
        $d = $_.Exception.Data
        if ($d -and $d['n8n_type'] -eq 'refus') { return [string]$d['n8n_code'] }
        if ($d -and $d['n8n_type'] -eq 'tech') { return 'TECH' }
        return ('EXC:' + $_.Exception.Message)
    }
}
function Chk {
    # Code de refus (ou OK) d'un contenu soumis a Test-N8nContenu.
    param($Nodes, $Settings = @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }, [string]$Op = 'creer', $Etat = $null, $Sim = $null, [scriptblock]$Ref = $null, [scriptblock]$RefCodes = $null)
    if ($null -eq $Sim) { $Sim = New-SimBase }
    Set-Ctx -Sim $Sim -Ref $Ref -RefCodes $RefCodes
    $wf = J (Wf ($script:Prefixe + 'T') $Nodes $Settings)
    return (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $Etat -Operation $Op })
}
function Save-Json {
    param($O, [string]$Nom)
    $f = Join-Path $Tmp $Nom
    [System.IO.File]::WriteAllText($f, (ConvertTo-Json -InputObject $O -Depth 100), $Utf8)
    return $f
}

# Appelant de campagne : le fichier livre, complete comme Kris le ferait (ids de credentials, chemin du webhook, Parametres renseignes, reglages B1/B2).
$CodeParametres = $null
function New-Appelant {
    param([string]$CampagnesOuvertes = '[]', [string]$Echeance = 'null')
    $txt = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\campagnes\workflow_appelant_campagne.json'), $Utf8)
    $w = $txt | ConvertFrom-Json
    $w.name = $script:Prefixe + 'Appelant de campagne'
    foreach ($n in $w.nodes) {
        if ($n.type -eq 'n8n-nodes-base.webhook') {
            $n.parameters.path = 'chemin-long-de-test-0123456789'
            Add-Member -InputObject $n.credentials.httpHeaderAuth -NotePropertyName id -NotePropertyValue 'JetonCred0001' -Force
        }
        if ($n.type -eq 'n8n-nodes-base.postgres') { Add-Member -InputObject $n.credentials.postgres -NotePropertyName id -NotePropertyValue 'RnVmtAcnLn3TDf0f' -Force }
        if ($n.name -ceq $script:NomParametres) {
            $c = $n.parameters.jsCode.Replace('A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE', 'ConducteurV042').Replace('A_REMPLACER_PAR_ID_TABLE_REGISTRE_CAMPAGNES', 'TableReg0001')
            $c = $c.Replace('campagnes_ouvertes: [],', 'campagnes_ouvertes: ' + $CampagnesOuvertes + ',').Replace('ouvert_jusqu_au: null,', 'ouvert_jusqu_au: ' + $Echeance + ',')
            $n.parameters.jsCode = $c
        }
    }
    Add-Member -InputObject $w -NotePropertyName settings -NotePropertyValue ([pscustomobject]@{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; callerPolicy = 'workflowsFromSameOwner'; availableInMCP = $false }) -Force
    return $w
}
function Get-NoeudParNom { param($W, [string]$Nom) foreach ($n in $W.nodes) { if ($n.name -ceq $Nom) { return $n } } return $null }

# ------------------------------------------------------------------ mise en place
$E0 = New-EnvTest 'env0'
$script:PolObj = Read-N8nPolitique -Fichier (Join-Path $E0.Racine 'politique_n8n_acces.json')

# ================================================================== E1
T 'E1' 'nom du script sans restreint' { -not ((Get-ChildItem (Join-Path $Depot 'outils') -Filter 'n8n_acces*.ps1' | ForEach-Object { $_.Name }) -match 'restreint') }
T 'E1' 'script unique n8n_acces.ps1 present' { Test-Path -LiteralPath (Join-Path $Depot 'outils\n8n_acces.ps1') }
T 'E1' 'aucun parametre de chemin de cle ou d URL dans la ligne de commande' {
    $e = $null; $t = $null
    $ast = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot 'outils\n8n_acces.ps1'), [ref]$t, [ref]$e)
    $noms = @($ast.ParamBlock.Parameters | ForEach-Object { $_.Name.VariablePath.UserPath }) | Sort-Object
    ($noms -join ',') -ceq (@('Agent', 'Fichier', 'Id', 'ModeTest', 'Operation', 'RacineTest', 'SimulateurTest', 'Suffixe') -join ',')
}
T 'E1' 'chemin constant du dossier n8n sous le dossier restreint' { ($script:DossierN8nOfficiel -ceq 'C:\NILS\restreint\n8n') -and (Test-N8nSousDossier -Chemin $script:DossierN8nOfficiel -Dossier $script:DossierRestreint) }
T 'E1' 'hors -ModeTest : racine = chemin constant' { (Resolve-N8nRacine) -ceq 'C:\NILS\restreint\n8n' }
T 'E1' 'hors -ModeTest : -RacineTest refuse' { (Get-CodeRefus { Resolve-N8nRacine -RacineTest 'C:\temp\x' }) -ceq 'E1' }
T 'E1' '-ModeTest : racine sans valeur refusee' { (Get-CodeRefus { Resolve-N8nRacine -ModeTest }) -ceq 'E1' }
T 'E1' '-ModeTest : le dossier officiel est refuse' { (Get-CodeRefus { Resolve-N8nRacine -ModeTest -RacineTest 'C:\NILS\restreint\n8n' }) -ceq 'E1' }
T 'E1' '-ModeTest : une racine dans le depot est refusee' { (Get-CodeRefus { Resolve-N8nRacine -ModeTest -RacineTest (Join-Path $Depot 'outils') }) -ceq 'E1' }
T 'E1' 'Invoke hors -ModeTest avec -RacineTest : refus, aucune requete' {
    $s = New-Sim; $script:Sim = $s
    $r = Invoke-N8nAcces -Agent 'HEPHAISTOS' -Operation 'lister' -RacineTest $E0.Racine
    ($r.Code -eq 2) -and ($r.Requetes -eq 0)
}
foreach ($u in @('http://n8n.exemple.test', 'https://user:pw@n8n.exemple.test', 'https://n8n.exemple.test/?a=1', 'https://n8n.exemple.test/../x', 'ftp://n8n.exemple.test', 'n8n.exemple.test', 'https://n8n.exemple.test/a b')) {
    $uu = $u
    T 'E1' ('URL refusee : ' + $uu) {
        $env1 = New-EnvTest ('url_' + [guid]::NewGuid().ToString('N')) -UrlTexte $uu
        $s = New-Sim
        $r = Run -Env $env1 -Op 'lister' -Sim $s
        ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
    }
}
T 'E1' 'URL https lue dans le fichier : base = URL + /api/v1' {
    $f = Join-Path $Tmp 'u1.txt'; [System.IO.File]::WriteAllText($f, "https://n8n.exemple.test:5678/prefixe/`r`n", $Utf8)
    $u = Read-N8nUrlBase -Fichier $f
    ($u.Api -ceq 'https://n8n.exemple.test:5678/prefixe/api/v1')
}
T 'E1' 'URL se terminant deja par /api/v1 : pas de doublon' {
    $f = Join-Path $Tmp 'u2.txt'; [System.IO.File]::WriteAllText($f, "https://n8n.exemple.test/api/v1", $Utf8)
    (Read-N8nUrlBase -Fichier $f).Api -ceq 'https://n8n.exemple.test/api/v1'
}
T 'E1' 'la requete part vers l URL du fichier' {
    $s = New-Sim; $r = Run -Env $E0 -Op 'lister' -Sim $s
    $s.Req[0].Url -ceq 'https://n8n.exemple.test/api/v1/workflows?tags=nils-engine&limit=250'
}
T 'E1' 'fichier de cle absent : erreur technique (code 1), aucune requete' {
    $env2 = New-EnvTest 'sanscle'; Remove-Item (Join-Path $env2.Racine 'cle_api.txt')
    $s = New-Sim; $r = Run -Env $env2 -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and ($s.Req.Count -eq 0)
}
T 'E1' 'cle trop courte ou avec espace refusee (code 1)' {
    $env2 = New-EnvTest 'clecourte'; [System.IO.File]::WriteAllText((Join-Path $env2.Racine 'cle_api.txt'), 'abc def', $Utf8)
    $s = New-Sim; $r = Run -Env $env2 -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and ($s.Req.Count -eq 0)
}

# ================================================================== E2
T 'E2' 'succes : la cle n apparait ni dans la sortie ni dans le journal' {
    $env3 = New-EnvTest 'e2a'; $s = New-SimBase
    $r = Run -Env $env3 -Op 'lister' -Sim $s
    ($r.Code -eq 0) -and -not $r.Texte.Contains($Cle) -and (Test-CleAbsente $Tmp)
}
T 'E2' 'erreur 401 simulee (le serveur renvoie la cle) : cle absente de la sortie et du journal' {
    $env3 = New-EnvTest 'e2b'; $s = New-SimBase
    $s.Force['GET /workflows/*'] = @{ Statut = 401; Corps = ('{"message":"cle ' + $Cle + ' invalide"}') }
    $r = Run -Env $env3 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 1) -and -not $r.Texte.Contains($Cle) -and (Test-CleAbsente $env3.Journal)
}
T 'E2' 'erreur 500 simulee : cle absente' {
    $env3 = New-EnvTest 'e2c'; $s = New-SimBase
    $s.Force['GET /workflows*'] = @{ Statut = 500; Corps = ('boom ' + $Cle) }
    $r = Run -Env $env3 -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and -not $r.Texte.Contains($Cle) -and (Test-CleAbsente $env3.Journal)
}
T 'E2' 'exception du transport contenant la cle et l URL : masquees' {
    $env3 = New-EnvTest 'e2d'; $s = New-SimBase
    $s.Force['GET /workflows*'] = @{ Throw = ('echec https://n8n.exemple.test/api/v1/workflows cle=' + $Cle) }
    $r = Run -Env $env3 -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and -not $r.Texte.Contains($Cle) -and -not $r.Texte.Contains('n8n.exemple.test') -and (Test-CleAbsente $env3.Journal)
}
T 'E2' 'contenu de workflow contenant la cle : masque a l affichage (lire)' {
    $env3 = New-EnvTest 'e2e'; $s = New-SimBase
    Add-SimWf $s 'WfAvecCle0001' ($script:Prefixe + 'avec cle') (Get-TagsOk) $false @((Nd (B 'stickyNote') 'Note' @{ content = ('la cle ' + $Cle) }))
    $r = Run -Env $env3 -Op 'lire' -Id 'WfAvecCle0001' -Sim $s
    ($r.Code -eq 0) -and -not $r.Texte.Contains($Cle) -and $r.Texte.Contains('<cle>')
}
T 'E2' 'aucun mode verbeux, debogage ni transcription dans le code' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8) + [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces.ps1'), $Utf8)
    # N1 (SEC-NE-26c) : seule la ligne litterale "Set-PSDebug -Off" est admise (une occurrence, voir le test N1) ; toute autre forme reste refusee.
    $t = $t.Replace("`nSet-PSDebug -Off`r`n", "`n").Replace("`nSet-PSDebug -Off`n", "`n")
    $t -notmatch '(?i)Write-Verbose|Write-Debug|Start-Transcript|Set-PSDebug|\$VerbosePreference|\$DebugPreference'
}
T 'E2' 'aucun fichier temporaire ni ecriture de la cle dans le code' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($t -notmatch '(?i)GetTempFileName|GetTempPath|Out-File|Set-Content|Add-Content|WriteAllText') -and (([regex]::Matches($t, 'AppendAllText')).Count -eq 1)
}

# ================================================================== E3
T 'E3' 'le transport est un bloc remplacable : les tests n ouvrent aucune connexion' {
    $s = New-Sim; $r = Run -Env $E0 -Op 'lister' -Sim $s
    ($r.Code -eq 0) -and ($r.Requetes -eq 1) -and ($s.Req.Count -eq 1)
}
T 'E3' 'seul en-tete d authentification : X-N8N-API-KEY' {
    $s = New-SimBase; $r = Run -Env $E0 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    $ok = $true
    foreach ($q in $s.Req) {
        $k = @($q.Entetes.Keys | Sort-Object)
        if (($k -join ',') -cne 'Accept,X-N8N-API-KEY') { $ok = $false }
        if ($q.Entetes['X-N8N-API-KEY'] -cne $Cle) { $ok = $false }
    }
    $ok -and ($s.Req.Count -eq 1)
}
T 'E3' 'transport simule refuse hors -ModeTest' {
    $r = Invoke-N8nAcces -Agent 'HEPHAISTOS' -Operation 'lister' -Transport $TransportSim
    $r.Code -eq 2
}
T 'E3' 'en -ModeTest, un transport simule est obligatoire (jamais de reseau de repli)' {
    $r = Invoke-N8nAcces -Agent 'HEPHAISTOS' -Operation 'lister' -ModeTest -RacineTest $E0.Racine
    $r.Code -eq 2
}
T 'E3' 'un seul appel reseau dans le code, dans la fonction de transport' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    (([regex]::Matches($t, 'Invoke-WebRequest')).Count -eq 1) -and ($t -notmatch '(?i)Invoke-RestMethod|System\.Net\.Http|WebClient|TcpClient|Test-Connection|Resolve-DnsName')
}
T 'E3' 'le CLI refuse -SimulateurTest sans -ModeTest' {
    $sim = Join-Path $Tmp 'sim1.ps1'; [System.IO.File]::WriteAllText($sim, '{ param($Req) @{ Statut = 200; Corps = "{}" } }', $Utf8)
    $out = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Depot 'outils\n8n_acces.ps1') -Agent HEPHAISTOS -Operation lister -SimulateurTest $sim
    $LASTEXITCODE -eq 2
}

# ================================================================== E4 / E4b / E5
foreach ($op in @('credentials', 'tags', 'users', 'variables', 'projects', 'transfer', 'source-control', 'audit', 'retry', 'executions_supprimer', 'data-tables', 'supprimer_execution', 'executer')) {
    $oo = $op
    T 'E4' ('operation refusee (code 2, aucune requete) : ' + $oo) {
        $s = New-SimBase; $r = Run -Env $E0 -Op $oo -Sim $s
        ($r.Code -eq 2) -and ($r.Requetes -eq 0) -and ($s.Req.Count -eq 0)
    }
}
foreach ($a in @('credentials', 'users', 'variables', 'projects', 'transfer', 'audit', 'retry', 'tags', 'data-tables', 'executions_supprimer', 'run')) {
    $aa = $a
    T 'E4' ('appel de bas niveau refuse : ' + $aa) {
        Set-Ctx -Sim (New-Sim)
        ((Get-CodeRefus { Send-N8n -Action $aa }) -ceq 'E4') -and ($script:Sim.Req.Count -eq 0)
    }
}
T 'E4' 'table fixe : uniquement /workflows et /executions, aucun endpoint interdit' {
    $ok = $true
    foreach ($k in $script:TableApi.Keys) {
        $p = $script:TableApi[$k].P
        if ($p -cnotmatch '^/(workflows|executions)') { $ok = $false }
        if ($p -match '(?i)credentials|users|variables|projects|transfer|source-control|audit|retry|data-tables|run') { $ok = $false }
        if ($script:TableApi[$k].M -ceq 'DELETE' -and $p -cne '/workflows/{id}') { $ok = $false }
    }
    $ok
}
T 'E4' 'table fixe : 10 appels exactement' { $script:TableApi.Count -eq 10 }
foreach ($bad in @('abc/def', 'a..b', '..', 'x?y=1', 'a%2Fb', 'a b', 'a#b', 'a\b', ('A' * 65), 'a;b', "a`nb", 'a.b')) {
    $bb = $bad
    T 'E4' ('identifiant refuse sans requete : ' + ($bb -replace "`n", '\n')) {
        $s = New-SimBase; $r = Run -Env $E0 -Op 'lire' -Id $bb -Sim $s
        ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
    }
}
T 'E4' 'identifiant vide refuse pour lire' { $s = New-SimBase; $r = Run -Env $E0 -Op 'lire' -Sim $s; ($r.Code -eq 2) -and ($s.Req.Count -eq 0) }
T 'E4' 'identifiant refuse aussi au niveau de l appel (Send-N8n)' {
    Set-Ctx -Sim (New-Sim)
    ((Get-CodeRefus { Send-N8n -Action 'lire' -Id 'a/b' }) -ceq 'E4') -and ($script:Sim.Req.Count -eq 0)
}
T 'E4' 'lister avec un identifiant : refuse' { $s = New-SimBase; $r = Run -Env $E0 -Op 'lister' -Id 'abc' -Sim $s; ($r.Code -eq 2) -and ($s.Req.Count -eq 0) }
T 'E4b' 'tag_creation sans creation en cours : refuse' {
    Set-Ctx -Sim (New-SimBase)
    ((Get-CodeRefus { Send-N8n -Action 'tag_creation' -Id 'ConducteurV042' -Corps '[{"id":"TagNils01"}]' }) -ceq 'E4b') -and ($script:Sim.Req.Count -eq 0)
}
T 'E4b' 'tag_creation sur un autre identifiant que celui cree : refuse' {
    Set-Ctx -Sim (New-SimBase); $script:Ctx.IdCree = 'NewWf1'
    ((Get-CodeRefus { Send-N8n -Action 'tag_creation' -Id 'ConducteurV042' -Corps '[{"id":"TagNils01"}]' }) -ceq 'E4b') -and ($script:Sim.Req.Count -eq 0)
}
T 'E4b' 'creer : POST puis PUT tags sur l identifiant recu, avec le seul tag nils-engine' {
    $env4 = New-EnvTest 'e4b1'; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'Nouveau') @((Nd (B 'manualTrigger') 'Declencheur'))) 'e4b1.json'
    $r = Run -Env $env4 -Op 'creer' -Fichier $f -Sim $s
    $q = @($s.Req | ForEach-Object { $_.Methode + ' ' + $_.Chemin })
    $tagCorps = ($s.Req[1].Corps | ConvertFrom-Json)
    ($r.Code -eq 0) -and (($q -join '|') -ceq 'POST /workflows|PUT /workflows/NewWf1/tags') -and (@($tagCorps).Count -eq 1) -and ($tagCorps[0].id -ceq $TagId) -and ($s.Wf['NewWf1'].tags[0].id -ceq $TagId)
}
T 'E4b' 'aucune autre operation n emet de PUT tags' {
    $env4 = New-EnvTest 'e4b2'; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'Modifie') @((Nd (B 'manualTrigger') 'Declencheur'))) 'e4b2.json'
    [void](Run -Env $env4 -Op 'lire' -Id 'ConducteurV042' -Sim $s)
    [void](Run -Env $env4 -Op 'modifier' -Id 'ConducteurV042' -Fichier $f -Sim $s)
    [void](Run -Env $env4 -Op 'publier' -Id 'ConducteurV042' -Sim $s)
    [void](Run -Env $env4 -Op 'depublier' -Id 'ConducteurV042' -Sim $s)
    [void](Run -Env $env4 -Op 'supprimer' -Id 'ConducteurV042' -Sim $s)
    (@(Get-Reqs $s | Where-Object { $_ -match '/tags' }).Count -eq 0)
}
foreach ($op in @('executer', 'run', 'webhook', 'activate', 'execute', 'lancer')) {
    $oo = $op
    T 'E5' ('aucune execution directe : operation refusee ' + $oo) { $s = New-SimBase; $r = Run -Env $E0 -Op $oo -Sim $s; ($r.Code -eq 2) -and ($s.Req.Count -eq 0) }
}
T 'E5' 'aucun appel de webhook ni d execution dans la table des appels' {
    $ok = $true
    foreach ($k in $script:TableApi.Keys) { if ($script:TableApi[$k].P -match '(?i)webhook|/run|execute') { $ok = $false } }
    $ok -and (@($script:Operations).Count -eq 9)
}

# ================================================================== E6
T 'E6' '-Agent absent : refus' { $s = New-SimBase; $r = Run -Env $E0 -Op 'lister' -Sim $s -Agent ''; ($r.Code -eq 2) -and ($s.Req.Count -eq 0) }
T 'E6' '-Agent autre que HEPHAISTOS ou QUALYS : refus' { $s = New-SimBase; $r = Run -Env $E0 -Op 'lister' -Sim $s -Agent 'ZEUS'; ($r.Code -eq 2) -and ($s.Req.Count -eq 0) }
T 'E6' '-Agent en minuscules : refus (comparaison exacte)' { $s = New-SimBase; $r = Run -Env $E0 -Op 'lister' -Sim $s -Agent 'hephaistos'; $r.Code -eq 2 }
T 'E6' 'HEPHAISTOS et QUALYS acceptes et journalises' {
    $env5 = New-EnvTest 'e6a'; $s = New-SimBase
    $a = Run -Env $env5 -Op 'lister' -Sim $s -Agent 'HEPHAISTOS'; $b = Run -Env $env5 -Op 'lister' -Sim $s -Agent 'QUALYS'
    $j = Get-Journal $env5
    ($a.Code -eq 0) -and ($b.Code -eq 0) -and ($j.Count -eq 2) -and ($j[0].agent -ceq 'HEPHAISTOS') -and ($j[1].agent -ceq 'QUALYS')
}
T 'E6' 'le parametre -Agent du CLI est obligatoire' {
    $e = $null; $t = $null
    $ast = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot 'outils\n8n_acces.ps1'), [ref]$t, [ref]$e)
    $p = $ast.ParamBlock.Parameters | Where-Object { $_.Name.VariablePath.UserPath -eq 'Agent' }
    $txt = $p.Extent.Text
    $txt -match 'Mandatory\s*=\s*\$true'
}
T 'E6' 'un seul processus a la fois : verrou tenu -> refus, puis libere' {
    $env5 = New-EnvTest 'e6b'; $s = New-SimBase
    $v = Lock-N8nAcces -Dossier $env5.Journal
    $r1 = Run -Env $env5 -Op 'lister' -Sim $s
    Unlock-N8nAcces -Verrou $v
    $r2 = Run -Env $env5 -Op 'lister' -Sim $s
    ($r1.Code -eq 2) -and $r1.Texte.Contains('E6') -and ($r1.Requetes -eq 0) -and ($r2.Code -eq 0)
}
T 'E6' 'le verrou est libere meme apres un refus' {
    $env5 = New-EnvTest 'e6c'; $s = New-SimBase
    [void](Run -Env $env5 -Op 'lire' -Id 'ProdWf00001' -Sim $s)
    $v = Lock-N8nAcces -Dossier $env5.Journal
    Unlock-N8nAcces -Verrou $v
    $true
}

# ================================================================== E7
T 'E7' 'reponse JSON invalide : erreur technique, aucune ecriture' {
    $env6 = New-EnvTest 'e7a'; $s = New-SimBase
    $s.Force['GET /workflows/*'] = @{ Statut = 200; Corps = 'ceci n est pas du json' }
    $r = Run -Env $env6 -Op 'publier' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 1) -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E7' 'champ manquant (name) : erreur technique, aucune ecriture' {
    $env6 = New-EnvTest 'e7b'; $s = New-SimBase
    $s.Force['GET /workflows/*'] = @{ Statut = 200; Corps = '{"id":"ConducteurV042","tags":[]}' }
    $r = Run -Env $env6 -Op 'supprimer' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 1) -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E7' 'champ manquant (tags) : erreur technique' {
    $env6 = New-EnvTest 'e7c'; $s = New-SimBase
    $s.Force['GET /workflows/*'] = @{ Statut = 200; Corps = '{"id":"ConducteurV042","name":"x"}' }
    $r = Run -Env $env6 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    $r.Code -eq 1
}
T 'E7' 'identifiant different dans la reponse : erreur technique' {
    $env6 = New-EnvTest 'e7d'; $s = New-SimBase
    $s.Force['GET /workflows/*'] = @{ Statut = 200; Corps = '{"id":"Autre","name":"x","tags":[]}' }
    $r = Run -Env $env6 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    $r.Code -eq 1
}
T 'E7' 'statut inattendu a l ecriture (PUT 500) : code 1, aucun resultat partiel affiche' {
    $env6 = New-EnvTest 'e7e'; $s = New-SimBase
    $s.Force['PUT /workflows/ConducteurV042'] = @{ Statut = 500; Corps = '{}' }
    $f = Save-Json (Wf ($script:Prefixe + 'M') @((Nd (B 'manualTrigger') 'D'))) 'e7e.json'
    $r = Run -Env $env6 -Op 'modifier' -Id 'ConducteurV042' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and -not $r.Texte.Contains('modifie ')
}
T 'E7' 'liste sans champ data : erreur technique' {
    $env6 = New-EnvTest 'e7f'; $s = New-SimBase
    $s.Force['GET /workflows?*'] = @{ Statut = 200; Corps = '{"x":1}' }
    (Run -Env $env6 -Op 'lister' -Sim $s).Code -eq 1
}
T 'E7' 'creer : echec du tag -> le workflow cree est supprime et l incident est journalise' {
    $env6 = New-EnvTest 'e7g'; $s = New-SimBase
    $s.Force['PUT /workflows/*/tags'] = @{ Statut = 500; Corps = '{}' }
    $f = Save-Json (Wf ($script:Prefixe + 'N') @((Nd (B 'manualTrigger') 'D'))) 'e7g.json'
    $r = Run -Env $env6 -Op 'creer' -Fichier $f -Sim $s
    $q = Get-Reqs $s; $j = @(Get-Journal $env6)
    ($r.Code -eq 1) -and ($q -contains 'DELETE /workflows/NewWf1') -and (-not $s.Wf.Contains('NewWf1')) -and ($j[0].incident -ceq 'tag_echec_workflow_supprime')
}
T 'E7' 'creer : tag non applique dans la reponse -> workflow supprime' {
    $env6 = New-EnvTest 'e7h'; $s = New-SimBase
    $s.Force['PUT /workflows/*/tags'] = @{ Statut = 200; Corps = '[]' }
    $f = Save-Json (Wf ($script:Prefixe + 'N') @((Nd (B 'manualTrigger') 'D'))) 'e7h.json'
    $r = Run -Env $env6 -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and ((Get-Reqs $s) -contains 'DELETE /workflows/NewWf1')
}
T 'E7' 'creer : suppression de nettoyage en echec -> signale, workflow a supprimer a la main' {
    $env6 = New-EnvTest 'e7i'; $s = New-SimBase
    $s.Force['PUT /workflows/*/tags'] = @{ Statut = 500; Corps = '{}' }
    $s.Force['DELETE /workflows/*'] = @{ Statut = 500; Corps = '{}' }
    $f = Save-Json (Wf ($script:Prefixe + 'N') @((Nd (B 'manualTrigger') 'D'))) 'e7i.json'
    $r = Run -Env $env6 -Op 'creer' -Fichier $f -Sim $s
    $j = @(Get-Journal $env6)
    ($r.Code -eq 1) -and $r.Texte.Contains('NewWf1') -and $r.Texte.Contains('a la main') -and ($j[0].incident -ceq 'tag_echec_suppression_echouee')
}
T 'E7' 'creer : reponse du POST sans identifiant -> erreur, aucun tag pose' {
    $env6 = New-EnvTest 'e7j'; $s = New-SimBase
    $s.Force['POST /workflows'] = @{ Statut = 200; Corps = '{"name":"x"}' }
    $f = Save-Json (Wf ($script:Prefixe + 'N') @((Nd (B 'manualTrigger') 'D'))) 'e7j.json'
    $r = Run -Env $env6 -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and (@(Get-Reqs $s | Where-Object { $_ -match 'tags' }).Count -eq 0)
}
T 'E7' 'executions : une execution d un autre workflow dans la reponse -> erreur' {
    $env6 = New-EnvTest 'e7k'; $s = New-SimBase
    $s.Force['GET /executions?*'] = @{ Statut = 200; Corps = '{"data":[{"id":"1","workflowId":"ProdWf00001","status":"success"}]}' }
    (Run -Env $env6 -Op 'executions' -Id 'ConducteurV042' -Sim $s).Code -eq 1
}

# ================================================================== E8
function New-CasE8 {
    param([string]$Nom, $Tags)
    $s = New-Sim
    Add-SimWf $s 'CasE8Id00001' $Nom $Tags $false @((Nd (B 'code') 'Code' @{ jsCode = 'CODE-SECRET-PROD' }))
    return $s
}
$Nbsp = [string][char]0x00A0
$cas8 = @(
    @{ N = 'nom conforme sans tag'; Nom = ($script:Prefixe + 'x'); Tags = @() ; Att = 2 },
    @{ N = 'tag sans nom conforme'; Nom = 'Conducteur'; Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'tiret ordinaire'; Nom = 'NILS ENGINE - x'; Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'tiret demi-cadratin U+2013'; Nom = ('NILS ENGINE ' + [char]0x2013 + ' x'); Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'espace insecable apres le tiret'; Nom = ('NILS ENGINE ' + $script:Tiret + $Nbsp + 'x'); Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'espace insecable avant le tiret'; Nom = ('NILS ENGINE' + $Nbsp + $script:Tiret + ' x'); Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'casse differente'; Nom = ('nils engine ' + $script:Tiret + ' x'); Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'prefixe precede d un espace'; Nom = (' ' + $script:Prefixe + 'x'); Tags = (Get-TagsOk); Att = 2 },
    @{ N = 'autre tag'; Nom = ($script:Prefixe + 'x'); Tags = @(, @{ id = 'AutreTag001'; name = 'prod' }); Att = 2 },
    @{ N = 'nom et tag conformes'; Nom = ($script:Prefixe + 'x'); Tags = (Get-TagsOk); Att = 0 }
)
foreach ($c in $cas8) {
    $cc = $c
    T 'E8' ('lire : ' + $cc.N) {
        $env7 = New-EnvTest ('e8_' + [guid]::NewGuid().ToString('N')); $s = New-CasE8 $cc.Nom $cc.Tags
        $r = Run -Env $env7 -Op 'lire' -Id 'CasE8Id00001' -Sim $s
        ($r.Code -eq $cc.Att)
    }
}
foreach ($op in @('lire', 'modifier', 'publier', 'depublier', 'supprimer', 'executions', 'execution')) {
    $oo = $op
    T 'E8' ('hors perimetre : ' + $oo + ' refuse, aucune ecriture, rien du workflow dans la sortie') {
        $env7 = New-EnvTest ('e8p_' + $oo); $s = New-SimBase
        $f = Save-Json (Wf ($script:Prefixe + 'M') @((Nd (B 'manualTrigger') 'D'))) ('e8_' + $oo + '.json')
        $s.Ex['501'] = '{"id":"501","workflowId":"ProdWf00001","status":"success","data":{"secret":"DONNEE-SECRETE-PROD"}}'
        $id = 'ProdWf00001'; if ($oo -eq 'execution') { $id = '501' }
        $r = Run -Env $env7 -Op $oo -Id $id -Fichier $(if ($oo -eq 'modifier') { $f } else { '' }) -Sim $s
        $j = @(Get-Journal $env7)
        ($r.Code -eq 2) -and (@(Get-Ecritures $s).Count -eq 0) -and -not $r.Texte.Contains('PROD-SECRET-NOM') -and -not $r.Texte.Contains('CODE-SECRET-PROD') -and -not $r.Texte.Contains('DONNEE-SECRETE-PROD') -and $r.Texte.Contains('ProdWf00001')
    }
}
T 'E8' 'etat relu : un workflow qui perd son tag entre deux appels est refuse au second' {
    $env7 = New-EnvTest 'e8r'; $s = New-SimBase
    $a = Run -Env $env7 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    $s.Wf['ConducteurV042']['tags'] = @()
    $b = Run -Env $env7 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    ($a.Code -eq 0) -and ($b.Code -eq 2)
}
T 'E8' 'lister : seuls les workflows nom ET tag conformes sont affiches' {
    $env7 = New-EnvTest 'e8l'; $s = New-SimBase; $s.ListeTout = $true
    $r = Run -Env $env7 -Op 'lister' -Sim $s
    $r.Texte.Contains('ConducteurV042') -and -not $r.Texte.Contains('ProdWf00001') -and -not $r.Texte.Contains('SansTag00001') -and -not $r.Texte.Contains('SansPrefixe01') -and $r.Texte.Contains('1 workflow(s)')
}
T 'E8' 'supprimer : un workflow actif est refuse' {
    $env7 = New-EnvTest 'e8s'; $s = New-SimBase; $s.Wf['ConducteurV042']['active'] = $true
    $r = Run -Env $env7 -Op 'supprimer' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 2) -and (@(Get-Ecritures $s).Count -eq 0) -and $s.Wf.Contains('ConducteurV042')
}
T 'E8' 'supprimer : un workflow inactif du perimetre est supprime (DELETE)' {
    $env7 = New-EnvTest 'e8t'; $s = New-SimBase
    $r = Run -Env $env7 -Op 'supprimer' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 0) -and ((Get-Reqs $s) -contains 'DELETE /workflows/ConducteurV042') -and -not $s.Wf.Contains('ConducteurV042')
}
T 'E8' 'depublier / publier : un workflow conforme est traite (POST)' {
    $env7 = New-EnvTest 'e8u'; $s = New-SimBase
    $a = Run -Env $env7 -Op 'publier' -Id 'ConducteurV042' -Sim $s
    $b = Run -Env $env7 -Op 'depublier' -Id 'ConducteurV042' -Sim $s
    ($a.Code -eq 0) -and ($b.Code -eq 0) -and ((Get-Reqs $s) -contains 'POST /workflows/ConducteurV042/activate') -and ((Get-Reqs $s) -contains 'POST /workflows/ConducteurV042/deactivate')
}
T 'E8' 'executions : liste pour un workflow du perimetre' {
    $env7 = New-EnvTest 'e8v'; $s = New-SimBase
    $s.Ex['11'] = '{"id":"11","workflowId":"ConducteurV042","status":"success","startedAt":"2026-11-30T09:00:00Z","stoppedAt":"2026-11-30T09:00:05Z","mode":"webhook"}'
    $s.Ex['12'] = '{"id":"12","workflowId":"ProdWf00001","status":"error"}'
    $r = Run -Env $env7 -Op 'executions' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 0) -and $r.Texte.Contains("11`tsuccess") -and -not $r.Texte.Contains("12`terror") -and $r.Texte.Contains('1 execution(s)')
}
T 'E8' 'execution : workflowId de la reponse soumis a E8 avant tout affichage (hors perimetre -> rien)' {
    $env7 = New-EnvTest 'e8w'; $s = New-SimBase
    $s.Ex['21'] = '{"id":"21","workflowId":"SansTag00001","status":"success","data":{"x":"AFFICHAGE-INTERDIT"}}'
    $r = Run -Env $env7 -Op 'execution' -Id '21' -Sim $s
    ($r.Code -eq 2) -and -not $r.Texte.Contains('AFFICHAGE-INTERDIT')
}
T 'E8' 'execution : workflow du perimetre -> affichee' {
    $env7 = New-EnvTest 'e8x'; $s = New-SimBase
    $s.Ex['22'] = '{"id":"22","workflowId":"ConducteurV042","status":"success","data":{"x":"AFFICHAGE-AUTORISE"}}'
    $r = Run -Env $env7 -Op 'execution' -Id '22' -Sim $s
    ($r.Code -eq 0) -and $r.Texte.Contains('AFFICHAGE-AUTORISE') -and ((Get-Reqs $s) -contains 'GET /executions/22?includeData=true')
}

# ================================================================== E9
T 'E9' 'corps envoye : name, nodes, connections, settings seulement (tags, active, id, shared, projectId, pinData retires)' {
    $env8 = New-EnvTest 'e9a'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'N9') @((Nd (B 'manualTrigger') 'D'))
    $w['tags'] = @(@{ id = 'AutreTag001'; name = 'prod' }); $w['active'] = $true; $w['id'] = 'ZZ'; $w['shared'] = @(@{ role = 'x' }); $w['projectId'] = 'P1'; $w['pinData'] = @{ D = @(@{ json = @{ a = 1 } }) }; $w['versionId'] = 'v1'
    $f = Save-Json $w 'e9a.json'
    $r = Run -Env $env8 -Op 'creer' -Fichier $f -Sim $s
    $cles = @((ConvertFrom-Json $s.LastBody).PSObject.Properties | ForEach-Object { $_.Name } | Sort-Object)
    ($r.Code -eq 0) -and (($cles -join ',') -ceq 'connections,name,nodes,settings')
}
T 'E9' 'staticData conserve si present' {
    $env8 = New-EnvTest 'e9b'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'N9') @((Nd (B 'manualTrigger') 'D')); $w['staticData'] = @{ global = @{ a = 1 } }
    $r = Run -Env $env8 -Op 'creer' -Fichier (Save-Json $w 'e9b.json') -Sim $s
    $cles = @((ConvertFrom-Json $s.LastBody).PSObject.Properties | ForEach-Object { $_.Name } | Sort-Object)
    ($r.Code -eq 0) -and (($cles -join ',') -ceq 'connections,name,nodes,settings,staticData')
}
T 'E9' 'modifier : tags et active du fichier ne sont pas transmis, aucune requete de tag' {
    $env8 = New-EnvTest 'e9c'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Renomme') @((Nd (B 'manualTrigger') 'D')); $w['tags'] = @(); $w['active'] = $true
    $r = Run -Env $env8 -Op 'modifier' -Id 'ConducteurV042' -Fichier (Save-Json $w 'e9c.json') -Sim $s
    $cles = @((ConvertFrom-Json $s.LastBody).PSObject.Properties | ForEach-Object { $_.Name } | Sort-Object)
    ($r.Code -eq 0) -and (($cles -join ',') -ceq 'connections,name,nodes,settings') -and ($s.Wf['ConducteurV042'].tags[0].id -ceq $TagId) -and ($s.Wf['ConducteurV042'].active -eq $false)
}
T 'E9' 'creer : nom sans prefixe refuse' {
    $env8 = New-EnvTest 'e9d'; $s = New-SimBase
    $r = Run -Env $env8 -Op 'creer' -Fichier (Save-Json (Wf 'Sans prefixe' @((Nd (B 'manualTrigger') 'D'))) 'e9d.json') -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E9' 'creer : tiret ordinaire dans le nom refuse' {
    $env8 = New-EnvTest 'e9e'; $s = New-SimBase
    $r = Run -Env $env8 -Op 'creer' -Fichier (Save-Json (Wf 'NILS ENGINE - x' @((Nd (B 'manualTrigger') 'D'))) 'e9e.json') -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E9' 'modifier ne peut pas retirer le prefixe' {
    $env8 = New-EnvTest 'e9f'; $s = New-SimBase
    $r = Run -Env $env8 -Op 'modifier' -Id 'ConducteurV042' -Fichier (Save-Json (Wf 'Renomme sans prefixe' @((Nd (B 'manualTrigger') 'D'))) 'e9f.json') -Sim $s
    ($r.Code -eq 2) -and (@(Get-Ecritures $s).Count -eq 0) -and ($s.Wf['ConducteurV042'].name.StartsWith($script:Prefixe, [System.StringComparison]::Ordinal))
}
T 'E9' '-Suffixe construit le nom avec le prefixe (ligne de commande ASCII)' {
    $env8 = New-EnvTest 'e9g'; $s = New-SimBase
    $r = Run -Env $env8 -Op 'creer' -Fichier (Save-Json (Wf 'Nom du fichier ignore' @((Nd (B 'manualTrigger') 'D'))) 'e9g.json') -Suffixe 'Conducteur v0.4.2' -Sim $s
    ($r.Code -eq 0) -and ($s.Wf['NewWf1'].name -ceq ($script:Prefixe + 'Conducteur v0.4.2'))
}
T 'E9' '-Fichier refuse pour une operation autre que creer et modifier' {
    $s = New-SimBase; $r = Run -Env $E0 -Op 'lire' -Id 'ConducteurV042' -Fichier 'x.json' -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E9' 'creer sans -Fichier : refus' { $s = New-SimBase; $r = Run -Env $E0 -Op 'creer' -Sim $s; ($r.Code -eq 2) -and ($s.Req.Count -eq 0) }

# ================================================================== E10
$cOai = @{ openAiApi = @{ id = 'WSQpdzVhUBRiXYDs'; name = 'OpenAI NILS recette' } }
T 'E10' 'credential de la liste (identifiant et type) accepte' { (Chk @((Nd (B 'postgres') 'Pg' @{ operation = 'executeQuery'; query = 'select 1' } @{ postgres = @{ id = 'RnVmtAcnLn3TDf0f'; name = 'EOS' } }))) -ceq 'OK' }
T 'E10' 'credential inconnu refuse' { (Chk @((Nd (B 'postgres') 'Pg' @{} @{ postgres = @{ id = 'InconnuAbc123'; name = 'Prod' } }))) -ceq 'E10' }
T 'E10' 'identifiant connu sous un autre type refuse' { (Chk @((Nd (B 'postgres') 'Pg' @{} @{ mysql = @{ id = 'RnVmtAcnLn3TDf0f'; name = 'EOS' } }))) -ceq 'E10' }
T 'E10' 'credential sans identifiant refuse' { (Chk @((Nd (B 'postgres') 'Pg' @{} @{ postgres = @{ name = 'NILS EOS Recette - n8n' } }))) -ceq 'E10' }
T 'E10' 'credential d un type admis mais avec un identifiant de production refuse' { (Chk @((Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/v1/responses'; authentication = 'predefinedCredentialType'; nodeCredentialType = 'openAiApi' } @{ openAiApi = @{ id = 'ProdOpenAi001'; name = 'prod' } }))) -ceq 'E10' }
T 'E10' 'le jeton sur un noeud httpRequest est refuse' {
    (Chk @((Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/v1/responses'; authentication = 'predefinedCredentialType'; nodeCredentialType = 'httpHeaderAuth' } @{ httpHeaderAuth = @{ id = 'JetonCred0001'; name = 'NILS Campagne - jeton' } }))) -ceq 'E10'
}
T 'E10' 'le jeton sur un noeud code est refuse' { (Chk @((Nd (B 'code') 'C' @{ jsCode = 'return [];' } @{ httpHeaderAuth = @{ id = 'JetonCred0001'; name = 'x' } }))) -ceq 'E10' }
T 'E10' 'credentials : valeur non objet refusee' {
    Set-Ctx -Sim (New-SimBase); $wf = J (Wf ($script:Prefixe + 'T') @((Nd (B 'code') 'C' @{ jsCode = 'return [];' } 'texte')))
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer' }) -ceq 'E10'
}
T 'E10' 'entree de politique non completee (A_COMPLETER) : n autorise rien' {
    # N4 (SEC-NE-26c) : la politique doit porter l'entree du jeton completee ; elle est ajoutee a la fixture (l'attendu du test est inchange).
    $p = New-PolHash -Journal (Join-Path $Tmp 'jp'); $p.credentials = @(@{ id = 'A_COMPLETER_X'; nom = 'x'; type = 'postgres' }, @{ id = 'JetonCred0001'; nom = 'NILS Campagne - jeton'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' })
    $e = New-EnvTest 'e10p' $p; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'P') @((Nd (B 'postgres') 'Pg' @{} @{ postgres = @{ id = 'A_COMPLETER_X'; name = 'x' } }))) 'e10p.json'
    $r = Run -Env $e -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}

# ================================================================== E11
$interdits = @('executeCommand', 'ssh', 'ftp', 'readWriteFile', 'readBinaryFile', 'readBinaryFiles', 'writeBinaryFile', 'localFileTrigger', 'scheduleTrigger', 'cron', 'emailSend', 'wait', 'gmailTrigger', 'slackTrigger', 'Code', 'httprequest', 'executeworkflow', 'function', 'functionItem', 'form', 'formTrigger', 'executeWorkflowTool')
foreach ($t in $interdits) {
    $tt = $t
    T 'E11' ('type interdit : ' + $tt) { (Chk @((Nd (B $tt) 'X' @{}))) -ceq 'E11' }
}
foreach ($t in @('@n8n/n8n-nodes-langchain.agent', '@n8n/n8n-nodes-langchain.toolCode', 'n8n-nodes-base', 'n8n-nodes-xyz.monNoeud', 'communaute.noeud', 'n8n', 'n8n-nodes-base.n8n')) {
    $tt = $t
    T 'E11' ('type interdit (hors prefixe ou @n8n) : ' + $tt) { (Chk @((Nd $tt 'X' @{}))) -ceq 'E11' }
}
T 'E11' 'noeud n8n (API interne) refuse' { (Chk @((Nd (B 'n8n') 'X' @{ resource = 'workflow' }))) -ceq 'E11' }
T 'E11' 'type absent refuse' {
    Set-Ctx -Sim (New-SimBase); $wf = J (Wf ($script:Prefixe + 'T') @(@{ name = 'X'; parameters = @{} }))
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer' }) -ceq 'E11'
}
foreach ($t in @('executeWorkflowTrigger', 'respondToWebhook', 'code', 'if', 'switch', 'set', 'merge', 'noOp', 'stickyNote', 'manualTrigger')) {
    $tt = $t
    T 'E11' ('type admis : ' + $tt) { (Chk @((Nd (B $tt) 'X' @{ jsCode = 'return [];' }))) -ceq 'OK' }
}
T 'E11' 'types admis avec parametres propres : postgres' { (Chk @((Nd (B 'postgres') 'X' @{ query = 'select 1' } @{ postgres = @{ id = 'eOLfM3kwqqTQl6TG'; name = 'FZ' } }))) -ceq 'OK' }

# ================================================================== E12
$exprConducteur = '={{ $(''' + $script:NomParametres + ''').first().json.conducteur_id }}'
function Nd-Param {
    param([string]$Id = 'ConducteurV042', [string]$Table = 'TableReg0001')
    $c = "return [{ json: {`n  conducteur_id: '" + $Id + "',`n  table_registre_id: '" + $Table + "',`n  enveloppes_usd: { 'ENV-DEVOS': 10, 'ENV-QUALYS': 15 },`n  campagne_enveloppe: { 'CAMP-QR-02': 'ENV-QUALYS' },`n  campagnes_ouvertes: [],`n  ouvert_jusqu_au: null,`n  fenetre_requete_usd: 5,`n  bornes_jetons: { entree: 40000, sortie: 4000 },`n  tarif_embedding_usd_par_million: null`n} }];"
    return (Nd (B 'code') $script:NomParametres @{ jsCode = $c })
}
T 'E12' 'cible litterale de la liste admise' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ source = 'database'; workflowId = @{ __rl = $true; mode = 'id'; value = 'QsgMYbHgIoSNeYG2' } }))) -ceq 'OK' }
T 'E12' 'source absente : acceptee' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'QsgMYbHgIoSNeYG2' }))) -ceq 'OK' }
T 'E12' 'cible litterale = workflow conforme E8 (etat relu)' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'ConducteurV042' }))) -ceq 'OK' }
T 'E12' 'cible litterale = workflow de production : refus' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'ProdWf00001' }))) -ceq 'E12' }
T 'E12' 'cible litterale = workflow sans tag : refus' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'SansTag00001' }))) -ceq 'E12' }
T 'E12' 'cible litterale inexistante : refus' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'Inexistant001' }))) -ceq 'E12' }
T 'E12' 'cible litterale invalide (caracteres) : refus sans requete' {
    $s = New-SimBase; $c = Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = '../x' })) -Sim $s
    ($c -ceq 'E12') -and ($s.Req.Count -eq 0)
}
T 'E12' 'workflowId absent : refus' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ source = 'database' }))) -ceq 'E12' }
foreach ($src in @('parameter', 'localFile', 'url')) {
    $ss = $src
    T 'E12' ('source ' + $ss + ' refusee') { (Chk @((Nd (B 'executeWorkflow') 'E' @{ source = $ss; workflowId = 'QsgMYbHgIoSNeYG2' }))) -ceq 'E12' }
}
T 'E12' 'expression exacte vers conducteur_id, valeur conforme : acceptee' {
    (Chk @((Nd-Param), (Nd (B 'executeWorkflow') 'E' @{ source = 'database'; workflowId = @{ __rl = $true; mode = 'id'; value = $exprConducteur } }))) -ceq 'OK'
}
T 'E12' 'expression exacte, conducteur_id = production : refus' {
    (Chk @((Nd-Param 'ProdWf00001'), (Nd (B 'executeWorkflow') 'E' @{ workflowId = $exprConducteur }))) -ceq 'E12'
}
T 'E12' 'expression exacte, conducteur_id = valeur a renseigner (non conforme) : refus' {
    (Chk @((Nd-Param 'A_REMPLACER_PAR_ID'), (Nd (B 'executeWorkflow') 'E' @{ workflowId = $exprConducteur }))) -ceq 'E12'
}
T 'E12' 'expression exacte sans noeud Parametres : refus' { (Chk @((Nd (B 'executeWorkflow') 'E' @{ workflowId = $exprConducteur }))) -ceq 'E12' }
foreach ($ex in @('={{ $json.id }}', '={{ $(''Autre'').first().json.conducteur_id }}', ($exprConducteur + ' '), ('={{ ' + 'ProdWf00001' + ' }}'), '={{ $env.X }}')) {
    $xx = $ex
    T 'E12' ('autre expression refusee : ' + $xx) { (Chk @((Nd-Param), (Nd (B 'executeWorkflow') 'E' @{ workflowId = $xx }))) -in @('E12', 'E15') }
}

# ================================================================== E13
$hOk = @{ url = 'https://api.openai.com/v1/responses'; authentication = 'predefinedCredentialType'; nodeCredentialType = 'openAiApi' }
T 'E13' 'hote admis avec credential admis' { (Chk @((Nd (B 'httpRequest') 'H' $hOk $cOai))) -ceq 'OK' }
T 'E13' 'authentification none acceptee' { (Chk @((Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/v1/models'; authentication = 'none' }))) -ceq 'OK' }
T 'E13' 'authentification absente acceptee' { (Chk @((Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/v1/models' }))) -ceq 'OK' }
foreach ($u in @('https://localhost/x', 'https://127.0.0.1/x', 'https://10.0.0.5/x', 'https://[::1]/x', 'https://vps.exemple.test/x', 'https://api.openai.com.evil.test/x', 'http://api.openai.com/v1/x', 'https://api.openai.com:8443/x', 'https://user:pw@api.openai.com/x', 'ftp://api.openai.com/x', 'api.openai.com/v1/x', '')) {
    $uu = $u
    T 'E13' ('url refusee : ' + $uu) { (Chk @((Nd (B 'httpRequest') 'H' @{ url = $uu }))) -ceq 'E13' }
}
T 'E13' 'url en expression refusee' { (Chk @((Nd (B 'httpRequest') 'H' @{ url = '={{ "https://api.openai.com/" + $json.x }}' }))) -ceq 'E13' }
T 'E13' 'url avec {{ refusee' { (Chk @((Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/{{ $json.p }}' }))) -ceq 'E13' }
T 'E13' 'url absente refusee' { (Chk @((Nd (B 'httpRequest') 'H' @{ method = 'GET' }))) -ceq 'E13' }
T 'E13' 'authentification generique refusee' { (Chk @((Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/x'; authentication = 'genericCredentialType'; genericAuthType = 'httpHeaderAuth' }))) -ceq 'E13' }
T 'E13' 'credential predefini non present sur le noeud : refus' { (Chk @((Nd (B 'httpRequest') 'H' $hOk))) -ceq 'E13' }

# ================================================================== E14
function Nd-Table { param($Valeur) return (Nd (B 'dataTable') 'T' @{ resource = 'row'; operation = 'get'; dataTableId = @{ __rl = $true; mode = 'id'; value = $Valeur } }) }
$exprTable = '={{ $(''' + $script:NomParametres + ''').first().json.table_registre_id }}'
T 'E14' 'table litterale admise' { (Chk @((Nd-Table 'TableReg0001'))) -ceq 'OK' }
T 'E14' 'table litterale non admise : refus' { (Chk @((Nd-Table 'TableProd0001'))) -ceq 'E14' }
T 'E14' 'expression exacte, table admise : acceptee' { (Chk @((Nd-Param), (Nd-Table $exprTable))) -ceq 'OK' }
T 'E14' 'expression exacte, table non admise : refus' { (Chk @((Nd-Param 'ConducteurV042' 'TableProd0001'), (Nd-Table $exprTable))) -ceq 'E14' }
T 'E14' 'expression exacte sans Parametres : refus' { (Chk @((Nd-Table $exprTable))) -ceq 'E14' }
T 'E14' 'autre expression : refus' { (Chk @((Nd-Param), (Nd-Table '={{ $json.table }}'))) -ceq 'E14' }
T 'E14' 'dataTableId absent : refus' { (Chk @((Nd (B 'dataTable') 'T' @{ resource = 'row' }))) -ceq 'E14' }
T 'E14' 'dataTableId en chaine simple admis' { (Chk @((Nd (B 'dataTable') 'T' @{ dataTableId = 'TableReg0001' }))) -ceq 'OK' }

# ================================================================== E15
$frags = @('$env.SECRET', 'process.env.X', 'require(''fs'')', 'require (''fs'')', 'import(''fs'')', 'child_process', 'this.helpers.httpRequest({})', 'helpers.httpRequest', 'fetch(''http://x'')', 'fetch (''http://x'')', '$vars.cle', 'eval(''1'')', 'eval (''1'')', '$ENV.X', 'PROCESS.exit')
foreach ($f in $frags) {
    $ff = $f
    T 'E15' ('code : ' + $ff + ' refuse') { (Chk @((Nd (B 'code') 'C' @{ jsCode = ('const a = 1;' + "`n" + $ff + "`n" + 'return [];') }))) -ceq 'E15' }
}
foreach ($f in @('$env', 'process.', 'require(', '$vars', 'eval(', 'fetch(')) {
    $ff = $f
    T 'E15' ('expression : ' + $ff + ' refuse') { (Chk @((Nd (B 'set') 'S' @{ value = ('={{ ' + $ff + ' }}') }))) -ceq 'E15' }
}
T 'E15' 'parametre imbrique (tableau d objets) : refuse' { (Chk @((Nd (B 'set') 'S' @{ options = @(@{ a = @{ b = 'x $env.Y' } }) }))) -ceq 'E15' }
T 'E15' 'code propre : accepte' { (Chk @((Nd (B 'code') 'C' @{ jsCode = 'const items = $input.all(); return items.map(i => ({ json: { a: i.json.a } }));' }))) -ceq 'OK' }
T 'E15' 'refus d un mot voisin sans parenthese : accepte (pas de faux positif sur importer, evaluer)' { (Chk @((Nd (B 'code') 'C' @{ jsCode = 'const importer = 1; const evaluer = 2; // fetchez' }))) -ceq 'OK' }

# ================================================================== E16
$cJeton = @{ httpHeaderAuth = @{ id = 'JetonCred0001'; name = 'NILS Campagne - jeton' } }
$whOk = @{ httpMethod = 'POST'; path = 'chemin-long-1234'; authentication = 'headerAuth'; responseMode = 'responseNode' }
$sJeton = @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }
function Get-EtatWebhook { param([string]$Path = 'chemin-long-1234') $s = New-SimBase; return (J (Wf ($script:Prefixe + 'Appelant') @((Nd (B 'webhook') 'W' @{ httpMethod = 'POST'; path = $Path; authentication = 'headerAuth' } $cJeton)) $sJeton)) }
T 'E16' 'webhook : headerAuth avec credential admis (modifier, chemin inchange) : pas de refus E16 (seule la garde E19 reste, faute de noeuds de garde)' { (Chk @((Nd (B 'webhook') 'W' $whOk $cJeton)) $sJeton 'modifier' (Get-EtatWebhook)) -ceq 'E19' }
T 'E16' 'webhook : authentification none refusee' { (Chk @((Nd (B 'webhook') 'W' @{ path = 'abc'; authentication = 'none' })) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }) -ceq 'E16' }
T 'E16' 'webhook : authentification absente refusee' { (Chk @((Nd (B 'webhook') 'W' @{ path = 'abc' }))) -ceq 'E16' }
T 'E16' 'webhook : basicAuth refusee' { (Chk @((Nd (B 'webhook') 'W' @{ path = 'abc'; authentication = 'basicAuth' }))) -ceq 'E16' }
T 'E16' 'webhook : headerAuth sans credential refusee' { (Chk @((Nd (B 'webhook') 'W' @{ path = 'abc'; authentication = 'headerAuth' }))) -ceq 'E16' }
foreach ($p in @('chemin_avec_souligne', 'avec espace', 'a/b', '../x', 'chemin?x=1', 'chemin.point', '')) {
    $pp = $p
    T 'E16' ('chemin invalide refuse : ' + $pp) { (Chk @((Nd (B 'webhook') 'W' @{ path = $pp; authentication = 'headerAuth' } $cJeton)) $sJeton 'modifier' (Get-EtatWebhook)) -ceq 'E16' }
}
T 'E16' 'creer : un webhook portant le jeton ne peut pas etre cree par un agent' { (Chk @((Nd (B 'webhook') 'W' $whOk $cJeton)) $sJeton 'creer') -ceq 'E16' }
T 'E16' 'modifier : chemin du webhook change : refus' { (Chk @((Nd (B 'webhook') 'W' @{ path = 'autre-chemin-9999'; authentication = 'headerAuth' } $cJeton)) $sJeton 'modifier' (Get-EtatWebhook)) -ceq 'E16' }
T 'E16' 'modifier : webhook portant le jeton supprime : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) $sJeton 'modifier' (Get-EtatWebhook)) -ceq 'E16' }
T 'E16' 'modifier : webhook portant le jeton ajoute alors que l etat n en a pas : refus' { (Chk @((Nd (B 'webhook') 'W' $whOk $cJeton)) $sJeton 'modifier' (J (Wf ($script:Prefixe + 'X') @((Nd (B 'manualTrigger') 'M'))))) -ceq 'E16' }

# ================================================================== E17
T 'E17' 'reglages propres : acceptes' { (Chk @((Nd (B 'manualTrigger') 'M')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; callerPolicy = 'workflowsFromSameOwner'; availableInMCP = $false }) -ceq 'OK' }
T 'E17' 'errorWorkflow conforme E8 : accepte' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ errorWorkflow = 'ConducteurV042' })) -ceq 'OK' }
T 'E17' 'errorWorkflow = production : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ errorWorkflow = 'ProdWf00001' })) -ceq 'E17' }
T 'E17' 'errorWorkflow = inexistant : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ errorWorkflow = 'Inexistant001' })) -ceq 'E17' }
T 'E17' 'errorWorkflow = workflow sans tag : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ errorWorkflow = 'SansTag00001' })) -ceq 'E17' }
T 'E17' 'callerPolicy any : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ callerPolicy = 'any' })) -ceq 'E17' }
T 'E17' 'callerPolicy workflowsFromAList : accepte' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ callerPolicy = 'workflowsFromAList' })) -ceq 'OK' }
T 'E17' 'availableInMCP true : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ availableInMCP = $true })) -ceq 'E17' }
T 'E17' 'availableInMCP chaine true : refus' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{ availableInMCP = 'true' })) -ceq 'E17' }
T 'E17' 'availableInMCP absent : accepte' { (Chk @((Nd (B 'manualTrigger') 'M')) (With3 @{})) -ceq 'OK' }
# D-113 : attendu modifie. Avant : "settings absents : acceptes (workflow sans jeton)". Maintenant : les trois reglages sont exiges sur tout workflow ; creer les pose (voir D-113 plus bas), mais Test-N8nContenu les refuse absents.
T 'E17' 'settings absents : refus E17 (D-113, les trois reglages sont exiges ; creer les pose avant ce controle)' {
    Set-Ctx -Sim (New-SimBase); $wf = J ([ordered]@{ name = ($script:Prefixe + 'T'); nodes = @((Nd (B 'manualTrigger') 'M')); connections = @{} })
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer' }) -ceq 'E17'
}
# D-113 : attendu modifie. Avant : B1 exigeait none / none / false (6 cas de refus pour un reglage qui s'ecartait de none / none / false). Maintenant : all / all / true exiges, sur un workflow quelconque et sur le jeton, a publier comme a modifier.
foreach ($c in @(
        @{ N = 'saveDataSuccessExecution none'; S = @{ saveDataSuccessExecution = 'none'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } },
        @{ N = 'saveDataSuccessExecution absent'; S = @{ saveDataErrorExecution = 'all'; saveManualExecutions = $true } },
        @{ N = 'saveDataErrorExecution none'; S = @{ saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'none'; saveManualExecutions = $true } },
        @{ N = 'saveDataErrorExecution absent'; S = @{ saveDataSuccessExecution = 'all'; saveManualExecutions = $true } },
        @{ N = 'saveManualExecutions false'; S = @{ saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $false } },
        @{ N = 'saveManualExecutions absent'; S = @{ saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all' } },
        @{ N = 'saveDataSuccessExecution progress'; S = @{ saveDataSuccessExecution = 'progress'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } },
        @{ N = 'saveManualExecutions chaine true'; S = @{ saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = 'true' } },
        @{ N = 'availableInMCP true'; S = @{ saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = $true } }
    )) {
    $cc = $c
    T 'E17' ('jeton (D-113) : ' + $cc.N + ' refuse (publier)') { (Chk @((Nd (B 'webhook') 'W' $whOk $cJeton)) $cc.S 'publier' (Get-EtatWebhook)) -ceq 'E17' }
    T 'E17' ('D-113 : ' + $cc.N + ' refuse (publier, workflow sans jeton)') { (Chk @((Nd (B 'manualTrigger') 'M')) $cc.S 'publier' (J (Wf ($script:Prefixe + 'X') @((Nd (B 'manualTrigger') 'M'))))) -ceq 'E17' }
    T 'E17' ('D-113 : ' + $cc.N + ' refuse (modifier, workflow sans jeton)') { (Chk @((Nd (B 'manualTrigger') 'M')) $cc.S 'modifier' (J (Wf ($script:Prefixe + 'X') @((Nd (B 'manualTrigger') 'M'))))) -ceq 'E17' }
}
T 'E17' 'jeton (D-113) : all / all / true accepte' { (Chk @((Nd (B 'webhook') 'W' $whOk $cJeton)) $sJeton 'publier' (Get-EtatWebhook)) -in @('OK', 'E19') }

# ================================================================== E18
function Chk-Param {
    # Code de refus pour un noeud Parametres dont certaines lignes sont remplacees.
    param([hashtable]$Remplace = @{}, [string]$Op = 'creer', $Etat = $null, [string]$CodeBrut = $null)
    $n = Nd-Param
    $c = $n.parameters.jsCode
    if ($CodeBrut) { $c = $CodeBrut }
    foreach ($k in $Remplace.Keys) { $c = $c.Replace([string]$k, [string]$Remplace[$k]) }
    $n.parameters.jsCode = $c
    return (Chk @($n) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } $Op $Etat)
}
T 'E18' 'forme canonique : acceptee' { (Chk-Param) -ceq 'OK' }
T 'E18' 'forme canonique avec commentaires et lignes vides : acceptee' {
    (Chk-Param -CodeBrut ("// commentaire`nreturn [{ json: {`n`n  // un autre`n  conducteur_id: 'ConducteurV042',`n  table_registre_id: 'TableReg0001',`n  enveloppes_usd: { 'ENV-DEVOS': 10 },`n  campagne_enveloppe: { 'CAMP-X': 'ENV-DEVOS' },`n  campagnes_ouvertes: ['CAMP-X'],`n  ouvert_jusqu_au: null,`n  fenetre_requete_usd: 5,`n  bornes_jetons: { entree: 40000, sortie: 4000 },`n  tarif_embedding_usd_par_million: null`n} }];")) -ceq 'OK'
}
T 'E18' 'le fichier livre (workflow_appelant_campagne.json, Parametres) est canonique' {
    $w = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\campagnes\workflow_appelant_campagne.json'), $Utf8) | ConvertFrom-Json
    $n = Get-NoeudParNom $w $script:NomParametres
    Set-Ctx -Sim (New-SimBase)
    $v = Read-N8nParametres -Code $n.parameters.jsCode
    ($v['bornes_jetons']['entree'] -eq 40000) -and ($v['enveloppes_usd']['ENV-DEVOS'] -eq 10) -and ($v['campagnes_ouvertes'].Count -eq 0) -and ($null -eq $v['ouvert_jusqu_au'])
}
$nonCanon = @(
    @{ N = 'instruction ajoutee avant le return'; C = "const x = 1;`nreturn [{ json: {`n  conducteur_id: 'a',`n} }];" },
    @{ N = 'appel de fonction dans une valeur'; R = @{ "conducteur_id: 'ConducteurV042'," = "conducteur_id: String('x')," } },
    @{ N = 'gabarit avec expression'; R = @{ "conducteur_id: 'ConducteurV042'," = 'conducteur_id: `a${1}`,' } },
    @{ N = 'concatenation'; R = @{ "conducteur_id: 'ConducteurV042'," = "conducteur_id: 'a' + 'b'," } },
    @{ N = 'variable'; R = @{ "conducteur_id: 'ConducteurV042'," = 'conducteur_id: x,' } },
    @{ N = 'cle inconnue'; R = @{ "  campagnes_ouvertes: []," = "  campagnes_ouvertes: [],`n  autre: 1," } },
    @{ N = 'cle manquante'; R = @{ "  fenetre_requete_usd: 5,`n" = '' } },
    @{ N = 'cle en double'; R = @{ "  campagnes_ouvertes: []," = "  campagnes_ouvertes: [],`n  campagnes_ouvertes: []," } },
    @{ N = 'deux cles sur une ligne'; R = @{ "  campagnes_ouvertes: []," = "  campagnes_ouvertes: [], a: 1," } },
    @{ N = 'code apres la fermeture'; R = @{ '} }];' = "} }];`nfetch('x');" } },
    @{ N = 'chaine avec antislash'; R = @{ "conducteur_id: 'ConducteurV042'," = "conducteur_id: 'a\x41'," } },
    @{ N = 'type incorrect (nombre pour conducteur_id)'; R = @{ "conducteur_id: 'ConducteurV042'," = 'conducteur_id: 12,' } },
    @{ N = 'type incorrect (chaine pour fenetre)'; R = @{ 'fenetre_requete_usd: 5,' = "fenetre_requete_usd: '5'," } },
    @{ N = 'bornes avec cle en plus'; R = @{ 'bornes_jetons: { entree: 40000, sortie: 4000 }' = 'bornes_jetons: { entree: 40000, sortie: 4000, x: 1 }' } },
    @{ N = 'liste non fermee'; R = @{ 'campagnes_ouvertes: []' = 'campagnes_ouvertes: [' } },
    @{ N = 'ligne non canonique (cle en majuscules)'; R = @{ '  fenetre_requete_usd: 5,' = '  Fenetre_requete_usd: 5,' } }
)
foreach ($c in $nonCanon) {
    $cc = $c
    T 'E18' ('forme non canonique refusee : ' + $cc.N) {
        if ($cc.C) { (Chk-Param -CodeBrut $cc.C) -ceq 'E18' } else { (Chk-Param -Remplace $cc.R) -ceq 'E18' }
    }
}
T 'E18' 'enveloppe au plafond de la politique : acceptee' { (Chk-Param @{ "'ENV-DEVOS': 10" = "'ENV-DEVOS': 10"; "'ENV-QUALYS': 15" = "'ENV-QUALYS': 15" }) -ceq 'OK' }
T 'E18' 'plafond releve au dessus de la politique : refus' { (Chk-Param @{ "'ENV-DEVOS': 10" = "'ENV-DEVOS': 10.01" }) -ceq 'E18' }
T 'E18' 'plafond tres releve : refus' { (Chk-Param @{ "'ENV-QUALYS': 15" = "'ENV-QUALYS': 150" }) -ceq 'E18' }
T 'E18' 'plafond abaisse : accepte' { (Chk-Param @{ "'ENV-QUALYS': 15" = "'ENV-QUALYS': 5" }) -ceq 'OK' }
T 'E18' 'enveloppe nouvelle : refus' { (Chk-Param @{ "'ENV-QUALYS': 15 }" = "'ENV-QUALYS': 15, 'ENV-NOUVELLE': 1 }" }) -ceq 'E18' }
T 'E18' 'campagne_enveloppe vers une enveloppe inexistante : refus' { (Chk-Param @{ "'CAMP-QR-02': 'ENV-QUALYS'" = "'CAMP-QR-02': 'ENV-BENCH'" }) -ceq 'E18' }
T 'E18' 'premier import : bornes differentes de la politique : refus' { (Chk-Param @{ 'entree: 40000' = 'entree: 80000' }) -ceq 'E18' }
T 'E18' 'premier import : fenetre differente de la politique : refus' { (Chk-Param @{ 'fenetre_requete_usd: 5,' = 'fenetre_requete_usd: 6,' }) -ceq 'E18' }
T 'E18' 'premier import : tarif non null : refus' { (Chk-Param @{ 'tarif_embedding_usd_par_million: null' = 'tarif_embedding_usd_par_million: 0.02' }) -ceq 'E18' }
function New-EtatParam {
    param([hashtable]$Remplace = @{})
    $n = Nd-Param; $c = $n.parameters.jsCode
    foreach ($k in $Remplace.Keys) { $c = $c.Replace([string]$k, [string]$Remplace[$k]) }
    $n.parameters.jsCode = $c
    return (J (Wf ($script:Prefixe + 'Appelant') @($n)))
}
T 'E18' 'modifier : bornes egales a l etat : acceptees' { (Chk-Param @{} 'modifier' (New-EtatParam)) -ceq 'OK' }
T 'E18' 'modifier : bornes differentes de l etat : refus' { (Chk-Param @{ 'entree: 40000' = 'entree: 40001' } 'modifier' (New-EtatParam)) -ceq 'E18' }
T 'E18' 'modifier : fenetre differente de l etat : refus' { (Chk-Param @{ 'fenetre_requete_usd: 5,' = 'fenetre_requete_usd: 4,' } 'modifier' (New-EtatParam)) -ceq 'E18' }
T 'E18' 'modifier : tarif renseigne alors que l etat a null : refus' { (Chk-Param @{ 'tarif_embedding_usd_par_million: null' = 'tarif_embedding_usd_par_million: 0.02' } 'modifier' (New-EtatParam)) -ceq 'E18' }
T 'E18' 'modifier : tarif retire alors que l etat en a un : refus' { (Chk-Param @{} 'modifier' (New-EtatParam @{ 'tarif_embedding_usd_par_million: null' = 'tarif_embedding_usd_par_million: 0.02' })) -ceq 'E18' }
T 'E18' 'modifier : tarif identique a l etat (renseigne par Kris) : accepte' {
    $r = @{ 'tarif_embedding_usd_par_million: null' = 'tarif_embedding_usd_par_million: 0.02' }
    (Chk-Param $r 'modifier' (New-EtatParam $r)) -ceq 'OK'
}
T 'E18' 'modifier : etat dont Parametres n est pas canonique : refus' {
    $e = New-EtatParam; $e.nodes[0].parameters.jsCode = 'return [{ json: { a: 1 } }];'
    (Chk-Param @{} 'modifier' $e) -ceq 'E18'
}
$fmt = "yyyy-MM-dd'T'HH:mm:ss'Z'"
T 'E18' 'ouvert_jusqu_au null : accepte' { (Chk-Param @{ 'ouvert_jusqu_au: null' = 'ouvert_jusqu_au: null' }) -ceq 'OK' }
T 'E18' 'ouvert_jusqu_au a +3 jours (Z) : accepte' { $d = [DateTime]::UtcNow.AddDays(3).ToString($fmt); (Chk-Param @{ 'ouvert_jusqu_au: null' = ("ouvert_jusqu_au: '" + $d + "'") }) -ceq 'OK' }
T 'E18' 'ouvert_jusqu_au a +6 jours avec decalage +01:00 : accepte' { $d = [DateTime]::UtcNow.AddDays(6).AddHours(1).ToString("yyyy-MM-dd'T'HH:mm:ss") + '+01:00'; (Chk-Param @{ 'ouvert_jusqu_au: null' = ("ouvert_jusqu_au: '" + $d + "'") }) -ceq 'OK' }
T 'E18' 'ouvert_jusqu_au a +8 jours : refus' { $d = [DateTime]::UtcNow.AddDays(8).ToString($fmt); (Chk-Param @{ 'ouvert_jusqu_au: null' = ("ouvert_jusqu_au: '" + $d + "'") }) -ceq 'E18' }
T 'E18' 'ouvert_jusqu_au sans decalage horaire : refus' { (Chk-Param @{ 'ouvert_jusqu_au: null' = "ouvert_jusqu_au: '2026-12-01T10:00:00'" }) -ceq 'E18' }
T 'E18' 'ouvert_jusqu_au non date : refus' { (Chk-Param @{ 'ouvert_jusqu_au: null' = "ouvert_jusqu_au: 'demain'" }) -ceq 'E18' }
T 'E18' 'ouvert_jusqu_au nombre : refus' { (Chk-Param @{ 'ouvert_jusqu_au: null' = 'ouvert_jusqu_au: 5' }) -ceq 'E18' }
T 'E18' 'noeud Parametres qui n est pas un noeud de code : refus' { (Chk @((Nd (B 'set') $script:NomParametres @{ a = 1 }))) -ceq 'E18' }

# ================================================================== E19
function Get-AppelantObjet { return (New-Appelant) }
T 'E19' 'appelant livre (copie de travail, empreintes de travail) : conforme E10 a E20' {
    $w = New-Appelant
    Set-Ctx -Sim (New-SimBase)
    $wf = J $w
    $c = Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }
    if ($c -cne 'OK') { Write-Output ('   detail : ' + $c) }
    $c -ceq 'OK'
}
T 'E19' 'code de Garde campagne modifie : refus' {
    $w = New-Appelant; (Get-NoeudParNom $w 'Garde campagne').parameters.jsCode += "`n// modif"
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'E19'
}
T 'E19' 'code de Mesurer modifie d un caractere : refus' {
    $w = New-Appelant; $n = Get-NoeudParNom $w 'Mesurer'; $n.parameters.jsCode = $n.parameters.jsCode.Replace('const REF', 'const REF ')
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'E19'
}
T 'E19' 'code de Preparer l appel modifie : refus' {
    $w = New-Appelant; $n = Get-NoeudParNom $w "Pr$([char]0x00E9)parer l'appel"; $n.parameters.jsCode = $n.parameters.jsCode + ' '
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'E19'
}
T 'E19' 'noeud de garde supprime : refus' {
    $w = New-Appelant; $w.nodes = @($w.nodes | Where-Object { $_.name -cne 'Garde campagne' })
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'E19'
}
T 'E19' 'noeud de code ajoute (nom inconnu de la reference) : refus' {
    $w = New-Appelant; $w.nodes = @($w.nodes) + @(J (Nd (B 'code') 'Code ajoute' @{ jsCode = 'return [];' }))
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'E19'
}
T 'E19' 'noeud de garde renomme : refus' {
    $w = New-Appelant; (Get-NoeudParNom $w 'Garde campagne').name = 'Garde renommee'
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'E19'
}
T 'E19' 'seul Parametres peut differer (valeurs de campagne) : accepte' {
    $w = New-Appelant "['CAMP-QR-02']" ("'" + [DateTime]::UtcNow.AddDays(2).ToString($fmt) + "'")
    Set-Ctx -Sim (New-SimBase); $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'OK'
}
T 'E19' 'workflow sans jeton : la garde ne s applique pas (aucune lecture de reference)' {
    $compteur = @{ n = 0 }
    $ref = { $script:RefAppels++; 'x' }
    $script:RefAppels = 0
    $c = Chk @((Nd (B 'code') 'Code libre' @{ jsCode = 'return [];' })) -Ref $ref
    ($c -ceq 'OK') -and ($script:RefAppels -eq 0)
}
T 'E19' 'reference illisible : erreur technique (pas de contournement)' {
    $w = New-Appelant; Set-Ctx -Sim (New-SimBase) -Ref { 'pas une empreinte' }; $wf = J $w
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation 'publier' }) -ceq 'TECH'
}
T 'E19' 'la reference est lue sur main par git show (pas dans la copie de travail)' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($t -match "show refs/heads/main:'\s*\+\s*\`$Chemin|show refs/heads/main:") -and ($t -notmatch 'ReadAllText\([^)]*EMPREINTES')
}
T 'E19' 'lecture reelle sur main (git show) : cinq empreintes lisibles' {
    $d = ConvertFrom-N8nEmpreintes -Texte (Read-N8nEmpreintesMain)
    ($d.Count -ge 5) -and $d.ContainsKey($script:NomParametres) -and $d.ContainsKey('Garde campagne')
}
T 'E19' 'format de la reference : empreinte sha256 du code UTF-8 (coherent avec le fichier de travail)' {
    $w = New-Appelant; $n = Get-NoeudParNom $w 'Garde campagne'
    $d = ConvertFrom-N8nEmpreintes -Texte (& $RefTravail)
    (Get-N8nSha256 -Texte $n.parameters.jsCode) -ceq $d['Garde campagne']
}

# ================================================================== E20
T 'E20' 'fichier de plus de 2 Mo : refus avant tout' {
    $env9 = New-EnvTest 'e20a'; $s = New-SimBase
    $f = Join-Path $Tmp 'gros.json'; [System.IO.File]::WriteAllText($f, ('{"name":"' + ('x' * 2200000) + '"}'), $Utf8)
    $r = Run -Env $env9 -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E20' 'corps de plus de 2 Mo apres serialisation : refus' {
    $env9 = New-EnvTest 'e20b'; $s = New-SimBase
    $gros = 'y' * 1500000
    $w = Wf ($script:Prefixe + 'Gros') @((Nd (B 'stickyNote') 'N1' @{ content = $gros }), (Nd (B 'stickyNote') 'N2' @{ content = $gros }))
    $f = Join-Path $Tmp 'gros2.json'; [System.IO.File]::WriteAllText($f, (ConvertTo-Json -InputObject $w -Depth 100), $Utf8)
    $r = Run -Env $env9 -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E20' 'noms de noeuds non uniques : refus' { (Chk @((Nd (B 'manualTrigger') 'Meme'), (Nd (B 'noOp') 'Meme'))) -ceq 'E20' }
T 'E20' 'noeud sans nom : refus' {
    Set-Ctx -Sim (New-SimBase); $wf = J (Wf ($script:Prefixe + 'T') @(@{ type = (B 'noOp'); parameters = @{} }))
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer' }) -ceq 'E20'
}
T 'E20' 'nodes absent : refus' {
    Set-Ctx -Sim (New-SimBase); $wf = J ([ordered]@{ name = ($script:Prefixe + 'T'); connections = @{}; settings = @{} })
    (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer' }) -ceq 'E20'
}
T 'E20' 'pinData contenant le mot jeton (fichier de creation) : refus' {
    $env9 = New-EnvTest 'e20c'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Pin') @((Nd (B 'manualTrigger') 'D')); $w['pinData'] = @{ D = @(@{ json = @{ le_Jeton = 'abc' } }) }
    $r = Run -Env $env9 -Op 'creer' -Fichier (Save-Json $w 'e20c.json') -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E20' 'pinData contenant un en-tete X-NILS-Campagne : refus' {
    $env9 = New-EnvTest 'e20d'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Pin') @((Nd (B 'manualTrigger') 'D')); $w['pinData'] = @{ D = @(@{ json = @{ headers = @{ 'x-nils-campagne' = 'zzz' } } }) }
    $r = Run -Env $env9 -Op 'modifier' -Id 'ConducteurV042' -Fichier (Save-Json $w 'e20d.json') -Sim $s
    ($r.Code -eq 2) -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E20' 'pinData du workflow en service contenant jeton : publier refuse' {
    $env9 = New-EnvTest 'e20e'; $s = New-SimBase
    Add-SimWf $s 'WfPin0000001' ($script:Prefixe + 'avec pin') (Get-TagsOk) $false @((Nd (B 'manualTrigger') 'D')) @{} @{ pinData = @{ D = @(@{ json = @{ note = 'JETON ici' } }) } }
    $r = Run -Env $env9 -Op 'publier' -Id 'WfPin0000001' -Sim $s
    ($r.Code -eq 2) -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E20' 'pinData sans jeton : accepte (retire du corps de toute facon)' {
    $env9 = New-EnvTest 'e20f'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Pin') @((Nd (B 'manualTrigger') 'D')); $w['pinData'] = @{ D = @(@{ json = @{ a = 1 } }) }
    $r = Run -Env $env9 -Op 'creer' -Fichier (Save-Json $w 'e20f.json') -Sim $s
    ($r.Code -eq 0) -and -not $s.LastBody.Contains('pinData')
}
T 'E20' 'fichier JSON invalide : refus' {
    $env9 = New-EnvTest 'e20g'; $s = New-SimBase
    $f = Join-Path $Tmp 'invalide.json'; [System.IO.File]::WriteAllText($f, '{ pas du json', $Utf8)
    $r = Run -Env $env9 -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}

# ================================================================== E21
T 'E21' 'une ligne JSON par operation, avec les champs demandes' {
    $env10 = New-EnvTest 'e21a'; $s = New-SimBase
    [void](Run -Env $env10 -Op 'lister' -Sim $s); [void](Run -Env $env10 -Op 'lire' -Id 'ConducteurV042' -Sim $s)
    $j = @(Get-Journal $env10)
    $champs = @($j[1].PSObject.Properties | ForEach-Object { $_.Name })
    ($j.Count -eq 2) -and ($j[1].agent -ceq 'HEPHAISTOS') -and ($j[1].operation -ceq 'lire') -and ($j[1].workflow_id -ceq 'ConducteurV042') -and ($j[1].workflow_nom -ceq ($script:Prefixe + 'Conducteur v0.4.2')) -and ($j[1].resultat -ceq 'ok') -and ($j[1].horodatage -match '^\d{4}-\d{2}-\d{2}T') -and ($champs -contains 'sha256_corps') -and ($champs -contains 'code')
}
T 'E21' 'refus journalise avec son code, sans nom du workflow refuse' {
    $env10 = New-EnvTest 'e21b'; $s = New-SimBase
    [void](Run -Env $env10 -Op 'lire' -Id 'ProdWf00001' -Sim $s)
    $j = @(Get-Journal $env10); $brut = [System.IO.File]::ReadAllText((Join-Path $env10.Journal 'n8n_acces_journal.jsonl'), $Utf8)
    ($j[0].resultat -ceq 'refus') -and ($j[0].code -ceq 'E8') -and ($j[0].workflow_nom -eq $null) -and -not $brut.Contains('PROD-SECRET-NOM')
}
T 'E21' 'operation inconnue journalisee (refus E4)' {
    $env10 = New-EnvTest 'e21c'; $s = New-SimBase
    [void](Run -Env $env10 -Op 'credentials' -Sim $s)
    $j = @(Get-Journal $env10)
    ($j.Count -eq 1) -and ($j[0].resultat -ceq 'refus') -and ($j[0].code -ceq 'E4') -and ($j[0].operation -ceq 'credentials')
}
T 'E21' 'sha256 du corps envoye = sha256 du corps recu par le serveur' {
    $env10 = New-EnvTest 'e21d'; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'Sha') @((Nd (B 'manualTrigger') 'D'))) 'e21d.json'
    $r = Run -Env $env10 -Op 'creer' -Fichier $f -Sim $s
    $j = @(Get-Journal $env10)
    ($r.Code -eq 0) -and ($j[0].sha256_corps -ceq (Get-N8nSha256 -Texte $s.LastBody)) -and ($j[0].workflow_id -ceq 'NewWf1')
}
T 'E21' 'lecture seule : sha256 du corps vide (null)' {
    $env10 = New-EnvTest 'e21e'; $s = New-SimBase
    [void](Run -Env $env10 -Op 'lire' -Id 'ConducteurV042' -Sim $s)
    (Get-Journal $env10)[0].sha256_corps -eq $null
}
T 'E21' 'journal sans cle, sans en-tetes, sans donnees d execution' {
    $env10 = New-EnvTest 'e21f'; $s = New-SimBase
    $s.Ex['31'] = '{"id":"31","workflowId":"ConducteurV042","status":"success","data":{"headers":{"x-nils-campagne":"SECRET-JETON-XYZ"},"corps":"DONNEE-EXEC-XYZ"}}'
    [void](Run -Env $env10 -Op 'execution' -Id '31' -Sim $s)
    $brut = [System.IO.File]::ReadAllText((Join-Path $env10.Journal 'n8n_acces_journal.jsonl'), $Utf8)
    -not $brut.Contains($Cle) -and -not $brut.Contains('SECRET-JETON-XYZ') -and -not $brut.Contains('DONNEE-EXEC-XYZ') -and -not $brut.Contains('X-N8N-API-KEY')
}
T 'E21' 'journal ecrit hors depot et hors dossier restreint (politique refusee sinon)' {
    $p = New-PolHash -Journal (Join-Path $Depot 'journal_interdit'); $e = New-EnvTest 'e21g' $p
    $r1 = Run -Env $e -Op 'lister' -Sim (New-SimBase)
    $p2 = New-PolHash -Journal 'C:\NILS\restreint\n8n\journal'; $e2 = New-EnvTest 'e21h' $p2
    $r2 = Run -Env $e2 -Op 'lister' -Sim (New-SimBase)
    ($r1.Code -eq 1) -and ($r2.Code -eq 1) -and -not (Test-Path (Join-Path $Depot 'journal_interdit'))
}
T 'E21' 'journal en ajout : les lignes precedentes sont conservees' {
    $env10 = New-EnvTest 'e21i'; $s = New-SimBase
    1..3 | ForEach-Object { [void](Run -Env $env10 -Op 'lister' -Sim $s) }
    @(Get-Journal $env10).Count -eq 3
}

# ================================================================== E22
$execJson = '{"id":"41","workflowId":"ConducteurV042","status":"success","data":{"resultData":{"runData":{"Webhook":[{"data":{"main":[[{"json":{"headers":{"x-nils-campagne":"SECRET-JETON-A","Authorization":"Bearer SECRET-BEARER-B","content-type":"application/json","X-N8N-API-KEY":"SECRET-API-C"},"body":{"message":"bonjour"}}}]]}}]}}}}'
function Run-Exec {
    param([string]$Json)
    $e = New-EnvTest ('e22_' + [guid]::NewGuid().ToString('N')); $s = New-SimBase; $s.Ex['41'] = $Json
    return (Run -Env $e -Op 'execution' -Id '41' -Sim $s)
}
T 'E22' 'en-tetes expurges a toute profondeur (casse variable)' {
    $r = Run-Exec $execJson
    ($r.Code -eq 0) -and -not $r.Texte.Contains('SECRET-JETON-A') -and -not $r.Texte.Contains('SECRET-BEARER-B') -and -not $r.Texte.Contains('SECRET-API-C') -and $r.Texte.Contains($script:Expurge)
}
T 'E22' 'les autres champs sont conserves' { $r = Run-Exec $execJson; $r.Texte.Contains('bonjour') -and $r.Texte.Contains('application/json') }
T 'E22' 'en-tete en tableau d objets, profondeur 12' {
    $j = '{"id":"41","workflowId":"ConducteurV042","status":"x","a":{"b":{"c":{"d":{"e":{"f":{"g":{"h":{"i":{"j":{"k":[{"l":{"X-NILS-Campagne":"SECRET-PROFOND"}}]}}}}}}}}}}}'
    $r = Run-Exec $j
    ($r.Code -eq 0) -and -not $r.Texte.Contains('SECRET-PROFOND')
}
T 'E22' 'en-tete dans une chaine JSON imbriquee : expurge' {
    $j = '{"id":"41","workflowId":"ConducteurV042","status":"x","brut":"{\"x-nils-campagne\":\"SECRET-CHAINE\",\"a\":1}","brut2":"{\"authorization\": \"SECRET-CHAINE2\"}"}'
    $r = Run-Exec $j
    -not $r.Texte.Contains('SECRET-CHAINE') -and -not $r.Texte.Contains('SECRET-CHAINE2')
}
T 'E22' 'donnees au format texte : non affichees' {
    $j = '{"id":"41","workflowId":"ConducteurV042","status":"x","data":"[{\"x-nils-campagne\":\"1\"},\"SECRET-FLATTED\"]"}'
    $r = Run-Exec $j
    ($r.Code -eq 0) -and -not $r.Texte.Contains('SECRET-FLATTED')
}
T 'E22' 'valeur numerique ou null sous un en-tete : remplacee aussi' {
    $j = '{"id":"41","workflowId":"ConducteurV042","status":"x","headers":{"authorization":null,"x-nils-campagne":12345678}}'
    $r = Run-Exec $j
    -not $r.Texte.Contains('12345678') -and $r.Texte.Contains($script:Expurge)
}

# ================================================================== E23
T 'E23' 'code 0 : succes' { $s = New-SimBase; (Run -Env $E0 -Op 'lire' -Id 'ConducteurV042' -Sim $s).Code -eq 0 }
T 'E23' 'code 2 : refus de politique (hors perimetre)' { $s = New-SimBase; (Run -Env $E0 -Op 'lire' -Id 'ProdWf00001' -Sim $s).Code -eq 2 }
T 'E23' 'code 2 : operation inconnue' { $s = New-SimBase; (Run -Env $E0 -Op 'zzz' -Sim $s).Code -eq 2 }
T 'E23' 'code 1 : erreur technique (statut 500)' { $s = New-SimBase; $s.Force['GET /workflows/*'] = @{ Statut = 500; Corps = '{}' }; (Run -Env $E0 -Op 'lire' -Id 'ConducteurV042' -Sim $s).Code -eq 1 }
T 'E23' 'code 1 : politique absente' {
    $e = New-EnvTest 'e23a'; Remove-Item (Join-Path $e.Racine 'politique_n8n_acces.json')
    $s = New-SimBase; $r = Run -Env $e -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and ($s.Req.Count -eq 0)
}
T 'E23' 'message de refus : seulement l identifiant, ni nom ni code du workflow refuse' {
    $s = New-SimBase; $r = Run -Env $E0 -Op 'lire' -Id 'ProdWf00001' -Sim $s
    $r.Texte.StartsWith('REFUS E8') -and $r.Texte.Contains('ProdWf00001') -and -not $r.Texte.Contains('PROD-SECRET-NOM') -and -not $r.Texte.Contains('CODE-SECRET-PROD') -and ($r.Texte.Length -lt 200)
}
T 'E23' 'message de refus E12 : cite l identifiant de la cible, pas son contenu' {
    $s = New-SimBase; Set-Ctx -Sim $s
    $wf = J (Wf ($script:Prefixe + 'T') @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'ProdWf00001' })))
    try { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer'; $false } catch { $m = [string]$_.Exception.Data['n8n_msg']; $m.Contains('ProdWf00001') -and -not $m.Contains('PROD-SECRET-NOM') }
}
T 'E23' 'CLI : codes de sortie 0, 2 et 1 (processus separe, simulateur de transport)' {
    $env11 = New-EnvTest 'e23cli'
    $simOk = Join-Path $Tmp 'simcli_ok.ps1'; [System.IO.File]::WriteAllText($simOk, '{ param($Req) @{ Statut = 200; Corps = ''{"data":[]}'' } }', $Utf8)
    $simKo = Join-Path $Tmp 'simcli_ko.ps1'; [System.IO.File]::WriteAllText($simKo, '{ param($Req) @{ Statut = 500; Corps = ''{}'' } }', $Utf8)
    $cli = Join-Path $Depot 'outils\n8n_acces.ps1'
    $o0 = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $cli -Agent HEPHAISTOS -Operation lister -ModeTest -RacineTest $env11.Racine -SimulateurTest $simOk
    $c0 = $LASTEXITCODE
    $o2 = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $cli -Agent HEPHAISTOS -Operation credentials -ModeTest -RacineTest $env11.Racine -SimulateurTest $simOk
    $c2 = $LASTEXITCODE
    $o1 = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $cli -Agent HEPHAISTOS -Operation lister -ModeTest -RacineTest $env11.Racine -SimulateurTest $simKo
    $c1 = $LASTEXITCODE
    ($c0 -eq 0) -and ($c2 -eq 2) -and ($c1 -eq 1) -and (($o0 -join "`n") -match '0 workflow') -and (($o2 -join "`n") -match 'REFUS E4')
}

# ================================================================== E24
foreach ($op in @('modifier', 'publier', 'supprimer', 'depublier')) {
    $oo = $op
    T 'E24' ('non-regression E8 : ' + $oo + ' sur un workflow de production simule (sans tag) : aucune ecriture') {
        $env12 = New-EnvTest ('e24_' + $oo); $s = New-SimBase
        Add-SimWf $s 'ProdSansTag001' 'Production reelle' @() $false @((Nd (B 'code') 'C' @{ jsCode = 'x' }))
        $f = Save-Json (Wf ($script:Prefixe + 'M') @((Nd (B 'manualTrigger') 'D'))) ('e24_' + $oo + '.json')
        $r = Run -Env $env12 -Op $oo -Id 'ProdSansTag001' -Fichier $(if ($oo -eq 'modifier') { $f } else { '' }) -Sim $s
        ($r.Code -eq 2) -and (@(Get-Ecritures $s).Count -eq 0)
    }
}
T 'E24' 'non-regression E8 : meme avec le prefixe mais sans tag (production renommee)' {
    $env12 = New-EnvTest 'e24p'; $s = New-SimBase
    foreach ($op in @('publier', 'supprimer', 'depublier')) { [void](Run -Env $env12 -Op $op -Id 'SansTag00001' -Sim $s) }
    @(Get-Ecritures $s).Count -eq 0
}
T 'E24' 'non-regression E8 : meme avec le tag mais sans prefixe' {
    $env12 = New-EnvTest 'e24q'; $s = New-SimBase
    foreach ($op in @('publier', 'supprimer', 'depublier')) { [void](Run -Env $env12 -Op $op -Id 'SansPrefixe01' -Sim $s) }
    @(Get-Ecritures $s).Count -eq 0
}
T 'E24' 'cycle complet lire -> modifier de l appelant : Parametres regle (campagne ouverte + echeance), PUT emis' {
    $env12 = New-EnvTest 'e24c'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r1 = Run -Env $env12 -Op 'lire' -Id 'AppelantId01' -Sim $s
    $obj = $r1.Texte | ConvertFrom-Json
    $n = Get-NoeudParNom $obj $script:NomParametres
    $ech = [DateTime]::UtcNow.AddDays(2).ToString($fmt)
    $n.parameters.jsCode = $n.parameters.jsCode.Replace('campagnes_ouvertes: [],', "campagnes_ouvertes: ['CAMP-QR-02'],").Replace('ouvert_jusqu_au: null,', "ouvert_jusqu_au: '" + $ech + "',")
    $f = Save-Json $obj 'e24c.json'
    $r2 = Run -Env $env12 -Op 'modifier' -Id 'AppelantId01' -Fichier $f -Sim $s
    $cles = @((ConvertFrom-Json $s.LastBody).PSObject.Properties | ForEach-Object { $_.Name } | Sort-Object)
    if ($r2.Code -ne 0) { Write-Output ('   detail : ' + $r2.Texte) }
    ($r1.Code -eq 0) -and ($r2.Code -eq 0) -and ($cles -notcontains 'tags') -and ($cles -notcontains 'active') -and ((Get-Reqs $s) -contains 'PUT /workflows/AppelantId01')
}
T 'E24' 'cycle publier / depublier de l appelant conforme' {
    $env12 = New-EnvTest 'e24d'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $a = Run -Env $env12 -Op 'publier' -Id 'AppelantId01' -Sim $s
    $b = Run -Env $env12 -Op 'depublier' -Id 'AppelantId01' -Sim $s
    if ($a.Code -ne 0) { Write-Output ('   detail : ' + $a.Texte) }
    ($a.Code -eq 0) -and ($b.Code -eq 0)
}
$FichierCandidat = Join-Path $Depot 'engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json'
$FichierCandidatV042 = Join-Path $Depot 'engine\conducteur\V04_2\candidat\workflow_conducteur_v0_4_2_cand.json'
function New-CandidatNeutralise {
    # Copie du candidat reel dont les appels require( sont neutralises et availableInMCP repasse a false (geste de Kris, etape 8.3) : sert a verifier que TOUT le reste du candidat passe E10 a E20.
    param([switch]$GarderMcp)
    $f = Join-Path $Tmp 'candidat_neutralise.json'
    $t = [System.IO.File]::ReadAllText($FichierCandidat, $Utf8).Replace('require(', 'requir3(')
    if (-not $GarderMcp) { $t = $t.Replace('"availableInMCP": true', '"availableInMCP": false') }
    [System.IO.File]::WriteAllText($f, $t, $Utf8)
    return $f
}
T 'E24' 'arbitrage A1 (SEC-NE-26b) : le candidat v0.4.2-r reel contient require(...) ; liste des codes admis absente de main : E15 le refuse, aucune requete' {
    $env12 = New-EnvTest 'e24e'; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier $FichierCandidat -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s -RefCodes { '' }
    ($r.Code -eq 2) -and $r.Texte.Contains('E15') -and ($s.Req.Count -eq 0)
}
T 'E24' 'arbitrage A1 : le candidat v0.4.2-r reel (liste du depot) passe E10 a E20, availableInMCP force a false, tag pose, 6 noeuds admis journalises' {
    $env12 = New-EnvTest 'e24e2'; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier $FichierCandidat -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s
    $j = @(Get-Journal $env12)
    if ($r.Code -ne 0) { Write-Output ('   detail : ' + $r.Texte) }
    ($r.Code -eq 0) -and ($s.Wf['NewWf1'].tags[0].id -ceq $TagId) -and ((ConvertFrom-Json $s.LastBody).settings.availableInMCP -eq $false) -and (@($j[0].e15_admis).Count -eq 6) -and ($j[0].reglage_force -ceq 'availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions') -and ((ConvertFrom-Json $s.LastBody).settings.saveDataSuccessExecution -ceq 'all') -and ((ConvertFrom-Json $s.LastBody).settings.saveDataErrorExecution -ceq 'all') -and ((ConvertFrom-Json $s.LastBody).settings.saveManualExecutions -eq $true)
}
T 'E24' 'arbitrage A1 : le candidat v0.4.2 reel (liste du depot) passe E10 a E20 et 4 noeuds sont admis' {
    $env12 = New-EnvTest 'e24e3'; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier $FichierCandidatV042 -Suffixe 'Conducteur v0.4.2-cand' -Sim $s
    $j = @(Get-Journal $env12)
    if ($r.Code -ne 0) { Write-Output ('   detail : ' + $r.Texte) }
    ($r.Code -eq 0) -and (@($j[0].e15_admis).Count -eq 4)
}
T 'E24' 'candidat v0.4.2-r reel, require( neutralise : creer passe E10 a E20 (credentials, types, hotes, cibles) et le tag est pose' {
    $env12 = New-EnvTest 'e24g'; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier (New-CandidatNeutralise) -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s
    ($r.Code -eq 0) -and ($s.Wf['NewWf1'].name -ceq ($script:Prefixe + 'Conducteur v0.4.2-r-cand')) -and ($s.Wf['NewWf1'].tags[0].id -ceq $TagId)
}
T 'E24' 'candidat v0.4.2-r reel tel que livre (availableInMCP true) : force a false par creer (A2), plus de refus E17' {
    $env12 = New-EnvTest 'e24j'; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier (New-CandidatNeutralise -GarderMcp) -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s
    ($r.Code -eq 0) -and ((ConvertFrom-Json $s.LastBody).settings.availableInMCP -eq $false)
}
T 'E24' 'candidat v0.4.2-r reel (neutralise) : refuse si le credential OpenAI n est pas dans la politique' {
    $p = New-PolHash -Journal (Join-Path $Tmp 'jq'); $p.credentials = @($p.credentials | Where-Object { $_.type -ne 'openAiApi' })
    $env12 = New-EnvTest 'e24f' $p; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier (New-CandidatNeutralise) -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E10') -and ($s.Req.Count -eq 0)
}
T 'E24' 'candidat v0.4.2-r reel (neutralise) : refuse si la cible executeWorkflow QsgM... n est pas dans la politique' {
    $p = New-PolHash -Journal (Join-Path $Tmp 'jq2'); $p.cibles_executeWorkflow = @()
    $env12 = New-EnvTest 'e24h' $p; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier (New-CandidatNeutralise) -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E12')
}
T 'E24' 'candidat v0.4.2-r reel (neutralise) : refuse si api.openai.com n est pas dans les hotes admis' {
    $p = New-PolHash -Journal (Join-Path $Tmp 'jq3'); $p.hotes_http = @('autre.exemple.test')
    $env12 = New-EnvTest 'e24i' $p; $s = New-SimBase
    $r = Run -Env $env12 -Op 'creer' -Fichier (New-CandidatNeutralise) -Suffixe 'Conducteur v0.4.2-r-cand' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E13')
}

# ================================================================== E25
T 'E25' 'aucun appel a node ni python' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8) + [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces.ps1'), $Utf8)
    $t -notmatch '(?im)^\s*(&\s*)?[''"]?(node|python|py|npm|npx)(\.exe)?[''"]?\s'
}
T 'E25' 'aucun lancement de processus autre que git show main' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($t -notmatch 'Start-Process|Invoke-Expression|iex |cmd\.exe|powershell\.exe') -and (([regex]::Matches($t, 'ProcessStartInfo')).Count -eq 1) -and ($t -match "FileName = 'git'")
}
T 'E25' 'fichiers du script en ASCII pur' {
    $ok = $true
    foreach ($f in @('outils\n8n_acces.ps1', 'outils\n8n_acces_commun.ps1', 'preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1')) {
        $b = [System.IO.File]::ReadAllBytes((Join-Path $Depot $f))
        foreach ($x in $b) { if ($x -gt 127) { $ok = $false; break } }
    }
    $ok
}
T 'E25' 'fins de ligne LF dans les scripts livres' {
    $ok = $true
    foreach ($f in @('outils\n8n_acces.ps1', 'outils\n8n_acces_commun.ps1')) { if ([System.IO.File]::ReadAllText((Join-Path $Depot $f)).Contains("`r")) { $ok = $false } }
    $ok
}
T 'E25' 'le tiret cadratin du script est [char]0x2014 (script ASCII)' { ($script:Tiret.Length -eq 1) -and ([int][char]$script:Tiret -eq 0x2014) -and ($script:Prefixe -ceq ('NILS ENGINE ' + [char]0x2014 + ' ')) }
T 'E25' 'un test complet n ouvre aucune connexion : le seul transport est le simulateur' {
    $s = New-SimBase; $r = Run -Env $E0 -Op 'lire' -Id 'ConducteurV042' -Sim $s
    ($r.Requetes -eq $s.Req.Count) -and ($r.Requetes -eq 1)
}

# ================================================================== E26
T 'E26' 'tag non renseigne dans la politique : toutes les operations refusees (rien ne part)' {
    $p = New-PolHash -Journal (Join-Path $Tmp 'jr'); $p.tag.id = 'A_COMPLETER_ID_DU_TAG'
    $e = New-EnvTest 'e26a' $p; $s = New-SimBase
    $r = Run -Env $e -Op 'lister' -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E26' 'modele de politique livre : JSON valide, prefixe exact, placeholders ignores (entrees non completees)' {
    $m = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\n8n_acces\politique_modele.json'), $Utf8)
    $o = $m | ConvertFrom-Json
    $o.tag.id = 'TagNils01'; $o.dossier_journal = (Join-Path $Tmp 'jmodele')
    # N4 (SEC-NE-26c) : l'entree du jeton doit etre completee (sinon refus) ; elle compte donc parmi les credentials retenus (3 -> 4).
    foreach ($c in $o.credentials) { if ($c.role -ceq 'jeton') { $c.id = 'JetonCred0001' } }
    $f = Join-Path $Tmp 'politique_modele_complete.json'; [System.IO.File]::WriteAllText($f, (ConvertTo-Json -InputObject $o -Depth 10), $Utf8)
    $p = Read-N8nPolitique -Fichier $f
    ($o.prefixe -ceq $script:Prefixe) -and (@($p.Credentials).Count -eq 4) -and ($p.Cibles -ccontains 'QsgMYbHgIoSNeYG2') -and (@($p.Cibles).Count -eq 1) -and (@($p.Tables).Count -eq 0) -and ($p.Plafonds['ENV-DEVOS'] -eq 10) -and ($p.Plafonds['ENV-QUALYS'] -eq 15) -and ($p.Plafonds['ENV-BENCH'] -eq 15) -and ($p.Plafonds['ENV-KRIS'] -eq 10)
}
T 'E26' 'modele de politique tel quel (tag a completer) : refuse' {
    $e = New-EnvTest 'e26b'
    Copy-Item (Join-Path $Depot 'preparation\K2\n8n_acces\politique_modele.json') (Join-Path $e.Racine 'politique_n8n_acces.json') -Force
    $s = New-SimBase; $r = Run -Env $e -Op 'lister' -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}
T 'E26' 'le script ne lit la politique que dans le dossier fixe et ne l ecrit jamais' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($t -cnotmatch 'WriteAllText|Set-Content|Out-File|Copy-Item|Move-Item') -and ($t -match 'Join-Path \$racine \$script:NomFichierPolitique')
}
T 'E26' 'politique : entree non completee ignoree (id A_COMPLETER_...) : un credential qui l utiliserait est refuse' {
    $p = New-PolHash -Journal (Join-Path $Tmp 'js'); $p.cibles_executeWorkflow = @(@{ id = 'A_COMPLETER_X'; nom = 'x' })
    $e = New-EnvTest 'e26c' $p; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'T') @((Nd (B 'executeWorkflow') 'E' @{ workflowId = 'QsgMYbHgIoSNeYG2' }))) 'e26c.json'
    $r = Run -Env $e -Op 'creer' -Fichier $f -Sim $s
    $r.Code -eq 2
}
T 'E26' 'prefixe de la politique different : politique rejetee' {
    $p = New-PolHash -Journal (Join-Path $Tmp 'jt'); $p.prefixe = 'NILS ENGINE - '
    $e = New-EnvTest 'e26d' $p; $s = New-SimBase
    $r = Run -Env $e -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and ($s.Req.Count -eq 0)
}

# ================================================================== E27
T 'E27' 'publier : webhook portant le jeton, journalisation des executions desactivee sur l etat (D-113) : refus, aucun POST activate' {
    $env13 = New-EnvTest 'e27a'; $s = New-SimBase
    $app = New-Appelant; $app.settings.saveDataSuccessExecution = 'none'
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $env13 -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E27' 'publier : chemin de webhook invalide sur l etat : refus (E16)' {
    $env13 = New-EnvTest 'e27b'; $s = New-SimBase
    $app = New-Appelant; (Get-NoeudParNom $app 'Webhook campagne').parameters.path = 'chemin_invalide'
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $env13 -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E16') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E27' 'publier : authentification du webhook retiree sur l etat : refus (E16)' {
    $env13 = New-EnvTest 'e27c'; $s = New-SimBase
    $app = New-Appelant; (Get-NoeudParNom $app 'Webhook campagne').parameters.authentication = 'none'
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $env13 -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E16')
}
T 'E27' 'publier : callerPolicy any sur l etat : refus (E17)' {
    $env13 = New-EnvTest 'e27d'; $s = New-SimBase
    $app = New-Appelant; Add-Member -InputObject $app.settings -NotePropertyName callerPolicy -NotePropertyValue 'any' -Force
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $env13 -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E17')
}
T 'E27' 'publier : un type de noeud interdit ajoute a l etat (modification hors script) : refus' {
    $env13 = New-EnvTest 'e27e'; $s = New-SimBase
    Add-SimWf $s 'WfInterdit001' ($script:Prefixe + 'avec commande') (Get-TagsOk) $false @((Nd (B 'executeCommand') 'Cmd' @{ command = 'ls' }))
    $r = Run -Env $env13 -Op 'publier' -Id 'WfInterdit001' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E11') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'E27' 'publier : un credential hors liste ajoute a l etat : refus' {
    $env13 = New-EnvTest 'e27f'; $s = New-SimBase
    Add-SimWf $s 'WfCredHors001' ($script:Prefixe + 'cred hors liste') (Get-TagsOk) $false @((Nd (B 'postgres') 'Pg' @{} @{ postgres = @{ id = 'ProdPostgres01'; name = 'prod' } }))
    $r = Run -Env $env13 -Op 'publier' -Id 'WfCredHors001' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E10')
}
T 'E27' 'publier : etat conforme : POST activate emis une seule fois' {
    $env13 = New-EnvTest 'e27g'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $env13 -Op 'publier' -Id 'AppelantId01' -Sim $s
    (@((Get-Reqs $s) | Where-Object { $_ -eq 'POST /workflows/AppelantId01/activate' }).Count -eq 1) -and ($r.Code -eq 0)
}
T 'E27' 'modifier puis publier : le geste complet (etat relu avant publier)' {
    $env13 = New-EnvTest 'e27h'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $obj = (Run -Env $env13 -Op 'lire' -Id 'AppelantId01' -Sim $s).Texte | ConvertFrom-Json
    $f = Save-Json $obj 'e27h.json'
    $a = Run -Env $env13 -Op 'modifier' -Id 'AppelantId01' -Fichier $f -Sim $s
    $b = Run -Env $env13 -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($a.Code -eq 0) -and ($b.Code -eq 0)
}

# ================================================================== C1 (SEC-NE-26b) : -Agent HEPHAISTOS|QUALYS, profil QUALYS en lecture (regle de mandat)
T 'C1' 'les valeurs admises de -Agent sont HEPHAISTOS et QUALYS (DEVOS est refuse)' {
    $s = New-SimBase; $r = Run -Env $E0 -Op 'lister' -Sim $s -Agent 'DEVOS'
    ($r.Code -eq 2) -and $r.Texte.Contains('E6') -and ($s.Req.Count -eq 0) -and (($script:Agents -join ',') -ceq 'HEPHAISTOS,QUALYS')
}
foreach ($op in @('creer', 'modifier', 'publier', 'depublier', 'supprimer')) {
    $oo = $op
    T 'C1' ('-Agent QUALYS : ecriture refusee sans requete (code 2, E6, journalisee) : ' + $oo) {
        $e = New-EnvTest ('c1_' + $oo); $s = New-SimBase
        $f = Save-Json (Wf ($script:Prefixe + 'Q') @((Nd (B 'manualTrigger') 'D'))) ('c1_' + $oo + '.json')
        $id = ''; $fi = ''
        if ($oo -ne 'creer') { $id = 'ConducteurV042' }
        if ($oo -eq 'creer' -or $oo -eq 'modifier') { $fi = $f }
        $r = Run -Env $e -Op $oo -Id $id -Fichier $fi -Sim $s -Agent 'QUALYS'
        $j = @(Get-Journal $e)
        ($r.Code -eq 2) -and $r.Texte.Contains('E6') -and ($r.Requetes -eq 0) -and ($s.Req.Count -eq 0) -and ($j.Count -eq 1) -and ($j[0].code -ceq 'E6') -and ($j[0].agent -ceq 'QUALYS') -and ($j[0].resultat -ceq 'refus')
    }
}
foreach ($op in @('lister', 'lire', 'executions', 'execution')) {
    $oo = $op
    T 'C1' ('-Agent QUALYS : lecture admise : ' + $oo) {
        $e = New-EnvTest ('c1l_' + $oo); $s = New-SimBase
        $s.Ex['31'] = '{"id":"31","workflowId":"ConducteurV042","status":"success"}'
        $id = ''
        if ($oo -eq 'lire' -or $oo -eq 'executions') { $id = 'ConducteurV042' }
        if ($oo -eq 'execution') { $id = '31' }
        $r = Run -Env $e -Op $oo -Id $id -Sim $s -Agent 'QUALYS'
        ($r.Code -eq 0) -and ((Get-Ecritures $s).Count -eq 0)
    }
}
T 'C1' '-Agent QUALYS : une operation inconnue reste un refus E4' { $s = New-SimBase; $r = Run -Env $E0 -Op 'credentials' -Sim $s -Agent 'QUALYS'; ($r.Code -eq 2) -and $r.Texte.Contains('E4') -and ($s.Req.Count -eq 0) }
T 'C1' '-Agent HEPHAISTOS : les neuf operations restent admises (creer, modifier, publier, depublier, supprimer)' {
    $e = New-EnvTest 'c1h'; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'H') @((Nd (B 'manualTrigger') 'D'))) 'c1h.json'
    $a = Run -Env $e -Op 'creer' -Fichier $f -Sim $s
    $b = Run -Env $e -Op 'modifier' -Id 'ConducteurV042' -Fichier $f -Sim $s
    $c = Run -Env $e -Op 'publier' -Id 'ConducteurV042' -Sim $s
    $d = Run -Env $e -Op 'depublier' -Id 'ConducteurV042' -Sim $s
    $g = Run -Env $e -Op 'supprimer' -Id 'ConducteurV042' -Sim $s
    ($a.Code -eq 0) -and ($b.Code -eq 0) -and ($c.Code -eq 0) -and ($d.Code -eq 0) -and ($g.Code -eq 0)
}
T 'C1' 'le profil QUALYS est documente comme regle de mandat (-Agent declaratif) dans l aide du script et dans le code' {
    $a = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces.ps1'), $Utf8)
    $b = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    $a.Contains('DECLARATIF') -and $a.Contains('REGLE DE MANDAT') -and $a.Contains('ne peut pas identifier') -and $b.Contains('DECLARATIF') -and $b.Contains('REGLE DE MANDAT')
}

# ================================================================== C2 : en -ModeTest, une cle qui ne commence pas par CLE-FICTIVE- est refusee avant tout appel au transport
T 'C2' 'racine de test contenant une cle non fictive : refus E1, zero appel au transport, cle absente de la sortie et du journal' {
    $e = New-EnvTest 'c2a'; $s = New-SimBase
    $vraie = 'REELLE-0123456789abcdef-NE-DOIT-PAS-SORTIR'
    [System.IO.File]::WriteAllText((Join-Path $e.Racine 'cle_api.txt'), ($vraie + "`r`n"), $Utf8)
    $r = Run -Env $e -Op 'lister' -Sim $s
    $j = @(Get-Journal $e); $brut = ''
    if (Test-Path -LiteralPath (Join-Path $e.Journal 'n8n_acces_journal.jsonl')) { $brut = [System.IO.File]::ReadAllText((Join-Path $e.Journal 'n8n_acces_journal.jsonl'), $Utf8) }
    ($r.Code -eq 2) -and $r.Texte.Contains('E1') -and ($r.Requetes -eq 0) -and ($s.Req.Count -eq 0) -and -not $r.Texte.Contains($vraie) -and -not $brut.Contains($vraie) -and ($j.Count -eq 1) -and ($j[0].code -ceq 'E1')
}
foreach ($cc in @('clE-fictive-0123456789abcdef', 'CLE-FICTIVE0123456789abcdef', ' 0123456789abcdef0123', 'XCLE-FICTIVE-0123456789abcdef')) {
    $c3 = $cc
    T 'C2' ('cle refusee en -ModeTest : ' + $c3) {
        $e = New-EnvTest ('c2b_' + [guid]::NewGuid().ToString('N')); $s = New-SimBase
        [System.IO.File]::WriteAllText((Join-Path $e.Racine 'cle_api.txt'), ($c3 + "`n"), $Utf8)
        $r = Run -Env $e -Op 'lister' -Sim $s
        ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
    }
}
T 'C2' 'la cle fictive CLE-FICTIVE-... est admise en -ModeTest (le transport simule est appele)' { $s = New-SimBase; $r = Run -Env $E0 -Op 'lister' -Sim $s; ($r.Code -eq 0) -and ($s.Req.Count -eq 1) }
T 'C2' 'le refus a lieu avant toute operation, y compris une lecture' {
    $e = New-EnvTest 'c2c'; $s = New-SimBase
    [System.IO.File]::WriteAllText((Join-Path $e.Racine 'cle_api.txt'), "pas-fictive-0123456789abcdef`n", $Utf8)
    $r = Run -Env $e -Op 'lire' -Id 'ConducteurV042' -Sim $s
    ($r.Code -eq 2) -and ($s.Req.Count -eq 0)
}

# ================================================================== C3 : structure de l'appelant figee sur la reference lue sur main
function Chk-App {
    param([scriptblock]$Mod, [string]$Op = 'publier', [scriptblock]$RefApp = $null)
    $w = New-Appelant
    if ($null -ne $Mod) { & $Mod $w }
    Set-Ctx -Sim (New-SimBase) -RefApp $RefApp
    $wf = J $w
    return (Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $wf -Operation $Op })
}
function Get-NoeudParType { param($W, [string]$Type) foreach ($n in $W.nodes) { if ($n.type -ceq $Type) { return $n } } return $null }
T 'C3' 'appelant de reference complete (identifiants, chemin, Parametres, credentials, position, notes, webhookId differents) : accepte' {
    (Chk-App { param($w)
            foreach ($n in $w.nodes) { $n.position = @(7, 7); Add-Member -InputObject $n -NotePropertyName notes -NotePropertyValue 'note libre' -Force; Add-Member -InputObject $n -NotePropertyName webhookId -NotePropertyValue 'W-123' -Force }
        }) -ceq 'OK'
}
T 'C3' 'appelant complete : modifier accepte aussi' { (Chk-App $null 'modifier') -ceq 'OK' }
T 'C3' 'disabled true sur Garde campagne : refus E19' { (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName disabled -NotePropertyValue $true -Force }) -ceq 'E19' }
T 'C3' 'disabled false ajoute (absent et valeur par defaut non confondus) : refus E19' { (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName disabled -NotePropertyValue $false -Force }) -ceq 'E19' }
T 'C3' 'onError ajoute sur Garde campagne : refus E19' { (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName onError -NotePropertyValue 'continueRegularOutput' -Force }) -ceq 'E19' }
T 'C3' 'onError retire du noeud executeWorkflow : refus E19' { (Chk-App { param($w) [void](Get-NoeudParType $w 'n8n-nodes-base.executeWorkflow').PSObject.Properties.Remove('onError') }) -ceq 'E19' }
T 'C3' 'continueOnFail ajoute : refus E19' { (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Mesurer') -NotePropertyName continueOnFail -NotePropertyValue $true -Force }) -ceq 'E19' }
T 'C3' 'alwaysOutputData retire de Lire registre : refus E19' { (Chk-App { param($w) [void](Get-NoeudParNom $w 'Lire registre').PSObject.Properties.Remove('alwaysOutputData') }) -ceq 'E19' }
T 'C3' 'executeOnce, retryOnFail, maxTries, waitBetweenTries ajoutes : refus E19' {
    $ok = $true
    foreach ($f in @('executeOnce', 'retryOnFail', 'maxTries', 'waitBetweenTries')) {
        $ff = $f
        if ((Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Mesurer') -NotePropertyName $ff -NotePropertyValue 3 -Force }) -cne 'E19') { $ok = $false }
    }
    $ok
}
T 'C3' 'condition du if Garde ok ? modifiee : refus E19' { (Chk-App { param($w) (Get-NoeudParNom $w 'Garde ok ?').parameters.conditions.conditions[0].leftValue = '={{ true }}' }) -ceq 'E19' }
T 'C3' 'condition du if Appel autorise ? modifiee : refus E19' { (Chk-App { param($w) $n = Get-NoeudParType $w 'n8n-nodes-base.if'; foreach ($x in $w.nodes) { if ($x.type -ceq 'n8n-nodes-base.if' -and $x.name -cne 'Garde ok ?') { $x.parameters.conditions.conditions[0].leftValue = '={{ 1 === 1 }}' } } }) -ceq 'E19' }
T 'C3' 'webhook recable directement vers executeWorkflow : refus E19' {
    (Chk-App { param($w) $ew = Get-NoeudParType $w 'n8n-nodes-base.executeWorkflow'; $w.connections.'Webhook campagne'.main[0][0].node = $ew.name }) -ceq 'E19'
}
T 'C3' 'connexion supprimee : refus E19' { (Chk-App { param($w) $w.connections.'Garde campagne'.main[0] = @() }) -ceq 'E19' }
T 'C3' 'noeud ajoute : refus E19' { (Chk-App { param($w) $w.nodes = @($w.nodes) + @(J (Nd (B 'noOp') 'Noeud ajoute')) }) -ceq 'E19' }
T 'C3' 'noeud retire (Lire registre) : refus E19' { (Chk-App { param($w) $w.nodes = @($w.nodes | Where-Object { $_.name -cne 'Lire registre' }) }) -ceq 'E19' }
T 'C3' 'parametre d un noeud autre que le code modifie (operation du dataTable) : refus E19' { (Chk-App { param($w) (Get-NoeudParNom $w 'Inscrire registre').parameters.operation = 'upsert' }) -ceq 'E19' }
T 'C3' 'typeVersion modifiee : refus E19' { (Chk-App { param($w) (Get-NoeudParNom $w 'Garde ok ?').typeVersion = 2 }) -ceq 'E19' }
T 'C3' 'type d un noeud modifie : refus' { (Chk-App { param($w) (Get-NoeudParNom $w 'Garde ok ?').type = 'n8n-nodes-base.noOp' }) -in @('E19') }
T 'C3' 'autres parametres du webhook modifies (httpMethod) : refus E19' { (Chk-App { param($w) (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters.httpMethod = 'GET' }) -in @('E19', 'E16') }
T 'C3' 'publier de bout en bout : un Garde campagne desactive sur l etat n est jamais publie (aucun POST activate)' {
    $env14 = New-EnvTest 'c3a'; $s = New-SimBase
    $app = New-Appelant; Add-Member -InputObject (Get-NoeudParNom $app 'Garde campagne') -NotePropertyName disabled -NotePropertyValue $true -Force
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $env14 -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E19') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'C3' 'modifier de bout en bout : un appelant recable est refuse, aucune ecriture' {
    $env14 = New-EnvTest 'c3b'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $obj = (Run -Env $env14 -Op 'lire' -Id 'AppelantId01' -Sim $s).Texte | ConvertFrom-Json
    $ew = Get-NoeudParType $obj 'n8n-nodes-base.executeWorkflow'
    $obj.connections.'Webhook campagne'.main[0][0].node = $ew.name
    $f = Save-Json $obj 'c3b.json'
    $r = Run -Env $env14 -Op 'modifier' -Id 'AppelantId01' -Fichier $f -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E19') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'C3' 'workflow sans jeton : la structure de l appelant n est pas comparee (aucune lecture de reference)' {
    $script:RefAppels = 0
    $ref = { $script:RefAppels++; 'x' }
    $c = Chk @((Nd (B 'code') 'Code libre' @{ jsCode = 'return [];' }))
    $ok = ($c -ceq 'OK')
    Set-Ctx -Sim (New-SimBase) -RefApp $ref
    $wf = J (Wf ($script:Prefixe + 'T') @((Nd (B 'code') 'Code libre' @{ jsCode = 'return [];' })))
    $c2 = Get-CodeRefus { Test-N8nContenu -Wf $wf -Etat $null -Operation 'creer' }
    $ok -and ($c2 -ceq 'OK') -and ($script:RefAppels -eq 0)
}
T 'C3' 'reference de structure illisible : erreur technique (pas de contournement)' {
    (Chk-App $null 'publier' { 'pas du json {' }) -ceq 'TECH'
}
T 'C3' 'la reference est lue sur main par git show (pas dans la copie de travail)' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($t -match 'function Read-N8nAppelantMain') -and ($t -match 'Read-N8nFichierMain -Chemin \$script:ReferenceAppelant') -and ($t -notmatch 'ReadAllText\([^)]*workflow_appelant') -and ($script:ReferenceAppelant -ceq 'preparation/K2/campagnes/workflow_appelant_campagne.json')
}
T 'C3' 'lecture reelle sur main (git show) : l appelant de reference est lisible et complete (14 noeuds)' {
    $o = (Read-N8nAppelantMain) | ConvertFrom-Json
    @($o.nodes).Count -eq 14
}
T 'C3' 'la structure de l appelant de la copie de travail est identique a celle de main (hors code des noeuds de code, couvert par les empreintes E19)' {
    $m = (Read-N8nAppelantMain) | ConvertFrom-Json
    $wc = (& $RefAppelantTravail) | ConvertFrom-Json
    foreach ($n in $m.nodes) { if ($n.type -ceq 'n8n-nodes-base.code') { $n.parameters.jsCode = (Get-NoeudParNom $wc $n.name).parameters.jsCode } }
    $txt = ConvertTo-Json -InputObject $m -Depth 100 -Compress
    (Chk-App $null 'publier' ({ $txt }.GetNewClosure())) -ceq 'OK'
}
T 'C3' 'signature d un noeud : insensible a l ordre des cles, sensible aux valeurs' {
    $a = J ([ordered]@{ name = 'N'; type = 'n8n-nodes-base.if'; typeVersion = 2; parameters = [ordered]@{ a = 1; b = [ordered]@{ x = 'y'; z = 2 } } })
    $b = J ([ordered]@{ name = 'N'; type = 'n8n-nodes-base.if'; typeVersion = 2; parameters = [ordered]@{ b = [ordered]@{ z = 2; x = 'y' }; a = 1 } })
    $c = J ([ordered]@{ name = 'N'; type = 'n8n-nodes-base.if'; typeVersion = 2; parameters = [ordered]@{ b = [ordered]@{ z = 3; x = 'y' }; a = 1 } })
    ((Get-N8nSignatureNoeud -N $a) -ceq (Get-N8nSignatureNoeud -N $b)) -and ((Get-N8nSignatureNoeud -N $a) -cne (Get-N8nSignatureNoeud -N $c))
}

# ---- D-A1 (QUAL-N8N) : forme canonique sans deroulement des tableaux (tableau, objet, scalaire, null, absent restent distincts)
function Get-CanonJ { param([string]$Txt) $o = ConvertFrom-Json -InputObject $Txt; return (ConvertTo-N8nCanon -V $o) }
T 'C3' 'D-A1 canon : [x] et x (objet) distincts' { (Get-CanonJ '{"a":[{"x":1}]}') -cne (Get-CanonJ '{"a":{"x":1}}') }
T 'C3' 'D-A1 canon : ["s"] et "s" distincts' { (Get-CanonJ '{"a":["s"]}') -cne (Get-CanonJ '{"a":"s"}') }
T 'C3' 'D-A1 canon : [] et null distincts' { (Get-CanonJ '{"a":[]}') -cne (Get-CanonJ '{"a":null}') }
T 'C3' 'D-A1 canon : [] et {} distincts, [] et absent distincts' { ((Get-CanonJ '{"a":[]}') -cne (Get-CanonJ '{"a":{}}')) -and ((Get-CanonJ '{"a":[]}') -cne (Get-CanonJ '{}')) }
T 'C3' 'D-A1 canon : [[x]] et [x] distincts' { (Get-CanonJ '{"a":[["x"]]}') -cne (Get-CanonJ '{"a":["x"]}') }
T 'C3' 'D-A1 canon : [[]] et [] distincts' { (Get-CanonJ '{"a":[[]]}') -cne (Get-CanonJ '{"a":[]}') }
T 'C3' 'D-A1 canon : forme exacte, tableaux conserves (un element, vide, imbriques) et ordre des cles indifferent' {
    ((Get-CanonJ '{"b":[1],"a":[],"c":[[2]]}') -ceq '{"a":[],"b":[1],"c":[[2]]}') -and ((Get-CanonJ '{"c":[[2]],"a":[],"b":[1]}') -ceq (Get-CanonJ '{"b":[1],"a":[],"c":[[2]]}'))
}
T 'C3' 'D-A1 signature : un indicateur [valeur] ou [] n est pas la valeur seule ou null' {
    $b = '{"name":"N","type":"n8n-nodes-base.if","typeVersion":2,"parameters":{},'
    $s = { param($f) Get-N8nSignatureNoeud -N (ConvertFrom-Json -InputObject ($b + $f + '}')) }
    ((& $s '"onError":["x"]') -cne (& $s '"onError":"x"')) -and ((& $s '"disabled":[true]') -cne (& $s '"disabled":true')) -and ((& $s '"maxTries":[]') -cne (& $s '"maxTries":null')) -and ((& $s '"maxTries":null') -cne (& $s '"x":1'))
}
T 'C3' 'D-A1 signature : parameters tableau d un element contre objet seul, typeVersion tableau contre scalaire' {
    $a = ConvertFrom-Json -InputObject '{"name":"N","type":"n8n-nodes-base.if","typeVersion":2,"parameters":{"conditions":{"conditions":[{"k":1}]}}}'
    $b = ConvertFrom-Json -InputObject '{"name":"N","type":"n8n-nodes-base.if","typeVersion":2,"parameters":{"conditions":{"conditions":{"k":1}}}}'
    $c = ConvertFrom-Json -InputObject '{"name":"N","type":"n8n-nodes-base.if","typeVersion":[2],"parameters":{"conditions":{"conditions":[{"k":1}]}}}'
    ((Get-N8nSignatureNoeud -N $a) -cne (Get-N8nSignatureNoeud -N $b)) -and ((Get-N8nSignatureNoeud -N $a) -cne (Get-N8nSignatureNoeud -N $c))
}
foreach ($opd in @('publier', 'modifier')) {
    $op1 = $opd
    T 'C3' ('D-A1 (C3-22) ' + $op1 + ' : conditions.conditions de Garde ok ? reduit a l objet seul : refus E19') {
        (Chk-App { param($w) $p = (Get-NoeudParNom $w 'Garde ok ?').parameters.conditions; $p.conditions = $p.conditions[0] } $op1) -ceq 'E19'
    }
    T 'C3' ('D-A1 (C3-22) ' + $op1 + ' : conditions.conditions de Appel autorise ? reduit a l objet seul : refus E19') {
        (Chk-App { param($w) foreach ($x in $w.nodes) { if ($x.type -ceq 'n8n-nodes-base.if' -and $x.name -cne 'Garde ok ?') { $x.parameters.conditions.conditions = $x.parameters.conditions.conditions[0] } } } $op1) -ceq 'E19'
    }
    T 'C3' ('D-A1 (C3-23) ' + $op1 + ' : onError remplace par un tableau a un element : refus E19') {
        (Chk-App { param($w) (Get-NoeudParType $w 'n8n-nodes-base.executeWorkflow').onError = @('continueRegularOutput') } $op1) -ceq 'E19'
    }
    T 'C3' ('D-A1 ' + $op1 + ' : onError ajoute sous forme de tableau vide sur Garde campagne : refus E19') {
        (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName onError -NotePropertyValue @() -Force } $op1) -ceq 'E19'
    }
    T 'C3' ('D-A1 ' + $op1 + ' : connexions aplaties ([[x]] devient [x]) : refus E19') {
        (Chk-App { param($w) $w.connections.'Garde campagne'.main = $w.connections.'Garde campagne'.main[0] } $op1) -ceq 'E19'
    }
}
T 'C3' 'D-A1 : modifier de bout en bout : conditions du if reduites a l objet seul, refus E19, aucune ecriture' {
    $env15 = New-EnvTest 'c3d'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $obj = (Run -Env $env15 -Op 'lire' -Id 'AppelantId01' -Sim $s).Texte | ConvertFrom-Json
    $p = (Get-NoeudParNom $obj 'Garde ok ?').parameters.conditions; $p.conditions = $p.conditions[0]
    $f = Save-Json $obj 'c3d.json'
    $r = Run -Env $env15 -Op 'modifier' -Id 'AppelantId01' -Fichier $f -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E19') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'C3' 'D-A1 : le cas legitime reste accepte (appelant complete, tableaux conserves) sur publier et modifier' { ((Chk-App $null 'publier') -ceq 'OK') -and ((Chk-App $null 'modifier') -ceq 'OK') }

# ================================================================== C4 : noeud code en JavaScript seulement, merge sans combineBySql
foreach ($l in @('python', 'pythonNative', 'Python', 'javascript', 'js')) {
    $ll = $l
    T 'C4' ('noeud code : language ' + $ll + ' refuse') { (Chk @((Nd (B 'code') 'C' @{ language = $ll; jsCode = 'return [];' }))) -ceq 'E11' }
}
T 'C4' 'noeud code : language javaScript accepte' { (Chk @((Nd (B 'code') 'C' @{ language = 'javaScript'; jsCode = 'return [];' }))) -ceq 'OK' }
T 'C4' 'noeud code : language absent accepte' { (Chk @((Nd (B 'code') 'C' @{ jsCode = 'return [];' }))) -ceq 'OK' }
T 'C4' 'noeud code : language non textuel refuse' { (Chk @((Nd (B 'code') 'C' @{ language = 1; jsCode = 'return [];' }))) -ceq 'E11' }
T 'C4' 'noeud merge : mode combineBySql refuse' { (Chk @((Nd (B 'merge') 'M' @{ mode = 'combineBySql'; query = 'SELECT 1' }))) -ceq 'E11' }
T 'C4' 'noeud merge : mode combineBySql en autre casse refuse' { (Chk @((Nd (B 'merge') 'M' @{ mode = 'COMBINEBYSQL' }))) -ceq 'E11' }
T 'C4' 'noeud merge : mode en expression refuse' { (Chk @((Nd (B 'merge') 'M' @{ mode = '={{ $json.m }}' }))) -ceq 'E11' }
T 'C4' 'noeud merge : modes append, combine et choose accepte' {
    $ok = $true
    foreach ($m in @('append', 'combine', 'chooseBranch')) { if ((Chk @((Nd (B 'merge') 'M' @{ mode = $m }))) -cne 'OK') { $ok = $false } }
    $ok -and ((Chk @((Nd (B 'merge') 'M' @{}))) -ceq 'OK')
}
T 'C4' 'les candidats reels v0.4.2 et v0.4.2-r et l appelant ne portent que du JavaScript (aucun merge combineBySql)' {
    $ok = $true
    foreach ($f in @($FichierCandidat, $FichierCandidatV042, (Join-Path $Depot 'preparation\K2\campagnes\workflow_appelant_campagne.json'))) {
        $o = [System.IO.File]::ReadAllText($f, $Utf8) | ConvertFrom-Json
        foreach ($n in $o.nodes) {
            if ($n.type -eq 'n8n-nodes-base.code' -and (Test-N8nProp $n.parameters 'language') -and ($n.parameters.language -cne 'javaScript')) { $ok = $false }
            if ($n.type -eq 'n8n-nodes-base.merge' -and ([string]$n.parameters.mode) -match 'combineBySql') { $ok = $false }
        }
    }
    $ok
}

# ================================================================== C5 : E15 avec liste de codes admis (A1) et availableInMCP force a creer (A2)
$CodeReq = "const crypto = require('crypto');`nreturn [{ json: { ok: true } }];"
function New-LigneAdmis { param([string]$Code, [string]$Nom) return ((Get-N8nSha256 -Texte $Code) + '  ' + $Nom + '  v0.4.2-r:test') }
function Chk-Admis {
    param([string]$Code, [string]$Nom = 'Noeud admis', [string]$Liste, [string]$Op = 'creer', $Etat = $null)
    $ref = { $Liste }.GetNewClosure()
    return (Chk @((Nd (B 'code') $Nom @{ jsCode = $Code })) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } $Op $Etat $null $null $ref)
}
T 'C5' 'A1 : un code admis (empreinte et nom) passe, et le noeud est journalise' {
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $c = Chk-Admis -Code $CodeReq -Liste $liste
    $c -ceq 'OK'
}
T 'C5' 'A1 : sans liste, le meme code est refuse par E15' { (Chk-Admis -Code $CodeReq -Liste '') -ceq 'E15' }
T 'C5' 'A1 : un octet modifie : refus E15' { (Chk-Admis -Code ($CodeReq + ' ') -Liste (New-LigneAdmis $CodeReq 'Noeud admis')) -ceq 'E15' }
T 'C5' 'A1 : empreinte admise mais sous un autre nom de noeud : refus E15' { (Chk-Admis -Code $CodeReq -Nom 'Autre noeud' -Liste (New-LigneAdmis $CodeReq 'Noeud admis')) -ceq 'E15' }
T 'C5' 'A1 : un code admis contenant process. : refus E15' {
    $c2 = $CodeReq + "`nconst p = process.env.X;"
    (Chk-Admis -Code $c2 -Liste (New-LigneAdmis $c2 'Noeud admis')) -ceq 'E15'
}
foreach ($f in @('$env.X', 'import(''x'')', 'child_process', 'this.helpers.httpRequest({})', 'fetch(''http://x'')', '$vars.a', 'eval(''1'')')) {
    $ff = $f
    T 'C5' ('A1 : un code admis ne leve que require( : ' + $ff + ' reste refuse') {
        $c2 = $CodeReq + "`n" + $ff
        (Chk-Admis -Code $c2 -Liste (New-LigneAdmis $c2 'Noeud admis')) -ceq 'E15'
    }
}
T 'C5' 'A1 : le fichier de liste absent ou illisible sur main : refus (liste vide)' {
    $ref = { throw 'absent' }
    $c = Chk @((Nd (B 'code') 'Noeud admis' @{ jsCode = $CodeReq })) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } 'creer' $null $null $null $ref
    $c -ceq 'E15'
}
T 'C5' 'A1 : une ligne mal formee rend toute la liste illisible : refus' {
    $liste = (New-LigneAdmis $CodeReq 'Noeud admis') + "`nceci n est pas une ligne valide"
    (Chk-Admis -Code $CodeReq -Liste $liste) -ceq 'E15'
}
T 'C5' 'A1 : commentaires et lignes vides ignores' {
    $liste = "# commentaire`n`n" + (New-LigneAdmis $CodeReq 'Noeud admis') + "`n"
    (Chk-Admis -Code $CodeReq -Liste $liste) -ceq 'OK'
}
T 'C5' 'A1 : l admission ne vaut que pour un noeud code : meme texte dans un noeud set : refus E15' {
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $ref = { $liste }.GetNewClosure()
    (Chk @((Nd (B 'set') 'Noeud admis' @{ value = $CodeReq })) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } 'creer' $null $null $null $ref) -ceq 'E15'
}
T 'C5' 'A1 : l admission ne vaut que pour le code du noeud : require( dans un autre parametre du meme noeud : refus E15' {
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $ref = { $liste }.GetNewClosure()
    (Chk @((Nd (B 'code') 'Noeud admis' @{ jsCode = $CodeReq; notes = 'require(''x'')' })) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } 'creer' $null $null $null $ref) -ceq 'E15'
}
T 'C5' 'A1 : un code admis mais en Python : refus E11 (C4)' {
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $ref = { $liste }.GetNewClosure()
    (Chk @((Nd (B 'code') 'Noeud admis' @{ jsCode = $CodeReq; language = 'python' })) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } 'creer' $null $null $null $ref) -ceq 'E11'
}
T 'C5' 'A1 : la meme regle vaut pour modifier (code 0, journal e15_admis)' {
    $e = New-EnvTest 'c5m'; $s = New-SimBase
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $f = Save-Json (Wf ($script:Prefixe + 'Mod') @((Nd (B 'code') 'Noeud admis' @{ jsCode = $CodeReq }))) 'c5m.json'
    $r = Run -Env $e -Op 'modifier' -Id 'ConducteurV042' -Fichier $f -Sim $s -RefCodes ({ $liste }.GetNewClosure())
    $j = @(Get-Journal $e)
    ($r.Code -eq 0) -and (@($j[0].e15_admis).Count -eq 1) -and ($j[0].e15_admis[0] -ceq 'Noeud admis')
}
T 'C5' 'A1 : la meme regle vaut pour publier (etat relu), et sans liste publier est refuse' {
    $e = New-EnvTest 'c5p'; $s = New-SimBase
    Add-SimWf $s 'WfAdmis00001' ($script:Prefixe + 'admis') (Get-TagsOk) $false @((Nd (B 'code') 'Noeud admis' @{ jsCode = $CodeReq }))
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $r1 = Run -Env $e -Op 'publier' -Id 'WfAdmis00001' -Sim $s -RefCodes { '' }
    $r2 = Run -Env $e -Op 'publier' -Id 'WfAdmis00001' -Sim $s -RefCodes ({ $liste }.GetNewClosure())
    ($r1.Code -eq 2) -and $r1.Texte.Contains('E15') -and ($r2.Code -eq 0)
}
T 'C5' 'A1 : journal : e15_admis vide si aucun noeud admis' {
    $e = New-EnvTest 'c5j'; $s = New-SimBase
    [void](Run -Env $e -Op 'lister' -Sim $s)
    $j = @(Get-Journal $e)
    ($j.Count -eq 1) -and ($j[0].PSObject.Properties.Name -contains 'e15_admis') -and (@($j[0].e15_admis).Count -eq 0)
}
T 'C5' 'O-A1 : apres un refus, le journal ne cite pas e15_admis (noeud admis puis refus E11 d un autre noeud)' {
    $e = New-EnvTest 'c5o'; $s = New-SimBase
    $liste = New-LigneAdmis $CodeReq 'Noeud admis'
    $f = Save-Json (Wf ($script:Prefixe + 'Mod') @((Nd (B 'code') 'Noeud admis' @{ jsCode = $CodeReq }), (Nd (B 'code') 'Autre' @{ jsCode = 'return [];'; language = 'python' }))) 'c5o.json'
    $r = Run -Env $e -Op 'modifier' -Id 'ConducteurV042' -Fichier $f -Sim $s -RefCodes ({ $liste }.GetNewClosure())
    $j = @(Get-Journal $e)
    ($r.Code -eq 2) -and ($j.Count -eq 1) -and ($j[0].resultat -ceq 'refus') -and (@($j[0].e15_admis).Count -eq 0)
}
T 'C5' 'A1 : la liste est lue sur main par git show (chemin constant du depot, pas la copie de travail) ; un fichier absent de main rend $null' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($script:ReferenceCodesAdmis -ceq 'preparation/K2/n8n_acces/CODES_ADMIS_E15.txt') -and ($t -match 'Read-N8nFichierMain -Chemin \$script:ReferenceCodesAdmis') -and ($t -notmatch 'ReadAllText\([^)]*CODES_ADMIS') -and ($null -eq (Read-N8nFichierMain -Chemin 'preparation/K2/n8n_acces/inexistant_zzz.txt'))
}
# ACCES-C4 : attendu modifie (liste etendue a v0.4.1 : 8 lignes deviennent 10, et le candidat v0.4.1 entre dans les candidats controles).
# V2-E15 (D-199) : attendu modifie (liste etendue a v0.4.2-r-rc : 10 entrees deviennent 11, et ce candidat entre dans les candidats controles ; sa ligne est celle du noeud v0.4 Validation et restitution).
T 'C5' 'A1 : le fichier CODES_ADMIS_E15.txt du depot est bien forme et chaque ligne correspond a un noeud reel des candidats v0.4.1, v0.4.2, v0.4.2-r et v0.4.2-r-rc' {
    $d = ConvertFrom-N8nCodesAdmis -Texte (& $RefCodesTravail)
    if ($d.Count -eq 0) { return $false }
    $trouves = New-Object 'System.Collections.Generic.HashSet[string]'
    $fichierRc = Join-Path $Depot 'engine\conducteur\V04_2R_RC\candidat\workflow_conducteur_v0_4_2r_rc_cand.json'
    $refRc = 'v0.4.2-r-rc:cbc6e6b737a7d9fbc09974b78f4ca63b46efcd897b11cb4252a11e67edfcfab5'
    $noeudRc = @(([System.IO.File]::ReadAllText($fichierRc, $Utf8) | ConvertFrom-Json).nodes | Where-Object { $_.type -ceq 'n8n-nodes-base.code' -and $_.name -ceq 'v0.4 Validation et restitution' })
    if ($noeudRc.Count -ne 1) { return $false }
    $cleRc = (Get-N8nSha256 -Texte ([string]$noeudRc[0].parameters.jsCode)) + '|' + $noeudRc[0].name
    if (-not $d.ContainsKey($cleRc) -or $d[$cleRc] -cne $refRc) { return $false }
    if (@($d.Values | Where-Object { $_ -clike 'v0.4.2-r-rc:*' }).Count -ne 1) { return $false }
    foreach ($f in @((Join-Path $Depot 'engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json'), $FichierCandidat, $FichierCandidatV042, $fichierRc)) {
        $o = [System.IO.File]::ReadAllText($f, $Utf8) | ConvertFrom-Json
        foreach ($n in $o.nodes) {
            if ($n.type -ceq 'n8n-nodes-base.code') {
                $k = (Get-N8nSha256 -Texte ([string]$n.parameters.jsCode)) + '|' + $n.name
                if ($d.ContainsKey($k)) { [void]$trouves.Add($k) }
                $aReq = [regex]::IsMatch([string]$n.parameters.jsCode, '\brequire\s*\(', 'IgnoreCase')
                if ($aReq -and -not $d.ContainsKey($k)) { return $false }
            }
        }
    }
    ($trouves.Count -eq $d.Count) -and ($d.Count -eq 11)
}
T 'C5' 'A1 : les en-tetes de la liste citent les empreintes de fichier des candidats v0.4.2 (d726e5fc) et v0.4.2-r (0da0d185)' {
    $t = & $RefCodesTravail
    $t.Contains('d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278') -and $t.Contains('0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0')
}
T 'C5' 'A2 : creer force availableInMCP true a false (corps envoye, ligne de sortie, journal), avant l empreinte du corps' {
    $e = New-EnvTest 'c5a'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Mcp') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = $true }
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'c5a.json') -Sim $s
    $j = @(Get-Journal $e)
    $corps = ConvertFrom-Json $s.LastBody
    ($r.Code -eq 0) -and ($corps.settings.availableInMCP -eq $false) -and $r.Texte.Contains('availableInMCP true -> false') -and ($j[0].reglage_force -ceq 'availableInMCP') -and ($j[0].sha256_corps -ceq (Get-N8nSha256 -Texte $s.LastBody))
}
T 'C5' 'A2 : availableInMCP chaine "true" : refus E17, aucune requete' {
    $e = New-EnvTest 'c5b'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Mcp') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = 'true' }
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'c5b.json') -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and ($s.Req.Count -eq 0)
}
T 'C5' 'A2 : creer sans availableInMCP ou a false : rien n est force (champ de journal vide)' {
    $e = New-EnvTest 'c5c'; $s = New-SimBase
    $w1 = Wf ($script:Prefixe + 'Mcp1') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }
    $w2 = Wf ($script:Prefixe + 'Mcp2') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = $false }
    $r1 = Run -Env $e -Op 'creer' -Fichier (Save-Json $w1 'c5c1.json') -Sim $s
    $r2 = Run -Env $e -Op 'creer' -Fichier (Save-Json $w2 'c5c2.json') -Sim $s
    $j = @(Get-Journal $e)
    ($r1.Code -eq 0) -and ($r2.Code -eq 0) -and ($null -eq $j[0].reglage_force) -and ($null -eq $j[1].reglage_force) -and -not $r1.Texte.Contains('reglage force')
}
T 'C5' 'A2 : modifier ne force rien : availableInMCP true reste refuse (E17)' {
    $e = New-EnvTest 'c5d'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Mcp') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = $true }
    $r = Run -Env $e -Op 'modifier' -Id 'ConducteurV042' -Fichier (Save-Json $w 'c5d.json') -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'C5' 'A2 : publier ne force rien : un etat a availableInMCP true reste refuse (E17), aucun POST activate' {
    $e = New-EnvTest 'c5e'; $s = New-SimBase
    Add-SimWf $s 'WfMcp0000001' ($script:Prefixe + 'etat mcp') (Get-TagsOk) $false @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = $true }
    $r = Run -Env $e -Op 'publier' -Id 'WfMcp0000001' -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and (@(Get-Ecritures $s).Count -eq 0)
}

# ================================================================== N2, N5, N1, N3 : reserves de l'avis SEC-NE-26b traitees dans ce cycle
foreach ($sx in @('a/b', '../x', ' debut', ('x' * 81), "a`nb", ('caf' + [char]0x00E9), 'a;b', '-debut', 'a"b', 'a`b')) {
    $ssx = $sx
    T 'N2' ('-Suffixe invalide refuse (E9, aucune requete) : ' + ($ssx -replace "`n", '\n')) {
        $e = New-EnvTest ('n2_' + [guid]::NewGuid().ToString('N')); $s = New-SimBase
        $f = Save-Json (Wf ($script:Prefixe + 'X') @((Nd (B 'manualTrigger') 'D'))) 'n2.json'
        $r = Run -Env $e -Op 'creer' -Fichier $f -Suffixe $ssx -Sim $s
        ($r.Code -eq 2) -and $r.Texte.Contains('E9') -and ($s.Req.Count -eq 0)
    }
}
T 'N2' '-Suffixe valide : 80 caracteres, parentheses, plus, point, tiret accepte' {
    $e = New-EnvTest 'n2ok'; $s = New-SimBase
    $f = Save-Json (Wf ($script:Prefixe + 'X') @((Nd (B 'manualTrigger') 'D'))) 'n2ok.json'
    $r1 = Run -Env $e -Op 'creer' -Fichier $f -Suffixe ('C' + ('x' * 79)) -Sim $s
    $r2 = Run -Env $e -Op 'creer' -Fichier $f -Suffixe 'Conducteur v0.4.2-r (cand) +2_a' -Sim $s
    ($r1.Code -eq 0) -and ($r2.Code -eq 0)
}
T 'N5' 'creer : un statut 201 est accepte (workflow cree, tag pose)' {
    $e = New-EnvTest 'n5a'; $s = New-SimBase; $s.StatutCreer = 201
    $f = Save-Json (Wf ($script:Prefixe + 'S201') @((Nd (B 'manualTrigger') 'D'))) 'n5a.json'
    $r = Run -Env $e -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 0) -and ($s.Wf['NewWf1'].tags[0].id -ceq $TagId) -and ((Get-Reqs $s) -contains 'PUT /workflows/NewWf1/tags')
}
T 'N5' 'creer : un statut 202 reste une erreur technique (code 1), sans tag' {
    $e = New-EnvTest 'n5b'; $s = New-SimBase; $s.StatutCreer = 202
    $f = Save-Json (Wf ($script:Prefixe + 'S202') @((Nd (B 'manualTrigger') 'D'))) 'n5b.json'
    $r = Run -Env $e -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and (@(Get-Reqs $s | Where-Object { $_ -match '/tags' }).Count -eq 0)
}
T 'N1' 'le script vide $PSDefaultParameterValues avant de charger les fonctions ; le transport appelle Invoke-WebRequest qualifie, sans -Verbose' {
    $a = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces.ps1'), $Utf8)
    $b = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    ($a.IndexOf('$PSDefaultParameterValues = @{}') -ge 0) -and ($a.IndexOf('$PSDefaultParameterValues = @{}') -lt $a.IndexOf('n8n_acces_commun.ps1')) -and $b.Contains('Microsoft.PowerShell.Utility\Invoke-WebRequest @p -Verbose:$false')
}
function New-HttpOpt { param($Opt) $p = @{ url = 'https://api.openai.com/v1/responses'; authentication = 'predefinedCredentialType'; nodeCredentialType = 'openAiApi'; options = $Opt }; return (Nd (B 'httpRequest') 'H' $p @{ openAiApi = @{ id = 'WSQpdzVhUBRiXYDs'; name = 'OpenAI NILS recette' } }) }
T 'N3' 'httpRequest : options.proxy non vide refuse' { (Chk @((New-HttpOpt @{ proxy = 'http://proxy.exemple.test:3128' }))) -ceq 'E13' }
T 'N3' 'httpRequest : allowUnauthorizedCerts true refuse' { (Chk @((New-HttpOpt @{ allowUnauthorizedCerts = $true }))) -ceq 'E13' }
T 'N3' 'httpRequest : allowUnauthorizedCerts en expression ou chaine refuse' { ((Chk @((New-HttpOpt @{ allowUnauthorizedCerts = '={{ true }}' }))) -ceq 'E13') -and ((Chk @((New-HttpOpt @{ allowUnauthorizedCerts = 'true' }))) -ceq 'E13') }
T 'N3' 'httpRequest : options vides, proxy vide, allowUnauthorizedCerts false : accepte' {
    ((Chk @((New-HttpOpt @{}))) -ceq 'OK') -and ((Chk @((New-HttpOpt @{ proxy = '' }))) -ceq 'OK') -and ((Chk @((New-HttpOpt @{ allowUnauthorizedCerts = $false }))) -ceq 'OK')
}

# ================================================================== C6 : documentation (HEPHAISTOS operateur, QUALYS en lecture, empreintes comparees par Kris, C1 regle de mandat)
$DocsC6 = @('outils\N8N_ACCES_LISEZMOI.md', 'preparation\K2\n8n_acces\PROCEDURE_AGENTS.md', 'preparation\K2\n8n_acces\FICHE_KRIS_SEANCE_N8N.md', 'preparation\K2\n8n_acces\RAPPORT_N8N-ACCES.md')
foreach ($d in $DocsC6) {
    $dd = $d
    T 'C6' ('document ' + $dd + ' : HEPHAISTOS operateur, regle de mandat, QUALYS en lecture') {
        $t = [System.IO.File]::ReadAllText((Join-Path $Depot $dd), $Utf8)
        ($t -match 'H.PHA.STOS') -and ($t -match '(?i)r.gle de mandat') -and ($t -match 'QUALYS') -and ($t -match '(?i)d.claratif') -and ($t -notmatch '-Agent DEVOS')
    }
}
T 'C6' 'fiche de Kris : verification des empreintes des deux scripts (Get-FileHash) a l avis de levee de SECURITY, pas de creation de la cle en cas de difference' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\n8n_acces\FICHE_KRIS_SEANCE_N8N.md'), $Utf8)
    ($t -match 'Get-FileHash') -and ($t -match 'n8n_acces\.ps1') -and ($t -match 'n8n_acces_commun\.ps1') -and ($t -match '(?i)avis de lev.e') -and ($t -match '(?i)ne cr.e pas la cl.')
}
T 'C6' 'procedure : prerequis de fusion sur main (C3, C5) et profil QUALYS en lecture' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\n8n_acces\PROCEDURE_AGENTS.md'), $Utf8)
    ($t -match 'fusion') -and ($t -match 'CODES_ADMIS_E15') -and ($t.Replace('`', '') -match 'lister, lire, executions, execution')
}

# ================================================================== ACCES-C3 (SEC-NE-26c) : C7, N1, N4, N6
# ---- C7 : references lues par git sur refs/heads/main, sans objet de remplacement, sans variable GIT_*
function Invoke-GitTest {
    param([string]$Dossier, [string[]]$Arguments)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = '-C "' + $Dossier + '" -c user.name=test -c user.email=test@exemple.invalid -c commit.gpgsign=false ' + ($Arguments -join ' ')
    $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.UseShellExecute = $false; $psi.CreateNoWindow = $true
    $p = [System.Diagnostics.Process]::Start($psi)
    $tErr = $p.StandardError.ReadToEndAsync()
    $o = $p.StandardOutput.ReadToEnd(); [void]$tErr.Wait(10000); $p.WaitForExit()
    if ($p.ExitCode -ne 0) { throw ('git a echoue : ' + ($Arguments -join ' ')) }
    return $o.Trim()
}
function New-DepotRef {
    # Depot git synthetique : le chemin de reference des codes admis sur la branche main, avec le contenu donne.
    param([string]$Dossier, [string]$Contenu)
    $rel = $script:ReferenceCodesAdmis
    [void](New-Item -ItemType Directory -Force -Path (Split-Path -Parent (Join-Path $Dossier $rel.Replace('/', '\'))))
    [void](Invoke-GitTest $Dossier @('init', '-q'))
    [void](Invoke-GitTest $Dossier @('symbolic-ref', 'HEAD', 'refs/heads/main'))
    [System.IO.File]::WriteAllBytes((Join-Path $Dossier $rel.Replace('/', '\')), $Utf8.GetBytes($Contenu))
    [void](Invoke-GitTest $Dossier @('add', $rel))
    [void](Invoke-GitTest $Dossier @('commit', '-q', '-m', 'reference'))
}
$RefA = 'REFERENCE_A_MAIN'
$RefB = 'REFERENCE_B_DETOURNEE'
T 'C7' 'git --no-replace-objects, refs/heads/main, variables GIT_* retirees (lecture du code)' {
    $t = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    $t.Contains('--no-replace-objects -C') -and $t.Contains('show refs/heads/main:') -and $t.Contains('^GIT_') -and $t.Contains('EnvironmentVariables.Remove') -and ($t -notmatch "show main:")
}
T 'C7' 'une etiquette nommee main ne change pas la reference lue (depot synthetique)' {
    $d = Join-Path $Tmp 'depot_c7a'
    New-DepotRef $d $RefA
    [void](Invoke-GitTest $d @('checkout', '-q', '-b', 'autre'))
    [System.IO.File]::WriteAllBytes((Join-Path $d $script:ReferenceCodesAdmis.Replace('/', '\')), $Utf8.GetBytes($RefB))
    [void](Invoke-GitTest $d @('commit', '-q', '-a', '-m', 'detournee'))
    [void](Invoke-GitTest $d @('tag', 'main'))
    $sauve = $script:DepotRacine
    try { $script:DepotRacine = $d; $t = Read-N8nFichierMain -Chemin $script:ReferenceCodesAdmis } finally { $script:DepotRacine = $sauve }
    $t.Contains($RefA) -and (-not $t.Contains($RefB))
}
T 'C7' 'un objet de remplacement (git replace) ne change pas la reference lue' {
    $d = Join-Path $Tmp 'depot_c7b'
    New-DepotRef $d $RefA
    $blobA = Invoke-GitTest $d @('rev-parse', ('refs/heads/main:' + $script:ReferenceCodesAdmis))
    $fb = Join-Path $Tmp 'ref_b.txt'; [System.IO.File]::WriteAllBytes($fb, $Utf8.GetBytes($RefB))
    $blobB = Invoke-GitTest $d @('hash-object', '-w', ('"' + $fb + '"'))
    [void](Invoke-GitTest $d @('replace', $blobA, $blobB))
    $contraste = Invoke-GitTest $d @('show', ('refs/heads/main:' + $script:ReferenceCodesAdmis))
    $sauve = $script:DepotRacine
    try { $script:DepotRacine = $d; $t = Read-N8nFichierMain -Chemin $script:ReferenceCodesAdmis } finally { $script:DepotRacine = $sauve }
    $contraste.Contains($RefB) -and $t.Contains($RefA) -and (-not $t.Contains($RefB))
}
T 'C7' 'GIT_DIR pose dans le processus parent est ignore (variables GIT_* retirees)' {
    $d = Join-Path $Tmp 'depot_c7c'; $e = Join-Path $Tmp 'depot_c7d'
    New-DepotRef $d $RefA
    New-DepotRef $e $RefB
    $sauve = $script:DepotRacine
    [Environment]::SetEnvironmentVariable('GIT_DIR', (Join-Path $e '.git'))
    try { $script:DepotRacine = $d; $t = Read-N8nFichierMain -Chemin $script:ReferenceCodesAdmis } finally { $script:DepotRacine = $sauve; [Environment]::SetEnvironmentVariable('GIT_DIR', $null) }
    $t.Contains($RefA) -and (-not $t.Contains($RefB))
}
T 'C7' 'un fichier absent de main rend $null (liste vide pour les codes admis) meme avec un depot synthetique' {
    $d = Join-Path $Tmp 'depot_c7e'
    New-DepotRef $d $RefA
    $sauve = $script:DepotRacine
    try { $script:DepotRacine = $d; $t = Read-N8nFichierMain -Chemin 'preparation/inexistant_zzz.txt' } finally { $script:DepotRacine = $sauve }
    $null -eq $t
}

# ---- N1 : une seule ligne litterale Set-PSDebug -Off, en tete du script principal, avant le chargement du module
T 'N1' 'Set-PSDebug -Off : une seule ligne litterale dans n8n_acces.ps1, aucune dans le module, avant le chargement du module et apres le bloc param' {
    $a = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces.ps1'), $Utf8)
    $b = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    $ms = [regex]::Matches($a, '(?im)Set-PSDebug')
    $ligne = [regex]::Matches($a, '(?m)^Set-PSDebug -Off\r?$')
    $iDbg = $a.IndexOf('Set-PSDebug -Off')
    $iParam = $a.IndexOf("`n)", $a.IndexOf('param('))
    $iCharge = $a.IndexOf('n8n_acces_commun.ps1')
    ($ms.Count -eq 1) -and ($ligne.Count -eq 1) -and ($b -notmatch '(?i)Set-PSDebug') -and ($iParam -gt 0) -and ($iDbg -gt $iParam) -and ($iDbg -lt $iCharge) -and ($iDbg -lt $a.IndexOf('$PSDefaultParameterValues = @{}')) -and ($a.IndexOf("`$ErrorActionPreference = 'Stop'") -gt $iDbg)
}
T 'N1' 'aucune autre forme de Set-PSDebug (-Trace, -Step, -Strict) ni dans le script principal ni dans le module' {
    $a = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces.ps1'), $Utf8)
    $b = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8)
    [regex]::Matches(($a + $b), '(?i)Set-PSDebug\s+-(Trace|Step|Strict)').Count -eq 0
}

# ---- N4 : l'entree du jeton de la politique ne peut pas etre desarmee par une erreur de saisie (echec ferme, code 1, aucune requete)
function Get-CodePol {
    param([scriptblock]$Modif)
    $pol = New-PolHash -Journal (Join-Path $Tmp 'n4_journal')
    & $Modif $pol
    $e = New-EnvTest ('n4_' + [guid]::NewGuid().ToString('N')) $pol
    $s = New-SimBase
    $r = Run -Env $e -Op 'lister' -Sim $s
    return @{ Code = $r.Code; Texte = $r.Texte; Req = $s.Req.Count }
}
$jetonOk = { @{ id = 'JetonCred0001'; nom = 'NILS Campagne - jeton'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' } }
T 'N4' 'politique conforme (une entree jeton httpHeaderAuth / webhook) : acceptee' {
    $x = Get-CodePol { param($p) }
    ($x.Code -eq 0) -and ($x.Req -eq 1)
}
$casN4 = @(
    @{ N = 'entree du jeton absente'; M = { param($p) $p.credentials = @($p.credentials | Where-Object { $_.role -ne 'jeton' }) } },
    @{ N = 'entree du jeton non completee (A_COMPLETER)'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.id = 'A_COMPLETER_ID_DU_CREDENTIAL' } } } },
    @{ N = 'role mal ecrit (Jeton)'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.role = 'Jeton' } } } },
    @{ N = 'role mal ecrit (jeton avec espace)'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.role = 'jeton ' } } } },
    @{ N = 'role retire'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.Remove('role') } } } },
    @{ N = 'entree en double (meme id)'; M = { param($p) $p.credentials = @($p.credentials) + @(@{ id = 'JetonCred0001'; nom = 'copie'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' }) } },
    @{ N = 'deuxieme entree jeton, autre id'; M = { param($p) $p.credentials = @($p.credentials) + @(@{ id = 'JetonCred0002'; nom = 'autre'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' }) } },
    @{ N = 'type change (openAiApi)'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.type = 'openAiApi' } } } },
    @{ N = 'type change (casse httpheaderauth)'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.type = 'httpheaderauth' } } } },
    @{ N = 'seulement_noeud change (code)'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.seulement_noeud = 'code' } } } },
    @{ N = 'seulement_noeud retire'; M = { param($p) foreach ($c in $p.credentials) { if ($c.role -eq 'jeton') { $c.Remove('seulement_noeud') } } } },
    @{ N = 'autre credential httpHeaderAuth sans role'; M = { param($p) $p.credentials = @($p.credentials) + @(@{ id = 'AutreHeader001'; nom = 'autre'; type = 'httpHeaderAuth' }) } },
    @{ N = 'autre credential httpHeaderAuth avec un autre role'; M = { param($p) $p.credentials = @($p.credentials) + @(@{ id = 'AutreHeader002'; nom = 'autre'; type = 'httpHeaderAuth'; role = 'autre'; seulement_noeud = 'webhook' }) } },
    @{ N = 'liste de credentials vide'; M = { param($p) $p.credentials = @() } }
)
foreach ($cn in $casN4) {
    $cc = $cn
    T 'N4' ('politique refusee (code 1, aucune requete) : ' + $cc.N) {
        $x = Get-CodePol $cc.M
        ($x.Code -eq 1) -and ($x.Req -eq 0) -and $x.Texte.Contains('politique invalide')
    }
}
T 'N4' 'le modele livre avec le tag complete mais le jeton non complete : refuse (code 1)' {
    $m = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\n8n_acces\politique_modele.json'), $Utf8)
    $o = $m | ConvertFrom-Json
    $o.tag.id = 'TagNils01'; $o.dossier_journal = (Join-Path $Tmp 'jmodele4')
    $e = New-EnvTest 'n4m'; $s = New-SimBase
    [System.IO.File]::WriteAllText((Join-Path $e.Racine 'politique_n8n_acces.json'), (ConvertTo-Json -InputObject $o -Depth 10), $Utf8)
    $r = Run -Env $e -Op 'lister' -Sim $s
    ($r.Code -eq 1) -and ($s.Req.Count -eq 0)
}
T 'N4' 'le refus vaut aussi pour QUALYS (lecture) : aucune requete' {
    $pol = New-PolHash -Journal (Join-Path $Tmp 'n4q_journal'); $pol.credentials = @($pol.credentials | Where-Object { $_.role -ne 'jeton' })
    $e = New-EnvTest 'n4q' $pol; $s = New-SimBase
    $r = Run -Env $e -Op 'lire' -Id 'ConducteurV042' -Sim $s -Agent 'QUALYS'
    ($r.Code -eq 1) -and ($s.Req.Count -eq 0)
}

# ---- N6 : `lire` n'affiche ni le pinData ni un en-tete de campagne ; ce qui sert a `modifier` n'est pas altere
$pinSecret = [ordered]@{ 'Webhook campagne' = @(@{ json = [ordered]@{ headers = [ordered]@{ 'x-nils-campagne' = 'SECRET-PIN-A'; 'X-N8N-API-KEY' = 'SECRET-PIN-B'; 'Authorization' = 'Bearer SECRET-PIN-C' }; body = '{"x-nils-campagne":"SECRET-PIN-D"}' } }) }
T 'N6' 'lire : pinData avec en-tete x-nils-campagne (clair, autre en-tete, chaine JSON imbriquee) : aucune valeur affichee, mention expurgee' {
    $e = New-EnvTest 'n6a'; $s = New-SimBase
    Add-SimWf $s 'WfPin0000001' ($script:Prefixe + 'avec pin') (Get-TagsOk) $false @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } @{ pinData = $pinSecret }
    $r = Run -Env $e -Op 'lire' -Id 'WfPin0000001' -Sim $s
    ($r.Code -eq 0) -and -not $r.Texte.Contains('SECRET-PIN') -and -not $r.Texte.Contains('x-nils-campagne') -and $r.Texte.Contains($script:Expurge) -and $r.Texte.Contains('"pinData"') -and $r.Texte.Contains('manualTrigger')
}
T 'N6' 'lire : pinData sans en-tete (donnees quelconques) : non affiche non plus' {
    $e = New-EnvTest 'n6b'; $s = New-SimBase
    Add-SimWf $s 'WfPin0000002' ($script:Prefixe + 'pin banal') (Get-TagsOk) $false @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } @{ pinData = @{ D = @(@{ json = @{ valeur = 'VALEUR-PIN-QUELCONQUE' } }) } }
    $r = Run -Env $e -Op 'lire' -Id 'WfPin0000002' -Sim $s
    ($r.Code -eq 0) -and -not $r.Texte.Contains('VALEUR-PIN-QUELCONQUE')
}
T 'N6' 'lire : ce qui sert a modifier est inchange (affichage identique a l ancien affichage hors pinData ; modifier accepte la sortie de lire)' {
    $e = New-EnvTest 'n6c'; $s = New-SimBase
    $nodes = @((Nd (B 'manualTrigger') 'D'), (Nd (B 'code') 'C' @{ jsCode = 'return [{ json: { a: 1 } }];' }))
    Add-SimWf $s 'WfPin0000003' ($script:Prefixe + 'pin modifiable') (Get-TagsOk) $false $nodes @{ executionOrder = 'v1'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true } @{ pinData = $pinSecret }
    Add-SimWf $s 'WfSansPin001' ($script:Prefixe + 'sans pin') (Get-TagsOk) $false $nodes
    $r = Run -Env $e -Op 'lire' -Id 'WfPin0000003' -Sim $s
    $o = $r.Texte | ConvertFrom-Json
    $etatSans = J $s.Wf['WfSansPin001']
    $attendu = ConvertTo-Json -InputObject $etatSans -Depth 100
    $affSans = Format-N8nAffichageLire -Etat $etatSans
    $f = Join-Path $Tmp 'n6c.json'; [System.IO.File]::WriteAllText($f, $r.Texte, $Utf8)
    $r2 = Run -Env $e -Op 'modifier' -Id 'WfPin0000003' -Fichier $f -Sim $s
    ($affSans -ceq $attendu) -and ($r2.Code -eq 0) -and (@($o.nodes).Count -eq 2) -and ($o.nodes[1].parameters.jsCode -ceq 'return [{ json: { a: 1 } }];') -and ($o.name -ceq ($script:Prefixe + 'pin modifiable'))
}
T 'N6' 'lire : sans pinData, la sortie est identique a l ancienne (non-regression)' {
    $s = New-SimBase
    $w = J $s.Wf['ConducteurV042']
    (Format-N8nAffichageLire -Etat $w) -ceq (ConvertTo-Json -InputObject $w -Depth 100)
}
T 'N6' 'lire : un en-tete expurge hors pinData ajoute un avertissement (affichage non reutilisable pour modifier)' {
    $e = New-EnvTest 'n6d'; $s = New-SimBase
    Add-SimWf $s 'WfHdr0000001' ($script:Prefixe + 'entete') (Get-TagsOk) $false @((Nd (B 'httpRequest') 'H' @{ options = @{ headers = @{ 'x-nils-campagne' = 'SECRET-HORS-PIN' } } }))
    $r = Run -Env $e -Op 'lire' -Id 'WfHdr0000001' -Sim $s
    ($r.Code -eq 0) -and -not $r.Texte.Contains('SECRET-HORS-PIN') -and $r.Texte.Contains('AVERTISSEMENT')
}

# ================================================================== D-A2 (QUAL-N8N-R1) : lecteur type sans deroulement pour TOUS les controles de forme
# Chaque champ controle est teste avec la forme tableau-d'un-element (et [], null, objet, nombre quand c'est pertinent) : refus, code attendu, aucune ecriture.
# Les cas sont construits par transformation du TEXTE JSON (aucune re-serialisation PowerShell du cas modifie) ; pour publier l'etat est rendu tel quel par GET.
$EF = New-EnvTest 'forme'
$FormeId = 'FormeWf0001'
$FormeNom = $script:Prefixe + 'Forme'
$FormeNoeuds = @(
    '{"name":"Declencheur","type":"n8n-nodes-base.manualTrigger","typeVersion":1,"position":[0,0],"parameters":{}}',
    '{"name":"Code libre","type":"n8n-nodes-base.code","typeVersion":2,"position":[0,0],"parameters":{"language":"javaScript","jsCode":"return [];"}}',
    '{"name":"Fusion","type":"n8n-nodes-base.merge","typeVersion":3,"position":[0,0],"parameters":{"mode":"append"}}',
    '{"name":"Appel HTTP","type":"n8n-nodes-base.httpRequest","typeVersion":4,"position":[0,0],"parameters":{"url":"https://api.openai.com/v1/models","authentication":"predefinedCredentialType","nodeCredentialType":"openAiApi","options":{"proxy":"","allowUnauthorizedCerts":false}},"credentials":{"openAiApi":{"id":"WSQpdzVhUBRiXYDs","name":"OpenAI"}}}',
    '{"name":"Sous-flux","type":"n8n-nodes-base.executeWorkflow","typeVersion":1,"position":[0,0],"parameters":{"source":"database","workflowId":{"__rl":true,"mode":"id","value":"QsgMYbHgIoSNeYG2"}}}',
    '{"name":"Table","type":"n8n-nodes-base.dataTable","typeVersion":1,"position":[0,0],"parameters":{"dataTableId":{"__rl":true,"mode":"id","value":"TableReg0001"}}}'
)
$FormeNoeudsTxt = '[' + ($FormeNoeuds -join ',') + ']'
$FormeBase = '{"id":"' + $FormeId + '","name":"' + $FormeNom + '","active":false,"tags":[{"id":"' + $TagId + '","name":"nils-engine"}],"nodes":' + $FormeNoeudsTxt + ',"connections":{},"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}}'
$script:NFich = 0
function Mut {
    param([string]$T, [string]$Old, [string]$New)
    $i = $T.IndexOf($Old, [System.StringComparison]::Ordinal)
    if ($i -lt 0) { throw ('mutation sans effet : ' + $Old) }
    return ($T.Substring(0, $i) + $New + $T.Substring($i + $Old.Length))
}
function Run-Forme {
    # Texte = contenu soumis (fichier pour creer et modifier, etat rendu par GET pour publier) ; Etat = etat actuel rendu par GET pour modifier (defaut : FormeBase).
    param([string]$Op, [string]$Texte, [string]$Etat = '', [string]$Id = $FormeId, [string]$Nom = $FormeNom)
    $s = New-SimBase
    Add-SimWf $s $Id $Nom (Get-TagsOk) $false
    $etatTxt = $Etat
    if ($Op -ceq 'publier' -or $Op -ceq 'supprimer') { $etatTxt = $Texte } elseif (-not $etatTxt) { $etatTxt = $FormeBase }
    $s.Force[('GET /workflows/' + $Id)] = @{ Statut = 200; Corps = $etatTxt }
    $f = $null
    if ($Op -ceq 'creer' -or $Op -ceq 'modifier') { $script:NFich++; $f = Join-Path $Tmp ('forme_' + $script:NFich + '.json'); [System.IO.File]::WriteAllText($f, $Texte, $Utf8) }
    if ($Op -ceq 'creer') { $r = Run -Env $EF -Op 'creer' -Fichier $f -Sim $s }
    elseif ($Op -ceq 'modifier') { $r = Run -Env $EF -Op 'modifier' -Id $Id -Fichier $f -Sim $s }
    else { $r = Run -Env $EF -Op $Op -Id $Id -Sim $s }
    return @{ Code = $r.Code; Ecritures = @(Get-Ecritures $s).Count; Texte = $r.Texte }
}
$script:FormeCas = New-Object System.Collections.ArrayList
$script:FormeTemoins = New-Object System.Collections.ArrayList
function Add-Cas {
    # Refus attendu. X : code de refus present dans la sortie ; Codes : codes de sortie admis (2 refus, 1 erreur technique sur etat illisible) ; Etat : la mutation porte sur l'etat actuel.
    param([string]$N, [string]$O, [string]$V, [string]$X = '', [string[]]$Ops = @('creer', 'modifier', 'publier'), [int[]]$Codes = @(2), [bool]$Etat = $false)
    [void]$script:FormeCas.Add(@{ N = $N; O = $O; V = $V; X = $X; Ops = $Ops; Codes = $Codes; Etat = $Etat })
}
function Add-Temoin {
    param([string]$N, [string]$O, [string]$V, [string[]]$Ops = @('creer', 'modifier', 'publier'))
    [void]$script:FormeTemoins.Add(@{ N = $N; O = $O; V = $V; Ops = $Ops })
}
function Add-CasVariantes {
    # Une mutation par valeur de remplacement ; $Cle est le debut de la valeur (ex. "language":) et $Valeurs la liste des valeurs JSON de remplacement.
    param([string]$N, [string]$Ancien, [string]$Cle, [string[]]$Valeurs, [string]$X, [string[]]$Ops = @('creer', 'modifier', 'publier'))
    foreach ($v in $Valeurs) { Add-Cas -N ($N + ' = ' + $v) -O $Ancien -V ($Cle + $v) -X $X -Ops $Ops }
}

# ---- noeuds : nom, type, parameters, credentials
Add-CasVariantes 'nom de noeud' '"name":"Code libre"' '"name":' @('["Code libre"]', '[]', 'null', '{"a":1}', '5') 'E20'
Add-CasVariantes 'type de noeud' '"type":"n8n-nodes-base.code"' '"type":' @('["n8n-nodes-base.code"]', '[]', 'null', '{"a":1}', '1') 'E11'
Add-CasVariantes 'parameters du noeud merge' '"parameters":{"mode":"append"}' '"parameters":' @('[{"mode":"append"}]', '[]', 'null', '"x"') 'E11'
Add-CasVariantes 'parameters du declencheur' '"parameters":{}' '"parameters":' @('[{}]', '[]', 'null') 'E11'
Add-CasVariantes 'credentials du noeud HTTP' '"credentials":{"openAiApi":{"id":"WSQpdzVhUBRiXYDs","name":"OpenAI"}}' '"credentials":' @('[{"openAiApi":{"id":"WSQpdzVhUBRiXYDs"}}]', '[]', 'null', '"x"') 'E10'
Add-CasVariantes 'credential du noeud HTTP' '"openAiApi":{"id":"WSQpdzVhUBRiXYDs","name":"OpenAI"}' '"openAiApi":' @('[{"id":"WSQpdzVhUBRiXYDs"}]', '[]', 'null', '"WSQpdzVhUBRiXYDs"') 'E10'
Add-CasVariantes 'id de credential' '"id":"WSQpdzVhUBRiXYDs"' '"id":' @('["WSQpdzVhUBRiXYDs"]', '[]', 'null', '5') 'E10'
# ---- noeud code (C4) et merge (C4)
Add-CasVariantes 'language du noeud code' '"language":"javaScript"' '"language":' @('["javaScript"]', '[]', 'null', '{"a":1}', '["python"]', '1') 'E11'
Add-CasVariantes 'mode du noeud merge' '"mode":"append"' '"mode":' @('["append"]', '[]', 'null', '{"a":1}', '["combineBySql"]', '1') 'E11'
# ---- httpRequest (E13)
Add-CasVariantes 'url du noeud HTTP' '"url":"https://api.openai.com/v1/models"' '"url":' @('["https://api.openai.com/v1/models"]', '[]', 'null', '{"a":1}') 'E13'
Add-CasVariantes 'authentication du noeud HTTP' '"authentication":"predefinedCredentialType"' '"authentication":' @('["predefinedCredentialType"]', '[]', '["none"]', '{"a":1}') 'E13'
Add-CasVariantes 'nodeCredentialType du noeud HTTP' '"nodeCredentialType":"openAiApi"' '"nodeCredentialType":' @('["openAiApi"]', '[]', 'null') 'E13'
Add-CasVariantes 'options du noeud HTTP' '"options":{"proxy":"","allowUnauthorizedCerts":false}' '"options":' @('[]', '[{"proxy":""}]', 'null', '"x"') 'E13'
Add-CasVariantes 'proxy du noeud HTTP' '"proxy":""' '"proxy":' @('[""]', '[]', '["x"]') 'E13'
Add-CasVariantes 'allowUnauthorizedCerts du noeud HTTP' '"allowUnauthorizedCerts":false' '"allowUnauthorizedCerts":' @('[false]', '[]', '[true]', '"false"') 'E13'
# ---- executeWorkflow (E12) et dataTable (E14)
Add-CasVariantes 'source de executeWorkflow' '"source":"database"' '"source":' @('["database"]', '[]', 'null', '{"a":1}') 'E12'
Add-CasVariantes 'workflowId de executeWorkflow' '"workflowId":{"__rl":true,"mode":"id","value":"QsgMYbHgIoSNeYG2"}' '"workflowId":' @('["QsgMYbHgIoSNeYG2"]', '[{"__rl":true,"mode":"id","value":"QsgMYbHgIoSNeYG2"}]', '[]', 'null', '{"__rl":true,"mode":"id","value":["QsgMYbHgIoSNeYG2"]}', '{"__rl":true,"mode":"id","value":[]}', '{"__rl":true,"mode":"id","value":null}') 'E12'
Add-CasVariantes 'dataTableId de dataTable' '"dataTableId":{"__rl":true,"mode":"id","value":"TableReg0001"}' '"dataTableId":' @('["TableReg0001"]', '[{"__rl":true,"mode":"id","value":"TableReg0001"}]', '[]', 'null', '{"__rl":true,"mode":"id","value":["TableReg0001"]}', '{"__rl":true,"mode":"id","value":[]}') 'E14'
# ---- workflow : name, nodes, connections, settings, staticData, pinData
Add-Cas 'nom du workflow = ["..."] (fichier)' ('"name":"' + $FormeNom + '"') ('"name":["' + $FormeNom + '"]') 'E9' @('creer', 'modifier')
foreach ($v in @('[]', 'null', '{"a":1}', '5')) { Add-Cas ('nom du workflow = ' + $v + ' (fichier)') ('"name":"' + $FormeNom + '"') ('"name":' + $v) 'E9' @('creer', 'modifier') }
Add-Cas 'nom du workflow = ["..."] (etat actuel)' ('"name":"' + $FormeNom + '"') ('"name":["' + $FormeNom + '"]') '' @('modifier', 'publier') @(1) $true
Add-Cas 'id du workflow = ["..."] (etat actuel)' ('"id":"' + $FormeId + '"') ('"id":["' + $FormeId + '"]') '' @('modifier', 'publier') @(1) $true
foreach ($v in @('{"a":1}', '[[{"id":"TagNils01"}]]', '[]', '[{"id":["TagNils01"],"name":"nils-engine"}]', '[{"id":null}]')) { Add-Cas ('tags de l etat = ' + $v) ('"tags":[{"id":"' + $TagId + '","name":"nils-engine"}]') ('"tags":' + $v) '' @('modifier', 'publier') @(1, 2) $true }
Add-Cas 'tags de l etat = null' ('"tags":[{"id":"' + $TagId + '","name":"nils-engine"}]') '"tags":null' '' @('modifier', 'publier') @(1) $true
Add-CasVariantes 'liste nodes' ('"nodes":' + $FormeNoeudsTxt) '"nodes":' @('{"a":1}', ('[' + $FormeNoeudsTxt + ']'), 'null', '"x"', '{}') 'E20'
foreach ($v in @('[]', '[{}]', 'null', '"x"')) { Add-Cas ('connections = ' + $v + ' (fichier)') '"connections":{}' ('"connections":' + $v) 'E9' @('creer', 'modifier') }
foreach ($v in @('[]', '[{}]', 'null', '"x"')) { Add-Cas ('connections = ' + $v + ' (etat)') '"connections":{}' ('"connections":' + $v) 'E20' @('publier') }
foreach ($v in @('[{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}]', '[]', 'null', '"x"')) { Add-Cas ('settings = ' + $v + ' (fichier)') '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}' ('"settings":' + $v) 'E9' @('creer', 'modifier') }
foreach ($v in @('[{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}]', '[]', 'null', '"x"')) { Add-Cas ('settings = ' + $v + ' (etat)') '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}' ('"settings":' + $v) 'E17' @('publier') }
foreach ($v in @('["x"]', '[]', '"x"', '1', '[{"a":1}]')) { Add-Cas ('staticData = ' + $v) '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}}' ('"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true},"staticData":' + $v + '}') 'E9' @('creer', 'modifier') }
Add-Cas 'pinData = [{... jeton ...}]' '"connections":{}' '"connections":{},"pinData":[{"k":"jeton"}]' 'E20'
# ---- reglages (E17)
$SetO = '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}'
foreach ($v in @('["ConducteurV042"]', '[]', '{"a":1}', '1')) { Add-Cas ('errorWorkflow = ' + $v) $SetO ('"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"errorWorkflow":' + $v + '}') 'E17' }
foreach ($v in @('["workflowsFromSameOwner"]', '["any"]', '[]', '1', '{"a":1}')) { Add-Cas ('callerPolicy = ' + $v) $SetO ('"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"callerPolicy":' + $v + '}') 'E17' }
foreach ($v in @('[false]', '[true]', '[]', '"false"', '0', '{"a":1}')) { Add-Cas ('availableInMCP = ' + $v) $SetO ('"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"availableInMCP":' + $v + '}') 'E17' }

foreach ($c in $script:FormeCas) {
    foreach ($op in $c.Ops) {
        T 'D-A2' ('refus : ' + $c.N + ' : ' + $op) {
            $m = Mut $FormeBase $c.O $c.V
            if ($c.Etat -and $op -ceq 'modifier') { $r = Run-Forme $op $FormeBase $m } else { $r = Run-Forme $op $m }
            ($c.Codes -contains $r.Code) -and ($r.Ecritures -eq 0) -and ((-not $c.X) -or $r.Texte.Contains($c.X))
        }
    }
}

# ---- temoins : les formes exactes restent acceptees (aucun controle assoupli)
foreach ($op in @('creer', 'modifier', 'publier')) {
    T 'D-A2' ('temoin : workflow de base accepte : ' + $op) { $r = Run-Forme $op $FormeBase; ($r.Code -eq 0) -and ($r.Ecritures -ge 1) }
}
Add-Temoin 'callerPolicy chaine' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"callerPolicy":"workflowsFromSameOwner"}'
Add-Temoin 'errorWorkflow chaine conforme' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"errorWorkflow":"ConducteurV042"}'
Add-Temoin 'errorWorkflow chaine vide' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"errorWorkflow":""}'
Add-Temoin 'availableInMCP false' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"availableInMCP":false}'
Add-Temoin 'pinData objet vide' '"connections":{}' '"connections":{},"pinData":{}'
Add-Temoin 'proxy null' '"proxy":""' '"proxy":null'
Add-Temoin 'allowUnauthorizedCerts null' '"allowUnauthorizedCerts":false' '"allowUnauthorizedCerts":null'
Add-Temoin 'authentication none' '"authentication":"predefinedCredentialType"' '"authentication":"none"'
Add-Temoin 'authentication null (valeur par defaut)' '"authentication":"predefinedCredentialType"' '"authentication":null'
Add-Temoin 'mode du merge absent' '"parameters":{"mode":"append"}' '"parameters":{}'
Add-Temoin 'language du code absent' '"language":"javaScript",' ''
Add-Temoin 'workflowId en chaine simple' '"workflowId":{"__rl":true,"mode":"id","value":"QsgMYbHgIoSNeYG2"}' '"workflowId":"QsgMYbHgIoSNeYG2"'
Add-Temoin 'dataTableId en chaine simple' '"dataTableId":{"__rl":true,"mode":"id","value":"TableReg0001"}' '"dataTableId":"TableReg0001"'
Add-Temoin 'source absente' '"source":"database",' ''
Add-Temoin 'staticData objet' '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}}' '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true},"staticData":{"k":1}}' @('creer', 'modifier')
Add-Temoin 'staticData null' '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}}' '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true},"staticData":null}' @('creer', 'modifier')
# D-113 : attendu modifie. Avant : temoin accepte pour creer et modifier. Maintenant : settings absents sont acceptes a creer (le script pose les trois reglages), refuses a modifier (E17, voir le test D-113 correspondant).
Add-Temoin 'connections et settings absents' ',"connections":{},"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}' '' @('creer')
Add-Temoin 'texte reindente (espaces, sauts de ligne)' '"nodes":[' ("`n  " + '"nodes": [' + "`n")
foreach ($t in $script:FormeTemoins) {
    foreach ($op in $t.Ops) {
        T 'D-A2' ('temoin : ' + $t.N + ' : ' + $op) {
            $r = Run-Forme $op (Mut $FormeBase $t.O $t.V)
            ($r.Code -eq 0) -and ($r.Ecritures -ge 1)
        }
    }
}
T 'D-A2' 'temoin : creer force availableInMCP true a false (booleen exact) et accepte' {
    $r = Run-Forme 'creer' (Mut $FormeBase $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"availableInMCP":true}')
    ($r.Code -eq 0) -and $r.Texte.Contains('availableInMCP true -> false')
}
T 'D-A2' 'supprimer : active = [false] refuse (E8), aucune ecriture ; active = false accepte' {
    $r = Run-Forme 'supprimer' (Mut $FormeBase '"active":false' '"active":[false]')
    $r2 = Run-Forme 'supprimer' $FormeBase
    ($r.Code -eq 2) -and $r.Texte.Contains('E8') -and ($r.Ecritures -eq 0) -and ($r2.Code -eq 0) -and ($r2.Ecritures -eq 1)
}

# ---- appelant de campagne (C3, E10, E11, E16, E17, E18, E19, E20) : publier et modifier, sans ecriture
function New-AppelantEtat {
    $a = New-Appelant
    Add-Member -InputObject $a -NotePropertyName id -NotePropertyValue 'AppelantId01' -Force
    Add-Member -InputObject $a -NotePropertyName tags -NotePropertyValue @(@{ id = $TagId; name = 'nils-engine' }) -Force
    Add-Member -InputObject $a -NotePropertyName active -NotePropertyValue $false -Force
    return $a
}
function Run-FormeApp {
    param([string]$Op, [scriptblock]$Mod)
    $a = New-AppelantEtat
    if ($null -ne $Mod) { & $Mod $a }
    $base = ConvertTo-Js (New-AppelantEtat)
    return (Run-Forme -Op $Op -Texte (ConvertTo-Js $a) -Etat $base -Id 'AppelantId01' -Nom ((New-Appelant).name))
}
$AppCas = @(
    @{ N = 'nom du noeud Garde campagne = ["Garde campagne"] (R1-28)'; X = 'E20'; M = { param($w) (Get-NoeudParNom $w 'Garde campagne').name = @('Garde campagne') } },
    @{ N = 'nom du noeud Parametres = [..]'; X = 'E20'; M = { param($w) (Get-NoeudParNom $w $script:NomParametres).name = @($script:NomParametres) } },
    @{ N = 'type du webhook = [..]'; X = 'E11'; M = { param($w) (Get-NoeudParType $w 'n8n-nodes-base.webhook').type = @('n8n-nodes-base.webhook') } },
    @{ N = 'type de Garde ok ? = [..]'; X = 'E11'; M = { param($w) (Get-NoeudParNom $w 'Garde ok ?').type = @('n8n-nodes-base.if') } },
    @{ N = 'parameters de Garde ok ? = [objet]'; X = 'E11'; M = { param($w) $n = Get-NoeudParNom $w 'Garde ok ?'; $n.parameters = @($n.parameters) } },
    @{ N = 'parameters de Garde ok ? = []'; X = 'E11'; M = { param($w) (Get-NoeudParNom $w 'Garde ok ?').parameters = @() } },
    @{ N = 'chemin du webhook = ["chemin"] (R1B-07)'; X = 'E16'; M = { param($w) $p = (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters; $p.path = @($p.path) } },
    @{ N = 'chemin du webhook = []'; X = 'E16'; M = { param($w) (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters.path = @() } },
    @{ N = 'authentication du webhook = ["headerAuth"]'; X = 'E16'; M = { param($w) (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters.authentication = @('headerAuth') } },
    @{ N = 'credential httpHeaderAuth du webhook = [objet]'; X = 'E10'; M = { param($w) $c = (Get-NoeudParType $w 'n8n-nodes-base.webhook').credentials; $c.httpHeaderAuth = @($c.httpHeaderAuth) } },
    @{ N = 'credentials du webhook = [objet]'; X = 'E10'; M = { param($w) $n = Get-NoeudParType $w 'n8n-nodes-base.webhook'; $n.credentials = @($n.credentials) } },
    @{ N = 'id du credential jeton = ["JetonCred0001"]'; X = 'E10'; M = { param($w) (Get-NoeudParType $w 'n8n-nodes-base.webhook').credentials.httpHeaderAuth.id = @('JetonCred0001') } },
    @{ N = 'language du noeud Garde campagne = ["javaScript"]'; X = 'E11'; M = { param($w) (Get-NoeudParNom $w 'Garde campagne').parameters.language = @('javaScript') } },
    @{ N = 'jsCode de Garde campagne = ["code"]'; X = 'E19'; M = { param($w) $p = (Get-NoeudParNom $w 'Garde campagne').parameters; $p.jsCode = @($p.jsCode) } },
    @{ N = 'jsCode de Parametres = ["code"]'; X = 'E18'; M = { param($w) $p = (Get-NoeudParNom $w $script:NomParametres).parameters; $p.jsCode = @($p.jsCode) } },
    @{ N = 'parameters de Parametres = [objet]'; X = 'E18'; M = { param($w) $n = Get-NoeudParNom $w $script:NomParametres; $n.parameters = @($n.parameters) } },
    @{ N = 'saveDataSuccessExecution = ["none"]'; X = 'E17'; M = { param($w) $w.settings.saveDataSuccessExecution = @('none') } },
    @{ N = 'saveDataErrorExecution = ["none"]'; X = 'E17'; M = { param($w) $w.settings.saveDataErrorExecution = @('none') } },
    @{ N = 'saveManualExecutions = [false]'; X = 'E17'; M = { param($w) $w.settings.saveManualExecutions = @($false) } },
    @{ N = 'callerPolicy = ["any"]'; X = 'E17'; M = { param($w) $w.settings.callerPolicy = @('any') } },
    @{ N = 'availableInMCP = [false]'; X = 'E17'; M = { param($w) $w.settings.availableInMCP = @($false) } },
    @{ N = 'settings = [objet]'; X = 'REFUS E'; M = { param($w) $w.settings = @($w.settings) } },
    @{ N = 'connections = [objet]'; X = 'REFUS E'; M = { param($w) $w.connections = @($w.connections) } }
)
foreach ($ac in $AppCas) {
    foreach ($op in @('modifier', 'publier')) {
        T 'D-A2' ('appelant : refus : ' + $ac.N + ' : ' + $op) {
            $r = Run-FormeApp $op $ac.M
            ($r.Code -eq 2) -and $r.Texte.Contains($ac.X) -and ($r.Ecritures -eq 0)
        }
    }
}
foreach ($op in @('modifier', 'publier')) {
    T 'D-A2' ('appelant : temoin complet accepte : ' + $op) { $r = Run-FormeApp $op $null; ($r.Code -eq 0) -and ($r.Ecritures -eq 1) }
}

# ---- politique (Read-N8nPolitique) : un tableau a un element n'est jamais pris pour sa valeur
function Get-RefusPolitique {
    param([scriptblock]$Mod)
    $nom = 'pol' + [guid]::NewGuid().ToString('N').Substring(0, 8)
    $p = New-PolHash -Journal (Join-Path $Tmp ($nom + '_j'))
    & $Mod $p
    $e = New-EnvTest $nom $p
    return (Get-CodeRefus { [void](Read-N8nPolitique -Fichier (Join-Path $e.Racine 'politique_n8n_acces.json')) })
}
$PolCas = @(
    @{ N = 'tag.id = [..]'; C = 'E8'; M = { param($p) $p['tag'] = @{ id = @($TagId); nom = 'nils-engine' } } },
    @{ N = 'tag = [objet]'; C = 'E8'; M = { param($p) $p['tag'] = @(@{ id = $TagId; nom = 'nils-engine' }) } },
    @{ N = 'tag.nom = [..]'; C = 'TECH'; M = { param($p) $p['tag'] = @{ id = $TagId; nom = @('nils-engine') } } },
    @{ N = 'prefixe = [..]'; C = 'TECH'; M = { param($p) $p['prefixe'] = @($script:Prefixe) } },
    @{ N = 'credentials = objet'; C = 'TECH'; M = { param($p) $p['credentials'] = @{ id = 'WSQpdzVhUBRiXYDs'; type = 'openAiApi' } } },
    @{ N = 'credential.id = [..]'; C = 'TECH'; M = { param($p) $p['credentials'][0]['id'] = @('RnVmtAcnLn3TDf0f') } },
    @{ N = 'credential.type = [..]'; C = 'TECH'; M = { param($p) $p['credentials'][0]['type'] = @('postgres') } },
    @{ N = 'credential.role = [jeton]'; C = 'TECH'; M = { param($p) $p['credentials'][3]['role'] = @('jeton') } },
    @{ N = 'credential.seulement_noeud = [webhook]'; C = 'TECH'; M = { param($p) $p['credentials'][3]['seulement_noeud'] = @('webhook') } },
    @{ N = 'credential.type du jeton = [httpHeaderAuth]'; C = 'TECH'; M = { param($p) $p['credentials'][3]['type'] = @('httpHeaderAuth') } },
    @{ N = 'cibles.id = [..]'; C = 'TECH'; M = { param($p) $p['cibles_executeWorkflow'] = @(@{ id = @('QsgMYbHgIoSNeYG2') }) } },
    @{ N = 'cibles_executeWorkflow = objet'; C = 'TECH'; M = { param($p) $p['cibles_executeWorkflow'] = @{ id = 'QsgMYbHgIoSNeYG2' } } },
    @{ N = 'tables.id = [..]'; C = 'TECH'; M = { param($p) $p['tables_donnees'] = @(@{ id = @('TableReg0001') }) } },
    @{ N = 'hotes_http = chaine'; C = 'TECH'; M = { param($p) $p['hotes_http'] = 'api.openai.com' } },
    @{ N = 'hote = [..]'; C = 'TECH'; M = { param($p) $p['hotes_http'] = @(, @('api.openai.com')) } },
    @{ N = 'plafond = [10]'; C = 'TECH'; M = { param($p) $p['plafonds_enveloppes']['ENV-DEVOS'] = @(10) } },
    @{ N = 'plafonds_enveloppes = [objet]'; C = 'TECH'; M = { param($p) $p['plafonds_enveloppes'] = @(@{ 'ENV-DEVOS' = 10 }) } },
    @{ N = 'bornes_jetons.entree = [..]'; C = 'TECH'; M = { param($p) $p['bornes_jetons'] = @{ entree = @(40000); sortie = 4000 } } },
    @{ N = 'bornes_jetons = [objet]'; C = 'TECH'; M = { param($p) $p['bornes_jetons'] = @(@{ entree = 40000; sortie = 4000 }) } },
    @{ N = 'fenetre_requete_usd = [5]'; C = 'TECH'; M = { param($p) $p['fenetre_requete_usd'] = @(5) } },
    @{ N = 'dossier_journal = [chemin]'; C = 'TECH'; M = { param($p) $p['dossier_journal'] = @('C:/tmp/journal_forme') } }
)
foreach ($pc in $PolCas) {
    T 'D-A2' ('politique : refus : ' + $pc.N) { (Get-RefusPolitique $pc.M) -ceq $pc.C }
}
T 'D-A2' 'politique : temoin accepte (formes exactes)' { (Get-RefusPolitique { param($p) }) -ceq 'OK' }

# ---- reponses de l'API : identifiant, tags, workflowId en tableau
T 'D-A2' 'creer : identifiant de la reponse = ["NewWf1"] : erreur technique, pas de pose de tag' {
    $s = New-SimBase; $s.Force['POST /workflows'] = @{ Statut = 200; Corps = '{"id":["NewWf1"],"name":"x"}' }
    $f = Join-Path $Tmp 'forme_id_creer.json'; [System.IO.File]::WriteAllText($f, $FormeBase, $Utf8)
    $r = Run -Env $EF -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and (@(Get-Ecritures $s).Count -eq 1)
}
T 'D-A2' 'creer : tag de la reponse = [{"id":["TagNils01"]}] : tag non applique, workflow supprime' {
    $s = New-SimBase; $s.Force['PUT /workflows/*/tags'] = @{ Statut = 200; Corps = ('[{"id":["' + $TagId + '"],"name":"nils-engine"}]') }
    $f = Join-Path $Tmp 'forme_tag_creer.json'; [System.IO.File]::WriteAllText($f, $FormeBase, $Utf8)
    $r = Run -Env $EF -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and ((@(Get-Ecritures $s) -join '|').Contains('DELETE'))
}
T 'D-A2' 'modifier : identifiant de la reponse = [..] : erreur technique' {
    $s = New-SimBase; Add-SimWf $s $FormeId $FormeNom (Get-TagsOk) $false
    $s.Force['PUT /workflows/FormeWf0001'] = @{ Statut = 200; Corps = ('{"id":["' + $FormeId + '"]}') }
    $f = Join-Path $Tmp 'forme_id_modifier.json'; [System.IO.File]::WriteAllText($f, $FormeBase, $Utf8)
    $r = Run -Env $EF -Op 'modifier' -Id $FormeId -Fichier $f -Sim $s
    $r.Code -eq 1
}
T 'D-A2' 'publier, depublier : identifiant de la reponse = [..] : erreur technique' {
    $s = New-SimBase; Add-SimWf $s $FormeId $FormeNom (Get-TagsOk) $false
    $s.Force['POST /workflows/FormeWf0001/*'] = @{ Statut = 200; Corps = ('{"id":["' + $FormeId + '"]}') }
    $r1 = Run -Env $EF -Op 'publier' -Id $FormeId -Sim $s
    $r2 = Run -Env $EF -Op 'depublier' -Id $FormeId -Sim $s
    ($r1.Code -eq 1) -and ($r2.Code -eq 1)
}
T 'D-A2' 'lister : identifiant d un element = [..] : erreur technique' {
    $s = New-SimBase
    $corps = '{"data":[{"id":["X1"],"name":"' + $FormeNom + '","active":false,"tags":[{"id":"' + $TagId + '"}]}],"nextCursor":null}'
    $s.Force['GET /workflows?tags=*'] = @{ Statut = 200; Corps = $corps }
    (Run -Env $EF -Op 'lister' -Sim $s).Code -eq 1
}
T 'D-A2' 'lister : nom d un element = [..] : element hors perimetre (non liste)' {
    $s = New-SimBase
    $corps = '{"data":[{"id":"X1","name":["' + $FormeNom + '"],"active":false,"tags":[{"id":"' + $TagId + '"}]}],"nextCursor":null}'
    $s.Force['GET /workflows?tags=*'] = @{ Statut = 200; Corps = $corps }
    $r = Run -Env $EF -Op 'lister' -Sim $s
    ($r.Code -eq 0) -and $r.Texte.Contains('0 workflow(s)')
}
T 'D-A2' 'execution : workflowId de l execution = [..] : erreur technique' {
    $s = New-SimBase; $s.Force['GET /executions/*'] = @{ Statut = 200; Corps = '{"id":"Ex000001","workflowId":["ConducteurV042"],"data":null}' }
    (Run -Env $EF -Op 'execution' -Id 'Ex000001' -Sim $s).Code -eq 1
}
T 'D-A2' 'executions : workflowId d un element = [..] : erreur technique' {
    $s = New-SimBase; $s.Force['GET /executions?workflowId=*'] = @{ Statut = 200; Corps = '{"data":[{"id":"1","workflowId":["ConducteurV042"],"status":"success"}],"nextCursor":null}' }
    (Run -Env $EF -Op 'executions' -Id 'ConducteurV042' -Sim $s).Code -eq 1
}

# ================================================================== D-A3 (QUAL-N8N-R2, cycle N8N-C5) : casse des noms de cles
# Regle : les lecteurs resolvent les cles avec la casse EXACTE ; tout objet controle (workflow, noeud, parameters controles, credentials, options, settings, politique,
# reponses d'API) qui porte une cle egale sans tenir compte de la casse a une cle attendue, mais de casse differente, est refuse. Aucune ecriture.
T 'D-A3' 'lecteurs : une cle de casse differente est une cle absente (Get-N8nBrut, Get-N8nChaine, Get-N8nOptObjet, Test-N8nProp, objet JSON et table)' {
    $o = ConvertFrom-Json -InputObject '{"Name":"x","name2":"y","Parameters":{"a":1}}'
    $h = @{ Name = 'x' }
    $ok = ($null -eq (Get-N8nBrut $o 'name')) -and ($null -eq (Get-N8nChaine $o 'name')) -and -not (Test-N8nProp $o 'name') -and ($null -eq (Get-N8nOptObjet $o 'parameters' 'E11' 'x'))
    $ok = $ok -and ($null -eq (Get-N8nBrut $h 'name')) -and -not (Test-N8nProp $h 'name') -and ($null -eq (Get-N8nChaine $h 'name'))
    $ok -and ((Get-N8nChaine $o 'Name') -ceq 'x') -and (Test-N8nProp $o 'Name') -and ((Get-N8nChaine $h 'Name') -ceq 'x') -and (Test-N8nProp $h 'Name') -and (Test-N8nType (Get-N8nBrut $o 'Parameters') 'objet')
}
T 'D-A3' 'Assert-N8nCasse : refus si casse differente, accepte la casse exacte, une cle sans rapport et un non-objet' {
    $a = @('name', 'parameters')
    $o1 = ConvertFrom-Json -InputObject '{"Parameters":{}}'
    $o2 = ConvertFrom-Json -InputObject '{"name":"x","parameters":{},"autre":1,"Zebre":2}'
    $c1 = Get-CodeRefus { Assert-N8nCasse $o1 $a 'E20' 'essai' }
    $c2 = Get-CodeRefus { Assert-N8nCasse $o1 $a 'TECH' 'essai' }
    $c3 = Get-CodeRefus { Assert-N8nCasse $o2 $a 'E20' 'essai' }
    $c4 = Get-CodeRefus { Assert-N8nCasse @('Name') $a 'E20' 'essai' }
    $c5 = Get-CodeRefus { Assert-N8nCasse $null $a 'E20' 'essai' }
    $c6 = Get-CodeRefus { Assert-N8nCasse @{ NAME = 1 } $a 'E20' 'essai' }
    ($c1 -ceq 'E20') -and ($c2 -ceq 'TECH') -and ($c3 -ceq 'OK') -and ($c4 -ceq 'OK') -and ($c5 -ceq 'OK') -and ($c6 -ceq 'E20')
}

function Rename-Cle {
    # Renomme une cle d'un objet (meme valeur, autre casse).
    param($Obj, [string]$Old, [string]$New)
    $v = $Obj.PSObject.Properties[$Old].Value
    [void]$Obj.PSObject.Properties.Remove($Old)
    Add-Member -InputObject $Obj -NotePropertyName $New -NotePropertyValue $v
}
# ---- appelant de campagne complete : modifier et publier (K-01 a K-16, plus cles voisines). X : texte attendu ; CM : code de sortie de modifier ; CP : code de sortie de publier.
$CasseApp = @(
    @{ K = 'K-01'; N = 'Garde campagne : parameters -> Parameters'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w 'Garde campagne') 'parameters' 'Parameters' } },
    @{ K = 'K-02'; N = 'Webhook campagne : parameters -> Parameters'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook') 'parameters' 'Parameters' } },
    @{ K = 'K-03'; N = 'Garde ok ? : parameters -> Parameters'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w 'Garde ok ?') 'parameters' 'Parameters' } },
    @{ K = 'K-04'; N = 'Conducteur vise : onError -> OnError'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.executeWorkflow') 'onError' 'OnError' } },
    @{ K = 'K-05'; N = 'Garde campagne : name -> Name'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w 'Garde campagne') 'name' 'Name' } },
    @{ K = 'K-06'; N = 'Garde campagne : name -> NAME'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w 'Garde campagne') 'name' 'NAME' } },
    @{ K = 'K-08'; N = 'Webhook : credentials -> Credentials'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook') 'credentials' 'Credentials' } },
    @{ K = 'K-09'; N = 'Webhook : type -> Type'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook') 'type' 'Type' } },
    @{ K = 'K-10'; N = 'Webhook : typeVersion -> TypeVersion'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook') 'typeVersion' 'TypeVersion' } },
    @{ K = 'K-11'; N = 'Lire tarifs : executeOnce -> ExecuteOnce'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w 'Lire tarifs (lecture seule)') 'executeOnce' 'ExecuteOnce' } },
    @{ K = 'K-13'; N = 'reglage saveDataSuccessExecution -> SaveDataSuccessExecution'; X = 'E17'; M = { param($w) Rename-Cle $w.settings 'saveDataSuccessExecution' 'SaveDataSuccessExecution' } },
    @{ K = 'K-14'; N = 'reglage saveManualExecutions -> SaveManualExecutions'; X = 'E17'; M = { param($w) Rename-Cle $w.settings 'saveManualExecutions' 'SaveManualExecutions' } },
    @{ K = 'K-15'; N = 'premier niveau : settings -> Settings'; X = 'E9'; CP = 1; M = { param($w) Rename-Cle $w 'settings' 'Settings' } },
    @{ K = 'K-16'; N = 'premier niveau : connections -> Connections'; X = 'E9'; CP = 1; M = { param($w) Rename-Cle $w 'connections' 'Connections' } },
    @{ K = 'C5-01'; N = 'Garde campagne : jsCode -> JsCode'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w 'Garde campagne').parameters 'jsCode' 'JsCode' } },
    @{ K = 'C5-02'; N = 'Parametres : jsCode -> JsCode'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParNom $w $script:NomParametres).parameters 'jsCode' 'JsCode' } },
    @{ K = 'C5-03'; N = 'Webhook : parameters.authentication -> Authentication'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters 'authentication' 'Authentication' } },
    @{ K = 'C5-04'; N = 'Webhook : parameters.path -> Path'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters 'path' 'Path' } },
    @{ K = 'C5-05'; N = 'Webhook : credentials.httpHeaderAuth -> HttpHeaderAuth'; X = 'E10'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook').credentials 'httpHeaderAuth' 'HttpHeaderAuth' } },
    @{ K = 'C5-06'; N = 'Webhook : credential jeton, id -> Id'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.webhook').credentials.httpHeaderAuth 'id' 'Id' } },
    @{ K = 'C5-07'; N = 'Conducteur vise : parameters.workflowId -> WorkflowId'; X = 'E20'; M = { param($w) Rename-Cle (Get-NoeudParType $w 'n8n-nodes-base.executeWorkflow').parameters 'workflowId' 'WorkflowId' } },
    @{ K = 'C5-08'; N = 'reglage saveDataErrorExecution -> SaveDataErrorExecution'; X = 'E17'; M = { param($w) Rename-Cle $w.settings 'saveDataErrorExecution' 'SaveDataErrorExecution' } },
    @{ K = 'C5-09'; N = 'reglage callerPolicy -> CallerPolicy'; X = 'E17'; M = { param($w) Rename-Cle $w.settings 'callerPolicy' 'CallerPolicy' } },
    @{ K = 'C5-10'; N = 'reglage availableInMCP -> AvailableInMCP'; X = 'E17'; M = { param($w) Rename-Cle $w.settings 'availableInMCP' 'AvailableInMCP' } },
    @{ K = 'C5-11'; N = 'premier niveau : nodes -> Nodes'; X = 'E9'; CP = 1; M = { param($w) Rename-Cle $w 'nodes' 'Nodes' } },
    @{ K = 'C5-12'; N = 'premier niveau : name -> Name'; X = 'E9'; CP = 1; M = { param($w) Rename-Cle $w 'name' 'Name' } },
    @{ K = 'C5-13'; N = 'premier niveau : tags -> Tags (etat)'; X = 'E9'; CP = 1; M = { param($w) Rename-Cle $w 'tags' 'Tags' } }
)
foreach ($ac in $CasseApp) {
    foreach ($op in @('modifier', 'publier')) {
        $code = 2
        if ($op -ceq 'publier' -and $ac.CP) { $code = $ac.CP }
        if ($op -ceq 'modifier' -and $ac.CM) { $code = $ac.CM }
        T 'D-A3' ($ac.K + ' appelant : refus : ' + $ac.N + ' : ' + $op) {
            $r = Run-FormeApp $op $ac.M
            ($r.Code -eq $code) -and ($r.Ecritures -eq 0) -and (($code -ne 2) -or $r.Texte.Contains($ac.X))
        }
    }
}
foreach ($op in @('modifier', 'publier')) {
    T 'D-A3' ('appelant : temoin complet (casse exacte) accepte : ' + $op) { $r = Run-FormeApp $op $null; ($r.Code -eq 0) -and ($r.Ecritures -eq 1) }
    # N7 (N8N-C6) : attendu modifie. Avant : "(noeud Foo, reglage Timezone2) acceptees" ; une cle inconnue de noeud (Foo) est maintenant refusee par la comparaison de structure C3 (voir les tests N7) ; le reglage Timezone2 reste accepte.
    T 'D-A3' ('appelant : temoin : cle non controlee de reglage (Timezone2) acceptee : ' + $op) {
        $r = Run-FormeApp $op { param($w) Add-Member -InputObject $w.settings -NotePropertyName 'Timezone2' -NotePropertyValue 'x' }
        ($r.Code -eq 0) -and ($r.Ecritures -eq 1)
    }
}

# ---- K-01 a K-14 par la forme du texte : un workflow ordinaire (creer, modifier, publier)
$CasseForme = New-Object System.Collections.ArrayList
function Add-CasseForme {
    param([string]$K, [string]$N, [string]$O, [string]$V, [string]$X, [string[]]$Ops = @('creer', 'modifier', 'publier'), [int]$CodePublier = 2)
    [void]$CasseForme.Add(@{ K = $K; N = $N; O = $O; V = $V; X = $X; Ops = $Ops; CP = $CodePublier })
}
Add-CasseForme 'K-20' '"language":"javaScript" -> "Language":"python" (noeud code)' '"language":"javaScript"' '"Language":"python"' 'E20'
Add-CasseForme 'K-21' 'callerPolicy any -> "CallerPolicy":"any"' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"CallerPolicy":"any"}' 'E17'
Add-CasseForme 'K-22' 'options : "Proxy" renseigne' '"proxy":""' '"Proxy":"http://p.exemple.test:8080"' 'E20'
Add-CasseForme 'K-23' 'merge : "Mode":"combineBySql"' '"mode":"append"' '"Mode":"combineBySql"' 'E20'
Add-CasseForme 'K-24' 'availableInMCP true -> "AvailableInMCP":true (refuse : plus de lecture insensible a la casse)' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"AvailableInMCP":true}' 'E17'
Add-CasseForme 'K-25' 'name et Name a la fois (JSON a cle en double)' ('"name":"' + $FormeNom + '"') ('"name":"' + $FormeNom + '","Name":"x"') 'E9' @('creer', 'modifier')
Add-CasseForme 'K-07' 'name et Name a la fois dans l etat rendu par l API (JSON a cle en double : erreur technique)' ('"name":"' + $FormeNom + '"') ('"name":"' + $FormeNom + '","Name":"x"') '' @('publier') 1
Add-CasseForme 'C5-20' 'allowUnauthorizedCerts -> AllowUnauthorizedCerts' '"allowUnauthorizedCerts":false' '"AllowUnauthorizedCerts":true' 'E20'
Add-CasseForme 'C5-21' 'url -> Url (noeud HTTP)' '"url":"https://api.openai.com/v1/models"' '"Url":"https://api.openai.com/v1/models"' 'E20'
Add-CasseForme 'C5-22' 'authentication -> Authentication (noeud HTTP)' '"authentication":"predefinedCredentialType"' '"Authentication":"predefinedCredentialType"' 'E20'
Add-CasseForme 'C5-23' 'source -> Source (executeWorkflow)' '"source":"database"' '"Source":"database"' 'E20'
Add-CasseForme 'C5-24' 'locator : value -> Value (executeWorkflow)' '"workflowId":{"__rl":true,"mode":"id","value":"QsgMYbHgIoSNeYG2"}' '"workflowId":{"__rl":true,"mode":"id","Value":"QsgMYbHgIoSNeYG2"}' 'E20'
Add-CasseForme 'C5-25' 'dataTableId -> DataTableId' '"dataTableId":{"__rl":true,"mode":"id","value":"TableReg0001"}' '"DataTableId":{"__rl":true,"mode":"id","value":"TableReg0001"}' 'E20'
Add-CasseForme 'C5-26' 'credential du noeud HTTP : id -> Id' '"id":"WSQpdzVhUBRiXYDs"' '"Id":"WSQpdzVhUBRiXYDs"' 'E20'
Add-CasseForme 'C5-27' 'noeud : position -> Position' '"name":"Declencheur","type":"n8n-nodes-base.manualTrigger","typeVersion":1,"position":' '"name":"Declencheur","type":"n8n-nodes-base.manualTrigger","typeVersion":1,"Position":' 'E20'
Add-CasseForme 'C5-28' 'reglage errorWorkflow -> ErrorWorkflow' $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"ErrorWorkflow":"ConducteurV042"}' 'E17'
Add-CasseForme 'C5-29' 'premier niveau : staticData -> StaticData' '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}}' '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true},"StaticData":{"k":1}}' 'E9' @('creer', 'modifier')
Add-CasseForme 'C5-30' 'premier niveau : pinData -> PinData' '"connections":{}' '"connections":{},"PinData":{}' 'E9' @('creer', 'modifier')
foreach ($c in $CasseForme) {
    foreach ($op in $c.Ops) {
        T 'D-A3' ($c.K + ' : refus : ' + $c.N + ' : ' + $op) {
            $m = Mut $FormeBase $c.O $c.V
            $r = Run-Forme $op $m
            $code = 2
            if ($op -ceq 'publier') { $code = $c.CP }
            ($r.Code -eq $code) -and ($r.Ecritures -eq 0) -and $r.Texte.Contains($c.X)
        }
    }
}
# N8N-C6b (QUAL-N8N-R4, regression D-A3 a creer) : K-13, K-14 et C5-08 joues sur creer, modifier et publier ; le controle de casse des reglages precede tout forcage de creer.
# Cas A-c17, A-c18, A-c20 de QUALYS. Une cle de reglage D-113 d'une autre casse est refusee (E17), jamais remplacee en silence, et la trace ne dit jamais "absent".
$SetCle = '"saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true'
$CasseReglagesC6b = @(
    @{ K = 'K-13'; N = 'saveDataSuccessExecution -> SaveDataSuccessExecution'; O = '"saveDataSuccessExecution":"all"'; V = '"SaveDataSuccessExecution":"all"' },
    @{ K = 'K-14'; N = 'saveManualExecutions -> SaveManualExecutions'; O = '"saveManualExecutions":true'; V = '"SaveManualExecutions":true' },
    @{ K = 'C5-08'; N = 'saveDataErrorExecution -> SaveDataErrorExecution'; O = '"saveDataErrorExecution":"all"'; V = '"SaveDataErrorExecution":"all"' },
    @{ K = 'A-c17'; N = 'SaveDataSuccessExecution = none (les deux autres exacts)'; O = '"saveDataSuccessExecution":"all"'; V = '"SaveDataSuccessExecution":"none"' },
    @{ K = 'A-c18'; N = 'SAVEMANUALEXECUTIONS = false'; O = '"saveManualExecutions":true'; V = '"SAVEMANUALEXECUTIONS":false' },
    @{ K = 'A-c20'; N = 'SaveDataSuccessExecution seule (les deux autres absents)'; O = $SetCle; V = '"SaveDataSuccessExecution":"all"' }
)
foreach ($c in $CasseReglagesC6b) {
    foreach ($op in @('creer', 'modifier', 'publier')) {
        $cc = $c; $oo = $op
        T 'D-A3' ($cc.K + ' (N8N-C6b) reglage d une autre casse : refus E17, aucune ecriture, jamais "absent" : ' + $cc.N + ' : ' + $oo) {
            $m = Mut $FormeBase $cc.O $cc.V
            $r = Run-Forme $oo $m
            ($r.Code -eq 2) -and ($r.Ecritures -eq 0) -and $r.Texte.Contains('E17') -and -not $r.Texte.Contains('absent') -and -not $r.Texte.Contains('reglage pose a la creation')
        }
    }
}
T 'D-A3' 'N8N-C6b creer : reglage d une autre casse alors que availableInMCP true est aussi present : refus E17 avant tout forcage, aucune ecriture' {
    $m = Mut $FormeBase $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","SAVEMANUALEXECUTIONS":true,"availableInMCP":true}'
    $r = Run-Forme 'creer' $m
    ($r.Code -eq 2) -and ($r.Ecritures -eq 0) -and $r.Texte.Contains('E17') -and -not $r.Texte.Contains('reglage force')
}
T 'D-A3' 'N8N-C6b creer : temoin, reglages exacts absents : poses (D-113), non refuses' {
    $m = Mut $FormeBase $SetCle '"timezone":"Europe/Paris"'
    $r = Run-Forme 'creer' $m
    ($r.Code -eq 0) -and ($r.Ecritures -ge 1)
}
# publier : un premier niveau a casse differente dans l'etat rendu par l'API est une erreur technique (code 1), sans ecriture
foreach ($p in @(@('name', 'Name'), @('nodes', 'Nodes'), @('settings', 'Settings'), @('connections', 'Connections'), @('active', 'Active'))) {
    T 'D-A3' ('publier : etat de l API : ' + $p[0] + ' -> ' + $p[1] + ' : erreur technique, aucune ecriture') {
        $m = Mut $FormeBase ('"' + $p[0] + '":') ('"' + $p[1] + '":')
        $r = Run-Forme 'publier' $m
        ($r.Code -eq 1) -and ($r.Ecritures -eq 0)
    }
}
# modifier : la casse differente dans l'ETAT ACTUEL (le fichier etant exact) est aussi refusee
T 'D-A3' 'modifier : etat actuel : noeud parameters -> Parameters, fichier exact : refus E20, aucune ecriture' {
    $e = Mut $FormeBase '"parameters":{"language":"javaScript","jsCode":"return [];"}' '"Parameters":{"language":"javaScript","jsCode":"return [];"}'
    $r = Run-Forme 'modifier' $FormeBase $e
    ($r.Code -eq 2) -and $r.Texte.Contains('E20') -and ($r.Ecritures -eq 0)
}
T 'D-A3' 'modifier : etat actuel : reglage -> CallerPolicy, fichier exact : refus E17, aucune ecriture' {
    $e = Mut $FormeBase $SetO '"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true,"CallerPolicy":"any"}'
    $r = Run-Forme 'modifier' $FormeBase $e
    ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and ($r.Ecritures -eq 0)
}
# temoins : cles exactes, et cles non controlees d'une autre casse
foreach ($op in @('creer', 'modifier', 'publier')) {
    T 'D-A3' ('temoin : workflow de base (casse exacte) accepte : ' + $op) { $r = Run-Forme $op $FormeBase; ($r.Code -eq 0) -and ($r.Ecritures -ge 1) }
    T 'D-A3' ('temoin : cles non controlees dans une autre casse (Foo, Autre, ExecutionOrder) acceptees : ' + $op) {
        $m = Mut $FormeBase '"name":"Fusion","type":"n8n-nodes-base.merge"' '"Foo":1,"name":"Fusion","type":"n8n-nodes-base.merge"'
        $m = Mut $m '"parameters":{"mode":"append"}' '"parameters":{"mode":"append","Autre":2}'
        $m = Mut $m '"executionOrder":"v1"' '"ExecutionOrder":"v1"'
        $r = Run-Forme $op $m
        ($r.Code -eq 0) -and ($r.Ecritures -ge 1)
    }
}

# ---- politique : une cle d'une autre casse n'est jamais lue comme absente (erreur technique, code 1)
function Rename-Table {
    param($T, [string]$Old, [string]$New)
    $v = $T[$Old]; $T.Remove($Old); $T[$New] = $v
}
$CassePol = @(
    @{ N = 'tag -> Tag'; M = { param($p) Rename-Table $p 'tag' 'Tag' } },
    @{ N = 'tag.id -> Id'; M = { param($p) Rename-Table $p['tag'] 'id' 'Id' } },
    @{ N = 'tag.nom -> Nom'; M = { param($p) Rename-Table $p['tag'] 'nom' 'Nom' } },
    @{ N = 'prefixe -> Prefixe'; M = { param($p) Rename-Table $p 'prefixe' 'Prefixe' } },
    @{ N = 'credentials -> Credentials'; M = { param($p) Rename-Table $p 'credentials' 'Credentials' } },
    @{ N = 'credential.id -> Id'; M = { param($p) Rename-Table $p['credentials'][0] 'id' 'Id' } },
    @{ N = 'credential.type -> Type'; M = { param($p) Rename-Table $p['credentials'][0] 'type' 'Type' } },
    @{ N = 'credential jeton : role -> Role'; M = { param($p) Rename-Table $p['credentials'][3] 'role' 'Role' } },
    @{ N = 'credential jeton : seulement_noeud -> Seulement_noeud'; M = { param($p) Rename-Table $p['credentials'][3] 'seulement_noeud' 'Seulement_noeud' } },
    @{ N = 'cibles_executeWorkflow -> Cibles_executeWorkflow'; M = { param($p) Rename-Table $p 'cibles_executeWorkflow' 'Cibles_executeWorkflow' } },
    @{ N = 'cible.id -> Id'; M = { param($p) Rename-Table $p['cibles_executeWorkflow'][0] 'id' 'Id' } },
    @{ N = 'tables_donnees -> Tables_donnees'; M = { param($p) Rename-Table $p 'tables_donnees' 'Tables_donnees' } },
    @{ N = 'table.id -> Id'; M = { param($p) Rename-Table $p['tables_donnees'][0] 'id' 'Id' } },
    @{ N = 'hotes_http -> Hotes_http'; M = { param($p) Rename-Table $p 'hotes_http' 'Hotes_http' } },
    @{ N = 'plafonds_enveloppes -> Plafonds_enveloppes'; M = { param($p) Rename-Table $p 'plafonds_enveloppes' 'Plafonds_enveloppes' } },
    @{ N = 'bornes_jetons -> Bornes_jetons'; M = { param($p) Rename-Table $p 'bornes_jetons' 'Bornes_jetons' } },
    @{ N = 'bornes_jetons.entree -> Entree'; M = { param($p) Rename-Table $p['bornes_jetons'] 'entree' 'Entree' } },
    @{ N = 'fenetre_requete_usd -> Fenetre_requete_usd'; M = { param($p) Rename-Table $p 'fenetre_requete_usd' 'Fenetre_requete_usd' } },
    @{ N = 'dossier_journal -> Dossier_journal'; M = { param($p) Rename-Table $p 'dossier_journal' 'Dossier_journal' } }
)
foreach ($pc in $CassePol) {
    T 'D-A3' ('politique : refus : ' + $pc.N) { (Get-RefusPolitique $pc.M) -ceq 'TECH' }
}
T 'D-A3' 'politique : temoin (casse exacte, cle non controlee Version2) accepte' { (Get-RefusPolitique { param($p) $p['Version2'] = 2 }) -ceq 'OK' }

# ---- reponses de l'API : une cle lue par le script, d'une autre casse : erreur technique (code 1)
T 'D-A3' 'creer : identifiant de la reponse -> Id : erreur technique, pas de pose de tag' {
    $s = New-SimBase; $s.Force['POST /workflows'] = @{ Statut = 200; Corps = '{"Id":"NewWf1","name":"x"}' }
    $f = Join-Path $Tmp 'casse_id_creer.json'; [System.IO.File]::WriteAllText($f, $FormeBase, $Utf8)
    $r = Run -Env $EF -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and (@(Get-Ecritures $s).Count -eq 1)
}
T 'D-A3' 'creer : tag de la reponse -> [{"Id":..}] : erreur technique, workflow supprime' {
    $s = New-SimBase; $s.Force['PUT /workflows/*/tags'] = @{ Statut = 200; Corps = ('[{"Id":"' + $TagId + '","name":"nils-engine"}]') }
    $f = Join-Path $Tmp 'casse_tag_creer.json'; [System.IO.File]::WriteAllText($f, $FormeBase, $Utf8)
    $r = Run -Env $EF -Op 'creer' -Fichier $f -Sim $s
    ($r.Code -eq 1) -and ((@(Get-Ecritures $s) -join '|').Contains('DELETE'))
}
T 'D-A3' 'modifier : identifiant de la reponse -> Id : erreur technique' {
    $s = New-SimBase; Add-SimWf $s $FormeId $FormeNom (Get-TagsOk) $false
    $s.Force['PUT /workflows/FormeWf0001'] = @{ Statut = 200; Corps = ('{"Id":"' + $FormeId + '"}') }
    $f = Join-Path $Tmp 'casse_id_modifier.json'; [System.IO.File]::WriteAllText($f, $FormeBase, $Utf8)
    (Run -Env $EF -Op 'modifier' -Id $FormeId -Fichier $f -Sim $s).Code -eq 1
}
T 'D-A3' 'lister : element dont le nom est ecrit Name : erreur technique' {
    $s = New-SimBase
    $corps = '{"data":[{"id":"X1","Name":"' + $FormeNom + '","active":false,"tags":[{"id":"' + $TagId + '"}]}],"nextCursor":null}'
    $s.Force['GET /workflows?tags=*'] = @{ Statut = 200; Corps = $corps }
    (Run -Env $EF -Op 'lister' -Sim $s).Code -eq 1
}
T 'D-A3' 'lister : tag d un element dont l identifiant est ecrit Id : erreur technique' {
    $s = New-SimBase
    $corps = '{"data":[{"id":"X1","name":"' + $FormeNom + '","active":false,"tags":[{"Id":"' + $TagId + '"}]}],"nextCursor":null}'
    $s.Force['GET /workflows?tags=*'] = @{ Statut = 200; Corps = $corps }
    (Run -Env $EF -Op 'lister' -Sim $s).Code -eq 1
}
T 'D-A3' 'execution : workflowId de l execution -> WorkflowId : erreur technique' {
    $s = New-SimBase; $s.Force['GET /executions/*'] = @{ Statut = 200; Corps = '{"id":"Ex000001","WorkflowId":"ConducteurV042","data":null}' }
    (Run -Env $EF -Op 'execution' -Id 'Ex000001' -Sim $s).Code -eq 1
}
T 'D-A3' 'executions : workflowId d un element -> WorkflowId : erreur technique' {
    $s = New-SimBase; $s.Force['GET /executions?workflowId=*'] = @{ Statut = 200; Corps = '{"data":[{"id":"1","WorkflowId":"ConducteurV042","status":"success"}],"nextCursor":null}' }
    (Run -Env $EF -Op 'executions' -Id 'ConducteurV042' -Sim $s).Code -eq 1
}
T 'D-A3' 'lire : etat dont le champ pinData est ecrit PinData : erreur technique, rien n est affiche' {
    $m = Mut $FormeBase '"connections":{}' '"connections":{},"PinData":{"k":[{"json":{"h":"secret"}}]}'
    $s = New-SimBase; Add-SimWf $s $FormeId $FormeNom (Get-TagsOk) $false
    $s.Force[('GET /workflows/' + $FormeId)] = @{ Statut = 200; Corps = $m }
    $r = Run -Env $EF -Op 'lire' -Id $FormeId -Sim $s
    ($r.Code -eq 1) -and -not $r.Texte.Contains('secret')
}

# ---- garde statique : plus aucun controle de forme ne lit par Get-N8nProp (valeur deroulee)
T 'D-A2' 'statique : les seules lectures Get-N8nProp restantes ne sont pas des controles de forme (transport, affichage, expurgation)' {
    $lignes = @([System.IO.File]::ReadAllLines((Join-Path $Depot 'outils\n8n_acces_commun.ps1'), $Utf8) | Where-Object { $_ -match 'Get-N8nProp' -and $_ -notmatch '^function Get-N8nProp' })
    $ok = ($lignes.Count -eq 7)
    foreach ($l in $lignes) {
        if ($l -match 'Statut|Corps|Write-N8nLigne|\$exec ') { continue }
        $ok = $false
    }
    $ok
}

# ================================================================== D-113 (N8N-C6) : journalisation des executions exigee ; aucun secret dans les traces vues par les agents
# ---- E17 adapte : creer pose les trois reglages, modifier et publier refusent qu'on les desactive
T 'D-113' 'creer : reglages absents : poses a all / all / true (corps envoye), affiches, journalises' {
    $e = New-EnvTest 'd113a'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Journal') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1' }
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'd113a.json') -Sim $s
    $j = @(Get-Journal $e); $c = ConvertFrom-Json $s.LastBody
    ($r.Code -eq 0) -and ($c.settings.saveDataSuccessExecution -ceq 'all') -and ($c.settings.saveDataErrorExecution -ceq 'all') -and ($c.settings.saveManualExecutions -eq $true) -and ($c.settings.executionOrder -ceq 'v1') -and
        $r.Texte.Contains('saveDataSuccessExecution absent -> all') -and $r.Texte.Contains('saveDataErrorExecution absent -> all') -and $r.Texte.Contains('saveManualExecutions absent -> true') -and
        ($j[0].reglage_force -ceq 'saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions') -and ($j[0].sha256_corps -ceq (Get-N8nSha256 -Texte $s.LastBody))
}
T 'D-113' 'creer : settings absents du fichier : poses aussi' {
    $e = New-EnvTest 'd113b'; $s = New-SimBase
    $w = [ordered]@{ name = ($script:Prefixe + 'Sans settings'); nodes = @((Nd (B 'manualTrigger') 'D')); connections = @{} }
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'd113b.json') -Sim $s
    $c = ConvertFrom-Json $s.LastBody
    ($r.Code -eq 0) -and ($c.settings.saveDataSuccessExecution -ceq 'all') -and ($c.settings.saveDataErrorExecution -ceq 'all') -and ($c.settings.saveManualExecutions -eq $true)
}
T 'D-113' 'creer : ancien reglage none / none / false : remplace par all / all / true, affiche et journalise' {
    $e = New-EnvTest 'd113c'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Ancien') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; saveDataSuccessExecution = 'none'; saveDataErrorExecution = 'none'; saveManualExecutions = $false }
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'd113c.json') -Sim $s
    $j = @(Get-Journal $e); $c = ConvertFrom-Json $s.LastBody
    ($r.Code -eq 0) -and ($c.settings.saveDataSuccessExecution -ceq 'all') -and ($c.settings.saveDataErrorExecution -ceq 'all') -and ($c.settings.saveManualExecutions -eq $true) -and
        $r.Texte.Contains('saveDataSuccessExecution none -> all') -and $r.Texte.Contains('saveManualExecutions false -> true') -and ($j[0].reglage_force -ceq 'saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions')
}
T 'D-113' 'creer : reglages deja a all / all / true : rien n est pose (journal vide)' {
    $e = New-EnvTest 'd113d'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Deja') @((Nd (B 'manualTrigger') 'D')) (With3 @{ executionOrder = 'v1' })
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'd113d.json') -Sim $s
    $j = @(Get-Journal $e)
    ($r.Code -eq 0) -and ($null -eq $j[0].reglage_force) -and -not $r.Texte.Contains('reglage pose')
}
T 'D-113' 'creer : availableInMCP true et reglages absents : les quatre sont traites, journal dans l ordre' {
    $e = New-EnvTest 'd113e'; $s = New-SimBase
    $w = Wf ($script:Prefixe + 'Quatre') @((Nd (B 'manualTrigger') 'D')) @{ executionOrder = 'v1'; availableInMCP = $true }
    $r = Run -Env $e -Op 'creer' -Fichier (Save-Json $w 'd113e.json') -Sim $s
    $j = @(Get-Journal $e); $c = ConvertFrom-Json $s.LastBody
    ($r.Code -eq 0) -and ($c.settings.availableInMCP -eq $false) -and ($j[0].reglage_force -ceq 'availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions')
}
foreach ($cas in @(
        @{ N = 'saveDataSuccessExecution en tableau'; S = '{"executionOrder":"v1","saveDataSuccessExecution":["none"]}' },
        @{ N = 'saveDataErrorExecution en objet'; S = '{"executionOrder":"v1","saveDataErrorExecution":{"a":1}}' },
        @{ N = 'saveManualExecutions en tableau'; S = '{"executionOrder":"v1","saveManualExecutions":[false]}' },
        @{ N = 'saveManualExecutions en chaine'; S = '{"executionOrder":"v1","saveManualExecutions":"false"}' },
        @{ N = 'saveDataSuccessExecution nombre'; S = '{"executionOrder":"v1","saveDataSuccessExecution":0}' }
    )) {
    $cc = $cas
    T 'D-113' ('creer : forme inattendue non reecrite, refus E17, aucune requete : ' + $cc.N) {
        $e = New-EnvTest ('d113f_' + [guid]::NewGuid().ToString('N')); $s = New-SimBase
        $txt = '{"name":"' + $script:Prefixe + 'Forme","nodes":[{"id":"a","name":"D","type":"n8n-nodes-base.manualTrigger","typeVersion":1,"position":[0,0],"parameters":{}}],"connections":{},"settings":' + $cc.S + '}'
        $f = Join-Path $Tmp ('d113f_' + [guid]::NewGuid().ToString('N') + '.json'); [System.IO.File]::WriteAllText($f, $txt, $Utf8)
        $r = Run -Env $e -Op 'creer' -Fichier $f -Sim $s
        ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and ($s.Req.Count -eq 0)
    }
}
foreach ($cas in @(
        @{ N = 'saveDataSuccessExecution none'; O = '"saveDataSuccessExecution":"all"'; V = '"saveDataSuccessExecution":"none"' },
        @{ N = 'saveDataErrorExecution none'; O = '"saveDataErrorExecution":"all"'; V = '"saveDataErrorExecution":"none"' },
        @{ N = 'saveManualExecutions false'; O = '"saveManualExecutions":true'; V = '"saveManualExecutions":false' },
        @{ N = 'saveDataSuccessExecution supprime'; O = '"saveDataSuccessExecution":"all",'; V = '' },
        @{ N = 'saveManualExecutions supprime'; O = ',"saveManualExecutions":true'; V = '' }
    )) {
    $cc = $cas
    foreach ($op in @('modifier', 'publier')) {
        $oo = $op
        T 'D-113' ('' + $oo + ' refuse un workflow qui desactive la journalisation : ' + $cc.N) {
            $m = Mut $FormeBase $cc.O $cc.V
            $r = Run-Forme $oo $m
            ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and ($r.Ecritures -eq 0)
        }
    }
}
foreach ($op in @('modifier', 'publier')) {
    $oo = $op
    T 'D-113' ($oo + ' accepte all / all / true et les autres regles d E17 restent actives (callerPolicy any, availableInMCP true refuses)') {
        $r0 = Run-Forme $oo $FormeBase
        $r1 = Run-Forme $oo (Mut $FormeBase '"executionOrder":"v1"' '"executionOrder":"v1","callerPolicy":"any"')
        $r2 = Run-Forme $oo (Mut $FormeBase '"executionOrder":"v1"' '"executionOrder":"v1","availableInMCP":true')
        ($r0.Code -eq 0) -and ($r1.Code -eq 2) -and $r1.Texte.Contains('E17') -and ($r2.Code -eq 2) -and $r2.Texte.Contains('E17')
    }
}
T 'D-113' 'modifier : le fichier sans settings est refuse (E17) : les reglages ne sont poses qu a creer' {
    $m = Mut $FormeBase ',"settings":{"executionOrder":"v1","saveDataSuccessExecution":"all","saveDataErrorExecution":"all","saveManualExecutions":true}' ''
    $r = Run-Forme 'modifier' $m
    ($r.Code -eq 2) -and $r.Texte.Contains('E17') -and ($r.Ecritures -eq 0)
}
T 'D-113' 'appelant (jeton) : publier avec journalisation desactivee : refus E17 ; all / all / true : accepte' {
    $r1 = Run-FormeApp 'publier' { param($w) $w.settings.saveManualExecutions = $false }
    $r2 = Run-FormeApp 'publier' $null
    ($r1.Code -eq 2) -and $r1.Texte.Contains('E17') -and ($r1.Ecritures -eq 0) -and ($r2.Code -eq 0)
}

# ---- expurgation sur des donnees d'execution realistes d'un webhook n8n (resultData.runData, en-tetes du noeud Webhook)
$ExecReel = '{"id":"77","finished":true,"mode":"webhook","retryOf":null,"status":"success","startedAt":"2026-12-02T09:00:00.000Z","stoppedAt":"2026-12-02T09:00:01.500Z","workflowId":"ConducteurV042",' +
    '"data":{"startData":{},"resultData":{"runData":{' +
    '"Webhook campagne":[{"startTime":1764666000000,"executionTime":3,"executionStatus":"success","source":[],"data":{"main":[[{"json":{"headers":{"host":"n8n.exemple.test","user-agent":"curl/8.4.0","accept":"*/*","content-type":"application/json","content-length":"88","x-nils-campagne":"TOKEN-CAMPAGNE-ABC123","authorization":"Bearer TOKEN-BEARER-DEF456","X-Api-Key":"TOKEN-APIKEY-GHI789","X-Custom-Secret":"TOKEN-SECRET-JKL012","X-Auth-Extra":"TOKEN-AUTHEXTRA-STU901","x-forwarded-token":"TOKEN-FWD-WXY567","Cookie":"sid=TOKEN-COOKIE-MNO345"},"params":{},"query":{"mode":"essai"},"body":{"campagne":"CAMP-X","message":"bonjour"},"webhookUrl":"https://n8n.exemple.test/webhook/chemin-long","executionMode":"production"}}]]}}],' +
    '"Garde campagne":[{"startTime":1764666000010,"executionTime":2,"executionStatus":"success","source":[{"previousNode":"Webhook campagne"}],"data":{"main":[[{"json":{"ok":true,"recu":"TOKEN-CAMPAGNE-ABC123","motif":"campagne CAMP-X ouverte"}}]]}}]' +
    '},"lastNodeExecuted":"Garde campagne"},"executionData":{"contextData":{},"nodeExecutionStack":[],"metadata":{},"waitingExecution":{},"waitingExecutionSource":{}}},' +
    '"workflowData":{"id":"ConducteurV042","name":"NILS appelant","active":true,"nodes":[' +
    '{"name":"Webhook campagne","type":"n8n-nodes-base.webhook","typeVersion":2,"position":[0,0],"parameters":{"httpMethod":"POST","path":"chemin-long","authentication":"headerAuth"},"credentials":{"httpHeaderAuth":{"id":"JetonCred0001","name":"NILS Campagne - jeton","value":"TOKEN-CREDVALUE-PQR678"}}},' +
    '{"name":"Appel externe","type":"n8n-nodes-base.httpRequest","typeVersion":4,"position":[200,0],"parameters":{"url":"https://api.openai.com/v1/x","sendHeaders":true,"headerParameters":{"parameters":[{"name":"X-NILS-Campagne","value":"TOKEN-PAIR-ZAB890"},{"name":"Accept","value":"application/json"}]}}}],' +
    '"connections":{},"settings":{"executionOrder":"v1"},"pinData":{"Webhook campagne":[{"json":{"headers":{"x-nils-campagne":"TOKEN-PIN-VWX234"},"body":{"epingle":"DONNEE-EPINGLEE-001"}}}]}}}'
function Run-ExecReel {
    param([string]$Json = $ExecReel, [string]$Id = '77')
    $e = New-EnvTest ('d113x_' + [guid]::NewGuid().ToString('N')); $s = New-SimBase; $s.Ex[$Id] = $Json
    $r = Run -Env $e -Op 'execution' -Id $Id -Sim $s
    $r['Journal'] = [System.IO.File]::ReadAllText((Join-Path $e.Journal 'n8n_acces_journal.jsonl'), $Utf8)
    return $r
}
$SecretsExec = @('TOKEN-CAMPAGNE-ABC123', 'TOKEN-BEARER-DEF456', 'TOKEN-APIKEY-GHI789', 'TOKEN-SECRET-JKL012', 'TOKEN-AUTHEXTRA-STU901', 'TOKEN-FWD-WXY567', 'TOKEN-COOKIE-MNO345', 'TOKEN-CREDVALUE-PQR678', 'TOKEN-PAIR-ZAB890', 'TOKEN-PIN-VWX234', 'DONNEE-EPINGLEE-001')
T 'D-113' 'execution realiste : aucun jeton, en-tete d authentification, valeur de credential ni pinData dans la sortie ni le journal' {
    $r = Run-ExecReel
    $ok = ($r.Code -eq 0)
    foreach ($sec in $SecretsExec) { if ($r.Texte.Contains($sec) -or $r.Journal.Contains($sec)) { $ok = $false; Write-Output ('   fuite : ' + $sec) } }
    $ok -and $r.Texte.Contains($script:Expurge)
}
T 'D-113' 'execution realiste : le reste du diagnostic est conserve (en-tetes banals, corps, noeuds, statuts, ids et noms de credentials)' {
    $r = Run-ExecReel
    $t = $r.Texte
    foreach ($k in @('n8n.exemple.test', 'curl/8.4.0', 'application/json', 'CAMP-X', 'bonjour', 'Webhook campagne', 'Garde campagne', 'executionStatus', 'success', 'JetonCred0001', 'NILS Campagne - jeton', 'lastNodeExecuted', 'campagne CAMP-X ouverte', 'essai')) { if (-not $t.Contains($k)) { Write-Output ('   perdu : ' + $k); return $false } }
    $true
}
T 'D-113' 'execution realiste : la cle de l API (connue du script) n apparait jamais, meme dans un message d erreur d execution' {
    $j = $ExecReel.Replace('"lastNodeExecuted":"Garde campagne"', '"lastNodeExecuted":"Garde campagne","error":{"message":"401 avec ' + $Cle + ' refuse"}')
    $r = Run-ExecReel $j
    ($r.Code -eq 0) -and -not $r.Texte.Contains($Cle) -and -not $r.Journal.Contains($Cle) -and $r.Texte.Contains('<cle>')
}
T 'D-113' 'execution : jeton recopie ailleurs dans les donnees (autre noeud, autre champ) : remplace aussi (valeur apprise de l en-tete)' {
    $r = Run-ExecReel
    -not $r.Texte.Contains('TOKEN-CAMPAGNE-ABC123') -and $r.Texte.Contains('"recu"')
}
T 'D-113' 'execution : en-tete d authentification sous un autre conteneur (requestHeaders), casse variable : expurge' {
    $j = '{"id":"78","workflowId":"ConducteurV042","status":"error","data":{"resultData":{"runData":{"Appel":[{"error":{"requestHeaders":{"AUTHORIZATION":"Bearer TOKEN-REQ-AAA111","X-Token":"TOKEN-REQ-BBB222","Proxy-Authorization":"Basic TOKEN-REQ-CCC333","Accept":"text/plain"},"message":"echec"}}]}}}}'
    $r = Run-ExecReel $j '78'
    ($r.Code -eq 0) -and -not $r.Texte.Contains('TOKEN-REQ-') -and $r.Texte.Contains('text/plain') -and $r.Texte.Contains('echec')
}
T 'D-113' 'execution : en-tete dans une chaine JSON imbriquee, nom contenant token ou key : expurge ; texte libre "x-nils-campagne: valeur" : expurge' {
    $j = '{"id":"79","workflowId":"ConducteurV042","status":"error","brut":"{\"X-Api-Token\":\"TOKEN-IMB-DDD444\",\"a\":1}","message":"requete x-nils-campagne: TOKEN-LIBRE-EEE555 refusee"}'
    $r = Run-ExecReel $j '79'
    ($r.Code -eq 0) -and -not $r.Texte.Contains('TOKEN-IMB-') -and -not $r.Texte.Contains('TOKEN-LIBRE-') -and $r.Texte.Contains('refusee')
}
T 'D-113' 'execution : pinData seul (sans en-tete) a la racine de workflowData : valeur non affichee' {
    $j = '{"id":"80","workflowId":"ConducteurV042","status":"success","workflowData":{"pinData":{"N":[{"json":{"v":"VALEUR-PIN-ZZZ999"}}]},"nodes":[]}}'
    $r = Run-ExecReel $j '80'
    ($r.Code -eq 0) -and -not $r.Texte.Contains('VALEUR-PIN-ZZZ999')
}
T 'D-113' 'executions (liste) : seuls id, statut, dates et mode sont affiches ; aucune donnee ni jeton, meme si la reponse en porte' {
    $e = New-EnvTest 'd113l'; $s = New-SimBase
    $s.Ex['91'] = '{"id":"91","workflowId":"ConducteurV042","status":"success","mode":"webhook","startedAt":"2026-12-02T09:00:00.000Z","stoppedAt":"2026-12-02T09:00:01.000Z","data":{"headers":{"x-nils-campagne":"TOKEN-LISTE-FFF666"}},"headers":{"authorization":"TOKEN-LISTE-GGG777"}}'
    $r = Run -Env $e -Op 'executions' -Id 'ConducteurV042' -Sim $s
    $jr = [System.IO.File]::ReadAllText((Join-Path $e.Journal 'n8n_acces_journal.jsonl'), $Utf8)
    ($r.Code -eq 0) -and $r.Texte.Contains("91`tsuccess`t") -and $r.Texte.Contains('1 execution(s).') -and -not $r.Texte.Contains('TOKEN-LISTE') -and -not $jr.Contains('TOKEN-LISTE')
}
# ---- lire : meme expurgation (en-tetes, paires nom/valeur, valeurs de credentials, pinData)
T 'D-113' 'lire : en-tete du noeud, paire nom/valeur, valeur de credential, jeton recopie dans un code : non affiches ; ids et noms de credentials conserves ; avertissement' {
    $e = New-EnvTest 'd113m'; $s = New-SimBase
    $nodes = @(
        (Nd (B 'httpRequest') 'Appel' @{ url = 'https://api.openai.com/v1/x'; sendHeaders = $true; headerParameters = @{ parameters = @(@{ name = 'X-NILS-Campagne'; value = 'TOKEN-LIRE-HHH111' }, @{ name = 'Accept'; value = 'application/json' }) }; options = @{ headers = @{ 'X-Api-Key' = 'TOKEN-LIRE-III222'; 'Accept-Language' = 'fr' } } } @{ openAiApi = @{ id = 'WSQpdzVhUBRiXYDs'; name = 'OpenAI NILS recette'; value = 'TOKEN-LIRE-JJJ333' } }),
        (Nd (B 'code') 'Code' @{ jsCode = 'const t = "TOKEN-LIRE-HHH111"; return [{ json: { t } }];' })
    )
    Add-SimWf $s 'WfLire000001' ($script:Prefixe + 'lire secrets') (Get-TagsOk) $false $nodes
    $r = Run -Env $e -Op 'lire' -Id 'WfLire000001' -Sim $s
    $t = $r.Texte
    ($r.Code -eq 0) -and -not $t.Contains('TOKEN-LIRE-') -and $t.Contains('AVERTISSEMENT') -and $t.Contains('WSQpdzVhUBRiXYDs') -and $t.Contains('OpenAI NILS recette') -and $t.Contains('application/json') -and $t.Contains('Accept-Language') -and $t.Contains('"fr"') -and $t.Contains('api.openai.com')
}
T 'D-113' 'lire : un workflow sans secret reste affiche tel quel, sans avertissement (non-regression)' {
    $e = New-EnvTest 'd113n'; $s = New-SimBase
    Add-SimWf $s 'WfLire000002' ($script:Prefixe + 'lire banal') (Get-TagsOk) $false @((Nd (B 'code') 'C' @{ jsCode = 'return [];' }) , (Nd (B 'httpRequest') 'H' @{ url = 'https://api.openai.com/v1/x'; authentication = 'predefinedCredentialType'; nodeCredentialType = 'openAiApi' } @{ openAiApi = @{ id = 'WSQpdzVhUBRiXYDs'; name = 'OpenAI NILS recette' } }))
    $r = Run -Env $e -Op 'lire' -Id 'WfLire000002' -Sim $s
    $attendu = ConvertTo-Json -InputObject (J $s.Wf['WfLire000002']) -Depth 100
    ($r.Code -eq 0) -and ($r.Texte -ceq $attendu) -and -not $r.Texte.Contains('AVERTISSEMENT')
}
T 'D-113' 'lire : la cle de l API et l URL restent masquees' {
    $e = New-EnvTest 'd113o'; $s = New-SimBase
    Add-SimWf $s 'WfLire000003' ($script:Prefixe + 'lire cle') (Get-TagsOk) $false @((Nd (B 'code') 'C' @{ jsCode = ('// ' + $Cle + ' ' + $UrlBase) }))
    $r = Run -Env $e -Op 'lire' -Id 'WfLire000003' -Sim $s
    ($r.Code -eq 0) -and -not $r.Texte.Contains($Cle) -and -not $r.Texte.Contains($UrlBase)
}

# ================================================================== N7 (SEC-NE-26d) : toutes les cles d'un noeud de l'appelant sont comparees (casse exacte)
foreach ($cle in @('Foo', 'extendsCredential', 'rewireOutputLogTo', 'foo', 'extendsCredentials')) {
    foreach ($nom in @('Garde campagne', 'Garde ok ?', 'Mesurer')) {
        foreach ($op in @('publier', 'modifier')) {
            $kk = $cle; $nn = $nom; $oo = $op
            T 'N7' ('appelant : cle inconnue ' + $kk + ' sur ' + $nn + ' : refus E19 (' + $oo + ')') {
                (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w $nn) -NotePropertyName $kk -NotePropertyValue 'x' -Force } $oo) -ceq 'E19'
            }
        }
    }
}
T 'N7' 'appelant : cle inconnue sur le webhook et sur le noeud executeWorkflow (valeur objet) : refus E19' {
    $a = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParType $w 'n8n-nodes-base.webhook') -NotePropertyName 'rewireOutputLogTo' -NotePropertyValue ([pscustomobject]@{ a = 1 }) -Force }) -ceq 'E19'
    $b = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParType $w 'n8n-nodes-base.executeWorkflow') -NotePropertyName 'extendsCredential' -NotePropertyValue @('x') -Force }) -ceq 'E19'
    $a -and $b
}
T 'N7' 'appelant : cle inconnue de valeur null, vide ou fausse : refus E19 (une cle presente n est pas une cle absente)' {
    $ok = $true
    foreach ($v in @($null, '', $false, 0, @())) {
        $vv = $v
        if ((Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'Foo' -NotePropertyValue $vv -Force }) -cne 'E19') { $ok = $false }
    }
    $ok
}
T 'N7' 'appelant : cle de la reference ecrite avec une autre casse (typeversion) : refus (casse exacte)' {
    $c = Chk-App { param($w) $n = Get-NoeudParNom $w 'Garde campagne'; $v = $n.typeVersion; [void]$n.PSObject.Properties.Remove('typeVersion'); Add-Member -InputObject $n -NotePropertyName 'typeversion' -NotePropertyValue $v }
    $c -cin @('E19', 'E20')
}
T 'N7' 'appelant : cle de la reference retiree du noeud (typeVersion) : refus E19' {
    (Chk-App { param($w) [void](Get-NoeudParNom $w 'Garde campagne').PSObject.Properties.Remove('typeVersion') }) -ceq 'E19'
}
T 'N7' 'appelant : exclusions admises toujours acceptees (id, position, webhookId, notes, notesInFlow, credentials differents, chemin du webhook, code de Parametres)' {
    (Chk-App { param($w)
            foreach ($n in $w.nodes) {
                $n.id = 'autre-id-' + [guid]::NewGuid().ToString('N'); $n.position = @(42, 43)
                Add-Member -InputObject $n -NotePropertyName notes -NotePropertyValue 'note' -Force
                Add-Member -InputObject $n -NotePropertyName notesInFlow -NotePropertyValue $true -Force
                Add-Member -InputObject $n -NotePropertyName webhookId -NotePropertyValue 'W-999' -Force
            }
            (Get-NoeudParType $w 'n8n-nodes-base.webhook').parameters.path = 'autre-chemin-long-9876'
        }) -ceq 'OK'
}
T 'N7' 'appelant : cle inconnue presente a l identique dans la reference : acceptee ; valeur ou casse differente : refus' {
    $ref = {
        $o = (& $RefAppelantTravail) | ConvertFrom-Json
        Add-Member -InputObject (Get-NoeudParNom $o 'Garde campagne') -NotePropertyName 'Foo' -NotePropertyValue 1 -Force
        ConvertTo-Json -InputObject $o -Depth 100
    }
    $a = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'Foo' -NotePropertyValue 1 -Force } 'publier' $ref) -ceq 'OK'
    $b = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'Foo' -NotePropertyValue 2 -Force } 'publier' $ref) -ceq 'E19'
    $c = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'foo' -NotePropertyValue 1 -Force } 'publier' $ref) -ceq 'E19'
    $d = (Chk-App $null 'publier' $ref) -ceq 'E19'
    $a -and $b -and $c -and $d
}
foreach ($op in @('publier', 'modifier')) {
    $oo = $op
    T 'N7' ('appelant de bout en bout : cle inconnue extendsCredential : refus E19, aucune ecriture (' + $oo + ')') {
        $r = Run-FormeApp $oo { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'extendsCredential' -NotePropertyValue 'httpHeaderAuth' -Force }
        ($r.Code -eq 2) -and $r.Texte.Contains('E19') -and ($r.Ecritures -eq 0)
    }
}
# N7-a (SEC-NE-26e, N8N-C6b) : le nom de chaque cle est encode dans la signature ; une cle contenant = ou ; ne peut pas imiter d'autres cles.
T 'N7' 'N7-a : signature de noeud injective : une cle "a=1;b" ne reproduit pas les cles consecutives a et b' {
    $c1 = ConvertTo-N8nCanon -V 1
    $c2 = ConvertTo-N8nCanon -V 2
    $na = [pscustomobject]@{ a = 1; b = 2 }
    $nb = New-Object psobject
    Add-Member -InputObject $nb -NotePropertyName ('a=' + $c1 + ';b') -NotePropertyValue 2
    $sa = Get-N8nSignatureNoeud $na
    $sb = Get-N8nSignatureNoeud $nb
    ($sa -cne $sb) -and $sa.Contains('"a"=') -and $sa.Contains('"b"=')
}
T 'N7' 'N7-a : signature : un nom de cle contenant un guillemet ou une barre oblique inverse est encode (aucune ambiguite)' {
    $n1 = New-Object psobject; Add-Member -InputObject $n1 -NotePropertyName 'k";"z' -NotePropertyValue 1
    $n2 = New-Object psobject; Add-Member -InputObject $n2 -NotePropertyName 'k' -NotePropertyValue 1; Add-Member -InputObject $n2 -NotePropertyName 'z' -NotePropertyValue 1
    (Get-N8nSignatureNoeud $n1) -cne (Get-N8nSignatureNoeud $n2)
}
foreach ($op in @('publier', 'modifier')) {
    $oo = $op
    T 'N7' ('N7-a : appelant de bout en bout : une cle imitant deux cles de la reference (Foo=..;Goo) est refusee E19 (' + $oo + ')') {
        $c1 = ConvertTo-N8nCanon -V 1
        $ref = {
            $o = (& $RefAppelantTravail) | ConvertFrom-Json
            $g = Get-NoeudParNom $o 'Garde campagne'
            Add-Member -InputObject $g -NotePropertyName 'Foo' -NotePropertyValue 1 -Force
            Add-Member -InputObject $g -NotePropertyName 'Goo' -NotePropertyValue 2 -Force
            ConvertTo-Json -InputObject $o -Depth 100
        }
        $cle = 'Foo=' + $c1 + ';Goo'
        $a = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'Foo' -NotePropertyValue 1 -Force; Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName 'Goo' -NotePropertyValue 2 -Force } $oo $ref) -ceq 'OK'
        $b = (Chk-App { param($w) Add-Member -InputObject (Get-NoeudParNom $w 'Garde campagne') -NotePropertyName $cle -NotePropertyValue 2 -Force } $oo $ref) -ceq 'E19'
        $a -and $b
    }
}
T 'N7' 'la copie de travail de l appelant : aucune cle de noeud hors des cles connues (la comparaison ne refuse pas le fichier livre)' {
    $w = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\campagnes\workflow_appelant_campagne.json'), $Utf8) | ConvertFrom-Json
    $connues = @($script:CasseNoeud) + @('credentials')
    $ok = $true
    foreach ($n in $w.nodes) { foreach ($p in $n.PSObject.Properties) { if ($connues -cnotcontains $p.Name) { $ok = $false; Write-Output ('   cle inconnue : ' + $n.name + ' / ' + $p.Name) } } }
    $ok
}

# ================================================================== ACCES-C4 : etapes 12 bis (nom, preambule, relecture, retour arriere) et v0.4.1 recree dans le perimetre
# Tout se joue sur le transport simule : le comportement de l'instance n8n (normalisation des reglages, publication) n'est pas prouve ici.
# La variable $Cle est reutilisee par des blocs precedents : la cle fictive de ce bloc est reposee.
$Cle = 'CLE-FICTIVE-n8n-0123456789abcdef-SECRET'
$FichierCandidatV041 = Join-Path $Depot 'engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json'
$NomEnService = $script:Prefixe + 'Appelant de campagne candidat v0.4.1 (inactif, non ex' + [string][char]0x00E9 + 'cut' + [string][char]0x00E9 + ')'
$HorsPerimetre = 'HorsPerim9RK0001'
function New-FichierTravail {
    # Fichier de travail de 12 bis.4 : la reference telle quelle (reglages compris), nom en service, chemin et identifiants reportes, Parametres repris.
    param([string]$Nom = $NomEnService, [string]$Conducteur = 'ConducteurV042', [string]$Tarif = '0.13', [string]$Echeance = 'null', [string]$Ouvertes = '[]')
    $w = [System.IO.File]::ReadAllText((Join-Path $Depot 'preparation\K2\campagnes\workflow_appelant_campagne.json'), $Utf8) | ConvertFrom-Json
    if ($Nom) { $w.name = $Nom }
    foreach ($n in $w.nodes) {
        if ($n.type -eq 'n8n-nodes-base.webhook') { $n.parameters.path = 'chemin-long-de-test-0123456789'; Add-Member -InputObject $n.credentials.httpHeaderAuth -NotePropertyName id -NotePropertyValue 'JetonCred0001' -Force }
        if ($n.type -eq 'n8n-nodes-base.postgres') { Add-Member -InputObject $n.credentials.postgres -NotePropertyName id -NotePropertyValue 'RnVmtAcnLn3TDf0f' -Force }
        if ($n.name -ceq $script:NomParametres) {
            $c = $n.parameters.jsCode.Replace('A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE', $Conducteur).Replace('A_REMPLACER_PAR_ID_TABLE_REGISTRE_CAMPAGNES', 'TableReg0001')
            $c = $c.Replace('tarif_embedding_usd_par_million: null', 'tarif_embedding_usd_par_million: ' + $Tarif).Replace('campagnes_ouvertes: [],', 'campagnes_ouvertes: ' + $Ouvertes + ',').Replace('ouvert_jusqu_au: null,', 'ouvert_jusqu_au: ' + $Echeance + ',')
            $n.parameters.jsCode = $c
        }
    }
    return $w
}
function New-SimEnService {
    # Etat decrit par OPS-01H : appelant publie, conducteur hors perimetre, campagne restee ouverte, echeance passee, saveDataSuccessExecution absent.
    $s = New-SimBase
    $a = New-FichierTravail -Conducteur $HorsPerimetre -Ouvertes "['CAMP-DIALOGUE-KRIS']" -Echeance "'2026-11-30T23:00:00+01:00'"
    Add-SimWf $s 'AppelantId01' $NomEnService (Get-TagsOk) $true @($a.nodes) @{ executionOrder = 'v1'; saveDataErrorExecution = 'all'; saveManualExecutions = $true; availableInMCP = $false; callerPolicy = 'workflowsFromSameOwner' }
    $s.Wf['AppelantId01']['connections'] = $a.connections
    return $s
}
function Get-Echeance { return ("'" + [DateTimeOffset]::UtcNow.AddHours(4).ToString('yyyy-MM-ddTHH:mm:sszzz') + "'") }

T '12bis' 'le fichier de reference porte un nom hors prefixe : modifier est refuse (E9), aucune ecriture' {
    $e = New-EnvTest 'c4a'; $s = New-SimEnService
    $r = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail -Nom '') 'c4a.json') -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('REFUS E9') -and (@(Get-Ecritures $s).Count -eq 0)
}
T '12bis' 'le nom en service (avec accents) ne peut pas etre donne par -Suffixe (E9)' {
    $e = New-EnvTest 'c4b'; $s = New-SimEnService
    $r = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail) 'c4b.json') -Suffixe $NomEnService.Substring($script:Prefixe.Length) -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('REFUS E9') -and (@(Get-Ecritures $s).Count -eq 0)
}
T '12bis' 'sequence complete : depublier, modifier avec le nom en service (E9, E19, C3 acceptes), lire, publier ; nom inchange, trois reglages D-113 presents' {
    $e = New-EnvTest 'c4c'; $s = New-SimEnService
    $r1 = Run -Env $e -Op 'depublier' -Id 'AppelantId01' -Sim $s
    $r2 = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail -Echeance (Get-Echeance)) 'c4c.json') -Sim $s
    $r3 = Run -Env $e -Op 'lire' -Id 'AppelantId01' -Sim $s
    $l = $r3.Texte | ConvertFrom-Json
    $r4 = Run -Env $e -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r1.Code -eq 0) -and ($r2.Code -eq 0) -and ($r3.Code -eq 0) -and ($r4.Code -eq 0) -and ($l.name -ceq $NomEnService) -and ($l.active -eq $false) -and ($l.settings.saveDataSuccessExecution -ceq 'all') -and ($l.settings.saveDataErrorExecution -ceq 'all') -and ($l.settings.saveManualExecutions -eq $true) -and ($l.settings.availableInMCP -eq $false) -and ($s.Wf['AppelantId01'].active -eq $true)
}
T '12bis' 'si l instance ne restitue pas saveDataSuccessExecution apres modifier : publier est refuse (E17), aucune publication' {
    $e = New-EnvTest 'c4d'; $s = New-SimEnService
    [void](Run -Env $e -Op 'depublier' -Id 'AppelantId01' -Sim $s)
    $r2 = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail -Echeance (Get-Echeance)) 'c4d.json') -Sim $s
    $s.Wf['AppelantId01'].settings.PSObject.Properties.Remove('saveDataSuccessExecution')
    $r3 = Run -Env $e -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r2.Code -eq 0) -and ($r3.Code -eq 2) -and $r3.Texte.Contains('REFUS E17') -and ($s.Wf['AppelantId01'].active -eq $false)
}
T '12bis' 'tarif_embedding non repris de l etat en service (null) : refus E18' {
    $e = New-EnvTest 'c4e'; $s = New-SimEnService
    $r = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail -Tarif 'null') 'c4e.json') -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('REFUS E18')
}
T '12bis' 'retour arriere : l ancien etat ne peut pas etre republie par le script, et l ancien conducteur hors perimetre est refuse (E12) ; depublier reste possible' {
    $e = New-EnvTest 'c4f'; $s = New-SimEnService
    $r1 = Run -Env $e -Op 'depublier' -Id 'AppelantId01' -Sim $s
    $r2 = Run -Env $e -Op 'publier' -Id 'AppelantId01' -Sim $s
    $r3 = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail -Conducteur $HorsPerimetre) 'c4f.json') -Sim $s
    ($r1.Code -eq 0) -and ($r2.Code -eq 2) -and ($r3.Code -eq 2) -and $r3.Texte.Contains('REFUS E12') -and ($s.Wf['AppelantId01'].active -eq $false)
}
T 'V041' 'candidat v0.4.1 : empreinte du fichier 715e4388, version de trace et liste de drapeaux attendues par la campagne' {
    $sha = [System.Security.Cryptography.SHA256]::Create(); $h = ([System.BitConverter]::ToString($sha.ComputeHash([System.IO.File]::ReadAllBytes($FichierCandidatV041))) -replace '-', '').ToLower(); $sha.Dispose()
    $t = [System.IO.File]::ReadAllText($FichierCandidatV041, $Utf8)
    ($h -ceq '715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca') -and $t.Contains('nils.conducteur@0.4.1-cand') -and $t.Contains("VERSION_DRAPEAUX = 'nils.v04.drapeaux@3'")
}
T 'V041' 'creer v0.4.1 : accepte (E9 a E20), tag pose, availableInMCP force a false, trois reglages D-113 poses, quatre noeuds admis par E15' {
    $e = New-EnvTest 'c4g'; $s = New-SimBase
    $r = Run -Env $e -Op 'creer' -Fichier $FichierCandidatV041 -Suffixe 'Conducteur v0.4.1' -Sim $s
    $j = @(Get-Journal $e)
    $c = $s.LastBody | ConvertFrom-Json
    ($r.Code -eq 0) -and ($c.name -ceq ($script:Prefixe + 'Conducteur v0.4.1')) -and ($c.settings.availableInMCP -eq $false) -and ($c.settings.saveDataSuccessExecution -ceq 'all') -and ($c.settings.saveDataErrorExecution -ceq 'all') -and ($c.settings.saveManualExecutions -eq $true) -and (@($j[0].e15_admis).Count -eq 4) -and ($s.Wf['NewWf1'].tags[0].id -ceq $TagId)
}
T 'V041' 'creer v0.4.1 sans les deux lignes v0.4.1 de la liste : refus E15, aucune ecriture' {
    $e = New-EnvTest 'c4h'; $s = New-SimBase
    $sans = (@((& $RefCodesTravail) -split "\r?\n" | Where-Object { $_ -notmatch '  v0\.4\.1:' }) -join "`n")
    $r = Run -Env $e -Op 'creer' -Fichier $FichierCandidatV041 -Suffixe 'Conducteur v0.4.1' -Sim $s -RefCodes ({ $sans }.GetNewClosure())
    ($r.Code -eq 2) -and $r.Texte.Contains('REFUS E15') -and (@(Get-Ecritures $s).Count -eq 0)
}
T 'V041' 'creer v0.4.1 sans -Suffixe : refus E9' {
    $e = New-EnvTest 'c4i'; $s = New-SimBase
    $r = Run -Env $e -Op 'creer' -Fichier $FichierCandidatV041 -Sim $s
    ($r.Code -eq 2) -and $r.Texte.Contains('REFUS E9')
}
T 'V041' 'retour arriere par un v0.4.1 recree : conducteur_id regle sur lui, modifier et publier acceptes' {
    $e = New-EnvTest 'c4j'; $s = New-SimEnService
    [void](Run -Env $e -Op 'depublier' -Id 'AppelantId01' -Sim $s)
    $r1 = Run -Env $e -Op 'creer' -Fichier $FichierCandidatV041 -Suffixe 'Conducteur v0.4.1' -Sim $s
    $r2 = Run -Env $e -Op 'modifier' -Id 'AppelantId01' -Fichier (Save-Json (New-FichierTravail -Conducteur 'NewWf1' -Ouvertes "['CAMP-QR-01']" -Echeance (Get-Echeance)) 'c4j.json') -Sim $s
    $r3 = Run -Env $e -Op 'publier' -Id 'AppelantId01' -Sim $s
    ($r1.Code -eq 0) -and ($r2.Code -eq 0) -and ($r3.Code -eq 0)
}
T 'V041' 'CAMP-QR-01-V041 : memes scenarios, passes, profils et enveloppe que CAMP-QR-01 ; nom de campagne present dans campagne_enveloppe de la reference ; v0.4.1 et drapeaux@3' {
    $d = Join-Path $Depot 'preparation\K2\campagnes'
    $a = [System.IO.File]::ReadAllText((Join-Path $d 'CAMP-QR-01.json'), $Utf8) | ConvertFrom-Json
    $b = [System.IO.File]::ReadAllText((Join-Path $d 'CAMP-QR-01-V041.json'), $Utf8) | ConvertFrom-Json
    $ok = $true
    foreach ($k in @('campagne', 'enveloppe', 'niveau', 'version', 'mode', 'enveloppe_usd', 'estimation_usd', 'drapeaux_attendus_par_profil', 'passes', 'scenarios')) {
        if ((ConvertTo-Json -InputObject $a.$k -Depth 10 -Compress) -cne (ConvertTo-Json -InputObject $b.$k -Depth 10 -Compress)) { $ok = $false }
    }
    $p = Read-N8nParametresDuWf (New-FichierTravail)
    $ok -and ($b.candidat_attendu -ceq 'nils.conducteur@0.4.1-cand') -and ($b.drapeaux_version_attendue -ceq 'nils.v04.drapeaux@3') -and ($p['campagne_enveloppe'][[string]$b.campagne] -ceq $b.enveloppe) -and ($p['campagne_enveloppe'].Count -eq 7)
}

# ================================================================== PUB415 (D-126) : publier en HTTP 415
T 'PUB415' 'publier : POST activate porte exactement le corps JSON vide {}' {
    $e = New-EnvTest 'pub415a'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $r = Run -Env $e -Op 'publier' -Id 'AppelantId01' -Sim $s
    $q = @($s.Req | Where-Object { $_.Chemin -ceq '/workflows/AppelantId01/activate' })
    ($r.Code -eq 0) -and ($q.Count -eq 1) -and ($q[0].Corps -is [string]) -and ($q[0].Corps -ceq '{}')
}
T 'PUB415' 'depublier et supprimer : toujours sans corps' {
    $e = New-EnvTest 'pub415b'; $s = New-SimBase
    $a = Run -Env $e -Op 'depublier' -Id 'ConducteurV042' -Sim $s
    $s.Wf['ConducteurV042']['active'] = $false
    $b = Run -Env $e -Op 'supprimer' -Id 'ConducteurV042' -Sim $s
    $q = @($s.Req | Where-Object { $_.Methode -cne 'GET' })
    ($a.Code -eq 0) -and ($b.Code -eq 0) -and ($q.Count -eq 2) -and ($null -eq $q[0].Corps) -and ($null -eq $q[1].Corps)
}
T 'PUB415' 'activer : un corps fourni par un appelant reste refuse, rien ne part' {
    $script:Ctx = @{ NbRequetes = 0 }
    $m = ''
    try { [void](Send-N8n -Action 'activer' -Id 'AppelantId01' -Corps '{"a":1}') } catch { $m = $_.Exception.Message }
    $n = $script:Ctx.NbRequetes
    $script:Ctx = $null
    ($m -ceq 'corps non attendu.') -and ($n -eq 0)
}
T 'PUB415' 'transport reel de PowerShell 5.1 sur 127.0.0.1 : publier emet application/json et {} (un autre type recoit 415)' {
    # Seul test qui utilise le transport reel : ecouteur ephemere sur la boucle locale, cle fictive. La requete activate seule y est envoyee ; le reste est simule.
    $e = New-EnvTest 'pub415d'; $s = New-SimBase
    $app = New-Appelant
    Add-SimWf $s 'AppelantId01' $app.name (Get-TagsOk) $false @($app.nodes) $app.settings @{ connections = $app.connections }
    $ecoute = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, 0)
    $ecoute.Start()
    $ps = [powershell]::Create()
    try {
        $script:Port415 = ([System.Net.IPEndPoint]$ecoute.LocalEndpoint).Port
        [void]$ps.AddScript({
            param($Ecoute)
            $att = $Ecoute.BeginAcceptTcpClient($null, $null)
            if (-not $att.AsyncWaitHandle.WaitOne(15000)) { return }
            $client = $Ecoute.EndAcceptTcpClient($att)
            try {
                $flux = $client.GetStream(); $flux.ReadTimeout = 5000
                $latin = [System.Text.Encoding]::GetEncoding(28591)
                $tampon = New-Object byte[] 4096
                $recu = ''; $suite = $false
                while ($true) {
                    $fin = $recu.IndexOf("`r`n`r`n")
                    if ($fin -ge 0) {
                        $tete = $recu.Substring(0, $fin)
                        $lg = 0
                        if ($tete -match '(?im)^Content-Length:\s*([0-9]+)') { $lg = [int]$Matches[1] }
                        if (($recu.Length - $fin - 4) -ge $lg) { break }
                        if (-not $suite -and $tete -match '(?im)^Expect:\s*100-continue') { $c = $latin.GetBytes("HTTP/1.1 100 Continue`r`n`r`n"); $flux.Write($c, 0, $c.Length); $suite = $true }
                    }
                    $n = $flux.Read($tampon, 0, $tampon.Length)
                    if ($n -le 0) { break }
                    $recu += $latin.GetString($tampon, 0, $n)
                }
                if ($recu -match '(?im)^Content-Type:\s*application/json') { $statut = '200 OK'; $corps = '{"id":"AppelantId01","active":true}' } else { $statut = '415 Unsupported Media Type'; $corps = '{"message":"unsupported media type"}' }
                $rep = $latin.GetBytes('HTTP/1.1 ' + $statut + "`r`nContent-Type: application/json`r`nContent-Length: " + $corps.Length + "`r`nConnection: close`r`n`r`n" + $corps)
                $flux.Write($rep, 0, $rep.Length); $flux.Flush()
                $recu
            } finally { $client.Close() }
        }).AddArgument($ecoute)
        $tache = $ps.BeginInvoke()
        $transport = {
            param($Req)
            if ($Req.Chemin -cne '/workflows/AppelantId01/activate') { return (Invoke-Sim -Req $Req) }
            $local = @{ Methode = $Req.Methode; Url = ('http://127.0.0.1:' + $script:Port415 + '/api/v1' + $Req.Chemin); Corps = $Req.Corps; Entetes = $Req.Entetes }
            return (Invoke-N8nTransportReel -Req $local)
        }
        $script:Sim = $s
        $r = Invoke-N8nAcces -Agent 'HEPHAISTOS' -Operation 'publier' -Id 'AppelantId01' -ModeTest -RacineTest $e.Racine -Transport $transport -EmpreintesRef $RefTravail -AppelantRef $RefAppelantTravail -CodesAdmisRef $RefCodesTravail
        if (-not $tache.AsyncWaitHandle.WaitOne(20000)) { throw 'ecouteur local sans reponse.' }
        $brut = [string](@($ps.EndInvoke($tache)) -join '')
    } finally {
        $ecoute.Stop(); $ps.Dispose()
    }
    $fin = $brut.IndexOf("`r`n`r`n")
    if ($fin -lt 0) { throw 'aucune requete recue sur la boucle locale.' }
    $tete = $brut.Substring(0, $fin); $corpsRecu = $brut.Substring($fin + 4)
    $ct = ''; if ($tete -match '(?im)^Content-Type:\s*([^\r\n]+)') { $ct = $Matches[1].Trim() }
    if ($r.Code -ne 0) { throw ('code ' + $r.Code + ' ; Content-Type emis : [' + $ct + '] ; longueur du corps : ' + $corpsRecu.Length + ' ; ' + $r.Texte) }
    $tete.StartsWith('POST /api/v1/workflows/AppelantId01/activate HTTP/1.1', [System.StringComparison]::Ordinal) -and ($ct -ceq 'application/json; charset=utf-8') -and ($tete -match '(?im)^Content-Length:\s*2\s*$') -and ($corpsRecu -ceq '{}')
}

# ------------------------------------------------------------------ bilan
Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue
$groupes = $script:Resultats | Group-Object { $_.E }
$ordre = @($groupes | Sort-Object { $n = $_.Name; if ($n -match '^E(\d+)(b?)$') { [int]$Matches[1] * 10 + $(if ($Matches[2]) { 1 } else { 0 }) } elseif ($n -match '^C(\d)$') { 10000 + [int]$Matches[1] } elseif ($n -match '^N(\d)$') { 10100 + [int]$Matches[1] } else { 19999 } })
Write-Output ''
Write-Output 'Exigence  Tests  Verts  Rouges'
foreach ($g in $ordre) {
    $v = @($g.Group | Where-Object { $_.Ok }).Count
    Write-Output (('{0,-9} {1,5}  {2,5}  {3,6}' -f $g.Name, $g.Count, $v, ($g.Count - $v)))
}
$tot = $script:Resultats.Count
$verts = @($script:Resultats | Where-Object { $_.Ok }).Count
Write-Output ('TOTAL     {0,5}  {1,5}  {2,6}' -f $tot, $verts, ($tot - $verts))
$exigences = @(1..27 | ForEach-Object { 'E' + $_ }) + @('E4b')
$absentes = @($exigences | Where-Object { $e = $_; -not (@($script:Resultats | Where-Object { $_.E -eq $e }).Count) })
if ($absentes.Count -gt 0) { Write-Output ('Exigences sans test : ' + ($absentes -join ', ')); exit 1 }
if ($tot -ne $verts) { exit 1 }
exit 0
