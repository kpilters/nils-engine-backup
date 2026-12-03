-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119112949 · nom kg_apparier_v1_2_negation
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create or replace function public.kg_cles_texte(p text) returns text[] language sql immutable as $$
  select public.kg_cles(regexp_replace(public.kg_norm(p), '\m(pas|non|jamais)\M((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)', ' ', 'g'))
$$;
create or replace function public.kg_apparier_score_joueur(p_question text, p_texte text) returns text[] language sql stable as $$
  with reps as (
    select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
    from public.kg_lien l
    where l.source = p_question and l.type = 'departage' and l.statut = 'valide'
    group by 1),
  sc as (select r.rep, r.c, cardinality(array(select unnest(public.kg_cles(r.rep)) intersect select unnest(public.kg_cles_texte(p_texte)))) as n from reps r)
  select case when (select max(n) from sc) > 0 and (select count(*) from sc where n = (select max(n) from sc)) = 1
              then (select c from sc where n = (select max(n) from sc)) end
$$;
create or replace function public.kg_apparier(p_symptome text, p_reponse_fiche text, p_texte text) returns text[] language plpgsql stable as $$
declare v_q text; v_res text[];
begin
  if coalesce(btrim(p_reponse_fiche), '') = '' and coalesce(btrim(p_texte), '') = '' then return null; end if;
  select attributs->>'question_entree' into v_q from public.kg_noeud where id = p_symptome and statut = 'valide';
  if v_q is null then return null; end if;
  if coalesce(btrim(p_reponse_fiche), '') <> '' then
    select array_agg(cible order by cible) into v_res from public.kg_lien
    where source = v_q and type = 'departage' and statut = 'valide' and public.kg_norm(condition->>'reponse') = public.kg_norm(p_reponse_fiche);
    if v_res is not null then return v_res; end if;
    v_res := public.kg_apparier_score(v_q, p_reponse_fiche);
    if v_res is not null then return v_res; end if;
  end if;
  return public.kg_apparier_score_joueur(v_q, p_texte);
end
$$;
