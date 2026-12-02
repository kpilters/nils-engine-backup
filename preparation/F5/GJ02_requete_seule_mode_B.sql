-- GJ02_conseil_fiches_agregats_LECTURE_SEULE v1 - ATHENA - 30/11/2026
-- EOS Production, lecture seule (D-103 F5-2). Une seule instruction SELECT.
-- Sortie : agregats et codes seulement ; aucune colonne de texte libre.
with b as (
  select
    cf.*,
    case when cf.code is null then '(nul)'
         when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$' then cf.code::text
         else '(code_non_conforme)' end                                as g_code,
    case when cf.code::text ~ '^[A-Za-z]{1,8}-?[0-9]{1,4}[A-Za-z]?$'
         then substring(cf.code::text from '^([A-Za-z]{1,8})')
         else '(sans_prefixe)' end                                     as g_prefixe,
    case when cf.secteur is null then '(nul)'
         when cf.secteur::text ~ '^[A-Za-zÀ-ÿ0-9_ -]{1,40}$' then cf.secteur::text
         else '(secteur_non_conforme)' end                             as g_secteur,
    case when cf.statut is null then '(nul)'
         when cf.statut::text ~ '^[A-Za-zÀ-ÿ0-9_ -]{1,40}$' then cf.statut::text
         else '(statut_non_conforme)' end                              as g_statut
  from public.conseil_fiches cf
),
champs as (
  select b.g_secteur, b.g_statut, v.champ, v.non_nul, v.non_vide
  from b
  cross join lateral (values
    ('classification',    b.classification    is not null, coalesce(btrim(b.classification::text)    not in ('', '""', '[]', '{}', 'null'), false)),
    ('hypotheses',        b.hypotheses        is not null, coalesce(btrim(b.hypotheses::text)        not in ('', '""', '[]', '{}', 'null'), false)),
    ('question',          b.question          is not null, coalesce(btrim(b.question::text)          not in ('', '""', '[]', '{}', 'null'), false)),
    ('reponses',          b.reponses          is not null, coalesce(btrim(b.reponses::text)          not in ('', '""', '[]', '{}', 'null'), false)),
    ('leviers',           b.leviers           is not null, coalesce(btrim(b.leviers::text)           not in ('', '""', '[]', '{}', 'null'), false)),
    ('levier_decrit',     b.levier_decrit     is not null, coalesce(btrim(b.levier_decrit::text)     not in ('', '""', '[]', '{}', 'null'), false)),
    ('pistes',            b.pistes            is not null, coalesce(btrim(b.pistes::text)            not in ('', '""', '[]', '{}', 'null'), false)),
    ('variantes',         b.variantes         is not null, coalesce(btrim(b.variantes::text)         not in ('', '""', '[]', '{}', 'null'), false)),
    ('a_ne_pas_conclure', b.a_ne_pas_conclure is not null, coalesce(btrim(b.a_ne_pas_conclure::text) not in ('', '""', '[]', '{}', 'null'), false)),
    ('preuve_requise',    b.preuve_requise    is not null, coalesce(btrim(b.preuve_requise::text)    not in ('', '""', '[]', '{}', 'null'), false)),
    ('action_possible',   b.action_possible   is not null, coalesce(btrim(b.action_possible::text)   not in ('', '""', '[]', '{}', 'null'), false)),
    ('fiches_ref',        b.fiches_ref        is not null, coalesce(btrim(b.fiches_ref::text)        not in ('', '""', '[]', '{}', 'null'), false)),
    ('lexique_ids',       b.lexique_ids       is not null, coalesce(btrim(b.lexique_ids::text)       not in ('', '""', '[]', '{}', 'null'), false)),
    ('version',           b.version           is not null, coalesce(btrim(b.version::text)           not in ('', '""', '[]', '{}', 'null'), false))
  ) as v(champ, non_nul, non_vide)
),
secondaires as (
  select b.g_secteur, v.champ,
         case when v.val is null then '(nul)'
              when v.val ~ '^[A-Za-zÀ-ÿ0-9_ -]{1,40}$' then v.val
              else '(valeur_non_conforme)' end as valeur
  from b
  cross join lateral (values
    ('reponses_statut',  b.reponses_statut::text),
    ('pistes_statut',    b.pistes_statut::text),
    ('variantes_statut', b.variantes_statut::text)
  ) as v(champ, val)
),
leviers as (
  select b.g_secteur, (m.t)[1] as levier
  from b
  cross join lateral regexp_matches(coalesce(b.leviers::text, ''), '\m(L[0-9]{2,3})\M', 'g') as m(t)
),
refs as (
  select b.g_secteur, (m.t)[1] as ref_code
  from b
  cross join lateral regexp_matches(coalesce(b.fiches_ref::text, ''), '\m([A-Z]{2,4}-?[0-9]{2,3})\M', 'g') as m(t)
)
select 'B0_total'::text as bloc, ''::text as secteur, ''::text as statut, ''::text as prefixe,
       ''::text as code, 'nb_fiches'::text as indicateur, count(*)::bigint as valeur
from b
union all
select 'B0_total', '', '', '', '', 'nb_codes_distincts', count(distinct b.code::text) from b
union all
select 'B0_total', '', '', '', '', 'nb_codes_non_conformes', count(*) filter (where b.g_code = '(code_non_conforme)') from b
union all
select 'B1_secteur_statut', b.g_secteur, b.g_statut, '', '', 'nb_fiches', count(*)
from b group by b.g_secteur, b.g_statut
union all
select 'B2_prefixe', b.g_secteur, '', b.g_prefixe, '', 'nb_fiches', count(*)
from b group by b.g_secteur, b.g_prefixe
union all
select 'B3_code', b.g_secteur, b.g_statut, b.g_prefixe, b.g_code, 'nb_lignes', count(*)
from b group by b.g_secteur, b.g_statut, b.g_prefixe, b.g_code
union all
select 'B4_statut_secondaire', s.g_secteur, s.valeur, '', '', s.champ, count(*)
from secondaires s group by s.g_secteur, s.valeur, s.champ
union all
select 'B5_champ', c.g_secteur, c.g_statut, '', '', c.champ || ':non_nul', count(*) filter (where c.non_nul)
from champs c group by c.g_secteur, c.g_statut, c.champ
union all
select 'B5_champ', c.g_secteur, c.g_statut, '', '', c.champ || ':non_vide', count(*) filter (where c.non_vide)
from champs c group by c.g_secteur, c.g_statut, c.champ
union all
select 'B6_levier', l.g_secteur, '', '', l.levier, 'nb_mentions', count(*)
from leviers l group by l.g_secteur, l.levier
union all
select 'B7_fiche_ref', r.g_secteur, '', '', r.ref_code, 'nb_mentions', count(*)
from refs r group by r.g_secteur, r.ref_code
order by 1, 2, 3, 4, 5, 6;
