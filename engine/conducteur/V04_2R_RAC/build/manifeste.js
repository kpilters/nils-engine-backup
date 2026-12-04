// RAC-D — manifeste des empreintes des fichiers livrés (ce dossier, plus extraction et relevé sous preparation/RACCORD/D1). Usage : node manifeste.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), D1 = path.join(R, '..', '..', '..', 'preparation', 'RACCORD', 'D1');
const SORTIE = 'MANIFESTE_SHA256_RAC.txt';
const parcourir = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? parcourir(path.join(d, e.name)) : [path.join(d, e.name)]));
const depot = path.join(R, '..', '..', '..');
const lignes = [...parcourir(R), ...parcourir(D1)].filter(f => path.basename(f) !== SORTIE)
  .map(f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') + '  ' + path.relative(depot, f).split(path.sep).join('/')).sort((a, b) => a.slice(66).localeCompare(b.slice(66)));
fs.writeFileSync(path.join(R, SORTIE), lignes.join('\n') + '\n');
console.log(lignes.length + ' fichiers');
