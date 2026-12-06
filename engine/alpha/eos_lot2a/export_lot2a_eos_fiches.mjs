import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_EOS_FICHES_PLACEHOLDER,
  buildEosFichesWorkflow,
  patchPasserelleLot2a,
  patchAppelsLot2a,
} from './lot2a_eos_fiches.mjs';

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'engine', 'alpha', 'backups', 'sprint1_ref_2026-12-06');
const OUT_DIR = process.argv[2] || path.join(ROOT, 'engine', 'alpha', 'eos_lot2a', 'candidats');
const EOS_ID = process.argv[3] || DEFAULT_EOS_FICHES_PLACEHOLDER;

fs.mkdirSync(OUT_DIR, { recursive: true });

const passerelleRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '07_passerelle_TQj1bKR4fn6kao6t.json'), 'utf8'));
const appelsRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '04_appels_o0MVV1XOixXN3S18.json'), 'utf8'));

const outputs = [
  ['eos_fiches_lot2a.json', buildEosFichesWorkflow()],
  ['passerelle_lot2a.json', patchPasserelleLot2a(passerelleRef, EOS_ID)],
  ['appels_lot2a.json', patchAppelsLot2a(appelsRef, EOS_ID)],
];

const manifest = {
  lot: '2A_restreint_conseil_fiches_seul',
  statut: 'HORS_LIGNE_NON_PUBLIE',
  eos_fiches_id_cible: EOS_ID,
  reference_figee: 'sprint1_ref_2026-12-06 (0b0ccef)',
  retours_arriere: {
    passerelle_TQj1bKR4fn6kao6t: '4d14030e-b033-4437-b252-81b239dc4c85',
    appels_o0MVV1XOixXN3S18: '6c551bba-571f-46b2-8c11-2e3b84997890',
    sql_eos: 'engine/alpha/eos_lot2a/sql/01b_nils_consultation_eos_lot2a_RETOUR.sql',
  },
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

for (const sqlName of [
  '01_nils_consultation_eos_lot2a_NON_APPLIQUEE.sql',
  '01b_nils_consultation_eos_lot2a_RETOUR.sql',
  '02_test_refus_eos_lot2a.sql',
]) {
  const full = path.join(ROOT, 'engine', 'alpha', 'eos_lot2a', 'sql', sqlName);
  const content = fs.readFileSync(full, 'utf8');
  const sha = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
  manifest.fichiers[sqlName] = { octets: Buffer.byteLength(content, 'utf8'), sha256: sha };
  console.log(`${sqlName} -> ${sha} (${Buffer.byteLength(content, 'utf8')} B)`);
}

fs.writeFileSync(path.join(OUT_DIR, 'MANIFEST_LOT2A.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Manifest ecrit dans ${path.join(OUT_DIR, 'MANIFEST_LOT2A.json')}`);
