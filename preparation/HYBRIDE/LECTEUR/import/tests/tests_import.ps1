# tests_import.ps1 -- tests de developpement de verifier_import_s1.ps1 (mission IMP-S1). Definitions de workflow inventees seulement. PowerShell 5.1. Fichier ASCII.
# -Dossier : dossier de travail sous le dossier temporaire du compte ; chaque passage y cree un sous-dossier neuf.
param([Parameter(Mandatory = $true)][string]$Dossier)
$ErrorActionPreference = 'Stop'
$outil = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\verifier_import_s1.ps1'))
$utf8 = New-Object System.Text.UTF8Encoding($false)
$travail = Join-Path $Dossier ('passage_' + [guid]::NewGuid().ToString('N').Substring(0, 8))
[void][System.IO.Directory]::CreateDirectory($travail)
$script:Ok = 0; $script:Ko = 0; $script:Num = 0
$prefixe = 'NILS ENGINE ' + [char]0x2014 + ' '
$canari = 'VALEUR-CANARI-7731'
$idBanc = 'BancInvente01'

function Get-Sha { param([byte[]]$O) $s = [System.Security.Cryptography.SHA256]::Create(); try { $h = $s.ComputeHash($O) } finally { $s.Dispose() }; (([System.BitConverter]::ToString($h) -replace '-', '').ToUpperInvariant()) }
function Get-ShaFichier { param([string]$F) Get-Sha ([System.IO.File]::ReadAllBytes($F)) }

function New-Def {
    # Definition inventee. -Derive : reglages attendus dans F1.
    param([switch]$Derive)
    $s = [ordered]@{ saveDataSuccessExecution = 'none'; saveDataErrorExecution = 'none'; saveManualExecutions = $false; availableInMCP = $true; callerIds = ''
        binaryMode = 'separate'; callerPolicy = 'workflowsFromAList'; executionOrder = 'v1'; executionTimeout = 150; saveExecutionProgress = $false }
    if ($Derive) { $s.saveDataSuccessExecution = 'all'; $s.saveDataErrorExecution = 'all'; $s.saveManualExecutions = $true; $s.availableInMCP = $false; $s.callerIds = $idBanc }
    return [ordered]@{
        name = $prefixe + 'invente'
        nodes = @(
            [ordered]@{ name = 'Entree'; type = 'n8n-nodes-base.executeWorkflowTrigger'; typeVersion = 1; position = @(0, 0); parameters = [ordered]@{} },
            [ordered]@{ name = 'Calcul'; type = 'n8n-nodes-base.code'; typeVersion = 2; position = @(200, 0); parameters = [ordered]@{ jsCode = 'return items;'; liste = @('a'); vide = @(); rien = $null } }
        )
        connections = [ordered]@{ Entree = [ordered]@{ main = @(, @(, [ordered]@{ node = 'Calcul'; type = 'main'; index = 0 })) } }
        settings = $s
        active = $false
    }
}

function Save-Def {
    param($Def, [string]$Texte)
    $script:Num++
    $f = Join-Path $travail ('def' + $script:Num + '.json')
    if (-not $Texte) { $Texte = ConvertTo-Json -InputObject $Def -Depth 30 }
    [System.IO.File]::WriteAllText($f, $Texte, $utf8)
    return $f
}

function Invoke-Outil {
    param([string[]]$Arguments)
    $s = & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $outil @Arguments
    return @{ Code = $LASTEXITCODE; Texte = (@($s) -join "`n") }
}

function Assert-Cas {
    param([string]$Nom, $R, [int]$Code, [string[]]$Contient = @(), [string[]]$Exclut = @())
    $m = @()
    if ($R.Code -ne $Code) { $m += ('code ' + $R.Code + ' au lieu de ' + $Code) }
    foreach ($c in $Contient) { if (-not $R.Texte.Contains($c)) { $m += ('manque : ' + $c) } }
    foreach ($c in (@($Exclut) + $canari)) { if ($R.Texte.Contains($c)) { $m += ('present a tort : ' + $c) } }
    if ($m.Count -eq 0) { $script:Ok++; Write-Output ('ok   ' + $Nom) }
    else { $script:Ko++; Write-Output ('ECHEC ' + $Nom + ' : ' + ($m -join ' ; ')); Write-Output $R.Texte }
}

$f0 = Save-Def (New-Def)
$h0 = Get-ShaFichier $f0

function Invoke-Derive {
    param([string]$F1, [string]$Src = $f0, [string]$Sha = '', [string[]]$Plus = @())
    if (-not $Sha) { $Sha = Get-ShaFichier $Src }
    Invoke-Outil (@('-Etape', 'derive', '-ModeTest', '-Sha256Source', $Sha, '-Source', $Src, '-Derive', $F1, '-IdBanc', $idBanc) + $Plus)
}
function Test-Variante {
    param([string]$Nom, [scriptblock]$Modif, [int]$Code, [string[]]$Contient = @(), [string[]]$Exclut = @(), [string[]]$Plus = @())
    $d = New-Def -Derive
    & $Modif $d
    Assert-Cas $Nom (Invoke-Derive -F1 (Save-Def $d) -Plus $Plus) $Code $Contient $Exclut
}

# ---- R1
Assert-Cas 'R1 source conforme' (Invoke-Outil @('-Etape', 'source', '-ModeTest', '-Sha256Source', $h0, '-Source', $f0)) 0 @('R1 tenue', $h0)
Assert-Cas 'R1 empreinte differente' (Invoke-Derive -F1 (Save-Def (New-Def -Derive)) -Sha ('0' * 64)) 2 @('R1 :') @('R1 tenue', 'SHA-256(F1)')
Assert-Cas 'R1 hors mode test : valeur epinglee, source inventee refusee' (Invoke-Outil @('-Etape', 'source', '-Source', $f0)) 2 @('R1 :') @('MODE TEST')

# ---- R2 et R3 nominal ; empreintes canoniques comparees a un calcul ecrit a la main
$fa = Save-Def (New-Def -Derive)
$r = Invoke-Derive -F1 $fa
$canonReglages = '{"availableInMCP":false,"binaryMode":"separate","callerIds":"BancInvente01","callerPolicy":"workflowsFromAList","executionOrder":"v1","executionTimeout":150,"saveDataErrorExecution":"all","saveDataSuccessExecution":"all","saveExecutionProgress":false,"saveManualExecutions":true}'
$canonConnexions = '{"Entree":{"main":[[{"index":0,"node":"Calcul","type":"main"}]]}}'
$canonNoeuds = '[{"name":"Entree","parameters":{},"position":[0,0],"type":"n8n-nodes-base.executeWorkflowTrigger","typeVersion":1},{"name":"Calcul","parameters":{"jsCode":"return items;","liste":["a"],"rien":null,"vide":[]},"position":[200,0],"type":"n8n-nodes-base.code","typeVersion":2}]'
Assert-Cas 'R2 et R3 conformes' $r 0 @('R1 tenue', 'R2 tenue', ('SHA-256(F1)        = ' + (Get-ShaFichier $fa)),
    ('canon(nodes)       = ' + (Get-Sha $utf8.GetBytes($canonNoeuds))), ('canon(connections) = ' + (Get-Sha $utf8.GetBytes($canonConnexions))), ('canon(F1.settings) = ' + (Get-Sha $utf8.GetBytes($canonReglages))))
Test-Variante 'R2 ordre des cles indifferent' { param($d) $s = $d.settings; $n = [ordered]@{}; foreach ($k in @($s.Keys | Sort-Object -Descending)) { $n[$k] = $s[$k] }; $d.settings = $n } 0 @('R2 tenue')

# ---- R2.a a R2.d
Test-Variante 'R2.a cle ajoutee' { param($d) $d['staticData'] = $null } 2 @('ECART R2.a', '"staticData"') @('SHA-256(F1)')
Test-Variante 'R2.a cle retiree' { param($d) $d.Remove('active') } 2 @('ECART R2.a', 'ECART R2.d')
Test-Variante 'R2.b parametre de noeud change' { param($d) $d.nodes[1].parameters.jsCode = $canari } 2 @('ECART R2.b', 'noeud rang 2 : cles : ~"parameters"')
Test-Variante 'R2.b caractere invisible (comparaison ordinale)' { param($d) $d.nodes[1].parameters.jsCode = 'return' + [char]0x00AD + ' items;' } 2 @('ECART R2.b', 'noeud rang 2')
Test-Variante 'R2.b ordre des noeuds' { param($d) $d.nodes = @($d.nodes[1], $d.nodes[0]) } 2 @('ECART R2.b', 'noeud rang 1', 'noeud rang 2')
Test-Variante 'R2.b noeud retire' { param($d) $d.nodes = @(, $d.nodes[0]) } 2 @('ECART R2.b', 'noeud rang 2 : absent')
Test-Variante 'R2.b tableau a un element devenu scalaire' { param($d) $d.nodes[1].parameters.liste = 'a' } 2 @('ECART R2.b', 'noeud rang 2')
Test-Variante 'R2.b connexions changees' { param($d) $d.connections.Entree.main[0][0].index = 1 } 2 @('ECART R2.b : canon(connections)', '~"Entree"')
Test-Variante 'R2.c nom change' { param($d) $d.name = $prefixe + 'autre' } 2 @('ECART R2.c')
Test-Variante 'R2.c nom egal au prefixe + suffixe' { param($d) $d.name = $prefixe + 'banc S1' } 0 @('R2.c : nom de F1', 'R2 tenue') @() @('-Suffixe', 'banc S1')
Test-Variante 'R2.c suffixe different' { param($d) $d.name = $prefixe + 'banc S2' } 2 @('ECART R2.c') @() @('-Suffixe', 'banc S1')
Test-Variante 'R2.d actif' { param($d) $d.active = $true } 2 @('ECART R2.d : F1.active')
Test-Variante 'R2.d active en chaine' { param($d) $d.active = 'false' } 2 @('ECART R2.d : F1.active')

# ---- R2.e : chaque cle, valeur et type
$fautes = @(
    @('saveDataSuccessExecution', 'none'), @('saveDataErrorExecution', 'none'), @('saveManualExecutions', $false), @('saveManualExecutions', 'true'),
    @('availableInMCP', $true), @('availableInMCP', 'false'), @('callerIds', ''), @('callerIds', 'bancinvente01'), @('callerIds', ($idBanc + ',autre')),
    @('binaryMode', 'default'), @('callerPolicy', 'any'), @('executionOrder', 'v0'), @('executionTimeout', 151), @('executionTimeout', '150'), @('executionTimeout', $null), @('saveExecutionProgress', $true)
)
$i = 0
foreach ($fx in $fautes) {
    $i++
    $d = New-Def -Derive
    $d.settings[$fx[0]] = $fx[1]
    Assert-Cas ('R2.e faute ' + $i + ' : ' + $fx[0]) (Invoke-Derive -F1 (Save-Def $d)) 2 @(('F1.settings, valeur ou type non conforme : ' + $fx[0])) @('SHA-256(F1)')
}
Test-Variante 'R2.e cle ajoutee' { param($d) $d.settings['timezone'] = $canari } 2 @('ECART R2.e', '+"timezone"')
Test-Variante 'R2.e cle retiree' { param($d) $d.settings.Remove('binaryMode') } 2 @('ECART R2.e', '-"binaryMode"')

# ---- R2.f
$a0 = New-Def; $a0.name = 'sans prefixe'; $s0 = Save-Def $a0
$a1 = New-Def -Derive; $a1.name = 'sans prefixe'
Assert-Cas 'R2.f refus E9 seul (nom sans prefixe)' (Invoke-Derive -F1 (Save-Def $a1) -Src $s0) 2 @('ECART R2.f : refus E9', '(1 ecart(s))')
Test-Variante 'R2.f refus E17 (enregistrement coupe)' { param($d) $d.settings.saveDataErrorExecution = 'none' } 2 @('ECART R2.f : refus E17')
Test-Variante 'R2.f refus E17 (appelants any)' { param($d) $d.settings.callerPolicy = 'any' } 2 @('ECART R2.f : refus E17')

# ---- R3 avant envoi
$ha = Get-ShaFichier $fa
Assert-Cas 'R3 envoi conforme' (Invoke-Outil @('-Etape', 'envoi', '-ModeTest', '-Derive', $fa, '-Sha256F1', $ha)) 0 @('R3 tenue')
Assert-Cas 'R3 envoi different' (Invoke-Outil @('-Etape', 'envoi', '-ModeTest', '-Derive', $fa, '-Sha256F1', ('0' * 64))) 2 @('R3 : SHA-256') @('R3 tenue')

# ---- R4
function Invoke-Relecture { param([string]$E, [string]$Sha = $ha) Invoke-Outil @('-Etape', 'relecture', '-ModeTest', '-Derive', $fa, '-Sha256F1', $Sha, '-Relecture', $E) }
function Test-Relue {
    param([string]$Nom, [scriptblock]$Modif, [int]$Code, [string[]]$Contient = @())
    $d = New-Def -Derive
    $d['id'] = 'IdInvente'; $d['updatedAt'] = '2026-01-01T00:00:00.000Z'
    & $Modif $d
    Assert-Cas $Nom (Invoke-Relecture (Save-Def $d)) $Code $Contient
}
Test-Relue 'R4 conforme, cles de premier niveau en plus ignorees' { param($d) } 0 @('R4 tenue')
Test-Relue 'R4 webhookId ajoute par l instance' { param($d) $d.nodes[1]['webhookId'] = $canari } 2 @('ECART R4 : canon(nodes)', 'noeud rang 2 : cles : +"webhookId"')
Test-Relue 'R4 identifiant de noeud ajoute' { param($d) $d.nodes[0]['id'] = $canari } 2 @('noeud rang 1 : cles : +"id"')
Test-Relue 'R4 noeud ajoute' { param($d) $d.nodes += [ordered]@{ name = $canari } } 2 @('noeud rang 3 : ajoute')
Test-Relue 'R4 reglage par defaut ajoute' { param($d) $d.settings['timezone'] = $canari } 2 @('canon(settings)', '+"timezone"')
Test-Relue 'R4 reglage change' { param($d) $d.settings.callerIds = $canari } 2 @('~"callerIds"')
Test-Relue 'R4 connexions changees' { param($d) $d.connections = [ordered]@{} } 2 @('canon(connections)', '-"Entree"')
Test-Relue 'R4 nom change' { param($d) $d.name = $canari } 2 @('cle "name" differente')
Test-Relue 'R4 nodes absent' { param($d) $d.Remove('nodes') } 2 @('canon(nodes)')
Assert-Cas 'R4 F1 different de la publication' (Invoke-Relecture $fa ('1' * 64)) 2 @('R4 : SHA-256') @('R4 tenue')
Assert-Cas 'R4 JSON invalide, aucun echo' (Invoke-Relecture (Save-Def $null ('{"a": ' + $canari))) 2 @('fichier_relecture : JSON invalide')
Assert-Cas 'R4 tableau au premier niveau' (Invoke-Relecture (Save-Def $null '[{"a":1}]')) 2 @('fichier_relecture : objet attendu')

# ---- gardes des parametres et des chemins
Assert-Cas 'garde : -Sha256Source hors mode test' (Invoke-Outil @('-Etape', 'source', '-Source', $f0, '-Sha256Source', $h0)) 2 @('qu en mode test')
Assert-Cas 'garde : mode test hors du dossier temporaire' (Invoke-Outil @('-Etape', 'source', '-ModeTest', '-Sha256Source', $h0, '-Source', $outil)) 2 @('sous le dossier temporaire')
Assert-Cas 'garde : F1 sous le depot (hors mode test)' (Invoke-Outil @('-Etape', 'envoi', '-Derive', $outil, '-Sha256F1', $ha)) 2 @('hors du depot')
Assert-Cas 'garde : chemin relatif' (Invoke-Derive -F1 'def1.json') 2 @('chemin absolu')
Assert-Cas 'garde : fichier absent' (Invoke-Derive -F1 (Join-Path $travail 'absent.json')) 2 @('introuvable')
Assert-Cas 'garde : etape inconnue' (Invoke-Outil @('-Etape', 'verdict')) 2 @('-Etape source')
Assert-Cas 'garde : identifiant du banc absent' (Invoke-Outil @('-Etape', 'derive', '-ModeTest', '-Sha256Source', $h0, '-Source', $f0, '-Derive', $fa)) 2 @('-IdBanc')

Write-Output ('Dossier du passage : ' + $travail)
Write-Output ('Total : ' + $script:Ok + ' ok, ' + $script:Ko + ' echec(s).')
if ($script:Ko -gt 0) { exit 1 }
exit 0
