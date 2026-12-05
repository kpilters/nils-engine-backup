-- NILS — EOS Production : vérification des insertions, en lecture seule (reprend la fiche §2 en une ligne).
-- PROJET (REL-AN) : jamais essayé sur une base.
set transaction read only;
select
  (select jsonb_array_length(valeur) from engine.parametres where cle = 'conducteur_comptes') as n,
  (select valeur ->> 0 = lower(valeur ->> 0) from engine.parametres where cle = 'conducteur_comptes') as minuscules,
  (select count(*) from engine.tarifs_modeles where motif = 'gpt-6.2-sol') as lignes_tarif,
  (select (4000 * greatest(entree, cache_ecriture) + 8000 * sortie) / 1000000.0 from engine.tarifs_modeles
     where motif = 'gpt-6.2-sol' order by depuis desc limit 1) as plancher_usd,
  has_table_privilege('nils_engine', 'engine.parametres', 'insert,update,delete') as ecrit_parametres,
  has_table_privilege('nils_engine', 'engine.tarifs_modeles', 'insert,update,delete') as ecrit_tarifs;
