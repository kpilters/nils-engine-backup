-- LOT 2d (N-2) — un tour portant une qualification 'demande_oubli' ne peut plus être supprimé (la cascade FK effacerait la preuve d'oubli).
-- NON APPLIQUÉ. Aucun changement de FK (la cascade reste valable pour tous les autres tours). Exception : compte supprimé (nils_comptes_supprimes),
-- pour ne pas bloquer l'effacement légitime d'un compte. Limite assumée : TRUNCATE et session_replication_role=replica ne sont pas couverts (droits superuser).
begin;
create function public.nils_garde_purge_tour_oubli() returns trigger
 language plpgsql security definer set search_path to '' as $f$
begin
  if exists (select 1 from public.nils_tour_qualification q where q.tour_id = old.id and q.qualification = 'demande_oubli')
     and not exists (select 1 from public.nils_comptes_supprimes c where c.membre_id = old.membre_id) then
    raise exception 'tour_porteur_demande_oubli_non_supprimable' using errcode = 'P0001';
  end if;
  return old;
end $f$;
alter function public.nils_garde_purge_tour_oubli() owner to nils_ordre_proprietaire;
revoke all on function public.nils_garde_purge_tour_oubli() from public;
create trigger nils_garde_purge_tour_oubli before delete on public.nils_orch_tours
  for each row execute function public.nils_garde_purge_tour_oubli();
commit;
