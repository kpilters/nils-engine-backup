-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116120021 · nom kg_putting_v3_1_propositions
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

insert into public.kg_noeud(id,type,secteur,libelle,statut,propose_par,valide_par,valide_le)
select split_part(x,'|',1),'famille',null,split_part(x,'|',2),'valide','claude','kris (familles existantes conseil_leviers)',now()
from regexp_split_to_table($f$L01|Décision
L02|Intention
L03|Attention
L04|Routine
L05|Contact
L06|Trajectoire
L07|Calibration
L08|Adaptation
L09|Gestion du risque
L10|Entraînement$f$, E'\n') x on conflict do nothing;
insert into public.kg_noeud(id,type,secteur,libelle,attributs,statut,propose_par,origine)
select split_part(x,'|',1),split_part(x,'|',2),'putting',split_part(x,'|',3),coalesce(nullif(split_part(x,'|',4),'')::jsonb,'{}'::jsonb),'propose','claude',$o${"document": "02_PUTTING_squelette_v3_1 / 03_PUTTING_matrice_exercices_v3_1 / 05_PUTTING_lexique_v1"}$o$::jsonb
from regexp_split_to_table($n$LV_PUT_LIGNE|levier|Faire partir la balle sur ta ligne|
LV_PUT_DOSAGE|levier|Le dosage|
LV_PUT_LECTURE|levier|Lire la pente avec la vitesse|
LV_PUT_CALIBRAGE|levier|Régler la vitesse du jour|
LV_PUT_STRATEGIE|levier|Jouer le bon premier putt|
LV_PUT_FINITION|levier|Les petits putts|
LV_PUT_PRESSION|levier|Rester libre sous pression|
C-PUT-FACE|cause|La face n'est pas carrée à l'impact|
C-PUT-ALIGN|cause|L'alignement de la face ou du corps est décalé à l'adresse|
C-PUT-CONTACT|cause|Le contact est décentré (talon ou pointe)|
C-PUT-PENTE|cause|La pente est mal lue (sens ou quantité)|
C-PUT-VITLUE|cause|La vitesse du green est mal évaluée|
C-PUT-AMPLITUDE|cause|L'amplitude ou le rythme du geste varient d'un putt à l'autre|
C-PUT-ARRIVEE|cause|La vitesse d'arrivée au trou ne va pas avec la ligne choisie|
C-PUT-CIBLE|cause|Le premier putt vise le trou au lieu d'une zone|
C-PUT-PROXIMITE|cause|Les premiers putts partent de trop loin : le problème est en amont du green|{"hors_secteur": true, "renvoi": ["fers", "petit_jeu"]}
C-PUT-ATTENTES|cause|Les attentes sont trop hautes pour la distance|
C-PUT-ROUTINE|cause|La routine change et la décision n'est pas prise avant de se placer|
C-PUT-PRESSION|cause|La pression crispe le geste|
C-PUT-YIPS|cause|Une difficulté motrice involontaire, même sans enjeu|{"a_ne_pas_conclure": "ne jamais nommer les yips si le joueur ne l'a pas fait ; si ça arrive aussi sans enjeu, proposer d'en parler à un pro"}
C-PUT-ADAPT|cause|Le réglage ne suit pas d'un parcours à l'autre (vitesse, grain)|
Q-PUT-OU|question|Qu'est-ce qui te coûte le plus sur le green : les longs putts, les petits, ou la lecture ?|
Q-PUT-DEPART|question|Ta balle part-elle sur la ligne que tu avais choisie ?|
Q-PUT-COTE|question|Tu rates toujours du même côté, ou des deux ?|
Q-PUT-SENS|question|Tu restes plutôt court, plutôt long, ou les deux ?|
Q-PUT-PREMIER|question|Ton premier putt reste loin, ou c'est le deuxième qui rate ?|
Q-PUT-DISTANCE|question|De quelle distance part ton premier putt, en général ?|
Q-PUT-ENJEU|question|Ça t'arrive aussi à l'entraînement, sans enjeu ?|
Q-PUT-PENTEVIT|question|Tu te trompes plutôt sur la pente ou sur la vitesse ?|
Q-PUT-ARRIVEE|question|Quand ça rate, la balle arrive vite au trou ou elle meurt avant ?|
Q-PUT-ECART|question|Tu les rates largement, ou ils passent près du trou ?|
Q-PUT-REGLAGE|question|Tu fais quelques putts de réglage avant de partir ?|
PUT-00|symptome|Mon putting ne va pas (sans plus de précision)|{"question_entree": "Q-PUT-OU", "fiche": "PUT-00"}
PUT-01|symptome|Je rate toujours à droite|{"question_entree": "Q-PUT-DEPART", "fiche": "PUT-01"}
PUT-02|symptome|Je rate toujours à gauche|{"question_entree": "Q-PUT-DEPART", "fiche": "PUT-02"}
PUT-03|symptome|Je ne rentre rien à 1 m|{"question_entree": "Q-PUT-COTE", "fiche": "PUT-03"}
PUT-04|symptome|Je laisse les putts en montée courts|{"question_entree": "Q-PUT-SENS", "fiche": "PUT-04"}
PUT-05|symptome|Les putts en descente m'échappent|{"question_entree": "Q-PUT-PENTEVIT", "fiche": "PUT-05"}
PUT-06|symptome|Je prends des virgules|{"question_entree": "Q-PUT-ARRIVEE", "fiche": "PUT-06"}
PUT-07|symptome|Je rate les putts droite-gauche|{"question_entree": "Q-PUT-PENTEVIT", "fiche": "PUT-07"}
PUT-08|symptome|Je suis mauvais à 3–5 m|{"question_entree": "Q-PUT-ECART", "fiche": "PUT-08"}
PUT-09|symptome|J'ai beaucoup de putts mais peu de GIR|{"question_entree": "Q-PUT-DISTANCE", "fiche": "PUT-09"}
PUT-10|symptome|Je fais trois putts après un GIR|{"question_entree": "Q-PUT-PREMIER", "fiche": "PUT-10"}
PUT-11|symptome|Je putte mieux sur greens rapides|{"question_entree": "Q-PUT-REGLAGE", "fiche": "PUT-11"}
PUT-12|symptome|Je perds mes repères d'un parcours à l'autre|{"question_entree": "Q-PUT-REGLAGE", "fiche": "PUT-12"}
PUT-13|symptome|Je putte mieux en match play|{"question_entree": "Q-PUT-ENJEU", "fiche": "PUT-13"}
PUT-14|symptome|Je tremble sur les putts courts|{"question_entree": "Q-PUT-ENJEU", "fiche": "PUT-14"}
PUT-15|symptome|Je fais trop de trois putts|{"question_entree": "Q-PUT-PREMIER", "fiche": "PUT-15"}
PUT-16|symptome|Je ne sais pas lire les greens|{"question_entree": "Q-PUT-PENTEVIT", "fiche": "PUT-16"}
PUT-17|symptome|Je dose mal mes longs putts|{"question_entree": "Q-PUT-SENS", "fiche": "PUT-17"}
EX-PUT-01|exercice|La porte|
EX-PUT-02|exercice|La porte du putter|
EX-PUT-03|exercice|Le point devant la balle|
EX-PUT-04|exercice|Le club au sol|
EX-PUT-05|exercice|Le miroir à la maison|
EX-PUT-06|exercice|L'échelle|
EX-PUT-07|exercice|La zone d'un mètre|
EX-PUT-08|exercice|Le tee derrière le trou|
EX-PUT-09|exercice|Les yeux sur le trou|
EX-PUT-10|exercice|Le même rythme|
EX-PUT-11|exercice|Les trois balles vers la frange|
EX-PUT-12|exercice|Montée et descente|
EX-PUT-13|exercice|L'horloge à un mètre|
EX-PUT-14|exercice|La série sans faute|
EX-PUT-15|exercice|Le jeu à score|
EX-PUT-16|exercice|Trouver le putt droit|
EX-PUT-17|exercice|Les tees côté haut|
EX-PUT-18|exercice|Lire en trois temps|
EX-PUT-19|exercice|La main du bas seule|
EX-PUT-20|exercice|Les yeux fermés|$n$, E'\n') x on conflict do nothing;
insert into public.kg_exercice(noeud_id,consigne,materiel,materiel_texte,difficulte,lieu,niveau,duree_min,critere_reussite,variante_facile,variante_difficile)
select split_part(x,'|',1),split_part(x,'|',2),coalesce(string_to_array(nullif(split_part(x,'|',3),''),','),'{}'),split_part(x,'|',4),split_part(x,'|',5)::smallint,
 string_to_array(split_part(x,'|',6),','),string_to_array(split_part(x,'|',7),','),nullif(split_part(x,'|',8),'')::int,split_part(x,'|',9),split_part(x,'|',10),split_part(x,'|',11)
from regexp_split_to_table($e$EX-PUT-01|Plante deux tees à 50 cm devant ta balle, à peine plus écartés qu'une balle ; à la maison, pose deux pièces. Joue dix putts de 2 m : la balle doit passer la porte sans toucher. À 8 sur 10, resserre la porte.||deux tees, ou deux pièces à la maison|1|green,maison|debutant,intermediaire,confirme|10|8 balles sur 10 passent la porte|Porte plus large et putts d'un mètre.|Porte à peine plus large que la balle, putts de 3 m.
EX-PUT-02|Plante un tee contre le talon et un contre la pointe de ton putter, à peine plus larges que la tête. Putte sans toucher les tees. Le son et la balle te disent si tu frappes au centre.||deux tees, ou deux petits objets|1|green,maison|debutant,intermediaire|5|10 putts sans toucher un tee|Tees un peu plus écartés.|Tees serrés à un demi-centimètre de chaque côté de la tête.
EX-PUT-03|Choisis ta ligne, puis pose une pièce à 30 cm devant la balle, dessus. Oublie le trou : ton seul but est de faire rouler la balle sur la pièce. Sur le parcours, choisis une tache d'herbe.||une pièce|1|green,parcours|debutant,intermediaire,confirme|10|la balle passe sur la pièce 8 fois sur 10|Pièce à 20 cm, putts droits.|Pièce à 50 cm sur un putt en dévers.
EX-PUT-04|Pose un club au sol pointé vers le trou, à côté de ta balle. Place ton putter perpendiculaire au club et tes pieds parallèles. Puis regarde de derrière : tu sais enfin où tu vises vraiment.|club|club|1|green,practice|debutant,intermediaire|5|face et pieds parallèles au club à chaque mise en place|Vérifie seulement la face.|Mets-toi en place sans le club, puis pose-le pour contrôler.
EX-PUT-05|Pose un miroir au sol, la balle dessus. À l'adresse, note où sont tes yeux par rapport à la balle et vérifie que tes épaules suivent la ligne. Le but : retrouver exactement la même position à chaque putt.|miroir|miroir|1|maison|debutant,intermediaire,confirme|10|même position des yeux et des épaules sur 10 mises en place|Cinq minutes, sans balle.|Avec balle et une porte de tees sur le miroir.
EX-PUT-06|Plante des tees à 3, 6 et 9 m. Joue deux balles vers chaque tee, en montant puis en redescendant. Le but n'est pas le trou : chaque balle doit s'arrêter à moins d'une longueur de putter du tee.|tees,plusieurs_balles|balles, tees|1|green|debutant,intermediaire,confirme|15|5 balles sur 6 à moins d'une longueur de putter|Tees à 2, 4 et 6 m.|Tees à 5, 10 et 15 m, une seule balle par tee.
EX-PUT-07|Trace autour du trou un cercle d'une longueur de putter avec quelques tees. Joue des putts de 8 à 15 m : chaque balle doit finir dans le cercle, devant ou derrière le trou, peu importe.|tees,plusieurs_balles|balles, club|1|green|debutant,intermediaire,confirme|15|7 balles sur 10 dans le cercle|Cercle de deux longueurs de putter.|Cercle d'une longueur de putter, putts de 15 à 20 m.
EX-PUT-08|Plante un tee 40 cm derrière le trou. Joue des putts de 2 à 5 m : la balle doit passer le trou sans atteindre le tee. Tu apprends la bonne vitesse d'arrivée, ni courte ni trop forte.|tees|tees|1|green|debutant,intermediaire|10|8 balles sur 10 entre le trou et le tee|Tee à 60 cm, putts de 2 m.|Tee à 30 cm, putts de 5 m en descente.
EX-PUT-09|Sur des putts de 6 à 10 m, mets-toi en place, puis regarde le trou pendant tout le putt. Compare avec tes putts habituels : beaucoup de joueurs dosent mieux comme ça. Vois si c'est ton cas.||aucun|2|green|intermediaire,confirme|10|la distance restante diminue sur 3 séries|Putts de 4 à 6 m.|Putts de 10 à 15 m, en alternant montée et descente.
EX-PUT-10|Règle un métronome vers 75 battements. Le recul part sur un battement, l'impact tombe sur le suivant, quelle que soit la distance. Seule l'amplitude change, jamais le rythme.|metronome|métronome (téléphone)|2|green,maison|intermediaire,confirme|10|impact sur le battement 8 fois sur 10|Sans balle, juste le rythme.|Trois distances d'affilée au même rythme.
EX-PUT-11|Avant de partir, joue trois balles vers le bord du green, sans trou, avec le même geste. Regarde où elles s'arrêtent : c'est ta vitesse du jour. Puis fais pareil en montée et en descente.|plusieurs_balles|balles|1|green|debutant,intermediaire,confirme|5|les trois balles finissent dans un mètre|Une seule distance, sur le plat.|Plat, montée et descente avant chaque partie.
EX-PUT-12|Choisis un trou sur une pente. Joue trois balles de 5 m en montée, puis trois de 5 m en descente. Remarque combien ton geste change pour la même distance : c'est ce qui te manque sur le parcours.|plusieurs_balles|balles|2|green|intermediaire,confirme|10|toutes les balles à moins d'un mètre|Putts de 3 m.|Putts de 8 m, une seule balle de chaque côté.
EX-PUT-13|Place huit balles autour du trou, à un mètre, comme les heures d'une horloge. Rentre-les une par une avec ta routine complète. Chaque balle a sa pente : tu travailles la ligne et la décision.|plusieurs_balles|balles, tees|1|green|debutant,intermediaire,confirme|10|faire le tour sans rater|Six balles à 60 cm.|Huit balles à 1,20 m sur un trou en pente.
EX-PUT-14|Rentre dix putts d'un mètre d'affilée. Au premier raté, tu repars à zéro. Les derniers putts deviennent difficiles : c'est voulu, tu t'entraînes à jouer avec l'enjeu.||aucun|2|green|intermediaire,confirme|15|10 d'affilée (confirmé : 20 à 1,20 m)|Cinq d'affilée.|Vingt d'affilée à 1,20 m.
EX-PUT-15|Six balles à 2 m autour du trou. Rentré, tu marques un point ; raté, tu en perds un. Tu dois finir à +3 pour gagner, sinon tu recommences. Joue chaque putt comme en partie.|plusieurs_balles|balles|2|green|intermediaire,confirme|15|finir à +3|Finir à +1.|Balles à 3 m, finir à +4.
EX-PUT-16|Fais le tour du trou à 2 m et cherche l'endroit d'où le putt est droit : il est en dessous ou au-dessus du trou. Une fois trouvé, tu sais de quel côté tout le reste penche.||aucun|1|green|debutant,intermediaire|10|le putt droit rentre 3 fois sur 3|Sur un green presque plat.|À 4 m du trou, sur un green très pentu.
EX-PUT-17|Sur un putt en dévers, plante deux tees côté bas du trou. La balle doit entrer par le haut, sans jamais passer côté bas. Tu apprends à jouer assez de pente.|tees|tees|2|green|intermediaire,confirme|10|aucune balle côté bas sur 10|Pente légère, putts de 2 m.|Forte pente, putts de 4 m.
EX-PUT-18|Avant chaque putt : la pente (montée, plat, descente), puis la vitesse, puis la ligne. Une fois au-dessus de la balle, c'est décidé, tu ne relis plus. Fais-le sur chaque putt d'entraînement.||aucun|1|green,parcours|debutant,intermediaire,confirme||décision prise avant de se placer, à chaque putt|Seulement la pente et la vitesse.|Les trois temps en moins de 20 secondes.
EX-PUT-19|Joue des putts d'un à deux mètres avec ta main du bas seule (la droite pour un droitier), sans serrer. Observe si la balle part droit quand ta main reste relâchée. Puis reprends le grip à deux mains en gardant cette sensation.||aucun|2|green,maison|intermediaire,confirme|5|la balle part droit 8 fois sur 10|Putts de 50 cm.|Putts de 3 m, main du bas seule.
EX-PUT-20|Sur des putts d'un mètre, mets-toi en place, puis ferme les yeux avant de lancer le geste. Sans le regard sur la balle, la crispation de l'impact disparaît souvent. Ouvre les yeux pour voir le résultat.||aucun|2|green,maison|intermediaire,confirme|5|geste fluide, balle rentrée 7 fois sur 10|Putts de 50 cm.|Putts d'1,50 m, yeux fermés dès la mise en place.$e$, E'\n') x on conflict do nothing;
insert into public.kg_lien(source,type,cible,poids,condition,statut,propose_par)
select split_part(x,'|',1),split_part(x,'|',2),split_part(x,'|',3),split_part(x,'|',4)::numeric,
 case when split_part(x,'|',5)<>'' then jsonb_build_object('reponse',split_part(x,'|',5)) end,'propose','claude'
from regexp_split_to_table($l$LV_PUT_LIGNE|appartient_a|L06|1.0|
LV_PUT_LIGNE|appartient_a|L05|1.0|
LV_PUT_DOSAGE|appartient_a|L07|1.0|
LV_PUT_LECTURE|appartient_a|L08|1.0|
LV_PUT_LECTURE|appartient_a|L02|1.0|
LV_PUT_CALIBRAGE|appartient_a|L07|1.0|
LV_PUT_CALIBRAGE|appartient_a|L08|1.0|
LV_PUT_STRATEGIE|appartient_a|L01|1.0|
LV_PUT_STRATEGIE|appartient_a|L09|1.0|
LV_PUT_FINITION|appartient_a|L04|1.0|
LV_PUT_FINITION|appartient_a|L03|1.0|
LV_PUT_PRESSION|appartient_a|L03|1.0|
LV_PUT_PRESSION|appartient_a|L04|1.0|
C-PUT-FACE|se_corrige_par|LV_PUT_LIGNE|1.0|
C-PUT-ALIGN|se_corrige_par|LV_PUT_LIGNE|1.0|
C-PUT-CONTACT|se_corrige_par|LV_PUT_LIGNE|1.0|
C-PUT-CONTACT|se_corrige_par|LV_PUT_DOSAGE|0.5|
C-PUT-PENTE|se_corrige_par|LV_PUT_LECTURE|1.0|
C-PUT-VITLUE|se_corrige_par|LV_PUT_CALIBRAGE|1.0|
C-PUT-VITLUE|se_corrige_par|LV_PUT_LECTURE|0.5|
C-PUT-AMPLITUDE|se_corrige_par|LV_PUT_DOSAGE|1.0|
C-PUT-ARRIVEE|se_corrige_par|LV_PUT_DOSAGE|1.0|
C-PUT-ARRIVEE|se_corrige_par|LV_PUT_LECTURE|0.5|
C-PUT-CIBLE|se_corrige_par|LV_PUT_STRATEGIE|1.0|
C-PUT-CIBLE|se_corrige_par|LV_PUT_DOSAGE|0.5|
C-PUT-ATTENTES|se_corrige_par|LV_PUT_STRATEGIE|1.0|
C-PUT-ROUTINE|se_corrige_par|LV_PUT_FINITION|1.0|
C-PUT-ROUTINE|se_corrige_par|LV_PUT_PRESSION|0.5|
C-PUT-PRESSION|se_corrige_par|LV_PUT_PRESSION|1.0|
C-PUT-YIPS|se_corrige_par|LV_PUT_PRESSION|1.0|
C-PUT-ADAPT|se_corrige_par|LV_PUT_CALIBRAGE|1.0|
Q-PUT-OU|departage|C-PUT-AMPLITUDE|1.0|les longs putts
Q-PUT-OU|departage|C-PUT-CIBLE|1.0|les longs putts
Q-PUT-OU|departage|C-PUT-FACE|1.0|les petits putts
Q-PUT-OU|departage|C-PUT-PRESSION|1.0|les petits putts
Q-PUT-OU|departage|C-PUT-PENTE|1.0|la lecture
Q-PUT-DEPART|departage|C-PUT-FACE|1.0|non, elle part à côté
Q-PUT-DEPART|departage|C-PUT-ALIGN|1.0|non, elle part à côté
Q-PUT-DEPART|departage|C-PUT-CONTACT|1.0|non, elle part à côté
Q-PUT-DEPART|departage|C-PUT-PENTE|1.0|oui, elle part bien
Q-PUT-DEPART|departage|C-PUT-VITLUE|1.0|oui, elle part bien
Q-PUT-DEPART|departage|C-PUT-ARRIVEE|1.0|oui, elle part bien
Q-PUT-COTE|departage|C-PUT-FACE|1.0|toujours du même côté
Q-PUT-COTE|departage|C-PUT-ALIGN|1.0|toujours du même côté
Q-PUT-COTE|departage|C-PUT-PRESSION|1.0|des deux côtés
Q-PUT-COTE|departage|C-PUT-ROUTINE|1.0|des deux côtés
Q-PUT-COTE|departage|C-PUT-PENTE|1.0|des deux côtés
Q-PUT-SENS|departage|C-PUT-AMPLITUDE|1.0|les deux
Q-PUT-SENS|departage|C-PUT-CONTACT|1.0|les deux
Q-PUT-SENS|departage|C-PUT-VITLUE|1.0|toujours dans le même sens
Q-PUT-SENS|departage|C-PUT-ADAPT|1.0|toujours dans le même sens
Q-PUT-PREMIER|departage|C-PUT-CIBLE|1.0|le premier reste loin
Q-PUT-PREMIER|departage|C-PUT-AMPLITUDE|1.0|le premier reste loin
Q-PUT-PREMIER|departage|C-PUT-VITLUE|1.0|le premier reste loin
Q-PUT-PREMIER|departage|C-PUT-ROUTINE|1.0|c'est le deuxième qui rate
Q-PUT-PREMIER|departage|C-PUT-FACE|1.0|c'est le deuxième qui rate
Q-PUT-DISTANCE|departage|C-PUT-PROXIMITE|1.0|souvent plus de 10 m
Q-PUT-DISTANCE|departage|C-PUT-CIBLE|1.0|plutôt de 3 à 8 m
Q-PUT-DISTANCE|departage|C-PUT-AMPLITUDE|1.0|plutôt de 3 à 8 m
Q-PUT-ENJEU|departage|C-PUT-YIPS|1.0|oui, même à l'entraînement
Q-PUT-ENJEU|departage|C-PUT-ROUTINE|1.0|oui, même à l'entraînement
Q-PUT-ENJEU|departage|C-PUT-PRESSION|1.0|non, seulement quand ça compte
Q-PUT-PENTEVIT|departage|C-PUT-PENTE|1.0|sur la pente
Q-PUT-PENTEVIT|departage|C-PUT-VITLUE|1.0|sur la vitesse
Q-PUT-PENTEVIT|departage|C-PUT-ARRIVEE|1.0|sur la vitesse
Q-PUT-ARRIVEE|departage|C-PUT-ARRIVEE|1.0|elle arrive vite
Q-PUT-ARRIVEE|departage|C-PUT-AMPLITUDE|1.0|elle meurt avant
Q-PUT-ARRIVEE|departage|C-PUT-PENTE|1.0|elle meurt avant
Q-PUT-ECART|departage|C-PUT-ATTENTES|1.0|ils passent près
Q-PUT-ECART|departage|C-PUT-FACE|1.0|largement
Q-PUT-ECART|departage|C-PUT-PENTE|1.0|largement
Q-PUT-REGLAGE|departage|C-PUT-ADAPT|1.0|non, rarement
Q-PUT-REGLAGE|departage|C-PUT-VITLUE|1.0|non, rarement
Q-PUT-REGLAGE|departage|C-PUT-AMPLITUDE|1.0|oui, toujours
PUT-00|revele|C-PUT-AMPLITUDE|1|
PUT-00|revele|C-PUT-CIBLE|1|
PUT-00|revele|C-PUT-FACE|1|
PUT-00|revele|C-PUT-PRESSION|1|
PUT-00|revele|C-PUT-PENTE|1|
PUT-01|revele|C-PUT-FACE|1|
PUT-01|revele|C-PUT-ALIGN|1|
PUT-01|revele|C-PUT-PENTE|0.5|
PUT-01|revele|C-PUT-ARRIVEE|0.5|
PUT-02|revele|C-PUT-FACE|1|
PUT-02|revele|C-PUT-ALIGN|1|
PUT-02|revele|C-PUT-PENTE|0.5|
PUT-02|revele|C-PUT-ARRIVEE|0.5|
PUT-03|revele|C-PUT-FACE|1|
PUT-03|revele|C-PUT-ALIGN|0.5|
PUT-03|revele|C-PUT-PRESSION|1|
PUT-03|revele|C-PUT-ROUTINE|1|
PUT-03|revele|C-PUT-PENTE|0.5|
PUT-04|revele|C-PUT-VITLUE|1|
PUT-04|revele|C-PUT-AMPLITUDE|1|
PUT-04|revele|C-PUT-ARRIVEE|0.5|
PUT-05|revele|C-PUT-VITLUE|1|
PUT-05|revele|C-PUT-ARRIVEE|1|
PUT-05|revele|C-PUT-PENTE|0.5|
PUT-06|revele|C-PUT-ARRIVEE|1|
PUT-06|revele|C-PUT-FACE|0.5|
PUT-06|revele|C-PUT-CONTACT|0.5|
PUT-07|revele|C-PUT-PENTE|1|
PUT-07|revele|C-PUT-ARRIVEE|1|
PUT-07|revele|C-PUT-ALIGN|0.5|
PUT-08|revele|C-PUT-ATTENTES|1|
PUT-08|revele|C-PUT-PENTE|0.5|
PUT-08|revele|C-PUT-FACE|0.5|
PUT-09|revele|C-PUT-PROXIMITE|1|
PUT-09|revele|C-PUT-CIBLE|0.5|
PUT-10|revele|C-PUT-CIBLE|1|
PUT-10|revele|C-PUT-AMPLITUDE|1|
PUT-10|revele|C-PUT-VITLUE|0.5|
PUT-10|revele|C-PUT-ROUTINE|0.5|
PUT-11|revele|C-PUT-ADAPT|1|
PUT-11|revele|C-PUT-AMPLITUDE|0.5|
PUT-12|revele|C-PUT-ADAPT|1|
PUT-12|revele|C-PUT-VITLUE|1|
PUT-13|revele|C-PUT-PRESSION|1|
PUT-13|revele|C-PUT-CIBLE|0.5|
PUT-13|revele|C-PUT-ROUTINE|0.5|
PUT-14|revele|C-PUT-PRESSION|1|
PUT-14|revele|C-PUT-YIPS|1|
PUT-14|revele|C-PUT-ROUTINE|0.5|
PUT-15|revele|C-PUT-CIBLE|1|
PUT-15|revele|C-PUT-AMPLITUDE|1|
PUT-15|revele|C-PUT-VITLUE|0.5|
PUT-15|revele|C-PUT-ROUTINE|0.5|
PUT-15|revele|C-PUT-PROXIMITE|0.5|
PUT-16|revele|C-PUT-PENTE|1|
PUT-16|revele|C-PUT-VITLUE|1|
PUT-17|revele|C-PUT-AMPLITUDE|1|
PUT-17|revele|C-PUT-VITLUE|1|
PUT-17|revele|C-PUT-CIBLE|0.5|
LV_PUT_LIGNE|s_entraine_par|EX-PUT-01|1.0|
LV_PUT_LIGNE|s_entraine_par|EX-PUT-02|1.0|
LV_PUT_LIGNE|s_entraine_par|EX-PUT-03|1.0|
LV_PUT_LECTURE|s_entraine_par|EX-PUT-03|0.5|
LV_PUT_LIGNE|s_entraine_par|EX-PUT-04|1.0|
LV_PUT_LIGNE|s_entraine_par|EX-PUT-05|1.0|
LV_PUT_DOSAGE|s_entraine_par|EX-PUT-06|1.0|
LV_PUT_DOSAGE|s_entraine_par|EX-PUT-07|1.0|
LV_PUT_STRATEGIE|s_entraine_par|EX-PUT-07|0.5|
LV_PUT_DOSAGE|s_entraine_par|EX-PUT-08|1.0|
LV_PUT_DOSAGE|s_entraine_par|EX-PUT-09|1.0|
LV_PUT_DOSAGE|s_entraine_par|EX-PUT-10|1.0|
LV_PUT_CALIBRAGE|s_entraine_par|EX-PUT-11|1.0|
LV_PUT_CALIBRAGE|s_entraine_par|EX-PUT-12|1.0|
LV_PUT_DOSAGE|s_entraine_par|EX-PUT-12|0.5|
LV_PUT_FINITION|s_entraine_par|EX-PUT-13|1.0|
LV_PUT_FINITION|s_entraine_par|EX-PUT-14|1.0|
LV_PUT_PRESSION|s_entraine_par|EX-PUT-14|0.5|
LV_PUT_PRESSION|s_entraine_par|EX-PUT-15|1.0|
LV_PUT_LECTURE|s_entraine_par|EX-PUT-16|1.0|
LV_PUT_LECTURE|s_entraine_par|EX-PUT-17|1.0|
LV_PUT_LECTURE|s_entraine_par|EX-PUT-18|1.0|
LV_PUT_FINITION|s_entraine_par|EX-PUT-18|0.5|
LV_PUT_LIGNE|s_entraine_par|EX-PUT-19|1.0|
LV_PUT_PRESSION|s_entraine_par|EX-PUT-19|0.5|
LV_PUT_PRESSION|s_entraine_par|EX-PUT-20|1.0|$l$, E'\n') x on conflict do nothing;
insert into public.kg_lien(source,type,cible_type,cible_ref,statut,propose_par)
select split_part(x,'|',1),split_part(x,'|',2),split_part(x,'|',3),
 case when split_part(x,'|',3)='video_chunk' then (select c.video_chunk_id::text from public.videos_chunks_coach c where c.video_chunk_id::text like split_part(x,'|',4)||'%' and c.chunk_type='drill' and c.branch_code='putting' and c.is_active) else split_part(x,'|',4) end,
 'propose','claude'
from regexp_split_to_table($x$C-PUT-PROXIMITE|voir_aussi|secteur|fers
C-PUT-PROXIMITE|voir_aussi|secteur|petit_jeu
EX-PUT-01|appuye_sur|video_chunk|0a775f34
EX-PUT-01|appuye_sur|video_chunk|14c8b629
EX-PUT-01|appuye_sur|video_chunk|19d76afb
EX-PUT-01|appuye_sur|video_chunk|242e3b3b
EX-PUT-01|appuye_sur|video_chunk|33887c84
EX-PUT-01|appuye_sur|video_chunk|a0a3dd00
EX-PUT-02|appuye_sur|video_chunk|1a2bf8f5
EX-PUT-02|appuye_sur|video_chunk|39f2f0a3
EX-PUT-02|appuye_sur|video_chunk|3c1da654
EX-PUT-02|appuye_sur|video_chunk|a1e93b65
EX-PUT-02|appuye_sur|video_chunk|2947f329
EX-PUT-03|appuye_sur|video_chunk|1d84942f
EX-PUT-03|appuye_sur|video_chunk|53efef05
EX-PUT-03|appuye_sur|video_chunk|730c2ebd
EX-PUT-03|appuye_sur|video_chunk|8877a1f3
EX-PUT-03|appuye_sur|video_chunk|145ff470
EX-PUT-04|appuye_sur|video_chunk|29232f32
EX-PUT-04|appuye_sur|video_chunk|42b0d9fb
EX-PUT-04|appuye_sur|video_chunk|24de512f
EX-PUT-04|appuye_sur|video_chunk|2a68b275
EX-PUT-05|appuye_sur|video_chunk|1a8dbc25
EX-PUT-05|appuye_sur|video_chunk|268eec50
EX-PUT-05|appuye_sur|video_chunk|3e67de9c
EX-PUT-05|appuye_sur|video_chunk|4e12fbb0
EX-PUT-05|appuye_sur|video_chunk|57fbeed3
EX-PUT-05|appuye_sur|video_chunk|49c4d582
EX-PUT-06|appuye_sur|video_chunk|2268bc7c
EX-PUT-06|appuye_sur|video_chunk|339cc389
EX-PUT-06|appuye_sur|video_chunk|3b484d9e
EX-PUT-06|appuye_sur|video_chunk|41ff0841
EX-PUT-06|appuye_sur|video_chunk|dbc65fd2
EX-PUT-06|appuye_sur|video_chunk|4a3f5467
EX-PUT-07|appuye_sur|video_chunk|0e16dd32
EX-PUT-07|appuye_sur|video_chunk|47a83e8c
EX-PUT-07|appuye_sur|video_chunk|5606887e
EX-PUT-07|appuye_sur|video_chunk|9c77ba43
EX-PUT-07|appuye_sur|video_chunk|d26c1f37
EX-PUT-08|appuye_sur|video_chunk|610ff9bd
EX-PUT-08|appuye_sur|video_chunk|abd4f656
EX-PUT-08|appuye_sur|video_chunk|52f721ce
EX-PUT-08|appuye_sur|video_chunk|35e1c681
EX-PUT-08|appuye_sur|video_chunk|1d7fcfd9
EX-PUT-09|appuye_sur|video_chunk|2ecdbb1f
EX-PUT-09|appuye_sur|video_chunk|cce584fb
EX-PUT-09|appuye_sur|video_chunk|b94c4cab
EX-PUT-09|appuye_sur|video_chunk|043a7126
EX-PUT-10|appuye_sur|video_chunk|053c6dcd
EX-PUT-10|appuye_sur|video_chunk|24bc95cf
EX-PUT-10|appuye_sur|video_chunk|78f9ac13
EX-PUT-10|appuye_sur|video_chunk|891c551b
EX-PUT-10|appuye_sur|video_chunk|8691141c
EX-PUT-11|appuye_sur|video_chunk|043a7126
EX-PUT-11|appuye_sur|video_chunk|364ad9d4
EX-PUT-11|appuye_sur|video_chunk|5f986e8c
EX-PUT-11|appuye_sur|video_chunk|81108334
EX-PUT-11|appuye_sur|video_chunk|a95dbec4
EX-PUT-11|appuye_sur|video_chunk|e9a6c054
EX-PUT-12|appuye_sur|video_chunk|e09e8938
EX-PUT-12|appuye_sur|video_chunk|e1d184b1
EX-PUT-12|appuye_sur|video_chunk|4deef8e5
EX-PUT-12|appuye_sur|video_chunk|d5902b59
EX-PUT-13|appuye_sur|video_chunk|11af4083
EX-PUT-13|appuye_sur|video_chunk|db224a67
EX-PUT-13|appuye_sur|video_chunk|b68956d7
EX-PUT-13|appuye_sur|video_chunk|db05fc68
EX-PUT-14|appuye_sur|video_chunk|4e5c8c72
EX-PUT-14|appuye_sur|video_chunk|ad7ec99d
EX-PUT-14|appuye_sur|video_chunk|4d547fb5
EX-PUT-14|appuye_sur|video_chunk|0b859faa
EX-PUT-15|appuye_sur|video_chunk|1ccfc445
EX-PUT-15|appuye_sur|video_chunk|4eb20c86
EX-PUT-15|appuye_sur|video_chunk|1d7fcfd9
EX-PUT-15|appuye_sur|video_chunk|6c560713
EX-PUT-16|appuye_sur|video_chunk|dfe88893
EX-PUT-16|appuye_sur|video_chunk|2f32221e
EX-PUT-17|appuye_sur|video_chunk|10612086
EX-PUT-17|appuye_sur|video_chunk|1e4fdf25
EX-PUT-17|appuye_sur|video_chunk|11af4083
EX-PUT-18|appuye_sur|video_chunk|0f9848a9
EX-PUT-18|appuye_sur|video_chunk|d26c1f37
EX-PUT-18|appuye_sur|video_chunk|1142d500
EX-PUT-19|appuye_sur|video_chunk|2558d462
EX-PUT-19|appuye_sur|video_chunk|4b90e30c
EX-PUT-19|appuye_sur|video_chunk|a1e93b65
EX-PUT-19|appuye_sur|video_chunk|ee25da60
EX-PUT-19|appuye_sur|video_chunk|7c27ab45
EX-PUT-20|appuye_sur|video_chunk|d33ae73c
EX-PUT-20|appuye_sur|video_chunk|06685953
PUT-15|exprime_par|lexique|LX016
PUT-10|exprime_par|lexique|LX137
PUT-17|exprime_par|lexique|LX073
PUT-17|exprime_par|lexique|LX138
PUT-04|exprime_par|lexique|LX139
PUT-17|exprime_par|lexique|LX139
PUT-04|exprime_par|lexique|LX140
PUT-05|exprime_par|lexique|LX141
PUT-03|exprime_par|lexique|LX074
PUT-08|exprime_par|lexique|LX079
PUT-01|exprime_par|lexique|LX142
PUT-02|exprime_par|lexique|LX143
C-PUT-FACE|exprime_par|lexique|LX078
C-PUT-FACE|exprime_par|lexique|LX144
C-PUT-PRESSION|exprime_par|lexique|LX144
PUT-03|exprime_par|lexique|LX145
PUT-06|exprime_par|lexique|LX146
PUT-16|exprime_par|lexique|LX075
PUT-07|exprime_par|lexique|LX147
PUT-11|exprime_par|lexique|LX076
PUT-12|exprime_par|lexique|LX148
PUT-14|exprime_par|lexique|LX077
PUT-03|exprime_par|lexique|LX077
PUT-13|exprime_par|lexique|LX149
PUT-09|exprime_par|lexique|LX150
PUT-00|exprime_par|lexique|LX151$x$, E'\n') x on conflict do nothing;
