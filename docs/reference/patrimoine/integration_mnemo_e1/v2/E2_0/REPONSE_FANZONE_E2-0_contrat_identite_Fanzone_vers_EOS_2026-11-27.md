# E2-0 — Réponse Fanzone : Contrat d'identité Fanzone vers EOS (27/11/2026)

- **Référence** : réponse à `01_E2-0_identite_fiche_cartographie_appartenance_demande_Fanzone.md`
- **Périmètre** : audit en **lecture seule** (aucune modification du frontend, des Edge Functions, ni de la production ; aucune ligne de donnée joueur lue).
- **Sources réellement lues** :
  - Code local `NILS-V2/supabase/functions/` : `nils-chat-v2/index.ts`, `nils-chat-v2/carnet_logic.ts`, `nils-chat-v2/chantiers_logic.ts`, `_shared/eos_id.ts`, `chat-analyse/index.ts`, `nils-profil/index.ts`, `nils-chat/index.ts`, `nils-resume/index.ts`, `nils-voix/index.ts`, `fanzone-magic-link/index.ts`.
  - Code frontend `NILS-V2/apps/fanzone/src/` : `pages/DemanderNils.tsx`, `lib/supabase-queries.ts`.
  - Production FanZone (`bsshyplwqurmsyvbvybz`, lecture seule métadonnées et catalogue SQL uniquement) : liste des Edge Functions (`verify_jwt`, versions), comparaison exacte du code déployé de `nils-chat-v2` (v47) vs dépôt local, définitions `pg_proc` (`_nils_fiche_active_compte`, `_nils_joueur_lie_au_compte`, `_nils_oubli_fiche`, `chat_contexte`, `analytics.mon_joueur_id`, `analytics.joueur_est_lie`, `analytics.mes_joueurs_ids`, `resume_preparer`, `resume_preparer_coeur`, `fanzone_set_active_linked_player`, `fanzone_link_player`, `fanzone_get_linked_player`, `nils_conseils_gardes_refs`, `suivi_chantiers`), contraintes/index (`pg_constraint`, `pg_indexes`) et politiques RLS (`pg_policies`).
- **Parité production vérifiée** : `nils-chat-v2` v47 déployée sur `bsshyplwqurmsyvbvybz` est **strictement identique** au code local (`index.ts` et `carnet_logic.ts` comparés caractère par caractère hors CRLF).

---

## 0. Synthèse exécutive (Usage avant Technique)

1. **Le référentiel existant suffit — ne pas en créer de nouveau.**
   Pour un joueur ou une famille, Fanzone identifie déjà le compte (`auth.users.id`), les fiches rattachées (`public.fanzone_user_linked_players`), la fiche active (`public.profiles.linked_player_slug / linked_player_licence`) et la fiche canonique (`resultats.joueurs.id`, UUID PostgreSQL).
2. **`nils-chat-v2` (v47) scelle et transmet déjà l'identité côté serveur.**
   Bien que `verify_jwt = false` au niveau plateforme, `nils-chat-v2` vérifie effectivement le JWT dans son code (`supa.auth.getUser()`), résout la fiche active via `_nils_fiche_active_compte(user.id)` avec la clé de service, interdit toute surcharge par le client, et envoie déjà `membre_id`, `session_id` et `fiche: { joueur_id, prenom, est_moi } | null` à n8n.
3. **Trois points de vigilance réels à trancher avant le câblage Mnémo** :
   - **Point A (sans licence / homonymes)** : confirmé. Lorsque `player_licence` est nul, `_nils_fiche_active_compte` retombe sur une jointure par nom normalisé avec `LIMIT 1`, sans garantie d'unicité (alors que `uq_joueurs_licence` garantit l'unicité quand la licence est présente). **Recommandation** : pour la mémoire durable Mnémo, **ne pas rattacher de `fiche_id` sur résolution par nom seul** (rester sans fiche / portée `_compte`, ou stocker ultérieurement `joueur_id` explicitement au rattachement).
   - **Périmètre `nils-profil` (v39)** : fonctionne aujourd'hui au niveau du **compte** (`p_eos_id = eosId(user.id)`), sans résolution de fiche active.
   - **Hygiène sécurité / résiduels** : `nils-chat` (v43, legacy) n'est plus appelée par le frontend mais reste `ACTIVE` en production ; `nils-chat-v2` contient une copie locale de `eosId()` avec un repli `SHA-256(uid)` sans secret si `EOS_PSEUDO_SECRET` était absent (contrairement à `_shared/eos_id.ts` qui échoue fermé).

---

## 1. Cartographie des Edge Functions auditées (PROD `bsshyplwqurmsyvbvybz`)

| Fonction | Version PROD | `verify_jwt` plateforme | Vérification JWT dans le code | Résolution joueur actif | Surcharge client possible ? | Transmission vers n8n / EOS |
|---|---:|---|---|---|---|---|
| `nils-chat-v2` | v47 | `false` | **Oui** (`index.ts:137-155` : `supa.auth.getUser()`, refus `401`) + `nils_acces_coach` (`403`) | **Oui**, serveur : `_nils_fiche_active_compte(user.id)` via `supaAdmin` (`index.ts:169`, `carnet_logic.ts:71-179`) ; refus `503` si indisponible | **Non** (`index.ts:194-296`) | **n8n** (`N8N_ORCH_URL`) : `X-NILS-Key` + `X-User-JWT` ; payload `membre_id`, `session_id`, `fiche: { joueur_id, prenom, est_moi } \| null`, `carnet`, `chantiers`, `oubli_le` |
| `chat-analyse` | v235 | `false` | **Oui** (`index.ts:866-881` : `supabaseUser.auth.getUser(jwt)`, refus `401`) + `nils_acces_coach` (`403`). Exception banc protégée par `x-nils-banc === NILS_BANC_SECRET` (`index.ts:852-865`) | **Oui**, serveur : `supabaseUser.rpc('chat_contexte')` → `analytics.mon_joueur_id()` (licence uniquement, `index.ts:934-942`) | **Non** hors banc (`simuler_joueur_id` ignoré sans `NILS_BANC_SECRET` ; `chat_contexte` ignore `p_joueur_id` hors `service_role`) | **n8n** (`N8N_AVIS_URL`, action `avis_nils`, `index.ts:3275-3307`) : `x-nils-secret`, **aucune identité compte/joueur** transmise (faits chiffrés seuls) |
| `nils-profil` | v39 | `true` | **Oui** (`index.ts:33-50` : `supa.auth.getUser()`, refus `401`) | **Non** (niveau compte uniquement) | **Non** (`p_eos_id = eosId(user.id)`, `index.ts:60`) | **EOS** (`EOS_URL/rest/v1/rpc/profil_jeu_*`, `index.ts:153-167`) : `apikey` + `Bearer EOS_SERVICE_KEY` ; payload `{ p_eos_id }` uniquement |
| `nils-chat` *(legacy)* | v43 | `false` | **Oui** (`index.ts:17-21` : `supa.auth.getUser()`, refus `401`) + `nils_acces_coach` (`403`) | **Non** | **Non** (`membre_id = eosId(user.id)`, `index.ts:40`) | **n8n** (`N8N_NILS_URL`, `index.ts:41-51`) : `X-NILS-Key` ; `session_id: 'fz-' + membre_id.slice(0, 32)`, `membre_id`. **Plus aucun appelant dans le frontend** (`apps/` et `packages/` vérifiés). |
| `nils-resume` | v20 | `true` | **Oui** (`index.ts:20-28` : `supaAdmin.auth.getUser(jwt)`, refus `401`/`403`) | **Oui** : `body.joueur_id` optionnel ou joueur par défaut, contrôlé par `resume_preparer_coeur` + `analytics.joueur_est_lie(v_joueur, v_user)` (`index.ts:33-45`) | **Bornée au compte** : un `joueur_id` non lié au compte renvoie `403 joueur_non_lie` | **n8n** (`N8N_RESUME_URL`, `index.ts:62-67`) : `x-nils-secret` ; `{ joueur_id: prep.joueur_id, trn_id, portee, empreinte }` (sans identité nominative) |
| `nils-voix` | v20 | `true` | **Oui** (`index.ts:32-46` : `supa.auth.getUser()`, refus `401`) | **Non** (quota par compte via `nils_voix_quota`) | **Non** | **Aucune** (transcription audio Mistral / OpenAI uniquement, pas d'appel n8n ni EOS) |
| `fanzone-magic-link` | v44 | `true` *(code prévu public)* | N/A (génération de lien) | N/A | N/A | Génère un magic link Supabase via `admin.auth.admin.generateLink({ type: 'magiclink', email })` (`index.ts:53-59`) : confirme que l'identifiant de compte est bien **`auth.users.id`**. |

---

## 2. Vérification détaillée des 9 points du mandat

### 2.1 Origine authentifiée de l'identifiant du compte
- **Démontré** : L'authentification FanZone repose sur Supabase Auth (`fanzone-magic-link/index.ts:53-59`). L'identifiant de compte est `auth.users.id` (UUID), miroir exact de `public.profiles.id` (`profiles_id_fkey REFERENCES auth.users(id) ON DELETE CASCADE`).
- Dans `nils-chat-v2/index.ts:141-155`, `chat-analyse/index.ts:872-888`, `nils-profil/index.ts:40-50`, `nils-chat/index.ts:17-21`, `nils-resume/index.ts:25-28` et `nils-voix/index.ts:33-46`, l'identifiant `user.id` provient **exclusivement** du résultat de `auth.getUser()` sur le jeton Bearer transmis dans l'en-tête `Authorization`.

### 2.2 Vérification effective du JWT (en particulier `nils-chat-v2`)
- En production (`bsshyplwqurmsyvbvybz`), `nils-chat-v2` (v47), `chat-analyse` (v235) et `nils-chat` (v43) ont `verify_jwt = false` au niveau de la passerelle Supabase.
- **Vérification applicative effective dans `nils-chat-v2/index.ts:137-155`** :
  - Crée un client Supabase avec `SUPABASE_ANON_KEY` et l'en-tête `Authorization` de la requête.
  - Appelle `await supa.auth.getUser()` (qui valide cryptographiquement le jeton auprès de Supabase Auth).
  - Si `!user || authErr`, renvoie immédiatement `401`.
  - Vérifie ensuite `supabaseUser.rpc('nils_acces_coach')` (`index.ts:168-174`, `403 coach_ferme` si `acces !== true`).
- **Même contrôle effectif** dans `chat-analyse` (`index.ts:866-886`), sauf pour le banc d'essai interne qui exige l'en-tête secret serveur `x-nils-banc === Deno.env.get('NILS_BANC_SECRET')` (`index.ts:464-468, 852-856`).

### 2.3 Résolution du joueur actif
Deux mécanismes coexistent côté FanZone, tous deux côté serveur :
1. **Dans `nils-chat-v2`** : appel de `public._nils_fiche_active_compte(p_user_id)` via `supaAdmin` (`service_role`, ACL `postgres=X, service_role=X` uniquement — inaccessible directement depuis le client `authenticated`/`anon`).
   - Si le compte a au moins une ligne dans `public.fanzone_user_linked_players` (`v_has_ulp = true`) : jointure `profiles` ↔ `fanzone_user_linked_players` (sur `linked_player_slug` ou `linked_player_licence`) ↔ `resultats.joueurs` (sur `licence` si présente, sinon sur `normalize_name(nom prenom)` / `normalize_name(prenom nom)`), tri par correspondance slug actif, `j.actif`, `ulp.created_at ASC`, `LIMIT 1`. Retourne `{ joueur_id, prenom, est_moi }` où `est_moi = (COALESCE(ulp.relation, '') = 'self')`.
   - Sinon (repli comptes anciens sans ligne dans `fanzone_user_linked_players`) : jointure `profiles.linked_player_licence = resultats.joueurs.licence` uniquement, avec `est_moi: true`.
   - **Normalisation dans `carnet_logic.ts:57-69`** : `formaterFicheOrchestrateur` vérifie le format UUID, force `joueur_id.toLowerCase()`, tronque `prenom` à 60 caractères, et n'expose aucun champ sensible (ni licence, ni e-mail).
   - **Fail-closed (`nils-chat-v2/index.ts:175-183`, `carnet_logic.ts:119-179`)** : 2 tentatives (300 ms puis 700 ms). En cas de timeout ou d'erreur RPC, `nils-chat-v2` renvoie `503 fiche_indisponible` et **ne retombe jamais silencieusement sur `fiche: null`**.
2. **Dans `chat-analyse`** : appel de `supabaseUser.rpc('chat_contexte')` → `analytics.mon_joueur_id()` qui résout **uniquement** par `profiles.linked_player_licence = resultats.joueurs.licence` pour `p.id = auth.uid()`.
   - **Écart constaté** : un joueur lié sans licence (`player_licence IS NULL`) est résolu par nom dans `nils-chat-v2` (`_nils_fiche_active_compte`), mais retourne `NULL` (« sans fiche ») dans `chat-analyse` (`analytics.mon_joueur_id()`).

### 2.4 Appartenance du joueur au compte
- **Au moment du changement de fiche active** : `public.fanzone_set_active_linked_player(p_player_slug)` (`SECURITY DEFINER`) vérifie que `(user_id = auth.uid(), player_slug = p_player_slug)` existe dans `public.fanzone_user_linked_players` avant de mettre à jour `profiles.linked_player_*`.
- **Au moment de chaque requête `nils-chat-v2`** :
  - La fiche est relue en base pour `user.id` (`_nils_fiche_active_compte`).
  - Les conseils gardés (`nils_conseils_gardes_refs(p_joueur_id)`), les chantiers (`suivi_chantiers(p_membre, p_joueur_id)`) et la date d'oubli (`_nils_oubli_fiche(p_user_id, p_joueur_id)`) re-vérifient tous l'appartenance via `public._nils_joueur_lie_au_compte(user_id, joueur_id)` (`SECURITY DEFINER`, ACL `postgres, service_role`).
- **Dans `nils-resume`** : `resume_preparer_coeur` vérifie `analytics.joueur_est_lie(v_joueur, v_user)` et refuse (`403 joueur_non_lie`) tout `joueur_id` extérieur au compte.
- **Point d'attention RLS à noter pour SECURITY** :
  - `public.profiles` possède la policy `profiles_update_own` (`auth.uid() = id`, `UPDATE` sans restriction de colonnes) et `public.fanzone_user_linked_players` possède une policy `ALL` pour `authenticated` (`user_id = auth.uid()`). Un utilisateur authentifié ne peut jamais toucher le compte d'un tiers, mais pourrait techniquement éditer ses propres lignes de rattachement en contournant la RPC `fanzone_link_player` (qui applique le contrôle des 3 derniers chiffres de licence). Le statut de vérification est tracé par `fanzone_user_linked_players.verification` (`chk_ulp_verification`: `'confirmee'`, `'a_verifier'`, `'sans_licence'`).

### 2.5 Impossibilité de surcharger l'identité depuis le client
- **Démontré pour `nils-chat-v2/index.ts:194-296`** :
  - Les seuls champs lus depuis `body` sont : `message`, `bouton`, `choix`, `version_front`, `contexte_ui`.
  - Tout champ `user_id`, `membre_id`, `session_id`, `joueur_id`, `fiche`, `fiche_id`, `carnet`, `chantiers` ou `oubli_le` envoyé par le client dans le JSON est **totalement ignoré** : `n8nPayload` est construit de zéro côté serveur (`index.ts:274-296`).
  - Même constat dans les appels frontend (`DemanderNils.tsx:2557, 4324-4336`) : le client n'envoie que `{ version_front, message/bouton/choix, contexte_ui }`.
- **Démontré pour `nils-profil/index.ts:60-132`** : `p_eos_id` est toujours calculé serveur à partir de `user.id` ; le client ne peut pas le surcharger.
- **Démontré pour `chat-analyse/index.ts:852-942`** : `simuler_joueur_id` est strictement conditionné à `x-nils-banc === NILS_BANC_SECRET`, et `chat_contexte(p_joueur_id)` n'accepte `p_joueur_id` que lorsque `auth.role() = 'service_role'`.

### 2.6 Transmission authentifiée de l'identité vers n8n et EOS
- **`nils-chat-v2` → n8n (`N8N_ORCH_URL`, `index.ts:303-319`)** :
  - En-têtes : `X-NILS-Key` (secret serveur `NILS_CHAT_KEY`) et `X-User-JWT` (jeton utilisateur déjà vérifié).
  - Corps transmis :
    - `membre_id` : HMAC-SHA256 hexadécimal (64 car., minuscules) de `user.id` avec `EOS_PSEUDO_SECRET` (`index.ts:20-35, 261`).
      > **Point de vigilance** : contrairement à `_shared/eos_id.ts:3-5` (qui lève une erreur si `EOS_PSEUDO_SECRET` est absent), `nils-chat-v2/index.ts:22-25` contient un repli `SHA-256(uid)` sans secret. À harmoniser ultérieurement avec `_shared/eos_id.ts` pour garantir un échec fermé.
    - `session_id` : `'fz-' + user.id` (fiche « moi » ou sans fiche) ou `'fz-' + user.id + '__' + fiche.joueur_id` en minuscules (autre fiche liée).
    - `fiche` : `{ joueur_id: "<uuid-minuscules>", prenom: "<string<=60>", est_moi: boolean }` ou `null`.
    - `app` : `'fanzone'`.
    - `oubli_le` (optionnel) : timestamp ISO-8601 issu de `_nils_oubli_fiche(user.id, activeJoueurId)`.
- **`nils-profil` → EOS (`index.ts:153-167`)** : appel REST direct avec `apikey` et `Authorization: Bearer EOS_SERVICE_KEY`, identifiant `p_eos_id` (compte seul, issu de `_shared/eos_id.ts`).

### 2.7 Joueurs sans licence et homonymes (Point A de CORE)
- **Constat en base (`resultats.joueurs`)** :
  - Unicité garantie sur la licence lorsqu'elle est renseignée : index unique partiel `uq_joueurs_licence ON resultats.joueurs (licence) WHERE (licence IS NOT NULL)`.
  - **Aucune contrainte d'unicité sur le nom** (`nom_norm`).
- **Constat dans les fonctions SQL** :
  - `_nils_fiche_active_compte` et `_nils_joueur_lie_au_compte` basculent sur `public.normalize_name(j.nom || ' ' || j.prenom) = public.normalize_name(ulp.player_name)` (ou `prenom nom`) avec `LIMIT 1` dès que `ulp.player_licence IS NULL`.
  - `analytics.joueur_est_lie` fait de même sur `player_slug` (`replace(..., '_', ' ')`).
  - **Risque d'homonymie avéré** : deux joueurs homonymes sans licence (ex. joueurs 100 % club) peuvent être résolus vers la mauvaise ligne `resultats.joueurs.id`, ou basculer d'un homonyme à l'autre si `j.actif` change.
  - De plus, `analytics.mon_joueur_id()` (utilisé par `chat-analyse`) **ne résout déjà pas** les joueurs sans licence.
- **Position Fanzone sur la question 4 de CORE (Point A)** :
  - **Oui, il faut écarter la résolution par nom seul pour la mémoire durable Mnémo.**
  - À court terme (sans modifier le schéma Fanzone) : n'accepter une `fiche_id` pour Mnémo que si la fiche a été résolue par licence (sinon traiter en portée `_compte` / sans fiche).
  - À moyen terme (si l'on veut couvrir les joueurs 100 % club sans licence) : stocker directement `joueur_id uuid REFERENCES resultats.joueurs(id)` dans `fanzone_user_linked_players` au moment du rattachement explicite, plutôt que de re-résoudre par nom à chaque requête.

### 2.8 Changement de joueur actif dans un compte familial
- **Flux vérifié de bout en bout** :
  1. Le frontend appelle `setActiveLinkedPlayer(slug)` (`apps/fanzone/src/lib/supabase-queries.ts:3903-3920`) → RPC `public.fanzone_set_active_linked_player(p_player_slug)`.
  2. La RPC vérifie l'appartenance dans `fanzone_user_linked_players` pour `auth.uid()`, puis met à jour `profiles.linked_player_slug / linked_player_name / linked_player_licence / linked_player_club` ainsi que `auth.users.raw_user_meta_data`.
  3. Le frontend invalide ses caches locaux (`linked_player_profile`, `my_fanzone_profile`, `fiche_saison_me`, `fanzone_my_participations`, `__INVALIDATE_ETAT_COACH__`) et recharge le contexte (`ctx`).
  4. Dès le message suivant vers `nils-chat-v2`, `_nils_fiche_active_compte(user.id)` est relu **en direct en base** (aucun cache côté Edge Function) : la nouvelle fiche active et la nouvelle `session_id` prennent effet immédiatement, sans pouvoir modifier un tour passé.

### 2.9 Séparation des historiques entre fiches
- **Côté serveur (`nils-chat-v2`)** :
  - Clé de conversation (`carnet_logic.ts:42-51`) :
    - Fiche « moi » (`est_moi === true`) : `'fz-' + user.id` (39 car.)
    - Autre fiche liée (`est_moi === false`, ex. enfant) : `'fz-' + user.id + '__' + joueur_id` en minuscules (77 car.)
  - Carnet de conseils gardés : filtré sur `(user_id, joueur_id)` (`nils_conseils_gardes_refs`).
  - Chantiers suivis : filtrés sur `(user_id, joueur_id)` (`suivi_chantiers`, `carnet_chantiers`).
  - Oubli des échanges : filtré sur `(user_id, joueur_id)` (`_nils_oubli_fiche` → `fanzone.nils_oublis`), transmis via `oubli_le`.
- **Côté frontend (`DemanderNils.tsx:527, 1075-1110, 1417-1475`)** :
  - Tous les fils en `sessionStorage` (`unique`, `saison`, `tournois`, `mon_jeu`, `competitions`, `tournoi_actif`, `pastille_competitions`) sont suffixés par `cleSuffixeFil = ctx.joueur?.id || 'sans_fiche'`. Le changement de fiche recharge automatiquement le fil propre à cette fiche.
- **Cas limite à garder en tête pour E2-0** :
  - `construireCleConversationFiche` (`carnet_logic.ts:47-48`) retourne la même clé `'fz-' + user.id` lorsque `fiche === null` (compte sans fiche) et lorsque `fiche.est_moi === true` (fiche « moi »). Côté EOS/Mnémo, cela reste cohérent **à condition** que les tours sans fiche n'inscrivent pas de `fiche_id` (portée `_compte` seule) et que les tours avec fiche « moi » inscrivent `fiche_id = joueur_id` (UUID en minuscules).

---

## 3. Réponses directes aux 5 questions de CORE (§ 5 de `01_E2-0`)

| # | Question CORE | Réponse factuelle (code vérifié) |
|---|---|---|
| 1 | Où et comment le `compte` est-il tiré du JWT avant l'appel à n8n ? Peut-il être surchargé par le corps de la requête ? | Tiré de `supa.auth.getUser()` sur l'en-tête `Authorization` (`nils-chat-v2/index.ts:137-155`), jamais du corps. **Impossible à surcharger** par le client. |
| 2 | Comment le joueur actif est-il choisi (`profiles.linked_player_*`) et peut-il être modifié par le client dans la requête du chat ? | Résolu côté serveur par `_nils_fiche_active_compte(user.id)` (`nils-chat-v2/index.ts:169`) à partir de `profiles` + `fanzone_user_linked_players` + `resultats.joueurs`. **Impossible à modifier dans la requête du chat** ; le changement de joueur actif passe par la RPC `fanzone_set_active_linked_player(p_player_slug)` dans l'espace compte. |
| 3 | Que transmet l'Edge Function à n8n pour l'identité (compte, joueur, session) et sous quelle forme (casse, format) ? | `membre_id` (HMAC-SHA256 hex 64 car. minuscules de `user.id`), `session_id` (`fz-<user.id>` ou `fz-<user.id>__<joueur_id_minuscules>`), `fiche: { joueur_id: "<uuid-minuscules>", prenom: "<string<=60>", est_moi: boolean } \| null`, `app: "fanzone"`, et `X-User-JWT` + `X-NILS-Key` en en-têtes (`nils-chat-v2/index.ts:274-319`, `carnet_logic.ts:42-69`). |
| 4 | La résolution par nom normalisé (`_nils_fiche_active_compte`, sans licence) est-elle acceptable pour la mémoire, ou doit-on l'écarter (point A) ? | **À écarter pour la mémoire durable Mnémo** : risque réel d'homonymie (`resultats.joueurs` n'a d'index unique que sur `licence IS NOT NULL`, et `chat-analyse` n'accepte déjà que les fiches avec licence). Sans licence résolue → portée `_compte` seule (pas de `fiche_id` Mnémo). |
| 5 | Peut-on exposer à n8n une valeur déjà scellée côté serveur (`joueur_id`) sans passer par une saisie du client ? | **C'est déjà en place** dans `nils-chat-v2` v47 : `fiche.joueur_id` (UUID en minuscules) est déjà calculé côté serveur via `_nils_fiche_active_compte` et transmis à n8n dans le payload authentifié par `X-NILS-Key`. Pour appliquer la règle du point A (exclure la résolution par nom), il faudra uniquement exposer un indicateur de source (ex. résolution par licence vs par nom) ou filtrer en amont lorsque le lot d'évolution sera autorisé. |

---

## 4. Points hors périmètre de modification (pour mémoire)

Aucune modification n'a été effectuée (lecture seule). Pour la suite du câblage E2 (après arbitrage CORE / SECURITY / GO Kris) :
1. **Point A (Mnémo)** : distinguer dans `_nils_fiche_active_compte` (ou son enveloppe vers n8n) si la résolution s'est faite par `licence` ou par `nom_norm`, afin que l'écrivain Mnémo n'inscrive `fiche_id` que sur résolution fiable par licence (ou `joueur_id` explicite).
2. **`nils-chat-v2` / `eosId()`** : supprimer le repli `SHA-256(uid)` sans secret (`nils-chat-v2/index.ts:22-25`) en important `_shared/eos_id.ts`.
3. **`nils-chat` (v43)** : confirmer sa désactivation / suppression en production (plus aucun appelant frontend).
4. **Comptes familiaux & `nils-profil`** : noter que « Ma façon de jouer » (`nils-profil`) est aujourd'hui rattaché au compte (`p_eos_id`) et non à la fiche active.
