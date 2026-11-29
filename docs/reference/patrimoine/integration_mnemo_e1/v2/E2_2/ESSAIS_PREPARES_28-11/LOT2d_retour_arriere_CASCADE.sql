-- Retour arrière 2d : définition d'origine relevée le 28/11/2026 : FOREIGN KEY (tour_id) REFERENCES nils_orch_tours(id) ON DELETE CASCADE (match simple, non différable, validée).
begin;
set local lock_timeout = '3s';
alter table public.nils_tour_qualification drop constraint nils_tour_qualification_tour_id_fkey;
alter table public.nils_tour_qualification add constraint nils_tour_qualification_tour_id_fkey
  foreign key (tour_id) references public.nils_orch_tours(id) on delete cascade;
commit;
