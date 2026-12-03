-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=3398ec193177a8be3dc1455b62cb109e
CREATE OR REPLACE FUNCTION public.kg_apparier_score_joueur(p_question text, p_texte text)
 RETURNS text[]
 LANGUAGE sql
 STABLE
AS $function$
  with reps as (
    select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
    from public.kg_lien l
    where l.source = p_question and l.type = 'departage' and l.statut = 'valide'
    group by 1),
  sc as (select r.rep, r.c, cardinality(array(select unnest(public.kg_cles(r.rep)) intersect select unnest(public.kg_cles_texte(p_texte)))) as n from reps r)
  select case when (select max(n) from sc) > 0 and (select count(*) from sc where n = (select max(n) from sc)) = 1
              then (select c from sc where n = (select max(n) from sc)) end
$function$
;
