# tests_hors_ligne_n8n_alpha.ps1 -- tests hors ligne de n8n_alpha.ps1 / n8n_alpha_commun.ps1 (CONTRAT_ALPHA §2.2, §6.1, §6.2).
# 100 % local, aucun reseau, cle et jeton fictifs. PowerShell 5.1. Fichier ASCII.
$ErrorActionPreference = 'Stop'
$dossierOutils = Split-Path -Parent $PSScriptRoot
. (Join-Path $dossierOutils 'n8n_alpha_commun.ps1')

$utf8 = New-Object System.Text.UTF8Encoding($false)
$tiret = [string][char]0x2014
$prefixe = 'NILS ENGINE ' + $tiret + ' '
$cleFictive = 'CLE-FICTIVE-ALPHA-1234567890ABCDEF'
$jetonFictif = 'JETON-FICTIF-ALPHA-9876543210ZYXWVU'
$hotePartageSecret = 'partage-interdit.exemple.invalid'
$urlDediee = 'https://alpha-dediee.exemple.invalid'

$racineTmp = Join-Path ([System.IO.Path]::GetTempPath()) ('n8n_alpha_test_' + [guid]::NewGuid().ToString('N'))
$racineConf = Join-Path $racineTmp 'conf'
$dossierJournal = Join-Path $racineTmp 'journaux'
$dossierWf = Join-Path $racineTmp 'wf'
[void](New-Item -ItemType Directory -Force -Path $racineConf, $dossierJournal, $dossierWf)

$nbTotal = 0
$nbEchecs = 0

function Assert-Test {
    param([string]$Nom, [bool]$Condition, [string]$Detail = '')
    $script:nbTotal++
    if ($Condition) {
        Write-Output ('[OK] ' + $Nom)
    } else {
        $script:nbEchecs++
        Write-Output ('[KO] ' + $Nom + $(if ($Detail) { ' -- ' + $Detail } else { '' }))
    }
}

function Write-JsonFile {
    param([string]$Chemin, $Objet)
    $txt = ConvertTo-Json -InputObject $Objet -Depth 20
    [System.IO.File]::WriteAllText($Chemin, $txt, $utf8)
}

function New-PolitiqueTest {
    param([string]$JournalDir)
    return [ordered]@{
        prefixe                      = $prefixe
        hote_instance_partagee       = $hotePartageSecret
        dossier_journal              = $JournalDir
        entete_jeton_banc            = 'X-NILS-Banc-Jeton'
        chemins_banc                 = [ordered]@{
            conversation = 'nils-engine-banc-conversation'
            refus        = 'nils-engine-banc-refus'
        }
        chemin_chat                  = '/webhook/chat-alpha-001/chat'
        expression_competence_appels = '={{ $json.workflow_id }}'
        hotes_http                   = @('api.openai.com')
        credentials                  = @(
            [ordered]@{ id = 'credEos1';   type = 'postgres';       nom = 'EOS';         role = 'eos';        seulement_noeud = 'postgres' },
            [ordered]@{ id = 'credFz1';    type = 'postgres';       nom = 'FanZone';     role = 'fanzone';    seulement_noeud = 'postgres' },
            [ordered]@{ id = 'credOai1';   type = 'openAiApi';      nom = 'OpenAI';      role = 'openai';     seulement_noeud = '' },
            [ordered]@{ id = 'credBanc1';  type = 'httpHeaderAuth'; nom = 'Jeton banc';  role = 'jeton_banc'; seulement_noeud = 'webhook' },
            [ordered]@{ id = 'credChat1';  type = 'httpBasicAuth';  nom = 'Acces chat';  role = 'acces_chat'; seulement_noeud = '@n8n/n8n-nodes-langchain.chatTrigger' }
        )
    }
}

function New-WfBase {
    param([string]$Nom, [array]$Noeuds, $Settings = $null)
    if ($null -eq $Settings) {
        $Settings = [ordered]@{
            availableInMCP           = $false
            callerPolicy             = 'none'
            saveDataSuccessExecution = 'all'
            saveDataErrorExecution   = 'all'
            saveManualExecutions     = $true
        }
    }
    return [ordered]@{
        name        = $Nom
        nodes       = $Noeuds
        connections = [ordered]@{}
        settings    = $Settings
    }
}

try {
    [System.IO.File]::WriteAllText((Join-Path $racineConf 'cle_api.txt'), $cleFictive, $utf8)
    [System.IO.File]::WriteAllText((Join-Path $racineConf 'jeton_banc.txt'), $jetonFictif, $utf8)
    [System.IO.File]::WriteAllText((Join-Path $racineConf 'url_base.txt'), $urlDediee, $utf8)
    Write-JsonFile -Chemin (Join-Path $racineConf 'politique_n8n_alpha.json') -Objet (New-PolitiqueTest -JournalDir $dossierJournal)

    $etatSim = @{
        Workflows = @(
            @{ id = 'wf1'; name = ($prefixe + 'Passerelle'); active = $true; updatedAt = '2026-12-04T10:00:00Z' },
            @{ id = 'wf2'; name = ($prefixe + 'Calendrier'); active = $true; updatedAt = '2026-12-04T10:00:00Z' }
        )
        StatutSonde = 401
        DerniereReq = $null
        Reqs        = New-Object System.Collections.ArrayList
        ExecBody    = $null
        BancBody    = '{"ok":true,"echo_jeton":"' + $jetonFictif + '","X-NILS-Banc-Jeton":"secret-en-tete-123456"}'
    }

    $transportSim = {
        param($Req)
        $etatSim.DerniereReq = $Req
        [void]$etatSim.Reqs.Add($Req)
        if ($Req.Methode -ceq 'GET' -and $Req.Chemin -ceq '/workflows?limit=250') {
            return @{ Statut = 200; Corps = (ConvertTo-Json -InputObject @{ data = $etatSim.Workflows; nextCursor = $null } -Depth 10 -Compress) }
        }
        if ($Req.Methode -ceq 'GET' -and $Req.Chemin -cmatch '^/workflows/([A-Za-z0-9]+)$') {
            $id = $Matches[1]
            foreach ($w in $etatSim.Workflows) {
                if ($w.id -ceq $id) { return @{ Statut = 200; Corps = (ConvertTo-Json -InputObject $w -Depth 10 -Compress) } }
            }
            return @{ Statut = 404; Corps = '{"message":"not found"}' }
        }
        if ($Req.Methode -ceq 'POST' -and $Req.Chemin -ceq '/workflows') {
            return @{ Statut = 201; Corps = '{"id":"wfNew99","active":false}' }
        }
        if ($Req.Methode -ceq 'GET' -and $Req.Chemin -ceq '/executions/ex99?includeData=true') {
            return @{ Statut = 200; Corps = $etatSim.ExecBody }
        }
        if ($Req.Methode -ceq 'GET' -and $Req.Chemin -ceq '/webhook/chat-alpha-001/chat') {
            return @{ Statut = $etatSim.StatutSonde; Corps = '{"error":"unauthorized"}' }
        }
        if ($Req.Methode -ceq 'POST' -and ($Req.Chemin -ceq '/webhook/nils-engine-banc-conversation' -or $Req.Chemin -ceq '/webhook/nils-engine-banc-refus')) {
            return @{ Statut = 200; Corps = $etatSim.BancBody }
        }
        return @{ Statut = 500; Corps = '{"error":"route inattendue"}' }
    }

    # 1. Garde instance partagee : refus E8, 0 requete, hote partage jamais affiche
    [System.IO.File]::WriteAllText((Join-Path $racineConf 'url_base.txt'), ('https://' + $hotePartageSecret), $utf8)
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'lister' -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T01 instance partagee refusee (E8, 0 req, hote masque)' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and ($r.Texte -match 'REFUS E8') -and (-not $r.Texte.Contains($hotePartageSecret))) $r.Texte
    [System.IO.File]::WriteAllText((Join-Path $racineConf 'url_base.txt'), $urlDediee, $utf8)

    # 2. Workflow etranger present sur l'instance : refus E8, aucune ecriture
    $etatSim.Workflows = @(
        @{ id = 'wf1'; name = ($prefixe + 'Passerelle'); active = $true; updatedAt = '2026-12-04T10:00:00Z' },
        @{ id = 'wfExt'; name = 'Workflow FanZone Prod'; active = $true; updatedAt = '2026-12-04T10:00:00Z' }
    )
    $wfOkPath = Join-Path $dossierWf 'wf_ok.json'
    Write-JsonFile -Chemin $wfOkPath -Objet (New-WfBase -Nom ($prefixe + 'Purge') -Noeuds @(
        [ordered]@{ name = 'Cron'; type = 'n8n-nodes-base.scheduleTrigger'; typeVersion = 1.2; parameters = [ordered]@{} },
        [ordered]@{ name = 'Purger'; type = 'n8n-nodes-base.postgres'; typeVersion = 2.5; parameters = [ordered]@{ query = 'select engine.purger();' }; credentials = [ordered]@{ postgres = [ordered]@{ id = 'credEos1'; name = 'EOS' } } }
    ))
    $etatSim.Reqs.Clear()
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfOkPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    $aFaitPost = (@($etatSim.Reqs | Where-Object { $_.Methode -ceq 'POST' }).Count -gt 0)
    Assert-Test 'T02 workflow etranger refuse E8 sans ecriture' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E8') -and (-not $aFaitPost)) $r.Texte

    # Restaurer instance dediee propre
    $etatSim.Workflows = @(
        @{ id = 'wf1'; name = ($prefixe + 'Passerelle'); active = $true; updatedAt = '2026-12-04T10:00:00Z' },
        @{ id = 'wf2'; name = ($prefixe + 'Calendrier'); active = $true; updatedAt = '2026-12-04T10:00:00Z' }
    )

    # 3. QUALYS et VERIFIER en ecriture refuses (E6, 0 req)
    $r = Invoke-N8nAlpha -Agent 'QUALYS' -Operation 'creer' -Fichier $wfOkPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T03 QUALYS en ecriture refuse (E6, 0 req)' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and ($r.Texte -match 'REFUS E6')) $r.Texte
    $r = Invoke-N8nAlpha -Agent 'VERIFIER' -Operation 'supprimer' -Id 'wf1' -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T04 VERIFIER en ecriture refuse (E6, 0 req)' ($r.Code -eq 2 -and $r.Requetes -eq 0 -and ($r.Texte -match 'REFUS E6')) $r.Texte

    # 4. Operations toujours refusees (credentials, users, variables, tags, delete execution)
    foreach ($opInt in @('credentials', 'users', 'variables', 'tags', 'supprimer_execution')) {
        $r = Invoke-N8nAlpha -Agent 'HEPHAISTOS' -Operation $opInt -ModeTest -RacineTest $racineConf -Transport $transportSim
        Assert-Test ('T05 operation interdite refusee : ' + $opInt) ($r.Code -eq 2 -and $r.Requetes -eq 0 -and ($r.Texte -match 'REFUS E4')) $r.Texte
    }

    # 5. Creation nominale (scheduleTrigger + postgres EOS) par BUILDER
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfOkPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T06 creer nominal Purge (scheduleTrigger + cred EOS)' ($r.Code -eq 0 -and ($r.Texte -match 'cree wfNew99')) $r.Texte

    # 6. E11 + E12 : NILS ENGINE — Appels avec splitInBatches et expression Competence
    $wfAppelsPath = Join-Path $dossierWf 'wf_appels.json'
    Write-JsonFile -Chemin $wfAppelsPath -Objet (New-WfBase -Nom ($prefixe + 'Appels') -Noeuds @(
        [ordered]@{ name = 'Lot'; type = 'n8n-nodes-base.splitInBatches'; typeVersion = 3; parameters = [ordered]@{} },
        [ordered]@{ name = ('Comp' + [string][char]0x00E9 + 'tence'); type = 'n8n-nodes-base.executeWorkflow'; typeVersion = 1.2; parameters = [ordered]@{ workflowId = [ordered]@{ __rl = $true; mode = 'id'; value = "={{ `$('Temps restant').first().json.workflow_id }}" } } }
    ))
    $r = Invoke-N8nAlpha -Agent 'HEPHAISTOS' -Operation 'creer' -Fichier $wfAppelsPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T07 E11/E12 Appels avec splitInBatches et expression Competence admis' ($r.Code -eq 0) $r.Texte

    # E12 refuse hors Appels
    $wfAppelsBadPath = Join-Path $dossierWf 'wf_appels_bad.json'
    Write-JsonFile -Chemin $wfAppelsBadPath -Objet (New-WfBase -Nom ($prefixe + 'Autre') -Noeuds @(
        [ordered]@{ name = ('Comp' + [string][char]0x00E9 + 'tence'); type = 'n8n-nodes-base.executeWorkflow'; typeVersion = 1.2; parameters = [ordered]@{ workflowId = [ordered]@{ __rl = $true; mode = 'id'; value = '={{ $json.workflow_id }}' } } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfAppelsBadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T08 E12 expression executeWorkflow hors Appels refusee' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E12')) $r.Texte

    # 7. E16 : chatTrigger sans authentification refuse ; hors Chat refuse ; n8nUserAuth sur Chat admis
    $wfChatNoAuthPath = Join-Path $dossierWf 'wf_chat_noauth.json'
    Write-JsonFile -Chemin $wfChatNoAuthPath -Objet (New-WfBase -Nom ($prefixe + 'Chat') -Noeuds @(
        [ordered]@{ name = 'Conversation'; type = '@n8n/n8n-nodes-langchain.chatTrigger'; typeVersion = 1.1; parameters = [ordered]@{ public = $true; authentication = 'none' } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfChatNoAuthPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T09 E16 chatTrigger sans authentification refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E16')) $r.Texte

    $wfChatAilleursPath = Join-Path $dossierWf 'wf_chat_ailleurs.json'
    Write-JsonFile -Chemin $wfChatAilleursPath -Objet (New-WfBase -Nom ($prefixe + 'PasChat') -Noeuds @(
        [ordered]@{ name = 'Conversation'; type = '@n8n/n8n-nodes-langchain.chatTrigger'; typeVersion = 1.1; parameters = [ordered]@{ public = $true; authentication = 'n8nUserAuth' } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfChatAilleursPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T10 E16 chatTrigger hors NILS ENGINE — Chat refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E16')) $r.Texte

    $wfChatOkPath = Join-Path $dossierWf 'wf_chat_ok.json'
    Write-JsonFile -Chemin $wfChatOkPath -Objet (New-WfBase -Nom ($prefixe + 'Chat') -Noeuds @(
        [ordered]@{ name = 'Conversation'; type = '@n8n/n8n-nodes-langchain.chatTrigger'; typeVersion = 1.1; parameters = [ordered]@{ public = $true; authentication = 'n8nUserAuth' } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfChatOkPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T11 E16 chatTrigger n8nUserAuth sur Chat admis' ($r.Code -eq 0) $r.Texte

    # 8. E16 : webhook chemin hors liste refuse ; chemin fixe + headerAuth + jeton_banc admis
    $wfWhBadPath = Join-Path $dossierWf 'wf_wh_bad.json'
    Write-JsonFile -Chemin $wfWhBadPath -Objet (New-WfBase -Nom ($prefixe + 'Banc conversation') -Noeuds @(
        [ordered]@{ name = 'Hook'; type = 'n8n-nodes-base.webhook'; typeVersion = 2; parameters = [ordered]@{ path = 'chemin-non-autorise'; authentication = 'headerAuth' }; credentials = [ordered]@{ httpHeaderAuth = [ordered]@{ id = 'credBanc1'; name = 'Jeton banc' } } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfWhBadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T12 E16 webhook chemin hors liste refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E16')) $r.Texte

    $wfWhOkPath = Join-Path $dossierWf 'wf_wh_ok.json'
    Write-JsonFile -Chemin $wfWhOkPath -Objet (New-WfBase -Nom ($prefixe + 'Banc conversation') -Noeuds @(
        [ordered]@{ name = 'Hook'; type = 'n8n-nodes-base.webhook'; typeVersion = 2; parameters = [ordered]@{ path = 'nils-engine-banc-conversation'; authentication = 'headerAuth' }; credentials = [ordered]@{ httpHeaderAuth = [ordered]@{ id = 'credBanc1'; name = 'Jeton banc' } } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfWhOkPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T13 E16 webhook headerAuth chemin fixe admis' ($r.Code -eq 0) $r.Texte

    # 9. E10 : credential hors liste refuse
    $wfCredBadPath = Join-Path $dossierWf 'wf_cred_bad.json'
    Write-JsonFile -Chemin $wfCredBadPath -Objet (New-WfBase -Nom ($prefixe + 'TestCred') -Noeuds @(
        [ordered]@{ name = 'Pg'; type = 'n8n-nodes-base.postgres'; typeVersion = 2.5; parameters = [ordered]@{ query = 'select 1;' }; credentials = [ordered]@{ postgres = [ordered]@{ id = 'credInconnu99'; name = 'Prod' } } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfCredBadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T14 E10 credential hors liste refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E10')) $r.Texte

    # 10. E13 : hote HTTP hors liste refuse ; api.openai.com admis
    $wfHttpBadPath = Join-Path $dossierWf 'wf_http_bad.json'
    Write-JsonFile -Chemin $wfHttpBadPath -Objet (New-WfBase -Nom ($prefixe + 'TestHttp') -Noeuds @(
        [ordered]@{ name = 'Appel'; type = 'n8n-nodes-base.httpRequest'; typeVersion = 4.2; parameters = [ordered]@{ url = 'https://evil.example.com/exfil'; authentication = 'none' } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfHttpBadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T15 E13 hote HTTP hors liste refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E13')) $r.Texte

    $wfHttpOkPath = Join-Path $dossierWf 'wf_http_ok.json'
    Write-JsonFile -Chemin $wfHttpOkPath -Objet (New-WfBase -Nom ($prefixe + 'TestHttpOk') -Noeuds @(
        [ordered]@{ name = 'Appel'; type = 'n8n-nodes-base.httpRequest'; typeVersion = 4.2; parameters = [ordered]@{ url = 'https://api.openai.com/v1/responses'; authentication = 'predefinedCredentialType'; nodeCredentialType = 'openAiApi' }; credentials = [ordered]@{ openAiApi = [ordered]@{ id = 'credOai1'; name = 'OpenAI' } } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfHttpOkPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T16 E13 hote api.openai.com admis' ($r.Code -eq 0) $r.Texte

    # 11. E17 : callerPolicy: any refuse ; availableInMCP: true refuse
    $wfAnyPath = Join-Path $dossierWf 'wf_any.json'
    Write-JsonFile -Chemin $wfAnyPath -Objet (New-WfBase -Nom ($prefixe + 'TestAny') -Noeuds @(
        [ordered]@{ name = 'N'; type = 'n8n-nodes-base.noOp'; typeVersion = 1; parameters = [ordered]@{} }
    ) -Settings ([ordered]@{ availableInMCP = $false; callerPolicy = 'any'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfAnyPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T17 E17 callerPolicy any refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E17')) $r.Texte

    $wfMcpPath = Join-Path $dossierWf 'wf_mcp.json'
    Write-JsonFile -Chemin $wfMcpPath -Objet (New-WfBase -Nom ($prefixe + 'TestMcp') -Noeuds @(
        [ordered]@{ name = 'N'; type = 'n8n-nodes-base.noOp'; typeVersion = 1; parameters = [ordered]@{} }
    ) -Settings ([ordered]@{ availableInMCP = $true; callerPolicy = 'none'; saveDataSuccessExecution = 'all'; saveDataErrorExecution = 'all'; saveManualExecutions = $true }))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfMcpPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T18 E17 availableInMCP true refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E17')) $r.Texte

    # 12. E15 : require( refuse sans admission, admis si empreinte dans CODES_ADMIS_ALPHA.txt
    $codeReq = "const c = require('crypto'); return [{ json: { ok: true } }];"
    $shaReq = Get-N8nAlphaSha256 -Texte $codeReq
    $wfReqPath = Join-Path $dossierWf 'wf_req.json'
    Write-JsonFile -Chemin $wfReqPath -Objet (New-WfBase -Nom ($prefixe + 'Conducteur') -Noeuds @(
        [ordered]@{ name = 'NoeudCrypto'; type = 'n8n-nodes-base.code'; typeVersion = 2; parameters = [ordered]@{ jsCode = $codeReq } }
    ))
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfReqPath -ModeTest -RacineTest $racineConf -Transport $transportSim -CodesAdmisRef { '' }
    Assert-Test 'T19 E15 require( non admis refuse' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E15')) $r.Texte

    $ligneAdm = $shaReq + '  NoeudCrypto  conducteur'
    $r = Invoke-N8nAlpha -Agent 'BUILDER' -Operation 'creer' -Fichier $wfReqPath -ModeTest -RacineTest $racineConf -Transport $transportSim -CodesAdmisRef { $ligneAdm }
    Assert-Test 'T20 E15 require( admis par CODES_ADMIS_ALPHA' ($r.Code -eq 0) $r.Texte

    # 13. Expurgation dans execution : cookie, set-cookie, authorization, jeton banc, cle API
    $cookieVal = 'sessionid=COOKIE_SECRET_99887766'
    $setCookieVal = 'n8n-auth=SETCOOKIE_SECRET_55443322; HttpOnly'
    $authVal = 'Bearer BEARER_SECRET_11223344'
    $jetonExecVal = 'JETON_EXEC_SECRET_66778899'
    $etatSim.ExecBody = ConvertTo-Json -InputObject ([ordered]@{
        id         = 'ex99'
        workflowId = 'wf1'
        status     = 'success'
        data       = [ordered]@{
            headers = [ordered]@{
                'cookie'            = $cookieVal
                'set-cookie'        = $setCookieVal
                'authorization'     = $authVal
                'X-NILS-Banc-Jeton' = $jetonExecVal
                'x-n8n-api-key'     = $cleFictive
            }
            trace   = ('fuite cle=' + $cleFictive + ' cookie=' + $cookieVal + ' jeton=' + $jetonExecVal)
        }
    }) -Depth 10 -Compress
    $r = Invoke-N8nAlpha -Agent 'QUALYS' -Operation 'execution' -Id 'ex99' -ModeTest -RacineTest $racineConf -Transport $transportSim
    $aucuneFuite = ($r.Code -eq 0) `
        -and (-not $r.Texte.Contains('COOKIE_SECRET_99887766')) `
        -and (-not $r.Texte.Contains('SETCOOKIE_SECRET_55443322')) `
        -and (-not $r.Texte.Contains('BEARER_SECRET_11223344')) `
        -and (-not $r.Texte.Contains('JETON_EXEC_SECRET_66778899')) `
        -and (-not $r.Texte.Contains($cleFictive))
    Assert-Test 'T21 expurgation cookie/set-cookie/auth/jeton/cle dans execution' $aucuneFuite $r.Texte

    # 14. sonder_entree : 401 -> OK, 403 -> OK, 200 -> REFUS E16 ; aucun header auth envoye
    $etatSim.StatutSonde = 401
    $r = Invoke-N8nAlpha -Agent 'VERIFIER' -Operation 'sonder_entree' -ModeTest -RacineTest $racineConf -Transport $transportSim
    $sansAuth = (-not $etatSim.DerniereReq.Entetes.ContainsKey('X-N8N-API-KEY')) -and (-not $etatSim.DerniereReq.Entetes.ContainsKey('Authorization')) -and (-not $etatSim.DerniereReq.Entetes.ContainsKey('X-NILS-Banc-Jeton'))
    Assert-Test 'T22 sonder_entree HTTP 401 sans auth -> OK' ($r.Code -eq 0 -and $sansAuth) $r.Texte

    $etatSim.StatutSonde = 403
    $r = Invoke-N8nAlpha -Agent 'QUALYS' -Operation 'sonder_entree' -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T23 sonder_entree HTTP 403 -> OK' ($r.Code -eq 0) $r.Texte

    $etatSim.StatutSonde = 200
    $r = Invoke-N8nAlpha -Agent 'VERIFIER' -Operation 'sonder_entree' -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T24 sonder_entree HTTP 200 -> REFUS E16' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E16')) $r.Texte

    # 15. appeler_banc : conversation (QUALYS), refus (VERIFIER), expurgation du jeton, banc inconnu refuse
    $payloadPath = Join-Path $dossierWf 'payload_banc.json'
    Write-JsonFile -Chemin $payloadPath -Objet ([ordered]@{ message = 'Mon prochain tournoi ?'; conversation = 'conv-alpha-01' })
    $r = Invoke-N8nAlpha -Agent 'QUALYS' -Operation 'appeler_banc' -Banc 'conversation' -Fichier $payloadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    $okBancConv = ($r.Code -eq 0) `
        -and ($etatSim.DerniereReq.Chemin -ceq '/webhook/nils-engine-banc-conversation') `
        -and ($etatSim.DerniereReq.Entetes['X-NILS-Banc-Jeton'] -ceq $jetonFictif) `
        -and (-not $etatSim.DerniereReq.Entetes.ContainsKey('X-N8N-API-KEY')) `
        -and (-not $r.Texte.Contains($jetonFictif)) `
        -and (-not $r.Texte.Contains('secret-en-tete-123456'))
    Assert-Test 'T25 appeler_banc conversation (QUALYS, header jeton, sans cle API, expurge)' $okBancConv $r.Texte

    $r = Invoke-N8nAlpha -Agent 'VERIFIER' -Operation 'appeler_banc' -Banc 'refus' -Fichier $payloadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T26 appeler_banc refus (VERIFIER, chemin fixe)' ($r.Code -eq 0 -and ($etatSim.DerniereReq.Chemin -ceq '/webhook/nils-engine-banc-refus')) $r.Texte

    $r = Invoke-N8nAlpha -Agent 'VERIFIER' -Operation 'appeler_banc' -Banc 'inconnu' -Fichier $payloadPath -ModeTest -RacineTest $racineConf -Transport $transportSim
    Assert-Test 'T27 appeler_banc banc inconnu refuse (E16)' ($r.Code -eq 2 -and ($r.Texte -match 'REFUS E16')) $r.Texte

    # 16. Controle statique du lanceur n8n_alpha.ps1 : syntaxe valide et aucun parametre de test injectable (GUARDIAN)
    $tokens = $null; $parseErrs = $null
    $ast = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $dossierOutils 'n8n_alpha.ps1'), [ref]$tokens, [ref]$parseErrs)
    $srcLanceur = Get-Content -Raw -LiteralPath (Join-Path $dossierOutils 'n8n_alpha.ps1')
    Assert-Test 'T28 n8n_alpha.ps1 syntaxe valide et sans -ModeTest/-SimulateurTest' ($parseErrs.Count -eq 0 -and ($srcLanceur -notmatch 'SimulateurTest|ModeTest|RacineTest')) ("errs=$($parseErrs.Count)")

    Write-Output ('--- BILAN : ' + ($nbTotal - $nbEchecs) + '/' + $nbTotal + ' essais verts ---')
    if ($nbEchecs -gt 0) { exit 1 }
    exit 0
} finally {
    if (Test-Path -LiteralPath $racineTmp) {
        try { Remove-Item -LiteralPath $racineTmp -Recurse -Force } catch { }
    }
}
