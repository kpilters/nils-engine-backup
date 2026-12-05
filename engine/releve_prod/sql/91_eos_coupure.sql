-- NILS — EOS Production : coupure du rôle (fiche de saisie §R.1). La purge planifiée échouera tant que le rôle est coupé.
alter role nils_engine nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_engine';
