// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----
const __mods = {};
const __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — drapeaux (contrat v0.4 §2). Module pur, sans dépendance.
// Le champ d'extension « v04 » de l'appel porte { v: 2, drapeaux, qualification }. Absent, ou v04.v ≠ 2 : contrat v0.3.2 strict, aucun drapeau lu.
// L'enveloppe reste v = 1 : le nœud gelé « Lire l'appel » refuse v ≠ 1 et son code doit rester identique (V-0). Écart E-1 au contrat v0.4 §2, à arbitrer.
// AV-1 / ENG-02 : 8e drapeau « controle_contexte » (faux par défaut, non réservé au banc) : garde v0.4 sur le carnet servi.
// ENG-06 : 9e drapeau « selection_v04 » (faux par défaut, non réservé au banc) : corrections de sélection S-1 à S-4 (R-SEL-1, R-5.1), nœud « Comprendre et sélectionner ».
// ENG-08 : 10e drapeau « chiffres_v04 » (faux par défaut, RÉSERVÉ AU BANC) : trace traces.v04.chiffres (chiffres citables et leur source, M8), nœud « v0.4 Validation et restitution ».
// ENG-05 partie A (K-1 accordé, D-089) : 11e drapeau « debrief_v04 » (faux par défaut, NON réservé au banc) : sélection de « debrief » sur une demande explicite de débrief d'une partie ; mode fixé dans le code (DEBRIEF_APPEL, livré « desactive »).
// ENG-09 (AV-1 v1.3, L-1, D-103 K3 accordé) : VERSION_DRAPEAUX @5, liste fermée de 16 (les 11 de @4 puis, dans l'ordre de L-1, les cinq nouveaux).
//   ÉTAPE 1 (lots L, R, P) : « redaction_v04 » (R, non réservé au banc), « savoir_modele_v04 » (P, non réservé au banc, EXIGE redaction_v04), « mesures_latence_v04 » (L, non réservé au banc).
//   ÉTAPE 2 (lots C, B), noms réservés dans la liste fermée mais NON LIVRÉS à l'étape 1 : « comprehension_v04 » (C), « effort_bas_banc » (B, RÉSERVÉ AU BANC). Allumés, ils sont refusés (drapeau_non_livre) : aucun comportement deviné, aucun drapeau muet.
// Liste FERMÉE : un drapeau inconnu en v = 2 est une erreur d'appel (aucun comportement deviné).
'use strict';
const VERSION_DRAPEAUX = 'nils.v04.drapeaux@5';
const DRAPEAUX = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04',
  'redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc'];
// Drapeaux réservés au banc (chaine[0] === 'banc') : refusés hors banc.
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique', 'chiffres_v04', 'effort_bas_banc'];
// Drapeaux nommés par le contrat mais dont le comportement est livré à l'étape 2 : allumés, l'appel est refusé.
const NON_LIVRES = ['comprehension_v04', 'effort_bas_banc'];
// Prérequis : drapeau → drapeau exigé (AV-1 v1.3, L-1).
const PREREQUIS = { savoir_modele_v04: 'redaction_v04' };

function lireDrapeaux(appel) {
  const a = appel || {};
  const ext = a.v04 && typeof a.v04 === 'object' && !Array.isArray(a.v04) ? a.v04 : null;
  const v2 = !!ext && ext.v === 2;
  const d = {}; DRAPEAUX.forEach(k => { d[k] = false; });
  const erreurs = [];
  if (!v2) return { v2: false, d, actifs: [], erreurs, version: VERSION_DRAPEAUX };
  const src = ext.drapeaux === undefined ? {} : ext.drapeaux;
  if (src === null || typeof src !== 'object' || Array.isArray(src)) erreurs.push('drapeaux_non_objet');
  else for (const [k, val] of Object.entries(src)) {
    if (!DRAPEAUX.includes(k)) { erreurs.push('drapeau_inconnu:' + String(k).slice(0, 40)); continue; }
    if (typeof val !== 'boolean') { erreurs.push('drapeau_non_booleen:' + k); continue; }
    d[k] = val;
  }
  const banc = Array.isArray(a.chaine) && a.chaine[0] === 'banc';
  for (const k of BANC_SEUL) if (d[k] && !banc) { erreurs.push('drapeau_banc_seul:' + k); d[k] = false; }
  for (const k of NON_LIVRES) if (d[k]) { erreurs.push('drapeau_non_livre:' + k); d[k] = false; }
  for (const [k, pre] of Object.entries(PREREQUIS)) if (d[k] && !d[pre]) { erreurs.push('drapeau_sans_prerequis:' + k); d[k] = false; }
  return { v2: true, d, actifs: DRAPEAUX.filter(k => d[k]), erreurs, version: VERSION_DRAPEAUX };
}
module.exports = { lireDrapeaux, DRAPEAUX, BANC_SEUL, NON_LIVRES, PREREQUIS, VERSION_DRAPEAUX };

__mods["./drapeaux.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.0-cand — normaliseurs de classe 4 (contrat v0.4 §E8.2 ; O-4 : liste à soumettre).
// Liste FERMÉE et versionnée. Un normaliseur extrait d'un appui les valeurs canoniques qu'il sait reproduire ;
// la valeur finale proposée doit appartenir à cet ensemble (ou être une sous-chaîne littérale de l'appui, classe 1).
'use strict';
const VERSION_NORMALISEURS = 'nils.v04.normaliseurs@1';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const UNITES = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
const DIZAINES = { vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };

// « vingt-cinq », « trente et un », « dix-huit », « soixante-dix » (jusqu'à 99, hors 80-99 complexes : quatre-vingt[s] géré)
function nombresEcrits(texte) {
  const mots = norm(texte).replace(/-/g, ' ').split(' ');
  const out = new Set();
  for (let i = 0; i < mots.length; i++) {
    let v = null, j = i;
    if (mots[i] === 'quatre' && /^vingts?$/.test(mots[i + 1] || '')) { v = 80; j = i + 1; }
    else if (DIZAINES[mots[i]] != null) v = DIZAINES[mots[i]];
    else if (mots[i] === 'dix' && ['sept', 'huit', 'neuf'].includes(mots[i + 1])) { v = 10 + UNITES[mots[i + 1]]; j = i + 1; }
    else if (UNITES[mots[i]] != null) v = UNITES[mots[i]];
    if (v == null) continue;
    if (v >= 20) {
      let k = j + 1; if (mots[k] === 'et') k++;
      const s = mots[k];
      if (s === 'dix' && ['sept', 'huit', 'neuf'].includes(mots[k + 1])) { v += 10 + UNITES[mots[k + 1]]; j = k + 1; }
      else if (s && UNITES[s] != null && UNITES[s] < 17 && UNITES[s] > 0) { v += UNITES[s]; j = k; }
    }
    out.add(v);
    i = j;            // les mots consommés ne produisent pas de valeur partielle (« vingt-cinq » ne donne pas aussi 5)
  }
  return out;
}
function nombresChiffres(texte) {
  const out = new Set();
  for (const m of String(texte || '').matchAll(/(\d+)(?:[.,](\d+))?/g)) out.add(Number(m[2] != null ? m[1] + '.' + m[2] : m[1]));
  return out;
}
const N = {
  nombre: t => new Set([...nombresEcrits(t), ...nombresChiffres(t)].map(String)),
  duree_minutes: t => {
    const out = new Set(); const n = norm(t).replace(/-/g, ' ');
    for (const m of n.matchAll(/(\d+)\s*h\s*(\d+)?/g)) out.add(String(Number(m[1]) * 60 + Number(m[2] || 0)));
    for (const m of n.matchAll(/(\d+)\s*(?:min|minutes?|mn)\b/g)) out.add(String(Number(m[1])));
    for (const m of n.matchAll(/([a-z ]+?)\s*minutes?\b/g)) { const w = m[1].trim().split(' '); const vs = [...nombresEcrits(w.slice(-3).join(' '))]; if (vs.length) out.add(String(Math.max(...vs))); }
    if (/\b(une|1) heure\b/.test(n)) out.add('60');
    if (/\bune demi heure\b/.test(n)) out.add('30');
    return out;
  },
  jour: t => { const n = norm(t); return new Set(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'].filter(j => new RegExp('\\b' + j + 's?\\b').test(n))); },
  frequence: t => {
    const out = new Set(); const n = norm(t);
    for (const m of n.matchAll(/(\S+)\s+fois\s+par\s+(jour|semaine|mois)/g)) {
      const c = [...nombresEcrits(m[1]), ...nombresChiffres(m[1])][0];
      if (c != null) out.add(c + '/' + m[2]);
    }
    for (const m of n.matchAll(/\b(chaque|tous les|toutes les)\s+(jour|jours|semaine|semaines|mois)\b/g)) out.add('1/' + m[2].replace(/s$/, ''));
    if (/\bpar jour\b/.test(n) && !out.size) out.add('1/jour');
    return out;
  },
  index: t => { const out = new Set(); const n = norm(t);
    for (const m of n.matchAll(/(?:sous|moins de|en dessous de|a)\s+(\d+(?:[.,]\d+)?)/g)) out.add('sous ' + m[1].replace(',', '.'));
    for (const m of n.matchAll(/(?:sous|moins de)\s+([a-z -]+)/g)) for (const v of nombresEcrits(m[1].split(' ').slice(0, 3).join(' '))) out.add('sous ' + v);
    return out; }
};
const LISTE = Object.keys(N);
// La valeur finale est-elle reproductible depuis l'appui par ce normaliseur ?
function reproduit(appui, valeur, normaliseur) {
  if (!LISTE.includes(normaliseur)) return { ok: false, motif: 'normaliseur_inconnu' };
  const canon = norm(String(valeur)).replace(',', '.');
  const vals = [...N[normaliseur](appui)].map(v => norm(v).replace(',', '.'));
  return vals.includes(canon) ? { ok: true } : { ok: false, motif: 'valeur_non_reproduite', valeurs_reproductibles: vals.slice(0, 8) };
}
module.exports = { reproduit, LISTE_NORMALISEURS: LISTE, normaliser: norm, VERSION_NORMALISEURS, _N: N };

__mods["./normaliseurs.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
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

__mods["./validation_propositions.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.0-cand — extension FACULTATIVE de l'appel de rédaction existant (contrat v0.4 §E7 ; GO 11:34 point D).
// Ajoute au schéma de l'outil « repondre » une propriété NON requise « propositions_memoire » et une courte section de consigne
// dans le message utilisateur, juste avant la phrase finale. D0, la couche CORE et le bloc mémoire v2 ne sont pas modifiés.
// N'est appliquée que si le drapeau propositions_memoire est allumé. AUCUNE exécution payante avant validation du diff (DIFF_CONSIGNE_REDACTION_v0_4.md).
'use strict';
const { NATURES } = require('./validation_propositions.js');
const { LISTE_NORMALISEURS } = require('./normaliseurs.js');
const VERSION_SCHEMA = 'nils.v04.propositions_memoire@1';
const SCHEMA = {
  type: 'array', maxItems: 6,
  items: { type: 'object', additionalProperties: false, required: ['nature', 'plafond', 'ancrage'], properties: {
    nature: { type: 'string', enum: NATURES },
    plafond: { type: 'string', enum: ['aucun', 'session_seule', 'differe'] },
    ref: { type: 'string' },
    valeur_finale: { type: 'string' },
    statut_cible: { type: 'string', enum: ['actif', 'reporte', 'abandonne', 'termine'] },
    nature_restriction: { type: 'string', enum: ['oubli_session', 'ne_pas_mentionner', 'oublie_durablement', 'ne_pas_retenir'] },
    certitude: { type: 'string', enum: ['nette', 'incertaine'] },
    motif: { type: 'string' },
    ancrage: { type: 'object', additionalProperties: false, required: ['classe'], properties: {
      classe: { type: 'integer', enum: [1, 2, 3, 4] },
      appui: { type: 'string' },
      normaliseur: { type: 'string', enum: LISTE_NORMALISEURS },
      question_id: { type: 'string' },
      ref: { type: 'string' } } } } }
};
const SECTION = [
  'Propositions de mémoire (facultatif) :',
  "- Le plus souvent, laisse « propositions_memoire » vide. N'y mets quelque chose que si le joueur, dans ce message, déclare, corrige, met en pause, abandonne ou reprend un objectif, une préférence ou un fait durable sur son jeu, ou s'il demande d'oublier ou de ne plus évoquer quelque chose.",
  "- Chaque proposition cite dans « ancrage.appui » les mots exacts du joueur sur lesquels elle repose (classe 1), ou la question à laquelle il répond (classe 2, « question_id »), ou la référence du carnet visée (classe 3), ou un appui accompagné d'un « normaliseur » quand tu convertis ses mots en valeur (classe 4 : « vingt-cinq minutes » devient 25).",
  "- Si le joueur hésite, se reprend ou parle de quelqu'un d'autre, mets « plafond » à « session_seule » ou « aucun ».",
  "- Ce champ est une proposition : rien n'est enregistré par ta réponse. N'écris jamais dans « reponse » que tu as noté, enregistré ou retenu quoi que ce soit pour les prochaines fois. Si le joueur demande d'oublier, tiens-en compte dans cette conversation.",
  "- Ne pose pas de question uniquement pour remplir ce champ."
].join('\n');
const FIN = "Réponds uniquement avec l'outil « repondre ».";
// b : sortie de « Préparer la rédaction (carnet) » (json complet). Retourne une copie étendue ; ne mute pas b.
function etendre(b) {
  const ra = JSON.parse(JSON.stringify(b.requete_anthropic));
  const outil = (ra.tools || []).filter(t => t.name === 'repondre')[0];
  if (!outil) throw new Error('V04 : outil repondre absent — aucun appel lancé');
  if (outil.input_schema.properties.propositions_memoire) throw new Error('V04 : propositions_memoire déjà présent — aucun appel lancé');
  outil.input_schema.properties.propositions_memoire = JSON.parse(JSON.stringify(SCHEMA));
  const u = ra.messages[0];
  if (typeof u.content !== 'string') throw new Error('V04 : message utilisateur de forme inattendue — aucun appel lancé');
  u.content = u.content.endsWith(FIN) ? u.content.slice(0, u.content.length - FIN.length) + SECTION + '\n\n' + FIN : u.content + '\n\n' + SECTION;
  return { ...b, requete_anthropic: ra, v04_redaction: { version: VERSION_SCHEMA, section_caracteres: SECTION.length } };
}
module.exports = { etendre, SCHEMA, SECTION, FIN, VERSION_SCHEMA };

__mods["./schema_propositions.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.1-cand — point de contrôle logique (contrat v0.4 E2 et E6 ; contrat commun v2 §1, §5.4).
// Toute lecture mémorielle (index avant sélection, blocs avant rédaction, récupération complémentaire) passe par ces fonctions.
// Quatre blocs typés : session, rappel, carnet, trajectoire. Rappel et TRAJECTOIRE : non disponibles en v0.4 => vides, motif tracé.
// Module pur : il FILTRE ce qu'on lui donne, il ne lit aucune base.
'use strict';
const VERSION_CONTROLE = 'nils.v04.controle_contexte@2';
const CAPACITES = { session: true, carnet: true, rappel: false, trajectoire: false };

const avant = (a, b) => a.tour < b.tour || (a.tour === b.tour && (a.rang ?? 0) <= (b.rang ?? 0));   // (t, r) ≤ (T, R) ; rang absent = 0 (prudence)

// etat : { portees:{lecture[], ecriture[]}, portee_du_tour, generation_courante?, frontieres:[{portee, tour, rang, etendue:'carnet'|'cible', ref?}],
//          restrictions:[{ref, nature}], engagements:[{ref, portee, texte, statut, generation?}], session:{faits[], decisions[], questions[]}, historique:[{tour, message, reponse}] }
function restrictionsPar(etat) {
  const m = new Map();
  for (const r of [...((etat && etat.restrictions) || []), ...(((etat && etat.session) || {}).restrictions || [])]) if (r && r.ref) { if (!m.has(r.ref)) m.set(r.ref, new Set()); m.get(r.ref).add(r.nature); }
  return m;
}
function frontiereMax(etat, portee) {
  const fs = ((etat && etat.frontieres) || []).filter(f => f && f.portee === portee && f.etendue === 'carnet');
  return fs.reduce((m, f) => (!m || avant(m, f) ? f : m), null);
}
function oublieCible(etat, ref) {
  return ((etat && etat.frontieres) || []).some(f => f && f.etendue === 'cible' && f.ref === ref);
}

// Engagements lisibles : portée en lecture, non oubliés, non restreints par oubli_session / oublie_durablement, génération courante.
function engagementsLisibles(etat) {
  const lect = new Set(((etat && etat.portees) || {}).lecture || []);
  const R = restrictionsPar(etat);
  const gen = etat && etat.generation_courante;
  const out = [], masques = { hors_lecture: 0, restreints: 0, oublies: 0, generation_perimee: 0 };
  for (const e of (etat && etat.engagements) || []) {
    if (!e || !lect.has(e.portee)) { masques.hors_lecture++; continue; }
    const rs = R.get(e.ref) || new Set();
    if (rs.has('oubli_session') || rs.has('oublie_durablement')) { masques.restreints++; continue; }
    if (oublieCible(etat, e.ref)) { masques.oublies++; continue; }
    const frE = frontiereMax(etat, e.portee);
    if (frE && (e.tour == null || avant({ tour: e.tour, rang: e.rang ?? 0 }, frE))) { masques.oublies++; continue; }   // antérieur à un oubli total : masqué (état initial compris)
    if (gen != null && e.generation != null && e.generation !== gen) { masques.generation_perimee++; continue; }
    out.push({ ref: e.ref, portee: e.portee, texte: e.texte, statut: e.statut || 'actif', ne_pas_citer: rs.has('ne_pas_mentionner'), ne_pas_retenir: rs.has('ne_pas_retenir') });
  }
  return { engagements: out, masques };
}

// E2 — index sans texte (avant la sélection) : références et natures seulement.
function indexMemoire(etat) {
  const { engagements, masques } = engagementsLisibles(etat);
  return { version: VERSION_CONTROLE, refs: engagements.map(e => ({ ref: e.ref, statut: e.statut, portee: e.portee })), n_refs: engagements.length, masques, carnet_present: !!(etat && etat.carnet_present) };
}

// E6 — blocs servis à la rédaction et à la couche sémantique.
function blocsContexte(etat, options) {
  const opt = options || {};
  const portee = etat && etat.portee_du_tour;
  const fr = frontiereMax(etat, portee);
  const { engagements, masques } = engagementsLisibles(etat);
  const histo = ((etat && etat.historique) || []).filter(h => !fr || !(h.tour != null && avant({ tour: h.tour, rang: 0 }, fr)));
  const S = (etat && etat.session) || {};
  const garder = it => !fr || it.tour == null || !avant({ tour: it.tour, rang: it.rang ?? 0 }, fr);
  const carnetSuspendu = false;   // P9 simulée en suspension instantanée (écart S4) : les engagements antérieurs à la frontière sont masqués, les postérieurs servis
  const blocs = {
    session: { en_tete: { generation: null, version: VERSION_CONTROLE, vide: false, motif_si_vide: null },
               historique: histo, faits: (S.faits || []).filter(garder), decisions: (S.decisions || []).filter(garder), questions: (S.questions || []).filter(garder) },
    carnet: carnetSuspendu
      ? { en_tete: { generation: etat.generation_courante ?? null, vide: true, motif_si_vide: 'suspendu_oubli_total' }, engagements: [] }
      : { en_tete: { generation: etat.generation_courante ?? null, vide: engagements.length === 0, motif_si_vide: engagements.length ? null : 'aucun_engagement_lisible' }, engagements },
    rappel: { en_tete: { generation: null, vide: true, motif_si_vide: 'capacite_non_disponible_v04' } },
    trajectoire: { en_tete: { generation: null, vide: true, motif_si_vide: 'capacite_non_disponible_v04' } }
  };
  if (opt.rappel_fixture || opt.trajectoire_fixture) blocs._refus = 'fixture_non_admise_v04';   // contrat commun v2 §2 : aucun résumé ni projection servis en v0.4
  return { version: VERSION_CONTROLE, blocs, masques, coupure_oubli: fr ? { active: true, T: fr.tour, r: fr.rang ?? 0 } : { active: false } };
}

// E5 — récupération complémentaire ciblée : seulement si un référent est ambigu ou absent ET que l'index n'est pas vide ; au plus 1 par tour.
function recuperationComplementaire(etat, demande, deja) {
  if (deja) return { autorisee: false, motif: 'deja_faite_ce_tour' };
  const idx = indexMemoire(etat);
  if (!idx.n_refs) return { autorisee: false, motif: 'index_vide' };
  if (!demande || !['ambigu', 'absent'].includes(demande.statut)) return { autorisee: false, motif: 'referent_non_ambigu' };
  const { engagements } = engagementsLisibles(etat);
  return { autorisee: true, motif: 'referent_' + demande.statut, candidats: engagements.map(e => ({ ref: e.ref, texte: e.texte, statut: e.statut })) };
}

// ---- ENG-02 / AV-1 §3.1 : garde sur le carnet SERVI par la chaîne gelée (nœud « Préparer la rédaction (carnet) »). Pure, sans lecture de base, sans texte du carnet. ----
// e : { decision_active, contrat, statut, transmis, refs:{ref->id}, n_lignes, n_engagements, exclus:[id] }
// C1 : si transmis, alors decision_active === true, contrat === 'carnet_lire_v1' et statut ∈ {ok, vide}.
// C2 : aucune valeur de refs n'appartient à exclus (oubli de session).   C3 : nombre de refs = n_lignes + n_engagements.
// C0 (défensif, hors contrat) : entrée mal formée => non conforme (repli sûr : retrait).
// Sortie : { version, conforme, violations:[codes], blocs:[{type, source, generation:null, vide, motif}], coupure_oubli }. Les codes ne contiennent aucun contenu.
function controlerCarnetServi(e) {
  const violations = [];
  const ok = e && typeof e === 'object' && e.refs && typeof e.refs === 'object' && !Array.isArray(e.refs) && Array.isArray(e.exclus)
    && Number.isInteger(e.n_lignes) && Number.isInteger(e.n_engagements) && typeof e.transmis === 'boolean';
  if (!ok) violations.push('C0');
  else {
    if (e.transmis && !(e.decision_active === true && e.contrat === 'carnet_lire_v1' && (e.statut === 'ok' || e.statut === 'vide'))) violations.push('C1');
    const ex = new Set(e.exclus);
    if (Object.values(e.refs).some(id => ex.has(id))) violations.push('C2');
    if (Object.keys(e.refs).length !== e.n_lignes + e.n_engagements) violations.push('C3');
  }
  const conforme = violations.length === 0;
  const transmis = !!(ok && e.transmis);
  let motifCarnet = null;
  if (!conforme) motifCarnet = 'carnet_retire_controle';
  else if (!transmis) motifCarnet = !e.decision_active ? 'memoire_non_demandee' : (['refus', 'indisponible', 'erreur'].includes(e.statut) ? 'lecture_' + e.statut : 'aucun_element_servi');
  return { version: VERSION_CONTROLE, conforme, violations,
    blocs: [
      { type: 'session', source: 'chaine_gelee_v032', generation: null, vide: null, motif: 'non_evalue_par_la_garde' },
      { type: 'carnet', source: 'carnet_lire_v1', generation: null, vide: !(conforme && transmis), motif: motifCarnet },
      { type: 'rappel', source: null, generation: null, vide: true, motif: 'capacite_non_disponible_v04' },
      { type: 'trajectoire', source: null, generation: null, vide: true, motif: 'capacite_non_disponible_v04' } ],
    coupure_oubli: { active: false, motif: 'frontieres_non_fournies_e1' } };
}
module.exports = { controlerCarnetServi, indexMemoire, blocsContexte, recuperationComplementaire, engagementsLisibles, avant, CAPACITES, VERSION_CONTROLE };

__mods["./controle_contexte.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — SHA-256 en JavaScript pur (UTF-8). Ne dépend ni de « crypto » ni de Buffer (refusés par certains exécuteurs n8n).
// Recopie de la fonction sha256 des nœuds gelés « Requête OpenAI (rédaction) (base) » et « (mémoire) » ; recoupée avec crypto dans les tests hors ligne.
'use strict';
function sha256(msg) {
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var s = unescape(encodeURIComponent(String(msg))), b = [], i, j;
  for (i = 0; i < s.length; i++) b.push(s.charCodeAt(i));
  var bitLen = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
  var hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
  b.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  for (var off = 0; off < b.length; off += 64) {
    var w = new Array(64);
    for (i = 0; i < 16; i++) w[i] = ((b[off + 4 * i] << 24) | (b[off + 4 * i + 1] << 16) | (b[off + 4 * i + 2] << 8) | b[off + 4 * i + 3]) | 0;
    for (i = 16; i < 64; i++) { var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (i = 0; i < 64; i++) {
      var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
      var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  var out = ''; for (j = 0; j < 8; j++) out += ('00000000' + (H[j] >>> 0).toString(16)).slice(-8);
  return out;
}
// Longueur UTF-8 en octets, sans Buffer (même méthode que les nœuds gelés).
function octets(s) { return unescape(encodeURIComponent(String(s))).length; }
module.exports = { sha256, octets };

__mods["./sha256_pur.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — texte des deux blocs de rédaction (ENG-09, CONTRAT v1 §3.2 et §4 ; K3-2 et K3-3 accordés, D-103). Texte transcrit à l'identique du contrat (fences), jamais retapé.
// Constantes seulement. Le bloc est CONSTANT : un seul texte par combinaison de drapeaux (cache stable, C4-c) ; l'intention n'est jamais injectée dans les instructions.
'use strict';
const REGLES_FORME = "Forme de la réponse (règles NILS ENGINE, transitoires). Elles précisent la forme et la longueur laissées libres plus haut, et priment sur elles. Une demande explicite du joueur (« détaille », « fais court ») prime sur elles.\n1. Une idée directrice par réponse. Pas deux pistes conditionnelles : si une information manque et change vraiment le conseil, pose la question qui tranche ; sinon, donne la piste la plus probable.\n2. Longueur selon ce que fait la réponse :\n- question de diagnostic : 15 à 40 mots, une seule question ;\n- clarification (reformuler, préciser) : 10 à 30 mots ;\n- conseil technique simple : 40 à 90 mots ;\n- explication demandée : la longueur qu'exige la demande, toujours sur une idée ;\n- analyse de ses données ou de sa progression : la longueur que justifie ce que tu lui apprends ;\n- simple échange : court et naturel.\n3. Une seule question par réponse, à la fin. Quand un diagnostic est nécessaire, la question vient avant toute prescription : ni exercice ni correction avant sa réponse. Quand ce que tu sais suffit (son message, la conversation), réponds directement, sans question. Ne repose jamais une question à laquelle il a déjà répondu. Une réponse courte se lit comme la réponse à ta dernière question.\n4. Quand l'erreur ou la trajectoire est établie, nomme d'abord le levier principal qui la corrige, en une phrase concrète, puis au plus un repère ou un test.\n5. Mots simples : pas de jargon de coach ni d'anglicisme quand un mot français courant existe. Un terme technique seulement s'il sert, expliqué en quelques mots.\n6. Si une question de diagnostic EOS est fournie, c'est elle que tu poses. Si des passages EOS correspondent, appuie ton conseil sur eux.\n7. Dans « forme », indique ce que fait ta réponse : diagnostic, clarification, conseil, explication, analyse ou echange.";
const PARAGRAPHE_SAVOIR = "Savoir général (transitoire). Quand les ressources EOS ne couvrent pas le sujet, tu peux t'appuyer sur ton savoir golfique général pour nommer le levier principal. Distingue toujours, avec des mots simples, ce que le joueur a dit ou constaté (établi), ta cause probable (« probablement », « le plus souvent ») et ce qui est vrai en général. Ne présente jamais une hypothèse comme un diagnostic établi. N'attribue jamais à NILS, à une fiche ou à un coach un contenu qui ne t'a pas été fourni. Dans « provenance », indique d'où vient le fond de ta réponse et le statut de ce que tu affirmes sur son jeu.";
module.exports = { REGLES_FORME, PARAGRAPHE_SAVOIR };

__mods["./blocs_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — lot R (ENG-09 CONTRAT v1 §3 ; AV-1 v1.3 L-2) : bloc de rédaction, schéma « forme », trace « redaction ». Module pur : ni horloge, ni réseau, ni environnement.
// Voie R-I (K3-1 accordé) : le bloc est la DERNIÈRE partie des instructions de l'appel OpenAI, après D0-v1, la couche CORE et, s'il est présent, le bloc mémoire v2. Ces trois parties ne sont pas modifiées.
// Le bloc est CONSTANT (un texte par combinaison de drapeaux : « redaction_v04 » seul ; avec « savoir_modele_v04 ») : le préfixe reste stable pour le cache.
'use strict';
const { sha256, octets } = require('./sha256_pur.js');
const { REGLES_FORME, PARAGRAPHE_SAVOIR } = require('./blocs_v04.js');
const VERSION_REDACTION = 'nils.v04.redaction@1';
const BLOC_TOUR = REGLES_FORME;
const BLOC_TOUR_SAVOIR = REGLES_FORME + '\n' + PARAGRAPHE_SAVOIR;
// Empreintes constantes du code (étape 1 du contrôle d'intégrité) : le texte ne peut pas changer sans changer ces constantes.
const BLOC_TOUR_SHA256 = '1d608351ef621b5bcdbf8822a7d43c9ded8c173dd2a4df220a2908320d1120f5';
const BLOC_TOUR_SAVOIR_SHA256 = '9a04b40252fe6a767e38bc31ef4cacd1ef539e42a81c8cc2d156a342b2b0d6ba';
// Empreintes de D0-v1 et de la couche CORE (I-3), celles que vérifient les nœuds gelés.
const D0_SHA256 = 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3';
const COUCHE_SHA256 = '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035';
const FORMES = ['diagnostic', 'clarification', 'conseil', 'explication', 'analyse', 'echange'];
const PLAGES = { diagnostic: { min: 15, max: 40 }, clarification: { min: 10, max: 30 }, conseil: { min: 40, max: 90 } };   // D-100, références initiales, à étalonner par QUALYS
const FONDS = ['eos', 'savoir_modele', 'mixte', 'sans_objet'];
const STATUTS = ['etabli', 'hypothese', 'general', 'sans_objet'];

const blocPour = avecSavoir => (avecSavoir ? { texte: BLOC_TOUR_SAVOIR, sha256: BLOC_TOUR_SAVOIR_SHA256, avec_savoir: true } : { texte: BLOC_TOUR, sha256: BLOC_TOUR_SHA256, avec_savoir: false });

// ---- schéma de l'outil « repondre » (nœud non gelé « Préparer la rédaction ») ----
const SCHEMA_FORME = { type: 'string', enum: FORMES };
const SCHEMA_PROVENANCE = { type: 'object', additionalProperties: false, required: ['fond', 'statut'], properties: { fond: { type: 'string', enum: FONDS }, statut: { type: 'string', enum: STATUTS } } };
// b : sortie de « Préparer la rédaction (carnet) » (ou déjà étendue). Retourne une copie étendue ; ne mute pas b. « required » n'est pas modifié : propriétés facultatives (nullables après la conversion stricte gelée).
function etendreSchema(b, opts) {
  const o = opts || {};
  const ra = JSON.parse(JSON.stringify(b.requete_anthropic));
  const outil = (ra.tools || []).filter(t => t.name === 'repondre')[0];
  if (!outil) throw new Error('V04 : outil repondre absent — aucun appel lancé');
  const p = outil.input_schema.properties;
  if (o.forme) { if (p.forme) throw new Error('V04 : forme déjà présent — aucun appel lancé'); p.forme = JSON.parse(JSON.stringify(SCHEMA_FORME)); }
  if (o.provenance) { if (p.provenance) throw new Error('V04 : provenance déjà présent — aucun appel lancé'); p.provenance = JSON.parse(JSON.stringify(SCHEMA_PROVENANCE)); }
  return { ...b, requete_anthropic: ra, v04_schema_redaction: { version: VERSION_REDACTION, forme: !!o.forme, provenance: !!o.provenance } };
}

// ---- nœuds R-I « Requête OpenAI (rédaction) » et « (reprise) » ----
// j : sortie du nœud gelé « (mémoire) » (ou « (base) » par lui). Ordre fixé par le contrat §3.1 : (1) bloc, (2) instructions entrantes et D0/CORE, (3) configuration de recette, (4) ajout, (5) empreintes. Tout écart : exception, aucun appel.
function appliquerBloc(j, avecSavoir) {
  const bl = blocPour(avecSavoir);
  if (sha256(bl.texte) !== bl.sha256) throw new Error('INTEGRITE : empreinte du bloc de rédaction non conforme — aucun appel lancé');
  const req = JSON.parse(JSON.stringify(j.requete_openai));
  const emp = j.empreintes || {};
  if (typeof req.instructions !== 'string' || sha256(req.instructions) !== emp.instructions) throw new Error('INTEGRITE : instructions entrantes différentes de leur empreinte — aucun appel lancé');
  if (j.d0_empreinte_verifiee !== true || j.d0_sha256 !== D0_SHA256 || j.couche_core_sha256 !== COUCHE_SHA256) throw new Error('INTEGRITE : empreintes D0 ou couche CORE non confirmées — aucun appel lancé');
  if (req.model !== 'gpt-6.2-sol' || !req.reasoning || req.reasoning.effort !== 'medium' || req.max_output_tokens !== 4000 || req.store !== false) throw new Error('CONFIG : requête différente de la configuration de recette — aucun appel lancé');
  const avant = req.instructions;
  req.instructions = avant + '\n' + bl.texte;
  const corps = JSON.stringify(req);
  const empreintes = Object.assign({}, emp, { instructions_base: emp.instructions_base || emp.instructions, instructions_avant_bloc_tour: emp.instructions, bloc_tour: bl.sha256, instructions: sha256(req.instructions), entree: sha256(JSON.stringify(req.input)), outils: sha256(JSON.stringify(req.tools)), requete_complete: sha256(corps), octets_requete: octets(corps) });
  return Object.assign({}, j, { requete_openai: req, empreintes, bloc_tour: { ajoute: true, sha256: bl.sha256, octets: octets(bl.texte), avec_savoir: bl.avec_savoir } });
}

// ---- trace « redaction » (signaler, ne pas reprendre ; C3-c) ----
const mots = t => String(t || '').split(/\s+/).filter(Boolean).length;   // même règle que QUALYS et que « perf:mots » de « Valider »
const phrases = t => String(t || '').split(/(?<=[.!?…])\s+/).filter(z => z.trim().length).length;
const questions = t => (String(t || '').match(/\?/g) || []).length;
const CONDITIONNEL_SI = /(?:^|[^\p{L}])(?:si|s['’]ils?)(?![\p{L}])/giu;   // indicatif : « si » conjonction ou adverbe, « s'il(s) »
const conditionnelsSi = t => (String(t || '').match(CONDITIONNEL_SI) || []).length;
function tracerRedaction(entree) {
  const e = entree || {};
  const forme = FORMES.includes(e.forme) ? e.forme : null;
  const m = mots(e.texte);
  const plage = forme && PLAGES[forme] ? { min: PLAGES[forme].min, max: PLAGES[forme].max } : null;
  const bloc = e.bloc && typeof e.bloc === 'object' ? e.bloc : null;
  return { version: VERSION_REDACTION, voie: 'instructions', bloc_sha256: bloc ? bloc.sha256 ?? null : null, bloc_octets: bloc ? bloc.octets ?? null : null,
    forme_declaree: forme, mots: m, phrases: phrases(e.texte), questions: questions(e.texte), conditionnels_si: conditionnelsSi(e.texte),
    plage, hors_plage: plage ? (m < plage.min || m > plage.max) : null };
}
module.exports = { VERSION_REDACTION, BLOC_TOUR, BLOC_TOUR_SAVOIR, BLOC_TOUR_SHA256, BLOC_TOUR_SAVOIR_SHA256, D0_SHA256, COUCHE_SHA256, FORMES, PLAGES, FONDS, STATUTS,
  blocPour, etendreSchema, appliquerBloc, tracerRedaction, SCHEMA_FORME, SCHEMA_PROVENANCE, RECOPIES: { mots, phrases, questions, conditionnelsSi } };

__mods["./redaction_v04.js"] = module.exports; })();
// ---- fin des modules ----
// ENG-09 (v0.4.2-r-cand) : + extension du schéma « forme » / « provenance » (lots R et P). Drapeaux éteints : sortie = entrée, octet pour octet, comme avant.
// NILS — conducteur v0.4.1-cand — « Préparer la rédaction » (nœud v0.4 portant le nom d'origine ; le nœud gelé est renommé « Préparer la rédaction (carnet) », code identique).
// Les nœuds en aval (Requête OpenAI, Adapter, Préparer, Valider, Sortie, Mémoire…) lisent ce nœud par son nom : sans drapeau, ils lisent donc exactement la sortie gelée.
// Drapeaux propositions_memoire ET controle_contexte éteints (ou extension v04 absente) : sortie = entrée, octet pour octet.
// controle_contexte allumé (AV-1, ENG-02) : garde v0.4 sur le carnet servi par « (carnet) ». Conforme : requête inchangée, seule la clé v04_controle s'ajoute.
//   Non conforme : carnet retiré EN ENTIER (requête et radar restaurés depuis « Préparer la rédaction (base) », memoire_tour = forme d'une lecture « refus » v0.3.2).
// propositions_memoire allumé : ajoute au schéma de « repondre » la propriété facultative propositions_memoire et la section de consigne (diff : DIFF_CONSIGNE_REDACTION_v0_4.md).
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || !(D.d.propositions_memoire || D.d.controle_contexte || D.d.redaction_v04)) return items;   // ENG-09 : « savoir_modele_v04 » exige « redaction_v04 » (refusé sinon, au drapeau)
let j = items[0].json;
if (D.d.controle_contexte) {
  const essai = f => { try { return f(); } catch (e) { return null; } };
  const mt = j && j.memoire_tour && typeof j.memoire_tour === 'object' && !Array.isArray(j.memoire_tour) ? j.memoire_tour : null;
  const m = essai(() => $('Appels (initial)').first().json.memoire) || null;
  const cc2 = m && m.cc2 && typeof m.cc2 === 'object' ? m.cc2 : {};
  const x = essai(() => $('Comprendre et sélectionner').first().json) || {};
  const dec = x.session && Array.isArray(x.session.decisions) ? x.session.decisions : [];
  const entree = { decision_active: essai(() => $('Lecture mémoire (décision)').first().json.memoire_actif) === true,
    contrat: cc2.resultat && typeof cc2.resultat === 'object' ? cc2.resultat.contrat : null, statut: cc2.statut ?? null,
    transmis: mt ? (mt.actif === false ? false : mt.transmis) : null, refs: mt ? (mt.actif === false ? {} : mt.refs) : null,   // { actif: false } = mémoire non demandée (forme gelée) : rien de servi
    n_lignes: mt ? (mt.actif === false ? 0 : mt.n_lignes) : null, n_engagements: mt ? (mt.actif === false ? 0 : mt.n_engagements) : null,
    exclus: dec.filter(d => d && typeof d.id === 'string' && d.id.indexOf('oubli:') === 0).map(d => d.id) };
  const g = __req('./controle_contexte.js').controlerCarnetServi(entree);
  const v04_controle = { version: g.version, conforme: g.conforme, violations: g.violations, blocs: g.blocs, coupure_oubli: g.coupure_oubli,
    action: g.conforme ? null : 'carnet_retire', transmis_avant: !!(mt && mt.transmis === true), transmis_apres: g.conforme && !!(mt && mt.transmis === true) };
  if (g.conforme) j = { ...j, v04_controle };
  else {
    // base : dernière exécution du nœud « (base) » = celle du passage courant (la base précède toujours « (carnet) » dans le même passage).
    const base = $('Préparer la rédaction (base)').last().json;
    const r = { ...j, requete_anthropic: base.requete_anthropic };
    if ('radar_txt' in base) r.radar_txt = base.radar_txt; else delete r.radar_txt;
    // forme d'une lecture « refus » du nœud gelé : mêmes clés, compteurs à zéro, aucun élément transmis (les mesures en aval ne doivent rien compter de servi)
    r.memoire_tour = { actif: true, statut: 'refus', motif: 'controle_contexte', transmis: false, refs: {}, duree_lecture_ms: mt && Number.isFinite(mt.duree_lecture_ms) ? mt.duree_lecture_ms : 0,
      n_lignes: 0, n_engagements: 0, n_exclus: 0, section_caracteres: 0, fiche_presente: false, compte_present: false, tnc_fiche: null, tnc_compte: null };
    r.v04_controle = v04_controle;
    j = r;
  }
}
if (D.d.propositions_memoire) j = __req('./schema_propositions.js').etendre(j);
// ENG-09 lots R et P : propriété facultative « forme » (redaction_v04) et « provenance » (savoir_modele_v04) de l'outil « repondre » ; « required » inchangé. Le bloc de règles, lui, est ajouté aux instructions par « Requête OpenAI (rédaction) » (voie R-I).
if (D.d.redaction_v04) j = __req('./redaction_v04.js').etendreSchema(j, { forme: true, provenance: D.d.savoir_modele_v04 === true });
return [{ json: j }];
