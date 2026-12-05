<#
.SYNOPSIS
  Tests hors ligne de pg_alpha_commun.ps1 (psql simule, aucune execution SQL reelle, aucun acces a C:\NILS\restreint\).
  Couvre CONTRAT_ALPHA v2 §2.1, §2.1.1 [v2], §6.1 et §6.2. PowerShell 5.1. Fichier ASCII.
#>
$ErrorActionPreference = 'Stop'

$DossierAlpha = Split-Path -Parent $PSScriptRoot
. (Join-Path $DossierAlpha 'pg_alpha_commun.ps1')

$Utf8 = New-Object System.Text.UTF8Encoding($false)
$script:Total = 0
$script:Echecs = 0

function Assert-Vrai {
    param([bool]$Cond, [string]$Nom)
    $script:Total++
    if ($Cond) {
        Write-Host ('[OK] ' + $Nom)
    } else {
        $script:Echecs++
        Write-Host ('[ECHEC] ' + $Nom)
    }
}

function Write-Utf8 {
    param([string]$Chemin, [string]$Contenu)
    [System.IO.File]::WriteAllText($Chemin, $Contenu, $Utf8)
}

function Get-Sha256 {
    param([string]$Chemin)
    return (Get-PgAlphaSha256Octets -Octets ([System.IO.File]::ReadAllBytes($Chemin)))
}

$Racine = Join-Path ([System.IO.Path]::GetTempPath()) ('nils_test_pg_alpha_' + [Guid]::NewGuid().ToString('N'))
$DossierPg = Join-Path $Racine 'pg'
$DossierJournal = Join-Path $Racine 'journaux'
$DossierSql = Join-Path $Racine 'sql'

try {
    [void](New-Item -ItemType Directory -Force -Path $DossierPg)
    [void](New-Item -ItemType Directory -Force -Path $DossierJournal)
    [void](New-Item -ItemType Directory -Force -Path $DossierSql)

    # Fichiers de connexion fictifs.
    $caFictif = Join-Path $DossierPg 'supabase_ca.crt'
    Write-Utf8 -Chemin $caFictif -Contenu "-----BEGIN CERTIFICATE-----`nFICTIF`n-----END CERTIFICATE-----`n"

    $svcTxt = @(
        '[alpha_eos]',
        'host=eos-fictif.supabase.co',
        'port=6543',
        'dbname=postgres',
        'user=nils_deploiement_eos.refeosfictif12345',
        'sslmode=verify-full',
        ('sslrootcert=' + $caFictif),
        '',
        '[alpha_fanzone]',
        'host=fz-fictif.supabase.co',
        'port=6543',
        'dbname=postgres',
        'user=nils_deploiement_fz.reffzfictif67890',
        'sslmode=verify-full',
        ('sslrootcert=' + $caFictif)
    ) -join "`n"
    Write-Utf8 -Chemin (Join-Path $DossierPg 'pg_service.conf') -Contenu ($svcTxt + "`n")

    $passTxt = @(
        'eos-fictif.supabase.co:6543:postgres:nils_deploiement_eos.refeosfictif12345:SecretEosAlpha999!',
        'fz-fictif.supabase.co:6543:postgres:nils_deploiement_fz.reffzfictif67890:SecretFzAlpha888!'
    ) -join "`n"
    Write-Utf8 -Chemin (Join-Path $DossierPg 'pgpass.conf') -Contenu ($passTxt + "`n")

    $polObj = @{
        psql_chemin = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
        services = @{
            EOS = @{ service = 'alpha_eos'; role = 'nils_deploiement_eos' }
            FANZONE = @{ service = 'alpha_fanzone'; role = 'nils_deploiement_fz' }
        }
        delais = @{ statement_timeout_s = 30; lock_timeout_s = 5; idle_in_transaction_s = 30; executer_statement_timeout_s = 120 }
        plafond_sortie = @{ lignes = 500; octets = 65536 }
        tls_degrade = $false
        dossier_journal = $DossierJournal
    }
    Write-Utf8 -Chemin (Join-Path $DossierPg 'politique_pg_alpha.json') -Contenu ($polObj | ConvertTo-Json -Depth 10)

    # Lecture du vrai fichier requetes_nommees_fanzone.json comme fixture simulee.
    $reqNommeesTxt = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'requetes_nommees_fanzone.json'), $Utf8)
    $reqNommeesRef = { return $reqNommeesTxt }

    # Executeur psql simule qui enregistre le dernier stdin envoye.
    $script:DernierReq = $null
    $script:ProchainRetour = @{ Code = 0; Out = 'NILS_PG_ALPHA_VERIFIER_OK'; Err = ''; Timeout = $false }
    $execSimule = {
        param($Req)
        if ($Req.Mode -eq 'version') {
            return @{ Code = 0; Out = 'psql (PostgreSQL) 17.2'; Err = ''; Timeout = $false }
        }
        $script:DernierReq = $Req
        return $script:ProchainRetour
    }

    # ---------------------------------------------------------------- 1. Syntaxe des scripts livres
    foreach ($nomScript in @('pg_alpha.ps1', 'pg_alpha_commun.ps1', 'installer_alpha.ps1')) {
        $errs = $null
        $null = [System.Management.Automation.Language.Parser]::ParseFile((Join-Path $DossierAlpha $nomScript), [ref]$null, [ref]$errs)
        Assert-Vrai ($errs.Count -eq 0) ('Syntaxe PowerShell valide : ' + $nomScript)
    }

    # ---------------------------------------------------------------- 2. Verifier nominal EOS et FANZONE + gardes G1-G4
    $script:ProchainRetour = @{ Code = 0; Out = 'NILS_PG_ALPHA_VERIFIER_OK'; Err = ''; Timeout = $false }
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    $stdinEos = $Utf8.GetString($script:DernierReq.Stdin)
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1) 'verifier EOS : succes (code 0, 1 requete)'
    Assert-Vrai ($stdinEos.Contains('BEGIN READ ONLY;') -and $stdinEos.TrimEnd().EndsWith('ROLLBACK;')) 'verifier EOS : transaction READ ONLY annulee'
    Assert-Vrai ($stdinEos.Contains("nspname = 'engine'") -and -not $stdinEos.Contains('_http_response')) 'verifier EOS : garde engine sans tolerance net'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation verifier -Cible FANZONE -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    $stdinFz = $Utf8.GetString($script:DernierReq.Stdin)
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1) 'verifier FANZONE par QUALYS : succes'
    Assert-Vrai ($stdinFz.Contains("nspname = 'nils_consultation'") -and $stdinFz.Contains('_http_response') -and $stdinFz.Contains('http_request_queue') -and $stdinFz.Contains('comptes_alpha')) 'verifier FANZONE : garde nils_consultation + tolerance net._http_response/http_request_queue + comptes_alpha'

    # Refus gardes G1 a G4
    foreach ($g in @('G1', 'G2', 'G3', 'G4')) {
        $script:ProchainRetour = @{ Code = 1; Out = ''; Err = ('ERROR:  NILS_GARDE_' + $g + ' : echec simule'); Timeout = $false }
        $r = Invoke-PgAlpha -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $DossierPg -Executeur $execSimule
        Assert-Vrai ($r.Code -eq 2 -and $r.Texte.Contains('REFUS ' + $g)) ('Refus garde ' + $g + ' -> code 2')
    }

    # Sentinelle enveloppe rompue
    $script:ProchainRetour = @{ Code = 1; Out = ''; Err = 'ERROR:  NILS_ENVELOPPE_ROMPUE'; Timeout = $false }
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Texte.Contains('REFUS ENVELOPPE')) 'Sentinelle NILS_ENVELOPPE_ROMPUE -> code 2'

    $script:ProchainRetour = @{ Code = 0; Out = 'ok'; Err = ''; Timeout = $false }

    # ---------------------------------------------------------------- 3. Cible invalide, QUALYS en ecriture
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation verifier -Cible AUTRE -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'Autre cible (AUTRE) -> refus P1, 0 SQL'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation ajuster -Cible EOS -Requete "UPDATE engine.parametres SET valeur = '30'" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'QUALYS en ajuster -> refus P5, 0 SQL'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation executer -Cible EOS -Fichier (Join-Path $DossierSql 'x.sql') -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'QUALYS en executer -> refus P5, 0 SQL'

    # ---------------------------------------------------------------- 4. lire : EOS SQL libre vs FANZONE requetes nommees uniquement
    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible EOS -Requete 'SELECT * FROM engine.tarifs_modeles;' -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1) 'lire EOS SQL libre -> admis'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible EOS -Requete 'SELECT net.http_post();' -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'lire EOS avec net. -> refus P10'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible EOS -Requete "SELECT current_setting('request.jwt.claims');" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'lire EOS avec request.jwt -> refus P10'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible EOS -Requete "SELECT set_config('a','b',true);" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'lire EOS avec set_config -> refus P10'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible FANZONE -Requete 'SELECT 1;' -ModeTest -RacineTest $DossierPg -Executeur $execSimule -RequetesNommeesRef $reqNommeesRef
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'lire FANZONE SQL libre -> refus P5'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible FANZONE -Nom comptes_actifs -ModeTest -RacineTest $DossierPg -Executeur $execSimule -RequetesNommeesRef $reqNommeesRef
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1) 'lire FANZONE requete nommee comptes_actifs -> admis'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible FANZONE -Nom controle_c -ModeTest -RacineTest $DossierPg -Executeur $execSimule -RequetesNommeesRef $reqNommeesRef
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1) 'lire FANZONE requete nommee controle_c (regex \m..\s+..) -> admis'

    $r = Invoke-PgAlpha -Agent QUALYS -Operation lire -Cible FANZONE -Nom inexistante -ModeTest -RacineTest $DossierPg -Executeur $execSimule -RequetesNommeesRef $reqNommeesRef
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'lire FANZONE requete nommee inconnue -> refus P11'

    # ---------------------------------------------------------------- 5. ajuster : EOS engine seul, refuse sur FANZONE
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible FANZONE -Requete "UPDATE nils_consultation.comptes_alpha SET actif = false" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'ajuster sur FANZONE -> refus P5'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "UPDATE engine.parametres SET valeur = '30' WHERE cle = 'purge_jours'" -Essai -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    $stdinAj = $Utf8.GetString($script:DernierReq.Stdin)
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1 -and $stdinAj.TrimEnd().EndsWith('ROLLBACK;')) 'ajuster EOS DML engine avec -Essai -> admis (ROLLBACK)'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "INSERT INTO engine.tarifs_modeles (modele, prix) VALUES ('gpt-4o-mini', 0.15) ON CONFLICT DO NOTHING" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1) 'ajuster EOS INSERT engine ON CONFLICT DO NOTHING -> admis'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "UPDATE public.joueurs SET nom = 'x'" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'ajuster EOS hors engine (public.joueurs) -> refus P13'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "DELETE FROM parametres WHERE cle = 'x'" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'ajuster EOS table non qualifiee -> refus P13'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "INSERT INTO engine.t SELECT * FROM auth.users" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'ajuster EOS FROM hors engine (auth.users) -> refus P13'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "UPDATE engine.t SET v = set_config('a','b',true)" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'ajuster EOS avec set_config -> refus P10'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation ajuster -Cible EOS -Requete "UPDATE engine.t SET v = 'request.jwt.claims'" -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) 'ajuster EOS avec request.jwt -> refus P10'

    # ---------------------------------------------------------------- 6. executer & levee [v2] §2.1.1 (porte)
    $sqlPorteMig = @'
CREATE OR REPLACE FUNCTION nils_consultation.consulter(p_compte uuid, p_action text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $fn$
BEGIN
  PERFORM pg_catalog.set_config('transaction_read_only', 'on', true);
  PERFORM pg_catalog.set_config('request.jwt.claims', '{}', true);
  RETURN jsonb_build_object('ok', true);
END;
$fn$;

CREATE OR REPLACE FUNCTION nils_consultation._appeler(p_nom text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $fn$
BEGIN
  PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
  RETURN jsonb_build_object('ok', true);
END;
$fn$;
'@
    $sqlPorteRet = @'
CREATE OR REPLACE FUNCTION nils_consultation.consulter(p_compte uuid, p_action text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $fn$
BEGIN
  PERFORM pg_catalog.set_config('transaction_read_only', 'on', true);
  RETURN jsonb_build_object('ok', true);
END;
$fn$;
'@
    $fPorteMig = Join-Path $DossierSql 'porte_mig.sql'
    $fPorteRet = Join-Path $DossierSql 'porte_ret.sql'
    $fPorteMod = Join-Path $DossierSql 'porte_mod.sql'
    $fPorteBadInstr = Join-Path $DossierSql 'porte_bad_instr.sql'
    $fPorteNet = Join-Path $DossierSql 'porte_net.sql'
    $fPorteCommit = Join-Path $DossierSql 'porte_commit.sql'
    $fPorteSetRole = Join-Path $DossierSql 'porte_set_role.sql'
    $fPorteP9 = Join-Path $DossierSql 'porte_p9.sql'
    $fPorteTopBegin = Join-Path $DossierSql 'porte_top_begin.sql'

    Write-Utf8 -Chemin $fPorteMig -Contenu $sqlPorteMig
    Write-Utf8 -Chemin $fPorteRet -Contenu $sqlPorteRet
    Write-Utf8 -Chemin $fPorteMod -Contenu ($sqlPorteMig + "`n-- modifie")
    Write-Utf8 -Chemin $fPorteBadInstr -Contenu ($sqlPorteRet + "`nSELECT set_config('a','b',true);`n")
    Write-Utf8 -Chemin $fPorteNet -Contenu ($sqlPorteRet.Replace("jsonb_build_object('ok', true)", "net.http_post()"))
    Write-Utf8 -Chemin $fPorteCommit -Contenu ($sqlPorteRet.Replace("RETURN jsonb_build_object('ok', true);", "COMMIT; RETURN jsonb_build_object('ok', true);"))
    Write-Utf8 -Chemin $fPorteSetRole -Contenu ($sqlPorteRet.Replace("RETURN jsonb_build_object('ok', true);", "SET ROLE postgres; RETURN jsonb_build_object('ok', true);"))
    Write-Utf8 -Chemin $fPorteP9 -Contenu ($sqlPorteRet + "`n\dt`n")
    Write-Utf8 -Chemin $fPorteTopBegin -Contenu ("BEGIN;`n" + $sqlPorteRet)

    $shaMig = Get-Sha256 $fPorteMig
    $shaRet = Get-Sha256 $fPorteRet
    $shaBadInstr = Get-Sha256 $fPorteBadInstr
    $shaNet = Get-Sha256 $fPorteNet
    $shaCommit = Get-Sha256 $fPorteCommit
    $shaSetRole = Get-Sha256 $fPorteSetRole
    $shaP9 = Get-Sha256 $fPorteP9
    $shaTopBegin = Get-Sha256 $fPorteTopBegin

    # 6a. Fichier porte conforme (migration + retour marques) -> ADMIS, texte envoye inchange
    $listeOk = @{
        version = 1
        fichiers = @(
            @{ sha256 = $shaMig; nom = 'porte_mig.sql'; cible = 'FANZONE'; type = 'migration'; retour_sha256 = $shaRet; porte = $true },
            @{ sha256 = $shaRet; nom = 'porte_ret.sql'; cible = 'FANZONE'; type = 'retour'; porte = $true }
        )
    } | ConvertTo-Json -Depth 10

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $fPorteMig -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listeOk }
    $stdinPorte = $Utf8.GetString($script:DernierReq.Stdin)
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1 -and $stdinPorte.Contains($sqlPorteMig)) '[v2] fichier porte conforme (migration) -> admis, texte envoye inchange'

    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $fPorteRet -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listeOk }
    $stdinPorteR = $Utf8.GetString($script:DernierReq.Stdin)
    Assert-Vrai ($r.Code -eq 0 -and $r.Requetes -eq 1 -and $stdinPorteR.Contains($sqlPorteRet)) '[v2] fichier porte conforme (retour) -> admis, texte envoye inchange'

    # 6b. Copie modifiee du fichier porte (sha absent de la liste) -> refus P11
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $fPorteMod -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listeOk }
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) '[v2] copie modifiee du fichier porte -> refus P11'

    # 6c. Fichier porte SANS marque porte=true -> refus P10 (set_config / request.jwt)
    $listeSansMarque = @{
        version = 1
        fichiers = @(
            @{ sha256 = $shaMig; nom = 'porte_mig.sql'; cible = 'FANZONE'; type = 'migration'; retour_sha256 = $shaRet },
            @{ sha256 = $shaRet; nom = 'porte_ret.sql'; cible = 'FANZONE'; type = 'retour' }
        )
    } | ConvertTo-Json -Depth 10
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $fPorteMig -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listeSansMarque }
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) '[v2] fichier avec set_config/request.jwt sans marque porte -> refus P10'

    # 6d. Marque porte sur EOS -> liste invalide (refus P11)
    $listePorteEos = @{
        version = 1
        fichiers = @(
            @{ sha256 = $shaRet; nom = 'porte_ret.sql'; cible = 'EOS'; type = 'retour'; porte = $true }
        )
    } | ConvertTo-Json -Depth 10
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible EOS -Fichier $fPorteRet -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listePorteEos }
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) '[v2] marque porte sur EOS -> refus P11'

    # 6e. Marque porte sur type=controle -> liste invalide (refus P11)
    $listePorteControle = @{
        version = 1
        fichiers = @(
            @{ sha256 = $shaRet; nom = 'porte_ret.sql'; cible = 'FANZONE'; type = 'controle'; porte = $true }
        )
    } | ConvertTo-Json -Depth 10
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $fPorteRet -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listePorteControle }
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) '[v2] marque porte sur type controle -> refus P11'

    # 6f. Migration porte dont le retour n est pas marque porte -> refus P11
    $listeRetSansMarque = @{
        version = 1
        fichiers = @(
            @{ sha256 = $shaMig; nom = 'porte_mig.sql'; cible = 'FANZONE'; type = 'migration'; retour_sha256 = $shaRet; porte = $true },
            @{ sha256 = $shaRet; nom = 'porte_ret.sql'; cible = 'FANZONE'; type = 'retour'; porte = $false }
        )
    } | ConvertTo-Json -Depth 10
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $fPorteMig -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listeRetSansMarque }
    Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) '[v2] migration porte avec retour non marque -> refus P11'

    # 6g. Fichier porte marque avec instruction non autorisee / net. / COMMIT / SET ROLE / P9 / BEGIN niveau sup
    foreach ($cas in @(
        @{ Nom = 'instruction SELECT set_config dans fichier porte'; F = $fPorteBadInstr; Sha = $shaBadInstr },
        @{ Nom = 'net. dans fichier porte'; F = $fPorteNet; Sha = $shaNet },
        @{ Nom = 'COMMIT dans fichier porte'; F = $fPorteCommit; Sha = $shaCommit },
        @{ Nom = 'SET ROLE dans fichier porte'; F = $fPorteSetRole; Sha = $shaSetRole },
        @{ Nom = 'P9 (\) dans fichier porte'; F = $fPorteP9; Sha = $shaP9 },
        @{ Nom = 'BEGIN au niveau superieur dans fichier porte'; F = $fPorteTopBegin; Sha = $shaTopBegin }
    )) {
        $listeCas = @{
            version = 1
            fichiers = @(
                @{ sha256 = $cas.Sha; nom = 'cas.sql'; cible = 'FANZONE'; type = 'retour'; porte = $true }
            )
        } | ConvertTo-Json -Depth 10
        $r = Invoke-PgAlpha -Agent POSEIDON -Operation executer -Cible FANZONE -Fichier $cas.F -ModeTest -RacineTest $DossierPg -Executeur $execSimule -AutorisesRef { return $listeCas }
        Assert-Vrai ($r.Code -eq 2 -and $r.Requetes -eq 0) ('[v2] ' + $cas.Nom + ' -> refus, 0 SQL')
    }

    # ---------------------------------------------------------------- 7. Expurgation et verrou exclusif
    $script:ProchainRetour = @{ Code = 0; Out = 'NILS_PG_ALPHA_VERIFIER_OK eos-fictif.supabase.co SecretEosAlpha999! 10.20.30.40'; Err = ''; Timeout = $false }
    $r = Invoke-PgAlpha -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $DossierPg -Executeur $execSimule
    Assert-Vrai ($r.Code -eq 0 -and -not $r.Texte.Contains('eos-fictif.supabase.co') -and -not $r.Texte.Contains('SecretEosAlpha999!') -and -not $r.Texte.Contains('10.20.30.40')) 'Expurgation sortie : hote, mot de passe et IPv4 masques'

    $journalTxt = [System.IO.File]::ReadAllText((Join-Path $DossierJournal 'pg_alpha_journal.jsonl'), $Utf8)
    Assert-Vrai (-not $journalTxt.Contains('SecretEosAlpha999!') -and -not $journalTxt.Contains('eos-fictif.supabase.co')) 'Expurgation journal : aucun secret ecrit'

    # Verrou exclusif
    $v = Lock-PgAlpha -Dossier $DossierJournal
    try {
        $r = Invoke-PgAlpha -Agent POSEIDON -Operation verifier -Cible EOS -ModeTest -RacineTest $DossierPg -Executeur $execSimule
        Assert-Vrai ($r.Code -eq 2 -and $r.Texte.Contains('REFUS P17')) 'Verrou exclusif actif -> refus P17'
    } finally {
        Unlock-PgAlpha -Verrou $v
    }

} finally {
    if (Test-Path -LiteralPath $Racine) {
        Remove-Item -LiteralPath $Racine -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host ''
Write-Host ('Resume tests_hors_ligne_pg_alpha : ' + ($script:Total - $script:Echecs) + '/' + $script:Total + ' reussis.')
if ($script:Echecs -gt 0) { exit 1 }
exit 0
