# G1 — Restitution (r2 : référence du verdict SECURITY intégrée ; la version déposée à 03:2x est conservée) de l'essai annulé du lot 2a, variante B, v2 (EOS Recette `obaggzabonueuzgwxmja`)

Date : 28/11/2026. Autorité : GO G1 de l'architecte (03:18). Exécutant : NILS CORE. Destinataire : SECURITY (validation indépendante demandée).

## 1. Fichier exécuté
`LOT2a_VARIANTE_B_ESSAI_ANNULE_v2_CORRIGE_NON_LANCE.sql`, 9043 octets, SHA-256 recalculé avant exécution : `612fbf447d0fa8a5115ec8669673e22cedf7a9f361e908084d1f46dfab697a9e` (identique au hash exigé par le GO). Fichier non modifié. Soumis en une seule fois, sans COMMIT.

## 2. Préconditions (avant)
- Relevé commun (23 lignes) : toutes les références attendues sont retrouvées (acl_fonctions 8325ba70…, corps f1f214b9…, contraintes 69dde66c…, memberships 45 / 5de1c4ea…, corps reinit ×3, viewdef 1c418b26…, mnemo_v_tours 40 / 28b9f1ec…, 57 tours / 3 qualifications / séquence 88 appelée, registre 18 / 66fd57f8…, événements 40 / 41e1d0f4…, o1 2 appels, carnet_oublier(4) sous mnemo_nuit 1 appel, sous service_role 0, tours fiche NULL / _compte 3 / 3, effets externes 0 / 0 / 0).
- Valeurs relevées une première fois : pg_default_acl md5 `573a7fd1d9e645c2a9c3f61b583a20f7`, attributs de rôles md5 `e36e5e41e9755db1a6ad4a734dbf0b36`.
- pg_stat_statements : stats_reset 2026-11-25 16:32:21.581494+00, dealloc 0, track top, 2141 entrées (plus ancien début 2026-11-25 16:32:22.322133+00), nils_ordre_appliquer 75 appels cumulés.
- E1-13 v2 : les dix booléens `egal_*` sont à true.
- `pg_stat_activity` : aucune session de rôle mnemo_nuit, aucune transaction ouverte, aucune session d'écriture concurrente (seulement authenticator/PostgREST, pgbouncer, supabase_admin en veille).
- Verdict SECURITY autorisant l'essai : `VERDICT_SECURITY_RATIFICATION_ESSAIS_PREPARES_2026-11-28.md` (Drive, id `1uFkr00xEYD77zbOrq9_Ie8SNB_cY_J5n`, 36 503 octets), SHA-256 `cc16cfc111e32f804abc9f643bbaf81183b31ac780b845f74a2c15058196b427`, recalculé par CORE après téléchargement : conforme à l'empreinte indiquée par l'architecte à 03:23. Ce verdict ratifie le fichier d'essai `612fbf44…` (« ratifié, prêt pour GO d'essai »). Cette référence a été intégrée après coup : le premier dépôt de ce rapport (03:2x) signalait à tort son absence.

## 3. Message d'exception intégral (résultat attendu)
```
ERROR: P0001: RESULTAT_ESSAI_2A_VARIANTE_B_v2 {"C-B5": {"liste": "carnet_oublier(text,text,text[],bigint)", "nb_fonctions_apres": 45, "nb_fonctions_avant": 45, "default_acl_inchange": true, "attributs_roles_inchanges": true, "fonctions_dont_acl_change": 1}, "avant": {"acl_fonctions": "8325ba702a392ea3416bc26e5d75768b", "memberships_n": "45", "memberships_md5": "5de1c4eaa9979cf054b29759d9f14386", "postgres_SET_proprietaire": false, "nuit_execute_oublier_ligne9": true, "postgres_USAGE_proprietaire": false, "nuit_execute_carnet_oublier4": true, "service_role_execute_carnet_oublier4": true}, "fenetre": {"postgres_SET": true, "memberships_n": "46", "postgres_USAGE": false, "memberships_md5": "c25bba9914fc889bee1ccfbe47050918"}, "apres_revoke": {"acl_fonctions": "dc43dfd16843766e62b4c380fb6d71f4", "nuit_execute_oublier_ligne9": true, "nuit_execute_carnet_oublier4": false, "service_role_execute_carnet_oublier4": true}, "verdict_essai": "CONFORME", "role_actif_apres_reset": "postgres", "apres_retrait_membership": {"postgres_SET": false, "memberships_n": "45", "postgres_USAGE": false, "memberships_md5": "5de1c4eaa9979cf054b29759d9f14386"}, "revoke_sous_role_proprietaire": "sans_erreur", "conditions_d_arret_declenchees": []}
CONTEXT: PL/pgSQL function inline_code_block line 82 at RAISE
```

## 4. Lecture factuelle du message
| Attendu (GO) | Observé |
|---|---|
| verdict_essai CONFORME | CONFORME |
| conditions_d_arret_declenchees = [] | [] |
| memberships dans la fenêtre = 46 | 46 (md5 c25bba99…) |
| memberships après retrait = 45 | 45, md5 5de1c4ea… identique à l'initial |
| C-B5 : une seule ACL de fonction modifiée | 1 : `carnet_oublier(text,text,text[],bigint)` ; 45 fonctions avant et après |
| default_acl_inchange | true |
| attributs_roles_inchanges | true |
| acl_fonctions après REVOKE | dc43dfd1… (valeur attendue) |
| mnemo_nuit sur carnet_oublier(4) | EXECUTE perdu (false) ; service_role conserve EXECUTE ; mnemo_nuit conserve carnet_oublier_ligne(9) |
| USAGE de postgres sur le rôle propriétaire | false dans la fenêtre (INHERIT FALSE confirmé), SET true dans la fenêtre puis false |
| rôle actif après RESET ROLE | postgres |

L'erreur P0001 finale est le mécanisme prévu de restitution et d'annulation.

## 5. Contrôles G1′ (session distincte, après annulation)
Relevé commun rejoué : acl_fonctions 8325ba70…, corps f1f214b9…, contraintes 69dde66c…, memberships **45** / 5de1c4ea…, corps reinit ×3 identiques, viewdef 1c418b26…, mnemo_v_tours 40 / 28b9f1ec…, 57 / 3 / 88 appelée=true, registre 18 / 66fd57f8…, événements 40 / 41e1d0f4…, pg_default_acl 573a7fd1… et attributs de rôles e36e5e41… inchangés, o1 2 appels, carnet_oublier(4) mnemo_nuit 1 appel (même date de début), service_role 0, tours NULL/_compte 3/3, effets externes 0/0/0.
E1-13 v2 rejoué : les dix booléens `egal_*` sont à true.
Aucune modification persistante constatée. Les 46 memberships ne persistent pas : pas d'incident bloquant (C-B7).

## 6. Écarts et points à porter à la connaissance de SECURITY
1. pg_stat_statements : 2141 → 2142 entrées (+1, l'entrée du bloc exécuté, effet de mesure attendu et non persistant sur les données) ; dealloc 0 ; stats_reset inchangé ; nils_ordre_appliquer 75 → 75.
2. (Corrigé en r2) Le verdict SECURITY existait ; sa référence et son empreinte figurent au §2. L'exécution a eu lieu dans le cadre de ce verdict et du GO G1.
3. Le relevé commun et E1-13 ont été lancés via le connecteur SQL, qui ne renvoie que le dernier résultat : le relevé a été passé en un seul résultat, E1-13 sans sa seconde requête de constantes du banc (`jeton_*`), non indispensable au contrôle des égalités. À signaler si SECURITY l'exige.
4. Sessions : le relevé « après » a été lancé dans des requêtes distinctes de celle de l'essai. Le connecteur ne garantit pas une connexion physique distincte (pooler) ; la transaction de l'essai est terminée par l'exception.

## 7. Limites respectées
Aucun COMMIT, REVOKE persistant, relancement ni correction manuelle. Ni E0, ni 2b, 2d, 2d-bis, C5-T3, ni application persistante du lot 2a n'ont été exécutés. Aucune nuit, aucune activation Mnémo, aucune fixture persistante, aucun appel Cloud. L6 reste suspendu.

## 8. Suite
Attente du verdict SECURITY et du prochain GO distinct. En préparation, non exécutés : fichier E0, bloc C-B5 dans le fichier d'application persistante du lot 2a, nouveau manifeste, correction documentaire du critère de hash intermédiaire du lot 2b.
