'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const { assembleAll, FONCTIONS_MODE_L, readSourceStripped } = require('./assembler_bases.js');

const BASES_DIR = __dirname;
const REPO_ROOT = path.resolve(BASES_DIR, '..', '..', '..');
const DEPOT_MIG = path.resolve(REPO_ROOT, '..', 'depot_cartes', 'core', 'consultation', 'corrections', 'migrations');
const IDENT_MIG = path.join(REPO_ROOT, 'engine', 'identite', 'migrations');
const RELEVE_DIR = path.join(REPO_ROOT, 'engine', 'releve_prod');
const RELEVE_SQL = path.join(RELEVE_DIR, 'sql');

const ALL_SQL = [
  'ALPHA_FZ_A.sql',
  'ALPHA_FZ_B.sql',
  'ALPHA_EOS.sql',
  'ALPHA_FZ_COUPURE.sql',
  'ALPHA_EOS_COUPURE.sql',
  'ALPHA_FZ_RETOUR.sql',
  'ALPHA_EOS_RETOUR.sql'
];

const MODE_A_SIGNATURES = [
  'public.nils_merite(jsonb,jsonb)',
  'public.nils_dossier(jsonb)',
  'public.chat_carte_tour(text,integer)',
  'public.chat_records(integer)',
  'public.chat_repartition_scores(date,date,text,uuid)',
  'public.chat_zone_score(date,date,text)',
  'public.chat_lecture_index(uuid,date,date,text,numeric,numeric)',
  'public.chat_trajet_index(numeric,numeric)',
  'public.proto_dossier_joueur(uuid)'
];

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  process.stdout.write(`[OK] ${name}\n`);
}

function sha256File(p) {
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

function countStandalone(content, keyword) {
  const re = new RegExp(`^\\s*${keyword};\\s*$`, 'i');
  return content.split('\n').filter((l) => re.test(l)).length;
}

// 1. Determinisme : deux assemblages identiques octet-a-octet entre eux et avec le disque
test('1. Assemblage deterministe (2 runs identiques octet-a-octet + egal au disque)', () => {
  const tmp1 = fs.mkdtempSync(path.join(os.tmpdir(), 'nils-alpha-b1-'));
  const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nils-alpha-b2-'));
  try {
    assembleAll(tmp1);
    assembleAll(tmp2);
    for (const f of [...ALL_SQL, 'EMPREINTES_BASES.txt']) {
      const b1 = fs.readFileSync(path.join(tmp1, f));
      const b2 = fs.readFileSync(path.join(tmp2, f));
      const bd = fs.readFileSync(path.join(BASES_DIR, f));
      assert.strictEqual(Buffer.compare(b1, b2), 0, `Diff entre run 1 et run 2 sur ${f}`);
      assert.strictEqual(Buffer.compare(b1, bd), 0, `Diff entre run et disque sur ${f}`);
    }
  } finally {
    fs.rmSync(tmp1, { recursive: true, force: true });
    fs.rmSync(tmp2, { recursive: true, force: true });
  }
});

// 2. Presence a l'octet de chaque source (hors begin/commit/set transaction)
test('2. Sources presentes a l octet (hors begin;/commit;/set transaction)', () => {
  const checks = [
    ['ALPHA_FZ_A.sql', path.join(DEPOT_MIG, '20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql')],
    ['ALPHA_FZ_A.sql', path.join(IDENT_MIG, '20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql')],
    ['ALPHA_FZ_A.sql', path.join(RELEVE_SQL, '02_fanzone_inscription.sql')],
    ['ALPHA_FZ_B.sql', path.join(RELEVE_DIR, '20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql')],
    ['ALPHA_FZ_B.sql', path.join(IDENT_MIG, '20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql')],
    ['ALPHA_FZ_B.sql', path.join(RELEVE_SQL, '02_fanzone_inscription.sql')],
    ['ALPHA_EOS.sql', path.join(DEPOT_MIG, '20261204_02_eos_engine_NON_APPLIQUEE.sql')],
    ['ALPHA_EOS.sql', path.join(IDENT_MIG, '20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql')],
    ['ALPHA_EOS.sql', path.join(RELEVE_DIR, '20261204_02d_eos_definer_sans_public_NON_APPLIQUEE.sql')],
    ['ALPHA_FZ_COUPURE.sql', path.join(RELEVE_SQL, '90_fanzone_coupure.sql')],
    ['ALPHA_EOS_COUPURE.sql', path.join(RELEVE_SQL, '91_eos_coupure.sql')],
    ['ALPHA_FZ_RETOUR.sql', path.join(DEPOT_MIG, '20261204_01b_fanzone_nils_consultation_RETOUR.sql')],
    ['ALPHA_EOS_RETOUR.sql', path.join(IDENT_MIG, '20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql')],
    ['ALPHA_EOS_RETOUR.sql', path.join(DEPOT_MIG, '20261204_02c_eos_engine_DESTRUCTION_RETOUR.sql')]
  ];
  for (const [outName, srcPath] of checks) {
    const outContent = fs.readFileSync(path.join(BASES_DIR, outName), 'utf8');
    const srcStripped = readSourceStripped(srcPath);
    assert.ok(outContent.includes(srcStripped), `Source absente a l'octet dans ${outName} : ${srcPath}`);
  }
});

// 3. Une seule transaction (un seul begin; et un seul commit;) par fichier
test('3. Une seule transaction (begin; / commit;) dans chacun des 7 fichiers', () => {
  for (const f of ALL_SQL) {
    const c = fs.readFileSync(path.join(BASES_DIR, f), 'utf8');
    assert.strictEqual(countStandalone(c, 'begin'), 1, `Nombre de begin; != 1 dans ${f}`);
    assert.strictEqual(countStandalone(c, 'commit'), 1, `Nombre de commit; != 1 dans ${f}`);
  }
});

// 4. Porte identite en dernier dans ALPHA_FZ_A.sql et ALPHA_FZ_B.sql
test('4. Verification porte consulter(<MON_COMPTE>, identite) en dernier avant commit;', () => {
  for (const f of ['ALPHA_FZ_A.sql', 'ALPHA_FZ_B.sql']) {
    const c = fs.readFileSync(path.join(BASES_DIR, f), 'utf8');
    const idxPorte = c.lastIndexOf("nils_consultation.consulter('<MON_COMPTE>'::uuid, 'identite', '{}'::jsonb)");
    const idxCommit = c.lastIndexOf('\ncommit;\n');
    assert.ok(idxPorte > 0, `Appel consulter identite absent de ${f}`);
    assert.ok(idxCommit > idxPorte, `commit; n'est pas apres consulter identite dans ${f}`);
    const afterPorte = c.slice(idxPorte, idxCommit);
    assert.ok(!/\b(create|alter|grant|revoke|insert|update|delete|drop)\b/i.test(afterPorte),
      `Instruction SQL inattendue apres consulter identite dans ${f}`);
  }
});

// 5. Aucun mot de passe ni UUID reel
test('5. Aucun mot de passe actif ni UUID reel dans les 7 fichiers', () => {
  const uuidRe = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  for (const f of ALL_SQL) {
    const c = fs.readFileSync(path.join(BASES_DIR, f), 'utf8');
    assert.ok(!uuidRe.test(c), `UUID detecte dans ${f}`);
    const nonComment = c.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
    assert.ok(!/\bpassword\b/i.test(nonComment), `Mot password hors commentaire dans ${f}`);
  }
});

// 6. Jamais 02a, genere_brut, ni 02c hors ALPHA_EOS_RETOUR.sql
test('6. Aucune reference a 02a, genere_brut, ni 02c hors ALPHA_EOS_RETOUR.sql', () => {
  for (const f of ALL_SQL) {
    const c = fs.readFileSync(path.join(BASES_DIR, f), 'utf8');
    assert.ok(!c.includes('genere_brut'), `genere_brut detecte dans ${f}`);
    assert.ok(!c.includes('02a_eos_nils_consultation'), `02a detecte dans ${f}`);
    if (f !== 'ALPHA_EOS_RETOUR.sql') {
      assert.ok(!c.includes('02c_eos_engine'), `02c detecte hors retour EOS dans ${f}`);
    }
  }
  const eos = fs.readFileSync(path.join(BASES_DIR, 'ALPHA_EOS.sql'), 'utf8');
  assert.ok(!/insert\s+into\s+engine\.tarifs_modeles/i.test(eos), 'ALPHA_EOS.sql ne doit pas inserer de tarifs');
});

// 7. Liste exacte des 25 fonctions mode L + mon_joueur_id(), 0 mode A (§6.1 point 2)
test('7. Liste EXECUTE nils_deploiement_fz = 25 mode L + analytics.mon_joueur_id(), 0 mode A', () => {
  assert.strictEqual(FONCTIONS_MODE_L.length, 26, 'Attendu 25 mode L + 1 mon_joueur_id = 26');
  for (const f of ['ALPHA_FZ_A.sql', 'ALPHA_FZ_B.sql']) {
    const c = fs.readFileSync(path.join(BASES_DIR, f), 'utf8');
    const m = c.match(/-- Droits hors schema[\s\S]*?foreach s in array array\[([\s\S]*?)\n  \]/);
    assert.ok(m, `Bloc grant mode L introuvable dans ${f}`);
    const block = m[1];
    const sigs = [...block.matchAll(/'([^']+)'/g)].map((x) => x[1]);
    assert.strictEqual(sigs.length, 26, `Nombre de signatures != 26 dans ${f}`);
    assert.deepStrictEqual(sigs, FONCTIONS_MODE_L, `Signatures mode L differentes dans ${f}`);
    for (const ma of MODE_A_SIGNATURES) {
      assert.ok(!sigs.includes(ma), `Fonction mode A interdite presente : ${ma}`);
    }
  }
});

// 8. Tolerance net._http_response / net.http_request_queue sur FZ seul, absente d'EOS
test('8. Exception nommee net sur FanZone uniquement, absente d EOS', () => {
  for (const f of ['ALPHA_FZ_A.sql', 'ALPHA_FZ_B.sql']) {
    const c = fs.readFileSync(path.join(BASES_DIR, f), 'utf8');
    assert.ok(c.includes("n.nspname = 'net' and c.relname in ('_http_response', 'http_request_queue')"),
      `Exception net absente de ${f}`);
  }
  const eos = fs.readFileSync(path.join(BASES_DIR, 'ALPHA_EOS.sql'), 'utf8');
  assert.ok(!eos.includes('_http_response') && !eos.includes('http_request_queue'),
    'Exception net ne doit pas figurer dans ALPHA_EOS.sql');
});

// 9. EMPREINTES_BASES.txt correspond exactement aux 7 fichiers produits
test('9. EMPREINTES_BASES.txt correspond aux 7 fichiers produits sur disque', () => {
  const emp = fs.readFileSync(path.join(BASES_DIR, 'EMPREINTES_BASES.txt'), 'utf8');
  const lines = emp.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
  assert.strictEqual(lines.length, ALL_SQL.length, 'Nombre d empreintes != 7');
  for (let i = 0; i < ALL_SQL.length; i++) {
    const [hash, name] = lines[i].split(/\s+/);
    assert.strictEqual(name, ALL_SQL[i]);
    assert.strictEqual(hash, sha256File(path.join(BASES_DIR, name)), `Empreinte fausse pour ${name}`);
  }
});

process.stdout.write(`\nSUCCES : ${passed}/${passed} essais bases Alpha passes.\n`);
