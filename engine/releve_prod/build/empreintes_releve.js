// REL-AN (D-489) : empreintes SHA-256 des fichiers produits et des sept CSV du relevé. Hors ligne.
//   node empreintes_releve.js           écrit engine\releve_prod\EMPREINTES_RELEVE.txt (échec s'il existe)
//   node empreintes_releve.js --verif   compare, n'écrit rien
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const R = path.resolve(__dirname, '..');
const DEPOT = path.resolve(R, '..', '..');
const SORTIE = path.join(R, 'EMPREINTES_RELEVE.txt');
const M = '20261204_02d_eos_definer_sans_public_';
const SQL = ['01_fanzone_verif_ma_fiche', '02_fanzone_inscription', '03_eos_inscriptions', '04_eos_verif_inscriptions', '05_fanzone_controle_C',
  '06_eos_controle_C', '07_fanzone_porte_identite', '08_fanzone_porte_index', '09_fanzone_refus', '90_fanzone_coupure', '91_eos_coupure'];
const GROUPES = [
  ['Migration 02d et retour (après appelants)', [M + 'NON_APPLIQUEE.sql', M + 'RETOUR.sql'].map(f => path.join(R, f))],
  ['SQL de la procédure (éditeur)', SQL.map(f => path.join(R, 'sql', f + '.sql'))],
  ['Sorties brutes du générateur (NE PAS JOUER)', [M + 'NON_APPLIQUEE.sql', M + 'RETOUR.sql'].map(f => path.join(R, 'genere_brut', f))],
  ['Documents', [path.join(R, 'ANALYSE.md'), path.join(DEPOT, 'preparation', 'SOURCES', 'PROC-UNIQUE.md')]],
  ['Scripts', ['analyser_releve.js', 'ajuster_02d_appelants.js', 'empreintes_releve.js'].map(f => path.join(R, 'build', f))],
  ['Relevés de production (entrées)', ['FZ_Q1', 'FZ_Q2', 'FZ_Q3', 'EOS_Q1', 'EOS_Q2', 'EOS_Q3', 'EOS_APPELANTS'].map(f => 'C:\\NILS\\depot_cartes\\releve\\' + f + '.csv')],
];
const texte = GROUPES.map(([t, l]) => '# ' + t + '\n' + l.map(f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') + '  ' + f).join('\n')).join('\n\n') + '\n';

if (process.argv[2] === '--verif') {
  const lu = fs.readFileSync(SORTIE, 'utf8');
  if (lu === texte) console.log('aucun écart');
  else { for (const l of texte.split('\n')) if (l && !lu.includes(l)) console.log('ÉCART ' + l); process.exitCode = 1; }
} else {
  fs.writeFileSync(SORTIE, texte, { flag: 'wx' });
  console.log(texte);
}
