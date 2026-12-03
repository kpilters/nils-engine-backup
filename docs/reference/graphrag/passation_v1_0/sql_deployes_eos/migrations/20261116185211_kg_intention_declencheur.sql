-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116185211 · nom kg_intention_declencheur
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create or replace function public.kg_intention_trg()
returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  begin
    perform public.kg_intention_journaliser(new.id, false);
  exception when others then
    null;
  end;
  return null;
end $$;
revoke all on function public.kg_intention_trg() from public, anon, authenticated;
create or replace trigger kg_intention_a_blanc
  after insert or update of qualif_jev on public.nils_comprehension_obs
  for each row when (new.qualif_jev is not null)
  execute function public.kg_intention_trg();
