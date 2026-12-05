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
//   ÉTAPE 2 (lots C, B), livrés : « comprehension_v04 » (C, non réservé au banc), « effort_bas_banc » (B, RÉSERVÉ AU BANC).
// Liste FERMÉE : un drapeau inconnu en v = 2 est une erreur d'appel (aucun comportement deviné).
'use strict';
const VERSION_DRAPEAUX = 'nils.v04.drapeaux@5';
const DRAPEAUX = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04',
  'redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc'];
// Drapeaux réservés au banc (chaine[0] === 'banc') : refusés hors banc.
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique', 'chiffres_v04', 'effort_bas_banc'];
// Drapeaux nommés par le contrat mais non livrés : allumés, l'appel est refusé. Étape 2 : tous livrés, liste vide (« effort_bas_banc » reste réservé au banc).
const NON_LIVRES = [];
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
// NILS — conducteur v0.4.0-cand — trace d'aiguillage (contrat commun R4/AIG v2 §9, contrat v0.4 E3).
// Construit traces.aiguillage à partir de la sélection CODE (A-0, nœud « Comprendre et sélectionner » inchangé)
// et, si qualifié, du signal JEV (A-1). CORE choisit : le signal n'ajoute que des indices tracés, jamais une autorité.
// Module pur, aucun appel, aucune écriture.
'use strict';
const VERSION_AIGUILLAGE = 'nils.v04.aiguillage@1';
// Liste FERMÉE des versions de qualification JEV acceptées (Cycle 3 Alpha : jev_q17_alpha@1.14.0).
const QUALIFICATIONS_ACCEPTEES = ['jev_q17_alpha@1.14.0'];
const INTENTIONS = ['information', 'consultation_donnees', 'conseil', 'analyse', 'recit_partie', 'objectif_progression', 'operation_memoire', 'regle', 'conversation', 'clarification_reponse'];
const DOMAINES = ['calendrier', 'merite', 'joueurs_clubs', 'regles', 'performances', 'debrief', 'technique', 'strategie', 'mental', 'progression', 'materiel', 'memoire', 'libre'];
// Capacité → code commun (registre §8). Inconnue = 'inconnu' (tracé, jamais deviné).
function codeDe(capacite, competence) {
  const c = String(capacite || ''), k = String(competence || '');
  if (/^calendrier\./.test(c) || k === 'calendrier') return 'calendrier';
  if (/^(joueurs|clubs)\./.test(c) || k === 'recherche') return 'recherche';
  if (/^merite\./.test(c) || k === 'merite') return 'merite';
  if (/^regles\./.test(c) || k === 'regles') return 'regles';
  if (/^(data|m2)\./.test(c) || k === 'data') return 'data';
  if (/^debrief\./.test(c) || k === 'debrief') return 'debrief';
  if (/^conseil\./.test(c) || k === 'conseil') return 'conseil';
  if (/^eos\./.test(c) || k === 'eos') return 'eos';
  if (/^memoire\./.test(c) || k === 'memoire') return 'memoire';
  return 'inconnu';
}
const CONTEXTE_DE = { memoire: 'carnet', data: 'cartes', debrief: 'cartes' };

function domaineDe(lc, codes) {
  const L = (lc && lc.L) || {};
  const sect = lc && lc.secteur;
  if (codes.includes('calendrier')) return 'calendrier';
  if (codes.includes('merite') || L.merite) return 'merite';
  if (codes.includes('recherche')) return 'joueurs_clubs';
  if (codes.includes('regles') || L.regles) return 'regles';
  if (codes.includes('debrief')) return 'debrief';
  if (codes.includes('data')) return 'performances';
  if (L.mental) return 'mental';
  if (codes.includes('eos') || codes.includes('conseil') || sect) return 'technique';
  if (codes.includes('memoire')) return 'memoire';
  return 'libre';
}
function intentionDe(lc, codes) {
  const L = (lc && lc.L) || {};
  if (L.incomprehension) return 'clarification_reponse';
  if (codes.includes('calendrier') || codes.includes('recherche') || codes.includes('merite')) return 'information';
  if (codes.includes('debrief')) return 'recit_partie';
  if (codes.includes('data')) return codes.includes('eos') ? 'conseil' : 'analyse';
  if (codes.includes('regles') || L.regles) return 'regle';
  if (codes.includes('eos') || codes.includes('conseil') || (lc && lc.secteur)) return 'conseil';
  return 'conversation';
}

// x : sortie de « Comprendre et sélectionner » (champs appels, lecture_code, refuses) ; qualification : signal facultatif de l'appel.
function construireTrace(x, qualification, options) {
  const opt = options || {};
  const appels = Array.isArray(x && x.appels) ? x.appels : [];
  const lc = (x && x.lecture_code) || {};
  const q = qualification && typeof qualification === 'object' ? qualification : null;
  const qVersion = q ? String(q.contrat || '') + '@' + String(q.version || '') : null;
  const qConsommee = !!(q && q.qualifie === true && QUALIFICATIONS_ACCEPTEES.includes(qVersion) && opt.drapeau_qualification === true);
  const competences = appels.map((a, i) => ({ code: codeDe(a.capacite, a.competence), capacite: a.capacite || null, role: i === 0 ? 'principale' : 'secondaire',
    parametres: a.parametres && typeof a.parametres === 'object' ? a.parametres : {}, origine: a.complement ? 'complement' : 'code' }));
  const codes = [...new Set(competences.map(c => c.code))];
  const ctx = [...new Set(codes.map(c => CONTEXTE_DE[c]).filter(Boolean))];
  if (Array.isArray(x && x.historique) && x.historique.length) ctx.push('historique');
  const trace = {
    version: VERSION_AIGUILLAGE,
    intention: intentionDe(lc, codes),
    domaine: domaineDe(lc, codes),
    competences,
    referents: Array.isArray(opt.referents) ? opt.referents : [],          // A-0 ne résout pas de référent : liste vide, jamais inventée
    contexte_requis: ctx,
    clarification: lc.L && lc.L.incomprehension ? { motif: 'incomprehension_signalee', bloquante: false } : null,
    origine: qConsommee ? 'code+qualification' : 'code',
    version_qualification: q ? qVersion : null,
    qualification_consommee: qConsommee,
    qualification_motif: !q ? 'absente' : (q.qualifie !== true ? 'non_qualifiee' : (!QUALIFICATIONS_ACCEPTEES.includes(qVersion) ? 'version_non_acceptee' : (opt.drapeau_qualification !== true ? 'drapeau_eteint' : 'consommee'))),
    refuses: (Array.isArray(x && x.refuses) ? x.refuses : []).map(r => ({ capacite: r.capacite || null, motif: r.motif || null }))
  };
  if (qConsommee && q.champs && typeof q.champs === 'object') trace.indices_qualification = q.champs;   // indices tracés ; le choix des compétences reste celui du code
  return trace;
}
// ENG-09 lot C (v1 §5.1, maillon 2 ; AV-1 v1.3 L-4), drapeau « comprehension_v04 » seulement : « aiguillage@2 ». Si aucune compétence ne fixe le domaine et qu'un fil existe : conseil / technique. Format §9 inchangé. Rend une copie.
const VERSION_AIGUILLAGE_2 = 'nils.v04.aiguillage@2';
function completerAvecFil(trace, fil) {
  const t = { ...trace, version: VERSION_AIGUILLAGE_2 };
  if (fil && t.domaine === 'libre') { t.domaine = 'technique'; t.intention = 'conseil'; }
  return t;
}
module.exports = { construireTrace, codeDe, QUALIFICATIONS_ACCEPTEES, INTENTIONS, DOMAINES, VERSION_AIGUILLAGE };
Object.assign(module.exports, { completerAvecFil, VERSION_AIGUILLAGE_2 });

__mods["./aiguillage.js"] = module.exports; })();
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
// NILS — conducteur v0.4.0-cand — contrôle de restitution fidèle R-VR (contrat v0.4 §E9 ; contrat commun v2 §6.3).
// La réponse ne doit jamais annoncer plus que ce que CORE a décidé : en v0.4 AUCUNE écriture durable n'a lieu.
// Contrôle déterministe, motif tracé ; ne réécrit pas la réponse (la reprise reste celle du conducteur gelé).
'use strict';
const { normaliser } = require('./normaliseurs.js');
const VERSION_RESTITUTION = 'nils.v04.restitution@1';
// Annonces d'enregistrement durable (interdites tant qu'aucune opération réelle n'est exécutée)
const ANNONCE_DURABLE = /\b(je (l|les) ai (note|notee|notes|enregistre|enregistree|retenu|retenue|garde|gardee|mis a jour)|c est (note|enregistre|retenu|garde)|(note|enregistre|ajoute) (dans|a) (ton|votre) carnet|je m en souviendrai|je le retiens (pour|desormais)|c est (supprime|efface) (de|du) (ton|votre) carnet|j ai (supprime|efface|oublie) (definitivement|pour de bon))\b/;
// Annonces de session (permises quand la décision est session_seule / non_executable avec respect de session)
const ANNONCE_SESSION = /\b(pour (cette|la) (conversation|discussion|session)|le temps de (cette|notre) (conversation|discussion)|pour l instant)\b/;

// reponse : texte ; decisions : sortie de validation_propositions.valider().decisions ; restrictions_session : [{ref, nature, texte?}]
function controler(reponse, decisions, restrictions_session) {
  const r = normaliser(reponse);
  const ecarts = [];
  if (ANNONCE_DURABLE.test(r)) ecarts.push({ code: 'annonce_ecriture_durable', detail: 'aucune écriture durable en v0.4' });
  for (const x of restrictions_session || []) {
    if (x && x.nature === 'ne_pas_mentionner' && x.texte) {
      const t = normaliser(x.texte);
      if (t.length >= 4 && r.includes(t)) ecarts.push({ code: 'mention_restreinte', ref: x.ref });
    }
  }
  const nonExec = (decisions || []).filter(d => d.decision === 'non_executable');
  const sessionSeule = (decisions || []).filter(d => d.decision === 'session_seule' || (d.decision === 'non_executable' && d.respect_session));
  return {
    version: VERSION_RESTITUTION,
    conforme: ecarts.length === 0,
    ecarts,
    // honnêteté attendue (indicatif, non bloquant) : quand une opération n'est pas exécutable durablement, la réponse peut le dire sans jargon
    honnetete_session: nonExec.length ? ANNONCE_SESSION.test(r) : null,
    n_session_seule: sessionSeule.length
  };
}
module.exports = { controler, VERSION_RESTITUTION, ANNONCE_DURABLE };

__mods["./restitution.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.1-cand — corrections de sélection derrière le drapeau « selection_v04 » (ENG-06, contrat v1.1).
// Module pur, CommonJS, sans dépendance, sans horloge, sans réseau. Ne modifie jamais son entrée.
// Entrée : la sortie du nœud gelé « Comprendre et sélectionner (base) » (code identique à CS). Sortie : { json, corrections }.
// Ordre d'application : S-4, S-1, S-3, S-2. Les lignes citées « CS l. N » sont celles de
// docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js
// (identiques dans l'export gelé 792622d8… et dans le candidat v0.4.0).
// R-SEL-1 : le contexte complète le message, il ne le remplace pas. La compétence des appels, le thème, le sujet, le registre,
// lecture_code et refuses ne changent jamais (aucune question n'est ajoutée : principe 4).
'use strict';
const VERSION_SELECTION = 'nils.v04.selection@2';

// ---- recopies à l'identique de CS (ligne source indiquée) ----
// CS l. 9 : normalisation du message (la plage [̀-ͯ] est celle des diacritiques combinants du source).
const normaliser = msg => ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 38 : objectif d'index.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
// CS l. 67 : refus qui nomme un secteur.
const RE_SECTEUR_REFUS = / (?:pas|plus|sans) d (?:exercices?|exos?) (?:de|du|sur le|pour le|pour les|au) (petit jeu|putting|putt|putts|chip|chips|approches?|bunker|driver|drive|fers?) /;
// CS l. 88, 89 : demande d'exercice, demande de compréhension (L.detail est lu dans lecture_code.L).
const RE_VEUT_EXERCICE = / (exercice|exo|m entrainer|entrainement|travailler|seance|routine d entrainement) /;
const RE_VEUT_COMPRENDRE = / (pourquoi|comment|explique|c est quoi|que faire|quoi faire|corriger|ameliorer|conseil|astuce|aide) /;
// CS l. 96 : besoin de données.
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
// CS l. 134 : question sur « l'exercice ».
const RE_SUR_EXERCICE = / (l exercice|cet exercice|ton exercice|l exo|combien de fois|combien de repetitions|repetitions|series|le refaire|je le fais) /;
// CS l. 169 : désignation explicite de la carte (les mots « revenons » et « reviens » en sont exclus : ce sont eux que S-3 écarte).
const RE_CARTE_EXPLICITE = / (ma carte|cette carte|sur la carte|de la carte|ce tour la|cette partie) /;
// CS l. 115 : secteur d'un symptôme.
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : null);
const GEN = { putting: 'PUT-00', petit_jeu: 'PJ-00' };   // symptôme générique d'un secteur (CS l. 78-84 : PUT-00, PJ-00)
const J_RE_SCORES = / (scores?|repartition|moyennes?|birdies|doubles|bogeys) /, J_RE_PAS_SCORES = / (perds|faible|progresser|objectif|passer) /, J_RE_DOSSIER = / (objectif|progresser|passer|baisser mon index) /;   // CS l. 173, 175

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const ART = '(?:le |les |tous les |chaque |ce |du )?';
const RE_CONTRAINTE = j => [
  new RegExp(' (?:pas|sauf|jamais|plus|ni|indispo|indisponible|impossible) (?:dispo |disponible |libre |possible )?' + ART + j),
  new RegExp(' (?:je ne peux pas|je peux pas|je ne pourrai pas|je pourrai pas|je ne pourrais pas|je pourrais pas)(?: [a-z]+){0,2} ' + ART + j),
  new RegExp(' (?:je travaille|je bosse|je taffe|j ai boulot|je suis au (?:boulot|travail)|je suis pris|je suis occupe) ' + ART + j),
  new RegExp(' ' + j + 's? (?:je (?:ne )?(?:peux|pourrai|suis) pas|je bosse|je taffe|je suis au (?:boulot|travail)|je suis pris|je suis occupe|c est (?:pas possible|impossible|mort|complique)|pas possible|impossible|je travaille (?!(?:mon|ma|mes|le|la|les|au|sur|un|une|du|des) ))')
];
const RE_DISPO = j => [
  new RegExp(' (?:je peux|je pourrai|dispo|disponible|libre|j ai le temps|j ai du temps|je suis la)(?: [a-z]+){0,4} ' + ART + j),
  new RegExp(' ' + j + 's? (?:je peux|je suis dispo|je suis disponible|je suis libre|c est bon|ca me va|oui) ')
];
const RE_ENGAGEMENT_MSG = / (compet\w*|tournoi|grand prix| gp |epreuve|inscri\w*|cours|lecon|rendez vous|rdv|stage|match|interclubs?|prevu|reserve\w*|depart a) /;
const RE_ENGAGEMENT_JOUR = j => [new RegExp(' ' + j + 's? \\d'), new RegExp(' ' + j + ' prochain'), new RegExp(' ce ' + j)];
const RE_HABITUDE_MSG = / (je joue|on joue|je m entraine|on s entraine|je travaille|je fais|je pratique|je vais au (?:practice|golf|club)|d habitude|habituellement|en general|souvent|toujours) /;
const RE_HABITUDE_JOUR = j => new RegExp(' (?:le|les|tous les|chaque) ' + j);

// Classement d'un jour (R-5.1) : la première classe qui correspond l'emporte. Retourne 'contrainte' | 'dispo' | 'engagement' | 'habitude' | null.
function classerJour(n, j) {
  if (RE_CONTRAINTE(j).some(re => re.test(n))) return 'contrainte';
  if (RE_DISPO(j).some(re => re.test(n))) return 'dispo';
  if (RE_ENGAGEMENT_MSG.test(n) || RE_ENGAGEMENT_JOUR(j).some(re => re.test(n))) return 'engagement';
  if (RE_HABITUDE_MSG.test(n) && RE_HABITUDE_JOUR(j).test(n)) return 'habitude';
  return null;
}
const egalListes = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
const listeJours = v => (Array.isArray(v) ? v.filter(z => typeof z === 'string') : []);

function corrigerSelection(x) {
  const rien = { json: x, corrections: [] };
  if (!x || typeof x !== 'object' || x.valide === false || typeof x.message !== 'string') return rien;
  const lc = x.lecture_code;
  if (!lc || typeof lc !== 'object' || lc.erreur) return rien;
  if (!Array.isArray(x.appels) || !Array.isArray(x.ops_code)) return rien;
  const n = normaliser(x.message), t = re => re.test(n);
  const S = x.session && typeof x.session === 'object' ? x.session : {};
  const faits = Array.isArray(S.faits) ? S.faits : [];
  const fait = k => { const f = faits.find(f => f && f.cle === k); return f ? f.valeur : undefined; };
  const L = lc.L && typeof lc.L === 'object' ? lc.L : {};
  const sec = lc.secteur || null, sym = lc.symptome || null;
  const refusCeTour = Array.isArray(lc.refus_ce_tour) ? lc.refus_ce_tour : [];
  const mSecteurRefus = n.match(RE_SECTEUR_REFUS);
  const veutExercice = t(RE_VEUT_EXERCICE), veutComprendre = t(RE_VEUT_COMPRENDRE) || !!L.detail;
  const index = fait('index') ?? null;
  const exServis = faits.filter(f => f && /^eos_exercice_/.test(String(f.cle)) && f.valeur && typeof f.valeur === 'object');   // CS l. 133
  const surExercice = t(RE_SUR_EXERCICE);
  let appels = x.appels, ops = x.ops_code;
  const corrections = [];
  const sortieAppel = a => ({ capacite: a.capacite, symptome: a.parametres && a.parametres.symptome !== undefined ? a.parametres.symptome : null });
  const protegesS4 = new Set();   // positions des appels produits par S-4 : S-1 ne s'y applique jamais

  // Exercice du secteur satisfaisant R-8.1 (b) : symptôme nul, égal à sym, ou sym générique du secteur.
  const exerciceReprenable = s => {
    if (!s) return null;
    const ex = exServis.find(f => f.cle === 'eos_exercice_' + s);
    if (!ex) return null;
    const ps = ex.valeur.parametres && ex.valeur.parametres.symptome;
    return (ps === null || ps === undefined || ps === sym || sym === GEN[s]) ? ex : null;
  };
  const appelReprise = ex => ({ competence: 'eos', capacite: 'eos.consulter', parametres: { ...(ex.valeur.parametres || {}), index }, justification: 'suite : exercice ' + (ex.valeur.nom || ex.valeur.id) + ' déjà servi' });   // CS l. 139
  const appelNouvelExercice = () => ({ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome: sym, index }, justification: 'message : exercice ' + sec });   // CS l. 183
  const remplacer = (i, a) => { appels = appels.slice(); appels[i] = a; };

  // ---- S-4 (R-8.2) : diagnostic ouvert face à un autre secteur nommé avec une demande ----
  const PREF_Q = 'réponse à la question EOS ';
  const iQ = appels.findIndex(a => a && a.capacite === 'eos.consulter' && typeof a.justification === 'string' && a.justification.startsWith(PREF_Q));
  if (iQ >= 0) {
    const qid = appels[iQ].justification.slice(PREF_Q.length);
    const questions = Array.isArray(S.questions) ? S.questions : [];
    const q = questions.find(z => z && z.id === qid);
    const opRep = ops.some(o => o && o.op === 'repondre' && o.question_id === qid);
    const sq = q ? ((q.secteur && q.secteur !== 'autre') ? q.secteur : secteurDe(q.symptome)) : null;
    const demande = veutExercice || !!L.programme || veutComprendre;
    if (q && opRep && sq && sec && sec !== sq && demande && !L.emotion && !refusCeTour.length && !mSecteurRefus) {
      const ex = surExercice ? exerciceReprenable(sec) : null;
      const nouveau = ex ? appelReprise(ex)
        : (veutExercice || L.programme) ? appelNouvelExercice()
        : { competence: 'eos', capacite: 'eos.rechercher', parametres: { question: x.message, theme: sec }, justification: 'message : question technique ' + sec };   // CS l. 184
      if (!appels.some((a, i) => i !== iQ && a && a.capacite === nouveau.capacite)) {
        corrections.push({ regle: 'S-4', avant: sortieAppel(appels[iQ]), apres: sortieAppel(nouveau), question_ouverte: true });
        remplacer(iQ, nouveau); protegesS4.add(iQ);
        ops = ops.filter(o => !(o && o.op === 'repondre' && o.question_id === qid));   // la question reste ouverte
      }
    }
  }

  // ---- S-1 (R-8.1) : reprise d'un exercice servi quand le message nomme un secteur ----
  const PREF_S = 'suite : exercice ';
  const iS = appels.findIndex((a, i) => !protegesS4.has(i) && a && a.capacite === 'eos.consulter' && typeof a.justification === 'string' && a.justification.startsWith(PREF_S));
  if (iS >= 0 && sec) {
    if (!exerciceReprenable(sec)) {   // (c) aucun exercice du secteur, ou (d) autre symptôme non nul
      const nouveau = appelNouvelExercice();
      corrections.push({ regle: 'S-1', avant: sortieAppel(appels[iS]), apres: sortieAppel(nouveau) });
      remplacer(iS, nouveau);
    }
  }

  // ---- S-3 (R-9.1) : retour à la carte face à une autre cible data ----
  const iC = appels.findIndex(a => a && a.capacite === 'data.analyse_carte' && a.justification === 'retour à la carte analysée');
  if (iC >= 0) {
    const mObj = n.match(RE_OBJ);
    if (!t(RE_CARTE_EXPLICITE) && (t(RE_BESOINS_DATA) || mObj)) {
      const indexCorrige = ops.find(o => o && o.op === 'corriger' && o.cle === 'index');
      const voulus = [];   // CS l. 173-177
      if (t(J_RE_SCORES) && !t(J_RE_PAS_SCORES)) voulus.push({ competence: 'data', capacite: 'data.repartition_scores', parametres: {}, justification: 'message : ses scores' });
      else {
        if ((mObj || t(J_RE_DOSSIER)) && (fait('index') === undefined || indexCorrige)) voulus.push({ competence: 'data', capacite: 'data.dossier', parametres: { index_declare: indexCorrige ? indexCorrige.valeur : (fait('index') ?? null) }, justification: 'message : objectif d\'index' });
        voulus.push({ competence: 'data', capacite: 'data.ou_je_perds', parametres: {}, justification: 'message : où il perd des coups' });
      }
      const reste = appels.filter((a, i) => i !== iC);
      const inseres = [];
      for (const v of voulus) {
        if (reste.length + inseres.length >= 3) break;   // CS l. 100 : plafond de 3, aucun autre appel retiré
        if (reste.some(a => a && a.capacite === v.capacite) || inseres.some(a => a.capacite === v.capacite)) continue;   // CS l. 103
        inseres.push(v);
      }
      corrections.push({ regle: 'S-3', avant: { capacite: appels[iC].capacite }, apres: inseres.map(a => a.capacite) });
      appels = [...appels.slice(0, iC), ...inseres, ...appels.slice(iC + 1)];
    }
  }

  // ---- S-2 (R-5.1) : disponibilité, contrainte, habitude ; l'engagement n'est jamais posé ----
  const classes = {};
  for (const j of JOURS) {
    if (!n.includes(' ' + j)) continue;   // CS l. 54
    const c = classerJour(n, j);
    if (c) classes[j] = c;
  }
  // R-5.1-a (autocorrection) : après un marqueur de correction suivi d'un jour jc, seul le dernier jour compte.
  // Tout jour j ≠ jc présent seulement avant le marqueur est retiré ; jc sans classe reçoit la classe du dernier jour retiré.
  const MARQ = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)';
  const reCorr = new RegExp(' ' + MARQ + ' ' + ART + '(' + JOURS.join('|') + ')', 'g');
  let mc = null, mm;
  while ((mm = reCorr.exec(n)) !== null) { mc = { p: mm.index, jc: mm[1] }; reCorr.lastIndex = mm.index + 1; }
  if (mc) {
    let dernier = null, posDernier = -1;
    for (const j of JOURS) {
      if (j === mc.jc) continue;
      const pos = n.lastIndexOf(' ' + j);
      if (pos < 0 || pos >= mc.p) continue;   // absent, ou présent aussi après le marqueur
      if (classes[j] && pos > posDernier) { dernier = classes[j]; posDernier = pos; }
      delete classes[j];
    }
    if (!classes[mc.jc] && dernier) classes[mc.jc] = dernier;
  }
  const D = [], C = [], H = [];
  for (const j of JOURS) {
    const c = classes[j];
    if (c === 'dispo') D.push(j); else if (c === 'contrainte') C.push(j); else if (c === 'habitude') H.push(j);
  }
  const pref = k => { const p = Array.isArray(S.preferences) ? S.preferences.find(z => z && z.cle === k) : null; return p ? listeJours(p.valeur) : []; };
  const Detat = pref('disponibilites'), Cetat = pref('indisponibilites');
  const calcule = [];
  if (D.length) calcule.push(['disponibilites', D]);
  else if (C.some(j => Detat.includes(j))) calcule.push(['disponibilites', Detat.filter(j => !C.includes(j))]);
  if (C.length) calcule.push(['indisponibilites', C]);
  else if (D.some(j => Cetat.includes(j))) calcule.push(['indisponibilites', Cetat.filter(j => !D.includes(j))]);
  if (H.length) calcule.push(['habitudes_entrainement', H]);
  const iB = ops.findIndex(o => o && o.op === 'preference' && o.cle === 'disponibilites');
  const B = iB >= 0 ? ops[iB] : null;
  const identique = calcule.length === 1 && calcule[0][0] === 'disponibilites' && B && egalListes(calcule[0][1], B.valeur);
  const rienABase = !calcule.length && !B;
  if (!identique && !rienABase) {
    ops = ops.filter(o => !(o && o.op === 'preference' && o.cle === 'disponibilites'));
    for (const [cle, valeur] of calcule) ops = [...ops, { op: 'preference', cle, valeur }];
    corrections.push({ regle: 'S-2', cles: calcule.map(z => z[0]), retire_base: !!B });
  }

  if (!corrections.length) return rien;
  return { json: { ...x, appels, ops_code: ops }, corrections };
}
module.exports = { corrigerSelection, normaliser, classerJour, VERSION_SELECTION, JOURS, RECOPIES: { RE_OBJ, RE_SECTEUR_REFUS, RE_VEUT_EXERCICE, RE_VEUT_COMPRENDRE, RE_BESOINS_DATA, RE_SUR_EXERCICE, RE_CARTE_EXPLICITE } };

__mods["./selection_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-cand — chiffres citables et leur source (ENG-08, contrat v1.1, mesure M8) derrière le drapeau « chiffres_v04 » (banc seulement).
// Module PUR : sans dépendance, sans horloge, sans réseau, sans lecture d'environnement. Ne modifie jamais ses entrées. Même entrée, même sortie, octet pour octet.
// Produit traces.v04.chiffres (version nils.v04.chiffres@1) : (1) la table des nombres que la réponse pouvait citer, avec leur valeur, leur unité DÉCLARÉE et leur source ;
// (2) chaque nombre CITÉ dans le texte servi, rattaché ou non à ces sources ; (3) les déclarations « chiffres_utilises » du modèle ; (4) des comptes.
// Elle ne contient jamais de texte (réponse, message, historique, résultat, passage), de prénom, d'identifiant ni de session : des nombres, des codes de liste fermée, des chemins de clés et des positions.
// Limite assumée (K-2) : les VALEURS sont des données de jeu ; elles sont déjà dans le texte servi, la trace les associe à leur provenance (chaîne banc et profils synthétiques seulement).
// « Valider » est GELÉ : ce module ne le modifie pas, il signale (jamais ne refuse). Les recopies ci-dessous reprennent à l'identique les lignes citées du code de « Valider »
// (jsCode du nœud, numéros de ligne du code ; CAND l. 497 = ligne du fichier candidat 715e4388… où ce code se trouve) ; le test « recopies » le vérifie sur le code gelé.
'use strict';
const VERSION_CHIFFRES = 'nils.v04.chiffres@1';
const PLAFOND_PAR_GROUPE = 100, PLAFOND_TOTAL = 300, PROFONDEUR_MAX = 24, RATTACHEMENT_MAX = 5;

// ---- recopies à l'identique de « Valider » (jsCode, CAND l. 497) ----
// l. 7 (normalisation de phrase)
const nO = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
// l. 9, l. 10 (prescription / observation personnelle), l. 11, l. 12
const RECO_CUE = / (essaie|essayez|fais|faites|place|places|pose|poses|vise|visez|commence|commencez|garde|gardez|repete|repetez|prends|prenez|travaille|travaillez|prevois|prevoyez|compte|comptes|lance|lancez|mets|mettez|joue|jouez|recommence|alterne|alternez|installe|tape|tapez|frappe|frappez|echauffe|reste|restez|termine|termines|cible|objectif de|serie|series|repetitions|reps|minutes de|par seance|par jour|par semaine) /;
const PERSO_CUE = / (tu as (joue|fait|rendu|mis|termine|realise|touche|rate|manque|perdu|gagne|pris|eu|obtenu|signe|reussi)|tu (fais|touches|rates|manques|rentres|perds|gagnes|moyennes|realises|enchaines)|ton index|ta carte|tes cartes|ton dernier|ta derniere|tes derniers|tes dernieres|ce tour|cette carte|ta saison|tes resultats|ton score|tes scores|chez toi|tes parties|tes statistiques|tes stats) /;
const phrasesDe = t => String(t || '').split(/(?<=[.!?…])\s+|\n+/).filter(s => s.trim());
const estReco = s => { const n = nO(s); return RECO_CUE.test(n) && !PERSO_CUE.test(n); };
// l. 104 (extraction des nombres), l. 107 (rapprochement ; seule la portée de « sources » est adaptée : elle est ici un paramètre)
const num = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
const faireArrondiOk = sources => {
  const arrondiOk = x => { const d = (String(x).split('.')[1] || '').length; for (const y of sources) { if (Math.abs(y - x) < 1e-9 || Math.abs(Math.abs(y) - x) < 1e-9) return true; if (Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9) return true; if (Math.abs(Number(y.toFixed(d)) - x) < 1e-9) return true; if (Math.abs(Math.abs(y) * 100 - x) < 0.6) return true; } return false; };
  return arrondiOk;
};
// l. 204, l. 205 (unité qui suit un nombre ; numéro de trou)
const UNITE = /^\s?(?:°|degrés?\b|s\b|sec\b|secondes?\b|min\b|minutes?\b|m\b|mètres?\b|metres?\b|cm\b|mm\b|balles?\b|coups d'essai\b|fois\b|répétitions?\b|reps?\b|mph\b|km\b|tr\b|rpm\b|kg\b|yards?\b|jours?\b|semaines?\b|heures?\b|ans\b|mots\b)/i;
const TROU_AVANT = /(?:\btrous?|n°|numéro)\s*(?:\d+\s*(?:,|et)\s*)*$|\b(?:au|sur le|du)\s$/i, TROU_APRES = /^(?:e|ème|ᵉ|er)\b/;

// ---- rattachement : mêmes quatre branches que arrondiOk (l. 107), décomposées pour dire laquelle a joué ----
const modeDe = (y, x, d) => {
  if (Math.abs(y - x) < 1e-9 || Math.abs(Math.abs(y) - x) < 1e-9) return 'exact';
  if (Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9) return 'arrondi';
  if (Math.abs(Number(y.toFixed(d)) - x) < 1e-9) return 'arrondi';
  if (Math.abs(Math.abs(y) * 100 - x) < 0.6) return 'pourcentage';
  return null;
};
const decimalesDe = x => (String(x).split('.')[1] || '').length;   // même calcul que la première ligne de arrondiOk (l. 107)

// ---- composition du texte servi (même composition que « v0.4 Validation et restitution » de V04_1, l. 33 : reponse_fanzone) ----
const composerTexteServi = fz => { const z = fz && typeof fz === 'object' ? fz : {}; return [z.texte, z.message, z.reponse, ...(Array.isArray(z.blocs) ? z.blocs.map(b => b && b.texte) : [])].filter(v => typeof v === 'string').join('\n'); };
// choix (boutons de cadrage ou de calendrier) : chaînes, ou objets { libelle, question, texte } ; une chaîne par élément
const composerChoix = choix => (Array.isArray(choix) ? choix : []).flatMap(c => typeof c === 'string' ? [c] : (c && typeof c === 'object' ? [c.libelle, c.question, c.texte].filter(v => typeof v === 'string') : []));

// ---- lecture des sources ----
const CLE_OK = /^[A-Za-z0-9_]{1,40}$/;
const ID_OK = /^[A-Za-z0-9_]{1,40}(?:\.[A-Za-z0-9_]{1,40}){0,4}$/;
const CODE_OK = /^[A-Za-z0-9_.%°\/-]{1,24}$/;
const CLE_EXCLUE = /^(?:id|uuid|url|lu_le|contrat|version|requete_id|session_id)$|_id$|_uuid$/;
const SOUS_ARBRE_EXCLU = /^(?:sources|trace)$/;
const UUID_PLEIN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UUID_INTERNE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const HEXA_LONG = /^[0-9a-f]{8,}$/i;
const JETON = /(\d{4})-(\d{2})-(\d{2})|\d+(?:[.,]\d+)?/g;
const seg = k => (CLE_OK.test(String(k)) ? String(k) : '*');
const code = (v, re) => (typeof v === 'string' && re.test(v) ? v : null);
const idSeg = (id, i) => (typeof id === 'string' && ID_OK.test(id) ? id : String(i));

// nombres d'une chaîne : même expression que « Valider » ; une date ISO donne annee, mois, jour ; UUID et chaînes d'allure identifiant exclus
function nombresDeChaine(s, unite) {
  const t = String(s);
  if (UUID_PLEIN.test(t) || HEXA_LONG.test(t)) return [];
  const masque = t.replace(UUID_INTERNE, m => ' '.repeat(m.length));
  const r = [];
  for (const m of masque.matchAll(JETON)) {
    if (m[1] !== undefined) { r.push({ valeur: Number(m[1]), unite: 'annee' }, { valeur: Number(m[2]), unite: 'mois' }, { valeur: Number(m[3]), unite: 'jour' }); }
    else r.push({ valeur: parseFloat(m[0].replace(',', '.')), unite: unite || null });
  }
  return r;
}

// résultat de compétence : parcours générique de cc2.resultat ; liste déclarée « chiffres_citables » en premier
function nombresDeResultat(resultat) {
  const declares = [], autres = [];
  const visiter = (v, chemin, unite, profondeur) => {
    if (profondeur > PROFONDEUR_MAX || v === null || v === undefined) return;
    if (typeof v === 'number') { if (Number.isFinite(v)) autres.push({ valeur: v, unite, champ: chemin.join('.'), declare: false }); return; }
    if (typeof v === 'string') { for (const n of nombresDeChaine(v, unite)) autres.push({ ...n, champ: chemin.join('.'), declare: false }); return; }
    if (Array.isArray(v)) { v.forEach((e, i) => visiter(e, [...chemin, String(i)], unite, profondeur + 1)); return; }
    if (typeof v !== 'object') return;
    const uniteLocale = code(v.unite, CODE_OK) || null;
    for (const k of Object.keys(v)) {
      if (CLE_EXCLUE.test(k) || SOUS_ARBRE_EXCLU.test(k)) continue;
      if (k === 'unite') continue;
      if (k === 'chiffres_citables' && Array.isArray(v[k])) {
        v[k].forEach((c, i) => { if (!c || typeof c !== 'object') return;
          const champ = [...chemin, 'chiffres_citables', idSeg(c.id, i)].join('.'), u = code(c.unite, CODE_OK) || null;
          const feuilles = typeof c.texte === 'number' ? (Number.isFinite(c.texte) ? [{ valeur: c.texte, unite: u }] : []) : (typeof c.texte === 'string' ? nombresDeChaine(c.texte, u) : []);
          for (const n of feuilles) declares.push({ ...n, champ, declare: true }); });
        continue;
      }
      visiter(v[k], [...chemin, seg(k)], uniteLocale, profondeur + 1);
    }
  };
  visiter(resultat, [], null, 0);
  return [...declares, ...autres];
}

function idsCitablesDeclares(resultats) {
  const s = new Set();
  const lire = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach(lire); return; }
    for (const k of Object.keys(v)) { if (CLE_EXCLUE.test(k) || SOUS_ARBRE_EXCLU.test(k)) continue;
      if (k === 'chiffres_citables' && Array.isArray(v[k])) v[k].forEach((c, i) => { if (c && typeof c === 'object') s.add(idSeg(c.id, i)); }); else lire(v[k]); } };
  for (const r of resultats) lire(((r || {}).cc2 || {}).resultat);
  return s;
}

function calculsDe(preparer) {
  const r = [];
  let dossier = null;
  try { dossier = JSON.parse(String((preparer || {}).dossier_txt || 'null')); } catch (e) { dossier = null; }
  const calculs = dossier && Array.isArray(dossier.calculs_conducteur) ? dossier.calculs_conducteur : [];
  calculs.forEach((c, i) => { if (!c || typeof c !== 'object') return; const v = c.valeur;
    const ns = typeof v === 'number' ? (Number.isFinite(v) ? [{ valeur: v, unite: null }] : []) : (typeof v === 'string' ? nombresDeChaine(v, null) : []);
    for (const n of ns) r.push({ ...n, champ: 'calculs_conducteur.' + i }); });
  return r;
}

function etatDe(session) {
  const r = [];
  const faits = session && Array.isArray(session.faits) ? session.faits : [];
  for (const f of faits) { if (!f || typeof f !== 'object') continue; const v = f.valeur;
    let n = null;
    if (typeof v === 'number' && Number.isFinite(v)) n = v;
    else if (typeof v === 'string' && /^\s*[-+]?\d+(?:[.,]\d+)?\s*$/.test(v)) n = parseFloat(v.replace(',', '.'));
    if (n !== null) r.push({ valeur: n, unite: null, champ: 'faits.' + seg(f.cle) }); }
  return r;
}

function historiqueDe(historique) {
  const h = Array.isArray(historique) ? historique : [];
  const r = [];
  h.forEach((e, k) => { if (!e || typeof e !== 'object') return;
    const tour = Number.isInteger(e.tour_id) ? e.tour_id : k - h.length;   // rang négatif : -1 = tour précédent
    for (const champ of ['message', 'reponse']) if (typeof e[champ] === 'string') for (const n of nombresDeChaine(e[champ], null)) r.push({ ...n, champ, tour, ordre: k }); });
  return r;
}

// ---- table des citables ----
const RANG_TYPE = { competence: 0, calcul: 1, etat: 2, message: 3, passages: 4, carnet: 4, diagnostic: 4, epreuve: 4, historique: 5 };
function construireTable({ resultats_initial, resultats_complement, preparer, session, message, historique }) {
  const groupes = [];   // { type, competence, capacite, passage, tour?, items }
  const resultats = [[resultats_initial, 'initial'], [resultats_complement, 'complement']];
  for (const [liste, passage] of resultats) for (const r of (Array.isArray(liste) ? liste : [])) {
    if (!r || typeof r !== 'object') continue;
    groupes.push({ type: 'competence', competence: code(r.competence, ID_OK), capacite: code(r.capacite, ID_OK), passage, items: nombresDeResultat(((r.cc2 || {}).resultat)) }); }
  groupes.push({ type: 'calcul', items: calculsDe(preparer) });
  const bloc = (type, champ) => { const t = preparer && typeof preparer[champ] === 'string' ? preparer[champ] : ''; groupes.push({ type, items: nombresDeChaine(t, null).map(n => ({ ...n, champ: type })) }); };
  bloc('passages', 'passages_txt'); bloc('carnet', 'radar_txt'); bloc('diagnostic', 'diagnostic_txt'); bloc('epreuve', 'epreuve_txt');
  groupes.push({ type: 'etat', items: etatDe(session) });
  groupes.push({ type: 'message', items: typeof message === 'string' ? nombresDeChaine(message, null).map(n => ({ ...n, champ: 'message' })) : [] });
  groupes.push({ type: 'historique', items: historiqueDe(historique) });
  const citables = [], meta = [], n_omis = {};
  let total = 0, tronque = false;
  for (const g of groupes) {
    let garde = 0;
    for (const it of g.items) {
      if (garde >= PLAFOND_PAR_GROUPE || total >= PLAFOND_TOTAL) { n_omis[g.type] = (n_omis[g.type] || 0) + 1; tronque = true; continue; }
      garde++; total++;
      const hist = g.type === 'historique';
      citables.push({ id: 'C' + total, valeur: it.valeur, unite: it.unite === undefined ? null : it.unite,
        source: { type: g.type, competence: g.type === 'competence' ? g.competence : null, capacite: g.type === 'competence' ? g.capacite : null, champ: it.champ, tour: hist ? it.tour : 'courant', passage: g.type === 'competence' ? g.passage : null },
        citable_declare: it.declare === true });
      meta.push({ rang_type: RANG_TYPE[g.type], declare: it.declare === true ? 0 : 1, ordre: hist ? -it.ordre : 0, indice: citables.length - 1 });
    }
  }
  return { citables, meta, tronque, n_omis };
}

// ---- rattachement ----
// « ok » = le prédicat recopié arrondiOk (l. 107) sur l'ensemble des valeurs de la table ; sources et mode viennent de la décomposition modeDe (même résultat, testé)
function rattacher(x, table, arrondiOk) {
  const d = decimalesDe(x), trouves = [];
  table.citables.forEach((c, i) => { const mode = modeDe(c.valeur, x, d); if (mode !== null) trouves.push({ c, mode, m: table.meta[i] }); });
  trouves.sort((a, b) => (a.m.rang_type - b.m.rang_type) || (a.m.declare - b.m.declare) || (a.m.ordre - b.m.ordre) || (a.m.indice - b.m.indice));
  return { d, ok: arrondiOk(x), sources: trouves.slice(0, RATTACHEMENT_MAX).map(z => z.c.id), mode: trouves.length ? trouves[0].mode : null };
}

// ---- nombres cités dans le texte servi ----
const UNITES_CITEES = [[/^\s?%/, '%'], [/^\s?coups?\b/i, 'coups'], [/^\s?putts?\b/i, 'putts'], [/^\s?trous?\b/i, 'trous'], [/^\s?(?:m|mètres?|metres?)\b/i, 'm'], [/^\s?cm\b/i, 'cm'], [/^\s?balles?\b/i, 'balles'],
  [/^\s?minutes?\b/i, 'minutes'], [/^\s?jours?\b/i, 'jours'], [/^\s?semaines?\b/i, 'semaines'], [/^\s?ans?\b/i, 'ans']];
const uniteCitee = apres => { for (const [re, c] of UNITES_CITEES) if (re.test(apres)) return c; return null; };
function phrasesAvecPositions(t) {
  const re = /(?<=[.!?…])\s+|\n+/g, r = [];
  let debut = 0, m;
  while ((m = re.exec(t)) !== null) { r.push([debut, m.index]); debut = m.index + m[0].length; if (m[0].length === 0) re.lastIndex++; }
  r.push([debut, t.length]);
  return r;
}
function citesDe(texte, zone, table, depart, arrondiOk) {
  const t = String(texte || ''), phrases = phrasesAvecPositions(t), sortie = [];
  for (const m of t.matchAll(/\d+(?:[.,]\d+)?/g)) {
    const s = m[0], i = m.index, x = parseFloat(s.replace(',', '.'));
    const apres = t.slice(i + s.length), avant = t.slice(Math.max(0, i - 25), i);
    const ph = phrases.find(p => i >= p[0] && i < p[1]) || [0, t.length];
    const phrase = t.slice(ph[0], ph[1]);
    const r = rattacher(x, table, arrondiOk);
    const v = Number(s.replace(',', '.'));
    const trou = Number.isInteger(v) && v >= 1 && v <= 18 && !/[.,]/.test(s) && (TROU_APRES.test(apres) || TROU_AVANT.test(avant));
    const indice = (phrase.trim() && estReco(phrase)) ? 'prescription' : (trou ? 'trou' : (UNITE.test(apres) ? 'unite_hors_dossier' : null));
    sortie.push({ rang: depart + sortie.length + 1, zone, position: i, valeur: x, decimales: r.d, unite_citee: uniteCitee(apres), statut: r.ok ? 'rattache' : 'non_rattache', sources: r.sources, mode: r.mode,
      petit: !(s.replace(/\D/g, '').length >= 2 || /[.,]/.test(s)), indice });
  }
  return sortie;
}

// ---- déclarations du modèle (chiffres_utilises) ----
const DECLARE_NUMERIQUE = /^\s*[-+]?\d+(?:[.,]\d+)?\s*(?:%|coups?|putts?)?\s*$/;   // même expression que « Valider », l. 109
function declaresDe(chiffres_utilises, resultats, table, arrondiOk) {
  const ids = idsCitablesDeclares(resultats), elements = [];
  let n_non_numeriques = 0;
  (Array.isArray(chiffres_utilises) ? chiffres_utilises : []).forEach((e, i) => {
    const z = String(e), rang = i + 1;
    if (ids.has(z.trim())) {
      const fin = '.' + z.trim(), sources = table.citables.filter(c => c.citable_declare && ('.' + c.source.champ).endsWith('.chiffres_citables' + fin)).slice(0, RATTACHEMENT_MAX).map(c => c.id);
      elements.push({ rang, id_citable: z.trim(), statut: 'rattache', sources });
    } else if (DECLARE_NUMERIQUE.test(z)) {
      const v = Math.abs(parseFloat(z.replace(',', '.').replace(/[^\d.]/g, '')));
      const r = rattacher(v, table, arrondiOk);
      elements.push({ rang, valeur: v, statut: r.ok ? 'rattache' : 'non_rattache', sources: r.sources });
    } else n_non_numeriques++;
  });
  return { elements, n_non_numeriques };
}

function tracerChiffres(entree) {
  const e = entree || {};
  const table = construireTable(e);
  const sourcesNum = table.citables.map(c => c.valeur);
  const arrondiOk = faireArrondiOk(sourcesNum);
  const cites = [...citesDe(typeof e.texte === 'string' ? e.texte : '', 'reponse', table, 0, arrondiOk)];
  cites.push(...citesDe(composerChoix(e.choix).join('\n'), 'choix', table, cites.length, arrondiOk));
  const resultats = [...(Array.isArray(e.resultats_initial) ? e.resultats_initial : []), ...(Array.isArray(e.resultats_complement) ? e.resultats_complement : [])];
  const declares = declaresDe(e.chiffres_utilises, resultats, table, arrondiOk);
  const nr = cites.filter(c => c.statut === 'non_rattache');
  return { version: VERSION_CHIFFRES, citables: table.citables, cites, declares,
    comptes: { n_citables: table.citables.length, n_cites: cites.length, n_rattaches: cites.length - nr.length, n_non_rattaches: nr.length, n_non_rattaches_hors_petits_et_indices: nr.filter(c => !c.petit && c.indice === null).length },
    tronque: table.tronque, n_omis: table.n_omis };
}

module.exports = { VERSION_CHIFFRES, tracerChiffres, composerTexteServi, composerChoix, PLAFOND_PAR_GROUPE, PLAFOND_TOTAL,
  RECOPIES: { nO, RECO_CUE, PERSO_CUE, phrasesDe, estReco, num, faireArrondiOk, UNITE, TROU_AVANT, TROU_APRES }, phrasesAvecPositions, modeDe };

__mods["./chiffres_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-cand — sélection de « debrief » derrière le drapeau « debrief_v04 » (ENG-05 partie A, contrat v1.1, lecture ; règles de la v1 §2 à §3).
// Module PUR, CommonJS, sans dépendance, sans horloge (aucun objet de date, aucune lecture de l'environnement), sans réseau. Ne modifie jamais son entrée.
// Entrée : la sortie du nœud gelé « Comprendre et sélectionner (base) », corrigée par ENG-06 si selection_v04 est allumé. Sortie : { json, trace }.
// Mode (constante de code, JAMAIS un paramètre de l'appelant : D-085, R-16) : « desactive » (livré) ou « reel ».
//   desactive : la décision est calculée et tracée, aucun appel « debrief.* » n'est émis, json === x (même objet).
//   reel      : ajoute, selon les règles D-1 et D-2, l'appel « debrief » (et, si absent, « data.analyse_carte » avant lui) ; recalcule registre, thème, demande_simple, sujet_id et les opérations de sujet.
// Les lignes citées « CS l. N » sont celles de docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js
// (code identique à celui du nœud gelé « (base) »). Les recopies sont à l'identique ; un test les compare au code gelé.
// L'horloge : « auj » (AAAA-MM-JJ, date de Paris) est INJECTÉ. Le nœud le dérive de t0 (horloge du nœud gelé « Lire l'appel », déjà dans le flux) par aujDepuis().
// La trace ne contient jamais : texte du message, date, valeur, identifiant de joueur, de session ou de question.
'use strict';
const VERSION_DEBRIEF = 'nils.v04.debrief@1';
const DEBRIEF_APPEL = 'desactive';                         // liste fermée : 'desactive' | 'reel'. Passage en « reel » : une ligne, nouvelle empreinte, avis SECURITY (contrat §4.2).
const CAPACITE_DEBRIEF = 'debrief.dossier_epreuve';        // [H, provisoire] : confirmé ou remplacé par la fiche d'interface P-1 (contrat v1.1 §3).
const MODES = ['desactive', 'reel'];
const MOTIFS = ['desactive', 'plafond', 'ecriture_non_disponible', 'negation', 'question_generale', 'tiers', 'hors_portee_pluriel', 'refus_du_joueur', 'autocorrection', 'sans_cible', 'aucun_motif'];   // + 'identite:<motif>'
const CIBLES = ['carte_du_tour', 'message', 'etat', 'derniere'];
const ETATS_DATA = ['deja_presente', 'ajoutee', 'refusee', 'non_ajoutee_plafond'];

// ---- recopies à l'identique de CS (ligne source indiquée) ----
// CS l. 9 : normalisation du message (la plage est celle des diacritiques combinants du source, écrite ici en séquences d'échappement).
const normaliser = msg => ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 38 : objectif d'index.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
// CS l. 87 : vocabulaire technique ; CS l. 96 : besoin de données.
const RE_TECHNIQUE = / (slice|hook|fade|draw|drive|driver|fer|fers|hybride|bois|swing|trajectoire|grip|posture|contact|tete de club|chemin|face) /;
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
// CS l. 166 : demande portant sur plusieurs parties.
const RE_PLURIEL = / (dernieres|derniers|\d+ dernieres|\d+ derniers|saison|mes cartes|mes parties|mes tours|annee) /;
// CS l. 151-165 : date d'une carte. « auj » est injecté (AAAA-MM-JJ) ; aucun objet de date : le calendrier civil est calculé par jours depuis le 1970-01-01.
const MOIS = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
const joursDepuis = (y, m, d) => { const yy = m <= 2 ? y - 1 : y, era = Math.floor(yy / 400), yoe = yy - era * 400, mp = (m + 9) % 12, doy = Math.floor((153 * mp + 2) / 5) + d - 1, doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy; return era * 146097 + doe - 719468; };
const civilDe = z0 => { const z = z0 + 719468, era = Math.floor(z / 146097), doe = z - era * 146097, yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9; return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d }; };
const iso = z => { const c = civilDe(z); return String(c.y).padStart(4, '0') + '-' + String(c.m).padStart(2, '0') + '-' + String(c.d).padStart(2, '0'); };
const FORME_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
function dateCarte(n, msg, auj) {
  const t = re => re.test(n);
  const a0 = FORME_DATE.exec(typeof auj === 'string' ? auj : ''), aujJ = a0 ? joursDepuis(+a0[1], +a0[2], +a0[3]) : null;
  const m1 = n.match(/ (?:le |du |au )?(\d{1,2})(?:er)? (janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?: (20\d\d))? /);
  const m2d = n.match(/ (\d{1,2}) (\d{1,2})(?: (20\d\d))? /) && /\d{1,2}\/\d{1,2}/.test(msg) ? msg.match(/(\d{1,2})\/(\d{1,2})(?:\/(20\d\d))?/) : null;
  let j = null, mo = null, a = null;
  if (m1) { j = +m1[1]; mo = MOIS[m1[2]]; a = m1[3] ? +m1[3] : null; } else if (m2d) { j = +m2d[1]; mo = +m2d[2]; a = m2d[3] ? +m2d[3] : null; }
  else if (t(/ avant hier /)) return aujJ === null ? null : iso(aujJ - 2);
  else if (t(/ hier /)) return aujJ === null ? null : iso(aujJ - 1);
  if (!j || !mo || mo > 12 || j > 31) return null;
  if (!a && aujJ === null) return null;   // année inconnue et date du jour inconnue : non résolu (jamais deviné)
  let z = joursDepuis(a || +a0[1], mo, j);
  if (!a && z > aujJ) z = joursDepuis(+a0[1] - 1, mo, j);
  const c = civilDe(z);
  return c.d === j && c.m === mo ? iso(z) : null;
}
// date de Paris (AAAA-MM-JJ) d'un instant en millisecondes, comme CS l. 152 (fuseau Europe/Paris, locale « sv-SE »), sans lire l'horloge : t0 est fourni par le flux.
function aujDepuis(t0) {
  if (typeof t0 !== 'number' || !Number.isFinite(t0)) return null;
  try { const s = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(t0); return FORME_DATE.test(s) ? s : null; } catch (e) { return null; }
}

// ---- motifs (liste fermée, nils.v04.debrief@1) ----
const MOT = / debrief\w* /;
const POINT = / (fais|faire|faisons|on fait|on peut faire) (le|un) (point|bilan) (sur|de) (ma|mon|cette|la|le) (derniere |dernier )?(partie|tour|carte|compet\w*) /;
const DESIGNE_MOT = / (ma|mon|cette|la|le) (derniere |dernier )?(partie|tour|carte|compet\w*|score) /;
const DESIGNE_PRONOM = / (la debrief\w*|on la debrief\w*|debrief\w* la) /;
const ECRITURE_VERBE = / (enregistr\w*|not\w*|gard\w*|sauvegard\w*|ajout\w*|inscri\w*|archiv\w*) /;
const ECRITURE_DANS = / dans (mon|le|ton) debrief\w* /;
const NEGATION_A = / (pas|plus|sans|jamais|aucun) (besoin )?(de |d |du )?(le )?debrief\w* /;
const NEGATION_B = / (ne|n) [a-z ]{0,25}(pas|plus) (de |d )?debrief\w* /;
const GENERAL = / (c est quoi|qu est ce qu\w*|a quoi sert|comment (marche|fonctionne)|tu sais faire|tu fais) [a-z ]{0,20}debrief\w* /;
const TIERS = / (de|du|d) (mon|ma) (fils|fille|femme|mari|pere|mere|frere|soeur|pote|ami|amie|partenaire|copain|copine|coequipier) /;
// MARQ : marqueurs d'autocorrection de R-5.1-a (CONFIRMATIONS ENG-06 §3 ; même liste que selection_v04.js, S-2).
const MARQ_SRC = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)';
const DEMANDE_ANALYSE = / (analyse\w*|score|combien|stats|chiffres|carte) /;
const SUJET_EXPLICITE_A = /^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/, SUJET_EXPLICITE_B = / (autre question|autre sujet) /;   // CS l. 214

// ---- recalcul de registre, thème, sujet (CS l. 195-203 et l. 209-221), sur les appels APRÈS ajout ----
function recalculer(x, n, appels) {
  const lc = x.lecture_code, L = lc.L && typeof lc.L === 'object' ? lc.L : {}, S = x.session && typeof x.session === 'object' ? x.session : {}, msg = x.message;
  const t = re => re.test(n);
  const sect = lc.secteur || null, technique = t(RE_TECHNIQUE), besoinsData = t(RE_BESOINS_DATA), mObj = n.match(RE_OBJ);
  const estSuite = L.incomprehension || L.synthese || L.cloture;
  let registre = 'conseil';
  if (L.incomprehension) registre = 'reformulation';
  else if (L.synthese || L.court || L.cloture) registre = 'bref';
  else if (L.emotion || L.joie || (L.mental && !appels.length)) registre = 'discussion';
  else if (L.detail) registre = 'explication';
  else if (appels.some(a => a.competence === 'data') && !appels.some(a => a.competence === 'eos')) registre = 'analyse';
  else if (L.programme || L.dispos) registre = 'proposition';
  else if (appels.length === 1 && appels[0].competence === 'calendrier') registre = 'bref';
  else if (!appels.length && !sect && !technique) registre = 'discussion';
  const themeDe = () => appels.length ? appels.map(a => a.competence).sort().join('+') : (L.mental ? 'mental' : L.regles ? 'regles' : L.merite ? 'merite' : (L.joie || L.emotion) ? 'partage' : null);
  const theme = estSuite ? null : themeDe();
  const sujetCourant = S.sujet && S.sujet.id != null ? S.sujet : null;
  let sujetId = sujetCourant ? sujetCourant.id : null;
  const nouveauSujetExplicite = t(SUJET_EXPLICITE_A) || t(SUJET_EXPLICITE_B);
  const continuite = (sujetCourant && theme && (String(sujetCourant.theme || '').split('+').some(z => theme.includes(z)) || theme.split('+').some(z => String(sujetCourant.theme || '').includes(z))));
  const ops = [];
  if (theme && (!sujetCourant || nouveauSujetExplicite || (!continuite && theme !== 'partage'))) {
    if (sujetCourant) ops.push({ op: 'fermer_sujet', sujet_id: sujetCourant.id });
    sujetId = (Number(S.dernier_sujet_id || (sujetCourant ? sujetCourant.id : 0)) || 0) + 1;
    ops.push({ op: 'sujet', id: sujetId, theme, libelle: msg.slice(0, 80), cles: [] });
  }
  const demandeSimple = appels.length === 1 && appels[0].competence === 'calendrier' && registre === 'bref' && !besoinsData && !sect && !technique && !mObj && !L.programme && msg.split(/\s+/).length <= 25;
  return { registre, theme, sujetId, ops, demandeSimple };
}

// ---- décision et, en mode « reel », application ----
function lisible(x) {
  if (!x || typeof x !== 'object' || x.valide === false || typeof x.message !== 'string') return false;
  const lc = x.lecture_code;
  return !!lc && typeof lc === 'object' && !lc.erreur && Array.isArray(x.appels) && Array.isArray(x.ops_code);
}
function selectionnerDebrief(x, opts) {
  const o = opts || {};
  const mode = o.mode === 'reel' ? 'reel' : 'desactive';
  const base = { version: VERSION_DEBRIEF, mode, decision: 'aucune', regle: null, motif: null, capacite: null, emis: false, cible: null, data_analyse_carte: null, sujet_recalcule: false };
  const aucune = motif => ({ json: x, trace: { ...base, motif } });
  if (!lisible(x)) return aucune('aucun_motif');
  const msg = x.message, n = normaliser(msg), t = re => re.test(n);
  const S = x.session && typeof x.session === 'object' ? x.session : {};
  const faits = Array.isArray(S.faits) ? S.faits : [];
  const fait = k => { const f = faits.find(z => z && z.cle === k); return f ? f.valeur : undefined; };
  // CS l. 13-15 et l. 73-74 : refus actifs de la session et refus du tour ; un refus bloque une compétence ou une capacité.
  const refusActifs = (Array.isArray(S.decisions) ? S.decisions : []).filter(d => d && d.nature === 'refus');
  const refusCeTour = x.ops_code.filter(d => d && d.op === 'decision' && d.nature === 'refus');
  const bloque = c => refusActifs.some(d => Array.isArray(d.bloque) && d.bloque.includes(c));
  const bd = d => Array.isArray(d.bloque) ? d.bloque : [];
  const bloqueTour = c => bloque(c) || refusCeTour.some(d => bd(d).includes(c)) || (c.includes('.') && (bloque(c.split('.')[0]) || refusCeTour.some(d => bd(d).includes(c.split('.')[0]))));
  // 1 à 6 : évaluées sur le message entier
  if ((t(ECRITURE_VERBE) && t(MOT)) || t(ECRITURE_DANS)) return aucune('ecriture_non_disponible');
  if (t(NEGATION_A) || t(NEGATION_B)) return aucune('negation');
  if (t(GENERAL)) return aucune('question_generale');
  if (t(TIERS)) return aucune('tiers');
  if (t(RE_PLURIEL)) return aucune('hors_portee_pluriel');
  if (bloqueTour('debrief') || bloqueTour(CAPACITE_DEBRIEF)) return aucune('refus_du_joueur');
  // m : autocorrection (principe 1) — la partie qui suit le DERNIER marqueur, si elle porte le mot ou une demande d'analyse
  const reM = new RegExp(' ' + MARQ_SRC + '(?= )', 'g');
  let mm, dernier = null;
  while ((mm = reM.exec(n)) !== null) dernier = mm;
  let m = n;
  if (dernier) { const apres = n.slice(dernier.index + dernier[0].length); if (MOT.test(apres) || DEMANDE_ANALYSE.test(apres)) m = apres; }
  const mt = re => re.test(m);
  const auj = o.auj;
  const date_msg = dateCarte(m, msg, auj);
  if (dernier && m !== n && !(mt(MOT) || mt(POINT)) && (t(MOT) || t(POINT))) return aucune('autocorrection');
  // cible de contexte : une carte déjà dans la sélection, ou une carte analysée dans l'état
  const iData = x.appels.findIndex(a => a && a.capacite === 'data.analyse_carte');
  const vEtat = fait('derniere_analyse_carte');
  const designe = mt(DESIGNE_MOT) || !!date_msg || mt(DESIGNE_PRONOM);
  const contexte = iData >= 0 || vEtat !== undefined;
  let regle = null;
  if (mt(MOT) && (designe || contexte)) regle = 'D-1';
  else if (mt(POINT)) regle = 'D-2';
  else return aucune(mt(MOT) ? 'sans_cible' : 'aucun_motif');
  // §2.3 cible : une seule partie
  let cible, date = null;
  if (iData >= 0) { cible = 'carte_du_tour'; const p = x.appels[iData].parametres; date = p && typeof p.date === 'string' ? p.date : null; }
  else if (date_msg) { cible = 'message'; date = date_msg; }
  else if (vEtat !== undefined) { cible = 'etat'; date = vEtat && typeof vEtat === 'object' && vEtat.date ? vEtat.date : null; }
  else cible = 'derniere';
  if (date !== null && !(typeof date === 'string' && FORME_DATE.test(date))) date = null;   // jamais un paramètre qui n'est pas une date AAAA-MM-JJ
  // §2.4 combinaison avec data.analyse_carte, plafond de 3 (CS l. 100), identité (CS l. 102)
  const identite = x.identite && typeof x.identite === 'object' ? x.identite : {};
  const retirees = [...(Array.isArray((x.simulation || {}).capacites_retirees) ? x.simulation.capacites_retirees : []), ...(Array.isArray(x.capacites_retirees) ? x.capacites_retirees : [])];   // CS l. 149
  const appelDebrief = { competence: 'debrief', capacite: CAPACITE_DEBRIEF, parametres: date ? { date } : {}, justification: regle === 'D-1' ? "message : débrief d'une partie" : 'message : point sur une partie' };
  const appelData = { competence: 'data', capacite: 'data.analyse_carte', parametres: date ? { date } : {}, justification: 'débrief : chiffres de la carte' };
  let ajouts = [], motif = null, data, refuses = Array.isArray(x.refuses) ? x.refuses : [], refusesModifie = false;
  const places = 3 - x.appels.length;
  const dataBloquee = bloqueTour('data') || bloqueTour('data.analyse_carte') || retirees.includes('data.analyse_carte');
  if (!identite.data_autorisee) {
    motif = 'identite:' + identite.motif; data = iData >= 0 ? 'deja_presente' : 'refusee';
    refuses = [...refuses, { capacite: CAPACITE_DEBRIEF, motif }]; refusesModifie = true;
  } else if (iData >= 0) {
    data = 'deja_presente';
    if (places >= 1) ajouts = [appelDebrief]; else motif = 'plafond';
  } else if (places < 1) { motif = 'plafond'; data = dataBloquee ? 'refusee' : 'non_ajoutee_plafond'; }
  else if (dataBloquee) { data = 'refusee'; ajouts = [appelDebrief]; }
  else if (places >= 2) { data = 'ajoutee'; ajouts = [appelData, appelDebrief]; }
  else { data = 'non_ajoutee_plafond'; ajouts = [appelDebrief]; }
  const emis = ajouts.length > 0;
  if (mode === 'desactive') return { json: x, trace: { ...base, decision: 'debrief', regle, motif: 'desactive', capacite: CAPACITE_DEBRIEF, emis: false, cible, data_analyse_carte: data } };
  const trace = { ...base, decision: 'debrief', regle, motif, capacite: CAPACITE_DEBRIEF, emis, cible, data_analyse_carte: data, sujet_recalcule: emis };
  if (!emis) return { json: refusesModifie ? { ...x, refuses } : x, trace };
  const appels = [...x.appels, ...ajouts];
  const r = recalculer(x, n, appels);
  const ops = x.ops_code, estSujet = z => z && (z.op === 'sujet' || z.op === 'fermer_sujet');
  const i0 = ops.findIndex(estSujet);
  const sansSujet = ops.filter(z => !estSujet(z));
  const opsNeuves = i0 < 0 ? [...sansSujet, ...r.ops] : [...ops.slice(0, i0).filter(z => !estSujet(z)), ...r.ops, ...ops.slice(i0).filter(z => !estSujet(z))];
  return { json: { ...x, appels, ops_code: opsNeuves, sujet_id: r.sujetId, lecture_code: { ...x.lecture_code, registre: r.registre, theme: r.theme, demande_simple: r.demandeSimple } }, trace };
}
module.exports = { selectionnerDebrief, aujDepuis, dateCarte, normaliser, joursDepuis, civilDe, iso, VERSION_DEBRIEF, DEBRIEF_APPEL, CAPACITE_DEBRIEF, MODES, MOTIFS, CIBLES, ETATS_DATA,
  RECOPIES: { RE_OBJ, RE_TECHNIQUE, RE_BESOINS_DATA, RE_PLURIEL, SUJET_EXPLICITE_A, SUJET_EXPLICITE_B } };

__mods["./debrief_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — lot C (ENG-09 CONTRAT v1 §5, v1.1 §3 et §4, v1.2 §3 et §4, v1.4 §2 ; D-100, D-103, D-107), drapeau « comprehension_v04 ».
// Compréhension du message, fil technique, S-5 (sélection par le fil), S-6 (relecture tolérante), RK-4 à RK-9, ligne de lecture, fait de session « fil_technique ».
// Module pur, CommonJS, sans dépendance, sans horloge, sans réseau. Ne modifie jamais son entrée. N'ajoute aucun code de compétence, de capacité ni de symptôme.
// La sortie de comprendre() reste EN MÉMOIRE : les nœuds la recalculent de façon déterministe (« Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction », « v0.4 Validation et restitution ») ; ni trace ni session ne la contiennent.
// « CS l. N » : lignes du nœud gelé « Comprendre et sélectionner (base) » (v0.1.8, identique à l'export gelé).
'use strict';
const VERSION_COMPREHENSION = 'nils.v04.comprehension@3';
const VERSION_LEXIQUE = 'nils.v04.lexique_comprehension@1';

// ==================== recopies à l'identique de CS ====================
// CS l. 9 : normalisation (diacritiques combinants écrits ici en séquences d'échappement).
const normaliser = msg => ' ' + String(msg).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 27 et l. 29 : clôture, émotion (appliquées ici aux messages précédents du joueur ; pour le message du tour, lecture_code.L de la base fait foi).
const RE_CLOTURE = / (merci|ok merci|super merci|parfait|top|ca marche|d accord|c est clair|bonne journee|a plus|ciao)/;
const estCloture = (msg, n) => String(msg).split(/\s+/).length <= 10 && !String(msg).includes('?') && /^ (merci|ok merci|super merci|parfait|top|ca marche|d accord|c est clair|bonne journee|a plus|ciao)/.test(n);
const RE_EMOTION = / (degoute|deg|nul|enerve|rage|honte|decourage|catastrophe|horrible|j ai craque|marre|j en peux plus|triste|frustre|ecoeure) /;
// CS l. 67 : refus qui nomme un secteur.
const RE_SECTEUR_REFUS = / (?:pas|plus|sans) d (?:exercices?|exos?) (?:de|du|sur le|pour le|pour les|au) (petit jeu|putting|putt|putts|chip|chips|approches?|bunker|driver|drive|fers?) /;
// CS l. 77-85 : table secteur → symptôme.
const SECTEURS = [
  [/ (trois putts|3 putts|3 putt|doser? (mes |les )?longs putts|longs putts) /, 'putting', 'PUT-15'], [/ (putt|putting|putter|green) .*(dose|dosage|distance|longueur)|(dose|dosage) .*(putt|green) /, 'putting', 'PUT-17'],
  [/ (putts? courts?|a 1 m|1 metre|un metre) /, 'putting', 'PUT-03'], [/ (lire|lecture) (les |des )?green/, 'putting', 'PUT-16'],
  [/ (putts?|putting|putter|green) /, 'putting', 'PUT-00'],   // v0.1.5 : « mes putts »
  [/ socket/, 'petit_jeu', 'PJ-01'], [/ (gratte|tope|grattes|topes) .*(chip|approche)|(chip|approche).*(gratte|tope)/, 'petit_jeu', 'PJ-17'],
  [/ (dose|dosage|distance) .*(chip|approche|pitch|wedge)|(chip|approche|pitch|wedge).*(dose|dosage|distance|controle)/, 'petit_jeu', 'PJ-22'],
  [/ bunker|sable /, 'petit_jeu', 'PJ-11'], [/ (up and down|up & down|up down|sauver le par|scrambling) /, 'petit_jeu', 'PJ-00'],
  [/ (chip|chipping|approche|pitch|pitching|wedge|petit jeu|lob|50 100 m|50 a 100|autour du green) /, 'petit_jeu', 'PJ-00'],
];
// CS l. 88, 89 : demande d'exercice, demande de compréhension.
const RE_VEUT_EXERCICE = / (exercice|exo|m entrainer|entrainement|travailler|seance|routine d entrainement) /;
const RE_VEUT_COMPRENDRE = / (pourquoi|comment|explique|c est quoi|que faire|quoi faire|corriger|ameliorer|conseil|astuce|aide) /;
// CS l. 90, 93, 94, 96 : déclencheurs du calendrier et des données (S-6, K3-9).
const RE_MENTION_CAL = / (compet|compete|competition|tournoi|grand prix| gp |epreuve|calendrier|ce week end|prochaine partie|ou jouer|ou puis je jouer|trouve moi une|quand (est|c est) (ma|le|la)) /;
const RE_DEMANDE_CAL = / (quand|prochaine|prochain|prochaines|suivante|date|dates|calendrier|ou jouer|ou puis je jouer|trouve moi|inscri\w*|y a t il|quelles? (compet\w*|epreuves?)|liste|ce week end|grand prix| gp |coupe|trophee|open) /;
const RE_CONTEXTE_CAL = / (en|pour la|pour ma|pour une|de|a la|au depart du \d+ en) (compet|compete|competition|tournoi) /;
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
// CS l. 38, 173, 175 : sous-branche des données.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
const RE_SCORES = / (scores?|repartition|moyennes?|birdies|doubles|bogeys) /, RE_PAS_SCORES = / (perds|faible|progresser|objectif|passer) /, RE_DOSSIER = / (objectif|progresser|passer|baisser mon index) /;
// CS l. 110-114 : appariement d'une réponse attendue par EOS (recopie verbatim).
const kgNorm = s => String(s || '').toLowerCase().replace(/[àâäáã]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôöõ]/g, 'o').replace(/[úùûü]/g, 'u').replace(/ç/g, 'c').replace(/ñ/g, 'n').replace(/œ/g, 'o').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const KG_VIDES = ['les','des','une','est','pas','sur','par','aux','ses','ces','mes','tes','nos','vos','que','qui','son','ton','mon','car','ici','elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general'];
const kgCles = s => [...new Set(kgNorm(s).split(/[^a-z]+/).filter(w => w.length >= 3 && !KG_VIDES.includes(w)).map(w => w.slice(0, 4)))];
const kgClesTexte = s => kgCles(kgNorm(s).replace(/(^|[,;.] ?|\b(?:et|mais|ou) )(pas|non|jamais)\b((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)/g, '$1 '));
const apparier = (q, texte) => { const ct = kgClesTexte(texte); const sc = q.reponses.map(r => ({ r, s: kgCles(r.reponse).filter(c => ct.includes(c)).length })); const m = Math.max(0, ...sc.map(z => z.s)); const top = sc.filter(z => z.s === m); return m > 0 && top.length === 1 ? top[0].r : null; };
// CS l. 115 : secteur d'un symptôme.
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : null);
const GEN = { putting: 'PUT-00', petit_jeu: 'PJ-00' };   // CS l. 80, 84, 188

// ==================== listes fermées versionnées (VERSION_LEXIQUE) ====================
// Tolérance orthographique (v1 §5.1, maillon 1 a) : mots d'au moins 6 lettres, distance d'édition 1 au plus ; « réglage » exclu (voisin de « règles »).
const MOTS_DEMANDE = ['corriger', 'ameliorer', 'arrete', 'arreter', 'arrive', 'aimerai', 'aimerais', 'voudrais', 'comment', 'pourquoi', 'conseil', 'explique', 'exercice', 'entrainer', 'travailler', 'eviter', 'partent', 'tournent'];
const MOTS_SECTEUR = ['putting', 'putter', 'driver', 'bunker', 'approche', 'approches', 'chipping', 'pitching', 'hybride', 'hybrides'];
const MOTS_PENTE = ['montee', 'descente', 'descend'];
const MOTS_S6 = ['competition', 'competitions', 'compete', 'competes', 'tournoi', 'tournois', 'calendrier', 'calendriers', 'prochaine', 'prochain', 'prochaines', 'prochains', 'suivante', 'suivantes', 'epreuve', 'epreuves', 'trophee', 'trophees', 'statistiques', 'chiffres', 'cartes', 'scores', 'parties', 'resultats', 'moyennes', 'moyenne', 'analyse', 'repartition', 'niveau', 'faible', 'progresser', 'objectif', 'baisser', 'gagner'];
const LISTE_TOLERANCE = [...MOTS_DEMANDE, ...MOTS_SECTEUR, ...MOTS_PENTE, ...MOTS_S6];
// Mots courants voisins d'un mot de la liste : jamais corrigés.
const PROTEGES = ['montre', 'montres', 'monter', 'montes', 'montent', 'monte', 'compte', 'comptes', 'compter', 'compote', 'complet', 'complete', 'completer', 'preuve', 'preuves', 'laisser', 'divers', 'river', 'lutter', 'butter', 'travaille', 'travailles', 'travaillez', 'portent', 'parlent', 'tournant', 'tourment', 'gagne', 'partie', 'carte', 'tartes', 'score', 'stores', 'niveaux', 'fable', 'mayenne', 'arrivee', 'vaudrais', 'arret', 'arrets', 'drive', 'drives'];
// Lexique de demande étendu (v1 §5.1, maillon 1 b), en plus de CS l. 88, 89 et de lecture_code.L.detail.
const RE_DEMANDE_V04 = / (arreter de|arreter les?|arreter mes|arrete de|arrete les?|arrete mes|je n arrive pas|j arrive pas|je n arrive plus|j arrive plus|je n y arrive pas|j y arrive pas|j aimerai|j aimerais|je voudrais|je veux (bien )?(corriger|arreter|ameliorer|eviter|apprendre|reussir|regler|progresser)|aide moi|aidez moi|je fais quoi|je fais comment|comment faire|(mes balles?|ma balle|la balle|ils|elles) (partent|part|tournent|tourne)) /;
const RE_TRAJECTOIRE = / (partent?|tournent?|filent?|devie|devient) (?:\w+ ){0,3}?(gauche|droite) | (slice|slices|slicer|hook|hooks|push|pull) /;
// Grand jeu : mots de secteur hors table EOS (énumération « sujet_compris »).
const GRAND_JEU = [[/ (driver|drivers|drive|drives) /, 'depart_driver'], [/ (fer|fers) /, 'fers'], [/ (bois|hybride|hybrides) /, 'bois_hybrides']];
const FIL_SECTEURS = ['depart_driver', 'fers', 'bois_hybrides', 'petit_jeu', 'bunker', 'putting'];   // « sujet_compris.secteur » sans « partie » ni « aucun »
const FAMILLE_EOS = { putting: 'putting', petit_jeu: 'petit_jeu', bunker: 'petit_jeu' };           // CS l. 83 : le bunker est rangé au petit jeu (PJ-11)
const HORS_EOS = ['depart_driver', 'fers', 'bois_hybrides'];
// v1.4 §2 : changement de sujet explicite. Copie MODIFIÉE de CS l. 214 (« et » en tête retiré) ; marqueurs forts d'ENG-05 v1.3 (A-2).
const RE_RUPTURE_TETE = /^ (sinon |autre chose|changeons|parlons|au fait|rien a voir)/;
const RE_RUPTURE_PARTOUT = / (autre question|autre sujet) /;
// v1.2 §3.2 : pente, liste fermée.
const RE_MONTEE = / (montee|qui monte) /, RE_DESCENTE = / (descente|qui descend) /;
const LIB_PENTE = { montee: 'montée', descente: 'descente', les_deux: 'montée et descente' };
const SEUIL_COURT = 12;   // v1 §5.1 (d)
const FIN = "Réponds uniquement avec l'outil « repondre ».";   // « Préparer la rédaction (base) »
const PREF_S5 = 'v04 : fil technique ';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// ==================== maillon 1 : tolérance ====================
function distanceUn(a, b) {   // vrai si distance de Damerau-Levenshtein (insertion, suppression, substitution, transposition de 2 lettres adjacentes) <= 1
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function tolererMot(mot) {
  if (!/^[a-z]+$/.test(mot)) return mot;
  const m = mot.replace(/([a-z])\1{2,}/g, '$1$1');   // répétitions au-delà de deux ramenées à deux
  if (m.length < 5 || LISTE_TOLERANCE.includes(m) || PROTEGES.includes(m)) return m;
  return LISTE_TOLERANCE.find(w => w.length >= 6 && distanceUn(m, w)) || m;
}
function tolerer(n) {
  let k = 0;
  const t = n.split(' ').map(w => { const z = w ? tolererMot(w) : w; if (z !== w) k++; return z; }).join(' ');
  return { texte: t, corrections: k };
}
const lireNormalise = msg => tolerer(normaliser(msg));
const aDemande = n => RE_VEUT_EXERCICE.test(n) || RE_VEUT_COMPRENDRE.test(n) || RE_DEMANDE_V04.test(n);

// ==================== secteur, symptôme, distance, pente ====================
function secteurMessage(n) {
  const s = SECTEURS.find(([re]) => re.test(n));
  if (s) return s[2] === 'PJ-11' ? 'bunker' : s[1];
  const g = GRAND_JEU.find(([re]) => re.test(n));
  return g ? g[1] : null;
}
// RK-4 (a) : un « mot de symptôme » est une entrée non générique de la table recopiée, dans la famille du fil.
const symptomeMots = (n, famille) => { const s = SECTEURS.find(([re, f, c]) => f === famille && c !== GEN[f] && re.test(n)); return s ? s[2] : null; };
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
const valeurDe = w => (w === undefined ? null : (/^\d+(,\d+)?$/.test(w) ? parseFloat(w.replace(',', '.')) : (Object.prototype.hasOwnProperty.call(NOMBRES, w) ? NOMBRES[w] : null)));
const UNITES = ['m', 'metre', 'metres'];
function distances(n) {
  const w = n.trim().split(' '), out = [];
  for (let i = 0; i < w.length; i++) {
    let j;
    const colle = w[i].match(/^(\d+(?:,\d+)?)m$/);
    if (colle) { out.push(valeurDe(colle[1])); j = i - 1; }
    else if (UNITES.includes(w[i]) && valeurDe(w[i - 1]) !== null) { out.push(valeurDe(w[i - 1])); j = i - 2; }
    else continue;
    while (j >= 0) {
      if (valeurDe(w[j]) !== null) { out.push(valeurDe(w[j])); j--; }
      else if (['a', 'et', 'ou', ...UNITES].includes(w[j]) && valeurDe(w[j - 1]) !== null) j--;
      else break;
    }
  }
  return out;
}
function bandeDe(v) {
  if (!v.length) return null;
  if (v.every(z => z <= 1)) return 'un_metre';
  if (v.every(z => z > 1 && z < 3)) return '1_3m';
  if (v.every(z => z >= 3 && z <= 5)) return '3_5m';
  if (v.every(z => z > 5)) return 'plus_5m';
  return 'chevauche';
}
function penteDe(textes) {
  const m = textes.some(n => RE_MONTEE.test(n)), d = textes.some(n => RE_DESCENTE.test(n));
  return m && d ? 'les_deux' : (m ? 'montee' : (d ? 'descente' : null));
}

// ==================== maillon 2 : fil ====================
// Segment des messages précédents du joueur depuis la dernière rupture : { secteur, messages: [{ brut, n }] } (ordre chronologique).
function segment(historique) {
  let s = { secteur: null, messages: [] };
  for (const h of (Array.isArray(historique) ? historique : [])) {
    const brut = String((h || {}).message || ''); if (!brut.trim()) continue;
    const n = lireNormalise(brut).texte;
    if (estCloture(brut, n) || (RE_EMOTION.test(n) && !aDemande(n))) { s = { secteur: null, messages: [] }; continue; }
    if (RE_RUPTURE_TETE.test(n) || RE_RUPTURE_PARTOUT.test(n)) s = { secteur: null, messages: [] };
    const sec = secteurMessage(n);
    if (sec && s.secteur && sec !== s.secteur) s = { secteur: null, messages: [] };
    if (sec) s.secteur = sec;
    s.messages.push({ brut, n });
  }
  return s;
}
const faitFilDe = faits => { const f = faits.find(z => z && z.cle === 'fil_technique'); const v = f && f.valeur; return isObj(v) && v.source === 'cadrage' && FIL_SECTEURS.includes(v.secteur) ? v : null; };
const questionOuverte = q => isObj(q) && (q.reponse === undefined || q.reponse === null);
// D-1 : question du modèle du tour précédent : identifiant « q-<t> » (« Sortie ») ou « q-<t>-<rang> » (question du modèle sans identifiant).
function questionDuTourPrecedent(x, questions) {
  const h = Array.isArray(x.historique) && x.historique.length ? x.historique[x.historique.length - 1] : null;
  const t = h && h.tour_id !== null && h.tour_id !== undefined ? h.tour_id : (Number.isInteger(Number(x.tour_id)) && x.tour_id !== null ? Number(x.tour_id) - 1 : null);
  if (t === null) return null;
  const re = new RegExp('^q-' + String(t).replace(/[^A-Za-z0-9_-]/g, '') + '(-\\d+)?$');
  return [...questions].reverse().find(q => questionOuverte(q) && q.cle !== 'eos_diagnostic' && re.test(String(q.id))) || null;
}

// ==================== analyse, S-5, S-6 ====================
// x : sortie de « (base) », corrigée par ENG-06 si « selection_v04 » est allumé. Retourne { json, ana } ; json === x si aucun appel n'est ajouté ; ana === null si l'entrée n'est pas lisible.
function comprendre(x) {
  const rien = { json: x, ana: null };
  if (!isObj(x) || x.valide === false || typeof x.message !== 'string') return rien;
  const lc = x.lecture_code;
  if (!isObj(lc) || lc.erreur || !Array.isArray(x.appels) || !Array.isArray(x.ops_code)) return rien;
  const L = isObj(lc.L) ? lc.L : {};
  const S = isObj(x.session) ? x.session : {};
  const faits = Array.isArray(S.faits) ? S.faits : [];
  const fait = k => { const f = faits.find(z => z && z.cle === k); return f ? f.valeur : undefined; };
  const questions = Array.isArray(S.questions) ? S.questions : [];
  const nO = normaliser(x.message), tol = tolerer(nO), n = tol.texte;

  const secM = secteurMessage(n);
  const marqueur = RE_RUPTURE_TETE.test(n) || RE_RUPTURE_PARTOUT.test(n);
  const cloture = !!L.cloture;
  const demande = aDemande(n) || !!L.detail;
  const emotionSans = !!L.emotion && !demande;
  const seg = segment(x.historique);
  const faitFil = faitFilDe(faits);
  const secteurAvant = faitFil ? faitFil.secteur : seg.secteur;
  const autreSecteur = !!(secM && secteurAvant && secM !== secteurAvant);
  const rupture = marqueur || cloture || emotionSans || autreSecteur;

  const qModele = questionDuTourPrecedent(x, questions);
  let fil = null;
  if (!cloture && !emotionSans) {
    if (secM) fil = { secteur: secM, source: 'message' };
    else if (!marqueur) {
      if (faitFil) fil = { secteur: faitFil.secteur, source: 'fil_technique' };
      else if (qModele) { const sq = seg.secteur || secteurMessage(lireNormalise(qModele.texte || '').texte); if (sq) fil = { secteur: sq, source: 'question_ouverte' }; }
    }
  }
  const precedents = fil && !rupture && (!seg.secteur || seg.secteur === fil.secteur) ? seg.messages.slice(-2).reverse() : [];   // le plus récent d'abord

  const messageCourt = x.message.split(/\s+/).filter(Boolean).length <= SEUIL_COURT;
  const etSeul = /^ et /.test(n) && !secM && x.appels.some(a => a && a.competence !== 'eos');   // v1.4 §2
  const eosOuvertes = questions.filter(q => questionOuverte(q) && q.cle === 'eos_diagnostic');
  const reponseA = messageCourt && !marqueur && !cloture && !autreSecteur && !etSeul ? (eosOuvertes.length ? 'question_eos' : (qModele ? 'question_modele' : null)) : null;

  const secteurEff = secM || (fil && fil.secteur) || null;
  const famille = secteurEff && Object.prototype.hasOwnProperty.call(FAMILLE_EOS, secteurEff) ? FAMILLE_EOS[secteurEff] : null;
  const dist = distances(n), bande = bandeDe(dist);
  let symptome = null, source = null;
  if (famille) {
    symptome = symptomeMots(n, famille); if (symptome) source = 'mot';
    if (!symptome) for (const p of precedents) { symptome = symptomeMots(p.n, famille); if (symptome) { source = 'mot_fil'; break; } }
    if (!symptome && famille === 'putting' && bande === '3_5m') { symptome = 'PUT-08'; source = 'distance'; }   // RK-4 (b), RK-5
    if (!symptome) { symptome = GEN[famille]; source = 'generique'; }
  }
  const conflit = famille === 'putting' && (source === 'mot' || source === 'mot_fil') && bande === '3_5m' && symptome !== 'PUT-08';   // RK-4 bis
  const pente = fil && fil.secteur === 'putting' ? penteDe([n, ...precedents.map(p => p.n)]) : null;   // RK-6

  // ---- refus (recopie CS l. 14, 15, 73, 74) ----
  const actifs = (Array.isArray(S.decisions) ? S.decisions : []).filter(d => d && d.nature === 'refus');
  const duTour = x.ops_code.filter(o => o && o.op === 'decision' && o.nature === 'refus');
  const bl = c => actifs.some(d => Array.isArray(d.bloque) && d.bloque.includes(c)) || duTour.some(d => Array.isArray(d.bloque) && d.bloque.includes(c));
  const bloqueTour = c => bl(c) || (c.includes('.') && bl(c.split('.')[0]));
  const familleRefus = s => /putt/.test(s) ? 'putting' : (/chip|approche|bunker|petit/.test(s) ? 'petit_jeu' : null);
  const mRefus = n.match(RE_SECTEUR_REFUS);
  const refusSecteur = f => !!(mRefus && familleRefus(mRefus[1]) === f) || [...actifs, ...duTour].some(d => /^refus-exercice-./.test(String(d.id)) && familleRefus(String(d.id)) === f);

  let motif;
  if (x.appels.some(a => a && /^eos\./.test(String(a.capacite)))) motif = 'eos_deja_appele';
  else if (x.appels.length >= 3) motif = 'plafond';
  else if (cloture) motif = 'cloture';
  else if (emotionSans) motif = 'emotion';
  else if (!secteurEff) motif = 'sans_secteur';
  else if (!famille) motif = 'secteur_hors_eos';
  else if (bloqueTour('eos') || bloqueTour('eos.consulter')) motif = 'refus';
  else if (refusSecteur(famille)) motif = 'refus_secteur';
  else if (etSeul) motif = 'et_autre_competence';
  else if (!demande && !(reponseA && fil)) motif = 'sans_demande';
  else if (eosOuvertes.some(q => ((q.secteur && q.secteur !== 'autre') ? q.secteur : secteurDe(q.symptome)) === famille)) motif = 'question_eos_ouverte';
  else if (faits.some(f => f && f.cle === 'eos_exercice_' + famille && isObj(f.valeur) && isObj(f.valeur.parametres) && f.valeur.parametres.symptome === symptome)) motif = 'exercice_servi';
  else motif = 'applique';

  const appels = x.appels.slice();
  if (motif === 'applique') appels.push({ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome, index: fait('index') ?? null }, justification: PREF_S5 + secteurEff });

  // ---- S-6 (v1.1 §4.3, accordé D-107 ; Cycle 2 : pluriels + transpositions Calendrier) : relecture, sur le texte corrigé, des déclencheurs ; mêmes gardes. « refuses » inchangé. ----
  const s6 = [];
  if (tol.corrections > 0 && !L.cloture && !L.incomprehension && !L.synthese) {
    const RE_MENTION_CAL_S6 = / (compet|compets|compete|competes|competition|competitions|tournoi|tournois|grand prix| gp |epreuve|epreuves|calendrier|calendriers|ce week end|prochaine partie|ou jouer|ou puis je jouer|trouve moi une|quand (est|c est) (ma|le|la)) /;
    const RE_DEMANDE_CAL_S6 = / (quand|prochaine|prochain|prochaines|prochains|suivante|suivantes|date|dates|calendrier|calendriers|ou jouer|ou puis je jouer|trouve moi|donne moi|montre moi|cherche moi|affiche|inscri\w*|y a t il|reste (?:t )?il|quelles? (compet\w*|epreuves?)|quels? (tournois?|grands? prix)|liste|ce week end|grand prix| gp |coupe|trophees?|open) /;
    const RE_EXCLUS_CAL_S6 = / (?:(?:prepar|entrain|travaill|analys)[a-z]*|resultats?|scores?|saison|passees|derniere?s?) /;
    const besoinsCal = t => RE_MENTION_CAL_S6.test(t) && (RE_DEMANDE_CAL_S6.test(t) || !RE_CONTEXTE_CAL.test(t)) && !RE_EXCLUS_CAL_S6.test(t);
    const ajouter = (competence, capacite, parametres) => {
      if (appels.length >= 3 || bloqueTour(competence) || bloqueTour(capacite) || appels.some(a => a.capacite === capacite)) return;
      if (competence === 'data' && !(isObj(x.identite) && x.identite.data_autorisee)) return;
      appels.push({ competence, capacite, parametres, justification: 'v04 : relecture tolérante (S-6)' });
      if (!s6.includes(competence)) s6.push(competence);
    };
    if (besoinsCal(n) && !besoinsCal(nO) && !x.appels.some(a => a && a.competence === 'calendrier')) ajouter('calendrier', / (prochaine?s?|quand) /.test(n) ? 'calendrier.prochaines_epreuves' : 'calendrier.rechercher', { message: x.message });
    if (RE_BESOINS_DATA.test(n) && !RE_BESOINS_DATA.test(nO) && !x.appels.some(a => a && a.competence === 'data')) {
      if (RE_SCORES.test(n) && !RE_PAS_SCORES.test(n)) ajouter('data', 'data.repartition_scores', {});
      else {
        const corrige = x.ops_code.find(o => o && o.op === 'corriger' && o.cle === 'index');
        if ((RE_OBJ.test(n) || RE_DOSSIER.test(n)) && (fait('index') === undefined || corrige)) ajouter('data', 'data.dossier', { index_declare: corrige ? corrige.valeur : (fait('index') ?? null) });
        ajouter('data', 'data.ou_je_perds', {});
      }
    }
  }

  const ana = {
    secteur_message: secM, trajectoire: RE_TRAJECTOIRE.test(n), message_court: messageCourt, reponse_a: reponseA, fil, rupture, demande,
    tolerance_appliquee: tol.corrections, message: x.message, message_tolerant: n, precedents,
    secteur_effectif: secteurEff, famille, hors_eos: !!(secteurEff && HORS_EOS.includes(secteurEff)),
    symptome, source_symptome: source, indice_distance: { present: dist.length > 0, bande, source_symptome: source, conflit }, indice_pente: pente,
    s5: { applique: motif === 'applique', motif }, s6: { applique: s6.length > 0, competences: s6 }
  };
  return { json: appels.length === x.appels.length ? x : { ...x, appels }, ana };
}

// ==================== RK-7, RK-9 : lecture des résultats du tour ====================
const estEosConsulter = r => isObj(r) && r.competence === 'eos' && r.capacite === 'eos.consulter' && isObj(r.cc2) && isObj(r.cc2.resultat);
// RK-9 (v1.2 §4.1), voie V9-b « signale » (D-3). resultats : liste dont les résultats initiaux sont en tête. rang : position du résultat retenu.
function etatRK9(ana, resultats_initial) {
  const non = { appliquee: false, voie: null, motif: null, rang: -1 };
  if (!ana || !ana.s5.applique || !['generique', 'distance'].includes(ana.source_symptome) || ana.reponse_a === 'question_modele') return non;
  const rang = (Array.isArray(resultats_initial) ? resultats_initial : []).findIndex(r => estEosConsulter(r) && !r.complement && r.cc2.resultat.action === 'exercice');
  return rang < 0 ? non : { appliquee: true, voie: 'signale', motif: ana.source_symptome, rang };
}
// RK-7 (v1.1 §3.2, v1.2 §3.3). reponse : réponse attendue rendue par EOS (en mémoire, jamais tracée).
function dejaRepondue(ana, resultats) {
  const non = { appliquee: false, mode: null, source: null, reponse: null };
  if (!ana) return non;
  const r = (Array.isArray(resultats) ? resultats : []).filter(z => estEosConsulter(z) && z.cc2.resultat.action === 'question' && z.cc2.resultat.libelle).pop();
  if (!r) return non;
  const q = { reponses: (Array.isArray(r.cc2.resultat.reponses) ? r.cc2.resultat.reponses : []).filter(z => isObj(z) && typeof z.reponse === 'string') };
  const textes = [ana.message, ...ana.precedents.map(p => p.brut)];
  for (let i = 0; i < textes.length; i++) {   // le message le plus récent qui touche une réponse prévue décide : une seule → (a) ; plusieurs → pas de (a)
    const cles = kgClesTexte(textes[i]);
    if (!q.reponses.some(z => kgCles(z.reponse).some(c => cles.includes(c)))) continue;
    const a = apparier(q, textes[i]);
    if (a) return { appliquee: true, mode: 'apparie', source: i === 0 ? 'message' : 'messages_precedents', reponse: String(a.reponse).replace(/\s+/g, ' ').slice(0, 200) };
    break;
  }
  return ana.fil && (ana.precedents.length > 0 || !ana.message_court) ? { appliquee: true, mode: 'rappel', source: null, reponse: null } : non;
}

// ==================== ligne de lecture (v1 §5.3, v1.2 §3.4) ====================
function ligneLecture(ana, rk7, rk9) {
  if (!ana) return null;
  const p = [];
  if (ana.fil) p.push('fil technique « ' + ana.fil.secteur + ' » (' + ana.fil.source + ')');
  if (ana.reponse_a) p.push('message court, lu comme la réponse à ta question précédente');
  if (rk7 && rk7.mode === 'apparie') p.push('la question EOS a déjà une réponse dans ce qu\'il a dit : « ' + rk7.reponse + ' », ne la repose pas');
  if (rk7 && rk7.mode === 'rappel') p.push('avant de poser la question EOS, vérifie si ses messages de ce fil y répondent déjà ; si oui, ne la pose pas');
  if (ana.indice_pente) p.push('il a déjà précisé la pente : ' + LIB_PENTE[ana.indice_pente] + ', à exploiter si c\'est utile');
  if (rk9 && rk9.appliquee) p.push('diagnostic non départagé : ne prescris pas d\'exercice à ce tour ; utilise d\'abord ce qu\'il a déjà dit, puis pose au plus une question qui départage');
  return p.length ? 'LECTURE v0.4 (code, indicative) : ' + p.join(' ; ') + '.' : null;
}
// V9-b : retire l'exercice du résultat retenu du message au modèle et des champs de contrôle. Les passages numérotés restent. Bloc introuvable : exception, aucun appel (jamais de prescription par défaut).
const LIGNES_RETIREES = ['exercices validés (fond gardé', 'lecture EOS : ', 'EXERCICE CHOISI SUR UNE HYPOTHÈSE PRUDENTE', 'conclusions autorisées : '];
function retirerExercice(j, resultats, rang) {
  const r = resultats[rang], c = r.cc2;
  const ra = JSON.parse(JSON.stringify(j.requete_anthropic)), u = ra.messages[0];
  const tete = '[' + r.capacite + '] statut : ' + c.statut + (r.motif ? ' (' + r.motif + ')' : '');
  const marque = 'RÉSULTATS DES COMPÉTENCES DE CE TOUR :\n';
  const texte = typeof u.content === 'string' ? u.content : '';
  const m = texte.lastIndexOf(marque);
  let i = m < 0 ? -1 : m + marque.length;
  while (i >= 0 && !(texte.startsWith(tete + '\n', i) || texte.startsWith(tete + '\n\n', i))) { const k = texte.indexOf('\n\n[', i); i = k < 0 ? -1 : k + 2; }
  if (i < 0) throw new Error('V04 : RK-9 — bloc du résultat EOS retenu introuvable — aucun appel lancé');
  let f = texte.indexOf('\n\n', i); if (f < 0) f = texte.length;
  const bloc = texte.slice(i, f).split('\n').filter(l => !LIGNES_RETIREES.some(d => l.startsWith(d))).join('\n');
  u.content = texte.slice(0, i) + bloc + texte.slice(f);
  const out = { ...j, requete_anthropic: ra };
  const d = JSON.parse(j.dossier_txt);
  if (!Array.isArray(d.resultats) || !d.resultats[rang] || d.resultats[rang].capacite !== r.capacite) throw new Error('V04 : RK-9 — dossier de contrôle inattendu — aucun appel lancé');
  d.resultats[rang].resultat = null; out.dossier_txt = JSON.stringify(d);
  const prescriptions = sauf => { const l = []; resultats.forEach((z, k) => { if (k !== sauf && z && z.competence === 'eos' && z.cc2 && Array.isArray(z.cc2.prescriptions)) l.push(...z.cc2.prescriptions); }); return l; };
  const toutes = prescriptions(-1), reste = prescriptions(rang);
  if (toutes.length) {
    const suffixe = '\n\n' + JSON.stringify(toutes);
    if (!String(j.passages_txt).endsWith(suffixe)) throw new Error('V04 : RK-9 — prescriptions de contrôle inattendues — aucun appel lancé');
    out.passages_txt = String(j.passages_txt).slice(0, -suffixe.length) + (reste.length ? '\n\n' + JSON.stringify(reste) : '');
  }
  return out;
}
// j : sortie de « Préparer la rédaction (carnet) » (ou déjà gardée). initial, complement : résultats du tour.
function appliquerLecture(j, ana, initial, complement) {
  const resultats = [...(Array.isArray(initial) ? initial : []), ...(Array.isArray(complement) ? complement : [])];
  const rk9 = etatRK9(ana, initial), rk7 = dejaRepondue(ana, resultats), ligne = ligneLecture(ana, rk7, rk9);
  if (!ligne && !rk9.appliquee) return j;
  const out = rk9.appliquee ? retirerExercice(j, resultats, rk9.rang) : { ...j, requete_anthropic: JSON.parse(JSON.stringify(j.requete_anthropic)) };
  if (ligne) {
    const u = out.requete_anthropic.messages[0];
    if (typeof u.content !== 'string') throw new Error('V04 : message utilisateur de forme inattendue — aucun appel lancé');
    u.content = u.content.endsWith(FIN) ? u.content.slice(0, u.content.length - FIN.length) + ligne + '\n\n' + FIN : u.content + '\n\n' + ligne;
  }
  return out;
}

// ==================== fait de session « fil_technique » (L-8, K3-4) ====================
function operationFil(ana, sujet_compris, session, tour_id) {
  if (!ana) return null;
  const sc = isObj(sujet_compris) ? sujet_compris : null;
  const op = (secteur, domaine) => ({ op: 'fait', cle: 'fil_technique', valeur: { secteur, domaine, tour_id: tour_id ?? null, source: 'cadrage' } });
  if (sc && sc.certitude === 'sure' && sc.domaine === 'technique' && FIL_SECTEURS.includes(sc.secteur)) return op(sc.secteur, 'technique');
  const faits = isObj(session) && Array.isArray(session.faits) ? session.faits : [];
  return faitFilDe(faits) && ana.rupture ? op('aucun', 'autre') : null;
}

// ==================== trace nils.v04.comprehension@3 (aucun texte, aucune valeur de distance, aucun identifiant) ====================
function tracer(ana, e) {
  const o = e || {}, rk9 = o.rk9 || {}, rk7 = o.rk7 || {};
  return { version: VERSION_COMPREHENSION,
    lecture: { intention: o.intention ?? null, domaine: o.domaine ?? null, secteur: ana.secteur_message, trajectoire: ana.trajectoire, message_court: ana.message_court, reponse_a: ana.reponse_a, fil: ana.fil ? { secteur: ana.fil.secteur, source: ana.fil.source } : null, tolerance_appliquee: ana.tolerance_appliquee },
    s5: { applique: ana.s5.applique, motif: ana.s5.motif }, couverture_eos: o.couverture_eos ?? null, fil_ecrit: o.fil_ecrit === true,
    indice_distance: { ...ana.indice_distance }, indice_pente: ana.indice_pente,
    deja_repondue: { appliquee: rk7.appliquee === true, mode: rk7.mode ?? null, source: rk7.source ?? null },
    rk9: { appliquee: rk9.appliquee === true, voie: rk9.voie ?? null, motif: rk9.motif ?? null },
    s6: { applique: ana.s6.applique, competences: [...ana.s6.competences] } };
}

module.exports = { VERSION_COMPREHENSION, VERSION_LEXIQUE, comprendre, etatRK9, dejaRepondue, ligneLecture, retirerExercice, appliquerLecture, operationFil, tracer,
  normaliser, tolerer, secteurMessage, symptomeMots, distances, bandeDe, penteDe, segment, PREF_S5, FIL_SECTEURS, HORS_EOS, LISTE_TOLERANCE, PROTEGES,
  RECOPIES: { RE_CLOTURE, RE_EMOTION, RE_SECTEUR_REFUS, SECTEURS, RE_VEUT_EXERCICE, RE_VEUT_COMPRENDRE, RE_MENTION_CAL, RE_DEMANDE_CAL, RE_CONTEXTE_CAL, RE_BESOINS_DATA, RE_OBJ, RE_SCORES, RE_PAS_SCORES, RE_DOSSIER, KG_VIDES, apparier } };

__mods["./comprehension_v04.js"] = module.exports; })();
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
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — lot P (ENG-09 CONTRAT v1 §4 ; AV-1 v1.3 L-3, K3-3 accordé) : provenance du fond de la réponse (C1-c, transitoire). Module pur.
// La provenance DÉCLARÉE est celle du modèle (propriété facultative « provenance » de l'outil « repondre ») ; le code calcule seulement la couverture EOS et la cohérence. Il ne juge PAS le statut « établi » ou « hypothèse » (annotation de QUALYS, Q-14).
'use strict';
const { FONDS, STATUTS } = require('./redaction_v04.js');
const VERSION_PROVENANCE = 'nils.v04.provenance@2';
const COUVERTURES = ['couvert', 'non_couvert', 'non_sollicite'];
const COHERENCES = ['ok', 'eos_sans_passage', 'eos_ignore', 'non_declaree'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// Lecture des résultats EOS d'un tour (mêmes sources que « Préparer la rédaction (base) » : cc2.resultat.passages / cc2.explications, cc2.prescriptions, question avec libellé).
// ENG-09 v1.3 : « contenu utile » = au moins un passage, une prescription ou une question avec libellé (§3) ; une action « exercice » sans prescription n'est pas utile.
// retenus : rangs (dans la liste reçue) des résultats retenus par RK-9 (v1.2 §4) : leurs prescriptions ne sont pas « servies » ; leur couverture reste évaluée AVANT la retenue (v1.3 §3).
function lireEos(resultats, retenus) {
  const R = new Set(Array.isArray(retenus) ? retenus : []);
  let appels = 0, presents = 0, passages = 0, couverts = 0, servies = 0, question = false;
  (Array.isArray(resultats) ? resultats : []).forEach((r, rang) => {
    if (!isObj(r) || r.competence !== 'eos' || !isObj(r.cc2)) return;
    appels++;
    const c = r.cc2, res = isObj(c.resultat) ? c.resultat : {};
    const liste = Array.isArray(res.passages) ? res.passages : (Array.isArray(c.explications) ? c.explications : []);
    const presc = Array.isArray(c.prescriptions) ? c.prescriptions.length : 0;
    const q = res.action === 'question' && !!res.libelle;
    const present = c.statut === 'ok' || c.statut === 'partiel';
    passages += liste.length;
    if (q) question = true;
    if (!present) return;
    presents++;
    if (liste.length || presc || q) couverts++;
    if (!R.has(rang)) servies += presc;   // v1.3 §1.1 : prescription servie = résultat ok ou partiel, non retenu par RK-9
  });
  return { appels, presents, passages_disponibles: passages, couverts, prescriptions_servies: servies, question };
}
// v1.3 §3 : « couvert » ; sinon « non_couvert » (secteur hors EOS établi par la lecture v0.4, ou EOS sollicité sans résultat couvert) ; sinon « non_sollicite ».
const couvertureDe = (eos, secteur_hors_eos) => (eos.couverts > 0 ? 'couvert' : (secteur_hors_eos === true || eos.appels > 0 ? 'non_couvert' : 'non_sollicite'));

// entree : { declaree (objet outil.provenance ou autre), resultats (initial + complément), passages_utilises (tableau d'entiers de l'outil), question_diagnostic (bool, « Préparer la rédaction »), secteur_hors_eos (bool, lecture v0.4 : lot C, null si comprehension_v04 est éteint), retenus (rangs des résultats retenus par RK-9) }
function tracerProvenance(entree) {
  const e = entree || {};
  const d = isObj(e.declaree) && FONDS.includes(e.declaree.fond) && STATUTS.includes(e.declaree.statut) ? { fond: e.declaree.fond, statut: e.declaree.statut } : null;
  const eos = lireEos(e.resultats, e.retenus);
  const utilises = Array.isArray(e.passages_utilises) ? new Set(e.passages_utilises.filter(n => Number.isInteger(n))).size : 0;
  const question = e.question_diagnostic === true || eos.question;
  const couverture_eos = couvertureDe(eos, e.secteur_hors_eos);
  let coherence = 'ok';
  if (!d) coherence = 'non_declaree';
  else if ((d.fond === 'eos' || d.fond === 'mixte') && utilises === 0 && !question && eos.prescriptions_servies === 0) coherence = 'eos_sans_passage';   // v1.3 §1.1 (RV-1, option a)
  else if (d.fond === 'savoir_modele' && eos.passages_disponibles > 0) coherence = 'eos_ignore';
  return { version: VERSION_PROVENANCE, declaree: d, couverture_eos, eos: { resultats: eos.presents, passages_utilises: utilises, question_diagnostic: question, prescriptions_servies: eos.prescriptions_servies }, coherence };
}
module.exports = { VERSION_PROVENANCE, COUVERTURES, COHERENCES, tracerProvenance, lireEos, couvertureDe };

__mods["./provenance_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — lot L (ENG-09 CONTRAT v1 §6 ; AV-1 v1.3 L-5, K3-7 accordé) : mesures de latence. Module pur : ni horloge (les durées sont injectées), ni réseau, ni écriture. Lecture seule, aucun effet sur la réponse.
// Les jetons sont lus dans l'USAGE BRUT de la réponse OpenAI (nœuds « Rédaction NILS (OpenAI) » et « Reprise (OpenAI) »), exécution par exécution : ils corrigent la lecture « perf:pensee:0 » de « Valider » (gelé), qui cherche
// output_tokens_details.thinking_tokens, absent de cette forme (DIAG_DLG01). Le temps avant le premier jeton n'est pas observable (requête sans flux) : null, motif « voie_sans_flux ».
'use strict';
const { octets } = require('./sha256_pur.js');
const VERSION_LATENCE = 'nils.v04.latence@1';
const TYPES_TOUR = ['sans_competence', 'une_competence', 'plusieurs_competences', 'complement'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = v => (typeof v === 'number' && isFinite(v) ? v : null);
const somme = l => l.reduce((s, v) => (v === null || v === undefined ? s : s + v), 0);

// Statut d'un appel : lu sur la réponse brute (erreur HTTP gardée par onError « continue »), puis sur l'adaptateur. Aucun texte d'erreur n'est recopié.
function statutDe(brut, adapte) {
  if (!isObj(brut)) return 'illisible';
  if (brut.error) return 'erreur_http';
  if (typeof brut.status === 'string' && brut.status !== 'completed') return 'statut_' + brut.status.slice(0, 30);
  if (!isObj(brut.usage)) return 'illisible';
  if (isObj(adapte) && isObj(adapte.error) && typeof adapte.error.code === 'string') return 'erreur_adaptateur:' + adapte.error.code.slice(0, 40);
  return 'ok';
}
function jetonsDe(brut) {
  const u = isObj(brut) && isObj(brut.usage) ? brut.usage : null;
  if (!u) return { entree_total: null, cache_lu: null, sortie_total: null, raisonnement: null, texte: null };
  const d = isObj(u.input_tokens_details) ? u.input_tokens_details : {}, o = isObj(u.output_tokens_details) ? u.output_tokens_details : {};
  const sortie = num(u.output_tokens), rais = num(o.reasoning_tokens);
  return { entree_total: num(u.input_tokens), cache_lu: num(d.cached_tokens), sortie_total: sortie, raisonnement: rais, texte: sortie !== null && rais !== null ? Math.max(0, sortie - rais) : null };
}
function contexteDe(requete, n_historique, n_passages) {
  const r = isObj(requete) ? requete : {}, req = isObj(r.requete_openai) ? r.requete_openai : {}, emp = isObj(r.empreintes) ? r.empreintes : {};
  return { octets_requete: num(emp.octets_requete) ?? (isObj(r.requete_openai) ? octets(JSON.stringify(req)) : null),
    octets_instructions: typeof req.instructions === 'string' ? octets(req.instructions) : null,
    octets_entree: req.input !== undefined ? octets(JSON.stringify(req.input)) : null,
    octets_outils: req.tools !== undefined ? octets(JSON.stringify(req.tools)) : null,
    n_historique: num(n_historique), n_passages_eos: num(n_passages) };
}
const effortDe = requete => (isObj(requete) && isObj(requete.requete_openai) && isObj(requete.requete_openai.reasoning) && typeof requete.requete_openai.reasoning.effort === 'string' ? requete.requete_openai.reasoning.effort : null);

// type de tour d'après les appels RÉELLEMENT exécutés (DEF-06 : le « type_tour » du journal gelé est défaillant)
function typeTour(resultats_initial, complement_accepte) {
  if (complement_accepte > 0) return 'complement';
  const codes = new Set((Array.isArray(resultats_initial) ? resultats_initial : []).filter(isObj).map(r => String(r.competence || String(r.capacite || '').split('.')[0] || '?')));
  return codes.size === 0 ? 'sans_competence' : (codes.size === 1 ? 'une_competence' : 'plusieurs_competences');
}

// e : { http_redaction[], http_reprise[], adapte_redaction[], adapte_reprise[], requetes_redaction[], requetes_reprise[] (sorties des nœuds « Requête OpenAI »), complements[] (sorties de « Complément ? », une par rédaction),
//       duree_reprise_ms, n_historique, n_passages_eos, resultats_initial, total_ms, avant_redaction_ms }
function tracerLatence(e) {
  const li = k => (Array.isArray(e[k]) ? e[k] : []);
  const h1 = li('http_redaction'), h2 = li('http_reprise'), a1 = li('adapte_redaction'), a2 = li('adapte_reprise'), q1 = li('requetes_redaction'), q2 = li('requetes_reprise'), cp = li('complements');
  const appels = []; let rang = 0;
  h1.forEach((brut, k) => { rang++; const q = q1[k] || null;
    appels.push({ etape: k === 0 ? 'redaction' : 'redaction_' + k, tentative: rang, statut: statutDe(brut, a1[k]), modele: (isObj(brut) && typeof brut.model === 'string' ? brut.model : null) ?? (isObj(a1[k]) ? a1[k].model ?? null : null) ?? null, effort_effectif: effortDe(q),
      duree_ms: num((cp[k] || {}).redaction_ms), premier_jeton_ms: null, premier_jeton_motif: 'voie_sans_flux', jetons: jetonsDe(brut), contexte: contexteDe(q, e.n_historique, e.n_passages_eos) }); });
  h2.forEach((brut, k) => { rang++; const q = q2[k] || null;
    appels.push({ etape: 'reprise', tentative: rang, statut: statutDe(brut, a2[k]), modele: (isObj(brut) && typeof brut.model === 'string' ? brut.model : null) ?? (isObj(a2[k]) ? a2[k].model ?? null : null) ?? null, effort_effectif: effortDe(q),
      duree_ms: num(e.duree_reprise_ms), premier_jeton_ms: null, premier_jeton_motif: 'voie_sans_flux', jetons: jetonsDe(brut), contexte: contexteDe(q, e.n_historique, e.n_passages_eos) }); });
  const decisions = cp.map(c => (isObj(c) && isObj(c.complement) ? c.complement : {}));
  const tentatives = { redaction: h1.length, reprise: h2.length, complement_demande: decisions.filter(d => d.demande === true).length, complement_accepte: decisions.filter(d => d.accepte === true).length };
  const dur = appels.map(a => a.duree_ms).filter(v => v !== null);
  const sorties = appels.map(a => a.jetons.sortie_total).filter(v => v !== null);
  const redactionMs = dur.length ? somme(dur) : null;
  const total = num(e.total_ms), avant = num(e.avant_redaction_ms);
  const repartition_ms = { avant_redaction: avant, redaction: redactionMs, apres_redaction: total !== null && avant !== null && redactionMs !== null ? Math.max(0, total - avant - redactionMs) : null };
  const sortieTot = somme(sorties);
  const estim = appels.filter(a => a.duree_ms !== null && a.jetons.raisonnement !== null && a.jetons.sortie_total > 0).map(a => a.duree_ms * a.jetons.raisonnement / a.jetons.sortie_total);
  const derive = { ms_par_jeton_sortie: redactionMs !== null && sortieTot > 0 ? Math.round(redactionMs / sortieTot * 100) / 100 : null,
    part_raisonnement_estimee: estim.length ? Math.round(somme(estim)) : null };   // ESTIMATION, en ms : duree_ms × raisonnement / sortie_total, sommée sur les appels
  return { version: VERSION_LATENCE, appels_modele: appels, tentatives, repartition_ms, derive, type_tour_v04: typeTour(e.resultats_initial, tentatives.complement_accepte) };
}
module.exports = { VERSION_LATENCE, TYPES_TOUR, tracerLatence, typeTour, statutDe, jetonsDe, contexteDe };

__mods["./latence_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — contrôle de recopie des contenus non restituables (V2-RECOPIE, preparation/CONVERGENCE_V2/CONTRAT_RECOPIE.md §1 à §8). Module PUR :
// sans dépendance, sans horloge, sans réseau, sans lecture d'environnement ; ne modifie jamais ses entrées ; même entrée, même sortie.
// Entrées : résultats d'« Appels (initial) » et « (complément) », sortie du conducteur (réponse et delta), réponse brute du même appel, messages du joueur.
// Sortie : { decision, change, sortie, trace }. La trace ne porte ni texte, ni extrait, ni position, ni empreinte d'une suite, ni message d'exception.
// Aucun drapeau : le contrôle ne se désactive pas. Échec fermé : toute exception ou tout passage introuvable donne un repli.
'use strict';
const VERSION_RECOPIE = 'nils.recopie@1';
const SEUIL = 8;   // mots consécutifs ; réglage INITIAL (D-190), défini ici seulement ; tout changement : ZEUS avec QUALYS et SECURITY (§2.3)
const PHRASE_REPLI = "Je n'ai pas réussi à finir ma réponse là-dessus proprement. Redis-moi en une phrase ce que tu attends en priorité, et je repars de là.";
const LIBELLE_FIXE = 'libellé non repris';
// Découpage des fiches par « Appels », nœud « Lire la réponse » (D-192) : morceaux de 1 080 caractères au plus, suite préfixée « (suite <id>) ».
const TAILLE_MORCEAU = 1080;
const prefixeSuite = id => '(suite ' + id + ') ';
const CODE_COURT = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,39}$/;
const CLES_IDENTIFIANT = ['op', 'id', 'question_id', 'cle', 'fiche', 'sujet_id'];
const OPS_NON_RECUES = ['question', 'conseil'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liste = v => (Array.isArray(v) ? v : []);

// §2.2 : même règle des deux côtés
const mots = s => String(s).normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').split(/[^a-z0-9]+/).filter(Boolean);

// parcours de toutes les chaînes d'une valeur ; cles = vrai : les noms de clés sont aussi rendus (sorties seulement)
function parcourir(v, f, cles) {
  if (typeof v === 'string') { f(v); return; }
  if (Array.isArray(v)) { for (const e of v) parcourir(e, f, cles); return; }
  if (isObj(v)) for (const k of Object.keys(v)) { if (cles) f(k); parcourir(v[k], f, cles); }
}

// ---- contenus (§2.1) ----
function restituable(r) {
  const c = isObj(r.cc2) ? r.cc2 : {}, src = c.sources;
  const eos = r.competence === 'eos' || String(r.capacite || '').startsWith('eos.');
  if (eos) return Array.isArray(src) && src.length > 0 && src.every(z => isObj(z) && z.restitution_autorisee === true);
  return !liste(src).some(z => isObj(z) && z.restitution_autorisee === false);
}
const idDe = o => { for (const k of ['id', 'ref_id', 'question_id', 'code', 'fiche_id']) if (typeof o[k] === 'string' && CODE_COURT.test(o[k])) return o[k]; return null; };
const texteDe = o => [o.texte, o.contenu, o.extrait].find(z => typeof z === 'string' && z !== '');
const idMorceau = o => (isObj(o) && typeof texteDe(o) === 'string' ? (o.id || o.ref_id || null) : null);
// morceaux consécutifs de même id : comparés aussi raccordés, préfixe de suite retiré ; un morceau de 1 080 caractères peut avoir été coupé au milieu d'un mot : raccord collé en plus
function raccords(tableau, ajouter) {
  for (let i = 0; i < tableau.length;) {
    const id = idMorceau(tableau[i]);
    let j = i + 1;
    if (id !== null) while (j < tableau.length && idMorceau(tableau[j]) === id) j++;
    if (j - i > 1) {
      let espace = texteDe(tableau[i]), colle = espace, avant = espace, ambigu = false;
      for (let k = i + 1; k < j; k++) {
        const brut = texteDe(tableau[k]), p = prefixeSuite(id), corps = brut.startsWith(p) ? brut.slice(p.length) : brut;
        const coupe = avant.length >= TAILLE_MORCEAU;
        espace += ' ' + corps; colle += (coupe ? '' : ' ') + corps; ambigu = ambigu || coupe; avant = brut;
      }
      const code = CODE_COURT.test(String(id)) ? String(id) : null;
      ajouter(espace, code); if (ambigu) ajouter(colle, code);
    }
    i = j;
  }
}
function lireContenus(resultats) {
  const contenus = [], passages = [];
  let non_restituables = 0;
  for (const r of resultats) {
    if (!isObj(r)) continue;
    const c = isObj(r.cc2) ? r.cc2 : {};
    if (r.competence === 'eos' && isObj(r.cc2)) {   // même liste que « Préparer la rédaction (base) »
      const l = Array.isArray((c.resultat || {}).passages) ? c.resultat.passages : liste(c.explications);
      for (const p of l) passages.push({ id: (p || {}).id || (p || {}).ref_id || null, source: (p || {}).source || (p || {}).type || null });
    }
    if (restituable(r)) continue;
    const avant = contenus.length;
    const ajouter = (texte, id) => contenus.push({ mots: mots(texte), id });
    const visiter = (v, id) => {
      if (typeof v === 'string') { ajouter(v, id); return; }
      if (Array.isArray(v)) { raccords(v, ajouter); for (const e of v) visiter(e, id); return; }
      if (isObj(v)) { const ici = idDe(v) || id; for (const k of Object.keys(v)) visiter(v[k], ici); }
    };
    for (const k of ['resultat', 'explications', 'prescriptions']) visiter(c[k], null);
    if (contenus.length > avant) non_restituables++;
  }
  return { contenus, passages, non_restituables };
}
// passages transmis au modèle (passages_meta) que le contrôle ne retrouve pas (§3, échec fermé)
function passagesRetrouves(meta, passages) {
  if (meta === null || meta === undefined) return true;
  if (!Array.isArray(meta)) return false;
  const cle = p => JSON.stringify([p.id ?? null, p.source ?? null]), reste = new Map();
  for (const p of passages) reste.set(cle(p), (reste.get(cle(p)) || 0) + 1);
  for (const m of meta) { if (!isObj(m)) return false; const n = reste.get(cle(m)) || 0; if (!n) return false; reste.set(cle(m), n - 1); }
  return true;
}

// ---- comparaison (§2.3) ----
function fenetres(messages) {
  const s = new Set();
  for (const m of messages) { if (typeof m !== 'string') continue; const t = mots(m); for (let i = 0; i + SEUIL <= t.length; i++) s.add(t.slice(i, i + SEUIL).join(' ')); }
  return s;
}
function comparateur(contenus, joueur) {
  const positions = new Map(), idEn = [];
  let p = 0;
  for (const c of contenus) { for (const m of c.mots) { let l = positions.get(m); if (!l) positions.set(m, l = []); l.push(p); idEn[p] = c.id; p++; } p++; }   // p++ : aucune suite à cheval sur deux contenus
  const stats = { suite_max: 0, courtes: new Set(), au_seuil: new Set(), codes: new Set() };
  // rend vrai si la chaîne porte une fenêtre de SEUIL mots d'un contenu, non dite en entier par le joueur
  const detecte = chaine => {
    const t = mots(chaine), long = [], fautif = [];
    let prec = new Map();
    for (let i = 0; i < t.length; i++) {
      const cour = new Map(), cles = positions.get(t[i]) || [];
      let max = 0, fen = null;
      for (const q of cles) {
        const n = (prec.get(q - 1) || 0) + 1; cour.set(q, n); if (n > max) max = n;
        if (n >= SEUIL) { if (fen === null) fen = joueur.has(t.slice(i - SEUIL + 1, i + 1).join(' ')) ? false : true; if (fen && idEn[q]) stats.codes.add(idEn[q]); }
      }
      long[i] = max; fautif[i] = fen === true; prec = cour;
    }
    for (let i = 0; i < t.length; i++) {
      const n = long[i];
      if (!n || long[i + 1] === n + 1) continue;   // fin de suite maximale
      if (n > stats.suite_max) stats.suite_max = n;
      const cle = t.slice(i - n + 1, i + 1).join(' ');   // gardée en mémoire seulement : une même suite présente dans plusieurs sorties compte une fois
      if (n === 6 || n === 7) stats.courtes.add(cle);
      if (n >= SEUIL) for (let k = i - n + SEUIL; k <= i; k++) if (fautif[k]) { stats.au_seuil.add(cle); break; }
    }
    return fautif.includes(true);
  };
  return { detecte, stats };
}

// ---- delta (§2.4, §3) ----
const exerciceServi = e => isObj(e) && ((e.op === 'fait' && /^eos_exercice_/.test(String(e.cle))) || (e.op === 'repondre' && typeof e.valeur === 'string' && e.valeur.startsWith('exercice servi : ')));
const recue = e => !(isObj(e) && OPS_NON_RECUES.includes(e.op)) && !exerciceServi(e);
const remplacer = (v, fautive) => (typeof v === 'string' ? (fautive(v) ? LIBELLE_FIXE : v) : (Array.isArray(v) ? v.map(z => remplacer(z, fautive)) : (isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, z]) => [k, remplacer(z, fautive)])) : v)));
// rend { entree (null = retirée), touchee }
function traiterEntree(e, detecte) {
  const fautives = new Set(); let cle = false;
  parcourir(e, s => { if (detecte(s)) fautives.add(s); }, false);
  const cles = v => { if (Array.isArray(v)) v.forEach(cles); else if (isObj(v)) for (const k of Object.keys(v)) { if (detecte(k)) cle = true; cles(v[k]); } };
  cles(e);
  if (!fautives.size && !cle) return { entree: e, touchee: false };
  const diagnostic = isObj(e) && e.op === 'question' && e.cle === 'eos_diagnostic';
  if (cle || !(diagnostic || exerciceServi(e))) return { entree: null, touchee: true };
  const ids = [...CLES_IDENTIFIANT.map(k => e[k]), isObj(e.valeur) ? e.valeur.id : undefined];
  if (ids.some(z => typeof z === 'string' && fautives.has(z))) return { entree: null, touchee: true };
  return { entree: remplacer(e, s => fautives.has(s)), touchee: true };
}

// ---- sorties ----
const reponseRepli = () => ({ type: 'sans_reponse', reponse: PHRASE_REPLI, choix: [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [] });
function composer(sortie, trace, delta, repli) {
  const s = isObj(sortie) ? sortie : {}, j = isObj(s.journal) ? s.journal : {};
  const motifs = [...liste(j.motifs), ...(trace.action === 'aucune' ? [] : ['recopie:' + trace.action])];
  const journal = trace.action === 'aucune' ? s.journal : { ...j, motifs, ...(repli ? { ui_type: 'sans_reponse' } : {}) };
  return { ...s, ...(repli ? { statut: 'echec', reponse_fanzone: reponseRepli() } : {}), ...(delta !== undefined ? { delta } : {}), journal, traces: { ...(isObj(s.traces) ? s.traces : {}), recopie: trace } };
}
const tracer = o => ({ version: VERSION_RECOPIE, seuil: SEUIL, resultats_non_restituables: o.non_restituables || 0, contenus_compares: o.contenus || 0,
  suite_max: o.stats ? o.stats.suite_max : 0, suites_6_7: o.stats ? o.stats.courtes.size : 0, suites_au_seuil: o.stats ? o.stats.au_seuil.size : 0,
  sorties: o.sorties || [], codes: o.stats ? [...o.stats.codes].sort().slice(0, 20) : [], entrees_delta_traitees: o.entrees || 0, action: o.action, motif: o.motif || null });

// Repli technique : sans contenus fiables, ne reste dans « delta » qu'une entrée reçue par le joueur dont aucune chaîne ne peut porter SEUIL mots (hors ses propres messages).
function repliTechnique(entree, motif, comptes) {
  let delta = [];
  try {
    const joueur = fenetres(liste(entree.messages_joueur));
    const sure = s => { const t = mots(s); for (let i = 0; i + SEUIL <= t.length; i++) if (!joueur.has(t.slice(i, i + SEUIL).join(' '))) return false; return true; };
    delta = liste(entree.sortie.delta).filter(e => { if (!isObj(e) || !recue(e)) return false; let ok = true; parcourir(e, s => { if (!sure(s)) ok = false; }, true); return ok; });
  } catch (e) { delta = []; }
  const trace = tracer({ ...(comptes || {}), action: 'repli_technique', motif });
  let sortie;
  try { sortie = composer(entree.sortie, trace, delta, true); }
  catch (e) { sortie = { v: 1, statut: 'echec', reponse_fanzone: reponseRepli(), delta: [], journal: { motifs: ['recopie:repli_technique'], ui_type: 'sans_reponse' }, traces: { recopie: trace } }; }
  return { decision: 'repli_technique', change: true, sortie, trace };
}

function appliquer(entree) {
  const sortie = entree.sortie;
  const lus = lireContenus([...liste(entree.resultats_initial), ...liste(entree.resultats_complement)]);
  const comptes = { non_restituables: lus.non_restituables, contenus: lus.contenus.length };
  if (!passagesRetrouves(entree.passages_meta, lus.passages)) return repliTechnique(entree, 'contenu_introuvable', comptes);
  if (!lus.non_restituables) return { decision: 'sans_objet', change: false, sortie, trace: null };
  const { detecte, stats } = comparateur(lus.contenus, fenetres(liste(entree.messages_joueur)));
  const touchees = new Set();
  const controler1 = (v, nom) => parcourir(v, s => { if (detecte(s)) touchees.add(nom); }, true);
  const fz = isObj(sortie.reponse_fanzone) ? sortie.reponse_fanzone : {};
  if (sortie.reponse_fanzone !== undefined && !isObj(sortie.reponse_fanzone)) controler1(sortie.reponse_fanzone, 'autre');
  for (const k of Object.keys(fz)) {
    const nom = ['reponse', 'texte', 'message', 'blocs'].includes(k) ? 'reponse' : (['choix', 'sujet_compris'].includes(k) ? 'choix' : 'autre');
    if (detecte(k)) touchees.add('autre');
    controler1(fz[k], nom);
  }
  // réponse brute du même appel (une conversion d'unités peut couper une suite dans la réponse servie)
  if (typeof entree.reponse_brute === 'string' && detecte(entree.reponse_brute)) touchees.add('reponse');
  const repli = touchees.size > 0;
  if (sortie.delta !== undefined && sortie.delta !== null && !Array.isArray(sortie.delta)) throw new Error('delta non conforme');
  let entrees = 0;
  const traitees = [];
  for (const e of liste(sortie.delta)) {
    const r = traiterEntree(e, detecte);
    if (r.touchee) entrees++;
    if (r.entree !== null && (!repli || recue(e))) traitees.push(r.entree);
  }
  if (entrees) touchees.add('delta');
  const action = repli ? 'repli' : (entrees ? 'delta_traite' : 'aucune');
  const trace = tracer({ ...comptes, stats, action, entrees, sorties: ['reponse', 'choix', 'delta', 'autre'].filter(z => touchees.has(z)) });
  return { decision: action, change: true, sortie: composer(sortie, trace, repli || entrees ? traitees : undefined, repli), trace };
}

function controler(entree) {
  try { return appliquer(entree); } catch (e) { return repliTechnique(entree || {}, 'exception'); }
}

module.exports = { VERSION_RECOPIE, SEUIL, PHRASE_REPLI, LIBELLE_FIXE, TAILLE_MORCEAU, prefixeSuite, mots, restituable, lireContenus, controler };

__mods["./recopie_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — raccordement des compétences (RAC-D) : preparation/RACCORD/RAC-A1_contrat.md §5 à §7 et RAC-A1b_complement.md §0 à §5 (le complément prévaut).
// RAC-D5b : RAC-A1d.md §3 (restitution_gabarit) et §5 (E-9 à E-11), RAC-A1c.md §1 (boutons_calendrier). Libellés des phrases fixes : Product Owner (D-420).
// Module PUR, CommonJS, sans dépendance, sans horloge, sans réseau, sans lecture d'environnement. Ne modifie jamais ses entrées. Aucun appel de modèle.
// Constantes de code à liste fermée 'desactive' | 'actif', LIVRÉES 'desactive'. Constante absente ou inconnue : entrée rendue inchangée.
// Exception : entrée rendue inchangée, SAUF la garde du §5, la préparation du contexte et restitution_gabarit allumée, qui échouent fermées (repli).
// Les règles §1 à §4, boutons_calendrier et restitution_gabarit n'agissent que sur v04.v = 2 sans erreur de drapeau (contrôlé par les nœuds appelants). La garde du §5 n'a ni constante ni drapeau et échoue fermée.
// Les lignes citées « CS l. N » sont celles du nœud gelé « Comprendre et sélectionner (base) ».
'use strict';
const VERSION_RACCORD = 'nils.v04.raccord@1';
const PLURIEL_CALENDRIER = 'desactive';
const RELANCE_CALENDRIER = 'desactive';
const MERITE_SOI = 'desactive';
const MERITE_REPLI = 'desactive';
const RESTITUTION_GABARIT = 'desactive';   // RAC-A1d §3 ; merite_soi n'agit que si elle est « actif »
const BOUTONS_CALENDRIER = 'desactive';    // RAC-A1c §1
const MODES = Object.freeze({ pluriel_calendrier: PLURIEL_CALENDRIER, relance_calendrier: RELANCE_CALENDRIER, merite_soi: MERITE_SOI, merite_repli: MERITE_REPLI, restitution_gabarit: RESTITUTION_GABARIT, boutons_calendrier: BOUTONS_CALENDRIER });
const actif = (modes, k) => !!modes && modes[k] === 'actif';

// phrases fixes : libellés du Product Owner, au mot près (D-420)
const PHRASE_MERITE = 'Je n\'ai pas encore accès à tes données du Mérite.';
const PHRASE_CALENDRIER = 'Je ne peux pas consulter le calendrier pour le moment.';
const PHRASE_NOMBRE = 'Je préfère ne pas te donner de chiffres que je ne peux pas vérifier.';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liste = v => (Array.isArray(v) ? v : []);

// ---- recopies à l'identique de CS ----
// CS l. 9 : normalisation du message.
const normaliser = msg => ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 38, 87, 96, 214.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
const RE_TECHNIQUE = / (slice|hook|fade|draw|drive|driver|fer|fers|hybride|bois|swing|trajectoire|grip|posture|contact|tete de club|chemin|face) /;
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
const SUJET_EXPLICITE_A = /^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/, SUJET_EXPLICITE_B = / (autre question|autre sujet) /;

// CS l. 195-203 et l. 209-221 : registre, thème, sujet, demande simple, sur les appels APRÈS ajout.
function recalculer(x, n, appels) {
  const lc = x.lecture_code, L = isObj(lc.L) ? lc.L : {}, S = isObj(x.session) ? x.session : {}, msg = x.message;
  const t = re => re.test(n);
  const sect = lc.secteur || null, technique = t(RE_TECHNIQUE), besoinsData = t(RE_BESOINS_DATA), mObj = n.match(RE_OBJ);
  const estSuite = L.incomprehension || L.synthese || L.cloture;
  let registre = 'conseil';
  if (L.incomprehension) registre = 'reformulation';
  else if (L.synthese || L.court || L.cloture) registre = 'bref';
  else if (L.emotion || L.joie || (L.mental && !appels.length)) registre = 'discussion';
  else if (L.detail) registre = 'explication';
  else if (appels.some(a => a.competence === 'data') && !appels.some(a => a.competence === 'eos')) registre = 'analyse';
  else if (L.programme || L.dispos) registre = 'proposition';
  else if (appels.length === 1 && appels[0].competence === 'calendrier') registre = 'bref';
  else if (!appels.length && !sect && !technique) registre = 'discussion';
  const themeDe = () => appels.length ? appels.map(a => a.competence).sort().join('+') : (L.mental ? 'mental' : L.regles ? 'regles' : L.merite ? 'merite' : (L.joie || L.emotion) ? 'partage' : null);
  const theme = estSuite ? null : themeDe();
  const sujetCourant = S.sujet && S.sujet.id != null ? S.sujet : null;
  let sujetId = sujetCourant ? sujetCourant.id : null;
  const nouveauSujetExplicite = t(SUJET_EXPLICITE_A) || t(SUJET_EXPLICITE_B);
  const continuite = (sujetCourant && theme && (String(sujetCourant.theme || '').split('+').some(z => theme.includes(z)) || theme.split('+').some(z => String(sujetCourant.theme || '').includes(z))));
  const ops = [];
  if (theme && (!sujetCourant || nouveauSujetExplicite || (!continuite && theme !== 'partage'))) {
    if (sujetCourant) ops.push({ op: 'fermer_sujet', sujet_id: sujetCourant.id });
    sujetId = (Number(S.dernier_sujet_id || (sujetCourant ? sujetCourant.id : 0)) || 0) + 1;
    ops.push({ op: 'sujet', id: sujetId, theme, libelle: msg.slice(0, 80), cles: [] });
  }
  const demandeSimple = appels.length === 1 && appels[0].competence === 'calendrier' && registre === 'bref' && !besoinsData && !sect && !technique && !mObj && !L.programme && msg.split(/\s+/).length <= 25;
  return { registre, theme, sujetId, ops, demandeSimple };
}
const estSujet = z => isObj(z) && (z.op === 'sujet' || z.op === 'fermer_sujet');
// Les opérations de sujet de la base sont remplacées (jamais cumulées), à leur place.
function remplacerSujet(ops, neuves) {
  const i = ops.findIndex(estSujet);
  if (i < 0) return [...ops, ...neuves];
  return [...ops.slice(0, i).filter(z => !estSujet(z)), ...neuves, ...ops.slice(i).filter(z => !estSujet(z))];
}
function avecAppels(x, n, appels) {
  const r = recalculer(x, n, appels);
  return { ...x, appels, ops_code: remplacerSujet(x.ops_code, r.ops), sujet_id: r.sujetId, lecture_code: { ...x.lecture_code, registre: r.registre, theme: r.theme, demande_simple: r.demandeSimple } };
}

// ---- refus ----
const refusDe = x => [...liste((x.session || {}).decisions), ...liste(x.ops_code).filter(o => isObj(o) && o.op === 'decision')].filter(d => isObj(d) && d.nature === 'refus');
const vise = (d, c) => liste(d.bloque).some(b => b === c || String(b).startsWith(c + '.'));
const refusVise = (x, c) => refusDe(x).some(d => vise(d, c));
const refusCeTour = x => liste(x.lecture_code.refus_ce_tour).length > 0 || liste(x.ops_code).some(o => isObj(o) && o.op === 'decision' && o.nature === 'refus');
const aCompetence = (x, c) => x.appels.some(a => a.competence === c || String(a.capacite || '').startsWith(c + '.'));

// ---- §1 : Calendrier au pluriel ----
const M = '(?:competitions|competes|compets|tournois|epreuves|calendriers|grands prix)';
const MOIS = '(?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)';
const DEPT = '(?:0[1-9]|[1-8][0-9]|9[0-5]|2a|2b|97[1-6])';
const F1 = new RegExp(' (?:quels|quelles) (?:sont )?(?:(?:les|mes|des) )?(?:autres )?(?:(?:prochains|prochaines) )?' + M + ' ');
const F2A = new RegExp(' (?:y a t il|est ce qu il y a|reste (?:t )?il) des ' + M + ' ');
const F2B = new RegExp(' (?:il y a|il reste) des ' + M + ' ');   // avec « ? » seulement
const F3 = new RegExp(' (?:mes|les) (?:prochains|prochaines|futurs|futures) ' + M + ' ');
const F4 = new RegExp(' (?:quand sont|quand ont lieu) (?:mes|les) ' + M + ' ');
const F5 = new RegExp(' (?:liste|donne moi|montre moi|trouve moi|cherche moi|affiche) (?:la liste )?(?:des|les|mes) ' + M + ' ');
// E-9 (RAC-A1d §5) : « M suivi de lieu ou mois » ancrée au début du message normalisé, précédée au plus de « et » puis « les », « des » ou « mes »
const F6A = new RegExp('^ (?:et )?(?:(?:les|des|mes) )?' + M + ' (?:dans le ' + DEPT + '|en ' + MOIS + ') ');
const F6B = new RegExp('^ (?:et )?(?:mes|les) ' + M + ' (?:\\? )? *$');   // la normalisation de CS laisse deux espaces après un « ? » final
const EXCLUS_MOTS = [/ (?:prepar|entrain|travaill|analys)[a-z]*(?= )/, / (?:resultats?|scores?|saison|passees|derniere?s?) /,
  new RegExp(' (?:pas|sans|plus) (?:(?:le|la|les|l|de|des|d|du|un|une|mes) )?' + M + ' '),
  new RegExp(' ' + M + ' de (?:mon|ma) (?:fils|fille|femme|mari|pere|mere|frere|soeur|pote|ami|amie|partenaire|copain|copine|coequipier) ')];
function formePluriel(n, msg) {
  const formes = [['F1', F1.test(n)], ['F2', F2A.test(n) || (msg.includes('?') && F2B.test(n))], ['F3', F3.test(n)], ['F4', F4.test(n)], ['F5', F5.test(n)], ['F6', F6A.test(n) || F6B.test(n)]];
  const f = formes.find(z => z[1]);
  return f ? f[0] : null;
}
const SUIVI_EOS = /^(?:réponse à la question EOS |il redemande l'exercice |suite : exercice )/;
function pluriel(x) {
  const L = x.lecture_code.L || {}, msg = x.message, n = normaliser(msg);
  if (aCompetence(x, 'calendrier') || x.appels.length >= 3 || refusVise(x, 'calendrier')) return null;
  if (L.cloture || L.incomprehension || L.synthese || L.programme || L.emotion || L.regles) return null;
  if (EXCLUS_MOTS.some(re => re.test(n))) return null;
  const forme = formePluriel(n, msg);
  if (!forme) return null;
  const capacite = / (?:prochaine?s?|quand) /.test(n) ? 'calendrier.prochaines_epreuves' : 'calendrier.rechercher';
  const appel = { competence: 'calendrier', capacite, parametres: { message: msg }, justification: 'raccord : demande de compétition au pluriel (' + forme + ')' };
  const i = x.appels.findIndex(a => a.competence === 'eos' && SUIVI_EOS.test(String(a.justification || '')));
  const appels = i >= 0 ? [...x.appels.slice(0, i + 1), appel, ...x.appels.slice(i + 1)] : [appel, ...x.appels];
  return avecAppels(x, n, appels);
}

// ---- §2 et §3 : suite elliptique (Cycle 2 : horizons temporels, filtres jour de semaine, propagation K3-safe du message joueur précédent) ----
// E-10 (RAC-A1d §5) : « au golf (de|d) <1 à 4 mots> », aucun de ces mots n'étant dans la liste exclue
const MOT_GOLF = '(?!(?:et|mais|ou|mon|ma|mes|je|j|tu|comment)(?![a-z0-9]))[a-z0-9]+';
const F_LIEU = '(?:dans le ' + DEPT + '|dans le departement ' + DEPT + '|au (?:golf|gold) (?:de|d) ' + MOT_GOLF + '(?: ' + MOT_GOLF + '){0,3})';
const F_PERIODE_BASE = '(?:en ' + MOIS + '|ce mois ci|le mois prochain|la semaine prochaine|le week end prochain)';
const F_HORIZON = '(?:(?:d ?ici|di ?ci|jusqu a|jusqu au|avant) (?:la )?(?:fin (?:de |du |d )?(?:semaine|mois|annee|' + MOIS + ')|' + MOIS + '|le week end|dimanche|samedi)|(?:en )?fin (?:de semaine|de mois|d annee)|cette semaine|ce week end|cette annee|l annee prochaine|le mois d apres|les prochains jours|les prochaines semaines|les prochains mois)';
const JOURS_SEM = '(?:lundis?|mardis?|mercredis?|jeudis?|vendredis?|samedis?|dimanches?)';
const F_JOUR = '(?:(?:uniquement|seulement|juste|plutot) )?(?:(?:le|les|en|un) )?(?:' + JOURS_SEM + '|week ends?|en semaine)(?: (?:uniquement|seulement|matin|apres midi))?';
const F_PERIODE = '(?:' + F_PERIODE_BASE + '|' + F_HORIZON + '|' + F_JOUR + ')';
const RE_ELLIPSE = new RegExp('^(?:(?:et sinon|et|sinon) )?(?:aussi )?(?:' + F_LIEU + '|' + F_PERIODE + ')(?: (?:' + F_LIEU + '|' + F_PERIODE + '))*(?: \\?)?$');
const RE_PERIODE = new RegExp('(?:^| )' + F_PERIODE + '(?= |$)');
// Cycle 2 (K3-safe) : récupère le seul message joueur précédent (jamais h.reponse / texte_valide / contact / URL) pour ancrer une relance elliptique.
function messagePrecedentCal(x) {
  const h = liste(x.historique);
  for (let i = h.length - 1; i >= 0; i--) {
    const m = h[i] && typeof h[i].message === 'string' ? h[i].message.trim() : '';
    if (!m) continue;
    const nm = normaliser(m).trim();
    if (!RE_ELLIPSE.test(nm) && !RE_BOUTON.test(nm)) return m.slice(0, 300);
  }
  for (let i = h.length - 1; i >= 0; i--) {
    const m = h[i] && typeof h[i].message === 'string' ? h[i].message.trim() : '';
    if (m) return m.slice(0, 300);
  }
  return null;
}
function relance(x) {
  const L = x.lecture_code.L || {}, msg = x.message, n = normaliser(msg), s = n.trim();
  if (x.appels.length) return null;
  if (refusCeTour(x) || refusVise(x, 'calendrier')) return null;
  if (L.cloture || L.incomprehension || L.synthese || L.emotion) return null;
  if (msg.trim().split(/\s+/).length > 12) return null;
  const sujet = (x.session || {}).sujet;
  if (!sujet || sujet.id == null) return null;
  const themes = String(sujet.theme || '').split('+');
  if (!themes.includes('calendrier')) return null;
  if (!RE_ELLIPSE.test(s)) return null;
  if (themes.length > 1 && RE_PERIODE.test(s)) return null;   // sujet combiné : lieu seulement
  return rechercherSujetGarde(x, n, sujet, 'raccord : suite elliptique d\'une demande de calendrier');
}
// un seul « calendrier.rechercher » ; sujet courant GARDÉ : aucune opération « fermer_sujet » ni « sujet »
function rechercherSujetGarde(x, n, sujet, justification) {
  const prev = messagePrecedentCal(x);
  const message = prev ? x.message + '\n(Contexte précédent du joueur : ' + prev + ')' : x.message;
  const appels = [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message }, justification }];
  const r = recalculer(x, n, appels);
  return { ...x, appels, ops_code: x.ops_code.filter(z => !estSujet(z)), sujet_id: sujet.id, lecture_code: { ...x.lecture_code, registre: r.registre, theme: 'calendrier', demande_simple: r.demandeSimple } };
}

// ---- RAC-A1c §1 : boutons du gabarit Calendrier ----
// Liste PROVISOIRE, fermée, message entier : remplacée par les « question » du gabarit après lecture de F1.
const RE_BOUTON = /^(?:les 10 suivantes|par golf|18 trous|autour de moi|comment je m inscris|les departs sont sortis)(?: \?)?$/;
function boutons(x) {
  const L = x.lecture_code.L || {}, n = normaliser(x.message);
  if (x.appels.length) return null;
  if (refusCeTour(x) || refusVise(x, 'calendrier')) return null;
  if (L.cloture || L.incomprehension || L.synthese || L.emotion) return null;
  const sujet = (x.session || {}).sujet;
  if (!sujet || sujet.id == null || sujet.theme !== 'calendrier') return null;
  if (!RE_BOUTON.test(n.trim())) return null;
  return rechercherSujetGarde(x, n, sujet, 'raccord : bouton du calendrier');
}

// ---- RAC-A1 §7 : Mérite, situation du joueur lui-même (voie M-1) ----
// Liste fermée : les deux formes de RAC-A1 §7 et les deux de RAC-A1d §5 (E-11), message entier. Tout élargissement est une décision de contrat.
const RE_MERITE_SOI = /^(?:ou j en suis au merite|mon classement au merite|ou est ce que j en suis au merite|quel est mon classement au merite)(?: \?)?$/;
const formeSoi = msg => typeof msg === 'string' && RE_MERITE_SOI.test(normaliser(msg).trim());
function meriteSoi(x) {
  if (!formeSoi(x.message)) return null;
  const id = x.identite || {};
  if (!(id.data_autorisee === true && id.sceau && id.sceau.est_moi === true)) return null;
  if (aCompetence(x, 'merite') || x.appels.length >= 3 || refusCeTour(x) || refusVise(x, 'merite')) return null;
  const appels = [...x.appels, { competence: 'merite', capacite: 'merite.interroger', parametres: { sujet: 'soi', nature: 'situation' }, justification: 'raccord : sa propre situation au Mérite' }];
  return avecAppels(x, normaliser(x.message), appels);
}

const lisible = x => isObj(x) && x.valide !== false && typeof x.message === 'string' && isObj(x.lecture_code) && !x.lecture_code.erreur && Array.isArray(x.appels) && Array.isArray(x.ops_code);
// Sélection : entrée = sortie de « Comprendre et sélectionner » après la base, ENG-06 et ENG-05. Rien d'allumé : le MÊME objet est rendu.
function selectionner(x, modes) {
  try {
    if (!lisible(x)) return { json: x, regles: [] };
    let y = x;
    const regles = [];
    for (const [cle, f] of [['pluriel_calendrier', pluriel], ['relance_calendrier', relance], ['boutons_calendrier', boutons], ['merite_soi', meriteSoi]]) {
      if (!actif(modes, cle)) continue;
      if (cle === 'merite_soi' && !actif(modes, 'restitution_gabarit')) continue;   // RAC-A1d §3
      const r = f(y);
      if (r) { y = r; regles.push(cle); }
    }
    if (actif(modes, 'pluriel_calendrier') && aCompetence(y, 'calendrier') && !String((y.lecture_code || {}).theme || '').includes('calendrier')) {
      y = avecAppels(y, normaliser(y.message), y.appels);
    }
    return { json: y, regles };
  } catch (e) { return { json: x, regles: [], erreur: true }; }
}

// ---- Cycle 3 : consommation du signal JEV (jev_q17_alpha@1.14.0), uniquement sous drapeau qualification=true ----
// K3-safe : en mode suite, ne propage jamais h.reponse (seul messagePrecedentCal sur h.message).
function selectionnerJev(x, qualification) {
  try {
    if (!lisible(x)) return { json: x, applique: false };
    if (!isObj(qualification) || qualification.qualifie !== true) return { json: x, applique: false };
    if (qualification.contrat !== 'jev_q17_alpha' || qualification.version !== '1.14.0') return { json: x, applique: false };
    if (aCompetence(x, 'calendrier') || x.appels.length >= 3 || refusCeTour(x) || refusVise(x, 'calendrier')) return { json: x, applique: false };
    const ans = isObj(qualification.answers) ? qualification.answers : null;
    if (!ans) return { json: x, applique: false };
    const noul = isObj(ans.besoin_calendrier) && typeof ans.besoin_calendrier.noul === 'number' ? ans.besoin_calendrier.noul : 0;
    const themeChoice = isObj(ans.theme) ? ans.theme.choice : null;
    const filChoice = isObj(ans.fil) ? ans.fil.choice : null;
    const declenche = noul >= 0.70 || (themeChoice === 'competitions' && filChoice === 'suite' && noul >= 0.50);
    if (!declenche) return { json: x, applique: false };
    const n = normaliser(x.message);
    const estSuite = filChoice === 'suite';
    const prev = estSuite ? messagePrecedentCal(x) : null;
    const message = prev ? x.message + '\n(Contexte précédent du joueur : ' + prev + ')' : x.message;
    const justification = 'jev : jev_q17_alpha@1.14.0 (besoin_calendrier=' + noul.toFixed(2) + (estSuite ? ', suite' : '') + ')';
    const sujet = (x.session || {}).sujet;
    if (estSuite && !x.appels.length && sujet && sujet.id != null && String(sujet.theme || '').split('+').includes('calendrier')) {
      const appels = [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message }, justification }];
      const r = recalculer(x, n, appels);
      return {
        json: { ...x, appels, ops_code: x.ops_code.filter(z => !estSujet(z)), sujet_id: sujet.id, lecture_code: { ...x.lecture_code, registre: r.registre, theme: 'calendrier', demande_simple: r.demandeSimple } },
        applique: true
      };
    }
    const appel = { competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message }, justification };
    const appels = [appel, ...x.appels];
    return { json: avecAppels(x, n, appels), applique: true };
  } catch (e) { return { json: x, applique: false, erreur: true }; }
}

// ---- RAC-A1b §5 : droit de restitution du « texte_valide » (défaut fermé, sans constante ni drapeau) ----
const competenceDe = r => ['calendrier', 'merite'].find(c => r.competence === c || String(r.capacite || '').startsWith(c + '.')) || null;
const porteTexte = r => isObj(r) && !!competenceDe(r) && isObj(r.cc2) && r.cc2.texte_valide !== undefined && r.cc2.texte_valide !== null;
const servable = r => { const s = r.cc2.sources; return Array.isArray(s) && s.length > 0 && s.every(z => isObj(z) && z.restitution_autorisee === true); };
const nonServables = resultats => liste(resultats).filter(r => porteTexte(r) && !servable(r));

// « delta filtré de même » : après un repli, seules restent les opérations écrites par le CODE (message du joueur, étanchéité, oubli de session) ;
// aucune entrée venue de la rédaction ou d'une compétence. C'est plus strict que le filtre de la recopie.
const sansPortee = e => { const { fiche, sujet_id, ...r } = e; return JSON.stringify(Object.keys(r).sort().map(k => [k, r[k]])) + (e.op === 'fermer_sujet' ? '|' + sujet_id : ''); };
function deltaDuCode(delta, ops_code) {
  const code = new Set(liste(ops_code).filter(isObj).map(sansPortee));
  return liste(delta).filter(e => isObj(e) && (code.has(sansPortee(e))
    || (e.op === 'fait' && e.cle === 'fiche_active' && e.source === 'conducteur')
    || (e.op === 'decision' && e.cle === 'oubli_session' && /^oubli:[ct]:[0-9a-z]+$/.test(String(e.id)) && /^information (?:écartée pour cet échange \(oubli demandé\))$/.test(String(e.texte)))));
}
const sansReponse = texte => ({ type: 'sans_reponse', reponse: texte, choix: [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [] });
function repli(sortie, phrase, delta, motif) {
  const s = isObj(sortie) ? sortie : {}, j = isObj(s.journal) ? s.journal : {};
  return { ...s, statut: 'echec', reponse_fanzone: sansReponse(phrase), delta, journal: { ...j, motifs: [...liste(j.motifs), motif], ui_type: 'sans_reponse' } };
}
// ctx : { resultats, ops_code, phrase (phrase de repli de la recopie) }
function garder(sortie, ctx) {
  try {
    if (!nonServables(ctx.resultats).length) return { change: false, sortie };
    return { change: true, sortie: repli(sortie, ctx.phrase, deltaDuCode(sortie.delta, ctx.ops_code), 'raccord:texte_non_servable') };
  } catch (e) {
    let s;
    try { s = repli(sortie, ctx.phrase, [], 'raccord:garde_exception'); }
    catch (e2) { s = { v: 1, statut: 'echec', reponse_fanzone: sansReponse(ctx.phrase), delta: [], journal: { motifs: ['raccord:garde_exception'], ui_type: 'sans_reponse' }, traces: {} }; }
    return { change: true, sortie: s };
  }
}

// ---- RAC-A1d §3 : règle « restitution_gabarit » ----
// recopies à l'identique du nœud gelé « Valider » : normalisation (l. 7) et motif de douleur (l. 324)
const normValider = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
const RE_DOULEUR = / (douleur|douleurs|j ai mal|mal au|mal a la|mal a l|blessure|blesse|tendinite|inflammation|dechirure|claquage|lumbago|sciatique|hernie|entorse|fracture|elongation|vertige|malaise) /;

// ======== RESTITUTION MOT POUR MOT — PROVISOIRE (D-420 : une restitution naturelle viendra) ========
// Seul endroit qui décide de la forme servie pour un contenu de gabarit. Pour la remplacer : changer cette fonction seule.
// Gabarit avec texte servable : « texte_valide.texte » à l'octet, dans l'ordre des appels. Compétence sans aucun texte servable : sa phrase fixe.
const PHRASES_ABSENCE = Object.freeze({ calendrier: PHRASE_CALENDRIER, merite: PHRASE_MERITE });
const texteServable = r => porteTexte(r) && ['ok', 'vide', 'partiel'].includes(r.cc2.statut) && typeof r.cc2.texte_valide.texte === 'string' && r.cc2.texte_valide.texte.trim() !== '' && servable(r);
function restitutionMotPourMot(gabarits) {
  const avecTexte = new Set(gabarits.filter(texteServable).map(competenceDe));
  const textes = [], choix = [];
  let valide = false;
  for (const r of gabarits) {
    const lu = texteServable(r), c = competenceDe(r);
    const t = lu ? r.cc2.texte_valide.texte : (avecTexte.has(c) ? null : PHRASES_ABSENCE[c]);
    if (t === null || textes.includes(t)) continue;   // un même texte, ou une même phrase fixe, n'est dit qu'une fois
    textes.push(t);
    if (lu) { valide = true; choix.push(...liste(r.cc2.texte_valide.choix)); }
  }
  return { textes, choix, valide, texte: textes.join('\n\n') };
}
// ======== fin de la restitution mot pour mot ========

// Nombre autorisé : égalité exacte après normalisation (virgule, signe, « .0 ») ; ni arrondi, ni exemption de petit chiffre ou de verbe de conseil.
const nf = s => String(s).replace(/[+−\-]/g, '').replace(',', '.').replace(/\.0+$/, '');   // recopie de « Contrôle du conducteur » l. 71
const nombresDe = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(nf);
function ajouterValeurs(v, ok) {   // les valeurs seulement, jamais les noms de clés
  if (typeof v === 'string' || typeof v === 'number') { for (const z of nombresDe(v)) ok.add(z); return; }
  if (Array.isArray(v)) { for (const z of v) ajouterValeurs(z, ok); return; }
  if (isObj(v)) for (const z of Object.values(v)) ajouterValeurs(z, ok);
}
// liste de la carte, construite comme « m2.chiffres_citables » (« Contrôle du conducteur » l. 72-76)
function citables(R, ok) {
  for (const z of (R.chiffres_citables || [])) ok.add(nf(z.texte));
  for (const tr of (R.tours || [])) { String(tr.date || '').split('-').forEach(p => ok.add(String(+p))); ok.add(String(tr.nb_trous)); ok.add(String(tr.tour_num)); ((tr.trous || {}).numeros_releves || []).forEach(v => ok.add(String(v))); ok.add(String((tr.trous || {}).releves ?? '')); }
  if (R.index_du_jour && R.index_du_jour.texte) ok.add(nf(R.index_du_jour.texte));
  if (R.qualite && R.qualite.nb_habitudes != null) ok.add(String(R.qualite.nb_habitudes));
}
const estCarte = r => r.capacite === 'data.analyse_carte';
const carteLue = r => estCarte(r) && isObj(r.cc2) && ['ok', 'partiel'].includes(r.cc2.statut);
// message du tour, carte, autres compétences hors gabarit. Ni historique, ni état, ni textes de gabarit.
function nombresAutorises(message, horsGabarit) {
  const ok = new Set(nombresDe(message));
  for (const r of horsGabarit) {
    if (estCarte(r)) { if (carteLue(r) && isObj(r.cc2.resultat)) citables(r.cc2.resultat, ok); }
    else if (isObj(r.cc2)) ajouterValeurs(r.cc2.resultat, ok);
  }
  return ok;
}
const tousAutorises = (texte, ok) => nombresDe(texte).every(z => ok.has(z));
// retire les seules recopies exactes des textes servis ; une espace évite de coller deux nombres voisins
function retirerRecopies(reponse, textes) {
  let s = reponse;
  for (const t of [...textes].sort((a, b) => b.length - a.length)) s = s.split(t).join(' ');
  if (s !== reponse) s = s.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{3,}/g, '\n\n');
  return s.trim();
}
// delta « filtré par deltaDuCode » ; gardé en plus : le fait « derniere_analyse_carte » tel que « Sortie » l'écrit (l. 92), recalculé depuis le résultat
function deltaRestitue(delta, ops_code, resultats) {
  const code = new Set(deltaDuCode(delta, ops_code));
  const attendus = new Set(resultats.filter(r => carteLue(r) && r.cc2.resultat).map(r => { const R = r.cc2.resultat; return JSON.stringify({ date: R.date_analysee || ((R.carte || {}).date) || null, fixture: !!r.cc2.fixture }); }));
  return liste(delta).filter(e => code.has(e) || (isObj(e) && e.op === 'fait' && e.cle === 'derniere_analyse_carte' && attendus.has(JSON.stringify(e.valeur))));
}
const reponseCode = (texte, choix, valide) => ({ ...sansReponse(texte), type: valide ? 'donnees' : 'sans_reponse', choix });
// ctx : { message, L (lecture du code), resultats, ops_code, phrase (phrase de repli de la recopie, pour l'échec fermé) }
// Rendu : { change, sortie, meriteDit }. À n'appeler que si ni la recopie ni la garde n'ont replié.
function restituer(sortie, ctx, modes) {
  if (!actif(modes, 'restitution_gabarit')) return { change: false, sortie };
  try {
    const tous = liste(ctx.resultats).filter(r => isObj(r) && r.competence !== 'memoire');
    const gabarits = tous.filter(r => competenceDe(r));
    const autres = tous.filter(r => !competenceDe(r));
    if (!gabarits.length && !autres.some(carteLue)) return { change: false, sortie };   // autres tours inchangés
    const message = typeof ctx.message === 'string' ? ctx.message : '';
    const fz = isObj(sortie.reponse_fanzone) ? sortie.reponse_fanzone : {};
    const reponse = typeof fz.reponse === 'string' ? fz.reponse : '';
    const j = isObj(sortie.journal) ? sortie.journal : {};
    const rendre = (champs, nouvelle, motif, meriteDit) => ({ change: true, meriteDit, sortie: { ...sortie, ...champs, reponse_fanzone: nouvelle, journal: { ...j, motifs: [...liste(j.motifs), motif], ui_type: nouvelle.type } } });
    const delta = () => deltaRestitue(sortie.delta, ctx.ops_code, tous);
    if (!gabarits.length) {   // T3 : carte lue, sans gabarit
      if (tousAutorises(reponse, nombresAutorises(message, autres))) return { change: false, sortie };
      return rendre({ statut: 'echec', delta: delta() }, sansReponse(PHRASE_NOMBRE), 'raccord:nombre_non_autorise', false);
    }
    const g = restitutionMotPourMot(gabarits);
    const meriteDit = g.textes.includes(PHRASE_MERITE);
    const emotion = !!(ctx.L && ctx.L.emotion) || RE_DOULEUR.test(normValider(message));
    if (!autres.length && !emotion)   // T1 : gabarit seul, rédaction entièrement écartée
      return rendre({ statut: 'ok', delta: delta() }, reponseCode(g.texte, g.choix, g.valide), 'raccord:restitution_gabarit', meriteDit);
    // T2 : textes d'abord, puis le reste de la rédaction
    const reste = retirerRecopies(reponse, g.textes);
    if (!tousAutorises(reste, nombresAutorises(message, autres)))
      return rendre({ delta: delta() }, reponseCode(g.texte + '\n\n' + PHRASE_NOMBRE, g.choix, g.valide), 'raccord:nombre_non_autorise', meriteDit);
    const nouvelle = reste ? { ...fz, reponse: g.texte + '\n\n' + reste, choix: g.choix } : reponseCode(g.texte, g.choix, g.valide);
    return rendre({}, nouvelle, 'raccord:restitution_gabarit', meriteDit);
  } catch (e) {   // échec fermé
    let s;
    try { s = repli(sortie, ctx.phrase, [], 'raccord:restitution_exception'); }
    catch (e2) { s = { v: 1, statut: 'echec', reponse_fanzone: sansReponse(ctx.phrase), delta: [], journal: { motifs: ['raccord:restitution_exception'], ui_type: 'sans_reponse' }, traces: {} }; }
    return { change: true, sortie: s, meriteDit: false };
  }
}

// ---- RAC-A1b §4 : repli « Mérite indisponible » ----
const estMerite = r => isObj(r) && (r.competence === 'merite' || String(r.capacite || '').startsWith('merite.'));
const meriteAbsent = r => !isObj(r.cc2) || !['ok', 'vide', 'partiel'].includes(r.cc2.statut);
const recueApresRepli = e => !(isObj(e) && (e.op === 'question' || e.op === 'conseil' || (e.op === 'fait' && /^eos_exercice_/.test(String(e.cle))) || (e.op === 'repondre' && typeof e.valeur === 'string' && e.valeur.startsWith('exercice servi : '))));
// ctx : { message, resultats, dejaDit (restitution_gabarit a déjà dit la phrase : une seule phrase Mérite par réponse) }
function repliMerite(sortie, ctx, modes) {
  try {
    if (!actif(modes, 'merite_repli') || !formeSoi(ctx.message) || ctx.dejaDit === true) return { change: false, sortie };
    const tous = liste(ctx.resultats).filter(isObj);
    const mer = tous.filter(estMerite);
    if (mer.length && !mer.every(meriteAbsent)) return { change: false, sortie };
    const autres = tous.filter(r => !estMerite(r) && r.competence !== 'memoire');
    const j = isObj(sortie.journal) ? sortie.journal : {}, motifs = [...liste(j.motifs), 'raccord:merite_repli'];
    if (autres.length) {
      const fz = isObj(sortie.reponse_fanzone) ? sortie.reponse_fanzone : {};
      const avant = typeof fz.reponse === 'string' && fz.reponse ? fz.reponse + '\n\n' : '';
      return { change: true, sortie: { ...sortie, reponse_fanzone: { ...fz, reponse: avant + PHRASE_MERITE }, journal: { ...j, motifs } } };
    }
    return { change: true, sortie: { ...sortie, statut: 'ok', reponse_fanzone: sansReponse(PHRASE_MERITE), delta: liste(sortie.delta).filter(recueApresRepli), journal: { ...j, motifs, ui_type: 'sans_reponse' } } };
  } catch (e) { return { change: false, sortie }; }
}

// ---- « Préparer la rédaction » : RAC-A1b §5.2 (sans constante) puis RAC-A1 §7 (texte validé du Mérite, sous merite_soi) ----
const TETE_CAL = 'texte validé du calendrier (informations à reprendre sans les changer) :\n';
const TETE_MERITE = 'texte validé du Mérite (à reprendre sans le changer) :\n';
const FIN = "Réponds uniquement avec l'outil « repondre ».";
const avecContenu = (j, contenu) => ({ ...j, requete_anthropic: { ...j.requete_anthropic, messages: [{ ...j.requete_anthropic.messages[0], content: contenu }, ...j.requete_anthropic.messages.slice(1)] } });
function filtrerContexte(j, resultats) {
  const interdits = nonServables(resultats);
  if (!interdits.length) return j;
  let contenu = j.requete_anthropic.messages[0].content;
  if (typeof contenu !== 'string') throw new Error('contenu de forme inattendue');
  const textes = interdits.map(r => r.cc2.texte_valide.texte).filter(z => typeof z === 'string' && z !== '');
  for (const z of textes) contenu = contenu.split('\n' + TETE_CAL + z).join('').split(z).join('');
  const dossier = JSON.parse(j.dossier_txt);
  const caps = new Set(interdits.map(r => r.capacite));
  dossier.resultats = dossier.resultats.map(r => (caps.has(r.capacite) ? { ...r, texte: null } : r));
  const dossier_txt = JSON.stringify(dossier);
  if (textes.some(z => contenu.includes(z))) throw new Error('texte encore présent');
  return { ...avecContenu(j, contenu), dossier_txt };
}
function ajouterMerite(j, resultats) {
  let contenu = j.requete_anthropic.messages[0].content;
  if (typeof contenu !== 'string') return j;
  let change = false;
  for (const r of liste(resultats)) {
    if (!porteTexte(r) || !estMerite(r) || !servable(r) || typeof r.cc2.texte_valide.texte !== 'string' || !r.cc2.texte_valide.texte) continue;
    const i = contenu.indexOf('[' + r.capacite + '] statut : ');
    if (i < 0) continue;
    const k = contenu.indexOf('\n', i), fin = k < 0 ? contenu.length : k;
    contenu = contenu.slice(0, fin) + '\n' + TETE_MERITE + r.cc2.texte_valide.texte + contenu.slice(fin);
    change = true;
  }
  return change ? avecContenu(j, contenu) : j;
}
// ctx : { resultats, message, v04ok }
function preparer(j, ctx, modes) {
  let y = j;
  try { y = filtrerContexte(j, ctx.resultats); }
  catch (e) {
    // échec fermé : plus aucun résultat de compétence n'est transmis au modèle ni au contrôle
    const contenu = 'MESSAGE DU GOLFEUR : « ' + String(ctx.message || '') + ' »\n\nRÉSULTATS DES COMPÉTENCES DE CE TOUR :\nindisponibles pour ce tour (aucune donnée, aucune date, aucun chiffre à citer)\n\n' + FIN;
    y = { ...j, dossier_txt: '{}', passages_txt: '', passages_meta: [], requete_anthropic: { ...(j.requete_anthropic || {}), messages: [{ role: 'user', content: contenu }] } };
  }
  if (ctx.v04ok && actif(modes, 'merite_soi') && actif(modes, 'restitution_gabarit')) { try { y = ajouterMerite(y, ctx.resultats); } catch (e) { /* entrée inchangée */ } }
  return y;
}

module.exports = { VERSION_RACCORD, MODES, PHRASE_MERITE, PHRASE_CALENDRIER, PHRASE_NOMBRE, normaliser, recalculer, formePluriel, formeSoi, selectionner, selectionnerJev, garder, restituer, repliMerite, preparer, nonServables,
  RECOPIES: { RE_OBJ, RE_TECHNIQUE, RE_BESOINS_DATA, SUJET_EXPLICITE_A, SUJET_EXPLICITE_B },
  RECOPIES_VALIDER: { RE_DOULEUR } };

__mods["./raccord_v04.js"] = module.exports; })();
// ---- fin des modules ----
// NILS — conducteur v0.4.2-r-rac (RECETTE, hors ligne, non chargé) : reprend V04_2R_RC/src/noeuds/n_validation.js et ajoute, APRÈS le contrôle de recopie, la garde du « texte_valide » (RAC-A1b §5.3,
// sans constante ni drapeau), la règle restitution_gabarit (RAC-A1d §3, constante, v04.v = 2 sans erreur de drapeau) puis le repli « Mérite indisponible » (RAC-A1b §4, constante merite_repli, mêmes conditions).
// NILS — conducteur v0.4.2-r-cand — « v0.4 Validation et restitution ». S'intercale entre « Mémoire (delta et mesures) » et « C5 ombre (mesures) ».
// ENG-09 étape 1 : traces redaction (lot R), provenance (lot P), latence (lot L), chacune derrière son drapeau, isolée, en lecture seule des nœuds amont par leur nom ; ordre : …, debrief, redaction, provenance, latence, chiffres.
// Sans extension v04 : sortie = entrée. Avec v04.v = 2 : ajoute traces.v04 (drapeaux, aiguillage recalculé, décisions E8, contrôle R-VR).
// AUCUNE écriture durable : les propositions ne sont jamais copiées dans « delta ». Seule exception, de SESSION : une restriction « ne_pas_mentionner »
// non exécutable durablement est respectée dans la session sous la forme déjà connue du conducteur gelé (décision « oubli_session »), si la cible est une référence du carnet servi.
const items = $input.all();
const essai = f => { try { return f(); } catch (e) { return null; } };
const a = essai(() => $('Appel du conducteur').first().json) || {};
const x = essai(() => $('Comprendre et sélectionner').first().json) || {};
// V2-RECOPIE (CONTRAT_RECOPIE.md §1.1) : contrôle de recopie des contenus non restituables, AVANT tout retour et toute autre trace, sans drapeau.
// La suite du nœud travaille sur les sorties corrigées. Sans contenu non restituable reçu : sortie du contrôle = entrée (même objet).
const controles = items.map(it => {
  const v = essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {};
  const brut = v.bloc_outil && v.bloc_outil.input ? v.bloc_outil.input.reponse : null;
  return __req('./recopie_v04.js').controler({ sortie: it.json, reponse_brute: brut,
    resultats_initial: essai(() => $('Appels (initial)').first().json.resultats), resultats_complement: essai(() => $('Appels (complément)').first().json.resultats),
    passages_meta: essai(() => $('Préparer la rédaction').last().json.passages_meta),
    messages_joueur: [x.message, a.message, ...[x.historique, a.historique].flatMap(h => (Array.isArray(h) ? h.map(z => z && z.message) : []))] });
});
const D = __req('./drapeaux.js').lireDrapeaux(a);
// ---- raccordement : garde puis repli Mérite, sur les sorties issues du contrôle de recopie ----
const RAC = __req('./raccord_v04.js');
const resultats = [...(essai(() => $('Appels (initial)').first().json.resultats) || []), ...(essai(() => $('Appels (complément)').first().json.resultats) || [])];
// RAC-D5b (RAC-A1d §3) : restitution_gabarit APRÈS la recopie et la garde (si l'une a replié, la règle ne fait rien), AVANT le repli Mérite.
const raccordes = controles.map(c => {
  const phrase = __req('./recopie_v04.js').PHRASE_REPLI;
  const g = RAC.garder(c.sortie, { resultats, ops_code: x.ops_code, phrase });
  const v2ok = D.v2 && !D.erreurs.length && x.valide !== false;
  const replie = g.change || c.decision === 'repli' || c.decision === 'repli_technique';
  const rg = v2ok && !replie ? RAC.restituer(g.sortie, { message: x.message, L: (x.lecture_code || {}).L, resultats, ops_code: x.ops_code, phrase }, RAC.MODES) : { change: false, sortie: g.sortie };
  const m = v2ok ? RAC.repliMerite(rg.sortie, { message: x.message, resultats, dejaDit: rg.meriteDit === true }, RAC.MODES) : { change: false, sortie: rg.sortie };
  return { change: c.change || g.change || rg.change || m.change, sortie: m.sortie };
});
if (!D.v2) return raccordes.some(c => c.change) ? raccordes.map(c => ({ json: c.sortie })) : items;
const s = raccordes[0].sortie;
const trace = __req('./aiguillage.js').construireTrace(x, a.v04.qualification, { drapeau_qualification: D.d.qualification });
const CO = D.d.comprehension_v04 ? __req('./comprehension_v04.js') : null;
const ANA = CO ? essai(() => { let b = $('Comprendre et sélectionner (base)').first().json; if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json; return CO.comprendre(b).ana; }) : null;
if (CO) Object.assign(trace, __req('./aiguillage.js').completerAvecFil(trace, ANA && ANA.fil));
const resI = CO ? (essai(() => $('Appels (initial)').first().json.resultats) || []) : [];
const RK9 = ANA ? essai(() => CO.etatRK9(ANA, resI)) : null;
const v04 = { version: 'nils.conducteur@0.4.2-r-cand', drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version }, aiguillage: trace,
  index_memoire: D.d.index_memoire ? { disponible: false, motif: 'lecture_avant_selection_non_disponible_v04' } : null,
  drapeaux_sans_effet: ['conseil_decider', 'eos_ouvert'].filter(k => D.d[k]), ecritures_durables: 0 };
// AV-1 : trace de la garde (clé présente seulement si controle_contexte est allumé). « .last() » : passage courant (le nœud peut s'exécuter deux fois, complément).
if (D.d.controle_contexte) v04.controle = essai(() => $('Préparer la rédaction').last().json.v04_controle) ?? null;
// ENG-06 : trace des corrections de sélection (clé présente seulement si selection_v04 est allumé). Recalculée, de façon déterministe, sur la sortie de « (base) » : aucun texte de message, aucun nom de jour, aucune valeur, aucun identifiant de question.
if (D.d.selection_v04) v04.selection = essai(() => { const SV = __req('./selection_v04.js'); return { version: SV.VERSION_SELECTION, corrections: SV.corrigerSelection($('Comprendre et sélectionner (base)').first().json).corrections }; }) ?? null;
let delta = s.delta;
if (D.d.propositions_memoire) {
  const v = essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {};
  const outil = v.bloc_outil && v.bloc_outil.input && typeof v.bloc_outil.input === 'object' ? v.bloc_outil.input : null;
  const mt = essai(() => $('Préparer').first().json.memoire_tour) || {};
  const refs = mt.refs || {};
  const idt = x.identite || {};
  const portee = idt.sceau && idt.sceau.joueur_id ? 'fiche' : 'compte';
  const ctx = { message: x.message || a.message || '', mode: 'reel', portee_du_tour: portee,
    portees: { lecture: [portee], ecriture: idt.data_autorisee ? [portee] : [] },
    engagements: Object.keys(refs).map(r => ({ ref: r, portee, statut: 'actif' })),   // statut non fourni par la lecture v0.3.2 : « actif » par défaut (limite L-5)
    en_attente: [], restrictions: [], autres_titulaires: [] };
  const val = __req('./validation_propositions.js').valider(outil ? outil.propositions_memoire : [], ctx);
  // V2-RECOPIE : texte SERVI seulement (sorties corrigées). Aucun repli sur la réponse brute du modèle, même si le texte servi est vide : elle ne redevient jamais une sortie.
  const texte = (() => { const fz = s.reponse_fanzone || {}; return [fz.texte, fz.message, fz.reponse, ...(Array.isArray(fz.blocs) ? fz.blocs.map(b => b && b.texte) : [])].filter(z => typeof z === 'string').join('\n'); })();
  const rvr = __req('./restitution.js').controler(texte, val.decisions, []);
  // respect en session des restrictions non exécutables durablement
  delta = Array.isArray(s.delta) ? [...s.delta] : [];
  let respectees = 0;
  for (const d of val.decisions) if (d.decision === 'non_executable' && d.respect_session && d.ref && Object.prototype.hasOwnProperty.call(refs, d.ref)) {
    const id = refs[d.ref]; if (delta.some(z => z && z.id === id)) continue;
    const z = { op: 'decision', id, nature: 'refus', cle: 'oubli_session', bloque: [], texte: 'information à ne plus évoquer dans cet échange (demande du joueur)' };
    if (idt.sceau && idt.sceau.joueur_id && idt.data_autorisee) z.fiche = idt.sceau.joueur_id;
    delta.push(z); respectees++;
  }
  v04.propositions = { emises: val.emises, tronquees: val.tronquees, comptes: val.comptes, decisions: val.decisions.map(d => ({ rang_op: d.rang_op, nature: d.nature, decision: d.decision, motif: d.motif, portee: d.portee || null, plafond: d.plafond || null })), version: val.version };
  v04.restitution = rvr; v04.restrictions_respectees_en_session = respectees;
  if (D.d.conserver_texte_synthetique && x.banc === true && idt.compte === 'a5a5a5a5-0000-4000-8000-00000000000a') v04.texte_synthetique = texte.slice(0, 4000);
}
if (CO) v04.comprehension = (() => { try {
  if (!ANA) throw new Error('analyse indisponible');
  const res = [...resI, ...(essai(() => $('Appels (complément)').first().json.resultats) || [])];
  const PV = __req('./provenance_v04.js');
  const op = s.statut === 'ok' ? CO.operationFil(ANA, (s.reponse_fanzone || {}).sujet_compris, x.session, s.tour_id ?? x.tour_id) : null;
  const idt = x.identite || {};
  if (op && idt.sceau && idt.sceau.joueur_id && idt.data_autorisee) op.fiche = idt.sceau.joueur_id;
  if (Array.isArray(delta)) delta = delta.filter(z => !(z && (z.op === 'fait' || z.op === 'corriger') && z.cle === 'fil_technique'));
  if (op) delta = [...(Array.isArray(delta) ? delta : []), op];
  return CO.tracer(ANA, { intention: trace.intention, domaine: trace.domaine, couverture_eos: PV.couvertureDe(PV.lireEos(res), ANA.hors_eos), fil_ecrit: !!op, rk9: RK9, rk7: CO.dejaRepondue(ANA, res) });
} catch (e) { return { version: 'nils.v04.comprehension@3', erreur: 'trace_indisponible' }; } })();
// ENG-05 partie A : trace de la décision « debrief » (clé présente seulement si debrief_v04 est allumé ; avant « chiffres », qui reste la dernière clé). Recalculée, de façon déterministe, sur la sortie de « (base) », corrigée par ENG-06 si selection_v04 est allumé.
// Aucun texte de message, aucune date, aucune valeur, aucun identifiant. Toute exception : { version, erreur: 'debrief_indisponible' } (isolée des autres traces).
if (D.d.debrief_v04) v04.debrief = (() => { try { const DB = __req('./debrief_v04.js'); let b = $('Comprendre et sélectionner (base)').first().json;
  if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json;
  if (D.d.comprehension_v04) b = __req('./comprehension_v04.js').comprendre(b).json;
  return DB.selectionnerDebrief(b, { mode: DB.DEBRIEF_APPEL, auj: DB.aujDepuis(b.t0) }).trace; }
  catch (e) { return { version: 'nils.v04.debrief@1', erreur: 'debrief_indisponible' }; } })();
// ENG-09 lot R : trace de la forme de la réponse (clé présente seulement si redaction_v04 est allumé). Signaler, ne pas reprendre : aucune reprise, aucun effet sur la réponse. Aucun texte de joueur dans la trace (comptes seulement).
// ENG-09 lots R, P, L : les trois traces sont indépendantes ; chacune isole sa propre exception : { version, erreur: 'trace_indisponible' }.
const ctlF = D.d.redaction_v04 || D.d.savoir_modele_v04 ? (essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {}) : {};
const outilF = ctlF.bloc_outil && ctlF.bloc_outil.input && typeof ctlF.bloc_outil.input === 'object' ? ctlF.bloc_outil.input : null;
if (D.d.redaction_v04) v04.redaction = (() => { try { const RD = __req('./redaction_v04.js'); const bt = essai(() => $('Requête OpenAI (rédaction)').last().json.bloc_tour);
  return RD.tracerRedaction({ texte: __req('./chiffres_v04.js').composerTexteServi(s.reponse_fanzone), forme: outilF ? outilF.forme : null, bloc: bt && bt.ajoute === true ? bt : null }); }
  catch (e) { return { version: 'nils.v04.redaction@1', erreur: 'trace_indisponible' }; } })();
// ENG-09 lot P : provenance déclarée par le modèle, couverture EOS et cohérence calculées par le code (clé présente seulement si savoir_modele_v04 est allumé).
if (D.d.savoir_modele_v04) v04.provenance = (() => { try { const PV = __req('./provenance_v04.js');
  return PV.tracerProvenance({ declaree: outilF ? outilF.provenance : null, resultats: [...(essai(() => $('Appels (initial)').first().json.resultats) || []), ...(essai(() => $('Appels (complément)').first().json.resultats) || [])],
    passages_utilises: outilF ? outilF.passages_utilises : [], question_diagnostic: essai(() => $('Préparer la rédaction').last().json.question_eos_permise) === true, secteur_hors_eos: ANA ? ANA.hors_eos : null, retenus: RK9 && RK9.appliquee ? [RK9.rang] : [] }); }
  catch (e) { return { version: 'nils.v04.provenance@2', erreur: 'trace_indisponible' }; } })();
// ENG-09 lot L : latence par appel de modèle. Jetons lus dans l'usage BRUT des nœuds HTTP (« Rédaction NILS (OpenAI) », « Reprise (OpenAI) »), exécution par exécution ; durées déjà mesurées par les nœuds gelés (« Complément ? », « Préparer la reprise »).
if (D.d.mesures_latence_v04) v04.latence = (() => { try { const LT = __req('./latence_v04.js');
  const runs = nom => { const out = []; for (let r = 0; r < 6; r++) { let it = null; try { it = $(nom).all(0, r); } catch (e) { it = null; } if (!it || !it.length) break; out.push(it[0].json); } return out; };
  const prep = runs('Préparer la rédaction'), t1 = essai(() => $('Préparer la reprise').first(0, 0).json.t_reprise_debut), h2 = runs('Reprise (OpenAI)');
  const t0 = Number.isFinite(x.t0) ? x.t0 : null, tdeb = prep.length && Number.isFinite(prep[0].t_redaction_debut) ? prep[0].t_redaction_debut : null;
  return LT.tracerLatence({ http_redaction: runs('Rédaction NILS (OpenAI)'), http_reprise: h2, adapte_redaction: runs('Adapter la réponse OpenAI (rédaction)'), adapte_reprise: runs('Adapter la réponse OpenAI (reprise)'),
    requetes_redaction: runs('Requête OpenAI (rédaction)'), requetes_reprise: runs('Requête OpenAI (reprise)'), complements: runs('Complément ?'), duree_reprise_ms: t1 && h2.length ? Date.now() - t1 : null,
    n_historique: essai(() => $('Contexte').first().json.historique.length), n_passages_eos: prep.length ? (Array.isArray(prep[prep.length - 1].passages_meta) ? prep[prep.length - 1].passages_meta.length : null) : null,
    resultats_initial: essai(() => $('Appels (initial)').first().json.resultats) || [], total_ms: s.journal && Number.isFinite(s.journal.duree_ms) ? s.journal.duree_ms : null, avant_redaction_ms: t0 !== null && tdeb !== null ? Math.max(0, tdeb - t0) : null }); }
  catch (e) { return { version: 'nils.v04.latence@1', erreur: 'trace_indisponible' }; } })();
// ENG-08 (M8) : trace des chiffres citables et de leur source (clé présente seulement si chiffres_v04 est allumé, banc seulement ; TOUJOURS la dernière clé de traces.v04).
// Lecture seule des nœuds amont par leur nom ; aucun appel, aucune écriture ; le texte servi, delta et les décisions de « Valider » ne changent pas. Toute exception : { version, erreur: 'trace_indisponible' }, sans effet sur le reste.
// Les traces d'une même passe (selection, debrief, chiffres) sont indépendantes : chacune isole sa propre exception.
if (D.d.chiffres_v04) v04.chiffres = (() => { try { const CH = __req('./chiffres_v04.js'); const fz = s.reponse_fanzone || {};
  const val = essai(() => $('Valider la reprise').first().json) || essai(() => $('Valider').first().json) || {};
  return CH.tracerChiffres({ resultats_initial: essai(() => $('Appels (initial)').first().json.resultats), resultats_complement: essai(() => $('Appels (complément)').first().json.resultats), preparer: essai(() => $('Préparer').first().json),
    session: x.session, message: essai(() => $('Lire la requête').first().json.message), historique: essai(() => $('Contexte').first().json.historique), texte: CH.composerTexteServi(fz), choix: fz.choix, chiffres_utilises: val.chiffres_utilises }); }
  catch (e) { return { version: 'nils.v04.chiffres@1', erreur: 'trace_indisponible' }; } })();
const motifs = [...(((s.journal || {}).motifs) || [])];
if (v04.restitution && !v04.restitution.conforme) motifs.push('v04:restitution_non_conforme');
if (v04.controle && v04.controle.action === 'carnet_retire') motifs.push('v04:controle_contexte:carnet_retire');
if (v04.debrief && v04.debrief.decision === 'debrief' && v04.debrief.emis === false) motifs.push('v04:debrief:non_emis');
if (v04.redaction && v04.redaction.hors_plage === true) motifs.push('v04:redaction:hors_plage');
if (v04.provenance && v04.provenance.coherence === 'eos_sans_passage') motifs.push('v04:provenance:eos_sans_passage');
if (v04.chiffres && v04.chiffres.comptes && v04.chiffres.comptes.n_non_rattaches > 0) motifs.push('v04:chiffres:non_rattache');
return [{ json: { ...s, delta, journal: { ...s.journal, motifs }, traces: { ...s.traces, v04 } } }];
