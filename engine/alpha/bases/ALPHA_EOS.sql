-- =====================================================================================================
-- NILS ENGINE — Installation Alpha EOS (CONTRAT_ALPHA §1.2)
-- Assemble par engine\alpha\bases\assembler_bases.js. Aucun mot de passe, aucune valeur reelle.
-- Les tarifs ne sont plus saisis ici (inseres ensuite par POSEIDON via pg_alpha ajuster).
-- Repere a remplacer dans l editeur seulement : <MON_COMPTE>.
-- =====================================================================================================
begin;

-- =====================================================================================================
-- NILS — EOS Production : espace d'écriture ENGINE (schéma engine + rôle nils_engine)   CORE, 04/12/2026, v1.1
-- Fichier : 20261204_02_eos_engine_NON_APPLIQUEE.sql
-- STATUT : NON APPLIQUÉE. À appliquer par Kris seulement, sur EOS Production, après son accord.
-- v1.1 (ZEUS M4, M5, M8) : la consultation EOS est sortie dans 02a. Aucun contrôle GraphRAG ici : un échec du
-- pré-contrôle GraphRAG (02a) n'empêche plus la création d'engine. Arrêt si l'un des objets NILS existe déjà.
-- Ordre EOS : 02 -> 02a -> 03.   Retour : 02c (détruit engine et nils_engine ; passer 02b avant si 02a est appliquée).
-- =====================================================================================================

-- 0. Contrôle préalable (M4)
do $$
declare deja text[] := '{}';
begin
  if exists (select 1 from pg_namespace where nspname = 'nils_consultation') then deja := deja || 'schéma nils_consultation'::text; end if;
  if exists (select 1 from pg_namespace where nspname = 'engine')            then deja := deja || 'schéma engine'::text; end if;
  if exists (select 1 from pg_roles where rolname = 'nils_passerelle')       then deja := deja || 'rôle nils_passerelle'::text; end if;
  if exists (select 1 from pg_roles where rolname = 'nils_engine')           then deja := deja || 'rôle nils_engine'::text; end if;
  if cardinality(deja) > 0 then
    raise exception 'Migration arrêtée : objets déjà présents : %. Passer d''abord le retour arrière ou vérifier la base visée.', deja;
  end if;
end $$;

-- 1. Espace d'écriture ENGINE (aucune donnée métier ; identifiants pseudonymes seulement)
create schema engine;
revoke all on schema engine from public, anon, authenticated;

create table engine.sessions (
  id         text primary key,                     -- identifiant de session ENGINE
  membre     text not null,
  canal      text,
  cree_le    timestamptz not null default now(),
  maj_le     timestamptz not null default now(),
  meta       jsonb not null default '{}'::jsonb
);
create table engine.etat (               -- état conversationnel courant (une ligne par session)
  session_id text primary key references engine.sessions(id) on delete cascade,
  tour       int not null default 0,
  etat       jsonb not null default '{}'::jsonb,
  maj_le     timestamptz not null default now()
);
create table engine.journal (            -- échanges et appels de compétences (journalisation expérimentale, Mérite compris)
  id         bigint generated always as identity primary key,
  session_id text references engine.sessions(id) on delete cascade,
  tour       int,
  competence text,
  entree     jsonb,
  sortie     jsonb,
  cree_le    timestamptz not null default now()
);
create index journal_session_idx on engine.journal (session_id, tour);
create table engine.traces (             -- mesures (latence, jetons, coûts, décisions d'aiguillage)
  id         bigint generated always as identity primary key,
  session_id text references engine.sessions(id) on delete cascade,
  tour       int,
  type       text not null,
  donnees    jsonb not null default '{}'::jsonb,
  cree_le    timestamptz not null default now()
);
create index traces_session_idx on engine.traces (session_id, tour);
create table engine.objectifs (
  id         bigint generated always as identity primary key,
  membre     text not null,
  objet      jsonb not null,
  statut     text not null default 'actif',
  cree_le    timestamptz not null default now(),
  maj_le     timestamptz not null default now()
);
create index objectifs_membre_idx on engine.objectifs (membre, statut);

do $$ declare t text; begin
  foreach t in array array['sessions','etat','journal','traces','objectifs'] loop
    execute format('alter table engine.%I enable row level security', t);
    execute format('revoke all on engine.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- 2. Rôle de connexion ENGINE (sans mot de passe ici)
create role nils_engine login noinherit nocreatedb nocreaterole noreplication connection limit 10;
alter role nils_engine set statement_timeout = '10s';
alter role nils_engine set idle_in_transaction_session_timeout = '15s';
grant usage on schema engine to nils_engine;
grant select, insert, update, delete on all tables in schema engine to nils_engine;
do $$ declare t text; begin
  foreach t in array array['sessions','etat','journal','traces','objectifs'] loop
    execute format('create policy engine_acces on engine.%I to nils_engine using (true) with check (true)', t);
  end loop;
end $$;


-- APRÈS application (Kris) :
--   alter role nils_engine password '<choisi par Kris, saisi seulement dans n8n>';

-- =====================================================================================================
-- NILS — EOS Production : cycle des tours d'ENGINE dans le schéma engine (M6)        CORE, 04/12/2026
-- Fichier : 20261204_03_eos_engine_orchestration_tours_NON_APPLIQUEE.sql
-- STATUT : NON APPLIQUÉE. Après 02 (schéma engine, rôle nils_engine). Indépendante de 02a.
-- Transposition À L'IDENTIQUE de l'existant EOS Recette (relu le 04/12/2026, lecture seule du catalogue) :
--   tables  public.nils_orch_etat, public.nils_orch_tours            -> engine.orch_etat, engine.orch_tours
--   fonctions public.nils_tour_reserver / _tenter / _valider / _liberer / _abandonner / _inscrire_fiche,
--             public._nils_tour_attribuer / _menage, public.nils_session_fusionner,
--             public._nils_sans_cle / _remplacer_ou_ajouter / _garder_derniers  -> engine.<même nom sans « nils_ »>
-- Mêmes colonnes, contraintes, index, corps (seuls les noms qualifiés changent), mêmes règles :
--   réservation par session (verrou de ligne sur orch_etat), jeton + bail, client_msg_id unique par session
--   (idempotence : doublon_termine / doublon_en_cours / relance d'un tour échoué), file ordonnée par id,
--   statuts recu / en_attente / en_cours / termine / echec / expire / perime, validation conditionnée au jeton et au
--   bail, fusion idempotente de l'état de session (deltas_appliques).
-- Ajouts : purge réglable (engine.parametres.purge_jours = 30) et droits limités à nils_engine.
-- Hors périmètre (laissés à leurs propriétaires) : carnet, ordre/mnémo, règles, qualification (MNÉMO reste indépendant).
-- Retour : 20261204_03b_eos_engine_orchestration_tours_RETOUR.sql   (destructif pour les tours et l'état)
-- AV-IDENTITE (D-483, D-485 ; DEVOS) : version 1.2, fichier neuf. NON APPLIQUÉE, NON QUALIFIÉE, jamais essayée sur PostgreSQL.
-- Copie du fichier 03 de CORE ; seul ajout : la table engine.tarifs_modeles (précontrôle, droits). Remplace 03 ; retour : 03b v1.2.
-- =====================================================================================================

-- 0. Contrôle préalable
do $$
declare e text[] := '{}';
begin
  if not exists (select 1 from pg_namespace where nspname = 'engine') then e := e || 'schéma engine absent : appliquer 02'::text; end if;
  if not exists (select 1 from pg_roles where rolname = 'nils_engine') then e := e || 'rôle nils_engine absent : appliquer 02'::text; end if;
  if to_regclass('engine.orch_etat') is not null or to_regclass('engine.orch_tours') is not null or to_regclass('engine.parametres') is not null or to_regclass('engine.tarifs_modeles') is not null
    then e := e || 'tables d''orchestration déjà présentes'::text; end if;
  if cardinality(e) > 0 then raise exception 'Migration arrêtée : %', e; end if;
end $$;

-- 1. Tables (colonnes et contraintes reprises de nils_orch_etat / nils_orch_tours)
create table engine.orch_etat (
  session_id           text primary key,
  membre_id            text,
  app                  text,
  dernier_domaine      text,
  derniere_question_id text,
  contexte_stats       text,
  maj_le               timestamptz not null default now(),
  epreuve_courante     jsonb,
  epreuve_maj_le       timestamptz,
  noeud_courant        text,
  causes_restantes     text[],
  question_posee       text,
  exercice_offert      text[],
  graphe_maj_le        timestamptz,
  session              jsonb not null default '{"v": 2, "seq": 0, "audit": [], "faits": [], "sujet": null, "oublis": [], "conseils": [], "decisions": [], "questions": [], "preferences": [], "sujets_fermes": [], "a_purger_mnemo": [], "deltas_appliques": []}'::jsonb,
  version              integer not null default 0,
  tour_en_cours        bigint,
  jeton_tour           uuid,
  bail_jusqua          timestamptz
);
create table engine.orch_tours (
  id              bigint generated by default as identity primary key,
  session_id      text not null,
  membre_id       text,
  app             text,
  message         text,
  methode         text,
  domaine         text,
  question_id     text,
  statut_analyse  text,
  motifs          text[],
  duree_ms        integer,
  cree_le         timestamptz not null default now(),
  reponse         text,
  ui_type         text,
  client_msg_id   text,
  statut          text check (statut is null or statut = any (array['recu','en_attente','en_cours','termine','echec','expire','perime'])),
  jeton           uuid,
  tentatives      integer not null default 0,
  attente_depuis  timestamptz,
  debut_le        timestamptz,
  fin_le          timestamptz,
  lecture         jsonb,
  plan            jsonb,
  appels          jsonb,
  moteur          text,
  masque_memoire  boolean not null default false,
  fiche_id        text
);
create index orch_tours_membre_idx   on engine.orch_tours (membre_id, cree_le desc);
create index orch_tours_membre_jour  on engine.orch_tours (membre_id, domaine, cree_le desc);
create index orch_tours_session_idx  on engine.orch_tours (session_id, id desc);
create unique index orch_tours_client_msg_uniq on engine.orch_tours (session_id, client_msg_id) where client_msg_id is not null;
create index orch_tours_session_file on engine.orch_tours (session_id, id) where statut = any (array['recu','en_attente','en_cours']);
create index orch_tours_purge_idx    on engine.orch_tours (cree_le) where statut = any (array['termine','echec','expire','perime']);

create table engine.parametres (
  cle    text primary key,
  valeur jsonb not null,
  maj_le timestamptz not null default now()
);
insert into engine.parametres (cle, valeur) values ('purge_jours', '30');

-- Tarifs des modèles lus par l'entrée (AV-IDENTITE §2.3) : écrits par Kris seul (postgres), lus par ENGINE.
create table engine.tarifs_modeles (
  motif          text not null,
  entree         numeric not null check (entree > 0),
  sortie         numeric not null check (sortie > 0),
  cache_lecture  numeric not null check (cache_lecture >= 0),
  cache_ecriture numeric not null check (cache_ecriture > 0),
  depuis         timestamptz not null default now(),
  primary key (motif, depuis)
);

-- 2. Fonctions utilitaires de l'état de session (corps identiques)
create function engine._garder_derniers(p_arr jsonb, p_n integer) returns jsonb language sql immutable set search_path to '' as $function$
  select coalesce((select jsonb_agg(x order by o)
                   from (select x, o from jsonb_array_elements(coalesce(p_arr, '[]'::jsonb)) with ordinality t(x, o)
                         order by o desc limit greatest(p_n, 0)) s), '[]'::jsonb);
$function$;

create function engine._remplacer_ou_ajouter(p_arr jsonb, p_champ text, p_elem jsonb) returns jsonb language sql immutable set search_path to '' as $function$
  select case
    when p_elem->>p_champ is not null and exists (select 1 from jsonb_array_elements(coalesce(p_arr, '[]'::jsonb)) x where x->>p_champ = p_elem->>p_champ)
      then (select jsonb_agg(case when x->>p_champ = p_elem->>p_champ then p_elem else x end order by o)
            from jsonb_array_elements(p_arr) with ordinality t(x, o))
    else coalesce(p_arr, '[]'::jsonb) || jsonb_build_array(p_elem) end;
$function$;

create function engine._sans_cle(p_arr jsonb, p_cle text) returns jsonb language sql immutable set search_path to '' as $function$
  select coalesce((select jsonb_agg(x order by o) from jsonb_array_elements(coalesce(p_arr, '[]'::jsonb)) with ordinality t(x, o)
                   where (x->>'cle') is distinct from p_cle and not coalesce(x->'cles' ? p_cle, false)), '[]'::jsonb);
$function$;

create function engine.session_fusionner(p_etat jsonb, p_delta jsonb, p_tour_id bigint default null::bigint)
returns jsonb language plpgsql immutable set search_path to '' as $function$
declare
  e jsonb := coalesce(p_etat, '{}'::jsonb);
  op jsonb; k text; seq bigint; elem jsonb; ancien jsonb;
begin
  if p_tour_id is not null and coalesce(e->'deltas_appliques', '[]'::jsonb) @> jsonb_build_array(p_tour_id) then
    return e;
  end if;
  seq := coalesce((e->>'seq')::bigint, 0);
  for op in select x from jsonb_array_elements(coalesce(p_delta, '[]'::jsonb)) x loop
    if (op ? 'sujet_id') and coalesce(e->'sujets_fermes', '[]'::jsonb) @> jsonb_build_array(op->'sujet_id') then continue; end if;
    k := op->>'cle';
    seq := seq + 1;
    elem := (op - 'op') || jsonb_build_object('tour_id', p_tour_id, 'seq', seq);
    case op->>'op'
      when 'fait', 'corriger' then
        if exists (select 1 from jsonb_array_elements(coalesce(e->'oublis', '[]'::jsonb)) o
                   where o->>'cle' = k and (p_tour_id is null or (o->>'tour_id')::bigint >= p_tour_id)) then continue; end if;
        e := jsonb_set(e, '{oublis}', engine._sans_cle(e->'oublis', k));
        select x into ancien from jsonb_array_elements(coalesce(e->'faits', '[]'::jsonb)) x where x->>'cle' = k limit 1;
        if ancien is not null and (ancien->'valeur') is distinct from (op->'valeur') then
          e := jsonb_set(e, '{audit}', coalesce(e->'audit', '[]'::jsonb) || jsonb_build_array(jsonb_build_object(
                 'cle', k, 'ancienne', ancien->'valeur', 'nouvelle', op->'valeur', 'tour_id', p_tour_id, 'seq', seq,
                 'nature', case when op->>'op' = 'corriger' then 'correction' else 'mise_a_jour' end)));
        end if;
        e := jsonb_set(e, '{faits}', engine._sans_cle(e->'faits', k)
               || jsonb_build_array(elem || jsonb_build_object('source', case when op->>'op' = 'corriger' then 'correction' else coalesce(op->>'source', 'declare') end)));
      when 'preference' then
        e := jsonb_set(e, '{preferences}', engine._sans_cle(e->'preferences', k) || jsonb_build_array(elem));
      when 'decision' then e := jsonb_set(e, '{decisions}', engine._remplacer_ou_ajouter(e->'decisions', 'id', elem));
      when 'question' then e := jsonb_set(e, '{questions}', engine._remplacer_ou_ajouter(e->'questions', 'id', elem));
      when 'conseil' then e := jsonb_set(e, '{conseils}', engine._remplacer_ou_ajouter(e->'conseils', 'id', elem));
      when 'repondre' then
        e := jsonb_set(e, '{questions}', coalesce((select jsonb_agg(case when q->>'id' = op->>'question_id'
               then q || jsonb_build_object('reponse', op->'valeur', 'reponse_tour_id', p_tour_id) else q end order by o)
               from jsonb_array_elements(e->'questions') with ordinality t(q, o)), '[]'::jsonb));
      when 'sujet' then e := jsonb_set(e, '{sujet}', elem);
      when 'fermer_sujet' then
        e := jsonb_set(e, '{sujets_fermes}', coalesce(e->'sujets_fermes', '[]'::jsonb) || jsonb_build_array(op->'sujet_id'));
      when 'supprimer' then
        e := jsonb_set(e, '{faits}', engine._sans_cle(e->'faits', k));
        e := jsonb_set(e, '{preferences}', engine._sans_cle(e->'preferences', k));
        e := jsonb_set(e, '{decisions}', engine._sans_cle(e->'decisions', k));
        e := jsonb_set(e, '{questions}', engine._sans_cle(e->'questions', k));
        e := jsonb_set(e, '{conseils}', engine._sans_cle(e->'conseils', k));
        e := jsonb_set(e, '{audit}', engine._sans_cle(e->'audit', k));
        if coalesce(e->'sujet'->'cles' ? k, false) then e := jsonb_set(e, '{sujet,resume}', 'null'::jsonb); end if;
        e := jsonb_set(e, '{oublis}', engine._sans_cle(e->'oublis', k) || jsonb_build_array(jsonb_build_object('cle', k, 'tour_id', p_tour_id, 'seq', seq)));
        e := jsonb_set(e, '{a_purger_mnemo}', coalesce(e->'a_purger_mnemo', '[]'::jsonb) || jsonb_build_array(jsonb_build_object('cle', k, 'tour_id', p_tour_id)));
      else null;
    end case;
  end loop;
  e := jsonb_set(e, '{seq}', to_jsonb(seq));
  e := jsonb_set(e, '{faits}', engine._garder_derniers(e->'faits', 12));
  e := jsonb_set(e, '{decisions}', engine._garder_derniers(e->'decisions', 6));
  e := jsonb_set(e, '{questions}', engine._garder_derniers(e->'questions', 12));
  e := jsonb_set(e, '{conseils}', engine._garder_derniers(e->'conseils', 8));
  e := jsonb_set(e, '{preferences}', engine._garder_derniers(e->'preferences', 12));
  e := jsonb_set(e, '{audit}', engine._garder_derniers(e->'audit', 20));
  e := jsonb_set(e, '{oublis}', engine._garder_derniers(e->'oublis', 50));
  e := jsonb_set(e, '{sujets_fermes}', engine._garder_derniers(e->'sujets_fermes', 20));
  if p_tour_id is not null then
    e := jsonb_set(e, '{deltas_appliques}', engine._garder_derniers(coalesce(e->'deltas_appliques', '[]'::jsonb) || jsonb_build_array(p_tour_id), 50));
  end if;
  return e;
end $function$;

-- 3. Cycle des tours (corps identiques ; seuls les noms qualifiés changent)
create function engine._tour_menage(p_session text, p_attente_max_s integer) returns void language plpgsql set search_path to '' as $function$
declare v record;
begin
  select * into v from engine.orch_etat where session_id = p_session;
  if v.tour_en_cours is not null and v.bail_jusqua < clock_timestamp() then
    update engine.orch_tours set statut = 'expire', fin_le = clock_timestamp()
     where id = v.tour_en_cours and jeton = v.jeton_tour and statut = 'en_cours';
    update engine.orch_etat set tour_en_cours = null, jeton_tour = null, bail_jusqua = null where session_id = p_session;
  end if;
  update engine.orch_tours set statut = 'expire', fin_le = clock_timestamp()
   where session_id = p_session and statut in ('recu', 'en_attente') and attente_depuis < clock_timestamp() - make_interval(secs => p_attente_max_s);
end $function$;

create function engine._tour_attribuer(p_session text, p_tour_id bigint, p_bail_s integer) returns jsonb language plpgsql set search_path to '' as $function$
declare v record; v_premier bigint; v_jeton uuid; v_rang int;
begin
  select * into v from engine.orch_etat where session_id = p_session;
  select min(id) into v_premier from engine.orch_tours where session_id = p_session and statut in ('recu', 'en_attente');
  if v.tour_en_cours is null and v_premier = p_tour_id then
    v_jeton := gen_random_uuid();
    update engine.orch_etat set tour_en_cours = p_tour_id, jeton_tour = v_jeton, bail_jusqua = clock_timestamp() + make_interval(secs => p_bail_s)
     where session_id = p_session;
    update engine.orch_tours set statut = 'en_cours', jeton = v_jeton, debut_le = clock_timestamp(), tentatives = tentatives + 1 where id = p_tour_id;
    return jsonb_build_object('resultat', 'reserve', 'tour_id', p_tour_id, 'jeton', v_jeton, 'version', v.version, 'session', v.session);
  end if;
  update engine.orch_tours set statut = 'en_attente' where id = p_tour_id and statut = 'recu';
  select count(*) into v_rang from engine.orch_tours where session_id = p_session and statut in ('recu', 'en_attente') and id < p_tour_id;
  return jsonb_build_object('resultat', 'en_attente', 'tour_id', p_tour_id, 'devant', v_rang + case when v.tour_en_cours is null then 0 else 1 end);
end $function$;

create function engine.tour_reserver(p_session text, p_membre text, p_client_msg_id text, p_message text, p_bail_s integer default 75, p_attente_max_s integer default 90)
returns jsonb language plpgsql set search_path to '' as $function$
declare v_id bigint; v_ex record;
begin
  if p_session is null or length(p_session) > 100 then raise exception 'session invalide'; end if;
  if p_client_msg_id is not null and length(p_client_msg_id) > 100 then raise exception 'client_msg_id invalide'; end if;
  insert into engine.orch_etat (session_id, membre_id, maj_le) values (p_session, p_membre, clock_timestamp()) on conflict (session_id) do nothing;
  perform 1 from engine.orch_etat where session_id = p_session for update;
  perform engine._tour_menage(p_session, p_attente_max_s);
  if p_client_msg_id is not null then
    insert into engine.orch_tours (session_id, membre_id, message, client_msg_id, statut, attente_depuis)
    values (p_session, p_membre, p_message, p_client_msg_id, 'recu', clock_timestamp())
    on conflict (session_id, client_msg_id) where client_msg_id is not null do nothing
    returning id into v_id;
    if v_id is null then
      select id, statut, reponse into v_ex from engine.orch_tours
       where session_id = p_session and client_msg_id = p_client_msg_id for update;
      if v_ex.statut = 'termine' then
        return jsonb_build_object('resultat', 'doublon_termine', 'tour_id', v_ex.id, 'reponse', v_ex.reponse);
      elsif v_ex.statut in ('recu', 'en_attente', 'en_cours') then
        return jsonb_build_object('resultat', 'doublon_en_cours', 'tour_id', v_ex.id, 'statut', v_ex.statut);
      end if;
      update engine.orch_tours set statut = 'recu', attente_depuis = clock_timestamp(), jeton = null
       where id = v_ex.id and statut in ('echec', 'expire', 'perime');
      v_id := v_ex.id;
    end if;
  else
    insert into engine.orch_tours (session_id, membre_id, message, statut, attente_depuis)
    values (p_session, p_membre, p_message, 'recu', clock_timestamp()) returning id into v_id;
  end if;
  return engine._tour_attribuer(p_session, v_id, p_bail_s);
end $function$;

create function engine.tour_tenter(p_session text, p_tour_id bigint, p_bail_s integer default 75, p_attente_max_s integer default 90)
returns jsonb language plpgsql set search_path to '' as $function$
declare v_t record;
begin
  perform 1 from engine.orch_etat where session_id = p_session for update;
  if not found then return jsonb_build_object('resultat', 'inconnu', 'tour_id', p_tour_id); end if;
  perform engine._tour_menage(p_session, p_attente_max_s);
  select id, statut, reponse into v_t from engine.orch_tours where id = p_tour_id and session_id = p_session;
  if not found then return jsonb_build_object('resultat', 'inconnu', 'tour_id', p_tour_id); end if;
  if v_t.statut = 'termine' then return jsonb_build_object('resultat', 'doublon_termine', 'tour_id', p_tour_id, 'reponse', v_t.reponse); end if;
  if v_t.statut not in ('recu', 'en_attente') then return jsonb_build_object('resultat', v_t.statut, 'tour_id', p_tour_id); end if;
  return engine._tour_attribuer(p_session, p_tour_id, p_bail_s);
end $function$;

create function engine.tour_valider(p_session text, p_tour_id bigint, p_jeton uuid, p_delta jsonb, p_reponse text, p_journal jsonb default '{}'::jsonb)
returns jsonb language plpgsql set search_path to '' as $function$
declare v record; n int; j jsonb := coalesce(p_journal, '{}'::jsonb);
begin
  select * into v from engine.orch_etat where session_id = p_session for update;
  if not found or v.tour_en_cours is distinct from p_tour_id or v.jeton_tour is distinct from p_jeton or v.bail_jusqua < clock_timestamp() then
    update engine.orch_tours set statut = 'perime', fin_le = clock_timestamp()
     where id = p_tour_id and session_id = p_session and jeton = p_jeton and statut = 'en_cours';
    return jsonb_build_object('resultat', 'perime', 'tour_id', p_tour_id);
  end if;
  update engine.orch_tours
     set statut = 'termine', reponse = p_reponse, fin_le = clock_timestamp(),
         lecture = j->'lecture', plan = j->'plan', appels = j->'appels', moteur = j->>'moteur',
         methode = coalesce(j->>'methode', methode), domaine = coalesce(j->>'domaine', domaine),
         motifs = coalesce((select array_agg(x) from jsonb_array_elements_text(j->'motifs') x), motifs),
         ui_type = coalesce(j->>'ui_type', ui_type), duree_ms = coalesce((j->>'duree_ms')::int, duree_ms)
   where id = p_tour_id and session_id = p_session and jeton = p_jeton and statut = 'en_cours';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'tour % incohérent avec le bail de la session %', p_tour_id, p_session; end if;
  update engine.orch_etat
     set session = engine.session_fusionner(session, p_delta, p_tour_id), version = version + 1,
         tour_en_cours = null, jeton_tour = null, bail_jusqua = null, maj_le = clock_timestamp()
   where session_id = p_session;
  return jsonb_build_object('resultat', 'valide', 'tour_id', p_tour_id, 'version', v.version + 1);
end $function$;

create function engine.tour_liberer(p_session text, p_tour_id bigint, p_jeton uuid) returns jsonb language plpgsql set search_path to '' as $function$
declare v record; n int;
begin
  select * into v from engine.orch_etat where session_id = p_session for update;
  update engine.orch_tours set statut = 'echec', fin_le = clock_timestamp()
   where id = p_tour_id and session_id = p_session and jeton = p_jeton and statut = 'en_cours';
  get diagnostics n = row_count;
  if n = 1 and v.tour_en_cours = p_tour_id and v.jeton_tour = p_jeton then
    update engine.orch_etat set tour_en_cours = null, jeton_tour = null, bail_jusqua = null where session_id = p_session;
  end if;
  return jsonb_build_object('resultat', case when n = 1 then 'libere' else 'sans_effet' end, 'tour_id', p_tour_id);
end $function$;

create function engine.tour_abandonner(p_session text, p_tour_id bigint) returns jsonb language plpgsql set search_path to '' as $function$
declare n int;
begin
  perform 1 from engine.orch_etat where session_id = p_session for update;
  update engine.orch_tours set statut = 'expire', fin_le = clock_timestamp()
   where id = p_tour_id and session_id = p_session and statut in ('recu', 'en_attente');
  get diagnostics n = row_count;
  return jsonb_build_object('resultat', case when n = 1 then 'abandonne' else 'sans_effet' end, 'tour_id', p_tour_id);
end $function$;

create function engine.tour_inscrire_fiche(p_session text, p_tour_id bigint, p_membre text, p_fiche text) returns jsonb language plpgsql set search_path to '' as $function$
declare n int;
begin
  if p_fiche is null then return jsonb_build_object('resultat','refuse','motif','fiche_absente'); end if;
  update engine.orch_tours set fiche_id = p_fiche where id = p_tour_id and session_id = p_session and membre_id = p_membre and fiche_id is null and statut in ('en_cours');
  get diagnostics n = row_count;
  return jsonb_build_object('resultat', case when n=1 then 'inscrite' else 'sans_effet' end, 'tour_id', p_tour_id);
end $function$;

-- 4. Purge réglable (ajout) : tours terminés, état de session inactif, journal et traces au-delà de N jours.
--    N = argument, sinon engine.parametres.purge_jours (30). Les objectifs ne sont jamais purgés.
--    Un tour en cours ou en file n'est jamais supprimé ; une session avec un tour en cours non plus.
create function engine.purger(p_jours integer default null) returns jsonb language plpgsql set search_path to '' as $function$
declare
  j int := coalesce(p_jours, (select (valeur #>> '{}')::int from engine.parametres where cle = 'purge_jours'), 30);
  limite timestamptz;
  n_tours int; n_etat int; n_journal int; n_traces int; n_sessions int;
begin
  if j < 1 then raise exception 'purge refusée : durée de conservation < 1 jour'; end if;
  limite := now() - make_interval(days => j);
  delete from engine.orch_tours where cree_le < limite and statut in ('termine', 'echec', 'expire', 'perime');
  get diagnostics n_tours = row_count;
  delete from engine.orch_etat e where e.maj_le < limite and e.tour_en_cours is null
     and not exists (select 1 from engine.orch_tours t where t.session_id = e.session_id and t.statut in ('recu', 'en_attente', 'en_cours'));
  get diagnostics n_etat = row_count;
  delete from engine.journal where cree_le < limite;  get diagnostics n_journal = row_count;
  delete from engine.traces  where cree_le < limite;  get diagnostics n_traces = row_count;
  delete from engine.sessions s where s.maj_le < limite
     and not exists (select 1 from engine.orch_etat e where e.session_id = s.id);
  get diagnostics n_sessions = row_count;
  return jsonb_build_object('jours', j, 'avant', limite, 'tours', n_tours, 'etats', n_etat, 'journal', n_journal, 'traces', n_traces, 'sessions', n_sessions);
end $function$;

-- 5. Droits : nils_engine seul (RLS active, politique dédiée), rien pour les rôles applicatifs
do $$ declare t text; begin
  foreach t in array array['orch_etat','orch_tours','parametres','tarifs_modeles'] loop
    execute format('alter table engine.%I enable row level security', t);
    execute format('revoke all on engine.%I from public, anon, authenticated', t);
    execute format('create policy engine_acces on engine.%I to nils_engine using (true) with check (true)', t);
  end loop;
end $$;
grant select, insert, update, delete on engine.orch_etat, engine.orch_tours to nils_engine;
grant select on engine.parametres to nils_engine;            -- la durée de purge se règle par Kris (postgres), pas par ENGINE
grant select on engine.tarifs_modeles to nils_engine;        -- lecture seule : les tarifs sont saisis par Kris
revoke all on all functions in schema engine from public;
grant execute on all functions in schema engine to nils_engine;


-- Planification de la purge (au choix, aucune nouvelle infrastructure) :
--   n8n : un nœud Postgres « EOS — nils_engine » dans un workflow planifié existant : select engine.purger();
--   ou, si pg_cron est déjà actif sur EOS : select cron.schedule('engine_purge', '17 3 * * *', 'select engine.purger()');
-- Régler la durée : update engine.parametres set valeur = '45', maj_le = now() where cle = 'purge_jours';

-- NILS — EOS Production : retrait d’EXECUTE à PUBLIC sur les fonctions SECURITY DEFINER qui écrivent (02d)
-- STATUT : NON APPLIQUÉE. Retour : 20261204_02d_eos_definer_sans_public_RETOUR.sql
-- Produit par engine\mise_en_service\build\generer_02d.js, à partir du CSV Q2 EOS (SHA-256 a78fe6b91bc3a58e4624b97df9a4fcf5cb35be0b2420a735d3dd2215315032bf).
-- Fonctions : 8 traitées ; 0 déclencheurs écartés ; 0 lignes « ecrit_probable » seules, NON traitées.
-- AJUSTÉ (REL-AN, D-489) par engine\releve_prod\build\ajuster_02d_appelants.js : accès nommés supplémentaires à
-- lab_dev, lab_eval_rw (EOS_APPELANTS.csv, SHA-256 98e035e428eab4a249317ab59b916e9373f422faf07c9c339b0d198e92ea1fe3).
-- Ils tenaient leur droit d'exécuter de PUBLIC. Que ces deux rôles appellent CES fonctions n'est PAS établi par le relevé.
-- JAMAIS ESSAYÉ SUR UNE BASE. À relire avant l'avis unique.

-- 0. Le relevé est encore exact, sinon arrêt sans rien changer
do $$
declare v record; p oid; ecarts text[] := '{}';
begin
  for v in select * from (values
    ('lab_eval.creer_unites_b(text[])', '(defaut)'),
    ('lab_eval.d0_enregistrer(jsonb)', '(defaut)'),
    ('lab_eval.d0_prendre()', '(defaut)'),
    ('lab_eval.p4_enregistrer(jsonb)', '(defaut)'),
    ('lab_eval.p4_prendre(text)', '(defaut)'),
    ('lab_eval.p4q_ecrire_entree(jsonb)', '(defaut)'),
    ('lab_eval.p4q_enregistrer(jsonb)', '(defaut)'),
    ('lab_eval.p4q_prendre(text)', '(defaut)')
  ) as t(s, acl)
  loop
    p := to_regprocedure(v.s);
    if p is null then ecarts := ecarts || ('absente : ' || v.s);
    elsif not exists (select 1 from pg_proc where oid = p and prosecdef and prokind = 'f' and prorettype <> 'trigger'::regtype) then ecarts := ecarts || ('nature changée : ' || v.s);
    elsif (select coalesce(proacl::text, '(defaut)') from pg_proc where oid = p) <> v.acl then ecarts := ecarts || ('droits changés : ' || v.s);
    end if;
  end loop;
  if cardinality(ecarts) > 0 then raise exception 'Migration arrêtée, relevé à refaire : %', ecarts; end if;
end $$;

-- 1. Accès nommés d'abord, puis retrait à PUBLIC
grant execute on function lab_eval.creer_unites_b(text[]) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.creer_unites_b(text[]) from public;
grant execute on function lab_eval.d0_enregistrer(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.d0_enregistrer(jsonb) from public;
grant execute on function lab_eval.d0_prendre() to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.d0_prendre() from public;
grant execute on function lab_eval.p4_enregistrer(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4_enregistrer(jsonb) from public;
grant execute on function lab_eval.p4_prendre(text) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4_prendre(text) from public;
grant execute on function lab_eval.p4q_ecrire_entree(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4q_ecrire_entree(jsonb) from public;
grant execute on function lab_eval.p4q_enregistrer(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4q_enregistrer(jsonb) from public;
grant execute on function lab_eval.p4q_prendre(text) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4q_prendre(text) from public;

-- 2. Contrôle
do $$
declare s text; n int := 0;
begin
  foreach s in array array[
    'lab_eval.creer_unites_b(text[])',
    'lab_eval.d0_enregistrer(jsonb)',
    'lab_eval.d0_prendre()',
    'lab_eval.p4_enregistrer(jsonb)',
    'lab_eval.p4_prendre(text)',
    'lab_eval.p4q_ecrire_entree(jsonb)',
    'lab_eval.p4q_enregistrer(jsonb)',
    'lab_eval.p4q_prendre(text)']
  loop
    if has_function_privilege('public', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('anon', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('authenticated', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('lab_dev', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('lab_eval_rw', to_regprocedure(s), 'EXECUTE') then n := n + 1; end if;
  end loop;
  if n > 0 then raise exception 'Contrôle en échec sur % fonction(s) : annulation', n; end if;
end $$;

-- =====================================================================================================
-- 4. Role de deploiement EOS et transfert de propriete du schema engine (CONTRAT_ALPHA §1.2, §1.4)
-- =====================================================================================================
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then
    raise exception 'Installation arretee : role nils_deploiement_eos deja present';
  end if;
end $$;

create role nils_deploiement_eos login noinherit nocreatedb nocreaterole noreplication connection limit 3;
alter role nils_deploiement_eos set statement_timeout = '30s';
alter role nils_deploiement_eos set lock_timeout = '5s';
alter role nils_deploiement_eos set idle_in_transaction_session_timeout = '30s';
grant nils_deploiement_eos to postgres with set true, inherit true;
alter default privileges for role nils_deploiement_eos revoke execute on functions from public;

alter schema engine owner to nils_deploiement_eos;
do $$
declare
  r record;
begin
  for r in
    select c.relname
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'engine' and c.relkind in ('r','p','v','m','f')
     order by c.relname
  loop
    execute format('alter table engine.%I owner to nils_deploiement_eos', r.relname);
  end loop;
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'engine'
     order by p.oid::regprocedure::text
  loop
    execute format('alter function %s owner to nils_deploiement_eos', r.sig);
  end loop;
end $$;

-- =====================================================================================================
-- 5. Inscription conducteur_comptes (seule insertion : tarifs poses ensuite via pg_alpha ajuster)
-- =====================================================================================================
insert into engine.parametres (cle, valeur) values ('conducteur_comptes', jsonb_build_array('<MON_COMPTE>'));

-- =====================================================================================================
-- 6. Controles bloquants (CONTRAT_ALPHA §1.5 : nils_engine et nils_deploiement_eos)
-- =====================================================================================================
do $$
declare
  r record;
  v_app bigint;
  v_ecr bigint;
  v_bad bigint;
begin
  -- 6a. Controle C sur nils_engine
  select * into r from pg_roles where rolname = 'nils_engine';
  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolinherit then
    raise exception 'Controle C nils_engine : attributs invalides';
  end if;
  select count(*) into v_app from pg_auth_members m where m.member = r.oid;
  if v_app <> 0 then
    raise exception 'Controle C nils_engine : appartenances = % (attendu 0)', v_app;
  end if;
  select count(*) into v_ecr
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
     and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','nils_consultation')
     and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
     and has_function_privilege(r.oid, p.oid, 'execute');
  if v_ecr <> 0 then
    raise exception 'Controle C nils_engine : fonctions ecrivantes executables = % (attendu 0)', v_ecr;
  end if;

  -- 6b. Controle §1.5 sur nils_deploiement_eos (aucune exception net sur EOS)
  select * into r from pg_roles where rolname = 'nils_deploiement_eos';
  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolreplication or r.rolinherit then
    raise exception 'Controle §1.5 nils_deploiement_eos : attributs invalides';
  end if;
  select count(*) into v_app from pg_auth_members m where m.member = r.oid;
  if v_app <> 0 then
    raise exception 'Controle §1.5 nils_deploiement_eos : appartenances = % (attendu 0)', v_app;
  end if;
  select count(*) into v_bad
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where c.relkind in ('r','p','v','m','f')
     and n.nspname <> 'engine'
     and (has_table_privilege(r.oid, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
          or has_any_column_privilege(r.oid, c.oid, 'INSERT,UPDATE,REFERENCES'));
  if v_bad <> 0 then
    raise exception 'Controle §1.5 nils_deploiement_eos : privilege ecriture hors engine (%)', v_bad;
  end if;
  select count(*) into v_ecr
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
     and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','engine')
     and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
     and has_function_privilege(r.oid, p.oid, 'execute');
  if v_ecr <> 0 then
    raise exception 'Controle §1.5 nils_deploiement_eos : fonctions ecrivantes executables hors engine = %', v_ecr;
  end if;
  if exists (
    select 1 from pg_namespace n
     where n.nspname <> 'engine' and has_schema_privilege(r.oid, n.oid, 'CREATE')
  ) then
    raise exception 'Controle §1.5 nils_deploiement_eos : CREATE hors engine';
  end if;
  if not exists (select 1 from pg_namespace where nspname = 'engine' and nspowner = r.oid) then
    raise exception 'Controle §1.5 nils_deploiement_eos : schema engine non detenu par nils_deploiement_eos';
  end if;
  if exists (select 1 from pg_namespace where nspowner = r.oid and nspname <> 'engine')
     or exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relowner = r.oid and n.nspname <> 'engine')
     or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proowner = r.oid and n.nspname <> 'engine') then
    raise exception 'Controle §1.5 nils_deploiement_eos : propriete inattendue hors engine';
  end if;
  if not exists (select 1 from engine.parametres where cle = 'conducteur_comptes') then
    raise exception 'Controle §1.5 EOS : conducteur_comptes absent';
  end if;
end $$;

commit;
