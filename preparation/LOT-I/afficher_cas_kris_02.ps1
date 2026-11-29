# afficher_cas_kris_02.ps1 - ALP-KRIS-02-OUTIL
# Affichage en lecture seule de lignes signalees dans les copies de quarantaine.
# Aucune ecriture, aucune suppression, aucun reseau.
# Usage : powershell -ExecutionPolicy Bypass -File afficher_cas_kris_02.ps1 [-Base <dossier>]
param([string]$Base = 'C:\NILS\quarantaine\LOT-I')

$NAISS = 'naissance|n[\u00e9e]e? le'
$E22 = 'v2/E2_2/ESSAIS_PREPARES_28-11/'
# id ; lot ; chemin ; lignes ; motif
$cas = @(
 @('S1','I1-A','v2/E2_0/REPONSE_FANZONE_E2-0_contrat_identite_Fanzone_vers_EOS_2026-11-27.md','32,44,92',''),
 @('S2','I1-A','v2/E2_1/LOT1_final/LOT1_preuves_LECTURE_SEULE.sql','21',''),
 @('S3','I1-A','v2/E2_2/LOT2a_C9/LOT2a_DOSSIER_QUALIFICATION_SECURITY.md','25',''),
 @('S4','I1-A','v2/E2_2/ESSAIS_2026-11-28/ESSAI_2a_resultat.md','5',''),
 @('S5','I1-A','v2/E2_2/C4_C5/C4_synthese_appelants_et_non_resolus_28-11.md','21',''),
 @('P1','I3','00_CONTRATS_COMMUNS/GOUVERNANCE_IDENTITES_P1_v1_1.md','3,36,69','@'),
 @('P2','I1-A','v2/E2_2/P2A_28-11/appelant_p2a_sdk.js','12',$NAISS),
 @('P3','I1-A','v2/E2_2/P2A_28-11/codes_noeuds_p2a.json','1',$NAISS),
 @('P4','I1-A','v2/E2_2/P2A_28-11/plan_87_tours.json','1',$NAISS),
 @('P5','I1-MEM','pilote_v2_4/E2P_01_commandes_W3.md','118','@'),
 @('G1','I1-A','M1_01_lecture_carnet_conducteur_PROPOSITION_NON_EXECUTEE.sql','2',''),
 @('G2','I1-A','M1_02_controle_isolation_E1-03_LECTURE_SEULE_NON_EXECUTE.sql','3',''),
 @('G3','I1-A','PIECES_E1_M1_M2_LISEZMOI_CORE_2026-11-27.md','2,34,36',''),
 @('G4','I1-A','v2/DIFF_M1_02_v1_v2.txt','7',''),
 @('G5','I1-A',($E22 + '00_RELEVE_COMMUN_avant_apres_LECTURE_SEULE.sql'),'26',''),
 @('G6','I1-A',($E22 + 'DOSSIERS_ESSAIS_ANNULES_28-11.md'),'50',''),
 @('G7','I1-A',($E22 + 'DOSSIERS_ESSAIS_ANNULES_28-11_r2.md'),'50',''),
 @('G8','I1-A',($E22 + 'DOSSIERS_ESSAIS_ANNULES_28-11_r3.md'),'52',''),
 @('G9','I1-A',($E22 + 'DOSSIERS_ESSAIS_ANNULES_28-11_r4.md'),'54',''),
 @('G10','I1-A','v2/M1_01_lecture_carnet_conducteur_v2_PROPOSITION_NON_EXECUTEE.sql','2',''),
 @('G11','I1-A','v2/M1_02_controle_isolation_E1-03_v2_LECTURE_SEULE_NON_EXECUTE.sql','3',''),
 @('G12','I1-A','v2/installation_M1_01_v2/BLOC_TRANSPORT_M1_01_v2_reference.sql','4',''),
 @('G13','I1-A','v2/installation_M1_01_v2/M1_01_lecture_carnet_conducteur_v2_EXECUTION_v_test_false.sql','2',''),
 @('G14','I1-MEM','C4_C5_finalisation/Scan_C4_w3_v3_cible.ps1','320',''),
 @('G15','I1-MEM','pilote_v2_4/E2P_01_commandes_W3.md','19,20,108',''),
 @('G16','I1-MEM','pilote_v2_4/pilote_v2_4/diff_verificateur_r2v34_v24.diff','6',''),
 @('G17','I1-MEM','pilote_v2_4/pilote_v2_4/verifier_connexion_mnemo_e2.py','18,53','')
)

foreach ($c in $cas) {
    $id = $c[0]; $lot = $c[1]; $chemin = $c[2]; $motif = $c[4]
    $full = Join-Path (Join-Path $Base $lot) ($chemin -replace '/', '\')
    $lines = $null
    if (Test-Path -LiteralPath $full -PathType Leaf) {
        try { $lines = @(Get-Content -LiteralPath $full -Encoding UTF8) } catch { $lines = $null }
    }
    foreach ($n in ($c[3] -split ',')) {
        $num = [int]$n
        Write-Output ('{0} | {1} | {2}:{3}' -f $id, $lot, $chemin, $num)
        if ($null -eq $lines -or $num -lt 1 -or $num -gt $lines.Count) {
            Write-Output 'INTROUVABLE'
        } else {
            $l = [string]$lines[$num - 1]
            if ($motif -ne '') {
                $m = [regex]::Match($l, $motif, 'IgnoreCase')
                if ($m.Success) {
                    $s = [Math]::Max(0, $m.Index - 100)
                    $len = [Math]::Min(200, $l.Length - $s)
                    $l = $l.Substring($s, $len)
                } elseif ($l.Length -gt 300) { $l = $l.Substring(0, 300) }
            } elseif ($l.Length -gt 300) { $l = $l.Substring(0, 300) }
            Write-Output $l
        }
        Write-Output ''
    }
}
Write-Output 'Format de reponse : <id> ; FP | VR | DP   (une ligne par cas, ex. S1 ; FP)'
