// NILS — empreinte canonique des sorties du harnais R3 (lecture seule). Retire les seuls champs non déterministes : execute_le (horodatage) et duree_us (mesure de temps).
// Usage : node empreinte_canonique_sorties_r3.js <sorties.json>
'use strict';
const fs = require('fs'), crypto = require('crypto');
const o = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
delete o.execute_le;
for (const c of o.cas) for (const t of c.tours) delete t.duree_us;
console.log(crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex'));
