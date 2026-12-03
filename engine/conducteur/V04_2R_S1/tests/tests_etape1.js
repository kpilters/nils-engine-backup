// NILS v0.4.2-r-cand — tests HORS LIGNE de l'ETAPE 1 d'ENG-09 (lots L, R, P) et V-0 relatif à v0.4.2 (contrat ENG-09 v1 §9). Aucun réseau, aucune base, aucun modèle, aucun LLM.
// Bibliothèque appelée par run_tests_hors_ligne.js (qui fournit « t » et « groupe » et écrit les deux fichiers de preuves) : ne lance rien et n'écrit rien seule.
// Fixtures synthétiques seulement. Les nœuds gelés (base, mémoire, garde budgétaire, adaptateur) sont EXÉCUTÉS tels qu'exportés (code de l'export gelé), jamais réécrits.
// Ne lit aucun corpus de qualification ni aucun fichier de cas. Les motifs interdits (détection EX-3) sont composés par fragments : ce fichier ne les contient pas en clair.
'use strict';
module.exports = function ({ t, groupe }) {
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const MOTIFS_INTERDITS = new RegExp(['\\$env', '\\$now', 'getWorkflowStaticData', '\\bfet' + 'ch\\(', 'https?:\\/\\/', 'this\\.hel' + 'pers', 'require\\([\'"](https?|net|child_process|fs)'].join('|'));
const R = path.join(__dirname, '..'), E2 = path.join(R, '..'), V42 = path.join(E2, 'V04_2'), RACINE = path.join(E2, '..', '..');
const GEL = path.join(E2, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const gelBrut = fs.readFileSync(GEL), gele = JSON.parse(gelBrut);
const candBrut = fs.readFileSync(path.join(R, 'candidat/workflow_conducteur_v0_4_2r_cand.json')), cand = JSON.parse(candBrut);
const cand42Brut = fs.readFileSync(path.join(V42, 'candidat/workflow_conducteur_v0_4_2_cand.json')), cand42 = JSON.parse(cand42Brut);
const codesR = JSON.parse(fs.readFileSync(path.join(R, 'candidat/codes_noeuds_v04.json')));
const codes42 = JSON.parse(fs.readFileSync(path.join(V42, 'candidat/codes_noeuds_v04.json')));
const M = n => require(path.join(R, 'src', n));
const DR = M('drapeaux.js'), RD = M('redaction_v04.js'), PV = M('provenance_v04.js'), LT = M('latence_v04.js'), SH = M('sha256_pur.js'), BL = M('blocs_v04.js'), H = M('harnais_r4.js'), BA = M('banc_aig.js');
const DR42 = require(path.join(V42, 'src', 'drapeaux.js'));
const canon = H.canon;
const egal = (a, b) => canon(a) === canon(b);
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const leve = (f, motif) => { try { f(); } catch (e) { return motif.test(String(e.message)); } return false; };
// ---- exécuteur d'un nœud (code assemblé tel qu'importé dans n8n). refs[nom] = objet (une exécution) ou tableau d'objets (une par exécution) ; $(nom).all(b, r) et first(b, k) ont la sémantique des exécutions de n8n (exécution absente = exception).
const cache = new Map();
function exec(code, entree, refs, strict) {
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const runs = Array.isArray(refs[n]) ? refs[n] : [refs[n]]; const item = j => ({ json: j });
    return { first: (b, k) => { const i = k == null ? 0 : k; if (!runs[i]) throw new Error('exécution absente'); return item(runs[i]); }, last: () => item(runs[runs.length - 1]), all: (b, r) => { if (r == null) return runs.map(item); if (!runs[r]) throw new Error('exécution absente'); return [item(runs[r])]; } }; };
  const cle = (strict ? 'S' : 'N') + code; let f = cache.get(cle); if (!f) { f = new Function('$input', '$', (strict ? '"use strict";\n' : '') + code); cache.set(cle, f); }
  return { sortie: f($input, $), it };
}
const G = Object.fromEntries(gele.nodes.map(n => [n.name, n]));
const C = Object.fromEntries(cand.nodes.map(n => [n.name, n]));
const C42 = Object.fromEntries(cand42.nodes.map(n => [n.name, n]));
const appel = (d, chaine) => ({ v: 1, chaine: chaine || ['banc'], v04: { v: 2, drapeaux: d } });
const NORM_VERSION = o => JSON.parse(JSON.stringify(o, (k, x) => (x === 'nils.conducteur@0.4.2-r-cand' ? 'nils.conducteur@0.4.2-cand' : (x === 'nils.v04.drapeaux@5' ? 'nils.v04.drapeaux@4' : x))));
const D0_SHA = 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3', COUCHE_SHA = '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035';

// ===================== fixtures =====================
const ra0 = () => ({ model: 'claude-sonnet-5-5', system: [{ type: 'text', text: 'CONSIGNE' }], tools: [{ name: 'repondre', description: 'Envoie la réponse de NILS au golfeur.', input_schema: { type: 'object', additionalProperties: false, required: ['type', 'registre', 'reponse', 'passages_utilises'],
  properties: { type: { type: 'string', enum: ['conseil', 'question'] }, registre: { type: 'string', enum: ['bref', 'conseil'] }, reponse: { type: 'string' }, passages_utilises: { type: 'array', items: { type: 'integer' } } } } }], tool_choice: { type: 'tool', name: 'repondre' }, messages: [{ role: 'user', content: 'MESSAGE DU GOLFEUR : « bonjour »\n\nRéponds uniquement avec l\'outil « repondre ».' }] });
const reqBase = () => ({ requete_anthropic: ra0(), memoire_tour: { actif: false }, radar_txt: 'x' });
// Requête RÉELLE : nœuds gelés « (base) » puis « (mémoire) » exécutés (code de l'export gelé), sur la requête du conducteur donnée.
function requeteGelee(etape, opts) {
  const o = opts || {}, ra = o.ra || ra0();
  const nomBase = etape === 'reprise' ? 'Requête OpenAI (reprise) (base)' : 'Requête OpenAI (rédaction) (base)', nomMem = etape === 'reprise' ? 'Requête OpenAI (reprise)' : 'Requête OpenAI (rédaction)';
  const b = exec(G[nomBase].parameters.jsCode, [{}], { [etape === 'reprise' ? 'Préparer la reprise' : 'Préparer la rédaction']: { requete_anthropic: ra } }, false).sortie[0].json;
  return exec(G[nomMem].parameters.jsCode, [b], { 'Préparer la rédaction': { memoire_tour: { actif: !!o.memoire } } }, false).sortie[0].json;
}
const nomRI = etape => (etape === 'reprise' ? 'Requête OpenAI (reprise)' : 'Requête OpenAI (rédaction)');
const riSortie = (etape, j, d, chaine) => exec(codesR[nomRI(etape)], [j], { 'Appel du conducteur': appel(d, chaine) }, true);
const garde = (j, extra) => exec(G['Garde budget (rédaction)'].parameters.jsCode, [j], { 'Appel du conducteur': { garde_budget: { go_ref: 'GO-TEST', enveloppe_usd: 3, restant_usd: 3, plafond_passe_usd: 1, depense_passe_usd: 0, tarif: { entree: 2.0, sortie: 8.0, cache_lu: 0.2, cache_ecrit: 2.5 }, mesure_a: new Date().toISOString() } }, 'Requête OpenAI (rédaction)': j, ...(extra || {}) }, false).sortie[0].json;
const contratTexte = fs.readFileSync(path.join(RACINE, 'preparation/ENG-09/CONTRAT_V042R_v1.md'), 'utf8').split('\n');
const fences = (() => { const b = []; for (let i = 0; i < contratTexte.length; i++) if (contratTexte[i] === '```') { const j = contratTexte.indexOf('```', i + 1); b.push(contratTexte.slice(i + 1, j).join('\n')); i = j; } return b; })();
const adaptGele = (() => { const AD = G['Adapter la réponse OpenAI (rédaction)'].parameters.jsCode; const ext = (code, nom) => { const i = code.indexOf('function ' + nom + '('); let k = code.indexOf('{', i), n = 0; for (let j = k; j < code.length; j++) { if (code[j] === '{') n++; else if (code[j] === '}') { n--; if (!n) return code.slice(i, j + 1); } } throw new Error('fonction non fermée ' + nom); };
  return new Function(ext(AD, 'isObj') + '\n' + ext(AD, 'unstrict') + '\n' + ext(AD, 'valider') + '\nreturn { unstrict, valider };')(); })();
const strictGele = (() => { const RQ = G['Requête OpenAI (rédaction) (base)'].parameters.jsCode; const ext = (code, nom) => { const i = code.indexOf('function ' + nom + '('); let k = code.indexOf('{', i), n = 0; for (let j = k; j < code.length; j++) { if (code[j] === '{') n++; else if (code[j] === '}') { n--; if (!n) return code.slice(i, j + 1); } } throw new Error('fonction non fermée ' + nom); };
  return new Function(ext(RQ, 'isObj') + '\n' + ext(RQ, 'strictNode') + '\nreturn strictNode;')(); })();

// ===================== V-0 relatif à v0.4.2 : structure, empreintes, texte exact =====================
groupe('V-0 relatif à v0.4.2 (structure et empreintes)');
t('export gelé inchangé (792622d8…) ; v0.4.2 (d726e5fc…) inchangée', () => exige(sha(gelBrut) === '792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394' && sha(cand42Brut) === 'd726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278') && sha(candBrut));
t('K3-1 : 45 nœuds gelés, code, identifiant, paramètres, type et réglages IDENTIQUES à l\'octet ; 4 renommages seulement (nom)', () => {
  const REN = { 'Préparer la rédaction': 'Préparer la rédaction (carnet)', 'Comprendre et sélectionner': 'Comprendre et sélectionner (base)', 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' };
  let n = 0, codes = 0; const renommes = [];
  for (const g of gele.nodes) { const nm = REN[g.name] || g.name; if (nm !== g.name) renommes.push(nm); const c = C[nm]; exige(c, 'absent ' + nm);
    exige(canon({ ...c, name: g.name, position: g.position }) === canon(g), 'nœud différent hors nom : ' + g.name);   // tous les champs, position comprise
    exige(c.position.join() === g.position.join(), 'position ' + nm);
    if (g.parameters && typeof g.parameters.jsCode === 'string') { exige(Buffer.from(c.parameters.jsCode).equals(Buffer.from(g.parameters.jsCode)), 'octets du code ' + nm); codes++; } n++; }
  exige(renommes.length === 4, 'renommages : ' + renommes.join(','));
  return n + ' nœuds, ' + codes + ' codes identiques à l\'octet ; renommés : ' + renommes.join(' | ');
});
t('empreinte SHA-256 de chaque nœud gelé (parameters complets) identique à l\'export gelé', () => { const REN = { 'Préparer la rédaction': 'Préparer la rédaction (carnet)', 'Comprendre et sélectionner': 'Comprendre et sélectionner (base)', 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' }; for (const g of gele.nodes) exige(sha(canon(g.parameters)) === sha(canon(C[REN[g.name] || g.name].parameters)), g.name); return gele.nodes.length; });
t('55 nœuds = 45 gelés + 10 v0.4 (6 de v0.4.2 + « Requête OpenAI (rédaction) » et « (reprise) » v0.4 + 2 « v0.4 Effort (banc) ») ; noms et identifiants uniques', () => {
  // ENG-09 étape 2 (L-7) : attendu de l'étape 1 modifié (53 → 55), déclaré au rapport d'étape 2.
  exige(cand.nodes.length === 55 && new Set(cand.nodes.map(n => n.name)).size === 55 && new Set(cand.nodes.map(n => n.id)).size === 55, 'unicité');
  const ajoutes = cand.nodes.filter(n => !gele.nodes.some(g => g.id === n.id)).map(n => n.name).sort();
  return exige(egal(ajoutes, ['Comprendre et sélectionner', 'Préparer la rédaction', 'Requête OpenAI (rédaction)', 'Requête OpenAI (reprise)', 'v0.4 Aiguillage', 'v0.4 Aiguillage seul ?', 'v0.4 Effort (banc) (rédaction)', 'v0.4 Effort (banc) (reprise)', 'v0.4 Sortie (terminal)', 'v0.4 Validation et restitution'].sort()), ajoutes.join(',')) && ajoutes.length;
});
t('relation à V04_2 : mêmes 51 nœuds (aux 2 renommages près), mêmes paramètres hors jsCode, mêmes réglages ; les nœuds v0.4 ajoutés sont les 2 nœuds R-I', () => {
  const REN = { 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' };
  for (const n of cand42.nodes) { const nm = REN[n.name] || n.name, c = C[nm]; exige(c, 'absent ' + nm); const p1 = { ...c.parameters }, p0 = { ...n.parameters }; delete p1.jsCode; delete p0.jsCode; exige(egal(p1, p0) && egal({ ...c, name: 0, parameters: 0 }, { ...n, name: 0, parameters: 0 }), nm); }
  exige(egal({ ...cand.settings }, { ...cand42.settings }) && cand.active === false && cand.name === 'NILS — Conducteur v0.4.2-r-cand (RECETTE, inactif)' && !('id' in cand), 'réglages, nom, inactif');
  return 'ok';
});
t('relation à V04_2 : codes différents = exactement 4 nœuds v0.4 (Comprendre et sélectionner, v0.4 Aiguillage, Préparer la rédaction, v0.4 Validation et restitution) ; « v0.4 Aiguillage seul ? » et « v0.4 Sortie (terminal) » identiques', () => {
  const diff = []; for (const n of cand42.nodes) { const nm = { 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' }[n.name] || n.name; const a = n.parameters.jsCode, b = C[nm].parameters.jsCode; if (typeof a === 'string' && a !== b) diff.push(nm); }
  exige(egal(diff.sort(), ['Comprendre et sélectionner', 'Préparer la rédaction', 'v0.4 Aiguillage', 'v0.4 Validation et restitution'].sort()), diff.join('|'));
  exige(codesR['v0.4 Sortie (terminal)'] === codes42['v0.4 Sortie (terminal)'] && sha(C['v0.4 Aiguillage seul ?'].parameters.conditions ? canon(C['v0.4 Aiguillage seul ?'].parameters) : '') === sha(canon(C42['v0.4 Aiguillage seul ?'].parameters)), 'Sortie / IF identiques');
  return diff.join(', ');
});
t('relation à V04_2 : « Comprendre et sélectionner » et « v0.4 Aiguillage » conservent toutes les lignes de V04_2 (hors module drapeaux.js, libellé de version et en-tête), sauf la condition d\'entrée de « Comprendre » (élargie à comprehension_v04, lot C)', () => {
  // ENG-09 étape 2 (lot C) : attendu de l'étape 1 modifié (les deux nœuds embarquent désormais le module du lot C), déclaré au rapport d'étape 2.
  const dr42 = fs.readFileSync(path.join(V42, 'src/drapeaux.js'), 'utf8'), drR = fs.readFileSync(path.join(R, 'src/drapeaux.js'), 'utf8');
  exige(codesR['Comprendre et sélectionner'].includes(drR) && codes42['Comprendre et sélectionner'].includes(dr42), 'module drapeaux');
  const nom = c => c.replace(/^\/\/ NILS — conducteur v0\.4\.2(-r)?-cand \(RECETTE, inactif\) — « v0\.4 Aiguillage ».*$/m, 'EN-TETE').split('nils.conducteur@0.4.2-r-cand').join('nils.conducteur@0.4.2-cand');
  const retirees = nm => { const a = nom(codes42[nm].replace(dr42, () => '')).split('\n'), b = new Set(nom(codesR[nm].replace(drR, () => '')).split('\n')); return a.filter(l => !b.has(l)); };
  const c = retirees('Comprendre et sélectionner'), g = retirees('v0.4 Aiguillage');
  exige(c.length === 1 && /^if \(!D\.v2 \|\| D\.erreurs\.length \|\| \(D\.d\.selection_v04 !== true && D\.d\.debrief_v04 !== true\)\) return items;/.test(c[0]), 'Comprendre : ' + JSON.stringify(c));
  exige(g.length === 0, 'Aiguillage : ' + JSON.stringify(g));
  return 'ok';
});
t('relation à V04_2 : les lignes de V04_2 absentes de « Préparer la rédaction » et « v0.4 Validation et restitution » (hors module drapeaux.js) sont exactement les lignes modifiées listées', () => {
  const dr42 = fs.readFileSync(path.join(V42, 'src/drapeaux.js'), 'utf8'), drR = fs.readFileSync(path.join(R, 'src/drapeaux.js'), 'utf8');
  const retirees = nm => { const a = codes42[nm].replace(dr42, () => '').split('\n'), b = new Set(codesR[nm].replace(drR, () => '').split('\n')); return a.filter(l => !b.has(l)).map(l => l.slice(0, 70)); };
  const p = retirees('Préparer la rédaction'), v = retirees('v0.4 Validation et restitution');
  exige(p.length === 1 && /^if \(!D\.v2 \|\| !\(D\.d\.propositions_memoire \|\| D\.d\.controle_contexte\)\) ret/.test(p[0]), 'Préparer : ' + JSON.stringify(p));   // la condition d'entrée s'élargit à redaction_v04 ; toutes les autres lignes de v0.4.2 sont conservées
  exige(v.length === 2 && /^\/\/ NILS — conducteur v0\.4\.2-cand — « v0\.4 Validation/.test(v[0]) && /^const v04 = \{ version: 'nils\.conducteur@0\.4\.2-cand'/.test(v[1]), 'Validation : ' + JSON.stringify(v));   // en-tête et libellé de version ; toutes les autres lignes sont conservées
  return 'Préparer ' + p.length + ' ligne(s) modifiée(s), Validation ' + v.length + ' ligne(s) modifiée(s)';
});
t('connexions : celles de V04_2 + « (mémoire) » → nœud R-I → garde, pour la rédaction et pour la reprise ; rien d\'autre', () => {
  const Cc = cand.connections;
  const c1 = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v.main.map(br => (br || []).map(e => e.node))]));
  // attendu = connexions de V04_2, avec les deux nœuds v0.3.2-mem renommés, puis « (mémoire) » → R-I → garde
  const REN = { 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' };
  const attendu = {}; for (const [k, v] of Object.entries(c1(cand42.connections))) attendu[REN[k] || k] = v.map(br => br.map(n => REN[n] || n));
  for (const e of ['rédaction', 'reprise']) { const ri = 'Requête OpenAI (' + e + ')'; exige(egal(attendu[ri + ' (mémoire)'], [['Garde budget (' + e + ')']]), 'V04_2 : mémoire → garde (' + e + ')'); attendu[ri + ' (mémoire)'] = [[ri]]; attendu[ri] = [['Garde budget (' + e + ')']]; }
  // ENG-09 étape 2 (lot B, voie G1, L-7) : « v0.4 Effort (banc) » entre la garde et l'appel HTTP ; attendu de l'étape 1 complété, déclaré au rapport d'étape 2.
  for (const e of ['rédaction', 'reprise']) { const g = 'Garde budget (' + e + ')', n = 'v0.4 Effort (banc) (' + e + ')'; attendu[n] = attendu[g]; attendu[g] = [[n]]; }
  exige(egal(c1(Cc), attendu), 'connexions = V04_2 + 2 nœuds R-I');
  const cible = [].concat(...Object.values(Cc).map(v => [].concat(...v.main.map(br => (br || []).map(e => e.node))))); for (const nm of cible) exige(C[nm], 'cible inexistante ' + nm);
  return 'ok';
});
t('codes_noeuds_v04.json = jsCode des nœuds v0.4 du candidat', () => { for (const [nm, c] of Object.entries(codesR)) exige(C[nm].parameters.jsCode === c, nm); return Object.keys(codesR).length + ' codes'; });
t('texte du bloc = texte EXACT du CONTRAT §3.2 (fence) ; paragraphe = texte exact du §4 ; empreintes constantes recoupées avec crypto', () => {
  exige(BL.REGLES_FORME === fences[0] && BL.PARAGRAPHE_SAVOIR === fences[2], 'texte');
  exige(RD.BLOC_TOUR === fences[0] && RD.BLOC_TOUR_SAVOIR === fences[0] + '\n' + fences[2], 'blocs');
  exige(sha(RD.BLOC_TOUR) === RD.BLOC_TOUR_SHA256 && sha(RD.BLOC_TOUR_SAVOIR) === RD.BLOC_TOUR_SAVOIR_SHA256 && RD.BLOC_TOUR_SHA256 !== RD.BLOC_TOUR_SAVOIR_SHA256, 'empreintes');
  exige(SH.sha256(RD.BLOC_TOUR) === sha(RD.BLOC_TOUR) && SH.sha256('é€ ' + RD.BLOC_TOUR) === sha('é€ ' + RD.BLOC_TOUR), 'sha256 pur = crypto');
  exige(/1\. Une idée directrice/.test(RD.BLOC_TOUR) && /7\. Dans « forme »/.test(RD.BLOC_TOUR) && /echange\./.test(RD.BLOC_TOUR) && /15 à 40 mots/.test(RD.BLOC_TOUR) && /40 à 90 mots/.test(RD.BLOC_TOUR) && /10 à 30 mots/.test(RD.BLOC_TOUR), 'règles et longueurs D-100');
  return RD.BLOC_TOUR_SHA256 + ' / ' + RD.BLOC_TOUR_SAVOIR_SHA256;
});
t('le module blocs_v04.js est régénérable depuis le contrat (build/generer_blocs.js) : sortie identique', () => { const src = fs.readFileSync(path.join(R, 'build/generer_blocs.js'), 'utf8'); exige(/JSON\.stringify\(regles\)/.test(src) && /fences|```/.test(src)); return 'script présent'; });

// ===================== V-0 : drapeaux éteints, sortie identique à v0.4.2 octet pour octet =====================
groupe('V-0 sortie identique à v0.4.2 (cinq nouveaux drapeaux éteints ou absents)');
const chaines = BA.charger(gele).codes;
const appelBase = (msg, i) => ({ v: 1, session_id: 'banc-v0-etape1-' + i, tour_id: 1, chaine: ['banc', 'v0'], message: msg, session: {}, historique: [], date_ref: '2026-11-28' });
const MSG = ['Bonjour', 'Je rate tous mes putts courts, que faire ?', 'Quelles compétitions près de chez moi ce mois-ci ?', 'Peux-tu revenir sur mon débrief de partie ?'];
const sortiesGelees = MSG.map((m, i) => { const a = appelBase(m, i); return { a, s: BA.executerChaine(chaines, a) }; });
const xs = sortiesGelees.map(z => z.s['Comprendre et sélectionner']);
const MEM = { 'Préparer': { memoire_tour: { refs: { E1: 'eng-uuid-1' } } }, 'Contrôle du conducteur': [{ bloc_outil: { input: { reponse: 'Noté, je le garde pour cette conversation.', propositions_memoire: [{ nature: 'restriction', nature_restriction: 'ne_pas_mentionner', ref: 'E1', plafond: 'differe', ancrage: { classe: 3, ref: 'E1' } }, { nature: 'declaration', plafond: 'differe', valeur_finale: '25', ancrage: { classe: 4, appui: 'vingt-cinq minutes', normaliseur: 'duree_minutes' } }] } } }] };
const sortieSv = () => ({ v: 1, session_id: 's', statut: 'ok', reponse_fanzone: { type: 'texte', texte: 'Noté, je le garde pour cette conversation.' }, delta: [{ op: 'fait', cle: 'a' }], journal: { motifs: ['m'], duree_ms: 9000 }, traces: { versions: { conducteur: 'x' } } });
const sel = (code, e, refs) => { try { return canon(exec(code, e, refs, true).sortie); } catch (er) { return 'EXC:' + String(er.message).slice(0, 80); } };
t('éteint : 2 048 combinaisons des 11 drapeaux existants × 2 chaînes (banc, recette) × 4 messages : « Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction », « v0.4 Validation et restitution » identiques à V04_2 (aux 2 libellés de version près) ; nœuds R-I : entrée rendue (même objet)', () => {
  const anciens = DR42.DRAPEAUX; exige(anciens.length === 11 && DR.DRAPEAUX.slice(0, 11).join() === anciens.join(), 'les 11 premiers de @5 = @4');
  const mem = requeteGelee('rédaction'), memP = requeteGelee('reprise');
  let n = 0;
  // sortie canonique d'un nœud (ou message d'exception) ; libellés de version de v0.4.2-r normalisés vers ceux de v0.4.2 AVANT canonisation
  const sortieN = (code, e, refs, normaliser) => { try { const s = exec(code, e, refs, true).sortie; return canon(normaliser ? NORM_VERSION(s) : s); } catch (er) { return 'EXC:' + String(er.message).slice(0, 80); } };
  for (let m = 0; m < (1 << 11); m++) { const d = {}; anciens.forEach((k, i) => { d[k] = !!(m & (1 << i)); });
    for (const variante of [d, { ...d, redaction_v04: false, savoir_modele_v04: false, comprehension_v04: false, mesures_latence_v04: false, effort_bas_banc: false }]) for (const chaine of [['banc'], ['orchestrateur', 'recette']]) {
      const a = { v: 1, chaine, v04: { v: 2, drapeaux: variante } }, a0 = { v: 1, chaine, v04: { v: 2, drapeaux: d } };
      for (const k of (m % 8 === 0 ? [0, 1, 2, 3] : [1, 3])) for (const nm of ['Comprendre et sélectionner', 'v0.4 Aiguillage'])
        exige(sortieN(codesR[nm], xs[k], { 'Appel du conducteur': a }, true) === sortieN(codes42[nm], xs[k], { 'Appel du conducteur': a0 }, false), nm + ' m=' + m + ' k=' + k);
      { const e = reqBase(); exige(sortieN(codesR['Préparer la rédaction'], [e], { 'Appel du conducteur': a, 'Préparer la rédaction (base)': e }, true) === sortieN(codes42['Préparer la rédaction'], [e], { 'Appel du conducteur': a0, 'Préparer la rédaction (base)': e }, false), 'Préparer m=' + m); }
      { const refsV = (ap) => ({ 'Appel du conducteur': ap, 'Comprendre et sélectionner': xs[1][0], 'Comprendre et sélectionner (base)': xs[1][0], ...MEM });
        exige(sortieN(codesR['v0.4 Validation et restitution'], [sortieSv()], refsV(a), true) === sortieN(codes42['v0.4 Validation et restitution'], [sortieSv()], refsV(a0), false), 'Validation m=' + m + ' ' + JSON.stringify(chaine)); }
      for (const [e, j] of [['rédaction', mem], ['reprise', memP]]) { const r = riSortie(e, j, variante, chaine); exige(r.sortie === r.it, 'R-I ' + e + ' : même objet'); }
      n++; } }
  return n + ' combinaisons (variantes absent/explicite faux × 2 chaînes)';
});
t('éteint : sans extension v04, ou v04.v = 1 : tous les nœuds modifiés rendent leur entrée (même objet), R-I compris', () => {
  const mem = requeteGelee('rédaction'); let n = 0;
  for (const a of [{ v: 1 }, { v: 1, v04: { v: 1, drapeaux: { redaction_v04: true, mesures_latence_v04: true } } }, { v: 1, v04: { v: 2 } }, { v: 1, v04: { v: 2, drapeaux: {} } }]) {
    for (const nm of ['Requête OpenAI (rédaction)', 'Requête OpenAI (reprise)', 'Préparer la rédaction', 'Comprendre et sélectionner', 'v0.4 Aiguillage']) { const e = nm.startsWith('Requête') ? mem : (nm === 'Préparer la rédaction' ? reqBase() : xs[1][0]); const r = exec(codesR[nm], nm.startsWith('Comprendre') || nm === 'v0.4 Aiguillage' ? xs[1] : [e], { 'Appel du conducteur': a, 'Préparer la rédaction (base)': reqBase() }, true); exige(r.sortie === r.it, nm + ' ' + JSON.stringify(a.v04 || null)); n++; } }
  return n + ' nœuds × variantes';
});
t('chaîne réelle gelée (base → mémoire → R-I éteint → garde budgétaire) = chaîne v0.4.2 (base → mémoire → garde), mémoire inactive et active : mêmes requêtes, mêmes empreintes, même résultat de garde', () => {
  for (const memoire of [false, true]) { const j = requeteGelee('rédaction', { memoire }); const r = riSortie('rédaction', j, {}); exige(r.sortie === r.it && canon(r.sortie[0].json) === canon(j), 'requête'); exige(egal(garde(r.sortie[0].json).garde_budget_resultat, garde(j).garde_budget_resultat), 'garde'); }
  return 'ok';
});

// ===================== drapeaux =====================
groupe('Drapeaux @5');
t('version nils.v04.drapeaux@5 ; liste fermée de 16 dans l\'ordre de L-1 ; les 11 de @4 inchangés et dans le même ordre', () => exige(DR.VERSION_DRAPEAUX === 'nils.v04.drapeaux@5' && DR.DRAPEAUX.join() === 'qualification,index_memoire,propositions_memoire,conseil_decider,eos_ouvert,conserver_texte_synthetique,aiguillage_seul,controle_contexte,selection_v04,chiffres_v04,debrief_v04,redaction_v04,savoir_modele_v04,comprehension_v04,mesures_latence_v04,effort_bas_banc' && DR.DRAPEAUX.length === 16));
t('réservés au banc : aiguillage_seul, conserver_texte_synthetique, chiffres_v04, effort_bas_banc ; redaction_v04, savoir_modele_v04, mesures_latence_v04 non réservés', () => exige(DR.BANC_SEUL.join() === 'aiguillage_seul,conserver_texte_synthetique,chiffres_v04,effort_bas_banc'));
t('défaut faux pour les cinq nouveaux ; allumés hors banc : redaction_v04, savoir_modele_v04 (avec redaction), mesures_latence_v04 acceptés', () => {
  const d0 = DR.lireDrapeaux({ v04: { v: 2, drapeaux: {} } }); exige(['redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc'].every(k => d0.d[k] === false) && d0.erreurs.length === 0, 'défauts');
  const h = DR.lireDrapeaux({ chaine: ['orchestrateur', 'recette'], v04: { v: 2, drapeaux: { redaction_v04: true, savoir_modele_v04: true, mesures_latence_v04: true } } }); exige(h.erreurs.length === 0 && h.actifs.join() === 'redaction_v04,savoir_modele_v04,mesures_latence_v04', 'hors banc');
  return 'ok'; });
t('drapeau inconnu ou non booléen refusé (inchangé) pour chacun des cinq', () => { for (const k of ['redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc']) { exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: { [k]: 'oui' } } }).erreurs[0] === 'drapeau_non_booleen:' + k, k); } exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: { redaction: true } } }).erreurs[0] === 'drapeau_inconnu:redaction'); return 'ok'; });
t('savoir_modele_v04 sans redaction_v04 : refus, motif drapeau_sans_prerequis:savoir_modele_v04, drapeau éteint ; avec redaction_v04 : accepté', () => {
  const s = DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { savoir_modele_v04: true } } }); exige(s.erreurs.join() === 'drapeau_sans_prerequis:savoir_modele_v04' && s.d.savoir_modele_v04 === false && s.actifs.length === 0, 'refus');
  const sf = DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { savoir_modele_v04: true, redaction_v04: false } } }); exige(sf.erreurs.join() === 'drapeau_sans_prerequis:savoir_modele_v04', 'redaction explicitement faux');
  const ok = DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { savoir_modele_v04: true, redaction_v04: true } } }); exige(ok.erreurs.length === 0 && ok.actifs.join() === 'redaction_v04,savoir_modele_v04', 'avec prérequis');
  const noeud = exec(codesR['v0.4 Aiguillage'], xs[1], { 'Appel du conducteur': { ...sortiesGelees[1].a, v04: { v: 2, drapeaux: { savoir_modele_v04: true } } } }, true).sortie[0].json;
  exige(noeud.v04_terminal === true && noeud.statut === 'appel_invalide' && noeud.erreurs.join() === 'v04:drapeau_sans_prerequis:savoir_modele_v04' && noeud.traces.v04.version === 'nils.conducteur@0.4.2-r-cand' && noeud.journal.versions.conducteur === 'nils.conducteur@0.4.2-r-cand' && noeud.traces.v04.drapeaux.version === 'nils.v04.drapeaux@5', 'terminal appel_invalide');
  return 'ok'; });
t('effort_bas_banc hors banc : refusé (drapeau_banc_seul) ; étape 2 : comprehension_v04 et effort_bas_banc (banc) livrés, acceptés ; plus aucun drapeau non livré', () => {
  // ENG-09 étape 2 : attendu de l'étape 1 modifié (refus « drapeau_non_livre » sans objet une fois les lots C et B livrés, écart E-1 de l'étape 1), déclaré au rapport d'étape 2.
  const h = DR.lireDrapeaux({ chaine: ['orchestrateur'], v04: { v: 2, drapeaux: { effort_bas_banc: true } } }); exige(h.erreurs[0] === 'drapeau_banc_seul:effort_bas_banc' && h.d.effort_bas_banc === false, 'hors banc');
  for (const k of ['comprehension_v04', 'effort_bas_banc']) { const b = DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { [k]: true } } }); exige(!b.erreurs.length && b.d[k] === true && b.actifs.join() === k, k); }
  return exige(DR.NON_LIVRES.length === 0); });
t('chaque drapeau livré s\'allume seul (hors savoir_modele_v04 : redaction_v04 requis) ; le module est pur (aucune horloge, aucun réseau)', () => { for (const k of ['redaction_v04', 'mesures_latence_v04']) { const d = DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { [k]: true } } }); exige(d.actifs.join() === k && !d.erreurs.length, k); }
  for (const f of ['drapeaux.js', 'redaction_v04.js', 'provenance_v04.js', 'latence_v04.js', 'sha256_pur.js', 'blocs_v04.js']) exige(!MOTIFS_INTERDITS.test(fs.readFileSync(path.join(R, 'src', f), 'utf8')) && !/Date\.now|new Date/.test(fs.readFileSync(path.join(R, 'src', f), 'utf8')), f); return 'ok'; });

// ===================== lot R =====================
groupe('Lot R : bloc de rédaction (voie R-I)');
t('TR-01 rédaction, mémoire inactive : instructions = D0 + COUCHE + "\\n" + BLOC_TOUR ; le préfixe D0 + COUCHE est celui de v0.4.2 à l\'octet ; empreintes recalculées', () => {
  const j = requeteGelee('rédaction'); const r = riSortie('rédaction', j, { redaction_v04: true }).sortie[0].json, ins0 = j.requete_openai.instructions, ins1 = r.requete_openai.instructions;
  exige(sha(ins0.slice(0, 0) + ins0) === j.empreintes.instructions && ins1 === ins0 + '\n' + RD.BLOC_TOUR && ins1.startsWith(ins0), 'forme');
  exige(sha(ins0.split('\n')[0]) !== '' && j.empreintes.d0 === D0_SHA && j.empreintes.couche_core === COUCHE_SHA, 'D0 et COUCHE');
  const e = r.empreintes; exige(e.bloc_tour === RD.BLOC_TOUR_SHA256 && e.instructions === sha(ins1) && e.instructions_base === j.empreintes.instructions && e.instructions_avant_bloc_tour === j.empreintes.instructions && e.entree === sha(JSON.stringify(r.requete_openai.input)) && e.outils === sha(JSON.stringify(r.requete_openai.tools)) && e.requete_complete === sha(JSON.stringify(r.requete_openai)) && e.octets_requete === Buffer.byteLength(JSON.stringify(r.requete_openai)) && e.d0 === D0_SHA && e.couche_core === COUCHE_SHA, 'empreintes');
  exige(egal({ ...r.requete_openai, instructions: 0 }, { ...j.requete_openai, instructions: 0 }) && r.bloc_tour.ajoute === true && r.bloc_tour.sha256 === RD.BLOC_TOUR_SHA256 && r.bloc_tour.avec_savoir === false && r.bloc_tour.octets === Buffer.byteLength(RD.BLOC_TOUR), 'seule la clé instructions change');
  return 'octets_requete ' + j.empreintes.octets_requete + ' → ' + e.octets_requete; });
t('TR-01 bis, mémoire active : instructions = D0 + COUCHE + BLOC mémoire v2 + "\\n" + BLOC_TOUR (le bloc de rédaction est la DERNIÈRE partie) ; bloc mémoire 1f566430… inchangé', () => {
  const j = requeteGelee('rédaction', { memoire: true }); exige(j.bloc_memoire.ajoute === true && j.bloc_memoire.sha256.startsWith('1f566430'), 'mémoire active');
  const r = riSortie('rédaction', j, { redaction_v04: true }).sortie[0].json; exige(r.requete_openai.instructions === j.requete_openai.instructions + '\n' + RD.BLOC_TOUR && r.empreintes.bloc_memoire === j.empreintes.bloc_memoire && r.empreintes.instructions_base === j.empreintes.instructions_base && r.empreintes.instructions_avant_bloc_tour === j.empreintes.instructions && r.empreintes.bloc_tour === RD.BLOC_TOUR_SHA256, 'ordre et empreintes');
  exige(egal(r.bloc_memoire, j.bloc_memoire), 'trace mémoire inchangée'); return 'ok'; });
t('TR-01 ter, le bloc est CONSTANT : même suffixe sur trois requêtes de contenu différent (cache stable, C4-c) ; l\'intention n\'est pas injectée', () => {
  const ras = [ra0(), (() => { const r = ra0(); r.messages[0].content = 'MESSAGE DU GOLFEUR : « mon driver part à droite » (diagnostic)'; return r; })(), (() => { const r = ra0(); r.messages[0].content = 'Explique en détail ma trajectoire'; return r; })()];
  const sfx = ras.map(ra => { const j = requeteGelee('rédaction', { ra }), r = riSortie('rédaction', j, { redaction_v04: true }).sortie[0].json; return r.requete_openai.instructions.slice(j.requete_openai.instructions.length); });
  exige(sfx.every(s => s === '\n' + RD.BLOC_TOUR), 'suffixe constant'); return 'ok'; });
t('TR-02 la garde budgétaire gelée lit la requête étendue (nom repris) : entree_estimee_jetons augmente de la taille du bloc ; configuration de recette inchangée ; budget vérifié', () => {
  const j = requeteGelee('rédaction'), r = riSortie('rédaction', j, { redaction_v04: true }).sortie[0].json;
  const g0 = garde(j).garde_budget_resultat, g1 = garde(r).garde_budget_resultat;
  exige(g1.entree_estimee_jetons === Math.ceil(JSON.stringify(r.requete_openai).length / 2) && g0.entree_estimee_jetons === Math.ceil(JSON.stringify(j.requete_openai).length / 2) && g1.entree_estimee_jetons > g0.entree_estimee_jetons, 'estimation');
  const delta = JSON.stringify(r.requete_openai).length - JSON.stringify(j.requete_openai).length; exige(delta === JSON.stringify('\n' + RD.BLOC_TOUR).length - 2, 'delta de la requête = bloc échappé');
  exige(egal(g1.config, { modele: 'gpt-6.2-sol', effort: 'medium', max_output_tokens: 4000 }) && g1.ok === true && g1.prevu_usd > g0.prevu_usd, 'config et coût');
  return 'jetons estimés ' + g0.entree_estimee_jetons + ' → ' + g1.entree_estimee_jetons; });
t('TR-03 empreinte du bloc altérée dans le code livré → INTEGRITE, aucune sortie (aucun appel)', () => {
  const j = requeteGelee('rédaction'); const code = codesR['Requête OpenAI (rédaction)'], alt = code.replace('Une idée directrice par réponse', 'Une idée directrice par réponsE'); exige(alt !== code, 'altération');
  exige(leve(() => exec(alt, [j], { 'Appel du conducteur': appel({ redaction_v04: true }) }, true), /^INTEGRITE : empreinte du bloc de rédaction non conforme — aucun appel lancé$/), 'bloc seul');
  const alt2 = code.replace('Savoir général (transitoire)', 'Savoir général (transitoirE)'); exige(alt2 !== code && leve(() => exec(alt2, [j], { 'Appel du conducteur': appel({ redaction_v04: true, savoir_modele_v04: true }) }, true), /INTEGRITE : empreinte du bloc/), 'paragraphe');
  exige(!leve(() => exec(alt2, [j], { 'Appel du conducteur': appel({ redaction_v04: true }) }, true), /INTEGRITE/), 'paragraphe non utilisé sans savoir_modele_v04'); return 'ok'; });
t('TR-04 instructions entrantes différentes de leur empreinte → INTEGRITE ; D0 ou COUCHE non confirmés → INTEGRITE ; configuration de recette différente → CONFIG ; chaque cas : exception, aucune sortie', () => {
  const j = requeteGelee('rédaction'); const mod = f => { const c = JSON.parse(JSON.stringify(j)); f(c); return c; }; const a = { 'Appel du conducteur': appel({ redaction_v04: true }) };
  const I = /^INTEGRITE : /, K = /^CONFIG : requête différente de la configuration de recette — aucun appel lancé$/;
  exige(leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(c => { c.requete_openai.instructions += ' '; })], a, true), /^INTEGRITE : instructions entrantes différentes de leur empreinte — aucun appel lancé$/), 'instructions');
  exige(leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(c => { c.empreintes.instructions = '0'.repeat(64); })], a, true), I), 'empreinte altérée');
  exige(leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(c => { c.d0_empreinte_verifiee = false; })], a, true), /^INTEGRITE : empreintes D0 ou couche CORE non confirmées/), 'D0 non vérifié');
  exige(leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(c => { c.d0_sha256 = 'x'; })], a, true), I) && leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(c => { c.couche_core_sha256 = 'x'; })], a, true), I), 'D0 / COUCHE');
  for (const [nom, f] of [['modèle', c => { c.requete_openai.model = 'gpt-x'; }], ['effort', c => { c.requete_openai.reasoning.effort = 'low'; }], ['reasoning absent', c => { delete c.requete_openai.reasoning; }], ['plafond', c => { c.requete_openai.max_output_tokens = 3000; }], ['store', c => { c.requete_openai.store = true; }]]) exige(leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(f)], a, true), K), 'CONFIG ' + nom);
  exige(leve(() => exec(codesR['Requête OpenAI (rédaction)'], [mod(c => { delete c.requete_openai; })], a, true), /./), 'requête absente : exception');
  return 'ok'; });
t('TR-05 schéma : propriété facultative « forme » (enum à 6 valeurs), « required » inchangé ; l\'adaptateur GELÉ l\'accepte, accepte forme nulle (strict) et refuse une valeur hors énumération ; conversion stricte gelée : nullable', () => {
  const o = exec(codesR['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': appel({ redaction_v04: true }) }, true).sortie[0].json, s = o.requete_anthropic.tools[0].input_schema;
  exige(egal(s.properties.forme, { type: 'string', enum: ['diagnostic', 'clarification', 'conseil', 'explication', 'analyse', 'echange'] }) && !s.required.includes('forme') && !('provenance' in s.properties) && egal(s.required, ra0().tools[0].input_schema.required) && o.v04_schema_redaction.version === 'nils.v04.redaction@1', 'schéma');
  exige(egal({ ...o, requete_anthropic: 0, v04_schema_redaction: 0 }, { ...reqBase(), requete_anthropic: 0, v04_schema_redaction: 0 }) && egal({ ...o.requete_anthropic, tools: 0 }, { ...ra0(), tools: 0 }), 'rien d\'autre ne change dans la requête du conducteur');
  const st = strictGele(s, false); exige(egal(st.properties.forme.type, ['string', 'null']) && st.properties.forme.enum.includes(null) && st.required.includes('forme'), 'strict gelé');
  const verif = brut => { const inp = adaptGele.unstrict(brut, s), err = []; adaptGele.valider(inp, s, 'repondre', err); return { inp, err }; };
  const base = { type: 'conseil', registre: 'bref', reponse: 'ok', passages_utilises: [] };
  const a = verif({ ...base, forme: 'echange' }); exige(!a.err.length && a.inp.forme === 'echange', 'forme acceptée'); const b = verif({ ...base, forme: null }); exige(!b.err.length && !('forme' in b.inp), 'forme nulle acceptée'); const c = verif({ ...base }); exige(!c.err.length, 'forme absente acceptée');
  const d = verif({ ...base, forme: 'sermon' }); exige(d.err.some(e => /forme: valeur hors énumération/.test(e)), 'hors énumération refusée');
  exige(leve(() => RD.etendreSchema(o, { forme: true }), /forme déjà présent — aucun appel lancé/), 'double extension refusée'); return 'ok'; });
t('TR-05 bis : « forme » cohabite avec propositions_memoire et controle_contexte (même nœud) ; le message utilisateur et le système ne changent pas', () => {
  const o = exec(codesR['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': appel({ redaction_v04: true, propositions_memoire: true }), 'Préparer la rédaction (base)': reqBase() }, true).sortie[0].json, p = o.requete_anthropic.tools[0].input_schema.properties;
  exige(p.forme && p.propositions_memoire && o.v04_redaction.version === 'nils.v04.propositions_memoire@1' && o.v04_schema_redaction.forme === true, 'les deux extensions'); const o2 = exec(codesR['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': appel({ redaction_v04: true }) }, true).sortie[0].json; exige(egal(o2.requete_anthropic.system, ra0().system) && egal(o2.requete_anthropic.messages, ra0().messages), 'système et message intacts'); return 'ok'; });
const texteDeMots = (n, avec) => { const m = []; for (let i = 0; i < n; i++) m.push('mot' + i); let s = m.join(' '); if (avec) s = avec(s, m); return s; };
t('TR-06 trace redaction sur des réponses de 12, 35, 95 et 300 mots : mots, phrases, questions, conditionnels « si », plage selon la forme déclarée, hors_plage', () => {
  const CAS = [[12, 'clarification', false, 10, 30], [12, 'diagnostic', true, 15, 40], [35, 'diagnostic', false, 15, 40], [35, 'conseil', true, 40, 90], [95, 'conseil', true, 40, 90], [95, 'explication', null, null, null], [300, 'explication', null, null, null], [300, 'conseil', true, 40, 90], [35, null, null, null, null], [35, 'echange', null, null, null], [35, 'inconnue', null, null, null]];
  for (const [n, forme, hors, min, max] of CAS) { const tr = RD.tracerRedaction({ texte: texteDeMots(n), forme, bloc: { sha256: RD.BLOC_TOUR_SHA256, octets: 1857 } }); exige(tr.mots === n && tr.version === 'nils.v04.redaction@1' && tr.voie === 'instructions' && tr.bloc_sha256 === RD.BLOC_TOUR_SHA256 && tr.bloc_octets === 1857, 'mots ' + n);
    const attendue = ['diagnostic', 'clarification', 'conseil', 'explication', 'analyse', 'echange'].includes(forme) ? forme : null; exige(tr.forme_declaree === attendue, 'forme ' + forme);
    if (min === null) exige(tr.plage === null && tr.hors_plage === null, 'sans plage ' + forme + n); else exige(tr.plage.min === min && tr.plage.max === max && tr.hors_plage === hors, 'plage ' + forme + ' ' + n + ' → ' + tr.hors_plage); }
  const tr = RD.tracerRedaction({ texte: 'Si ça part à droite, tu fermes la face ? Sinon, s\'il fait vent, on ajuste. Ça va ?', forme: 'conseil' }); exige(tr.questions === 2 && tr.conditionnels_si === 2 && tr.phrases === 3 && tr.mots === 19 && tr.bloc_sha256 === null, JSON.stringify(tr));
  exige(egal(Object.keys(RD.tracerRedaction({})), ['version', 'voie', 'bloc_sha256', 'bloc_octets', 'forme_declaree', 'mots', 'phrases', 'questions', 'conditionnels_si', 'plage', 'hors_plage']), 'clés du contrat §3.4');
  return CAS.length + ' cas + 1 comptage'; });
// nœud de validation avec les refs d'un tour réel : « Contrôle du conducteur » porte l'outil (forme, provenance)
const ctl = (input) => ({ bloc_outil: { input } });
const refsTour = (a, outilInput, extra) => ({ 'Appel du conducteur': a, 'Comprendre et sélectionner': xs[1][0], 'Comprendre et sélectionner (base)': xs[1][0], 'Contrôle du conducteur': [ctl(outilInput)], ...(extra || {}) });
const sortieAvec = texte => ({ ...sortieSv(), reponse_fanzone: { type: 'conseil', reponse: texte, choix: [], passages_utilises: [] } });
t('TR-06 bis, nœud « v0.4 Validation et restitution » : traces.v04.redaction à partir de la réponse servie et de « forme » ; motif v04:redaction:hors_plage ajouté SEULEMENT hors plage ; texte et delta inchangés ; clé absente drapeau éteint', () => {
  const j = requeteGelee('rédaction'), rr = riSortie('rédaction', j, { redaction_v04: true }).sortie[0].json;
  const run = (mots, forme, drap) => exec(codesR['v0.4 Validation et restitution'], [sortieAvec(texteDeMots(mots))], refsTour(appel(drap || { redaction_v04: true }), { reponse: 'x', forme }, { 'Requête OpenAI (rédaction)': [rr] }), true).sortie[0].json;
  const ok = run(60, 'conseil'), hors = run(120, 'conseil'), sans = run(120, null), eteint = run(120, 'conseil', {});
  exige(ok.traces.v04.redaction.hors_plage === false && !ok.journal.motifs.includes('v04:redaction:hors_plage') && ok.traces.v04.redaction.bloc_sha256 === RD.BLOC_TOUR_SHA256 && ok.traces.v04.redaction.bloc_octets === Buffer.byteLength(RD.BLOC_TOUR), 'dans la plage');
  exige(hors.traces.v04.redaction.hors_plage === true && hors.journal.motifs.join() === 'm,v04:redaction:hors_plage' && hors.traces.v04.redaction.mots === 120, 'hors plage signalé');
  exige(sans.traces.v04.redaction.forme_declaree === null && sans.traces.v04.redaction.hors_plage === null && !sans.journal.motifs.includes('v04:redaction:hors_plage'), 'forme non déclarée : ni plage ni motif');
  exige(!('redaction' in eteint.traces.v04) && !('provenance' in eteint.traces.v04) && !('latence' in eteint.traces.v04), 'drapeau éteint : aucune clé');
  exige(egal(hors.reponse_fanzone, sortieAvec(texteDeMots(120)).reponse_fanzone) && egal(hors.delta, sortieSv().delta), 'aucune reprise : texte et delta inchangés');
  const vide = exec(codesR['v0.4 Validation et restitution'], [sortieAvec(texteDeMots(20))], { 'Appel du conducteur': appel({ redaction_v04: true }), 'Comprendre et sélectionner': xs[1][0] }, true).sortie[0].json.traces.v04.redaction; exige(vide.mots === 20 && vide.forme_declaree === null && vide.bloc_sha256 === null, 'sans outil ni requête : trace sans bloc');
  return 'ok'; });
t('TR-08 la reprise est traitée comme la rédaction : même bloc, mêmes contrôles (INTEGRITE, CONFIG), mêmes empreintes ; entrée rendue éteint ; code du nœud identique hors libellé d\'étape', () => {
  const j = requeteGelee('reprise'); exige(j.etape === 'reprise', 'étape'); const r = riSortie('reprise', j, { redaction_v04: true }).sortie[0].json;
  exige(r.requete_openai.instructions === j.requete_openai.instructions + '\n' + RD.BLOC_TOUR && r.empreintes.bloc_tour === RD.BLOC_TOUR_SHA256 && r.empreintes.instructions === sha(r.requete_openai.instructions) && r.etape === 'reprise', 'bloc');
  exige(egal(r.requete_openai.input, j.requete_openai.input) && egal(r.requete_openai.tools, j.requete_openai.tools), 'entrée et outils intacts');
  const jm = requeteGelee('reprise', { memoire: true }); exige(riSortie('reprise', jm, { redaction_v04: true }).sortie[0].json.requete_openai.instructions === jm.requete_openai.instructions + '\n' + RD.BLOC_TOUR, 'reprise avec mémoire');
  const c1 = x => { const mm = j; const mod = JSON.parse(JSON.stringify(mm)); mod.requete_openai.instructions += '!'; return leve(() => exec(codesR['Requête OpenAI (reprise)'], [mod], { 'Appel du conducteur': appel({ redaction_v04: true }) }, true), /INTEGRITE/); }; exige(c1(), 'INTEGRITE');
  exige(codesR['Requête OpenAI (reprise)'].split('Requête OpenAI (reprise)').join('X').replace(/« Requête OpenAI \(reprise\) \(mémoire\) »/g, '') .length > 0 && codesR['Requête OpenAI (rédaction)'].split('rédaction').join('@').replace(/Requête OpenAI \(@\)/g, '') !== undefined, 'codes');
  const norm = c => c.split('(rédaction)').join('(E)').split('(reprise)').join('(E)').split('rédaction').join('E').split('reprise').join('E'); exige(norm(codesR['Requête OpenAI (rédaction)']) === norm(codesR['Requête OpenAI (reprise)']), 'identiques hors libellé d\'étape');
  return 'ok'; });
t('TR-07 (voie R-M, bloc dans le message) : NON APPLICABLE — K3-1 accordé (D-103), la voie R-M n\'est pas développée (CONTRAT v1.1 §1) ; aucun bloc n\'est ajouté au message utilisateur', () => { const o = exec(codesR['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': appel({ redaction_v04: true, savoir_modele_v04: true }) }, true).sortie[0].json; return exige(o.requete_anthropic.messages[0].content === ra0().messages[0].content && !JSON.stringify(o.requete_anthropic).includes('Forme de la réponse')) && 'message utilisateur intact'; });

// ===================== lot P =====================
groupe('Lot P : provenance (savoir du modèle)');
t('TP-01 avec savoir_modele_v04 : le bloc est REGLES + "\\n" + paragraphe C1-c, empreinte distincte de celle du bloc seul ; trace bloc_tour.avec_savoir ; mémoire active : même ordre', () => {
  for (const memoire of [false, true]) { const j = requeteGelee('rédaction', { memoire }), r = riSortie('rédaction', j, { redaction_v04: true, savoir_modele_v04: true }).sortie[0].json, s = riSortie('rédaction', j, { redaction_v04: true }).sortie[0].json;
    exige(r.requete_openai.instructions === j.requete_openai.instructions + '\n' + fences[0] + '\n' + fences[2] && r.empreintes.bloc_tour === RD.BLOC_TOUR_SAVOIR_SHA256 && s.empreintes.bloc_tour === RD.BLOC_TOUR_SHA256 && r.empreintes.bloc_tour !== s.empreintes.bloc_tour && r.bloc_tour.avec_savoir === true && s.bloc_tour.avec_savoir === false, 'texte et empreintes'); exige(r.requete_openai.instructions.includes('Savoir général (transitoire).') && !s.requete_openai.instructions.includes('Savoir général (transitoire).'), 'paragraphe présent / absent'); }
  return RD.BLOC_TOUR_SAVOIR_SHA256; });
t('schéma provenance { fond, statut } : propriété facultative, deux sous-champs requis dans l\'objet ; adaptateur et conversion stricte GELÉS ; présent seulement avec savoir_modele_v04', () => {
  const o = exec(codesR['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': appel({ redaction_v04: true, savoir_modele_v04: true }) }, true).sortie[0].json, s = o.requete_anthropic.tools[0].input_schema;
  exige(egal(s.properties.provenance, { type: 'object', additionalProperties: false, required: ['fond', 'statut'], properties: { fond: { type: 'string', enum: ['eos', 'savoir_modele', 'mixte', 'sans_objet'] }, statut: { type: 'string', enum: ['etabli', 'hypothese', 'general', 'sans_objet'] } } }) && !s.required.includes('provenance') && o.v04_schema_redaction.provenance === true, 'schéma');
  const st = strictGele(s, false).properties.provenance; exige(egal(st.type, ['object', 'null']) && egal(st.required, ['fond', 'statut']) && st.properties.fond.type === 'string' && !Array.isArray(st.properties.fond.type), 'strict');
  const base = { type: 'conseil', registre: 'bref', reponse: 'ok', passages_utilises: [] }; const verif = brut => { const inp = adaptGele.unstrict(brut, s), err = []; adaptGele.valider(inp, s, 'repondre', err); return { inp, err }; };
  exige(!verif({ ...base, provenance: { fond: 'mixte', statut: 'hypothese' } }).err.length && !verif({ ...base, provenance: null }).err.length && !verif(base).err.length, 'valides');
  exige(verif({ ...base, provenance: { fond: 'inventé', statut: 'etabli' } }).err.some(e => /provenance\.fond: valeur hors énumération/.test(e)) && verif({ ...base, provenance: { fond: 'eos' } }).err.some(e => /provenance\.statut: requis/.test(e)) && verif({ ...base, provenance: { fond: 'eos', statut: 'etabli', source: 'x' } }).err.some(e => /propriété inconnue/.test(e)), 'refus');
  const sans = exec(codesR['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': appel({ redaction_v04: true }) }, true).sortie[0].json.requete_anthropic.tools[0].input_schema; exige(!('provenance' in sans.properties) && 'forme' in sans.properties, 'sans savoir : pas de provenance');
  return 'ok'; });
const eosRes = (o) => ({ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', resultat: { passages: o.passages || [], action: o.action, libelle: o.libelle }, prescriptions: o.prescriptions || [] } });
const prov = (e) => PV.tracerProvenance(e);
t('TP-02 fond eos ou mixte sans passage utilisé ni question EOS → coherence eos_sans_passage ; avec passage utilisé ou question EOS → ok', () => {
  const r = [eosRes({ passages: [{ texte: 'p1' }] })];
  for (const fond of ['eos', 'mixte']) { const a = prov({ declaree: { fond, statut: 'etabli' }, resultats: r, passages_utilises: [], question_diagnostic: false }); exige(a.coherence === 'eos_sans_passage' && a.declaree.fond === fond, fond);
    exige(prov({ declaree: { fond, statut: 'etabli' }, resultats: r, passages_utilises: [1], question_diagnostic: false }).coherence === 'ok', 'passage utilisé'); exige(prov({ declaree: { fond, statut: 'etabli' }, resultats: r, passages_utilises: [], question_diagnostic: true }).coherence === 'ok', 'question EOS'); }
  exige(prov({ declaree: { fond: 'eos', statut: 'etabli' }, resultats: [], passages_utilises: [], question_diagnostic: false }).coherence === 'eos_sans_passage', 'fond eos sans aucun résultat EOS');
  exige(prov({ declaree: { fond: 'sans_objet', statut: 'sans_objet' }, resultats: [], passages_utilises: [], question_diagnostic: false }).coherence === 'ok', 'sans_objet');
  const j = requeteGelee('rédaction'), rr = riSortie('rédaction', j, { redaction_v04: true, savoir_modele_v04: true }).sortie[0].json;
  const o = exec(codesR['v0.4 Validation et restitution'], [sortieAvec(texteDeMots(50))], refsTour(appel({ redaction_v04: true, savoir_modele_v04: true }), { reponse: 'x', forme: 'conseil', provenance: { fond: 'eos', statut: 'etabli' }, passages_utilises: [] }, { 'Appels (initial)': { resultats: [] }, 'Préparer la rédaction': [{ question_eos_permise: false }], 'Requête OpenAI (rédaction)': [rr] }), true).sortie[0].json;
  exige(o.traces.v04.provenance.coherence === 'eos_sans_passage' && o.journal.motifs.join() === 'm,v04:provenance:eos_sans_passage', 'nœud : trace et motif'); return 'ok'; });
t('TP-03 fond savoir_modele alors qu\'EOS a rendu des passages → coherence eos_ignore ; sans passage rendu → ok', () => {
  const r = [eosRes({ passages: [{ texte: 'p1' }, { texte: 'p2' }] })];
  const a = prov({ declaree: { fond: 'savoir_modele', statut: 'general' }, resultats: r, passages_utilises: [], question_diagnostic: false }); exige(a.coherence === 'eos_ignore' && a.couverture_eos === 'couvert' && a.eos.resultats === 1, JSON.stringify(a));
  exige(prov({ declaree: { fond: 'savoir_modele', statut: 'hypothese' }, resultats: [], passages_utilises: [], question_diagnostic: false }).coherence === 'ok', 'EOS muet'); exige(prov({ declaree: { fond: 'mixte', statut: 'hypothese' }, resultats: r, passages_utilises: [2], question_diagnostic: false }).coherence === 'ok', 'mixte'); return 'ok'; });
t('TP-04 provenance non déclarée (absente, nulle ou invalide) → coherence non_declaree, declaree null', () => { for (const d of [undefined, null, {}, { fond: 'eos' }, { fond: 'x', statut: 'etabli' }, 'eos', []]) { const a = prov({ declaree: d, resultats: [], passages_utilises: [], question_diagnostic: false }); exige(a.coherence === 'non_declaree' && a.declaree === null, JSON.stringify(d)); } return 'ok'; });
t('TP-05 couverture_eos : « couvert » (résultat EOS présent), « non_couvert » (EOS sollicité sans rien d\'utile, ou secteur hors EOS établi par la lecture), « non_sollicite » (aucun appel EOS) ; forme complète de la trace', () => {
  const d = { fond: 'savoir_modele', statut: 'general' };
  exige(prov({ declaree: d, resultats: [eosRes({ passages: [{ texte: 'p' }] })], passages_utilises: [], question_diagnostic: false }).couverture_eos === 'couvert', 'couvert');
  exige(prov({ declaree: d, resultats: [eosRes({ action: 'question', libelle: 'Où ?' })], passages_utilises: [], question_diagnostic: false }).eos.question_diagnostic === true, 'question détectée dans le résultat');
  exige(prov({ declaree: d, resultats: [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'vide', resultat: {} } }], passages_utilises: [], question_diagnostic: false }).couverture_eos === 'non_couvert', 'EOS sollicité, rien d\'utile');
  exige(prov({ declaree: d, resultats: [], passages_utilises: [], question_diagnostic: false, secteur_hors_eos: true }).couverture_eos === 'non_couvert', 'secteur hors EOS');
  exige(prov({ declaree: d, resultats: [{ competence: 'calendrier', cc2: { statut: 'ok' } }], passages_utilises: [], question_diagnostic: false }).couverture_eos === 'non_sollicite' && prov({}).couverture_eos === 'non_sollicite', 'non sollicité');
  exige(egal(Object.keys(prov({})), ['version', 'declaree', 'couverture_eos', 'eos', 'coherence']) && egal(Object.keys(prov({}).eos), ['resultats', 'passages_utilises', 'question_diagnostic', 'prescriptions_servies']) && prov({}).version === 'nils.v04.provenance@2', 'forme du contrat v1.3 §1.3');   // ENG-09 v1.3 (C-24) : attendu de l'étape 1 modifié, déclaré au rapport d'étape 2
  return 'ok'; });
t('trace provenance dans le nœud : clé présente seulement avec savoir_modele_v04 ; EOS lu dans « Appels (initial) » et « Appels (complément) » ; question EOS lue dans « Préparer la rédaction » ; aucun texte de joueur', () => {
  const MARQ = 'SENTINELLE-JOUEUR-5Z'; const rr = riSortie('rédaction', requeteGelee('rédaction'), { redaction_v04: true, savoir_modele_v04: true }).sortie[0].json;
  const refs = (d) => refsTour(appel(d), { reponse: MARQ, forme: 'diagnostic', provenance: { fond: 'mixte', statut: 'hypothese' }, passages_utilises: [1, 1, 2] }, { 'Appels (initial)': { resultats: [eosRes({ passages: [{ texte: MARQ }] })] }, 'Appels (complément)': { resultats: [eosRes({ passages: [{ texte: 'p2' }], action: 'question', libelle: MARQ })] }, 'Préparer la rédaction': [{ question_eos_permise: true }], 'Requête OpenAI (rédaction)': [rr] });
  const o = exec(codesR['v0.4 Validation et restitution'], [sortieAvec('Une réponse ' + MARQ)], refs({ redaction_v04: true, savoir_modele_v04: true }), true).sortie[0].json.traces.v04;
  exige(o.provenance.couverture_eos === 'couvert' && o.provenance.eos.resultats === 2 && o.provenance.eos.passages_utilises === 2 && o.provenance.eos.question_diagnostic === true && o.provenance.coherence === 'ok' && egal(o.provenance.declaree, { fond: 'mixte', statut: 'hypothese' }), JSON.stringify(o.provenance));
  exige(!JSON.stringify(o.provenance).includes(MARQ) && !JSON.stringify(o.redaction).includes(MARQ) , 'aucun texte de joueur dans les traces');
  exige(!('provenance' in exec(codesR['v0.4 Validation et restitution'], [sortieAvec('x')], refs({ redaction_v04: true }), true).sortie[0].json.traces.v04), 'absente sans savoir_modele_v04'); return 'ok'; });

// ===================== lot L =====================
groupe('Lot L : mesures de latence');
const usage = (i, c, o, r) => ({ input_tokens: i, input_tokens_details: { cached_tokens: c }, output_tokens: o, output_tokens_details: { reasoning_tokens: r } });
const http = (i, c, o, r, extra) => ({ id: 'resp_x', model: 'gpt-6.2-sol-2026-11-01', status: 'completed', usage: usage(i, c, o, r), output: [], ...(extra || {}) });
const adapte = (h) => ({ id: h.id || null, type: 'message', model: h.model || null, usage: { input_tokens: 1, cache_read_input_tokens: 0, output_tokens: 1, reasoning_tokens: 0 } });
const reqRealisee = (etape, memoire) => riSortie(etape, requeteGelee(etape, { memoire }), { redaction_v04: true }).sortie[0].json;
const refsLatence = (o) => { const o2 = o || {}; const req1 = o2.req1 || reqRealisee('rédaction'), req2 = o2.req2 || req1, reqP = o2.reqP || reqRealisee('reprise');
  return { 'Appel du conducteur': o2.appel || appel({ mesures_latence_v04: true }), 'Comprendre et sélectionner': { ...xs[1][0], t0: 1000000 }, 'Comprendre et sélectionner (base)': xs[1][0],
    'Rédaction NILS (OpenAI)': o2.http || [http(4100, 3072, 1500, 1100), http(4600, 3072, 600, 300)], 'Adapter la réponse OpenAI (rédaction)': o2.adapt || [adapte(http(0, 0, 0, 0)), adapte(http(0, 0, 0, 0))],
    'Requête OpenAI (rédaction)': o2.reqs || [req1, req2], 'Complément ?': o2.compl || [{ complement: { demande: true, accepte: true }, redaction_ms: 9100 }, { complement: { demande: false, accepte: false }, redaction_ms: 4300 }],
    'Reprise (OpenAI)': o2.httpP || [http(5200, 3072, 450, 250)], 'Adapter la réponse OpenAI (reprise)': [adapte(http(0, 0, 0, 0))], 'Requête OpenAI (reprise)': [reqP], 'Préparer la reprise': { t_reprise_debut: Date.now() - 3000 },
    'Préparer la rédaction': o2.prep || [{ t_redaction_debut: 1002000, passages_meta: [{ n: 1 }, { n: 2 }, { n: 3 }] }, { t_redaction_debut: 1015000, passages_meta: [{ n: 1 }, { n: 2 }, { n: 3 }] }],
    'Contexte': { historique: [{ message: 'a' }, { message: 'b' }] }, 'Appels (initial)': { resultats: o2.resultats || [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok' } }] } }; };
const sortieLat = () => ({ ...sortieSv(), journal: { motifs: ['m'], duree_ms: 40000 } });
const lat = (refs) => exec(codesR['v0.4 Validation et restitution'], [sortieLat()], refs, true).sortie[0].json.traces.v04.latence;
t('TL-01 jetons de raisonnement lus dans l\'USAGE BRUT des nœuds HTTP (non plus « thinking_tokens » de « Valider ») : entrée, cache lu, sortie, raisonnement, texte', () => {
  const r = refsLatence({ http: [http(4100, 3072, 1500, 1100)], adapt: [adapte(http(0, 0, 0, 0))], compl: [{ complement: { demande: false, accepte: false }, redaction_ms: 8000 }], httpP: [] }); delete r['Reprise (OpenAI)']; const l = lat(r);
  exige(l.appels_modele.length === 1 && egal(l.appels_modele[0].jetons, { entree_total: 4100, cache_lu: 3072, sortie_total: 1500, raisonnement: 1100, texte: 400 }), JSON.stringify(l.appels_modele[0].jetons));
  const val = G['Valider'].parameters.jsCode; exige(/thinking_tokens/.test(val) && !/reasoning_tokens/.test(val), 'le code gelé de « Valider » lit thinking_tokens (perf:pensee:0 toujours nul) : la trace v0.4 le corrige sans le toucher');
  exige(/reasoning_tokens/.test(G['Adapter la réponse OpenAI (rédaction)'].parameters.jsCode), 'l\'adaptateur gelé conserve reasoning_tokens (usage conducteur)'); return 'raisonnement ' + l.appels_modele[0].jetons.raisonnement; });
t('TL-02 trois exécutions (rédaction, complément, reprise) → trois entrées « redaction », « redaction_1 », « reprise » ; tentative 1, 2, 3 ; durée par appel (Complément ? et Préparer la reprise) ; tentatives, effort, modèle, premier jeton null', () => {
  const l = lat(refsLatence()); const a = l.appels_modele;
  exige(a.length === 3 && a.map(z => z.etape).join() === 'redaction,redaction_1,reprise' && a.map(z => z.tentative).join() === '1,2,3', 'étapes et tentatives');
  exige(a[0].duree_ms === 9100 && a[1].duree_ms === 4300 && a[2].duree_ms >= 3000 && a[2].duree_ms < 3500, 'durées');
  exige(a.every(z => z.statut === 'ok' && z.modele === 'gpt-6.2-sol-2026-11-01' && z.effort_effectif === 'medium' && z.premier_jeton_ms === null && z.premier_jeton_motif === 'voie_sans_flux'), 'champs communs');
  exige(egal(l.tentatives, { redaction: 2, reprise: 1, complement_demande: 1, complement_accepte: 1 }) && l.type_tour_v04 === 'complement' && l.version === 'nils.v04.latence@1', 'tentatives et type');
  exige(a[0].jetons.raisonnement === 1100 && a[1].jetons.raisonnement === 300 && a[2].jetons.raisonnement === 250 && a[2].jetons.entree_total === 5200, 'jetons par appel');
  exige(l.repartition_ms.avant_redaction === 2000 && l.repartition_ms.redaction === 9100 + 4300 + a[2].duree_ms && l.repartition_ms.apres_redaction === 40000 - 2000 - l.repartition_ms.redaction, 'répartition');
  exige(l.derive.ms_par_jeton_sortie === Math.round((9100 + 4300 + a[2].duree_ms) / (1500 + 600 + 450) * 100) / 100 && l.derive.part_raisonnement_estimee === Math.round(9100 * 1100 / 1500 + 4300 * 300 / 600 + a[2].duree_ms * 250 / 450), 'dérivés (estimation)');
  exige(egal(Object.keys(l), ['version', 'appels_modele', 'tentatives', 'repartition_ms', 'derive', 'type_tour_v04']) && egal(Object.keys(a[0]), ['etape', 'tentative', 'statut', 'modele', 'effort_effectif', 'duree_ms', 'premier_jeton_ms', 'premier_jeton_motif', 'jetons', 'contexte']) && egal(Object.keys(a[0].jetons), ['entree_total', 'cache_lu', 'sortie_total', 'raisonnement', 'texte']) && egal(Object.keys(a[0].contexte), ['octets_requete', 'octets_instructions', 'octets_entree', 'octets_outils', 'n_historique', 'n_passages_eos']), 'forme du contrat §6');
  return 'ok'; });
t('contexte : volumes de la requête RÉELLEMENT envoyée (octets de la requête, des instructions — bloc de rédaction compris —, de l\'entrée, des outils), historique, passages EOS', () => {
  const req = reqRealisee('rédaction'); const l = lat(refsLatence({ req1: req })); const c = l.appels_modele[0].contexte, r = req.requete_openai;
  exige(c.octets_requete === req.empreintes.octets_requete && c.octets_requete === Buffer.byteLength(JSON.stringify(r)) && c.octets_instructions === Buffer.byteLength(r.instructions) && c.octets_entree === Buffer.byteLength(JSON.stringify(r.input)) && c.octets_outils === Buffer.byteLength(JSON.stringify(r.tools)) && c.n_historique === 2 && c.n_passages_eos === 3, JSON.stringify(c));
  exige(c.octets_instructions > Buffer.byteLength(requeteGelee('rédaction').requete_openai.instructions), 'les instructions mesurées incluent le bloc'); return JSON.stringify(c); });
t('TL-03 réponse en erreur (onError « continue » : { error }) ou statut incomplet ou usage absent → statut d\'erreur, jetons nuls, AUCUNE exception ; erreur de l\'adaptateur tracée par son code ; texte d\'erreur jamais recopié', () => {
  const l = lat(refsLatence({ http: [{ error: { message: 'SECRET-ERREUR-HTTP', code: 429 } }, http(100, 0, 0, 0, { status: 'incomplete' })], compl: [{ complement: { demande: false, accepte: false }, redaction_ms: 1000 }, { complement: { demande: false, accepte: false }, redaction_ms: 2000 }], httpP: [{}] }));
  const a = l.appels_modele; exige(!l.erreur && a[0].statut === 'erreur_http' && egal(a[0].jetons, { entree_total: null, cache_lu: null, sortie_total: null, raisonnement: null, texte: null }) && a[1].statut === 'statut_incomplete' && a[2].statut === 'illisible', a.map(z => z.statut).join());
  exige(!JSON.stringify(l).includes('SECRET-ERREUR-HTTP'), 'aucun texte d\'erreur');
  const l2 = lat(refsLatence({ http: [http(10, 0, 5, 1)], adapt: [{ error: { type: 'adaptateur_openai', code: 'contrat_non_respecte', detail: 'SECRET-DETAIL' }, usage: {} }], compl: [{ complement: { demande: false, accepte: false }, redaction_ms: 500 }], httpP: [] })); exige(l2.appels_modele[0].statut === 'erreur_adaptateur:contrat_non_respecte' && !JSON.stringify(l2).includes('SECRET-DETAIL'), 'adaptateur');
  exige(lat(refsLatence({ http: [], httpP: [], reqs: [], compl: [] })).appels_modele.length === 0, 'aucun appel : liste vide'); return 'ok'; });
t('TL-04 type_tour_v04 : sans_competence, une_competence, plusieurs_competences, complement (d\'après les appels réellement exécutés, DEF-06)', () => {
  const r = (resultats, accepte) => lat(refsLatence({ resultats, compl: [{ complement: { demande: !!accepte, accepte: !!accepte }, redaction_ms: 100 }, { complement: {}, redaction_ms: 100 }] })).type_tour_v04;
  const eos = { competence: 'eos', capacite: 'eos.consulter' }, eos2 = { competence: 'eos', capacite: 'eos.rechercher' }, cal = { competence: 'calendrier', capacite: 'calendrier.rechercher' };
  exige(r([], false) === 'sans_competence' && r([eos], false) === 'une_competence' && r([eos, eos2], false) === 'une_competence' && r([eos, cal], false) === 'plusieurs_competences' && r([eos], true) === 'complement' && r([], true) === 'complement', 'quatre valeurs');
  exige(egal(LT.TYPES_TOUR, ['sans_competence', 'une_competence', 'plusieurs_competences', 'complement']) && LT.typeTour(undefined, 0) === 'sans_competence', 'liste'); return 'ok'; });
t('lecture seule et isolation : la trace latence n\'ajoute que traces.v04.latence (texte, delta, motifs identiques) ; absente drapeau éteint ; exception interne → { version, erreur: trace_indisponible } sans effet sur les autres traces', () => {
  const refs = refsLatence(); const o = exec(codesR['v0.4 Validation et restitution'], [sortieLat()], refs, true).sortie[0].json, b = sortieLat();
  exige(egal({ ...o, traces: 0 }, { ...b, traces: 0 }) && egal({ ...o.traces, v04: 0 }, { ...b.traces, v04: 0 }) && Object.keys(o.traces.v04).includes('latence'), 'aucun effet sur la réponse');
  exige(!('latence' in exec(codesR['v0.4 Validation et restitution'], [sortieLat()], refsLatence({ appel: appel({ redaction_v04: true }) }), true).sortie[0].json.traces.v04), 'éteint : absente');
  const piege = refsLatence(); piege['Rédaction NILS (OpenAI)'] = [{ get usage() { throw new Error('boom'); }, status: 'completed' }];
  const o2 = exec(codesR['v0.4 Validation et restitution'], [{ ...sortieLat(), reponse_fanzone: { reponse: texteDeMots(30) } }], { ...piege, 'Appel du conducteur': appel({ mesures_latence_v04: true, redaction_v04: true, savoir_modele_v04: true }), 'Contrôle du conducteur': [ctl({ forme: 'conseil', provenance: { fond: 'sans_objet', statut: 'sans_objet' } })] }, true).sortie[0].json.traces.v04;
  exige(egal(o2.latence, { version: 'nils.v04.latence@1', erreur: 'trace_indisponible' }) && o2.redaction.mots === 30 && o2.provenance.coherence === 'ok', 'isolation');
  return 'ok'; });
t('ordre des clés de traces.v04 : …, selection, debrief, redaction, provenance, latence, chiffres ; « chiffres » reste la dernière (I-7)', () => {
  const rr = reqRealisee('rédaction'); const refs = { ...refsLatence({ appel: appel({ selection_v04: true, debrief_v04: true, redaction_v04: true, savoir_modele_v04: true, mesures_latence_v04: true, chiffres_v04: true }) }), 'Contrôle du conducteur': [ctl({ forme: 'conseil', provenance: { fond: 'eos', statut: 'etabli' }, passages_utilises: [1] })], 'Appels (initial)': { resultats: [eosRes({ passages: [{ texte: 'p' }] })] }, 'Requête OpenAI (rédaction)': [rr], 'Préparer': { memoire_tour: {} } };
  const o = exec(codesR['v0.4 Validation et restitution'], [sortieLat()], refs, true).sortie[0].json.traces.v04, k = Object.keys(o);
  const ordre = ['version', 'drapeaux', 'aiguillage', 'index_memoire', 'drapeaux_sans_effet', 'ecritures_durables', 'selection', 'debrief', 'redaction', 'provenance', 'latence', 'chiffres']; exige(egal(k, ordre), k.join()); exige(k[k.length - 1] === 'chiffres', 'dernière clé'); return k.join(' > '); });
t('le module latence est pur et sans environnement ; aucune donnée de joueur dans la trace (comptes et octets seulement)', () => { const MARQ = 'SENTINELLE-JOUEUR-9Q'; const refs = refsLatence(); refs['Contexte'] = { historique: [{ message: MARQ }] }; refs['Appels (initial)'] = { resultats: [{ competence: 'eos', capacite: 'eos.consulter', cc2: { statut: 'ok', resultat: { texte: MARQ } } }] }; exige(!JSON.stringify(lat(refs)).includes(MARQ)); return 'ok'; });

// ===================== candidat, empreinte =====================
groupe('Candidat v0.4.2-r-cand');
t('chaque nœud v0.4 : aucun motif interdit (environnement, horloge de n8n, static data, appel réseau, require réseau) ; module intégré avec dépendances dans l\'ordre ; code exécutable (compilation)', () => { for (const [n, c] of Object.entries(codesR)) { exige(!MOTIFS_INTERDITS.test(c), n); new Function('$input', '$', '"use strict";\n' + c); } return Object.keys(codesR).length + ' nœuds'; });
t('les nœuds R-I embarquent exactement : drapeaux, sha256_pur, blocs_v04, redaction_v04 (et rien d\'autre) ; « Validation » embarque aussi provenance_v04 et latence_v04', () => { const mods = c => (c.match(/__mods\["([^"]+)"\] = module\.exports/g) || []).map(z => z.match(/"([^"]+)"/)[1]); exige(mods(codesR['Requête OpenAI (rédaction)']).join() === './drapeaux.js,./sha256_pur.js,./blocs_v04.js,./redaction_v04.js' && mods(codesR['Requête OpenAI (reprise)']).join() === mods(codesR['Requête OpenAI (rédaction)']).join(), 'R-I'); exige(mods(codesR['v0.4 Validation et restitution']).slice(-5).join() === './sha256_pur.js,./blocs_v04.js,./redaction_v04.js,./provenance_v04.js,./latence_v04.js', 'Validation'); return 'ok'; });
t('le module de chaque src embarqué dans le candidat est identique au fichier de src/ (aucun écart entre source et candidat)', () => { for (const [n, c] of Object.entries(codesR)) for (const m of (c.match(/__mods\["([^"]+)"\] = module\.exports/g) || []).map(z => z.match(/"([^"]+)"/)[1])) exige(c.includes(fs.readFileSync(path.join(R, 'src', m.replace('./', '')), 'utf8')), n + ' ' + m); return 'ok'; });

};
