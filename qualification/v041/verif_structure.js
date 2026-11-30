// NILS ENGINE - QUALYS - QUAL-V041. Verification structurelle independante du candidat v0.4.1 contre l'export gele et le candidat v0.4.0 (CA-3,
// AV-1 v1.1 sect. 3, ENG-06 v1.1 sect. 3). Lecture seule. Comparaison par identifiant de noeud (les noms peuvent etre renommes).
// Usage : node verif_structure.js <racine_extraction>
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x);
const R = path.resolve(process.argv[2]);
const E = p => path.join(R, 'engine', 'conducteur', p);
const lire = f => { const b = fs.readFileSync(E(f)); return { b, j: JSON.parse(b) }; };
const G = lire('CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const C0 = lire('V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json');
const C1 = lire('V04_1/candidat/workflow_conducteur_v0_4_1_cand.json');
const out = { empreintes: { gel: sha(G.b), v040: sha(C0.b), v041: sha(C1.b) }, noeuds: { gel: G.j.nodes.length, v040: C0.j.nodes.length, v041: C1.j.nodes.length } };
// 1. noeuds geles retrouves par id, identiques hors nom
const parId = w => Object.fromEntries(w.nodes.map(n => [n.id, n]));
const I1 = parId(C1.j);
const geles = { identiques: 0, renommes: [], differents: [], absents: [] };
for (const n of G.j.nodes) {
  const m = I1[n.id];
  if (!m) { geles.absents.push(n.name); continue; }
  const a = { ...n }, b = { ...m }; delete a.name; delete b.name; delete a.position; delete b.position;
  if (canon(a) !== canon(b)) geles.differents.push(n.name); else geles.identiques++;
  if (n.name !== m.name) geles.renommes.push(n.name + ' -> ' + m.name);
}
out.noeuds_geles = geles;
// 2. noeuds ajoutes (absents du gel) ; noeuds v0.4.0 non geles : identiques dans v0.4.1 ?
const idsGel = new Set(G.j.nodes.map(n => n.id));
const ajoutes = C1.j.nodes.filter(n => !idsGel.has(n.id));
const I0 = parId(C0.j);
out.ajoutes = ajoutes.map(n => ({ nom: n.name, type: n.type.split('.').pop(), dans_v040: !!I0[n.id], code_identique_v040: I0[n.id] ? canon(I0[n.id].parameters) === canon(n.parameters) : null }));
// 3. connexions : court-circuit des noeuds ajoutes (chacun a un seul successeur sur la branche 0 ; l'IF terminal suit sa branche 1) et
//    retour aux noms geles ; on doit retrouver exactement les connexions gelees.
const nomGelDe = Object.fromEntries(C1.j.nodes.filter(n => idsGel.has(n.id)).map(n => [n.name, G.j.nodes.find(g => g.id === n.id).name]));
const estAjoute = nm => ajoutes.some(n => n.name === nm);
const CC = C1.j.connections;
const suivant = nm => { const br = CC[nm].main; const k = nm === 'v0.4 Aiguillage seul ?' ? 1 : 0; return br[k][0].node; };
const resoudre = nm => { let x = nm, g = 0; while (estAjoute(x)) { x = suivant(x); if (++g > 10) throw new Error('boucle'); } return x; };
const reconst = {};
for (const [src, v] of Object.entries(CC)) {
  if (estAjoute(src)) continue;
  reconst[nomGelDe[src]] = { main: (v.main || []).map(br => (br || []).map(e => ({ ...e, node: nomGelDe[resoudre(e.node)] }))) };
}
out.connexions_gelees_retrouvees = canon(reconst) === canon(G.j.connections);
// 4. identite du candidat
out.candidat = { nom: C1.j.name, actif: C1.j.active, callerPolicy: C1.j.settings.callerPolicy, callerIds: C1.j.settings.callerIds, id_present: 'id' in C1.j };
// 5. recherche EX-3 simplifiee sur le code des noeuds ajoutes (hors commentaires de ligne)
const MOTIFS = [/\$env/, /\$now/, /getWorkflowStaticData/, /\bfetch\s*\(/, /https?:\/\//, /this\.helpers/, /require\(\s*['"](?:https?|net|tls|dns|child_process|fs|worker_threads)['"]/, /\bprocess\./, /\bimport\s*\(/, /globalThis/, /\beval\s*\(/];
out.ex3_noeuds_ajoutes = {};
for (const n of ajoutes.filter(n => n.parameters && n.parameters.jsCode)) {
  const code = n.parameters.jsCode.split('\n').map(l => l.replace(/\/\/.*$/, '')).join('\n');
  out.ex3_noeuds_ajoutes[n.name] = MOTIFS.filter(re => re.test(code)).map(String);
}
console.log(JSON.stringify(out, null, 1));
