<#
.SYNOPSIS
  Installateur Alpha NILS ENGINE (lance par Kris SEUL — CONTRAT_ALPHA v2 §2 et §5.2). PowerShell 5.1. Fichier ASCII.

.DESCRIPTION
  1. Copie les 4 scripts d acces Alpha (pg_alpha.ps1, pg_alpha_commun.ps1, n8n_alpha.ps1, n8n_alpha_commun.ps1)
     vers C:\NILS\acces\ et affiche leurs empreintes SHA-256.
  2. Cree les dossiers C:\NILS\restreint\alpha\pg\, C:\NILS\restreint\alpha\n8n\,
     C:\NILS\journaux\alpha_pg et C:\NILS\journaux\alpha_n8n.
  3. Demande les valeurs une a une (saisie masquee Read-Host -AsSecureString pour mots de passe, cle API et jeton banc)
     et ecrit pg_service.conf, pgpass.conf, politique_pg_alpha.json, cle_api.txt, url_base.txt, jeton_banc.txt,
     politique_n8n_alpha.json. Aucune valeur secrete n est affichee.
#>
$ErrorActionPreference = 'Stop'

$DepotRacine = 'C:\NILS\nils-engine'
$SourceAlpha = Join-Path $DepotRacine 'outils\alpha'
$DossierAcces = 'C:\NILS\acces'
$DossierPg = 'C:\NILS\restreint\alpha\pg'
$DossierN8n = 'C:\NILS\restreint\alpha\n8n'
$JournalPg = 'C:\NILS\journaux\alpha_pg'
$JournalN8n = 'C:\NILS\journaux\alpha_n8n'
$Utf8 = New-Object System.Text.UTF8Encoding($false)

$ScriptsACopier = @(
    'pg_alpha.ps1',
    'pg_alpha_commun.ps1',
    'n8n_alpha.ps1',
    'n8n_alpha_commun.ps1'
)

function Get-Sha256Fichier {
    param([string]$Chemin)
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try {
        $octets = [System.IO.File]::ReadAllBytes($Chemin)
        $h = $sha.ComputeHash($octets)
    } finally {
        $sha.Dispose()
    }
    return (([System.BitConverter]::ToString($h) -replace '-', '').ToLower())
}

function Read-TexteObligatoire {
    param([string]$Invite, [string]$Defaut = '')
    while ($true) {
        $label = $(if ($Defaut) { $Invite + ' [' + $Defaut + ']' } else { $Invite })
        $v = (Read-Host -Prompt $label).Trim()
        if (-not $v -and $Defaut) { return $Defaut }
        if ($v) { return $v }
        Write-Host '  Valeur obligatoire, merci de reessayer.'
    }
}

function Read-SecretObligatoire {
    param([string]$Invite)
    while ($true) {
        $sec = Read-Host -Prompt $Invite -AsSecureString
        $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
        try {
            $clair = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
        } finally {
            [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
        }
        $val = $clair.Trim()
        if ($val) { return $val }
        Write-Host '  Valeur secrete obligatoire, merci de reessayer.'
    }
}

function Write-Utf8SansBom {
    param([string]$Chemin, [string]$Contenu)
    [System.IO.File]::WriteAllText($Chemin, $Contenu, $Utf8)
}

Write-Host '=== Installation Alpha NILS ENGINE (Kris seul) ==='

# 0. Precontrole de presence des 4 scripts et des 2 modeles de politique.
$modelePg = Join-Path $SourceAlpha 'pg_alpha\politique_pg_alpha.modele.json'
$modeleN8n = Join-Path $SourceAlpha 'n8n_alpha\politique_n8n_alpha.modele.json'
foreach ($nom in $ScriptsACopier) {
    $src = Join-Path $SourceAlpha $nom
    if (-not (Test-Path -LiteralPath $src -PathType Leaf)) {
        throw ('Script source absent : ' + $src + ' (installation interrompue avant toute ecriture).')
    }
}
if (-not (Test-Path -LiteralPath $modelePg -PathType Leaf)) { throw ('Modele absent : ' + $modelePg) }
if (-not (Test-Path -LiteralPath $modeleN8n -PathType Leaf)) { throw ('Modele absent : ' + $modeleN8n) }

# 1. Creation des dossiers.
foreach ($d in @($DossierAcces, $DossierPg, $DossierN8n, $JournalPg, $JournalN8n)) {
    if (-not (Test-Path -LiteralPath $d)) {
        [void](New-Item -ItemType Directory -Force -Path $d)
    }
}

# 2. Copie des 4 scripts vers C:\NILS\acces\ et affichage des empreintes SHA-256.
Write-Host ''
Write-Host '[1/3] Copie des 4 scripts vers C:\NILS\acces\ et empreintes SHA-256 :'
foreach ($nom in $ScriptsACopier) {
    $src = Join-Path $SourceAlpha $nom
    $dst = Join-Path $DossierAcces $nom
    Copy-Item -LiteralPath $src -Destination $dst -Force
    $h = Get-Sha256Fichier -Chemin $dst
    Write-Host ('  ' + $nom.PadRight(24) + ' SHA-256 = ' + $h)
}

# 3. Configuration PostgreSQL Alpha (C:\NILS\restreint\alpha\pg\).
Write-Host ''
Write-Host '[2/3] Configuration PostgreSQL Alpha (aucun secret affiche) :'
$psqlChemin = Read-TexteObligatoire -Invite 'Chemin complet vers psql.exe' -Defaut 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
$caCible = Join-Path $DossierPg 'supabase_ca.crt'

Write-Host '  -- Cible EOS (role nils_deploiement_eos) --'
$eosHost = Read-TexteObligatoire -Invite 'EOS host'
$eosPort = Read-TexteObligatoire -Invite 'EOS port' -Defaut '6543'
$eosDb   = Read-TexteObligatoire -Invite 'EOS dbname' -Defaut 'postgres'
$eosUser = Read-TexteObligatoire -Invite 'EOS user (ex. nils_deploiement_eos.<ref>)' -Defaut 'nils_deploiement_eos'
$eosSsl  = Read-TexteObligatoire -Invite 'EOS sslmode (verify-full ou require)' -Defaut 'verify-full'
$eosPass = Read-SecretObligatoire -Invite 'EOS mot de passe (saisie masquee)'

Write-Host '  -- Cible FANZONE (role nils_deploiement_fz) --'
$fzHost = Read-TexteObligatoire -Invite 'FANZONE host'
$fzPort = Read-TexteObligatoire -Invite 'FANZONE port' -Defaut '6543'
$fzDb   = Read-TexteObligatoire -Invite 'FANZONE dbname' -Defaut 'postgres'
$fzUser = Read-TexteObligatoire -Invite 'FANZONE user (ex. nils_deploiement_fz.<ref>)' -Defaut 'nils_deploiement_fz'
$fzSsl  = Read-TexteObligatoire -Invite 'FANZONE sslmode (verify-full ou require)' -Defaut 'verify-full'
$fzPass = Read-SecretObligatoire -Invite 'FANZONE mot de passe (saisie masquee)'

if ($eosSsl -ceq 'verify-full' -or $fzSsl -ceq 'verify-full') {
    $caSrc = (Read-Host -Prompt ('Chemin du certificat CA a copier vers ' + $caCible + ' (laisser vide si deja en place)')).Trim()
    if ($caSrc) {
        if (-not (Test-Path -LiteralPath $caSrc -PathType Leaf)) { throw ('Certificat CA introuvable : ' + $caSrc) }
        Copy-Item -LiteralPath $caSrc -Destination $caCible -Force
        Write-Host ('  Certificat CA copie vers ' + $caCible)
    }
}

$svcLignes = @(
    '[alpha_eos]',
    ('host=' + $eosHost),
    ('port=' + $eosPort),
    ('dbname=' + $eosDb),
    ('user=' + $eosUser),
    ('sslmode=' + $eosSsl)
)
if ($eosSsl -ceq 'verify-full') { $svcLignes += ('sslrootcert=' + $caCible) }
$svcLignes += ''
$svcLignes += '[alpha_fanzone]'
$svcLignes += ('host=' + $fzHost)
$svcLignes += ('port=' + $fzPort)
$svcLignes += ('dbname=' + $fzDb)
$svcLignes += ('user=' + $fzUser)
$svcLignes += ('sslmode=' + $fzSsl)
if ($fzSsl -ceq 'verify-full') { $svcLignes += ('sslrootcert=' + $caCible) }

Write-Utf8SansBom -Chemin (Join-Path $DossierPg 'pg_service.conf') -Contenu (($svcLignes -join "`n") + "`n")

$pgpassLignes = @(
    ($eosHost + ':' + $eosPort + ':' + $eosDb + ':' + $eosUser + ':' + $eosPass),
    ($fzHost + ':' + $fzPort + ':' + $fzDb + ':' + $fzUser + ':' + $fzPass)
)
Write-Utf8SansBom -Chemin (Join-Path $DossierPg 'pgpass.conf') -Contenu (($pgpassLignes -join "`n") + "`n")
$eosPass = $null
$fzPass = $null

$polPg = [System.IO.File]::ReadAllText($modelePg, $Utf8) | ConvertFrom-Json
$polPg.psql_chemin = $psqlChemin
$polPg.tls_degrade = (($eosSsl -ceq 'require') -or ($fzSsl -ceq 'require'))
$polPg.dossier_journal = $JournalPg
Write-Utf8SansBom -Chemin (Join-Path $DossierPg 'politique_pg_alpha.json') -Contenu (($polPg | ConvertTo-Json -Depth 10) + "`n")
Write-Host '  Fichiers PostgreSQL Alpha ecrits dans C:\NILS\restreint\alpha\pg\.'

# 4. Configuration n8n Alpha (C:\NILS\restreint\alpha\n8n\).
Write-Host ''
Write-Host '[3/3] Configuration n8n Alpha (aucun secret affiche) :'
$n8nUrl = Read-TexteObligatoire -Invite 'URL de base de l instance n8n dediee (ex. https://nils-engine.example.com)'
$n8nUrl = $n8nUrl.TrimEnd('/')
$n8nCleApi = Read-SecretObligatoire -Invite 'Cle API de l instance n8n dediee (saisie masquee)'
$n8nJetonBanc = Read-SecretObligatoire -Invite 'Jeton du banc webhook Alpha (saisie masquee)'
$hotePartage = Read-TexteObligatoire -Invite 'Hote de l instance n8n partagee a exclure (ex. prod.n8n.example.com)'
$cheminChat = Read-TexteObligatoire -Invite 'Chemin du chat publie (ex. /webhook/<id>/chat)' -Defaut '/webhook/A_COMPLETER_WEBHOOK_CHAT/chat'

$polN8n = [System.IO.File]::ReadAllText($modeleN8n, $Utf8) | ConvertFrom-Json
$polN8n.hote_instance_partagee = $hotePartage
$polN8n.dossier_journal = $JournalN8n
$polN8n.chemin_chat = $cheminChat

$credsFinaux = New-Object System.Collections.ArrayList
foreach ($c in @($polN8n.credentials)) {
    $roleC = [string]$c.role
    if ($roleC -ceq 'acces_chat') {
        $idC = (Read-Host -Prompt ('ID credential n8n [' + $roleC + ' / ' + $c.type + '] (optionnel, laisser vide si n8nUserAuth)')).Trim()
        if ($idC) {
            $c.id = $idC
            [void]$credsFinaux.Add($c)
        }
    } else {
        $idC = Read-TexteObligatoire -Invite ('ID credential n8n [' + $roleC + ' / ' + $c.type + ']')
        $c.id = $idC
        [void]$credsFinaux.Add($c)
    }
}
$polN8n.credentials = @($credsFinaux.ToArray())

Write-Utf8SansBom -Chemin (Join-Path $DossierN8n 'url_base.txt') -Contenu ($n8nUrl + "`n")
Write-Utf8SansBom -Chemin (Join-Path $DossierN8n 'cle_api.txt') -Contenu ($n8nCleApi + "`n")
Write-Utf8SansBom -Chemin (Join-Path $DossierN8n 'jeton_banc.txt') -Contenu ($n8nJetonBanc + "`n")
$n8nCleApi = $null
$n8nJetonBanc = $null
Write-Utf8SansBom -Chemin (Join-Path $DossierN8n 'politique_n8n_alpha.json') -Contenu (($polN8n | ConvertTo-Json -Depth 10) + "`n")
Write-Host '  Fichiers n8n Alpha ecrits dans C:\NILS\restreint\alpha\n8n\.'

Write-Host ''
Write-Host '=== Installation Alpha terminee (aucun secret affiche) ==='
