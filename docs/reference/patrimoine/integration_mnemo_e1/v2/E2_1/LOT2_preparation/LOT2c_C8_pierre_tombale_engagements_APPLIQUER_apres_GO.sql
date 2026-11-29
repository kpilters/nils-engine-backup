-- LOT 2c (C-8) — un engagement oublié ne peut plus être recréé par rejeu d'objectif_declarer, quel que soit le chemin d'appel.
-- NON APPLIQUÉ. Principe : (1) table de pierres tombales ; (2) carnet_oublier les inscrit ; (3) trigger BEFORE INSERT sur
-- carnet_engagement_cles (point de passage unique de objectif_declarer, y compris appel direct service_role) refuse la clé oubliée.
-- Dépendance : aucune sur 2a/2b/2d. La LEVÉE d'une pierre tombale (re-déclaration explicite) n'est PAS construite : relève du chemin d'écriture E2b ; d'ici là, fail closed.
begin;
create table public.carnet_engagements_oublies (
  membre_id text not null,
  fiche_id  text not null,
  cle       text not null,
  tour_id   bigint,
  cree_le   timestamptz not null default now(),
  cree_par  text not null default session_user,
  primary key (membre_id, fiche_id, cle)
);
alter table public.carnet_engagements_oublies owner to mnemo_carnet_proprietaire;
revoke all on public.carnet_engagements_oublies from public, anon, authenticated;
grant select on public.carnet_engagements_oublies to service_role;   -- lecture seule, comme carnet_oublis

create function public.nils_garde_engagement_oublie() returns trigger
 language plpgsql security definer set search_path to '' as $f$
begin
  if exists (select 1 from public.carnet_engagements_oublies o where o.membre_id = new.membre_id and o.fiche_id = new.fiche_id and o.cle = new.cle) then
    raise exception 'engagement_oublie_non_redeclarable' using errcode = 'P0001';
  end if;
  return new;
end $f$;
alter function public.nils_garde_engagement_oublie() owner to mnemo_carnet_proprietaire;
revoke all on function public.nils_garde_engagement_oublie() from public;

create trigger nils_garde_engagement_oublie before insert on public.carnet_engagement_cles
  for each row execute function public.nils_garde_engagement_oublie();

-- carnet_oublier : corps identique à l'actuel + inscription des pierres tombales (marqué -- C8)
create or replace function public.carnet_oublier(p_membre text, p_fiche text, p_cles text[] default null::text[], p_tour_id bigint default null::bigint)
 returns integer language plpgsql security definer set search_path to '' as $function$
declare n integer := 0;
begin
  if p_fiche is null or length(p_fiche)=0 then raise exception 'fiche requise'; end if;
  if p_cles is null then
    insert into public.carnet_engagements_oublies(membre_id, fiche_id, cle, tour_id)   -- C8
      select membre_id, fiche_id, cle, p_tour_id from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche on conflict do nothing;
    update public.carnet_joueur set bloc_chat='', bloc_complet='', lignes='[]'::jsonb, engagements='[]'::jsonb, version=version+1, maj_le=now(), maj_par=session_user,
      oubli_avant=now(), curseur_lecture=greatest(curseur_lecture, coalesce(p_tour_id,0))
    where membre_id=p_membre and fiche_id=p_fiche;
    get diagnostics n = row_count;
    delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche;
    delete from public.carnet_a_confirmer where membre_id=p_membre and fiche_id=p_fiche;
  else
    insert into public.carnet_engagements_oublies(membre_id, fiche_id, cle, tour_id)   -- C8
      select p_membre, p_fiche, c, p_tour_id from unnest(p_cles) c where c is not null on conflict do nothing;
    update public.carnet_joueur set engagements = coalesce((select jsonb_agg(e) from jsonb_array_elements(engagements) e where not ((e->>'cle') = any(p_cles))),'[]'::jsonb),
      version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
    get diagnostics n = row_count;
    delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle = any(p_cles);
  end if;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
  values (p_membre, p_fiche, 'oubli', jsonb_build_object('portee', case when p_cles is null then 'tout' else 'cles' end, 'n_cles', coalesce(array_length(p_cles,1),0)));
  return n;
end $function$;
commit;
