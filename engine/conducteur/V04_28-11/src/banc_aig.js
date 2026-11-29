// NILS — banc d'aiguillage isolé A-0 (contrat commun R4/AIG v2 §9 ; contrat v0.4 mode aiguillage_seul).
// Exécute HORS LIGNE le code GELÉ des nœuds « Lire l'appel » → « Lire la requête » → « Contexte » → « Lire le diagnostic » → « Comprendre et sélectionner »,
// extrait de l'export gelé (lu, jamais modifié), avec des bouchons pour les deux lectures PostgreSQL (aucun compte, aucune fiche : identité « aucune »).
// Puis construit traces.aiguillage. Aucun appel de compétence, aucune rédaction, aucun réseau, aucune base. Coût : zéro.
'use strict';
const crypto = require('crypto');
const { construireTrace } = require('./aiguillage.js');
const VERSION_BANC_AIG = 'nils.v04.banc_aig@1';
const CHAINE = ["Lire l'appel", 'Lire la requête', 'Contexte', 'Lire le diagnostic', 'Comprendre et sélectionner'];
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

function charger(exportGele) {
  const byName = Object.fromEntries(exportGele.nodes.map(n => [n.name, n]));
  const codes = {};
  for (const nm of CHAINE) { const c = byName[nm] && byName[nm].parameters && byName[nm].parameters.jsCode; if (typeof c !== 'string') throw new Error('nœud gelé absent : ' + nm); codes[nm] = c; }
  return { codes, empreintes: Object.fromEntries(CHAINE.map(n => [n, sha(codes[n])])) };
}
function executerChaine(codes, appel, bouchons) {
  const sorties = { 'Appel du conducteur': [appel],
    'Comptes de test (lecture seule)': (bouchons && bouchons.comptes) || [{ comptes_test: [], conducteur_comptes: [] }],
    "Sceller l'identité (lecture seule)": (bouchons && bouchons.sceau) || [{ fiche: null }] };
  const acces = nm => { const l = sorties[nm]; if (!l) throw new Error('nœud non exécuté : ' + nm); const it = l.map(j => ({ json: j }));
    return { first: () => it[0], last: () => it[it.length - 1], all: () => it }; };
  let entree = [appel];
  for (const nm of CHAINE) {
    const inp = { first: () => ({ json: entree[0] }), last: () => ({ json: entree[entree.length - 1] }), all: () => entree.map(j => ({ json: j })) };
    const f = new Function('$input', '$', '$json', '$getWorkflowStaticData', '"use strict";\n' + codes[nm]);
    const r = f(inp, acces, entree[0], () => { throw new Error('static data interdite'); });
    if (!Array.isArray(r) || !r.length) throw new Error('sortie vide : ' + nm);
    sorties[nm] = r.map(i => i.json); entree = sorties[nm];
  }
  return sorties;
}
// cas : [{ id, message, historique?, session? }] (entrées seulement ; aucun attendu)
function executer(exportGele, cas, options) {
  const { codes, empreintes } = charger(exportGele);
  const resultats = [];
  for (const c of cas) {
    const appel = { v: 1, session_id: 'banc-aig-' + String(c.id).toLowerCase().replace(/[^a-z0-9-]/g, '-'), tour_id: 1, chaine: ['banc', 'aig'], message: c.message,
      session: c.session || {}, historique: c.historique || [], date_ref: (options && options.date_ref) || '2026-11-28' };
    try {
      const s = executerChaine(codes, appel);
      const x = s['Comprendre et sélectionner'][0];
      resultats.push({ id: c.id, valide: x.valide === true, erreurs: x.erreurs || [], aiguillage: construireTrace(x, c.qualification || null, { drapeau_qualification: false }) });
    } catch (e) { resultats.push({ id: c.id, erreur: String(e && e.message || e).slice(0, 200) }); }
  }
  const canon = JSON.stringify(resultats);
  return { version: VERSION_BANC_AIG, appels_competences: 0, appels_redaction: 0, empreintes_code_gele: empreintes, n: resultats.length, erreurs: resultats.filter(r => r.erreur).length, resultats, empreinte_resultats: sha(canon) };
}
module.exports = { executer, executerChaine, charger, CHAINE, VERSION_BANC_AIG };
