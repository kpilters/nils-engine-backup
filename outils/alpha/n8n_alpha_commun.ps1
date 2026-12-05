# n8n_alpha_commun.ps1 -- fonctions de n8n_alpha.ps1 (NILS ENGINE, CONTRAT_ALPHA §2, §2.2, §6.1, §6.2).
# A charger par "dot-sourcing" (. .\n8n_alpha_commun.ps1). PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import.
#
# Regles tenues ici :
#  - Execution prevue depuis C:\NILS\acces\ ; racine du depot constante (C:\NILS\nils-engine) ;
#    secrets lus au chemin constant C:\NILS\restreint\alpha\n8n\ (cle_api.txt, url_base.txt, jeton_banc.txt, politique_n8n_alpha.json) ;
#    journaux dans C:\NILS\journaux\alpha_n8n (ou dossier_journal de la politique, hors depot et hors restreint).
#  - -Agent HEPHAISTOS|QUALYS|BUILDER|VERIFIER obligatoire (declaratif, journalise) :
#    ecriture reservee a HEPHAISTOS et BUILDER ; lecture + appeler_banc + sonder_entree pour QUALYS et VERIFIER.
#  - Liste fermee de 11 operations : lister, lire, creer, modifier, publier, depublier, supprimer, executions, execution, appeler_banc, sonder_entree.
#  - Garde "instance dediee" : hote different de hote_instance_partagee (jamais affiche) ET tout workflow de l'instance commence par "NILS ENGINE <tiret cadratin> ".
#  - Regles E8 (prefixe seul), E10 (5 credentials max), E11 (+ scheduleTrigger, splitInBatches, @n8n/n8n-nodes-langchain.chatTrigger),
#    E12 (expression Competence dans NILS ENGINE — Appels seul), E13 (api.openai.com seul), E15 (CODES_ADMIS_ALPHA.txt sur main),
#    E16 (webhook headerAuth sur 2 chemins fixes ; chat public avec n8nUserAuth/basicAuth sur NILS ENGINE — Chat seul),
#    E17/D-113 (executions enregistrees, MCP coupe, jamais callerPolicy: any).
#  - Expurgation : cle_api, jeton_banc, url_base, hote_instance_partagee, authorization, cookie, set-cookie, en-tete du jeton du banc, secrets usuels.
#  - Toujours refuses : credentials, users, variables, tags, suppression d'executions.

$script:DepotRacine = 'C:\NILS\nils-engine'
$script:Utf8 = New-Object System.Text.UTF8Encoding($false)
$script:Tiret = [string][char]0x2014
$script:Prefixe = 'NILS ENGINE ' + $script:Tiret + ' '
$script:NomWfAppels = $script:Prefixe + 'Appels'
$script:NomWfChat = $script:Prefixe + 'Chat'
$script:NomNoeudCompetence = 'Comp' + [string][char]0x00E9 + 'tence'
$script:Expurge = '[expurg' + [string][char]0x00E9 + ']'

# Chemins constants (hors -ModeTest).
$script:DossierRestreint = 'C:\NILS\restreint'
$script:DossierN8nOfficiel = 'C:\NILS\restreint\alpha\n8n'
$script:NomFichierCle = 'cle_api.txt'
$script:NomFichierUrl = 'url_base.txt'
$script:NomFichierJetonBanc = 'jeton_banc.txt'
$script:NomFichierPolitique = 'politique_n8n_alpha.json'
$script:NomJournal = 'n8n_alpha_journal.jsonl'
$script:NomVerrou = 'n8n_alpha.lock'
$script:ReferenceCodesAdmis = 'engine/alpha/n8n/CODES_ADMIS_ALPHA.txt'
$script:PrefixeCleFictive = 'CLE-FICTIVE-'
$script:PrefixeJetonFictif = 'JETON-FICTIF-'
$script:MotifSuffixe = '^[A-Za-z0-9][A-Za-z0-9 ._()+-]{0,79}\z'
$script:ExprCompetenceCanon = "={{ `$('Temps restant').first().json.workflow_id }}"

# Listes fermees : operations et agents.
$script:Operations = @('lister', 'lire', 'creer', 'modifier', 'publier', 'depublier', 'supprimer', 'executions', 'execution', 'appeler_banc', 'sonder_entree')
$script:OperationsLecture = @('lister', 'lire', 'executions', 'execution', 'appeler_banc', 'sonder_entree')
$script:Agents = @('HEPHAISTOS', 'QUALYS', 'BUILDER', 'VERIFIER')
$script:AgentsLectureSeule = @('QUALYS', 'VERIFIER')
$script:BancsAdmis = @('conversation', 'refus')

# E11 : types de noeuds admis.
$script:PrefixeType = 'n8n-nodes-base.'
$script:TypeChatTrigger = '@n8n/n8n-nodes-langchain.chatTrigger'
$script:TypesAdmisBase = @(
    'executeWorkflowTrigger', 'webhook', 'respondToWebhook', 'code', 'if', 'switch', 'set', 'merge',
    'noOp', 'stickyNote', 'executeWorkflow', 'postgres', 'httpRequest', 'dataTable', 'manualTrigger',
    'scheduleTrigger', 'splitInBatches'
)
$script:TypesAdmisComplets = @($script:TypeChatTrigger)

# E15 : fragments et motifs interdits.
$script:FragmentsInterdits = @('$env', 'process.', 'child_process', 'helpers.httpRequest', '$vars')
$script:MotifRequire = '\brequire\s*\('
$script:MotifsInterdits = @($script:MotifRequire, '\bimport\s*\(', '\bfetch\s*\(', '\beval\s*\(')

# Casse exacte des cles controlees.
$script:CasseWorkflow = @('id', 'name', 'active', 'tags', 'nodes', 'connections', 'settings', 'staticData', 'pinData')
$script:CasseNoeud = @('name', 'type', 'typeVersion', 'parameters', 'credentials', 'disabled', 'onError', 'continueOnFail', 'alwaysOutputData', 'executeOnce', 'retryOnFail', 'maxTries', 'waitBetweenTries', 'id', 'webhookId', 'position', 'notes', 'notesInFlow')
$script:CasseParametres = @('language', 'jsCode', 'mode', 'source', 'workflowId', 'url', 'options', 'authentication', 'nodeCredentialType', 'dataTableId', 'path', 'public')
$script:CasseLocator = @('__rl', 'mode', 'value')
$script:CasseOptions = @('proxy', 'allowUnauthorizedCerts')
$script:CasseCredential = @('id', 'name')
$script:CasseReglages = @('errorWorkflow', 'callerPolicy', 'availableInMCP', 'saveDataSuccessExecution', 'saveDataErrorExecution', 'saveManualExecutions')
$script:CasseReponse = @('id', 'name', 'active', 'tags', 'nodes', 'connections', 'settings', 'staticData', 'pinData', 'data', 'nextCursor', 'updatedAt', 'workflowId', 'status', 'startedAt', 'stoppedAt', 'mode')
$script:CassePolitique = @('prefixe', 'hote_instance_partagee', 'dossier_journal', 'entete_jeton_banc', 'chemins_banc', 'chemin_chat', 'expression_competence_appels', 'hotes_http', 'credentials')

# Table fixe des appels API n8n (credentials, users, variables, tags, DELETE executions absents => toujours refuses).
$script:TableApi = @{
    'lister'     = @{ M = 'GET';    P = '/workflows?limit=250'; Id = $false; Corps = 'n' }
    'lire'       = @{ M = 'GET';    P = '/workflows/{id}'; Id = $true; Corps = 'n' }
    'creer'      = @{ M = 'POST';   P = '/workflows'; Id = $false; Corps = 'o' }
    'modifier'   = @{ M = 'PUT';    P = '/workflows/{id}'; Id = $true; Corps = 'o' }
    'activer'    = @{ M = 'POST';   P = '/workflows/{id}/activate'; Id = $true; Corps = 'n' }
    'desactiver' = @{ M = 'POST';   P = '/workflows/{id}/deactivate'; Id = $true; Corps = 'n' }
    'supprimer'  = @{ M = 'DELETE'; P = '/workflows/{id}'; Id = $true; Corps = 'n' }
    'executions' = @{ M = 'GET';    P = '/executions?workflowId={id}&limit=20'; Id = $true; Corps = 'n' }
    'execution'  = @{ M = 'GET';    P = '/executions/{id}?includeData=true'; Id = $true; Corps = 'n' }
}

$script:Ctx = $null

# ---------------------------------------------------------------- utilitaires

function Get-N8nAlphaProp {
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    if ($Objet -is [System.Collections.IDictionary]) { foreach ($k in $Objet.Keys) { if (([string]$k) -ceq $Nom) { return $Objet[$k] } }; return $null }
    foreach ($p in $Objet.PSObject.Properties) { if ($p.Name -ceq $Nom) { return $p.Value } }
    return $null
}

function Get-N8nAlphaBrut {
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    if ($Objet -is [System.Collections.IDictionary]) { foreach ($k in $Objet.Keys) { if (([string]$k) -ceq $Nom) { return , $Objet[$k] } }; return $null }
    foreach ($p in $Objet.PSObject.Properties) { if ($p.Name -ceq $Nom) { return , $p.Value } }
    return $null
}

function Get-N8nAlphaChaine {
    param($Objet, [string]$Nom)
    $v = Get-N8nAlphaBrut $Objet $Nom
    if ($v -is [string]) { return $v }
    return $null
}

function Test-N8nAlphaObjet {
    param($V)
    return (($null -ne $V) -and ($V -isnot [string]) -and ($V -isnot [System.Array]) -and ($V -isnot [ValueType]) -and (($V -is [System.Collections.IDictionary]) -or ($V -is [System.Management.Automation.PSCustomObject])))
}

function Test-N8nAlphaType {
    param($V, [string]$Type)
    switch ($Type) {
        'chaine'  { return ($V -is [string]) }
        'booleen' { return ($V -is [bool]) }
        'nombre'  { return (($V -is [int]) -or ($V -is [long]) -or ($V -is [double]) -or ($V -is [decimal]) -or ($V -is [single])) }
        'objet'   { return (Test-N8nAlphaObjet $V) }
        'tableau' { return ($V -is [System.Array]) }
    }
    return $false
}

function Test-N8nAlphaProp {
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $false }
    if ($Objet -is [System.Collections.IDictionary]) { foreach ($k in $Objet.Keys) { if (([string]$k) -ceq $Nom) { return $true } }; return $false }
    foreach ($p in $Objet.PSObject.Properties) { if ($p.Name -ceq $Nom) { return $true } }
    return $false
}

function Get-N8nAlphaNoms {
    param($Objet)
    if ($null -eq $Objet) { return @() }
    if ($Objet -is [System.Collections.IDictionary]) { return @($Objet.Keys | ForEach-Object { [string]$_ }) }
    return @($Objet.PSObject.Properties | ForEach-Object { $_.Name })
}

function Get-N8nAlphaListeNoeuds {
    param($Wf)
    $nodes = Get-N8nAlphaBrut $Wf 'nodes'
    if (-not (Test-N8nAlphaType $nodes 'tableau')) { Stop-N8nAlphaRefus 'E20' 'nodes : liste attendue.' }
    return , $nodes
}

function Get-N8nAlphaOptObjet {
    param($Objet, [string]$Nom, [string]$Code, [string]$Message)
    if (-not (Test-N8nAlphaProp $Objet $Nom)) { return $null }
    $v = Get-N8nAlphaBrut $Objet $Nom
    if (-not (Test-N8nAlphaType $v 'objet')) { Stop-N8nAlphaRefus $Code $Message }
    return $v
}

function Assert-N8nAlphaCasse {
    param($Objet, [string[]]$Attendues, [string]$Code, [string]$Contexte)
    if (-not (Test-N8nAlphaObjet $Objet)) { return }
    foreach ($k in (Get-N8nAlphaNoms $Objet)) {
        if ($Attendues -ccontains $k) { continue }
        foreach ($a in $Attendues) {
            if ([string]::Equals($k, $a, [System.StringComparison]::OrdinalIgnoreCase)) {
                $msg = 'casse des cles : ' + $Contexte + ' : la cle ' + $a + ' doit etre ecrite avec cette casse exacte.'
                if ($Code -ceq 'TECH') { Stop-N8nAlphaTech $msg }
                Stop-N8nAlphaRefus $Code $msg
            }
        }
    }
}

function Assert-N8nAlphaCasseNoeud {
    param($N, [string]$Code)
    Assert-N8nAlphaCasse $N $script:CasseNoeud $Code 'noeud'
    $pn = Get-N8nAlphaBrut $N 'parameters'
    if (Test-N8nAlphaType $pn 'objet') {
        Assert-N8nAlphaCasse $pn $script:CasseParametres $Code 'parameters du noeud'
        foreach ($f in @('workflowId', 'dataTableId')) { Assert-N8nAlphaCasse (Get-N8nAlphaBrut $pn $f) $script:CasseLocator $Code ('parameters du noeud : ' + $f) }
        Assert-N8nAlphaCasse (Get-N8nAlphaBrut $pn 'options') $script:CasseOptions $Code 'parameters du noeud : options'
    }
    $cr = Get-N8nAlphaBrut $N 'credentials'
    if (Test-N8nAlphaType $cr 'objet') {
        foreach ($cn in (Get-N8nAlphaNoms $cr)) { Assert-N8nAlphaCasse (Get-N8nAlphaBrut $cr $cn) $script:CasseCredential $Code 'credential du noeud' }
    }
}

function Assert-N8nAlphaCasseContenu {
    param($Wf, [string]$Forcer = '')
    $cw = 'E20'; $cs = 'E17'
    if ($Forcer) { $cw = $Forcer; $cs = $Forcer }
    Assert-N8nAlphaCasse $Wf $script:CasseWorkflow $cw 'workflow'
    $nodes = Get-N8nAlphaBrut $Wf 'nodes'
    if (Test-N8nAlphaType $nodes 'tableau') { foreach ($n in $nodes) { Assert-N8nAlphaCasseNoeud -N $n -Code $cw } }
    Assert-N8nAlphaCasse (Get-N8nAlphaBrut $Wf 'settings') $script:CasseReglages $cs 'settings'
}

function Assert-N8nAlphaCasseReponse {
    param($J, [int]$Niveau = 0)
    if ($Niveau -gt 6) { return }
    if ($J -is [System.Array]) { foreach ($x in $J) { Assert-N8nAlphaCasseReponse $x ($Niveau + 1) }; return }
    if (-not (Test-N8nAlphaObjet $J)) { return }
    Assert-N8nAlphaCasse $J $script:CasseReponse 'TECH' 'reponse de l API'
    foreach ($f in @('data', 'tags')) {
        $v = Get-N8nAlphaBrut $J $f
        if ($v -is [System.Array]) { Assert-N8nAlphaCasseReponse $v ($Niveau + 1) }
    }
}

function Test-N8nAlphaSousDossier {
    param([string]$Chemin, [string]$Dossier)
    $c = [System.IO.Path]::GetFullPath($Chemin).TrimEnd('\') + '\'
    $d = [System.IO.Path]::GetFullPath($Dossier).TrimEnd('\') + '\'
    return $c.StartsWith($d, [System.StringComparison]::OrdinalIgnoreCase)
}

function Get-N8nAlphaSha256 {
    param([string]$Texte)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($script:Utf8.GetBytes($Texte)) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower())
}

function Stop-N8nAlphaRefus {
    param([string]$Code, [string]$Message)
    $e = New-Object System.Exception($Code + ' : ' + $Message)
    $e.Data['n8n_type'] = 'refus'
    $e.Data['n8n_code'] = $Code
    $e.Data['n8n_msg'] = $Message
    throw $e
}

function Stop-N8nAlphaTech {
    param([string]$Message)
    $e = New-Object System.Exception($Message)
    $e.Data['n8n_type'] = 'tech'
    $e.Data['n8n_code'] = 'technique'
    $e.Data['n8n_msg'] = $Message
    throw $e
}

function Hide-N8nAlphaSecrets {
    param([string]$Texte)
    $t = [string]$Texte
    if ($null -ne $script:Ctx) {
        $k = [string]$script:Ctx.Cle
        if ($k.Length -ge 4) { $t = $t.Replace($k, '<cle>') }
        $jb = [string]$script:Ctx.JetonBanc
        if ($jb.Length -ge 4) { $t = $t.Replace($jb, '<jeton>') }
        $b = [string]$script:Ctx.Base
        if ($b.Length -ge 8) { $t = $t.Replace($b, '<url>') }
        $r = [string]$script:Ctx.BaseRacine
        if ($r.Length -ge 8) { $t = $t.Replace($r, '<url>') }
        $hp = [string]$script:Ctx.HotePartage
        if ($hp.Length -ge 4) { $t = [regex]::Replace($t, [regex]::Escape($hp), '<hote-interdit>', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase) }
        $sec = $script:Ctx['Secrets']
        if ($null -ne $sec) {
            foreach ($s in @($sec)) {
                $t = $t.Replace([string]$s, $script:Expurge)
                $js = (ConvertTo-Json -InputObject ([string]$s) -Compress)
                $js = $js.Substring(1, $js.Length - 2)
                if ($js -cne [string]$s) { $t = $t.Replace($js, $script:Expurge) }
            }
        }
    }
    return $t
}

function Hide-N8nAlphaMessageTech {
    param([string]$Texte)
    $t = Hide-N8nAlphaSecrets -Texte $Texte
    $t = [System.Text.RegularExpressions.Regex]::Replace($t, '(?i)https?://\S+', '<url>')
    if ($t.Length -gt 200) { $t = $t.Substring(0, 200) }
    return $t
}

function Write-N8nAlphaLigne {
    param([string]$Texte)
    if ($null -ne $script:Ctx) { [void]$script:Ctx.Sortie.Add((Hide-N8nAlphaSecrets -Texte $Texte)) }
}

# ---------------------------------------------------------------- chemins, secrets, politique

function Resolve-N8nAlphaRacine {
    param([string]$RacineTest, [switch]$ModeTest)
    if (-not $ModeTest) {
        if ($RacineTest) { Stop-N8nAlphaRefus 'E1' 'aucun parametre de chemin hors -ModeTest.' }
        return $script:DossierN8nOfficiel
    }
    if (-not $RacineTest) { Stop-N8nAlphaRefus 'E1' 'en -ModeTest, -RacineTest est obligatoire (dossier de test fictif).' }
    $plein = [System.IO.Path]::GetFullPath($RacineTest)
    if (Test-N8nAlphaSousDossier -Chemin $plein -Dossier $script:DossierRestreint) { Stop-N8nAlphaRefus 'E1' 'en -ModeTest, le dossier restreint officiel est refuse.' }
    if (Test-N8nAlphaSousDossier -Chemin $plein -Dossier $script:DepotRacine) { Stop-N8nAlphaRefus 'E1' 'en -ModeTest, la racine de test doit etre hors du depot.' }
    return $plein
}

function Read-N8nAlphaSecretLigne {
    param([string]$Fichier, [string]$Libelle)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nAlphaTech ('fichier de ' + $Libelle + ' absent.') }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 4096) { Stop-N8nAlphaTech ('fichier de ' + $Libelle + ' trop long.') }
    $t = [System.IO.File]::ReadAllText($Fichier, $script:Utf8).Trim().TrimStart([char]0xFEFF).Trim()
    if ($t.Length -lt 16) { Stop-N8nAlphaTech ($Libelle + ' trop court ou fichier vide.') }
    if ($t -match '\s') { Stop-N8nAlphaTech ('le fichier de ' + $Libelle + ' doit tenir sur une seule ligne, sans espace.') }
    return $t
}

function Read-N8nAlphaUrlBase {
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nAlphaTech 'fichier d URL de base absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 2048) { Stop-N8nAlphaTech 'fichier d URL de base trop long.' }
    $t = [System.IO.File]::ReadAllText($Fichier, $script:Utf8).Trim().TrimStart([char]0xFEFF).Trim().TrimEnd('/')
    if ($t -cnotmatch '^https://[A-Za-z0-9.-]+(:[0-9]{1,5})?(/[A-Za-z0-9._~/-]*)?$') { Stop-N8nAlphaRefus 'E1' 'l URL de base doit etre en https, de la forme https://hote[:port][/chemin] (ASCII).' }
    if ($t -cmatch '(^|/)\.\.?(/|$)' -or $t.Substring(8).Contains('//')) { Stop-N8nAlphaRefus 'E1' 'URL de base invalide.' }
    if ($t.EndsWith('/api/v1', [System.StringComparison]::Ordinal)) { $t = $t.Substring(0, $t.Length - 7) }
    $u = $null
    if (-not [System.Uri]::TryCreate($t, [System.UriKind]::Absolute, [ref]$u)) { Stop-N8nAlphaRefus 'E1' 'URL de base illisible.' }
    return @{ Racine = $t; Api = ($t + '/api/v1'); Hote = $u.Host.ToLowerInvariant() }
}

function Test-N8nAlphaPlaceholder {
    param($S)
    return (($S -is [string]) -and ($S.StartsWith('A_COMPLETER', [System.StringComparison]::Ordinal) -or $S.StartsWith('A_RENSEIGNER', [System.StringComparison]::Ordinal)))
}

function Get-N8nAlphaListePolitique {
    param($O, [string]$Nom)
    $v = Get-N8nAlphaBrut $O $Nom
    if ($null -eq $v) { return , @() }
    if (-not (Test-N8nAlphaType $v 'tableau')) { Stop-N8nAlphaTech ('politique invalide : ' + $Nom + ' doit etre une liste.') }
    return , $v
}

function Get-N8nAlphaChainePolitique {
    param($C, [string]$Nom)
    $v = Get-N8nAlphaBrut $C $Nom
    if ($null -eq $v) { return '' }
    if ($v -isnot [string]) { Stop-N8nAlphaTech ('politique invalide : ' + $Nom + ' doit etre une chaine.') }
    return $v
}

function Read-N8nAlphaPolitique {
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nAlphaTech 'politique absente (installation par Kris requise).' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 262144) { Stop-N8nAlphaTech 'politique trop longue.' }
    try { $o = [System.IO.File]::ReadAllText($Fichier, $script:Utf8) | ConvertFrom-Json } catch { Stop-N8nAlphaTech 'politique illisible (JSON invalide).' }
    if (-not (Test-N8nAlphaObjet $o)) { Stop-N8nAlphaTech 'politique invalide.' }
    Assert-N8nAlphaCasse $o $script:CassePolitique 'TECH' 'politique'

    if ((Get-N8nAlphaChaine $o 'prefixe') -cne $script:Prefixe) { Stop-N8nAlphaTech 'politique invalide : prefixe.' }

    $hotePartage = Get-N8nAlphaChaine $o 'hote_instance_partagee'
    if ($null -eq $hotePartage -or (Test-N8nAlphaPlaceholder $hotePartage) -or $hotePartage -cnotmatch '^[A-Za-z0-9.-]{3,150}$') {
        Stop-N8nAlphaRefus 'E8' 'politique incomplete : hote de l instance partagee a renseigner (garde instance dediee).'
    }
    $hotePartage = $hotePartage.ToLowerInvariant()

    $dj = Get-N8nAlphaChaine $o 'dossier_journal'
    if ($null -eq $dj -or $dj -cnotmatch '^[A-Za-z]:[\\/]') { Stop-N8nAlphaTech 'politique invalide : dossier_journal (chemin absolu attendu).' }
    $djp = [System.IO.Path]::GetFullPath($dj)
    if (Test-N8nAlphaSousDossier -Chemin $djp -Dossier $script:DepotRacine) { Stop-N8nAlphaTech 'politique invalide : le journal ne doit pas etre dans le depot.' }
    if (Test-N8nAlphaSousDossier -Chemin $djp -Dossier $script:DossierRestreint) { Stop-N8nAlphaTech 'politique invalide : le journal ne doit pas etre dans le dossier restreint.' }

    $enteteBanc = Get-N8nAlphaChaine $o 'entete_jeton_banc'
    if ($null -eq $enteteBanc -or $enteteBanc -cnotmatch '^[A-Za-z0-9-]{4,64}$') { Stop-N8nAlphaTech 'politique invalide : entete_jeton_banc.' }

    $cb = Get-N8nAlphaBrut $o 'chemins_banc'
    if (-not (Test-N8nAlphaType $cb 'objet')) { Stop-N8nAlphaTech 'politique invalide : chemins_banc.' }
    Assert-N8nAlphaCasse $cb @('conversation', 'refus') 'TECH' 'politique : chemins_banc'
    $cConv = Get-N8nAlphaChaine $cb 'conversation'
    $cRefus = Get-N8nAlphaChaine $cb 'refus'
    if ($null -eq $cConv -or $cConv -cnotmatch '^[A-Za-z0-9-]{3,80}$') { Stop-N8nAlphaTech 'politique invalide : chemins_banc.conversation.' }
    if ($null -eq $cRefus -or $cRefus -cnotmatch '^[A-Za-z0-9-]{3,80}$') { Stop-N8nAlphaTech 'politique invalide : chemins_banc.refus.' }
    if ($cConv -ceq $cRefus) { Stop-N8nAlphaTech 'politique invalide : chemins_banc identiques.' }
    $cheminsBanc = @{ 'conversation' = $cConv; 'refus' = $cRefus }

    $cheminChat = Get-N8nAlphaChaine $o 'chemin_chat'
    if ($null -eq $cheminChat -or (Test-N8nAlphaPlaceholder $cheminChat) -or $cheminChat -cnotmatch '^/[A-Za-z0-9._~/-]{2,160}$') {
        $cheminChat = $null
    }

    $exprComp = Get-N8nAlphaChaine $o 'expression_competence_appels'
    if ($null -eq $exprComp -or -not $exprComp.StartsWith('=', [System.StringComparison]::Ordinal)) { Stop-N8nAlphaTech 'politique invalide : expression_competence_appels.' }

    # E13 : api.openai.com seul.
    $hotes = @()
    foreach ($h in (Get-N8nAlphaListePolitique $o 'hotes_http')) {
        if ($null -eq $h) { continue }
        if ($h -isnot [string] -or $h -cne 'api.openai.com') { Stop-N8nAlphaTech 'politique invalide : hotes_http ne peut contenir que api.openai.com.' }
        $hotes += $h
    }
    if ($hotes.Count -eq 0) { Stop-N8nAlphaTech 'politique invalide : hotes_http vide.' }

    # E10 : 5 credentials au plus.
    $rawCreds = Get-N8nAlphaListePolitique $o 'credentials'
    if ($rawCreds.Count -gt 5) { Stop-N8nAlphaTech 'politique invalide : 5 credentials au plus (E10).' }
    $creds = @()
    foreach ($c in $rawCreds) {
        if ($null -eq $c) { continue }
        if (-not (Test-N8nAlphaType $c 'objet')) { Stop-N8nAlphaTech 'politique invalide : credential.' }
        Assert-N8nAlphaCasse $c @('id', 'type', 'nom', 'role', 'seulement_noeud') 'TECH' 'politique : credential'
        $id = Get-N8nAlphaChaine $c 'id'; $ty = Get-N8nAlphaChaine $c 'type'
        if (Test-N8nAlphaPlaceholder $id) { continue }
        if ($null -eq $id -or $id -cnotmatch '^[A-Za-z0-9_-]{1,64}$' -or $null -eq $ty -or -not $ty) { Stop-N8nAlphaTech 'politique invalide : credential.' }
        $creds += , @{ Id = $id; Type = $ty; Nom = (Get-N8nAlphaChainePolitique $c 'nom'); Role = (Get-N8nAlphaChainePolitique $c 'role'); SeulementNoeud = (Get-N8nAlphaChainePolitique $c 'seulement_noeud') }
    }
    if ($creds.Count -gt 5) { Stop-N8nAlphaTech 'politique invalide : 5 credentials au plus (E10).' }

    $nbJeton = 0
    foreach ($c in $creds) {
        if ($c.Role -ceq 'jeton_banc') {
            $nbJeton++
            if ($c.Type -cne 'httpHeaderAuth' -or $c.SeulementNoeud -cne 'webhook') {
                Stop-N8nAlphaTech 'politique invalide : jeton_banc doit etre httpHeaderAuth reserve au noeud webhook.'
            }
        } elseif ($c.Type -ceq 'httpHeaderAuth') {
            Stop-N8nAlphaTech 'politique invalide : un credential httpHeaderAuth autre que jeton_banc est interdit.'
        }
    }
    if ($nbJeton -gt 1) { Stop-N8nAlphaTech 'politique invalide : plusieurs entrees jeton_banc.' }

    return @{
        HotePartage                = $hotePartage
        DossierJournal             = $djp
        EnteteJetonBanc            = $enteteBanc
        CheminsBanc                = $cheminsBanc
        CheminChat                 = $cheminChat
        ExpressionCompetenceAppels = $exprComp
        Hotes                      = $hotes
        Credentials                = $creds
    }
}

# ---------------------------------------------------------------- transport et appels

function Invoke-N8nAlphaTransportReel {
    param($Req)
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $p = @{ Uri = $Req.Url; Method = $Req.Methode; Headers = $Req.Entetes; UseBasicParsing = $true; TimeoutSec = 60; MaximumRedirection = 0 }
    if ($null -ne $Req.Corps) { $p['Body'] = $script:Utf8.GetBytes([string]$Req.Corps); $p['ContentType'] = 'application/json; charset=utf-8' }
    try {
        $r = Microsoft.PowerShell.Utility\Invoke-WebRequest @p -Verbose:$false
        return @{ Statut = [int]$r.StatusCode; Corps = $script:Utf8.GetString($r.RawContentStream.ToArray()) }
    } catch {
        $resp = $_.Exception.Response
        if ($null -eq $resp) { throw 'echec de connexion' }
        $texte = ''
        try { $sr = New-Object System.IO.StreamReader($resp.GetResponseStream(), $script:Utf8); $texte = $sr.ReadToEnd(); $sr.Dispose() } catch { $texte = '' }
        return @{ Statut = [int]$resp.StatusCode.value__; Corps = $texte }
    }
}

function Send-N8nAlpha {
    param([string]$Action, [string]$Id, [string]$Corps, [int[]]$Statuts = @(200))
    if (-not $script:TableApi.ContainsKey($Action)) { Stop-N8nAlphaRefus 'E4' 'appel non autorise (liste fermee).' }
    $t = $script:TableApi[$Action]
    $chemin = [string]$t.P
    if ($t.Id) {
        if ($Id -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nAlphaRefus 'E4' 'identifiant invalide (lettres et chiffres, 64 au plus) ; aucune requete.' }
        $chemin = $chemin.Replace('{id}', $Id)
    } elseif ($Id) { Stop-N8nAlphaRefus 'E4' 'identifiant non attendu pour cet appel.' }
    if ($t.Corps -eq 'o' -and [string]::IsNullOrEmpty($Corps)) { Stop-N8nAlphaTech 'corps manquant.' }
    if ($t.Corps -eq 'n' -and -not [string]::IsNullOrEmpty($Corps)) { Stop-N8nAlphaTech 'corps non attendu.' }
    $corpsEnvoye = $null
    if ($t.Corps -eq 'o') {
        $corpsEnvoye = $Corps
        if ($Action -eq 'creer' -or $Action -eq 'modifier') { $script:Ctx.ShaCorps = Get-N8nAlphaSha256 -Texte $Corps }
    }
    if ($Action -ceq 'activer') { $corpsEnvoye = '{}' }
    $script:Ctx.NbRequetes++
    $req = @{ Methode = [string]$t.M; Url = ([string]$script:Ctx.Base + $chemin); Chemin = $chemin; Corps = $corpsEnvoye; Entetes = @{ 'X-N8N-API-KEY' = [string]$script:Ctx.Cle; 'Accept' = 'application/json' } }
    try { $rep = & $script:Ctx.Transport $req } catch { Stop-N8nAlphaTech ('transport en echec : ' + (Hide-N8nAlphaMessageTech -Texte $_.Exception.Message)) }
    if ($null -eq $rep -or $null -eq (Get-N8nAlphaProp $rep 'Statut')) { Stop-N8nAlphaTech 'reponse inattendue du transport.' }
    $statut = [int](Get-N8nAlphaProp $rep 'Statut')
    if ($Statuts -notcontains $statut) { Stop-N8nAlphaTech ('reponse inattendue : statut HTTP ' + $statut + '.') }
    $json = $null
    $txt = [string](Get-N8nAlphaProp $rep 'Corps')
    if ($txt.Trim().Length -gt 0) {
        try { $json = ConvertFrom-Json -InputObject $txt } catch { Stop-N8nAlphaTech 'reponse inattendue : JSON invalide.' }
        Assert-N8nAlphaCasseReponse $json
    }
    return @{ Statut = $statut; Json = $json }
}

function Send-N8nAlphaWebhook {
    param([string]$CheminWebhook, [string]$Corps, [string]$EnteteJeton, [string]$Jeton)
    $chemin = '/webhook/' + $CheminWebhook
    $script:Ctx.NbRequetes++
    $entetes = @{ 'Accept' = 'application/json' }
    $entetes[$EnteteJeton] = $Jeton
    $req = @{ Methode = 'POST'; Url = ([string]$script:Ctx.BaseRacine + $chemin); Chemin = $chemin; Corps = $Corps; Entetes = $entetes }
    try { $rep = & $script:Ctx.Transport $req } catch { Stop-N8nAlphaTech ('transport en echec : ' + (Hide-N8nAlphaMessageTech -Texte $_.Exception.Message)) }
    if ($null -eq $rep -or $null -eq (Get-N8nAlphaProp $rep 'Statut')) { Stop-N8nAlphaTech 'reponse inattendue du transport.' }
    $statut = [int](Get-N8nAlphaProp $rep 'Statut')
    if (@(200, 201) -notcontains $statut) { Stop-N8nAlphaTech ('appel banc en echec : statut HTTP ' + $statut + '.') }
    return @{ Statut = $statut; Corps = [string](Get-N8nAlphaProp $rep 'Corps') }
}

function Send-N8nAlphaSondeChat {
    param([string]$CheminChat)
    $script:Ctx.NbRequetes++
    $req = @{ Methode = 'GET'; Url = ([string]$script:Ctx.BaseRacine + $CheminChat); Chemin = $CheminChat; Corps = $null; Entetes = @{ 'Accept' = 'application/json' } }
    try { $rep = & $script:Ctx.Transport $req } catch { Stop-N8nAlphaTech ('transport en echec : ' + (Hide-N8nAlphaMessageTech -Texte $_.Exception.Message)) }
    if ($null -eq $rep -or $null -eq (Get-N8nAlphaProp $rep 'Statut')) { Stop-N8nAlphaTech 'reponse inattendue du transport.' }
    return @{ Statut = [int](Get-N8nAlphaProp $rep 'Statut'); Corps = [string](Get-N8nAlphaProp $rep 'Corps') }
}

# ---------------------------------------------------------------- garde instance dediee & perimetre (E8)

function Test-N8nAlphaPerimetre {
    # E8 Alpha : prefixe seul (tiret cadratin U+2014), plus de tag.
    param($Wf)
    $nom = Get-N8nAlphaChaine $Wf 'name'
    if ($null -eq $nom) { return $false }
    return $nom.StartsWith($script:Prefixe, [System.StringComparison]::Ordinal)
}

function Assert-N8nAlphaPerimetre {
    param($Wf, [string]$Id)
    if (-not (Test-N8nAlphaPerimetre $Wf)) { Stop-N8nAlphaRefus 'E8' ('workflow ' + $Id + ' hors perimetre (prefixe NILS ENGINE requis).') }
    $script:Ctx.NomWf = [string](Get-N8nAlphaChaine $Wf 'name')
    $script:Ctx.IdWf = $Id
}

function Assert-N8nAlphaInstanceDediee {
    # Garde "instance dediee" : tout workflow de l'instance doit commencer par "NILS ENGINE — ". Sinon refus E8, aucune ecriture.
    if ($script:Ctx.InstanceVerifiee) { return $script:Ctx.ListeWorkflows }
    $r = Send-N8nAlpha -Action 'lister'
    $data = Get-N8nAlphaBrut $r.Json 'data'
    if ($null -eq $data -or $data -isnot [System.Array]) { Stop-N8nAlphaTech 'reponse inattendue : liste de workflows manquante.' }
    if (-not [string]::IsNullOrEmpty([string](Get-N8nAlphaProp $r.Json 'nextCursor'))) {
        Stop-N8nAlphaRefus 'E8' 'instance non verifiable : plus de 250 workflows (liste tronquee).'
    }
    foreach ($w in $data) {
        if (-not (Test-N8nAlphaPerimetre $w)) {
            Stop-N8nAlphaRefus 'E8' 'instance non dediee : un workflow etranger (hors prefixe NILS ENGINE) est present ; refus, aucune ecriture.'
        }
    }
    $script:Ctx.InstanceVerifiee = $true
    $script:Ctx.ListeWorkflows = , $data
    return , $data
}

function Get-N8nAlphaEtat {
    param([string]$Id, [switch]$Tolerer404)
    $sts = @(200)
    if ($Tolerer404) { $sts = @(200, 404) }
    $r = Send-N8nAlpha -Action 'lire' -Id $Id -Statuts $sts
    if ($r.Statut -eq 404) { return $null }
    $w = $r.Json
    if (-not (Test-N8nAlphaObjet $w)) { Stop-N8nAlphaTech 'reponse inattendue : objet attendu.' }
    if ((Get-N8nAlphaChaine $w 'id') -cne $Id) { Stop-N8nAlphaTech 'reponse inattendue : identifiant different.' }
    if ($null -eq (Get-N8nAlphaChaine $w 'name')) { Stop-N8nAlphaTech 'reponse inattendue : nom manquant.' }
    return $w
}

function Test-N8nAlphaIdConforme {
    param([string]$Id)
    if ($Id -cnotmatch '^[A-Za-z0-9]{1,64}$') { return $false }
    if ($script:Ctx.CacheE8.ContainsKey($Id)) { return $script:Ctx.CacheE8[$Id] }
    $w = Get-N8nAlphaEtat -Id $Id -Tolerer404
    $ok = (($null -ne $w) -and (Test-N8nAlphaPerimetre $w))
    $script:Ctx.CacheE8[$Id] = $ok
    return $ok
}

# ---------------------------------------------------------------- codes admis E15 (main)

function Read-N8nAlphaFichierMain {
    param([string]$Chemin)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    $psi.Arguments = '--no-replace-objects -C "' + $script:DepotRacine + '" show refs/heads/main:' + $Chemin
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = $script:Utf8
    foreach ($k in @($psi.EnvironmentVariables.Keys | ForEach-Object { [string]$_ })) {
        if ($k -match '^GIT_') { $psi.EnvironmentVariables.Remove($k) }
    }
    $p = [System.Diagnostics.Process]::Start($psi)
    $tErr = $p.StandardError.ReadToEndAsync()
    $out = $p.StandardOutput.ReadToEnd()
    [void]$tErr.Wait(10000)
    $p.WaitForExit()
    if ($p.ExitCode -ne 0) { return $null }
    return $out
}

function Read-N8nAlphaCodesAdmisMain {
    $t = Read-N8nAlphaFichierMain -Chemin $script:ReferenceCodesAdmis
    if ($null -eq $t) { return '' }
    return $t
}

function ConvertFrom-N8nAlphaCodesAdmis {
    param([string]$Texte)
    $d = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)
    foreach ($l in ($Texte -split "\r?\n")) {
        $t = $l.TrimEnd()
        if (-not $t.Trim()) { continue }
        if ($t.TrimStart().StartsWith('#', [System.StringComparison]::Ordinal)) { continue }
        $m = [regex]::Match($t, '^([0-9a-f]{64})  (.+)  (\S+)$')
        if ($m.Success) {
            $d[$m.Groups[1].Value + '|' + $m.Groups[2].Value] = $m.Groups[3].Value
        }
    }
    return $d
}

function Get-N8nAlphaCodesAdmis {
    if ($null -ne $script:Ctx.CodesAdmis) { return $script:Ctx.CodesAdmis }
    $liste = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)
    try {
        $texte = & $script:Ctx.CodesAdmisRef
        $liste = ConvertFrom-N8nAlphaCodesAdmis -Texte ([string]$texte)
    } catch { $liste = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal) }
    $script:Ctx.CodesAdmis = $liste
    return $liste
}

function Get-N8nAlphaCodeAdmisDuNoeud {
    param($N, $Params, [string]$Court)
    if ($Court -cne 'code') { return $null }
    $code = Get-N8nAlphaBrut $Params 'jsCode'
    if ($code -isnot [string]) { return $null }
    if (-not [regex]::IsMatch($code, $script:MotifRequire, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)) { return $null }
    $lang = Get-N8nAlphaBrut $Params 'language'
    if ((Test-N8nAlphaProp $Params 'language') -and ($lang -isnot [string] -or $lang -cne 'javaScript')) { return $null }
    $liste = Get-N8nAlphaCodesAdmis
    $nom = Get-N8nAlphaChaine $N 'name'
    if ($null -eq $nom) { return $null }
    if (-not $liste.ContainsKey((Get-N8nAlphaSha256 -Texte $code) + '|' + $nom)) { return $null }
    if ($script:Ctx.E15Admis -cnotcontains $nom) { [void]$script:Ctx.E15Admis.Add($nom) }
    return $code
}

function Test-N8nAlphaTexteInterdit {
    param($V, [int]$Profondeur = 0, $CodeAdmis = $null)
    if ($Profondeur -gt 60) { Stop-N8nAlphaRefus 'E15' 'parametre trop profond.' }
    if ($null -eq $V) { return }
    if ($V -is [string]) {
        $admis = (($CodeAdmis -is [string]) -and ($V -ceq $CodeAdmis))
        foreach ($f in $script:FragmentsInterdits) {
            if ($V.IndexOf($f, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { Stop-N8nAlphaRefus 'E15' ('fragment interdit dans un parametre : ' + $f) }
        }
        foreach ($m in $script:MotifsInterdits) {
            if ($admis -and ($m -ceq $script:MotifRequire)) { continue }
            if ([regex]::IsMatch($V, $m, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)) { Stop-N8nAlphaRefus 'E15' ('motif interdit dans un parametre : ' + $m) }
        }
        return
    }
    if ($V -is [System.Array]) { foreach ($x in $V) { Test-N8nAlphaTexteInterdit -V $x -Profondeur ($Profondeur + 1) -CodeAdmis $CodeAdmis }; return }
    if (Test-N8nAlphaObjet $V) { foreach ($n in (Get-N8nAlphaNoms $V)) { Test-N8nAlphaTexteInterdit -V (Get-N8nAlphaBrut $V $n) -Profondeur ($Profondeur + 1) -CodeAdmis $CodeAdmis } }
}

# ---------------------------------------------------------------- controle de contenu (E9 a E17, E20)

function Get-N8nAlphaValeurLocator {
    param($V)
    if ($V -is [string]) { return $V }
    if (-not (Test-N8nAlphaObjet $V)) { return $null }
    return (Get-N8nAlphaChaine $V 'value')
}

function Test-N8nAlphaNoeud {
    param($N, [string]$NomWf, [string]$Operation)
    $pol = $script:Ctx.Pol
    $type = Get-N8nAlphaBrut $N 'type'
    if ($type -isnot [string] -or [string]::IsNullOrEmpty($type)) {
        Stop-N8nAlphaRefus 'E11' 'type de noeud absent ou invalide.'
    }
    $court = ''
    if ($script:TypesAdmisComplets -ccontains $type) {
        $court = $type
    } elseif ($type.StartsWith($script:PrefixeType, [System.StringComparison]::Ordinal)) {
        $court = $type.Substring($script:PrefixeType.Length)
        if ($script:TypesAdmisBase -cnotcontains $court) { Stop-N8nAlphaRefus 'E11' ('type de noeud non admis : ' + $court) }
    } else {
        $aff = $type; if ($aff.Length -gt 60) { $aff = $aff.Substring(0, 60) }
        Stop-N8nAlphaRefus 'E11' ('type de noeud non admis : ' + $aff)
    }

    $params = Get-N8nAlphaOptObjet $N 'parameters' 'E11' 'parameters : objet attendu.'
    $creds = Get-N8nAlphaOptObjet $N 'credentials' 'E10' 'credentials : objet attendu.'

    # E10 : identifiant ET type dans la liste blanche ; restriction seulement_noeud.
    if ($null -ne $creds) {
        foreach ($cn in (Get-N8nAlphaNoms $creds)) {
            $cv = Get-N8nAlphaBrut $creds $cn
            if (-not (Test-N8nAlphaType $cv 'objet')) { Stop-N8nAlphaRefus 'E10' ('credential : objet attendu (type ' + $cn + ').') }
            $cid = Get-N8nAlphaChaine $cv 'id'
            if ($null -eq $cid -or -not $cid) { Stop-N8nAlphaRefus 'E10' ('credential sans identifiant (type ' + $cn + ').') }
            $ent = $null
            foreach ($e in $pol.Credentials) { if (($e.Id -ceq $cid) -and ($e.Type -ceq $cn)) { $ent = $e; break } }
            if ($null -eq $ent) { Stop-N8nAlphaRefus 'E10' ('credential hors liste blanche (identifiant et type) : ' + $cid + ' / ' + $cn) }
            if ($ent.SeulementNoeud -and ($ent.SeulementNoeud -cne $court) -and ($ent.SeulementNoeud -cne $type)) {
                Stop-N8nAlphaRefus 'E10' ('credential ' + $cid + ' admis seulement sur un noeud ' + $ent.SeulementNoeud + '.')
            }
        }
    }

    # E11 : code JS seulement ; merge sans combineBySql ni expression.
    if ($court -ceq 'code') {
        $lang = Get-N8nAlphaBrut $params 'language'
        if ((Test-N8nAlphaProp $params 'language') -and ($lang -isnot [string] -or $lang -cne 'javaScript')) { Stop-N8nAlphaRefus 'E11' 'noeud code : JavaScript seulement.' }
    }
    if ($court -ceq 'merge') {
        $mmode = Get-N8nAlphaBrut $params 'mode'
        if ((Test-N8nAlphaProp $params 'mode') -and ($mmode -isnot [string] -or $mmode.StartsWith('=', [System.StringComparison]::Ordinal) -or $mmode.IndexOf('combineBySql', [System.StringComparison]::OrdinalIgnoreCase) -ge 0)) {
            Stop-N8nAlphaRefus 'E11' 'noeud merge : mode combineBySql ou expression refuses.'
        }
    }

    # E15 : textes interdits (sauf require( dans un code admis par CODES_ADMIS_ALPHA.txt sur main).
    $codeAdmis = Get-N8nAlphaCodeAdmisDuNoeud -N $N -Params $params -Court $court
    Test-N8nAlphaTexteInterdit -V $params -CodeAdmis $codeAdmis

    # E12 : executeWorkflow.
    if ($court -ceq 'executeWorkflow') {
        $src = Get-N8nAlphaBrut $params 'source'
        if ((Test-N8nAlphaProp $params 'source') -and ($src -isnot [string] -or $src -cne 'database')) { Stop-N8nAlphaRefus 'E12' 'executeWorkflow : source database seulement.' }
        $w = Get-N8nAlphaValeurLocator (Get-N8nAlphaBrut $params 'workflowId')
        if ([string]::IsNullOrEmpty($w)) { Stop-N8nAlphaRefus 'E12' 'executeWorkflow : workflowId absent.' }
        if ($w.StartsWith('=', [System.StringComparison]::Ordinal)) {
            $nomNoeud = Get-N8nAlphaChaine $N 'name'
            $okExpr = ($NomWf -ceq $script:NomWfAppels) -and ($nomNoeud -ceq $script:NomNoeudCompetence) -and (($w -ceq $pol.ExpressionCompetenceAppels) -or ($w -ceq $script:ExprCompetenceCanon))
            if (-not $okExpr) { Stop-N8nAlphaRefus 'E12' 'executeWorkflow : expression autorisee seulement sur le noeud Competence de NILS ENGINE — Appels.' }
        } elseif (-not (Test-N8nAlphaIdConforme -Id $w)) {
            Stop-N8nAlphaRefus 'E12' ('executeWorkflow : cible hors instance dediee : ' + $w)
        }
    }

    # E13 : httpRequest -> api.openai.com seul, https, port par defaut, pas de proxy, pas d'allowUnauthorizedCerts.
    if ($court -ceq 'httpRequest') {
        $url = Get-N8nAlphaBrut $params 'url'
        if ($url -isnot [string] -or [string]::IsNullOrEmpty($url) -or $url.Contains('{{') -or $url.StartsWith('=', [System.StringComparison]::Ordinal)) { Stop-N8nAlphaRefus 'E13' 'httpRequest : url litterale exigee.' }
        $u = $null
        if (-not [System.Uri]::TryCreate($url, [System.UriKind]::Absolute, [ref]$u)) { Stop-N8nAlphaRefus 'E13' 'httpRequest : url invalide.' }
        if ($u.Scheme -ne 'https' -or $u.UserInfo -or -not $u.IsDefaultPort) { Stop-N8nAlphaRefus 'E13' 'httpRequest : https (port par defaut), sans identifiant.' }
        if ($pol.Hotes -cnotcontains $u.Host.ToLowerInvariant()) { Stop-N8nAlphaRefus 'E13' ('httpRequest : hote hors liste blanche : ' + $u.Host) }
        $opts = Get-N8nAlphaOptObjet $params 'options' 'E13' 'httpRequest : options : objet attendu.'
        if ($null -ne $opts) {
            $px = Get-N8nAlphaBrut $opts 'proxy'
            if ($null -ne $px -and -not (($px -is [string]) -and [string]::IsNullOrEmpty($px))) { Stop-N8nAlphaRefus 'E13' 'httpRequest : options.proxy refuse.' }
            $uc = Get-N8nAlphaBrut $opts 'allowUnauthorizedCerts'
            if ($null -ne $uc -and -not (($uc -is [bool]) -and -not $uc)) { Stop-N8nAlphaRefus 'E13' 'httpRequest : allowUnauthorizedCerts refuse.' }
        }
        $auth = Get-N8nAlphaBrut $params 'authentication'
        if ($null -ne $auth -and ($auth -isnot [string] -or $auth -cne 'none')) {
            if ($auth -isnot [string] -or $auth -cne 'predefinedCredentialType') { Stop-N8nAlphaRefus 'E13' 'httpRequest : authentification none ou predefinedCredentialType seulement.' }
            $nct = Get-N8nAlphaBrut $params 'nodeCredentialType'
            if ($nct -isnot [string] -or -not (Test-N8nAlphaType (Get-N8nAlphaBrut $creds $nct) 'objet')) { Stop-N8nAlphaRefus 'E13' 'httpRequest : credential predefini absent du noeud.' }
        }
    }

    # E16 : webhook (creable) -> headerAuth + credential jeton_banc + un des deux chemins fixes.
    if ($court -ceq 'webhook') {
        if ((Get-N8nAlphaChaine $params 'authentication') -cne 'headerAuth') { Stop-N8nAlphaRefus 'E16' 'webhook : authentification headerAuth exigee.' }
        $ch = Get-N8nAlphaBrut $creds 'httpHeaderAuth'
        if (-not (Test-N8nAlphaType $ch 'objet')) { Stop-N8nAlphaRefus 'E16' 'webhook : credential httpHeaderAuth exige.' }
        $cid = Get-N8nAlphaChaine $ch 'id'
        $okJeton = $false
        foreach ($e in $pol.Credentials) { if ($e.Role -ceq 'jeton_banc' -and $e.Id -ceq $cid -and $e.Type -ceq 'httpHeaderAuth') { $okJeton = $true; break } }
        if (-not $okJeton) { Stop-N8nAlphaRefus 'E16' 'webhook : credential jeton_banc requis.' }
        $path = Get-N8nAlphaBrut $params 'path'
        $cheminsPermis = @($pol.CheminsBanc['conversation'], $pol.CheminsBanc['refus'])
        if ($path -isnot [string] -or ($cheminsPermis -cnotcontains $path)) { Stop-N8nAlphaRefus 'E16' 'webhook : chemin hors des deux chemins fixes du banc.' }
    }

    # E16 : chatTrigger -> uniquement sur NILS ENGINE — Chat, et authentification n8nUserAuth ou basicAuth obligatoire (jamais sans auth).
    if ($type -ceq $script:TypeChatTrigger) {
        if ($NomWf -cne $script:NomWfChat) { Stop-N8nAlphaRefus 'E16' 'chatTrigger autorise uniquement dans NILS ENGINE — Chat.' }
        $pub = Get-N8nAlphaBrut $params 'public'
        if ((Test-N8nAlphaProp $params 'public') -and ($pub -isnot [bool])) { Stop-N8nAlphaRefus 'E16' 'chatTrigger : public doit etre un booleen.' }
        $cauth = Get-N8nAlphaChaine $params 'authentication'
        if ($null -eq $cauth -or (@('n8nUserAuth', 'basicAuth') -cnotcontains $cauth)) {
            Stop-N8nAlphaRefus 'E16' 'chatTrigger : authentification n8nUserAuth ou basicAuth obligatoire (jamais sans authentification).'
        }
        if ($cauth -ceq 'basicAuth') {
            $cb = Get-N8nAlphaBrut $creds 'httpBasicAuth'
            if (-not (Test-N8nAlphaType $cb 'objet')) { Stop-N8nAlphaRefus 'E16' 'chatTrigger basicAuth : credential httpBasicAuth requis.' }
        }
    }
}

function Test-N8nAlphaPinData {
    param($Pin)
    if ($null -eq $Pin) { return }
    $pt = ConvertTo-Json -InputObject $Pin -Depth 100 -Compress
    $enteteBanc = [string]$script:Ctx.Pol.EnteteJetonBanc
    if ($pt.IndexOf('jeton', [System.StringComparison]::OrdinalIgnoreCase) -ge 0 -or ($enteteBanc -and $pt.IndexOf($enteteBanc, [System.StringComparison]::OrdinalIgnoreCase) -ge 0)) {
        Stop-N8nAlphaRefus 'E20' 'pinData : jeton ou en-tete du banc interdit.'
    }
}

function Test-N8nAlphaContenu {
    param($Wf, [string]$Operation)
    Assert-N8nAlphaCasseContenu $Wf
    $nomWf = Get-N8nAlphaChaine $Wf 'name'
    if ($null -eq $nomWf -or -not $nomWf.StartsWith($script:Prefixe, [System.StringComparison]::Ordinal)) {
        Stop-N8nAlphaRefus 'E8' 'nom de workflow hors perimetre (prefixe NILS ENGINE requis).'
    }
    $nodes = Get-N8nAlphaListeNoeuds $Wf
    $vus = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    foreach ($n in $nodes) {
        if (-not (Test-N8nAlphaType $n 'objet')) { Stop-N8nAlphaRefus 'E20' 'noeud : objet attendu.' }
        $nm = Get-N8nAlphaChaine $n 'name'
        if ($null -eq $nm -or [string]::IsNullOrEmpty($nm)) { Stop-N8nAlphaRefus 'E20' 'noeud sans nom.' }
        if (-not $vus.Add($nm)) { Stop-N8nAlphaRefus 'E20' 'noms de noeuds non uniques.' }
    }
    [void](Get-N8nAlphaOptObjet $Wf 'connections' 'E20' 'connections : objet attendu.')
    Test-N8nAlphaPinData -Pin (Get-N8nAlphaBrut $Wf 'pinData')
    foreach ($n in $nodes) {
        Test-N8nAlphaNoeud -N $n -NomWf $nomWf -Operation $Operation
    }

    # E17 / D-113 : reglages.
    $s = Get-N8nAlphaOptObjet $Wf 'settings' 'E17' 'settings : objet attendu.'
    $ew = Get-N8nAlphaBrut $s 'errorWorkflow'
    if ($null -ne $ew) {
        if ($ew -isnot [string]) { Stop-N8nAlphaRefus 'E17' 'errorWorkflow : identifiant attendu (chaine).' }
        if ($ew -ne '' -and -not (Test-N8nAlphaIdConforme -Id $ew)) { Stop-N8nAlphaRefus 'E17' 'errorWorkflow : cible hors perimetre.' }
    }
    $cpol = Get-N8nAlphaBrut $s 'callerPolicy'
    if ((Test-N8nAlphaProp $s 'callerPolicy') -and $null -ne $cpol -and $cpol -isnot [string]) { Stop-N8nAlphaRefus 'E17' 'callerPolicy : chaine attendue.' }
    if ($cpol -ceq 'any') { Stop-N8nAlphaRefus 'E17' 'callerPolicy : any interdit.' }
    $mcp = Get-N8nAlphaBrut $s 'availableInMCP'
    if ($null -ne $mcp -and ($mcp -isnot [bool] -or $mcp)) { Stop-N8nAlphaRefus 'E17' 'availableInMCP doit etre absent ou false.' }
    if ((Get-N8nAlphaChaine $s 'saveDataSuccessExecution') -cne 'all') { Stop-N8nAlphaRefus 'E17' 'saveDataSuccessExecution doit valoir all (D-113).' }
    if ((Get-N8nAlphaChaine $s 'saveDataErrorExecution') -cne 'all') { Stop-N8nAlphaRefus 'E17' 'saveDataErrorExecution doit valoir all (D-113).' }
    $sm = Get-N8nAlphaBrut $s 'saveManualExecutions'
    if ($sm -isnot [bool] -or -not $sm) { Stop-N8nAlphaRefus 'E17' 'saveManualExecutions doit valoir true (D-113).' }
}

function New-N8nAlphaCorps {
    param($Brut, [string]$Suffixe)
    if (-not (Test-N8nAlphaObjet $Brut)) { Stop-N8nAlphaRefus 'E9' 'le fichier doit contenir un objet de workflow.' }
    Assert-N8nAlphaCasse $Brut $script:CasseWorkflow 'E9' 'fichier de workflow'
    Test-N8nAlphaPinData -Pin (Get-N8nAlphaBrut $Brut 'pinData')
    $nom = Get-N8nAlphaBrut $Brut 'name'
    if ($Suffixe) { $nom = $script:Prefixe + $Suffixe }
    if ($nom -isnot [string] -or -not $nom.StartsWith($script:Prefixe, [System.StringComparison]::Ordinal)) {
        Stop-N8nAlphaRefus 'E9' 'le nom doit commencer par le prefixe NILS ENGINE (tiret cadratin) ; utiliser -Suffixe.'
    }
    $c = [ordered]@{}
    $c['name'] = $nom
    $c['nodes'] = Get-N8nAlphaBrut $Brut 'nodes'
    $cn = Get-N8nAlphaOptObjet $Brut 'connections' 'E9' 'connections : objet attendu.'
    if ($null -eq $cn) { $cn = New-Object PSObject }
    $c['connections'] = $cn
    $st = Get-N8nAlphaOptObjet $Brut 'settings' 'E9' 'settings : objet attendu.'
    if ($null -eq $st) { $st = New-Object PSObject }
    $c['settings'] = $st
    $sd = Get-N8nAlphaBrut $Brut 'staticData'
    if ($null -ne $sd) {
        if (-not (Test-N8nAlphaType $sd 'objet')) { Stop-N8nAlphaRefus 'E9' 'staticData : objet ou null attendu.' }
        $c['staticData'] = $sd
    }
    return $c
}

function Read-N8nAlphaFichierJson {
    param([string]$Fichier, [string]$Libelle)
    if ([string]::IsNullOrEmpty($Fichier)) { Stop-N8nAlphaRefus 'E9' ('-Fichier est obligatoire pour ' + $Libelle + '.') }
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nAlphaRefus 'E9' ('fichier introuvable : ' + $Libelle + '.') }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 2097152) { Stop-N8nAlphaRefus 'E20' 'fichier de plus de 2 Mo.' }
    $brut = [System.IO.File]::ReadAllText($Fichier, $script:Utf8)
    try { $o = $brut | ConvertFrom-Json } catch { Stop-N8nAlphaRefus 'E9' ($Libelle + ' : JSON invalide.') }
    return @{ Objet = $o; Texte = $brut }
}

function ConvertTo-N8nAlphaJsonCorps {
    param($Corps)
    $t = ConvertTo-Json -InputObject $Corps -Depth 100 -Compress
    if ($script:Utf8.GetByteCount($t) -gt 2097152) { Stop-N8nAlphaRefus 'E20' 'corps de plus de 2 Mo.' }
    return $t
}

# ---------------------------------------------------------------- expurgation (E22 + D-113 + jeton banc)

$script:MotifEnteteSensible = '(?i)(auth|token|key|secret|jeton)'
$script:MotifCleSecrete = '^(?i)(pinData|credentialsData|credentialsDecrypted|password|passwd|secret|client_?secret|api_?key|access_?token|refresh_?token|id_?token|token|jeton)$'

function Get-N8nAlphaMotifEnteteFixe {
    $base = 'x-nils-campagne|authorization|proxy-authorization|x-n8n-api-key|cookie|set-cookie'
    if ($null -ne $script:Ctx -and $null -ne $script:Ctx.Pol -and $script:Ctx.Pol.EnteteJetonBanc) {
        $base = $base + '|' + [regex]::Escape([string]$script:Ctx.Pol.EnteteJetonBanc)
    }
    return ('^(?i)(' + $base + ')$')
}

function Add-N8nAlphaSecretConnu {
    param([string]$Valeur)
    if ($null -eq $script:Ctx -or $null -eq $Valeur -or $Valeur.Length -lt 8) { return }
    $l = $script:Ctx['Secrets']
    if ($null -eq $l) { $l = New-Object System.Collections.ArrayList; $script:Ctx['Secrets'] = $l }
    if (-not $l.Contains($Valeur)) { [void]$l.Add($Valeur) }
}

function Add-N8nAlphaSecretsDe {
    param($V, [int]$Profondeur = 0)
    if ($null -eq $V -or $Profondeur -gt 60) { return }
    if ($V -is [string]) {
        Add-N8nAlphaSecretConnu $V
        $m = [regex]::Match($V, '^\s*(?:bearer|basic|token)\s+(\S+)\s*$', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        if ($m.Success) { Add-N8nAlphaSecretConnu $m.Groups[1].Value }
        return
    }
    if ($V -is [ValueType]) { Add-N8nAlphaSecretConnu ([string]$V); return }
    if ($V -is [System.Array]) { foreach ($x in $V) { Add-N8nAlphaSecretsDe -V $x -Profondeur ($Profondeur + 1) }; return }
    foreach ($n in (Get-N8nAlphaNoms $V)) { Add-N8nAlphaSecretsDe -V (Get-N8nAlphaBrut $V $n) -Profondeur ($Profondeur + 1) }
}

function Hide-N8nAlphaEntetes {
    param($V, [int]$Profondeur = 0, $Etat = $null, [bool]$Entetes = $false, [bool]$Creds = $false)
    if ($Profondeur -gt 200) { Stop-N8nAlphaTech 'reponse trop profonde.' }
    if ($null -eq $Etat) { $Etat = @{ N = 0; Simuler = $false } }
    if ($null -eq $V -or $V -is [string] -or $V -is [ValueType]) { return }
    if ($V -is [System.Array]) { foreach ($x in $V) { Hide-N8nAlphaEntetes -V $x -Profondeur ($Profondeur + 1) -Etat $Etat -Entetes $Entetes -Creds $Creds }; return }
    $motifFixe = Get-N8nAlphaMotifEnteteFixe
    $estDict = ($V -is [System.Collections.IDictionary])
    $paire = $false
    if (-not $Creds) {
        $nm = Get-N8nAlphaChaine $V 'name'
        if ($null -ne $nm -and (Test-N8nAlphaProp $V 'value') -and (($nm -match $motifFixe) -or ($nm -match $script:MotifEnteteSensible))) { $paire = $true }
    }
    foreach ($k in @(Get-N8nAlphaNoms $V)) {
        $val = Get-N8nAlphaBrut $V $k
        $cacher = $false
        if ($Creds) {
            if ($k -cne 'id' -and $k -cne 'name' -and ($null -ne $val) -and (($val -is [string]) -or ($val -is [ValueType]))) { $cacher = $true }
        } elseif ($paire -and $k -ceq 'value') { $cacher = $true }
        elseif (($k -match $motifFixe) -or ($Entetes -and ($k -match $script:MotifEnteteSensible))) { $cacher = $true }
        elseif ($k -match $script:MotifCleSecrete) {
            $vide = ($null -eq $val) -or (($val -is [string]) -and (($val -ceq $script:Expurge) -or ($val -ceq ''))) -or (($val -is [System.Array]) -and ($val.Count -eq 0)) -or ((Test-N8nAlphaObjet $val) -and (@(Get-N8nAlphaNoms $val).Count -eq 0))
            if (-not $vide) { $cacher = $true }
        }
        if ($cacher) {
            $Etat.N = $Etat.N + 1
            if (-not $Etat.Simuler) {
                if ($k -cne 'pinData') { Add-N8nAlphaSecretsDe -V $val }
                if ($estDict) { $V[$k] = $script:Expurge } else { $V.PSObject.Properties[$k].Value = $script:Expurge }
            }
        } else {
            Hide-N8nAlphaEntetes -V $val -Profondeur ($Profondeur + 1) -Etat $Etat -Entetes ($Entetes -or ($k -match '(?i)header')) -Creds ($Creds -or ($k -ceq 'credentials'))
        }
    }
}

function Hide-N8nAlphaEntetesTexte {
    param([string]$Texte, [switch]$Large)
    $r = $script:Expurge
    $alt = 'x-nils-campagne|authorization|proxy-authorization|x-n8n-api-key|cookie|set-cookie'
    if ($null -ne $script:Ctx -and $null -ne $script:Ctx.Pol -and $script:Ctx.Pol.EnteteJetonBanc) {
        $alt = $alt + '|' + [regex]::Escape([string]$script:Ctx.Pol.EnteteJetonBanc)
    }
    $t = [regex]::Replace($Texte, ('(?i)("(?: ' -replace ' ', '') + $alt + ')"\s*:\s*")((?:[^"\\]|\\.)*)(")', ('${1}' + $r + '${3}'))
    $t = [regex]::Replace($t, ('(?i)(\\"(?:' + $alt + ')\\"\s*:\s*\\")((?:(?!\\").)*)(\\")'), ('${1}' + $r + '${3}'))
    if ($Large) {
        $t = [regex]::Replace($t, '(?i)(\\"[^"\\]*(?:auth|token|key|secret|jeton)[^"\\]*\\"\s*:\s*\\")((?:(?!\\").)*)(\\")', ('${1}' + $r + '${3}'))
        $t = [regex]::Replace($t, ('(?i)(\b(?:' + $alt + ')\b\s*[:=]\s*)(?:(?:bearer|basic)\s+)?[^\s"'',;\\}\]]+'), ('${1}' + $r))
    }
    return $t
}

function Format-N8nAlphaAffichageLire {
    param($Etat)
    $aff = New-Object System.Collections.Specialized.OrderedDictionary
    if ($Etat -is [System.Collections.IDictionary] -or $Etat -is [System.Management.Automation.PSCustomObject]) {
        foreach ($nom in (Get-N8nAlphaNoms $Etat)) {
            $v = Get-N8nAlphaBrut $Etat $nom
            if ($nom -ceq 'pinData') {
                $vide = ($null -eq $v) -or (($v -is [System.Array]) -and ($v.Count -eq 0)) -or ((Test-N8nAlphaObjet $v) -and (@(Get-N8nAlphaNoms $v).Count -eq 0))
                if ($vide) { $aff[$nom] = $v } else { $aff[$nom] = $script:Expurge }
            } else { $aff[$nom] = $v }
        }
    } else { $aff = $Etat }
    $txt = ConvertTo-Json -InputObject $aff -Depth 100
    $essai = @{ N = 0; Simuler = $true }
    Hide-N8nAlphaEntetes -V $aff -Etat $essai
    $nbObjet = $essai.N
    if ($nbObjet -gt 0) {
        $copie = ConvertFrom-Json -InputObject $txt
        Hide-N8nAlphaEntetes -V $copie
        $txt = ConvertTo-Json -InputObject $copie -Depth 100
    }
    $exp = Hide-N8nAlphaEntetesTexte -Texte $txt
    if ($nbObjet -gt 0 -or $exp -cne $txt) {
        return ($exp + "`r`n" + 'AVERTISSEMENT : des valeurs sensibles ont ete expurgees hors pinData ; cet affichage ne doit pas etre reutilise pour modifier.')
    }
    return $txt
}

# ---------------------------------------------------------------- operations

function Set-N8nAlphaReglagesJournalisation {
    param($Settings)
    $poses = New-Object System.Collections.ArrayList
    foreach ($def in @(@('saveDataSuccessExecution', 'all'), @('saveDataErrorExecution', 'all'), @('saveManualExecutions', $true))) {
        $nom = [string]$def[0]; $voulu = $def[1]
        $present = Test-N8nAlphaProp $Settings $nom
        $cur = Get-N8nAlphaBrut $Settings $nom
        $typeOk = $(if ($voulu -is [bool]) { $cur -is [bool] } else { $cur -is [string] })
        if ($present -and -not $typeOk) { continue }
        if ($present -and ($cur -ceq $voulu) -and ($cur.GetType() -eq $voulu.GetType())) { continue }
        $avant = $(if ($present) { ([string]$cur).ToLowerInvariant() } else { 'absent' })
        if ($Settings -is [System.Collections.IDictionary]) { $Settings[$nom] = $voulu } else { Add-Member -InputObject $Settings -NotePropertyName $nom -NotePropertyValue $voulu -Force }
        [void]$poses.Add($nom)
        Write-N8nAlphaLigne ('reglage pose a la creation (D-113) : ' + $nom + ' ' + $avant + ' -> ' + ([string]$voulu).ToLowerInvariant() + '.')
    }
    if ($poses.Count -gt 0) { $script:Ctx['ReglageForce'] = ($poses.ToArray() -join ',') }
}

function Invoke-N8nAlphaOperation {
    param([string]$Operation, [string]$Id, [string]$Fichier, [string]$Suffixe, [string]$Banc, [string]$Racine, [switch]$ModeTest)
    $pol = $script:Ctx.Pol

    # Garde "instance dediee" avant toute action.
    $liste = Assert-N8nAlphaInstanceDediee

    if ($Operation -ceq 'lister') {
        $n = 0
        foreach ($w in $liste) {
            $wid = [string](Get-N8nAlphaChaine $w 'id')
            if ($wid -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nAlphaTech 'reponse inattendue : identifiant invalide.' }
            Write-N8nAlphaLigne ($wid + "`t" + [string](Get-N8nAlphaProp $w 'active') + "`t" + [string](Get-N8nAlphaProp $w 'updatedAt') + "`t" + [string](Get-N8nAlphaProp $w 'name'))
            $n++
        }
        Write-N8nAlphaLigne ($n.ToString() + ' workflow(s) sur l instance dediee.')
        return
    }

    if ($Operation -ceq 'sonder_entree') {
        if ([string]::IsNullOrEmpty($pol.CheminChat)) { Stop-N8nAlphaRefus 'E16' 'chemin_chat non renseigne dans la politique.' }
        $rep = Send-N8nAlphaSondeChat -CheminChat $pol.CheminChat
        if ($rep.Statut -eq 401 -or $rep.Statut -eq 403) {
            Write-N8nAlphaLigne ('sonder_entree conforme : acces sans authentification refuse (HTTP ' + $rep.Statut + ').')
            return
        }
        Stop-N8nAlphaRefus 'E16' ('sonder_entree : refus HTTP 401/403 attendu sans authentification, recu HTTP ' + $rep.Statut + '.')
    }

    if ($Operation -ceq 'appeler_banc') {
        if ($script:BancsAdmis -cnotcontains $Banc) { Stop-N8nAlphaRefus 'E16' '-Banc conversation ou refus est obligatoire.' }
        $f = Read-N8nAlphaFichierJson -Fichier $Fichier -Libelle 'appeler_banc'
        $jeton = Read-N8nAlphaSecretLigne -Fichier (Join-Path $Racine $script:NomFichierJetonBanc) -Libelle 'jeton du banc'
        if ($ModeTest -and -not ($jeton.StartsWith($script:PrefixeJetonFictif, [System.StringComparison]::Ordinal) -or $jeton.StartsWith($script:PrefixeCleFictive, [System.StringComparison]::Ordinal))) {
            Stop-N8nAlphaRefus 'E1' 'en -ModeTest, seul un jeton fictif (JETON-FICTIF-...) est admis.'
        }
        $script:Ctx.JetonBanc = $jeton
        $cheminBanc = [string]$pol.CheminsBanc[$Banc]
        $rep = Send-N8nAlphaWebhook -CheminWebhook $cheminBanc -Corps $f.Texte -EnteteJeton $pol.EnteteJetonBanc -Jeton $jeton
        $corpsRep = [string]$rep.Corps
        if ($corpsRep.Trim().Length -gt 0) {
            $parsed = $null
            try { $parsed = ConvertFrom-Json -InputObject $corpsRep } catch { $parsed = $null }
            if ($null -ne $parsed) {
                Hide-N8nAlphaEntetes -V $parsed
                $corpsRep = ConvertTo-Json -InputObject $parsed -Depth 100
            }
            Write-N8nAlphaLigne (Hide-N8nAlphaEntetesTexte -Texte $corpsRep -Large)
        } else {
            Write-N8nAlphaLigne ('appeler_banc ' + $Banc + ' : HTTP ' + $rep.Statut + '.')
        }
        return
    }

    if ($Operation -ceq 'creer') {
        if ($Id) { Stop-N8nAlphaRefus 'E4' 'creer : aucun identifiant a fournir.' }
        $brut = (Read-N8nAlphaFichierJson -Fichier $Fichier -Libelle 'workflow').Objet
        $corps = New-N8nAlphaCorps -Brut $brut -Suffixe $Suffixe
        $stc = $corps['settings']
        Assert-N8nAlphaCasse $stc $script:CasseReglages 'E17' 'settings'
        Set-N8nAlphaReglagesJournalisation -Settings $stc
        Test-N8nAlphaContenu -Wf $corps -Operation 'creer'
        $json = ConvertTo-N8nAlphaJsonCorps -Corps $corps
        $script:Ctx.NomWf = [string]$corps['name']
        $r = Send-N8nAlpha -Action 'creer' -Corps $json -Statuts @(200, 201)
        $nid = Get-N8nAlphaChaine $r.Json 'id'
        if ($null -eq $nid -or $nid -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nAlphaTech 'reponse inattendue : identifiant du workflow cree manquant ou invalide.' }
        $script:Ctx.IdWf = $nid
        Write-N8nAlphaLigne ('cree ' + $nid + ' (inactif).')
        return
    }

    if ($Operation -ceq 'execution') {
        $re = Send-N8nAlpha -Action 'execution' -Id $Id
        $exec = $re.Json
        if (-not (Test-N8nAlphaObjet $exec)) { Stop-N8nAlphaTech 'reponse inattendue : objet attendu.' }
        $wid = Get-N8nAlphaChaine $exec 'workflowId'
        if ($null -eq $wid -or $wid -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nAlphaTech 'reponse inattendue : workflowId manquant.' }
        $script:Ctx.IdWf = $wid
        $w = Get-N8nAlphaEtat -Id $wid -Tolerer404
        if ($null -eq $w) { Stop-N8nAlphaRefus 'E8' ('workflow ' + $wid + ' introuvable ou hors perimetre.') }
        Assert-N8nAlphaPerimetre -Wf $w -Id $wid
        if ((Get-N8nAlphaProp $exec 'data') -is [string]) { $exec.data = 'donnees non affichees : format texte, expurgation impossible (E22)' }
        Hide-N8nAlphaEntetes -V $exec
        $txt = ConvertTo-Json -InputObject $exec -Depth 100
        Write-N8nAlphaLigne (Hide-N8nAlphaEntetesTexte -Texte $txt -Large)
        return
    }

    $etat = Get-N8nAlphaEtat -Id $Id
    Assert-N8nAlphaPerimetre -Wf $etat -Id $Id
    if ($Operation -ceq 'lire') {
        Write-N8nAlphaLigne (Format-N8nAlphaAffichageLire -Etat $etat)
    } elseif ($Operation -ceq 'modifier') {
        $brut = (Read-N8nAlphaFichierJson -Fichier $Fichier -Libelle 'workflow').Objet
        $corps = New-N8nAlphaCorps -Brut $brut -Suffixe $Suffixe
        Test-N8nAlphaContenu -Wf $corps -Operation 'modifier'
        $json = ConvertTo-N8nAlphaJsonCorps -Corps $corps
        $r = Send-N8nAlpha -Action 'modifier' -Id $Id -Corps $json
        if ((Get-N8nAlphaChaine $r.Json 'id') -cne $Id) { Stop-N8nAlphaTech 'reponse inattendue : identifiant different.' }
        Write-N8nAlphaLigne ('modifie ' + $Id + '.')
    } elseif ($Operation -ceq 'publier') {
        Test-N8nAlphaContenu -Wf $etat -Operation 'publier'
        $r = Send-N8nAlpha -Action 'activer' -Id $Id
        if ((Get-N8nAlphaChaine $r.Json 'id') -cne $Id) { Stop-N8nAlphaTech 'reponse inattendue : identifiant different.' }
        Write-N8nAlphaLigne ('publie ' + $Id + '.')
    } elseif ($Operation -ceq 'depublier') {
        $r = Send-N8nAlpha -Action 'desactiver' -Id $Id
        if ((Get-N8nAlphaChaine $r.Json 'id') -cne $Id) { Stop-N8nAlphaTech 'reponse inattendue : identifiant different.' }
        Write-N8nAlphaLigne ('depublie ' + $Id + '.')
    } elseif ($Operation -ceq 'supprimer') {
        $act = Get-N8nAlphaBrut $etat 'active'
        if ($act -isnot [bool] -or $act) { Stop-N8nAlphaRefus 'E8' ('workflow ' + $Id + ' actif ou etat inconnu : depublier d abord.') }
        [void](Send-N8nAlpha -Action 'supprimer' -Id $Id)
        Write-N8nAlphaLigne ('supprime ' + $Id + '.')
    } elseif ($Operation -ceq 'executions') {
        $r = Send-N8nAlpha -Action 'executions' -Id $Id
        $data = Get-N8nAlphaBrut $r.Json 'data'
        if ($null -eq $data -or $data -isnot [System.Array]) { Stop-N8nAlphaTech 'reponse inattendue : liste d executions manquante.' }
        foreach ($x in $data) {
            if ((Get-N8nAlphaChaine $x 'workflowId') -cne $Id) { Stop-N8nAlphaTech 'reponse inattendue : execution d un autre workflow.' }
            Hide-N8nAlphaEntetes -V $x
            Write-N8nAlphaLigne ([string](Get-N8nAlphaProp $x 'id') + "`t" + [string](Get-N8nAlphaProp $x 'status') + "`t" + [string](Get-N8nAlphaProp $x 'startedAt') + "`t" + [string](Get-N8nAlphaProp $x 'stoppedAt') + "`t" + [string](Get-N8nAlphaProp $x 'mode'))
        }
        Write-N8nAlphaLigne (@($data).Count.ToString() + ' execution(s).')
    }
}

# ---------------------------------------------------------------- journal et verrou

function Write-N8nAlphaJournal {
    param([string]$Dossier, [string]$Agent, [string]$Operation, [string]$Id, [string]$Resultat, [string]$Code)
    $nomOp = [string]$Operation
    if ($nomOp.Length -gt 40) { $nomOp = $nomOp.Substring(0, 40) }
    $nomOp = [regex]::Replace($nomOp, '[^A-Za-z0-9_-]', '?')
    $ligne = [ordered]@{
        horodatage    = [DateTimeOffset]::UtcNow.ToString('o')
        agent         = [string]$Agent
        operation     = $nomOp
        id            = $(if ($Id -cmatch '^[A-Za-z0-9]{1,64}$') { $Id } else { $null })
        workflow_id   = $script:Ctx.IdWf
        workflow_nom  = $script:Ctx.NomWf
        resultat      = $Resultat
        code          = $Code
        incident      = $script:Ctx.Incident
        sha256_corps  = $script:Ctx.ShaCorps
        e15_admis     = @($script:Ctx.E15Admis | Where-Object { $Resultat -ceq 'ok' } | ForEach-Object { [string]$_ })
        reglage_force = $script:Ctx.ReglageForce
    }
    $txt = Hide-N8nAlphaSecrets -Texte (ConvertTo-Json -InputObject $ligne -Compress)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    [System.IO.File]::AppendAllText((Join-Path $Dossier $script:NomJournal), ($txt + "`n"), $script:Utf8)
}

function Lock-N8nAlpha {
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier $script:NomVerrou
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { Stop-N8nAlphaRefus 'E6' 'un autre processus n8n_alpha est en cours (un seul a la fois).' }
    return @{ flux = $fs; chemin = $f }
}

function Unlock-N8nAlpha {
    param($Verrou)
    if ($null -eq $Verrou) { return }
    try { $Verrou.flux.Dispose() } catch { }
    try { Remove-Item -LiteralPath $Verrou.chemin -Force -ErrorAction Stop } catch { }
}

# ---------------------------------------------------------------- point d'entree

function Invoke-N8nAlpha {
    param(
        [string]$Agent, [string]$Operation, [string]$Id, [string]$Fichier, [string]$Suffixe, [string]$Banc,
        [switch]$ModeTest, [string]$RacineTest, [scriptblock]$Transport, [scriptblock]$CodesAdmisRef
    )
    $script:Ctx = @{
        Cle = $null; JetonBanc = $null; Base = $null; BaseRacine = $null; HotePartage = $null; Pol = $null;
        Transport = $null; CodesAdmisRef = $null; CodesAdmis = $null;
        E15Admis = (New-Object System.Collections.ArrayList); ReglageForce = $null;
        Sortie = (New-Object System.Collections.ArrayList); CacheE8 = @{};
        InstanceVerifiee = $false; ListeWorkflows = $null;
        IdWf = $null; NomWf = $null; ShaCorps = $null; Incident = $null; NbRequetes = 0
    }
    $code = 0
    $resultat = 'ok'
    $codeRefus = $null
    $verrou = $null
    $dossierJournal = $null
    try {
        try {
            if (-not $ModeTest -and ($Transport -or $CodesAdmisRef)) { Stop-N8nAlphaRefus 'E3' 'transport et references simules : -ModeTest seulement.' }
            $racine = Resolve-N8nAlphaRacine -RacineTest $RacineTest -ModeTest:$ModeTest
            if ($script:Agents -cnotcontains $Agent) { Stop-N8nAlphaRefus 'E6' '-Agent HEPHAISTOS, QUALYS, BUILDER ou VERIFIER obligatoire.' }
            $script:Ctx.Pol = Read-N8nAlphaPolitique -Fichier (Join-Path $racine $script:NomFichierPolitique)
            $script:Ctx.HotePartage = $script:Ctx.Pol.HotePartage
            $dossierJournal = $script:Ctx.Pol.DossierJournal
            if ($script:Operations -cnotcontains $Operation) { Stop-N8nAlphaRefus 'E4' 'operation non autorisee (liste fermee de 11 operations).' }
            if (($script:AgentsLectureSeule -ccontains $Agent) -and ($script:OperationsLecture -cnotcontains $Operation)) {
                Stop-N8nAlphaRefus 'E6' ('profil ' + $Agent + ' : ecriture refusee (' + $Operation + ').')
            }
            if ($Suffixe -and $Suffixe -cnotmatch $script:MotifSuffixe) { Stop-N8nAlphaRefus 'E9' '-Suffixe invalide.' }
            $besoinId = @('lire', 'modifier', 'publier', 'depublier', 'supprimer', 'executions', 'execution') -ccontains $Operation
            if ($besoinId -and $Id -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nAlphaRefus 'E4' 'identifiant invalide (lettres et chiffres, 64 au plus) ; aucune requete.' }
            if (-not $besoinId -and $Id) { Stop-N8nAlphaRefus 'E4' 'cette operation n accepte aucun identifiant.' }
            if (@('creer', 'modifier', 'appeler_banc') -cnotcontains $Operation -and $Fichier) { Stop-N8nAlphaRefus 'E9' '-Fichier ne sert qu a creer, modifier et appeler_banc.' }
            if (@('creer', 'modifier') -cnotcontains $Operation -and $Suffixe) { Stop-N8nAlphaRefus 'E9' '-Suffixe ne sert qu a creer et modifier.' }
            if ($Operation -cne 'appeler_banc' -and $Banc) { Stop-N8nAlphaRefus 'E16' '-Banc ne sert qu a appeler_banc.' }

            $verrou = Lock-N8nAlpha -Dossier $dossierJournal
            $cle = Read-N8nAlphaSecretLigne -Fichier (Join-Path $racine $script:NomFichierCle) -Libelle 'cle API'
            if ($ModeTest -and -not $cle.StartsWith($script:PrefixeCleFictive, [System.StringComparison]::Ordinal)) {
                Stop-N8nAlphaRefus 'E1' 'en -ModeTest, seule une cle fictive (CLE-FICTIVE-...) est admise.'
            }
            $url = Read-N8nAlphaUrlBase -Fichier (Join-Path $racine $script:NomFichierUrl)
            $script:Ctx.Cle = $cle
            $script:Ctx.Base = $url.Api
            $script:Ctx.BaseRacine = $url.Racine

            # Garde "instance dediee" (partie 1) : hote different de hote_instance_partagee (jamais affiche).
            if ($url.Hote -ceq $script:Ctx.HotePartage) {
                Stop-N8nAlphaRefus 'E8' 'instance refusee : l hote correspond a l instance partagee ; aucune requete.'
            }

            if ($ModeTest) {
                if ($null -eq $Transport) { Stop-N8nAlphaRefus 'E3' 'en -ModeTest, un transport simule est obligatoire (aucun reseau).' }
                $script:Ctx.Transport = $Transport
                if ($null -eq $CodesAdmisRef) { $CodesAdmisRef = { Read-N8nAlphaCodesAdmisMain } }
                $script:Ctx.CodesAdmisRef = $CodesAdmisRef
            } else {
                $script:Ctx.Transport = { param($Req) Invoke-N8nAlphaTransportReel -Req $Req }
                $script:Ctx.CodesAdmisRef = { Read-N8nAlphaCodesAdmisMain }
            }

            Invoke-N8nAlphaOperation -Operation $Operation -Id $Id -Fichier $Fichier -Suffixe $Suffixe -Banc $Banc -Racine $racine -ModeTest:$ModeTest
        } catch {
            $ex = $_.Exception
            $type = $ex.Data['n8n_type']
            if ($type -eq 'refus') {
                $code = 2; $resultat = 'refus'; $codeRefus = [string]$ex.Data['n8n_code']
                Write-N8nAlphaLigne ('REFUS ' + $codeRefus + ' : ' + (Hide-N8nAlphaMessageTech -Texte ([string]$ex.Data['n8n_msg'])))
            } else {
                $code = 1; $resultat = 'erreur'; $codeRefus = 'technique'
                $m = [string]$ex.Data['n8n_msg']
                if ([string]::IsNullOrEmpty($m)) { $m = 'erreur inattendue (' + $ex.GetType().Name + ').' }
                Write-N8nAlphaLigne ('ERREUR : ' + (Hide-N8nAlphaMessageTech -Texte $m))
            }
        }
        if ($null -ne $dossierJournal) {
            try { Write-N8nAlphaJournal -Dossier $dossierJournal -Agent $Agent -Operation $Operation -Id $Id -Resultat $resultat -Code $codeRefus }
            catch { if ($code -eq 0) { $code = 1 }; Write-N8nAlphaLigne 'ERREUR : journal non ecrit.' }
        }
    } finally {
        Unlock-N8nAlpha -Verrou $verrou
    }
    $res = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbRequetes }
    $script:Ctx = $null
    return $res
}
