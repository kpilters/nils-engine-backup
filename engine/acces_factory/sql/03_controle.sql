-- ACC-FACTORY : controles APRES creation (proposition §3). NON EXECUTE. Lecture seule.
-- Requete A : chaque ligne rendue doit etre jugee par SECURITY ; les lignes retenues sont recopiees sous la forme genre|objet dans la
-- liste "jugee" de la politique du script. Une ligne definer_ecrit n'est jamais admise (prealable 2).
-- search_path reduit a pg_catalog : les noms sortent qualifies, comme dans la garde du script.
begin read only;
set local search_path = pg_catalog;
with r as (select oid from pg_roles where rolname = 'nils_lecture')
select genre || '|' || objet as ligne from (
select 'relation' genre, c.oid::regclass::text objet from pg_class c join pg_namespace s on s.oid = c.relnamespace, r
 where c.relkind in ('r','v','m','p','f') and s.nspname !~ '^(pg_|information_schema|nils_lecture$)' and has_schema_privilege(r.oid,s.oid,'usage')
   and (has_table_privilege(r.oid,c.oid,'select,insert,update,delete,truncate') or has_any_column_privilege(r.oid,c.oid,'select,insert,update'))
union all select case when p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' then 'definer_ecrit' else 'definer_lit' end, p.oid::regprocedure::text
 from pg_proc p join pg_namespace s on s.oid = p.pronamespace, r
 where p.prosecdef and p.prorettype not in ('trigger'::regtype,'event_trigger'::regtype) and s.nspname !~ '^(pg_|information_schema)'
   and has_schema_privilege(r.oid,s.oid,'usage') and has_function_privilege(r.oid,p.oid,'execute')
union all select 'schema_sensible', s.nspname::text from pg_namespace s, r where s.nspname in ('auth','vault','net','cron') and has_schema_privilege(r.oid,s.oid,'usage')
union all select 'creation', s.nspname::text from pg_namespace s, r where has_schema_privilege(r.oid,s.oid,'create') and s.nspname !~ '^pg_') t
order by 1;
rollback;

-- Requete B : role sans attribut ni appartenance. Attendu : une ligne, tout a false sauf rolcanlogin ; appartenances = 0.
select rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolreplication, rolbypassrls, rolconnlimit, rolvaliduntil,
       (select count(*) from pg_auth_members m where m.member = r.oid) as appartenances
  from pg_roles r where rolname = 'nils_lecture';

-- Requete C : aucun droit sur le schema prive ni sur le sel. Attendu : false, false.
select has_schema_privilege('nils_lecture','nils_lecture_prive','usage') as usage_prive,
       has_table_privilege('nils_lecture','nils_lecture_prive.sel','select') as lit_sel;
