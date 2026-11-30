// Génère src/blocs_v04.js à partir des deux blocs fencés du contrat ENG-09 v1 (§3.2 et §4) : transcription exacte, jamais retapée. Aucun appel, aucune écriture hors du fichier de sortie.
// Usage : node generer_blocs.js <CONTRAT_V042R_v1.md> <sortie blocs_v04.js>   — affiche les empreintes SHA-256 des deux textes de bloc (à comparer aux constantes de src/redaction_v04.js).
'use strict';
const fs = require('fs'), crypto = require('crypto');
const t = fs.readFileSync(process.argv[2], 'utf8').split('\n');
const blocs = [];
for (let i = 0; i < t.length; i++) if (t[i] === '```') { const j = t.indexOf('```', i + 1); blocs.push(t.slice(i + 1, j).join('\n')); i = j; }
const regles = blocs[0], savoir = blocs[2];
if (!regles || !savoir || !regles.startsWith('Forme de la réponse') || !savoir.startsWith('Savoir général (transitoire)')) throw new Error('blocs inattendus');
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const sortie = `// NILS — conducteur v0.4.2-r-cand — texte des deux blocs de rédaction (ENG-09, CONTRAT v1 §3.2 et §4 ; K3-2 et K3-3 accordés, D-103). Texte transcrit à l'identique du contrat (fences), jamais retapé.
// Constantes seulement. Le bloc est CONSTANT : un seul texte par combinaison de drapeaux (cache stable, C4-c) ; l'intention n'est jamais injectée dans les instructions.
'use strict';
const REGLES_FORME = ${JSON.stringify(regles)};
const PARAGRAPHE_SAVOIR = ${JSON.stringify(savoir)};
module.exports = { REGLES_FORME, PARAGRAPHE_SAVOIR };
`;
fs.writeFileSync(process.argv[3], sortie);
console.log(JSON.stringify({ regles_octets: Buffer.byteLength(regles), savoir_octets: Buffer.byteLength(savoir), sha_bloc_tour: sha(regles), sha_bloc_tour_savoir: sha(regles + '\n' + savoir) }));
