// NILS — HYB-APPEL P1 : assemble le banc = gabarit + module de garde embarqué. N'ÉCRIT AUCUN FICHIER ; aucun identifiant n'est ajouté.
// Usage : node assembler_banc.js              → workflow assemblé sur la sortie standard
//         node assembler_banc.js empreinte    → SHA-256 de cette sortie
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const BANC = path.join(__dirname, '..');
const MARQUE = '//{{MODULE_GARDE}}';
const EXPORT = '// ---- export ----';
const lire = f => fs.readFileSync(path.join(BANC, f), 'utf8').replace(/\r\n/g, '\n');

function assembler(gabarit, module_) {
  const i = module_.indexOf(EXPORT);
  if (i < 0 || /\brequire\(/.test(module_)) throw new Error('S1 banc : module de garde non embarquable');
  const corps = module_.slice(0, i).trimEnd();
  const w = JSON.parse(JSON.stringify(gabarit));
  let n = 0;
  for (const noeud of w.nodes) {
    const c = noeud.parameters && noeud.parameters.jsCode;
    if (typeof c === 'string' && c.startsWith(MARQUE)) { noeud.parameters.jsCode = c.replace(MARQUE, () => corps); n++; }
  }
  if (n !== 2) throw new Error('S1 banc : deux emplacements de module attendus, ' + n + ' trouvés');
  return w;
}
const construire = () => assembler(JSON.parse(lire('gabarit/workflow_banc_s1.gabarit.json')), lire('src/garde_banc_s1.js'));
const serialiser = w => JSON.stringify(w, null, 2) + '\n';
const empreinte = w => crypto.createHash('sha256').update(serialiser(w)).digest('hex');

module.exports = { assembler, construire, serialiser, empreinte };
if (require.main === module) {
  const w = construire();
  process.stdout.write(process.argv[2] === 'empreinte' ? empreinte(w) + '\n' : serialiser(w));
}
