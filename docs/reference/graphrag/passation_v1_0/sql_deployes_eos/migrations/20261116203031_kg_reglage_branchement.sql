-- COPIE EXPURGEE (GR-01 bis, 03/12/2026) : identifiant de compte de test remplace par une valeur fictive ; ce n'est plus le texte exact.
-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116203031 · nom kg_reglage_branchement
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create table if not exists public.kg_reglage (
  id boolean primary key default true check (id),
  graphe_secteurs_actifs text[] not null default '{}',
  comptes_test text[] not null default '{}',
  maj_le timestamptz not null default now(),
  maj_par text
);

insert into public.kg_reglage (id, graphe_secteurs_actifs, comptes_test, maj_par)
values (true, array['putting'], array['COMPTE_TEST_FICTIF_NON_REEL'], 'kris')
on conflict (id) do update
set graphe_secteurs_actifs = excluded.graphe_secteurs_actifs,
    comptes_test = excluded.comptes_test,
    maj_le = now(),
    maj_par = excluded.maj_par;

alter table public.kg_reglage enable row level security;
revoke all on public.kg_reglage from anon, authenticated;

create or replace function public.kg_graphe_actif(p_membre_id text, p_secteur text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.kg_reglage r
    where p_secteur = any(r.graphe_secteurs_actifs)
      and p_membre_id = any(r.comptes_test)
  );
$$;

revoke all on function public.kg_graphe_actif(text, text) from anon, authenticated;
