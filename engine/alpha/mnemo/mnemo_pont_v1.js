// NILS ENGINE <-> MNEMO — Pont minimal P5-2 cote ENGINE (nils.mnemo.p5_2@1)
// Contrat : CONTRAT_P5_1_ENGINE_MNEMO_v2.md
// 100% passif / non bloquant en lecture (drapeau mnemo_lecture_active livre false), detection d'oubli deterministe (0 modif JEV).
'use strict';

const VERSION_PONT = 'nils.mnemo.pont@1.0';
const DEFAUT_TIMEOUT_MS = 150;

const norm = s => String(s || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[’`]/g, "'")
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .trim();

// Motifs deterministes d'oubli explicite / correction sensible (alignes sur C5 v0.1.1, sans modification de JEV)
const RE_OUBLI_EXPLICITE = /\b(oublie(?:\s+(?:ca|cela|tout|tous|que|le|la|les|mon|ma|mes))?|ne\s+retiens\s+pas|ne\s+garde\s+pas\s+en\s+memoire|efface\s+(?:ca|cela|de\s+ta\s+memoire|de\s+ma\s+memoire)|supprime\s+(?:ca|cela|de\s+ta\s+memoire)|ne\s+mentionne\s+(?:plus|jamais)|ne\s+me\s+parle\s+plus\s+de)\b/;
const RE_EXCLUSION_QUESTION = /^\s*(est[- ]ce\s+que|comment|pourquoi|peux[- ]tu\s+m[' ]expliquer)\b/;

function detecterSignalOubli(message) {
  const t = norm(message);
  if (!t || RE_EXCLUSION_QUESTION.test(t)) return { detecte: false, type: null };
  if (RE_OUBLI_EXPLICITE.test(t)) return { detecte: true, type: 'oubli' };
  return { detecte: false, type: null };
}

// Requete de lecture passive (nils_engine -> engine.mnemo_lire_synthese)
function preparerLectureSynthese(playerPseudoId, opts = {}) {
  const actif = opts.mnemo_lecture_active === true;
  if (!actif) return { actif: false, sql: null, params: null, timeout_ms: DEFAUT_TIMEOUT_MS };
  if (typeof playerPseudoId !== 'string' || playerPseudoId.trim().length < 3) {
    return { actif: false, sql: null, params: null, timeout_ms: DEFAUT_TIMEOUT_MS, motif: 'player_invalide' };
  }
  return {
    actif: true,
    sql: 'SELECT engine.mnemo_lire_synthese($1) AS r',
    params: [playerPseudoId.trim()],
    timeout_ms: Number.isInteger(opts.timeout_ms) && opts.timeout_ms > 0 ? Math.min(opts.timeout_ms, 500) : DEFAUT_TIMEOUT_MS
  };
}

// Interpretation non bloquante : toute erreur/timeout/invalidation -> contenu null, 0 blocage ENGINE
function interpreterLectureSynthese(lignes) {
  try {
    const row = Array.isArray(lignes) && lignes.length === 1 ? lignes[0] : null;
    const r = row && row.r ? (typeof row.r === 'string' ? JSON.parse(row.r) : row.r) : null;
    if (!r || typeof r !== 'object') return { disponible: false, status: 'indisponible', contenu_naturel: null, updated_at: null };
    const exploitable = (r.status === 'ready' || r.status === 'refreshed_after_forgetting')
      && typeof r.contenu_naturel === 'string' && r.contenu_naturel.trim().length > 0;
    return {
      disponible: exploitable,
      status: String(r.status || 'empty'),
      contenu_naturel: exploitable ? r.contenu_naturel.trim() : null,
      updated_at: r.updated_at || null,
      horizon_valide_au: r.horizon_valide_au || null,
      invalidation_seq: Number.isInteger(r.invalidation_seq) ? r.invalidation_seq : 0
    };
  } catch (_) {
    return { disponible: false, status: 'indisponible', contenu_naturel: null, updated_at: null };
  }
}

// Requete d'invalidation immediate cote ENGINE (oubli explicite / correction sensible)
function preparerInvalidationOubli(playerPseudoId, { type = 'oubli', tour_id = null, message_nettoye = '' } = {}) {
  if (typeof playerPseudoId !== 'string' || playerPseudoId.trim().length < 3) return { ok: false, motif: 'player_invalide' };
  if (type !== 'oubli' && type !== 'correction_sensible') return { ok: false, motif: 'type_invalide' };
  return {
    ok: true,
    sql: 'SELECT engine.mnemo_invalider_oubli($1, $2, $3::bigint, $4::jsonb) AS r',
    params: [
      playerPseudoId.trim(),
      type,
      Number.isInteger(tour_id) && tour_id > 0 ? tour_id : null,
      JSON.stringify({ demande: String(message_nettoye || '').slice(0, 600) })
    ]
  };
}

// Filtre fenetre immediate (6 tours) : exclut les tours marques masque_memoire = true
function filtrerHistoriqueFenetre(tours) {
  return (Array.isArray(tours) ? tours : []).filter(t => t && t.masque_memoire !== true);
}

module.exports = {
  VERSION_PONT,
  DEFAUT_TIMEOUT_MS,
  detecterSignalOubli,
  preparerLectureSynthese,
  interpreterLectureSynthese,
  preparerInvalidationOubli,
  filtrerHistoriqueFenetre
};
