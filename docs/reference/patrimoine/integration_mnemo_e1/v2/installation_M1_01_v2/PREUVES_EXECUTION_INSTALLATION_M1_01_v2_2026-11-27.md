# Preuves — installation réelle de M1_01 v2 — EOS Recette — 27/11/2026
GO : Kris (16:07 puis 16:20) ; confirmation écrite SECURITY (diff, empreinte, méthode § 3). Périmètre : M1 seulement. Pas de M2, pas de credential, pas de connexion du nouveau login, aucun appel Cloud, aucune modification de workflow.

## Exécution
- Fichier : `M1_01_lecture_carnet_conducteur_v2_EXECUTION_v_test_false.sql`, 18 663 octets, SHA-256 attendu `c7887fed45cf787b6da15a9a9fe487594a7fbd8def97cac2e673d58ae13e0f04` (recalculé par CORE sur le fichier du dossier avant exécution : identique ; ASCII, sans CR, un saut de ligne final).
- Méthode : bloc de transport validé par SECURITY (§ 3 de sa confirmation) : le texte du fichier, saut de ligne final compris, est placé entre `$inner$ … $inner$`, la base calcule `sha256(convert_to(s,'UTF8'))` sur le texte reçu et compare à l'empreinte attendue **avant** `execute s`. Une seule requête, une seule tentative, aucun découpage ni réécriture.
- Bloc de référence (construit par script depuis le fichier exact) : `BLOC_TRANSPORT_M1_01_v2_reference.sql`, SHA-256 `5e2242211b286b6597f36034076eab6fdd69c953c5bdb36ed09c3b6b997b34fd`. Le texte effectivement transmis à l'outil de requête est la reproduction de ce bloc ; la preuve qu'il est identique au fichier est la garde de la base : si un seul octet avait différé, l'exception `STOP : empreinte du texte recu differente de celle du fichier valide` aurait été levée et rien n'aurait été exécuté.
- Sortie intégrale de l'outil : `[]` (aucune exception, aucune erreur). Le `v_test` étant à `false`, le `raise` `TEST_ANNULE` n'est pas atteint ; l'absence d'exception prouve à la fois que la garde d'empreinte est passée et que toutes les vérifications internes du script ont réussi, dans le bloc atomique, puis validé.

## Relevé après installation (lecture seule, 2026-11-27 15:21:29 UTC)
| Contrôle | Attendu | Relevé |
|---|---|---|
| `nils_conducteur_lecture` | login, limite 2, non privilégié, timeouts | login=true, super/createrole/createdb/bypassrls/repl=false, inherit=true, limit=2, `statement_timeout=10s`, `lock_timeout=5s`, `idle_in_transaction_session_timeout=30s` |
| `nils_lecture_appel`, `nils_lecture_proprietaire` | nologin, noinherit, sans privilège | login=false, inherit=false, tous privilèges=false, limite -1 |
| fonction | propriétaire `nils_lecture_proprietaire`, DEFINER, STABLE, `search_path` vide | `owner=nils_lecture_proprietaire definer=true volatile=s cfg={search_path=""}` |
| ACL fonction | `{nils_lecture_proprietaire=X/nils_lecture_proprietaire,nils_lecture_appel=X/nils_lecture_proprietaire}` | identique |
| policies nouvelles | 3, SELECT, rôle propriétaire, `using true` | 3 : `carnet_joueur_lecture_conducteur`, `nils_orch_etat_lecture_conducteur`, `nils_orch_tours_lecture_conducteur` |
| policies au total | 26 | 26 |
| droits de colonne du propriétaire | 19 | 19 (carnet_joueur 7, nils_orch_etat 5, nils_orch_tours 7) |
| appartenances nouvelles | login → `nils_lecture_appel` (inherit, sans SET, sans admin) | présent ; **voir remarque** |
| empreinte appartenances hors nouvelles | `fd81bb2f…` | `fd81bb2fa6fca4ef0e6c7c9cfd1a406e` |
| ACL du schéma public | inchangée | identique à celle de l'avant-installation |
| empreinte ACL tables | `c976f393…` | `c976f393d7b6b6a8c7f84f82b0ce1935` |
| empreinte ACL fonctions préexistantes | `8325ba70…` | `8325ba702a392ea3416bc26e5d75768b` |
| empreinte carnets | `6b721128…` | `6b721128a07512aa4887e6809181b6c9` |
| comptages | 10 carnets, 42 tours, 0 session | 10 carnets / 42 tours / 0 sessions ; 3 oublis, 49 journal (31+18), 1 attente, 18 registre |
| droits du login | aucun droit de table, EXECUTE sur la seule fonction, pas de CREATE | `schema_create=false usage_schema=true exec_fonction=true select_carnet=false` |

## Remarque à l'attention de SECURITY (non bloquante, à constater)
Le relevé montre trois lignes d'appartenance `postgres → nils_lecture_proprietaire / nils_lecture_appel / nils_conducteur_lecture`, accordées par `supabase_admin` avec `admin=true, inherit=false, set=false`. Ce sont les attributions automatiques faites par la plateforme à `postgres` (CREATEROLE) lors de la création de chaque rôle. Le contrôle du script portait sur l'absence de SET ou d'INHERIT de `postgres` sur le propriétaire : il est satisfait (set=false, inherit=false) ; l'option ADMIN n'était pas visée. À consigner : `postgres` peut administrer ces trois rôles (par exemple en retirer ou en accorder l'appartenance), ce qui est cohérent avec le retour arrière, mais n'est pas un droit d'exécution de la fonction ni de lecture des tables.

## État
M1 installé. Aucun credential, aucune connexion du login, aucune session ni tour de test. M2 non installé. Étape suivante : ratification SECURITY de l'installation ; M2 (essai annulé puis réel) sur GO distinct de Kris.
