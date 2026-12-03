-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=8547d04fe97c734b6ad4cb7865031fa7
CREATE OR REPLACE FUNCTION public.kg_apparier(p_symptome text, p_reponse_fiche text, p_texte text)
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE
AS $function$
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
$function$
;
