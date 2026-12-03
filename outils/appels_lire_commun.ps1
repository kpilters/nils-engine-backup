# appels_lire_commun.ps1 -- fonctions de lecture seule des quatre workflows d "Appels" (mission V2-ACCES, partie C ; D-160 a D-162, SEC-KRIS07 C, KRIS07-C 3.1 et 3.2).
# A charger par "dot-sourcing". PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import : des fonctions et des constantes seulement.
# La cle et l'adresse sont lues aux emplacements constants de l'acces existant, par les fonctions de n8n_acces_commun.ps1 (charge, jamais modifie).
# Ce fichier n'emet que des GET, sur quatre identifiants fixes. La console ne porte que l'etat et des empreintes : jamais la cle, l'adresse, l'hote,
# un parametre de noeud, ni le texte d'une erreur du transport.

. (Join-Path $PSScriptRoot 'n8n_acces_commun.ps1')

# Les quatre cibles autorisees (D-162, phrase C+D). Aucun parametre ne permet d'en donner une autre.
$script:AppelsCibles = @('QsgMYbHgIoSNeYG2', 'C8GrPyxjt2ZQcyGs', 'ahNoCB9QJL9cEMRG', 'sTxAGrW9Zt5mpnQn')
$script:AppelsSortieOfficielle = 'C:\NILS\apports\APPELS'
$script:AppelsJournalOfficiel = 'C:\NILS\journaux\appels'
$script:AppelsNomJournal = 'appels_journal.jsonl'
# Champs conserves d'une copie reduite (liste blanche : pinData, staticData, shared, meta et tout autre champ sont donc retires).
$script:AppelsChampsCopie = @('id', 'name', 'active', 'isArchived', 'versionId', 'activeVersionId', 'createdAt', 'updatedAt', 'nodes', 'connections', 'settings')
$script:AppelsChampsVersion = @('versionId', 'workflowId', 'createdAt', 'updatedAt', 'nodes', 'connections')
$script:AppelsPolitiques = @('any', 'none', 'workflowsFromSameOwner', 'workflowsFromAList')
$script:AppelsEntetes = '^(?i)(authorization|apikey|x-api-key|x-n8n-api-key)\z'
# Motifs de SEC-O1 paragraphe 3 (controle d'absence de secret). Un motif ne prouve pas l'absence de tout secret.
# Bornes de mot (V2-ACCES-C1) : "task-...", "risk-...", "disk-..." ou "kb_sbp_x" ne sont pas des cles. Une borne est admise aussi apres un echappement
# ecrit en clair (\n, \uXXXX, %XX). Un prefixe colle a un autre mot reste pris s'il est suivi de la forme longue d'une vraie cle.
$script:AppelsEchappe = '(?<=\\[bfnrt])|(?<=\\u[0-9A-Fa-f]{4})|(?<=%[0-9A-Fa-f]{2})'
$script:AppelsMotifSk = '(?:(?<![A-Za-z0-9])|' + $script:AppelsEchappe + ')sk-[A-Za-z0-9_-]{20,}' +
    '|sk-[A-Za-z0-9_-]{0,200}?[A-Za-z0-9]{32}' +
    '|sk-(?:proj|svcacct|admin)-[A-Za-z0-9_-]{80,}' +
    '|sk-ant-[a-z]+[0-9]{2}-[A-Za-z0-9_-]{40,}'
$script:AppelsMotifSupabase = '(?:(?<![A-Za-z0-9_])|' + $script:AppelsEchappe + ')(?:sb_secret_|sbp_)' +
    '|sbp_(?:oauth_)?[A-Fa-f0-9]{40}' +
    '|sb_secret_(?=[a-z0-9_-]{0,40}[A-Z])[A-Za-z0-9_-]{20,}'
$script:AppelsMotifs = @(
    @{ C = 'BEARER'; M = '(?i)Bearer\s+[A-Za-z0-9._-]{20,}' }
    @{ C = 'CLE_SK'; M = $script:AppelsMotifSk }
    @{ C = 'JETON_JWT'; M = 'eyJ[A-Za-z0-9_-]{10,}\.eyJ' }
    @{ C = 'CLE_SUPABASE'; M = $script:AppelsMotifSupabase }
    @{ C = 'URL_BASE_AVEC_MOT_DE_PASSE'; M = '(?i)postgres(ql)?://[^\s"/]+:[^\s"@]+@' }
    @{ C = 'CLE_PRIVEE'; M = 'BEGIN [A-Z ]*PRIVATE KEY' }
    @{ C = 'ENTETE_LITTERAL'; M = '(?i)(?<![A-Za-z0-9_-])(authorization|apikey|x-api-key|x-n8n-api-key)["'']?\]?\s*[:=]\s*(["''])(?![^"''\r\n]*\{\{)[^"''\r\n]{8,}\2' }
)

# ---------------------------------------------------------------- contexte (cle, adresse, transport, dossiers)

function Resolve-AppelsDossiers {
    # Hors -ModeTest : dossiers constants. En -ModeTest : dossier injecte, hors du depot et hors du dossier restreint.
    param([string]$SortieTest, [switch]$ModeTest)
    if (-not $ModeTest) {
        if ($SortieTest) { Stop-N8nRefus 'L1' 'aucun parametre de dossier hors -ModeTest.' }
        return @{ Sortie = $script:AppelsSortieOfficielle; Journal = $script:AppelsJournalOfficiel }
    }
    if (-not $SortieTest) { Stop-N8nRefus 'L1' 'en -ModeTest, -SortieTest est obligatoire.' }
    $p = [System.IO.Path]::GetFullPath($SortieTest)
    if (Test-N8nSousDossier -Chemin $p -Dossier $script:DepotRacine) { Stop-N8nRefus 'L1' 'la sortie ne peut pas etre dans le depot.' }
    if (Test-N8nSousDossier -Chemin $p -Dossier $script:DossierRestreint) { Stop-N8nRefus 'L1' 'la sortie ne peut pas etre dans le dossier restreint.' }
    return @{ Sortie = (Join-Path $p 'apports'); Journal = (Join-Path $p 'journal') }
}

function New-AppelsContexte {
    $script:Ctx = @{ Cle = $null; Base = $null; BaseRacine = $null; Secrets = @(); Transport = $null; Sortie = (New-Object System.Collections.ArrayList); NbRequetes = 0 }
}

function Connect-Appels {
    # Lit la cle et l'adresse (jamais affichees). En -ModeTest : cle fictive et transport simule obligatoires.
    param([string]$RacineTest, [switch]$ModeTest, [scriptblock]$Transport)
    if (-not $ModeTest -and $Transport) { Stop-N8nRefus 'L1' 'transport simule : -ModeTest seulement.' }
    $racine = Resolve-N8nRacine -RacineTest $RacineTest -ModeTest:$ModeTest
    $cle = Read-N8nCle -Fichier (Join-Path $racine $script:NomFichierCle)
    if ($ModeTest -and -not $cle.StartsWith($script:PrefixeCleFictive, [System.StringComparison]::Ordinal)) { Stop-N8nRefus 'L1' 'en -ModeTest, seule une cle fictive (CLE-FICTIVE-...) est admise.' }
    $url = Read-N8nUrlBase -Fichier (Join-Path $racine $script:NomFichierUrl)
    $script:Ctx.Cle = $cle
    $script:Ctx.Base = $url.Api
    $script:Ctx.BaseRacine = $url.Racine
    $u = New-Object System.Uri($url.Racine)
    $script:Ctx.Secrets = @($u.Authority, $u.Host | Where-Object { $_.Length -ge 4 })
    if ($ModeTest) {
        if ($null -eq $Transport) { Stop-N8nRefus 'L1' 'en -ModeTest, un transport simule est obligatoire (aucun reseau).' }
        $script:Ctx.Transport = $Transport
    } else {
        $script:Ctx.Transport = { param($Req) Invoke-N8nTransportReel -Req $Req }
    }
}

function Get-AppelsWorkflow {
    # SEUL point de lecture : GET d'un workflow dont l'identifiant figure dans la liste fixe. Aucune redirection suivie (transport du module).
    # Rend @{ Texte = corps brut ; Wf = objet }. Le texte d'une exception du transport n'est jamais recopie.
    param([string]$Id)
    if ($script:AppelsCibles -cnotcontains $Id) { Stop-N8nRefus 'L2' 'identifiant hors de la liste fixe ; aucune requete.' }
    $chemin = '/workflows/' + $Id
    $req = @{ Methode = 'GET'; Url = ([string]$script:Ctx.Base + $chemin); Chemin = $chemin; Corps = $null; Entetes = @{ 'X-N8N-API-KEY' = [string]$script:Ctx.Cle; 'Accept' = 'application/json' } }
    $script:Ctx.NbRequetes++
    try { $rep = & $script:Ctx.Transport $req } catch { Stop-N8nTech 'transport en echec.' }
    if ($null -eq $rep -or $null -eq (Get-N8nProp $rep 'Statut')) { Stop-N8nTech 'reponse inattendue du transport.' }
    $statut = [int](Get-N8nProp $rep 'Statut')
    if ($statut -ne 200) { Stop-N8nTech ('reponse inattendue : statut HTTP ' + $statut + '.') }
    $texte = ([string](Get-N8nProp $rep 'Corps')).TrimStart([char]0xFEFF)
    try { $wf = ConvertFrom-Json -InputObject $texte } catch { Stop-N8nTech 'reponse inattendue : JSON invalide.' }
    if (-not (Test-N8nObjet $wf)) { Stop-N8nTech 'reponse inattendue : objet attendu.' }
    Assert-N8nCasseReponse $wf
    if ((Get-N8nChaine $wf 'id') -cne $Id) { Stop-N8nTech 'reponse inattendue : identifiant different.' }
    if (-not (Test-N8nType (Get-N8nBrut $wf 'nodes') 'tableau')) { Stop-N8nTech 'reponse inattendue : liste de noeuds manquante.' }
    return @{ Texte = $texte; Wf = $wf }
}

# ---------------------------------------------------------------- texte JSON brut (les valeurs conservees sont recopiees a l'octet)

function Skip-AppelsEspaces {
    param([string]$T, [int]$I)
    while ($I -lt $T.Length -and " `t`r`n".IndexOf($T[$I]) -ge 0) { $I++ }
    return $I
}

function Get-AppelsFinChaine {
    param([string]$T, [int]$I)
    $j = $I + 1
    $speciaux = [char[]]@('"', '\')
    while ($j -lt $T.Length) {
        $k = $T.IndexOfAny($speciaux, $j)
        if ($k -lt 0) { break }
        if ($T[$k] -eq '\') { $j = $k + 2; continue }
        return ($k + 1)
    }
    Stop-N8nTech 'texte JSON : chaine non refermee.'
}

function Get-AppelsFinValeur {
    param([string]$T, [int]$I)
    if ($I -ge $T.Length) { Stop-N8nTech 'texte JSON : valeur manquante.' }
    $c = $T[$I]
    if ($c -eq '"') { return (Get-AppelsFinChaine $T $I) }
    if ($c -eq '{' -or $c -eq '[') {
        $p = 0
        $j = $I
        $speciaux = [char[]]@('"', '{', '}', '[', ']')
        while ($j -lt $T.Length) {
            $k = $T.IndexOfAny($speciaux, $j)
            if ($k -lt 0) { break }
            $d = $T[$k]
            if ($d -eq '"') { $j = Get-AppelsFinChaine $T $k; continue }
            if ($d -eq '{' -or $d -eq '[') { $p++ } else { $p-- }
            if ($p -eq 0) { return ($k + 1) }
            $j = $k + 1
        }
        Stop-N8nTech 'texte JSON : structure non refermee.'
    }
    $m = ([regex]'\G[^,\}\]\s]+').Match($T, $I)
    if (-not $m.Success) { Stop-N8nTech 'texte JSON : valeur invalide.' }
    return ($I + $m.Length)
}

function Get-AppelsMembres {
    # Membres du premier niveau d'un objet JSON : @{ Nom ; CleBrute ; Valeur (texte brut) }. Une cle en double (casse ignoree) est une erreur.
    param([string]$Texte)
    $t = [string]$Texte
    $i = Skip-AppelsEspaces $t 0
    if ($i -ge $t.Length -or $t[$i] -ne '{') { Stop-N8nTech 'texte JSON : objet attendu.' }
    $liste = New-Object System.Collections.ArrayList
    $vus = New-Object 'System.Collections.Generic.HashSet[string]' ([System.StringComparer]::OrdinalIgnoreCase)
    $i = Skip-AppelsEspaces $t ($i + 1)
    if ($i -lt $t.Length -and $t[$i] -ne '}') {
        while ($true) {
            if ($i -ge $t.Length -or $t[$i] -ne '"') { Stop-N8nTech 'texte JSON : cle attendue.' }
            $j = Get-AppelsFinChaine $t $i
            $brute = $t.Substring($i, $j - $i)
            $i = Skip-AppelsEspaces $t $j
            if ($i -ge $t.Length -or $t[$i] -ne ':') { Stop-N8nTech 'texte JSON : deux-points attendu.' }
            $i = Skip-AppelsEspaces $t ($i + 1)
            $k = Get-AppelsFinValeur $t $i
            $nom = $brute.Substring(1, $brute.Length - 2)
            if ($nom.Contains('\')) { $nom = [string](ConvertFrom-Json -InputObject ('{"k":' + $brute + '}')).k }
            if (-not $vus.Add($nom)) { Stop-N8nTech 'texte JSON : cle en double.' }
            [void]$liste.Add(@{ Nom = $nom; CleBrute = $brute; Valeur = $t.Substring($i, $k - $i) })
            $i = Skip-AppelsEspaces $t $k
            if ($i -lt $t.Length -and $t[$i] -eq ',') { $i = Skip-AppelsEspaces $t ($i + 1); continue }
            break
        }
    }
    if ($i -ge $t.Length -or $t[$i] -ne '}') { Stop-N8nTech 'texte JSON : objet non referme.' }
    if ((Skip-AppelsEspaces $t ($i + 1)) -ne $t.Length) { Stop-N8nTech 'texte JSON : texte apres l objet.' }
    return , $liste.ToArray()
}

function ConvertTo-AppelsObjetTexte {
    param($Membres)
    return ('{' + ((@($Membres) | ForEach-Object { $_.CleBrute + ':' + $_.Valeur }) -join ',') + '}')
}

function Select-AppelsMembres {
    # Membres retenus, dans l'ordre de la liste blanche. Comparaison exacte des noms.
    param($Membres, [string[]]$Noms)
    $res = New-Object System.Collections.ArrayList
    foreach ($n in $Noms) { foreach ($m in @($Membres)) { if ($m.Nom -ceq $n) { [void]$res.Add($m) } } }
    return , $res.ToArray()
}

# ---------------------------------------------------------------- etat et empreinte

function Get-AppelsCanon {
    param($Objet, [string]$Champ)
    $v = Get-N8nBrut $Objet $Champ
    return (ConvertTo-N8nCanon -V $v)
}

function Get-AppelsEmpreinteEtat {
    # Empreinte de l'etat (definition, reglages, publication) : la meme pour le lecteur et pour l'outil d'ecriture.
    param($Wf)
    $o = [ordered]@{}
    foreach ($k in @('name', 'nodes', 'connections', 'settings', 'active', 'isArchived', 'versionId', 'activeVersionId')) {
        $v = Get-N8nBrut $Wf $k
        $o[$k] = $v
    }
    return (Get-N8nSha256 -Texte (ConvertTo-N8nCanon -V $o))
}

function Get-AppelsPublication {
    # Rend @{ Publie = oui|non|inconnu ; Brouillon = oui|non|sans_objet|inconnu }.
    param($Wf)
    $act = Get-N8nBrut $Wf 'active'
    if ($act -isnot [bool]) { return @{ Publie = 'inconnu'; Brouillon = 'inconnu' } }
    $avid = [string](Get-N8nChaine $Wf 'activeVersionId')
    if (-not $act) {
        if ($avid) { return @{ Publie = 'inconnu'; Brouillon = 'inconnu' } }
        return @{ Publie = 'non'; Brouillon = 'sans_objet' }
    }
    $vid = [string](Get-N8nChaine $Wf 'versionId')
    if (-not $avid -or -not $vid) { return @{ Publie = 'oui'; Brouillon = 'inconnu' } }
    if ($avid -cne $vid) { return @{ Publie = 'oui'; Brouillon = 'oui' } }
    $av = Get-N8nBrut $Wf 'activeVersion'
    if ($null -ne $av) {
        if (-not (Test-N8nObjet $av)) { return @{ Publie = 'oui'; Brouillon = 'inconnu' } }
        foreach ($k in @('nodes', 'connections')) { if ((Get-AppelsCanon $av $k) -cne (Get-AppelsCanon $Wf $k)) { return @{ Publie = 'oui'; Brouillon = 'oui' } } }
    }
    return @{ Publie = 'oui'; Brouillon = 'non' }
}

function Format-AppelsPolitique {
    param($Settings)
    if (-not (Test-N8nProp $Settings 'callerPolicy')) { return 'absent' }
    $p = Get-N8nChaine $Settings 'callerPolicy'
    if ($script:AppelsPolitiques -ccontains $p) { return $p }
    return 'autre'
}

function Format-AppelsAppelants {
    param($Settings)
    if (-not (Test-N8nProp $Settings 'callerIds')) { return 'absent' }
    $c = Get-N8nChaine $Settings 'callerIds'
    if ($null -eq $c) { return '(non restitue)' }
    $l = @($c.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ } | ForEach-Object { if ($_ -cmatch '^[A-Za-z0-9]{1,64}\z') { $_ } else { '(non restitue)' } })
    if ($l.Count -eq 0) { return 'vide' }
    return ($l -join ',')
}

function Format-AppelsEtat {
    param([string]$Id, $Wf)
    $p = Get-AppelsPublication $Wf
    $s = Get-N8nBrut $Wf 'settings'
    return ($Id + ' publie=' + $p.Publie + ' brouillon_differe=' + $p.Brouillon + ' callerPolicy=' + (Format-AppelsPolitique $s) + ' callerIds=' + (Format-AppelsAppelants $s) + ' etat=' + (Get-AppelsEmpreinteEtat $Wf))
}

# ---------------------------------------------------------------- controle d'absence de secret

function Get-AppelsTypeChamp {
    # Type de champ, dans un vocabulaire FIXE : le nom de la cle et la valeur ne sortent jamais. $null : cle sans type reconnu.
    param([string]$Cle)
    if ($Cle -match $script:AppelsEntetes -or $Cle -match '^(?i)header') { return 'entete' }
    if ($Cle -match '^(?i)(jsCode|pythonCode|functionCode|code)\z') { return 'code' }
    if ($Cle -match '^(?i)(systemMessage|system|prompt|messages|instructions|content|text)\z') { return 'invite_ou_texte' }
    if ($Cle -match '^(?i)(url|uri|baseUrl|webhookUrl)\z') { return 'url' }
    if ($Cle -match '^(?i)(query|queryParameters|sqlQuery)\z') { return 'requete' }
    if ($Cle -match '^(?i)(body|jsonBody|bodyParameters)\z') { return 'corps' }
    if ($Cle -match '^(?i)(assignments|values)\z') { return 'valeur_affectee' }
    if ($Cle -match '^(?i)credentials\z') { return 'reference_credential' }
    if ($Cle -match '^(?i)notes\z') { return 'notes' }
    if ($Cle -match '^(?i)name\z') { return 'nom' }
    if ($Cle -match '^(?i)settings\z') { return 'reglages' }
    if ($Cle -match '^(?i)connections\z') { return 'connexions' }
    return $null
}

function Add-AppelsCode {
    param($Codes, [string]$Code, [string]$Champ)
    if (-not $Codes.ContainsKey($Code)) { $Codes[$Code] = @{} }
    $Codes[$Code][$(if ($Champ) { $Champ } else { 'autre' })] = $true
}

function Add-AppelsCodesTexte {
    param([string]$Texte, $Codes, [string]$Champ)
    if ([string]::IsNullOrEmpty($Texte)) { return }
    foreach ($m in $script:AppelsMotifs) { if ([regex]::IsMatch($Texte, $m.M)) { Add-AppelsCode $Codes $m.C $Champ } }
    $k = [string]$script:Ctx.Cle
    if ($k.Length -ge 4 -and $Texte.Contains($k)) { Add-AppelsCode $Codes 'CLE_API' $Champ }
}

function Format-AppelsResultats {
    # Une ligne par motif : "CODE | lieu | champ=type[+type]".
    param($Codes, [string]$Lieu)
    foreach ($code in @($Codes.Keys | Sort-Object)) { $code + ' | ' + $Lieu + ' | champ=' + (@($Codes[$code].Keys | Sort-Object) -join '+') }
}

function Test-AppelsLitteral {
    # Une valeur d'en-tete ecrite en dur : chaine non vide qui n'est pas une expression n8n.
    param($V)
    if ($V -isnot [string] -or $V.Trim().Length -eq 0) { return $false }
    return (-not ($V.StartsWith('=') -and $V.Contains('{{')))
}

function Add-AppelsCodesValeur {
    # $Champ : type du premier champ reconnu sur le chemin (vide tant qu'aucun ne l'est).
    param($V, $Codes, [int]$Profondeur = 0, [string]$Champ)
    if ($Profondeur -gt 80) { Stop-N8nTech 'controle de secret : structure trop profonde.' }
    if ($null -eq $V) { return }
    if ($V -is [string]) { Add-AppelsCodesTexte $V $Codes $Champ; return }
    if ($V -is [System.Array]) { foreach ($x in $V) { Add-AppelsCodesValeur $x $Codes ($Profondeur + 1) $Champ }; return }
    if (-not (Test-N8nObjet $V)) { return }
    $nom = Get-N8nChaine $V 'name'
    if ($null -ne $nom -and $nom -match $script:AppelsEntetes) { $val = Get-N8nBrut $V 'value'; if (Test-AppelsLitteral $val) { Add-AppelsCode $Codes 'ENTETE_LITTERAL' 'entete' } }
    foreach ($k in (Get-N8nNoms $V)) {
        $x = Get-N8nBrut $V $k
        Add-AppelsCodesTexte $k $Codes 'nom_de_cle'
        if ($k -match $script:AppelsEntetes -and (Test-AppelsLitteral $x)) { Add-AppelsCode $Codes 'ENTETE_LITTERAL' 'entete' }
        $c = $Champ
        if (-not $c) { $c = Get-AppelsTypeChamp $k }
        Add-AppelsCodesValeur $x $Codes ($Profondeur + 1) $c
    }
}

function Format-AppelsNomNoeud {
    param($Nom)
    if ($Nom -isnot [string]) { return '(noeud sans nom)' }
    $c = @{}
    Add-AppelsCodesTexte $Nom $c
    if ($c.Count -gt 0) { return '(nom non restitue)' }
    $n = [regex]::Replace($Nom, '[^\x20-\x7E\u00C0-\u017F\u2014]', '?')
    if ($n.Length -gt 80) { $n = $n.Substring(0, 80) }
    return $n
}

function Find-AppelsSecrets {
    # $Texte : texte exact destine au fichier. Rend la liste "CODE | noeud | champ=type" (jamais la valeur ni le nom de la cle) ; vide si aucun motif.
    param([string]$Texte)
    try { $o = ConvertFrom-Json -InputObject $Texte } catch { Stop-N8nTech 'copie reduite : JSON invalide.' }
    $res = New-Object System.Collections.ArrayList
    $porteurs = @($o)
    $av = Get-N8nBrut $o 'activeVersion'
    if ($null -ne $av) { $porteurs += $av }
    foreach ($p in $porteurs) {
        $nodes = Get-N8nBrut $p 'nodes'
        foreach ($n in @($nodes)) {
            $c = @{}
            Add-AppelsCodesValeur $n $c
            foreach ($l in @(Format-AppelsResultats $c (Format-AppelsNomNoeud (Get-N8nBrut $n 'name')))) { [void]$res.Add($l) }
        }
        foreach ($k in (Get-N8nNoms $p)) {
            if ($k -ceq 'nodes' -or $k -ceq 'activeVersion') { continue }
            $c = @{}
            $x = Get-N8nBrut $p $k
            Add-AppelsCodesValeur $x $c 0 (Get-AppelsTypeChamp $k)
            foreach ($l in @(Format-AppelsResultats $c '(hors noeud)')) { [void]$res.Add($l) }
        }
    }
    # Second passage sur le texte brut : couvre ce que l'objet lu ne montrerait pas.
    if ($res.Count -eq 0) {
        $c = @{}
        Add-AppelsCodesTexte $Texte $c 'texte_brut'
        foreach ($l in @(Format-AppelsResultats $c '(texte brut)')) { [void]$res.Add($l) }
    }
    return , @($res.ToArray() | Select-Object -Unique)
}

# ---------------------------------------------------------------- copie reduite, fichiers, journal

function New-AppelsCopie {
    # Copie reduite : liste blanche de champs, valeurs recopiees a l'octet ; version publiee ajoutee seulement si elle differe ou reste inconnue.
    param([string]$Texte, $Wf)
    $m = Get-AppelsMembres $Texte
    $garde = Select-AppelsMembres $m $script:AppelsChampsCopie
    $p = Get-AppelsPublication $Wf
    if (@('oui', 'inconnu') -ccontains $p.Brouillon) {
        foreach ($x in $m) {
            if ($x.Nom -ceq 'activeVersion' -and $x.Valeur.StartsWith('{')) {
                $sous = Select-AppelsMembres (Get-AppelsMembres $x.Valeur) $script:AppelsChampsVersion
                $garde = @($garde) + @(@{ Nom = 'activeVersion'; CleBrute = $x.CleBrute; Valeur = (ConvertTo-AppelsObjetTexte $sous) })
            }
        }
    }
    return (ConvertTo-AppelsObjetTexte $garde)
}

function Write-AppelsFichierNeuf {
    # Jamais d'ecrasement : le fichier est cree seulement s'il n'existe pas. Rend l'empreinte relue sur disque.
    param([string]$Chemin, [string]$Texte)
    $b = $script:Utf8.GetBytes($Texte)
    try { $fs = New-Object System.IO.FileStream($Chemin, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None) }
    catch { Stop-N8nTech 'fichier de sortie impossible a creer (aucun ecrasement).' }
    try { $fs.Write($b, 0, $b.Length); $fs.Flush() } finally { $fs.Dispose() }
    $lu = Get-AppelsShaFichier $Chemin
    if ($lu -cne (Get-AppelsShaOctets $b)) { Stop-N8nTech 'fichier de sortie : relecture differente.' }
    return $lu
}

function Get-AppelsShaOctets {
    param([byte[]]$Octets)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $h = $sha.ComputeHash($Octets) } finally { $sha.Dispose() }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower())
}

function Get-AppelsShaFichier {
    param([string]$Chemin)
    return (Get-AppelsShaOctets ([System.IO.File]::ReadAllBytes($Chemin)))
}

function Get-AppelsHorodatage { return [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ', [System.Globalization.CultureInfo]::InvariantCulture) }

function Write-AppelsJournal {
    param([string]$Dossier, $Champs)
    $l = [ordered]@{ horodatage = [DateTimeOffset]::UtcNow.ToString('o') }
    foreach ($k in $Champs.Keys) { $l[$k] = $Champs[$k] }
    $t = Hide-N8nSecrets -Texte (ConvertTo-Json -InputObject $l -Compress -Depth 5)
    if (-not (Test-Path -LiteralPath $Dossier)) { [void](New-Item -ItemType Directory -Force -Path $Dossier) }
    [System.IO.File]::AppendAllText((Join-Path $Dossier $script:AppelsNomJournal), ($t + "`n"), $script:Utf8)
}

function Get-AppelsMessage {
    # Message d'une exception : seuls les messages fixes de ces scripts sont restitues ; pour toute autre exception, son type seulement.
    param($Ex)
    if ($Ex.Data['n8n_type']) { return (Hide-N8nMessageTech -Texte ([string]$Ex.Data['n8n_msg'])) }
    return ('erreur inattendue (' + $Ex.GetType().Name + ').')
}

# ---------------------------------------------------------------- point d'entree du lecteur

function Invoke-AppelsLire {
    # Rend @{ Code = 0|1|2 ; Texte ; Requetes }. 0 : quatre copies ecrites ; 1 : echec technique sur une cible au moins ; 2 : refus (secret ou politique).
    # -ModeTest, -RacineTest, -SortieTest, -Transport : tests hors ligne ; ils n'existent pas dans appels_lire.ps1.
    param([switch]$ModeTest, [string]$RacineTest, [string]$SortieTest, [scriptblock]$Transport)
    $ErrorActionPreference = 'Stop'
    New-AppelsContexte
    $code = 0
    $technique = $false
    $secret = $false
    $verrou = $null
    try {
        $d = Resolve-AppelsDossiers -SortieTest $SortieTest -ModeTest:$ModeTest
        $verrou = Lock-N8nAcces -Dossier $d.Journal
        Connect-Appels -RacineTest $RacineTest -ModeTest:$ModeTest -Transport $Transport
        $dossier = Join-Path $d.Sortie ('lecture_' + (Get-AppelsHorodatage))
        if (Test-Path -LiteralPath $dossier) { Stop-N8nRefus 'L3' 'le dossier de sortie existe deja.' }
        [void](New-Item -ItemType Directory -Force -Path $dossier)
        foreach ($id in $script:AppelsCibles) {
            $res = 'ok'; $etat = $null; $shaF = $null
            try {
                $r = Get-AppelsWorkflow -Id $id
                $etat = Get-AppelsEmpreinteEtat $r.Wf
                Write-N8nLigne (Format-AppelsEtat $id $r.Wf)
                $copie = New-AppelsCopie -Texte $r.Texte -Wf $r.Wf
                $trouves = Find-AppelsSecrets -Texte $copie
                if ($trouves.Count -gt 0) {
                    $secret = $true; $res = 'refus_secret'
                    Write-N8nLigne ($id + ' REFUS L4 : motif de secret ; aucun fichier pour ce workflow.')
                    foreach ($t in $trouves) { Write-N8nLigne ('  motif | noeud : ' + $t) }
                } else {
                    $shaF = Write-AppelsFichierNeuf -Chemin (Join-Path $dossier ($id + '.json')) -Texte $copie
                    Write-N8nLigne ($id + ' fichier_sha256=' + $shaF)
                }
            } catch {
                $technique = $true; $res = 'erreur'
                Write-N8nLigne ($id + ' ERREUR : ' + (Get-AppelsMessage $_.Exception) + ' Aucun fichier pour ce workflow.')
            }
            Write-AppelsJournal -Dossier $d.Journal -Champs ([ordered]@{ outil = 'appels_lire'; id = $id; resultat = $res; etat = $etat; fichier_sha256 = $shaF })
        }
        Write-N8nLigne ('dossier=' + $dossier)
        if ($technique) { $code = 1 } elseif ($secret) { $code = 2 }
    } catch {
        $ex = $_.Exception
        if ($ex.Data['n8n_type'] -eq 'refus') { $code = 2; Write-N8nLigne ('REFUS ' + [string]$ex.Data['n8n_code'] + ' : ' + (Get-AppelsMessage $ex)) }
        else { $code = 1; Write-N8nLigne ('ERREUR : ' + (Get-AppelsMessage $ex)) }
    } finally {
        Unlock-N8nAcces -Verrou $verrou
    }
    $sortie = @{ Code = $code; Texte = ($script:Ctx.Sortie -join "`n"); Requetes = $script:Ctx.NbRequetes }
    $script:Ctx = $null
    return $sortie
}
