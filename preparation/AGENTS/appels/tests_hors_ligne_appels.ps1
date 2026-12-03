# tests_hors_ligne_appels.ps1 -- tests hors ligne de outils\appels_lire.ps1 et outils\appels_ajouter_appelants.ps1 (mission V2-ACCES, parties C et D).
# n8n est SIMULE : aucun reseau, cle et adresse FICTIVES, aucun fichier du dossier restreint, aucune sortie hors d'un dossier temporaire.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\appels\tests_hors_ligne_appels.ps1
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\appels_ajouter_appelants_commun.ps1')
$U8 = New-Object System.Text.UTF8Encoding($false)
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('appels_tests_' + [guid]::NewGuid().ToString('N'))
$Racine = Join-Path $Tmp 'n8n'
[void](New-Item -ItemType Directory -Force -Path $Racine)
$Cle = 'CLE-FICTIVE-appels-0123456789abcdef'
$Hote = 'n8n-fictif.exemple.test'
[System.IO.File]::WriteAllText((Join-Path $Racine 'cle_api.txt'), $Cle, $U8)
[System.IO.File]::WriteAllText((Join-Path $Racine 'url_base.txt'), ('https://' + $Hote), $U8)
$Cible = 'QsgMYbHgIoSNeYG2'
$Quatre = @('QsgMYbHgIoSNeYG2', 'C8GrPyxjt2ZQcyGs', 'ahNoCB9QJL9cEMRG', 'sTxAGrW9Zt5mpnQn')
$Empl = 'EmplFictif000001'
$Origine = 'crSYXfMwpLb9zhEN'
$Voulu = $Origine + ',YyaAmB39959DcXtH,' + $Empl
$EmplLivre = $script:AppelsEmplacement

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

# ------------------------------------------------------------------ instance n8n simulee
# Noeuds au texte volontairement delicat : echappements, nombre 1.0, listes vides, accolades dans une chaine, hote cite.
$NoeudsDefaut = '[{"name":"Trigger","type":"n8n-nodes-base.executeWorkflowTrigger","typeVersion":1.0,"parameters":{},"position":[0,0]},{"name":"Appel \u00e9 {x}","type":"n8n-nodes-base.httpRequest","typeVersion":4,"parameters":{"url":"https://hote-cible.exemple.test/chemin","options":{},"liste":[],"un":[1],"texte":"a \"b\" } ] \\ fin","grand":12345678901234,"d":"2026-12-03T00:00:00.000Z"},"position":[1,1]}]'
$ReglagesDefaut = '{"executionOrder":"v1","callerPolicy":"workflowsFromAList","callerIds":"crSYXfMwpLb9zhEN","saveDataSuccessExecution":"none"}'
function New-Wf {
    param([hashtable]$Maj = @{})
    $w = @{ nom = '"Fictif (RECETTE)"'; noeuds = $NoeudsDefaut; liens = '{"Trigger":{"main":[[{"node":"Appel \u00e9 {x}","type":"main","index":0}]]}}'; reglages = $ReglagesDefaut
        actif = $false; version = 'v-1'; publiee = $null; noeudsPublies = $null; archive = $false; extra = '' }
    foreach ($k in $Maj.Keys) { $w[$k] = $Maj[$k] }
    return $w
}
function New-WfPublie { param([hashtable]$Maj = @{}) $h = @{ actif = $true; publiee = 'v-1' }; foreach ($k in $Maj.Keys) { $h[$k] = $Maj[$k] }; return (New-Wf $h) }
function ConvertTo-Wf {
    param([string]$Id, $W)
    $t = '{"id":"' + $Id + '","name":' + $W.nom + ',"active":' + ([string]$W.actif).ToLower() + ',"isArchived":' + ([string]$W.archive).ToLower() + ',"versionId":"' + $W.version + '",'
    if ($W.publiee) {
        $np = $(if ($W.noeudsPublies) { $W.noeudsPublies } else { $W.noeuds })
        $t += '"activeVersionId":"' + $W.publiee + '","activeVersion":{"versionId":"' + $W.publiee + '","authors":"Personne Fictive","nodes":' + $np + ',"connections":' + $W.liens + '},'
    } else { $t += '"activeVersionId":null,"activeVersion":null,' }
    $t += '"nodes":' + $W.noeuds + ',"connections":' + $W.liens + ',"settings":' + $W.reglages
    if ($W.extra) { $t += ',' + $W.extra }
    return ($t + '}')
}
$script:Sim = $null
function Reset-Sim {
    param($Wf = $null)
    if ($null -eq $Wf) { $Wf = New-Wf }
    $script:Sim = @{ Wf = $Wf; Autres = @{}; Req = (New-Object System.Collections.ArrayList); Put = @(); Activer = 'ok'; Get = @{}; NbGet = 0; NbPut = 0 }
}
function Set-Membres {
    param($W, [string]$Corps)
    foreach ($m in (Get-AppelsMembres $Corps)) {
        if ($m.Nom -ceq 'name') { $W.nom = $m.Valeur }
        elseif ($m.Nom -ceq 'nodes') { $W.noeuds = $m.Valeur }
        elseif ($m.Nom -ceq 'connections') { $W.liens = $m.Valeur }
        elseif ($m.Nom -ceq 'settings') { $W.reglages = $m.Valeur }
    }
}
function Invoke-Sim {
    param($Req)
    $s = $script:Sim
    [void]$s.Req.Add($Req)
    $m = [regex]::Match($Req.Chemin, '^/workflows/([A-Za-z0-9]+)(/activate)?$')
    if (-not $m.Success) { return @{ Statut = 404; Corps = '{}' } }
    $id = $m.Groups[1].Value
    if ($Req.Methode -ceq 'GET') {
        $s.NbGet++
        if ($s.Get.ContainsKey($s.NbGet)) { return (& $s.Get[$s.NbGet] $Req) }
        if ($s.Autres.ContainsKey($id)) { return (& $s.Autres[$id] $Req) }
        $w = $(if ($id -ceq $Cible) { $s.Wf } else { New-Wf @{ reglages = '{"callerPolicy":"workflowsFromAList","callerIds":"QsgMYbHgIoSNeYG2"}' } })
        return @{ Statut = 200; Corps = (ConvertTo-Wf $id $w) }
    }
    if ($Req.Methode -ceq 'POST') {
        if ($s.Activer -ceq 'refus') { return @{ Statut = 400; Corps = '{}' } }
        $s.Wf.actif = $true; $s.Wf.publiee = $s.Wf.version; $s.Wf.noeudsPublies = $null
        return @{ Statut = 200; Corps = (ConvertTo-Wf $id $s.Wf) }
    }
    if ($Req.Methode -ceq 'PUT') {
        $s.NbPut++
        $mode = $(if ($s.NbPut -le @($s.Put).Count) { @($s.Put)[$s.NbPut - 1] } else { 'ok' })
        if ($mode -ceq 'refus') { return @{ Statut = 400; Corps = '{"message":"refus simule ' + $Hote + '"}' } }
        if ($mode -ceq 'exception_sans_effet') { throw ('echec ' + $Req.Url + ' ' + $Cle) }
        $ancienne = $s.Wf.version; $anciens = $s.Wf.noeuds
        Set-Membres $s.Wf $Req.Corps
        $s.Wf.version = 'v-' + (1 + $s.NbPut)
        if ($s.Wf.actif) { $s.Wf.publiee = $s.Wf.version; $s.Wf.noeudsPublies = $null }
        if ($mode -ceq 'retard') { $s.Wf.publiee = $ancienne }
        elseif ($mode -ceq 'depublie') { $s.Wf.actif = $false; $s.Wf.publiee = $null }
        elseif ($mode -ceq 'publie_autre') { $s.Wf.publiee = $ancienne; $s.Wf.noeudsPublies = '[]' }
        elseif ($mode -ceq 'active') { $s.Wf.actif = $true; $s.Wf.publiee = $s.Wf.version }
        elseif ($mode -ceq 'perd_politique') { $s.Wf.reglages = $s.Wf.reglages.Replace('"callerPolicy":"workflowsFromAList",', '') }
        elseif ($mode -ceq 'politique_defaut') { $s.Wf.reglages = $s.Wf.reglages.Replace('workflowsFromAList', 'workflowsFromSameOwner') }
        elseif ($mode -ceq 'perd_reglage') { $s.Wf.reglages = $s.Wf.reglages.Replace(',"saveDataSuccessExecution":"none"', '') }
        elseif ($mode -ceq 'ajoute_reglage') { $s.Wf.reglages = $s.Wf.reglages.TrimEnd('}') + ',"binaryMode":"x"}' }
        elseif ($mode -ceq 'noeud') { $s.Wf.noeuds = $s.Wf.noeuds.Replace('"typeVersion":4', '"typeVersion":5') }
        elseif ($mode -ceq 'applique_puis_exception') { throw ('coupure ' + $Req.Url + ' ' + $Cle) }
        elseif ($mode -ceq 'applique_puis_500') { return @{ Statut = 500; Corps = '{}' } }
        return @{ Statut = 200; Corps = (ConvertTo-Wf $id $s.Wf) }
    }
    return @{ Statut = 405; Corps = '{}' }
}
$Transport = { param($r) Invoke-Sim $r }
$script:NbDossier = 0
function New-Base { $script:NbDossier++; return (Join-Path $Tmp ('s' + $script:NbDossier)) }
function Lire { param([string]$Base = (New-Base)) $r = Invoke-AppelsLire -ModeTest -RacineTest $Racine -SortieTest $Base -Transport $Transport; [void]$script:Toutes.Add($r.Texte); $r.Base = $Base; return $r }
function Outil {
    param([hashtable]$P = @{}, [string]$Base = (New-Base))
    $r = Invoke-AppelsAjouter @P -ModeTest -RacineTest $Racine -SortieTest $Base -Transport $Transport
    [void]$script:Toutes.Add($r.Texte); $r.Base = $Base; return $r
}
function Get-Etat { param($W) return (Get-AppelsEmpreinteEtat (ConvertFrom-Json -InputObject (ConvertTo-Wf $Cible $W))) }
$script:NbGo = 0
function Ecrire {
    param([string]$Base = (New-Base), [string]$GoRef = '', [string]$Etat = '')
    if (-not $GoRef) { $script:NbGo++; $GoRef = 'GO_APPELS_TEST' + $script:NbGo }
    if (-not $Etat) { $Etat = Get-Etat $script:Sim.Wf }
    return (Outil -P @{ Mode = 'ecrire'; GoRef = $GoRef; EtatAttendu = $Etat } -Base $Base)
}
function Get-Verbes { return ((@($script:Sim.Req) | ForEach-Object { $_.Methode }) -join ',') }
function Get-Fichiers { param($Base, [string]$Sous = 'apports') $d = Join-Path $Base $Sous; if (-not (Test-Path $d)) { return @() }; return @(Get-ChildItem -LiteralPath $d -Recurse -File) }
function Get-Sauvegardes { param($Base) return @(Get-Fichiers $Base 'apports\sauvegardes') }
function Get-Consommes { param($Base) return @(Get-Fichiers $Base 'journal\go') }
function Get-Journal { param($Base) return [System.IO.File]::ReadAllText((Join-Path $Base 'journal\appels_journal.jsonl'), $U8) }
$script:AppelsEmplacement = $Empl

# ================================================================== C : lecteur
$srcL = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\appels_lire.ps1'), $U8)
$srcLC = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\appels_lire_commun.ps1'), $U8)
$srcE = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\appels_ajouter_appelants.ps1'), $U8)
$srcEC = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\appels_ajouter_appelants_commun.ps1'), $U8)
function Get-Params { param([string]$F) $a = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot $F), [ref]$null, [ref]$null); return @($a.ParamBlock.Parameters | ForEach-Object { $_.Name.VariablePath.UserPath }) }

T 'C' 'appels_lire.ps1 n a aucun parametre' { @(Get-Params 'outils\appels_lire.ps1').Count -eq 0 }
T 'C' 'les quatre cibles sont exactement les identifiants autorises' { ($script:AppelsCibles -join ',') -ceq ($Quatre -join ',') }
T 'C' 'aucun verbe ni point d ecriture dans les deux fichiers du lecteur' { ($srcL + $srcLC) -cnotmatch '\b(PUT|POST|DELETE|PATCH)\b|Send-N8n|Send-AppelsEcriture|Invoke-N8nOperation|/activate|appels_ajouter' }
T 'C' 'scripts en ASCII' { (($srcL + $srcLC + $srcE + $srcEC) -notmatch '[^\x00-\x7F]') }
T 'C' 'GET seul, quatre fois, sur les quatre identifiants exactement' {
    Reset-Sim; $r = Lire
    $u = @($script:Sim.Req | ForEach-Object { $_.Url })
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,GET,GET,GET') -and (($u -join '|') -ceq (($Quatre | ForEach-Object { 'https://' + $Hote + '/api/v1/workflows/' + $_ }) -join '|')) -and (@($script:Sim.Req | Where-Object { $null -ne $_.Corps }).Count -eq 0)
}
T 'C' 'identifiant hors liste : refus L2 sans requete' {
    Reset-Sim; New-AppelsContexte; $e = $null
    try { [void](Get-AppelsWorkflow -Id $Origine) } catch { $e = $_.Exception }
    $script:Ctx = $null
    ($e.Data['n8n_code'] -ceq 'L2') -and ($script:Sim.Req.Count -eq 0)
}
T 'C' 'quatre copies, dans un dossier horodate neuf, empreintes affichees et exactes' {
    Reset-Sim; $r = Lire; $f = Get-Fichiers $r.Base
    $ok = ($f.Count -eq 4) -and ($f[0].Directory.Name -match '^lecture_[0-9]{8}T[0-9]{9}Z$')
    foreach ($x in $f) { if (-not $r.Texte.Contains($x.BaseName + ' fichier_sha256=' + (Get-AppelsShaFichier $x.FullName))) { $ok = $false } }
    $ok
}
T 'C' 'pinData, staticData, shared, meta, tags et auteurs retires ; noeuds recopies a l octet' {
    Reset-Sim (New-WfPublie @{ extra = '"pinData":{"Trigger":[{"json":{"x":"DONNEE_EPINGLEE"}}]},"staticData":{"s":"DONNEE_STATIQUE"},"shared":[{"u":"IDENTITE_PARTAGE"}],"meta":{"m":"DONNEE_META"},"tags":[]' })
    $r = Lire; $t = [System.IO.File]::ReadAllText(@(Get-Fichiers $r.Base | Where-Object { $_.BaseName -ceq $Cible })[0].FullName, $U8)
    ($r.Code -eq 0) -and ($t -notmatch 'pinData|staticData|shared|"meta"|tags|DONNEE_|IDENTITE_|Personne|activeVersion"') -and $t.Contains('"nodes":' + $NoeudsDefaut)
}
T 'C' 'console limitee a l etat et aux empreintes : ni parametre de noeud, ni hote, ni cle, ni adresse' {
    Reset-Sim; $r = Lire
    $lignes = @($r.Texte -split "`n")
    $bad = @($lignes | Where-Object { $_ -cnotmatch '^[A-Za-z0-9]{16} publie=\w+ brouillon_differe=\w+ callerPolicy=\w+ callerIds=[A-Za-z0-9,]+ etat=[0-9a-f]{64}$' -and $_ -cnotmatch '^[A-Za-z0-9]{16} fichier_sha256=[0-9a-f]{64}$' -and $_ -cnotmatch '^dossier=' })
    ($bad.Count -eq 0) -and ($r.Texte -notmatch 'hote-cible|exemple\.test|CLE-FICTIVE|/api/v1') -and ((Get-Journal $r.Base) -notmatch 'hote-cible|exemple\.test|CLE-FICTIVE')
}
T 'C' 'publication : inactif, publie, brouillon different (version publiee jointe seulement dans ce cas)' {
    Reset-Sim; $a = Lire
    Reset-Sim (New-WfPublie); $b = Lire
    Reset-Sim (New-WfPublie @{ version = 'v-9'; noeudsPublies = '[{"name":"Ancien","type":"x","parameters":{}}]' }); $c = Lire
    $tc = [System.IO.File]::ReadAllText(@(Get-Fichiers $c.Base | Where-Object { $_.BaseName -ceq $Cible })[0].FullName, $U8)
    ($a.Texte.Contains($Cible + ' publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromAList callerIds=' + $Origine)) -and $b.Texte.Contains($Cible + ' publie=oui brouillon_differe=non') -and
        $c.Texte.Contains($Cible + ' publie=oui brouillon_differe=oui') -and $tc.Contains('"activeVersion":{') -and $tc.Contains('Ancien') -and (-not $tc.Contains('Personne'))
}
foreach ($st in @(301, 302, 401, 404, 500)) {
    T 'C' ('statut ' + $st + ' sur une cible : code 1, aucun fichier pour elle, les trois autres ecrites') {
        Reset-Sim; $script:StatutSim = $st; $script:Sim.Autres[$Cible] = { param($q) @{ Statut = $script:StatutSim; Corps = ('{"message":"' + $Cle + ' ' + $Hote + '"}') } }
        $r = Lire
        ($r.Code -eq 1) -and (@(Get-Fichiers $r.Base).Count -eq 3) -and (@($script:Sim.Req).Count -eq 4) -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test') -and $r.Texte.Contains('statut HTTP ' + $st)
    }
}
T 'C' 'JSON invalide, identifiant different, cle en double : code 1, rien d ecrit pour la cible' {
    $ok = $true
    foreach ($corps in @('pas du json', (ConvertTo-Wf 'AutreIdentifiant' (New-Wf)), ('{"id":"' + $Cible + '","nodes":[],"Nodes":[]}'))) {
        Reset-Sim; $script:CorpsSim = $corps; $script:Sim.Autres[$Cible] = { param($q) @{ Statut = 200; Corps = $script:CorpsSim } }
        $r = Lire
        if ($r.Code -ne 1 -or @(Get-Fichiers $r.Base).Count -ne 3) { $ok = $false }
    }
    $ok
}
T 'C' 'exception du transport citant la cle et l adresse : rien n en sort' {
    Reset-Sim; foreach ($i in $Quatre) { $script:Sim.Autres[$i] = { param($q) throw ('impossible ' + $q.Url + ' ' + $q.Entetes['X-N8N-API-KEY']) } }
    $r = Lire
    ($r.Code -eq 1) -and (@(Get-Fichiers $r.Base).Count -eq 0) -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test|impossible') -and ((Get-Journal $r.Base) -notmatch 'CLE-FICTIVE|exemple\.test')
}
# Valeurs synthetiques, composees ici pour ne pas figurer telles quelles dans le fichier.
$Faux = 'A' * 24
$secrets = [ordered]@{
    'BEARER' = ('"v":"Bear' + 'er ' + $Faux + '"'); 'CLE_SK' = ('"v":"s' + 'k-' + $Faux + '"'); 'JETON_JWT' = ('"v":"ey' + 'J' + $Faux + '.ey' + 'Jx"')
    'CLE_SUPABASE' = ('"v":"sb_sec' + 'ret_' + $Faux + '"'); 'URL_BASE_AVEC_MOT_DE_PASSE' = ('"v":"postgres' + '://u:' + $Faux + '@h/db"'); 'CLE_PRIVEE' = ('"v":"BEG' + 'IN RSA PRIVATE ' + 'KEY"')
    'CLE_API' = ('"v":"' + $Cle + '"')
    'ENTETE_LITTERAL' = ('"headerParameters":{"parameters":[{"name":"apikey","value":"' + $Faux + '"}]}')
    'ENTETE_LITTERAL ' = ('"headers":{"Authorization":"' + $Faux + '"}')
    'ENTETE_LITTERAL  ' = ('"jsCode":"h[''x-api-key''] = ''' + $Faux + ''';"')
}
foreach ($k in $secrets.Keys) {
    T 'C' ('motif ' + $k + ' : aucun fichier pour ce workflow, code et noeud seulement, valeur jamais restituee') {
        Reset-Sim (New-Wf @{ noeuds = ('[{"name":"Noeud Fautif","type":"x","parameters":{' + $secrets[$k] + '}}]'); liens = '{}' })
        $r = Lire
        ($r.Code -eq 2) -and (@(Get-Fichiers $r.Base).Count -eq 3) -and (@(Get-Fichiers $r.Base | Where-Object { $_.BaseName -ceq $Cible }).Count -eq 0) -and
            $r.Texte.Contains('motif | noeud : ' + $k.Trim() + ' | Noeud Fautif') -and (-not $r.Texte.Contains($Faux)) -and ((Get-Journal $r.Base) -notmatch 'AAAAAAAA')
    }
}
T 'C' 'secret dans les reglages ou dans la version publiee differente : aucun fichier' {
    Reset-Sim (New-Wf @{ reglages = ('{"callerPolicy":"any","note":"Bear' + 'er ' + $Faux + '"}') }); $a = Lire
    Reset-Sim (New-WfPublie @{ version = 'v-9'; noeudsPublies = ('[{"name":"Publie","type":"x","parameters":{"v":"s' + 'k-' + $Faux + '"}}]') }); $b = Lire
    ($a.Code -eq 2) -and $a.Texte.Contains('BEARER | (hors noeud)') -and ($b.Code -eq 2) -and $b.Texte.Contains('CLE_SK | Publie') -and (@(Get-Fichiers $b.Base).Count -eq 3)
}
T 'C' 'expression n8n, mots password et secret, adresse https ordinaire : pas de faux refus' {
    Reset-Sim (New-Wf @{ noeuds = '[{"name":"N","type":"x","parameters":{"headerParameters":{"parameters":[{"name":"Authorization","value":"=Bearer {{ $json.t }}"}]},"headers":{"apikey":"={{ $env.X }}"},"jsCode":"const password = null; // secret\nheaders.Authorization = `x`;","url":"https://hote.exemple.test"},"credentials":{"httpHeaderAuth":{"id":"abc","name":"cred"}}}]'; liens = '{}' })
    $r = Lire; ($r.Code -eq 0) -and (@(Get-Fichiers $r.Base).Count -eq 4)
}
T 'C' 'aucun ecrasement : un fichier existant est refuse ; deux lectures donnent deux dossiers' {
    $f = Join-Path $Tmp 'existe.json'; [System.IO.File]::WriteAllText($f, 'ancien', $U8); $e = $null
    New-AppelsContexte; try { [void](Write-AppelsFichierNeuf -Chemin $f -Texte 'neuf') } catch { $e = $_.Exception }; $script:Ctx = $null
    $b = New-Base; Reset-Sim; [void](Lire -Base $b); Start-Sleep -Milliseconds 20; Reset-Sim; [void](Lire -Base $b)
    ($null -ne $e) -and ([System.IO.File]::ReadAllText($f) -ceq 'ancien') -and (@(Get-Fichiers $b).Count -eq 8) -and (@(Get-ChildItem (Join-Path $b 'apports') -Directory).Count -eq 2)
}
T 'C' 'sortie dans le depot ou dans le dossier restreint : refus, aucune requete' {
    Reset-Sim; $a = Invoke-AppelsLire -ModeTest -RacineTest $Racine -SortieTest (Join-Path $Depot 'tmp_appels') -Transport $Transport
    $b = Invoke-AppelsLire -ModeTest -RacineTest $Racine -SortieTest ('C:\NILS\rest' + 'reint\x') -Transport $Transport
    ($a.Code -eq 2) -and ($b.Code -eq 2) -and ($script:Sim.Req.Count -eq 0) -and (-not (Test-Path (Join-Path $Depot 'tmp_appels')))
}
T 'C' 'sorties officielles constantes et hors depot' { $d = Resolve-AppelsDossiers; ($d.Sortie -ceq 'C:\NILS\apports\APPELS') -and ($d.Journal -ceq 'C:\NILS\journaux\appels') }
T 'C' 'cle non fictive en -ModeTest : refus, aucune requete ; transport absent : refus' {
    $f = Join-Path $Racine 'cle_api.txt'; [System.IO.File]::WriteAllText($f, ('x' * 40), $U8)
    Reset-Sim; $a = Lire; [System.IO.File]::WriteAllText($f, $Cle, $U8)
    $b = Invoke-AppelsLire -ModeTest -RacineTest $Racine -SortieTest (New-Base)
    ($a.Code -eq 2) -and ($script:Sim.Req.Count -eq 0) -and (-not $a.Texte.Contains('x' * 40)) -and ($b.Code -eq 2)
}
T 'C' 'hors -ModeTest : transport ou dossier injecte refuse' {
    $a = Invoke-AppelsLire -SortieTest (New-Base); New-AppelsContexte; $e = $null
    try { Connect-Appels -Transport $Transport } catch { $e = $_.Exception }; $script:Ctx = $null
    ($a.Code -eq 2) -and ($e.Data['n8n_code'] -ceq 'L1')
}
T 'C' 'le transport reel reutilise ne suit aucune redirection ; module n8n charge sans copie de la cle' { ($srcLC -match 'Invoke-N8nTransportReel') -and ($srcLC -notmatch 'Invoke-WebRequest|Invoke-RestMethod|cle_api\.txt|url_base\.txt') }

# ================================================================== D : outil d'ecriture
T 'D' 'parametres de l outil : Mode, GoRef, EtatAttendu, Sauvegarde, EmpreinteSauvegarde ; aucun parametre de cible' { (@(Get-Params 'outils\appels_ajouter_appelants.ps1') -join ',') -ceq 'Mode,GoRef,EtatAttendu,Sauvegarde,EmpreinteSauvegarde' }
T 'D' 'livre sans emplacement : ecrire refuse (D2) sans aucune requete' {
    $script:AppelsEmplacement = $EmplLivre; Reset-Sim; $r = Ecrire; $script:AppelsEmplacement = $Empl
    ($EmplLivre -ceq 'A_COMPLETER_EMPLACEMENT') -and ($r.Code -eq 2) -and ($r.Texte -match 'REFUS D2') -and ($script:Sim.Req.Count -eq 0)
}
T 'D' 'emplacement egal a un identifiant connu ou mal forme : refus D2' {
    $ok = $true
    foreach ($v in @($Cible, $Origine, 'YyaAmB39959DcXtH', 'P1MhMlCMDulRBcu4', 'abc', ($Empl + ',*'))) { $script:AppelsEmplacement = $v; Reset-Sim; $r = Ecrire; if ($r.Code -ne 2 -or $r.Texte -notmatch 'REFUS D2' -or $script:Sim.Req.Count -ne 0) { $ok = $false } }
    $script:AppelsEmplacement = $Empl; $ok
}
T 'D' 'mode par defaut : lire ; un seul GET, aucune sauvegarde, aucune reference consommee' {
    Reset-Sim; $r = Outil
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET') -and ($script:Sim.Req[0].Chemin -ceq ('/workflows/' + $Cible)) -and $r.Texte.Contains('etat=' + (Get-Etat $script:Sim.Wf)) -and $r.Texte.Contains('conditions_non_remplies=aucune') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (@(Get-Consommes $r.Base).Count -eq 0)
}
T 'D' 'le lecteur et l outil donnent la meme empreinte d etat' { Reset-Sim; $a = Lire; $b = Outil; $e = [regex]::Match($b.Texte, 'etat=([0-9a-f]{64})').Groups[1].Value; $a.Texte.Contains($Cible + ' publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromAList callerIds=' + $Origine + ' etat=' + $e) }
$avantEcrire = [ordered]@{
    'mode inconnu' = @{ P = @{ Mode = 'supprimer' }; C = 'D1' }; 'lire avec -GoRef' = @{ P = @{ GoRef = 'GO_APPELS_XXXX' }; C = 'D1' }
    'ecrire sans -GoRef' = @{ P = @{ Mode = 'ecrire'; EtatAttendu = ('0' * 64) }; C = 'D3' }; '-GoRef mal forme' = @{ P = @{ Mode = 'ecrire'; GoRef = '..\x'; EtatAttendu = ('0' * 64) }; C = 'D3' }
    'ecrire sans -EtatAttendu' = @{ P = @{ Mode = 'ecrire'; GoRef = 'GO_APPELS_XXXX' }; C = 'D4' }
}
foreach ($k in $avantEcrire.Keys) {
    T 'D' ($k + ' : refus, aucune requete') { Reset-Sim; $script:Cas = $avantEcrire[$k]; $r = Outil -P $script:Cas.P; ($r.Code -eq 2) -and ($r.Texte -match ('REFUS ' + $script:Cas.C)) -and ($script:Sim.Req.Count -eq 0) }
}
T 'D' 'etat different de l etat attendu : refus D5 apres un GET, aucune ecriture, reference non consommee' {
    Reset-Sim; $r = Ecrire -Etat ('0' * 64); ($r.Code -eq 2) -and ($r.Texte -match 'REFUS D5') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) -and (@(Get-Sauvegardes $r.Base).Count -eq 0)
}
$prealables = [ordered]@{
    'politique any' = @{ W = (New-Wf @{ reglages = $ReglagesDefaut.Replace('workflowsFromAList', 'any') }); C = 'POLITIQUE_NON_LISTE' }
    'politique meme proprietaire' = @{ W = (New-Wf @{ reglages = $ReglagesDefaut.Replace('workflowsFromAList', 'workflowsFromSameOwner') }); C = 'POLITIQUE_NON_LISTE' }
    'politique absente' = @{ W = (New-Wf @{ reglages = '{"callerIds":"crSYXfMwpLb9zhEN"}' }); C = 'POLITIQUE_NON_LISTE' }
    'appelant supplementaire' = @{ W = (New-Wf @{ reglages = $ReglagesDefaut.Replace('crSYXfMwpLb9zhEN', 'crSYXfMwpLb9zhEN,Autre00000000001') }); C = 'APPELANTS_INATTENDUS' }
    'autre appelant' = @{ W = (New-Wf @{ reglages = $ReglagesDefaut.Replace('crSYXfMwpLb9zhEN', 'Autre00000000001') }); C = 'APPELANTS_INATTENDUS' }
    'brouillon different du publie' = @{ W = (New-WfPublie @{ version = 'v-9' }); C = 'BROUILLON_DIFFERENT_DU_PUBLIE' }
    'actif sans version publiee' = @{ W = (New-Wf @{ actif = $true }); C = 'PUBLICATION_INCONNUE' }
    'archive' = @{ W = (New-Wf @{ archive = $true }); C = 'ARCHIVE' }
    'donnees epinglees' = @{ W = (New-Wf @{ extra = '"pinData":{"Trigger":[1]}' }); C = 'DONNEES_EPINGLEES' }
    'donnees statiques' = @{ W = (New-Wf @{ extra = '"staticData":{"a":1}' }); C = 'DONNEES_STATIQUES' }
}
foreach ($k in $prealables.Keys) {
    T 'D' ($k + ' : refus D6, aucune ecriture') { $script:Cas = $prealables[$k]; Reset-Sim $script:Cas.W; $r = Ecrire; ($r.Code -eq 2) -and ($r.Texte -match ('REFUS D6 : [^\n]*' + $script:Cas.C)) -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) }
}
T 'D' 'secret dans la definition : refus D7, ni sauvegarde ni ecriture' {
    Reset-Sim (New-Wf @{ noeuds = ('[{"name":"N","type":"x","parameters":{"v":"s' + 'k-' + $Faux + '"}}]') }); $r = Ecrire
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS D7') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (-not $r.Texte.Contains($Faux))
}
foreach ($cas in @('inactif', 'publie')) {
    T 'D' ('ecriture reussie (' + $cas + ') : GET, PUT, GET sur la seule cible ; corps egal a la lecture hors callerIds, ajout seul') {
        Reset-Sim $(if ($cas -eq 'publie') { New-WfPublie } else { New-Wf }); $r = Ecrire
        $put = @($script:Sim.Req | Where-Object { $_.Methode -ceq 'PUT' })[0]
        $att = '{"name":"Fictif (RECETTE)","nodes":' + $NoeudsDefaut + ',"connections":' + (New-Wf).liens + ',"settings":' + $ReglagesDefaut.Replace('"crSYXfMwpLb9zhEN"', '"' + $Voulu + '"') + '}'
        ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and (@($script:Sim.Req | Where-Object { $_.Chemin -cne ('/workflows/' + $Cible) }).Count -eq 0) -and ($put.Corps -ceq $att) -and $r.Texte.Contains('ECRITURE CONFIRMEE') -and $r.Texte.Contains('republication=non') -and $r.Texte.Contains('callerIds=' + $Voulu)
    }
}
T 'D' 'sauvegarde horodatee hors depot, empreinte exacte, definition d origine a l octet, sans auteurs ; reference consommee ; journal sans secret' {
    Reset-Sim (New-WfPublie); $r = Ecrire; $s = @(Get-Sauvegardes $r.Base)
    $t = [System.IO.File]::ReadAllText($s[0].FullName, $U8)
    ($s.Count -eq 1) -and ($s[0].Name -cmatch $script:AppelsMotifSauvegarde) -and $r.Texte.Contains('sauvegarde_sha256=' + (Get-AppelsShaFichier $s[0].FullName)) -and $t.Contains('"nodes":' + $NoeudsDefaut) -and $t.Contains('"settings":' + $ReglagesDefaut) -and ($t -notmatch 'Personne') -and (@(Get-Consommes $r.Base).Count -eq 1) -and ((Get-Journal $r.Base) -notmatch 'CLE-FICTIVE|exemple\.test')
}
T 'D' 'reference -GoRef a usage unique : seconde ecriture refusee sans requete' {
    $b = New-Base; Reset-Sim; $a = Ecrire -Base $b -GoRef 'GO_APPELS_UNIQUE'; Reset-Sim; $c = Ecrire -Base $b -GoRef 'GO_APPELS_UNIQUE'; $d = Ecrire -Base $b -GoRef 'GO_APPELS_unique'
    ($a.Code -eq 0) -and ($c.Code -eq 2) -and ($c.Texte -match 'REFUS D3') -and ($d.Code -eq 2) -and ($script:Sim.Req.Count -eq 0)
}
foreach ($mode in @('retard', 'depublie')) {
    T 'D' ('publication ' + $mode + ' apres le PUT, meme definition : une republication, puis relecture conforme') {
        Reset-Sim (New-WfPublie); $script:Sim.Put = @($mode); $r = Ecrire
        $p = @($script:Sim.Req | Where-Object { $_.Methode -ceq 'POST' })
        ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET,POST,GET') -and ($p[0].Chemin -ceq ('/workflows/' + $Cible + '/activate')) -and ($p[0].Corps -ceq '{}') -and $r.Texte.Contains('republication=oui')
    }
}
foreach ($mode in @('perd_politique', 'politique_defaut', 'perd_reglage', 'ajoute_reglage', 'noeud', 'applique_puis_exception', 'applique_puis_500')) {
    foreach ($cas in @('inactif', 'publie')) {
        T 'D' ($mode + ' (' + $cas + ') : un seul PUT de restauration, etat d origine relu, code 3, aucune republication') {
            Reset-Sim $(if ($cas -eq 'publie') { New-WfPublie } else { New-Wf }); $script:Sim.Put = @($mode); $r = Ecrire
            ($r.Code -eq 3) -and ($script:Sim.NbPut -eq 2) -and ((Get-Verbes) -notmatch 'POST|DELETE') -and ($script:Sim.Wf.reglages -ceq $ReglagesDefaut) -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) -and $r.Texte.Contains('RESTAURATION CONFIRMEE') -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test')
        }
    }
}
T 'D' 'version publiee au contenu different : aucune republication avant restauration' {
    Reset-Sim (New-WfPublie); $script:Sim.Put = @('publie_autre'); $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,PUT,GET') -and $r.Texte.Contains('version_publiee')
}
T 'D' 'restauration qui laisse la publication en arriere : la definition d origine est republiee, code 3' {
    Reset-Sim (New-WfPublie); $script:Sim.Put = @('noeud', 'retard'); $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,PUT,GET,POST,GET') -and ($script:Sim.Wf.reglages -ceq $ReglagesDefaut)
}
T 'D' 'republication refusee : restauration ; non confirmee tant que la publication n est pas retablie : code 4' {
    Reset-Sim (New-WfPublie); $script:Sim.Put = @('depublie'); $script:Sim.Activer = 'refus'; $r = Ecrire
    ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 2) -and $r.Texte.Contains('RESTAURATION NON CONFIRMEE') -and $r.Texte.Contains('Sauvegarde : ')
}
T 'D' 'workflow inactif devenu actif : restauration, jamais de depublication, code 4' {
    Reset-Sim; $script:Sim.Put = @('active'); $r = Ecrire
    ($r.Code -eq 4) -and ((Get-Verbes) -notmatch 'POST|DELETE') -and (@($script:Sim.Req | Where-Object { $_.Chemin -match 'deactivate' }).Count -eq 0) -and $r.Texte.Contains('publication_inattendue')
}
foreach ($mode in @('refus', 'exception_sans_effet')) {
    T 'D' ('PUT ' + $mode + ', etat inchange : arret, un seul PUT, code 1') {
        Reset-Sim (New-WfPublie); $script:Sim.Put = @($mode); $r = Ecrire
        ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and $r.Texte.Contains('etat relu inchange') -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test') -and (@(Get-Consommes $r.Base).Count -eq 1)
    }
}
T 'D' 'relecture impossible apres le PUT : restauration, code 3' {
    Reset-Sim; $script:Sim.Get[2] = { param($q) throw ('coupure ' + $q.Url) }; $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,PUT,GET') -and ($script:Sim.Wf.reglages -ceq $ReglagesDefaut) -and ($r.Texte -notmatch 'exemple\.test')
}
T 'D' 'restauration refusee : code 4, aucun troisieme PUT, sauvegarde indiquee' {
    Reset-Sim; $script:Sim.Put = @('noeud', 'refus'); $r = Ecrire
    ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 2) -and $r.Texte.Contains('RESTAURATION NON CONFIRMEE') -and $r.Texte.Contains((Get-Sauvegardes $r.Base)[0].Name)
}
function New-Ecrit {
    # Ecriture reussie, puis rend ce qu'il faut pour restaurer.
    param($Wf = (New-WfPublie))
    Reset-Sim $Wf; $r = Ecrire; $s = @(Get-Sauvegardes $r.Base)[0]
    $script:Sim.Req.Clear(); $script:Sim.NbPut = 0; $script:Sim.NbGet = 0
    $script:NbGo++
    return @{ Base = $r.Base; P = @{ Mode = 'restaurer'; GoRef = ('GO_APPELS_RETOUR' + $script:NbGo); EtatAttendu = (Get-Etat $script:Sim.Wf); Sauvegarde = $s.Name; EmpreinteSauvegarde = (Get-AppelsShaFichier $s.FullName) } }
}
T 'D' 'restaurer : GET, PUT de la definition d origine, relecture ; sauvegarde de l etat remplace, aucune ecrasee ; code 0' {
    $e = New-Ecrit; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($script:Sim.Wf.reglages -ceq $ReglagesDefaut) -and (@(Get-Sauvegardes $e.Base).Count -eq 2) -and (@(Get-Consommes $e.Base).Count -eq 2)
}
T 'D' 'restaurer un etat deja d origine : aucune ecriture, reference non consommee' {
    $e = New-Ecrit; $script:Sim.Wf = New-WfPublie; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET') -and $r.Texte.Contains('RIEN A RESTAURER') -and (@(Get-Consommes $e.Base).Count -eq 1)
}
$retour = [ordered]@{
    'empreinte de sauvegarde differente' = @{ M = { param($p) $p.EmpreinteSauvegarde = ('0' * 64) }; C = 'D8' }
    'sauvegarde designee par un chemin' = @{ M = { param($p) $p.Sauvegarde = '..\sauvegardes\' + $p.Sauvegarde }; C = 'D8' }
    'reference deja consommee' = @{ M = { param($p) $p.GoRef = 'GO_APPELS_TEST' + ($script:NbGo - 1) }; C = 'D3' }
    'etat actuel different de l attendu' = @{ M = { param($p) $p.EtatAttendu = ('0' * 64) }; C = 'D5' }
}
foreach ($k in $retour.Keys) {
    T 'D' ('restaurer, ' + $k + ' : refus, aucune ecriture') { $script:Cas = $retour[$k]; $e = New-Ecrit; & $script:Cas.M $e.P; $r = Outil -P $e.P -Base $e.Base; ($r.Code -eq 2) -and ($r.Texte -match ('REFUS ' + $script:Cas.C)) -and ((Get-Verbes) -notmatch 'PUT|POST') }
}
T 'D' 'restaurer une sauvegarde qui n est pas un etat d origine (liste elargie) : refus D9' {
    $e = New-Ecrit; $f = Join-Path $e.Base ('apports\sauvegardes\' + $e.P.Sauvegarde)
    [System.IO.File]::WriteAllText($f, [System.IO.File]::ReadAllText($f, $U8).Replace('workflowsFromAList', 'any'), $U8); $e.P.EmpreinteSauvegarde = Get-AppelsShaFichier $f
    $r = Outil -P $e.P -Base $e.Base; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS D9') -and ($script:Sim.Req.Count -eq 0)
}
T 'D' 'code : un seul point d ecriture, cible constante, ni suppression, ni depublication, ni any' {
    ($srcEC -cnotmatch 'DELETE|PATCH|deactivate|Send-N8n\b') -and (([regex]::Matches($srcEC, '& \$script:Ctx\.Transport')).Count -eq 1) -and ($srcEC -match "function Send-AppelsEcriture \{[^}]*?param\(\[string\]\`$Action, \[string\]\`$Corps\)") -and ($srcEC -cnotmatch "'any'")
}

T 'P' 'aucune sortie de la serie ne contient la cle, l adresse ou l hote' {
    $bad = @((($script:Toutes -join "`n") -split "`n") | Where-Object { $_ -match 'CLE-FICTIVE-appels|n8n-fictif|exemple\.test|AAAAAAAAAAAA' })
    if ($bad.Count) { Write-Host ('lignes fautives (valeurs fictives) : ' + ($bad | Select-Object -First 5 | Out-String)) }
    ($bad.Count -eq 0)
}
try { Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue } catch { }
$total = $script:Resultats.Count
$ko = @($script:Resultats | Where-Object { -not $_.Ok }).Count
foreach ($e in @('C', 'D', 'P')) { Write-Output ('  ' + $e + ' : ' + @($script:Resultats | Where-Object { $_.E -ceq $e }).Count + ' tests ; ' + @($script:Resultats | Where-Object { $_.E -ceq $e -and -not $_.Ok }).Count + ' echec(s)') }
Write-Output ('Total : ' + $total + ' tests, ' + $ko + ' echec(s).')
if ($ko -gt 0) { exit 1 }
exit 0
