import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { patchCalendrierL4, patchRacL4, chiffrerCheminsL4 } from './greffe_l4_calendrier.mjs';

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'engine', 'alpha', 'backups', 'sprint1_ref_2026-12-06');
const OUT_DIR = process.argv[2] || path.join(ROOT, 'engine', 'alpha', 'greffe_l4', 'candidats');

fs.mkdirSync(OUT_DIR, { recursive: true });

const calRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '03_calendrier_YruyAHdECJrL0ir5.json'), 'utf8'));
const racRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '02_conducteur_rac_MY2fCy2AQSrpmdli.json'), 'utf8'));

// Export strictement securise : MOTEUR_PARTAGE = false, POSITION_AUTORISEE = false
const outputs = [
  ['calendrier_l4_candidat.json', patchCalendrierL4(calRef, { moteurPartage: false, positionAutorisee: false })],
  ['rac_l4_candidat.json', patchRacL4(racRef)],
];

const manifest = {
  lot: 'L4_etape1_greffe_competitions_hors_ligne',
  statut: 'HORS_LIGNE_NON_PUBLIE',
  reference_figee: 'sprint1_ref_2026-12-06 (0b0ccef)',
  drapeaux_export: { MOTEUR_PARTAGE: false, POSITION_AUTORISEE: false },
  retours_arriere: {
    calendrier_YruyAHdECJrL0ir5: 'e7244917-de18-4779-be74-62b167bc94da',
    conducteur_rac_MY2fCy2AQSrpmdli: '60c116d2-7d3e-462d-b081-4c74e1defae5',
  },
  chiffrage_chemins: chiffrerCheminsL4(),
  fichiers: {},
};

for (const [name, obj] of outputs) {
  const full = path.join(OUT_DIR, name);
  const content = JSON.stringify(obj, null, 2) + '\n';
  fs.writeFileSync(full, content, 'utf8');
  const sha = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
  manifest.fichiers[name] = { octets: Buffer.byteLength(content, 'utf8'), sha256: sha };
  console.log(`${name} -> ${sha} (${Buffer.byteLength(content, 'utf8')} B)`);
}

fs.writeFileSync(path.join(OUT_DIR, 'MANIFEST_L4.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Manifest ecrit dans ${path.join(OUT_DIR, 'MANIFEST_L4.json')}`);
