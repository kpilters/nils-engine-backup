# LOT 2a — C-9 : retrait de EXECUTE sur `carnet_oublier` (4 args) pour `mnemo_nuit_appel` — dossier de qualification (§7 du verdict du 28/11)

CORE — samedi 28/11/2026. EOS Recette `obaggzabonueuzgwxmja`. **Rien appliqué.** Aucune nuit, aucun appel Cloud, aucune écriture en base, aucun secret affiché.

## 1. Confirmation n8n (verdict §7-1) — lecture seule de l'instance
**Méthode** : liste des credentials (noms et types seulement, 61) ; liste des workflows (185) ; liste des workflows à nœud Postgres (`get_node_usage`, 86) ; lecture intégrale (nœuds, code, requêtes SQL) de **16 workflows distincts** puis recherche textuelle sur leur contenu complet ; recherche par mots-clés dans l'instance (« carnet », « mnémo », « oubli ») ; corroboration par les journaux Postgres/Supavisor du projet.

| Question | Constat | Preuve |
|---|---|---|
| Un credential n8n authentifie-t-il le login `mnemo_nuit` ? | **Non, aucun ne le désigne.** Aucun des 61 noms ne contient « nuit » ou « mnemo_nuit ». Un seul credential porte « Mnémo » : *NILS — Mnémo Lecture — EOS Recette* (`IrYEPXyqLy5OvWWp`, Postgres), utilisé par un seul workflow (Mnémo lecture v0.1, inactif) qui n'exécute que `carnet_lire_pour_tour`. | liste des credentials ; workflow `sTxAGrW9Zt5mpnQn` |
| Un workflow appelle-t-il `carnet_oublier` ? | **Non.** 0 occurrence de `carnet_oublier`, `carnet_oublier_ligne`, `objectif_declarer`, `mnemo_nuit` dans les 16 workflows lus. Seul workflow à toucher le carnet : Mnémo lecture (lecture seule). La recherche par mot-clé dans l'instance ne renvoie que ce workflow ; « oubli » ne renvoie rien. | grep sur le contenu complet |
| Qui écrit/supprime dans `nils_orch_tours` ? (utile à 2d) | Orchestrateur v2.9.56 et Agent v1.9.79 la lisent/écrivent ; **aucune suppression** (`DELETE`, `TRUNCATE`, opération `delete`) dans aucun des 16 workflows. | idem |
| Preuve côté base | Journaux Supavisor : pool `mnemo_nuit` démarré 4 fois le 27/11 (00:44 → 10:17), correspondant aux preuves W3/SECURITY ; aucun autre usage visible ; « permission denied to set role mnemo_nuit » : essais de `SET ROLE` refusés (cohérent). Journal carnet : 6 `oubli` portée `ligne` par `mnemo_nuit` (26–27/11, phase A, via `carnet_oublier_ligne`) ; 1 `oubli` portée `cles` par `mnemo_carnet_proprietaire`. | `carnet_journal`, `query_logs` |

**Consommateurs `service_role` (séparés ; hors périmètre 2a : le droit n'est pas retiré)** — parmi les 16 workflows lus, le credential Postgres *EOS Supabase — Service Role (EOS)* est porté par 11 workflows : Agent v1.9.79 (`5RztyH8H5o2nXvSs`), Conducteurs de banc v0.1 / v0.1.3 / v0.1.5 / v0.1.7 / v0.1.8 (×2) / v0.2.0, Conducteur v0.3.0 pilote, Banc T5 (`WlPgjREK5tIeHQci`), Orchestrateur de recette P6 (`MKsTFZ30BT9EpSj9`). Le credential *Supabase NILS · service (Default)* (HTTP) : Orchestrateur v2.9.56 et Résumé commentaires v3.2 ; *Supabase FANZONE* (supabaseApi) : Agent v1.9.79 et Compétence Calendrier (banc) ; *Postgres EOS* : Orchestrateur v2.9.56 et Conseil de jeu v0.23.6. **Aucun de ces workflows n'appelle `carnet_oublier`, `carnet_oublier_ligne` ni `objectif_declarer`** (grep sur le contenu complet). À reprendre dans 2c/C4 pour la migration de signature.

**Limites d'honnêteté**
1. Les noms d'utilisateur des credentials Postgres ne sont pas lisibles par l'API (c'est voulu) : « aucun credential sous `mnemo_nuit` » repose sur les noms, les usages lus et les journaux de connexion, pas sur la lecture du login. Le détenteur peut le vérifier d'un coup d'œil dans l'interface n8n si SECURITY l'exige.
2. 16 des 86 workflows Postgres ont été lus intégralement : toute la chaîne NILS (conducteurs, appels, Mnémo lecture, recette 58b/58c, exécuteurs A/B et banc E1, orchestrateur, agent, conseil de jeu). Les ~70 autres (EOS_INGEST, FanZone, Lab, bancs anciens, vidéos) n'ont pas été ouverts un à un ; aucun ne porte « carnet »/« mnémo »/« oubli » dans son nom ou sa description. Je les lis par lots si SECURITY juge le contrôle insuffisant.
3. Instance inchangée : aucune activation, aucune exécution lancée.

## 2. SQL exact, retour arrière
- Application : `LOT2a_C9_retrait_execute_carnet_oublier_APPLIQUER_apres_GO.sql` → `REVOKE EXECUTE ON FUNCTION public.carnet_oublier(text,text,text[],bigint) FROM mnemo_nuit_appel;`
- Retour arrière : `LOT2a_retour_arriere_GRANT.sql` → `GRANT EXECUTE … TO mnemo_nuit_appel;`
- ACL attendue après : `{mnemo_carnet_proprietaire=X/mnemo_carnet_proprietaire, service_role=X/mnemo_carnet_proprietaire}` (aujourd'hui avec `mnemo_nuit_appel=X/…` en plus).

## 3. Preuve catalogue et octroyant — transaction annulée
`LOT2a_test_catalogue_TRANSACTION_ANNULEE.sql` : exécute le REVOKE dans une transaction, relève ACL et `has_function_privilege` (faux sur `carnet_oublier`, vrai sur `carnet_oublier_ligne`, `carnet_consolider`, `nils_ordre_ligne_verifier`, faux sur `nils_ordre_ligne_oubli`, `nils_ordre_appliquer`, `objectif_declarer`, `service_role` conservé), recalcule `acl_fonctions`, puis `rollback`. **Point d'attention relevé aujourd'hui** : `postgres` est membre de `mnemo_carnet_proprietaire` avec `inherit=false`, `set=false`, `admin=true` ; l'ACL a pour octroyant `mnemo_carnet_proprietaire`. Le REVOKE peut donc être refusé ; le test l'attrape et l'écrit (`REFUSE: …`). Dans ce cas : chemin autorisé existant, **sans élargir aucune appartenance** (à décider avec SECURITY avant le GO ; c'est exactement la vérification demandée en §7-2).

## 4. Attendus E1-13
| Indicateur | Avant (référence) | Après 2a seul |
|---|---|---|
| `acl_fonctions` | `8325ba702a392ea3416bc26e5d75768b` | `dc43dfd16843766e62b4c380fb6d71f4` (calculé par SECURITY et par CORE) |
| `corps_fonctions` (nouveau) | `f1f214b98cfa8258a9d2f134967287fc` (45 fonctions, relevé de nouveau aujourd'hui : identique) | **inchangé** (2a ne touche aucun corps) |
| `contraintes` (nouveau) | `69dde66cde1cd88c15ed3beb64ae8ff7` (64 contraintes, relevé aujourd'hui) | **inchangé** |
| 9 autres `egal_*` | vrais | vrais |
Si `acl_fonctions` ≠ `dc43dfd1…` : arrêt (un autre droit a bougé).

Requêtes des deux nouveaux indicateurs (même forme lecture seule) : voir `E1-13_deux_indicateurs_ajoutes.sql`.

## 5. Vérificateur
- Retirer du manifeste actif le vérificateur historique U-5 (`verifier_droits_complement_mnemo.py`) : il attend EXECUTE accordé et serait contredit.
- Le vérificateur courant (v2.4, `ffa5436c…`) porte déjà « `carnet_oublier` : EXECUTE refusé pour `mnemo_nuit` » dans `--c9 apres` : rien à ajouter côté code. **Action MEMORY** : retirer la ligne U-5 du manifeste (nouvelle empreinte du manifeste à déposer). CORE ne modifie pas ces fichiers.

## 6. Après application (détenteur du login, aucun avant)
Appel de `carnet_oublier` sur un couple SYNTH-E2 : attendu `permission denied`, empreintes de carnet identiques. Banc pilote sur sandbox : aucune régression (le pilote n'utilise pas la fonction, test C16).

## 7. Demande
Ratifier le lot 2a. Application par CORE, GO distinct de Kris.
