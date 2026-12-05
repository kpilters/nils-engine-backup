-- NILS — FanZone Production : contrôle C (fiche de saisie §3).
set transaction read only;
select r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb, r.rolinherit,
  (select count(*) from pg_auth_members m where m.member = r.oid) as appartenances,
  (select count(*) from nils_consultation.comptes_alpha where actif) as comptes_actifs,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
      and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions',
          'graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','nils_consultation')
      and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
      and has_function_privilege(r.oid, p.oid, 'execute')) as ecrivantes
from pg_roles r where r.rolname = 'nils_passerelle';
