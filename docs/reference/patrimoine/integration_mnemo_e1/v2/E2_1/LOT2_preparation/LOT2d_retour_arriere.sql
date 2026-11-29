begin;
drop trigger if exists nils_garde_purge_tour_oubli on public.nils_orch_tours;
drop function if exists public.nils_garde_purge_tour_oubli();
commit;
