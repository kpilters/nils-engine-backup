-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116182150 · nom kg_validation_putting_kris_2
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

update public.kg_noeud set statut = 'valide', valide_par = 'kris', valide_le = now(), maj_le = now()
 where secteur = 'putting' and statut = 'propose' and id not in ('EX-PUT-21','EX-PUT-22','EX-PUT-23','EX-PUT-24','EX-PUT-25');
update public.kg_lien l set statut = 'valide', valide_par = 'kris', valide_le = now()
 where l.statut = 'propose'
 and exists (select 1 from public.kg_noeud s where s.id = l.source and s.statut = 'valide')
 and (l.cible is null or exists (select 1 from public.kg_noeud c where c.id = l.cible and c.statut = 'valide'));
