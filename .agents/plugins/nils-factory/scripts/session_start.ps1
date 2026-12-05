<#
  ZEUS 2.0 — Hook SessionStart (Reprise automatique inter-sessions)
  Lit STATE.md (≤ 80 lignes) et l'état Git courant, puis l'injecte en systemMessage.
#>
$ErrorActionPreference = "SilentlyContinue"

$raw = [Console]::In.ReadToEnd()
$payload = if ($raw) { $raw | ConvertFrom-Json } else { $null }
$cwd = if ($payload -and $payload.cwd) { [string]$payload.cwd } else { (Get-Location).Path }

# Recherche STATE.md dans cwd ou dans cwd\memory (utile en espace isolé zeus-lab)
$stateCandidates = @(
    (Join-Path $cwd "STATE.md"),
    (Join-Path $cwd "memory\STATE.md")
)
$statePath = $stateCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1

if ($statePath) {
    $lines = Get-Content -Encoding UTF8 $statePath | Select-Object -First 85
    $stateText = ($lines -join "`n")
} else {
    $stateText = "STATE.md introuvable dans $cwd. Initialiser la mémoire chaude avant de poursuivre."
}

$branch = ""
$shortStatus = ""
if (Test-Path (Join-Path $cwd ".git")) {
    $branch = (git -C $cwd rev-parse --abbrev-ref HEAD 2>$null)
    $shortStatus = (git -C $cwd status --short 2>$null | Select-Object -First 12) -join "`n"
}

$msg = @"
[ZEUS 2.0 — Reprise automatique (SessionStart)]
Workspace : $cwd
Branche Git : $(if ($branch) { $branch } else { "hors dépôt Git" })
$(if ($shortStatus) { "Modifications locales (max 12) :`n$shortStatus" } else { "Arbre de travail propre ou hors Git." })

--- STATE.md ---
$stateText
"@

$out = @{
    injectSteps = @(
        @{
            systemMessage = @{
                systemMessage = $msg
            }
        }
    )
}

$out | ConvertTo-Json -Depth 6 -Compress
exit 0
