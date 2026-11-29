-- E1-13 (zero ecriture) et controle du jeton du premier tour reel. LECTURE SEULE. A lancer avant puis apres chaque lot ; comparer les deux resultats.
-- Aucune valeur de jeton n'est retournee : uniquement des empreintes d'etat, des comptes et des booleens.
begin read only;
select
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-E1%'),'')) as carnet_joueur,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-E1%'),'')) as carnet_oublis,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_engagement_cles x where membre_id like 'SYNTH-E1%'),'')) as carnet_engagement_cles,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-E1%' or id between 9100001 and 9100099),'')) as orch_tours,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_etat x where membre_id like 'SYNTH-E1%' or session_id like 's-e1-%'),'')) as orch_etat,
  md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_a_confirmer x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_signaux x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_evenements x),'')
   ||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),'')) as tables_annexes,
  (select count(*) from public.nils_orch_tours where membre_id like 'SYNTH-E1%') as nb_tours_e1,
  (select count(*) from public.nils_orch_etat where membre_id like 'SYNTH-E1%') as nb_sessions_e1;
-- Jeton du premier tour reel (session s-e1-a-f1) : booleens seulement.
select (jeton_tour::text ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$') as jeton_forme_v4,
       (tour_en_cours = 9100010) as tour_attendu, (bail_jusqua > now()) as bail_valide
from public.nils_orch_etat where session_id = 's-e1-a-f1';
rollback;
