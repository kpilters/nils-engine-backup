-- ACC-FACTORY §9 : retour (a passer aussi avant tout ROLES_*_RETOUR.sql). NON EXECUTE. Par Kris.
do $f$ declare r record; begin
 for r in select schemaname s, tablename t from pg_policies where policyname = 'nils_lecture_recette' loop
  execute format('drop policy nils_lecture_recette on %I.%I', r.s, r.t);
 end loop;
end $f$;
