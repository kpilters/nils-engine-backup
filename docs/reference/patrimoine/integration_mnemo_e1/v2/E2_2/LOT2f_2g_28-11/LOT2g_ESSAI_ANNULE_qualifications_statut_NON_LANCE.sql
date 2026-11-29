-- LOT 2g (r1, 28/11, arbitrage N-2) — ESSAI ANNULÉ : ajout des qualifications 'changement_statut' et 'reactivation' au CHECK de nils_tour_qualification. PRÉPARÉ, NON LANCÉ, NON RATIFIÉ.
-- Motif : 'declaration' et 'correction' qualifient un contenu ; les détourner pour un changement de statut brouillerait leur sens (P3 s'en sert pour la reprise après oubli).
-- Les 7 valeurs existantes sont conservées à l'identique ; 0 ligne réécrite ; NOT VALID inutile (les valeurs existantes restent admises) mais la contrainte est validée dans l'essai pour le prouver.
do $essai$
declare d0 text; d1 text; n0 bigint; ok_new int := 0; ok_old int := 0; r jsonb;
begin
  perform set_config('lock_timeout','3s',true);
  select pg_get_constraintdef(oid) into d0 from pg_constraint where conrelid='public.nils_tour_qualification'::regclass and conname='nils_tour_qualification_qualification_check';
  if d0 is null or d0 not like '%demande_oubli%' then raise exception 'ARRET : contrainte de depart inattendue'; end if;
  select count(*) into n0 from public.nils_tour_qualification;
  alter table public.nils_tour_qualification drop constraint nils_tour_qualification_qualification_check;
  alter table public.nils_tour_qualification add constraint nils_tour_qualification_qualification_check
    check (qualification = any (array['declaration','correction','hypothese','question','negation','demande_oubli','autre','changement_statut','reactivation']));
  select pg_get_constraintdef(oid) into d1 from pg_constraint where conrelid='public.nils_tour_qualification'::regclass and conname='nils_tour_qualification_qualification_check';
  select count(*) into ok_old from public.nils_tour_qualification where qualification in ('declaration','correction','hypothese','question','negation','demande_oubli','autre');
  r := jsonb_build_object('definition_avant', d0, 'definition_apres', d1, 'lignes', n0, 'lignes_conformes', ok_old, 'verdict', case when ok_old = n0 then 'CONFORME' else 'ARRET' end);
  raise exception 'RESULTAT_ESSAI_2G %', r::text;   -- rollback forcé
end $essai$;
