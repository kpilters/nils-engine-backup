-- ACC-FACTORY : mineurs. NON EXECUTE. Par Kris seulement. N'executer QUE le bloc voulu.

-- A. Rafraichir la liste des participants aux epreuves et series jeunes (apres de gros imports ; au moins une fois par mois). FanZone.
select nils_lecture_prive.actualiser_mineurs() as joueurs_ecartes;

-- B. OUVRIR les resultats des mineurs (quand leur utilisation est necessaire et autorisee). Motif obligatoire (10 caracteres au moins).
--    Les resultats restent pseudonymises. Refermer ensuite (C).
-- begin;
-- update nils_lecture_prive.reglage set mineurs_ouverts = true, motif = '<mission, date, raison>', modifie_le = now();
-- select * from nils_lecture_prive.regenerer();
-- commit;

-- C. REFERMER.
-- begin;
-- update nils_lecture_prive.reglage set mineurs_ouverts = false, motif = null, modifie_le = now();
-- select * from nils_lecture_prive.regenerer();
-- commit;
