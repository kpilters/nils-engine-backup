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
// ENG-09 lot C (v1 §5.1, maillon 2 ; AV-1 v1.3 L-4), drapeau « comprehension_v04 » seulement : « aiguillage@2 ». Si aucune compétence ne fixe le domaine et qu'un fil existe : conseil / technique. Format §9 inchangé. Rend une copie.
const VERSION_AIGUILLAGE_2 = 'nils.v04.aiguillage@2';
function completerAvecFil(trace, fil) {
  const t = { ...trace, version: VERSION_AIGUILLAGE_2 };
  if (fil && t.domaine === 'libre') { t.domaine = 'technique'; t.intention = 'conseil'; }
  return t;
}
module.exports = { construireTrace, codeDe, QUALIFICATIONS_ACCEPTEES, INTENTIONS, DOMAINES, VERSION_AIGUILLAGE };
Object.assign(module.exports, { completerAvecFil, VERSION_AIGUILLAGE_2 });
