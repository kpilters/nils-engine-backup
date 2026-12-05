set transaction read only;
select format('%s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as fonction,
  p.prosecdef as definer, p.provolatile as volatilite, pg_get_userbyid(p.proowner) as proprietaire,
  md5(pg_get_functiondef(p.oid)) as empreinte, md5(p.prosrc) as empreinte_corps,
  p.prosrc ~* '\mexecute\s+(format|''|v_|[a-z_]+\s*(\|\||;|using))' as sql_dyn,
  p.prosrc ~* 'net\.http_|extensions\.http|\mhttp_(get|post)\s*\(|dblink|supabase_functions\.http_request|vault\.|cron\.' as sortant
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prokind = 'f' and ((n.nspname = 'public' and p.proname ~ '^(chat_|nils_|proto_dossier|proto_lecture|normalize_name)')
   or n.nspname = 'compagnon' or (n.nspname = 'analytics' and p.proname = 'mon_joueur_id'))
order by 1;
