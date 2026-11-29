# Diffs mecaniques soumis a SECURITY — 28/11/2026 (aucun test lance avant votre validation)

## LOT2b_C6_N1/LOT2b_TESTS_T1_T8_TRANSACTION_ANNULEE_apres_SECURITY.sql
```diff
@@ -13,7 +13,7 @@
   (select md5(string_agg(oid::regprocedure::text||md5(prosrc),'|' order by oid::regprocedure::text)) from pg_proc where pronamespace='public'::regnamespace) corps;
 select * from avant_cmp;   -- à NOTER : refaire cette requête (sans la table temporaire) après le rollback
 grant all on res to nils_ordre_proprietaire;
-insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) values
+insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
  (9200001,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Joue le dimanche'),
  (9200002,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Aime le putting'),
  (9200003,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Joue le dimanche encore'),
```
## LOT2d_N2/LOT2d_TESTS_TRANSACTION_ANNULEE_apres_SECURITY.sql
```diff
@@ -2,7 +2,7 @@
 -- Fixtures SYNTH-E2-T, ids explicites 9200101+ (séquence non consommée). Rien ne persiste (rollback).
 begin;
 create temp table res(phase text, test text, ok boolean, detail text);
-insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) values
+insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
  (9200101,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Avec qualification'),
  (9200102,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Sans qualification');
 insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source)
@@ -18,12 +18,13 @@
 end $$;
 select pg_temp.essai('AVANT (CASCADE actuel : D1 efface la qualification, démontre N-2)');
 -- reconstitution des fixtures effacées par la phase AVANT (aucun savepoint : il annulerait aussi les lignes de résultat)
-insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) values
+insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
  (9200101,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Avec qualification'),
  (9200102,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Sans qualification');
 insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source)
  values (9200101,public.nils_empreinte_ligne('Avec qualification'),'SYNTH-E2-T','demande_oubli','core');
 -- application du correctif DANS la transaction
+set local lock_timeout = '3s';
 alter table public.nils_tour_qualification drop constraint nils_tour_qualification_tour_id_fkey;
 alter table public.nils_tour_qualification add constraint nils_tour_qualification_tour_id_fkey foreign key (tour_id) references public.nils_orch_tours(id) on delete restrict;
 select pg_temp.essai('APRES (RESTRICT)');
```
## LOT2d_N2_fk_restrict_APPLIQUER_apres_GO.sql (ajout lock_timeout)
```diff
@@ begin;
+set local lock_timeout = '3s';
```

Aucun autre changement. Les tests 2b/2d ne sont lances qu'apres votre validation de ces diffs (GO Kris du 28/11 00:44).
