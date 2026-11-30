// NILS ENGINE - QUALYS - QUAL-V041. Verification independante de T-1 (V-0 drapeau eteint) et T-11 (non-regression drapeau allume)
// d'ENG-06 v1.1 sur les 187 tours geles (plan P2-a 87 tours + entrees R3 v1.1, banc ouvert, D-067), HORS LIGNE.
// Methode (independante des tests de DEVOS) : la sortie du noeud gele est produite par le code de l'EXPORT GELE (792622d8...) execute par
// banc_aig.executerChaine ; le noeud « Comprendre et selectionner » v0.4 est execute tel qu'il est LIVRE dans le candidat assemble (jsCode du
// noeud, prelude de modules compris), et non a partir des sources. Le diff est calcule ici (comparaison canonique par champ).
// Aucun texte de message n'est ecrit en sortie, sauf --messages (affichage local des seuls tours modifies, pour lecture humaine).
// Usage : node verif_t1_t11_187.js <racine_extraction> [--messages]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const R = path.resolve(process.argv[2]);
const MONTRER = process.argv.includes('--messages');
const E = p => path.join(R, 'engine', 'conducteur', p);
const gelBrut = fs.readFileSync(E('CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json'));
const candBrut = fs.readFileSync(E('V04_1/candidat/workflow_conducteur_v0_4_1_cand.json'));
const r3Brut = fs.readFileSync(E('CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json'));
const p87Brut = fs.readFileSync(E('P2A_28-11/plan_87_tours.json'));
const BA = require(E('V04_28-11/src/banc_aig.js'));
const gele = JSON.parse(gelBrut), cand = JSON.parse(candBrut), r3 = JSON.parse(r3Brut), p87 = JSON.parse(p87Brut);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x);
const SEL = 'Comprendre et sélectionner';
const noeudV04 = cand.nodes.find(n => n.name === SEL);
const noeudBase = cand.nodes.find(n => n.name === SEL + ' (base)');
const corpus = [...p87.map(x => ({ id: x[0], message: x[1] })), ...r3.cas.map(c => ({ id: c.id, message: c.tours[0].message }))];
const codesGel = BA.charger(gele).codes;
const appelDe = c => ({ v: 1, session_id: 'qualys-v0-' + String(c.id).toLowerCase().replace(/[^a-z0-9-]/g, '-'), tour_id: 1, chaine: ['banc', 'v0'], message: c.message, session: {}, historique: [], date_ref: '2026-11-28' });
function executerNoeudV04(entree, appel) {
  const it = [{ json: entree }];
  const $input = { first: () => it[0], last: () => it[0], all: () => it };
  const $ = nom => { if (nom !== 'Appel du conducteur') throw new Error('reference inattendue : ' + nom); const j = { json: appel }; return { first: () => j, last: () => j, all: () => [j] }; };
  const f = new Function('$input', '$', '$json', '$getWorkflowStaticData', '"use strict";\n' + noeudV04.parameters.jsCode);
  const r = f($input, $, entree, () => { throw new Error('static data interdite'); });
  return { r, it };
}
const out = { version: 'nils.qualys.verif_t1_t11@1', empreintes: { export_gele: sha(gelBrut), candidat: sha(candBrut), r3: sha(r3Brut), p87: sha(p87Brut), noeud_v04: sha(noeudV04.parameters.jsCode), noeud_base: sha(noeudBase.parameters.jsCode), noeud_gele_dans_export: sha(codesGel[SEL]) },
  base_identique_au_gel: noeudBase.parameters.jsCode === codesGel[SEL], tours: corpus.length, T1: {}, T11: null };
const VARIANTES = { sans_v04: a => a, v04_v1: a => ({ ...a, v04: { v: 1, drapeaux: { selection_v04: true } } }), v2_vide: a => ({ ...a, v04: { v: 2, drapeaux: {} } }),
  v2_tous_faux: a => ({ ...a, v04: { v: 2, drapeaux: Object.fromEntries(['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04'].map(k => [k, false])) } }),
  selection_faux: a => ({ ...a, v04: { v: 2, drapeaux: { selection_v04: false } } }), drapeau_inconnu_et_selection: a => ({ ...a, v04: { v: 2, drapeaux: { selection_v04: true, inconnu_x: true } } }) };
const sorties = corpus.map(c => { const a = appelDe(c); return { c, a, x: BA.executerChaine(codesGel, a)[SEL][0] }; });
for (const [nv, fv] of Object.entries(VARIANTES)) {
  let identiques = 0, memeReference = 0;
  for (const { a, x } of sorties) { const { r, it } = executerNoeudV04(x, fv(a)); if (r === it) memeReference++; if (r.length === 1 && canon(r[0].json) === canon(x)) identiques++; }
  out.T1[nv] = { identiques, meme_reference: memeReference, sur: sorties.length };
}
// T-11 : drapeau allume
const allume = a => ({ ...a, v04: { v: 2, drapeaux: { selection_v04: true } } });
const T11 = { modifies: [], par_regle: {}, invariants_violes: [], corrections_sans_diff: 0, diff_sans_correction: 0 };
const SV = (() => { const m = { exports: {} }; new Function('module', 'exports', 'require', fs.readFileSync(E('V04_1/src/selection_v04.js'), 'utf8'))(m, m.exports, () => { throw new Error('require interdit'); }); return m.exports; })();
for (const { c, a, x } of sorties) {
  const { r } = executerNoeudV04(x, allume(a));
  const y = r[0].json;
  const cles = [...new Set([...Object.keys(x), ...Object.keys(y)])].filter(k => canon(x[k]) !== canon(y[k]));
  const corr = SV.corrigerSelection(x).corrections;   // trace attendue (comme n_validation), comparee au diff observe
  if (!cles.length) { if (corr.length) T11.corrections_sans_diff++; continue; }
  if (!corr.length) T11.diff_sans_correction++;
  const hors = cles.filter(k => !['appels', 'ops_code'].includes(k));
  if (hors.length) T11.invariants_violes.push({ id: c.id, cles: hors });
  const opsX = (x.ops_code || []).map(canon), opsY = (y.ops_code || []).map(canon);
  const retirees = (x.ops_code || []).filter(o => !opsY.includes(canon(o))), ajoutees = (y.ops_code || []).filter(o => !opsX.includes(canon(o)));
  const autresOps = [...retirees, ...ajoutees].filter(o => !(o.op === 'preference' && ['disponibilites', 'indisponibilites', 'habitudes_entrainement'].includes(o.cle)) && o.op !== 'repondre');
  if (autresOps.length) T11.invariants_violes.push({ id: c.id, ops_hors_regle: autresOps.map(o => o.op + ':' + (o.cle || '')) });
  const regles = corr.map(z => z.regle);
  for (const g of regles) T11.par_regle[g] = (T11.par_regle[g] || 0) + 1;
  T11.modifies.push({ id: c.id, cles, regles, retirees: retirees.map(o => ({ op: o.op, cle: o.cle, valeur: o.valeur })), ajoutees: ajoutees.map(o => ({ op: o.op, cle: o.cle, valeur: o.valeur })),
    appels_changes: canon(x.appels) !== canon(y.appels), ...(MONTRER ? { message_normalise: SV.normaliser(c.message) } : {}) });
}
out.T11 = T11;
// CA-8 : la normalisation recopiee dans selection_v04.js (et livree dans le noeud) est egale a celle du code gele (ligne « const n = ... » de CS),
// sur les 187 messages geles et sur des messages a accents, apostrophes, decimales et ponctuation (fabriques ici).
{
  const ligne = codesGel[SEL].split('\n').find(l => /^const n = ' ' \+ msg\.normalize/.test(l));
  const normGel = new Function('msg', 'return ' + ligne.replace(/^const n = /, '').replace(/;\s*$/, ''));
  const extra = ["J’ai fait 92 à Saint-Cloud, c'est ça ?", 'Index 18,4 → 17.9 !!', 'Où est-ce que je perds des coups ? Hé…', 'ÉTÉ, pas le mardi ; ni le jeudi', "  espaces   multiples\tet tabulation  "];
  const msgs = [...corpus.map(c => c.message), ...extra];
  out.CA8 = { ligne_gelee_trouvee: !!ligne, messages: msgs.length, egalites: msgs.filter(m => normGel(m) === SV.normaliser(m)).length };
}
console.log(JSON.stringify(out, null, 1));
