-- =====================================================================================================
-- NILS ENGINE — Lot 2A restreint : retour arriere porte de consultation EOS
-- Fichier : engine/alpha/eos_lot2a/sql/01b_nils_consultation_eos_lot2a_RETOUR.sql
-- STATUT  : NON APPLIQUEE. Supprime uniquement le schema nils_consultation sur EOS.
--           Ne touche ni au schema engine, ni au role nils_engine, ni a public.conseil_fiches.
-- =====================================================================================================
begin;

drop schema if exists nils_consultation cascade;

commit;
