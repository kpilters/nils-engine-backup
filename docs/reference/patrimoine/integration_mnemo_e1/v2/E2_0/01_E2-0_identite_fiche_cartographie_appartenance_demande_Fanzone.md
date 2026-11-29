# E2-0 / Livrable 1 — Contrat d'identité de la fiche : cartographie, appartenance, demande à Fanzone (27/11/2026)

Auteur : NILS CORE. Lecture et spécification seules, 0 $ Cloud. Rien n'est modifié : ni base, ni workflow, ni D0-v1, ni Mnémo, ni conducteur. Lectures faites : catalogue du projet « NILS FanZone Recette » (structure et corps de fonctions, aucune ligne de joueur), catalogue de « NILS EOS Recette », conducteur v0.3.2-mem, liste des Edge Functions du projet FanZone (noms et versions seulement, code non lu).

## 0. Conclusion

1. **Le référentiel d'identité existe déjà : il n'en faut pas un second.** Côté Fanzone : `public.fanzone_user_linked_players` (joueurs rattachés à un compte), `public.profiles.linked_player_slug / linked_player_licence` (joueur actif) et `resultats.joueurs.id` (UUID). La fonction `public._nils_fiche_active_compte(p_user_id uuid)` (SECURITY DEFINER) en tire **la fiche active du compte** : `{joueur_id, prenom, est_moi}`.
2. **L'identifiant joueur existant peut servir de fiche** : `fiche_id = resultats.joueurs.id`. C'est un `uuid` PostgreSQL, donc canonique et en minuscules quand il est rendu par la base. Le conducteur le reprend déjà dans le « sceau » d'identité (`sceau.joueur_id`, mis en minuscules).
3. **Le contrôle d'appartenance est déjà tenu à la source** : la fiche n'est pas choisie par le joueur ni par le modèle, elle est calculée à partir du compte authentifié. Ce qui manque est l'**acheminement** jusqu'à l'écrivain de la fiche : aujourd'hui personne ne l'appelle.
4. **Trois points à faire arbitrer avant branchement** (§ 4) : la résolution par nom normalisé quand la licence manque, le cas du joueur sans fiche, la façon de transmettre la valeur de Fanzone à EOS.

## 1. Cartographie du référentiel existant

| Maillon | Objet | Ce que j'ai lu | Observation |
|---|---|---|---|
| Compte authentifié | `auth.users.id` / `profiles.id` (uuid) | Le conducteur en tire `compte` ; la clé de conversation est `fz-<uuid>` | Identité du compte : jamais fournie par le modèle |
| Joueurs rattachés | `fanzone_user_linked_players` (user_id, player_slug, player_licence, player_name, relation, created_at) | Corps de `_nils_fiche_active_compte` | Un compte peut avoir plusieurs joueurs (parent, enfants). `relation = 'self'` pour soi-même |
| Joueur actif | `profiles.linked_player_slug` / `linked_player_licence` | idem | C'est ce champ qui désigne la fiche active quand il y en a plusieurs |
| Joueur (fiche) | `resultats.joueurs` (id uuid, licence, nom, prenom, actif, sexe, index_actuel, anonyme, nom_norm) | Colonnes | `id` = candidat naturel de `fiche_id` |
| Résolution | `_nils_fiche_active_compte(p_user_id)` | Corps lu | Rend `NULL` si aucune fiche rattachée |
| Sceau d'identité | Nœud « Sceller l'identité » du conducteur, `sceau = {joueur_id (minuscules), est_moi, source}` | Conducteur v0.3.2-mem | Précédent de normalisation à la frontière |
| Mémoire EOS | `nils_orch_tours.fiche_id` (texte libre), `carnet_*.fiche_id` | Catalogue EOS | Deux bases distinctes : FanZone et EOS ne se joignent pas |
| Écrivain de la fiche | `nils_tour_inscrire_fiche(session, tour, membre, fiche)` | Corps lu | Aucun contrôle de forme ; aucun appelant câblé (ni SQL, ni conducteur, ni Appels) |

## 2. Réponses aux questions de Kris

| Question | Réponse |
|---|---|
| Quel est le référentiel d'identité joueur existant ? | `resultats.joueurs` rattaché au compte par `fanzone_user_linked_players` et `profiles`, résolu par `_nils_fiche_active_compte` |
| L'identifiant existant peut-il servir de fiche ? | **Oui : `resultats.joueurs.id`**, sans référentiel supplémentaire. Pour un compte sans joueur rattaché, il n'y a pas de fiche : seule la portée `_compte` s'applique |
| Faut-il créer un référentiel ? | Non. Pas de table de fiches côté EOS, pas de registre parallèle |
| Qui choisit l'identité ? | Ni le conducteur, ni le modèle, ni le message du joueur. Le compte vient de l'authentification, la fiche de `_nils_fiche_active_compte` |

## 3. Contrat d'identité proposé (à ratifier par SECURITY)

1. **Source unique** : la fiche d'un tour est `joueur_id` renvoyé par `_nils_fiche_active_compte(compte)`, calculé côté serveur à partir du compte authentifié. Aucune autre source.
2. **Forme** : UUID canonique en minuscules, ou la constante `_compte`. Mise en minuscules **une seule fois, dans l'écrivain autorisé** (livrable 2). Pas d'autre normalisation (ni suppression d'espaces, ni correction).
3. **Appartenance** : (a) session ↔ membre : déjà tenu par l'écrivain (filtre session, tour, membre) et par la lecture (membre issu de l'état authentifié). (b) fiche ↔ membre : tenu à la source par le point 1 ; l'écrivain ne peut pas le re-vérifier seul, car les rattachements sont dans l'autre base. Voir § 4, point C.
4. **Fiche figée** : une fois inscrite sur un tour, elle ne change plus (écriture unique, déjà en place : `fiche_id is null` et statut `en_cours`). Le changement de fiche active entre deux tours produit un nouveau tour avec une autre fiche, jamais une modification du tour passé.
5. **Refus fermés** : toute valeur hors contrat est refusée avec un motif fermé et n'écrit rien ; Mnémo garde sa lecture stricte (minuscules seules).
6. **Hors modèle** : le modèle ne reçoit ni ne produit de fiche ; le conducteur la lit de l'état d'identité, il ne la déduit pas du texte.

## 4. Points à arbitrer avant tout branchement

| # | Point | Constat | Proposition |
|---|---|---|---|
| A | **Résolution par nom** | Quand `player_licence` est nul, la jointure se fait sur le **nom normalisé** (prénom nom ou nom prénom), avec `LIMIT 1` et un tri (slug actif, joueur actif, ancienneté). Deux joueurs de même nom normalisé peuvent être confondus | Pour la mémoire, **n'accepter une fiche que si la résolution passe par la licence** ; sinon traiter comme « sans fiche ». À valider avec Fanzone : cela touche le joueur 100 % club sans licence |
| B | **Joueur sans fiche** | `_nils_fiche_active_compte` rend `NULL` : 7 comptes liés sans fiche relevés à l'audit du 20/10 | Pas de fiche sur le tour ; lecture de la portée `_compte` seule ; aucune écriture de fiche |
| C | **Acheminement FanZone → EOS** | Les deux bases sont séparées. L'écrivain EOS ne peut pas interroger les rattachements | Reprendre le **sceau d'identité déjà posé** par le conducteur : l'appel à l'écrivain reçoit `sceau.joueur_id` calculé par `_nils_fiche_active_compte`, jamais une valeur du modèle ni du message. Contrôle de non-contournement par un test (livrable 2) |
| D | **Changement de joueur actif en cours de session** | `profiles.linked_player_*` peut changer entre deux tours | Fiche figée par tour ; le tour suivant relit la fiche active. À confirmer : la session ne doit pas mélanger deux fiches dans un même tour |
| E | **Mineurs et comptes parent/enfant** | Un compte parent peut avoir la fiche d'un enfant active (`relation` ≠ `self`) | Dans le périmètre E2 synthétique : fiches de test uniquement. Avant bêta : règle explicite de consentement et d'affichage (« Ce que NILS retient de toi » par fiche) |

## 5. Demande ciblée au responsable Fanzone (à transmettre par Kris)

Objet : lecture avec vous du code d'identité utilisé par NILS (lecture seule, aucune modification demandée).

**Fichiers à examiner** (projet FanZone `bsshyplwqurmsyvbvybz`, Edge Functions, noms relevés dans la liste, code non lu par CORE) :

| Priorité | Fonction | Pourquoi |
|---|---|---|
| 1 | `nils-chat-v2` (v47) | Point d'entrée du chat : où le `compte` et le joueur sont déterminés, comment le JWT est vérifié (la fonction est déclarée sans vérification JWT au niveau plateforme, `verify_jwt = false` : à vérifier qu'elle l'applique dans son code) |
| 2 | `chat-analyse` (v235) | Même question : identité, joueur actif, transmission à n8n |
| 3 | `nils-profil` (v39, JWT vérifié) | Profil et rattachement du joueur |
| 4 | `nils-chat` (v43) | Ancienne version : confirmer qu'elle n'est plus appelée, ou qu'elle applique les mêmes contrôles |
| 5 | `nils-resume`, `nils-voix` | Seulement si elles transmettent une identité à n8n |
| 6 | `fanzone-magic-link` | Seulement pour confirmer que l'identifiant de compte est bien l'`auth.users.id` |

**Questions précises** :
1. Où et comment le `compte` est-il tiré du JWT avant l'appel à n8n ? Peut-il être surchargé par un champ du corps de la requête ?
2. Comment le joueur actif est-il choisi (`profiles.linked_player_*`) et peut-il être modifié par le client dans la requête du chat ?
3. Que transmet l'Edge Function à n8n pour l'identité (compte, joueur, session) et sous quelle forme (casse, format) ?
4. La résolution par nom normalisé (`_nils_fiche_active_compte`, sans licence) est-elle acceptable pour la mémoire, ou doit-on l'écarter (point A) ?
5. Peut-on exposer à n8n une valeur déjà scellée côté serveur (`joueur_id`) sans passer par une saisie du client ?

**Pas de demande de modification** à ce stade. La réponse alimente le livrable 2 et la ratification de SECURITY.

## 6. Limites

Le code des Edge Functions n'a pas été lu (seules leurs métadonnées). Le projet FanZone de production n'a pas été interrogé en SQL : la fonction a été lue dans « NILS FanZone Recette », copie de recette dont la conformité à la production n'est pas vérifiée. Aucune donnée de joueur lue. Aucune décision de sécurité n'est prise ici.
