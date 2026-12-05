-- NILS ENGINE <-> MNEMO (Hermes + Hindsight) — Migration P5-2 (EOS Production, schema engine)
-- Contrat : engine/alpha/mnemo/CONTRAT_P5_1_ENGINE_MNEMO_v2.md (nils.mnemo.p5_1@2.0-convergence)
-- Idempotent, atomique, zero exposition PostgREST, zero acces metier FanZone.

BEGIN;

-- 1. Table depot unique par joueur : engine.mnemo_syntheses
CREATE TABLE IF NOT EXISTS engine.mnemo_syntheses (
  player_pseudo_id       text PRIMARY KEY,
  contenu_naturel        text,
  status                 text NOT NULL DEFAULT 'empty'
    CHECK (status IN ('ready', 'empty', 'refreshed_after_forgetting', 'invalidated_pending_forgetting')),
  invalidation_seq       bigint NOT NULL DEFAULT 0 CHECK (invalidation_seq >= 0),
  updated_at             timestamptz,
  dernier_traitement_le  timestamptz,
  horizon_valide_au      timestamptz,
  derniere_tour_id       bigint NOT NULL DEFAULT 0 CHECK (derniere_tour_id >= 0),
  erreurs_consecutives   integer NOT NULL DEFAULT 0 CHECK (erreurs_consecutives >= 0),
  quarantaine            boolean NOT NULL DEFAULT false
);

-- 2. Table append-only des evenements asynchrones (oublis, corrections, profil, FanZone)
CREATE TABLE IF NOT EXISTS engine.mnemo_evenements (
  event_id          bigserial PRIMARY KEY,
  player_pseudo_id  text NOT NULL,
  type              text NOT NULL
    CHECK (type IN ('oubli', 'correction_sensible', 'correction_factuelle', 'profil_maj', 'fanzone_event')),
  priorite          text NOT NULL CHECK (priorite IN ('haute', 'normale')),
  tour_id           bigint,
  payload_min       jsonb,
  cree_le           timestamptz NOT NULL DEFAULT now(),
  traite_le         timestamptz
);

CREATE INDEX IF NOT EXISTS idx_mnemo_evenements_ouverts
  ON engine.mnemo_evenements (priorite, cree_le, event_id)
  WHERE traite_le IS NULL;

CREATE INDEX IF NOT EXISTS idx_mnemo_evenements_player_ouverts
  ON engine.mnemo_evenements (player_pseudo_id, event_id)
  WHERE traite_le IS NULL;

-- 3. Table verrou mono-instance a bail (resistant aux coupures reseau Postgres)
CREATE TABLE IF NOT EXISTS engine.mnemo_verrou (
  cle        text PRIMARY KEY,
  holder_id  text NOT NULL,
  acquis_le  timestamptz NOT NULL DEFAULT now(),
  expire_le  timestamptz NOT NULL
);

-- 4. Vue filtree en lecture seule sur engine.orch_tours (hygiene K3 sur reponse uniquement, jamais exclusion du tour)
CREATE OR REPLACE VIEW engine.v_mnemo_tours_eligibles AS
SELECT
  t.id            AS tour_id,
  t.session_id,
  t.membre_id     AS player_pseudo_id,
  t.cree_le,
  t.fin_le,
  t.statut,
  t.methode,
  t.message,
  CASE
    WHEN t.reponse IS NULL THEN NULL
    WHEN t.methode = 'calendrier_direct' OR t.reponse ~* '(mailto:|https?://)'
      THEN regexp_replace(
             regexp_replace(t.reponse, '\[[^\]]*\]\((mailto:|https?://)[^)]+\)', '[lien_retire]', 'gi'),
             '(mailto:|https?://)\S+', '[lien_retire]', 'gi'
           )
    ELSE t.reponse
  END             AS reponse_k3,
  t.masque_memoire
FROM engine.orch_tours t
WHERE t.statut = 'termine';

-- 5. Fonctions de verrou a bail (mono-instance)
CREATE OR REPLACE FUNCTION engine.mnemo_verrou_acquerir(
  p_holder_id text,
  p_bail_s integer DEFAULT 600
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
DECLARE
  v_now timestamptz := now();
  v_exp timestamptz := v_now + make_interval(secs => GREATEST(30, LEAST(p_bail_s, 3600)));
  v_cur engine.mnemo_verrou%ROWTYPE;
BEGIN
  IF p_holder_id IS NULL OR length(trim(p_holder_id)) < 3 THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'holder_invalide');
  END IF;

  INSERT INTO engine.mnemo_verrou (cle, holder_id, acquis_le, expire_le)
  VALUES ('worker_mnemo', p_holder_id, v_now, v_exp)
  ON CONFLICT (cle) DO UPDATE
    SET holder_id = EXCLUDED.holder_id,
        acquis_le = EXCLUDED.acquis_le,
        expire_le = EXCLUDED.expire_le
    WHERE engine.mnemo_verrou.expire_le <= v_now
       OR engine.mnemo_verrou.holder_id = EXCLUDED.holder_id
  RETURNING * INTO v_cur;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'verrou_occupe');
  END IF;
  RETURN jsonb_build_object('ok', true, 'holder_id', v_cur.holder_id, 'expire_le', v_cur.expire_le);
END;
$$;

CREATE OR REPLACE FUNCTION engine.mnemo_verrou_renouveler(
  p_holder_id text,
  p_bail_s integer DEFAULT 600
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
DECLARE
  v_exp timestamptz := now() + make_interval(secs => GREATEST(30, LEAST(p_bail_s, 3600)));
BEGIN
  UPDATE engine.mnemo_verrou
     SET expire_le = v_exp
   WHERE cle = 'worker_mnemo' AND holder_id = p_holder_id AND expire_le > now();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'verrou_perdu');
  END IF;
  RETURN jsonb_build_object('ok', true, 'expire_le', v_exp);
END;
$$;

CREATE OR REPLACE FUNCTION engine.mnemo_verrou_liberer(p_holder_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
BEGIN
  DELETE FROM engine.mnemo_verrou
   WHERE cle = 'worker_mnemo' AND holder_id = p_holder_id;
  RETURN jsonb_build_object('ok', true, 'libere', FOUND);
END;
$$;

-- 6. Watermark curseur anti-tours termines hors ordre
CREATE OR REPLACE FUNCTION engine.mnemo_borne_curseur(p_player_pseudo_id text)
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
  WITH bornes AS (
    SELECT
      COALESCE(MAX(id) FILTER (WHERE statut = 'termine'), 0) AS max_fini,
      MIN(id) FILTER (
        WHERE COALESCE(statut, '') NOT IN ('termine', 'abandonne', 'libere')
          AND cree_le > now() - interval '10 minutes'
      ) AS min_en_cours
    FROM engine.orch_tours
    WHERE membre_id = p_player_pseudo_id
  )
  SELECT CASE
    WHEN max_fini = 0 THEN 0
    WHEN min_en_cours IS NULL THEN max_fini
    ELSE LEAST(max_fini, GREATEST(0, min_en_cours - 1))
  END
  FROM bornes;
$$;

-- 7. Invalidation immediate cote ENGINE (oubli explicite / correction sensible)
CREATE OR REPLACE FUNCTION engine.mnemo_invalider_oubli(
  p_player_pseudo_id text,
  p_type text DEFAULT 'oubli',
  p_tour_id bigint DEFAULT NULL,
  p_payload_min jsonb DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
DECLARE
  v_seq bigint;
  v_event_id bigint;
BEGIN
  IF p_player_pseudo_id IS NULL OR length(trim(p_player_pseudo_id)) < 3 THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'player_invalide');
  END IF;
  IF p_type NOT IN ('oubli', 'correction_sensible') THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'type_invalide');
  END IF;

  INSERT INTO engine.mnemo_syntheses (player_pseudo_id, contenu_naturel, status, invalidation_seq, updated_at)
  VALUES (p_player_pseudo_id, NULL, 'invalidated_pending_forgetting', 1, now())
  ON CONFLICT (player_pseudo_id) DO UPDATE
    SET contenu_naturel  = NULL,
        status           = 'invalidated_pending_forgetting',
        invalidation_seq = engine.mnemo_syntheses.invalidation_seq + 1,
        updated_at       = now()
  RETURNING invalidation_seq INTO v_seq;

  INSERT INTO engine.mnemo_evenements (player_pseudo_id, type, priorite, tour_id, payload_min)
  VALUES (p_player_pseudo_id, p_type, 'haute', p_tour_id, p_payload_min)
  RETURNING event_id INTO v_event_id;

  IF p_tour_id IS NOT NULL THEN
    UPDATE engine.orch_tours
       SET masque_memoire = true
     WHERE id = p_tour_id AND membre_id = p_player_pseudo_id;
  END IF;

  RETURN jsonb_build_object('ok', true, 'invalidation_seq', v_seq, 'event_id', v_event_id);
END;
$$;

-- 8. Lecture passive non bloquante cote ENGINE
CREATE OR REPLACE FUNCTION engine.mnemo_lire_synthese(p_player_pseudo_id text)
RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
  SELECT COALESCE(
    (SELECT jsonb_build_object(
       'present', true,
       'status', s.status,
       'contenu_naturel', CASE WHEN s.status IN ('ready', 'refreshed_after_forgetting') THEN s.contenu_naturel ELSE NULL END,
       'updated_at', s.updated_at,
       'horizon_valide_au', s.horizon_valide_au,
       'invalidation_seq', s.invalidation_seq
     )
     FROM engine.mnemo_syntheses s
     WHERE s.player_pseudo_id = p_player_pseudo_id),
    jsonb_build_object('present', false, 'status', 'empty', 'contenu_naturel', NULL, 'invalidation_seq', 0)
  );
$$;

-- 9. Commit atomique final cote MNEMO (verrou + invalidation_seq + double horodatage + curseur + evenements)
CREATE OR REPLACE FUNCTION engine.mnemo_committer_passage(
  p_holder_id         text,
  p_player_pseudo_id  text,
  p_mode              text,
  p_seq_initial       bigint,
  p_derniere_tour_id  bigint,
  p_modifier_contenu  boolean,
  p_contenu_naturel   text DEFAULT NULL,
  p_nouveau_status    text DEFAULT 'ready',
  p_horizon_valide_au timestamptz DEFAULT NULL,
  p_event_ids         bigint[] DEFAULT ARRAY[]::bigint[]
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = engine, pg_temp
AS $$
DECLARE
  v_lock_ok boolean;
  v_now timestamptz := now();
  v_updated integer := 0;
BEGIN
  IF p_mode NOT IN ('courant', 'oubli') THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'mode_invalide');
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM engine.mnemo_verrou
    WHERE cle = 'worker_mnemo' AND holder_id = p_holder_id AND expire_le > v_now
  ) INTO v_lock_ok;

  IF NOT v_lock_ok THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'verrou_perdu');
  END IF;

  -- Premiere ingestion si ligne absente et seq_initial = 0
  INSERT INTO engine.mnemo_syntheses (player_pseudo_id, status, invalidation_seq, derniere_tour_id)
  VALUES (p_player_pseudo_id, 'empty', 0, 0)
  ON CONFLICT (player_pseudo_id) DO NOTHING;

  UPDATE engine.mnemo_syntheses
     SET derniere_tour_id      = GREATEST(derniere_tour_id, COALESCE(p_derniere_tour_id, 0)),
         dernier_traitement_le = v_now,
         erreurs_consecutives  = 0,
         quarantaine           = false,
         contenu_naturel       = CASE WHEN p_modifier_contenu THEN p_contenu_naturel ELSE contenu_naturel END,
         status                = CASE WHEN p_modifier_contenu THEN p_nouveau_status ELSE status END,
         updated_at            = CASE WHEN p_modifier_contenu THEN v_now ELSE updated_at END,
         horizon_valide_au     = COALESCE(p_horizon_valide_au, horizon_valide_au)
   WHERE player_pseudo_id = p_player_pseudo_id
     AND invalidation_seq = p_seq_initial
     AND (p_mode = 'oubli' OR status <> 'invalidated_pending_forgetting');

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 1 THEN
    RETURN jsonb_build_object('ok', false, 'motif', 'conflit_invalidation_seq');
  END IF;

  IF p_event_ids IS NOT NULL AND array_length(p_event_ids, 1) > 0 THEN
    UPDATE engine.mnemo_evenements
       SET traite_le = v_now
     WHERE event_id = ANY(p_event_ids)
       AND player_pseudo_id = p_player_pseudo_id
       AND traite_le IS NULL;
  END IF;

  RETURN jsonb_build_object('ok', true, 'invalidation_seq', p_seq_initial, 'derniere_tour_id', p_derniere_tour_id, 'commit_le', v_now);
END;
$$;

-- 10. Creation du role PostgreSQL minimal dedie MNEMO (autorise par Kris GO P5-2)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'nils_mnemo') THEN
    CREATE ROLE nils_mnemo LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END;
$$;

-- Durcissement strict : aucun privilege PUBLIC sur les nouvelles tables/vues/fonctions
REVOKE ALL ON TABLE engine.mnemo_syntheses, engine.mnemo_evenements, engine.mnemo_verrou FROM PUBLIC;
REVOKE ALL ON TABLE engine.v_mnemo_tours_eligibles FROM PUBLIC;
REVOKE ALL ON FUNCTION
  engine.mnemo_verrou_acquerir(text, integer),
  engine.mnemo_verrou_renouveler(text, integer),
  engine.mnemo_verrou_liberer(text),
  engine.mnemo_borne_curseur(text),
  engine.mnemo_invalider_oubli(text, text, bigint, jsonb),
  engine.mnemo_lire_synthese(text),
  engine.mnemo_committer_passage(text, text, text, bigint, bigint, boolean, text, text, timestamptz, bigint[])
FROM PUBLIC;

-- Droits minimaux de nils_mnemo (aucun acces public, aucun acces ecriture brute sur orch_tours/orch_etat)
REVOKE ALL ON SCHEMA public FROM nils_mnemo;
GRANT USAGE ON SCHEMA engine TO nils_mnemo;
GRANT SELECT ON engine.v_mnemo_tours_eligibles TO nils_mnemo;
GRANT SELECT ON engine.mnemo_syntheses, engine.mnemo_evenements, engine.mnemo_verrou TO nils_mnemo;
GRANT EXECUTE ON FUNCTION
  engine.mnemo_verrou_acquerir(text, integer),
  engine.mnemo_verrou_renouveler(text, integer),
  engine.mnemo_verrou_liberer(text),
  engine.mnemo_borne_curseur(text),
  engine.mnemo_committer_passage(text, text, text, bigint, bigint, boolean, text, text, timestamptz, bigint[])
TO nils_mnemo;

-- Droits minimaux de nils_engine (invalidation oubli + lecture passive synthese)
GRANT EXECUTE ON FUNCTION
  engine.mnemo_invalider_oubli(text, text, bigint, jsonb),
  engine.mnemo_lire_synthese(text)
TO nils_engine;

COMMIT;
