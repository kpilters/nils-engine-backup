-- LOT 2d (N-2) — tests en TRANSACTION ANNULÉE (postgres, un seul psql). NON LANCÉ (aucun test en base avant ratification SECURITY + GO).
-- Fixtures SYNTH-E2-T, ids explicites 9200101+ (séquence non consommée). Rien ne persiste (rollback).
begin;
create temp table res(phase text, test text, ok boolean, detail text);
insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
 (9200101,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Avec qualification'),
 (9200102,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Sans qualification');
insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source)
 values (9200101,public.nils_empreinte_ligne('Avec qualification'),'SYNTH-E2-T','demande_oubli','core');
create function pg_temp.essai(p text) returns void language plpgsql as $$
declare n int; d text;
begin
  begin delete from public.nils_orch_tours where id=9200101; d := 'suppression permise'; exception when foreign_key_violation then d := 'REFUSEE foreign_key_violation'; end;
  select count(*) into n from public.nils_tour_qualification where tour_id=9200101;
  insert into res values (p,'D1 tour AVEC qualification', (p like 'AVANT%' and d='suppression permise' and n=0) or (p like 'APRES%' and d like 'REFUSEE%' and n=1), d||' ; qualifications restantes='||n);
  begin delete from public.nils_orch_tours where id=9200102; d := 'suppression permise'; exception when others then d := 'REFUSEE '||sqlstate; end;
  insert into res values (p,'D2 tour SANS qualification', d='suppression permise' and not exists (select 1 from public.nils_orch_tours where id=9200102), d);
end $$;
select pg_temp.essai('AVANT (CASCADE actuel : D1 efface la qualification, démontre N-2)');
-- reconstitution des fixtures effacées par la phase AVANT (aucun savepoint : il annulerait aussi les lignes de résultat)
insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
 (9200101,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Avec qualification'),
 (9200102,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Sans qualification');
insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source)
 values (9200101,public.nils_empreinte_ligne('Avec qualification'),'SYNTH-E2-T','demande_oubli','core');
-- application du correctif DANS la transaction
set local lock_timeout = '3s';
alter table public.nils_tour_qualification drop constraint nils_tour_qualification_tour_id_fkey;
alter table public.nils_tour_qualification add constraint nils_tour_qualification_tour_id_fkey foreign key (tour_id) references public.nils_orch_tours(id) on delete restrict;
select pg_temp.essai('APRES (RESTRICT)');
insert into res select 'APRES','D3 définition RESTRICT', pg_get_constraintdef(oid) like '%ON DELETE RESTRICT' and confdeltype='r' and confupdtype='a' and confmatchtype='s' and not condeferrable and convalidated, pg_get_constraintdef(oid) from pg_constraint where conname='nils_tour_qualification_tour_id_fkey';
-- D4 : procédure d'effacement légitime (qualifications d'abord, sous nils_ordre_proprietaire, puis tours) sur le compte de test
set local role nils_ordre_proprietaire;
delete from public.nils_tour_qualification where membre_id='SYNTH-E2-T';
reset role;
delete from public.nils_orch_tours where membre_id='SYNTH-E2-T';
insert into res select 'APRES','D4 effacement légitime : qualifications puis tours', (select count(*) from public.nils_orch_tours where membre_id='SYNTH-E2-T')=0 and (select count(*) from public.nils_tour_qualification where membre_id='SYNTH-E2-T')=0, 'compte de test purgé dans la transaction';
select * from res order by phase desc, test;
rollback;
-- Après rollback : définition d'origine (CASCADE), 3 qualifications, tours 57, séquence 88 ; E1-13 v2 identique.
