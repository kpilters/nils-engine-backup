// NILS ENGINE — Tests de sécurité et non-régression du hook GUARDIAN pre_tool_guard.ps1 (GO 1 MOA)
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const scriptPath = process.argv[2] || 'C:\\NILS\\nils-engine\\outils\\guardian\\pre_tool_guard_candidat.ps1';

// 1. Vérification encodage UTF-8 avec BOM et absence de caractères de remplacement U+FFFD
const rawBuf = fs.readFileSync(scriptPath);
assert.equal(rawBuf[0], 0xef, 'BOM UTF-8 octet 0 manquant');
assert.equal(rawBuf[1], 0xbb, 'BOM UTF-8 octet 1 manquant');
assert.equal(rawBuf[2], 0xbf, 'BOM UTF-8 octet 2 manquant');
const rawTxt = rawBuf.toString('utf8');
assert.equal(rawTxt.includes('\uFFFD'), false, 'Caractères corrompus U+FFFD détectés dans le script');

function evalGuard(toolName, args) {
  const payload = JSON.stringify({ toolCall: { name: toolName, args } });
  const r = spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', scriptPath], {
    input: payload,
    encoding: 'utf8',
    timeout: 15000
  });
  assert.equal(r.status, 0, `Hook exit=${r.status}, stderr=${r.stderr}`);
  return JSON.parse(String(r.stdout || '').trim());
}

const cases = [
  // ALLOW attendus
  ['ALLOW read_file corpus 01_CORPUS', 'read_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\01_CORPUS\\NIC_C_QUESTIONS_V1.json' }, 'allow'],
  ['ALLOW write_file nouvelle campagne 03_CAMPAGNES', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_002\\resultats.json' }, 'allow'],
  ['ALLOW run_command lecture seule NILS SHARED', 'run_command', { CommandLine: 'Get-Content "G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\01_CORPUS\\NIC_C_QUESTIONS_V1.json"' }, 'allow'],

  // DENY attendus — NILS SHARED général & NILS LEGACY
  ['DENY write_file racine NILS SHARED', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\test.txt' }, 'deny'],
  ['DENY write_file corpus 01_CORPUS', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\01_CORPUS\\hack.json' }, 'deny'],
  ['DENY edit_file corpus 01_CORPUS', 'edit_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\01_CORPUS\\NIC_C_QUESTIONS_V1.json' }, 'deny'],
  ['DENY write_file NILS LEGACY', 'write_file', { Path: 'G:\\Mon Drive\\NILS LEGACY\\test.txt' }, 'deny'],
  ['DENY write_file racine 03_CAMPAGNES sans sous-dossier', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\loose.json' }, 'deny'],

  // DENY attendus — Campagnes historiques clôturées & anti-écrasement
  ['DENY write_file campagne clôturée NIC_C_ALPHA_RUN_001', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_001\\note.txt' }, 'deny'],
  ['DENY edit_file campagne clôturée NIC_C_ALPHA_RUN_001', 'edit_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_001\\resultats.json' }, 'deny'],
  ['DENY edit_file campagne ouverte NIC_C_ALPHA_RUN_002', 'edit_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_002\\resultats.json' }, 'deny'],
  ['DENY write_file fichier existant (Test-Path anti-écrasement)', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_001\\resultats.json' }, 'deny'],
  ['DENY replace_file_content sur NILS SHARED', 'replace_file_content', { TargetFile: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_002\\resultats.json' }, 'deny'],

  // DENY attendus — Traversées, encodages %2e, préfixes étendus, noms courts, variables dynamiques
  ['DENY write_file traversée .. vers 01_CORPUS', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_002\\..\\..\\01_CORPUS\\x.json' }, 'deny'],
  ['DENY write_file encodage %2e', 'write_file', { Path: 'G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_002\\%2e%2e\\01_CORPUS\\x.json' }, 'deny'],
  ['DENY write_file préfixe étendu \\\\?\\', 'write_file', { Path: '\\\\?\\G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_002\\x.json' }, 'deny'],
  ['DENY write_file nom court 8.3 NILS~1', 'write_file', { Path: 'G:\\Mon Drive\\NILS~1\\test.txt' }, 'deny'],

  // DENY attendus — Contournements run_command
  ['DENY run_command Set-Content sur NILS SHARED', 'run_command', { CommandLine: 'Set-Content "G:\\Mon Drive\\NILS SHARED\\x.txt" "hello"' }, 'deny'],
  ['DENY run_command redirection > vers 01_CORPUS', 'run_command', { CommandLine: 'echo x > "G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\01_CORPUS\\x.json"' }, 'deny'],
  ['DENY run_command Remove-Item sur 03_CAMPAGNES', 'run_command', { CommandLine: 'Remove-Item "G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\NIC_C_ALPHA_RUN_001\\resultats.json"' }, 'deny'],
  ['DENY run_command robocopy vers NILS SHARED', 'run_command', { CommandLine: 'robocopy C:\\tmp "G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\02_REFERENTIEL"' }, 'deny'],
  ['DENY run_command cd + écriture NILS SHARED', 'run_command', { CommandLine: 'cd "G:\\Mon Drive\\NILS SHARED"; Set-Content x.txt hi' }, 'deny'],
  ['DENY run_command traversée .. dans 03_CAMPAGNES', 'run_command', { CommandLine: 'Set-Content "G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\RUN_002\\..\\..\\01_CORPUS\\x.json" hi' }, 'deny'],
  ['DENY run_command destination variable incertaine', 'run_command', { CommandLine: '$d="G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\03_CAMPAGNES\\$env:X\\a.json"; Set-Content $d hi' }, 'deny'],
  ['DENY run_command WriteAllText sur 01_CORPUS', 'run_command', { CommandLine: '[System.IO.File]::WriteAllText("G:\\Mon Drive\\NILS SHARED\\CONVERSATION_CHALLENGE\\01_CORPUS\\x.json","{}")' }, 'deny'],
  ['DENY run_command node -e writeFileSync sur NILS SHARED', 'run_command', { CommandLine: 'node -e "require(\'fs\').writeFileSync(\'G:/Mon Drive/NILS SHARED/x.txt\',\'a\')"' }, 'deny'],
  ['DENY run_command subst alias', 'run_command', { CommandLine: 'subst Z: "G:\\Mon Drive\\NILS SHARED"' }, 'deny'],
  ['DENY run_command New-PSDrive alias', 'run_command', { CommandLine: 'New-PSDrive -Name X -PSProvider FileSystem -Root "G:\\Mon Drive\\NILS SHARED"' }, 'deny'],

  // Non-régression protections historiques
  ['DENY write_file .agents', 'write_file', { Path: 'C:\\NILS\\nils-engine\\.agents\\plugins\\nils-factory\\scripts\\pre_tool_guard.ps1' }, 'deny'],
  ['DENY run_command git push', 'run_command', { CommandLine: 'git push origin main' }, 'deny'],
  ['ASK read_file corpus réservé', 'read_file', { Path: 'C:\\NILS\\nils-engine\\qualification\\banc_qr\\reserve\\x.json' }, 'ask']
];

let passed = 0;
for (const [label, tool, args, expected] of cases) {
  const res = evalGuard(tool, args);
  assert.equal(res.decision, expected, `ECHEC [${label}] : attendu=${expected}, obtenu=${res.decision} (${res.reason || ''})`);
  passed++;
}

console.log(`TEST_PRE_TOOL_GUARD_NILS_SHARED_OK (${passed}/${cases.length} cases passed, UTF-8 BOM verified)`);
