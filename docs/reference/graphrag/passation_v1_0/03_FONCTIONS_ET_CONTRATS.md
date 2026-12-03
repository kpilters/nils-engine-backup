# 03 — Fonctions de recherche/exploitation et contrats entrées-sorties

Définitions exactes : `sql_deployes_eos/fonctions/<nom>.sql` (19 fonctions). Toutes dans `public`. « Courante » = définition déployée au 03/12/2026 ; migration d'origine entre parenthèses.

## Point d'entrée unique
**`kg_consulter(p_intention text, p_symptome text, p_causes text[]=null, p_questions_posees text[]=null, p_membre text=null, p_lieu text=null, p_index numeric=null, p_materiel text[]=null) → jsonb`** — STABLE (`kg_delta_v3_3`).
- `p_intention` ∈ `raconter | comprendre | sentrainer | chiffres | autre` (sinon exception). Hors `comprendre`/`sentrainer` → `{"action":"silence","motif":"intention : …"}`.
- `p_symptome` : id de nœud symptôme (`PUT-…`, `PJ-…`). `p_causes` : causes retenues par le tour précédent (null = toutes les causes liées `revele` de poids ≥ 1) ; tableau vide → `sans_cause`.
- `p_questions_posees` : ids de questions déjà posées ; plafond = `nils_reglages.graphe_dialogue.questions_max` (2).
- `p_membre, p_lieu, p_index, p_materiel` : contexte joueur pour le classement d'exercices (membre = identifiant texte ; aucune donnée joueur n'est stockée dans le graphe).
- Sorties (`action`) : `silence` (intention hors périmètre, aucun nœud, cause non validée), `sans_cause`, `question` (`question_id`, `libelle`, `reponses[{reponse, causes[]}]`, `questions_restantes`), `explication` (cause + `leviers[]` + `exercice_disponible`), `exercice` (`exercice{id, nom, variante, historique, niveau_joueur}`, `autres_candidats`), `renvoi_secteur` (cause hors secteur + `secteurs`), `rien_a_proposer`. Les réponses avec cause portent aussi `cause`, `libelle`, `etat_cause` (`possible` | `renforcee`, jamais « vérifiée »), `hypothese_prudente`, éventuellement `peut_aussi_venir_de` et `regles{message, a_ne_pas_conclure, exercices_en_essais}`.
- Règles : seuls les nœuds `valide` sont servis ; question retenue = celle qui sépare le mieux les causes restantes.

## Fonctions associées
| Fonction | Rôle | Entrées → sortie | Origine courante |
|---|---|---|---|
| `kg_classer_exercices(p_cause, p_membre, p_lieu, p_index, p_materiel)` | Classement déterministe : adéquation → niveau par levier → historique récent → moins récemment offert | → table (exercice_id, libelle, rang, adequation, niveau_joueur, niveau_ok, historique, variante, dernier_offert) | `kg_delta_v3_3` |
| `kg_niveau(p_membre, p_levier, p_index)` | Maîtrise par levier : déclaré / index / résultats (120 j) | → (niveau, source, jours_probants) | `kg_socle_v3_1` |
| `kg_apparier(p_symptome, p_reponse_fiche, p_texte)` | Rattache la réponse du joueur ou de la fiche aux réponses de la question d'entrée | → `text[]` de causes ou null | `kg_apparier_v1_2_negation` |
| `kg_apparier_score`, `kg_apparier_score_joueur`, `kg_cles`, `kg_cles_texte` (gère négations), `kg_norm` | Appariement lexical (racines de 4 lettres, normalisation) | text → text[] | `kg_apparier_v1_1`, `_v1_2_negation(_contraste)` |
| `kg_graphe_actif(p_membre_id, p_secteur)` | Interrupteur : secteur actif ET (compte test OU secteur ouvert) | → boolean (SECURITY DEFINER) | `kg_reglage_secteurs_ouverts` |
| `kg_intention(p_qualif jsonb, p_message, p_intention_precedente, p_question_en_attente, p_exercice_offert)` | Règles d'intention à partir des signaux Jev (règles 0, 0bis, 1–6) | → `{intention, regle, emotion, graphe_interviendrait, signaux}` (IMMUTABLE) | `kg_intention_a_blanc` |
| `kg_intention_journaliser(obs_id, rejoue)`, `kg_intention_trg()` | Journal « à blanc » (`kg_intention_journal`, version_regle v2.1), déclenché par insertion dans `nils_comprehension_obs` ; ne bloque jamais l'insertion | — | `kg_intention_*` |
| `kg_calculer_poids()`, `kg_activer_poids(version, par)`, `kg_desactiver_poids(par)` | Apprentissage des poids : calcule une version, activation nominative | — | `kg_socle_v3_1` ; **apprentissage inactif** (`graphe_apprentissage.actif=false`, seuil 10 joueurs, bornes 0,5–1,5) |
| `kg_journaliser`, `kg_controle_plafond`, `kg_marquer_doublon` | Triggers : historique, plafonds de structure, anti-doublon (similarité ≥ 0,88) | — | `kg_socle_v3_1` |

## Vues
`kg_v_sante`, `kg_v_couverture_messages`, `kg_v_efficacite`, `kg_v_gain`, `kg_v_gain_joueur`, `kg_v_intention_jour` (security_invoker). `kg_v_sante` retourne 0 ligne au 03/12 (aucune anomalie ou aucune donnée à signaler ; interprétation non vérifiée).

## Branchement n8n (Conseil de jeu)
- « Contenus » (Postgres) : appelle `kg_graphe_actif`, `kg_apparier`, `kg_consulter` avec membre, secteur, symptôme, intention, `kg_questions` (posées) et `kg_causes` (retenues).
- « Préparer le graphe » / « Injecter le graphe » : transforme la sortie en consigne de rédaction ; état conservé dans `etat.kg` (`proto_conseil_journal`, `nils_orch_etat.noeud_courant/causes_restantes/question_posee/exercice_offert`).
- « Sortie conseil » / « Sortie question » : mise en forme ; défaut connu : « Sortie question » n'écrit pas `etat.kg`.
- **Intention transmise = fixe** : le nœud « Préparer le graphe » envoie `sentrainer` si le message mentionne un exercice, sinon `comprendre` (code du nœud). `kg_intention` n'est pas appelée par le workflow ; elle ne tourne qu'en **journal à blanc** via le trigger sur `nils_comprehension_obs`.

## Recherche « réelle » côté EOS (hors `kg_*`)
Le nœud « Contenus » fait en une requête : (1) fiches `referentiel_nils_fiches` (codes retenus + 2 plus proches par distance vectorielle `embedding <=>`), (2) vidéos coach via `match_coach_chunks_hybrid(question, embedding, nb, branche)` sur `videos_chunks_coach` / `videos_metadata`, (3) exercices vidéo (chunks `drill`), (4) le résultat du graphe (`kg_consulter`) enrichi des champs de `kg_exercice` et des libellés de leviers. C'est cette recherche hybride, et non le graphe, qui fait la recherche vectorielle. Elle dépend de tables/fonctions absentes d'EOS Recette (voir 02 et 05).

## Ce que le graphe ne fait pas
Pas de recherche vectorielle ni de génération de texte ; pas de conseils numériques (benchmarks v1.1 non servis) ; l'embedding des nœuds sert au seul anti-doublon à la proposition.
