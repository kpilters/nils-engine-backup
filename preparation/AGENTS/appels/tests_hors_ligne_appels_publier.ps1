# tests_hors_ligne_appels_publier.ps1 -- tests hors ligne de outils\appels_publier.ps1 (mission V2-PUB, D-173).
# n8n est SIMULE : aucun reseau, cle et adresse FICTIVES, aucune sortie hors d'un dossier temporaire.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\appels_publier_commun.ps1')
$U8 = New-Object System.Text.UTF8Encoding($false)
$Tmp = Join-Path ([System.IO.Path]::GetTempPath()) ('publier_tests_' + [guid]::NewGuid().ToString('N'))
$Racine = Join-Path $Tmp 'n8n'
[void](New-Item -ItemType Directory -Force -Path $Racine)
$Cle = 'CLE-FICTIVE-publier-0123456789abcdef'
$Hote = 'n8n-fictif.exemple.test'
[System.IO.File]::WriteAllText((Join-Path $Racine 'cle_api.txt'), $Cle, $U8)
[System.IO.File]::WriteAllText((Join-Path $Racine 'url_base.txt'), ('https://' + $Hote), $U8)
$Fiches = 'ahNoCB9QJL9cEMRG'
$Memoire = 'sTxAGrW9Zt5mpnQn'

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
$NoeudsDefaut = '[{"name":"Trigger","type":"n8n-nodes-base.executeWorkflowTrigger","typeVersion":1.0,"parameters":{},"position":[0,0]},{"name":"Lire é {x}","type":"n8n-nodes-base.postgres","typeVersion":4,"parameters":{"query":"select CONTENU_DE_NOEUD from hote-cible.exemple.test","options":{},"liste":[],"un":[1],"texte":"a \"b\" } ] \\ fin","grand":12345678901234,"d":"2026-12-03T00:00:00.000Z"},"position":[1,1]}]'
$Liens = '{"Trigger":{"main":[[{"node":"Lire é {x}","type":"main","index":0}]]}}'
$ReglagesFiches = '{"executionOrder":"v1","availableInMCP":true}'
$ReglagesPublies = '{"executionOrder":"v1","availableInMCP":false,"callerPolicy":"workflowsFromAList","callerIds":"QsgMYbHgIoSNeYG2","saveDataSuccessExecution":"none","saveDataErrorExecution":"none","saveManualExecutions":false,"saveExecutionProgress":false}'
$ReglagesMaintenu = '{"executionOrder":"v1","callerPolicy":"workflowsFromAList","callerIds":"QsgMYbHgIoSNeYG2","saveDataSuccessExecution":"none","saveDataErrorExecution":"none","saveManualExecutions":false,"saveExecutionProgress":false}'
$ReglagesMemoire = '{"executionOrder":"v1","callerPolicy":"workflowsFromAList","callerIds":"QsgMYbHgIoSNeYG2","saveDataSuccessExecution":"none"}'
function New-Wf {
    param([string]$Id = $Fiches, [hashtable]$Maj = @{})
    $w = @{ id = $Id; nom = '"NOM_FICTIF (RECETTE)"'; noeuds = $NoeudsDefaut; liens = $Liens; reglages = $(if ($Id -ceq $Memoire) { $ReglagesMemoire } else { $ReglagesFiches })
        actif = $false; version = 'v-1'; publiee = $null; noeudsPublies = $null; archive = $false; extra = '' }
    foreach ($k in $Maj.Keys) { $w[$k] = $Maj[$k] }
    return $w
}
function ConvertTo-Wf {
    param($W, [string]$Id = '')
    if (-not $Id) { $Id = $W.id }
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
    $script:Sim = @{ Wf = $Wf; Req = (New-Object System.Collections.ArrayList); Put = @(); Activer = 'ok'; Desactiver = 'ok'; Api = 'ok'; Get = @{}; NbGet = 0; NbPut = 0 }
}
function Add-Reglage { param($W, [string]$Paire) $W.reglages = $W.reglages.TrimEnd('}') + ',' + $Paire + '}' }
function Set-Reglages {
    # Api : ok (remplace) ; ignore_mcp (availableInMCP garde sa valeur) ; fusion (les cles absentes du corps sont conservees).
    param($W, [string]$Neufs)
    $anciens = Get-AppelsMembres $W.reglages
    $liste = Get-AppelsMembres $Neufs
    if ($script:Sim.Api -ceq 'ignore_mcp' -or $script:Sim.Api -ceq 'refuse_mcp') {
        $liste = @($liste | Where-Object { $_.Nom -cne 'availableInMCP' }) + @($anciens | Where-Object { $_.Nom -ceq 'availableInMCP' })
    }
    if ($script:Sim.Api -ceq 'fusion') { $noms = @($liste | ForEach-Object { $_.Nom }); $liste = @($liste) + @($anciens | Where-Object { $noms -cnotcontains $_.Nom }) }
    $W.reglages = ConvertTo-AppelsObjetTexte $liste
}
function Invoke-Sim {
    param($Req)
    $s = $script:Sim
    [void]$s.Req.Add($Req)
    $m = [regex]::Match($Req.Chemin, '^/workflows/([A-Za-z0-9]+)(/activate|/deactivate)?$')
    if (-not $m.Success -or $m.Groups[1].Value -cne $s.Wf.id) { return @{ Statut = 404; Corps = '{}' } }
    $w = $s.Wf
    if ($Req.Methode -ceq 'GET') {
        $s.NbGet++
        if ($s.Get.ContainsKey($s.NbGet)) { return (& $s.Get[$s.NbGet] $Req) }
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    if ($Req.Methode -ceq 'POST' -and $m.Groups[2].Value -ceq '/activate') {
        $a = $s.Activer
        if ($a -ceq 'refus') { return @{ Statut = 400; Corps = ('{"message":"refus ' + $Hote + '"}') } }
        if ($a -ceq 'exception_sans_effet') { throw ('echec ' + $Req.Url + ' ' + $Cle) }
        $w.actif = $true; $w.publiee = $w.version; $w.noeudsPublies = $null
        if ($a -ceq 'sans_effet') { $w.actif = $false; $w.publiee = $null }
        elseif ($a -ceq 'autre_contenu') { $w.noeudsPublies = '[]' }
        elseif ($a -ceq 'autre_version') { $w.publiee = 'v-0' }
        elseif ($a -ceq 'change_reglage') { Add-Reglage $w '"binaryMode":"x"' }
        elseif ($a -ceq 'rouvre_connecteur') { $w.reglages = $w.reglages.Replace('"availableInMCP":false', '"availableInMCP":true') }
        elseif ($a -ceq 'change_noeud') { $w.noeuds = $w.noeuds.Replace('"typeVersion":4', '"typeVersion":5') }
        elseif ($a -ceq 'applique_puis_exception') { throw ('coupure ' + $Req.Url + ' ' + $Cle) }
        elseif ($a -ceq 'applique_puis_500') { return @{ Statut = 500; Corps = '{}' } }
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    if ($Req.Methode -ceq 'POST') {
        if ($s.Desactiver -ceq 'refus') { return @{ Statut = 400; Corps = '{}' } }
        if ($s.Desactiver -ceq 'exception') { throw ('coupure ' + $Req.Url + ' ' + $Cle) }
        $w.actif = $false; $w.publiee = $null
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    if ($Req.Methode -ceq 'PUT') {
        $s.NbPut++
        $mode = $(if ($s.NbPut -le @($s.Put).Count) { @($s.Put)[$s.NbPut - 1] } else { 'ok' })
        if ($mode -ceq 'refus') { return @{ Statut = 400; Corps = ('{"message":"refus simule ' + $Hote + '"}') } }
        if ($mode -ceq 'exception_sans_effet') { throw ('echec ' + $Req.Url + ' ' + $Cle) }
        if ($s.Api -ceq 'refuse_mcp' -and $Req.Corps.Contains('"availableInMCP"')) { return @{ Statut = 400; Corps = '{}' } }
        foreach ($x in (Get-AppelsMembres $Req.Corps)) {
            if ($x.Nom -ceq 'name') { $w.nom = $x.Valeur } elseif ($x.Nom -ceq 'nodes') { $w.noeuds = $x.Valeur }
            elseif ($x.Nom -ceq 'connections') { $w.liens = $x.Valeur } elseif ($x.Nom -ceq 'settings') { Set-Reglages $w $x.Valeur }
        }
        $w.version = 'v-' + (1 + $s.NbPut)
        if ($w.actif) { $w.publiee = $w.version }
        if ($mode -ceq 'perd_politique') { $w.reglages = $w.reglages.Replace(',"callerPolicy":"workflowsFromAList"', '') }
        elseif ($mode -ceq 'politique_defaut') { $w.reglages = $w.reglages.Replace('workflowsFromAList', 'workflowsFromSameOwner') }
        elseif ($mode -ceq 'appelants_autres') { $w.reglages = $w.reglages.Replace('"callerIds":"QsgMYbHgIoSNeYG2"', '"callerIds":"QsgMYbHgIoSNeYG2,Autre00000000001"') }
        elseif ($mode -ceq 'conserve') { $w.reglages = $w.reglages.Replace('"saveDataSuccessExecution":"none"', '"saveDataSuccessExecution":"all"') }
        elseif ($mode -ceq 'perd_progression') { $w.reglages = $w.reglages.Replace(',"saveExecutionProgress":false', '') }
        elseif ($mode -ceq 'ajoute_reglage') { Add-Reglage $w '"binaryMode":"x"' }
        elseif ($mode -ceq 'perd_connecteur') { $w.reglages = $w.reglages.Replace('"availableInMCP":true,', '').Replace(',"availableInMCP":true', '') }
        elseif ($mode -ceq 'noeud') { $w.noeuds = $w.noeuds.Replace('"typeVersion":4', '"typeVersion":5') }
        elseif ($mode -ceq 'active') { $w.actif = $true; $w.publiee = $w.version }
        elseif ($mode -ceq 'applique_puis_exception') { throw ('coupure ' + $Req.Url + ' ' + $Cle) }
        elseif ($mode -ceq 'applique_puis_500') { return @{ Statut = 500; Corps = '{}' } }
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
function New-Go { $script:NbGo++; return ('GO_PUB_TEST' + $script:NbGo) }
function Ecrire {
    param([string]$Base = (New-Base), [hashtable]$Maj = @{})
    $p = @{ Mode = 'ecrire'; Cible = $script:Sim.Wf.id; GoRef = (New-Go); EtatAttendu = (Get-Etat $script:Sim.Wf) }
    foreach ($k in $Maj.Keys) { $p[$k] = $Maj[$k] }
    return (Outil -P $p -Base $Base)
}
function New-Constat {
    param([string]$Base, [string]$Etat, [string]$Ligne = '', [string]$Nom = 'SEC-CONNECTEUR-ahNoCB9QJL9cEMRG_test.md')
    if (-not $Ligne) { $Ligne = 'CONSTAT_CONNECTEUR cible=ahNoCB9QJL9cEMRG exposition=maitrisee etat=' + $Etat }
    $d = Join-Path $Base 'constats'; [void](New-Item -ItemType Directory -Force -Path $d)
    $f = Join-Path $d $Nom; [System.IO.File]::WriteAllText($f, ("# constat fictif`r`n" + $Ligne + "`r`n"), $U8)
    return @{ Constat = $Nom; EmpreinteConstat = (Get-AppelsShaFichier $f) }
}
function Maintenu {
    param([string]$Base = (New-Base), [hashtable]$Maj = @{}, [string]$Ligne = '')
    $c = New-Constat -Base $Base -Etat (Get-Etat $script:Sim.Wf) -Ligne $Ligne
    $p = @{ Mode = 'ecrire_connecteur_maintenu'; Constat = $c.Constat; EmpreinteConstat = $c.EmpreinteConstat }
    foreach ($k in $Maj.Keys) { $p[$k] = $Maj[$k] }
    return (Ecrire -Base $Base -Maj $p)
}
function Get-Verbes {
    return ((@($script:Sim.Req) | ForEach-Object { if ($_.Chemin -cmatch '/activate$') { 'ACT' } elseif ($_.Chemin -cmatch '/deactivate$') { 'DES' } else { $_.Methode } }) -join ',')
}
function Get-Fichiers { param($Base, [string]$Sous) $d = Join-Path $Base $Sous; if (-not (Test-Path $d)) { return @() }; return @(Get-ChildItem -LiteralPath $d -Recurse -File) }
function Get-Sauvegardes { param($Base) return @(Get-Fichiers $Base 'apports\sauvegardes') }
function Get-Consommes { param($Base) return @(Get-Fichiers $Base 'journal\go' | Where-Object { $_.Name -clike 'GO_PUB_*.consomme' }) }
function Test-Marque { param($Base, [string]$Id = $Fiches) return (Test-Path (Join-Path $Base ('journal\go\publication_' + $Id + '.ecrit'))) }
function Get-Journal { param($Base) return [System.IO.File]::ReadAllText((Join-Path $Base 'journal\appels_journal.jsonl'), $U8) }
function Test-NonPublie { return ((-not $script:Sim.Wf.actif) -and (-not $script:Sim.Wf.publiee)) }
function Test-Origine {
    # Definition et reglages d'origine (comparaison des valeurs, ordre des cles indifferent), non publie.
    $w = $script:Sim.Wf; $o = New-Wf $w.id
    return ((Test-NonPublie) -and $w.noeuds -ceq $o.noeuds -and $w.liens -ceq $o.liens -and $w.nom -ceq $o.nom -and
        (ConvertTo-N8nCanon -V (ConvertFrom-Json -InputObject $w.reglages)) -ceq (ConvertTo-N8nCanon -V (ConvertFrom-Json -InputObject $o.reglages)))
}

# ================================================================== structure
$src = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\appels_publier.ps1'), $U8)
$srcC = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\appels_publier_commun.ps1'), $U8)
T 'S' 'parametres de l outil : liste exacte, aucun parametre d URL, de cle ou de dossier' {
    $a = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot 'outils\appels_publier.ps1'), [ref]$null, [ref]$null)
    (@($a.ParamBlock.Parameters | ForEach-Object { $_.Name.VariablePath.UserPath }) -join ',') -ceq 'Mode,Cible,GoRef,EtatAttendu,Sauvegarde,EmpreinteSauvegarde,Constat,EmpreinteConstat,RelanceKris'
}
T 'S' 'scripts en ASCII, sans erreur de syntaxe' {
    $n = 0
    foreach ($f in @('outils\appels_publier.ps1', 'outils\appels_publier_commun.ps1')) { $err = $null; [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot $f), [ref]$null, [ref]$err); $n += @($err).Count }
    ($n -eq 0) -and (($src + $srcC) -notmatch '[^\x00-\x7F]')
}
T 'S' 'exactement trois cibles fixees dans le code ; PUT reserve aux fiches et a la competence' { (($script:PublierCibles -join ',') -ceq ($Fiches + ',' + $Memoire + ',C8GrPyxjt2ZQcyGs')) -and (($script:PublierCiblesReglees -join ',') -ceq ($Fiches + ',C8GrPyxjt2ZQcyGs')) }
T 'S' 'un seul point d ecriture ; ni suppression ; ni outil d ecriture d Appels ; ni any' {
    ($srcC -cnotmatch 'DELETE|PATCH|Send-N8n\b|Send-AppelsEcriture|appels_ajouter|''"any"''') -and (([regex]::Matches($srcC, '& \$script:Ctx\.Transport')).Count -eq 1)
}
T 'S' 'le retour et la restauration ne contiennent aucune publication' {
    $a = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $Depot 'outils\appels_publier_commun.ps1'), [ref]$null, [ref]$null)
    $f = @($a.FindAll({ param($n) $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and @('Invoke-PubliRetour', 'Invoke-PubliRestaurer') -ccontains $n.Name }, $true))
    ($f.Count -eq 2) -and (@($f | Where-Object { $_.Extent.Text -cmatch "'publier'|/activate|Invoke-PubliEcrire" }).Count -eq 0)
}
T 'S' 'point d ecriture : cible hors liste refusee, PUT refuse sur la cible memoire, aucune requete' {
    Reset-Sim; New-AppelsContexte; $c = @()
    foreach ($x in @(@('publier', 'QsgMYbHgIoSNeYG2'), @('depublier', '7DOJzipKe6FNqAPJ'), @('remplacer', $Memoire), @('publier', $Fiches.ToLower()), @('publier', 'c8grpyxjt2zqcygs'))) {
        try { [void](Send-PubliEcriture -Action $x[0] -Cible $x[1] -Corps '{}') } catch { $c += $_.Exception.Data['n8n_code'] }
    }
    $script:Ctx = $null
    (($c -join ',') -ceq 'P2,P2,P2,P2,P2') -and ($script:Sim.Req.Count -eq 0)
}
T 'S' 'dossiers officiels constants : sauvegardes hors depot, constats dans preparation\CONVERGENCE_V2' {
    $d = Resolve-AppelsDossiers
    (-not (Test-N8nSousDossier -Chemin $d.Sortie -Dossier $Depot)) -and ($script:PublierDossierConstats -ceq (Join-Path $Depot 'preparation\CONVERGENCE_V2'))
}
T 'S' 'hors -ModeTest : transport injecte refuse' {
    $r = Invoke-AppelsPublier -Cible $Fiches -SortieTest (New-Base) -Transport $Transport
    ($r.Code -eq 2) -and ($r.Requetes -eq 0)
}

# ================================================================== lecture et refus avant ecriture
foreach ($id in @($Fiches, $Memoire)) {
    $script:Cas = $id
    T 'L' ('mode par defaut lire (' + $id + ') : un GET, aucune sauvegarde ni reference ; etat egal a celui du lecteur') {
        Reset-Sim (New-Wf $script:Cas); $r = Outil -P @{ Cible = $script:Cas }
        ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET') -and ($script:Sim.Req[0].Chemin -ceq ('/workflows/' + $script:Cas)) -and $r.Texte.Contains('etat=' + (Get-Etat $script:Sim.Wf)) -and
            $r.Texte.Contains('conditions_non_remplies=aucune') -and $r.Texte.Contains('lancement_ayant_ecrit=non') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (@(Get-Consommes $r.Base).Count -eq 0) -and
            ($r.Texte -cnotmatch 'CONTENU_DE_NOEUD|NOM_FICTIF|Lire ')
    }
}
T 'L' 'lire : conservation et connecteur en vocabulaire fixe, cle inconnue seulement comptee' {
    Reset-Sim (New-Wf $Fiches @{ reglages = '{"availableInMCP":true,"saveDataSuccessExecution":"VALEUR_LIBRE","CLE_LIBRE":1}' }); $r = Outil -P @{ Cible = $Fiches }
    $r.Texte.Contains('succes=autre erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=availableInMCP,saveDataSuccessExecution autres_cles=1') -and ($r.Texte -cnotmatch 'VALEUR_LIBRE|CLE_LIBRE')
}
$z = '0' * 64
$params = [ordered]@{
    'cible absente' = @{ P = @{}; C = 'P2' }; 'cible Appels' = @{ P = @{ Cible = 'QsgMYbHgIoSNeYG2' }; C = 'P2' }; 'cible emplacement stable' = @{ P = @{ Cible = '7DOJzipKe6FNqAPJ' }; C = 'P2' }
    'cible en autre casse' = @{ P = @{ Cible = $Fiches.ToUpper() }; C = 'P2' }; 'deux cibles' = @{ P = @{ Cible = ($Fiches + ',' + $Memoire) }; C = 'P2' }
    'mode inconnu' = @{ P = @{ Mode = 'supprimer'; Cible = $Fiches }; C = 'P1' }; 'lire avec -GoRef' = @{ P = @{ Cible = $Fiches; GoRef = 'GO_PUB_XXXX' }; C = 'P1' }
    'ecrire sans -GoRef' = @{ P = @{ Mode = 'ecrire'; Cible = $Fiches; EtatAttendu = $z }; C = 'P3' }
    '-GoRef d un autre outil' = @{ P = @{ Mode = 'ecrire'; Cible = $Fiches; GoRef = 'GO_APPELS_XXXX'; EtatAttendu = $z }; C = 'P3' }
    '-GoRef mal forme' = @{ P = @{ Mode = 'ecrire'; Cible = $Fiches; GoRef = '..\x'; EtatAttendu = $z }; C = 'P3' }
    'ecrire sans -EtatAttendu' = @{ P = @{ Mode = 'ecrire'; Cible = $Fiches; GoRef = 'GO_PUB_XXXX' }; C = 'P5' }
    'ecrire avec -Constat' = @{ P = @{ Mode = 'ecrire'; Cible = $Fiches; GoRef = 'GO_PUB_XXXX'; EtatAttendu = $z; Constat = 'x.md' }; C = 'P1' }
    'connecteur maintenu sur la memoire' = @{ P = @{ Mode = 'ecrire_connecteur_maintenu'; Cible = $Memoire; GoRef = 'GO_PUB_XXXX'; EtatAttendu = $z }; C = 'P2' }
    'connecteur maintenu sans constat' = @{ P = @{ Mode = 'ecrire_connecteur_maintenu'; Cible = $Fiches; GoRef = 'GO_PUB_XXXX'; EtatAttendu = $z }; C = 'P13' }
    'relance sans lancement anterieur' = @{ P = @{ Mode = 'ecrire'; Cible = $Fiches; GoRef = 'GO_PUB_XXXX'; EtatAttendu = $z; RelanceKris = 'KRIS_XXXX' }; C = 'P4' }
}
foreach ($k in $params.Keys) {
    $script:Cas = $params[$k]
    T 'L' ($k + ' : refus, aucune requete') { Reset-Sim; $r = Outil -P $script:Cas.P; ($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS ' + $script:Cas.C + ' ')) -and ($script:Sim.Req.Count -eq 0) -and (@(Get-Consommes $r.Base).Count -eq 0) }
}
T 'L' 'etat different de l attendu : refus P5 apres un GET, rien d ecrit' {
    Reset-Sim; $r = Ecrire -Maj @{ EtatAttendu = $z }; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P5') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (-not (Test-Marque $r.Base))
}
$webhook = $NoeudsDefaut.TrimEnd(']') + ',{"name":"W","type":"n8n-nodes-base.webhook","parameters":{}}]'
$prealables = [ordered]@{
    'deja publie' = @{ W = (New-Wf $Fiches @{ actif = $true; publiee = 'v-1' }); C = 'DEJA_PUBLIE' }
    'actif sans version publiee' = @{ W = (New-Wf $Fiches @{ actif = $true }); C = 'DEJA_PUBLIE' }
    'inactif avec version active' = @{ W = (New-Wf $Fiches @{ publiee = 'v-1' }); C = 'PUBLICATION_INCONNUE' }
    'archive' = @{ W = (New-Wf $Fiches @{ archive = $true }); C = 'ARCHIVE' }
    'donnees epinglees' = @{ W = (New-Wf $Fiches @{ extra = '"pinData":{"Trigger":[1]}' }); C = 'DONNEES_EPINGLEES' }
    'donnees statiques' = @{ W = (New-Wf $Fiches @{ extra = '"staticData":{"a":1}' }); C = 'DONNEES_STATIQUES' }
    'webhook en plus' = @{ W = (New-Wf $Fiches @{ noeuds = $webhook }); C = 'DECLENCHEUR_NON_ADMIS' }
    'planification en plus' = @{ W = (New-Wf $Fiches @{ noeuds = $webhook.Replace('nodes-base.webhook', 'nodes-base.scheduleTrigger') }); C = 'DECLENCHEUR_NON_ADMIS' }
    'sans declencheur d appel' = @{ W = (New-Wf $Fiches @{ noeuds = '[{"name":"N","type":"n8n-nodes-base.code","parameters":{}}]'; liens = '{}' }); C = 'DECLENCHEUR_NON_ADMIS' }
    'memoire : politique absente' = @{ W = (New-Wf $Memoire @{ reglages = '{"callerIds":"QsgMYbHgIoSNeYG2"}' }); C = 'POLITIQUE_NON_LISTE' }
    'memoire : politique any' = @{ W = (New-Wf $Memoire @{ reglages = $ReglagesMemoire.Replace('workflowsFromAList', 'any') }); C = 'POLITIQUE_NON_LISTE' }
    'memoire : appelant en plus' = @{ W = (New-Wf $Memoire @{ reglages = $ReglagesMemoire.Replace('"QsgMYbHgIoSNeYG2"', '"QsgMYbHgIoSNeYG2,Autre00000000001"') }); C = 'APPELANTS_INATTENDUS' }
}
foreach ($k in $prealables.Keys) {
    $script:Cas = $prealables[$k]
    T 'L' ($k + ' : refus P6, aucune ecriture') { Reset-Sim $script:Cas.W; $r = Ecrire; ($r.Code -eq 2) -and ($r.Texte -match ('REFUS P6 : [^\n]*' + $script:Cas.C)) -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) }
}
$Faux = 'A' * 24
T 'L' 'secret dans la definition : refus P7, ni sauvegarde ni ecriture, valeur jamais restituee' {
    Reset-Sim (New-Wf $Fiches @{ noeuds = $NoeudsDefaut.Replace('"options":{}', ('"v":"s' + 'k-' + $Faux + '"')) }); $r = Ecrire
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P7') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (-not $r.Texte.Contains($Faux)) -and (@(Get-Consommes $r.Base).Count -eq 0)
}
T 'L' 'statut HTTP en echec ou exception a la lecture : code 1, rien d ecrit, ni cle ni hote' {
    Reset-Sim; $script:Sim.Get[1] = { param($q) throw ('echec ' + $q.Url + ' ' + $Cle) }; $a = Ecrire
    Reset-Sim; $script:Sim.Get[1] = { param($q) @{ Statut = 302; Corps = '{}' } }; $b = Ecrire
    ($a.Code -eq 1) -and ($b.Code -eq 1) -and (@(Get-Consommes $a.Base).Count -eq 0) -and (($a.Texte + $b.Texte) -notmatch 'CLE-FICTIVE|exemple\.test')
}

# ================================================================== publications nominales
T 'N' 'fiches : GET, PUT, GET, activation, GET sur la seule cible ; noeuds a l octet ; reglages voulus seuls modifies' {
    Reset-Sim; $r = Ecrire
    $put = @($script:Sim.Req | Where-Object { $_.Methode -ceq 'PUT' })[0]
    $att = '{"name":"NOM_FICTIF (RECETTE)","nodes":' + $NoeudsDefaut + ',"connections":' + $Liens + ',"settings":' + $ReglagesPublies + '}'
    $act = @($script:Sim.Req | Where-Object { $_.Chemin -cmatch '/activate$' })[0]
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET,ACT,GET') -and (@($script:Sim.Req | Where-Object { $_.Chemin -cnotmatch ('^/workflows/' + $Fiches + '(/activate)?$') }).Count -eq 0) -and
        ($put.Corps -ceq $att) -and ($act.Corps -ceq '{}') -and $script:Sim.Wf.actif -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) -and $r.Texte.Contains('PUBLICATION CONFIRMEE') -and $r.Texte.Contains('connecteur coupe') -and (Test-Marque $r.Base)
}
T 'N' 'memoire : GET, activation, GET ; aucun PUT ; reglages, noeuds et appelants inchanges' {
    Reset-Sim (New-Wf $Memoire); $r = Ecrire
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,ACT,GET') -and ($script:Sim.Wf.reglages -ceq $ReglagesMemoire) -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) -and $script:Sim.Wf.actif -and (Test-Marque $r.Base $Memoire)
}
T 'N' 'sauvegarde horodatee hors depot a l octet, sans auteurs ; journal et console sans contenu ni secret' {
    Reset-Sim; $r = Ecrire; $s = @(Get-Sauvegardes $r.Base)
    $t = [System.IO.File]::ReadAllText($s[0].FullName, $U8)
    ($s.Count -eq 1) -and ($s[0].Name -cmatch $script:PublierMotifSauvegarde) -and $r.Texte.Contains('sauvegarde_sha256=' + (Get-AppelsShaFichier $s[0].FullName)) -and $t.Contains('"nodes":' + $NoeudsDefaut) -and $t.Contains('"settings":' + $ReglagesFiches) -and
        ($t -notmatch 'Personne') -and (@(Get-Consommes $r.Base).Count -eq 1) -and ((Get-Journal $r.Base) -notmatch 'CLE-FICTIVE|exemple\.test|CONTENU_DE_NOEUD|NOM_FICTIF') -and ($r.Texte -cnotmatch 'CONTENU_DE_NOEUD|NOM_FICTIF')
}
T 'N' 'reference -GoRef a usage unique, y compris sur l autre cible' {
    $b = New-Base; Reset-Sim; $a = Ecrire -Base $b -Maj @{ GoRef = 'GO_PUB_UNIQUE' }; Reset-Sim (New-Wf $Memoire); $c = Ecrire -Base $b -Maj @{ GoRef = 'GO_PUB_UNIQUE' }
    ($a.Code -eq 0) -and ($c.Code -eq 2) -and ($c.Texte -match 'REFUS P3') -and ($script:Sim.Req.Count -eq 0)
}
T 'N' 'un lancement par cible : second refuse P4 sans requete ; l autre cible reste ouverte' {
    $b = New-Base; Reset-Sim; $a = Ecrire -Base $b; Reset-Sim; $c = Ecrire -Base $b; $n = $script:Sim.Req.Count
    Reset-Sim (New-Wf $Memoire); $d = Ecrire -Base $b
    ($a.Code -eq 0) -and ($c.Code -eq 2) -and ($c.Texte -match 'REFUS P4') -and ($n -eq 0) -and ($d.Code -eq 0)
}
T 'N' 'relance avec la reference de Kris : admise une fois, reference non reutilisable' {
    $b = New-Base; Reset-Sim; $a = Ecrire -Base $b; Reset-Sim; $c = Ecrire -Base $b -Maj @{ RelanceKris = 'KRIS_ACCORD1' }; Reset-Sim; $d = Ecrire -Base $b -Maj @{ RelanceKris = 'KRIS_ACCORD1' }; $n = $script:Sim.Req.Count
    Reset-Sim; $e = Ecrire -Base $b -Maj @{ RelanceKris = 'accord' }
    ($a.Code -eq 0) -and ($c.Code -eq 0) -and ($d.Code -eq 2) -and ($d.Texte -match 'REFUS P4') -and ($n -eq 0) -and ($e.Code -eq 2) -and ($script:Sim.Req.Count -eq 0)
}

# ================================================================== connecteur
foreach ($mode in @('refus', 'exception_sans_effet')) {
    $script:Cas = $mode
    T 'M' ('reglages ' + $mode + ', etat inchange : non publie, code 1, ni activation ni second PUT ; cible non marquee') {
        Reset-Sim; $script:Sim.Put = @($script:Cas); $r = Ecrire
        ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and (Test-Origine) -and $r.Texte.Contains('NON PUBLIE') -and (-not (Test-Marque $r.Base)) -and (@(Get-Consommes $r.Base).Count -eq 1) -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test')
    }
}
T 'M' 'API refusant availableInMCP, mode ecrire : jamais publie, code 1' {
    Reset-Sim; $script:Sim.Api = 'refuse_mcp'; $r = Ecrire
    ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and (Test-Origine)
}
T 'M' 'API ignorant availableInMCP, mode ecrire : jamais publie, reglages retablis, code 3' {
    Reset-Sim; $script:Sim.Api = 'ignore_mcp'; $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,GET,PUT,GET') -and (Test-Origine) -and $r.Texte.Contains('NON PUBLIE : acces par connecteur non coupe') -and (Test-Marque $r.Base)
}
foreach ($api in @('refuse_mcp', 'ignore_mcp')) {
    $script:Cas = $api
    T 'M' ('connecteur maintenu avec constat (' + $api + ') : corps sans availableInMCP, publie, valeur inchangee, annonce en console') {
        Reset-Sim; $script:Sim.Api = $script:Cas; $r = Maintenu
        $put = @($script:Sim.Req | Where-Object { $_.Methode -ceq 'PUT' })[0]
        ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET,ACT,GET') -and $put.Corps.EndsWith('"settings":' + $ReglagesMaintenu + '}') -and $script:Sim.Wf.actif -and $script:Sim.Wf.reglages.Contains('"availableInMCP":true') -and $r.Texte.Contains('CONNECTEUR NON DEMANDE') -and ((Get-Journal $r.Base) -match '"connecteur":"maintenu"')
    }
}
T 'M' 'connecteur maintenu, reglage perdu par le PUT : jamais publie, retour non confirme, code 4' {
    Reset-Sim; $script:Sim.Put = @('perd_connecteur'); $script:Sim.Api = 'ignore_mcp'; $r = Maintenu
    ((Get-Verbes) -ceq 'GET,PUT,GET,GET,PUT,GET') -and (Test-NonPublie) -and ($r.Code -eq 4)
}
T 'M' 'connecteur maintenu, ecart a la publication : depublication, retablissement sans availableInMCP, code 3' {
    Reset-Sim; $script:Sim.Api = 'refuse_mcp'; $script:Sim.Activer = 'autre_contenu'; $r = Maintenu
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,ACT,GET,GET,DES,GET,PUT,GET') -and (Test-Origine) -and (-not @($script:Sim.Req | Where-Object { $_.Methode -ceq 'PUT' })[1].Corps.Contains('availableInMCP'))
}
$constats = [ordered]@{
    'autre etat' = ('CONSTAT_CONNECTEUR cible=ahNoCB9QJL9cEMRG exposition=maitrisee etat=' + $z)
    'autre cible' = 'CONSTAT_CONNECTEUR cible=sTxAGrW9Zt5mpnQn exposition=maitrisee etat=ETAT'
    'exposition non maitrisee' = 'CONSTAT_CONNECTEUR cible=ahNoCB9QJL9cEMRG exposition=non_maitrisee etat=ETAT'
    'ligne citee dans une phrase' = 'Pas de CONSTAT_CONNECTEUR cible=ahNoCB9QJL9cEMRG exposition=maitrisee etat=ETAT'
    'deux lignes' = "CONSTAT_CONNECTEUR cible=ahNoCB9QJL9cEMRG exposition=maitrisee etat=ETAT`nCONSTAT_CONNECTEUR retire"
}
foreach ($k in $constats.Keys) {
    $script:Cas = $constats[$k]
    T 'M' ('constat, ' + $k + ' : refus P13 sans requete') {
        Reset-Sim; $r = Maintenu -Ligne $script:Cas.Replace('ETAT', (Get-Etat $script:Sim.Wf)); ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P13') -and ($script:Sim.Req.Count -eq 0)
    }
}
T 'M' 'constat : empreinte differente, nom hors motif, chemin, fichier absent : refus P13 sans requete' {
    $ok = $true
    foreach ($maj in @(@{ EmpreinteConstat = $z }, @{ Constat = 'AUTRE.md' }, @{ Constat = '..\constats\SEC-CONNECTEUR-ahNoCB9QJL9cEMRG_test.md' }, @{ Constat = 'SEC-CONNECTEUR-ahNoCB9QJL9cEMRG_absent.md' })) {
        Reset-Sim; $r = Maintenu -Maj $maj; if ($r.Code -ne 2 -or $r.Texte -notmatch 'REFUS P13' -or $script:Sim.Req.Count -ne 0) { $ok = $false }
    }
    $ok
}

# ================================================================== ecarts : jamais de publication apres un ecart de reglages
foreach ($mode in @('perd_politique', 'politique_defaut', 'appelants_autres', 'conserve', 'perd_progression', 'ajoute_reglage', 'noeud', 'applique_puis_exception', 'applique_puis_500')) {
    $script:Cas = $mode
    T 'E' ('PUT ' + $mode + ' : aucune activation, definition et reglages retablis, code 3') {
        Reset-Sim; $script:Sim.Put = @($script:Cas); $r = Ecrire
        ($r.Code -eq 3) -and ((Get-Verbes) -notmatch 'ACT') -and ($script:Sim.NbPut -eq 2) -and (Test-Origine) -and $r.Texte.Contains('RETOUR CONFIRME') -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test')
    }
}
T 'E' 'instance qui publie au PUT : depublication AVANT retablissement, aucune activation, code 3' {
    Reset-Sim; $script:Sim.Put = @('active'); $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,GET,DES,GET,PUT,GET') -and (Test-Origine)
}
T 'E' 'relecture impossible apres le PUT : aucune activation, retour, code 3' {
    Reset-Sim; $script:Sim.Get[2] = { param($q) throw ('coupure ' + $q.Url) }; $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -notmatch 'ACT') -and (Test-Origine) -and ($r.Texte -notmatch 'exemple\.test')
}
foreach ($a in @('refus', 'exception_sans_effet', 'sans_effet', 'autre_contenu', 'autre_version', 'applique_puis_exception', 'applique_puis_500')) {
    foreach ($id in @($Fiches, $Memoire)) {
        $script:Cas = @($a, $id)
        T 'E' ('activation ' + $a + ' (' + $id + ') : depublication, etat d origine, code 3, une seule activation') {
            Reset-Sim (New-Wf $script:Cas[1]); $script:Sim.Activer = $script:Cas[0]; $r = Ecrire
            $v = Get-Verbes
            ($r.Code -eq 3) -and (([regex]::Matches($v, 'ACT')).Count -eq 1) -and ($v -cmatch 'ACT,.*DES') -and (Test-Origine) -and ($script:Cas[1] -ceq $Fiches -or $v -notmatch 'PUT') -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test')
        }
    }
}
foreach ($a in @('change_reglage', 'rouvre_connecteur', 'change_noeud')) {
    $script:Cas = $a
    T 'E' ('activation ' + $a + ' (fiches) : depublication puis retablissement, code 3') {
        Reset-Sim; $script:Sim.Activer = $script:Cas; $r = Ecrire
        ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,ACT,GET,GET,DES,GET,PUT,GET') -and (Test-Origine)
    }
}
T 'E' 'activation modifiant un reglage (memoire) : depublie, aucun PUT, code 4' {
    Reset-Sim (New-Wf $Memoire); $script:Sim.Activer = 'change_reglage'; $r = Ecrire
    ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,ACT,GET,GET,DES,GET') -and (Test-NonPublie) -and $r.Texte.Contains('non_publie=confirme')
}
T 'E' 'relecture impossible apres l activation : depublication, retour, code 3' {
    Reset-Sim; $script:Sim.Get[3] = { param($q) throw ('coupure ' + $q.Url) }; $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -cmatch 'ACT,GET,GET,DES') -and (Test-Origine)
}
foreach ($d in @('refus', 'exception')) {
    $script:Cas = $d
    T 'E' ('depublication ' + $d + ' : code 4, aucun PUT de retablissement sur une cible encore publiee') {
        Reset-Sim; $script:Sim.Activer = 'autre_contenu'; $script:Sim.Desactiver = $script:Cas; $r = Ecrire
        ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 1) -and $r.Texte.Contains('non_publie=NON_CONFIRME') -and $script:Sim.Wf.reglages.Contains('"saveDataSuccessExecution":"none"') -and ($r.Texte -notmatch 'CLE-FICTIVE|exemple\.test')
    }
}
T 'E' 'lectures impossibles pendant le retour : code 4, non-publication non confirmee, aucun PUT de retablissement' {
    Reset-Sim; $script:Sim.Activer = 'refus'; foreach ($n in 3..6) { $script:Sim.Get[$n] = { param($q) throw 'coupure' } }; $r = Ecrire
    ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 1) -and ((Get-Verbes) -cmatch 'DES') -and $r.Texte.Contains('NON_CONFIRME')
}
T 'E' 'retablissement refuse : code 4, cible non publiee, aucun troisieme PUT, sauvegarde indiquee' {
    Reset-Sim; $script:Sim.Put = @('noeud', 'refus'); $r = Ecrire
    ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 2) -and (Test-NonPublie) -and $r.Texte.Contains('non_publie=confirme') -and $r.Texte.Contains((Get-Sauvegardes $r.Base)[0].Name)
}
T 'E' 'retablissement qui publie : nouvelle depublication' {
    Reset-Sim; $script:Sim.Put = @('noeud', 'active'); $r = Ecrire
    ($r.Code -eq 3) -and ((Get-Verbes) -ceq 'GET,PUT,GET,GET,PUT,GET,DES,GET') -and (Test-NonPublie)
}
T 'E' 'instance qui conserve les reglages retires du corps : retablissement non confirme, code 4, non publie' {
    Reset-Sim; $script:Sim.Api = 'fusion'; $script:Sim.Activer = 'refus'; $r = Ecrire
    ($r.Code -eq 4) -and (Test-NonPublie) -and $r.Texte.Contains('callerPolicy')
}

# ================================================================== restaurer
function New-Ecrit {
    param([string]$Id = $Fiches, [switch]$Connecteur)
    Reset-Sim (New-Wf $Id)
    if ($Connecteur) { $script:Sim.Api = 'refuse_mcp'; $r = Maintenu } else { $r = Ecrire }
    if ($r.Code -ne 0) { throw 'publication de test en echec' }
    $s = @(Get-Sauvegardes $r.Base)[0]
    $script:Sim.Req.Clear(); $script:Sim.NbPut = 0; $script:Sim.NbGet = 0
    return @{ Base = $r.Base; P = @{ Mode = 'restaurer'; Cible = $Id; GoRef = (New-Go); EtatAttendu = (Get-Etat $script:Sim.Wf); Sauvegarde = $s.Name; EmpreinteSauvegarde = (Get-AppelsShaFichier $s.FullName) } }
}
T 'R' 'fiches publiees : GET, depublication, GET, PUT d origine, GET ; aucune activation ; sauvegardes jamais ecrasees' {
    $e = New-Ecrit; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET,PUT,GET') -and (Test-Origine)-and (@(Get-Sauvegardes $e.Base).Count -eq 2) -and (@(Get-Consommes $e.Base).Count -eq 2)
}
T 'R' 'memoire publiee : depublication seule, aucun PUT, code 0' {
    $e = New-Ecrit $Memoire; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET') -and (Test-Origine)
}
T 'R' 'fiches en connecteur maintenu : retour d origine, availableInMCP non renvoye' {
    $e = New-Ecrit -Connecteur; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and (Test-Origine) -and (@($script:Sim.Req | Where-Object { $_.Methode -ceq 'PUT' -and $_.Corps.Contains('availableInMCP') }).Count -eq 0)
}
T 'R' 'rien a restaurer : un GET, aucune ecriture, reference non consommee' {
    $e = New-Ecrit; $script:Sim.Wf = New-Wf; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET') -and $r.Texte.Contains('RIEN A RESTAURER') -and (@(Get-Consommes $e.Base).Count -eq 1)
}
$directs = [ordered]@{
    'noeud modifie' = { param($w) $w.noeuds = $w.noeuds.Replace('"typeVersion":4', '"typeVersion":5') }
    'nom modifie' = { param($w) $w.nom = '"Autre"' }
    'reglage non gere ajoute' = { param($w) Add-Reglage $w '"errorWorkflow":"Autre00000000001"' }
    'reglage non gere modifie' = { param($w) $w.reglages = $w.reglages.Replace('"v1"', '"v0"') }
}
foreach ($k in $directs.Keys) {
    $script:Cas = $directs[$k]
    T 'R' ($k + ' en direct : depublication quand meme, aucun PUT, code 4') {
        $e = New-Ecrit; & $script:Cas $script:Sim.Wf; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
        ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET') -and (Test-NonPublie) -and $r.Texte.Contains('non_publie=confirme')
    }
}
T 'R' 'deja depublie en direct, reglages publies restes : PUT d origine sans depublication ni activation' {
    $e = New-Ecrit; $script:Sim.Wf.actif = $false; $script:Sim.Wf.publiee = $null; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,GET,PUT,GET') -and (Test-Origine)
}
$retour = [ordered]@{
    'empreinte de sauvegarde differente' = @{ M = { param($p) $p.EmpreinteSauvegarde = ('0' * 64) }; C = 'P8'; V = '' }
    'sauvegarde designee par un chemin' = @{ M = { param($p) $p.Sauvegarde = '..\sauvegardes\' + $p.Sauvegarde }; C = 'P8'; V = '' }
    'sauvegarde de l autre cible' = @{ M = { param($p) $p.Cible = $Memoire }; C = 'P8'; V = '' }
    'reference deja consommee' = @{ M = { param($p) $p.GoRef = 'GO_PUB_TEST' + ($script:NbGo - 1) }; C = 'P3'; V = '' }
    'sans reference' = @{ M = { param($p) $p.Remove('GoRef') }; C = 'P3'; V = '' }
    'etat actuel different de l attendu' = @{ M = { param($p) $p.EtatAttendu = ('0' * 64) }; C = 'P5'; V = 'GET' }
}
foreach ($k in $retour.Keys) {
    $script:Cas = $retour[$k]
    T 'R' ($k + ' : refus, aucune ecriture') {
        $e = New-Ecrit; & $script:Cas.M $e.P; $r = Outil -P $e.P -Base $e.Base
        ($r.Code -eq 2) -and ($r.Texte -match ('REFUS ' + $script:Cas.C + ' ')) -and ((Get-Verbes) -ceq $script:Cas.V) -and $script:Sim.Wf.actif
    }
}
function Edit-Sauvegarde { param($E, [string]$De, [string]$Vers) $f = Join-Path $E.Base ('apports\sauvegardes\' + $E.P.Sauvegarde); $t = [System.IO.File]::ReadAllText($f, $U8); if (-not $t.Contains($De)) { throw 'motif de test absent' }; [System.IO.File]::WriteAllText($f, $t.Replace($De, $Vers), $U8); $E.P.EmpreinteSauvegarde = Get-AppelsShaFichier $f }
function Add-TraceFausse {
    param($E)
    $f = Join-Path $E.Base ('apports\sauvegardes\' + $E.P.Sauvegarde)
    $c = [ordered]@{ outil = 'appels_publier'; mode = 'ecrire'; resultat = 'avant_ecriture'; etat_avant = (Get-AppelsEmpreinteEtat (ConvertFrom-Json -InputObject ([System.IO.File]::ReadAllText($f, $U8)))); sauvegarde = $E.P.Sauvegarde; sauvegarde_sha256 = $E.P.EmpreinteSauvegarde }
    [System.IO.File]::AppendAllText((Join-Path $E.Base 'journal\appels_journal.jsonl'), ((ConvertTo-Json -Compress -InputObject $c) + "`n"), $U8)
}
T 'R' 'sauvegarde forgee publiee, journal coherent : refus P9 sans requete' {
    $e = New-Ecrit; Edit-Sauvegarde $e '"active":false' '"active":true'; Edit-Sauvegarde $e '"activeVersionId":null' '"activeVersionId":"v-1"'; Add-TraceFausse $e
    $r = Outil -P $e.P -Base $e.Base; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS P9') -and ($script:Sim.Req.Count -eq 0)
}
T 'R' 'sauvegarde modifiee sans trace : refus P10 ; avec ancien etat consigne : refus P11 ; sans requete' {
    $e = New-Ecrit; Edit-Sauvegarde $e '"typeVersion":4' '"typeVersion":9'; $a = Outil -P $e.P -Base $e.Base
    $f = Join-Path $e.Base 'journal\appels_journal.jsonl'; $l = @([System.IO.File]::ReadAllLines($f, $U8) | Where-Object { $_ -cmatch '"resultat":"avant_ecriture"' })[0] | ConvertFrom-Json
    $l.sauvegarde_sha256 = $e.P.EmpreinteSauvegarde; [System.IO.File]::AppendAllText($f, ((ConvertTo-Json -Compress -InputObject $l) + "`n"), $U8)
    $b = Outil -P $e.P -Base $e.Base
    ($a.Texte -match 'REFUS P10') -and ($b.Texte -match 'REFUS P11') -and ($script:Sim.Req.Count -eq 0)
}
T 'R' 'restaurer, depublication refusee : code 4, aucun PUT' {
    $e = New-Ecrit; $script:Sim.Desactiver = 'refus'; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 4) -and ($script:Sim.NbPut -eq 0) -and ((Get-Verbes) -ceq 'GET,GET,DES,GET') -and $r.Texte.Contains('NON_CONFIRME')
}
T 'R' 'restaurer, secret apparu en direct : depublication quand meme, valeur jamais restituee' {
    $e = New-Ecrit; $script:Sim.Wf.noeuds = $script:Sim.Wf.noeuds.Replace('"options":{}', ('"v":"s' + 'k-' + $Faux + '"')); $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 4) -and (Test-NonPublie) -and (@(Get-Sauvegardes $e.Base).Count -eq 1) -and (-not $r.Texte.Contains($Faux))
}

T 'P' 'aucune sortie de la serie ne contient la cle, l adresse, l hote ni un contenu de noeud' {
    $bad = @((($script:Toutes -join "`n") -split "`n") | Where-Object { $_ -cmatch 'CLE-FICTIVE-publier|n8n-fictif|exemple\.test|CONTENU_DE_NOEUD|NOM_FICTIF|AAAAAAAAAAAA' })
    ($bad.Count -eq 0)
}
try { Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue } catch { }
$total = $script:Resultats.Count
$ko = @($script:Resultats | Where-Object { -not $_.Ok }).Count
foreach ($e in @('S', 'L', 'N', 'M', 'E', 'R', 'P')) { Write-Output ('  ' + $e + ' : ' + @($script:Resultats | Where-Object { $_.E -ceq $e }).Count + ' tests ; ' + @($script:Resultats | Where-Object { $_.E -ceq $e -and -not $_.Ok }).Count + ' echec(s)') }
Write-Output ('Total : ' + $total + ' tests, ' + $ko + ' echec(s).')
if ($ko -gt 0) { exit 1 }
exit 0
