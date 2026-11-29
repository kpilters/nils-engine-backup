# NILS CORE — Pièces M1 / M2 de l'intégration Mnémo, étape E1 (27/11/2026)
Statut : PROPOSITION. Rien n'est exécuté (ni SQL, ni Cloud, ni workflow). Syntaxe vérifiée hors base (pglast). Environnement visé : EOS Recette uniquement. Aucun identifiant de projet, aucun mot de passe dans ces pièces.

## Contenu
| Pièce | Rôle | État |
|---|---|---|
| M1_01_lecture_carnet_conducteur_…sql | 3 rôles (propriétaire sans connexion, appel sans connexion, login), droits de colonne (19 colonnes), 3 policies SELECT, fonction `carnet_lire_pour_tour` | `v_test := true`, annule tout |
| M1_01_retour_arriere_…sql | supprime fonction, policies, droits, rôles ; contrôle d'identité avec l'avant | `v_test := true` |
| M2_01_fixtures_SYNTH-E1_…sql | 5 carnets, 1 oubli, 1 clé, 9 sessions, 15 tours synthétiques | `v_test := true` |
| M2_01_retour_arriere_…sql | supprime uniquement les données SYNTH-E1 | `v_test := true` |
| M1_02_controle_isolation_E1-03_…sql | 30 requêtes de contrôle sous le vrai login, résultat attendu en commentaire | lecture seule |

## Ce que la fonction garantit (E1, lecture seule)
- L'identité n'est jamais un argument : elle est déduite de la session, du tour et du jeton, recoupés dans `nils_orch_etat` et `nils_orch_tours` (statut en cours, bail non expiré, même membre).
- Refus générique `identite_refusee` pour tout écart (pas d'indice sur la cause).
- Fiche : UUID canonique minuscule ou `_compte` ; sinon `fiche_non_canonique`.
- Sortie : carnet du compte + carnet de la fiche du tour, champs sur liste blanche, carnet transmis intégralement (aucun plafond, aucune troncature, aucun tri), compteurs de mesure (`nb_lignes`, `nb_engagements`, `taille_caracteres`), version, curseur, date, nombre de tours non consolidés (mémoire immédiate vs consolidation nocturne). Le conducteur reçoit le carnet compact complet autorisé, sans table type×thème (amendement 2).
- Provenance (`source`, `source_ids`, `le`) conservée pour la priorité aux informations récentes.
- Exclus de la lecture : `carnet_a_confirmer`, oublis, qualifications, journal, signaux, registre d'ordre.

## Garde-fous du script d'installation
Arrêt si : marqueur recette absent, rôle initial ≠ postgres, un rôle/policy/fonction existe déjà, propriétaire ou RLS inattendus. Après création, contrôle d'identité avec l'avant sur : appartenances, droits du schéma public, rôles, ACL/propriétaires/RLS des tables, ACL des fonctions, policies préexistantes (+3 exactement), carnets (empreinte), comptages. Contrôle que le login n'a aucun droit de table, aucune fonction exécutable hors la sienne, pas de CREATE, aucun rôle technique (service_role, mnemo_*, nils_ordre_proprietaire, nils_core_qualification).

## Matrice C3 adaptée aux environnements réels
| Contrôle | EOS Recette | FanZone Recette |
|---|---|---|
| Carnets, tours, registre d'ordre, rôles mnemo_* | présents : base de la recette E1 | absents |
| ROLES_08 (refus fiche non canonique pour le Débrief, `nils_ordre_attribuer`, `_nils_fiche_active_compte`) | absent | présent |
| Comptes de service n8n/skills | à créer côté lecture (M1) | `n8n_recette_fz`, `skills_recette_fz` existants |
| Retest C3 demandé | E1-03 sous vrai login `nils_conducteur_lecture` ; MEMORY sous `mnemo_nuit` (déjà fait) | retest ROLES_08 sous identités réelles conducteur/MEMORY, hors E1 lecture ; revue R2-3 (`nils_ordre_proprietaire`) |
| Données | SYNTH-E1-A/B, R2/R2G intacts (empreinte) | aucune donnée réelle ; fiches de test seulement |
Conclusion : E1 s'exécute en entier sur EOS ; la partie FanZone de C3 est un retest de rôles, pas une dépendance de la lecture. À confirmer par SECURITY.

## Procédure d'identifiant (aucun mot de passe dans le chat)
1. SECURITY (ou Kris, sur place) génère le secret hors chat avec un gestionnaire de mots de passe ; il n'est écrit ni dans le chat, ni dans NILS SHARED, ni dans un fichier.
2. Le rôle est créé sans mot de passe par M1_01 ; le mot de passe est posé par un `ALTER ROLE … PASSWORD` saisi dans l'éditeur SQL de la console avec journalisation des requêtes désactivée pour cette saisie, ou, mieux, par vérificateur SCRAM calculé côté client et collé tel quel.
3. Le secret est saisi directement dans un credential Postgres n8n (hôte : pooler de session `nils_conducteur_lecture.<réf>`, SSL exigé) ; seul ce credential le contient.
4. Test de connexion = requête A1 du script de contrôle ; rotation immédiate en cas de doute ; le credential est supprimé au retour arrière.
Kris n'a rien à créer ni transmettre dans le chat.
