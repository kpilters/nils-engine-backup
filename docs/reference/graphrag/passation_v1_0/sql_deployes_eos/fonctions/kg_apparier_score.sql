-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=f5a14e4e78e089a858356ef7a6b75b88
CREATE OR REPLACE FUNCTION public.kg_apparier_score(p_question text, p_texte text)
 RETURNS text[]
 LANGUAGE sql
 STABLE
AS $function$
  with reps as (
    select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
    from public.kg_lien l
    where l.source = p_question and l.type = 'departage' and l.statut = 'valide'
    group by 1),
  sc as (select r.rep, r.c, cardinality(array(select unnest(public.kg_cles(r.rep)) intersect select unnest(public.kg_cles(p_texte)))) as n from reps r)
  select case when (select max(n) from sc) > 0 and (select count(*) from sc where n = (select max(n) from sc)) = 1
              then (select c from sc where n = (select max(n) from sc)) end
$function$
;
