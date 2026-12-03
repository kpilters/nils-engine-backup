> **COPIE EXPURGÉE** (GR-01 bis, 03/12/2026) : références de projets, identifiant de workflow et identifiants Drive remplacés par des repères. Ce n'est plus le texte original.

# 02 — Ordre d'installation et dépendances

Document de **transmission** : rien n'a été installé. L'ordre est celui réellement appliqué en prod EOS (historique de migrations), pas un plan.

## Prérequis hors graphe (à avoir avant le socle)
- Extension `vector` (EOS prod 0.8.0, Recette 0.8.2).
- Tables : `nils_reglages` (clés `graphe_apprentissage`, `graphe_dialogue`), `nils_comprehension_obs` (alimente le journal d'intention), `nils_orch_etat` (colonnes `noeud_courant`, `causes_restantes`, `question_posee`, `exercice_offert`, `graphe_maj_le`), `conseil_secteurs`, et pour les liens `video_chunk`/`livre_golf`/`lexique` : référentiels vidéos, livres et lexique (références texte non contraintes par clé étrangère à vérifier).
- Pour la recherche hybride du workflow : `referentiel_nils_fiches`, `videos_chunks_coach`, `videos_metadata`, fonction `match_coach_chunks_hybrid` (hors périmètre `kg_*`, définitions non exportées ici).
- Rôles `lab_dev`, `lab_eval_rw` (politiques `lab_lecture` en lecture sur 6 tables) ; RLS activée sur les 13 tables `kg_*`, vues en `security_invoker`.
- Schéma `supervision` seulement pour `banc_mesures_conversation_v1`.

## Ordre (prod, 16–21/11/2026)
1. `kg_socle_v3_1` : tables (`kg_ontologie`, `kg_noeud`, `kg_lien`, `kg_exercice`, `kg_secteur_branche`, `kg_historique`, `kg_essai`, `kg_declaration`, `kg_usage`, `kg_poids_version`, `kg_poids`), ontologie v1 + plafonds, triggers (`kg_journaliser`, `kg_controle_plafond`, `kg_marquer_doublon`), fonctions `kg_niveau`, `kg_classer_exercices` (v1), `kg_consulter` (v1), `kg_calculer_poids`, `kg_activer_poids`, `kg_desactiver_poids`, vues `kg_v_*`.
2. `kg_putting_v3_1_propositions` : import putting en statut `propose`.
3. `kg_delta_v3_2_relecture_3` → `kg_validation_putting_kris` → `kg_delta_v3_3_corrections_kris` (remplace `kg_classer_exercices` et `kg_consulter` : versions courantes) → `kg_validation_putting_kris_2`.
4. `kg_validation_ex_put_21_22_24`, `kg_proposition_ex_put_23_25`, `kg_validation_ex_put_23_25_et_sante`.
5. `kg_intention_a_blanc` (+ `kg_intention_declencheur` : trigger sur `nils_comprehension_obs`), `kg_libelle_face_square`.
6. `kg_reglage_branchement` (table `kg_reglage`, `kg_graphe_actif`) puis, le 19/11, `kg_reglage_secteurs_ouverts` (colonne `graphe_secteurs_ouverts`, `kg_graphe_actif` courante).
7. `eos_banque_exercices_golf_v1`, `_v1_1_format_graphe` (banque d'exercices) → `kg_petit_jeu_1_noeuds` → `_2_liens` → `_3_exercices` → `_4_corrections_banc`.
8. `kg_apparier_v1` → `_v1_1` → `kg_apparier_v1_2_negation` → `_contraste` (fonctions `kg_norm`, `kg_cles`, `kg_cles_texte`, `kg_apparier*`).
9. `kg_putting_elite_1_propose` (nœuds/liens élite en `propose`, passés `valide` par Kris le 19/11 : 546 UPDATE de liens et 137 de nœuds dans `kg_historique`, auteur `kris`).
10. Raccordement chat : workflow n8n Conseil de jeu (hors SQL).

## Dépendances entre objets
`kg_consulter` → `kg_classer_exercices` → `kg_niveau` ; lit `nils_reglages.graphe_dialogue`. `kg_apparier` → `kg_norm`, `kg_cles`, `kg_cles_texte`, `kg_apparier_score*`. `kg_intention_trg` → `kg_intention_journaliser` → `kg_intention`. `kg_calculer_poids` lit `kg_v_gain`, `nils_reglages.graphe_apprentissage`. Le workflow lit `kg_graphe_actif(membre, secteur)`.

## Rollback documenté
- Fermer à tous sans toucher aux données : `update kg_reglage set graphe_secteurs_ouverts='{}' where id=true` (reste accessible aux `comptes_test`).
- Retrait complet du socle : `09_RETOUR_ARRIERE_socle_kg.sql` (D: <ID_DRIVE_26>). **Ne retire pas** les objets postérieurs au 16/11 (`kg_reglage`, `kg_apparier*`, `kg_cles*`, `kg_norm`) : à compléter si utilisé.

## Anomalies d'ordre ou de doublons
- Validation du putting appliquée avant et après le delta v3.3 (même texte, idempotente).
- `04_PUTTING_import_PROPOSITION_v3_1.sql` (Drive) et `kg_putting_v3_1_propositions` (migration) n'ont pas la même taille : non comparés ligne à ligne.
