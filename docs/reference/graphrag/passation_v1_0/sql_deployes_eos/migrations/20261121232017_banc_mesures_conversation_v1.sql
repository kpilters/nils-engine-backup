-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261121232017 · nom banc_mesures_conversation_v1
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

-- Mesures conversationnelles du banc (audit du 22/11/2026) : au-delà de la longueur, la conversation.
create or replace view supervision.v_banc_conversation_tours as
with t as (
  select bt.*, lower(regexp_replace(trim(coalesce(bt.reponse,'')), '\s+', ' ', 'g')) r,
    lower(coalesce(bt.message,'')) m
  from supervision.v_banc_tours bt
), f as (
  select t.*,
    case when r ~ '\?\s*$' then 'question'
         when coalesce(repere,'') <> '' or r ~ '(tu le sentiras|tu sauras|bon signe|pour v[ée]rifier|le rep[eè]re|c''est en place|si c''est bien fait|à la fin, tu|c''est r[ée]ussi)[^.!?]*[.!]?\s*$' then 'repere'
         else 'sans' end as fin,
    (select count(*) from (select distinct left(w,5) w from regexp_split_to_table(m, '[^a-zà-ÿ]+') w where length(w) > 4
       and w not in ('comment','quand','faire','toujours','souvent','peux','pour','avec','dans','mais','plus','tres','bien')) a
       where r like '%' || a.w || '%') as mots_repris
  from t
)
select run_id, cas_id, etape, action, fin, mots_repris,
  mots_repris >= 2 as reprend_ses_mots,
  fin = 'question' and not (r ~ '[^?]* ou [^?]*\?\s*$') as question_ouverte,
  fin = lag(fin) over (partition by run_id, cas_id order by etape) as fin_repetee,
  r ~ '^(d''accord|ok|oui|non|alors|c''est not|merci|tu as raison|compris|je vois)' as accueille,
  mots, norme_ok, reponse, message
from f;

create or replace view supervision.v_banc_conversation as
select run_id, count(*) reponses,
  round(100.0 * avg((reprend_ses_mots)::int)) pct_reprend_ses_mots,
  round(100.0 * avg((fin = 'question')::int)) pct_finit_question,
  round(100.0 * avg((question_ouverte)::int)) pct_question_ouverte,
  round(100.0 * avg((fin = 'repere')::int)) pct_finit_repere,
  round(100.0 * avg((coalesce(fin_repetee,false))::int)) pct_fin_repetee,
  round(100.0 * avg((accueille)::int)) pct_accueille,
  count(*) filter (where action = 'comprendre') tours_comprendre,
  count(*) filter (where action = 'accompagner') tours_accompagner,
  round(100.0 * avg((norme_ok)::int)) pct_norme
from supervision.v_banc_conversation_tours group by run_id;
