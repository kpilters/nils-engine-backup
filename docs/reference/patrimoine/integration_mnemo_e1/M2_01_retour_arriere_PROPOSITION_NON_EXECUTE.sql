-- M2_01 retour arriere : supprime toutes les donnees SYNTH-E1-A / SYNTH-E1-B (fixtures et tours produits par la recette E1) -- EOS Recette UNIQUEMENT -- NON EXECUTE
-- v_test := true : tout est annule. Ne touche ni R2, ni R2G, ni le registre d'ordre, ni le journal.
do $q$
declare
 v_test boolean := true;
 r2a text; r2b text; v_n int;
begin
 if to_regclass('public.nils_environnement_recette') is null or not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette absent'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if exists (select 1 from public.nils_ordre_registre where membre_id like 'SYNTH-E1%') or exists (select 1 from public.carnet_journal where membre_id like 'SYNTH-E1%') then raise exception 'STOP : Mnemo a ecrit pour SYNTH-E1 : retour arriere a arbitrer par SECURITY'; end if;
 r2a := (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-MEM-R2%'),'')));
 r2b := (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),'')));
 delete from public.carnet_engagement_cles where membre_id like 'SYNTH-E1%';
 delete from public.carnet_oublis where membre_id like 'SYNTH-E1%';
 delete from public.carnet_joueur where membre_id like 'SYNTH-E1%';
 delete from public.nils_orch_tours where membre_id like 'SYNTH-E1%';
 delete from public.nils_orch_etat where membre_id like 'SYNTH-E1%' or session_id like 's-e1-%';
 select count(*) into v_n from (select 1 from public.carnet_joueur where membre_id like 'SYNTH-E1%' union all select 1 from public.carnet_oublis where membre_id like 'SYNTH-E1%' union all select 1 from public.carnet_engagement_cles where membre_id like 'SYNTH-E1%' union all select 1 from public.nils_orch_tours where membre_id like 'SYNTH-E1%' union all select 1 from public.nils_orch_etat where membre_id like 'SYNTH-E1%') s;
 if v_n <> 0 then raise exception 'ECHEC : % lignes SYNTH-E1 subsistent', v_n; end if;
 if r2a is distinct from (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-MEM-R2%'),''))) then raise exception 'ECHEC : R2 ou R2G modifies'; end if;
 if r2b is distinct from (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),''))) then raise exception 'ECHEC : registre, journal ou qualifications modifies'; end if;
 if v_test then raise exception 'TEST_ANNULE : suppression des donnees SYNTH-E1 jouee puis annulee ; R2, R2G, registre, journal et qualifications identiques'; end if;
end $q$;
