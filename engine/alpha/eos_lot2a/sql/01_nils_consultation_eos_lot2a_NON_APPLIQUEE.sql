-- =====================================================================================================
-- NILS ENGINE — Lot 2A restreint : porte de consultation EOS (conseil_fiches seul, lecture seule)
-- Fichier : engine/alpha/eos_lot2a/sql/01_nils_consultation_eos_lot2a_NON_APPLIQUEE.sql
-- STATUT  : NON APPLIQUEE. Preparation hors ligne uniquement.
--           Requiert avis GUARDIAN (niveau 3) + GO explicite de Kris avant toute application sur EOS.
--
-- Perimetre strict (Lot 2A restreint) :
--   - Schema : nils_consultation (invisible des roles applicatifs public, anon, authenticated, service_role)
--   - Seule fonction ouverte : nils_consultation.consulter(p_membre text, p_fonction text, p_args jsonb)
--   - Seule entree de catalogue ouverte : 'conseil_fiches_lire' (mode 'L', lecture seule stricte)
--   - Table lue : public.conseil_fiches UNIQUEMENT (WHERE statut = 'valide', 10 secteurs autorises, LIMIT <= 3)
--   - Graphe kg_consulter, exercices, profils joueurs, donnees personnelles : FERMES (non ouverts)
--   - Empreinte d'integrite SHA-256 calculee cote serveur PostgreSQL (sha256 natif, zero extension)
--   - Identite joueur : INTERDITE (p_membre technique uniquement, cles d'identite dans p_args refusees)
--   - Droit accorde : USAGE + EXECUTE au role nils_engine uniquement (zero droit d'ecriture)
--
-- Retour arriere : engine/alpha/eos_lot2a/sql/01b_nils_consultation_eos_lot2a_RETOUR.sql
-- =====================================================================================================
begin;

-- 0. Controles prealables (arret immediat si deja present ou prerequis absents)
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'nils_consultation') then
    raise exception 'Migration arretee : le schema nils_consultation existe deja. Passer 01b avant reapplication.';
  end if;
  if not exists (select 1 from pg_roles where rolname = 'nils_engine') then
    raise exception 'Migration arretee : le role nils_engine est absent sur cette base.';
  end if;
  if to_regclass('public.conseil_fiches') is null then
    raise exception 'Migration arretee : la table public.conseil_fiches est absente sur cette base.';
  end if;
end $$;

-- 1. Schema dedie, ferme par defaut
create schema nils_consultation;
revoke all on schema nils_consultation from public, anon, authenticated, service_role;

-- 2. Fonction porte unique : lecture seule stricte, catalogue ferme (conseil_fiches_lire uniquement)
create or replace function nils_consultation.consulter(
  p_membre   text,
  p_fonction text,
  p_args     jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
set lock_timeout = '1s'
as $$
declare
  v_secteurs_autorises constant text[] := array[
    'conditions', 'depart', 'entrainement', 'fers', 'materiel_physique',
    'mental', 'petit_jeu', 'putting', 'regles', 'strategie'
  ];
  a           jsonb := coalesce(p_args, '{}'::jsonb);
  v_secteur   text;
  v_question  text;
  v_mots      text[] := '{}'::text[];
  v_limite    int := 3;
  v_fiches    jsonb := '[]'::jsonb;
  v_err       text;
  v_msg       text;
begin
  -- Lecture seule imposee sur toute la transaction, HORS bloc d'exception (even in SECURITY DEFINER)
  perform set_config('transaction_read_only', 'on', true);

  -- 1. Controle du membre technique : zero identite personnelle (ni UUID, ni email, ni nom)
  if p_membre is null or p_membre !~ '^(pilote|banc)-eos-[a-z0-9_-]{1,30}$' then
    return jsonb_build_object(
      'ok', false,
      'fonction', p_fonction,
      'mode', null,
      'erreur', 'membre_non_autorise',
      'message', 'Identifiant technique de consultation EOS requis (pilote-eos-* ou banc-eos-*).'
    );
  end if;

  -- 2. Catalogue strictement ferme : seule conseil_fiches_lire est ouverte (Lot 2A restreint)
  if p_fonction is distinct from 'conseil_fiches_lire' then
    return jsonb_build_object(
      'ok', false,
      'fonction', p_fonction,
      'mode', null,
      'erreur', 'fonction_non_ouverte',
      'message', 'Seule conseil_fiches_lire est ouverte en Lot 2A restreint.'
    );
  end if;

  -- 3. Arguments doivent etre un objet JSON sans aucune cle d'identite joueur
  if jsonb_typeof(a) <> 'object' then
    return jsonb_build_object(
      'ok', false,
      'fonction', p_fonction,
      'mode', null,
      'erreur', 'arguments_invalides',
      'message', 'p_args doit etre un objet JSON.'
    );
  end if;

  if a ?| array['membre', 'p_membre', 'joueur_id', 'p_joueur_id', 'user_id', 'compte', 'p_user_id', 'session_id', 'email', 'nom', 'prenom'] then
    return jsonb_build_object(
      'ok', false,
      'fonction', p_fonction,
      'mode', null,
      'erreur', 'identite_fournie_refusee',
      'message', 'Aucune identite personnelle ne doit etre transmise a EOS Fiches.'
    );
  end if;

  -- 4. Validation du secteur (optionnel ; si fourni, doit appartenir aux 10 secteurs autorises)
  v_secteur := nullif(lower(btrim(coalesce(a->>'secteur', ''))), '');
  if v_secteur is not null and not (v_secteur = any(v_secteurs_autorises)) then
    return jsonb_build_object(
      'ok', false,
      'fonction', p_fonction,
      'mode', null,
      'erreur', 'secteur_non_autorise',
      'message', 'Secteur hors liste des 10 secteurs valides.'
    );
  end if;

  -- 5. Plafond strict de 1 a 3 fiches maximum
  if a ? 'limite' and (a->>'limite') ~ '^[0-9]{1,2}$' then
    v_limite := least(greatest((a->>'limite')::int, 1), 3);
  else
    v_limite := 3;
  end if;

  -- 6. Extraction securisee des mots-cles (tableau 'mots' ou tokenisation de 'question', max 8 mots)
  if jsonb_typeof(a->'mots') = 'array' then
    select coalesce(array_agg(mot), '{}'::text[])
      into v_mots
    from (
      select distinct lower(btrim(val)) as mot
      from jsonb_array_elements_text(a->'mots') as t(val)
      where length(btrim(val)) between 3 and 40
      limit 8
    ) s;
  else
    v_question := left(lower(coalesce(a->>'question', '')), 300);
    if v_question <> '' then
      select coalesce(array_agg(mot), '{}'::text[])
        into v_mots
      from (
        select distinct m[1] as mot
        from regexp_matches(v_question, '[a-z0-9àâäéèêëîïôöùûüç]{3,30}', 'g') as m
        where m[1] not in (
          'les','des','une','pour','dans','avec','sans','sur','par','est','sont','que','qui',
          'quoi','comment','pourquoi','mon','mes','ton','tes','son','ses','nos','vos','leur',
          'mais','donc','plus','moins','tres','tout','tous','fait','faire','etre','avoir',
          'peux','peut','veut','veux','golf','balle','coup','coups','jeu'
        )
        limit 8
      ) s;
    end if;
  end if;

  -- Si ni secteur ni mot-cle utilisable : reponse vide propre (pas de dump aleatoire de la base)
  if v_secteur is null and cardinality(v_mots) = 0 then
    return jsonb_build_object(
      'ok', true,
      'fonction', p_fonction,
      'mode', 'L',
      'resultat', jsonb_build_object(
        'fiches', '[]'::jsonb,
        'total', 0,
        'secteur', null
      )
    );
  end if;

  -- 7. Lecture stricte sur public.conseil_fiches (statut = 'valide' uniquement, <= 3 fiches, SHA-256 serveur)
  begin
    with candidates as (
      select
        cf.code,
        cf.secteur,
        cf.version,
        cf.statut,
        coalesce(cf.dit, '') as dit,
        coalesce(cf.leviers, '{}'::text[]) as leviers,
        coalesce(cf.levier_decrit, '') as levier_decrit,
        coalesce(cf.a_ne_pas_conclure, '') as a_ne_pas_conclure,
        coalesce(cf.action_possible, '') as action_possible,
        cf.ordre,
        (
          select count(*)::int
          from unnest(v_mots) as kw
          where position(
            kw in lower(
              coalesce(cf.dit, '') || ' ' ||
              coalesce(array_to_string(cf.leviers, ' '), '') || ' ' ||
              coalesce(cf.levier_decrit, '')
            )
          ) > 0
        ) as score_mots
      from public.conseil_fiches cf
      where cf.statut = 'valide'
        and cf.secteur = any(v_secteurs_autorises)
        and (v_secteur is null or cf.secteur = v_secteur)
    ),
    filtrees as (
      select *
      from candidates
      where (v_secteur is not null or score_mots > 0)
      order by score_mots desc, ordre asc nulls last, code asc
      limit v_limite
    )
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'code', f.code,
          'secteur', f.secteur,
          'version', f.version,
          'statut', f.statut,
          'dit', f.dit,
          'leviers', to_jsonb(f.leviers),
          'levier_decrit', f.levier_decrit,
          'a_ne_pas_conclure', f.a_ne_pas_conclure,
          'action_possible', f.action_possible,
          'score_mots', f.score_mots,
          'sha256', encode(
            sha256(
              convert_to(
                coalesce(f.code, '') || '|' ||
                coalesce(f.version::text, '') || '|' ||
                coalesce(f.statut, '') || '|' ||
                f.dit || '|' ||
                f.a_ne_pas_conclure,
                'UTF8'
              )
            ),
            'hex'
          )
        )
        order by f.score_mots desc, f.ordre asc nulls last, f.code asc
      ),
      '[]'::jsonb
    )
    into v_fiches
    from filtrees f;
  exception when others then
    v_err := sqlstate;
    v_msg := left(sqlerrm, 300);
    return jsonb_build_object(
      'ok', false,
      'fonction', p_fonction,
      'mode', 'L',
      'erreur', v_err,
      'message', v_msg
    );
  end;

  return jsonb_build_object(
    'ok', true,
    'fonction', p_fonction,
    'mode', 'L',
    'resultat', jsonb_build_object(
      'fiches', v_fiches,
      'total', jsonb_array_length(v_fiches),
      'secteur', v_secteur
    )
  );
end;
$$;

-- 3. Droits stricts : lecture via consulter uniquement pour nils_engine, zero autre role
revoke all on function nils_consultation.consulter(text, text, jsonb) from public, anon, authenticated, service_role;
grant usage on schema nils_consultation to nils_engine;
grant execute on function nils_consultation.consulter(text, text, jsonb) to nils_engine;

commit;
