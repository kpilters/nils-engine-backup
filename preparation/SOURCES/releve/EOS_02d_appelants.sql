set transaction read only;
select r.rolname, count(*) as requetes, sum(s.calls) as appels
from extensions.pg_stat_statements s join pg_roles r on r.oid = s.userid
where s.query ~* 'kg_|conseil_|referentiel_|videos_|match_' group by 1 order by 3 desc;
