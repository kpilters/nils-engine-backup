# controler_variantes.ps1 -- mission VAR-CALLER. PowerShell 5.1. Fichier ASCII.
# Controle HORS LIGNE des variantes, sur transport SIMULE : cle fictive, politique fictive, aucun reseau, aucun fichier du dossier restreint.
# Utilise outils\n8n_acces_commun.ps1 tel quel (non modifie) ; la liste E15 est lue sur main, comme en service.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\campagnes\variantes_appelant\controler_variantes.ps1 -Travail <dossier temporaire hors depot> [-Sortie <fichier>]
# Code de sortie 0 si tout est vert, 1 sinon.
param([Parameter(Mandatory = $true)][string]$Travail, [string]$Sortie)
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
. (Join-Path $Depot 'outils\n8n_acces_commun.ps1')
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$Tiret = [string][char]0x2014
$Appelant = '4U4zWJNCNq1GNvk3'
$TagId = 'TagNils01'

# ShaCreer : debut de l'empreinte du corps emis par le "creer" REEL, relevee au journal (OPS-03-04 sect. 2).
$Versions = @(
    @{ V = 'v0.4.1'; Src = 'engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json'; Sha = '715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca'; Dst = 'workflow_conducteur_v0_4_1_cand_appelant.json'; Id = 'fgMUFyq8iDMgbmjS'; ShaCreer = 'a8abfb713dd0' },
    @{ V = 'v0.4.2'; Src = 'engine\conducteur\V04_2\candidat\workflow_conducteur_v0_4_2_cand.json'; Sha = 'd726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278'; Dst = 'workflow_conducteur_v0_4_2_cand_appelant.json'; Id = 'tldnCqO3wxXzB1Nx'; ShaCreer = '624f74b34a29' },
    @{ V = 'v0.4.2-r'; Src = 'engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json'; Sha = '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0'; Dst = 'workflow_conducteur_v0_4_2r_cand_appelant.json'; Id = 'YyaAmB39959DcXtH'; ShaCreer = 'bcd7d8f1047d' }
)

$script:Lignes = New-Object System.Collections.ArrayList
$script:Echecs = 0
$script:Total = 0
function Dire { param([string]$T) [void]$script:Lignes.Add($T); Write-Output $T }
function Verifier {
    param([string]$Nom, [bool]$Ok, [string]$Detail = '')
    $script:Total++
    if ($Ok) { Dire ('OK     ' + $Nom) } else { $script:Echecs++; Dire ('ECHEC  ' + $Nom + ' -- ' + $Detail) }
}

$Travail = [System.IO.Path]::GetFullPath($Travail)
if (Test-N8nSousDossier -Chemin $Travail -Dossier $Depot) { throw '-Travail doit etre hors du depot.' }
$Racine = Join-Path $Travail ('var_caller_' + [guid]::NewGuid().ToString('N'))
[void](New-Item -ItemType Directory -Force -Path $Racine)
$Journal = $Racine + '_journal'
$Pol = [ordered]@{
    version = 1; tag = @{ id = $TagId; nom = 'nils-engine' }; prefixe = $script:Prefixe
    credentials = @(
        @{ id = 'RnVmtAcnLn3TDf0f'; nom = 'NILS EOS Recette - n8n'; type = 'postgres' },
        @{ id = 'eOLfM3kwqqTQl6TG'; nom = 'NILS FanZone Recette - n8n'; type = 'postgres' },
        @{ id = 'WSQpdzVhUBRiXYDs'; nom = 'OpenAI NILS recette'; type = 'openAiApi' },
        @{ id = 'JetonCred0001'; nom = 'NILS Campagne - jeton'; type = 'httpHeaderAuth'; role = 'jeton'; seulement_noeud = 'webhook' }
    )
    cibles_executeWorkflow = @(@{ id = 'QsgMYbHgIoSNeYG2'; nom = 'Appels' })
    tables_donnees = @(@{ id = 'TableReg0001'; nom = 'registre' })
    hotes_http = @('api.openai.com')
    plafonds_enveloppes = [ordered]@{ 'ENV-DEVOS' = 10; 'ENV-QUALYS' = 15; 'ENV-BENCH' = 15; 'ENV-KRIS' = 10 }
    bornes_jetons = @{ entree = 40000; sortie = 4000 }; fenetre_requete_usd = 5; dossier_journal = $Journal
}
[System.IO.File]::WriteAllText((Join-Path $Racine 'cle_api.txt'), "CLE-FICTIVE-var-caller-0123456789abcdef`r`n", $Utf8)
[System.IO.File]::WriteAllText((Join-Path $Racine 'url_base.txt'), "https://n8n.exemple.test`r`n", $Utf8)
[System.IO.File]::WriteAllText((Join-Path $Racine 'politique_n8n_acces.json'), (ConvertTo-Json -InputObject $Pol -Depth 10), $Utf8)

function ConvertTo-Js { param($O) return (ConvertTo-Json -InputObject $O -Depth 100 -Compress) }
function Invoke-Sim {
    param($Req)
    $sim = $script:Sim
    [void]$sim.Req.Add($Req)
    $m = [string]$Req.Methode; $c = [string]$Req.Chemin
    if ($m -eq 'POST' -and $c -eq '/workflows') {
        $sim.LastBody = [string]$Req.Corps
        $b = $Req.Corps | ConvertFrom-Json
        $w = [ordered]@{ id = 'NewWf1'; name = $b.name; active = $false; tags = @(); nodes = $b.nodes; connections = $b.connections; settings = $b.settings }
        $sim.Wf['NewWf1'] = $w
        return @{ Statut = 200; Corps = (ConvertTo-Js $w) }
    }
    $mm = [regex]::Match($c, '^/workflows/([A-Za-z0-9]+)(/tags|/activate|/deactivate)?$')
    if (-not $mm.Success -or -not $sim.Wf.ContainsKey($mm.Groups[1].Value)) { return @{ Statut = 404; Corps = '{"message":"not found"}' } }
    $w = $sim.Wf[$mm.Groups[1].Value]
    $suite = $mm.Groups[2].Value
    if ($suite -eq '/tags' -and $m -eq 'PUT') {
        $w['tags'] = @(, @{ id = $TagId; name = 'nils-engine' })
        return @{ Statut = 200; Corps = (ConvertTo-Json -InputObject @($w['tags']) -Depth 10 -Compress) }
    }
    if ($suite -eq '/activate') { $w['active'] = $true }
    elseif ($suite -eq '/deactivate') { $w['active'] = $false }
    elseif ($m -eq 'PUT') {
        $sim.LastBody = [string]$Req.Corps
        $b = $Req.Corps | ConvertFrom-Json
        $w['name'] = $b.name; $w['nodes'] = $b.nodes; $w['connections'] = $b.connections; $w['settings'] = $b.settings
    }
    return @{ Statut = 200; Corps = (ConvertTo-Js $w) }
}
$TransportSim = { param($Req) Invoke-Sim -Req $Req }
function Lancer {
    param([string]$Op, [string]$Id, [string]$Fichier, [string]$Suffixe)
    return (Invoke-N8nAcces -Agent 'HEPHAISTOS' -Operation $Op -Id $Id -Fichier $Fichier -Suffixe $Suffixe -ModeTest -RacineTest $Racine -Transport $TransportSim)
}
function Get-Ecritures { return @($script:Sim.Req | Where-Object { $_.Methode -ne 'GET' }) }

foreach ($v in $Versions) {
    Dire ''
    Dire ('=== ' + $v.V + ' (' + $v.Id + ')')
    $src = Join-Path $Depot $v.Src
    $dst = Join-Path $PSScriptRoot $v.Dst
    $shaSrc = (Get-FileHash -Algorithm SHA256 -LiteralPath $src).Hash.ToLower()
    $shaDst = (Get-FileHash -Algorithm SHA256 -LiteralPath $dst).Hash.ToLower()
    Dire ('candidat ' + $shaSrc)
    Dire ('variante ' + $shaDst)
    Verifier 'candidat : empreinte figee inchangee' ($shaSrc -ceq $v.Sha) $shaSrc

    # 1. Octets : lignes separees par LF.
    $a = [System.IO.File]::ReadAllText($src, $Utf8).Split([char]10)
    $b = [System.IO.File]::ReadAllText($dst, $Utf8).Split([char]10)
    $diff = @(for ($i = 0; $i -lt [Math]::Max($a.Length, $b.Length); $i++) { if ($a[$i] -cne $b[$i]) { $i } })
    Verifier 'octets : meme nombre de lignes' ($a.Length -eq $b.Length) ([string]$a.Length + ' / ' + $b.Length)
    $cles = @($diff | ForEach-Object { [regex]::Match($b[$_], '^\s*"([A-Za-z]+)"').Groups[1].Value })
    Verifier 'octets : exactement 6 lignes differentes (name, availableInMCP, callerIds, 3 reglages D-113)' (($cles -join ',') -ceq 'name,availableInMCP,callerIds,saveDataErrorExecution,saveDataSuccessExecution,saveManualExecutions') ($cles -join ',')
    foreach ($i in $diff) { Dire ('       ligne ' + ($i + 1) + ' : ' + $a[$i].Trim() + '  ->  ' + $b[$i].Trim()) }

    # 2. JSON : noeuds, connexions et reglages.
    $ja = [System.IO.File]::ReadAllText($src, $Utf8) | ConvertFrom-Json
    $jb = [System.IO.File]::ReadAllText($dst, $Utf8) | ConvertFrom-Json
    Verifier 'JSON : noeuds identiques' ((ConvertTo-N8nCanon -V (Get-N8nBrut $ja 'nodes')) -ceq (ConvertTo-N8nCanon -V (Get-N8nBrut $jb 'nodes')))
    Verifier 'JSON : connexions identiques' ((ConvertTo-N8nCanon -V $ja.connections) -ceq (ConvertTo-N8nCanon -V $jb.connections))
    Verifier 'JSON : callerPolicy workflowsFromAList, callerIds = appelant seul' (($jb.settings.callerPolicy -ceq 'workflowsFromAList') -and ($jb.settings.callerIds -ceq $Appelant))

    # 3. Rejeu du "creer" reel : le corps emis a la meme empreinte que celui du journal, ce qui prouve le nom en service et les reglages forces.
    $script:Sim = @{ Wf = @{}; Req = (New-Object System.Collections.ArrayList); LastBody = $null }
    $r = Lancer -Op 'creer' -Fichier $src -Suffixe ('Conducteur ' + $v.V)
    Verifier 'creer simule du candidat fige : code 0' ($r.Code -eq 0) $r.Texte
    foreach ($l in ($r.Texte -split "`n")) { Dire ('       ' + $l) }
    $corpsCreer = [string]$script:Sim.LastBody
    $shaCreer = Get-N8nSha256 -Texte $corpsCreer
    Verifier ('creer simule : empreinte du corps = celle du creer reel (' + $v.ShaCreer + ')') ($shaCreer.StartsWith($v.ShaCreer, [System.StringComparison]::Ordinal)) $shaCreer

    # 4. Etat simule du candidat importe et depublie, sous son identifiant reel ; modifier avec la variante.
    $w = $script:Sim.Wf['NewWf1']; $w['id'] = $v.Id
    $script:Sim.Wf.Remove('NewWf1'); $script:Sim.Wf[$v.Id] = $w
    $script:Sim.Req.Clear()
    $r = Lancer -Op 'modifier' -Id $v.Id -Fichier $dst
    Verifier 'modifier avec la variante : code 0' ($r.Code -eq 0) $r.Texte
    $ec = @(Get-Ecritures)
    Verifier 'modifier : une seule ecriture, PUT sur le candidat vise' (($ec.Count -eq 1) -and ($ec[0].Methode -ceq 'PUT') -and ($ec[0].Chemin -ceq ('/workflows/' + $v.Id)))
    $corpsMod = [string]$script:Sim.LastBody
    $vide = '"callerIds":""'
    $uneFois = ([regex]::Matches($corpsCreer, [regex]::Escape($vide))).Count -eq 1
    # Les textes emis different par l'ORDRE des cles de settings : creer replace en fin d'objet les reglages qu'il pose (Add-Member -Force).
    # La comparaison porte donc sur le JSON canonique (cles triees) du corps entier ; l'ordre des cles de settings des deux corps est affiche.
    $attendu = $corpsCreer.Replace($vide, ('"callerIds":"' + $Appelant + '"'))
    $canA = ConvertTo-N8nCanon -V (ConvertFrom-Json -InputObject $attendu)
    $canB = ConvertTo-N8nCanon -V (ConvertFrom-Json -InputObject $corpsMod)
    Verifier 'corps de modifier = corps du creer reel, au seul callerIds pres (JSON canonique du corps entier)' ($uneFois -and ($canA -ceq $canB))
    $oa = @((ConvertFrom-Json -InputObject $corpsCreer).settings.PSObject.Properties | ForEach-Object { $_.Name })
    $ob = @((ConvertFrom-Json -InputObject $corpsMod).settings.PSObject.Properties | ForEach-Object { $_.Name })
    Dire ('       ordre settings creer    : ' + ($oa -join ','))
    Dire ('       ordre settings modifier : ' + ($ob -join ','))
    $sansReglages = { param($t) $t -creplace '"settings":\{[^{}]*\}', '"settings":{}' }
    Verifier 'corps de modifier et de creer : texte identique hors objet settings (comparaison ordinale)' ((& $sansReglages $corpsMod) -ceq (& $sansReglages $corpsCreer))
    Dire ('       sha256 corps creer    ' + $shaCreer)
    Dire ('       sha256 corps modifier ' + (Get-N8nSha256 -Texte $corpsMod))

    # 5. Relecture, publier (memes controles E10 a E20 sur l'etat), depublier.
    $r = Lancer -Op 'lire' -Id $v.Id
    $e = $r.Texte | ConvertFrom-Json
    Verifier 'lire : nom en service, inactif, callerPolicy et callerIds attendus' (($r.Code -eq 0) -and ($e.name -ceq ('NILS ENGINE ' + $Tiret + ' Conducteur ' + $v.V)) -and ($e.active -eq $false) -and ($e.settings.callerPolicy -ceq 'workflowsFromAList') -and ($e.settings.callerIds -ceq $Appelant) -and ($e.settings.availableInMCP -eq $false))
    $r = Lancer -Op 'publier' -Id $v.Id
    Verifier 'publier : code 0' ($r.Code -eq 0) $r.Texte
    $r = Lancer -Op 'depublier' -Id $v.Id
    Verifier 'depublier : code 0' ($r.Code -eq 0) $r.Texte

    # 6. Temoins negatifs : pourquoi les lignes imposees sont necessaires.
    $script:Sim.Req.Clear()
    $r = Lancer -Op 'modifier' -Id $v.Id -Fichier $src
    Verifier 'temoin : modifier avec le candidat fige tel quel : refus E9, aucune ecriture' (($r.Code -eq 2) -and $r.Texte.Contains('REFUS E9') -and (@(Get-Ecritures).Count -eq 0)) $r.Texte
    $t = [System.IO.File]::ReadAllText($dst, $Utf8).Replace('"availableInMCP": false', '"availableInMCP": true')
    $f = Join-Path $Racine 'temoin_mcp.json'; [System.IO.File]::WriteAllText($f, $t, $Utf8)
    $script:Sim.Req.Clear()
    $r = Lancer -Op 'modifier' -Id $v.Id -Fichier $f
    Verifier 'temoin : availableInMCP true (modifier ne force rien) : refus E17, aucune ecriture' (($r.Code -eq 2) -and $r.Texte.Contains('REFUS E17') -and (@(Get-Ecritures).Count -eq 0)) $r.Texte
    $t = [System.IO.File]::ReadAllText($dst, $Utf8).Replace('"saveDataSuccessExecution": "all"', '"saveDataSuccessExecution": "none"')
    $f = Join-Path $Racine 'temoin_d113.json'; [System.IO.File]::WriteAllText($f, $t, $Utf8)
    $script:Sim.Req.Clear()
    $r = Lancer -Op 'modifier' -Id $v.Id -Fichier $f
    Verifier 'temoin : reglage D-113 du candidat fige : refus E17, aucune ecriture' (($r.Code -eq 2) -and $r.Texte.Contains('REFUS E17') -and (@(Get-Ecritures).Count -eq 0)) $r.Texte
    Verifier 'candidat : toujours inchange apres les essais' ((Get-FileHash -Algorithm SHA256 -LiteralPath $src).Hash.ToLower() -ceq $v.Sha)
}
Dire ''
Dire ('TOTAL ' + $script:Total + ' controles, ' + $script:Echecs + ' echec(s). Transport simule : aucune requete reseau.')
if ($Sortie) { [System.IO.File]::WriteAllText([System.IO.Path]::GetFullPath($Sortie), (($script:Lignes -join "`n") + "`n"), $Utf8) }
if ($script:Echecs -gt 0) { exit 1 }
exit 0
