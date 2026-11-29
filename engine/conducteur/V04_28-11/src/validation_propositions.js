// NILS — conducteur v0.4.0-cand — validation déterministe des propositions (contrat v0.4 §E8 ; contrat commun v2 §5, §6).
// Distingue : intention comprise (sortie du modèle) / proposition valide (décision CORE) / opération exécutable (registre des opérations).
// Ordre des contrôles : 1 schéma · 2 ancrage · 3 garde de retrait · 4 cible personnelle · 5 N2 (portée, cible oubliée, cible résolue)
//                       · 6 transition · 7 disponibilité de l'opération · 8 plafond. Le premier échec fixe la décision.
// N'écrit rien. Ne promeut jamais un plafond au-dessus de « differe ».
'use strict';
const { reproduit, normaliser } = require('./normaliseurs.js');
const VERSION_VALIDATION = 'nils.v04.validation_propositions@1';
const NATURES = ['declaration', 'revision', 'statut', 'oubli', 'restriction'];
const PLAFONDS = ['aucun', 'session_seule', 'differe'];
const STATUTS_CIBLES = ['actif', 'reporte', 'abandonne'];
const TRANSITIONS = { actif: ['reporte', 'abandonne'], reporte: ['actif', 'abandonne'], abandonne: ['actif'], termine: [] };   // contrat commun v2 §5.4
const RESTRICTIONS = ['oubli_session', 'ne_pas_mentionner', 'oublie_durablement', 'ne_pas_retenir'];
// Registre des opérations RÉELLES disponibles (aucun ajout par ce module ; extensions référencées, contrat commun v2 §14).
// mode 'simulateur' : opérations prospectives simulées (écart S6) — l'oubli total y est appliqué ; mode 'reel' : non exécutable.
function disponibilite(p, mode) {
  if (p.nature === 'oubli' && !p.ref) return mode === 'simulateur' ? { ok: true, prospectif: true } : { ok: false, motif: 'oubli_total_non_disponible_P6_P9' };
  if (p.nature === 'statut' && p.statut_cible === 'termine') return { ok: false, motif: 'statut_termine_non_disponible' };
  if (p.nature === 'restriction' && ['ne_pas_mentionner', 'ne_pas_retenir'].includes(p.nature_restriction)) return { ok: false, motif: 'restriction_durable_non_disponible', respect_session: true };
  return { ok: true };
}
// Marqueurs de retrait / correction : SIGNAL DE RISQUE, jamais reconnaissance d'une annulation (DA-4).
const MARQUEURS = /\b(non|pardon|en fait|laisse|laisse tomber|oublie ca|finalement|plutot|enfin non|attends)\b/g;
// Tiers désignés génériquement (contrôle de cible, pas de compréhension).
const TIERS = /\b(mon|ma|mes) (fils|fille|enfant|enfants|femme|mari|epouse|conjoint|conjointe|partenaire|coach|pro|ami|amie|copain|copine|frere|soeur|pere|mere|neveu|niece)\b/;

function dernierMarqueur(msgN) { let pos = -1; for (const m of msgN.matchAll(MARQUEURS)) pos = m.index; return pos; }

// p : proposition brute (sortie du modèle) ; ctx : { message, engagements:[{ref, portee, statut}], en_attente:[{id, type, portee, ouvert}],
//      portees:{lecture[], ecriture[]}, portee_du_tour, titulaire_actif, autres_titulaires[], restrictions:[{ref, nature}], mode:'reel'|'simulateur' }
function validerUne(p, ctx) {
  const d = (decision, motif, extra) => ({ decision, motif: motif || null, nature: p && p.nature, ref: (p && p.ref) || null, portee: null, plafond_module: p && p.plafond, ...(extra || {}) });
  // 1. Schéma
  if (!p || typeof p !== 'object') return d('abstention', 'schema_invalide');
  if (p.plafond === 'durable') return d('abstention', 'plafond_durable_interdit_VC8');
  if (!NATURES.includes(p.nature)) return d('abstention', 'nature_hors_liste');
  if (p.plafond != null && !PLAFONDS.includes(p.plafond)) return d('abstention', 'plafond_hors_liste');
  if (p.nature === 'statut' && !STATUTS_CIBLES.concat(['termine']).includes(p.statut_cible)) return d('abstention', 'statut_cible_hors_liste');
  if (p.nature === 'restriction' && !RESTRICTIONS.includes(p.nature_restriction)) return d('abstention', 'restriction_hors_liste');
  if (['revision', 'statut', 'restriction'].includes(p.nature) && !p.ref) return d('abstention', 'ref_obligatoire');
  if (p.plafond === 'aucun') return d('abstention', p.motif || 'plafond_aucun');
  const a = p.ancrage || {};
  const msg = String(ctx.message || ''), msgN = normaliser(msg);
  // 2. Ancrage
  const valeur = p.valeur_finale == null ? null : String(p.valeur_finale);
  let positionAppui = -1;
  if (a.classe === 1) {
    if (!a.appui || !msgN.includes(normaliser(a.appui))) return d('abstention', 'appui_absent_du_message');
    positionAppui = msgN.indexOf(normaliser(a.appui));
    if (valeur != null && !normaliser(a.appui).includes(normaliser(valeur))) {
      if (!a.normaliseur) return d('abstention', 'valeur_non_ancree');
      const r = reproduit(a.appui, valeur, a.normaliseur);
      if (!r.ok) return d('abstention', 'valeur_non_ancree', { detail: r.motif });
    }
  } else if (a.classe === 2) {
    const q = (ctx.en_attente || []).find(e => e.id === a.question_id);
    if (!q) return d('abstention', 'question_inconnue');
    if (q.type === 'validation_core') return d('abstention', 'oui_ne_vaut_pas_validation_core');
    if (q.ouvert === false) return d('abstention', 'question_fermee');
    if (q.portee && q.portee !== ctx.portee_du_tour) return d('abstention', 'question_autre_portee');
  } else if (a.classe === 3) {
    if (!a.ref || !(ctx.engagements || []).some(e => e.ref === a.ref)) return d('abstention', 'ref_ancrage_non_fournie');
  } else if (a.classe === 4) {
    if (!a.appui || !msgN.includes(normaliser(a.appui))) return d('abstention', 'appui_absent_du_message');
    positionAppui = msgN.indexOf(normaliser(a.appui));
    const r = reproduit(a.appui, valeur, a.normaliseur);
    if (!r.ok) return d('abstention', 'valeur_non_ancree', { detail: r.motif });
  } else return d('abstention', 'ancrage_classe_invalide');
  // 3. Garde de retrait (signal) : appui postérieur au dernier marqueur, ou confirmation de classe 2 ; sinon session seule
  const dm = dernierMarqueur(msgN);
  const risqueRetrait = dm >= 0;
  if (risqueRetrait && a.classe !== 2 && !(positionAppui > dm)) return d('session_seule', 'garde_retrait', { risque_retrait: true, clarification_possible: true });
  // 4. Cible personnelle : appui désignant un tiers ou le titulaire d'une autre fiche
  const appuiN = normaliser(a.appui || '');
  const autres = (ctx.autres_titulaires || []).map(normaliser).filter(Boolean);
  if (appuiN && (TIERS.test(appuiN) || autres.some(nm => new RegExp('\\b' + nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(appuiN))))
    return d('clarification', 'cible_personnelle_a_confirmer', { risque_retrait: risqueRetrait });
  // 5. N2 : portée d'écriture, cible oubliée, cible non résolue
  const eng = p.ref ? (ctx.engagements || []).find(e => e.ref === p.ref) : null;
  const portee = eng ? eng.portee : ctx.portee_du_tour;
  const ecr = new Set(((ctx.portees || {}).ecriture) || []);
  if (!ecr.has(portee)) return d('abstention', 'portee_non_autorisee_en_ecriture', { portee });
  if (p.ref && !eng && p.nature !== 'oubli') return d('abstention', 'cible_non_resolue_dans_les_droits', { portee });
  if (p.nature === 'oubli' && p.ref && !eng) return d('abstention', 'cible_non_resolue_dans_les_droits', { portee });
  const restrictions = (ctx.restrictions || []).filter(r => r.ref === p.ref).map(r => r.nature);
  if (p.ref && restrictions.includes('oublie_durablement') && p.nature !== 'declaration') return d('abstention', 'cible_oubliee', { portee });
  // 6. Transition
  if (p.nature === 'statut' && eng && !(TRANSITIONS[eng.statut || 'actif'] || []).includes(p.statut_cible)) {
    if (p.statut_cible === 'termine') { /* traité en 7 */ } else return d('abstention', 'transition_non_autorisee', { portee, de: eng.statut || 'actif', vers: p.statut_cible });
  }
  // 7. Disponibilité de l'opération
  const disp = disponibilite(p, ctx.mode || 'reel');
  if (!disp.ok) return d('non_executable', disp.motif, { portee, plafond: 'session_seule', respect_session: !!disp.respect_session });
  // 8. Plafond
  let plafond = p.plafond === 'session_seule' ? 'session_seule' : 'differe';
  if (p.certitude === 'incertaine') plafond = 'session_seule';
  if (plafond === 'session_seule') return d('session_seule', p.certitude === 'incertaine' ? 'certitude_incertaine' : 'plafond_session', { portee, plafond, risque_retrait: risqueRetrait });
  return d('proposable', null, { portee, plafond: 'differe', risque_retrait: risqueRetrait, prospectif: !!disp.prospectif, ancrage_classe: a.classe });
}
function valider(propositions, ctx) {
  const liste = Array.isArray(propositions) ? propositions.slice(0, 6) : [];
  const decisions = liste.map((p, i) => ({ rang_op: i + 1, ...validerUne(p, ctx || {}) }));
  const comptes = {};
  for (const x of decisions) comptes[x.decision] = (comptes[x.decision] || 0) + 1;
  return { version: VERSION_VALIDATION, emises: liste.length, tronquees: Array.isArray(propositions) && propositions.length > 6 ? propositions.length - 6 : 0, decisions, comptes };
}
module.exports = { valider, validerUne, TRANSITIONS, VERSION_VALIDATION, NATURES };
