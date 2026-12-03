-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=d4b21cfc0c3f755e316f0c41fc21ca7f
CREATE OR REPLACE FUNCTION public.kg_niveau(p_membre text, p_levier text, p_index numeric DEFAULT NULL::numeric)
 RETURNS TABLE(niveau text, source text, jours_probants integer)
 LANGUAGE sql
 STABLE
AS $function$
 with ev as (
 select greatest(1, least(3, x.difficulte + case e.variante when 'difficile' then 1 when 'facile' then -1 else 0 end)) as d,
 e.realise_le::date as j
 from public.kg_essai e
 join public.kg_exercice x on x.noeud_id = e.exercice_id
 join public.kg_lien l on l.cible = e.exercice_id and l.type = 's_entraine_par' and l.statut = 'valide' and l.source = p_levier
 where e.membre_id = p_membre and not e.test and e.critere_atteint
 and e.realise_le > now() - interval '120 days'),
 res as (
 select max(n) as d, (select count(distinct j) from ev)::int as jours
 from generate_series(1,3) n
 where (select count(distinct j) from ev where ev.d >= n) >= 2),
 decl as (
 select case d.niveau when 'debutant' then 1 when 'intermediaire' then 2 else 3 end as n
 from public.kg_declaration d
 where d.membre_id = p_membre and d.levier_id = p_levier and not d.test
 order by d.declare_le desc limit 1),
 idx as (
 select case when p_index is null then null when p_index <= 10 then 3 when p_index <= 24 then 2 else 1 end as n),
 base as (select coalesce((select n from decl), (select n from idx)) as n,
 case when exists (select 1 from decl) then 'declare' when p_index is not null then 'index' end as src),
 fin as (
 select case when res.d is null then base.n else greatest(coalesce(base.n, 0), least(3, res.d + 1)) end as n,
 case when res.d is not null and least(3, res.d + 1) > coalesce(base.n, 0) then 'resultat' else base.src end as src,
 coalesce(res.jours, 0) as jours
 from base left join res on true)
 select case fin.n when 1 then 'debutant' when 2 then 'intermediaire' when 3 then 'confirme' end, fin.src, fin.jours
 from fin where fin.n is not null
$function$
;
