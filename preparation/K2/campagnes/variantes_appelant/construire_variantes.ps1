# construire_variantes.ps1 -- mission VAR-CALLER (SEC-PUB-CAND sect. 3, D-125, D-131). PowerShell 5.1. Fichier ASCII. Hors ligne.
# Produit, pour chaque candidat fige, un fichier NEUF de variante pret pour "n8n_acces.ps1 -Operation modifier".
# Remplacements de lignes exactes (chacune presente une seule fois), aucun autre octet touche :
#   - settings.callerIds : "" -> "4U4zWJNCNq1GNvk3" (champ vise) ;
#   - name et quatre reglages : valeurs deja posees sur l'instance par "creer" (E9, availableInMCP, D-113).
# N'ecrase jamais un fichier existant. Ne modifie aucun candidat.
# Lancement : powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\campagnes\variantes_appelant\construire_variantes.ps1
$ErrorActionPreference = 'Stop'
$Depot = (Resolve-Path (Join-Path $PSScriptRoot '..\..\..\..')).Path
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$Tiret = [string][char]0x2014
$Appelant = '4U4zWJNCNq1GNvk3'

$Versions = @(
    @{ V = 'v0.4.1'; Src = 'engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json'; Sha = '715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca'; Dst = 'workflow_conducteur_v0_4_1_cand_appelant.json'; Id = 'fgMUFyq8iDMgbmjS' },
    @{ V = 'v0.4.2'; Src = 'engine\conducteur\V04_2\candidat\workflow_conducteur_v0_4_2_cand.json'; Sha = 'd726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278'; Dst = 'workflow_conducteur_v0_4_2_cand_appelant.json'; Id = 'tldnCqO3wxXzB1Nx' },
    @{ V = 'v0.4.2-r'; Src = 'engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json'; Sha = '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0'; Dst = 'workflow_conducteur_v0_4_2r_cand_appelant.json'; Id = 'YyaAmB39959DcXtH' }
)

function Get-ShaFichier { param([string]$F) return (Get-FileHash -Algorithm SHA256 -LiteralPath $F).Hash.ToLower() }

$manifeste = New-Object System.Collections.ArrayList
[void]$manifeste.Add('# MANIFESTE_VARIANTES.txt -- mission VAR-CALLER. Empreintes SHA-256 avant (candidat fige) et apres (variante), lignes differentes.')
$Cible = Join-Path $PSScriptRoot 'MANIFESTE_VARIANTES.txt'
if (Test-Path -LiteralPath $Cible) { throw 'MANIFESTE_VARIANTES.txt existe deja : rien n est ecrase.' }
foreach ($v in $Versions) { if (Test-Path -LiteralPath (Join-Path $PSScriptRoot $v.Dst)) { throw ('la variante existe deja, rien n est ecrase : ' + $v.Dst) } }

foreach ($v in $Versions) {
    $src = Join-Path $Depot $v.Src
    $avant = Get-ShaFichier $src
    if ($avant -cne $v.Sha) { throw ('empreinte du candidat inattendue : ' + $v.V) }
    $octets = [System.IO.File]::ReadAllBytes($src)
    if ($octets.Length -ge 3 -and $octets[0] -eq 0xEF -and $octets[1] -eq 0xBB -and $octets[2] -eq 0xBF) { throw ('BOM inattendu : ' + $v.V) }
    $texte = $Utf8.GetString($octets)
    $lignes = $texte.Split([char]10)
    # Lignes exactes : ancienne -> nouvelle, et origine du changement.
    $changements = @(
        @{ A = ('  "name": "NILS ' + $Tiret + ' Conducteur ' + $v.V + '-cand (RECETTE, inactif)",'); N = ('  "name": "NILS ENGINE ' + $Tiret + ' Conducteur ' + $v.V + '",'); O = 'nom en service (creer -Suffixe ; E9)' },
        @{ A = '    "availableInMCP": true,'; N = '    "availableInMCP": false,'; O = 'force par creer (C5 ; E17)' },
        @{ A = '    "callerIds": "",'; N = ('    "callerIds": "' + $Appelant + '",'); O = 'CHAMP VISE (SEC-PUB-CAND sect. 3)' },
        @{ A = '    "saveDataErrorExecution": "none",'; N = '    "saveDataErrorExecution": "all",'; O = 'pose par creer (D-113 ; E17)' },
        @{ A = '    "saveDataSuccessExecution": "none",'; N = '    "saveDataSuccessExecution": "all",'; O = 'pose par creer (D-113 ; E17)' },
        @{ A = '    "saveManualExecutions": false'; N = '    "saveManualExecutions": true'; O = 'pose par creer (D-113 ; E17)' }
    )
    $detail = New-Object System.Collections.ArrayList
    foreach ($c in $changements) {
        $idx = @(for ($i = 0; $i -lt $lignes.Length; $i++) { if ($lignes[$i] -ceq $c.A) { $i } })
        if ($idx.Count -ne 1) { throw ('ligne attendue une fois, trouvee ' + $idx.Count + ' fois : ' + $v.V + ' : ' + $c.O) }
        $lignes[$idx[0]] = $c.N
        [void]$detail.Add(('  ligne ' + ($idx[0] + 1) + ' [' + $c.O + ']'))
        [void]$detail.Add(('    - ' + $c.A.Trim()))
        [void]$detail.Add(('    + ' + $c.N.Trim()))
    }
    $dst = Join-Path $PSScriptRoot $v.Dst
    [System.IO.File]::WriteAllBytes($dst, $Utf8.GetBytes(($lignes -join "`n")))
    $apres = Get-ShaFichier $dst
    [void]$manifeste.Add('')
    [void]$manifeste.Add($v.V + '  (workflow vise : ' + $v.Id + ')')
    [void]$manifeste.Add('  avant ' + $avant + '  ' + $v.Src.Replace('\', '/'))
    [void]$manifeste.Add('  apres ' + $apres + '  preparation/K2/campagnes/variantes_appelant/' + $v.Dst)
    foreach ($d in $detail) { [void]$manifeste.Add($d) }
    if ((Get-ShaFichier $src) -cne $v.Sha) { throw ('candidat modifie : ' + $v.V) }
    Write-Output ($v.V + ' ' + $apres + ' ' + $v.Dst)
}
[System.IO.File]::WriteAllBytes($Cible, $Utf8.GetBytes((($manifeste -join "`n") + "`n")))
Write-Output 'manifeste ecrit.'
