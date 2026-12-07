/**
 * NILS ENGINE — R1 : Script de sauvegarde hors site (essai a blanc 100 % LOCAL)
 * Destination cible (sur GO ulterieur de Kris) : depot GitHub prive dedie (Option A uniquement).
 *
 * Ce script :
 *   - NE POUSSE RIEN et N'ECRIT RIEN EN LIGNE (100 % local).
 *   - Produit les bundles Git complets :
 *       1) C:\NILS\nils-engine (--branches --tags)
 *       2) C:\NILS\greffe-competitions\competitions-api-copie (--branches --tags, dont feat/l1 et feat/l2 @ 8bd1bc8)
 *   - Produit les archives ZIP hors-depot (exclusions strictes appliquees) :
 *       3) C:\NILS\greffe-competitions (docs/, etat_depart.md, deploiement_L3.md uniquement)
 *       4) C:\NILS\zeus-lab\expertise (non versionne)
 *   - Copie INVENTAIRE_CREDENTIALS_N8N.md (noms et usages uniquement, zero valeur).
 *   - Execute une analyse de secrets approfondie sur :
 *       - TOUT l'historique Git (git log --all -p) des 2 depots
 *       - TOUS les exports n8n (*.json sous backups/, eos_lot2a/candidats/, greffe_l4/candidats/)
 *       - TOUS les fichiers archives de greffe-competitions docs et zeus-lab/expertise
 *   - Calcule SHA256SUMS.txt et verifie les bundles via `git bundle verify`.
 */

import crypto from 'node:crypto';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

const DATE_TAG = new Date().toISOString().slice(0, 10);
const REPO_ENGINE = 'C:\\NILS\\nils-engine';
const REPO_GREFFE = 'C:\\NILS\\greffe-competitions\\competitions-api-copie';
const DIR_GREFFE_ROOT = 'C:\\NILS\\greffe-competitions';
const DIR_EXPERTISE = 'C:\\NILS\\zeus-lab\\expertise';
const INVENTAIRE_SRC = path.join(REPO_ENGINE, 'engine', 'alpha', 'backup_r1', 'INVENTAIRE_CREDENTIALS_N8N.md');

const OUT_DIR = process.argv[2] || path.join(REPO_ENGINE, '..', 'r1_dry_run_' + DATE_TAG);
fs.mkdirSync(OUT_DIR, { recursive: true });

// Exclusions strictes (chemins ou noms de fichiers jamais inclus)
const EXCLUDED_SEGMENTS = [
  'restreint',
  'acces',
  'node_modules',
  '.worktrees',
  '.git',
  'backup-prod-nils-golf',
  'credentials',
];
const EXCLUDED_FILE_RE = /(?:^|[\\/])(?:\.env(?:\..+)?|\.secrets|.*\.(?:pem|key|p12|pfx)|.*dump.*\.(?:sql|dump|gz|zip))$/i;

// Motifs de detection de secrets (jamais de valeur brute dans le rapport -> redaction systematique)
const SECRET_PATTERNS = [
  { id: 'openai_or_anthropic_key', re: /\bsk-(?:proj-|ant-|or-v1-)?[A-Za-z0-9_-]{20,}\b/g },
  { id: 'github_token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/g },
  { id: 'supabase_secret_or_pat', re: /\b(?:sbp_[A-Za-z0-9]{20,}|sb_secret_[A-Za-z0-9_-]{16,})\b/g },
  { id: 'jwt_token', re: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { id: 'aws_access_key', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'google_api_key', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'slack_token', re: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g },
  { id: 'private_key_block', re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/g },
  { id: 'postgres_uri_with_password', re: /postgres(?:ql)?:\/\/[^:\s'"`<>{}]+:[^@\s'"`<>{}]{6,}@[^\s'"`<>{}]+/gi },
  { id: 'hardcoded_bearer_token', re: /Bearer\s+(?!<|\$|{{|\[|YOUR_|EXEMPLE|TEST|FAUX|A_RENSEIGNER)[A-Za-z0-9._-]{20,}/g },
];

// Faux positifs explicitement connus (ex: exemples/tests documentaires sans secret reel)
function estFauxPositifConnu(match, line) {
  if (/example|exemple|placeholder|A_RENSEIGNER|REDACTED|xxx+|000000|111111|faux|fake|dummy/i.test(match)) return true;
  if (/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.eyJ/.test(match) && /example|demo|test|doc|sample/i.test(line)) return true;
  return false;
}

function redact(s) {
  const str = String(s || '');
  if (str.length <= 10) return '***';
  return str.slice(0, 6) + '...[REDACTED]...' + str.slice(-4);
}

function scanText(text, sourceLabel, findings) {
  const lines = String(text || '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.length > 200000) continue; // eviter blocage sur blobs minifies
    for (const pat of SECRET_PATTERNS) {
      pat.re.lastIndex = 0;
      let m;
      while ((m = pat.re.exec(line)) !== null) {
        if (estFauxPositifConnu(m[0], line)) continue;
        findings.push({
          rule: pat.id,
          source: sourceLabel,
          line: i + 1,
          preview: redact(m[0]),
        });
      }
    }
  }
}

async function scanGitHistory(repoPath, repoName, findings) {
  // 1. Verifier les fichiers suivis interdits dans tout l'historique
  const filesOut = execFileSync('git', ['-C', repoPath, 'log', '--all', '--pretty=format:', '--name-only'], {
    encoding: 'utf8',
    maxBuffer: 128 * 1024 * 1024,
  });
  const trackedSet = new Set(filesOut.split(/\r?\n/).map(s => s.trim()).filter(Boolean));
  const forbiddenTracked = [];
  for (const f of trackedSet) {
    if (EXCLUDED_FILE_RE.test(f)) forbiddenTracked.push(f);
  }
  for (const f of forbiddenTracked) {
    findings.push({ rule: 'forbidden_file_in_git_history', source: `${repoName}:${f}`, line: 0, preview: f });
  }

  // 2. Scanner tous les diffs en streaming (git log --all -p --unified=0) sans limite de buffer
  let commitsScanned = 0;
  let currentCommit = 'unknown';
  let currentFile = '';
  let lineNo = 0;

  await new Promise((resolve, reject) => {
    const child = spawn(
      'git',
      ['-C', repoPath, 'log', '--all', '-p', '--unified=0', '--no-color', '--format=___COMMIT___%h'],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    const rl = readline.createInterface({ input: child.stdout, crlfDelay: Infinity });
    rl.on('line', line => {
      if (line.startsWith('___COMMIT___')) {
        commitsScanned++;
        currentCommit = line.slice(12).trim();
        currentFile = '';
        lineNo = 0;
        return;
      }
      if (line.startsWith('diff --git ')) {
        const parts = line.split(' b/');
        currentFile = parts[1] || line;
        lineNo = 0;
        return;
      }
      lineNo++;
      if (line.length > 200000 || (!line.startsWith('+') && !line.startsWith('-'))) return;
      for (const pat of SECRET_PATTERNS) {
        pat.re.lastIndex = 0;
        let m;
        while ((m = pat.re.exec(line)) !== null) {
          if (estFauxPositifConnu(m[0], line)) continue;
          findings.push({
            rule: pat.id,
            source: `${repoName}@${currentCommit}:${currentFile}`,
            line: lineNo,
            preview: redact(m[0]),
          });
        }
      }
    });
    let stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk.toString(); });
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) resolve();
      else reject(new Error(`git log exited with ${code}: ${stderr.slice(0, 300)}`));
    });
  });

  return { commitsScanned, uniqueFilesInHistory: trackedSet.size, forbiddenTracked };
}

function scanN8nExports(findings) {
  const dirs = [
    path.join(REPO_ENGINE, 'engine', 'alpha', 'backups', 'sprint1_ref_2026-12-06'),
    path.join(REPO_ENGINE, 'engine', 'alpha', 'eos_lot2a', 'candidats'),
    path.join(REPO_ENGINE, 'engine', 'alpha', 'greffe_l4', 'candidats'),
  ];
  let filesScanned = 0;
  let nodesScanned = 0;
  for (const d of dirs) {
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith('.json')) continue;
      const full = path.join(d, f);
      const raw = fs.readFileSync(full, 'utf8');
      filesScanned++;
      scanText(raw, `n8n_export:${path.relative(REPO_ENGINE, full)}`, findings);
      try {
        const wf = JSON.parse(raw);
        for (const n of (wf.nodes || [])) {
          nodesScanned++;
          // Verifier en-tetes HTTP codes en dur dans parameters.headerParameters
          const hp = n.parameters?.headerParameters?.parameters;
          if (Array.isArray(hp)) {
            for (const h of hp) {
              const hn = String(h.name || '');
              const hv = String(h.value || '');
              if (/auth|key|token|secret|interne/i.test(hn) && hv && !hv.startsWith('={{') && !hv.startsWith('A_RENSEIGNER')) {
                findings.push({
                  rule: 'n8n_hardcoded_auth_header',
                  source: `n8n_export:${f}#${n.name}`,
                  line: 0,
                  preview: `${hn}: ${redact(hv)}`,
                });
              }
            }
          }
        }
      } catch (_) {}
    }
  }
  return { filesScanned, nodesScanned };
}

function collectAllowedFiles(rootDir, baseDir = rootDir, out = []) {
  if (!fs.existsSync(rootDir)) return out;
  for (const e of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, e.name);
    const rel = path.relative(baseDir, full);
    if (EXCLUDED_SEGMENTS.some(seg => e.name.toLowerCase().includes(seg))) continue;
    if (EXCLUDED_FILE_RE.test(full)) continue;
    if (e.isDirectory()) collectAllowedFiles(full, baseDir, out);
    else out.push({ full, rel });
  }
  return out;
}

function scanFilesList(files, prefix, findings) {
  let scanned = 0;
  for (const { full, rel } of files) {
    if (/\.(png|jpg|jpeg|gif|pdf|zip|bundle|exe|bin)$/i.test(full)) continue;
    const raw = fs.readFileSync(full, 'utf8');
    scanned++;
    scanText(raw, `${prefix}:${rel}`, findings);
  }
  return scanned;
}

function createZipFromFiles(files, baseDir, zipPath) {
  const stage = path.join(OUT_DIR, '_stage_' + path.basename(zipPath, '.zip'));
  fs.rmSync(stage, { recursive: true, force: true });
  fs.mkdirSync(stage, { recursive: true });
  for (const { full, rel } of files) {
    const dest = path.join(stage, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(full, dest);
  }
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  const ps = spawnSync(
    'powershell',
    ['-NoProfile', '-Command', `Compress-Archive -Path "${stage}\\*" -DestinationPath "${zipPath}" -Force`],
    { encoding: 'utf8' }
  );
  fs.rmSync(stage, { recursive: true, force: true });
  if (ps.status !== 0) throw new Error(`Compress-Archive failed: ${ps.stderr}`);
}

function sha256File(filePath) {
  const h = crypto.createHash('sha256');
  h.update(fs.readFileSync(filePath));
  return h.digest('hex');
}

console.log(`=== R1 Sauvegarde hors site — Essai a blanc LOCAL (${DATE_TAG}) ===`);
console.log(`Sortie locale : ${OUT_DIR}`);
console.log(`Mode          : DRY-RUN LOCAL UNIQUEMENT (0 push, 0 ecriture en ligne)\n`);

const findings = [];

// 1. Bundles Git + verification
const bundleEngine = path.join(OUT_DIR, `nils-engine_${DATE_TAG}.bundle`);
execFileSync('git', ['-C', REPO_ENGINE, 'bundle', 'create', bundleEngine, '--branches', '--tags'], { stdio: 'pipe' });
execFileSync('git', ['-C', REPO_ENGINE, 'bundle', 'verify', bundleEngine], { stdio: 'pipe' });

const bundleGreffe = path.join(OUT_DIR, `greffe-competitions_${DATE_TAG}.bundle`);
execFileSync('git', ['-C', REPO_GREFFE, 'bundle', 'create', bundleGreffe, '--branches', '--tags'], { stdio: 'pipe' });
execFileSync('git', ['-C', REPO_GREFFE, 'bundle', 'verify', bundleGreffe], { stdio: 'pipe' });

// 2. Archives hors-depot (greffe docs + zeus-lab/expertise)
const greffeDocFiles = [];
for (const item of ['docs', 'etat_depart.md', 'deploiement_L3.md']) {
  const p = path.join(DIR_GREFFE_ROOT, item);
  if (!fs.existsSync(p)) continue;
  if (fs.statSync(p).isDirectory()) collectAllowedFiles(p, DIR_GREFFE_ROOT, greffeDocFiles);
  else greffeDocFiles.push({ full: p, rel: item });
}
const zipGreffeDocs = path.join(OUT_DIR, `greffe-competitions-docs_${DATE_TAG}.zip`);
createZipFromFiles(greffeDocFiles, DIR_GREFFE_ROOT, zipGreffeDocs);

const expertiseFiles = collectAllowedFiles(DIR_EXPERTISE, DIR_EXPERTISE, []);
const zipExpertise = path.join(OUT_DIR, `zeus-lab-expertise_${DATE_TAG}.zip`);
createZipFromFiles(expertiseFiles, DIR_EXPERTISE, zipExpertise);

// 3. Copie inventaire credentials n8n (noms uniquement)
const destInventaire = path.join(OUT_DIR, 'INVENTAIRE_CREDENTIALS_N8N.md');
fs.copyFileSync(INVENTAIRE_SRC, destInventaire);

// 4. Analyse de secrets approfondie
const scanEngine = await scanGitHistory(REPO_ENGINE, 'nils-engine', findings);
const scanGreffe = await scanGitHistory(REPO_GREFFE, 'greffe-competitions', findings);
const scanN8n = scanN8nExports(findings);
const scanGreffeDocs = scanFilesList(greffeDocFiles, 'greffe-docs', findings);
const scanExpertise = scanFilesList(expertiseFiles, 'zeus-lab-expertise', findings);

const report = {
  date: DATE_TAG,
  mode: 'DRY_RUN_LOCAL_ONLY',
  destination_prevue: 'depot_github_prive_dedie_option_A',
  status: findings.length === 0 ? 'CLEAN' : 'ALERT',
  push_autorise_apres_go_kris: findings.length === 0,
  couverture: {
    git_nils_engine: scanEngine,
    git_greffe_competitions: scanGreffe,
    n8n_exports: scanN8n,
    greffe_docs_files: scanGreffeDocs,
    zeus_lab_expertise_files: scanExpertise,
  },
  total_alertes: findings.length,
  alertes: findings,
};

const reportPath = path.join(OUT_DIR, 'SECRET_SCAN_REPORT.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');

// 5. SHA256SUMS.txt
const deliverables = [
  bundleEngine,
  bundleGreffe,
  zipGreffeDocs,
  zipExpertise,
  destInventaire,
  reportPath,
];
const sumLines = deliverables.map(f => `${sha256File(f)}  ${path.basename(f)}  (${fs.statSync(f).size} B)`);
const sumsPath = path.join(OUT_DIR, 'SHA256SUMS.txt');
fs.writeFileSync(sumsPath, sumLines.join('\n') + '\n', 'utf8');

console.log('--- Fichiers produits ---');
for (const l of sumLines) console.log('  ' + l);
console.log('\n--- Analyse de secrets ---');
console.log(`  Statut                  : ${report.status}`);
console.log(`  nils-engine git         : ${scanEngine.commitsScanned} commits, ${scanEngine.uniqueFilesInHistory} fichiers`);
console.log(`  greffe-competitions git : ${scanGreffe.commitsScanned} commits, ${scanGreffe.uniqueFilesInHistory} fichiers`);
console.log(`  Exports n8n             : ${scanN8n.filesScanned} JSON, ${scanN8n.nodesScanned} noeuds`);
console.log(`  greffe-docs + expertise : ${scanGreffeDocs} + ${scanExpertise} fichiers`);
console.log(`  Total alertes           : ${findings.length}`);
if (findings.length > 0) {
  console.log('\n  [ALERTE] Details (valeurs masquees) :');
  for (const a of findings.slice(0, 20)) {
    console.log(`    - [${a.rule}] ${a.source}:${a.line} -> ${a.preview}`);
  }
}
