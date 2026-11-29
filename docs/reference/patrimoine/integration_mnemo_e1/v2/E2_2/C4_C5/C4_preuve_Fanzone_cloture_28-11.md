# C4 — Preuve de clôture du périmètre Fanzone (lecture seule, 28/11/2026)

- **Référence amont** : `C4_synthese_appelants_et_non_resolus_28-11.md` (clôture des points non résolus **n°1**, **n°2** et **n°8 — part Fanzone**).
- **Destinataires** : **CORE** et **SECURITY** (et information **MEMORY** sur le point n°7).
- **Garanties respectées** : lecture seule stricte, aucune clé ni secret reproduit, aucune modification, aucune application, aucun déploiement, aucun appel Cloud, tâche indépendante de la qualification `02c`/`03c`.

---

## Résultat synthétique

| Point de `C4_synthese` | Périmètre Fanzone vérifié | Appelant trouvé vers `objectif_declarer`, `carnet_oublier` ou `carnet_oublier_ligne` | Statut Fanzone |
|---|---|---|---|
| **Point 1** — Workflows actifs `SDnb3a0gnJn5UAsI` et `HcwxuebQrW6KcZX7` | Vue `pro.v_releves_semaine`, fonction `pro.releves_rapidapi_a_faire`, table `pro.tournoi_sources` et corps des 9 fonctions du schéma `pro` sur FanZone PROD (`bsshyplwqurmsyvbvybz`) + Recette (`grgxjciuuysixavhsyca`) | **AUCUN** — ensemble fermé de 3 constantes SQL dans `pro` (`ingerer_leaderboard_rapidapi`, `ingerer_leaderboard_ocs_let`, `ingerer_leaderboard_lpga`), aucun appel externe ni vers EOS | **FERMÉ** |
| **Point 2** — Edge Function `chat-analyse` (appelée par l'Orchestrateur `PPrM2XhXmlwYd4Qk`) | Bundle actif déployé sur FanZone PROD (`v235`, 19 fichiers) + sources locales `NILS-V2/supabase/functions/chat-analyse/` | **AUCUN** — 60 RPC statiques toutes dans `public` FanZone, aucune variable ni URL EOS | **FERMÉ** |
| **Point 8 (part Fanzone)** — Autres Edge Functions, code front/serveur et scripts VPS Fanzone | **36/36** Edge Functions (33 déployées sur FanZone PROD dont 3 cloud-seules + 3 locales non déployées ; 0 sur FanZone Recette, EOS PROD et EOS Recette), front `apps/fanzone`, 11 scripts Python/VPS, catalogue SQL (`pg_proc`, `pg_views`, `cron.job`, `net.http_*`) | **AUCUN** — seules 2 Edge Functions contactent EOS (`nils-profil` : 6 RPC `profil_jeu_*` ; `admin-suivi-nils` : 3 RPC `nils_suivi_*`) | **FERMÉ** |
| **Point 7 (contribution)** — Origine des 2 appels `select public.objectif_declarer(...) as o1` | Recherche intégrale sur `NILS-V2` et `FanZone NILS` | **0 occurrence** exécutable de `objectif_declarer` ni du motif `as o1` ; aucune connexion Fanzone vers EOS Recette (`obaggzabonueuzgwxmja`) | **Origine externe à Fanzone confirmée** |

---

## 1. Vérification des RPC dynamiques Classements Pro (`SDnb3a0gnJn5UAsI` & `HcwxuebQrW6KcZX7`)

### 1.1 Relevés `SELECT DISTINCT` en lecture seule sur FanZone PROD (`bsshyplwqurmsyvbvybz`)
*(Sur FanZone Recette `grgxjciuuysixavhsyca`, le schéma `pro` n'existe pas : `pro_rels_recette = null`.)*

1. `SELECT DISTINCT fonction FROM pro.v_releves_semaine ORDER BY fonction;`
   → **`["ingerer_leaderboard_ocs_let"]`** *(tournoi LET actif de la semaine courante)*.
2. `SELECT DISTINCT fonction FROM pro.releves_rapidapi_a_faire(p_dry_run := true) ORDER BY fonction;`
   → **`[]`** *(aucun créneau RapidAPI échu à l'instant de la lecture ; `p_dry_run := true` garantit zéro insertion dans `pro.appels_api`)*.
3. `SELECT DISTINCT source FROM pro.tournoi_sources ORDER BY source;`
   → **`["lpga", "ocs_let", "rapidapi"]`**.

### 1.2 Preuve structurelle d'ensemble fermé (indépendante des données)
La lecture de `pg_get_viewdef('pro.v_releves_semaine'::regclass, true)` et de `pg_get_functiondef('pro.releves_rapidapi_a_faire'::regproc)` établit que la colonne `fonction` **n'est stockée dans aucune table** :
- Dans `pro.v_releves_semaine`, `fonction` est produite exclusivement par un `CASE` de littéraux constants :
  ```sql
  CASE r.source
      WHEN 'rapidapi'::text THEN 'ingerer_leaderboard_rapidapi'::text
      WHEN 'ocs_let'::text  THEN 'ingerer_leaderboard_ocs_let'::text
      ELSE 'ingerer_leaderboard_lpga'::text
  END AS fonction
  ```
- Dans `pro.releves_rapidapi_a_faire(integer, time[], time[], timestamptz, boolean)`, la boucle lit `FROM pro.v_releves_semaine v JOIN pro.tournois t ON t.id = v.tournoi_id WHERE v.source = 'rapidapi'` et restitue `fonction := r.fonction`, soit **exclusivement `'ingerer_leaderboard_rapidapi'`**.

### 1.3 Signatures, rôles et absence de chemin indirect vers EOS
Les deux workflows n8n (`SDnb3a0gnJn5UAsI` / `HcwxuebQrW6KcZX7`, ainsi que le script CLI `NILS-V2/tools/fanzone-pro/releve_pro.py`) appellent `POST https://bsshyplwqurmsyvbvybz.supabase.co/rest/v1/rpc/<fonction>` avec l'en-tête `Content-Profile: pro` sous le rôle **`service_role` FanZone** :

| Fonction appelée (`pro`, FanZone PROD) | Signature exacte | Mode / ACL | Appels internes et tables écrites | Chemin vers EOS ? |
|---|---|---|---|---|
| `pro.ingerer_leaderboard_rapidapi` | `(p jsonb, p_pays text DEFAULT 'FRA') RETURNS jsonb` | `SECURITY INVOKER` · `{postgres=X, service_role=X}` | Appelle `pro.entier_score(jsonb)` et `pro.cle_nom(text)`. Écrit uniquement dans `pro.{joueurs, joueur_sources, classement, resultats_tour, tournoi_etat}`. | **Aucun** |
| `pro.ingerer_leaderboard_ocs_let` | `(p jsonb, p_pays text DEFAULT 'FRA') RETURNS jsonb` | `SECURITY INVOKER` · `{postgres=X, service_role=X}` | Appelle `pro.entier_score(jsonb)` et `pro.enregistrer_classement(...)` (qui n'appelle que `pro.cle_nom(text)` et n'écrit que dans `pro.*`, y compris `pro.cartes`). | **Aucun** |
| `pro.ingerer_leaderboard_lpga` | `(p jsonb, p_tournament_id text, p_pays text DEFAULT 'FRA') RETURNS jsonb` | `SECURITY INVOKER` · `{postgres=X, service_role=X}` | Appelle `pro.entier_score(jsonb)` et `pro.enregistrer_classement(...)` (`pro.*` uniquement). | **Aucun** |

---

## 2. Inventaire des Edge Functions, de `chat-analyse`, du code serveur/VPS et des appels vers EOS

### 2.1 Couverture des Edge Functions sur les 4 projets Supabase
- **FanZone PROD (`bsshyplwqurmsyvbvybz`)** : **33** Edge Functions actives déployées :
  - 30 présentes dans `NILS-V2/supabase/functions/` (bundles cloud vérifiés pour `chat-analyse` v235, `nils-chat-v2` v47, `nils-profil` v39, `admin-suivi-nils` v22) ;
  - 3 présentes uniquement en cloud et lues intégralement via `get_edge_function` : `admin-resend-demo-email` (v54), `register-admin` (v55), `admin-delete-demo` (v55) — aucune n'appelle `.rpc(...)` ni EOS ;
  - 3 présentes uniquement dans le dépôt local (`brevo-unsubscribe`, `nils-analyze-match`, `process-voice`) — lues intégralement, aucun appel `.rpc(...)` ni EOS.
  - Total inspecté : **36/36 Edge Functions**.
- **FanZone Recette (`grgxjciuuysixavhsyca`)** : **0** Edge Function déployée (`[]`).
- **EOS PROD (`fidzgixyhabykqrpqjvs`)** : **0** Edge Function déployée (`[]`).
- **EOS Recette (`obaggzabonueuzgwxmja`)** : **0** Edge Function déployée (`[]`).

### 2.2 Recherche directe des cibles `objectif_declarer`, `carnet_oublier`, `carnet_oublier_ligne`
- **Code exécutable (`NILS-V2` + scripts `FanZone NILS` + bundles Edge Functions déployés)** : **0 occurrence**.
- **Catalogue SQL FanZone PROD (`bsshyplwqurmsyvbvybz`) et Recette (`grgxjciuuysixavhsyca`)** (`pg_proc`, `pg_views`, `cron.job`) : **0 fonction de ce nom** et **0 mention** dans les corps de fonctions/vues/tâches cron.
- *(Seules occurrences textuelles sur le poste : documents markdown d'architecture/spécification sous `FanZone NILS/Docs/`, non exécutables.)*

### 2.3 Tableau complet des composants Fanzone effectuant des appels RPC pertinents, dynamiques ou vers EOS

| Composant Fanzone | Cible Supabase | Rôle utilisé | Fonctions et signatures appelées | Appel direct/indirect aux 3 cibles C4 ? |
|---|---|---|---|---|
| **Edge `chat-analyse`** (`v235`, appelée par `PPrM2XhXmlwYd4Qk`) | FanZone (`SUPABASE_URL`) uniquement — **aucune config EOS** | `authenticated` (`supabaseUser`) et `service_role` FanZone (`supabaseAdmin`) | **60 RPC statiques** du schéma `public` FanZone : `chat_*` (49 fonctions), `nils_requete(jsonb,jsonb)`, `nils_acces_coach()`, `_nils_config(text)`, `_nils_est_equipe(uuid)`, `faits_saison`, `cartes_classees`, `records_joueur`, `repere_index_categorie`, `avis_nils_cache`, `avis_nils_enregistrer`, `resume_preparer`, `resume_enregistrer`, `proto_enregistrer_lecture_contexte`. Appels HTTP : OpenAI, Anthropic, webhook n8n avis/résumé. | **NON** |
| **Edge `nils-profil`** (`v39`, seul appelant joueur vers EOS) | **EOS** (`EOS_URL`, c.-à-d. EOS PROD `fidzgixyhabykqrpqjvs`) | `service_role` EOS (`EOS_SERVICE_KEY`) | `switch (action)` fermé à **6 RPC** : `profil_jeu_etat(text)`, `profil_jeu_questionnaire(text)`, `profil_jeu_repondre(text,text,jsonb/int)`, `profil_jeu_confirmer(text,text,text)`, `profil_jeu_refaire(text)`, `profil_jeu_supprimer(text)` + `GET /rest/v1/profil_jeu_restitution`. | **NON** |
| **Edge `admin-suivi-nils`** (`v22`, réservée `superadmin`) | **EOS** (`EOS_URL` ou défaut `fidzgixyhabykqrpqjvs`) | `service_role` EOS (`EOS_SERVICE_KEY`) | `if (action === ...)` fermé à **3 RPC de suivi lecture** : `nils_suivi_comptes(timestamptz,timestamptz,boolean)`, `nils_suivi_tours(text[],timestamptz,timestamptz,int,boolean)`, `nils_suivi_par_jour(int,boolean)`. | **NON** |
| **Edge `nils-chat-v2`** (`v47`) & **`nils-chat`** (`v43`) | FanZone (`SUPABASE_URL`) + webhook n8n `nils-orchestrateur` | `authenticated` + `service_role` FanZone | Sur FanZone uniquement : `nils_acces_coach()`, `_nils_fiche_active_compte(uuid)`, `nils_conseils_gardes_refs(uuid)` *(épingles UI `fanzone.nils_avis`)*, `_nils_oubli_fiche(uuid,uuid)` *(table `fanzone.nils_oublis`)*, `suivi_chantiers`, `carnet_chantiers` *(chantiers stats FanZone)*, `marquer_bilan_lu`. Puis `POST` webhook n8n (déjà couvert par le balayage CORE des 185 workflows). | **NON** |
| **Autres Edge Functions avec `.rpc(...)`** (`nils-resume` v20, `nils-voix` v20, `envoyer-email-depart` v7, `admin-departs-tableau` v1, `admin-invite-coadmin` v63, `carte-workflows-actualiser` v7) | FanZone (`SUPABASE_URL`) uniquement | `authenticated` ou `service_role` FanZone | Appels statiques : `resume_preparer`, `resume_enregistrer`, `nils_voix_quota`, `departs_email_verifier`, `departs_email_apercu_destinataire`, `departs_email_reserver`, `departs_email_terminer`, `departs_tableau_de_bord`, `get_user_id_by_email`, `supervision_carte_derniere_date`. | **NON** |
| **Front `ChatMessage.tsx:393`** (`supabase.rpc(fnName, args)`) | FanZone (`VITE_SUPABASE_URL`) | `authenticated` | Union TypeScript fermée : `'nils_noter' \| 'nils_retirer_avis' \| 'nils_garder_conseil' \| 'nils_retirer_conseil'`. | **NON** |
| **Scripts Python / VPS** (`calculer_points.py`, `cartes_club_service.py`, `verif_liaisons_club.py`, `ingestion_quotidienne_club.py`, `calendrier_federal.py`, `cartes_cycle.py`, `ffgolf_departs.py`, `releve_pro.py`, `push_joueurs.py`, `nils_cycle.py`, `interclubs_resultats.py`) | FanZone (`SUPABASE_URL`) uniquement — aucun n'adresse EOS | `service_role` FanZone | Constantes fermées FanZone : `get_epreuve_calcul_data`, `save_calcul_epreuve`, `get_uncalculated_epreuves`, `get_all_epreuves_pour_calcul`, `get_filet_epreuves`, `resultats.trouver_ou_creer_joueur`, `fanzone.{liaisons_a_verifier, liaison_confirmer_par_resultats, liaison_verification_sans_resultat, liaisons_historique_a_faire, liaisons_historique_rattrapage, liaison_historique_fait}`, `maj_hole_stats_licences`, `typer_calendrier`, `resultats.rapprocher_gp_seniors_adulte`, `resultats.{upsert_joueurs, lier_licences, resoudre_joueurs}`, `departs_enregistrer_liste`, `pro.ingerer_leaderboard_*`, `nils_post_ingestion_routine`, `resoudre_clubs`, `resoudre_interclubs_clubs`, `refresh_statut_epreuve`, `fanzone_get_daily_summary`. | **NON** |
| **SQL dynamique (`EXECUTE`), `cron.job` (21 jobs) & `net.http_*` (6 fonctions)** en base FanZone PROD | Base locale FanZone PROD | `postgres` / `authenticated` / `service_role` FanZone | 4 seules fonctions avec `EXECUTE` : `nils_requete(jsonb,jsonb)` et `nils_referentiels(jsonb)` (`SELECT` analytiques internes FanZone), `exec_sql(text)` et `admin_execute_sql(text)` (`{postgres, service_role}`, utilitaires non appelés). 6 fonctions `net.http_*` : Brevo, push web, e-mails départs. | **NON** |

---

## 3. Cas non résolus

1. **Dans le périmètre Fanzone (schéma `pro`, bases FanZone PROD & Recette, 36 Edge Functions dont `chat-analyse`, application front et scripts serveur/VPS versionnés)** :
   - **AUCUN cas non résolu (0)**. Les points **n°1**, **n°2** et **n°8 (part Fanzone)** de `C4_synthese_appelants_et_non_resolus_28-11.md` sont clos sans aucun appelant vers `objectif_declarer(4)`, `carnet_oublier(4)` ou `carnet_oublier_ligne`.
   - *Limite de méthode explicite* : concernant les scripts VPS hors Supabase, l'audit couvre l'intégralité des scripts présents dans les dépôts locaux (`NILS-V2` et `FanZone NILS`), sans connexion SSH aux machines distantes.
2. **Hors périmètre Fanzone (restent ouverts auprès de CORE, MEMORY et SECURITY tels qu'établis par `C4_synthese_appelants_et_non_resolus_28-11.md`)** :
   - **Point 5** : workflows n8n qui créent/copient des workflows via l'API n8n ;
   - **Point 7** : origine des 2 appels SQL manuels `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1` sous `service_role` sur EOS Recette (confirmés absents du périmètre Fanzone) ;
   - **Point 8 (part W3 / MEMORY)** : scripts W3 et registre `HERMES_00–04`.
