-- =====================================================================================================
-- NILS — FanZone Production : retrait d'EXECUTE à PUBLIC sur les fonctions SECURITY DEFINER qui écrivent (M1), APRÈS INC-DROITS B
-- Fichier : 20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql
-- Variante de la 01c de CORE (04/12/2026), DEVOS REL-01c (D-494). À jouer SEULEMENT si le geste B du plan INC-DROITS
-- est fait : public.supprimer_competition(text,text) et public.maj_hole_stats_licences(text[],integer) en sont
-- retirées (aucun droit changé, jamais appelées) ; le précontrôle exige leur état après B.
-- STATUT : NON APPLIQUÉE. Indépendante de 01 (consultation) : peut passer avant, après ou sans elle.
-- Relevé : catalogue FanZone Prod du 04/12/2026 (lecture seule) : 44 fonctions SECURITY DEFINER qui écrivent et sont
-- exécutables par PUBLIC ; 36 traitées ici, 2 par le geste B, 6 déclencheurs exclus (voir RELEVE_M1_fanzone_definer_public.md).
-- Pour chacune : 1) EXECUTE accordé nommément à anon, authenticated, service_role (accès actuels conservés) ;
--                2) EXECUTE retiré à PUBLIC. Aucun corps de fonction modifié. Propriétaire (postgres) inchangé.
-- Autres rôles : aucun appel relevé (pg_stat_statements, politiques, vues, tâches cron, fonctions appelantes) hors
-- postgres, propriétaire, qui garde ses droits. Les rôles de lecture (iris_, kaypee_, maat_lecture, partner_api_reader,
-- merite_import) perdent l'accès théorique qu'ils tenaient de PUBLIC : voulu.
-- Retour arrière : 20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql
-- =====================================================================================================
begin;

-- 0. Contrôle préalable : le relevé est encore exact (sinon on s'arrête, sans rien changer)
do $$
declare s text; ecarts text[] := '{}'; p oid;
begin
  foreach s in array array[
    'analytics.calculer_reference_taux_niveau()',
    'analytics.calculer_repere_carte_palier(text)',
    'analytics.faits_saison(uuid,integer,date)',
    'analytics.importer_epreuve(text,boolean,boolean)',
    'challenge.claim_device_history(text)',
    'challenge.recalc_user_scores(uuid)',
    'fanzone.devenir_encadrant(fanzone.type_encadrant,text)',
    'fanzone.ne_plus_suivre(uuid)',
    'fanzone.suivre(uuid,text)',
    'public.admin_delete_club(uuid)',
    'public.admin_delete_utilisateur(uuid)',
    'public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.assign_delegated_admin(text,uuid)',
    'public.claim_captain_rights()',
    'public.declare_match_status(uuid,uuid,integer,text,text)',
    'public.declare_match_status(uuid,uuid,integer,text,text,uuid)',
    'public.delete_fanzone_user()',
    'public.fanzone_add_comment(text,text)',
    'public.fanzone_delete_comment(uuid)',
    'public.fanzone_link_player(text,text,text,text,text)',
    'public.fanzone_ne_plus_suivre_par_slug(text,text)',
    'public.fanzone_remove_linked_player(text)',
    'public.fanzone_save_fan_profile(text,text,text)',
    'public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text)',
    'public.fanzone_set_active_linked_player(text)',
    'public.fanzone_set_participation(text,text,text)',
    'public.fanzone_toggle_fanboard_epingle(text,uuid)',
    'public.fanzone_touch_activity()',
    'public.fanzone_unlink_player()',
    'public.fanzone_update_comment(uuid,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text,text)',
    'public.get_or_create_mon_analyse(text,text)',
    'public.remove_delegated_admin(uuid,uuid)',
    'public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text)']
  loop
    p := to_regprocedure(s);
    if p is null then ecarts := ecarts || ('absente : ' || s);
    elsif not (select prosecdef from pg_proc where oid = p) then ecarts := ecarts || ('plus SECURITY DEFINER : ' || s);
    elsif not has_function_privilege('public', p, 'EXECUTE') then ecarts := ecarts || ('PUBLIC déjà retiré : ' || s);
    end if;
  end loop;
  -- INC-DROITS, geste B : état attendu sur les deux fonctions, que cette migration ne touche pas
  foreach s in array array[
    'public.maj_hole_stats_licences(text[],integer)',
    'public.supprimer_competition(text,text)']
  loop
    p := to_regprocedure(s);
    if p is null then ecarts := ecarts || ('absente : ' || s);
    else
      if has_function_privilege('public', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, PUBLIC a EXECUTE : ' || s); end if;
      if has_function_privilege('anon', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, anon a EXECUTE : ' || s); end if;
      if not has_function_privilege('authenticated', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, authenticated sans EXECUTE : ' || s); end if;
      if not has_function_privilege('service_role', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, service_role sans EXECUTE : ' || s); end if;
    end if;
  end loop;
  if cardinality(ecarts) > 0 then
    raise exception 'Migration arrêtée, relevé à refaire : %', ecarts;
  end if;
end $$;

-- 1. Accès nommés d'abord, puis retrait à PUBLIC
do $$
declare s text;
begin
  foreach s in array array[
    'analytics.calculer_reference_taux_niveau()',
    'analytics.calculer_repere_carte_palier(text)',
    'analytics.faits_saison(uuid,integer,date)',
    'analytics.importer_epreuve(text,boolean,boolean)',
    'challenge.claim_device_history(text)',
    'challenge.recalc_user_scores(uuid)',
    'fanzone.devenir_encadrant(fanzone.type_encadrant,text)',
    'fanzone.ne_plus_suivre(uuid)',
    'fanzone.suivre(uuid,text)',
    'public.admin_delete_club(uuid)',
    'public.admin_delete_utilisateur(uuid)',
    'public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.assign_delegated_admin(text,uuid)',
    'public.claim_captain_rights()',
    'public.declare_match_status(uuid,uuid,integer,text,text)',
    'public.declare_match_status(uuid,uuid,integer,text,text,uuid)',
    'public.delete_fanzone_user()',
    'public.fanzone_add_comment(text,text)',
    'public.fanzone_delete_comment(uuid)',
    'public.fanzone_link_player(text,text,text,text,text)',
    'public.fanzone_ne_plus_suivre_par_slug(text,text)',
    'public.fanzone_remove_linked_player(text)',
    'public.fanzone_save_fan_profile(text,text,text)',
    'public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text)',
    'public.fanzone_set_active_linked_player(text)',
    'public.fanzone_set_participation(text,text,text)',
    'public.fanzone_toggle_fanboard_epingle(text,uuid)',
    'public.fanzone_touch_activity()',
    'public.fanzone_unlink_player()',
    'public.fanzone_update_comment(uuid,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text,text)',
    'public.get_or_create_mon_analyse(text,text)',
    'public.remove_delegated_admin(uuid,uuid)',
    'public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text)']
  loop
    execute format('grant execute on function %s to anon, authenticated, service_role', s);
    execute format('revoke execute on function %s from public', s);
  end loop;
end $$;

-- 2. Contrôle : plus aucune de ces fonctions n'est exécutable par PUBLIC ; les trois rôles la gardent
do $$
declare s text; n int := 0;
begin
  foreach s in array array[
    'analytics.calculer_reference_taux_niveau()',
    'analytics.calculer_repere_carte_palier(text)',
    'analytics.faits_saison(uuid,integer,date)',
    'analytics.importer_epreuve(text,boolean,boolean)',
    'challenge.claim_device_history(text)',
    'challenge.recalc_user_scores(uuid)',
    'fanzone.devenir_encadrant(fanzone.type_encadrant,text)',
    'fanzone.ne_plus_suivre(uuid)',
    'fanzone.suivre(uuid,text)',
    'public.admin_delete_club(uuid)',
    'public.admin_delete_utilisateur(uuid)',
    'public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.assign_delegated_admin(text,uuid)',
    'public.claim_captain_rights()',
    'public.declare_match_status(uuid,uuid,integer,text,text)',
    'public.declare_match_status(uuid,uuid,integer,text,text,uuid)',
    'public.delete_fanzone_user()',
    'public.fanzone_add_comment(text,text)',
    'public.fanzone_delete_comment(uuid)',
    'public.fanzone_link_player(text,text,text,text,text)',
    'public.fanzone_ne_plus_suivre_par_slug(text,text)',
    'public.fanzone_remove_linked_player(text)',
    'public.fanzone_save_fan_profile(text,text,text)',
    'public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text)',
    'public.fanzone_set_active_linked_player(text)',
    'public.fanzone_set_participation(text,text,text)',
    'public.fanzone_toggle_fanboard_epingle(text,uuid)',
    'public.fanzone_touch_activity()',
    'public.fanzone_unlink_player()',
    'public.fanzone_update_comment(uuid,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text,text)',
    'public.get_or_create_mon_analyse(text,text)',
    'public.remove_delegated_admin(uuid,uuid)',
    'public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text)']
  loop
    if has_function_privilege('public', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('anon', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('authenticated', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE') then n := n + 1; end if;
  end loop;
  if n > 0 then raise exception 'Contrôle en échec sur % fonction(s) : annulation', n; end if;
end $$;

commit;
