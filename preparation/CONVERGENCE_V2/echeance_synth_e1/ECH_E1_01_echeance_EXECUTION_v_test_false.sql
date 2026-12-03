-- ECH_E1_01 : echeance du bail 2099 des sessions de fixture SYNTH-E1 (SEC-MN-CHANTIER B-8) -- EOS Recette UNIQUEMENT -- PROPOSITION, NON EXECUTEE
-- Auteur : DEVOS, mission MN-01. A qualifier par QUALYS puis relire par SECURITY. A appliquer par Kris seul, apres les tours SYNTH-E1 (geste K-M2).
-- Seule ecriture : la colonne bail_jusqua de 7 sessions nommees de public.nils_orch_etat, de 2099-01-01 00:00:00+00 vers 2020-01-01 00:00:00+00.
-- Aucun jeton n'est ecrit, lu en clair, affiche ou modifie. Les empreintes sont calculees en memoire et jamais affichees.
-- Retour arriere : ECH_E1_02 (sur anomalie seulement). Controle apres coup : ECH_E1_03 (lecture seule).
-- Famille controlee : les seuls membres SYNTH-E1-A et SYNTH-E1-B. Les sessions du carnet V2 (membres SYNTH-V2-A/B, identifiants s-e1-v2-*) n'en font pas partie.
-- Hypothese non verifiee : M2_01 a ete applique dans une session en UTC (baux poses sans fuseau, compares ici a +00). Sinon : STOP, rien n'est ecrit.
-- v_test := true : tout est annule (TEST_ANNULE). La version d'execution ne differe que par la ligne v_test.
do $q$
declare
 v_test boolean := false;
 v_ids_a constant text[] := array['s-e1-a-f1','s-e1-a-f2','s-e1-a-nofiche','s-e1-a-compte','s-e1-a-maj'];
 v_ids_b constant text[] := array['s-e1-b-f1','s-e1-mism'];
 v_avant constant timestamptz := timestamptz '2099-01-01 00:00:00+00';
 v_apres constant timestamptz := timestamptz '2020-01-01 00:00:00+00';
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
 -- compte exact et ancienne valeur exigee
 select count(*) into v_n from public.nils_orch_etat e where ((e.session_id = any(v_ids_a) and e.membre_id = 'SYNTH-E1-A') or (e.session_id = any(v_ids_b) and e.membre_id = 'SYNTH-E1-B')) and e.bail_jusqua = v_avant;
 if v_n <> 7 then raise exception 'STOP : % sessions SYNTH-E1 nommees au bail 2099 (7 attendues)', v_n; end if;
 select count(*) into v_n from public.nils_orch_etat e where e.session_id = any(v_ids);
 if v_n <> 7 then raise exception 'STOP : % lignes portent un des 7 identifiants (7 attendues)', v_n; end if;
 select count(*) into v_n from public.nils_orch_etat e where e.membre_id in ('SYNTH-E1-A', 'SYNTH-E1-B') and e.session_id <> all(v_ids) and e.bail_jusqua >= clock_timestamp();
 if v_n <> 0 then raise exception 'STOP : % autres sessions SYNTH-E1-A/B avec un bail en cours, non nommees', v_n; end if;
 -- empreintes avant : sessions (bail des 7 cibles excepte), puis les autres tables, toutes lignes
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
 if v_n <> 7 then raise exception 'ECHEC : % sessions au bail echu attendu (7 attendues)', v_n; end if;
 select count(*) into v_n from public.nils_orch_etat e where e.membre_id in ('SYNTH-E1-A', 'SYNTH-E1-B') and e.bail_jusqua >= clock_timestamp();
 if v_n <> 0 then raise exception 'ECHEC : % sessions SYNTH-E1-A/B gardent un bail en cours', v_n; end if;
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
 if v_test then raise exception 'TEST_ANNULE : 7 baux SYNTH-E1 mis a echeance puis annules ; ancienne valeur 2099-01-01 00:00:00+00 sur les 7 ; autres lignes et tables identiques'; end if;
 raise notice 'ECHEANCE_APPLIQUEE : 7 baux SYNTH-E1 ; ancienne valeur 2099-01-01 00:00:00+00 ; nouvelle valeur 2020-01-01 00:00:00+00';
end $q$;
