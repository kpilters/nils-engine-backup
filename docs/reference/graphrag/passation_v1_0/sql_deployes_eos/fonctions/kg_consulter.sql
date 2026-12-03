-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=71b9d9b4f83f1a2cd85c6d67628ec6e8
CREATE OR REPLACE FUNCTION public.kg_consulter(p_intention text, p_symptome text, p_causes text[] DEFAULT NULL::text[], p_questions_posees text[] DEFAULT NULL::text[], p_membre text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
AS $function$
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
end $function$
;
