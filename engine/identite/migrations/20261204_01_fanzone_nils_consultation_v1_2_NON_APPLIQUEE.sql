-- =====================================================================================================
-- NILS — Consultation maîtrisée de FanZone Production par ENGINE  (CORE, 04/12/2026, v1.1 : corrections ZEUS M2 M3 M4)
-- Fichier : 20261204_01_fanzone_nils_consultation_NON_APPLIQUEE.sql
-- STATUT : NON APPLIQUÉE. À appliquer par Kris seulement, sur FanZone Production, après son accord.
--
-- Ce que fait cette migration (et rien d'autre) :
--   1. schéma nils_consultation, invisible des rôles applicatifs ;
--   2. table comptes_alpha (liste fermée des comptes autorisés) ;
--   3. fonction nils_consultation.consulter(compte, fonction, arguments) : seule porte d'entrée ;
--      catalogue fermé de fonctions EXISTANTES, appelées telles quelles (aucune n'est modifiée) ;
--      mode L = transaction mise en lecture seule avant l'appel ;
--      mode A = écritures de cache / journal / tables temporaires annulées (sous-bloc annulé), puis lecture seule ;
--      identité imposée (request.jwt.claims : sub = compte, role = authenticated) ; tout paramètre
--      d'identité fourni par l'appelant est refusé ou remplacé ;
--   4. rôle de connexion nils_passerelle : seul droit = exécuter consulter. AUCUN mot de passe ici :
--      Kris le fixe lui-même (ALTER ROLE ... PASSWORD) et le saisit directement dans l'identifiant n8n.
-- Aucune donnée métier n'est lue ou modifiée par la migration. Aucune fonction existante n'est modifiée.
-- Retour arrière : 20261204_01b_fanzone_nils_consultation_RETOUR.sql
-- AV-IDENTITE (D-483, D-485 ; DEVOS) : version 1.2, fichier neuf. NON APPLIQUÉE, NON QUALIFIÉE, jamais essayée sur PostgreSQL.
-- Copie de la version 1.1 de CORE ; seul ajout : l'entrée « identite » du catalogue (mode L). Remplace la version 1.1 ; retour 01b inchangé.
-- =====================================================================================================
begin;

-- 0a. Contrôle préalable (M4) : rien ne doit exister déjà (ni consultation, ni objets EOS appliqués par erreur ici)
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

-- 0b. Contrôle préalable : les fonctions ouvertes existent avec les signatures attendues (relevé prod 04/12/2026)
do $$
declare s text; manquantes text[] := '{}';
begin
  foreach s in array array[
    'public.nils_calendrier(jsonb)', 'public.nils_analyse_carte(uuid,date)', 'public.nils_referentiels(jsonb)',
    'public.nils_mes_fiches_liees()', 'public.nils_merite_contexte()', 'public.nils_merite(jsonb,jsonb)',
    'public.nils_dossier(jsonb)', 'public.proto_dossier_epreuve(uuid,text,text)',
    'public.proto_lecture_contexte(uuid)', 'public.proto_dossier_joueur(uuid)',
    'public.chat_index_joue(integer)', 'public.chat_index_par_mois(integer)', 'public.chat_index_par_type()',
    'public.chat_classements(integer)', 'public.chat_points_merite(integer)', 'public.chat_mes_tournois(integer)',
    'public.chat_mes_tournois_bilan(integer)', 'public.chat_evolution(integer,integer)', 'public.chat_evolution_parties(integer)',
    'public.chat_forme_moment()', 'public.chat_analyse_epreuve(text)', 'public.chat_aller_retour_tournoi(text,integer)',
    'public.chat_gros_trous(text,integer)', 'public.chat_cout_gros_trous(text)', 'public.chat_tour1_tour2()',
    'public.chat_ou_je_perds(integer[],uuid)', 'public.chat_repere_nils_index(numeric,text,text)',
    'public.chat_referentiel_carte_score(integer,text,text)', 'public.chat_carte_tour(text,integer)',
    'public.chat_records(integer)', 'public.chat_repartition_scores(date,date,text,uuid)', 'public.chat_zone_score(date,date,text)',
    'public.chat_lecture_index(uuid,date,date,text,numeric,numeric)', 'public.chat_trajet_index(numeric,numeric)',
    'analytics.mon_joueur_id()']
  loop
    if to_regprocedure(s) is null then manquantes := manquantes || s; end if;
  end loop;
  if cardinality(manquantes) > 0 then
    raise exception 'Migration arrêtée : fonctions absentes ou signature changée : %', manquantes;
  end if;
end $$;

-- 1. Schéma
create schema nils_consultation;
revoke all on schema nils_consultation from public, anon, authenticated, service_role;

-- 2. Comptes Alpha
create table nils_consultation.comptes_alpha (
  compte    uuid primary key,                -- uuid du compte FanZone (auth.users.id = profiles.id)
  libelle   text not null,                   -- libellé interne, sans donnée personnelle
  actif     boolean not null default true,
  ajoute_le timestamptz not null default now()
);
alter table nils_consultation.comptes_alpha enable row level security;   -- aucune politique : illisible par les rôles applicatifs
revoke all on nils_consultation.comptes_alpha from public, anon, authenticated, service_role;

-- Premier compte Alpha : le compte de Kris. Remplacer <UUID_COMPTE_KRIS> au moment de l'application
-- (uuid visible dans Supabase > Authentication > Users). Ligne laissée en commentaire volontairement.
-- insert into nils_consultation.comptes_alpha (compte, libelle) values ('<UUID_COMPTE_KRIS>'::uuid, 'kris') on conflict do nothing;

-- 3a. Appel interne : catalogue fermé (aucun SQL dynamique). Non exécutable hors de consulter.
create or replace function nils_consultation._appeler(p_fonction text, a jsonb, p_compte uuid, p_joueur uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  i  int  := nullif(a->>'saison', '')::int;
  t  text := nullif(a->>'trn_id', '');
  tr int  := nullif(a->>'tour', '')::int;
begin
  case p_fonction
  -- ---------- mode L : lecture pure ----------
  when 'calendrier' then         -- membre imposé ; « membre » et « fiche » fournis par l'appelant sont retirés (M3)
    return public.nils_calendrier(jsonb_strip_nulls((a - 'membre' - 'fiche') || jsonb_build_object('membre', p_compte::text)));
  when 'analyse_carte' then
    if p_joueur is null then return jsonb_build_object('statut', 'aucune_fiche_liee'); end if;
    return public.nils_analyse_carte(p_joueur, nullif(a->>'date', '')::date);
  when 'referentiels'       then return public.nils_referentiels(a);
  when 'mes_fiches'         then return public.nils_mes_fiches_liees();
  when 'merite_contexte'    then return public.nils_merite_contexte();
  when 'index_joue'         then return public.chat_index_joue(i);
  when 'index_par_mois'     then return public.chat_index_par_mois(i);
  when 'index_par_type'     then return public.chat_index_par_type();
  when 'classements'        then return public.chat_classements(i);
  when 'points_merite'      then return public.chat_points_merite(i);
  when 'mes_tournois'       then
    return (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
              from public.chat_mes_tournois(coalesce(nullif(a->>'offset', '')::int, 0)) x);
  when 'mes_tournois_bilan' then return public.chat_mes_tournois_bilan(i);
  when 'evolution'          then return public.chat_evolution(nullif(a->>'saison_a', '')::int, nullif(a->>'saison_b', '')::int);
  when 'evolution_parties'  then return public.chat_evolution_parties(coalesce(nullif(a->>'n', '')::int, 10));
  when 'forme_moment'       then return public.chat_forme_moment();
  when 'analyse_epreuve'    then return public.chat_analyse_epreuve(t);
  when 'aller_retour_tournoi' then return public.chat_aller_retour_tournoi(t, tr);
  when 'gros_trous'         then return public.chat_gros_trous(t, tr);
  when 'cout_gros_trous'    then return public.chat_cout_gros_trous(t);
  when 'tour1_tour2'        then return public.chat_tour1_tour2();
  when 'ou_je_perds'        then   -- version à deux paramètres, joueur NULL : le joueur vient de l'identité imposée
    return public.chat_ou_je_perds(
             case when jsonb_typeof(a->'saisons') = 'array'
                  then array(select jsonb_array_elements_text(a->'saisons')::int) end, null::uuid);
  when 'repere_index'       then
    return (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
              from public.chat_repere_nils_index(nullif(a->>'index', '')::numeric, a->>'sexe', a->>'categorie') x);
  when 'referentiel_carte_score' then
    return public.chat_referentiel_carte_score(nullif(a->>'score', '')::int, coalesce(a->>'sexe', 'tous'), coalesce(a->>'categorie', 'toutes'));
  when 'dossier_epreuve'    then return public.proto_dossier_epreuve(p_compte, t, a->>'type');
  when 'lecture_contexte'   then return public.proto_lecture_contexte(p_compte);
  when 'identite'           then return jsonb_build_object('joueur_id', p_joueur, 'est_moi', p_joueur is not null);
  -- ---------- mode A : écritures annulées par consulter ----------
  when 'merite'             then return public.nils_merite(coalesce(a->'fiche', '{}'::jsonb), coalesce(a->'contexte', '{}'::jsonb) - 'joueur_id');
  when 'dossier'            then
    if p_joueur is null then return jsonb_build_object('statut', 'aucune_fiche_liee'); end if;
    return public.nils_dossier((a - 'joueur_id') || jsonb_build_object('joueur_id', p_joueur::text));
  when 'carte_tour'         then return public.chat_carte_tour(t, tr);
  when 'records'            then return public.chat_records(i);
  when 'repartition_scores' then
    return public.chat_repartition_scores(nullif(a->>'debut', '')::date, nullif(a->>'fin', '')::date, coalesce(a->>'portee', 'tout'), null::uuid);
  when 'zone_score'         then
    return public.chat_zone_score(nullif(a->>'debut', '')::date, nullif(a->>'fin', '')::date, coalesce(a->>'portee', 'tout'));
  when 'lecture_index'      then
    return public.chat_lecture_index(null::uuid, nullif(a->>'debut', '')::date, nullif(a->>'fin', '')::date,
             coalesce(a->>'portee', 'tout'), nullif(a->>'index_vise', '')::numeric, nullif(a->>'index_declare', '')::numeric);
  when 'trajet_index'       then
    return public.chat_trajet_index(nullif(a->>'index_vise', '')::numeric, nullif(a->>'index_depart', '')::numeric);
  when 'dossier_joueur'     then return public.proto_dossier_joueur(p_compte);
  else
    return jsonb_build_object('statut', 'fonction_non_ouverte');
  end case;
end $$;

-- 3b. Porte d'entrée
create or replace function nils_consultation.consulter(p_compte uuid, p_fonction text, p_args jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
set lock_timeout = '1s'            -- la durée maximale est portée par le rôle (statement_timeout = 10 s)
as $$
declare
  a      jsonb := coalesce(p_args, '{}'::jsonb);
  v_mode text;
  v_joueur uuid;
  r      jsonb;
  v_err  text;
  v_msg  text;
begin
  -- Catalogue : mode de chaque fonction ouverte. Toute autre valeur est refusée.
  v_mode := case
    when p_fonction in ('calendrier','analyse_carte','referentiels','mes_fiches','merite_contexte','index_joue','index_par_mois',
                        'index_par_type','classements','points_merite','mes_tournois','mes_tournois_bilan','evolution',
                        'evolution_parties','forme_moment','analyse_epreuve','aller_retour_tournoi','gros_trous','cout_gros_trous',
                        'tour1_tour2','ou_je_perds','repere_index','referentiel_carte_score','dossier_epreuve','lecture_contexte','identite') then 'L'
    when p_fonction in ('merite','dossier','carte_tour','records','repartition_scores','zone_score',
                        'lecture_index','trajet_index','dossier_joueur') then 'A'
  end;
  if v_mode is null then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'fonction_non_ouverte');
  end if;
  if jsonb_typeof(a) <> 'object' then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'arguments_invalides');
  end if;
  -- Identité : compte de la liste Alpha seulement ; aucune identité fournie par l'appelant
  if p_compte is null or not exists (select 1 from nils_consultation.comptes_alpha c where c.compte = p_compte and c.actif) then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'compte_non_autorise');
  end if;
  if a ?| array['membre', 'p_membre', 'joueur_id', 'p_joueur_id', 'user_id', 'compte', 'p_user_id'] then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'identite_fournie_refusee');
  end if;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_compte::text, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', p_compte::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  v_joueur := analytics.mon_joueur_id();

  -- La lecture seule est posée HORS de tout bloc d'exception : posée dans un sous-bloc, PostgreSQL la limite à ce sous-bloc.
  if v_mode = 'L' then
    perform set_config('transaction_read_only', 'on', true);       -- toute écriture qui suit échoue, même en SECURITY DEFINER
    begin
      r := nils_consultation._appeler(p_fonction, a, p_compte, v_joueur);
    exception when others then
      v_err := sqlstate; v_msg := left(sqlerrm, 300);
    end;
  else
    begin
      r := nils_consultation._appeler(p_fonction, a, p_compte, v_joueur);
      raise exception using errcode = 'P0NIL', message = 'annulation_volontaire';
    exception
      when sqlstate 'P0NIL' then null;                               -- toutes les écritures du calcul sont annulées
      when others then v_err := sqlstate; v_msg := left(sqlerrm, 300);
    end;
    perform set_config('transaction_read_only', 'on', true);
  end if;
  if v_err is not null then
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', v_err, 'message', v_msg);
  end if;
  return jsonb_build_object('ok', true, 'fonction', p_fonction, 'mode', v_mode, 'resultat', r);
end $$;

revoke all on function nils_consultation._appeler(text, jsonb, uuid, uuid) from public, anon, authenticated, service_role;
revoke all on function nils_consultation.consulter(uuid, text, jsonb) from public, anon, authenticated, service_role;

-- 4. Rôle de connexion de la Passerelle (sans mot de passe ici)
create role nils_passerelle login noinherit nocreatedb nocreaterole noreplication connection limit 5;
alter role nils_passerelle set statement_timeout = '10s';
alter role nils_passerelle set idle_in_transaction_session_timeout = '15s';
grant usage on schema nils_consultation to nils_passerelle;
grant execute on function nils_consultation.consulter(uuid, text, jsonb) to nils_passerelle;

commit;

-- APRÈS application (Kris) :
--   alter role nils_passerelle password '<choisi par Kris, saisi seulement dans n8n>';
--   insert into nils_consultation.comptes_alpha (compte, libelle) values ('<UUID_COMPTE_KRIS>', 'kris');
-- Contrôle immédiat (rôle postgres, transaction annulée) :
--   begin; select nils_consultation.consulter('<UUID_COMPTE_KRIS>', 'index_joue', '{}'); rollback;
