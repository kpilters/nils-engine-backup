-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116121940 · nom kg_delta_v3_2_relecture_3
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

update public.kg_noeud set libelle = 'Les premiers putts partent souvent de loin : le putting n''est peut-être pas seul en cause',
 attributs = '{"amont_possible": true, "renvoi": ["fers", "petit_jeu"]}'::jsonb, maj_le = now()
 where id = 'C-PUT-PROXIMITE';
insert into public.kg_lien(source,type,cible,poids,statut,propose_par) values ('C-PUT-PROXIMITE','se_corrige_par','LV_PUT_DOSAGE',1.0,'propose','claude') on conflict do nothing;
update public.kg_noeud set attributs = '{"sur_parole_du_joueur": true, "a_ne_pas_conclure": "jamais déduite d''une réponse : retenue seulement si le joueur en parle lui-même ; NILS reste prudent et propose d''en parler à un pro"}'::jsonb, maj_le = now()
 where id = 'C-PUT-YIPS';
delete from public.kg_lien where source = 'Q-PUT-ENJEU' and type = 'departage' and cible = 'C-PUT-YIPS';
insert into public.kg_lien(source,type,cible,poids,condition,statut,propose_par) values ('Q-PUT-ENJEU','departage','C-PUT-FACE',1.0,'{"reponse": "oui, même à l''entraînement"}'::jsonb,'propose','claude') on conflict do nothing;
update public.kg_lien set poids = 0.5 where source = 'PUT-14' and type = 'revele' and cible = 'C-PUT-YIPS';
update public.kg_lien set poids = 1   where source = 'PUT-14' and type = 'revele' and cible = 'C-PUT-ROUTINE';
insert into public.kg_lien(source,type,cible,poids,statut,propose_par) values ('PUT-14','revele','C-PUT-FACE',0.5,'propose','claude') on conflict do nothing;
update public.kg_exercice set consigne = 'Plante un tee contre le talon et un contre la pointe de ton putter, à peine plus larges que la tête. Putte sans toucher les tees. Si tu en touches un, ton putter dévie pendant le geste.'
 where noeud_id = 'EX-PUT-02';
update public.kg_exercice set consigne = 'Avant de partir, choisis un repère à dix pas, sans trou. Joue trois balles avec ton geste habituel pour cette distance. Courtes ou longues : tu connais la vitesse du jour. Ajuste, puis refais-le en montée et en descente.',
 critere_reussite = 'après réglage, les trois balles à moins d''un mètre du repère',
 variante_facile = 'Repère à cinq pas, sur le plat.', variante_difficile = 'Repères à dix et vingt pas, en montée et en descente.'
 where noeud_id = 'EX-PUT-11';
update public.kg_noeud set origine = '{"document": "02_PUTTING_squelette_v3_2 / 03_PUTTING_matrice_exercices_v3_2 / 05_PUTTING_lexique_v1"}'::jsonb where statut = 'propose' and secteur = 'putting';
insert into public.nils_reglages (cle, valeur, note, maj_le)
select 'graphe_dialogue', '{"questions_max": 2}'::jsonb, 'Diagnostic du graphe : nombre maximal de questions (une à la fois)', now()
where not exists (select 1 from public.nils_reglages where cle = 'graphe_dialogue');
drop function if exists public.kg_consulter(text, text, text[], boolean, text, text, numeric, text[]);
create or replace function public.kg_consulter(
 p_intention text, p_symptome text, p_causes text[] default null, p_questions_posees text[] default null,
 p_membre text default null, p_lieu text default null, p_index numeric default null, p_materiel text[] default null)
returns jsonb
language plpgsql stable as $$
declare v_causes text[]; v_cause text; v_n record; v_q text; v_nb int; v_ex record;
 v_max int; v_posees text[] := coalesce(p_questions_posees, '{}'); v_etat text; v_prudent boolean; v_base jsonb; v_pool text[];
begin
 if p_intention not in ('raconter','comprendre','sentrainer','chiffres','autre') then
 raise exception 'Intention inconnue : %', p_intention; end if;
 if p_intention not in ('comprendre','sentrainer') then
 return jsonb_build_object('action','silence','motif','intention : '||p_intention);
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
 select count(*) as groupes, count(distinct g.c) as distincts
 from (select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
 from public.kg_lien l
 where l.source = q.id and l.type = 'departage' and l.statut = 'valide' and l.cible = any(v_pool)
 group by 1) g) s on true
 where q.type = 'question' and q.statut = 'valide' and not (q.id = any(v_posees))
 and s.groupes >= 2 and s.distincts >= 2
 order by (q.id = (select attributs->>'question_entree' from public.kg_noeud where id = p_symptome)) desc,
 s.groupes desc, coalesce((q.attributs->>'priorite')::int, 100), q.id
 limit 1;
 if v_q is not null then
 return jsonb_build_object('action','question','question_id', v_q,
 'libelle', (select libelle from public.kg_noeud where id = v_q),
 'reponses', (select jsonb_agg(jsonb_build_object('reponse', rep, 'causes', causes) order by rep)
 from (select l.condition->>'reponse' as rep, jsonb_agg(l.cible order by l.cible) as causes
 from public.kg_lien l
 where l.source = v_q and l.type = 'departage' and l.statut = 'valide' and l.cible = any(v_pool)
 group by 1) z),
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
