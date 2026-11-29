# E2 — Préparation du lot 3 (identité et garde de fiche) — 27/11/2026

Statut : **préparation seulement. Rien n'est appliqué, aucun appel Cloud, aucune nuit.** Ne modifie ni ne retarde le lot 1. Source : `REPONSE_FANZONE_E2-0_contrat_identite_Fanzone_vers_EOS` (Antigravity), lue en entier ; les constats Fanzone sont ceux de l'audit (non revérifiés par CORE sur la production FanZone).

## 1. Décisions retenues (Kris, 23:02) et leur traduction

| Décision | Contrat pour le lot 3 |
|---|---|
| Réutiliser `resultats.joueurs.id` et l'identité déjà transmise par `nils-chat-v2` | `fiche.joueur_id` (UUID minuscule) scellé côté serveur Fanzone est la seule source. Aucun référentiel nouveau |
| Refuser la résolution par nom seul pour la mémoire personnelle | Une fiche résolue par nom ne donne **jamais** de `fiche_id` Mnémo : le tour reste en portée `_compte` |
| Exiger un rattachement effectivement vérifié | `fiche_id` n'est inscrit que si le rattachement est `verification = 'confirmee'` **et** résolu par licence (voir § 2) |
| Vérifier la réception authentifiée côté n8n | Contrôle du point d'entrée du chat (§ 3), lecture seule, à faire avant tout câblage |
| Figer la fiche sur le tour | Écrivain unique + déclencheur (§ 4) |
| Séparer fiche personnelle et compte sans fiche | Batterie de tests (§ 5) |

## 2. Ce que l'audit Fanzone change au contrat

1. **L'identité scellée existe déjà** (JWT vérifié dans le code, `fiche` calculée serveur, aucune surcharge par le client, parité prod/local v47, échec fermé 503). Rien à construire côté Fanzone pour la transmission elle-même.
2. **Le signal manquant** : la fiche transmise ne dit pas **comment** elle a été résolue (licence ou nom) ni **si** le rattachement est vérifié. Sans ces deux indications, EOS ne peut pas appliquer la règle « pas de nom seul ». Besoin à transmettre à l'équipe Fanzone, **non autorisé à construire ici** : exposer dans `fiche` un champ de source (`licence` / `nom`) et l'état `verification`. En attendant, règle d'exploitation : **aucun compte réel n'obtient de `fiche_id`** ; le lot 3 ne s'applique qu'aux comptes synthétiques SYNTH-E2 (cohérent avec SECURITY : le contrôle d'appartenance est un prérequis bêta, pas E2 synthétique).
3. **Le drapeau `verification` n'est pas digne de confiance en l'état** : `fanzone_user_linked_players` a une politique `ALL` pour `authenticated` sur ses propres lignes, et la contrainte ne limite que les valeurs. Un utilisateur peut donc écrire lui-même `confirmee` ou rattacher une fiche sans passer par `fanzone_link_player` (contrôle des trois derniers chiffres de licence). **Transmis à SECURITY** (point demandé par Kris). Effet borné pour Mnémo : le carnet est clé par (membre, fiche) et `membre_id` est dérivé du compte, donc un rattachement forgé ne donne pas accès au carnet d'un autre compte ; il peut en revanche polluer une fiche et falsifier la source de mémoire, d'où l'exigence d'un drapeau protégé avant bêta.
4. **Divergences à connaître** : `chat-analyse` ne résout que par licence, `nils-chat-v2` aussi par nom (même joueur « sans fiche » d'un côté, avec fiche de l'autre). `nils-profil` reste au niveau du compte. `eosId()` de `nils-chat-v2` retombe sur `SHA-256(uid)` sans secret si `EOS_PSEUDO_SECRET` manque : `membre_id` serait alors devinable, **à corriger avant toute donnée réelle** (demande à Fanzone). `nils-chat` (legacy, v43) est encore active : elle ne doit jamais alimenter Mnémo.

## 3. Réception authentifiée côté n8n — à vérifier (lecture seule, pas encore fait)

Fanzone envoie `X-NILS-Key` et `X-User-JWT`, plus `membre_id` (HMAC 64 hex), `session_id`, `fiche`. À contrôler dans le point d'entrée réel du chat (pas dans l'appelant E1, inactif) :
- le nœud d'entrée refuse toute requête sans `X-NILS-Key` valide ;
- `membre_id` est pris du corps authentifié, jamais d'un champ libre ni d'une requête non authentifiée ;
- cohérence déterministe : `session_id` = `fz-<uid>` ou `fz-<uid>__<joueur_id>` avec `<joueur_id>` = `fiche.joueur_id` minuscule ; sinon refus ;
- `fiche.joueur_id` doit respecter le motif UUID minuscule, sinon `fiche` est traitée comme absente (portée `_compte`), jamais corrigée en silence ;
- le jeton de tour est attribué sur le couple (membre, fiche) scellé, sans lecture du corps pour ces deux valeurs après coup.
Méthode : lecture des définitions de workflows (aucune exécution). Limite : n8n ne peut pas recalculer le HMAC (secret côté Fanzone) ; la preuve repose sur la clé partagée et la cohérence des champs.

## 4. Figer la fiche sur le tour — texte du lot 3 (voir le fichier SQL)
Conforme aux exigences SECURITY § 5 : déclencheur `BEFORE INSERT OR UPDATE OF fiche_id`, fonction SECURITY INVOKER, `search_path` vide, aucun EXECUTE ajouté ; INSERT : NULL accepté, valeur non NULL canonique ou `_compte` ; UPDATE : `IS NOT DISTINCT FROM` accepté (lignes historiques `SYNTH-FICHE-*` intactes), NULL → canonique une seule fois, tout changement d'une valeur non NULL refusé. L'écrivain `nils_tour_inscrire_fiche` met en minuscules une fois, valide, et reste write-once ; le déclencheur couvre aussi les écritures directes de `service_role`. Indicateur à ajouter à E1-13 : déclencheurs de `nils_orch_tours` (nom, `tgenabled`, empreinte du texte).

## 5. Séparation fiche personnelle / compte sans fiche — tests (SYNTH-E2, transaction annulée)
Particularité Fanzone : un compte **sans fiche** et un compte avec fiche « moi » ont la **même** clé de conversation `fz-<uid>`. Seul `fiche_id` les distingue côté EOS.
- **S1** compte sans fiche : tours en `_compte`, aucune ligne de fiche créée ; lecture = carnet compte seul.
- **S2** fiche « moi » (UUID) : le carnet de fiche et le carnet compte sont lus ; rien du carnet d'une autre fiche.
- **S3** rattachement tardif (sans fiche puis fiche « moi », même `session_id`) : les tours antérieurs restent `_compte` ; ils ne sont pas rétro-inscrits sur la fiche (échec fermé, pas de réécriture de `fiche_id`). Conséquence d'usage : la mémoire de fiche démarre au rattachement ; la mémoire de compte reste lisible.
- **S4** compte familial, enfant (`est_moi = false`, `session_id` suffixé) : carnet propre à l'enfant ; aucune fuite vers la fiche « moi » ni l'inverse ; mêmes tests que E1-03 (isolation).
- **S5** changement de fiche active entre deux messages : le tour suivant porte la nouvelle fiche, le tour passé n'est pas modifié (déclencheur : tentative d'UPDATE refusée).
- **S6** résolution par nom sans licence : `fiche_id` non inscrit (portée `_compte`) ; test applicable seulement quand Fanzone expose la source.
- **S7** `fiche.joueur_id` majuscule ou mal formé : refus fermé, tour en `_compte`, journalisé.
- **S8** un tour tenté sur la fiche d'un autre compte (même `joueur_id`, autre `membre_id`) : carnets disjoints (clé membre, fiche).
Tous : E1-13 v2 avant/après, retour arrière joint, GO distinct ; aucun appel Cloud, aucune nuit.

## 6. À demander, hors périmètre de construction ici
Équipe Fanzone : (1) champs `source` et `verification` dans `fiche` ; (2) protection de la colonne `verification` et du rattachement ; (3) suppression du repli sans secret de `eosId()` ; (4) désactivation de `nils-chat`. SECURITY : point 3 du § 2.
