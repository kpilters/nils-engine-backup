<#
  ZEUS 2.0 — Hook Stop (Filet technique de fin de tour uniquement)
  Distinction explicite : ce hook n'est PAS la validation d'un livrable (qui exige
  l'exécution des suites + verdict VERIFIER / GUARDIAN). Il rappelle 1 fois par tour
  si des fichiers sous engine/ ont été modifiés sans marqueur JSON valide (all_green=true,
  failed=0, passed>0) postérieur à la dernière modification.
#>
$ErrorActionPreference = "SilentlyContinue"

$raw = [Console]::In.ReadToEnd()
$payload = if ($raw) { $raw | ConvertFrom-Json } else { $null }

# Anti-boucle : autorise la clôture de session après 1 rappel dans le tour
if ($payload -and ($payload.continuationActive -eq $true -or ([int]$payload.executionNum) -gt 0)) {
    Write-Output '{"decision":"allow"}'
    exit 0
}
if ($payload -and $payload.terminationReason -and $payload.terminationReason -ne "NO_TOOL_CALL") {
    Write-Output '{"decision":"allow"}'
    exit 0
}

$cwd = if ($payload -and $payload.cwd) { [string]$payload.cwd } else { (Get-Location).Path }
if (-not (Test-Path (Join-Path $cwd ".git"))) { Write-Output '{"decision":"allow"}'; exit 0 }

$dirty = git -C $cwd status --porcelain -- "engine/" 2>$null
if (-not $dirty) { Write-Output '{"decision":"allow"}'; exit 0 }

$latestEngineFile = Get-ChildItem -Path (Join-Path $cwd "engine") -Recurse -File | Sort-Object LastWriteTimeUtc -Descending | Select-Object -First 1
$latestEngineMtime = if ($latestEngineFile) { $latestEngineFile.LastWriteTimeUtc } else { [DateTime]::MinValue }

$markers = @("C:\NILS\zeus-lab\memory\zeus_last_test_ok.txt")
if ($payload -and $payload.artifactDirectoryPath) {
    $markers += (Join-Path $payload.artifactDirectoryPath "zeus_last_test_ok.txt")
}

$validGreen = $false
foreach ($m in $markers) {
    if (Test-Path $m) {
        try {
            $mtime = (Get-Item $m).LastWriteTimeUtc
            $data = (Get-Content -Raw -Encoding UTF8 $m) | ConvertFrom-Json
            if ($data.all_green -eq $true -and ([int]$data.failed) -eq 0 -and ([int]$data.passed) -gt 0 -and
                $mtime -ge $latestEngineMtime -and ((Get-Date).ToUniversalTime() - $mtime).TotalMinutes -lt 30) {
                $validGreen = $true; break
            }
        } catch {
            # Marqueur absent ou JSON invalide => non vert
        }
    }
}

if ($validGreen) { Write-Output '{"decision":"allow"}'; exit 0 }

@{
    decision = "continue"
    reason   = "ZEUS 2.0 (Stop Gate): fichiers sous engine/ modifiés sans marqueur JSON valide (all_green=true, failed=0) postérieur. Lance run_offline_tests.mjs --marker C:\NILS\zeus-lab\memory\zeus_last_test_ok.txt (ou indique si la session est simplement mise en pause)."
} | ConvertTo-Json -Compress
exit 0
