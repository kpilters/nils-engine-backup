-- =====================================================================================================
-- NILS ENGINE — Coupure Alpha FanZone (CONTRAT_ALPHA §1.6) : nologin + arret sessions, rien efface.
-- =====================================================================================================
begin;

-- NILS — FanZone Production : coupure du rôle (fiche de saisie §R.1).
alter role nils_passerelle nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_passerelle';

-- Coupure du role de deploiement FanZone
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then
    execute 'alter role nils_deploiement_fz nologin';
    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_fz';
  end if;
end $$;

commit;
