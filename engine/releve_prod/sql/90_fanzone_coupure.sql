-- NILS — FanZone Production : coupure du rôle (fiche de saisie §R.1).
alter role nils_passerelle nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_passerelle';
