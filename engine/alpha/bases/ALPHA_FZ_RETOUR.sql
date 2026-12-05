-- =====================================================================================================
-- NILS ENGINE — Retour Alpha FanZone (CONTRAT_ALPHA §1.6) : DESTRUCTIF pour la porte et comptes_alpha.
-- Ne touche pas a 01c (retour existant separe sur regression seulement).
-- =====================================================================================================
begin;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_passerelle') then
    execute 'alter role nils_passerelle nologin';
    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_passerelle';
  end if;
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then
    execute 'alter role nils_deploiement_fz nologin';
    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_fz';
  end if;
end $$;

-- Retour arrière de 20261204_01 (FanZone). NON APPLIQUÉ. Ne touche à aucun objet existant avant la migration.
drop schema if exists nils_consultation cascade;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_passerelle') then
    execute 'revoke all on schema public from nils_passerelle';
    execute 'drop role nils_passerelle';
  end if;
end $$;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then
    execute 'revoke nils_deploiement_fz from postgres';
    execute 'drop owned by nils_deploiement_fz';
    execute 'drop role nils_deploiement_fz';
  end if;
end $$;

commit;
