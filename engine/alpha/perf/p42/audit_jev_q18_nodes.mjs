// NILS ENGINE — Audit lecture seule des nœuds RAC qui filtrent sur contrat/version JEV
import fs from 'node:fs';

const [racPath] = process.argv.slice(2);
if (!racPath) {
  console.error('Usage: node audit_jev_q18_nodes.mjs <rac_export.json>');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(racPath, 'utf8'));
const w = raw.workflow || raw;
const targets = [
  'Comprendre et sélectionner',
  'v0.4 Aiguillage',
  'Préparer la rédaction',
  'v0.4 Validation et restitution',
  'Choisir la voie',
  'Garde calendrier parasite',
  'Enrichir MNÉMO'
];

console.log('=== AUDIT JEV DANS TOUS LES NOEUDS RAC ===');
for (const n of w.nodes) {
  const txt = JSON.stringify(n.parameters || {});
  const hasQ17 = txt.includes('jev_q17');
  const hasQ18 = txt.includes('jev_q18');
  const hasVersionNonAcc = txt.includes('version_non_acceptee');
  const hasQualMotif = txt.includes('qualification_motif');
  if (targets.includes(n.name) || hasQ17 || hasQ18 || hasVersionNonAcc || hasQualMotif) {
    console.log(`\nNODE: ${n.name} (${n.type})`);
    console.log(`  jev_q17: ${hasQ17}, jev_q18: ${hasQ18}, version_non_acceptee: ${hasVersionNonAcc}, qualification_motif: ${hasQualMotif}`);
    const code = n.parameters?.jsCode || n.parameters?.jsonOutput || '';
    if (code) {
      const lines = code.split('\n');
      lines.forEach((l, i) => {
        if (/jev_q1[78]|version_non_acceptee|qualification\.contrat|qualification\.version|qualification_motif|CONTRAT_JEV|VERSION_JEV/i.test(l)) {
          console.log(`  L${i + 1}: ${l.trim().slice(0, 220)}`);
        }
      });
    }
  }
}
