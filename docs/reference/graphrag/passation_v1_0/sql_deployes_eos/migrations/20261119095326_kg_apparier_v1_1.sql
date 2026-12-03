-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119095326 · nom kg_apparier_v1_1
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create or replace function public.kg_cles(p text) returns text[] language sql immutable as $$
  select coalesce(array_agg(distinct left(w, 4)), '{}') from regexp_split_to_table(public.kg_norm(p), '[^a-z]+') w
  where length(w) >= 3 and w <> all (array['les','des','une','est','pas','sur','par','aux','ses','ces','mes','tes','nos','vos','que','qui','son','ton','mon','car','ici','elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general'])
$$;

create or replace function public.kg_apparier_score(p_question text, p_texte text) returns text[] language sql stable as $$
  with reps as (
    select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
    from public.kg_lien l
    where l.source = p_question and l.type = 'departage' and l.statut = 'valide'
    group by 1),
  sc as (select r.rep, r.c, cardinality(array(select unnest(public.kg_cles(r.rep)) intersect select unnest(public.kg_cles(p_texte)))) as n from reps r)
  select case when (select max(n) from sc) > 0 and (select count(*) from sc where n = (select max(n) from sc)) = 1
              then (select c from sc where n = (select max(n) from sc)) end
$$;
