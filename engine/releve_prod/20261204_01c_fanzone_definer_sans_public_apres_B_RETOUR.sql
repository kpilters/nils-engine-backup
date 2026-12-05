-- Retour arrière de 20261204_01c APRÈS INC-DROITS B (FanZone). NON APPLIQUÉ. Variante DEVOS REL-01c (D-494).
-- Retourne 20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql ; vaut aussi, sur les mêmes 36 fonctions,
-- si la 01c de CORE a été jouée et le geste B fait ensuite. Sans précontrôle : à ne jouer qu'après l'une des deux.
-- Les deux fonctions du geste B n'y figurent pas : ce retour ne leur rend aucun droit, ni à PUBLIC ni à anon.
-- Réaccorde EXECUTE à PUBLIC sur les 36 fonctions, puis retire les accès nommés que 01c avait ajoutés là où ils
-- n'existaient pas avant (ACL d'origine retrouvées à l'identique ; aucun corps de fonction touché).
begin;
grant execute on function analytics.calculer_reference_taux_niveau() to public;
revoke execute on function analytics.calculer_reference_taux_niveau() from anon, authenticated, service_role;   -- non nommé avant 01c
grant execute on function analytics.calculer_repere_carte_palier(text) to public;
revoke execute on function analytics.calculer_repere_carte_palier(text) from anon, authenticated, service_role;   -- non nommé avant 01c
grant execute on function analytics.faits_saison(uuid,integer,date) to public;
revoke execute on function analytics.faits_saison(uuid,integer,date) from anon, authenticated, service_role;   -- non nommé avant 01c
grant execute on function analytics.importer_epreuve(text,boolean,boolean) to public;
revoke execute on function analytics.importer_epreuve(text,boolean,boolean) from anon, authenticated, service_role;   -- non nommé avant 01c
grant execute on function challenge.claim_device_history(text) to public;
grant execute on function challenge.recalc_user_scores(uuid) to public;
grant execute on function fanzone.devenir_encadrant(fanzone.type_encadrant,text) to public;
revoke execute on function fanzone.devenir_encadrant(fanzone.type_encadrant,text) from anon, service_role;   -- non nommé avant 01c
grant execute on function fanzone.ne_plus_suivre(uuid) to public;
revoke execute on function fanzone.ne_plus_suivre(uuid) from anon, service_role;   -- non nommé avant 01c
grant execute on function fanzone.suivre(uuid,text) to public;
revoke execute on function fanzone.suivre(uuid,text) from anon, service_role;   -- non nommé avant 01c
grant execute on function public.admin_delete_club(uuid) to public;
grant execute on function public.admin_delete_utilisateur(uuid) to public;
grant execute on function public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean) to public;
grant execute on function public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean) to public;
grant execute on function public.assign_delegated_admin(text,uuid) to public;
grant execute on function public.claim_captain_rights() to public;
grant execute on function public.declare_match_status(uuid,uuid,integer,text,text) to public;
grant execute on function public.declare_match_status(uuid,uuid,integer,text,text,uuid) to public;
grant execute on function public.delete_fanzone_user() to public;
grant execute on function public.fanzone_add_comment(text,text) to public;
grant execute on function public.fanzone_delete_comment(uuid) to public;
grant execute on function public.fanzone_link_player(text,text,text,text,text) to public;
grant execute on function public.fanzone_ne_plus_suivre_par_slug(text,text) to public;
grant execute on function public.fanzone_remove_linked_player(text) to public;
grant execute on function public.fanzone_save_fan_profile(text,text,text) to public;
grant execute on function public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text) to public;
grant execute on function public.fanzone_set_active_linked_player(text) to public;
grant execute on function public.fanzone_set_participation(text,text,text) to public;
grant execute on function public.fanzone_toggle_fanboard_epingle(text,uuid) to public;
grant execute on function public.fanzone_touch_activity() to public;
grant execute on function public.fanzone_unlink_player() to public;
grant execute on function public.fanzone_update_comment(uuid,text) to public;
grant execute on function public.fanzone_update_user_avatar_pseudo(text,text) to public;
grant execute on function public.fanzone_update_user_avatar_pseudo(text,text,text) to public;
grant execute on function public.get_or_create_mon_analyse(text,text) to public;
grant execute on function public.remove_delegated_admin(uuid,uuid) to public;
grant execute on function public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text) to public;
commit;
