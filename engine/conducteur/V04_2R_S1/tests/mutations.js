// NILS — HYB-S1, S1-9 : mutations ciblées du candidat, appliquées EN MÉMOIRE au code des nœuds (aucun fichier modifié), puis rejeu des contrôles de tests_releve.js.
// Une mutation est « détectée » si le contrôle attendu échoue. Épreuves de DEVOS ; celles de QUALYS sont distinctes.
// Usage : node mutations.js   (écrit PREUVES_MUTATIONS.txt)
'use strict';
const fs = require('fs'), path = require('path');
const { CONTROLES, passer, CAND } = require('./tests_releve.js');
const muter = paires => {
  const c = JSON.parse(JSON.stringify(CAND));
  for (const [de, vers] of paires) { let n = 0; for (const z of c.nodes) { const code = z.parameters && z.parameters.jsCode; if (typeof code === 'string' && code.includes(de)) { z.parameters.jsCode = code.split(de).join(vers); n++; } } if (!n) throw new Error('mutation sans cible : ' + de.slice(0, 60)); }
  return c;
};
const PRE = "releve_v04: ['redaction_v04', 'comprehension_v04']";
const FIN = 'return [{ json: { ...s, delta, journal: { ...s.journal, motifs }, traces: { ...s.traces, v04 } } }];';
const fuite = f => [[FIN, 'if (v04.releve) { const fu = JSON.stringify(v04.releve); ' + f + ' }\n' + FIN]];
const MUTATIONS = [
  ['prérequis comprehension_v04 retiré', [[PRE, "releve_v04: ['redaction_v04']"]], ['S1-3']],
  ['prérequis redaction_v04 retiré', [[PRE, "releve_v04: ['comprehension_v04']"]], ['S1-3']],
  ['réservé au banc retiré', [["'chiffres_v04', 'effort_bas_banc', 'releve_v04'];", "'chiffres_v04', 'effort_bas_banc'];"]], ['S1-3']],
  ['fuite du texte dans le delta', fuite("delta = [...(delta || []), { op: 'fait', cle: 'x', valeur: fu }];"), ['S1-5']],
  ['fuite du texte dans les motifs du journal', fuite('motifs.push(fu);'), ['S1-5']],
  ['fuite du texte dans la réponse servie', fuite('s.reponse_fanzone = { ...s.reponse_fanzone, reponse: s.reponse_fanzone.reponse + fu };'), ['S1-5']],
  ['drapeau éteint ignoré à la préparation et à la requête', [['if (D.d.releve_v04) j = ', 'if (D.d.redaction_v04) j = '], ['D.d.releve_v04 === true ? ', 'true ? ']], ['S1-2']],
  ['drapeau éteint ignoré à la trace', [['if (D.d.releve_v04) v04.releve = ', 'if (true) v04.releve = ']], ['S1-2']],
  ['« releve_v04: false » ajouté à la liste des drapeaux tracée', [['drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version }', 'drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version, releve_v04: D.d.releve_v04 }']], ['S1-2']],
  ['« releve_v04: false » écrit dans une sortie intermédiaire seulement', [['if (D.d.releve_v04) j = ', 'if (D.d.releve_v04 === false) j = { ...j, releve_v04: false };\nif (D.d.releve_v04) j = ']], ['S1-2']],
  ['« releve » placé après le texte', [["Object.assign({ releve: placeInitiale() }, p)", 'Object.assign({}, p, { releve: placeInitiale() })']], ['S1-4']],
  ['paragraphe altéré d\'un caractère', [['Avant d\'écrire, remplis le relevé.', 'Avant d\'écrire, remplis le relevé !']], ['S1-4']],
  ['schéma lu par l\'adaptateur contraint (un relevé non conforme ferait refuser la réponse)', [['const placeInitiale = () => ({});', "const placeInitiale = () => ({ type: 'string' });"]], ['S1-6']],
  ['relevé du complément non tracé', [["['complement', passage('Adapter la réponse OpenAI (rédaction)', 1)], ", '']], ['S1-7']]
];
const lignes = [];
let ok = 0;
for (const [nom, paires, attendus] of MUTATIONS) {
  const echecs = passer(CONTROLES, muter(paires)).filter(r => !r.ok).map(r => r.id);
  const vu = attendus.every(a => echecs.includes(a)); if (vu) ok++;
  lignes.push((vu ? '[DÉTECTÉE] ' : '[MANQUÉE] ') + nom + '  — contrôle visé ' + attendus.join() + ' ; en échec : ' + (echecs.join(', ') || 'aucun'));
}
const temoin = passer(CONTROLES, CAND).filter(r => !r.ok).length;
const texte = ['NILS HYB-S1 — mutations ciblées (DEVOS) — ' + ok + '/' + MUTATIONS.length + ' détectées ; témoin sans mutation : ' + temoin + ' échec', ''].concat(lignes).join('\n');
fs.writeFileSync(path.join(__dirname, 'PREUVES_MUTATIONS.txt'), texte + '\n');
console.log(texte);
process.exit(ok === MUTATIONS.length && temoin === 0 ? 0 : 1);
