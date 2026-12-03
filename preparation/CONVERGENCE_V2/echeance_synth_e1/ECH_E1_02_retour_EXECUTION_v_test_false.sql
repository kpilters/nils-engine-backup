-- ECH_E1_02 : retour arriere de ECH_E1_01 -- EOS Recette UNIQUEMENT -- PROPOSITION, NON EXECUTEE
-- Auteur : DEVOS, mission MN-01. SUR ANOMALIE SEULEMENT (SEC-MN-CHANTIER, O-6) : il rouvre jusqu'en 2099 le bail de 7 sessions de fixture.
-- Seule ecriture : bail_jusqua de 7 sessions nommees, de 2020-01-01 00:00:00+00 vers l'ancienne valeur 2099-01-01 00:00:00+00.
-- Il ne s'applique que si les 7 sessions portent exactement la valeur posee par ECH_E1_01. Aucun jeton ecrit, affiche ou modifie.
-- v_test := true : tout est annule (TEST_ANNULE). La version d'execution ne differe que par la ligne v_test.
do $q$
declare
 v_test boolean := false;
 v_ids_a constant text[] := array['s-e1-a-f1','s-e1-a-f2','s-e1-a-nofiche','s-e1-a-compte','s-e1-a-maj'];
 v_ids_b constant text[] := array['s-e1-b-f1','s-e1-mism'];
 v_avant constant timestamptz := timestamptz '2020-01-01 00:00:00+00';
 v_apres constant timestamptz := timestamptz '2099-01-01 00:00:00+00';
 v_ids text[];
 e0 text; e1 text; a0 text; a1 text; v_n int;
begin
 v_ids := v_ids_a || v_ids_b;
 -- gardes de recette, identite EOS et role
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'STOP : marqueur recette absent'; end if;
 if not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette vide'; end if;
 if to_regclass('supervision.ia_tarifs') is null or to_regclass('public.nils_lecture_contexte') is not null then raise exception 'STOP : identite EOS Recette non reconnue'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if not exists (select 1 from pg_class c where c.oid = 'public.nils_orch_etat'::regclass and c.relkind in ('r','p') and pg_get_userbyid(c.relowner) = 'postgres' and not c.relforcerowsecurity) then raise exception 'STOP : table des sessions : nature, proprietaire ou RLS inattendus'; end if;
 if exists (select 1 from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal and g.tgenabled <> 'D') or exists (select 1 from pg_rules r where r.schemaname = 'public' and r.tablename = 'nils_orch_etat') then raise exception 'STOP : declencheur ou regle sur la table des sessions : une autre ecriture serait possible'; end if;
 -- seule l'attente du verrou est bornee (un statement_timeout pose dans le bloc n'agirait vraisemblablement pas sur lui)
 -- aucune ecriture concurrente sur les sessions ; ailleurs, une ecriture concurrente ferait echouer le controle d'empreinte (tout annule)
 set local lock_timeout = '5s';
 lock table public.nils_orch_etat in share row exclusive mode;
 -- compte exact et valeur posee par ECH_E1_01 exigee
 select count(*) into v_n from public.nils_orch_etat e where ((e.session_id = any(v_ids_a) and e.membre_id = 'SYNTH-E1-A') or (e.session_id = any(v_ids_b) and e.membre_id = 'SYNTH-E1-B')) and e.bail_jusqua = v_avant;
 if v_n <> 7 then raise exception 'STOP : % sessions SYNTH-E1 nommees a la valeur d''echeance (7 attendues)', v_n; end if;
 select count(*) into v_n from public.nils_orch_etat e where e.session_id = any(v_ids);
 if v_n <> 7 then raise exception 'STOP : % lignes portent un des 7 identifiants (7 attendues)', v_n; end if;
 -- empreintes avant
 e0 := (select md5(coalesce(string_agg(case when x.session_id = any(v_ids) then (to_jsonb(x) - 'bail_jusqua')::text else to_jsonb(x)::text end, '|' order by x.session_id, x::text), '')) from public.nils_orch_etat x);
 a0 := (select md5(concat_ws('/',
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_orch_tours x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_joueur x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_oublis x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_engagement_cles x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_a_confirmer x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_signaux x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_journal x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_ordre_registre x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_ordre_evenements x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_tour_qualification x))));
 -- seule ecriture. Le detail d'une erreur PostgreSQL pourrait contenir la ligne entiere : il est remplace par le seul code.
 begin
  update public.nils_orch_etat e set bail_jusqua = v_apres where ((e.session_id = any(v_ids_a) and e.membre_id = 'SYNTH-E1-A') or (e.session_id = any(v_ids_b) and e.membre_id = 'SYNTH-E1-B')) and e.bail_jusqua = v_avant;
  get diagnostics v_n = row_count;
 exception when others then
  raise exception 'ECHEC : mise a jour refusee (code %), detail non affiche', sqlstate;
 end;
 -- controles
 if v_n <> 7 then raise exception 'ECHEC : % sessions mises a jour (7 attendues)', v_n; end if;
 select count(*) into v_n from public.nils_orch_etat e where e.session_id = any(v_ids) and e.bail_jusqua = v_apres;
 if v_n <> 7 then raise exception 'ECHEC : % sessions au bail restaure (7 attendues)', v_n; end if;
 e1 := (select md5(coalesce(string_agg(case when x.session_id = any(v_ids) then (to_jsonb(x) - 'bail_jusqua')::text else to_jsonb(x)::text end, '|' order by x.session_id, x::text), '')) from public.nils_orch_etat x);
 if e0 is distinct from e1 then raise exception 'ECHEC : autre chose que le bail des 7 sessions a change dans la table des sessions'; end if;
 a1 := (select md5(concat_ws('/',
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_orch_tours x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_joueur x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_oublis x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_engagement_cles x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_a_confirmer x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_signaux x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.carnet_journal x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_ordre_registre x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_ordre_evenements x),
   (select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) from public.nils_tour_qualification x))));
 if a0 is distinct from a1 then raise exception 'ECHEC : une autre table a change'; end if;
 if v_test then raise exception 'TEST_ANNULE : 7 baux SYNTH-E1 restaures puis annules ; autres lignes et tables identiques'; end if;
 raise notice 'RETOUR_APPLIQUE : 7 baux SYNTH-E1 revenus a 2099-01-01 00:00:00+00';
end $q$;
