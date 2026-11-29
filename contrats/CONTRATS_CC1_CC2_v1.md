# Contrats d'appel entre composants — CC-1 / CC-2 et contrat du conducteur (v1, 25/11/2026)
Référence unique, extraite du code en banc (enveloppe DATA `wRuzDjpfpylqZNIz` après L3B, conducteur v0.1.9 et pilote v0.2.0). Elle décrit l'existant ; toute évolution = nouvelle version de ce fichier + GO CORE. Évolutions déjà identifiées mais différées : `00_CONTRATS_COMMUNS/EVOLUTIONS_DIFFEREES_CONTRAT_TRANSVERSE_v1.md`.

## 1. CC-1 — appel d'une compétence (conducteur → enveloppe)
| Champ | Règle |
|---|---|
| `v` | 1 (autre valeur = refus `version`) |
| `capacite` | liste fermée par enveloppe (DATA : `data.dossier`, `data.ou_je_perds`, `data.repartition_scores`, `data.lecture_index`, `data.analyse_carte`) |
| `requete_id`, `sujet_id` | traçabilité, 80 caractères max |
| `chaine[]` | trace des appelants, l'enveloppe y ajoute son nom ; **profondeur et appels directs entre compétences : liste fermée seulement** |
| `session_id` | `fz-<uuid compte>` ou `fz-<uuid compte>__<uuid fiche>` |
| `joueur.joueur_id`, `joueur.fanzone_uuid` | l'identifiant n'est **jamais cru sur parole** : revérifié en base (`_nils_fiche_active_compte`) ; incohérence = refus |
| `parametres` | propres à la capacité (saisons, dates `AAAA-MM-JJ` réelles et non futures, portée, index…) ; paramètre invalide = refus |
| `simulation` | **banc seulement** (`chaine[0]='banc'`) ; ignorée en contexte pilote/production |
Lecture seule sur les bases ; aucune écriture par une compétence.

## 2. CC-2 — retour d'une compétence (enveloppe → conducteur)
`statut` (`ok`, `partiel`, `vide`, erreur/refus selon l'enveloppe), `resultat`, `sources[]` (type, nom, base, `lu_le`, `lecture_seule`), `fiabilite` (`forte`, `moyenne` depuis L3B, `faible`, `null`), `couverture` (`suffisante`, `partielle`, `aucune`), `limites`, `conclusions_interdites`, `conclusions_autorisees`, `trace`, `fixture` (vrai = donnée de banc, jamais mêlée à du réel : motif `melange_fixture_reel`). Une identité de résultat incohérente avec l'appel = `identite:incoherente`.

## 3. Contrat du conducteur (orchestrateur → conducteur, `appel_conducteur@0`)
Entrée : `v:1`, `session_id` (conversationnel), `tour_id`, `jeton`, `version`, `client_msg_id`, `message` (≤ 3000), `session` (état T3), `historique`, **`identite`** (fournie et vérifiée par l'appelant : `mode` `compte_test` en banc, `compte_pilote` en pilote ; `compte`, `session_fanzone`, `joueur_id`, `membre_eos`, `verifiee_par`), `chaine` (`['banc']`, `['orchestrateur']`, `['orchestrateur','recette']`), `budget.ms` (1–45 000), `date_ref`.
Sortie : `statut`, `reponse_fanzone` (contrat FanZone), `delta[]` (opérations d'état T3 : fait, corriger, preference, decision, question, repondre, conseil, sujet, fermer_sujet, supprimer), `journal`, `traces`. **Le conducteur n'écrit rien** : l'orchestrateur réserve (`nils_tour_reserver`), puis valide le delta (`nils_tour_valider`) avec le jeton, ou libère.
Règles d'identité : trois autorisations distinctes (A comptes de test, B données réelles en recette, C liste pilote nommée `conducteur_comptes`, `tous` refusé) ; fiche active relue ; état et historique d'une autre fiche jamais réutilisés.

## 4. Où sont les preuves
`01_CORE/LOT_A_PREPARATION_T9_v1.md` (porte pilote 19/19, réservation atomique 16/16, recette 14/17 avec écarts expliqués) ; rapports L3B et L3C du dépôt CORE.
