-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=9c552a6143bb01be89a096317323ce12
CREATE OR REPLACE FUNCTION public.kg_cles(p text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select coalesce(array_agg(distinct left(w, 4)), '{}') from regexp_split_to_table(public.kg_norm(p), '[^a-z]+') w
  where length(w) >= 3 and w <> all (array['les','des','une','est','pas','sur','par','aux','ses','ces','mes','tes','nos','vos','que','qui','son','ton','mon','car','ici','elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general'])
$function$
;
