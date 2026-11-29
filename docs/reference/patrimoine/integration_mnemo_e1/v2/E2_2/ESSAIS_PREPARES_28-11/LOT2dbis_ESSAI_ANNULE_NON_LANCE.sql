-- LOT 2d-bis — ESSAI ANNULÉ (transaction terminée par rollback). NON LANCÉ. Aucun appel des anciens corps (ils effaceraient des données de test).
-- Session : postgres. Avant : 00_RELEVE_COMMUN + E1-13 v2. Après le rollback : mêmes relevés ; corps s_memory 0affcc38…, s_core a5f131ed…, s_npe 57c49e28….
begin;
set local lock_timeout = '3s';
create temp table res(phase text, test text, ok boolean, detail text);
create temp table avant_cmp as select
  (select string_agg(p.oid::regprocedure::text||':'||pg_get_userbyid(p.proowner)||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text) from pg_proc p where p.proname='reinitialiser' and p.pronamespace in ('s_memory'::regnamespace,'s_core'::regnamespace,'s_npe'::regnamespace)) acl,
  (select md5(string_agg(p.oid::regprocedure::text||md5(p.prosrc),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace) corps_public,
  (select md5(prosrc) from pg_proc where oid='s_npe.reinitialiser()'::regprocedure) npe,
  (select count(*) from public.nils_orch_tours) tours, (select count(*) from public.nils_tour_qualification) qual,
  (select count(*) from public.nils_ordre_registre) reg, (select count(*) from public.nils_ordre_evenements) evt;
select * from avant_cmp;   -- à NOTER
-- ===== application du lot DANS la transaction
create or replace function s_memory.reinitialiser()
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
begin
  raise exception 's_memory.reinitialiser() desactivee (lot 2d-bis)'
    using hint = 'Utiliser la procedure d''effacement legitime : LOT2d_procedure_effacement_legitime_compte.md';
end $function$;
create or replace function s_core.reinitialiser()
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
begin
  raise exception 's_core.reinitialiser() desactivee (lot 2d-bis)'
    using hint = 'Utiliser la procedure d''effacement legitime : LOT2d_procedure_effacement_legitime_compte.md';
end $function$;
-- ===== contrôles
insert into res select 'APRES','B1 corps s_memory = e363b022eb825beca95e0c14bb916a58', md5(prosrc)='e363b022eb825beca95e0c14bb916a58', md5(prosrc) from pg_proc where oid='s_memory.reinitialiser()'::regprocedure;
insert into res select 'APRES','B2 corps s_core = f4309b6429d5f2cd5422f63f9e80067f', md5(prosrc)='f4309b6429d5f2cd5422f63f9e80067f', md5(prosrc) from pg_proc where oid='s_core.reinitialiser()'::regprocedure;
insert into res select 'APRES','B3 s_npe inchangée (57c49e28…)', md5(prosrc)='57c49e28723d9a24218bae362126e489' and md5(prosrc)=(select npe from avant_cmp), md5(prosrc) from pg_proc where oid='s_npe.reinitialiser()'::regprocedure;
insert into res select 'APRES','B4 propriétaire, ACL, signature inchangés (3 fonctions)',
  (select string_agg(p.oid::regprocedure::text||':'||pg_get_userbyid(p.proowner)||':'||coalesce(p.proacl::text,''),'|' order by p.oid::regprocedure::text) from pg_proc p where p.proname='reinitialiser' and p.pronamespace in ('s_memory'::regnamespace,'s_core'::regnamespace,'s_npe'::regnamespace)) = (select acl from avant_cmp), 'ACL postgres seul';
insert into res select 'APRES','B5 schéma public (corps) inchangé = f1f214b9…', (select md5(string_agg(p.oid::regprocedure::text||md5(p.prosrc),'|' order by p.oid::regprocedure::text)) from pg_proc p where p.pronamespace='public'::regnamespace)='f1f214b98cfa8258a9d2f134967287fc', 'hors schéma public';
do $t$
begin
  begin perform s_memory.reinitialiser(); insert into res values ('APRES','B6 s_memory.reinitialiser() refuse',false,'appel réussi : ANORMAL');
  exception when others then insert into res values ('APRES','B6 s_memory.reinitialiser() refuse', sqlerrm like '%desactivee%', sqlerrm); end;
  begin perform s_core.reinitialiser(); insert into res values ('APRES','B7 s_core.reinitialiser() refuse',false,'appel réussi : ANORMAL');
  exception when others then insert into res values ('APRES','B7 s_core.reinitialiser() refuse', sqlerrm like '%desactivee%', sqlerrm); end;
end $t$;
insert into res select 'APRES','B8 données inchangées (57 tours, 3 qualifications, registre 18, évènements 40)', (select count(*) from public.nils_orch_tours)=57 and (select count(*) from public.nils_tour_qualification)=3 and (select count(*) from public.nils_ordre_registre)=18 and (select count(*) from public.nils_ordre_evenements)=40, 'aucune suppression';
select * from res order by phase, test;
select count(*) filter (where not ok) ko from res;
rollback;
-- Après rollback : relevé commun identique à l'avant ; s_memory 0affcc38…, s_core a5f131ed…, séquence 88.
