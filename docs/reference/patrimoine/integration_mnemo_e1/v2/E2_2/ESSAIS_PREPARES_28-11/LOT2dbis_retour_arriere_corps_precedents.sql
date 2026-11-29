-- Retour arrière 2d-bis : corps d'origine relevés le 28/11/2026 (md5 s_memory 0affcc38352b19bf80a25dd9b79b7f9f, s_core a5f131ede9c5f838539132d614b9d18a). NON APPLIQUÉ.
begin;
set local lock_timeout = '3s';
create or replace function s_memory.reinitialiser()
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
begin
  perform s_core.garde_recette();
  delete from public.carnet_oublis where membre_id like 'SYNTH-MEM-%';
  delete from public.carnet_journal where membre_id like 'SYNTH-MEM-%';
  delete from public.carnet_engagement_cles where membre_id like 'SYNTH-MEM-%';
  delete from public.carnet_joueur where membre_id like 'SYNTH-MEM-%';
  delete from public.nils_orch_tours where membre_id like 'SYNTH-MEM-%';
  return jsonb_build_object('reinitialise', true, 'portee','MEMORY seulement');
end $function$;
create or replace function s_core.reinitialiser()
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
declare ids text[] := array['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222']; n jsonb := '{}';
begin
  perform s_core.garde_recette();
  update public.kg_reglage set conducteur_comptes='{}', etat_session_comptes='{}', attente_session_comptes='{}', jev_q17_comptes='{}';
  delete from public.nils_ordre_evenements where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.nils_ordre_registre   where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.nils_comptes_supprimes where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.nils_orch_etat where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.nils_comprehension_obs where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.nils_tours where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.proto_tours where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from public.nils_orch_tours where membre_id = any(ids) or membre_id like 'SYNTH-CORE-%';
  delete from supervision.comptes_test where user_id::text = any(ids);
  insert into supervision.comptes_test (user_id, libelle, note) values ('11111111-1111-4111-8111-111111111111','SYNTH-A pilote','synthetique'),('22222222-2222-4222-8222-222222222222','SYNTH-B','synthetique');
  insert into public.kg_reglage (id) values (true) on conflict do nothing;
  return jsonb_build_object('reinitialise', true, 'portee','CORE seulement','tours_autres_sessions', (select count(*) from public.nils_orch_tours));
end $function$;
commit;
