-- NILS — FanZone Production : essais de refus en SQL (fiche de saisie §9.3 et §9.6), rendus en une ligne.
-- PROJET (REL-AN) pour le regroupement : jamais essayé sur une base.
select
  nils_consultation.consulter('<MON_COMPTE>'::uuid, 'calendrier', '{"membre":"essai"}') ->> 'erreur' as membre_fourni,
  nils_consultation.consulter(gen_random_uuid(), 'identite', '{}') ->> 'erreur' as compte_invente;
