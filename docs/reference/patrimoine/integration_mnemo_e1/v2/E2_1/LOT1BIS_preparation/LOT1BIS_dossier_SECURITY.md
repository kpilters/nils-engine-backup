# Lot 1 bis — préparation (28/11/2026) — NON APPLIQUÉ

**Objet** : faire passer `mnemo_v_tours` de 40 à 0 tour archivé (R2 : ids 41–56, R2G : 73–88, FICHE-CORE : 9000001–9000008). Après ce lot la vue ne montre plus que SYNTH-E2 et les tours réels.
**Préservation** : aucune donnée n'est touchée ; seules des lignes de la vue disparaissent. Preuves R2/R2G/CORE intactes (tours, carnets, journaux, registre, qualifications). Conséquence assumée (condition SECURITY) : le pilote v2.3 ne trouvera plus de tour, R2/R2G ne sont plus rejouables en base (confirmé par Kris le 27/11) ; rejouables dans le banc sans base.
**Définition** : lot 1 inchangé (même ordre de colonnes) + huit critères `COALESCE`-protégés : plages d'id 41–88 et 9000001–9000099 ; membre `^synth-mem-r2`, `^synth-core-mem-` ; fiche `^synth-fiche-`, `^fiche-core-` ; session `^synth-mem-r2`, `^synth-core-mem-`.
**Contrôle fait à blanc (lecture seule, 28/11)** : les nouveaux critères appliqués à la requête de la vue donnent **0** (avant : 40). Trois tours-types SYNTH-E2 (`SYNTH-E2-A` / UUID `e2a1…` / session `s-e2-a-f1-s2`, `SYNTH-E2-D` fiche `e2d1…0002`, `_compte` en session `-s2`) restent **3/3 visibles**. 57 tours, séquence 88 inchangés.
**Fichiers** : `LOT1BIS_correctif_APPLIQUER_apres_GO.sql`, `LOT1BIS_retour_arriere.sql` (= définition du lot 1 appliquée), `LOT1BIS_preuves_LECTURE_SEULE.sql`, `LOT1BIS_ids_avant.txt` (40 ids), `LOT1BIS_ids_apres_attendus.txt` (vide), `SHA256_LOT1BIS.txt`.
**État attendu après** : 0 tour (puis N tours SYNTH-E2 une fois insérés) ; R2 = R2G = CORE = 0 ; E1-13 v2 : dix indicateurs inchangés ; ACL et propriétaire de la vue inchangés.
**Réserves** : (1) marge de séquence : la ceinture 41–88 est exacte à 88 (prochain id 89) ; tout id manuel dans les plages exclues est invisible ; (2) l'exclusion par préfixe `^synth-mem-r2` couvre aussi tout futur compte portant ce préfixe : le nommage SYNTH-E2 n'est pas concerné ; (3) un jeu de test inséré sous un nom E2 ne doit utiliser ni ces plages ni ces motifs (le pilote v2.4 le contrôle).
**Dépendances (corrigé 28/11, verdict SECURITY §3.3)** : AUCUNE fixture SYNTH-E2 persistante avant le lot 1 bis (sinon la preuve 40 → 0 est perdue). Séquence : essai annulé (fait le 28/11 : 40 → 0 → 40) → application sur GO distinct → preuve 0 ligne sous postgres, mnemo_lecture, mnemo_ecriture ET sous le vrai login mnemo_nuit (W3) → E1-13 → seulement ensuite dépôt des fixtures. Application d'ordre 2a → 2b → 2d → 1 bis.
**Attendu « après » corrigé** : n = 0 et md5(string_agg) = NULL (et non le md5 de la chaîne vide). Empreinte de définition de vue à ajouter à la base E1-13 : avant 1c418b26b143fb0274bcb433ec1085fb ; après e03d5763bb581ce10d84f3319dbfef63.

---
## Complément du 28/11/2026 — séquencement fixtures / vue (preuve 40 → 0 conservée)
Problème : si des tours SYNTH-E2 sont insérés de façon persistante **avant** le lot 1 bis, la vue passerait à 40 + N et la preuve « 40 → 0 » serait perdue.
Séquence retenue :
1. **Avant tout insert persistant de tour SYNTH-E2** : application du lot 1 bis (GO distinct, après ratification du pilote) puis preuve lecture seule : vue = **0 ligne** (md5 de l'ensemble vide), sous `mnemo_lecture`, `mnemo_ecriture` et, par le détenteur, `mnemo_nuit`. La preuve 40 → 0 est alors complète : avant = 40 (`28b9f1eca875db86f8a3c26d876c6c7e`), après = 0.
2. **Ensuite seulement** : insertion persistante des fixtures SYNTH-E2 (GO distinct de Kris) ; la vue montre alors exactement les tours E2 insérés (aucun critère de 1 bis ne les exclut : ids hors 41–88 et 9000001–99, membres `SYNTH-E2-*`).
3. Si des tours E2 devaient exister avant 1 bis : preuve 40 → 0 refaite **en transaction annulée** (appliquer 1 bis, compter les ids ≤ 88 / 9000001–99 = 0, rollback) ; les E2 restent visibles.
Les essais annulés de 2b/2d (ids 9200001+, membre `SYNTH-E2-T`) ne persistent rien : sans effet sur la vue ni sur cette séquence.
Compatibilité sessions : `s-e2-<lettre>-<fiche>[-s<j>]` avec j ≥ 2 (dont s10–s19) : aucune session E2 ne correspond aux motifs d'exclusion. Application : CORE, sur GO de Kris, après ratification SECURITY **et** du pilote corrigé ; non appliqué.
