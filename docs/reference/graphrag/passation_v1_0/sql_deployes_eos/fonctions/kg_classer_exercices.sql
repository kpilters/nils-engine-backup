-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=ed7853e66f2475c73c7a8aef53965dca
CREATE OR REPLACE FUNCTION public.kg_classer_exercices(p_cause text, p_membre text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[])
 RETURNS TABLE(exercice_id text, libelle text, rang integer, adequation numeric, niveau_joueur text, niveau_ok boolean, historique text, variante text, dernier_offert timestamp with time zone)
 LANGUAGE sql
 STABLE
AS $function$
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
$function$
;
