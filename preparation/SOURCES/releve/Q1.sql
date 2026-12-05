set transaction read only;
select 'etat'::text as rubrique, 'lecture_seule'::text as objet, current_setting('transaction_read_only')::text as valeur
union all select 'version', 'postgres', current_setting('server_version')
union all select 'moi', current_user::text, 'bypassrls=' || rolbypassrls from pg_roles where rolname = current_user
union all select 'schema_homonyme', nspname::text, 'present' from pg_namespace where nspname in ('nils_consultation','engine')
union all select 'role_homonyme', rolname::text, 'present' from pg_roles where rolname in ('nils_passerelle','nils_engine')
union all select 'extension', extname::text, extversion from pg_extension where extname in ('http','dblink','pg_net','pg_cron','vector')
union all select 'schema', nspname::text, 'public_usage=' || has_schema_privilege('public', oid, 'usage') || ' public_create=' || has_schema_privilege('public', oid, 'create')
  from pg_namespace where nspname !~ '^pg_'
union all select 'relation_public', n.nspname || '.' || c.relname,
  'lecture=' || has_table_privilege('public', c.oid, 'select') || ' ecriture=' || has_table_privilege('public', c.oid, 'insert,update,delete,truncate')
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r','v','m','p') and n.nspname !~ '^(pg_|information)' and has_schema_privilege('public', n.oid, 'usage')
    and has_table_privilege('public', c.oid, 'select,insert,update,delete,truncate')
union all select 'envoi_public', n.nspname || '.' || p.proname, e.extname::text
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  join pg_depend d on d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.refclassid = 'pg_extension'::regclass and d.deptype = 'e'
  join pg_extension e on e.oid = d.refobjid
  where e.extname in ('http','dblink','pg_net') and has_schema_privilege('public', n.oid, 'usage') and has_function_privilege('public', p.oid, 'execute')
union all select 'role_connexion', rolname::text, 'bypassrls=' || rolbypassrls from pg_roles where rolcanlogin and rolname !~ '^pg_'
order by 1, 2;
