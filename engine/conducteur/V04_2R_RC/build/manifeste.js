// Écrit MANIFESTE_SHA256_V2_RECOPIE.txt : empreinte de chaque fichier de ce dossier (hors manifeste). Aucun réseau. Usage : node manifeste.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), NOM = 'MANIFESTE_SHA256_V2_RECOPIE.txt';
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const parcourir = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? parcourir(path.join(d, e.name)) : [path.join(d, e.name)]));
const lignes = parcourir(R).map(f => './' + path.relative(R, f).split(path.sep).join('/')).filter(n => n !== './' + NOM).sort().map(n => sha(path.join(R, n)) + '  ' + n);
fs.writeFileSync(path.join(R, NOM), lignes.join('\n') + '\n');
const rapport = path.join(R, '..', '..', '..', 'preparation', 'CONVERGENCE_V2', 'V2-RECOPIE_rapport.md');
console.log([...lignes, sha(path.join(R, NOM)) + '  ./' + NOM, sha(rapport) + '  preparation/CONVERGENCE_V2/V2-RECOPIE_rapport.md'].join('\n'));
