-- Retour arrière de 20261204_03 (EOS). NON APPLIQUÉ.
-- DESTRUCTIF pour les tours et l'état d'orchestration d'ENGINE. Ne touche ni aux tables de 02, ni à nils_engine.
-- AV-IDENTITE (D-483, D-485 ; DEVOS) : version 1.2, fichier neuf. NON APPLIQUÉE, NON QUALIFIÉE, jamais essayée sur PostgreSQL.
-- Retour de 03 version 1.2 : retire en plus engine.tarifs_modeles (tarifs saisis effacés).
begin;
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
commit;
