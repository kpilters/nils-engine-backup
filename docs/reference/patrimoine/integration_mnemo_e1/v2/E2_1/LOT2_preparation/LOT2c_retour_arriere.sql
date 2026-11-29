begin;
drop trigger if exists nils_garde_engagement_oublie on public.carnet_engagement_cles;
drop function if exists public.nils_garde_engagement_oublie();
create or replace function public.carnet_oublier(p_membre text, p_fiche text, p_cles text[] default null::text[], p_tour_id bigint default null::bigint)
 returns integer language plpgsql security definer set search_path to '' as $function$
declare n integer := 0;
begin
  if p_fiche is null or length(p_fiche)=0 then raise exception 'fiche requise'; end if;
  if p_cles is null then
    update public.carnet_joueur set bloc_chat='', bloc_complet='', lignes='[]'::jsonb, engagements='[]'::jsonb, version=version+1, maj_le=now(), maj_par=session_user,
    oubli_avant=now(), curseur_lecture=greatest(curseur_lecture, coalesce(p_tour_id,0))
    where membre_id=p_membre and fiche_id=p_fiche;
    get diagnostics n = row_count;
    delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche;
    delete from public.carnet_a_confirmer where membre_id=p_membre and fiche_id=p_fiche;
  else
    update public.carnet_joueur set engagements = coalesce((select jsonb_agg(e) from jsonb_array_elements(engagements) e where not ((e->>'cle') = any(p_cles))),'[]'::jsonb),
    version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
    get diagnostics n = row_count;
    delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle = any(p_cles);
  end if;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
  values (p_membre, p_fiche, 'oubli', jsonb_build_object('portee', case when p_cles is null then 'tout' else 'cles' end, 'n_cles', coalesce(array_length(p_cles,1),0)));
  return n;
end $function$;
-- La table des pierres tombales n'est supprimée que si elle est vide (preuve conservée sinon : décision SECURITY).
do $$ begin
  if (select count(*) from public.carnet_engagements_oublies) = 0 then drop table public.carnet_engagements_oublies;
  else raise notice 'carnet_engagements_oublies non vide : table conservée (inactive, sans trigger)'; end if;
end $$;
commit;
