// NILS — V2-RECOPIE : non-régression. Exécute SANS LA MODIFIER la suite existante V04_2R/tests/run_tests_hors_ligne.js (V-0, héritée, étape 1),
// sur le candidat de base (0da0d185…) ou sur le candidat V2-RECOPIE. Toute écriture visant V04_2R est détournée vers ./non_regression/<cible>/ ;
// toute autre écriture est refusée. En mode « rc », seules les lectures des deux fichiers de candidat sont remplacées par ceux de V04_2R_RC,
// et la source du module neuf « recopie_v04.js » (absente de V04_2R/src) est lue dans V04_2R_RC/src. En « rc », des divergences sont attendues :
// elles sont expliquées par run_tests_recopie.js (groupe « non-régression »), sortie 1.
// Aucun réseau, aucune base, aucun modèle, aucun attendu modifié. Usage : node non_regression.js base|rc
'use strict';
const fs = require('fs'), path = require('path');
const cible = process.argv[2];
if (cible !== 'base' && cible !== 'rc') throw new Error('usage : node non_regression.js base|rc');
const RC = path.join(__dirname, '..'), BASE = path.join(RC, '..', 'V04_2R'), SORTIE = path.join(__dirname, 'non_regression', cible);
const cle = f => path.resolve(String(f)).toLowerCase();
fs.mkdirSync(SORTIE, { recursive: true });
const ecrire = fs.writeFileSync.bind(fs), lire = fs.readFileSync.bind(fs);
const detournes = [];
fs.writeFileSync = (f, ...r) => {
  if (!cle(f).startsWith(cle(BASE) + path.sep)) throw new Error('écriture hors périmètre refusée : ' + f);
  const vers = path.join(SORTIE, path.basename(String(f)));
  detournes.push(path.basename(vers));
  return ecrire(vers, ...r);
};
for (const n of ['appendFileSync', 'writeFile', 'appendFile', 'createWriteStream', 'mkdirSync', 'renameSync', 'unlinkSync', 'rmSync', 'rmdirSync', 'copyFileSync', 'truncateSync', 'openSync'])
  { const o = fs[n].bind(fs); fs[n] = (...a) => { if (n === 'openSync' && (a[1] === undefined || a[1] === 'r' || a[1] === 0)) return o(...a); throw new Error('écriture refusée : ' + n); }; }
if (cible === 'rc') {
  const remplace = new Map(['workflow_conducteur_v0_4_2r_cand.json', 'codes_noeuds_v04.json'].map(n => [cle(path.join(BASE, 'candidat', n)), path.join(RC, 'candidat', n.replace('v0_4_2r_cand', 'v0_4_2r_rc_cand'))]));
  remplace.set(cle(path.join(BASE, 'src', 'recopie_v04.js')), path.join(RC, 'src', 'recopie_v04.js'));   // module neuf : source hors de V04_2R
  fs.readFileSync = (f, ...r) => lire(typeof f === 'string' && remplace.has(cle(f)) ? remplace.get(cle(f)) : f, ...r);
}
process.on('exit', code => console.log('cible ' + cible + ' ; code de sortie ' + code + ' ; écritures détournées vers ' + SORTIE + ' : ' + detournes.join(', ')));
require(path.join(BASE, 'tests', 'run_tests_hors_ligne.js'));
