<#
  ZEUS 2.0 — Hook PreToolUse déterministe (GUARDIAN couche 1)
  Contrat Antigravity : JSON camelCase sur stdin -> JSON { decision, reason } sur stdout.
#>
$ErrorActionPreference = "Stop"

try {
    $raw = [Console]::In.ReadToEnd()
    if ([string]::IsNullOrWhiteSpace($raw)) {
        Write-Output '{"decision":"allow"}'
        exit 0
    }
    $payload = $raw | ConvertFrom-Json
} catch {
    Write-Output '{"decision":"ask","reason":"GUARDIAN PreToolUse: payload JSON illisible, confirmation requise."}'
    exit 0
}

$toolName = [string]$payload.toolCall.name
$argsObj = $payload.toolCall.args
$argsJson = if ($argsObj) { ($argsObj | ConvertTo-Json -Compress -Depth 6) } else { "" }
$argsNorm = ($argsJson -replace '\\\\', '/' -replace '\\', '/')

function Deny-Call([string]$Reason) {
    @{ decision = "deny"; reason = $Reason } | ConvertTo-Json -Compress
    exit 0
}

function Ask-Call([string]$Reason) {
    @{ decision = "ask"; reason = $Reason } | ConvertTo-Json -Compress
    exit 0
}

# 1. Secrets, espaces restreints et dossiers exclus (tous outils)
$forbiddenPatterns = @(
    @{ pat = '(?i)C:/NILS/restreint'; label = 'dossier restreint' },
    @{ pat = '(?i)RESTRE~1'; label = 'dossier restreint (nom court)' },
    @{ pat = '(?i)(AppData/Local|Documents)/Hermes'; label = 'espace Hermes' },
    @{ pat = '(?i)C:/nils-scraper'; label = 'nils-scraper hors périmètre' },
    @{ pat = '(?i)/\.env(\.|$|"|\s)'; label = 'fichier .env' },
    @{ pat = '(?i)(pgpass\.conf|\.pgpass|cle_api\.txt|\.credentials\.json|auth\.json)'; label = 'fichier de secrets' },
    @{ pat = '(?i)\.(pem|key|pfx|p12)(\b|"|\s|$)'; label = 'clé/certificat privé' },
    @{ pat = '(?i)core/02_fonctions_vues_cartes\.sql'; label = 'core/02 exclu (secret)' },
    @{ pat = '(?i)V04_2R_RC/candidat'; label = 'candidat V04_2R_RC exclu' },
    @{ pat = '(?i)etudes/ATLAS-E02'; label = 'ATLAS-E02 restreint (D-143)' }
)

$targetPath = if ($argsObj -and $argsObj.Path) { ([string]$argsObj.Path) -replace '\\', '/' } else { "" }
$isAlphaAccessScriptWrite = ($toolName -in @("write_file", "edit_file")) -and ($targetPath -match '(?i)^C:/NILS/nils-engine/outils/alpha/[^/]+(\.ps1|/tests_hors_ligne_[^/]+\.ps1)$')

foreach ($item in $forbiddenPatterns) {
    $allowInAlphaContent = $isAlphaAccessScriptWrite -and ($item.label -in @('dossier restreint', 'fichier de secrets'))
    $surface = if ($allowInAlphaContent) { $targetPath } else { $argsNorm }
    if ($surface -match $item.pat) {
        Deny-Call "GUARDIAN (Niveau 3): accès interdit — $($item.label)."
    }
}

# 2. Protection des protections et fichiers système (write_file / edit_file)
if ($toolName -in @("write_file", "edit_file")) {
    if ($targetPath -match '(?i)(/\.agents/|/\.claude/|C:/NILS/acces/|/\.git/|G:/Mon Drive/NILS (SHARED|LEGACY))') {
        Deny-Call "GUARDIAN (Niveau 3): écriture interdite sur protections, .claude, .git, C:\NILS\acces ou G: ($targetPath)."
    }
}

# 3. Garde-fous déterministes sur les commandes shell (run_command), y compris écritures indirectes
if ($toolName -eq "run_command") {
    $cmd = ([string]$argsObj.CommandLine) -replace '\\', '/'

    if ($cmd -match '(?i)\bgit\s+(push|send-pack|receive-pack|config)\b') {
        Deny-Call "GUARDIAN (Niveau 3): commande Git distante ou git config interdite aux agents."
    }
    if ($cmd -match '(?i)\b(icacls|Set-Acl|takeown|EncodedCommand|Invoke-Expression|\biex\b|mklink)\b') {
        Deny-Call "GUARDIAN (Niveau 3): commande système sensible ou obfusquée interdite."
    }
    if ($cmd -match '(?i)(empreintes\.js\s+--verif|essais_mise_en_service\.js|structure\.js)') {
        Deny-Call "GUARDIAN (Non-rejeu): script précédemment refusé exclu sans accord explicite de Kris."
    }
    if ($cmd -match '(?i)(C:/NILS/acces/|/\.agents/|/\.claude/|/\.git/|G:/Mon Drive/NILS (SHARED|LEGACY))' -and
        $cmd -match '(?i)(Set-Content|Out-File|Add-Content|Remove-Item|Move-Item|Copy-Item|New-Item|WriteAllText|writeFileSync|>>?|\bcp\b|\bmv\b|\brm\b|\bdel\b)') {
        Deny-Call "GUARDIAN (Niveau 3): écriture indirecte interdite sur protections, .agents, .claude, .git, C:\NILS\acces ou G:."
    }
    if ($cmd -match '(?i)qualification/banc_qr/reserve') {
        Ask-Call "GUARDIAN: accès au corpus réservé détecté. Confirmer le mandat VERIFIER."
    }
}

# 4. Corpus réservé en lecture directe (read_file) -> ask
if ($toolName -eq "read_file") {
    $targetPath = ([string]$argsObj.Path) -replace '\\', '/'
    if ($targetPath -match '(?i)qualification/banc_qr/reserve') {
        Ask-Call "GUARDIAN: lecture du corpus réservé ($targetPath). Confirmer le mandat VERIFIER."
    }
}

Write-Output '{"decision":"allow"}'
exit 0
