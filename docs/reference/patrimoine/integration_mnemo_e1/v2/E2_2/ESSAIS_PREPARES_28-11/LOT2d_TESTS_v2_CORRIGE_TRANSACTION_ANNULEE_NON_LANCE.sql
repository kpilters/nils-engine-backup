-- LOT 2d (N-2) — TESTS v2 CORRIGÉS en TRANSACTION ANNULÉE. NON LANCÉ. Version modifiée par CORE : NON ratifiée en tant que fichier.
-- Différences avec LOT2d_TESTS_TRANSACTION_ANNULEE_apres_SECURITY.sql (ratifié dans son principe) : (1) relevé avant_cmp ; (2) D5 empreinte `contraintes` attendue 379d73d7… (clé étrangère RESTRICT SEULE) ;
-- (3) D6 aucune autre contrainte modifiée (64) et AUCUNE contrainte sur fiche_id : le « verrou du nom _compte » n'est PAS dans le lot 2d (amendement A-2) ; (4) D7 : `_compte` reste acceptée comme fiche_id après 2d.
-- LOT 2d (N-2) — tests en TRANSACTION ANNULÉE (postgres, un seul psql). NON LANCÉ (aucun test en base avant ratification SECURITY + GO).
-- Fixtures SYNTH-E2-T, ids explicites 9200101+ (séquence non consommée). Rien ne persiste (rollback).
begin;
create temp table res(phase text, test text, ok boolean, detail text);
create temp table avant_cmp as select
  (select count(*) from public.nils_orch_tours) tours, (select last_value from public.nils_orch_tours_id_seq) seq,
  (select count(*) from public.nils_tour_qualification) qual, (select count(*) from pg_constraint where connamespace='public'::regnamespace) nb_contraintes,
  (select md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) from pg_constraint where connamespace='public'::regnamespace) contraintes;
select * from avant_cmp;   -- à NOTER ; refaire la requête (sans la table temporaire) après le rollback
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

-- D5 : empreinte attendue des contraintes après 2d (clé étrangère RESTRICT seule)
insert into res select 'APRES','D5 empreinte contraintes = 379d73d7… (RESTRICT seul)',
  md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) = '379d73d76a4ca7d1352ec21e7eec2b06',
  md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) from pg_constraint where connamespace='public'::regnamespace;
-- D6 : nombre de contraintes inchangé (64) et aucune contrainte (CHECK) sur fiche_id de nils_orch_tours
insert into res select 'APRES','D6 64 contraintes, aucune CHECK sur fiche_id',
  (select count(*) from pg_constraint where connamespace='public'::regnamespace)=64
  and not exists (select 1 from pg_constraint where conrelid='public.nils_orch_tours'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%fiche_id%'),
  'verrou _compte absent du lot 2d (A-2)';
-- D7 : `_compte` reste une valeur acceptée (la portée compte n'est pas cassée)
insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values (9200103,'s-e2-t-03','SYNTH-E2-T','_compte','termine','portee compte');
insert into res select 'APRES','D7 insertion d''un tour fiche_id=_compte acceptée', exists (select 1 from public.nils_orch_tours where id=9200103 and fiche_id='_compte'), 'portée compte préservée';
select * from res order by phase desc, test;
select count(*) filter (where phase like 'APRES%' and not ok) ko_apres from res;
rollback;
-- Après rollback : définition d'origine (CASCADE), 3 qualifications, tours 57, séquence 88 ; E1-13 v2 identique.
