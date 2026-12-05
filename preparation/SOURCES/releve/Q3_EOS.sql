set transaction read only;
select format('%s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as fonction,
  p.prosecdef as definer, p.provolatile as volatilite, pg_get_userbyid(p.proowner) as proprietaire,
  (select rolbypassrls from pg_roles where oid = p.proowner) as proprietaire_bypassrls,
  md5(pg_get_functiondef(p.oid)) as empreinte,
  p.prosrc ~* '\mexecute\s+(format|''|v_|[a-z_]+\s*(\|\||;|using))' as sql_dyn,
  p.prosrc ~* 'net\.http_|extensions\.http|\mhttp_(get|post)\s*\(|dblink|supabase_functions\.http_request|vault\.|cron\.' as sortant,
  p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' as ecrit_m1,
  case when p.proname = 'match_coach_chunks_hybrid' and p.prosrc !~* '(http|vault|secret|token|api_?key|bearer|password|eyJ)'
       then pg_get_functiondef(p.oid) end as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prokind = 'f' and n.nspname = 'public' and p.proname ~ '^(kg_|match_coach)'
order by 1;
