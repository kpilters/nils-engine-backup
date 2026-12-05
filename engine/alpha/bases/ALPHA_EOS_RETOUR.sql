-- =====================================================================================================
-- NILS ENGINE — Retour Alpha EOS (CONTRAT_ALPHA §1.6) : DESTRUCTIF ET IRREVERSIBLE (accord distinct).
-- Ne touche pas a 02d (retour existant separe sur regression seulement).
-- =====================================================================================================
begin;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_engine') then
    execute 'alter role nils_engine nologin';
    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_engine';
  end if;
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then
    execute 'alter role nils_deploiement_eos nologin';
    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_eos';
  end if;
end $$;

-- Retour arrière de 20261204_03 (EOS). NON APPLIQUÉ.
-- DESTRUCTIF pour les tours et l'état d'orchestration d'ENGINE. Ne touche ni aux tables de 02, ni à nils_engine.
-- AV-IDENTITE (D-483, D-485 ; DEVOS) : version 1.2, fichier neuf. NON APPLIQUÉE, NON QUALIFIÉE, jamais essayée sur PostgreSQL.
-- Retour de 03 version 1.2 : retire en plus engine.tarifs_modeles (tarifs saisis effacés).
drop function if exists engine.purger(integer);
drop function if exists engine.tour_inscrire_fiche(text, bigint, text, text);
drop function if exists engine.tour_abandonner(text, bigint);
drop function if exists engine.tour_liberer(text, bigint, uuid);
drop function if exists engine.tour_valider(text, bigint, uuid, jsonb, text, jsonb);
drop function if exists engine.tour_tenter(text, bigint, integer, integer);
drop function if exists engine.tour_reserver(text, text, text, text, integer, integer);
drop function if exists engine._tour_attribuer(text, bigint, integer);
drop function if exists engine._tour_menage(text, integer);
drop function if exists engine.session_fusionner(jsonb, jsonb, bigint);
drop function if exists engine._sans_cle(jsonb, text);
drop function if exists engine._remplacer_ou_ajouter(jsonb, text, jsonb);
drop function if exists engine._garder_derniers(jsonb, integer);
drop table if exists engine.orch_tours;
drop table if exists engine.tarifs_modeles;
drop table if exists engine.orch_etat;
drop table if exists engine.parametres;

-- Retour arrière de 20261204_02 et 03 (EOS). NON APPLIQUÉ.
-- DESTRUCTIF : efface tout ce qu'ENGINE a écrit dans le schéma engine (sessions, état, journal, traces, objectifs,
-- tours et état d'orchestration de 03). À ne passer qu'en connaissance de cause, après 02b si 02a est appliquée.
do $$ begin
  if exists (select 1 from pg_namespace where nspname = 'nils_consultation') then
    raise exception 'Passer d''abord 02b (retour de la consultation EOS) : nils_consultation existe encore.';
  end if;
end $$;
drop schema if exists engine cascade;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_engine') then
    execute 'drop owned by nils_engine';      -- ne concerne que les droits et objets propres à ce rôle
    execute 'drop role nils_engine';
  end if;
end $$;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then
    execute 'revoke nils_deploiement_eos from postgres';
    execute 'drop owned by nils_deploiement_eos';
    execute 'drop role nils_deploiement_eos';
  end if;
end $$;

commit;
