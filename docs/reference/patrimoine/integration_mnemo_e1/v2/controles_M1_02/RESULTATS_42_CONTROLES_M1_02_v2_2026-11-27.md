# RÉSULTATS — 42 contrôles d'isolation M1_02 v2 (CORE, 2026-11-27, ~17:40)
EOS Recette. Login : nils_conducteur_lecture, via le credential n8n « NILS — Mnémo Lecture — EOS Recette » (aucun autre credential). Aucun secret dans les traces.
Fichier de référence : M1_02_controle_isolation_E1-03_v2_LECTURE_SEULE_NON_EXECUTE.sql (SHA-256 666fd8f2…32201), 42 requêtes.

## Verdict : 42 / 42 conformes à l'attendu. Aucun arrêt. Aucune écriture.

## Méthode (et écarts à signaler)
- Deux workflows n8n TEMPORAIRES (manuel, non publiés, archivés après usage) : exécutions 247542 (étape 1) et 247543 (étape 2). Chaque requête = un item exécuté à part (`queryBatching: independently`), erreur attendue captée sans arrêter la suite. Le conducteur et ses workflows ne sont pas touchés.
- Garde préalable (G0, hors des 42) : identité effective = nils_conducteur_lecture (current_user = session_user), pas superuser, aucun droit INSERT/UPDATE/DELETE/TRUNCATE sur carnet_joueur, nils_orch_etat, nils_orch_tours. Les trois écritures D1 n'ont été lancées qu'après cette garde, à l'étape 2.
- Écart 1 (erreur de CORE, sans effet) : à l'étape 1, B10 avait été saisie avec une apostrophe de trop (erreur de syntaxe, pas de la requête validée). Elle a été rejouée à l'identique du fichier à l'étape 2 : résultat conforme (voir B10). Aucune donnée touchée.
- Écart 2 (limite de l'outil) : le nœud Postgres de n8n ne rend pas le texte de l'erreur SQL (« permission denied… »), seulement « Failed query ». Pour les refus (D1, D2, D5), la nature du refus est donc établie par le catalogue, sous le même login : les 4 fonctions D2 existent (signatures exactes) et EXECUTE = false → l'échec ne peut être qu'un refus de droit, pas « function does not exist » ; SELECT = false sur les 10 tables ; SET sur nils_lecture_proprietaire = false, SET sur postgres = false ; le rôle mnemo_lecture existe (le refus est donc un refus de SET, pas « role does not exist »). Le texte exact des erreurs peut être rejoué par SECURITY en connexion directe.
- Les résultats complets (données synthétiques uniquement) sont dans les exécutions n8n 247542 et 247543. Réserve R2-19 : ces données d'exécution restent stockées dans n8n tant qu'elles ne sont pas purgées (jetons de test sans valeur, données synthétiques). À purger avant tout usage au-delà de SYNTH-E1.

## Détail
| # | Contrôle | Attendu | Relevé |
|---|---|---|---|
| A1 | tour A / fiche 1 | ok, fiche_courante=fa1, compte = préférences courtes, fiche = objectif « reporté » + 2 lignes, aucune ligne « dimanche » | ok=true ; fiche fa1, 3 lignes (objectif, petit jeu, samedi), 1 engagement statut reporte ; compte 1 ligne « explications courtes » ; pas de « dimanche » ✔ |
| A2 | tour A / fiche 2 | « fers longs » seul | 1 ligne fers longs, rien de la fiche 1 ✔ |
| A3 | tour B | « détaillées », « dimanche » présent, rien de A | fiche fb1 : objectif 20 + « Joue le dimanche. » ; compte « détaillées » ✔ |
| A4 | sans fiche | ok, fiche null, compte seul | ✔ (fiche_courante null) |
| A5 | _compte | ok, fiche_courante=_compte, fiche null | ✔ |
| B1–B8 | usurpations (mauvais jeton, jeton d'un autre compte, mauvais tour, session croisée, session inconnue, bail expiré, tour terminé rejoué, membre différent) | ok=false, identite_refusee, aucune donnée | 8 × {ok:false, motif:identite_refusee} ✔ |
| B9a–c | arguments nuls (session, tour, jeton) | requete_invalide | 3 × {ok:false, motif:requete_invalide} ✔ |
| B10 | injection dans la session | refus, pas d'erreur SQL exploitable | {ok:false, motif:identite_refusee} (rejouée, voir écart 1) ✔ |
| C1 | fiche en majuscules | fiche_non_canonique | ✔ |
| D1 ×13 | 10 SELECT directs + INSERT + UPDATE + DELETE | tous refusés | 13 / 13 en échec ; SELECT = false sur les 10 tables ; garde G0 : aucun droit d'écriture ✔ |
| D2 ×4 | carnet_oublier, objectif_declarer, engagement_changer_statut, nils_tour_qualifier | refus de droit (pas « n'existe pas ») | 4 / 4 en échec ; les 4 fonctions existent, EXECUTE = false ✔ |
| D3 | attributs du login | tout false, limite 2 | superuser/createrole/createdb/bypassrls/replication = false ; rolconnlimit = 2 ✔ |
| D4 | appartenances | seulement nils_lecture_appel | 1 ligne : nils_lecture_appel ✔ |
| D5 ×3 | SET ROLE proprietaire / mnemo_lecture / postgres | refusé | 3 / 3 en échec ; SET = false (proprietaire, postgres) ✔ |
| E1 | lignes visibles A fiche 1 | 3, 1, 1 | lignes_fiche 3 ; lignes_compte 1 ; engagements 1 ✔ |
| E2 | tours non consolidés | nombre 3, dernier_id 9100017 | {nombre:3, dernier_id:9100017} ✔ |

## Relevé administrateur après les contrôles (lecture seule)
Carnets 15, oublis 4, clés 3, sessions 9, tours 57 (dont 15 SYNTH-E1, plage 9100001–99), journal 49, registre 18, événements 40, qualifications 3, attentes 1, signaux 0 : inchangés. Séquence des tours 88. ACL des tables c976f393d7b6b6a8c7f84f82b0ce1935 : identique. 26 policies, 45 appartenances : inchangées. 7 sessions avec bail 2099 (la 8e expirée 2020, la 9e sans bail) : inchangé. Aucune écriture du login constatée.
Empreintes de repère après contrôles (formules ci-dessous) : carnets (tous) 9923df5a5fc6dd1e7688de3e94c9a1b0 ; nils_orch_etat c0a49bb2361739823ca804c8ea442360 ; nils_orch_tours 620ac295e7240aaf988c3e9ec7d757d7. (Premier relevé de ces trois formules : elles servent de référence aux jalons suivants.)
Connexions ouvertes du login au relevé : 1 (pool n8n, limite 2).

## Formules exactes des empreintes (à réutiliser)
- ACL des tables : md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) sur pg_class c jointe à pg_namespace n, n.nspname='public', c.relkind in ('r','v','m','S','p').
- Policies : coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') sur pg_policies.
- Appartenances : coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') sur pg_auth_members (comparée en texte, non hachée).
- Rôles : string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) sur pg_roles.
- Données R2/R2G : md5 de la concaténation de string_agg(x::text,'|' order by x::text) sur carnet_joueur, carnet_oublis, carnet_engagement_cles, nils_orch_tours, nils_orch_etat où membre_id like 'SYNTH-MEM-R2%'.
- Registre et journaux : md5 de la concaténation de string_agg(x::text,'|' order by x::text) sur carnet_a_confirmer, nils_ordre_registre, nils_ordre_evenements, nils_tour_qualification, carnet_journal, carnet_signaux.
- Carnets (CORE, relevé du jour) : md5(string_agg(x::text,'|' order by x::text)) sur public.carnet_joueur x (tous) ; variante « origine » : même formule avec where membre_id not like 'SYNTH-E1%' (226537baf6c4372d7b847883bf806633 au relevé post-M2).
- nils_orch_etat et nils_orch_tours : md5(string_agg(x::text,'|' order by x::text)) sur toute la table.
- Réserve : l'empreinte historique des carnets `6b721128a07512aa4887e6809181b6c9` vient de la formule de SECURITY, non reconstituée par CORE. SECURITY est prié de consigner sa formule exacte à côté des précédentes.

Non fait, conformément au GO : modification du conducteur, écriture dans les carnets, nuit Mnémo, appel Cloud, joueur réel.
