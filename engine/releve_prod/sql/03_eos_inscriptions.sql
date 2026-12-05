-- NILS — EOS Production : les deux insertions (fiche de saisie §2). Remplacer les repères <…> dans l'éditeur seulement.
-- Aucune insertion dans comptes_alpha sur EOS (02a hors fenêtre).
begin;
insert into engine.parametres (cle, valeur) values ('conducteur_comptes', jsonb_build_array('<MON_COMPTE>'));
insert into engine.tarifs_modeles (motif, entree, sortie, cache_lecture, cache_ecriture) values ('gpt-6.2-sol', <T_ENTREE>, <T_SORTIE>, <T_CACHE_LU>, <T_CACHE_ECRIT>);
commit;
