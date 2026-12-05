-- ACC-FACTORY : ce qui reste a constater, par Kris, apres creation. NON EXECUTE. Lecture seule, agregats et noms de colonnes.
begin read only;

-- 1. Colonnes exposees par les vues (a juger par SECURITY avant la premiere ligne lue).
select c.relname as vue, string_agg(a.attname, ', ' order by a.attnum) as colonnes
  from pg_class c join pg_namespace s on s.oid = c.relnamespace join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
 where s.nspname = 'nils_lecture' group by c.relname order by 1;

-- 2. Objets du perimetre absents de la base, ou sans vue.
select p.objet, case when to_regclass(p.objet) is null then 'absent' else 'sans vue' end as constat
  from nils_lecture_prive.perimetre p
 where to_regclass('nils_lecture.' || replace(p.objet,'.','__')) is null order by 1;

-- 3. Reglage des mineurs.
select mineurs_ouverts, motif, modifie_le from nils_lecture_prive.reglage;

rollback;

-- 4. FanZone seulement : libelles de categorie des joueurs et ce que le filtre en retient (effectifs d'au moins 10 joueurs).
--    Une categorie de mineurs avec retenu = false se corrige dans motif_jeune() puis regenerer().
select coalesce(categorie,'(vide)') as categorie, coalesce(categorie,'') ~* nils_lecture_prive.motif_jeune() as retenu, count(*) as joueurs
  from resultats.joueurs group by 1, 2 having count(*) >= 10 order by 1;

-- 5. FanZone seulement : volumes du filtre (comptes).
select (select count(*) from resultats.joueurs) as joueurs,
       (select count(*) from nils_lecture_prive.jeune_joueur) as joueurs_ecartes,
       (select count(*) from nils_lecture_prive.jeune_epreuve) as epreuves_jeunes;
