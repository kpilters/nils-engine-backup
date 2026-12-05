set transaction read only;
select format('%s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as fonction,
  p.prorettype in ('trigger'::regtype, 'event_trigger'::regtype) as declencheur,
  p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' as ecrit_m1,
  p.prosrc ~* '\m(insert|update|delete|truncate)\M' as ecrit_probable,
  has_schema_privilege('public', n.oid, 'usage') as usage_public,
  has_function_privilege('anon', p.oid, 'execute') as anon,
  coalesce(p.proacl::text, '(defaut)') as acl
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef and n.nspname !~ '^pg_'
  and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public',
                        'pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq')
  and has_function_privilege('public', p.oid, 'execute')
order by 3 desc, 2, 1;
