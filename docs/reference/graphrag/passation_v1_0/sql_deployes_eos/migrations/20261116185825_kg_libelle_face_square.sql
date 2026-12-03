-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116185825 · nom kg_libelle_face_square
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

update public.kg_noeud set libelle = 'La face n''est pas square à l''impact', maj_le = now() where id = 'C-PUT-FACE';
