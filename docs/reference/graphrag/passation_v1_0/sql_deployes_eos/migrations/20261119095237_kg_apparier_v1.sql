-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119095237 · nom kg_apparier_v1
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create or replace function public.kg_norm(p text) returns text language sql immutable as $$
  select btrim(regexp_replace(translate(lower(coalesce(p, '')), 'àâäáãéèêëíìîïóòôöõúùûüçñœ’''', 'aaaaaeeeeiiiiooooouuuucno  '), '\s+', ' ', 'g'))
$$;

create or replace function public.kg_apparier_score(p_question text, p_texte text) returns text[] language sql stable as $$
  with k as (
    select distinct left(w, 4) as k
    from regexp_split_to_table(public.kg_norm(p_texte), '[^a-z]+') w
    where (length(w) >= 4 and w <> all (array['elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general']))
       or w in ('oui', 'non')),
  reps as (
    select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
    from public.kg_lien l
    where l.source = p_question and l.type = 'departage' and l.statut = 'valide'
    group by 1),
  sc as (
    select r.rep, r.c,
      (select count(*) from (
         select distinct left(w, 4) as k
         from regexp_split_to_table(public.kg_norm(r.rep), '[^a-z]+') w
         where (length(w) >= 4 and w <> all (array['elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general']))
            or w in ('oui', 'non')) rk
       where rk.k in (select k from k)) as n
    from reps r)
  select case when (select count(*) from sc where n = (select max(n) from sc)) = 1 and (select max(n) from sc) > 0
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
  return public.kg_apparier_score(v_q, p_texte);
end
$$;
