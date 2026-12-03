-- V2_CARNET_02 : retrait borne du carnet synthetique V2 -- EOS Recette UNIQUEMENT -- PROPOSITION, NON EXECUTEE
-- Auteur : DEVOS, 03/12/2026. Lance par Kris seul, dans l'editeur SQL, en tant que postgres. Suppression aux identifiants exacts de V2_CARNET_01, dans trois tables seulement.
-- Il s'arrete sans rien supprimer si une ligne SYNTH-V2 existe hors de ces identifiants, ou si Mnemo a ecrit pour ces comptes (retrait a arbitrer par SECURITY).
-- v_test := true : tout est annule (TEST_ANNULE). La version d'execution ne differe que par cette ligne.
do $q$
declare
 v_test boolean := false;
 c_membres constant text[] := array['SYNTH-V2-A', 'SYNTH-V2-B'];
 c_sessions constant text[] := array['s-e1-v2-a-f1', 's-e1-v2-a-f2', 's-e1-v2-b-f1'];
 c_tours constant bigint[] := array[9200001, 9200002, 9200003, 9200004, 9200010, 9200011, 9200012, 9200021, 9200022, 9200023];
 c_fiches constant text[] := array['SYNTH-V2-A/_compte', 'SYNTH-V2-A/e2a20000-0000-4000-8000-000000000001', 'SYNTH-V2-A/e2a20000-0000-4000-8000-000000000002', 'SYNTH-V2-B/_compte', 'SYNTH-V2-B/e2b20000-0000-4000-8000-000000000001'];
 r2a0 text; r2b0 text; v_n int;
begin
 if to_regclass('public.nils_environnement_recette') is null or not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette absent'; end if;
 if to_regclass('supervision.ia_tarifs') is null or to_regclass('public.nils_lecture_contexte') is not null then raise exception 'STOP : ce projet n''a pas l''identite d''EOS Recette'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if exists (select 1 from public.nils_ordre_registre where membre_id = any (c_membres)) or exists (select 1 from public.carnet_journal where membre_id = any (c_membres))
  or exists (select 1 from public.carnet_oublis where membre_id = any (c_membres)) or exists (select 1 from public.carnet_engagement_cles where membre_id = any (c_membres))
 then raise exception 'STOP : ecriture inattendue pour SYNTH-V2 (registre, journal, oublis ou cles) : retrait a arbitrer par SECURITY'; end if;
 if exists (select 1 from public.carnet_joueur c where (c.membre_id like 'SYNTH-V2%') and (c.membre_id || '/' || c.fiche_id) <> all (c_fiches))
  or exists (select 1 from public.nils_orch_etat e where (e.membre_id like 'SYNTH-V2%' or e.session_id like 's-e1-v2-%') and (e.session_id <> all (c_sessions) or e.membre_id is null or e.membre_id <> all (c_membres)))
  or exists (select 1 from public.nils_orch_tours t where (t.membre_id like 'SYNTH-V2%' or t.session_id like 's-e1-v2-%' or t.id = any (c_tours)) and (t.id <> all (c_tours) or t.session_id <> all (c_sessions) or t.membre_id is null or t.membre_id <> all (c_membres)))
 then raise exception 'STOP : ligne SYNTH-V2 hors des identifiants exacts : retrait a arbitrer par SECURITY'; end if;
 r2a0 := (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_engagement_cles x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_etat x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')));
 r2b0 := (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),'')));
 delete from public.carnet_joueur where membre_id = any (c_membres) and (membre_id || '/' || fiche_id) = any (c_fiches);
 get diagnostics v_n = row_count; if v_n <> 5 then raise exception 'ECHEC : % carnets retires (5 attendus)', v_n; end if;
 delete from public.nils_orch_tours where id = any (c_tours) and session_id = any (c_sessions) and membre_id = any (c_membres);
 get diagnostics v_n = row_count; if v_n <> 10 then raise exception 'ECHEC : % tours retires (10 attendus)', v_n; end if;
 delete from public.nils_orch_etat where session_id = any (c_sessions) and membre_id = any (c_membres);
 get diagnostics v_n = row_count; if v_n <> 3 then raise exception 'ECHEC : % sessions retirees (3 attendues)', v_n; end if;
 if exists (select 1 from public.carnet_joueur where membre_id like 'SYNTH-V2%') or exists (select 1 from public.nils_orch_tours where membre_id like 'SYNTH-V2%' or session_id like 's-e1-v2-%') or exists (select 1 from public.nils_orch_etat where membre_id like 'SYNTH-V2%' or session_id like 's-e1-v2-%') then raise exception 'ECHEC : des lignes SYNTH-V2 subsistent'; end if;
 if r2a0 is distinct from (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_engagement_cles x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_etat x where membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'),''))) then raise exception 'ECHEC : donnees R2 ou SYNTH-E1 modifiees'; end if;
 if r2b0 is distinct from (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')||'#'||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),''))) then raise exception 'ECHEC : registre, journal ou qualifications modifies'; end if;
 if v_test then raise exception 'TEST_ANNULE : retrait du carnet SYNTH-V2 joue puis annule ; R2, SYNTH-E1, registre, journal et qualifications identiques'; end if;
end $q$;
