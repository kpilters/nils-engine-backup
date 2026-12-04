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
// NILS — conducteur v0.4.0-cand — trace d'aiguillage (contrat commun R4/AIG v2 §9, contrat v0.4 E3).
// Construit traces.aiguillage à partir de la sélection CODE (A-0, nœud « Comprendre et sélectionner » inchangé)
// et, si qualifié, du signal JEV (A-1). CORE choisit : le signal n'ajoute que des indices tracés, jamais une autorité.
// Module pur, aucun appel, aucune écriture.
'use strict';
const VERSION_AIGUILLAGE = 'nils.v04.aiguillage@1';
// Liste FERMÉE des versions de qualification JEV acceptées. VIDE tant qu'aucune n'est qualifiée pour l'aiguillage (O-3).
const QUALIFICATIONS_ACCEPTEES = [];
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
module.exports = { construireTrace, codeDe, QUALIFICATIONS_ACCEPTEES, INTENTIONS, DOMAINES, VERSION_AIGUILLAGE };

__mods["./aiguillage.js"] = module.exports; })();
// ---- fin des modules ----
// NILS — conducteur v0.4.2-r-cand (RECETTE, inactif) — « v0.4 Aiguillage » (ENG-05 partie A, écart E-3 d'ENG-08 : les deux libellés de version du mode terminal portent la version du candidat, ici 0.4.2-r-cand, comme « v0.4 Validation et restitution »). S'intercale entre « Comprendre et sélectionner » et « v0.4 Aiguillage seul ? ».
// Sans extension v04 (ou v04.v ≠ 2) : rend ses entrées SANS AUCUNE modification (équivalence V-0).
// Avec v04.v = 2 : ne modifie toujours rien, SAUF deux cas terminaux tracés : drapeaux invalides (appel refusé) ou mode « aiguillage_seul » (banc).
// En voie normale, la trace d'aiguillage n'est PAS injectée dans le flux (les appels de compétences restent identiques) : elle est recalculée,
// de façon déterministe, par « v0.4 Validation et restitution » et rendue dans traces.v04.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2) return items;
if (!D.erreurs.length && !D.d.aiguillage_seul) return items;
const x = items[0].json;
const trace = __req('./aiguillage.js').construireTrace(x, a.v04.qualification, { drapeau_qualification: D.d.qualification });
return [{ json: { v04_terminal: true, v: 1, session_id: x.session_id ?? a.session_id ?? null, tour_id: x.tour_id ?? a.tour_id ?? null, jeton: x.jeton ?? null, version: x.version ?? null,
  statut: D.erreurs.length ? 'appel_invalide' : 'aiguillage_seul', erreurs: D.erreurs.map(e => 'v04:' + e), delta: [],
  journal: { moteur: 'conducteur', methode: D.erreurs.length ? 'refus_drapeaux' : 'aiguillage_seul', motifs: D.erreurs.map(e => 'v04:' + e), versions: { conducteur: 'nils.conducteur@0.4.2-r-cand' } },
  traces: { v04: { version: 'nils.conducteur@0.4.2-r-cand', drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version }, aiguillage: D.erreurs.length ? null : trace,
    appels_competences: 0, appel_redaction: 0, ecritures_durables: 0 } } } }];
