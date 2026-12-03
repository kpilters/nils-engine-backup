-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261116185129 · nom kg_intention_a_blanc
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create table if not exists public.kg_intention_journal (
  id            bigint generated always as identity primary key,
  cree_le       timestamptz not null default now(),
  obs_id        bigint not null unique,
  message_le    timestamptz,
  session_id    text,
  membre_id     text,
  intention     text not null check (intention in ('raconter','comprendre','sentrainer','chiffres','autre')),
  regle         text not null,
  version_regle text not null,
  graphe_interviendrait boolean not null,
  emotion       text,
  signaux       jsonb not null default '{}'::jsonb,
  rejoue        boolean not null default false
);
create index if not exists kg_intention_journal_session on public.kg_intention_journal(session_id, obs_id desc);
alter table public.kg_intention_journal enable row level security;
revoke all on public.kg_intention_journal from anon, authenticated;
comment on table public.kg_intention_journal is 'Règle d''intention à blanc : une ligne par message qualifié par Jev. Lecture seule pour le chat : rien ne s''en sert pour répondre.';

create or replace function public.kg_intention(
  p_qualif jsonb, p_message text,
  p_intention_precedente text default null,
  p_question_en_attente boolean default false,
  p_exercice_offert boolean default false)
returns jsonb
language plpgsql immutable as $$
declare
  v_porte text := p_qualif->'porte'->>'v';
  v_int   text := p_qualif->'intention'->>'v';
  v_fil   text := p_qualif->'fil'->>'v';
  v_parc  text := p_qualif->'parcours'->>'v';
  v_emo   text := p_qualif->'emotion'->>'v';
  v_dom   text := p_qualif->>'domaine';
  v_ress  boolean := coalesce((p_qualif->'ressenti_seul'->>'v')::boolean, false);
  v_chgt  boolean := coalesce((p_qualif->'change_de_sujet'->>'v')::boolean, false);
  v_msg   text := lower(coalesce(p_message, ''));
  v_jeu   boolean;
  v_recit boolean;
  v_aide  boolean;
  v_exo   boolean;
  v_oui   boolean;
  v_susp  boolean := false;
  v_intention text; v_regle text;
begin
  v_jeu   := coalesce(v_parc in ('conseil_jeu','debrief_partie'), false) or (v_parc is null and coalesce(v_dom = 'agent', false));
  v_recit := coalesce(v_porte in ('decharger','debrief','raconter_trou','partager'), false);
  v_aide  := v_msg ~ '\?' or v_msg ~ '\y(comment|pourquoi|aide|aider|aidez|aides|conseil|conseils|astuce|astuces|solution|solutions)\y'
             or v_msg ~ '(tu peux|peux-tu|peux tu|tu pourrais|pourrais-tu|une id[ée]e|des id[ée]es|que faire|quoi faire|qu''est-ce que|qu’est-ce que|je fais quoi|je dois faire quoi)';
  v_exo   := v_msg ~ '\y(exercice|exercices|drill|drills)\y';
  v_oui   := v_msg ~ '^\s*(oui|ouais|ok|okay|d''accord|d’accord|vas-y|vas y|go|volontiers|je veux bien|avec plaisir|carr[ée]ment|allez|pourquoi pas|ça marche|ca marche)\y';

  if p_exercice_offert and v_oui then
    v_intention := 'sentrainer'; v_regle := '0bis';
  elsif coalesce(v_fil = 'reponse', false) and not v_chgt and coalesce(v_int, '') <> 'refus_cloture'
        and p_intention_precedente in ('comprendre','sentrainer','raconter') then
    v_intention := p_intention_precedente; v_regle := '0';
  else
    v_susp := (p_question_en_attente or p_exercice_offert);
    if coalesce(v_parc = 'chiffres', false) or coalesce(v_porte in ('analyser','lire_carte'), false)
       or (coalesce(v_int = 'demande_chiffres', false) and not v_recit) then
      v_intention := 'chiffres'; v_regle := '1';
    elsif coalesce(v_int = 'objectif', false) or coalesce(v_parc in ('objectif','calendrier'), false) then
      v_intention := 'autre'; v_regle := '2';
    elsif not v_jeu or coalesce(v_fil = 'cloture', false) or coalesce(v_int = 'refus_cloture', false) then
      v_intention := 'autre'; v_regle := '6';
    elsif v_aide then
      v_intention := case when v_exo then 'sentrainer' else 'comprendre' end; v_regle := '3';
    elsif v_recit or coalesce(v_int = 'raconte', false) or v_ress then
      v_intention := 'raconter'; v_regle := '4';
    elsif coalesce(v_porte in ('corriger','plan'), false) then
      v_intention := case when v_exo then 'sentrainer' else 'comprendre' end; v_regle := '5';
    else
      v_intention := 'autre'; v_regle := '6';
    end if;
  end if;

  return jsonb_build_object(
    'intention', v_intention, 'regle', v_regle, 'emotion', v_emo,
    'graphe_interviendrait', v_intention in ('comprendre','sentrainer'),
    'signaux', jsonb_strip_nulls(jsonb_build_object(
      'porte', v_porte, 'intention_jev', v_int, 'fil', v_fil, 'parcours', v_parc, 'domaine', v_dom,
      'secteur', p_qualif->>'secteur', 'ressenti_seul', v_ress, 'change_de_sujet', v_chgt,
      'demande_explicite', v_aide, 'mot_exercice', v_exo,
      'question_en_attente', p_question_en_attente, 'exercice_offert', p_exercice_offert,
      'diagnostic_suspendu', v_susp,
      'signal_incertain', (p_qualif->'porte'->>'retenu') = 'false' or (p_qualif->'intention'->>'retenu') = 'false',
      'version_jev', p_qualif->>'version')));
end $$;

create or replace function public.kg_intention_journaliser(p_obs_id bigint, p_rejoue boolean default false)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare o record; v_prec text; v_q boolean := false; v_x boolean := false; r jsonb;
begin
  select id, cree_le, session_id, membre_id, message, qualif_jev into o from public.nils_comprehension_obs where id = p_obs_id;
  if o.id is null or o.qualif_jev is null or jsonb_typeof(o.qualif_jev) <> 'object' or o.qualif_jev ? 'erreur' then return; end if;
  select j.intention into v_prec from public.kg_intention_journal j
   where j.session_id = o.session_id and j.obs_id < o.id order by j.obs_id desc limit 1;
  if not p_rejoue then
    select e.question_posee is not null, coalesce(cardinality(e.exercice_offert), 0) > 0 into v_q, v_x
      from public.nils_orch_etat e where e.session_id = o.session_id;
  end if;
  r := public.kg_intention(o.qualif_jev, o.message, v_prec, coalesce(v_q, false), coalesce(v_x, false));
  insert into public.kg_intention_journal(obs_id, message_le, session_id, membre_id, intention, regle, version_regle, graphe_interviendrait, emotion, signaux, rejoue)
  values (o.id, o.cree_le, o.session_id, o.membre_id, r->>'intention', r->>'regle', 'v2.1', (r->>'graphe_interviendrait')::boolean, r->>'emotion', r->'signaux', p_rejoue)
  on conflict (obs_id) do update set intention = excluded.intention, regle = excluded.regle, version_regle = excluded.version_regle,
    graphe_interviendrait = excluded.graphe_interviendrait, emotion = excluded.emotion, signaux = excluded.signaux, cree_le = now();
exception when others then
  return;
end $$;
revoke all on function public.kg_intention_journaliser(bigint, boolean) from public, anon, authenticated;
revoke all on function public.kg_intention(jsonb, text, text, boolean, boolean) from public, anon, authenticated;
grant execute on function public.kg_intention(jsonb, text, text, boolean, boolean) to service_role;
grant execute on function public.kg_intention_journaliser(bigint, boolean) to service_role;

create or replace view public.kg_v_intention_jour with (security_invoker = true) as
  select (message_le at time zone 'Europe/Paris')::date as jour, rejoue, intention, regle,
         count(*) as messages, count(*) filter (where emotion in ('frustre','tres_frustre')) as dont_frustres,
         count(*) filter (where (signaux->>'signal_incertain')::boolean) as dont_signal_incertain
  from public.kg_intention_journal group by 1, 2, 3, 4;
revoke all on public.kg_v_intention_jour from anon, authenticated;
