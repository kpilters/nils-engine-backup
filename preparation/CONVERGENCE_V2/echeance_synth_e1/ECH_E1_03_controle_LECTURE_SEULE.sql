-- ECH_E1_03 : controle des baux SYNTH-E1 apres coup -- EOS Recette UNIQUEMENT -- LECTURE SEULE, NON EXECUTE
-- Une seule requete. Aucune colonne de jeton n'est lue. Verifier d'abord que le projet ouvert est EOS Recette.
-- Attendu apres ECH_E1_01 (execution) : verdict = ECHEANCE_CONFORME sur chaque ligne, 7 lignes cible = true.
-- Attendu apres un essai annule seul, ou apres ECH_E1_02 (execution) : verdict = BAIL_2099_EN_PLACE.
-- Projet sans table nils_environnement_recette ou nils_orch_etat : la requete echoue, sans verdict. Tables presentes mais marqueur vide ou identite differente : verdict = HORS_RECETTE.
-- Famille lue : les seuls membres SYNTH-E1-A et SYNTH-E1-B (sessions V2 exclues). Aucune ligne de ces membres : une seule ligne, session_id vide.
-- Les valeurs 2099 et 2020 sont comparees a +00 (hypothese non verifiee : M2_01 applique en UTC).
with garde as (
 select (to_regclass('public.nils_environnement_recette') is not null
   and exists (select 1 from public.nils_environnement_recette)
   and to_regclass('supervision.ia_tarifs') is not null
   and to_regclass('public.nils_lecture_contexte') is null) as recette
),
cibles(session_id, membre_id) as (
 values ('s-e1-a-f1','SYNTH-E1-A'), ('s-e1-a-f2','SYNTH-E1-A'), ('s-e1-a-nofiche','SYNTH-E1-A'), ('s-e1-a-compte','SYNTH-E1-A'), ('s-e1-a-maj','SYNTH-E1-A'), ('s-e1-b-f1','SYNTH-E1-B'), ('s-e1-mism','SYNTH-E1-B')
),
sessions as (
 select e.session_id, e.membre_id, e.bail_jusqua,
   exists (select 1 from cibles c where c.session_id = e.session_id and c.membre_id = e.membre_id) as cible,
   coalesce(e.bail_jusqua >= clock_timestamp(), false) as bail_en_cours
 from public.nils_orch_etat e
 where e.membre_id in ('SYNTH-E1-A', 'SYNTH-E1-B')
),
bilan as (
 select count(*) filter (where cible and bail_jusqua = timestamptz '2020-01-01 00:00:00+00') as echues,
   count(*) filter (where cible and bail_jusqua = timestamptz '2099-01-01 00:00:00+00') as en_2099,
   count(*) filter (where bail_en_cours) as en_cours
 from sessions
)
select s.session_id, s.membre_id, s.cible, s.bail_jusqua, s.bail_en_cours,
 b.echues, b.en_2099, b.en_cours,
 case
  when not g.recette then 'HORS_RECETTE'
  when b.echues = 7 and b.en_cours = 0 then 'ECHEANCE_CONFORME'
  when b.en_2099 = 7 and b.en_cours = 7 then 'BAIL_2099_EN_PLACE'
  else 'NON_CONFORME'
 end as verdict
from garde g cross join bilan b left join sessions s on true
order by s.cible desc nulls last, s.session_id;
