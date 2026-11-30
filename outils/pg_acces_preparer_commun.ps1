# pg_acces_preparer_commun.ps1 -- fonctions de pg_acces_preparer.ps1 (NILS ENGINE, mission PG-ACCES, contrat SEC-NE-27 P18).
# A charger APRES pg_acces_commun.ps1 (constantes de chemin). PowerShell 5.1. Fichier ASCII. Aucun effet de bord a l'import.
#
# Script lance par Kris seul. Le mot de passe en clair ne quitte jamais le W3 : il est ecrit dans pgpass.conf (dossier de connexion) et seul son
# verificateur SCRAM-SHA-256 (PBKDF2-SHA256, 4096 iterations, sel de 16 octets) est place dans le presse-papiers. Rien de secret n'est affiche.

function ConvertTo-PgBase64Url {
    param([byte[]]$Octets)
    return ([Convert]::ToBase64String($Octets).TrimEnd('=').Replace('+', '-').Replace('/', '_'))
}

function New-PgMotDePasse {
    # 32 octets d'un generateur cryptographique, en base64url (43 caracteres).
    $b = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($b) } finally { $rng.Dispose() }
    return (ConvertTo-PgBase64Url -Octets $b)
}

function New-PgSel {
    $b = New-Object byte[] 16
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($b) } finally { $rng.Dispose() }
    return , $b
}

function Get-PgHmacSha256 {
    param([byte[]]$Cle, [byte[]]$Donnees)
    $h = New-Object System.Security.Cryptography.HMACSHA256 -ArgumentList (, $Cle)
    try { return , $h.ComputeHash($Donnees) } finally { $h.Dispose() }
}

function Get-PgPbkdf2Sha256 {
    # PBKDF2-HMAC-SHA256, une seule sortie de 32 octets (RFC 8018 ; Hi() de la RFC 5802).
    param([byte[]]$Mot, [byte[]]$Sel, [int]$Iterations)
    $h = New-Object System.Security.Cryptography.HMACSHA256 -ArgumentList (, $Mot)
    try {
        $s1 = New-Object byte[] ($Sel.Length + 4)
        [System.Buffer]::BlockCopy($Sel, 0, $s1, 0, $Sel.Length)
        $s1[$Sel.Length + 3] = 1
        $u = $h.ComputeHash($s1)
        $res = New-Object byte[] 32
        [System.Buffer]::BlockCopy($u, 0, $res, 0, 32)
        for ($i = 1; $i -lt $Iterations; $i++) {
            $u = $h.ComputeHash($u)
            for ($j = 0; $j -lt 32; $j++) { $res[$j] = [byte]($res[$j] -bxor $u[$j]) }
        }
        return , $res
    } finally { $h.Dispose() }
}

function Get-PgScramVerifier {
    # Rend @{ Verificateur ; StoredKey ; ServerKey } : SCRAM-SHA-256$<iterations>:<sel>$<StoredKey>:<ServerKey> (base64 standard), format de PostgreSQL.
    param([string]$Mot, [byte[]]$Sel, [int]$Iterations = 4096)
    $motOctets = $script:Utf8.GetBytes($Mot)
    $sale = Get-PgPbkdf2Sha256 -Mot $motOctets -Sel $Sel -Iterations $Iterations
    $clientKey = Get-PgHmacSha256 -Cle $sale -Donnees ($script:Utf8.GetBytes('Client Key'))
    $serverKey = Get-PgHmacSha256 -Cle $sale -Donnees ($script:Utf8.GetBytes('Server Key'))
    $sha = [System.Security.Cryptography.SHA256]::Create()
    try { $stored = $sha.ComputeHash($clientKey) } finally { $sha.Dispose() }
    $v = 'SCRAM-SHA-256$' + $Iterations + ':' + [Convert]::ToBase64String($Sel) + '$' + [Convert]::ToBase64String($stored) + ':' + [Convert]::ToBase64String($serverKey)
    return @{ Verificateur = $v; StoredKey = $stored; ServerKey = $serverKey }
}

function Read-PgPreparerEntree {
    param([scriptblock]$Lire, [string]$Invite, [string]$Motif, [string]$Defaut)
    $v = [string](& $Lire $Invite)
    if (-not $v.Trim() -and $Defaut) { $v = $Defaut }
    $v = $v.Trim()
    if ($v -cnotmatch $Motif) { Stop-PgRefus 'P18' ('valeur invalide pour : ' + $Invite) }
    return $v
}

function Invoke-PgPreparer {
    # Interactif (Kris). -Lire, -Presse, -Attendre : remplacables en test. -Racine n'est admis qu'en -ModeTest (hors dossier restreint et hors depot).
    # Rend @{ Code ; Texte }. Le texte ne contient jamais de mot de passe, de verificateur, d'hote ni de reference.
    param([switch]$ModeTest, [string]$Racine, [scriptblock]$Lire, [scriptblock]$Presse, [scriptblock]$Attendre)
    $sortie = New-Object System.Collections.ArrayList
    $code = 0
    try {
        $dossier = Resolve-PgRacine -RacineTest $Racine -ModeTest:$ModeTest
        if ($null -eq $Lire) { $Lire = { param($p) Read-Host $p } }
        if ($null -eq $Presse) { $Presse = { param($t) Set-Clipboard -Value $t } }
        if ($null -eq $Attendre) { $Attendre = { param($p) [void](Read-Host $p) } }
        if (-not (Test-Path -LiteralPath $dossier)) { [void](New-Item -ItemType Directory -Force -Path $dossier) }
        $fSvc = Join-Path $dossier $script:NomFichierService
        $fPw = Join-Path $dossier $script:NomFichierPgpass
        if ((Test-Path -LiteralPath $fSvc) -or (Test-Path -LiteralPath $fPw)) {
            $rep = [string](& $Lire 'Des fichiers de connexion existent deja. Les remplacer (O/N) ?')
            if ($rep.Trim() -cne 'O') { [void]$sortie.Add('Abandon : rien n a ete modifie.'); return @{ Code = 0; Texte = ($sortie -join "`n") } }
        }
        $ca = Join-Path $dossier $script:NomFichierCa
        $projets = @()
        foreach ($c in $script:Cibles) {
            $h = Read-PgPreparerEntree -Lire $Lire -Invite ('Projet ' + $c + ' : hote du pooler (mode session)') -Motif '^[A-Za-z0-9.-]{3,253}$'
            $p = Read-PgPreparerEntree -Lire $Lire -Invite ('Projet ' + $c + ' : port (5432 par defaut)') -Motif '^[0-9]{1,5}$' -Defaut '5432'
            $r = Read-PgPreparerEntree -Lire $Lire -Invite ('Projet ' + $c + ' : reference du projet') -Motif '^[a-z0-9]{8,40}$'
            $projets += , @{ Cible = $c; Hote = $h; Port = $p; Ref = $r }
        }
        $svc = New-Object System.Text.StringBuilder
        $pw = New-Object System.Text.StringBuilder
        $instructions = @{}
        foreach ($pj in $projets) {
            $lignes = @()
            foreach ($typeRole in @('lecture', 'ecriture')) {
                $role = $script:NomsRoles[$typeRole]
                $nomSvc = $pj.Cible.ToLower() + '_' + $typeRole
                $user = $role + '.' + $pj.Ref
                $mot = New-PgMotDePasse
                $sel = New-PgSel
                $v = Get-PgScramVerifier -Mot $mot -Sel $sel -Iterations 4096
                [void]$svc.Append('[' + $nomSvc + "]`nhost=" + $pj.Hote + "`nport=" + $pj.Port + "`ndbname=postgres`nuser=" + $user + "`nsslmode=verify-full`nsslrootcert=" + $ca + "`n`n")
                [void]$pw.Append($pj.Hote + ':' + $pj.Port + ':postgres:' + $user + ':' + $mot + "`n")
                $lignes += ("ALTER ROLE " + $role + " PASSWORD '" + $v.Verificateur + "';")
                $mot = $null
            }
            $instructions[$pj.Cible] = ($lignes -join "`n")
        }
        [System.IO.File]::WriteAllText($fSvc, $svc.ToString().Replace("`r", ''), $script:Utf8)
        [System.IO.File]::WriteAllText($fPw, $pw.ToString().Replace("`r", ''), $script:Utf8)
        [void]$sortie.Add('Fichiers ecrits : ' + $script:NomFichierService + ' et ' + $script:NomFichierPgpass + ' (4 services). Aucun secret affiche.')
        [void]$sortie.Add('Le certificat ' + $script:NomFichierCa + ' doit etre copie dans le meme dossier (etape G1 de la fiche).')
        foreach ($c in $script:Cibles) {
            & $Presse $instructions[$c]
            [void]$sortie.Add('Projet ' + $c + ' : les 2 instructions ALTER ROLE sont dans le presse-papiers. Collez-les dans l editeur SQL du projet de RECETTE ' + $c + ' et executez-les.')
            & $Attendre ('Appuyez sur Entree quand c est fait pour ' + $c + ' (le presse-papiers sera vide)')
            & $Presse ' '
        }
        [void]$sortie.Add('Presse-papiers vide. Faites aussi Win+V, Effacer tout (etape C1).')
    } catch {
        $ex = $_.Exception
        if ($ex.Data['pg_type'] -eq 'refus') { $code = 2; [void]$sortie.Add('REFUS ' + [string]$ex.Data['pg_code'] + ' : ' + [string]$ex.Data['pg_msg']) }
        else { $code = 1; [void]$sortie.Add('ERREUR : ' + $ex.GetType().Name) }
    }
    return @{ Code = $code; Texte = ($sortie -join "`n") }
}
