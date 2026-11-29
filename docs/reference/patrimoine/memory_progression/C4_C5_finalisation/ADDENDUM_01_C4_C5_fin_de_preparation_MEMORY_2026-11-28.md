# Addendum 01 — Fin de préparation C4/C5 (MEMORY) — 28/11/2026

Complète, sans les réécrire, les six livrables de `C4_C5_finalisation`. Lecture seule : aucune base, aucun REVOKE, aucune migration, aucun appel Cloud, aucune nuit, aucun gel de fixture, Mnémo et pilote inchangés. Correction mineure au livrable 01 : voir §2 (`test_v023_oubli_autorite.py:172` n'est pas un appel).

**Conclusion.** (1) Les quatre copies de `phase_a_longitudinal.py` sont identiques (même hash) : une seule procédure de neutralisation les couvre toutes, à condition de traiter aussi la copie du manifeste pilote v2.4. (2) Les huit `.pyc` sont des caches Python de dépôt, jamais à exécuter. (3) Les scripts SQL de rejeu sont des essais à blanc annulés par construction ; aucun n'explique à lui seul les appels `o1`. (4) `mnemo_kit` est un outil historique non opérationnel. (5) Les neuf arbitrages sont transmis à CORE (§5). MEMORY est ensuite **en attente** : résultats du scan W3 et arbitrages CORE.

## 1. Les quatre copies de `phase_a_longitudinal.py`
Toutes : sha256 `9ec704c0154aae0d2435d73ab343a261eb784534ba9337a0ae6014ec273bff1a`, vérifié ce jour.
| Copie | Rôle | Statut opérationnel |
|---|---|---|
| `C5_run/phase_a_longitudinal.py` | copie de travail de la phase A (26/11) | exécutable à la main ; **à ne pas rejouer** (BILAN/ALIGNEMENT_FINAL : « preuve historique ») |
| `C5_run/candidat_v0_2_1/…` | archive du candidat v0.2.1 | non déployée ; copie |
| `C5_run/candidat_v0_2_2/…` | archive du candidat v0.2.2 | non déployée ; copie |
| `C5_run/candidat_v0_2_3/…` | archive du candidat v0.2.3 (moteur 06ec31b7…) | non déployée : `Deployer_candidat_v023.ps1` L9–10 l'**exclut** du déploiement W3 |

Couverture par la neutralisation (doc 01 §5) :
- Même hash = une seule décision, appliquée à quatre chemins. L'archivage doit nommer les quatre chemins, pas un seul.
- **Point d'attention** : `pilote_v2_4/pilote_v2_4/REFERENCE_SHA256_E2.txt` (L10) et les deux `REFERENCE_SHA256_R2G.txt` listent ce fichier dans l'inventaire d'installation. Le liste ≠ le déploie, mais **la présence d'une copie dans le dossier d'installation W3 n'est pas prouvée ni exclue** : le scan v2 (motif `phase_a_longitudinal`) tranchera. Ces manifestes ne sont pas modifiés ; leur version suivante ne devra plus le lister.
- `PROCEDURE_W3_MEMORY_R2_v3_4` L11 le déclare déjà « obsolète après le fichier 33 (ne pas relancer) » : c'est une consigne documentaire, pas un blocage technique.

## 2. Les huit fichiers `.pyc`
Origine déterminée par lecture de l'en-tête et du nom de source compilé (sans exécuter ni importer aucun) : bytecode CPython 3.13 généré à l'import, sur la machine où les `.py` ont été exécutés.
| `.pyc` | Source compilée | Horodatage de la source (UTC) |
|---|---|---|
| `C5_run/__pycache__/fournisseurs…` | `C5_run/fournisseurs.py` | 25/11 16:52 |
| `…/mnemo_v0_2…`, `garde_sources`, `minimiser`, `normalisation`, `prompt_llm` | modules de même nom | 26/11 17:58 |
| `…/scoring…` | `scoring.py` | 26/11 18:00 |
| `mnemo_kit/outils/__pycache__/mnemo…` | `mnemo_kit/outils/mnemo.py` | 25/11 22:35 |
Statut : caches de compilation, aucun n'est un script ni un point d'entrée ; ne figurent dans aucun manifeste lu. Les chaînes `objectif_declarer`/`carnet_oublier`/`reinitialiser` n'apparaissent que dans celui du kit (3 occurrences, mêmes que `mnemo.py`) ; 0 dans les sept autres. Les chemins compilés pointent vers `/mnt/user-data/uploads/…` : ce sont donc des artefacts de génération côté container, pas de la machine W3, et sans lien avec les appels `o1`. Recommandation : exclure `__pycache__` des archives et des manifestes futurs.
Correction au livrable 01 : `test_v023_oubli_autorite.py:172` est une **assertion textuelle** (`"carnet_oublier(" not in code`), pas un appel ; ce test s'exécute sur base simulée.

## 3. Scripts SQL de rejeu : classification
Classement par l'en-tête de chaque fichier ; **MEMORY n'a pas observé leur exécution** : « exécuté » ne vaut que si une preuve CORE/SECURITY l'établit.
| Classe | Fichiers | Nature | Lien avec `o1` |
|---|---|---|---|
| Essais à blanc, annulés par construction (erreur volontaire `…_OK/KO`) | `…carnet_par_fiche_REJEU_COMPLET.sql`, `…ESSAI_A_BLANC.sql`, `34_…BANC_DIFFERENTIEL(_v3)_transaction_annulee.sql` | rôle postgres/mnemo_nuit, données `SYNTH-MEM-R2-DRY-*`, aucun effet durable | REJEU : `objectif_declarer` 3 args L33, L559 (postgres), 4 args L350/L354 en bloc `DO` sans alias `o1`. Peuvent expliquer les groupes « 3 args postgres », **pas** `o1` service_role |
| Migrations préparées, non appliquées (en-tête) | `…carnet_par_fiche_mnemo_v0_2.sql` (« PRÉPARÉE, NON APPLIQUÉE ») | candidat v3 | contient les définitions, pas d'appel de test |
| Migration consolidée déclarée appliquée | `…R2_v3_1_consolide_application.sql` (« appliquée le 26/11 », une transaction) ; `00_APPLICATION_CONSOLIDEE_ATOMIQUE.sql` (source) | historique | définitions |
| Candidats non appliqués | `30/31/32/33_R2_v3_3_*_NON_APPLIQUE`, `R2_v3_2_*_NON_APPLIQUE`, `40_SECURITY_*` | à ratifier | définitions (`33` neutralise les anciennes signatures) |
| Retours arrière | `00_RETOUR_ARRIERE…`, `11_…`, `…retour_arriere.sql`, `31_…` | préparés | aucun |
| Lecture seule | `LOT1BIS_preuves_LECTURE_SEULE.sql` | requêtes de preuve | aucun |
Aucun de ces fichiers ne doit être lancé sans GO ; aucun n'est modifié.

## 4. `mnemo_kit` : outil historique non opérationnel
`mnemo_kit/` (SOUL.md, skills, `outils/mnemo.py`, LISEZMOI) = kit **Mnémo v0.1 du 25/11**, « préparé, non installé » (titre du LISEZMOI ; installation conditionnée à un GO distinct jamais donné). `mnemo.py` L102 appelle `carnet_oublier(%s,%s)` (2 arguments), signature supprimée par le rejeu du 26/11 : tout appel échoue sans écrire ; il ne produit pas `…$1..$4::jsonb) as o1`. Remplacé par le moteur v0.2.3 et le pilote v2.4.1. Statut : **historique, ne pas exécuter, ne pas déployer**. Le scan W3 cherchera quand même une installation éventuelle (Hermes, `C:\NILS`).

## 5. Transmission officielle à CORE — neuf arbitrages (livrable 06 §1)
Destinataire : CORE (propriétaire du contrat C5 unifié). Réponse attendue dans NILS SHARED, sans écriture en base.
1. Définition de « 270 entrées » et réconciliation avec 353 fichiers + 63 membres d'archives lus par MEMORY.
2. Origine des deux `objectif_declarer(4) … as o1` (service_role, depuis le 25/11 16:32 UTC) : comparer le SQL de S0 du 27/11 et `stats_since`. Éléments MEMORY : doc 01 §6 et §3 ci-dessus.
3. Format de `op_idx` (entier ≥ 1, contigu) et validateur « rangs strictement croissants par objet ».
4. Définition de l'empreinte (clause ou clé) ; collisions n°1 et n°2.
5. Producteur de `proposition_en_attente`, `cles_oubliees`, résolution de cible/valeur elliptique.
6. Création de `nils_tour_qualifier_conducteur` ; branchement de `engagement_changer_statut` sur `autre` (C-8).
7. État réel des tours sans fiche (NULL / `'_compte'` / les deux) ; lecture A ou B pour `_compte`.
8. Règle M1-32 : rétention des opérations durables si un oubli du tour n'est pas résolu.
9. Fixtures communes JEV/CORE **avant** tout gel.
**Blocage Hermes à réconcilier par CORE** : les lignes préparées (`HERMES_lignes_preparees_C4_C5_NON_ECRITES_2026-11-28.md`) sont conservées ; le projet est plein et HERMES_00–04 n'est pas accessible en entier ; aucune ligne partielle n'a été écrite. CORE centralise la réconciliation du registre et du journal.

## 6. Statut C5 et banc
Contribution MEMORY (livrables 03–06) : en attente de convergence avec CORE et **JEV-C5-M2** (non trouvé par MEMORY). Aucun contrat autonome. Le banc 202/202 est une **référence historique de non-régression** de Mnémo v2.4.1 ; il **ne valide pas** le futur contrat C5 (aucun cas multi-opérations, aucun `_compte` en écriture).

## 7. Après le scan W3
Rien n'est neutralisé, aucun REVOKE ni lot 2c-bis n'est demandé avant analyse du rapport `RESULTAT_scan_C4_w3_v2.txt` par MEMORY puis CORE/SECURITY. MEMORY passe en attente.
