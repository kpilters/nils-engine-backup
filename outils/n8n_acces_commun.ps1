# n8n_acces_commun.ps1 -- fonctions de n8n_acces.ps1 (NILS ENGINE, mission N8N-ACCES, contrat SEC-NE-26 E1 a E27).
# A charger par "dot-sourcing" (. .\n8n_acces_commun.ps1). PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import : des fonctions et des constantes seulement.
#
# Regles tenues ici :
#  - la cle d'API et l'URL de base sont lues au chemin constant ci-dessous (aucun parametre ne permet d'en donner un autre hors -ModeTest) ;
#    la cle n'est jamais affichee, journalisee ni ecrite ; tout texte affiche ou journalise passe par Hide-N8nSecrets ;
#  - le transport est une fonction remplacable ($script:Ctx.Transport) : les tests n'ouvrent aucune connexion ;
#  - les chemins de l'API sont construits a partir d'une table fixe (TableApi) ; liste fermee de 9 operations ;
#  - perimetre : nom commencant par le prefixe (tiret cadratin) ET tag nils-engine, relu sur l'etat ACTUEL avant toute operation sur un workflow.
#  - -Agent (HEPHAISTOS ou QUALYS) est DECLARATIF : le script ne peut pas identifier l'agent qui l'appelle. Le profil QUALYS (lecture seule) est une REGLE DE MANDAT (SEC-NE-26b C1, D-112),
#    pas une protection technique ; seule la coherence interne est verifiee (valeur inconnue refusee, ecriture refusee sous -Agent QUALYS).
#  - SEC-NE-26b : C2 (cle fictive en -ModeTest), C3 (structure de l'appelant figee sur main), C4 (JavaScript seulement, pas de combineBySql), C5 (codes admis E15 lus sur main ; availableInMCP force a false a creer).

$script:DepotRacine = [System.IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$script:Utf8 = New-Object System.Text.UTF8Encoding($false)
$script:Tiret = [string][char]0x2014
$script:Prefixe = 'NILS ENGINE ' + $script:Tiret + ' '
$script:NomTag = 'nils-engine'
$script:NomParametres = 'Param' + [string][char]0x00E8 + 'tres (' + [string][char]0x00E0 + ' renseigner par Kris)'
$script:Expurge = '[expurg' + [string][char]0x00E9 + ']'

# E1 : chemins constants (le dossier restreint de C:\NILS, sous-dossier n8n). Aucun parametre ne permet d'en donner un autre hors -ModeTest.
$script:DossierRestreint = 'C:\NILS\restreint'
$script:DossierN8nOfficiel = 'C:\NILS\restreint\n8n'
$script:NomFichierCle = 'cle_api.txt'
$script:NomFichierUrl = 'url_base.txt'
$script:NomFichierPolitique = 'politique_n8n_acces.json'
$script:NomJournal = 'n8n_acces_journal.jsonl'
$script:NomVerrou = 'n8n_acces.lock'
$script:ReferenceEmpreintes = 'preparation/K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt'
# C3 : appelant de reference (structure figee) et C5 : codes admis pour E15. Les deux sont lus sur la branche main (git show), jamais dans la copie de travail.
$script:ReferenceAppelant = 'preparation/K2/campagnes/workflow_appelant_campagne.json'
$script:ReferenceCodesAdmis = 'preparation/K2/n8n_acces/CODES_ADMIS_E15.txt'
# C2 : en -ModeTest, seule une cle fictive est admise.
$script:PrefixeCleFictive = 'CLE-FICTIVE-'
# N2 : forme admise de -Suffixe.
$script:MotifSuffixe = '^[A-Za-z0-9][A-Za-z0-9 ._()+-]{0,79}\z'

# Liste fermee des operations (code 2 pour toute autre).
$script:Operations = @('lister', 'lire', 'creer', 'modifier', 'publier', 'depublier', 'supprimer', 'executions', 'execution')
# C1 (SEC-NE-26b, D-112) : -Agent est DECLARATIF. Le script ne peut pas identifier l'agent qui l'appelle ; n'importe quel agent qui dispose de PowerShell peut declarer HEPHAISTOS.
# Le profil QUALYS (lecture seule) est donc une REGLE DE MANDAT, pas une protection technique : seule la coherence interne est verifiee ici (valeur inconnue refusee, ecriture refusee sous -Agent QUALYS).
$script:Agents = @('HEPHAISTOS', 'QUALYS')
$script:OperationsQualys = @('lister', 'lire', 'executions', 'execution')

# E11 : types de noeuds admis (prefixe n8n-nodes-base.).
$script:PrefixeType = 'n8n-nodes-base.'
$script:TypesAdmis = @('executeWorkflowTrigger', 'webhook', 'respondToWebhook', 'code', 'if', 'switch', 'set', 'merge', 'noOp', 'stickyNote', 'executeWorkflow', 'postgres', 'httpRequest', 'dataTable', 'manualTrigger')

# E15 : fragments interdits dans les parametres de noeuds (controle statique, prevention des erreurs, pas un agent hostile).
$script:FragmentsInterdits = @('$env', 'process.', 'child_process', 'helpers.httpRequest', '$vars')
$script:MotifRequire = '\brequire\s*\('
$script:MotifsInterdits = @($script:MotifRequire, '\bimport\s*\(', '\bfetch\s*\(', '\beval\s*\(')

$script:ClesParametres = @('conducteur_id', 'table_registre_id', 'enveloppes_usd', 'campagne_enveloppe', 'campagnes_ouvertes', 'ouvert_jusqu_au', 'fenetre_requete_usd', 'bornes_jetons', 'tarif_embedding_usd_par_million')

# D-A3 (N8N-C5) : cles controlees, ecrites avec leur casse exacte. Une cle d'un objet controle egale a l'une d'elles sans tenir compte de la casse, mais de casse differente, fait refuser l'objet (Assert-N8nCasse).
$script:CasseWorkflow = @('id', 'name', 'active', 'tags', 'nodes', 'connections', 'settings', 'staticData', 'pinData')
$script:CasseNoeud = @('name', 'type', 'typeVersion', 'parameters', 'credentials', 'disabled', 'onError', 'continueOnFail', 'alwaysOutputData', 'executeOnce', 'retryOnFail', 'maxTries', 'waitBetweenTries', 'id', 'webhookId', 'position', 'notes', 'notesInFlow')
# N7 (SEC-NE-26d) : cles d'un noeud de l'appelant exclues de la comparaison de structure C3 (toutes les autres sont comparees, casse exacte).
$script:CleNoeudHorsSignature = @('id', 'position', 'webhookId', 'notes', 'notesInFlow', 'credentials')
$script:CasseParametres =@('language', 'jsCode', 'mode', 'source', 'workflowId', 'url', 'options', 'authentication', 'nodeCredentialType', 'dataTableId', 'path')
$script:CasseLocator = @('__rl', 'mode', 'value')
$script:CasseOptions = @('proxy', 'allowUnauthorizedCerts')
$script:CasseCredential = @('id', 'name')
$script:CasseReglages = @('errorWorkflow', 'callerPolicy', 'availableInMCP', 'saveDataSuccessExecution', 'saveDataErrorExecution', 'saveManualExecutions')
$script:CasseReponse = @('id', 'name', 'active', 'tags', 'nodes', 'connections', 'settings', 'staticData', 'pinData', 'data', 'nextCursor', 'updatedAt', 'workflowId', 'status', 'startedAt', 'stoppedAt', 'mode')
$script:CassePolitique = @('tag', 'prefixe', 'credentials', 'cibles_executeWorkflow', 'tables_donnees', 'hotes_http', 'plafonds_enveloppes', 'bornes_jetons', 'fenetre_requete_usd', 'dossier_journal')

# E4 : table fixe des appels (methode, chemin). Rien d'autre n'est emis. Corps : 'o' obligatoire, 'n' interdit.
$script:TableApi = @{
    'lister'       = @{ M = 'GET';    P = '/workflows?tags=nils-engine&limit=250'; Id = $false; Corps = 'n' }
    'lire'         = @{ M = 'GET';    P = '/workflows/{id}'; Id = $true; Corps = 'n' }
    'creer'        = @{ M = 'POST';   P = '/workflows'; Id = $false; Corps = 'o' }
    'tag_creation' = @{ M = 'PUT';    P = '/workflows/{id}/tags'; Id = $true; Corps = 'o' }
    'modifier'     = @{ M = 'PUT';    P = '/workflows/{id}'; Id = $true; Corps = 'o' }
    'activer'      = @{ M = 'POST';   P = '/workflows/{id}/activate'; Id = $true; Corps = 'n' }
    'desactiver'   = @{ M = 'POST';   P = '/workflows/{id}/deactivate'; Id = $true; Corps = 'n' }
    'supprimer'    = @{ M = 'DELETE'; P = '/workflows/{id}'; Id = $true; Corps = 'n' }
    'executions'   = @{ M = 'GET';    P = '/executions?workflowId={id}&limit=20'; Id = $true; Corps = 'n' }
    'execution'    = @{ M = 'GET';    P = '/executions/{id}?includeData=true'; Id = $true; Corps = 'n' }
}

$script:Ctx = $null

# ---------------------------------------------------------------- utilitaires

function Get-N8nProp {
    # D-A3 : resolution des cles avec la casse EXACTE (-ceq) ; une cle d'une autre casse est une cle absente (voir Assert-N8nCasse, qui refuse l'objet).
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    # Attention : le pipeline deroule les tableaux ; pour une liste, entourer l'appel de @( ) ou utiliser Get-N8nBrut.
    if ($Objet -is [System.Collections.IDictionary]) { foreach ($k in $Objet.Keys) { if (([string]$k) -ceq $Nom) { return $Objet[$k] } }; return $null }
    foreach ($p in $Objet.PSObject.Properties) { if ($p.Name -ceq $Nom) { return $p.Value } }
    return $null
}

function Get-N8nBrut {
    # Valeur telle quelle (un tableau reste un tableau, meme vide ou a un element). A affecter directement, sans @( ).
    # D-A3 : cle recherchee avec la casse EXACTE (-ceq) ; une cle d'une autre casse est une cle absente.
    param($Objet, [string]$Nom)
    if ($null -eq $Objet) { return $null }
    if ($Objet -is [System.Collections.IDictionary]) { foreach ($k in $Objet.Keys) { if (([string]$k) -ceq $Nom) { return , $Objet[$k] } }; return $null }
    foreach ($p in $Objet.PSObject.Properties) { if ($p.Name -ceq $Nom) { return , $p.Value } }
    return $null
}

function Get-N8nChaine {
    # D-A2 : lecteur type sans deroulement. Rend la chaine si la valeur brute est EXACTEMENT une [string] ; sinon $null (tableau, meme a un element, objet, nombre, booleen, null, absent).
    param($Objet, [string]$Nom)
    $v = Get-N8nBrut $Objet $Nom
    if ($v -is [string]) { return $v }
    return $null
}

function Test-N8nType {
    # D-A2 : type exact d'une valeur BRUTE (lue par Get-N8nBrut). Types : chaine, nombre, booleen, objet, tableau. Tout autre type, y compris null, rend $false.
    param($V, [string]$Type)
    switch ($Type) {
        'chaine' { return ($V -is [string]) }
        'booleen' { return ($V -is [bool]) }
        'nombre' { return (($V -is [int]) -or ($V -is [long]) -or ($V -is [double]) -or ($V -is [decimal]) -or ($V -is [single])) }
        'objet' { return (Test-N8nObjet $V) }
        'tableau' { return ($V -is [System.Array]) }
    }
    return $false
}

function Test-N8nProp {
    param($Objet, [string]$Nom)
    # D-A3 : casse exacte.
    if ($null -eq $Objet) { return $false }
    if ($Objet -is [System.Collections.IDictionary]) { foreach ($k in $Objet.Keys) { if (([string]$k) -ceq $Nom) { return $true } }; return $false }
    foreach ($p in $Objet.PSObject.Properties) { if ($p.Name -ceq $Nom) { return $true } }
    return $false
}

function Get-N8nNoms {
    param($Objet)
    if ($null -eq $Objet) { return @() }
    if ($Objet -is [System.Collections.IDictionary]) { return @($Objet.Keys | ForEach-Object { [string]$_ }) }
    return @($Objet.PSObject.Properties | ForEach-Object { $_.Name })
}

function Test-N8nObjet {
    param($V)
    return (($null -ne $V) -and ($V -isnot [string]) -and ($V -isnot [System.Array]) -and ($V -isnot [ValueType]) -and (($V -is [System.Collections.IDictionary]) -or ($V -is [System.Management.Automation.PSCustomObject])))
}

function Get-N8nListeNoeuds {
    # D-A2 : le champ nodes d'un workflow doit etre un tableau (lu sans deroulement) ; objet, chaine, null ou absent : refus E20. Rend le tableau tel quel.
    param($Wf)
    $nodes = Get-N8nBrut $Wf 'nodes'
    if (-not (Test-N8nType $nodes 'tableau')) { Stop-N8nRefus 'E20' 'nodes : liste attendue.' }
    return , $nodes
}

function Get-N8nOptObjet {
    # D-A2 : champ objet facultatif. Absent : rend $null. Present : doit etre EXACTEMENT un objet (tableau, null, chaine, nombre... : refus avec le code et le message donnes).
    param($Objet, [string]$Nom, [string]$Code, [string]$Message)
    if (-not (Test-N8nProp $Objet $Nom)) { return $null }
    $v = Get-N8nBrut $Objet $Nom
    if (-not (Test-N8nType $v 'objet')) { Stop-N8nRefus $Code $Message }
    return $v
}

function Assert-N8nCasse {
    # D-A3 : refuse un objet (objet JSON ou dictionnaire) qui porte une cle egale, sans tenir compte de la casse, a l'une des cles attendues mais de casse differente
    # (par exemple Parameters, Name, OnError). Les lecteurs resolvent les cles avec la casse exacte ; n8n pourrait lire une telle cle autrement : le doute vaut refus.
    # $Code : code de refus (code de sortie 2) ou 'TECH' (erreur technique, code 1). Ne fait rien pour une valeur qui n'est pas un objet.
    param($Objet, [string[]]$Attendues, [string]$Code, [string]$Contexte)
    if (-not (Test-N8nObjet $Objet)) { return }
    foreach ($k in (Get-N8nNoms $Objet)) {
        if ($Attendues -ccontains $k) { continue }
        foreach ($a in $Attendues) {
            if ([string]::Equals($k, $a, [System.StringComparison]::OrdinalIgnoreCase)) {
                $msg = 'casse des cles : ' + $Contexte + ' : la cle ' + $a + ' doit etre ecrite avec cette casse exacte.'
                if ($Code -ceq 'TECH') { Stop-N8nTech $msg }
                Stop-N8nRefus $Code $msg
            }
        }
    }
}

function Assert-N8nCasseNoeud {
    # D-A3 : un noeud, ses parameters controles (et leurs sous-objets locator et options) et ses credentials.
    param($N, [string]$Code)
    Assert-N8nCasse $N $script:CasseNoeud $Code 'noeud'
    $pn = Get-N8nBrut $N 'parameters'
    if (Test-N8nType $pn 'objet') {
        Assert-N8nCasse $pn $script:CasseParametres $Code 'parameters du noeud'
        foreach ($f in @('workflowId', 'dataTableId')) { Assert-N8nCasse (Get-N8nBrut $pn $f) $script:CasseLocator $Code ('parameters du noeud : ' + $f) }
        Assert-N8nCasse (Get-N8nBrut $pn 'options') $script:CasseOptions $Code 'parameters du noeud : options'
    }
    $cr = Get-N8nBrut $N 'credentials'
    if (Test-N8nType $cr 'objet') {
        foreach ($cn in (Get-N8nNoms $cr)) { Assert-N8nCasse (Get-N8nBrut $cr $cn) $script:CasseCredential $Code 'credential du noeud' }
    }
}

function Assert-N8nCasseContenu {
    # D-A3 : un workflow (fichier, corps emis, etat de l'API, reference main) : premier niveau, noeuds, reglages. $Forcer = 'TECH' pour une erreur technique (reference, API).
    param($Wf, [string]$Forcer = '')
    $cw = 'E20'; $cs = 'E17'
    if ($Forcer) { $cw = $Forcer; $cs = $Forcer }
    Assert-N8nCasse $Wf $script:CasseWorkflow $cw 'workflow'
    $nodes = Get-N8nBrut $Wf 'nodes'
    if (Test-N8nType $nodes 'tableau') { foreach ($n in $nodes) { Assert-N8nCasseNoeud -N $n -Code $cw } }
    Assert-N8nCasse (Get-N8nBrut $Wf 'settings') $script:CasseReglages $cs 'settings'
}

function Assert-N8nCasseReponse {
    # D-A3 : reponse de l'API (objet, ou tableau d'objets ; elements de data et de tags) : erreur technique si une cle lue par le script est ecrite dans une autre casse.
    param($J, [int]$Niveau = 0)
    if ($Niveau -gt 6) { return }
    if ($J -is [System.Array]) { foreach ($x in $J) { Assert-N8nCasseReponse $x ($Niveau + 1) }; return }
    if (-not (Test-N8nObjet $J)) { return }
    Assert-N8nCasse $J $script:CasseReponse 'TECH' 'reponse de l API'
    foreach ($f in @('data', 'tags')) {
        $v = Get-N8nBrut $J $f
        if ($v -is [System.Array]) { Assert-N8nCasseReponse $v ($Niveau + 1) }
    }
}

function Test-N8nSousDossier {
    param([string]$Chemin, [string]$Dossier)
    $c = [System.IO.Path]::GetFullPath($Chemin).TrimEnd('\') + '\'
    $d = [System.IO.Path]::GetFullPath($Dossier).TrimEnd('\') + '\'
    return $c.StartsWith($d, [System.StringComparison]::OrdinalIgnoreCase)
}

function Get-N8nSha256 {
    param([string]$Texte)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($script:Utf8.GetBytes($Texte)) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower())
}

function Stop-N8nRefus {
    # Refus de politique : code de sortie 2 (E23).
    param([string]$Code, [string]$Message)
    $e = New-Object System.Exception($Code + ' : ' + $Message)
    $e.Data['n8n_type'] = 'refus'
    $e.Data['n8n_code'] = $Code
    $e.Data['n8n_msg'] = $Message
    throw $e
}

function Stop-N8nTech {
    # Erreur technique ou reponse inattendue : code de sortie 1 (E7, E23).
    param([string]$Message)
    $e = New-Object System.Exception($Message)
    $e.Data['n8n_type'] = 'tech'
    $e.Data['n8n_code'] = 'technique'
    $e.Data['n8n_msg'] = $Message
    throw $e
}

function Hide-N8nSecrets {
    # E2 : la cle et l'URL de base ne sortent jamais. A appliquer a tout texte affiche ou journalise.
    param([string]$Texte)
    $t = [string]$Texte
    if ($null -ne $script:Ctx) {
        $k = [string]$script:Ctx.Cle
        if ($k.Length -ge 4) { $t = $t.Replace($k, '<cle>') }
        $b = [string]$script:Ctx.Base
        if ($b.Length -ge 8) { $t = $t.Replace($b, '<url>') }
        $r = [string]$script:Ctx.BaseRacine
        if ($r.Length -ge 8) { $t = $t.Replace($r, '<url>') }
        # D-113 : valeurs secretes rencontrees dans les executions et l'etat lu (jeton, en-tetes) : remplacees partout, sous forme brute et sous forme echappee en JSON.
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

function Hide-N8nMessageTech {
    # Message technique issu d'une exception : cle et URL masquees, toute URL residuelle remplacee, 200 caracteres au plus.
    param([string]$Texte)
    $t = Hide-N8nSecrets -Texte $Texte
    $t = [System.Text.RegularExpressions.Regex]::Replace($t, '(?i)https?://\S+', '<url>')
    if ($t.Length -gt 200) { $t = $t.Substring(0, 200) }
    return $t
}

function Write-N8nLigne {
    param([string]$Texte)
    if ($null -ne $script:Ctx) { [void]$script:Ctx.Sortie.Add((Hide-N8nSecrets -Texte $Texte)) }
}

# ---------------------------------------------------------------- chemins, cle, URL, politique (E1)

function Resolve-N8nRacine {
    # Hors -ModeTest : chemin constant, aucun parametre. En -ModeTest : racine injectee, jamais le dossier officiel ni le depot.
    param([string]$RacineTest, [switch]$ModeTest)
    if (-not $ModeTest) {
        if ($RacineTest) { Stop-N8nRefus 'E1' 'aucun parametre de chemin hors -ModeTest.' }
        return $script:DossierN8nOfficiel
    }
    if (-not $RacineTest) { Stop-N8nRefus 'E1' 'en -ModeTest, -RacineTest est obligatoire (dossier de test fictif).' }
    $plein = [System.IO.Path]::GetFullPath($RacineTest)
    if (Test-N8nSousDossier -Chemin $plein -Dossier $script:DossierRestreint) { Stop-N8nRefus 'E1' 'en -ModeTest, le dossier restreint officiel est refuse.' }
    if (Test-N8nSousDossier -Chemin $plein -Dossier $script:DepotRacine) { Stop-N8nRefus 'E1' 'en -ModeTest, la racine de test doit etre hors du depot.' }
    return $plein
}

function Read-N8nCle {
    # La cle : une seule ligne, sans espace, 16 caracteres au moins. Jamais affichee.
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nTech 'fichier de cle absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 4096) { Stop-N8nTech 'fichier de cle trop long.' }
    $t = [System.IO.File]::ReadAllText($Fichier, $script:Utf8).Trim().TrimStart([char]0xFEFF).Trim()
    if ($t.Length -lt 16) { Stop-N8nTech 'cle trop courte ou fichier vide.' }
    if ($t -match '\s') { Stop-N8nTech 'le fichier de cle doit tenir sur une seule ligne, sans espace.' }
    return $t
}

function Read-N8nUrlBase {
    # E1 : URL de base lue dans le fichier de Kris, https seulement. Rend @{ Racine; Api } (Api = racine + /api/v1).
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nTech 'fichier d URL de base absent.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 2048) { Stop-N8nTech 'fichier d URL de base trop long.' }
    $t = [System.IO.File]::ReadAllText($Fichier, $script:Utf8).Trim().TrimStart([char]0xFEFF).Trim().TrimEnd('/')
    if ($t -cnotmatch '^https://[A-Za-z0-9.-]+(:[0-9]{1,5})?(/[A-Za-z0-9._~/-]*)?$') { Stop-N8nRefus 'E1' 'l URL de base doit etre en https, de la forme https://hote[:port][/chemin] (ASCII).' }
    if ($t -cmatch '(^|/)\.\.?(/|$)' -or $t.Substring(8).Contains('//')) { Stop-N8nRefus 'E1' 'URL de base invalide.' }
    if ($t.EndsWith('/api/v1', [System.StringComparison]::Ordinal)) { $t = $t.Substring(0, $t.Length - 7) }
    return @{ Racine = $t; Api = ($t + '/api/v1') }
}

function Test-N8nPlaceholder {
    param($S)
    return (($S -is [string]) -and $S.StartsWith('A_COMPLETER', [System.StringComparison]::Ordinal))
}

function Get-N8nListePolitique {
    # D-A2 : liste de la politique, lue sans deroulement. Absente ou null : liste vide. Presente : doit etre un tableau (objet, chaine... : erreur technique).
    param($O, [string]$Nom)
    $v = Get-N8nBrut $O $Nom
    if ($null -eq $v) { return , @() }
    if (-not (Test-N8nType $v 'tableau')) { Stop-N8nTech ('politique invalide : ' + $Nom + ' doit etre une liste.') }
    return , $v
}

function Get-N8nChainePolitique {
    # D-A2 : champ texte facultatif d'une entree de la politique. Absent ou null : chaine vide. Present : doit etre une chaine (tableau, objet... : erreur technique).
    param($C, [string]$Nom)
    $v = Get-N8nBrut $C $Nom
    if ($null -eq $v) { return '' }
    if ($v -isnot [string]) { Stop-N8nTech ('politique invalide : ' + $Nom + ' doit etre une chaine.') }
    return $v
}

function Read-N8nPolitique {
    # Politique (listes blanches), copiee par Kris sous le dossier restreint. Les entrees non completees (A_COMPLETER...) sont ignorees : elles n'autorisent rien.
    param([string]$Fichier)
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nTech 'politique absente (copie par Kris requise).' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 262144) { Stop-N8nTech 'politique trop longue.' }
    try { $o = [System.IO.File]::ReadAllText($Fichier, $script:Utf8) | ConvertFrom-Json } catch { Stop-N8nTech 'politique illisible (JSON invalide).' }
    if (-not (Test-N8nObjet $o)) { Stop-N8nTech 'politique invalide.' }
    # D-A3 : une cle de la politique ecrite dans une autre casse (Role, Tag, Id...) est refusee (erreur technique), jamais lue comme absente.
    Assert-N8nCasse $o $script:CassePolitique 'TECH' 'politique'
    # D-A2 : tous les champs de la politique sont lus sans deroulement (Get-N8nBrut, Get-N8nChaine) ; un tableau a un element n'est jamais pris pour sa valeur.
    $tag = Get-N8nBrut $o 'tag'
    Assert-N8nCasse $tag @('id', 'nom') 'TECH' 'politique : tag'
    $tagId = $null
    if (Test-N8nType $tag 'objet') { $tagId = Get-N8nChaine $tag 'id' }
    if ($null -eq $tagId -or (Test-N8nPlaceholder $tagId) -or $tagId -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nRefus 'E8' 'politique incomplete : identifiant du tag nils-engine a renseigner par Kris.' }
    if ((Get-N8nChaine $tag 'nom') -cne $script:NomTag) { Stop-N8nTech 'politique invalide : nom du tag.' }
    if ((Get-N8nChaine $o 'prefixe') -cne $script:Prefixe) { Stop-N8nTech 'politique invalide : prefixe.' }
    $creds = @()
    foreach ($c in (Get-N8nListePolitique $o 'credentials')) {
        if ($null -eq $c) { continue }
        if (-not (Test-N8nType $c 'objet')) { Stop-N8nTech 'politique invalide : credential.' }
        Assert-N8nCasse $c @('id', 'type', 'nom', 'role', 'seulement_noeud') 'TECH' 'politique : credential'
        $id = Get-N8nChaine $c 'id'; $ty = Get-N8nChaine $c 'type'
        if (Test-N8nPlaceholder $id) { continue }
        if ($null -eq $id -or $id -cnotmatch '^[A-Za-z0-9]{1,64}$' -or $null -eq $ty -or -not $ty) { Stop-N8nTech 'politique invalide : credential.' }
        $creds += , @{ Id = $id; Type = $ty; Nom = (Get-N8nChainePolitique $c 'nom'); Role = (Get-N8nChainePolitique $c 'role'); SeulementNoeud = (Get-N8nChainePolitique $c 'seulement_noeud') }
    }
    # N4 (SEC-NE-26b, SEC-NE-26c) : la garde de l'appelant ne s'applique qu'aux noeuds qui portent le credential a role jeton (Test-N8nPorteJeton).
    # Echec ferme (code 1) si cette entree manque, est en double, est mal formee (type, noeud, A_COMPLETER, role mal ecrit), ou si un autre credential httpHeaderAuth existe.
    $nbJeton = 0
    foreach ($c in $creds) {
        if ($c.Role -ceq 'jeton') {
            $nbJeton++
            if ($c.Type -cne 'httpHeaderAuth' -or $c.SeulementNoeud -cne 'webhook') { Stop-N8nTech 'politique invalide : l entree du jeton doit etre de type httpHeaderAuth et reservee au noeud webhook.' }
        } elseif ($c.Type -ceq 'httpHeaderAuth') {
            Stop-N8nTech 'politique invalide : un credential httpHeaderAuth autre que le jeton est interdit.'
        }
    }
    if ($nbJeton -eq 0) { Stop-N8nTech 'politique invalide : entree du jeton (role jeton, httpHeaderAuth, webhook) absente ou non completee ; la garde de l appelant serait desarmee.' }
    if ($nbJeton -gt 1) { Stop-N8nTech 'politique invalide : plusieurs entrees a role jeton.' }
    $cibles = @()
    foreach ($c in (Get-N8nListePolitique $o 'cibles_executeWorkflow')) {
        if ($null -eq $c) { continue }
        if (-not (Test-N8nType $c 'objet')) { Stop-N8nTech 'politique invalide : cible executeWorkflow.' }
        Assert-N8nCasse $c @('id') 'TECH' 'politique : cible executeWorkflow'
        $id = Get-N8nChaine $c 'id'
        if (Test-N8nPlaceholder $id) { continue }
        if ($null -eq $id -or $id -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nTech 'politique invalide : cible executeWorkflow.' }
        $cibles += $id
    }
    $tables = @()
    foreach ($c in (Get-N8nListePolitique $o 'tables_donnees')) {
        if ($null -eq $c) { continue }
        if (-not (Test-N8nType $c 'objet')) { Stop-N8nTech 'politique invalide : table de donnees.' }
        Assert-N8nCasse $c @('id') 'TECH' 'politique : table de donnees'
        $id = Get-N8nChaine $c 'id'
        if (Test-N8nPlaceholder $id) { continue }
        if ($null -eq $id -or $id -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nTech 'politique invalide : table de donnees.' }
        $tables += $id
    }
    $hotes = @()
    foreach ($h in (Get-N8nListePolitique $o 'hotes_http')) {
        if ($null -eq $h) { continue }
        if ($h -isnot [string] -or $h -cnotmatch '^[a-z0-9.-]{3,100}$') { Stop-N8nTech 'politique invalide : hote HTTP.' }
        $hotes += $h
    }
    $plaf = New-Object 'System.Collections.Generic.Dictionary[string,double]' ([System.StringComparer]::Ordinal)
    $pp = Get-N8nBrut $o 'plafonds_enveloppes'
    if (-not (Test-N8nType $pp 'objet')) { Stop-N8nTech 'politique invalide : plafond d enveloppe.' }
    foreach ($n in (Get-N8nNoms $pp)) {
        $v = Get-N8nBrut $pp $n
        if (-not (Test-N8nType $v 'nombre') -or [double]$v -lt 0) { Stop-N8nTech 'politique invalide : plafond d enveloppe.' }
        $plaf[$n] = [double]$v
    }
    $b = Get-N8nBrut $o 'bornes_jetons'
    Assert-N8nCasse $b @('entree', 'sortie') 'TECH' 'politique : bornes_jetons'
    $bE = Get-N8nBrut $b 'entree'; $bS = Get-N8nBrut $b 'sortie'
    if (-not (Test-N8nType $b 'objet') -or -not (Test-N8nType $bE 'nombre') -or -not (Test-N8nType $bS 'nombre')) { Stop-N8nTech 'politique invalide : bornes de jetons.' }
    $fen = Get-N8nBrut $o 'fenetre_requete_usd'
    if (-not (Test-N8nType $fen 'nombre')) { Stop-N8nTech 'politique invalide : fenetre de requete.' }
    $dj = Get-N8nChaine $o 'dossier_journal'
    if ($null -eq $dj -or $dj -cnotmatch '^[A-Za-z]:[\\/]') { Stop-N8nTech 'politique invalide : dossier du journal (chemin absolu attendu).' }
    $djp = [System.IO.Path]::GetFullPath($dj)
    if (Test-N8nSousDossier -Chemin $djp -Dossier $script:DepotRacine) { Stop-N8nTech 'politique invalide : le journal ne doit pas etre dans le depot.' }
    if (Test-N8nSousDossier -Chemin $djp -Dossier $script:DossierRestreint) { Stop-N8nTech 'politique invalide : le journal ne doit pas etre dans le dossier restreint.' }
    return @{ TagId = $tagId; Credentials = $creds; Cibles = $cibles; Tables = $tables; Hotes = $hotes; Plafonds = $plaf; BornesEntree = [double]$bE; BornesSortie = [double]$bS; Fenetre = [double]$fen; DossierJournal = $djp }
}

# ---------------------------------------------------------------- transport (E3) et appels (E4, E4b, E7)

function Invoke-N8nTransportReel {
    # Transport reel : le SEUL endroit qui touche le reseau. Aucune redirection suivie. Jamais appele en test.
    param($Req)
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $p = @{ Uri = $Req.Url; Method = $Req.Methode; Headers = $Req.Entetes; UseBasicParsing = $true; TimeoutSec = 60; MaximumRedirection = 0 }
    if ($null -ne $Req.Corps) { $p['Body'] = $script:Utf8.GetBytes([string]$Req.Corps); $p['ContentType'] = 'application/json; charset=utf-8' }
    try {
        # N1 : commande qualifiee (une fonction homonyme dans la session appelante ne la remplace pas) et sans -Verbose.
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

function Send-N8n {
    # Seul point d'emission. Le chemin vient de TableApi ; l'identifiant doit etre ^[A-Za-z0-9]{1,64}$ (E4). En-tete d'authentification : X-N8N-API-KEY seulement (E3).
    param([string]$Action, [string]$Id, [string]$Corps, [int[]]$Statuts = @(200))
    if (-not $script:TableApi.ContainsKey($Action)) { Stop-N8nRefus 'E4' 'appel non autorise (liste fermee).' }
    $t = $script:TableApi[$Action]
    $chemin = [string]$t.P
    if ($t.Id) {
        if ($Id -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nRefus 'E4' 'identifiant invalide (lettres et chiffres, 64 au plus) ; aucune requete.' }
        $chemin = $chemin.Replace('{id}', $Id)
    } elseif ($Id) { Stop-N8nRefus 'E4' 'identifiant non attendu pour cet appel.' }
    if ($Action -eq 'tag_creation') {
        if ([string]::IsNullOrEmpty($script:Ctx.IdCree) -or ($script:Ctx.IdCree -cne $Id)) { Stop-N8nRefus 'E4b' 'le tag n est ajoute qu a l identifiant que cet appel vient de creer.' }
    }
    if ($t.Corps -eq 'o' -and [string]::IsNullOrEmpty($Corps)) { Stop-N8nTech 'corps manquant.' }
    if ($t.Corps -eq 'n' -and -not [string]::IsNullOrEmpty($Corps)) { Stop-N8nTech 'corps non attendu.' }
    $corpsEnvoye = $null
    if ($t.Corps -eq 'o') {
        $corpsEnvoye = $Corps
        if ($Action -eq 'creer' -or $Action -eq 'modifier') { $script:Ctx.ShaCorps = Get-N8nSha256 -Texte $Corps }
    }
    # PUB-415 (D-126) : sans corps, PowerShell 5.1 emet un POST de type application/x-www-form-urlencoded, refuse par l'activation (415). Corps JSON vide fixe ; l'appelant n'en fournit toujours aucun.
    if ($Action -ceq 'activer') { $corpsEnvoye = '{}' }
    $script:Ctx.NbRequetes++
    $req = @{ Methode = [string]$t.M; Url = ([string]$script:Ctx.Base + $chemin); Chemin = $chemin; Corps = $corpsEnvoye; Entetes = @{ 'X-N8N-API-KEY' = [string]$script:Ctx.Cle; 'Accept' = 'application/json' } }
    try { $rep = & $script:Ctx.Transport $req } catch { Stop-N8nTech ('transport en echec : ' + (Hide-N8nMessageTech -Texte $_.Exception.Message)) }
    if ($null -eq $rep -or $null -eq (Get-N8nProp $rep 'Statut')) { Stop-N8nTech 'reponse inattendue du transport.' }
    $statut = [int](Get-N8nProp $rep 'Statut')
    if ($Statuts -notcontains $statut) { Stop-N8nTech ('reponse inattendue : statut HTTP ' + $statut + '.') }
    $json = $null
    $txt = [string](Get-N8nProp $rep 'Corps')
    if ($txt.Trim().Length -gt 0) {
        try { $json = ConvertFrom-Json -InputObject $txt } catch { Stop-N8nTech 'reponse inattendue : JSON invalide.' }
        # D-A3 : une cle lue par le script, ecrite dans une autre casse, rend la reponse inutilisable (erreur technique).
        Assert-N8nCasseReponse $json
    }
    return @{ Statut = $statut; Json = $json }
}

# ---------------------------------------------------------------- perimetre (E8)

function Get-N8nTagIds {
    param($Wf)
    # D-A2 : tags doit etre un tableau (lu sans deroulement) ; chaque identifiant doit etre exactement une chaine. Sinon : aucun identifiant (donc hors perimetre).
    $ids = @()
    $tags = Get-N8nBrut $Wf 'tags'
    if (-not (Test-N8nType $tags 'tableau')) { return $ids }
    foreach ($t in $tags) { $i = Get-N8nChaine $t 'id'; if ($null -ne $i) { $ids += $i } }
    return $ids
}

function Test-N8nPerimetre {
    # E8 : nom commencant par le prefixe (comparaison ordinale, tiret cadratin U+2014) ET tag nils-engine.
    param($Wf)
    $nom = Get-N8nChaine $Wf 'name'
    if ($null -eq $nom) { return $false }
    if (-not $nom.StartsWith($script:Prefixe, [System.StringComparison]::Ordinal)) { return $false }
    foreach ($i in (Get-N8nTagIds $Wf)) { if ($i -ceq $script:Ctx.Pol.TagId) { return $true } }
    return $false
}

function Assert-N8nPerimetre {
    param($Wf, [string]$Id)
    if (-not (Test-N8nPerimetre $Wf)) { Stop-N8nRefus 'E8' ('workflow ' + $Id + ' hors perimetre (nom ou tag).') }
    $script:Ctx.NomWf = [string](Get-N8nChaine $Wf 'name')
    $script:Ctx.IdWf = $Id
}

function Get-N8nEtat {
    # Etat ACTUEL d'un workflow (E8, E7). Rend $null si 404 et -Tolerer404.
    param([string]$Id, [switch]$Tolerer404)
    $sts = @(200)
    if ($Tolerer404) { $sts = @(200, 404) }
    $r = Send-N8n -Action 'lire' -Id $Id -Statuts $sts
    if ($r.Statut -eq 404) { return $null }
    $w = $r.Json
    if (-not (Test-N8nObjet $w)) { Stop-N8nTech 'reponse inattendue : objet attendu.' }
    if ((Get-N8nChaine $w 'id') -cne $Id) { Stop-N8nTech 'reponse inattendue : identifiant different.' }
    if ($null -eq (Get-N8nChaine $w 'name')) { Stop-N8nTech 'reponse inattendue : nom manquant.' }
    if (-not (Test-N8nProp $w 'tags')) { Stop-N8nTech 'reponse inattendue : tags manquants.' }
    if (-not (Test-N8nType (Get-N8nBrut $w 'tags') 'tableau')) { Stop-N8nTech 'reponse inattendue : tags : liste attendue.' }
    return $w
}

function Test-N8nIdConforme {
    # Un identifiant cite dans un contenu (executeWorkflow, errorWorkflow) est-il un workflow conforme E8 ? Etat relu (E12).
    param([string]$Id)
    if ($Id -cnotmatch '^[A-Za-z0-9]{1,64}$') { return $false }
    if ($script:Ctx.CacheE8.ContainsKey($Id)) { return $script:Ctx.CacheE8[$Id] }
    $w = Get-N8nEtat -Id $Id -Tolerer404
    $ok = (($null -ne $w) -and (Test-N8nPerimetre $w))
    $script:Ctx.CacheE8[$Id] = $ok
    return $ok
}

# ---------------------------------------------------------------- Parametres de l'appelant (E18)

function Get-N8nExprParametre {
    param([string]$Cle)
    return ('={{ $(''' + $script:NomParametres + ''').first().json.' + $Cle + ' }}')
}

function Skip-N8nEsp {
    param($S)
    while ($S.I -lt $S.T.Length -and $S.T[$S.I] -eq ' ') { $S.I++ }
}

function Read-N8nJs {
    # Lecture d'un litteral simple : 'chaine', nombre, null, true, false, [liste], { objet }. Resultat dans $S.R. Aucune evaluation.
    param($S)
    $S.D++
    if ($S.D -gt 4) { Stop-N8nRefus 'E18' 'Parametres : valeur trop imbriquee.' }
    Skip-N8nEsp $S
    if ($S.I -ge $S.T.Length) { Stop-N8nRefus 'E18' 'Parametres : valeur attendue.' }
    $c = [string]$S.T[$S.I]
    if ($c -ceq "'") {
        $j = $S.T.IndexOf("'", $S.I + 1)
        if ($j -lt 0) { Stop-N8nRefus 'E18' 'Parametres : chaine non fermee.' }
        $v = $S.T.Substring($S.I + 1, $j - $S.I - 1)
        if ($v.Contains('\')) { Stop-N8nRefus 'E18' 'Parametres : chaine non simple.' }
        $S.I = $j + 1
        $S.R = $v
    } elseif ($c -ceq '[') {
        $S.I++
        $liste = New-Object System.Collections.ArrayList
        while ($true) {
            Skip-N8nEsp $S
            if ($S.I -ge $S.T.Length) { Stop-N8nRefus 'E18' 'Parametres : liste non fermee.' }
            if ([string]$S.T[$S.I] -ceq ']') { $S.I++; break }
            if ($liste.Count -gt 0) {
                if ([string]$S.T[$S.I] -cne ',') { Stop-N8nRefus 'E18' 'Parametres : liste invalide.' }
                $S.I++
            }
            Read-N8nJs $S
            [void]$liste.Add($S.R)
        }
        $S.R = $liste.ToArray()
    } elseif ($c -ceq '{') {
        $S.I++
        $o = New-Object 'System.Collections.Specialized.OrderedDictionary'
        $n = 0
        while ($true) {
            Skip-N8nEsp $S
            if ($S.I -ge $S.T.Length) { Stop-N8nRefus 'E18' 'Parametres : objet non ferme.' }
            if ([string]$S.T[$S.I] -ceq '}') { $S.I++; break }
            if ($n -gt 0) {
                if ([string]$S.T[$S.I] -cne ',') { Stop-N8nRefus 'E18' 'Parametres : objet invalide.' }
                $S.I++
                Skip-N8nEsp $S
            }
            if ($S.I -ge $S.T.Length) { Stop-N8nRefus 'E18' 'Parametres : objet non ferme.' }
            if ([string]$S.T[$S.I] -ceq "'") {
                $j = $S.T.IndexOf("'", $S.I + 1)
                if ($j -lt 0) { Stop-N8nRefus 'E18' 'Parametres : cle non fermee.' }
                $cle = $S.T.Substring($S.I + 1, $j - $S.I - 1)
                if ($cle.Contains('\')) { Stop-N8nRefus 'E18' 'Parametres : cle non simple.' }
                $S.I = $j + 1
            } else {
                $m = [regex]::Match($S.T.Substring($S.I), '^[A-Za-z_][A-Za-z0-9_]*')
                if (-not $m.Success) { Stop-N8nRefus 'E18' 'Parametres : cle invalide.' }
                $cle = $m.Value
                $S.I += $m.Length
            }
            Skip-N8nEsp $S
            if ($S.I -ge $S.T.Length -or [string]$S.T[$S.I] -cne ':') { Stop-N8nRefus 'E18' 'Parametres : deux-points attendus.' }
            $S.I++
            Read-N8nJs $S
            if ($o.Contains($cle)) { Stop-N8nRefus 'E18' 'Parametres : cle en double.' }
            $o[$cle] = $S.R
            $n++
        }
        $S.R = $o
    } else {
        $m = [regex]::Match($S.T.Substring($S.I), '^[^,\]\} ]+')
        if (-not $m.Success) { Stop-N8nRefus 'E18' 'Parametres : valeur invalide.' }
        $tok = $m.Value
        $S.I += $m.Length
        if ($tok -ceq 'null') { $S.R = $null }
        elseif ($tok -ceq 'true') { $S.R = $true }
        elseif ($tok -ceq 'false') { $S.R = $false }
        elseif ($tok -cmatch '^-?[0-9]+(\.[0-9]+)?$') { $S.R = [double]::Parse($tok, [System.Globalization.CultureInfo]::InvariantCulture) }
        else { Stop-N8nRefus 'E18' 'Parametres : valeur non litterale.' }
    }
    $S.D--
}

function Read-N8nParametres {
    # E18 : le code du noeud Parametres doit avoir la forme canonique livree (une cle par ligne, litteraux simples). Rend une table ordonnee des 9 valeurs.
    param($Code)
    if ($Code -isnot [string]) { Stop-N8nRefus 'E18' 'Parametres : code absent.' }
    $sig = @()
    foreach ($l in ($Code -split "\r?\n")) {
        $t = $l.Trim()
        if ($t.Length -eq 0) { continue }
        if ($t.StartsWith('//', [System.StringComparison]::Ordinal)) { continue }
        $sig += $t
    }
    if ($sig.Count -lt 3 -or $sig[0] -cne 'return [{ json: {' -or $sig[$sig.Count - 1] -cne '} }];') { Stop-N8nRefus 'E18' 'Parametres : forme non canonique (return [{ json: { ... } }];).' }
    $res = @{}
    for ($i = 1; $i -lt ($sig.Count - 1); $i++) {
        $m = [regex]::Match($sig[$i], '^([a-z_]+): (.+)$')
        if (-not $m.Success) { Stop-N8nRefus 'E18' 'Parametres : ligne non canonique (une cle par ligne, litteraux simples).' }
        $cle = $m.Groups[1].Value
        $val = $m.Groups[2].Value
        if ($val.EndsWith(',', [System.StringComparison]::Ordinal)) { $val = $val.Substring(0, $val.Length - 1) }
        if ($script:ClesParametres -cnotcontains $cle) { Stop-N8nRefus 'E18' 'Parametres : cle inconnue.' }
        if ($res.ContainsKey($cle)) { Stop-N8nRefus 'E18' 'Parametres : cle en double.' }
        $S = @{ T = $val; I = 0; D = 0; R = $null }
        Read-N8nJs $S
        Skip-N8nEsp $S
        if ($S.I -ne $S.T.Length) { Stop-N8nRefus 'E18' 'Parametres : texte residuel apres la valeur.' }
        $res[$cle] = $S.R
    }
    foreach ($k in $script:ClesParametres) { if (-not $res.ContainsKey($k)) { Stop-N8nRefus 'E18' ('Parametres : cle absente : ' + $k + '.') } }
    foreach ($k in @('conducteur_id', 'table_registre_id')) { if ($res[$k] -isnot [string]) { Stop-N8nRefus 'E18' ('Parametres : ' + $k + ' doit etre une chaine.') } }
    $ev = $res['enveloppes_usd']
    if ($ev -isnot [System.Collections.IDictionary]) { Stop-N8nRefus 'E18' 'Parametres : enveloppes_usd doit etre un objet.' }
    foreach ($k in $ev.Keys) { if ($ev[$k] -isnot [double]) { Stop-N8nRefus 'E18' 'Parametres : enveloppes_usd : nombres attendus.' } }
    $ce = $res['campagne_enveloppe']
    if ($ce -isnot [System.Collections.IDictionary]) { Stop-N8nRefus 'E18' 'Parametres : campagne_enveloppe doit etre un objet.' }
    foreach ($k in $ce.Keys) { if ($ce[$k] -isnot [string]) { Stop-N8nRefus 'E18' 'Parametres : campagne_enveloppe : chaines attendues.' } }
    $co = $res['campagnes_ouvertes']
    if ($co -isnot [System.Array]) { Stop-N8nRefus 'E18' 'Parametres : campagnes_ouvertes doit etre une liste.' }
    foreach ($x in $co) { if ($x -isnot [string]) { Stop-N8nRefus 'E18' 'Parametres : campagnes_ouvertes : chaines attendues.' } }
    if ($null -ne $res['ouvert_jusqu_au'] -and $res['ouvert_jusqu_au'] -isnot [string]) { Stop-N8nRefus 'E18' 'Parametres : ouvert_jusqu_au : null ou chaine.' }
    if ($res['fenetre_requete_usd'] -isnot [double]) { Stop-N8nRefus 'E18' 'Parametres : fenetre_requete_usd : nombre attendu.' }
    $bj = $res['bornes_jetons']
    if ($bj -isnot [System.Collections.IDictionary] -or $bj.Count -ne 2 -or -not $bj.Contains('entree') -or -not $bj.Contains('sortie') -or $bj['entree'] -isnot [double] -or $bj['sortie'] -isnot [double]) { Stop-N8nRefus 'E18' 'Parametres : bornes_jetons : { entree, sortie } attendu.' }
    if ($null -ne $res['tarif_embedding_usd_par_million'] -and $res['tarif_embedding_usd_par_million'] -isnot [double]) { Stop-N8nRefus 'E18' 'Parametres : tarif_embedding_usd_par_million : null ou nombre.' }
    return $res
}

function Get-N8nNoeudParametres {
    param($Wf)
    # D-A2 : nom lu comme chaine exacte (un nom ["Parametres..."] n'est pas le noeud Parametres) ; nodes doit etre un tableau.
    foreach ($n in (Get-N8nListeNoeuds $Wf)) { if ((Get-N8nChaine $n 'name') -ceq $script:NomParametres) { return $n } }
    return $null
}

function Read-N8nParametresDuWf {
    # Rend les valeurs de Parametres du workflow, ou $null si le noeud est absent. Refus E18 si le noeud n'est pas un noeud de code canonique.
    param($Wf)
    $n = Get-N8nNoeudParametres $Wf
    if ($null -eq $n) { return $null }
    if ((Get-N8nChaine $n 'type') -cne ($script:PrefixeType + 'code')) { Stop-N8nRefus 'E18' 'Parametres : le noeud doit etre un noeud de code.' }
    $pn = Get-N8nBrut $n 'parameters'
    if (-not (Test-N8nType $pn 'objet')) { Stop-N8nRefus 'E18' 'Parametres : parameters doit etre un objet.' }
    return (Read-N8nParametres -Code (Get-N8nBrut $pn 'jsCode'))
}

function Test-N8nEgalNombres {
    param($A, $B)
    return (($A -is [double]) -and ($B -is [double]) -and ([double]$A -eq [double]$B))
}

function Test-N8nParametresE18 {
    # Valeurs : plafonds de la politique, pas d'enveloppe nouvelle, bornes / fenetre / tarif egaux a l'etat actuel (premier import : politique, tarif null), echeance <= 7 jours.
    param($P, $PEtat, [bool]$PremierImport)
    $pol = $script:Ctx.Pol
    foreach ($k in $P['enveloppes_usd'].Keys) {
        if (-not $pol.Plafonds.ContainsKey([string]$k)) { Stop-N8nRefus 'E18' ('enveloppe nouvelle ou inconnue : ' + $k + '.') }
        if ([double]$P['enveloppes_usd'][$k] -gt $pol.Plafonds[[string]$k]) { Stop-N8nRefus 'E18' ('plafond de l enveloppe ' + $k + ' superieur a la politique.') }
        if ([double]$P['enveloppes_usd'][$k] -lt 0) { Stop-N8nRefus 'E18' 'enveloppe negative.' }
    }
    foreach ($k in $P['campagne_enveloppe'].Keys) {
        if (-not $P['enveloppes_usd'].Contains([string]$P['campagne_enveloppe'][$k])) { Stop-N8nRefus 'E18' ('campagne_enveloppe vise une enveloppe inexistante : ' + $k + '.') }
    }
    if ($PremierImport) {
        if (-not (Test-N8nEgalNombres $P['bornes_jetons']['entree'] $pol.BornesEntree) -or -not (Test-N8nEgalNombres $P['bornes_jetons']['sortie'] $pol.BornesSortie)) { Stop-N8nRefus 'E18' 'premier import : bornes_jetons differentes de la politique.' }
        if (-not (Test-N8nEgalNombres $P['fenetre_requete_usd'] $pol.Fenetre)) { Stop-N8nRefus 'E18' 'premier import : fenetre_requete_usd differente de la politique.' }
        if ($null -ne $P['tarif_embedding_usd_par_million']) { Stop-N8nRefus 'E18' 'premier import : tarif d embedding a laisser a null (Kris seul le renseigne).' }
    } else {
        if (-not (Test-N8nEgalNombres $P['bornes_jetons']['entree'] $PEtat['bornes_jetons']['entree']) -or -not (Test-N8nEgalNombres $P['bornes_jetons']['sortie'] $PEtat['bornes_jetons']['sortie'])) { Stop-N8nRefus 'E18' 'bornes_jetons differentes de l etat actuel.' }
        if (-not (Test-N8nEgalNombres $P['fenetre_requete_usd'] $PEtat['fenetre_requete_usd'])) { Stop-N8nRefus 'E18' 'fenetre_requete_usd differente de l etat actuel.' }
        $a = $P['tarif_embedding_usd_par_million']; $b = $PEtat['tarif_embedding_usd_par_million']
        if (-not (($null -eq $a -and $null -eq $b) -or (Test-N8nEgalNombres $a $b))) { Stop-N8nRefus 'E18' 'tarif_embedding_usd_par_million different de l etat actuel (Kris seul).' }
    }
    $oj = $P['ouvert_jusqu_au']
    if ($null -ne $oj) {
        if ($oj -cnotmatch '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$') { Stop-N8nRefus 'E18' 'ouvert_jusqu_au : date ISO 8601 avec decalage horaire, ou null.' }
        $d = [DateTimeOffset]::MinValue
        if (-not [DateTimeOffset]::TryParse($oj, [System.Globalization.CultureInfo]::InvariantCulture, [System.Globalization.DateTimeStyles]::None, [ref]$d)) { Stop-N8nRefus 'E18' 'ouvert_jusqu_au illisible.' }
        if ($d -gt [DateTimeOffset]::UtcNow.AddDays(7)) { Stop-N8nRefus 'E18' 'ouvert_jusqu_au : plus de 7 jours apres l appel.' }
    }
}

# ---------------------------------------------------------------- empreintes de reference (E19)

function Read-N8nFichierMain {
    # E19, C3, C5 : un fichier de reference est lu sur la branche main (git show), jamais dans la copie de travail. Chemin constant (jamais fourni par l'appelant).
    # Rend $null si git echoue (fichier absent de main, par exemple) ; l'appelant decide s'il s'agit d'une erreur technique ou d'une liste vide.
    param([string]$Chemin)
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = 'git'
    # C7 : refs/heads/main (une etiquette nommee main ne l'emporte pas) ; --no-replace-objects (aucun objet de remplacement) ;
    # aucune variable GIT_* heritee (GIT_DIR, GIT_NAMESPACE, GIT_REPLACE_REF_BASE, GIT_OBJECT_DIRECTORY, GIT_ALTERNATE_OBJECT_DIRECTORIES, GIT_CONFIG*...).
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

function Read-N8nEmpreintesMain {
    # E19 : le fichier d'empreintes est lu sur la branche main.
    $t = Read-N8nFichierMain -Chemin $script:ReferenceEmpreintes
    if ($null -eq $t) { Stop-N8nTech 'empreintes de reference illisibles sur main.' }
    return $t
}

function Read-N8nAppelantMain {
    # C3 : l'appelant de reference est lu sur la branche main.
    $t = Read-N8nFichierMain -Chemin $script:ReferenceAppelant
    if ($null -eq $t) { Stop-N8nTech 'appelant de reference illisible sur main.' }
    return $t
}

function Read-N8nCodesAdmisMain {
    # C5 : la liste des codes admis (E15) est lue sur la branche main ; absente ou illisible, elle est vide (aucune admission).
    $t = Read-N8nFichierMain -Chemin $script:ReferenceCodesAdmis
    if ($null -eq $t) { return '' }
    return $t
}

function ConvertFrom-N8nEmpreintes {
    param([string]$Texte)
    $d = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)
    foreach ($l in ($Texte -split "\r?\n")) {
        if (-not $l.Trim()) { continue }
        $m = [regex]::Match($l, '^([0-9a-f]{64})  (.+)$')
        if (-not $m.Success) { Stop-N8nTech 'fichier d empreintes de reference illisible.' }
        $d[$m.Groups[2].Value] = $m.Groups[1].Value
    }
    if ($d.Count -eq 0) { Stop-N8nTech 'fichier d empreintes de reference vide.' }
    return $d
}

function Test-N8nGardeAppelant {
    # E19 : pour un workflow portant le credential jeton, le code de chaque noeud de code autre que Parametres a l'empreinte de reference (main) ; aucun noeud de garde ne manque.
    param($Wf)
    $texte = & $script:Ctx.EmpreintesRef
    $ref = ConvertFrom-N8nEmpreintes -Texte ([string]$texte)
    $vus = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    # D-A2 : type, nom et code lus sans deroulement ; un nom ou un code en tableau n'est pas une chaine.
    foreach ($n in (Get-N8nListeNoeuds $Wf)) {
        if ((Get-N8nChaine $n 'type') -cne ($script:PrefixeType + 'code')) { continue }
        $nom = Get-N8nChaine $n 'name'
        if ($null -eq $nom) { Stop-N8nRefus 'E19' 'noeud de code sans nom.' }
        if ($nom -ceq $script:NomParametres) { continue }
        $pn = Get-N8nBrut $n 'parameters'
        $code = $null
        if (Test-N8nType $pn 'objet') { $code = Get-N8nBrut $pn 'jsCode' }
        if ($code -isnot [string]) { Stop-N8nRefus 'E19' 'noeud de code sans code.' }
        if (-not $ref.ContainsKey($nom)) { Stop-N8nRefus 'E19' ('noeud de code absent de la reference : ' + $nom + '.') }
        if ((Get-N8nSha256 -Texte $code) -cne $ref[$nom]) { Stop-N8nRefus 'E19' ('empreinte du code differente de la reference (main) : ' + $nom + '.') }
        [void]$vus.Add($nom)
    }
    foreach ($k in $ref.Keys) {
        if ($k -ceq $script:NomParametres) { continue }
        if (-not $vus.Contains($k)) { Stop-N8nRefus 'E19' ('noeud de garde absent : ' + $k + '.') }
    }
    # C3 : les empreintes ne figent que le code ; la structure (noeuds, parametres, indicateurs, connexions) est figee sur l'appelant de reference lu sur main.
    Test-N8nStructureAppelant -Wf $Wf
}

function ConvertTo-N8nCanon {
    # JSON canonique (cles triees, ordre ordinal) d'une valeur, pour comparer deux structures. $ExclureCles : cles du premier niveau ignorees.
    param($V, [int]$Profondeur = 0, [string[]]$ExclureCles = @())
    if ($Profondeur -gt 80) { Stop-N8nRefus 'E19' 'structure trop profonde.' }
    if ($null -eq $V) { return 'null' }
    if ($V -is [string]) { return (ConvertTo-Json -InputObject $V -Compress) }
    if ($V -is [bool]) { if ($V) { return 'true' } else { return 'false' } }
    if ($V -is [ValueType]) { return [System.Convert]::ToString($V, [System.Globalization.CultureInfo]::InvariantCulture) }
    if ($V -is [System.Array]) {
        $parts = New-Object System.Collections.ArrayList
        foreach ($x in $V) { [void]$parts.Add((ConvertTo-N8nCanon -V $x -Profondeur ($Profondeur + 1))) }
        return ('[' + ($parts.ToArray() -join ',') + ']')
    }
    $noms = @(Get-N8nNoms $V | Where-Object { $ExclureCles -cnotcontains $_ })
    $tri = [string[]]$noms
    [System.Array]::Sort($tri, [System.StringComparer]::Ordinal)
    $parts = New-Object System.Collections.ArrayList
    foreach ($n in $tri) { [void]$parts.Add((ConvertTo-Json -InputObject $n -Compress) + ':' + (ConvertTo-N8nCanon -V (Get-N8nBrut $V $n) -Profondeur ($Profondeur + 1))) }
    return ('{' + ($parts.ToArray() -join ',') + '}')
}

function Get-N8nSignatureNoeud {
    # C3 : type, typeVersion, parametres (hors chemin du webhook et code de Parametres, couverts par E16 et E18) et indicateurs. Exclus : id, position, webhookId, notes, credentials (E10).
    param($N)
    # D-A1 : lecture sans deroulement des tableaux (Get-N8nBrut) ; tableau, objet, scalaire, null et absent restent distincts.
    # D-A2 : type et nom lus comme chaines exactes (un tableau ne declenche aucune exclusion).
    $type = Get-N8nChaine $N 'type'
    $nom = Get-N8nChaine $N 'name'
    $excl = @()
    if ($type -ceq ($script:PrefixeType + 'webhook')) { $excl = @('path') }
    if ($type -ceq ($script:PrefixeType + 'code') -and $nom -ceq $script:NomParametres) { $excl = @('jsCode') }
    # N7 (SEC-NE-26d) : la comparaison porte sur TOUTES les cles du noeud, avec la casse exacte (une cle inconnue : Foo, extendsCredential, rewireOutputLogTo, Type... ne peut plus echapper).
    # Seules sont exclues les cles deja admises : id, position, webhookId, notes (et notesInFlow, son indicateur d'affichage), credentials (E10) ; et, dans parameters, le chemin du webhook (E16) et le code de Parametres (E18).
    if (-not (Test-N8nObjet $N)) { return ('noeud=' + (ConvertTo-N8nCanon -V $N)) }
    $s = ''
    $tri = [string[]]@(Get-N8nNoms $N | Where-Object { $script:CleNoeudHorsSignature -cnotcontains $_ })
    [System.Array]::Sort($tri, [System.StringComparer]::Ordinal)
    foreach ($f in $tri) {
        $v = Get-N8nBrut $N $f
        # N7-a (SEC-NE-26e) : le nom de la cle est encode en JSON, pour qu'une cle contenant = ou ; ne puisse pas imiter d'autres cles (la concatenation devient injective).
        $fe = ConvertTo-Json -InputObject ([string]$f) -Compress
        if ($f -ceq 'parameters') { $s += ';' + $fe + '=' + (ConvertTo-N8nCanon -V $v -ExclureCles $excl) } else { $s += ';' + $fe + '=' + (ConvertTo-N8nCanon -V $v) }
    }
    return $s
}

function Test-N8nStructureAppelant {
    # C3 : meme ensemble de noms de noeuds, meme signature par noeud, memes connexions que l'appelant de reference (main). Sinon refus E19.
    param($Wf)
    $texte = & $script:Ctx.AppelantRef
    try { $ref = ConvertFrom-Json -InputObject ([string]$texte) } catch { Stop-N8nTech 'appelant de reference illisible (JSON).' }
    if (-not (Test-N8nObjet $ref)) { Stop-N8nTech 'appelant de reference invalide.' }
    Assert-N8nCasseContenu $ref 'TECH'
    $refNodes = Get-N8nBrut $ref 'nodes'
    if ($null -eq $refNodes -or $refNodes -isnot [System.Array] -or $refNodes.Count -eq 0) { Stop-N8nTech 'appelant de reference sans noeuds.' }
    $sigRef = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)
    foreach ($n in $refNodes) {
        $nm = Get-N8nChaine $n 'name'
        if ($null -eq $nm -or $sigRef.ContainsKey($nm)) { Stop-N8nTech 'appelant de reference invalide (noms de noeuds).' }
        $sigRef[$nm] = Get-N8nSignatureNoeud -N $n
    }
    $vus = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    # D-A2 : nodes = tableau ; nom de chaque noeud = chaine exacte (un nom en tableau est refuse, il n'est pas le nom de la reference).
    $nodes = Get-N8nListeNoeuds $Wf
    foreach ($n in $nodes) {
        $nm = Get-N8nChaine $n 'name'
        if ($null -eq $nm) { Stop-N8nRefus 'E19' 'structure de l appelant : nom de noeud absent ou qui n est pas une chaine.' }
        if (-not $sigRef.ContainsKey($nm)) { Stop-N8nRefus 'E19' ('structure de l appelant : noeud absent de la reference (main) : ' + $nm + '.') }
        if ((Get-N8nSignatureNoeud -N $n) -cne $sigRef[$nm]) { Stop-N8nRefus 'E19' ('structure de l appelant : noeud different de la reference (main) : ' + $nm + '.') }
        [void]$vus.Add($nm)
    }
    foreach ($k in $sigRef.Keys) { if (-not $vus.Contains($k)) { Stop-N8nRefus 'E19' ('structure de l appelant : noeud de la reference absent : ' + $k + '.') } }
    if ((ConvertTo-N8nCanon -V (Get-N8nBrut $Wf 'connections')) -cne (ConvertTo-N8nCanon -V (Get-N8nBrut $ref 'connections'))) { Stop-N8nRefus 'E19' 'structure de l appelant : connexions differentes de la reference (main).' }
}

# ---------------------------------------------------------------- contenu du workflow (E9 a E20, E27)

function Test-N8nTexteInterdit {
    # E15 : parcourt toutes les valeurs de texte d'un parametre (code et expressions).
    # C5 : $CodeAdmis (code exact d'un noeud admis par la liste lue sur main) ne leve QUE le motif require( pour cette seule chaine ; tous les autres motifs restent refuses.
    param($V, [int]$Profondeur = 0, $CodeAdmis = $null)
    if ($Profondeur -gt 60) { Stop-N8nRefus 'E15' 'parametre trop profond.' }
    if ($null -eq $V) { return }
    if ($V -is [string]) {
        $admis = (($CodeAdmis -is [string]) -and ($V -ceq $CodeAdmis))
        foreach ($f in $script:FragmentsInterdits) {
            if ($V.IndexOf($f, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { Stop-N8nRefus 'E15' ('fragment interdit dans un parametre : ' + $f) }
        }
        foreach ($m in $script:MotifsInterdits) {
            if ($admis -and ($m -ceq $script:MotifRequire)) { continue }
            if ([regex]::IsMatch($V, $m, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)) { Stop-N8nRefus 'E15' ('motif interdit dans un parametre : ' + $m) }
        }
        return
    }
    if ($V -is [System.Array]) { foreach ($x in $V) { Test-N8nTexteInterdit -V $x -Profondeur ($Profondeur + 1) -CodeAdmis $CodeAdmis }; return }
    if (Test-N8nObjet $V) { foreach ($n in (Get-N8nNoms $V)) { Test-N8nTexteInterdit -V (Get-N8nBrut $V $n) -Profondeur ($Profondeur + 1) -CodeAdmis $CodeAdmis } }
}

function ConvertFrom-N8nCodesAdmis {
    # C5 (A1-b) : une ligne par code admis : <sha256 du jsCode, UTF-8>  <nom du noeud>  <candidat>. Lignes vides et commentaires (#) ignores.
    # Une ligne mal formee rend tout le fichier illisible : aucune admission (E15 s'applique sans exception).
    param([string]$Texte)
    $d = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)
    foreach ($l in ($Texte -split "\r?\n")) {
        $t = $l.TrimEnd()
        if (-not $t.Trim()) { continue }
        if ($t.TrimStart().StartsWith('#', [System.StringComparison]::Ordinal)) { continue }
        $m = [regex]::Match($t, '^([0-9a-f]{64})  (.+)  (\S+)$')
        if (-not $m.Success) { return (New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)) }
        $d[$m.Groups[1].Value + '|' + $m.Groups[2].Value] = $m.Groups[3].Value
    }
    return $d
}

function Get-N8nCodesAdmis {
    # C5 : liste lue sur main (une seule fois par execution). Absente ou illisible : liste vide, donc aucune admission.
    if ($null -ne $script:Ctx.CodesAdmis) { return $script:Ctx.CodesAdmis }
    $liste = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal)
    try {
        $texte = & $script:Ctx.CodesAdmisRef
        $liste = ConvertFrom-N8nCodesAdmis -Texte ([string]$texte)
    } catch { $liste = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([System.StringComparer]::Ordinal) }
    $script:Ctx.CodesAdmis = $liste
    return $liste
}

function Get-N8nCodeAdmisDuNoeud {
    # C5 : rend le code exact du noeud s'il est admis (noeud code JavaScript, empreinte ET nom presents dans la liste lue sur main), sinon $null. Journalise le nom.
    param($N, $Params, [string]$Court)
    if ($Court -cne 'code') { return $null }
    # D-A2 : code, language et nom lus sans deroulement ; un code, un language ou un nom en tableau n'est jamais admis.
    $code = Get-N8nBrut $Params 'jsCode'
    if ($code -isnot [string]) { return $null }
    if (-not [regex]::IsMatch($code, $script:MotifRequire, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)) { return $null }
    $lang = Get-N8nBrut $Params 'language'
    if ((Test-N8nProp $Params 'language') -and ($lang -isnot [string] -or $lang -cne 'javaScript')) { return $null }
    $liste = Get-N8nCodesAdmis
    $nom = Get-N8nChaine $N 'name'
    if ($null -eq $nom) { return $null }
    if (-not $liste.ContainsKey((Get-N8nSha256 -Texte $code) + '|' + $nom)) { return $null }
    if ($script:Ctx.E15Admis -cnotcontains $nom) { [void]$script:Ctx.E15Admis.Add($nom) }
    return $code
}

function Get-N8nValeurLocator {
    # Valeur d'un parametre de type "resource locator" ({ __rl, mode, value }) ou d'une chaine simple.
    param($V)
    # D-A2 : $V doit etre la valeur BRUTE (Get-N8nBrut) : chaine, ou objet dont value est exactement une chaine. Tout autre type (tableau compris) : $null.
    if ($V -is [string]) { return $V }
    if (-not (Test-N8nObjet $V)) { return $null }
    return (Get-N8nChaine $V 'value')
}

function Test-N8nNoeud {
    param($N, $P, [string]$Operation)
    $pol = $script:Ctx.Pol
    # D-A2 : chaque champ controle est lu par Get-N8nBrut (ou Get-N8nChaine) puis soumis a un type exact ; tout autre type est refuse.
    $type = Get-N8nBrut $N 'type'
    if ($type -isnot [string] -or -not $type.StartsWith($script:PrefixeType, [System.StringComparison]::Ordinal)) {
        $aff = [string]$type; if ($aff.Length -gt 60) { $aff = $aff.Substring(0, 60) }
        Stop-N8nRefus 'E11' ('type de noeud non admis : ' + $aff)
    }
    $court = $type.Substring($script:PrefixeType.Length)
    if ($script:TypesAdmis -cnotcontains $court) { Stop-N8nRefus 'E11' ('type de noeud non admis : ' + $court) }
    # parameters : objet (absent admis) ; un tableau, meme a un element, un null, une chaine ou un nombre est refuse.
    $params = Get-N8nOptObjet $N 'parameters' 'E11' 'parameters : objet attendu.'
    # credentials : objet (absent admis) ; un tableau, meme vide ou a un element, un null, une chaine est refuse.
    $creds = Get-N8nOptObjet $N 'credentials' 'E10' 'credentials : objet attendu.'
    # E10 : identifiant ET type dans la liste blanche ; le jeton seulement sur un noeud webhook.
    if ($null -ne $creds) {
        foreach ($cn in (Get-N8nNoms $creds)) {
            $cv = Get-N8nBrut $creds $cn
            if (-not (Test-N8nType $cv 'objet')) { Stop-N8nRefus 'E10' ('credential : objet attendu (type ' + $cn + ').') }
            $cid = Get-N8nChaine $cv 'id'
            if ($null -eq $cid -or -not $cid) { Stop-N8nRefus 'E10' ('credential sans identifiant (type ' + $cn + ').') }
            $ent = $null
            foreach ($e in $pol.Credentials) { if (($e.Id -ceq $cid) -and ($e.Type -ceq $cn)) { $ent = $e; break } }
            if ($null -eq $ent) { Stop-N8nRefus 'E10' ('credential hors liste blanche (identifiant et type) : ' + $cid + ' / ' + $cn) }
            if ($ent.SeulementNoeud -and ($ent.SeulementNoeud -cne $court)) { Stop-N8nRefus 'E10' ('credential ' + $cid + ' admis seulement sur un noeud ' + $ent.SeulementNoeud + '.') }
        }
    }
    # C4 (E11) : un noeud code ne porte que du JavaScript (language absent ou javaScript) ; le noeud merge refuse le mode combineBySql (SQL execute dans le processus n8n).
    if ($court -ceq 'code') {
        $lang = Get-N8nBrut $params 'language'
        if ((Test-N8nProp $params 'language') -and ($lang -isnot [string] -or $lang -cne 'javaScript')) { Stop-N8nRefus 'E11' 'noeud code : JavaScript seulement (language absent ou javaScript).' }
    }
    if ($court -ceq 'merge') {
        $mmode = Get-N8nBrut $params 'mode'
        if ((Test-N8nProp $params 'mode') -and ($mmode -isnot [string] -or $mmode.StartsWith('=', [System.StringComparison]::Ordinal) -or $mmode.IndexOf('combineBySql', [System.StringComparison]::OrdinalIgnoreCase) -ge 0)) { Stop-N8nRefus 'E11' 'noeud merge : mode combineBySql ou expression de mode refuses (le mode est une chaine).' }
    }
    # C5 (E15) : un code admis par la liste lue sur main ne leve que le motif require( (voir Get-N8nCodeAdmisDuNoeud).
    $codeAdmis = Get-N8nCodeAdmisDuNoeud -N $N -Params $params -Court $court
    Test-N8nTexteInterdit -V $params -CodeAdmis $codeAdmis
    if ($court -ceq 'executeWorkflow') {
        $src = Get-N8nBrut $params 'source'
        if ((Test-N8nProp $params 'source') -and ($src -isnot [string] -or $src -cne 'database')) { Stop-N8nRefus 'E12' 'executeWorkflow : source database seulement (chaine).' }
        $w = Get-N8nValeurLocator (Get-N8nBrut $params 'workflowId')
        if ([string]::IsNullOrEmpty($w)) { Stop-N8nRefus 'E12' 'executeWorkflow : workflowId absent.' }
        if ($w.StartsWith('=', [System.StringComparison]::Ordinal)) {
            if ($w -cne (Get-N8nExprParametre 'conducteur_id')) { Stop-N8nRefus 'E12' 'executeWorkflow : expression non admise.' }
            if ($null -eq $P) { Stop-N8nRefus 'E12' 'executeWorkflow : noeud Parametres absent.' }
            if (-not (Test-N8nIdConforme -Id ([string]$P['conducteur_id']))) { Stop-N8nRefus 'E12' 'executeWorkflow : conducteur_id hors perimetre.' }
        } elseif ($pol.Cibles -ccontains $w) {
            # cible admise hors perimetre
        } elseif (-not (Test-N8nIdConforme -Id $w)) { Stop-N8nRefus 'E12' ('executeWorkflow : cible hors perimetre : ' + $w) }
    }
    if ($court -ceq 'httpRequest') {
        $url = Get-N8nBrut $params 'url'
        if ($url -isnot [string] -or [string]::IsNullOrEmpty($url) -or $url.Contains('{{') -or $url.StartsWith('=', [System.StringComparison]::Ordinal)) { Stop-N8nRefus 'E13' 'httpRequest : url litterale exigee.' }
        $u = $null
        if (-not [System.Uri]::TryCreate($url, [System.UriKind]::Absolute, [ref]$u)) { Stop-N8nRefus 'E13' 'httpRequest : url invalide.' }
        if ($u.Scheme -ne 'https' -or $u.UserInfo -or -not $u.IsDefaultPort) { Stop-N8nRefus 'E13' 'httpRequest : https (port par defaut), sans identifiant.' }
        if ($pol.Hotes -cnotcontains $u.Host.ToLowerInvariant()) { Stop-N8nRefus 'E13' ('httpRequest : hote hors liste blanche : ' + $u.Host) }
        # N3 (SEC-NE-26b) : ni proxy, ni certificats non verifies.
        # options : objet (absent admis). proxy : null ou chaine vide ; allowUnauthorizedCerts : null ou false (booleen exact) ; tout tableau est refuse.
        $opts = Get-N8nOptObjet $params 'options' 'E13' 'httpRequest : options : objet attendu.'
        if ($null -ne $opts) {
            $px = Get-N8nBrut $opts 'proxy'
            if ($null -ne $px -and -not (($px -is [string]) -and [string]::IsNullOrEmpty($px))) { Stop-N8nRefus 'E13' 'httpRequest : options.proxy refuse.' }
            $uc = Get-N8nBrut $opts 'allowUnauthorizedCerts'
            if ($null -ne $uc -and -not (($uc -is [bool]) -and -not $uc)) { Stop-N8nRefus 'E13' 'httpRequest : allowUnauthorizedCerts refuse.' }
        }
        # authentication : chaine (none ou predefinedCredentialType) ; null et absent valent none ; tout autre type est refuse.
        $auth = Get-N8nBrut $params 'authentication'
        if ($null -ne $auth -and ($auth -isnot [string] -or $auth -cne 'none')) {
            if ($auth -isnot [string] -or $auth -cne 'predefinedCredentialType') { Stop-N8nRefus 'E13' 'httpRequest : authentification none ou predefinedCredentialType seulement (chaine).' }
            $nct = Get-N8nBrut $params 'nodeCredentialType'
            if ($nct -isnot [string] -or -not (Test-N8nType (Get-N8nBrut $creds $nct) 'objet')) { Stop-N8nRefus 'E13' 'httpRequest : credential predefini absent du noeud.' }
        }
    }
    if ($court -ceq 'dataTable') {
        $t = Get-N8nValeurLocator (Get-N8nBrut $params 'dataTableId')
        if ([string]::IsNullOrEmpty($t)) { Stop-N8nRefus 'E14' 'dataTable : dataTableId absent.' }
        if ($t.StartsWith('=', [System.StringComparison]::Ordinal)) {
            if ($t -cne (Get-N8nExprParametre 'table_registre_id')) { Stop-N8nRefus 'E14' 'dataTable : expression non admise.' }
            if ($null -eq $P) { Stop-N8nRefus 'E14' 'dataTable : noeud Parametres absent.' }
            if ($pol.Tables -cnotcontains [string]$P['table_registre_id']) { Stop-N8nRefus 'E14' 'dataTable : table_registre_id hors liste blanche.' }
        } elseif ($pol.Tables -cnotcontains $t) { Stop-N8nRefus 'E14' ('dataTable : table hors liste blanche : ' + $t) }
    }
    if ($court -ceq 'webhook') {
        if ((Get-N8nChaine $params 'authentication') -cne 'headerAuth') { Stop-N8nRefus 'E16' 'webhook : authentification headerAuth exigee (chaine).' }
        if (-not (Test-N8nType (Get-N8nBrut $creds 'httpHeaderAuth') 'objet')) { Stop-N8nRefus 'E16' 'webhook : credential headerAuth exige.' }
        $path = Get-N8nBrut $params 'path'
        if ($path -isnot [string] -or $path -cnotmatch '^[A-Za-z0-9-]+$') { Stop-N8nRefus 'E16' 'webhook : chemin en lettres, chiffres et tirets seulement.' }
    }
}

function Test-N8nPorteJeton {
    param($N)
    # D-A2 : credentials objet exact, entree objet exacte, identifiant chaine exacte ; sinon le noeud ne porte pas le jeton (et Test-N8nNoeud le refuse avant).
    $creds = Get-N8nBrut $N 'credentials'
    if (-not (Test-N8nType $creds 'objet')) { return $false }
    foreach ($cn in (Get-N8nNoms $creds)) {
        $cid = Get-N8nChaine (Get-N8nBrut $creds $cn) 'id'
        if ($null -eq $cid) { continue }
        foreach ($e in $script:Ctx.Pol.Credentials) { if ($e.Role -ceq 'jeton' -and $e.Id -ceq $cid -and $e.Type -ceq $cn) { return $true } }
    }
    return $false
}

function Get-N8nCheminsJeton {
    # Chemins des noeuds webhook qui portent le credential jeton (tries).
    param($Wf)
    $l = @()
    # D-A2 : type et chemin lus comme chaines exactes (chemin en tableau : chaine vide, qui differe de tout chemin valide).
    foreach ($n in (Get-N8nListeNoeuds $Wf)) {
        if ((Get-N8nChaine $n 'type') -ceq ($script:PrefixeType + 'webhook') -and (Test-N8nPorteJeton $n)) {
            $pn = Get-N8nBrut $n 'parameters'
            $cp = $null
            if (Test-N8nType $pn 'objet') { $cp = Get-N8nChaine $pn 'path' }
            $l += [string]$cp
        }
    }
    return @($l | Sort-Object)
}

function Test-N8nPinData {
    # E20 : aucun champ pinData contenant le mot jeton ou un en-tete X-NILS-Campagne.
    param($Pin)
    if ($null -eq $Pin) { return }
    # D-A2 : $Pin est la valeur BRUTE (Get-N8nBrut) : un tableau est serialise tel quel et balaye en entier. Aucun type n'est exige : pinData n'est jamais emis
    # (New-N8nCorps) et la sortie de `lire` (N6) le remplace par une chaine que `modifier` doit pouvoir relire ; seul le contenu (jeton, en-tete de campagne) est controle.
    $pt = ConvertTo-Json -InputObject $Pin -Depth 100 -Compress
    if ($pt.IndexOf('jeton', [System.StringComparison]::OrdinalIgnoreCase) -ge 0 -or $pt.IndexOf('X-NILS-Campagne', [System.StringComparison]::OrdinalIgnoreCase) -ge 0) { Stop-N8nRefus 'E20' 'pinData : jeton ou en-tete de campagne interdit.' }
}

function Test-N8nContenu {
    # E9 a E20 (et E27) sur un contenu : nouveau corps (creer, modifier) ou etat actuel (publier). $Etat = etat actuel pour modifier ; $null pour creer.
    param($Wf, $Etat, [string]$Operation)
    # D-A3 : avant toute lecture, aucune cle controlee (workflow, noeuds, parameters, credentials, reglages) n'est ecrite dans une autre casse, ni dans le contenu soumis ni dans l'etat actuel.
    Assert-N8nCasseContenu $Wf
    if ($null -ne $Etat) { Assert-N8nCasseContenu $Etat }
    $nodes = Get-N8nListeNoeuds $Wf
    $vus = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::Ordinal)
    foreach ($n in $nodes) {
        # D-A2 : chaque noeud est un objet, son nom une chaine exacte (un nom ["x"] est refuse, il n'est pas lu comme "x").
        if (-not (Test-N8nType $n 'objet')) { Stop-N8nRefus 'E20' 'noeud : objet attendu.' }
        $nm = Get-N8nChaine $n 'name'
        if ($null -eq $nm -or [string]::IsNullOrEmpty($nm)) { Stop-N8nRefus 'E20' 'noeud sans nom.' }
        if (-not $vus.Add($nm)) { Stop-N8nRefus 'E20' 'noms de noeuds non uniques.' }
    }
    # D-A2 : connections est un objet (absent admis) ; sur creer et modifier, New-N8nCorps l'a deja refuse (E9) ; sur publier, c'est ce controle.
    [void](Get-N8nOptObjet $Wf 'connections' 'E20' 'connections : objet attendu.')
    Test-N8nPinData -Pin (Get-N8nBrut $Wf 'pinData')
    $P = Read-N8nParametresDuWf $Wf
    $portejeton = $false
    foreach ($n in $nodes) {
        Test-N8nNoeud -N $n -P $P -Operation $Operation
        if (Test-N8nPorteJeton $n) { $portejeton = $true }
    }
    # E16 : sur creer, un noeud webhook portant le jeton est refuse (un nouvel appelant ne peut etre cree par un agent) ; sur modifier, son chemin est inchange.
    $chemins = Get-N8nCheminsJeton $Wf
    if ($Operation -eq 'creer' -and @($chemins).Count -gt 0) { Stop-N8nRefus 'E16' 'creer : un webhook portant le credential jeton ne peut pas etre cree par un agent.' }
    if ($Operation -eq 'modifier') {
        $anciens = Get-N8nCheminsJeton $Etat
        if ((@($anciens) -join '|') -cne (@($chemins) -join '|')) { Stop-N8nRefus 'E16' 'modifier : le chemin du webhook portant le jeton doit rester inchange.' }
    }
    # E17 : reglages.
    # D-A2 : settings est un objet (absent admis) ; chaque reglage controle est lu sans deroulement et soumis a son type exact.
    $s = Get-N8nOptObjet $Wf 'settings' 'E17' 'settings : objet attendu.'
    $ew = Get-N8nBrut $s 'errorWorkflow'
    if ($null -ne $ew) {
        if ($ew -isnot [string]) { Stop-N8nRefus 'E17' 'errorWorkflow : identifiant attendu (chaine).' }
        if ($ew -ne '' -and -not (Test-N8nIdConforme -Id $ew)) { Stop-N8nRefus 'E17' 'errorWorkflow : cible hors perimetre.' }
    }
    $cpol = Get-N8nBrut $s 'callerPolicy'
    if ((Test-N8nProp $s 'callerPolicy') -and $null -ne $cpol -and $cpol -isnot [string]) { Stop-N8nRefus 'E17' 'callerPolicy : chaine attendue.' }
    if ($cpol -ceq 'any') { Stop-N8nRefus 'E17' 'callerPolicy : any interdit.' }
    $mcp = Get-N8nBrut $s 'availableInMCP'
    if ($null -ne $mcp -and ($mcp -isnot [bool] -or $mcp)) { Stop-N8nRefus 'E17' 'availableInMCP doit etre absent ou false.' }
    # D-113 (N8N-C6) : l'enregistrement des executions reussies, echouees et manuelles est EXIGE active sur tout workflow du perimetre (remplace l'ancienne exigence B1 "ne pas enregistrer").
    # Un reglage absent est refuse : la valeur par defaut de l'instance n'est pas une garantie (creer pose les trois reglages avant ce controle).
    if ((Get-N8nChaine $s 'saveDataSuccessExecution') -cne 'all') { Stop-N8nRefus 'E17' 'saveDataSuccessExecution doit valoir all (D-113).' }
    if ((Get-N8nChaine $s 'saveDataErrorExecution') -cne 'all') { Stop-N8nRefus 'E17' 'saveDataErrorExecution doit valoir all (D-113).' }
    $sm = Get-N8nBrut $s 'saveManualExecutions'
    if ($sm -isnot [bool] -or -not $sm) { Stop-N8nRefus 'E17' 'saveManualExecutions doit valoir true (D-113).' }
    # E18 : valeurs de Parametres (le format canonique a deja ete verifie par Read-N8nParametresDuWf).
    if ($null -ne $P) {
        $pe = $null
        if ($Etat -and $Operation -ne 'publier') { $pe = Read-N8nParametresDuWf $Etat }
        $premier = ($Operation -eq 'creer') -or (($Operation -ne 'publier') -and ($null -eq $pe))
        if ($Operation -eq 'publier') { $premier = $false; $pe = $P }
        Test-N8nParametresE18 -P $P -PEtat $pe -PremierImport $premier
    }
    # E19 : garde de l'appelant.
    if ($portejeton) { Test-N8nGardeAppelant -Wf $Wf }
}

function New-N8nCorps {
    # E9 : seuls name, nodes, connections, settings (et staticData) sont emis ; tags, active, id, shared, projectId et le reste sont retires.
    param($Brut, [string]$Suffixe)
    if (-not (Test-N8nObjet $Brut)) { Stop-N8nRefus 'E9' 'le fichier doit contenir un objet de workflow.' }
    # D-A3 : une cle du premier niveau ecrite dans une autre casse (Name, Nodes, Settings...) est refusee, jamais lue comme absente ni retiree en silence.
    Assert-N8nCasse $Brut $script:CasseWorkflow 'E9' 'fichier de workflow'
    # D-A2 : chaque champ emis est lu sans deroulement (Get-N8nBrut) et soumis a son type exact : name chaine, nodes tableau, connections et settings objets (absents : objet vide), staticData objet ou null.
    Test-N8nPinData -Pin (Get-N8nBrut $Brut 'pinData')
    $nom = Get-N8nBrut $Brut 'name'
    if ($Suffixe) { $nom = $script:Prefixe + $Suffixe }
    if ($nom -isnot [string] -or -not $nom.StartsWith($script:Prefixe, [System.StringComparison]::Ordinal)) { Stop-N8nRefus 'E9' 'le nom doit etre une chaine qui commence par le prefixe NILS ENGINE (tiret cadratin) ; utiliser -Suffixe.' }
    $c = [ordered]@{}
    $c['name'] = $nom
    $c['nodes'] = Get-N8nBrut $Brut 'nodes'
    $cn = Get-N8nOptObjet $Brut 'connections' 'E9' 'connections : objet attendu.'
    if ($null -eq $cn) { $cn = New-Object PSObject }
    $c['connections'] = $cn
    $st = Get-N8nOptObjet $Brut 'settings' 'E9' 'settings : objet attendu.'
    if ($null -eq $st) { $st = New-Object PSObject }
    $c['settings'] = $st
    $sd = Get-N8nBrut $Brut 'staticData'
    if ($null -ne $sd) {
        if (-not (Test-N8nType $sd 'objet')) { Stop-N8nRefus 'E9' 'staticData : objet ou null attendu.' }
        $c['staticData'] = $sd
    }
    return $c
}

function Read-N8nFichierWorkflow {
    # E20 : 2 Mo au plus.
    param([string]$Fichier)
    if ([string]::IsNullOrEmpty($Fichier)) { Stop-N8nRefus 'E9' '-Fichier est obligatoire pour cette operation.' }
    if (-not (Test-Path -LiteralPath $Fichier -PathType Leaf)) { Stop-N8nRefus 'E9' 'fichier de workflow introuvable.' }
    if ((Get-Item -LiteralPath $Fichier).Length -gt 2097152) { Stop-N8nRefus 'E20' 'fichier de plus de 2 Mo.' }
    try { $o = [System.IO.File]::ReadAllText($Fichier, $script:Utf8) | ConvertFrom-Json } catch { Stop-N8nRefus 'E9' 'fichier de workflow : JSON invalide.' }
    return $o
}

function ConvertTo-N8nJsonCorps {
    param($Corps)
    $t = ConvertTo-Json -InputObject $Corps -Depth 100 -Compress
    if ($script:Utf8.GetByteCount($t) -gt 2097152) { Stop-N8nRefus 'E20' 'corps de plus de 2 Mo.' }
    return $t
}

# ---------------------------------------------------------------- expurgation (E22)

# D-113 (N8N-C6) : les executions sont desormais conservees par n8n ; aucun secret ne doit etre visible dans ce que les agents lisent (executions, execution, lire).
# Noms d'en-tetes toujours expurges, a toute profondeur, quelle que soit la casse.
$script:MotifEnteteFixe = '^(?i)(x-nils-campagne|authorization|proxy-authorization|x-n8n-api-key|cookie|set-cookie)$'
# Dans un conteneur d'en-tetes (cle contenant "header") et pour le nom d'une paire nom/valeur : tout nom contenant auth, token, key ou secret.
$script:MotifEnteteSensible = '(?i)(auth|token|key|secret)'
# A toute profondeur : champs entiers de donnees epinglees, de valeurs de credentials et de secrets usuels.
$script:MotifCleSecrete = '^(?i)(pinData|credentialsData|credentialsDecrypted|password|passwd|secret|client_?secret|api_?key|access_?token|refresh_?token|id_?token|token)$'

function Add-N8nSecretConnu {
    # Memorise une valeur secrete rencontree (au moins 8 caracteres) : Hide-N8nSecrets la remplace ensuite partout dans tout texte affiche ou journalise.
    param([string]$Valeur)
    if ($null -eq $script:Ctx -or $null -eq $Valeur -or $Valeur.Length -lt 8) { return }
    $l = $script:Ctx['Secrets']
    if ($null -eq $l) { $l = New-Object System.Collections.ArrayList; $script:Ctx['Secrets'] = $l }
    if (-not $l.Contains($Valeur)) { [void]$l.Add($Valeur) }
}

function Add-N8nSecretsDe {
    # Memorise toutes les valeurs de texte d'une valeur expurgee (et la partie apres Bearer / Basic / Token).
    param($V, [int]$Profondeur = 0)
    if ($null -eq $V -or $Profondeur -gt 60) { return }
    if ($V -is [string]) {
        Add-N8nSecretConnu $V
        $m = [regex]::Match($V, '^\s*(?:bearer|basic|token)\s+(\S+)\s*$', [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        if ($m.Success) { Add-N8nSecretConnu $m.Groups[1].Value }
        return
    }
    if ($V -is [ValueType]) { Add-N8nSecretConnu ([string]$V); return }
    if ($V -is [System.Array]) { foreach ($x in $V) { Add-N8nSecretsDe -V $x -Profondeur ($Profondeur + 1) }; return }
    foreach ($n in (Get-N8nNoms $V)) { Add-N8nSecretsDe -V (Get-N8nBrut $V $n) -Profondeur ($Profondeur + 1) }
}

function Hide-N8nEntetes {
    # E22 + D-113 : remplace par [expurge] (modifie l'objet en place) :
    #  - la valeur de tout en-tete x-nils-campagne, authorization, proxy-authorization, x-n8n-api-key, cookie, set-cookie, a toute profondeur ;
    #  - dans un conteneur d'en-tetes (cle contenant "header"), la valeur de tout en-tete dont le nom contient auth, token, key ou secret ;
    #  - la valeur d'une paire { name, value } dont le nom (en-tete, parametre) contient auth, token, key ou secret ;
    #  - tout champ pinData, credentialsData, credentialsDecrypted, password, secret, apiKey, token... ;
    #  - sous "credentials", tout ce qui n'est ni id ni name (valeurs de credentials).
    # Les valeurs de texte expurgees sont memorisees (Add-N8nSecretsDe) : toute autre occurrence est remplacee par Hide-N8nSecrets (cle, jeton connu du script a travers ce qu'il vient de lire).
    # $Etat.Simuler : compte sans rien modifier ni memoriser ($Etat.N = nombre de valeurs a expurger).
    param($V, [int]$Profondeur = 0, $Etat = $null, [bool]$Entetes = $false, [bool]$Creds = $false)
    if ($Profondeur -gt 200) { Stop-N8nTech 'reponse trop profonde.' }
    if ($null -eq $Etat) { $Etat = @{ N = 0; Simuler = $false } }
    if ($null -eq $V -or $V -is [string] -or $V -is [ValueType]) { return }
    if ($V -is [System.Array]) { foreach ($x in $V) { Hide-N8nEntetes -V $x -Profondeur ($Profondeur + 1) -Etat $Etat -Entetes $Entetes -Creds $Creds }; return }
    $estDict = ($V -is [System.Collections.IDictionary])
    $paire = $false
    if (-not $Creds) {
        $nm = Get-N8nChaine $V 'name'
        if ($null -ne $nm -and (Test-N8nProp $V 'value') -and (($nm -match $script:MotifEnteteFixe) -or ($nm -match $script:MotifEnteteSensible))) { $paire = $true }
    }
    foreach ($k in @(Get-N8nNoms $V)) {
        $val = Get-N8nBrut $V $k
        $cacher = $false
        if ($Creds) {
            if ($k -cne 'id' -and $k -cne 'name' -and ($null -ne $val) -and (($val -is [string]) -or ($val -is [ValueType]))) { $cacher = $true }
        } elseif ($paire -and $k -ceq 'value') { $cacher = $true }
        elseif (($k -match $script:MotifEnteteFixe) -or ($Entetes -and ($k -match $script:MotifEnteteSensible))) { $cacher = $true }
        elseif ($k -match $script:MotifCleSecrete) {
            # Champ secret usuel (pinData, password, token...) : une valeur deja expurgee, nulle ou vide n'a rien a cacher.
            $vide = ($null -eq $val) -or (($val -is [string]) -and (($val -ceq $script:Expurge) -or ($val -ceq ''))) -or (($val -is [System.Array]) -and ($val.Count -eq 0)) -or ((Test-N8nObjet $val) -and (@(Get-N8nNoms $val).Count -eq 0))
            if (-not $vide) { $cacher = $true }
        }
        if ($cacher) {
            $Etat.N = $Etat.N + 1
            if (-not $Etat.Simuler) {
                if ($k -cne 'pinData') { Add-N8nSecretsDe -V $val }
                if ($estDict) { $V[$k] = $script:Expurge } else { $V.PSObject.Properties[$k].Value = $script:Expurge }
            }
        } else {
            Hide-N8nEntetes -V $val -Profondeur ($Profondeur + 1) -Etat $Etat -Entetes ($Entetes -or ($k -match '(?i)header')) -Creds ($Creds -or ($k -ceq 'credentials'))
        }
    }
}

function Hide-N8nEntetesTexte {
    # Seconde passe sur le texte serialise : en-tetes dans une chaine JSON imbriquee (guillemets echappes ou non).
    # -Large (executions) : dans une chaine JSON imbriquee, tout nom contenant auth, token, key ou secret ; et un en-tete ecrit en texte libre (nom: valeur).
    param([string]$Texte, [switch]$Large)
    $r = $script:Expurge
    $t = [regex]::Replace($Texte, '(?i)("(?:x-nils-campagne|authorization|proxy-authorization|x-n8n-api-key|cookie|set-cookie)"\s*:\s*")((?:[^"\\]|\\.)*)(")', ('${1}' + $r + '${3}'))
    $t = [regex]::Replace($t, '(?i)(\\"(?:x-nils-campagne|authorization|proxy-authorization|x-n8n-api-key|cookie|set-cookie)\\"\s*:\s*\\")((?:(?!\\").)*)(\\")', ('${1}' + $r + '${3}'))
    if ($Large) {
        $t = [regex]::Replace($t, '(?i)(\\"[^"\\]*(?:auth|token|key|secret)[^"\\]*\\"\s*:\s*\\")((?:(?!\\").)*)(\\")', ('${1}' + $r + '${3}'))
        $t = [regex]::Replace($t, '(?i)(\b(?:x-nils-campagne|authorization|proxy-authorization|x-n8n-api-key)\b\s*[:=]\s*)(?:(?:bearer|basic)\s+)?[^\s"'',;\\}\]]+', ('${1}' + $r))
    }
    return $t
}

function Format-N8nAffichageLire {
    # N6 (SEC-NE-26b, SEC-NE-26c) : affichage de `lire`. Voie retenue : le champ pinData (donnees epinglees dans l'interface, pouvant contenir l'en-tete
    # x-nils-campagne, donc le jeton) est RETIRE de l'affichage et remplace par la mention "[expurge]". Ce champ n'est jamais emis par `modifier`
    # (New-N8nCorps ne garde que name, nodes, connections, settings, staticData) : l'affichage reste donc reutilisable tel quel pour `modifier`,
    # sans fichier supplementaire. Le reste de l'etat n'est PAS modifie. Seconde garde : si l'expurgation des en-tetes (texte) change quelque chose
    # hors pinData, une ligne d'avertissement signale que cet affichage n'est plus reutilisable pour `modifier`.
    # La reponse de l'API n8n ne contient que l'id et le nom des credentials (jamais leur valeur) ; la cle et l'URL restent masquees par Write-N8nLigne.
    param($Etat)
    $aff = New-Object System.Collections.Specialized.OrderedDictionary
    if ($Etat -is [System.Collections.IDictionary] -or $Etat -is [System.Management.Automation.PSCustomObject]) {
        foreach ($nom in (Get-N8nNoms $Etat)) {
            $v = Get-N8nBrut $Etat $nom
            if ($nom -ceq 'pinData') {
                $vide = ($null -eq $v) -or (($v -is [System.Array]) -and ($v.Count -eq 0)) -or ((Test-N8nObjet $v) -and (@(Get-N8nNoms $v).Count -eq 0))
                if ($vide) { $aff[$nom] = $v } else { $aff[$nom] = $script:Expurge }
            } else { $aff[$nom] = $v }
        }
    } else { $aff = $Etat }
    $txt = ConvertTo-Json -InputObject $aff -Depth 100
    # D-113 : passe sur les objets (en-tetes, paires nom/valeur sensibles, valeurs de credentials). A blanc d'abord : sans rien a expurger, la sortie reste identique a l'ancienne.
    $essai = @{ N = 0; Simuler = $true }
    Hide-N8nEntetes -V $aff -Etat $essai
    $nbObjet = $essai.N
    if ($nbObjet -gt 0) {
        $copie = ConvertFrom-Json -InputObject $txt
        Hide-N8nEntetes -V $copie
        $txt = ConvertTo-Json -InputObject $copie -Depth 100
    }
    $exp = Hide-N8nEntetesTexte -Texte $txt
    if ($nbObjet -gt 0 -or $exp -cne $txt) {
        return ($exp + "`r`n" + 'AVERTISSEMENT : des valeurs d en-tete (x-nils-campagne, authorization, x-n8n-api-key) ont ete expurgees hors pinData ; cet affichage ne doit pas etre reutilise pour modifier.')
    }
    return $txt
}

# ---------------------------------------------------------------- operations

function Set-N8nReglagesJournalisation {
    # D-113 : creer pose saveDataSuccessExecution = all, saveDataErrorExecution = all, saveManualExecutions = true.
    # Comme pour availableInMCP, seul le type exact est reecrit : absent, ou chaine (pour les deux premiers) / booleen (pour le troisieme). Une autre forme (tableau, objet, nombre...) n'est pas reecrite : E17 la refuse ensuite.
    # Les reglages poses ou changes sont affiches et journalises (Ctx.ReglageForce, liste separee par des virgules).
    param($Settings)
    $poses = New-Object System.Collections.ArrayList
    foreach ($def in @(@('saveDataSuccessExecution', 'all'), @('saveDataErrorExecution', 'all'), @('saveManualExecutions', $true))) {
        $nom = [string]$def[0]; $voulu = $def[1]
        $present = Test-N8nProp $Settings $nom
        $cur = Get-N8nBrut $Settings $nom
        $typeOk = $(if ($voulu -is [bool]) { $cur -is [bool] } else { $cur -is [string] })
        if ($present -and -not $typeOk) { continue }
        if ($present -and ($cur -ceq $voulu) -and ($cur.GetType() -eq $voulu.GetType())) { continue }
        $avant = $(if ($present) { ([string]$cur).ToLowerInvariant() } else { 'absent' })
        if ($Settings -is [System.Collections.IDictionary]) { $Settings[$nom] = $voulu } else { Add-Member -InputObject $Settings -NotePropertyName $nom -NotePropertyValue $voulu -Force }
        [void]$poses.Add($nom)
        Write-N8nLigne ('reglage pose a la creation (D-113) : ' + $nom + ' ' + $avant + ' -> ' + ([string]$voulu).ToLowerInvariant() + '.')
    }
    if ($poses.Count -gt 0) {
        $deja = [string]$script:Ctx['ReglageForce']
        $liste = @($(if ($deja) { $deja }), ($poses.ToArray() -join ',')) | Where-Object { $_ }
        $script:Ctx['ReglageForce'] = ($liste -join ',')
    }
}

function Invoke-N8nOperation {
    param([string]$Operation, [string]$Id, [string]$Fichier, [string]$Suffixe)
    $pol = $script:Ctx.Pol
    if ($Operation -ceq 'lister') {
        $r = Send-N8n -Action 'lister'
        $data = Get-N8nBrut $r.Json 'data'
        if ($null -eq $data -or $data -isnot [System.Array]) { Stop-N8nTech 'reponse inattendue : liste de workflows manquante.' }
        $n = 0
        foreach ($w in $data) {
            if (Test-N8nPerimetre $w) {
                $wid = [string](Get-N8nChaine $w 'id')
                if ($wid -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nTech 'reponse inattendue : identifiant invalide.' }
                Write-N8nLigne ($wid + "`t" + [string](Get-N8nProp $w 'active') + "`t" + [string](Get-N8nProp $w 'updatedAt') + "`t" + [string](Get-N8nProp $w 'name'))
                $n++
            }
        }
        if (-not [string]::IsNullOrEmpty([string](Get-N8nProp $r.Json 'nextCursor'))) { Write-N8nLigne 'AVERTISSEMENT : liste tronquee (plus de 250 workflows).' }
        Write-N8nLigne ($n.ToString() + ' workflow(s) dans le perimetre.')
        return
    }
    if ($Operation -ceq 'creer') {
        if ($Id) { Stop-N8nRefus 'E4' 'creer : aucun identifiant a fournir.' }
        $brut = Read-N8nFichierWorkflow -Fichier $Fichier
        $corps = New-N8nCorps -Brut $brut -Suffixe $Suffixe
        # C5 (A2) : availableInMCP a la valeur booleenne true est force a false, a creer seulement, AVANT les controles et le calcul de l'empreinte du corps ; affiche et journalise.
        $stc = $corps['settings']
        # D-A3 (N8N-C6b) : le controle de casse des reglages precede tout forcage ; une cle de reglage d'une autre casse est refusee (E17), jamais remplacee en silence.
        Assert-N8nCasse $stc $script:CasseReglages 'E17' 'settings'
        # D-A2 : seul le booleen exact true est force ; [true], "true" ou tout autre type ne l'est pas et est refuse ensuite par E17.
        $mcpc = Get-N8nBrut $stc 'availableInMCP'
        if ((Test-N8nProp $stc 'availableInMCP') -and ($mcpc -is [bool]) -and $mcpc) {
            if ($stc -is [System.Collections.IDictionary]) { $stc['availableInMCP'] = $false } else { $stc.availableInMCP = $false }
            $script:Ctx['ReglageForce'] = 'availableInMCP'
            Write-N8nLigne 'reglage force a la creation : availableInMCP true -> false.'
        }
        # D-113 : les trois reglages de journalisation des executions sont poses a la creation (affiche et journalise comme le forcage d'availableInMCP).
        Set-N8nReglagesJournalisation -Settings $stc
        Test-N8nContenu -Wf $corps -Etat $null -Operation 'creer'
        $json = ConvertTo-N8nJsonCorps -Corps $corps
        $script:Ctx.NomWf = [string]$corps['name']
        $r = Send-N8n -Action 'creer' -Corps $json -Statuts @(200, 201)
        $nid = Get-N8nChaine $r.Json 'id'
        if ($null -eq $nid -or $nid -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nTech 'reponse inattendue : identifiant du workflow cree manquant ou invalide.' }
        $script:Ctx.IdWf = $nid
        $script:Ctx.IdCree = $nid
        $okTag = $false
        try {
            $rt = Send-N8n -Action 'tag_creation' -Id $nid -Corps (ConvertTo-Json -InputObject @(@{ id = $pol.TagId }) -Depth 5 -Compress)
            $trouve = $false
            if (Test-N8nType $rt.Json 'tableau') { foreach ($t in $rt.Json) { if ((Get-N8nChaine $t 'id') -ceq $pol.TagId) { $trouve = $true } } }
            if (-not $trouve) { Stop-N8nTech 'reponse inattendue : tag non applique.' }
            $okTag = $true
        } catch {
            # E7 : le tag a echoue, le workflow qui vient d'etre cree est supprime et l'incident journalise.
            $script:Ctx.Incident = 'tag_echec'
            $msg = Hide-N8nMessageTech -Texte $_.Exception.Message
            $supprime = $false
            try { [void](Send-N8n -Action 'supprimer' -Id $nid); $supprime = $true } catch { $supprime = $false }
            if ($supprime) { $script:Ctx.Incident = 'tag_echec_workflow_supprime' } else { $script:Ctx.Incident = 'tag_echec_suppression_echouee' }
            if ($supprime) { Stop-N8nTech ('le tag n a pas pu etre pose (' + $msg + ') ; le workflow ' + $nid + ' cree a ete supprime.') }
            Stop-N8nTech ('le tag n a pas pu etre pose (' + $msg + ') et la suppression de ' + $nid + ' a echoue : a supprimer a la main.')
        } finally { $script:Ctx.IdCree = $null }
        Write-N8nLigne ('cree ' + $nid + ' (tag ' + $script:NomTag + ' pose, inactif).')
        return
    }
    # Operations sur un workflow existant : l'etat ACTUEL est relu et soumis a E8 avant tout.
    if ($Operation -ceq 'execution') {
        $re = Send-N8n -Action 'execution' -Id $Id
        $exec = $re.Json
        if (-not (Test-N8nObjet $exec)) { Stop-N8nTech 'reponse inattendue : objet attendu.' }
        $wid = Get-N8nChaine $exec 'workflowId'
        if ($null -eq $wid -or $wid -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nTech 'reponse inattendue : workflowId manquant.' }
        $script:Ctx.IdWf = $wid
        $w = Get-N8nEtat -Id $wid -Tolerer404
        if ($null -eq $w) { Stop-N8nRefus 'E8' ('workflow ' + $wid + ' introuvable ou hors perimetre.') }
        Assert-N8nPerimetre -Wf $w -Id $wid
        if ((Get-N8nProp $exec 'data') -is [string]) { $exec.data = 'donnees non affichees : format texte, expurgation impossible (E22)' }
        Hide-N8nEntetes -V $exec
        $txt = ConvertTo-Json -InputObject $exec -Depth 100
        Write-N8nLigne (Hide-N8nEntetesTexte -Texte $txt -Large)
        return
    }
    $etat = Get-N8nEtat -Id $Id
    Assert-N8nPerimetre -Wf $etat -Id $Id
    if ($Operation -ceq 'lire') {
        Write-N8nLigne (Format-N8nAffichageLire -Etat $etat)
    } elseif ($Operation -ceq 'modifier') {
        $brut = Read-N8nFichierWorkflow -Fichier $Fichier
        $corps = New-N8nCorps -Brut $brut -Suffixe $Suffixe
        Test-N8nContenu -Wf $corps -Etat $etat -Operation 'modifier'
        $json = ConvertTo-N8nJsonCorps -Corps $corps
        $r = Send-N8n -Action 'modifier' -Id $Id -Corps $json
        if ((Get-N8nChaine $r.Json 'id') -cne $Id) { Stop-N8nTech 'reponse inattendue : identifiant different.' }
        Write-N8nLigne ('modifie ' + $Id + '.')
    } elseif ($Operation -ceq 'publier') {
        Test-N8nContenu -Wf $etat -Etat $etat -Operation 'publier'
        $r = Send-N8n -Action 'activer' -Id $Id
        if ((Get-N8nChaine $r.Json 'id') -cne $Id) { Stop-N8nTech 'reponse inattendue : identifiant different.' }
        Write-N8nLigne ('publie ' + $Id + '.')
    } elseif ($Operation -ceq 'depublier') {
        $r = Send-N8n -Action 'desactiver' -Id $Id
        if ((Get-N8nChaine $r.Json 'id') -cne $Id) { Stop-N8nTech 'reponse inattendue : identifiant different.' }
        Write-N8nLigne ('depublie ' + $Id + '.')
    } elseif ($Operation -ceq 'supprimer') {
        $act = Get-N8nBrut $etat 'active'
        if ($act -isnot [bool] -or $act) { Stop-N8nRefus 'E8' ('workflow ' + $Id + ' actif ou etat inconnu : depublier d abord.') }
        [void](Send-N8n -Action 'supprimer' -Id $Id)
        Write-N8nLigne ('supprime ' + $Id + '.')
    } elseif ($Operation -ceq 'executions') {
        $r = Send-N8n -Action 'executions' -Id $Id
        $data = Get-N8nBrut $r.Json 'data'
        if ($null -eq $data -or $data -isnot [System.Array]) { Stop-N8nTech 'reponse inattendue : liste d executions manquante.' }
        foreach ($x in $data) {
            if ((Get-N8nChaine $x 'workflowId') -cne $Id) { Stop-N8nTech 'reponse inattendue : execution d un autre workflow.' }
            # D-113 : la liste n'affiche que id, statut, dates et mode ; le reste de l'element (donnees eventuelles) est expurge puis jamais affiche.
            Hide-N8nEntetes -V $x
            Write-N8nLigne ([string](Get-N8nProp $x 'id') + "`t" + [string](Get-N8nProp $x 'status') + "`t" + [string](Get-N8nProp $x 'startedAt') + "`t" + [string](Get-N8nProp $x 'stoppedAt') + "`t" + [string](Get-N8nProp $x 'mode'))
        }
        Write-N8nLigne (@($data).Count.ToString() + ' execution(s).')
    }
}

# ---------------------------------------------------------------- journal (E21) et verrou (E6)

function Write-N8nJournal {
    param([string]$Dossier, [string]$Agent, [string]$Operation, [string]$Id, [string]$Resultat, [string]$Code)
    $nomOp = [string]$Operation
    if ($nomOp.Length -gt 40) { $nomOp = $nomOp.Substring(0, 40) }
    $nomOp = [regex]::Replace($nomOp, '[^A-Za-z0-9_-]', '?')
    $ligne = [ordered]@{
        horodatage   = [DateTimeOffset]::UtcNow.ToString('o')
        agent        = [string]$Agent
        operation    = $nomOp
        id           = $(if ($Id -cmatch '^[A-Za-z0-9]{1,64}$') { $Id } else { $null })
        workflow_id  = $script:Ctx.IdWf
        workflow_nom = $script:Ctx.NomWf
        resultat     = $Resultat
        code         = $Code
        incident     = $script:Ctx.Incident
        sha256_corps = $script:Ctx.ShaCorps
        e15_admis    = @($script:Ctx.E15Admis | Where-Object { $Resultat -ceq 'ok' } | ForEach-Object { [string]$_ })
        reglage_force = $script:Ctx.ReglageForce
    }
    $txt = Hide-N8nSecrets -Texte (ConvertTo-Json -InputObject $ligne -Compress)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    [System.IO.File]::AppendAllText((Join-Path $Dossier $script:NomJournal), ($txt + "`n"), $script:Utf8)
}

function Lock-N8nAcces {
    param([string]$Dossier)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    $f = Join-Path $Dossier $script:NomVerrou
    try { $fs = New-Object System.IO.FileStream($f, [System.IO.FileMode]::OpenOrCreate, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None) }
    catch { Stop-N8nRefus 'E6' 'un autre processus d acces n8n est en cours (un seul a la fois).' }
    return @{ flux = $fs; chemin = $f }
}

function Unlock-N8nAcces {
    param($Verrou)
    if ($null -eq $Verrou) { return }
    try { $Verrou.flux.Dispose() } catch { }
    try { Remove-Item -LiteralPath $Verrou.chemin -Force -ErrorAction Stop } catch { }
}

# ---------------------------------------------------------------- point d'entree

function Invoke-N8nAcces {
    # Rend @{ Code = 0|1|2 ; Texte = sortie complete (deja nettoyee de la cle) ; Requetes = nombre d'appels emis }.
    # -Transport, -EmpreintesRef et -RacineTest ne sont admis qu'en -ModeTest (tests hors ligne sur transport simule).
    param(
        [string]$Agent, [string]$Operation, [string]$Id, [string]$Fichier, [string]$Suffixe,
        [switch]$ModeTest, [string]$RacineTest, [scriptblock]$Transport, [scriptblock]$EmpreintesRef, [scriptblock]$AppelantRef, [scriptblock]$CodesAdmisRef
    )
    $script:Ctx = @{ Cle = $null; Base = $null; BaseRacine = $null; Pol = $null; Transport = $null; EmpreintesRef = $null; AppelantRef = $null; CodesAdmisRef = $null; CodesAdmis = $null; E15Admis = (New-Object System.Collections.ArrayList); ReglageForce = $null; Sortie = (New-Object System.Collections.ArrayList); CacheE8 = @{}; IdCree = $null; IdWf = $null; NomWf = $null; ShaCorps = $null; Incident = $null; NbRequetes = 0 }
    $code = 0
    $resultat = 'ok'
    $codeRefus = $null
    $verrou = $null
    $dossierJournal = $null
    try {
        try {
            if (-not $ModeTest -and ($Transport -or $EmpreintesRef -or $AppelantRef -or $CodesAdmisRef)) { Stop-N8nRefus 'E3' 'transport et references simules : -ModeTest seulement.' }
            $racine = Resolve-N8nRacine -RacineTest $RacineTest -ModeTest:$ModeTest
            if ($script:Agents -cnotcontains $Agent) { Stop-N8nRefus 'E6' '-Agent HEPHAISTOS ou QUALYS est obligatoire (declaratif : regle de mandat).' }
            $script:Ctx.Pol = Read-N8nPolitique -Fichier (Join-Path $racine $script:NomFichierPolitique)
            $dossierJournal = $script:Ctx.Pol.DossierJournal
            if ($script:Operations -cnotcontains $Operation) { Stop-N8nRefus 'E4' 'operation non autorisee (liste fermee de 9 operations).' }
            # C1 : profil QUALYS = lecture seule (regle de mandat ; -Agent est declaratif, le script ne peut pas identifier l'appelant).
            if ($Agent -ceq 'QUALYS' -and $script:OperationsQualys -cnotcontains $Operation) { Stop-N8nRefus 'E6' ('profil QUALYS : lecture seulement (lister, lire, executions, execution) ; operation refusee : ' + $Operation + '.') }
            # N2 : -Suffixe en ASCII simple, 80 caracteres au plus.
            if ($Suffixe -and $Suffixe -cnotmatch $script:MotifSuffixe) { Stop-N8nRefus 'E9' '-Suffixe invalide (lettres, chiffres, espace, . _ ( ) + - ; 80 caracteres au plus ; commence par une lettre ou un chiffre).' }
            $besoinId = @('lire', 'modifier', 'publier', 'depublier', 'supprimer', 'executions', 'execution') -ccontains $Operation
            if ($besoinId -and $Id -cnotmatch '^[A-Za-z0-9]{1,64}$') { Stop-N8nRefus 'E4' 'identifiant invalide (lettres et chiffres, 64 au plus) ; aucune requete.' }
            if (-not $besoinId -and $Id) { Stop-N8nRefus 'E4' 'cette operation n accepte aucun identifiant.' }
            if (@('creer', 'modifier') -cnotcontains $Operation -and ($Fichier -or $Suffixe)) { Stop-N8nRefus 'E9' '-Fichier et -Suffixe ne servent qu a creer et modifier.' }
            $verrou = Lock-N8nAcces -Dossier $dossierJournal
            $cle = Read-N8nCle -Fichier (Join-Path $racine $script:NomFichierCle)
            # C2 : en -ModeTest, toute cle qui ne commence pas par CLE-FICTIVE- est refusee, avant tout appel au transport (un lien vers la cle reelle ne doit jamais atteindre un transport fourni).
            if ($ModeTest -and -not $cle.StartsWith($script:PrefixeCleFictive, [System.StringComparison]::Ordinal)) { Stop-N8nRefus 'E1' 'en -ModeTest, seule une cle fictive (CLE-FICTIVE-...) est admise.' }
            $url = Read-N8nUrlBase -Fichier (Join-Path $racine $script:NomFichierUrl)
            $script:Ctx.Cle = $cle
            $script:Ctx.Base = $url.Api
            $script:Ctx.BaseRacine = $url.Racine
            if ($ModeTest) {
                if ($null -eq $Transport) { Stop-N8nRefus 'E3' 'en -ModeTest, un transport simule est obligatoire (aucun reseau).' }
                $script:Ctx.Transport = $Transport
                if ($null -eq $EmpreintesRef) { $EmpreintesRef = { Read-N8nEmpreintesMain } }
                if ($null -eq $AppelantRef) { $AppelantRef = { Read-N8nAppelantMain } }
                if ($null -eq $CodesAdmisRef) { $CodesAdmisRef = { Read-N8nCodesAdmisMain } }
                $script:Ctx.EmpreintesRef = $EmpreintesRef
                $script:Ctx.AppelantRef = $AppelantRef
                $script:Ctx.CodesAdmisRef = $CodesAdmisRef
            } else {
                $script:Ctx.Transport = { param($Req) Invoke-N8nTransportReel -Req $Req }
                $script:Ctx.EmpreintesRef = { Read-N8nEmpreintesMain }
                $script:Ctx.AppelantRef = { Read-N8nAppelantMain }
                $script:Ctx.CodesAdmisRef = { Read-N8nCodesAdmisMain }
            }
            Invoke-N8nOperation -Operation $Operation -Id $Id -Fichier $Fichier -Suffixe $Suffixe
        } catch {
            $ex = $_.Exception
            $type = $ex.Data['n8n_type']
            if ($type -eq 'refus') {
                $code = 2; $resultat = 'refus'; $codeRefus = [string]$ex.Data['n8n_code']
                Write-N8nLigne ('REFUS ' + $codeRefus + ' : ' + (Hide-N8nMessageTech -Texte ([string]$ex.Data['n8n_msg'])))
            } else {
                $code = 1; $resultat = 'erreur'; $codeRefus = 'technique'
                $m = [string]$ex.Data['n8n_msg']
                if ([string]::IsNullOrEmpty($m)) { $m = 'erreur inattendue (' + $ex.GetType().Name + ').' }
                Write-N8nLigne ('ERREUR : ' + (Hide-N8nMessageTech -Texte $m))
            }
        }
        if ($null -ne $dossierJournal) {
            try { Write-N8nJournal -Dossier $dossierJournal -Agent $Agent -Operation $Operation -Id $Id -Resultat $resultat -Code $codeRefus }
            catch { if ($code -eq 0) { $code = 1 }; Write-N8nLigne 'ERREUR : journal non ecrit.' }
        }
    } finally {
        Unlock-N8nAcces -Verrou $verrou
    }
    $res = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbRequetes }
    $script:Ctx = $null
    return $res
}
