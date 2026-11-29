-- E1-13 : deux indicateurs ajoutés (lecture seule). Chaque requête séparément.
-- corps_fonctions : référence f1f214b98cfa8258a9d2f134967287fc (45 fonctions) ; change avec le lot 2b (et 2c) seulement.
select md5(string_agg(p.oid::regprocedure::text || md5(p.prosrc), '|' order by p.oid::regprocedure::text)) as corps_fonctions, count(*) as n from pg_proc p where p.pronamespace='public'::regnamespace;
-- contraintes : référence 69dde66cde1cd88c15ed3beb64ae8ff7 (64 contraintes) ; change avec le lot 2d seulement (une ligne : nils_tour_qualification_tour_id_fkey).
select md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) as contraintes, count(*) as n from pg_constraint where connamespace='public'::regnamespace;
