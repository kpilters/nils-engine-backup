> **COPIE EXPURGÉE** (GR-01 bis, 03/12/2026) : références de projets, identifiant de workflow et identifiants Drive remplacés par des repères. Ce n'est plus le texte original.

# 05 — Écarts documenté / déployé (EOS prod, 03/12/2026)

| # | Document | Dit | Déployé constaté | Gravité |
|---|---|---|---|---|
| 1 | 00, 08, 14 | Graphe « débranché », `graphe_secteurs_actifs=[]` | `kg_reglage` : actifs et ouverts = `putting`, `petit_jeu` depuis le 19/11 10:51 UTC (« GO kris 19/11 : ouverture à tous ») | **Haute** |
| 2 | 14 | 85 notions, 292 liens, 25 exercices (putting) | 224 nœuds, 707 liens valides (+3 retirés), 83 exercices (putting + petit jeu) | Haute |
| 3 | 14 | « 5 exercices proposés » en attente | Aucun nœud/lien `propose` ; tout est `valide` (validations Kris le 19/11 dans `kg_historique`) | Moyenne |
| 4 | — | Petit jeu : docs 02 à 05 « petit jeu » | Absents de Drive, du projet et du W3 ; seul le SQL déployé existe | Haute |
| 5 | — | Interrupteur unique `nils_reglages.graphe_secteurs_actifs` | Valeur `[]` toujours présente mais **non utilisée** : l'interrupteur réel est `kg_reglage` via `kg_graphe_actif` | Moyenne (risque de confusion) |
| 6 | 14 | Empreintes md5 (`kg_consulter` c0d6b242…, `kg_classer_exercices` 5150afa2…) | Non comparables (méthode inconnue). Comparaison faite par texte : `kg_consulter` et `kg_classer_exercices` déployées = corps de la migration `kg_delta_v3_3`; `kg_graphe_actif` = `kg_reglage_secteurs_ouverts`; `kg_apparier*` = migrations `kg_apparier_v1_1` / `_v1_2_negation(_contraste)` ; `kg_intention*` = `kg_intention_a_blanc` / `_declencheur` | Info |
| 7 | 08/23 | Branchement putting seul, intention hypothétique | Workflow : intention fixe `comprendre`/`sentrainer`, `kg_intention` en journal à blanc seulement (2 757 lignes) | Moyenne |
| 8 | 05 | Lexique putting « pas appliqué » | Aucune migration lexique dans l'historique ; tables de lexique non inspectées | Basse |
| 9 | 06 BOUCLE | Boucle de progression, essais, déclarations, poids | Tables `kg_essai`, `kg_declaration`, `kg_usage` vides ; apprentissage inactif ; aucune version de poids active (non vérifiée table par table) | Info |
| 10 | Mémoire projet | Conseil de jeu « v0.27 » | Nom du workflow v0.23.6, code commenté jusqu'à v0.28, modifié le 21/11 | Basse |
| 11 | 09 rollback | Retrait complet du socle | Ne couvre pas `kg_reglage`, `kg_apparier*`, `kg_cles*`, `kg_norm`, ni les triggers sur `nils_comprehension_obs` | Moyenne |
| 12 | 04 v3_1 | Fichier 47 395 o | Migration `kg_putting_v3_1_propositions` 26 154 car. | À comparer |
| 13 | Historique | `kg_historique` : 2 237 lignes du 16 au 19/11 | Aucune écriture depuis le 19/11 : le graphe n'a pas été modifié depuis | Info |

## EOS Recette (`<REF_EOS_RECETTE>`), lecture seule
- Migrations : 7, de 20261125233747 (`mnemo_role_01_login_recette`) à 20261126140152 ; aucune ne porte sur le graphe.
- Tables `kg_*` : `kg_noeud` (0 ligne), `kg_ontologie` (1 ligne), `kg_reglage` (1 ligne) uniquement ; aucune fonction `kg_*`, aucun trigger. Colonnes de `kg_noeud` = celles de la prod (avec embedding) : la structure du nœud a été amorcée, pas le reste.
- Présents : `conseil_secteurs`, `nils_orch_etat`, `nils_comprehension_obs`, extension `vector` 0.8.2. Absents : `nils_reglages`, `referentiel_nils_fiches`, `conseil_fiches`, `conseil_leviers`, `conseil_passages`, `videos`, `video_chunks` ; `videos_chunks_coach`, `videos_metadata`, `match_coach_chunks_hybrid` non vérifiés.
- Conséquence : le GraphRAG ne peut pas être exécuté en Recette tel quel. Prérequis à reprendre avant le socle : voir 02.
- Cette passation ne propose ni n'exécute aucune installation en Recette (il faudrait un GO distinct de Kris).

## Réserves
- Le contenu des nœuds `kg_putting_elite_1_propose` n'a pas été relu ligne à ligne ; l'état `valide` est constaté en base.
- Les tables de lexique conversationnel n'ont pas été inspectées.
