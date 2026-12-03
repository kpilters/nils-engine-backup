-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119095304 · nom kg_petit_jeu_4_corrections_banc
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

update kg_lien set condition = jsonb_build_object('reponse', v.nouveau)
from (values
 ('Q-PJ-SABLE-VOL','basse, elle tape la lèvre','elle sort basse et tape la lèvre'),
 ('Q-PJ-SABLE-VOL','elle ne décolle pas','elle ne décolle pas, elle reste dans le sable'),
 ('Q-PJ-SABLE-VOL','ça dépend du sable','ça dépend du sable (dur, mouillé, balle enfoncée)'),
 ('Q-PJ-FW','trop de sable','en prenant trop de sable'),
 ('Q-PJ-ROULER','l''habitude','par habitude')) v(q, ancien, nouveau)
where kg_lien.source = v.q and kg_lien.type = 'departage' and kg_lien.condition->>'reponse' = v.ancien;

update kg_lien set statut = 'retire'
where type = 'departage' and statut = 'valide' and (
 (source = 'Q-PJ-SENS' and cible = 'C-PJ-MAINS' and condition->>'reponse' = 'plutôt court') or
 (source = 'Q-PJ-ENJEU' and cible = 'C-PJ-PEUR' and condition->>'reponse' = 'non, seulement en partie'));

update kg_lien l set poids = case when (l.source, l.cible) in (
 ('PJ-01','C-PJ-SOCKET'),('PJ-02','C-PJ-POSBALLE'),('PJ-03','C-PJ-HERBE'),('PJ-04','C-PJ-CHUTE'),('PJ-05','C-PJ-DECEL'),
 ('PJ-06','C-PJ-ROULE'),('PJ-07','C-PJ-PEUR'),('PJ-08','C-PJ-COUP'),('PJ-09','C-PJ-SABLE-TRAVERSEE'),('PJ-10','C-PJ-SABLE-ENTREE'),
 ('PJ-11','C-PJ-SABLE-ENTREE'),('PJ-11','C-PJ-SABLE-TRAVERSEE'),('PJ-12','C-PJ-FW-CONTACT'),('PJ-13','C-PJ-HERBE'),
 ('PJ-14','C-PJ-SOLDUR'),('PJ-14','C-PJ-BOUNCE'),('PJ-15','C-PJ-TRANSFERT'),('PJ-16','C-PJ-HABITUDE'),
 ('PJ-17','C-PJ-POSBALLE'),('PJ-17','C-PJ-MAINS'),('PJ-18','C-PJ-CHUTE'),('PJ-19','C-PJ-COUP'),('PJ-20','C-PJ-PRESSION'),
 ('PJ-21','C-PJ-POSBALLE'),('PJ-21','C-PJ-MAINS'),('PJ-22','C-PJ-FORCE'),('PJ-22','C-PJ-REPERES')) then 1 else 0.5 end
where l.type = 'revele' and l.statut = 'valide' and l.source like 'PJ-%' and l.source <> 'PJ-00';

insert into kg_noeud (id,type,secteur,libelle,attributs,statut,version,ontologie_version,propose_par,origine,valide_par,valide_le) values
('EX-PJ-49','exercice','petit_jeu','Le chip roulé sur sol dur','{}','valide',1,1,'claude','{"document": "05_petit_jeu_banc", "source": "creation_nils", "appui": "fiche PJ-17 (variante sol dur validée) et principe ST143"}','kris',now()),
('EX-PJ-50','exercice','petit_jeu','Putter ou chip, le duel','{}','valide',1,1,'claude','{"document": "05_petit_jeu_banc", "source": "creation_nils", "appui": "drill vidéo Texas wedge"}','kris',now());

insert into kg_exercice (noeud_id,consigne,dispositif,materiel,materiel_texte,difficulte,lieu,niveau,duree_min,critere_reussite,variante_facile,variante_difficile) values
('EX-PJ-49','Sur un sol dur ou une herbe très rase, prends un fer 8 ou 9. Balle au centre, mains légèrement devant, poids sur le pied avant. Pose une serviette à une largeur de main derrière la balle. Joue dix chips roulés sans toucher la serviette. Le but : la semelle frôle le sol sans rebondir avant la balle.','Lieu : zone de petit jeu, sol dur ou herbe rase.','{club,plusieurs_balles}','un fer 8 ou 9, une serviette, une dizaine de balles',1,'{practice}','{debutant,intermediaire,confirme}',10,'8 chips sur 10 sans toucher la serviette, la balle prise avant le sol','Commence sur une herbe courte mais souple, avant de passer au sol dur.','Alterne fer 9 et sand wedge sur le même sol et compare le contact.'),
('EX-PJ-50','Pose cinq balles sur l''avant-green, à deux ou trois mètres du bord. Joue chaque balle deux fois : une au putter, comme un putt un peu plus appuyé, une en chip. Note laquelle finit le plus près du trou. Le but : savoir quand le putter est le coup le plus simple.','Lieu : avant-green d''un green d''entraînement.','{club,plusieurs_balles}','un putter, un wedge, cinq balles',1,'{green,practice}','{debutant,intermediaire,confirme}',15,'Sur les cinq paires, le joueur sait dire de quelles positions le putter finit plus près que le chip','Commence à un mètre du bord, sur une herbe rase et plate.','Recule à cinq mètres du bord ou choisis un avant-green en pente.');

insert into kg_lien (source,type,cible,cible_type,cible_ref,poids,statut,propose_par,origine,valide_par,valide_le) values
('C-PJ-SOLDUR','s_entraine_par','EX-PJ-49',null,null,1.3,'valide','claude','{"document": "05_petit_jeu_banc"}','kris',now()),
('LV_PJ_LIE','s_entraine_par','EX-PJ-49',null,null,1,'valide','claude','{"document": "05_petit_jeu_banc"}','kris',now()),
('EX-PJ-49','appuye_sur',null,'referentiel','ST143',1,'valide','claude','{"document": "05_petit_jeu_banc"}','kris',now()),
('C-PJ-HABITUDE','s_entraine_par','EX-PJ-50',null,null,1.3,'valide','claude','{"document": "05_petit_jeu_banc"}','kris',now()),
('LV_PJ_CHOIX','s_entraine_par','EX-PJ-50',null,null,1,'valide','claude','{"document": "05_petit_jeu_banc"}','kris',now()),
('EX-PJ-50','appuye_sur',null,'video_chunk','7fb81454-8bc3-4d05-9b29-c5c41753fc8a',1,'valide','claude','{"document": "05_petit_jeu_banc"}','kris',now());
