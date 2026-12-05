-- =====================================================================================================
-- NILS ENGINE — Coupure Alpha EOS (CONTRAT_ALPHA §1.6) : nologin + arret sessions, rien efface.
-- =====================================================================================================
begin;

-- NILS — EOS Production : coupure du rôle (fiche de saisie §R.1). La purge planifiée échouera tant que le rôle est coupé.
alter role nils_engine nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_engine';

-- Coupure du role de deploiement EOS
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then
    execute 'alter role nils_deploiement_eos nologin';
    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_eos';
  end if;
end $$;

commit;
