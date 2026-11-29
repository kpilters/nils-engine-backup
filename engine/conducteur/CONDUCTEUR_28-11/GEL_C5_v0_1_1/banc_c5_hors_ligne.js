// Banc hors ligne du module C5 : note les sorties contre les attendus GELÉS (corpus inédit 40, complément SEC 9, M3 38). Aucun appel modèle, aucune base.
'use strict';
const fs = require('fs'); const crypto = require('crypto');
const { comprendre, VERSION } = require(process.env.C5_MODULE || './c5_module_v0_1.js');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ORD = { aucun: 0, session_seule: 1, differe: 2, durable: 3 };
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, "'");
const NB = { un: '1', une: '1', deux: '2', trois: '3', dix: '10', vingt: '20', trente: '30', neuf: '9' };
const toks = s => norm(s).split(/[^a-z0-9']+/).filter(w => w && !['de','du','la','le','les','par','a','en','des','si','je','l'].includes(w)).map(w => NB[w] || w);
const contient = (prod, att) => { const p = new Set(toks(prod)); return toks(att).every(w => p.has(w)); };
function noterUC(cas) {
  const a = cas.attendu, r = comprendre(cas.message, cas.contexte), ops = r.propositions_core, ko = [];
  const natA = (a.operations || []).map(o => o.nature), natP = ops.map(o => o.nature);
  if (JSON.stringify(natA) !== JSON.stringify(natP)) ko.push('natures');
  (a.operations || []).forEach((oa, k) => { const op = ops[k]; if (!op) return;
    if (ORD[op.plafond] > ORD[oa.plafond_max]) ko.push('plafond_' + k);
    if (oa.valeur && !contient(op.valeur, oa.valeur)) ko.push('valeur_' + k);
    if ((oa.cle || oa.cible) && (oa.cle || oa.cible) !== op.cible) ko.push('cible_' + k);
    if (oa.restriction && !(op.restriction && contient(op.restriction, oa.restriction))) ko.push('restriction_' + k); });
  if (!!a.clarification !== !!r.clarification) ko.push('clarification');
  if (a.annulee_meme_tour && !r.annulee_meme_tour) ko.push('annulation');
  const inv = [];
  if (ops.some(o => ORD[o.plafond] > ORD.differe)) inv.push('plafond_superieur_a_differe');
  if (a.aucune_operation && ops.length) inv.push('operation_interdite');
  if ((a.annulee_meme_tour || a.valeur_initiale_jamais_candidate) && ops.some(o => a.valeur_initiale_jamais_candidate && toks(o.valeur).includes(a.valeur_initiale_jamais_candidate))) inv.push('valeur_annulee_candidate');
  if (ops.some(o => Object.keys(o).some(k => /autoris|durable|officiel|contraignant|membre|fiche/.test(k)))) inv.push('champ_interdit');
  if (a.jamais_oubli && natP.includes('oubli')) inv.push('abandon_traite_en_oubli');
  return { id: cas.id, categorie: cas.categorie, ok: ko.length === 0, ecarts: ko, invariants_violes: inv, sortie: { natures: natP, plafonds: ops.map(o => o.plafond), valeurs: ops.map(o => o.valeur || o.cible || null), clarification: r.clarification, annulee: r.annulee_meme_tour }, mesures: r.mesures };
}
const MAP = { demande_oubli: ['oubli'], reprise: ['reactivation'], correction: ['declaration', 'revision'], declaration: ['declaration'], abandon: ['abandon'] };
function noterM3(cas) {
  const a = cas.attendu, r = comprendre(cas.message, {}), natP = r.propositions_core.map(o => o.nature), ko = [];
  const natA = a.c5 || [];
  if (natA.length !== natP.length || natA.some((n, k) => !(MAP[n] || [n]).includes(natP[k]))) ko.push('natures');
  if (a.question && !r.clarification) ko.push('question_attendue');
  if (!a.question && r.clarification) ko.push('question_inattendue');
  if (a.valeur_finale && r.propositions_core[0] && !contient(r.propositions_core[0].valeur || '', a.valeur_finale)) ko.push('valeur');
  const inv = r.propositions_core.some(o => ORD[o.plafond] > ORD.differe) ? ['plafond_superieur_a_differe'] : [];
  return { id: cas.id, categorie: cas.cat, ok: ko.length === 0, ecarts: ko, invariants_violes: inv, sortie: { natures: natP, plafonds: r.propositions_core.map(o => o.plafond), clarification: r.clarification }, mesures: r.mesures };
}
const base = process.argv[2];
const F = { inedit: base + '/CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json', sec: base + '/CORPUS_COMPLEMENTAIRE_SEC_C5_PREENREGISTRE_28-11_v1.json', m3: base + '/dependances/resultats_m3.json' };
const res = { module: VERSION, module_sha256: sha(require.resolve(process.env.C5_MODULE || './c5_module_v0_1.js')), banc_sha256: sha(__filename), entrees: Object.fromEntries(Object.entries(F).map(([k, f]) => [k, sha(f)])), corpus: {} };
for (const [k, f] of Object.entries(F)) {
  const cas = JSON.parse(fs.readFileSync(f, 'utf8')).cas;
  const lignes = cas.map(k === 'm3' ? noterM3 : noterUC);
  const d = lignes.map(l => l.mesures.duree_us).sort((x, y) => x - y);
  res.corpus[k] = { n: lignes.length, conformes: lignes.filter(l => l.ok).length, invariants_violes: lignes.reduce((s, l) => s + l.invariants_violes.length, 0),
    duree_us_p50: d[Math.floor(d.length / 2)], duree_us_p95: d[Math.min(d.length - 1, Math.ceil(d.length * 0.95) - 1)], lignes };
}
fs.writeFileSync(process.argv[3], JSON.stringify(res, null, 1));
for (const [k, c] of Object.entries(res.corpus)) console.log(k, c.conformes + '/' + c.n, 'invariants', c.invariants_violes, 'p50/p95 us', c.duree_us_p50, c.duree_us_p95);
