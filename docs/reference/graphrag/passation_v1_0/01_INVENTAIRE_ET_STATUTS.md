> **COPIE EXPURGÉE** (GR-01 bis, 03/12/2026) : références de projets, identifiant de workflow et identifiants Drive remplacés par des repères. Ce n'est plus le texte original.

# 01 — Inventaire et statuts (au 03/12/2026)

Légende : **ACTIF** = déployé et utilisé en prod EOS · **HISTORIQUE** = version intermédiaire remplacée mais fidèle à ce qui a été appliqué · **OBSOLÈTE** = contredit par l'état déployé · **NON VALIDÉ** = proposé ou non appliqué / non vérifié.
Emplacements : `D:` = Drive dossier `GraphRAG` (<ID_DRIVE_01>) ; `P:` = base de connaissance du projet NILS (`claude/graphrag/`) ; `EOS` = migration déployée, exportée dans `sql_deployes_eos/`.

## A. Données (graphe)
| Élément | Statut | Détail |
|---|---|---|
| Graphe déployé (putting + petit jeu) | ACTIF | 224 nœuds (10 familles, 17 leviers, 39 causes, 34 questions, 41 symptômes dont PUT 18 / PJ 23, 83 exercices), 707 liens valides. Export : `graphes_valides_eos/` |
| Graphe putting seul (JSON v3_2 : `putting_graphe_v3_2`, D: <ID_DRIVE_03>) | HISTORIQUE | Dernière version « documentée » du putting. Référence de contenu, pas l'état déployé. |
| `putting_graphe` v1 (<ID_DRIVE_04>), v2 (<ID_DRIVE_05>), v3 (<ID_DRIVE_06>), v3_1 (<ID_DRIVE_07>) | HISTORIQUE | |
| Ontologie v1 (6 types de nœud, 8 types de lien, plafonds) | ACTIF | `graphes_valides_eos/kg_ontologie.json` |
| Réglages (`kg_reglage`, `nils_reglages.graphe_*`) | ACTIF | `graphes_valides_eos/kg_reglage_redige.json`, `kg_nils_reglages.json`. Voir écart sur `nils_reglages.graphe_secteurs_actifs=[]` en 05. |

## B. SQL — dans l'ordre d'application en prod (tous EOS, exportés)
| Migration déployée | Source Drive équivalente | Statut |
|---|---|---|
| 20261116115723 `kg_socle_v3_1` | `01_SOCLE_migration_PROPOSITION_v3_1.sql` (D: <ID_DRIVE_08>) ; v1 <ID_DRIVE_09>, v2 <ID_DRIVE_10>, v3 <ID_DRIVE_11> | ACTIF (v3_1) ; v1–v3 HISTORIQUE |
| 20261116120021 `kg_putting_v3_1_propositions` | `04_PUTTING_import_PROPOSITION_v3_1.sql` (D: <ID_DRIVE_12>, 47 395 o) ; v1 <ID_DRIVE_13>, v3 <ID_DRIVE_14> | ACTIF (effet) ; fichier Drive et migration diffèrent en taille (47 395 o vs 26 154 car.) : à comparer si rejeu |
| 20261116121940 `kg_delta_v3_2_relecture_3` | `13_DELTA_v3_2.sql` (D: <ID_DRIVE_15>) ; variante `04_..._v3_2.sql` <ID_DRIVE_16> | ACTIF |
| 20261116150006 / 182150 `kg_validation_putting_kris` (×2, même contenu) | `15_VALIDATION_putting.sql` (D: <ID_DRIVE_17>) | ACTIF (appliquée deux fois, idempotente ; la 1re avant le delta v3.3) |
| 20261116182145 `kg_delta_v3_3_corrections_kris` | `14_DELTA_v3_3.sql` (D: <ID_DRIVE_18>, 21 381 o) | ACTIF (contient la version courante de `kg_consulter` et `kg_classer_exercices`) |
| 20261116183357 `kg_validation_ex_put_21_22_24` | `16_VALIDATION_ex_21_22_24.sql` (<ID_DRIVE_19>) | ACTIF |
| 20261116184356 `kg_proposition_ex_put_23_25` | `17_PROPOSITION_ex_23_25.sql` (<ID_DRIVE_20>) | ACTIF |
| 20261116184543 `kg_validation_ex_put_23_25_et_sante` | `18_VALIDATION_ex_23_25_et_sante.sql` (<ID_DRIVE_21>) | ACTIF |
| 20261116185129 `kg_intention_a_blanc` | `19_INTENTION_a_blanc.sql` (<ID_DRIVE_22>) | ACTIF (fonctions `kg_intention*`, table et vues de journal) |
| 20261116185211 `kg_intention_declencheur` | `20_INTENTION_declencheur.sql` (<ID_DRIVE_23>) | ACTIF (trigger sur `nils_comprehension_obs`) |
| 20261116185825 `kg_libelle_face_square` | `21_LIBELLE_face_square.sql` (<ID_DRIVE_24>) | ACTIF |
| 20261116203031 `kg_reglage_branchement` | pas de fichier | ACTIF (table `kg_reglage`, `kg_graphe_actif` v1 — remplacée par la migration du 19/11) |
| 20261118235858 / 20261119072106 `eos_banque_exercices_golf_v1`, `_v1_1_format_graphe` | pas de fichier | ACTIF (banque d'exercices golf, base du petit jeu) |
| 20261119093139 / 093331 / 093511 `kg_petit_jeu_1_noeuds`, `_2_liens`, `_3_exercices` | **aucun fichier** (docs 02–05 « petit jeu » absents, cf. 06) | ACTIF |
| 20261119095237 / 095326 `kg_apparier_v1`, `_v1_1` | aucun fichier | HISTORIQUE (remplacées) |
| 20261119095304 `kg_petit_jeu_4_corrections_banc` | aucun fichier | ACTIF |
| 20261119105112 `kg_reglage_secteurs_ouverts` | aucun fichier | ACTIF — **c'est l'ouverture à tous** (`kg_graphe_actif` courante) |
| 20261119112119 `kg_putting_elite_1_propose` | aucun fichier | ACTIF d'effet (liens/nœuds ensuite passés `valide` par Kris le 19/11, cf. 05) |
| 20261119112949 / 113005 `kg_apparier_v1_2_negation`, `_contraste` | aucun fichier | ACTIF (`kg_apparier`, `kg_apparier_score_joueur`, `kg_cles_texte` courantes) |
| 20261121232017 `banc_mesures_conversation_v1` | aucun fichier | Hors périmètre graphe (schéma `supervision`, banc de mesures conversation) ; exporté par exhaustivité |
| `05_PUTTING_lexique_PROPOSITION.sql` (D: <ID_DRIVE_25>) | NON VALIDÉ | Documenté « non appliqué » ; aucune migration correspondante dans l'historique. Non vérifié dans les tables de lexique. |
| `09_RETOUR_ARRIERE_socle_kg.sql` (<ID_DRIVE_26>) | ACTIF (outil) | Retrait complet du socle. Ne couvre pas les objets du 18–19/11. |

## C. Documents (D: ; miroir P: pour ceux marqués)
| Doc | Statut |
|---|---|
| 00_LISEZMOI (<ID_DRIVE_27>) | OBSOLÈTE sur « débranché » ; reste valable pour l'architecture |
| 01_SOCLE_proposition v1/v2/v3 (<ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>) P: v3 | HISTORIQUE (v3 = base du socle déployé) |
| 02_PUTTING_squelette v1–v3_2 (<ID_DRIVE_TRONQUE>, v2, <ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>) | HISTORIQUE |
| 03_PUTTING_matrice_exercices v1–v3_2 (<ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>) | HISTORIQUE |
| 05_PUTTING_lexique_v1 (<ID_DRIVE_28>) | NON VALIDÉ |
| 06_BOUCLE_PROGRESSION v1 (<ID_DRIVE_TRONQUE>), v2 (<ID_DRIVE_TRONQUE>) P: v2 | HISTORIQUE (conception ; apprentissage des poids désactivé) |
| 06_petit_jeu_suivi_reel (P:, 19/11) | ACTIF — seul suivi du petit jeu ; liste les défauts ouverts |
| 07_V3_1_consolidation (<ID_DRIVE_TRONQUE>) | HISTORIQUE |
| 08_APPLICATION_EOS_2026-11-16 (<ID_DRIVE_29>) | HISTORIQUE (état du 16/11, périmé pour le branchement) |
| 10_INTENTION_etude v1/v2 (<ID_DRIVE_TRONQUE>, <ID_DRIVE_TRONQUE>) | HISTORIQUE |
| 11_RELECTURE_putting v1/v2, 12_CORRECTIONS_relecture_3 | HISTORIQUE |
| 14_PUTTING_etat_v3_3 (<ID_DRIVE_30>) | HISTORIQUE (dernier état documenté du putting) |
| 19_INTENTION_a_blanc (<ID_DRIVE_31>) | ACTIF (règles d'intention v2.1) |
| 22_VOCABULAIRE_face_square (<ID_DRIVE_32>) | ACTIF |
| 23_BRANCHEMENT_putting_v1 (<ID_DRIVE_33>) | HISTORIQUE (plan de branchement exécuté le 16–19/11) |
| 24_BANC_graphe_v1 (<ID_DRIVE_34>) | ACTIF (5 situations de banc ; critères v1.1 chiffrés non servis) |
| AUDIT_graphe_connaissance_EOS v1 (<ID_DRIVE_TRONQUE>), v2 (<ID_DRIVE_35>) | HISTORIQUE (v2 = référence) |
| « Putting corrections proposées (v3) » (<ID_DRIVE_36>) | HISTORIQUE |
| Prompts Antigravity `conversation_perdue`, `_2`, `tuiles_fantomes` | Hors périmètre (front) |

## D. Outils (D:/outils, id <ID_DRIVE_02>)
`banc_conversationnel.py` (<ID_DRIVE_37>) ACTIF · `tests_v3.sql` (<ID_DRIVE_38>) ACTIF · `tests_garde_fous.sql` (<ID_DRIVE_39>) ACTIF · `banc_lexique.py` (<ID_DRIVE_40>) NON VALIDÉ (lexique non appliqué) · `banc_hors.py` (<ID_DRIVE_41>), `jeu_test_hors_echantillon.py` (<ID_DRIVE_42>), `jeu_test_putting.py` (<ID_DRIVE_43>) HISTORIQUE · générateurs d'import (`import_sql.py` <ID_DRIVE_44>, `import_compact.py` <ID_DRIVE_45>, `putting_data.py` <ID_DRIVE_46>, `generer.py` <ID_DRIVE_47>, `famille.py`, `ecrire.py`, `relecture.py`) HISTORIQUE · `empreinte_donnees.sql`, `empreinte_structure.sql`, `outil_stub_eos.sql` (stub pour base de test sans EOS) outils · `lexique_*.py` NON VALIDÉ.
Les identifiants non listés sont dans le dossier `outils` (listing Drive).

## E. Intégration chat (n8n)
Workflow « NILS — Conseil de jeu (sous-workflow) » `<ID_WORKFLOW_CONSEIL_DE_JEU>`, actif, nom affiché v0.23.6, modifié le 21/11/2026 (30 nœuds). Appel du graphe dans « Contenus » (`kg_graphe_actif`, `kg_apparier`, `kg_consulter`), « Préparer le graphe », « Injecter le graphe », « Sortie conseil » ; relecture et rédaction lisent aussi l'état graphe. Code : `noeuds_n8n_conseil_de_jeu_v0_23_6.json`. ACTIF. Les commentaires du code des nœuds vont jusqu’à v0.28 (banc putting élite du 19/11) alors que le nom du workflow affiche v0.23.6 : nom non mis à jour.
