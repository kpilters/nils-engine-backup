-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116183357 · nom kg_validation_ex_put_21_22_24
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

update public.kg_exercice set consigne = 'Marque la face du putter, puis joue dix putts de 2 m sans changer ton geste entre les balles. Regarde où la marque s''efface : le centre est la zone visée. Si l''empreinte est souvent vers le talon ou la pointe, ton contact est décentré.' where noeud_id = 'EX-PUT-21';
update public.kg_exercice set consigne = 'Joue dix putts d''un mètre avec ta routine complète. Mise une petite récompense ou un petit gage : tout raté coûte un point. Termine avec 8 points ou plus, sinon recommence : chaque putt compte, comme en partie. Observe si ton geste, ta respiration ou ton attention changent lorsque l''enjeu augmente.' where noeud_id = 'EX-PUT-24';
update public.kg_noeud set statut = 'valide', valide_par = 'kris', valide_le = now(), maj_le = now()
 where id in ('EX-PUT-21','EX-PUT-22','EX-PUT-24') and statut = 'propose';
update public.kg_lien set statut = 'valide', valide_par = 'kris', valide_le = now()
 where statut = 'propose' and cible in ('EX-PUT-21','EX-PUT-22','EX-PUT-24');
