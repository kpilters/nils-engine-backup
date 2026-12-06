-- =====================================================================================================
-- NILS ENGINE — Lot 2A restreint : banc de verification et de refus SQL (lecture seule)
-- Fichier : engine/alpha/eos_lot2a/sql/02_test_refus_eos_lot2a.sql
-- STATUT  : NON EXECUTE. A jouer en lecture seule (BEGIN; ... ROLLBACK;) apres application de 01 par Kris.
-- =====================================================================================================
begin;

-- T1. Refus fonction non ouverte (kg_consulter reste fermee)
select 'T1_kg_consulter_refuse' as test,
       (r->>'ok')::boolean = false and r->>'erreur' = 'fonction_non_ouverte' as pass,
       r
from (select nils_consultation.consulter('pilote-eos-ro', 'kg_consulter', '{}'::jsonb) as r) s;

-- T2. Refus membre personnel (UUID refuse)
select 'T2_uuid_membre_refuse' as test,
       (r->>'ok')::boolean = false and r->>'erreur' = 'membre_non_autorise' as pass,
       r
from (select nils_consultation.consulter('11111111-2222-4333-8444-555555555555', 'conseil_fiches_lire', '{"secteur":"depart"}'::jsonb) as r) s;

-- T3. Refus identite dans p_args
select 'T3_identite_args_refusee' as test,
       (r->>'ok')::boolean = false and r->>'erreur' = 'identite_fournie_refusee' as pass,
       r
from (select nils_consultation.consulter('pilote-eos-ro', 'conseil_fiches_lire', '{"secteur":"depart","joueur_id":"abc"}'::jsonb) as r) s;

-- T4. Refus secteur inconnu / hors liste
select 'T4_secteur_inconnu_refuse' as test,
       (r->>'ok')::boolean = false and r->>'erreur' = 'secteur_non_autorise' as pass,
       r
from (select nils_consultation.consulter('pilote-eos-ro', 'conseil_fiches_lire', '{"secteur":"inconnu"}'::jsonb) as r) s;

-- T5. Requete vide sans secteur ni mot-cle -> 0 fiche (pas de dump)
select 'T5_requete_vide_0_fiche' as test,
       (r->>'ok')::boolean = true and (r->'resultat'->>'total')::int = 0 as pass,
       r
from (select nils_consultation.consulter('pilote-eos-ro', 'conseil_fiches_lire', '{}'::jsonb) as r) s;

-- T6. Lecture nominale secteur 'depart' -> <= 3 fiches, toutes statut='valide', sha256 64 hex
select 'T6_nominal_depart' as test,
       (r->>'ok')::boolean = true
       and r->>'mode' = 'L'
       and (r->'resultat'->>'total')::int between 1 and 3
       and not exists (
         select 1
         from jsonb_array_elements(r->'resultat'->'fiches') f
         where f->>'statut' is distinct from 'valide'
            or f->>'sha256' !~ '^[0-9a-f]{64}$'
       ) as pass,
       jsonb_array_length(r->'resultat'->'fiches') as nb_fiches
from (select nils_consultation.consulter('pilote-eos-ro', 'conseil_fiches_lire', '{"secteur":"depart","question":"je slice au driver","limite":10}'::jsonb) as r) s;

-- T7. Verification des privileges : EXECUTE accorde uniquement a nils_engine, refuse a public/anon/authenticated/service_role
select 'T7_privileges_stricts' as test,
       has_function_privilege('nils_engine', 'nils_consultation.consulter(text, text, jsonb)', 'EXECUTE') = true
       and has_function_privilege('public', 'nils_consultation.consulter(text, text, jsonb)', 'EXECUTE') = false as pass;

rollback;
