-- E1-13 v2 : empreintes d'etat a relever AVANT et APRES chaque lot. LECTURE SEULE, zero ecriture, aucune valeur de jeton retournee.
-- Regle (R-5 de SECURITY) : toute colonne egal_* a false, ou tout ecart entre l'avant et l'apres d'un lot = ARRET du banc.
-- Formules : celles deja ratifiees (RESULTATS_42_CONTROLES_M1_02, formules exactes) ; references = releve SECURITY du 27/11/2026 avant tout lot.
-- Ajouts B3 : carnets d'origine, sequence des tours, empreintes des droits (ACL tables, ACL fonctions, nombre de policies).
begin read only;
with f as (
 select
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-E1%'),'')) as e1_carnet_joueur,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-E1%'),'')) as e1_oublis,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_engagement_cles x where membre_id like 'SYNTH-E1%'),'')) as e1_cles,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-E1%' or id between 9100001 and 9100099),'')) as e1_tours,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_etat x where membre_id like 'SYNTH-E1%' or session_id like 's-e1-%'),'')) as e1_etat,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id not like 'SYNTH-E1%'),'')) as origine_carnets,
  (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p')) as acl_tables,
  (select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname <> 'carnet_lire_pour_tour') as acl_fonctions,
  (select count(*) from pg_policies) as nb_policies,
  (select last_value from public.nils_orch_tours_id_seq) as seq_tours_dernier,
  (select is_called from public.nils_orch_tours_id_seq) as seq_tours_appelee,
  (select count(*) from public.carnet_journal) as nb_journal,
  (select count(*) from public.nils_ordre_registre) as nb_registre,
  (select count(*) from public.carnet_signaux) as nb_signaux,
  (select count(*) from public.nils_orch_tours where membre_id like 'SYNTH-E1%') as nb_tours_e1,
  (select count(*) from public.nils_orch_etat where membre_id like 'SYNTH-E1%') as nb_sessions_e1,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_a_confirmer x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_signaux x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_evenements x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),'')) as tables_annexes
)
select f.*,
  (e1_carnet_joueur = '3cb3d64717fa294d5df598b272d17821') as egal_e1_carnet_joueur,
  (e1_oublis       = '5900550bb1db68c328cdd807f11c7d3b') as egal_e1_oublis,
  (e1_cles         = '2762ec2fa48105252d704528d386045c') as egal_e1_cles,
  (e1_tours        = '04bb5dd81bff76206ba8f58df43f1349') as egal_e1_tours,
  (e1_etat         = 'c0a49bb2361739823ca804c8ea442360') as egal_e1_etat,
  (origine_carnets = '226537baf6c4372d7b847883bf806633') as egal_origine_carnets,
  (acl_tables      = 'c976f393d7b6b6a8c7f84f82b0ce1935') as egal_acl_tables,
  (acl_fonctions   = '8325ba702a392ea3416bc26e5d75768b' and nb_policies = 26) as egal_acl_fonctions_policies,
  (seq_tours_dernier = 88 and seq_tours_appelee) as egal_sequence_88,
  (nb_journal = 49 and nb_registre = 18 and nb_signaux = 0) as egal_comptes_annexes
from f;
-- Controle des CONSTANTES du banc (fixture e1e10000-...), booleens seulement. Ce n'est PAS la qualification du generateur de jetons (voir la sonde distincte).
select (jeton_tour::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$') as jeton_constante_banc_forme_v4,
       (jeton_tour::text like 'e1e10000-0000-4000-8000-0000000000%') as jeton_est_constante_banc
from public.nils_orch_etat where session_id = 's-e1-a-f1';
rollback;
