-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116182145 · nom kg_delta_v3_3_corrections_kris
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

alter table public.kg_exercice drop constraint kg_exercice_materiel_check;
alter table public.kg_exercice add constraint kg_exercice_materiel_check
 check (materiel <@ array['tees','club','miroir','metronome','plusieurs_balles','marqueur_face']);
update public.kg_noeud set libelle = 'Une gêne dans le geste, même sans enjeu',
 attributs = '{"sur_parole_du_joueur": true, "exercices_en_essais": true, "message": "Si cette gêne te suit même sans enjeu, c''est utile d''en parler à un pro. En attendant, voici des essais, pas un traitement.", "a_ne_pas_conclure": "jamais déduite d''une réponse : retenue seulement si le joueur en parle lui-même ; aucun terme médical dans le texte affiché au joueur"}'::jsonb,
 maj_le = now() where id = 'C-PUT-YIPS';
update public.kg_noeud set attributs = attributs || '{"exercices_directs_seulement": true}'::jsonb, maj_le = now()
 where id in ('C-PUT-ARRIVEE','C-PUT-ATTENTES','C-PUT-PROXIMITE');
insert into public.kg_lien(source,type,cible,poids,statut,propose_par) values
 ('C-PUT-PROXIMITE','se_corrige_par','LV_PUT_STRATEGIE',0.5,'propose','kris') on conflict do nothing;
delete from public.kg_lien where source = 'Q-PUT-COTE'    and type = 'departage' and cible = 'C-PUT-PENTE';
delete from public.kg_lien where source = 'Q-PUT-REGLAGE' and type = 'departage' and cible = 'C-PUT-AMPLITUDE';
delete from public.kg_lien where source = 'Q-PUT-ARRIVEE' and type = 'departage' and cible = 'C-PUT-PENTE';
insert into public.kg_lien(source,type,cible,poids,condition,statut,propose_par) values
 ('Q-PUT-ARRIVEE','departage','C-PUT-VITLUE',1.0,'{"reponse": "elle meurt avant"}'::jsonb,'propose','kris') on conflict do nothing;
update public.kg_noeud set attributs = attributs || '{"reponses_sans_cause": ["oui, toujours"]}'::jsonb, maj_le = now() where id = 'Q-PUT-REGLAGE';
update public.kg_exercice set consigne = 'Plante un tee contre le talon et un contre la pointe de ton putter, à peine plus larges que la tête. Putte sans toucher les tees. Si tu en touches un, ton putter semble dévier pendant le geste.' where noeud_id = 'EX-PUT-02';
update public.kg_exercice set critere_reussite = 'la distance moyenne restante baisse sur 3 séries de 5 putts' where noeud_id = 'EX-PUT-09';
update public.kg_exercice set consigne = 'Avant de partir, choisis un repère à dix pas (une tache d''herbe ou la frange), sans trou. Joue trois balles avec ton geste habituel pour cette distance. Courtes ou longues : tu connais la vitesse du jour. Ajuste, puis refais-le en montée et en descente.' where noeud_id = 'EX-PUT-11';
update public.kg_exercice set consigne = 'Six balles à 2 m autour du trou. Putt rentré : +1 point. Putt raté : −1 point. Il faut finir à +2 ou plus (4 réussis sur 6) pour gagner, sinon tu recommences. Joue chaque putt comme en partie.',
 critere_reussite = 'finir à +2 ou plus', variante_facile = 'Finir à 0 (3 sur 6).', variante_difficile = 'Balles à 3 m, finir à +4 (5 sur 6).' where noeud_id = 'EX-PUT-15';
update public.kg_exercice set consigne = 'Sur des putts d''un mètre, mets-toi en place, puis ferme les yeux avant de lancer le geste. Sans le regard sur la balle, la crispation à l''impact peut diminuer. Ouvre les yeux pour voir le résultat.' where noeud_id = 'EX-PUT-20';
insert into public.kg_noeud(id,type,secteur,libelle,attributs,statut,propose_par,origine) values
 ('EX-PUT-21','exercice','putting','Le contact sur la face','{"auteur": "kris"}','propose','kris','{"document": "Putting : corrections proposées (v3, 16/11/2026)"}'),
 ('EX-PUT-22','exercice','putting','Compter ses premiers putts','{"auteur": "kris"}','propose','kris','{"document": "Putting : corrections proposées (v3, 16/11/2026)"}'),
 ('EX-PUT-23','exercice','putting','Les repères de réussite par distance','{"auteur": "kris", "repere": "R34", "repere_a_sourcer": true}','propose','kris','{"document": "Putting : corrections proposées (v3, 16/11/2026)"}'),
 ('EX-PUT-24','exercice','putting','Pression à la maison','{"auteur": "kris"}','propose','kris','{"document": "Putting : corrections proposées (v3, 16/11/2026)"}'),
 ('EX-PUT-25','exercice','putting','Greens lents','{"auteur": "kris", "a_sourcer": true}','propose','kris','{"document": "Putting : corrections proposées (v3, 16/11/2026)"}')
on conflict do nothing;
insert into public.kg_exercice(noeud_id,consigne,materiel,materiel_texte,difficulte,lieu,niveau,duree_min,critere_reussite,variante_facile,variante_difficile) values
 ('EX-PUT-21','Marque la face du putter, puis joue dix putts de 2 m. Regarde où la marque s''efface : le centre est la zone visée. Si l''empreinte est souvent vers le talon ou la pointe, ton contact est décentré.',
 array['marqueur_face'],'spray ou poudre pour pieds, ou ruban adhésif de peintre sur la face',2,array['green','maison'],array['intermediaire','confirme'],null,
 '8 impacts sur 10 dans la zone centrale (environ un centimètre autour du centre)','Putts de 1 m.','Putts de 4 m, impact au centre 9 fois sur 10.'),
 ('EX-PUT-22','Pendant une partie, note pour chaque trou la distance de ton premier putt : moins de 3 m, 3 à 8 m, 8 à 10 m, plus de 10 m. Après 9 ou 18 trous, regarde la répartition. Si la plupart partent de plus de 10 m, le levier est aussi dans tes approches, pas seulement dans ton putting.',
 '{}','carte de score et crayon',1,array['parcours'],array['debutant','intermediaire','confirme'],null,
 'la distance du premier putt est notée sur au moins 9 trous','Noter seulement « court / long » (plus ou moins de 5 m).','Noter aussi si le premier putt a fini à moins d''un mètre.'),
 ('EX-PUT-23','Joue 10 putts de 4 m et compte combien rentrent. Compare ensuite avec les repères de ton niveau d''index, pas avec ce que tu vois à la télévision.',
 array['plusieurs_balles'],'balles, tees',2,array['green'],array['intermediaire','confirme'],null,
 'tu notes ton score et l''écart avec le repère de ton niveau, sans jugement','10 putts à 2 m.','Refaire à 4 m et 6 m, puis comparer les trois distances.'),
 ('EX-PUT-24','Joue dix putts d''un mètre avec ta routine complète. Mise une petite récompense ou un petit gage : tout raté coûte un point. Termine avec 8 points ou plus, sinon recommence. Chaque putt compte, comme en partie.',
 array['plusieurs_balles'],'tapis de putting ou moquette, un verre ou une pièce comme trou, 10 balles',1,array['maison'],array['debutant','intermediaire','confirme'],null,
 '8 réussis sur 10, avec une routine identique à chaque putt','Putts de 50 cm.','20 d''affilée, ou 10 d''affilée sans raté.'),
 ('EX-PUT-25','Sur un green lent ou humide, joue trois balles de 6 m avec ton geste habituel : elles restent sans doute courtes. Allonge un peu le recul et rejoue trois balles, jusqu''à ce qu''elles s''arrêtent entre le trou et 50 cm derrière. Retiens ce recul, puis teste-le sur 3 m et 9 m.',
 array['plusieurs_balles'],'balles, tees',2,array['green'],array['intermediaire','confirme'],null,
 'trois balles de 6 m passent le trou, sans dépasser 50 cm','4 m.','10 m en montée.')
on conflict do nothing;
insert into public.kg_lien(source,type,cible,poids,statut,propose_par) values
 ('LV_PUT_LIGNE','s_entraine_par','EX-PUT-21',1.0,'propose','kris'),
 ('LV_PUT_STRATEGIE','s_entraine_par','EX-PUT-22',1.0,'propose','kris'),
 ('LV_PUT_STRATEGIE','s_entraine_par','EX-PUT-23',1.0,'propose','kris'),
 ('LV_PUT_PRESSION','s_entraine_par','EX-PUT-24',1.0,'propose','kris'),
 ('LV_PUT_CALIBRAGE','s_entraine_par','EX-PUT-25',1.0,'propose','kris')
on conflict do nothing;
insert into public.kg_lien(source,type,cible,poids,statut,propose_par) values
 ('C-PUT-CONTACT','s_entraine_par','EX-PUT-21',1.2,'propose','kris'),
 ('C-PUT-ARRIVEE','s_entraine_par','EX-PUT-06',1.0,'propose','kris'),
 ('C-PUT-ARRIVEE','s_entraine_par','EX-PUT-08',1.0,'propose','kris'),
 ('C-PUT-ARRIVEE','s_entraine_par','EX-PUT-03',0.8,'propose','kris'),
 ('C-PUT-ARRIVEE','s_entraine_par','EX-PUT-16',0.8,'propose','kris'),
 ('C-PUT-PROXIMITE','s_entraine_par','EX-PUT-22',1.0,'propose','kris'),
 ('C-PUT-PROXIMITE','s_entraine_par','EX-PUT-07',0.8,'propose','kris'),
 ('C-PUT-ATTENTES','s_entraine_par','EX-PUT-23',1.0,'propose','kris'),
 ('C-PUT-ATTENTES','s_entraine_par','EX-PUT-07',0.8,'propose','kris')
on conflict do nothing;
update public.kg_noeud set origine = '{"document": "14_PUTTING_etat_v3_3"}'::jsonb where secteur = 'putting' and propose_par = 'claude';
create or replace function public.kg_classer_exercices(
 p_cause text, p_membre text default null, p_lieu text default null,
 p_index numeric default null, p_materiel text[] default null)
returns table(exercice_id text, libelle text, rang int, adequation numeric, niveau_joueur text, niveau_ok boolean,
 historique text, variante text, dernier_offert timestamptz)
language sql stable as $$
 with reg as (
 select coalesce((valeur->>'actif')::boolean, false) as appr
 from public.nils_reglages where cle = 'graphe_apprentissage'),
 cause as (select id, coalesce((attributs->>'exercices_directs_seulement')::boolean, false) as directs_seuls
 from public.kg_noeud where id = p_cause and statut = 'valide'
 and coalesce((attributs->>'hors_secteur')::boolean, false) = false),
 lv as (
 select l.cible as levier, l.poids as p1 from public.kg_lien l join cause c on c.id = l.source
 join public.kg_noeud n on n.id = l.cible and n.type = 'levier'
 where l.type = 'se_corrige_par' and l.statut = 'valide'),
 direct as (
 select l.cible as ex,
 (select l2.source from public.kg_lien l2 join public.kg_noeud n2 on n2.id = l2.source and n2.type = 'levier'
 where l2.cible = l.cible and l2.type = 's_entraine_par' and l2.statut = 'valide'
 order by l2.poids desc, l2.source limit 1) as levier,
 l.poids as adeq
 from public.kg_lien l join cause c on c.id = l.source
 where l.type = 's_entraine_par' and l.statut = 'valide'),
 parlevier as (
 select l.cible as ex, lv.levier,
 lv.p1 * coalesce(case when (select appr from reg) then
 (select p.poids from public.kg_poids p join public.kg_poids_version v on v.version = p.version
 where v.active and p.lien_id = l.id) end, l.poids) as adeq
 from lv join public.kg_lien l on l.source = lv.levier and l.type = 's_entraine_par' and l.statut = 'valide'
 where not (select directs_seuls from cause)),
 cand as (select * from direct union all select * from parlevier),
 best as (select ex, max(adeq) as adeq, (array_agg(levier order by adeq desc, levier))[1] as levier from cand group by ex),
 niv as (
 select b.ex, (select k.niveau from public.kg_niveau(p_membre, b.levier, p_index) k) as niveau from best b),
 res as (
 select e.exercice_id as ex, e.critere_atteint, e.variante, e.ressenti,
 row_number() over (partition by e.exercice_id order by e.realise_le desc) as rn
 from public.kg_essai e
 where e.membre_id = p_membre and not e.test and e.critere_atteint is not null
 and e.realise_le > now() - interval '90 days'),
 hist as (
 select b.ex,
 (select critere_atteint from res r where r.ex = b.ex and r.rn = 1) as d1,
 (select critere_atteint from res r where r.ex = b.ex and r.rn = 2) as d2,
 (select variante from res r where r.ex = b.ex and r.rn = 1) as v1,
 (select variante from res r where r.ex = b.ex and r.rn = 2) as v2,
 (select ressenti from res r where r.ex = b.ex and r.rn = 1) as r1,
 (select max(e.offert_le) from public.kg_essai e where e.membre_id = p_membre and e.exercice_id = b.ex and not e.test) as dernier,
 exists (select 1 from public.kg_essai e where e.membre_id = p_membre and e.exercice_id = b.ex and not e.test
 and e.accepte = false and e.offert_le > now() - interval '30 days') as refuse_recent
 from best b),
 etat as (
 select h.*,
 case when h.d1 and h.d2 and h.v1 <> 'facile' and h.v2 <> 'facile' then 'acquis'
 when h.d1 = false then 'en_cours'
 when h.d1 then 'en_cours'
 else 'neutre' end as etat
 from hist h)
 select b.ex, n.libelle,
 (row_number() over (order by
 b.adeq desc,
 (nv.niveau is null or nv.niveau = any(x.niveau)) desc,
 (case e.etat when 'en_cours' then 0 when 'neutre' then 1 else 2 end) asc,
 e.dernier asc nulls first,
 b.ex))::int,
 round(b.adeq, 3), nv.niveau,
 (nv.niveau is null or nv.niveau = any(x.niveau)),
 case e.etat when 'acquis' then 'acquis (2 derniers résultats réussis)'
 when 'en_cours' then case when e.d1 then 'réussi une fois, à confirmer' else 'en cours, critère pas encore atteint' end
 else case when e.dernier is not null then 'déjà offert, pas de résultat' else 'jamais essayé' end end,
 case when e.etat = 'acquis' then 'difficile'
 when e.d1 = false and (e.r1 = 'difficile' or e.v1 = 'facile') then 'facile'
 when e.etat = 'en_cours' then coalesce(e.v1, 'standard')
 else 'standard' end,
 e.dernier
 from best b
 join public.kg_noeud n on n.id = b.ex and n.statut = 'valide'
 join public.kg_exercice x on x.noeud_id = b.ex
 join etat e on e.ex = b.ex
 left join niv nv on nv.ex = b.ex
 where (p_lieu is null or p_lieu = any(x.lieu))
 and (p_materiel is null or x.materiel <@ p_materiel)
 and not e.refuse_recent
$$;
create or replace function public.kg_consulter(
 p_intention text, p_symptome text, p_causes text[] default null, p_questions_posees text[] default null,
 p_membre text default null, p_lieu text default null, p_index numeric default null, p_materiel text[] default null)
returns jsonb
language plpgsql stable as $$
declare v_causes text[]; v_cause text; v_n record; v_q text; v_nb int; v_ex record;
 v_max int; v_posees text[] := coalesce(p_questions_posees, '{}'); v_etat text; v_prudent boolean; v_base jsonb; v_pool text[];
 v_filtrer boolean := p_causes is not null;
begin
 if p_intention not in ('raconter','comprendre','sentrainer','chiffres','autre') then
 raise exception 'Intention inconnue : %', p_intention; end if;
 if p_intention not in ('comprendre','sentrainer') then
 return jsonb_build_object('action','silence','motif','intention : '||p_intention);
 end if;
 if p_causes is not null and cardinality(p_causes) = 0 then
 return jsonb_build_object('action','sans_cause','motif','la réponse ne retient aucune cause');
 end if;
 select coalesce((valeur->>'questions_max')::int, 2) into v_max from public.nils_reglages where cle = 'graphe_dialogue';
 v_max := coalesce(v_max, 2);
 v_causes := p_causes;
 if v_causes is null then
 select array_agg(l.cible order by l.poids desc, l.cible) into v_causes
 from public.kg_lien l join public.kg_noeud s on s.id = l.source and s.statut = 'valide'
 where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide' and l.poids >= 1;
 end if;
 if v_causes is null or cardinality(v_causes) = 0 then
 return jsonb_build_object('action','silence','motif','aucun nœud');
 end if;
 v_pool := p_causes;
 if v_pool is null then
 select array_agg(l.cible order by l.poids desc, l.cible) into v_pool
 from public.kg_lien l where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide';
 end if;
 if cardinality(v_pool) > 1 and cardinality(v_posees) < v_max then
 select q.id into v_q
 from public.kg_noeud q
 join lateral (
 select count(*) + coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0) as groupes,
 count(distinct g.c) + coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0) as distincts
 from (select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
 from public.kg_lien l
 where l.source = q.id and l.type = 'departage' and l.statut = 'valide'
 and (not v_filtrer or l.cible = any(v_pool))
 group by 1) g) s on true
 where q.type = 'question' and q.statut = 'valide' and not (q.id = any(v_posees))
 and s.groupes >= 2 and s.distincts >= 2
 and (v_filtrer or q.id = (select attributs->>'question_entree' from public.kg_noeud where id = p_symptome))
 order by s.groupes desc, coalesce((q.attributs->>'priorite')::int, 100),
 coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0), q.id
 limit 1;
 if v_q is not null then
 return jsonb_build_object('action','question','question_id', v_q,
 'libelle', (select libelle from public.kg_noeud where id = v_q),
 'reponses', (select jsonb_agg(jsonb_build_object('reponse', rep, 'causes', causes) order by rep)
 from (select l.condition->>'reponse' as rep, jsonb_agg(l.cible order by l.cible) as causes
 from public.kg_lien l
 where l.source = v_q and l.type = 'departage' and l.statut = 'valide'
 and (not v_filtrer or l.cible = any(v_pool))
 group by 1
 union all
 select r.rep, '[]'::jsonb
 from jsonb_array_elements_text(coalesce((select attributs->'reponses_sans_cause' from public.kg_noeud where id = v_q), '[]'::jsonb)) r(rep)) z),
 'questions_restantes', v_max - cardinality(v_posees) - 1);
 end if;
 end if;
 select c into v_cause from unnest(v_causes) c
 left join public.kg_lien l on l.source = p_symptome and l.cible = c and l.type = 'revele' and l.statut = 'valide'
 order by coalesce(l.poids, 0) desc, c limit 1;
 select id, libelle, attributs into v_n from public.kg_noeud where id = v_cause and statut = 'valide';
 if v_n.id is null then return jsonb_build_object('action','silence','motif','cause non validée'); end if;
 v_etat := case when p_causes is not null and cardinality(v_posees) > 0 then 'renforcee' else 'possible' end;
 v_prudent := cardinality(v_causes) > 1;
 v_base := jsonb_build_object('cause', v_n.id, 'libelle', v_n.libelle, 'etat_cause', v_etat, 'hypothese_prudente', v_prudent);
 if coalesce((v_n.attributs->>'amont_possible')::boolean, false) then
 v_base := v_base || jsonb_build_object('peut_aussi_venir_de', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
 end if;
 if v_n.attributs ? 'message' or v_n.attributs ? 'a_ne_pas_conclure' or v_n.attributs ? 'exercices_en_essais' then
 v_base := v_base || jsonb_build_object('regles', jsonb_strip_nulls(jsonb_build_object(
 'message', v_n.attributs->'message', 'a_ne_pas_conclure', v_n.attributs->'a_ne_pas_conclure',
 'exercices_en_essais', v_n.attributs->'exercices_en_essais')));
 end if;
 if coalesce((v_n.attributs->>'hors_secteur')::boolean, false) then
 return v_base || jsonb_build_object('action','renvoi_secteur','secteurs', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
 end if;
 select count(*) into v_nb from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel);
 if p_intention = 'comprendre' then
 return v_base || jsonb_build_object('action','explication',
 'leviers', (select jsonb_agg(l.cible order by l.poids desc, l.cible) from public.kg_lien l
 where l.source = v_cause and l.type = 'se_corrige_par' and l.statut = 'valide'),
 'exercice_disponible', v_nb > 0);
 end if;
 if v_nb = 0 then return v_base || jsonb_build_object('action','rien_a_proposer'); end if;
 select * into v_ex from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel) order by rang limit 1;
 return v_base || jsonb_build_object('action','exercice',
 'exercice', jsonb_build_object('id', v_ex.exercice_id, 'nom', v_ex.libelle, 'variante', v_ex.variante,
 'historique', v_ex.historique, 'niveau_joueur', v_ex.niveau_joueur),
 'autres_candidats', v_nb - 1);
end $$;
