-- ACC-FACTORY §9 : consultation des RECETTES (texte de la proposition SECURITY). NON EXECUTE. Par Kris, editeur SQL de chaque recette.
-- D'abord 01_P0.sql sur la recette : attendu 0.
begin;
do $f$
declare r record;
begin
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'pas une recette'; end if;
 for r in select n.nspname s, c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r','p') and c.relrowsecurity
   and n.nspname in ('public','supervision','analytics','resultats','fanzone','club','merite','nils_m')
   and has_table_privilege('nils_poseidon_lecture', c.oid, 'select')
   and c.relname !~ '(compte|profile|user|membre|token|secret|push|notification|message|session|proto_tours|invit|demande|acces|suivi|favori|liaison)'
 loop
  execute format('create policy nils_lecture_recette on %I.%I for select to nils_poseidon_lecture using (true)', r.s, r.t);
 end loop;
end $f$;
commit;
select schemaname, tablename from pg_policies where policyname = 'nils_lecture_recette' order by 1, 2;  -- liste relue
