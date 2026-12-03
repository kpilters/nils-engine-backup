-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116184356 · nom kg_proposition_ex_put_23_25
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

update public.kg_noeud set maj_le = now(),
 attributs = '{"auteur": "kris", "repere": {"indicateur": "putt_pct_3_7_5_5m", "table": "eos.referentiel_externe (base FanZone)", "source": "Learn Golf (Shot Scope), 2026", "fiabilite": "moyenne", "valeurs": "16 à 25 % de réussite entre 3,7 et 5,5 m, de l''index 25 à l''index 0", "conditions": "mesures sur le parcours, un seul essai par putt"}, "a_ne_pas_conclure": "le repère situe les attentes, il ne juge pas le joueur : aucune conclusion à partir d''une seule série de dix putts ; on compare les séries du joueur entre elles"}'::jsonb
 where id = 'EX-PUT-23';
update public.kg_exercice set
 consigne = 'Joue 10 putts de 4 m et note combien rentrent. Garde ce chiffre et compare-le à tes prochaines séries, jamais à une seule. Pour situer tes attentes : sur le parcours, les amateurs en rentrent environ deux sur dix à cette distance, quel que soit leur index. Ton repère, ce n''est pas la télévision.',
 critere_reussite = 'ta série est notée et tu la compares à tes séries précédentes, sans jugement',
 variante_facile = '10 putts à 2 m (sur le parcours : environ quatre sur dix).'
 where noeud_id = 'EX-PUT-23';
update public.kg_noeud set maj_le = now(),
 attributs = '{"auteur": "kris", "source": {"appuye": "allonger l''amplitude au lieu de frapper plus fort sur green lent", "video": "How To Putt On Slow Cored Greens - 3 Steps", "original_nils": "les distances (6 m, puis 3 m et 9 m) et la zone entre le trou et 50 cm derrière"}}'::jsonb
 where id = 'EX-PUT-25';
insert into public.kg_lien(source,type,cible_type,cible_ref,poids,statut,propose_par) values
 ('EX-PUT-25','appuye_sur','video_chunk','10f66417-2561-4382-9647-fa7b9cf788b1',1.0,'propose','claude'),
 ('EX-PUT-25','appuye_sur','video_chunk','777961fa-4376-4dbc-ba1b-ccb156acf029',1.0,'propose','claude')
on conflict do nothing;
