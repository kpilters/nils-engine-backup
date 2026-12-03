# tests_hors_ligne_c8_noeuds.ps1 -- tests hors ligne de outils\c8_noeuds.ps1 (GR-D4). La fonction est appelee en -ModeTest ; le script d'entree n'est jamais lance.
# n8n est SIMULE : aucun reseau, cle et adresse FICTIVES, definition SYNTHETIQUE. Les codes "apres" sont les deux fichiers du depot ;
# les codes "avant" sont inventes, et leurs empreintes remplacent en memoire les constantes, apres controle de celles-ci.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1 [-Travail <dossier hors depot>]
# -CopieLue <fichier> (facultatif) : controle EN MEMOIRE d'une copie de lecture de la cible ; rien n'en est ecrit ni affiche.
param([string]$CopieLue, [string]$Travail)
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..')).Path
. (Join-Path $Depot 'outils\c8_noeuds_commun.ps1')
$U8 = New-Object System.Text.UTF8Encoding($false)
if (-not $Travail) { $Travail = [System.IO.Path]::GetTempPath() }
$Tmp = Join-Path $Travail ('c8_noeuds_tests_' + [guid]::NewGuid().ToString('N'))
$Racine = Join-Path $Tmp 'n8n'
[void](New-Item -ItemType Directory -Force -Path $Racine)
[System.IO.File]::WriteAllText((Join-Path $Racine 'cle_api.txt'), 'CLE-FICTIVE-c8n-0123456789abcdef', $U8)
[System.IO.File]::WriteAllText((Join-Path $Racine 'url_base.txt'), 'https://n8n-fictif.exemple.test', $U8)
$C8 = 'C8GrPyxjt2ZQcyGs'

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

# ================================================================== constantes (avant tout remplacement en memoire)
T 'S' 'cible, noeuds et empreintes : constantes exactes' {
    $v = ($script:C8nNoeuds | ForEach-Object { $_.Nom + '|' + $_.Fichier + '|' + $_.Avant + '|' + $_.Apres }) -join ';'
    ($script:C8nCible -ceq $C8) -and ($v -ceq ("Lire l'appel (CC-1)|lire_appel_cc1.js|dfd8259d85b87d72f7b66bf64e383fb27b08a0254809cc61b0964d4141e48448|275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676;" +
        "Sortie (CC-2)|sortie_cc2.js|048ee8c494dbbcc69b09e5c19e87b4a0f281b1056da6f147d6e8db2696c257be|6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314"))
}
T 'S' 'identifiants des deux noeuds : constantes exactes' {
    (($script:C8nNoeuds | ForEach-Object { $_.Repere + '|' + $_.Id }) -join ';') -ceq 'CC-1|7f952eff-c0c8-4c5b-b9ea-c33484e426c9;CC-2|db6be3d8-9e66-4fd0-b507-028f59ce30f8'
}
T 'S' 'codes livres du depot : a l empreinte fixee' { (Read-C8nSources).Count -eq 2 }
T 'S' 'source : un PUT, aucune activation, depublication ni suppression ; script d entree sans parametre de test ni de cible' {
    $c = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\c8_noeuds_commun.ps1'), $U8)
    $e = [System.IO.File]::ReadAllText((Join-Path $Depot 'outils\c8_noeuds.ps1'), $U8)
    (([regex]::Matches($c, "Methode = '")).Count -eq 1) -and ($c -cmatch "Methode = 'PUT'") -and ($c -cnotmatch "/activate|/deactivate|'POST'|'DELETE'|'PATCH'|Invoke-WebRequest|Invoke-RestMethod|Send-N8n |Invoke-N8nAcces") -and
        ($e -cnotmatch 'ModeTest|SortieTest|RacineTest|Transport|\$Cible|\$Id\b')
}

if ($CopieLue) {
    T 'C' 'copie lue : forme et empreintes avant conformes ; corps : seuls les deux jsCode changent ; aucun motif de secret' {
        $octets = [System.IO.File]::ReadAllBytes($CopieLue)
        $texte = $U8.GetString($octets).TrimStart([char]0xFEFF)
        $wf = ConvertFrom-Json -InputObject $texte
        New-AppelsContexte
        $forme = Get-C8nForme $wf
        $defauts = @(Get-C8nEtatDefauts $wf) + @($forme.Defauts) + @(Get-C8nAvantDefauts $forme)
        $corps = New-C8nCorps -Texte $texte -Wf $wf -Codes (Read-C8nSources)
        $motifs = Find-AppelsSecrets -Texte $corps
        $apres = Get-C8nForme (ConvertFrom-Json -InputObject $corps)
        $livres = @($script:C8nNoeuds | Where-Object { $apres.Empreintes[$_.Repere] -ceq $_.Apres }).Count -eq 2
        $script:Ctx = $null
        Write-Host ('copie lue sha256=' + (Get-AppelsShaOctets $octets) + ' conditions_non_remplies=' + $(if ($defauts.Count) { $defauts -join ',' } else { 'aucune' }))
        ((Get-N8nChaine $wf 'id') -ceq $C8) -and ($defauts.Count -eq 0) -and $livres -and ($motifs.Count -eq 0)
    }
}

# ================================================================== definition synthetique et instance simulee
# Codes "avant" inventes, avec les caracteres que JSON echappe.
$Avant1 = "// CONTENU_AVANT_1`nconst a = 'x' + `"<&>`" + '\\n';`r`nreturn [{ json: { a, e: '" + [char]0x00E9 + [char]0x2014 + "' } }];`n"
$Avant2 = "// CONTENU_AVANT_2`nreturn [{ json: { b: 2 } }];"
$script:C8nNoeuds[0].Avant = Get-N8nSha256 -Texte $Avant1
$script:C8nNoeuds[1].Avant = Get-N8nSha256 -Texte $Avant2
$Sources = Read-C8nSources
$N1 = "Lire l'appel (CC-1)"; $N2 = 'Sortie (CC-2)'
function J { param([string]$S) return (ConvertTo-Json -InputObject $S -Compress) }
$Id1 = $script:C8nNoeuds[0].Id; $Id2 = $script:C8nNoeuds[1].Id
function New-Code {
    # Sans -Id : identifiant constant du noeud vise de ce nom exact, sinon identifiant fictif.
    param([string]$Nom, [string]$Code, [string]$Type = 'n8n-nodes-base.code', [string]$Plus = '', [string]$Id)
    if (-not $PSBoundParameters.ContainsKey('Id')) { $d = @($script:C8nNoeuds | Where-Object { $_.Nom -ceq $Nom }); $Id = $(if ($d.Count -eq 1) { $d[0].Id } else { 'id-fictif' }) }
    return ('{"parameters":{"jsCode":' + (J $Code) + $Plus + '},"id":' + (J $Id) + ',"name":' + (J $Nom) + ',"type":"' + $Type + '","typeVersion":2,"position":[10.5,-20]}')
}
$Pg = '{"parameters":{"query":"select CONTENU_DE_NOEUD"},"name":"Lire","type":"n8n-nodes-base.postgres","typeVersion":2.6,"credentials":{"postgres":{"id":"FICTIF0000000001","name":"CRED_FICTIF"}}}'
$Autre = '{"parameters":{"jsCode":"return 1; // CONTENU_AUTRE"},"name":"Autre code","type":"n8n-nodes-base.code","typeVersion":2}'
function New-Noeuds { param([string]$A = (New-Code $N1 $Avant1 -Plus ',"mode":"runOnceForAllItems"'), [string]$B = (New-Code $N2 $Avant2), [string[]]$Extra = @()) return ('[' + ((@($A, $Pg, $Autre, $B) + $Extra | Where-Object { $_ }) -join ',') + ']') }
$NoeudsDefaut = New-Noeuds
$Liens = '{"Lire":{"main":[[{"node":"Sortie (CC-2)","type":"main","index":0}]]}}'
$Reglages = '{"executionOrder":"v1","availableInMCP":true,"executionTimeout":30}'
function New-Wf {
    param([hashtable]$Maj = @{})
    $w = @{ id = $C8; nom = '"NOM_FICTIF (RECETTE)"'; noeuds = $NoeudsDefaut; liens = $Liens; reglages = $Reglages; actif = $false; version = 'v-1'; publiee = $null; archive = $false; tags = '[]'; extra = '' }
    foreach ($k in $Maj.Keys) { $w[$k] = $Maj[$k] }
    return $w
}
function ConvertTo-Wf {
    param($W)
    $t = '{"id":"' + $W.id + '","name":' + $W.nom + ',"active":' + ([string]$W.actif).ToLower() + ',"isArchived":' + ([string]$W.archive).ToLower() + ',"versionId":"' + $W.version + '",'
    if ($W.publiee) { $t += '"activeVersionId":"' + $W.publiee + '",' } else { $t += '"activeVersionId":null,' }
    $t += '"nodes":' + $W.noeuds + ',"connections":' + $W.liens + ',"settings":' + $W.reglages + ',"tags":' + $W.tags
    if ($W.extra) { $t += ',' + $W.extra }
    return ($t + '}')
}
$script:Sim = $null
function Reset-Sim { param($Wf = $null) if ($null -eq $Wf) { $Wf = New-Wf }; $script:Sim = @{ Wf = $Wf; Req = (New-Object System.Collections.ArrayList); Put = 'ok'; Get = @{}; NbGet = 0 } }
function Invoke-Sim {
    # Put : 'ok', 'refus', 'coupe', 'applique_puis_500', ou un bloc d'alteration apres application. Get[n] : 'coupe' pour le n-ieme GET.
    param($Req)
    $s = $script:Sim
    [void]$s.Req.Add($Req)
    $w = $s.Wf
    if ($Req.Chemin -cne ('/workflows/' + $w.id)) { return @{ Statut = 404; Corps = '{}' } }
    if ($Req.Methode -ceq 'GET') {
        $s.NbGet++
        if ($s.Get[$s.NbGet] -ceq 'coupe') { throw 'coupure simulee n8n-fictif.exemple.test' }
        return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
    }
    if ($Req.Methode -cne 'PUT') { return @{ Statut = 405; Corps = '{}' } }
    $mode = $s.Put
    if ($mode -is [string] -and $mode -ceq 'refus') { return @{ Statut = 400; Corps = '{"message":"refus simule CONTENU_DE_NOEUD"}' } }
    if ($mode -is [string] -and $mode -ceq 'coupe') { throw 'coupure simulee' }
    foreach ($x in (Get-AppelsMembres $Req.Corps)) {
        if ($x.Nom -ceq 'name') { $w.nom = $x.Valeur } elseif ($x.Nom -ceq 'nodes') { $w.noeuds = $x.Valeur }
        elseif ($x.Nom -ceq 'connections') { $w.liens = $x.Valeur } elseif ($x.Nom -ceq 'settings') { $w.reglages = $x.Valeur }
    }
    $w.version = 'v-' + $s.Req.Count
    if ($mode -is [scriptblock]) { & $mode $w }
    elseif ($mode -ceq 'applique_puis_500') { return @{ Statut = 500; Corps = '{}' } }
    return @{ Statut = 200; Corps = (ConvertTo-Wf $w) }
}
$Transport = { param($r) Invoke-Sim $r }
$script:NbDossier = 0
function New-Base { $script:NbDossier++; return (Join-Path $Tmp ('s' + $script:NbDossier)) }
function Outil {
    param([hashtable]$P = @{}, [string]$Base = (New-Base))
    $r = Invoke-C8Noeuds @P -ModeTest -RacineTest $Racine -SortieTest $Base -Transport $Transport
    [void]$script:Toutes.Add($r.Texte); $r.Base = $Base; return $r
}
function Get-Etat { param($W) return (Get-AppelsEmpreinteEtat (ConvertFrom-Json -InputObject (ConvertTo-Wf $W))) }
$script:NbGo = 0
function New-Go { $script:NbGo++; return ('GO_C8N_TEST' + $script:NbGo) }
function Ecrire {
    param([string]$Base = (New-Base), [hashtable]$Maj = @{})
    $p = @{ Mode = 'ecrire'; GoRef = (New-Go); EtatAttendu = (Get-Etat $script:Sim.Wf) }
    foreach ($k in $Maj.Keys) { $p[$k] = $Maj[$k] }
    return (Outil -P $p -Base $Base)
}
function Get-Verbes { return ((@($script:Sim.Req) | ForEach-Object { $_.Methode }) -join ',') }
function Get-Fichiers { param($Base, [string]$Sous) $d = Join-Path $Base $Sous; if (-not (Test-Path $d)) { return @() }; return @(Get-ChildItem -LiteralPath $d -Recurse -File) }
function Get-Sauvegardes { param($Base) return @(Get-Fichiers $Base 'apports\sauvegardes') }
function Get-Consommes { param($Base) return @(Get-Fichiers $Base 'journal\go') }

# ================================================================== simulation (defaut)
T 'M' 'defaut : un GET sur la seule cible, aucune ecriture, sauvegarde ni reference ; empreintes et etat affiches' {
    Reset-Sim; $r = Outil
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET') -and ($script:Sim.Req[0].Chemin -ceq ('/workflows/' + $C8)) -and $r.Texte.Contains('SIMULATION') -and $r.Texte.Contains((Get-Etat $script:Sim.Wf)) -and
        $r.Texte.Contains('CC-1 code_en_ligne=avant') -and $r.Texte.Contains('CC-2 code_en_ligne=avant') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (@(Get-Consommes $r.Base).Count -eq 0)
}
T 'M' 'defaut sur un code different : refus C6, empreinte lue affichee' {
    Reset-Sim (New-Wf @{ noeuds = (New-Noeuds -B (New-Code $N2 ($Avant2 + "`n"))) }); $r = Outil
    ($r.Code -eq 2) -and ($r.Texte -cmatch 'REFUS C6 : [^\n]*CODE_AVANT_DIFFERENT_CC-2') -and $r.Texte.Contains('CC-2 code_en_ligne=autre') -and ((Get-Verbes) -ceq 'GET')
}

T 'M' 'defaut sur un autre identifiant de noeud : refus C6, un GET' {
    Reset-Sim (New-Wf @{ noeuds = (New-Noeuds -A (New-Code $N1 $Avant1 -Id 'id-fictif')) }); $r = Outil
    ($r.Code -eq 2) -and ($r.Texte -cmatch 'REFUS C6 : [^\n]*IDENTIFIANT_INATTENDU_CC-1') -and ((Get-Verbes) -ceq 'GET')
}

# ================================================================== refus avant ecriture
$z = '0' * 64
$params = [ordered]@{
    'mode inconnu' = @{ P = @{ Mode = 'publier' }; C = 'C1' }
    'simuler avec -GoRef' = @{ P = @{ GoRef = 'GO_C8N_XXXX' }; C = 'C1' }
    'ecrire avec -Sauvegarde' = @{ P = @{ Mode = 'ecrire'; Sauvegarde = 'x' }; C = 'C1' }
    'ecrire sans -GoRef' = @{ P = @{ Mode = 'ecrire'; EtatAttendu = $z }; C = 'C3' }
    'reference d un autre outil' = @{ P = @{ Mode = 'ecrire'; GoRef = 'GO_PUB_XXXX'; EtatAttendu = $z }; C = 'C3' }
    'ecrire sans -EtatAttendu' = @{ P = @{ Mode = 'ecrire'; GoRef = 'GO_C8N_XXXX' }; C = 'C5' }
    'restaurer sans sauvegarde' = @{ P = @{ Mode = 'restaurer'; GoRef = 'GO_C8N_XXXX'; EtatAttendu = $z }; C = 'C8' }
    'restaurer avec un chemin' = @{ P = @{ Mode = 'restaurer'; GoRef = 'GO_C8N_XXXX'; EtatAttendu = $z; Sauvegarde = '..\c8_noeuds_20261203T000000000Z_GO_C8N_XXXX_ecriture.json'; EmpreinteSauvegarde = $z }; C = 'C8' }
}
foreach ($k in $params.Keys) {
    $script:Cas = $params[$k]
    T 'P' ($k + ' : refus, aucune requete') { Reset-Sim; $r = Outil -P $script:Cas.P; ($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS ' + $script:Cas.C + ' ')) -and ($script:Sim.Req.Count -eq 0) -and (@(Get-Consommes $r.Base).Count -eq 0) }
}
T 'P' 'code livre different de son empreinte : refus C4, aucune requete' {
    $g = $script:C8nNoeuds[1].Apres; $script:C8nNoeuds[1].Apres = $z
    try { Reset-Sim; $r = Ecrire } finally { $script:C8nNoeuds[1].Apres = $g }
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C4') -and ($script:Sim.Req.Count -eq 0)
}
T 'P' 'etat different de l attendu : refus C5 apres un GET' { Reset-Sim; $r = Ecrire -Maj @{ EtatAttendu = $z }; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C5') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) }
$refus = [ordered]@{
    'actif' = @{ M = @{ actif = $true; publiee = 'v-1' }; C = 'ACTIF_OU_PUBLIE' }
    'version publiee sans actif' = @{ M = @{ publiee = 'v-1' }; C = 'PUBLICATION_INCONNUE' }
    'bloc de version publiee' = @{ M = @{ extra = '"activeVersion":{"nodes":[]}' }; C = 'VERSION_PUBLIEE_PRESENTE' }
    'archive' = @{ M = @{ archive = $true }; C = 'ARCHIVE' }
    'donnees epinglees' = @{ M = @{ extra = '"pinData":{"Lire":[1]}' }; C = 'DONNEES_EPINGLEES' }
    'donnees statiques' = @{ M = @{ extra = '"staticData":{"a":1}' }; C = 'DONNEES_STATIQUES' }
    'CC-1 absent' = @{ M = @{ noeuds = (New-Noeuds -A '') }; C = 'NOEUD_ABSENT_OU_MULTIPLE_CC-1' }
    'CC-2 en double' = @{ M = @{ noeuds = (New-Noeuds -Extra @(New-Code $N2 $Avant2)) }; C = 'NOEUD_ABSENT_OU_MULTIPLE_CC-2' }
    'homonyme d une autre casse' = @{ M = @{ noeuds = (New-Noeuds -Extra @(New-Code 'sortie (cc-2)' $Avant2)) }; C = 'NOEUD_ABSENT_OU_MULTIPLE_CC-2' }
    'type inattendu' = @{ M = @{ noeuds = (New-Noeuds -B (New-Code $N2 $Avant2 'n8n-nodes-base.set')) }; C = 'TYPE_INATTENDU_CC-2' }
    'langage python' = @{ M = @{ noeuds = (New-Noeuds -B (New-Code $N2 $Avant2 -Plus ',"language":"python"')) }; C = 'LANGAGE_INATTENDU_CC-2' }
    'code absent' = @{ M = @{ noeuds = (New-Noeuds -B '{"name":"Sortie (CC-2)","type":"n8n-nodes-base.code","parameters":{}}') }; C = 'CODE_ABSENT_CC-2' }
    'code CC-1 different' = @{ M = @{ noeuds = (New-Noeuds -A (New-Code $N1 'return 0;')) }; C = 'CODE_AVANT_DIFFERENT_CC-1' }
    'codes deja livres' = @{ M = @{ noeuds = (New-Noeuds -A (New-Code $N1 $Sources[$N1]) -B (New-Code $N2 $Sources[$N2])) }; C = 'CODE_AVANT_DIFFERENT_CC-1' }
    'un seul des deux deja livre' = @{ M = @{ noeuds = (New-Noeuds -B (New-Code $N2 $Sources[$N2])) }; C = 'CODE_AVANT_DIFFERENT_CC-2' }
    'CC-1 sous un autre identifiant' = @{ M = @{ noeuds = (New-Noeuds -A (New-Code $N1 $Avant1 -Id 'id-fictif')) }; C = 'IDENTIFIANT_INATTENDU_CC-1' }
    'CC-2 sans identifiant' = @{ M = @{ noeuds = (New-Noeuds -B (New-Code $N2 $Avant2).Replace('"id":"' + $Id2 + '",', '')) }; C = 'IDENTIFIANT_INATTENDU_CC-2' }
    'CC-2 identifiant d une autre casse' = @{ M = @{ noeuds = (New-Noeuds -B (New-Code $N2 $Avant2 -Id $Id2.ToUpper())) }; C = 'IDENTIFIANT_INATTENDU_CC-2' }
    'identifiants echanges' = @{ M = @{ noeuds = (New-Noeuds -A (New-Code $N1 $Avant1 -Id $Id2) -B (New-Code $N2 $Avant2 -Id $Id1)) }; C = 'IDENTIFIANT_INATTENDU_CC-1,IDENTIFIANT_INATTENDU_CC-2' }
    'identifiant de CC-2 porte aussi par un autre noeud' = @{ M = @{ noeuds = (New-Noeuds -Extra @(New-Code 'Copie' 'return 3;' -Id $Id2)) }; C = 'IDENTIFIANT_MULTIPLE_CC-2' }
}
foreach ($k in $refus.Keys) {
    $script:Cas = $refus[$k]
    T 'P' ($k + ' : refus C6, un GET, aucune ecriture, sauvegarde ni reference') {
        Reset-Sim (New-Wf $script:Cas.M); $r = Ecrire
        ($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS C6 : [^\n]*' + $script:Cas.C)) -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $r.Base).Count -eq 0) -and (@(Get-Sauvegardes $r.Base).Count -eq 0)
    }
}
T 'P' 'motif de secret dans un autre noeud : refus C7, aucune sauvegarde, valeur non affichee' {
    $f = 'sk-' + ('FICTIF' * 8)
    Reset-Sim (New-Wf @{ noeuds = (New-Noeuds -Extra @('{"name":"S","type":"n8n-nodes-base.set","parameters":{"v":"' + $f + '"}}')) }); $r = Ecrire
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C7') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Sauvegardes $r.Base).Count -eq 0) -and (-not $r.Texte.Contains($f))
}
T 'P' 'autre identifiant rendu par l instance : echec technique, aucune ecriture' { Reset-Sim (New-Wf @{ id = 'QsgMYbHgIoSNeYG2' }); $r = Outil; ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET') }

# ================================================================== ecriture nominale
function Get-CorpsAttendu {
    $n = $NoeudsDefaut.Replace('"jsCode":' + (J $Avant1), '"jsCode":' + (J $Sources[$N1])).Replace('"jsCode":' + (J $Avant2), '"jsCode":' + (J $Sources[$N2]))
    return ('{"name":"NOM_FICTIF (RECETTE)","nodes":' + $n + ',"connections":' + $Liens + ',"settings":' + $Reglages + '}')
}
T 'N' 'GET, PUT, GET ; corps exact a l octet : seuls les deux jsCode changent ; codes en ligne a l empreinte livree ; inactif' {
    Reset-Sim; $r = Ecrire
    $put = $script:Sim.Req[1]
    $f = Get-C8nForme (ConvertFrom-Json -InputObject (ConvertTo-Wf $script:Sim.Wf))
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($put.Chemin -ceq ('/workflows/' + $C8)) -and ($put.Corps -ceq (Get-CorpsAttendu)) -and (-not $script:Sim.Wf.actif) -and
        ($f.Empreintes['CC-1'] -ceq $script:C8nNoeuds[0].Apres) -and ($f.Empreintes['CC-2'] -ceq $script:C8nNoeuds[1].Apres) -and $r.Texte.Contains('ECRITURE CONFIRMEE') -and (@(Get-Consommes $r.Base).Count -eq 1)
}
T 'N' 'sauvegarde de l etat d avant, a l octet, empreinte affichee' {
    Reset-Sim; $r = Ecrire; $s = @(Get-Sauvegardes $r.Base); $t = [System.IO.File]::ReadAllText($s[0].FullName, $U8)
    ($s.Count -eq 1) -and ($s[0].Name -cmatch $script:C8nMotifSauvegarde) -and $t.Contains('"nodes":' + $NoeudsDefaut) -and $t.Contains('"settings":' + $Reglages) -and $r.Texte.Contains((Get-AppelsShaFichier $s[0].FullName))
}
T 'N' 'reference deja consommee : refus C3, aucune requete' {
    $b = New-Base; Reset-Sim; $a = Ecrire -Base $b -Maj @{ GoRef = 'GO_C8N_UNIQUE' }; Reset-Sim; $c = Ecrire -Base $b -Maj @{ GoRef = 'GO_C8N_UNIQUE' }
    ($a.Code -eq 0) -and ($c.Code -eq 2) -and ($c.Texte -match 'REFUS C3') -and ($script:Sim.Req.Count -eq 0)
}

# ================================================================== ecarts apres ecriture : arret, un seul PUT
$alterations = [ordered]@{
    'nom' = @{ A = { param($w) $w.nom = '"AUTRE"' }; E = 'nom' }
    'liaisons' = @{ A = { param($w) $w.liens = '{}' }; E = 'liaisons' }
    'reglage' = @{ A = { param($w) $w.reglages = $w.reglages.Replace('true', 'false') }; E = 'reglages' }
    'credential' = @{ A = { param($w) $w.noeuds = $w.noeuds.Replace('FICTIF0000000001', 'FICTIF0000000002') }; E = 'noeuds' }
    'autre noeud code' = @{ A = { param($w) $w.noeuds = $w.noeuds.Replace('return 1;', 'return 2;') }; E = 'noeuds' }
    'position' = @{ A = { param($w) $w.noeuds = $w.noeuds.Replace('10.5', '11') }; E = 'noeuds' }
    'noeud ajoute' = @{ A = { param($w) $w.noeuds = $w.noeuds.TrimEnd(']') + ',{"name":"W","type":"n8n-nodes-base.webhook","parameters":{}}]' }; E = 'noeuds' }
    'code ecrit altere' = @{ A = { param($w) $w.noeuds = $w.noeuds.Replace((J $Sources[$N1]), (J ($Sources[$N1] + ' '))) }; E = 'noeuds' }
    'etiquette' = @{ A = { param($w) $w.tags = '[{"id":"t"}]' }; E = 'etiquettes' }
    'activation' = @{ A = { param($w) $w.actif = $true; $w.publiee = $w.version }; E = 'ACTIF_OU_PUBLIE' }
    'archivage' = @{ A = { param($w) $w.archive = $true }; E = 'archive' }
}
foreach ($k in $alterations.Keys) {
    $script:Cas = $alterations[$k]
    T 'E' ('apres PUT, ' + $k + ' : code 4, un seul PUT, aucune autre ecriture, sauvegarde indiquee') {
        Reset-Sim; $script:Sim.Put = $script:Cas.A; $r = Ecrire
        ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($r.Texte -cmatch ('ECART apres ecriture : [^\n]*' + $script:Cas.E)) -and $r.Texte.Contains((Get-Sauvegardes $r.Base)[0].Name) -and (-not $r.Texte.Contains('ECRITURE CONFIRMEE'))
    }
}
foreach ($m in @('refus', 'coupe')) {
    $script:Cas = $m
    T 'E' ('PUT ' + $m + ', etat inchange : code 1') { Reset-Sim; $script:Sim.Put = $script:Cas; $r = Ecrire; ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) }
}
T 'E' 'PUT applique puis statut 500 : code 4' { Reset-Sim; $script:Sim.Put = 'applique_puis_500'; $r = Ecrire; ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and $r.Texte.Contains('reponse_non_200') }
T 'E' 'relecture impossible apres PUT : code 4' { Reset-Sim; $script:Sim.Get = @{ 2 = 'coupe' }; $r = Ecrire; ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and $r.Texte.Contains('non confirme') }
T 'E' 'apres PUT, identifiant d un noeud vise change : code 4, defaut nomme' {
    Reset-Sim; $script:Sim.Put = { param($w) $w.noeuds = $w.noeuds.Replace($Id1, 'id-fictif') }; $r = Ecrire
    ($r.Code -eq 4) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($r.Texte -cmatch 'ECART apres ecriture : [^\n]*IDENTIFIANT_INATTENDU_CC-1') -and (-not $r.Texte.Contains('ECRITURE CONFIRMEE'))
}

# ================================================================== journal final impossible (le journal est verrouille pendant le PUT)
function Lock-Journal { param($Base) $script:VerrouJ = [System.IO.File]::Open((Join-Path $Base 'journal\appels_journal.jsonl'), [System.IO.FileMode]::Open, [System.IO.FileAccess]::Read, [System.IO.FileShare]::None) }
function Unlock-Journal { if ($null -ne $script:VerrouJ) { $script:VerrouJ.Dispose(); $script:VerrouJ = $null } }
$script:VerrouJ = $null
T 'J' 'ecriture confirmee, journal final en echec : code 5, etat reel annonce, un seul PUT' {
    $b = New-Base; $script:BaseJ = $b; Reset-Sim; $script:Sim.Put = { param($w) Lock-Journal $script:BaseJ }
    try { $r = Ecrire -Base $b } finally { Unlock-Journal }
    ($r.Code -eq 5) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and $r.Texte.Contains('ECRITURE CONFIRMEE') -and $r.Texte.Contains('journal non ecrit') -and $r.Texte.Contains('l ecriture EST faite') -and (@(Get-Consommes $b).Count -eq 1)
}
T 'J' 'ecart apres PUT, journal final en echec : code 4 conserve' {
    $b = New-Base; $script:BaseJ = $b; Reset-Sim; $script:Sim.Put = { param($w) $w.nom = '"AUTRE"'; Lock-Journal $script:BaseJ }
    try { $r = Ecrire -Base $b } finally { Unlock-Journal }
    ($r.Code -eq 4) -and $r.Texte.Contains('journal non ecrit') -and (-not $r.Texte.Contains('l ecriture EST faite'))
}
T 'J' 'PUT sans effet puis statut 500, journal final en echec : code 1 conserve' {
    $b = New-Base; $script:BaseJ = $b; Reset-Sim
    $w0 = $script:Sim.Wf.noeuds; $v0 = $script:Sim.Wf.version
    $t0 = $Transport
    $Transport = { param($r) if ($r.Methode -ceq 'PUT') { [void]$script:Sim.Req.Add($r); Lock-Journal $script:BaseJ; return @{ Statut = 500; Corps = '{}' } }; Invoke-Sim $r }
    try { $r = Ecrire -Base $b } finally { Unlock-Journal; $Transport = $t0 }
    ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($script:Sim.Wf.noeuds -ceq $w0) -and $r.Texte.Contains('journal non ecrit') -and (-not $r.Texte.Contains('l ecriture EST faite'))
}
T 'J' 'journal impossible avant le PUT : code 1, aucun PUT, reference non consommee' {
    $b = New-Base; [void](New-Item -ItemType Directory -Force -Path (Join-Path $b 'journal\appels_journal.jsonl')); Reset-Sim; $r = Ecrire -Base $b
    ($r.Code -eq 1) -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $b).Count -eq 0)
}

# ================================================================== restauration
function New-Ecrit {
    param($Alteration = 'ok')
    Reset-Sim; $script:Sim.Put = $Alteration; $r = Ecrire
    $s = @(Get-Sauvegardes $r.Base)[0]
    $script:Sim.Req.Clear(); $script:Sim.Put = 'ok'
    return @{ Base = $r.Base; Fichier = $s.FullName; P = @{ Mode = 'restaurer'; GoRef = (New-Go); EtatAttendu = (Get-Etat $script:Sim.Wf); Sauvegarde = $s.Name; EmpreinteSauvegarde = (Get-AppelsShaFichier $s.FullName) } }
}
T 'R' 'apres ecriture : GET, PUT, GET ; definition d origine ; etat remplace sauvegarde' {
    $e = New-Ecrit; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) -and ($script:Sim.Wf.liens -ceq $Liens) -and ($script:Sim.Wf.reglages -ceq $Reglages) -and (@(Get-Sauvegardes $e.Base).Count -eq 2)
}
function Test-RestaurationRefusee {
    # Refus C6 : un GET, definition en ligne intacte, ni reference consommee ni sauvegarde de plus.
    param($E, [string]$Motif)
    $E.P.EtatAttendu = Get-Etat $script:Sim.Wf
    $n = @(Get-Consommes $E.Base).Count; $ns = @(Get-Sauvegardes $E.Base).Count; $avant = $script:Sim.Wf.noeuds
    $r = Outil -P $E.P -Base $E.Base
    return (($r.Code -eq 2) -and ($r.Texte -cmatch ('REFUS C6 : [^\n]*' + $Motif)) -and ((Get-Verbes) -ceq 'GET') -and ($script:Sim.Wf.noeuds -ceq $avant) -and (@(Get-Consommes $E.Base).Count -eq $n) -and (@(Get-Sauvegardes $E.Base).Count -eq $ns))
}
T 'R' 'code ecrit altere par l instance : restauration refusee (etat apres exige)' {
    $e = New-Ecrit $alterations['code ecrit altere'].A; Test-RestaurationRefusee $e 'CODE_APRES_DIFFERENT_CC-1'
}
T 'R' 'codes en ligne d un tiers : refus, rien n est ecrase' {
    $e = New-Ecrit; $script:Sim.Wf.noeuds = $script:Sim.Wf.noeuds.Replace((J $Sources[$N1]), (J 'return 41;')).Replace((J $Sources[$N2]), (J 'return 42;'))
    Test-RestaurationRefusee $e 'CODE_APRES_DIFFERENT_CC-1,CODE_APRES_DIFFERENT_CC-2'
}
T 'R' 'un code livre, l autre d avant (etat mixte) : refus' {
    $e = New-Ecrit; $script:Sim.Wf.noeuds = $script:Sim.Wf.noeuds.Replace((J $Sources[$N2]), (J $Avant2))
    Test-RestaurationRefusee $e 'CODE_APRES_DIFFERENT_CC-2'
}
T 'R' 'un code d avant, l autre d un tiers : refus' {
    $e = New-Ecrit; $script:Sim.Wf.noeuds = $script:Sim.Wf.noeuds.Replace((J $Sources[$N1]), (J $Avant1)).Replace((J $Sources[$N2]), (J 'return 42;'))
    Test-RestaurationRefusee $e 'CODE_APRES_DIFFERENT_CC-1,CODE_APRES_DIFFERENT_CC-2'
}
T 'R' 'noeud vise sous un autre identifiant en ligne : refus' {
    $e = New-Ecrit; $script:Sim.Wf.noeuds = $script:Sim.Wf.noeuds.Replace($Id2, 'id-fictif')
    Test-RestaurationRefusee $e 'IDENTIFIANT_INATTENDU_CC-2'
}
T 'R' 'sauvegarde portant un autre identifiant, empreinte recalculee : refus C9, aucune requete' {
    $e = New-Ecrit; $t = [System.IO.File]::ReadAllText($e.Fichier, $U8).Replace($Id1, 'id-fictif'); [System.IO.File]::WriteAllText($e.Fichier, $t, $U8)
    $e.P.EmpreinteSauvegarde = Get-AppelsShaFichier $e.Fichier; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C9') -and ($script:Sim.Req.Count -eq 0)
}
T 'J' 'restauration confirmee, journal final en echec : code 5' {
    $e = New-Ecrit; $script:BaseJ = $e.Base; $script:Sim.Put = { param($w) Lock-Journal $script:BaseJ }
    try { $r = Outil -P $e.P -Base $e.Base } finally { Unlock-Journal }
    ($r.Code -eq 5) -and ((Get-Verbes) -ceq 'GET,PUT,GET') -and ($script:Sim.Wf.noeuds -ceq $NoeudsDefaut) -and $r.Texte.Contains('l ecriture EST faite')
}
foreach ($k in @('nom', 'liaisons', 'reglage', 'credential', 'autre noeud code', 'noeud ajoute')) {
    $script:Cas = $alterations[$k].A
    T 'R' ($k + ' different de la sauvegarde : refus C10, aucune ecriture') {
        $e = New-Ecrit; & $script:Cas $script:Sim.Wf; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
        ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C10') -and ((Get-Verbes) -ceq 'GET')
    }
}
T 'R' 'cible active : refus C6, aucune ecriture ni depublication' {
    $e = New-Ecrit; $script:Sim.Wf.actif = $true; $script:Sim.Wf.publiee = $script:Sim.Wf.version; $e.P.EtatAttendu = Get-Etat $script:Sim.Wf; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C6') -and ((Get-Verbes) -ceq 'GET')
}
T 'R' 'etat different de l attendu : refus C5' { $e = New-Ecrit; $e.P.EtatAttendu = $z; $r = Outil -P $e.P -Base $e.Base; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C5') -and ((Get-Verbes) -ceq 'GET') }
T 'R' 'empreinte de sauvegarde differente : refus C8, aucune requete' { $e = New-Ecrit; $e.P.EmpreinteSauvegarde = $z; $r = Outil -P $e.P -Base $e.Base; ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C8') -and ($script:Sim.Req.Count -eq 0) }
T 'R' 'sauvegarde retouchee (autre code), empreinte recalculee : refus C9, aucune requete' {
    $e = New-Ecrit; $t = [System.IO.File]::ReadAllText($e.Fichier, $U8).Replace('CONTENU_AVANT_2', 'CONTENU_PIEGE'); [System.IO.File]::WriteAllText($e.Fichier, $t, $U8)
    $e.P.EmpreinteSauvegarde = Get-AppelsShaFichier $e.Fichier; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 2) -and ($r.Texte -match 'REFUS C9') -and ($script:Sim.Req.Count -eq 0)
}
T 'R' 'rien a restaurer : aucune ecriture, reference non consommee' {
    $e = New-Ecrit 'refus'; $n = @(Get-Consommes $e.Base).Count; $r = Outil -P $e.P -Base $e.Base
    ($r.Code -eq 0) -and $r.Texte.Contains('RIEN A RESTAURER') -and ((Get-Verbes) -ceq 'GET') -and (@(Get-Consommes $e.Base).Count -eq $n)
}

T 'Z' 'aucune sortie de la serie ne contient la cle, l adresse, l hote, un code ni un contenu de noeud' {
    $tout = $script:Toutes -join "`n"
    ($tout -cnotmatch 'CLE-FICTIVE-c8n|n8n-fictif|exemple\.test|CONTENU_|NOM_FICTIF|CRED_FICTIF|return \[') -and (-not $tout.Contains($Sources[$N1].Substring(0, 30)))
}
T 'Z' 'aucune sortie de la serie ne contient un identifiant de noeud' {
    $tout = $script:Toutes -join "`n"
    (-not $tout.Contains($Id1)) -and (-not $tout.Contains($Id2)) -and ($tout -cnotmatch 'id-fictif')
}
try { Remove-Item -LiteralPath $Tmp -Recurse -Force -ErrorAction SilentlyContinue } catch { }
$total = $script:Resultats.Count
$ko = @($script:Resultats | Where-Object { -not $_.Ok }).Count
foreach ($e in @('S', 'C', 'M', 'P', 'N', 'E', 'J', 'R', 'Z')) { Write-Output ('  ' + $e + ' : ' + @($script:Resultats | Where-Object { $_.E -ceq $e }).Count + ' tests ; ' + @($script:Resultats | Where-Object { $_.E -ceq $e -and -not $_.Ok }).Count + ' echec(s)') }
Write-Output ('Total : ' + $total + ' tests, ' + $ko + ' echec(s).')
if ($ko -gt 0) { exit 1 }
exit 0
