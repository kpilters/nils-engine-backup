-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119105112 · nom kg_reglage_secteurs_ouverts
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

alter table public.kg_reglage add column if not exists graphe_secteurs_ouverts text[] not null default '{}';
comment on column public.kg_reglage.graphe_secteurs_ouverts is 'Secteurs du graphe servis à tous les joueurs (pas seulement aux comptes de test). Doivent aussi figurer dans graphe_secteurs_actifs. Retour arrière : vider ce tableau.';
create or replace function public.kg_graphe_actif(p_membre_id text, p_secteur text)
 returns boolean language sql stable security definer set search_path to 'public'
as $function$
  select exists (
    select 1 from public.kg_reglage r
    where p_secteur = any(r.graphe_secteurs_actifs)
      and (p_membre_id = any(r.comptes_test) or p_secteur = any(r.graphe_secteurs_ouverts))
  );
$function$;
update public.kg_reglage set graphe_secteurs_ouverts = array['putting','petit_jeu'], maj_le = now(), maj_par = 'claude (GO kris 19/11 : ouverture à tous)' where id = true;
