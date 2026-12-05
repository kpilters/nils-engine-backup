// NILS ENGINE — Lot 1 / P1 : Générateur modulaire de stages consolidés pour Conducteur RAC
// Chaque fonction de stage est isolée, nommée et réutilisable (zéro bloc monolithique).
import fs from 'node:fs';
import path from 'node:path';

const backupPath = 'c:/NILS/nils-engine/engine/alpha/backups/lot1_ref_20261205/MY2fCy2AQSrpmdli_Conducteur_RAC.json';
const rac = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
const byName = Object.fromEntries(rac.nodes.map(n => [n.name, n]));

function wrapStage(name, rawCode) {
  return `// --- Stage modulaire : ${name} ---\nfunction ${name}($input, $json, $) {\n${rawCode}\n}\n`;
}

// Pipeline 1 : Comprendre et sélectionner (base) + Garde calendrier parasite
const p1ComprendreBase = [
  '// NILS ENGINE — Lot 1 / P1 : Pipeline modulaire [Comprendre et sélectionner (base) -> Garde calendrier parasite]',
  wrapStage('stageComprendreBase', byName['Comprendre et sélectionner (base)'].parameters.jsCode),
  wrapStage('stageGardeCalendrierParasite', byName['Garde calendrier parasite'].parameters.jsCode),
  'const _s1 = stageComprendreBase($input, $json, $);',
  'const _in2 = { all: () => _s1, first: () => _s1[0] };',
  'return stageGardeCalendrierParasite(_in2, _s1[0] && _s1[0].json, $);'
].join('\n');

// Pipeline 2 : Préparer la rédaction (base) + carnet + Enrichir MNÉMO
const p1PreparerRedactionBase = [
  '// NILS ENGINE — Lot 1 / P1 : Pipeline modulaire [Préparer la rédaction (base) -> Carnet -> Enrichir MNÉMO]',
  wrapStage('stagePreparerRedactionBase', byName['Préparer la rédaction (base)'].parameters.jsCode),
  wrapStage('stageCarnet', byName['Préparer la rédaction (carnet)'].parameters.jsCode),
  wrapStage('stageEnrichirMnemo', byName['Enrichir MNÉMO'].parameters.jsCode),
  'const _s1 = stagePreparerRedactionBase($input, $json, $);',
  'const _in2 = { all: () => _s1, first: () => _s1[0] };',
  'const _s2 = stageCarnet(_in2, _s1[0] && _s1[0].json, $);',
  'const _in3 = { all: () => _s2, first: () => _s2[0] };',
  'return stageEnrichirMnemo(_in3, _s2[0] && _s2[0].json, $);'
].join('\n');

// Pipeline 3 : Requête OpenAI (rédaction) = base -> mémoire -> v0.4 -> Garde budget
// Note: Garde budget lit $('Requête OpenAI (rédaction)').first().json -> on lui fournit un proxy $ qui renvoie _s3[0] pour ce nom !
const p1RequeteOpenAiRedaction = [
  '// NILS ENGINE — Lot 1 / P1 : Pipeline modulaire [Requête OpenAI (base) -> Mémoire -> v0.4 -> Garde budget]',
  wrapStage('stageRequeteBase', byName['Requête OpenAI (rédaction) (base)'].parameters.jsCode),
  wrapStage('stageRequeteMemoire', byName['Requête OpenAI (rédaction) (mémoire)'].parameters.jsCode),
  wrapStage('stageRequeteV04', byName['Requête OpenAI (rédaction)'].parameters.jsCode),
  wrapStage('stageGardeBudget', byName['Garde budget (rédaction)'].parameters.jsCode),
  'const _s1 = stageRequeteBase($input, $json, $);',
  'const _in2 = { all: () => _s1, first: () => _s1[0] };',
  'const _s2 = stageRequeteMemoire(_in2, _s1[0] && _s1[0].json, $);',
  'const _in3 = { all: () => _s2, first: () => _s2[0] };',
  'const _s3 = stageRequeteV04(_in3, _s2[0] && _s2[0].json, $);',
  'const _in4 = { all: () => _s3, first: () => _s3[0] };',
  'const _proxy$ = (name) => name === "Requête OpenAI (rédaction)" ? { first: () => _s3[0], all: () => _s3 } : $(name);',
  'const _s4 = stageGardeBudget(_in4, _s3[0] && _s3[0].json, _proxy$);',
  'return _s4;'
].join('\n');

// Pipeline 4 : Sortie + Mémoire (delta et mesures)
const p1Sortie = [
  '// NILS ENGINE — Lot 1 / P1 : Pipeline modulaire [Sortie -> Mémoire (delta et mesures)]',
  wrapStage('stageSortie', byName['Sortie'].parameters.jsCode),
  wrapStage('stageMemoireDelta', byName['Mémoire (delta et mesures)'].parameters.jsCode),
  'const _s1 = stageSortie($input, $json, $);',
  'const _in2 = { all: () => _s1, first: () => _s1[0] };',
  'return stageMemoireDelta(_in2, _s1[0] && _s1[0].json, $);'
].join('\n');

// Syntax-verify every single consolidated modular pipeline!
for (const [label, code] of [
  ['p1ComprendreBase', p1ComprendreBase],
  ['p1PreparerRedactionBase', p1PreparerRedactionBase],
  ['p1RequeteOpenAiRedaction', p1RequeteOpenAiRedaction],
  ['p1Sortie', p1Sortie]
]) {
  new Function('$input', '$json', '$', code);
  console.log(`SYNTAX OK: ${label} (${(code.length / 1024).toFixed(1)} KB)`);
}

const outDir = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/p1_nodes';
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'p1ComprendreBase.js'), p1ComprendreBase, 'utf8');
fs.writeFileSync(path.join(outDir, 'p1PreparerRedactionBase.js'), p1PreparerRedactionBase, 'utf8');
fs.writeFileSync(path.join(outDir, 'p1RequeteOpenAiRedaction.js'), p1RequeteOpenAiRedaction, 'utf8');
fs.writeFileSync(path.join(outDir, 'p1Sortie.js'), p1Sortie, 'utf8');
