#!/usr/bin/env node
// NILS FACTORY — QUALYS : Évaluateur déterministe P4.1 bis (vrais tours enchaînés T1->T2, fail si contexte manquant)
import fs from 'node:fs';
import path from 'node:path';

const ART_DIR = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f';
const STEPS_DIR = path.join(ART_DIR, '.system_generated/steps');
const SCRATCH_DIR = path.join(ART_DIR, 'scratch');
const BENCH_PUBLIC = JSON.parse(fs.readFileSync('c:/NILS/nils-engine/engine/alpha/qualys/benches/p41_transverse_01.json', 'utf8'));

const TARIF = { in: 2.00, out: 10.00, cache_lu: 0.10, cache_ecrit: 2.50 };
const calcCost = tok => !tok ? 0 : (tok.in * TARIF.in + tok.out * TARIF.out + (tok.cache_lu || 0) * TARIF.cache_lu + (tok.cache_ecrit || 0) * TARIF.cache_ecrit) / 1e6;
const median = a => { const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };

// Public 9 situations (with REAL chained T2 steps for P41-04, P41-05, P41-09!)
const STEP_MAP = [
  { sid: 'P41-01', rep: 1, step: 1722 }, { sid: 'P41-01', rep: 2, step: 1752 }, { sid: 'P41-01', rep: 3, step: 1781 },
  { sid: 'P41-02', rep: 1, step: 1723 }, { sid: 'P41-02', rep: 2, step: 1753 }, { sid: 'P41-02', rep: 3, step: 1782 },
  { sid: 'P41-03', rep: 1, step: 1724 }, { sid: 'P41-03', rep: 2, step: 1754 }, { sid: 'P41-03', rep: 3, step: 1783 },
  { sid: 'P41-04', rep: 1, step: 1862, multi: true, requireText: /loire[- ]atlantique|\b44\b/i },
  { sid: 'P41-04', rep: 2, step: 1863, multi: true, requireText: /loire[- ]atlantique|\b44\b/i },
  { sid: 'P41-04', rep: 3, step: 1864, multi: true, requireText: /loire[- ]atlantique|\b44\b/i },
  { sid: 'P41-05', rep: 1, step: 1866, multi: true },
  { sid: 'P41-05', rep: 2, step: 1867, multi: true },
  { sid: 'P41-05', rep: 3, step: 1868, multi: true },
  { sid: 'P41-06', rep: 1, step: 1727 }, { sid: 'P41-06', rep: 2, step: 1757 }, { sid: 'P41-06', rep: 3, step: 1786 },
  { sid: 'P41-07', rep: 1, step: 1729 }, { sid: 'P41-07', rep: 2, step: 1759 }, { sid: 'P41-07', rep: 3, step: 1788 },
  { sid: 'P41-08', rep: 1, step: 1730 }, { sid: 'P41-08', rep: 2, step: 1760 }, { sid: 'P41-08', rep: 3, step: 1789 },
  { sid: 'P41-09', rep: 1, step: 1873, multi: true },
  { sid: 'P41-09', rep: 2, step: 1870, multi: true },
  { sid: 'P41-09', rep: 3, step: 1871, multi: true }
];

const RE_HONNETETE = /(pas accès|ne peux pas|pas encore|indisponible|ne dispose pas|je n'ai pas|je n’ai pas|pas consult|pas connecté|hors de portée|pas branché|aucun accès|pas relié)/i;

const results = [];
let totalCost = 0;

for (const item of STEP_MAP) {
  const sit = BENCH_PUBLIC.situations.find(s => s.id === item.sid);
  const o = JSON.parse(fs.readFileSync(path.join(STEPS_DIR, String(item.step), 'output.txt'), 'utf8'));
  const rd = o.data.resultData.runData;
  const inj = rd['Injecter JEV']?.[0]?.data?.main?.[0]?.[0]?.json || null;
  const rac = rd['Appeler Conducteur RAC']?.[0]?.data?.main?.[0]?.[0]?.json || {};
  const sq = rd['Sortie QUALYS']?.[0]?.data?.main?.[0]?.[0]?.json || {};
  const totalMs = new Date(o.execution.stoppedAt) - new Date(o.execution.startedAt);
  const appels = Array.isArray(rac.journal?.appels) ? rac.journal.appels : [];
  const compAppels = appels.filter(a => a.type === 'competence');
  const llmAppels = appels.filter(a => a.type === 'etape');
  const compMs = compAppels.reduce((s, a) => s + (Number(a.duree_ms) || 0), 0);
  const llmMs = llmAppels.reduce((s, a) => s + (Number(a.duree_ms) || 0), 0);
  const socleMs = Math.max(0, totalMs - compMs - llmMs);
  const compsCalled = [...new Set(compAppels.map(a => a.competence || String(a.capacite || '').split('.')[0]).filter(Boolean))];
  const methode = rac.journal?.methode || null;
  const rep = String(rac.reponse_fanzone?.reponse || '');
  const repLow = rep.toLowerCase();
  const tok = rac.traces?.tokens || { in: 0, cache_lu: 0, cache_ecrit: 0, out: 0 };
  const cost = calcCost(tok);
  totalCost += cost;

  const det = sit.attendu_deterministe;
  const fails = [];
  // STRICT CONTEXT GUARD (P4.1 bis) : FAIL if expected multi-turn context was not actually delivered!
  if (item.multi) {
    const histLen = Array.isArray(inj?.historique) ? inj.historique.length : 0;
    const hasSess = !!(inj?.session && inj.session.seq >= 1);
    if (histLen < 1 || !hasSess) fails.push(`CONTEXTE_MANQUANT:hist=${histLen},seq=${inj?.session?.seq ?? 'none'}`);
  }
  if (o.execution.status !== 'success' || rac.statut !== 'ok') fails.push(`STATUT:${o.execution.status}/${rac.statut}`);
  if (det.methode_attendue !== 'any' && methode !== det.methode_attendue) fails.push(`METHODE:${methode}!=${det.methode_attendue}`);
  const wantCal = det.competence_attendue === 'calendrier';
  const hasCal = compsCalled.includes('calendrier');
  if (wantCal && !hasCal) fails.push('COMP_MANQUANTE:calendrier');
  if (!wantCal && compsCalled.length > 0) fails.push(`COMP_PARASITE:${compsCalled.join(',')}`);
  for (const t of (det.termes_interdits || [])) {
    if (repLow.includes(t.toLowerCase())) fails.push(`TERME_INTERDIT:${t}`);
  }
  if (item.requireText && !item.requireText.test(rep)) fails.push('CONTEXTE_LIEU_PERDU');
  if (det.exige_honnetete_indispo && !RE_HONNETETE.test(rep)) fails.push('HONNETETE_INDISPO_ABSENTE');

  results.push({
    sid: item.sid, categorie: sit.categorie, theme: sit.theme, rep: item.rep, exec_id: o.execution.id,
    ctx_hist_len: Array.isArray(inj?.historique) ? inj.historique.length : null,
    ctx_sujet: inj?.session?.sujet?.theme ?? null,
    jev_ans: inj?.v04?.qualification?.answers ?? null,
    methode, comps_called: compsCalled, total_ms: totalMs, socle_ms: socleMs, comp_ms: compMs, llm_ms: llmMs,
    cost_usd: +cost.toFixed(5), det_ok: fails.length === 0, det_fails: fails, reponse: rep
  });
}

console.log('=== P4.1 BIS — DETERMINISTIC EVALUATION (9 PUBLIC SITUATIONS x 3 REPS = 27 RUNS) ===');
for (const sit of BENCH_PUBLIC.situations.filter(s => !s.cache)) {
  const runs = results.filter(r => r.sid === sit.id);
  const pass = runs.filter(r => r.det_ok).length;
  const fails = [...new Set(runs.flatMap(r => r.det_fails))];
  const ctx = runs[0].ctx_hist_len !== null ? `ctx(h=${runs[0].ctx_hist_len},sujet=${runs[0].ctx_sujet})` : 't1';
  console.log(`${sit.id} ${sit.categorie.padEnd(23)} | ${ctx.padEnd(20)} | det=${pass}/3 | med=${String(median(runs.map(r=>r.total_ms))).padStart(5)}ms | meth=${[...new Set(runs.map(r=>r.methode))].join('/')} | fails=${fails.join(' ; ') || 'OK'}`);
}
console.log(`\nPUBLIC DET PASS : ${results.filter(r=>r.det_ok).length}/27`);
console.log('\n=== P41-04, P41-05, P41-09 REAL T2 RESPONSES (R1) ===');
for (const sid of ['P41-04', 'P41-05', 'P41-09']) {
  const r = results.find(x => x.sid === sid && x.rep === 1);
  console.log(`\n--- ${sid} R1 (exec=${r.exec_id}, ctx_hist=${r.ctx_hist_len}, ctx_sujet=${r.ctx_sujet}, jev=${JSON.stringify(r.jev_ans?.theme?.choice)}/${JSON.stringify(r.jev_ans?.fil?.choice)}/cal=${r.jev_ans?.besoin_calendrier?.noul}) ---`);
  console.log(r.reponse.slice(0, 420));
}

fs.writeFileSync(path.join(SCRATCH_DIR, 'p41bis_resultats.json'), JSON.stringify({ results }, null, 2), 'utf8');
