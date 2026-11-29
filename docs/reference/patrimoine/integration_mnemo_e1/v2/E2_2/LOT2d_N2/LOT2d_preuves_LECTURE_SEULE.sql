-- Preuves 2d (lecture seule), avant puis après. Chaque requête séparément.
select conname, pg_get_constraintdef(oid) def, confdeltype, confupdtype, confmatchtype, condeferrable, convalidated from pg_constraint where conname='nils_tour_qualification_tour_id_fkey';
   -- avant : …ON DELETE CASCADE, confdeltype 'c' ; après : …ON DELETE RESTRICT, confdeltype 'r' ; reste identique (a, s, false, true)
select count(*) from public.nils_tour_qualification;                                  -- 3 avant et après
-- Indicateur « contraintes » (E1-13) : référence AVANT relevée le 28/11/2026 = 69dde66cde1cd88c15ed3beb64ae8ff7 (64 contraintes, schéma public)
select md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) contraintes, count(*) n from pg_constraint where connamespace='public'::regnamespace;
   -- après 2d : seule la ligne nils_tour_qualification_tour_id_fkey change ; 64 contraintes ; la nouvelle empreinte devient la référence
