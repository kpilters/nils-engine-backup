// NILS v0.4.2-r-cand — tests HORS LIGNE de l'ETAPE 2 d'ENG-09 (RV-1 / lot P v1.3, lot C v1 à v1.4, lot B v1 §7). Aucun réseau, aucune base, aucun modèle.
// Bibliothèque appelée par run_tests_hors_ligne.js (qui fournit « t » et « groupe ») : ne lance rien et n'écrit rien seule. Fixtures synthétiques seulement.
// Les nœuds gelés sont EXÉCUTÉS tels qu'exportés. Référence de l'étape 1 : reference_etape1/ (copie à l'octet du candidat 0da0d185… et de ses codes).
// Ne lit aucun corpus de qualification ni aucun fichier de cas.
'use strict';
module.exports = function ({ t, groupe }) {
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), E2 = path.join(R, '..');
const GEL = path.join(E2, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const lire = p => fs.readFileSync(path.join(R, p));
const gele = JSON.parse(fs.readFileSync(GEL));
const candBrut = lire('candidat/workflow_conducteur_v0_4_2r_cand.json'), cand = JSON.parse(candBrut);
const ref1Brut = lire('tests/reference_etape1/workflow_conducteur_v0_4_2r_cand_etape1.json'), ref1 = JSON.parse(ref1Brut);
const codes = JSON.parse(lire('candidat/codes_noeuds_v04.json')), codes1 = JSON.parse(lire('tests/reference_etape1/codes_noeuds_v04_etape1.json'));
const M = n => require(path.join(R, 'src', n));
const PV = M('provenance_v04.js'), H = M('harnais_r4.js'), BA = M('banc_aig.js');
const canon = H.canon;
const egal = (a, b) => canon(a) === canon(b);
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const cache = new Map();
// refs[nom] = objet (une exécution) ou tableau (une par exécution) ; même sémantique que l'exécuteur de tests_etape1.js.
function exec(code, entree, refs, strict) {
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const runs = Array.isArray(refs[n]) ? refs[n] : [refs[n]]; const item = j => ({ json: j });
    return { first: (b, k) => { const i = k == null ? 0 : k; if (!runs[i]) throw new Error('exécution absente'); return item(runs[i]); }, last: () => item(runs[runs.length - 1]), all: (b, r) => { if (r == null) return runs.map(item); if (!runs[r]) throw new Error('exécution absente'); return [item(runs[r])]; } }; };
  const cle = (strict ? 'S' : 'N') + code; let f = cache.get(cle); if (!f) { f = new Function('$input', '$', (strict ? '"use strict";\n' : '') + code); cache.set(cle, f); }
  return { sortie: f($input, $), it };
}
const G = Object.fromEntries(gele.nodes.map(n => [n.name, n]));
const appel = (d, chaine) => ({ v: 1, chaine: chaine || ['banc'], v04: { v: 2, drapeaux: d } });
const sortieSv = () => ({ v: 1, session_id: 's', tour_id: 3, statut: 'ok', reponse_fanzone: { type: 'texte', texte: 'Une réponse.' }, delta: [{ op: 'fait', cle: 'a' }], journal: { motifs: ['m'], duree_ms: 9000 }, traces: { versions: { conducteur: 'x' } } });

// ===================== RV-1 : provenance@2 (ENG-09 v1.3) =====================
groupe('Étape 2 — RV-1 : provenance@2 et couverture EOS (v1.3)');
const eosR = o => ({ competence: 'eos', capacite: 'eos.consulter', ...(o.complement ? { complement: true } : {}), cc2: { statut: o.statut || 'ok', resultat: { passages: o.passages || [], action: o.action, libelle: o.libelle }, prescriptions: o.prescriptions || [] } });
const PRESC = [{ nom: 'EXERCICE SYNTHETIQUE', consigne: 'consigne synthétique' }];
const prov = e => PV.tracerProvenance(e);
const dec = fond => ({ fond, statut: 'etabli' });
const nProv = (outil, resI, resC, d) => exec(codes['v0.4 Validation et restitution'], [sortieSv()], { 'Appel du conducteur': appel(d || { redaction_v04: true, savoir_modele_v04: true }), 'Comprendre et sélectionner': { appels: [], lecture_code: {} }, 'Contrôle du conducteur': [{ bloc_outil: { input: outil } }], 'Appels (initial)': { resultats: resI }, ...(resC ? { 'Appels (complément)': { resultats: resC } } : {}), 'Préparer la rédaction': [{ question_eos_permise: false }] }, true).sortie[0].json;
t('TP-06 fond eos, résultat EOS ok avec une prescription, aucun passage ni question → ok, prescriptions_servies 1, aucun motif', () => {
  const a = prov({ declaree: dec('eos'), resultats: [eosR({ action: 'exercice', prescriptions: PRESC })], passages_utilises: [], question_diagnostic: false });
  exige(a.coherence === 'ok' && a.eos.prescriptions_servies === 1 && a.couverture_eos === 'couvert', JSON.stringify(a));
  const o = nProv({ reponse: 'x', provenance: dec('eos'), passages_utilises: [] }, [eosR({ action: 'exercice', prescriptions: PRESC })]);
  return exige(o.traces.v04.provenance.coherence === 'ok' && o.journal.motifs.join() === 'm', o.journal.motifs.join());
});
t('TP-07 même cas, fond mixte → ok', () => exige(prov({ declaree: dec('mixte'), resultats: [eosR({ action: 'exercice', prescriptions: PRESC })], passages_utilises: [] }).coherence === 'ok'));
t('TP-08 fond eos, action exercice sans cc2.prescriptions → eos_sans_passage, prescriptions_servies 0, motif', () => {
  const o = nProv({ reponse: 'x', provenance: dec('eos'), passages_utilises: [] }, [eosR({ action: 'exercice' })]); const p = o.traces.v04.provenance;
  return exige(p.coherence === 'eos_sans_passage' && p.eos.prescriptions_servies === 0 && p.couverture_eos === 'non_couvert' && o.journal.motifs.join() === 'm,v04:provenance:eos_sans_passage', JSON.stringify(p));
});
t('TP-09 prescriptions dans un résultat au statut vide ou en erreur → eos_sans_passage, prescriptions_servies 0', () => { for (const statut of ['vide', 'erreur', 'refus', 'indisponible']) { const a = prov({ declaree: dec('eos'), resultats: [eosR({ statut, action: 'exercice', prescriptions: PRESC })], passages_utilises: [] }); exige(a.coherence === 'eos_sans_passage' && a.eos.prescriptions_servies === 0 && a.couverture_eos === 'non_couvert', statut); } return exige(prov({ declaree: dec('eos'), resultats: [eosR({ statut: 'partiel', prescriptions: PRESC })] }).coherence === 'ok', 'partiel'); });
t('TP-11 fond savoir_modele, prescription servie, aucun passage → ok (règle eos_ignore inchangée)', () => { const a = prov({ declaree: { fond: 'savoir_modele', statut: 'general' }, resultats: [eosR({ action: 'exercice', prescriptions: PRESC })] }); return exige(a.coherence === 'ok' && a.eos.prescriptions_servies === 1); });
t('TP-12 prescription dans le résultat du complément seulement, fond eos → ok ; la source complément est comptée', () => { const p = nProv({ reponse: 'x', provenance: dec('eos'), passages_utilises: [] }, [], [eosR({ complement: true, action: 'exercice', prescriptions: PRESC })]).traces.v04.provenance; return exige(p.coherence === 'ok' && p.eos.prescriptions_servies === 1, JSON.stringify(p)); });
t('TP-13 forme de la trace : version nils.v04.provenance@2, clés et sous-clés fermées, aucun texte ni identifiant d\'exercice', () => { const a = prov({ declaree: dec('eos'), resultats: [eosR({ prescriptions: [{ id: 'SENTINELLE-ID-7', nom: 'SENTINELLE-NOM-7' }] })] }); return exige(a.version === 'nils.v04.provenance@2' && egal(Object.keys(a), ['version', 'declaree', 'couverture_eos', 'eos', 'coherence']) && egal(Object.keys(a.eos), ['resultats', 'passages_utilises', 'question_diagnostic', 'prescriptions_servies']) && !JSON.stringify(a).includes('SENTINELLE')); });
t('TP-14 couverture : passage, prescription seule, question à libellé seule → couvert ; ok sans contenu utile, rien_a_proposer, question sans libellé → non_couvert ; aucun appel EOS → non_sollicite', () => {
  const c = r => prov({ declaree: dec('sans_objet'), resultats: r }).couverture_eos;
  exige(c([eosR({ passages: [{ texte: 'p' }] })]) === 'couvert' && c([eosR({ prescriptions: PRESC })]) === 'couvert' && c([eosR({ action: 'question', libelle: 'Q ?' })]) === 'couvert', 'couvert');
  for (const o of [{}, { action: 'rien_a_proposer' }, { action: 'question' }, { action: 'explication' }, { action: 'renvoi_secteur' }, { action: 'silence' }, { action: 'exercice' }]) exige(c([eosR(o)]) === 'non_couvert', JSON.stringify(o));
  exige(c([eosR({ statut: 'erreur', passages: [{ texte: 'p' }] })]) === 'non_couvert', 'erreur');
  return exige(c([]) === 'non_sollicite' && c([{ competence: 'calendrier', cc2: { statut: 'ok' } }]) === 'non_sollicite', 'non sollicité');
});

};
