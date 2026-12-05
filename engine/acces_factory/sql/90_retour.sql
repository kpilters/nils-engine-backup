-- ACC-FACTORY : retour. NON EXECUTE. Par Kris.

-- A. SUSPENSION (a preferer) : coupe l'acces, conserve le sel, donc les pseudonymes.
alter role nils_lecture nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_lecture';
-- reprise : alter role nils_lecture login;

-- B. SUPPRESSION COMPLETE (retirer les commentaires). Le sel est detruit : les pseudonymes d'une nouvelle installation
--    seront differents et les anciens extraits ne se croiseront plus. Aucune table metier n'est touchee.
-- begin;
-- drop schema nils_lecture cascade;
-- drop schema nils_lecture_prive cascade;
-- drop role nils_lecture;
-- commit;
