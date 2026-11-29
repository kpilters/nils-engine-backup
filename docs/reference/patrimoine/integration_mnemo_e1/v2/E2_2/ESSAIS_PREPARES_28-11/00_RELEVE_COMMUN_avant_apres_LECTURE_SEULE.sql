-- RELEVÉ COMMUN avant / après chaque essai annulé (2a, 2b, 2d, 2d-bis, C5-T3). LECTURE SEULE : aucune écriture, aucun secret lu.
-- À jouer deux fois (juste AVANT, puis juste APRÈS le rollback) dans une session distincte de celle de l'essai, et à comparer ligne à ligne.
-- Complète (ne remplace pas) E1-13 v2 (SQL_E1-13_empreintes_avant_apres_lot_LECTURE_SEULE_v2.sql, dix indicateurs) : à jouer aussi, séparément.
-- Une seule requête (le connecteur n'accepte qu'un résultat) : une ligne par indicateur.
-- Attendus de référence au 28/11/2026 ~03:10 (relevé CORE, lecture seule) : voir colonne "reference_attendue".
with m as (
  select md5(string_agg(roleid::regrole||':'||member::regrole||':'||grantor::regrole||':'||admin_option||':'||inherit_option||':'||set_option,'|'
         order by roleid::regrole::text, member::regrole::text, grantor::regrole::text)) h, count(*) n from pg_auth_members
), s as (select * from pg_stat_statements_info)
select k, v, reference_attendue from (
 select 1 o,'acl_fonctions' k,(select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text))
          from pg_proc p where p.pronamespace='public'::regnamespace and p.proname<>'carnet_lire_pour_tour') v,'8325ba702a392ea3416bc26e5d75768b' reference_attendue
 union all select 2,'corps_fonctions (45)',(select md5(string_agg(p.oid::regprocedure::text||md5(p.prosrc),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace),'f1f214b98cfa8258a9d2f134967287fc'
 union all select 3,'contraintes (64)',(select md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) from pg_constraint where connamespace='public'::regnamespace),'69dde66cde1cd88c15ed3beb64ae8ff7'
 union all select 4,'memberships formule SECURITY (45)',(select h from m),'5de1c4eaa9979cf054b29759d9f14386'
 union all select 5,'memberships nombre',(select n::text from m),'45'
 union all select 6,'reinit_corps s_memory',(select md5(prosrc) from pg_proc where oid='s_memory.reinitialiser()'::regprocedure),'0affcc38352b19bf80a25dd9b79b7f9f'
 union all select 7,'reinit_corps s_core',(select md5(prosrc) from pg_proc where oid='s_core.reinitialiser()'::regprocedure),'a5f131ede9c5f838539132d614b9d18a'
 union all select 8,'reinit_corps s_npe',(select md5(prosrc) from pg_proc where oid='s_npe.reinitialiser()'::regprocedure),'57c49e28723d9a24218bae362126e489'
 union all select 9,'viewdef mnemo_v_tours',md5(pg_get_viewdef('public.mnemo_v_tours'::regclass)),'1c418b26b143fb0274bcb433ec1085fb'
 union all select 10,'mnemo_v_tours lignes / md5 ids',(select count(*)::text||' / '||coalesce(md5(string_agg(id::text,',' order by id)),'NULL') from public.mnemo_v_tours),'40 / 28b9f1eca875db86f8a3c26d876c6c7e'
 union all select 11,'tours / qualifications / sequence',(select count(*) from public.nils_orch_tours)::text||' / '||(select count(*) from public.nils_tour_qualification)::text||' / '||(select last_value from public.nils_orch_tours_id_seq)::text||' appelee='||(select is_called from public.nils_orch_tours_id_seq)::text,'57 / 3 / 88 appelee=true'
 union all select 12,'registre : lignes / md5',(select count(*)::text||' / '||md5(coalesce(string_agg(x::text,'|' order by x::text),'')) from public.nils_ordre_registre x),'18 / 66fd57f8956c7004b3667c612e84caea'
 union all select 13,'evenements : lignes / md5',(select count(*)::text||' / '||md5(coalesce(string_agg(x::text,'|' order by x::text),'')) from public.nils_ordre_evenements x),'40 / 41e1d0f4815c0cf48b41a8b0380422d8'
 union all select 14,'defaut ACL (pg_default_acl) md5',(select md5(coalesce(string_agg(defaclrole::regrole::text||':'||defaclnamespace::text||':'||defaclobjtype::text||':'||defaclacl::text,'|' order by defaclrole::regrole::text, defaclnamespace::text, defaclobjtype::text, defaclacl::text),'')) from pg_default_acl),'(à relever une fois avant le premier essai)'
 union all select 15,'attributs de roles md5 (sans mot de passe)',(select md5(string_agg(concat_ws(':',rolname,rolsuper,rolinherit,rolcreaterole,rolcreatedb,rolcanlogin,rolreplication,rolconnlimit,rolvaliduntil,rolbypassrls,rolconfig::text),'|' order by rolname)) from pg_roles),'(à relever une fois avant le premier essai)'
 union all select 16,'o1 objectif_declarer : calls / depuis',(select calls::text||' / '||stats_since::text from pg_stat_statements where query ilike '%as o1%' order by calls desc limit 1),'2 / 2026-11-26 18:03:18.203822+00'
 union all select 17,'carnet_oublier(4) sous mnemo_nuit : calls / depuis',(select coalesce(sum(s.calls),0)::text||' / '||coalesce(min(s.stats_since)::text,'-') from pg_stat_statements s join pg_roles r on r.oid=s.userid where r.rolname='mnemo_nuit' and s.query ilike '%carnet_oublier(%'),'1 / 2026-11-26 18:09:51.296972+00'
 union all select 18,'carnet_oublier(4) sous service_role : calls',(select coalesce(sum(s.calls),0)::text from pg_stat_statements s join pg_roles r on r.oid=s.userid where r.rolname='service_role' and s.query ilike '%carnet_oublier(%'),'0'
 union all select 19,'pg_stat_statements : stats_reset / dealloc / track',(select stats_reset::text||' / '||dealloc::text from s)||' / '||current_setting('pg_stat_statements.track'),'2026-11-25 16:32:21.581494+00 / 0 / top'
 union all select 20,'pg_stat_statements : nombre d''entrées / plus ancien debut d''entrée',(select count(*)::text||' / '||min(stats_since)::text from pg_stat_statements),'(les essais ajoutent des entrées : attendu "après" > "avant", dealloc inchangé, plafond 5000)'
 union all select 21,'nils_ordre_appliquer : calls cumulés (toutes entrées)',(select coalesce(sum(calls),0)::text from pg_stat_statements where query ilike '%nils_ordre_appliquer%'),'(C5-T3 seulement : l''écart avant/après = nombre d''appels de l''essai)'
 union all select 22,'tours fiche NULL / _compte',(select count(*) filter (where fiche_id is null)::text||' / '||count(*) filter (where fiche_id='_compte')::text from public.nils_orch_tours),'3 / 3'
 union all select 23,'effets externes possibles (triggers utilisateur, publications, pg_cron, pg_net) sur les 8 tables touchées',
   (select count(*)::text from pg_trigger t join pg_class c on c.oid=t.tgrelid where not t.tgisinternal and c.relname in ('nils_orch_tours','nils_tour_qualification','nils_ordre_registre','nils_ordre_evenements','carnet_joueur','carnet_oublis','carnet_engagement_cles','carnet_journal'))
   ||' / '||(select count(*)::text from pg_publication_tables where tablename in ('nils_orch_tours','nils_tour_qualification','nils_ordre_registre','nils_ordre_evenements','carnet_joueur','carnet_oublis','carnet_engagement_cles','carnet_journal'))
   ||' / '||(select count(*)::text from pg_extension where extname in ('pg_cron','pg_net')),'0 / 0 / 0'
) t order by o;
