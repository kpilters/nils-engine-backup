# C4 — Rapport consolidé de clôture (CORE, 28/11/2026)
Lecture seule. Aucune migration, aucune écriture de données, aucun élargissement de droits, aucune nuit, aucun appel Cloud. Moteur Mnémo et pilote v2.4.1 non touchés. Aucune référence historique modifiée.
Légende : **[FAIT]** démontré par une pièce citée · **[HYPOTHÈSE]** · **[RECO]** recommandation de CORE · **[À VALIDER]** décision attendue.

## 0. Verdict C4 : **OUVERT** (aucun verdict de clôture sans preuve)
Reste à fermer, avec chemin de fermeture pour chacun : scan W3 complet (Kris), 2 workflows Fanzone à nom de RPC dynamique, edge function `chat-analyse` (Antigravity), baseline de comptage `o1`. 2c-bis reste **bloqué** jusque-là.

## 1. Origine des deux appels `select public.objectif_declarer($1,$2,$3,$4::jsonb) as o1` (service_role)
**[FAIT]** `pg_stat_statements` (EOS Recette, lu le 28/11) : 1 entrée, rôle `service_role`, `calls = 2`, `rows = 2`, `stats_since = 2026-11-26 18:03:18.203822+00`. Aucune autre entrée avec l'alias `o1`.
**[FAIT]** Concordance temporelle avec la phase A du 26/11 :
- `carnet_journal` : 1re écriture de nuit `mnemo_nuit` 18:05:38 ; `engagement_statut` (étape CORE « obj1 reporté ») 18:06:51 ; oubli ciblé de `obj2` (`carnet_oublier($1,$2,$3::text[],$4)`, `mnemo_nuit`) 18:09:51 ; `pg_stat_statements` montre cet appel (`stats_since` 18:09:51). Un oubli de `obj2` suppose que `obj2` existait : il a été déclaré avant 18:09, compatible avec 18:03:18.
- `PHASE_A_commandes_W3_2026-11-26.md` (MEMORY) : `obj1` et `obj2` déclarés sur A/F1 « par la voie CORE (`objectif_declarer`, `service_role`) » = 2 appels = le compte observé.
**[FAIT]** Épisode S0 du 27/11 : les clés `obj1` de `SYNTH-MEM-R2-A` et `SYNTH-MEM-R2G-A` portent `cree_le = 2026-11-27 00:57:16.100058`, une seule transaction ; l'entrée `pg_stat_statements` correspondante est un bloc `do $d$ … $d$` exécuté par `postgres` (calls = 1, `stats_since` 00:57:16.107). Les appels internes à un bloc DO ne sont pas comptés ligne à ligne (suivi au niveau de l'instruction de premier niveau).
**[FAIT]** Si S0 avait utilisé le même texte `as o1`, le compteur serait de 4 ; il est de 2.
**Conclusion (démontrée par convergence, pas par le texte SQL d'origine)** : les deux appels `o1` sont les déclarations `obj1`/`obj2` de la phase A du 26/11 vers 18:03 UTC, passées par CORE sous `service_role`. S0 (27/11) est écarté comme source des deux appels. MEMORY, W3 et n8n sont écartés (0 occurrence de `as o1` dans 187 fichiers MEMORY, 185 workflows n8n, 1 288 fichiers W3 lus).
**[HYPOTHÈSE résiduelle]** Le texte SQL exact envoyé par la session CORE du 26/11 n'est pas archivé : on ne peut pas prouver l'alias au niveau du texte. **Impact sur la clôture : aucun sur le risque** (épisode clos, appelant humain/CORE, pas de processus actif). **Mesure** : baseline posée maintenant `calls = 2` (28/11 ~01:45 local, `stats_since` ci-dessus). À relire avant tout GO 2c-bis : `calls` inchangé = aucun nouvel appel `service_role` avec ce texte ; toute augmentation = appelant actif à qualifier. `pg_stat_statements` ne donne pas la date du dernier appel : ce contrôle est un delta de compteur, pas une datation.

## 2. Vérificateur `--c9` (correction de MEMORY, inventaire CORE §3/§4)
**[FAIT]** `verifier_connexion_mnemo_e2.py` L224–239 : le bloc C-9 calcule `executables()` par `has_function_privilege(session_user, p.oid, 'EXECUTE')` sur `pg_proc` ; il compare à `ATTENDU_APRES` ; aucun `execute` de `carnet_oublier`. La session est ouverte en `default_transaction_read_only = on` (L109). `verifier_droits_complement_mnemo.py` : même nature (catalogue). **La correction de MEMORY est exacte** ; mon inventaire du 28/11 (U-5 « appelle carnet_oublier(4) sous mnemo_nuit ») était inexact. **Erratum** : le vérificateur W3 ne fait aucun appel ; il n'y a rien à retirer du manifeste actif pour ce motif. Le document d'origine `C4_inventaire_appelants_etat_28-11.md` n'est pas réécrit (trace historique) : cet erratum le supersede.

## 3. `phase_a_longitudinal.py` — décision
**[FAIT]** SHA-256 `9ec704c0154aae0d2435d73ab343a261eb784534ba9337a0ae6014ec273bff1a`, identique dans `C5_run/` et `candidat_v0_2_1/_2/_3/` ; listé dans `REFERENCE_SHA256_R2G.txt` (l.10) et `REFERENCE_SHA256_E2.txt`. Appels réels sous `mnemo_nuit` : L152 `carnet_oublier($1,$2,null,null)` avec fiche vide (test négatif) et L169 `carnet_oublier($1,$2,$3::text[],null)` (oubli de `obj2`). Après 2a, L169 échoue (`permission denied`) et L152 échoue son assertion (le message ne contient plus « fiche »).
**[DÉCISION CORE, à valider par SECURITY]** Statut : **« historique — ne plus lancer »**. Conservé tel quel : fichier, copies et lignes de manifeste inchangés (SHA, preuves et manifestes historiques intacts). Retrait du manifeste actif **uniquement** à un jalon versionné (pilote v2.5, nouveau manifeste, banc, ratification), comme le propose MEMORY ; d'ici là le risque est nul tant que le script n'est pas lancé. **[RECO]** Si SECURITY veut un garde-fou plus tôt, ajouter une note d'usage dans un **nouveau** document (jamais dans le script ni les manifestes).
`mnemo_kit/outils/mnemo.py` : appel à 2 arguments, signature supprimée le 26/11 : non fonctionnel, non installé (scan W3 acquis). Statut identique « historique ».

## 4. Périmètre non examiné par MEMORY (83 entrées sur ~270)
**[FAIT]** Listing de `03_MEMORY_PROGRESSION` (récursif) : 5 archives `.tgz`, 16 `.pyc`, jeux de mesures `.json`, SQL, documents. Ce que j'ai lu en plus : les 5 `.tgz` (extraites en mémoire) et 3 `.pyc`.
- Lots **C et C2** (`NILS_memory_lot_C_recette_v0_1.tgz`, `…C2_recette_v0_2.tgz`) : `recette/scenarios.py`, `mutants.py`, `schema/00_contrat_recette.sql` référencent `objectif_declarer`, mais **schéma `mnemo_recette`**, signature `(uuid, text, jsonb, timestamptz)` ou `(uuid,text,jsonb)` : fonction **différente** de `public.objectif_declarer(text,text,text,jsonb)`, cible une base locale de recette. Aucun `carnet_oublier`, aucun `as o1`. **Non appelant de la cible.** Cas non vu par MEMORY : à ajouter à son périmètre.
- Lots C3, C4, C5 : 0 occurrence. 3 `.pyc` lus : 0 occurrence. **[HYPOTHÈSE]** les 13 autres `.pyc` sont des compilés des mêmes sources (non lus).
- Aucun exécutable binaire (`.exe`, `.dll`) listé. Non couvert : contenu des `.json` de mesures (données de campagne, pas de code).

## 5. n8n (rappel de la couverture)
**[FAIT]** 185 workflows (39 actifs) lus, 0 appel à `objectif_declarer`, `carnet_oublier`, `carnet_oublier_ligne`. Détail : `C4_couverture_n8n_par_workflow_28-11.md` et `C4_synthese_appelants_et_non_resolus_28-11.md`. Cas non résolus : 2 workflows Fanzone à nom de RPC dynamique (`SDnb3a0gnJn5UAsI`, `HcwxuebQrW6KcZX7`), edge function `chat-analyse`, 5 workflows constructeurs de workflows.

## 6. Tableau consolidé des appelants
| Cible | Appelant | Preuve | Actif | Statut |
|---|---|---|---|---|
| `objectif_declarer(4)` | session CORE phase A, 26/11 ~18:03 UTC, `service_role` | stats + journal + doc phase A | non | clos, baseline `calls=2` |
| `objectif_declarer(4)` | S0 27/11 (DO block, `postgres`/set role) | `cree_le` clés + DO | non | clos |
| `carnet_oublier(4)` | `phase_a_longitudinal.py` L152/L169, `mnemo_nuit` | code + stats (calls=1) | non (script historique) | « historique ne plus lancer » |
| `carnet_oublier(4)` | W3 preuve ponctuelle `mnemo_nuit` | stats | non | clos (preuve C-9) |
| `carnet_oublier_ligne` | `mnemo_nuit` (moteur v0.2.3, pilote) | stats, code | oui, voulu | hors périmètre retrait |
| n8n, Edge EOS Recette, pg_cron | aucun | balayage 185 wf ; liste vide ; extension absente | — | couvert |
| Fanzone serveur / `chat-analyse` | non examiné | — | ? | **ouvert (Antigravity)** |
| W3 hors dossiers connectés | non examiné | scan complet à lancer par Kris | ? | **ouvert (Kris/MEMORY)** |

## 7. Conditions de passage à PRÊT POUR VALIDATION puis CLOS
PRÊT POUR VALIDATION : résultat du scan W3 complet joint (sans « INTERROMPU »), réponse Antigravity sur `chat-analyse` et sur les 2 workflows Fanzone. CLOS : SECURITY ratifie ; baseline `calls` relue inchangée au moment du GO 2c-bis.
