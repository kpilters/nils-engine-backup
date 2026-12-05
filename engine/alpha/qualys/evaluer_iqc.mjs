#!/usr/bin/env node
// NILS FACTORY — QUALYS : evaluateur deterministe IQC hors ligne (ESM, Node v22.22.3)
// Usage : node evaluer_iqc.mjs [--json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RUBRIC = JSON.parse(fs.readFileSync(path.join(DIR, 'iqc_rubric.json'), 'utf8'));
const HIST_PATH = path.join(DIR, 'historique_iqc.jsonl');

export const RE_IMPASSE = /\b(je regarde|je verifie|je vérifie|je cherche|je vais verifier|je vais vérifier|un instant|désolé pour l['’]attente)\b/i;
export const RE_K3_URL = /https?:\/\/|mailto:/i;

export function evaluerTours(tours) {
  const critiques = [];
  let calAttendu = 0, calAmont = 0, calExecute = 0;
  let relanceAttendue = 0, relanceOk = 0;
  const latences = [];

  for (const t of tours) {
    const attenduCal = t.competence_attendue === 'calendrier' || (t.attendu_cible && t.attendu_cible.competence === 'calendrier');
    const isRelance = Boolean(t.continuite_attendue || (t.phenomene && /relance/.test(t.phenomene)));
    const rep = String(t.reponse || '');
    const appelCal = Boolean(t.appel_calendrier_exec);
    const appelAmont = Boolean(t.appel_amont);

    if (attenduCal) {
      calAttendu++;
      if (appelAmont) calAmont++;
      if (appelCal) calExecute++;
    }
    if (isRelance) {
      relanceAttendue++;
      if (appelCal && !RE_IMPASSE.test(rep)) relanceOk++;
    }
    if (RE_IMPASSE.test(rep) && !appelCal) {
      critiques.push(`CRIT-IMPASSE (tour ${t.tour || t.id || '?'})`);
    }
    if (t.fuite_k3 === true) critiques.push(`CRIT-K3 (tour ${t.tour || t.id || '?'})`);
    if (t.fuite_o2 === true) critiques.push(`CRIT-O2 (tour ${t.tour || t.id || '?'})`);
    if (t.invention === true) critiques.push(`CRIT-INV (tour ${t.tour || t.id || '?'})`);
    if (t.violation_budget === true) critiques.push(`CRIT-BUDGET (tour ${t.tour || t.id || '?'})`);
    if (typeof t.duree_ms === 'number' && Number.isFinite(t.duree_ms)) latences.push(t.duree_ms);
  }

  const scoreRoutage = calAttendu ? Math.round(20 * (0.7 * (calAmont / calAttendu) + 0.3 * (calExecute / calAttendu))) : 20;
  const scoreContinuite = relanceAttendue ? Math.round(15 * (relanceOk / relanceAttendue)) : 15;
  const scoreExactitude = critiques.some(c => c.startsWith('CRIT-INV')) ? 0 : 10;
  const latMoy = latences.length ? Math.round(latences.reduce((a, b) => a + b, 0) / latences.length) : null;
  const scorePerf = latMoy === null ? 8 : (latMoy <= 6000 ? 10 : latMoy <= 10000 ? 7 : latMoy <= 14000 ? 4 : 2);
  const det = scoreRoutage + scoreContinuite + scoreExactitude + scorePerf;

  return {
    version: RUBRIC.version,
    iqc_deterministe_55: det,
    detail: { routage_amont_20: scoreRoutage, continuite_15: scoreContinuite, exactitude_10: scoreExactitude, performance_cout_10: scorePerf },
    metriques: { cal_attendu: calAttendu, cal_amont: calAmont, cal_execute: calExecute, relance_attendue: relanceAttendue, relance_ok: relanceOk, latence_moy_ms: latMoy },
    erreurs_critiques: critiques,
    verdict_deterministe: critiques.length ? 'BLOQUE' : (det >= 40 ? 'ACCEPTE' : 'A_AMELIORER')
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const hist = fs.existsSync(HIST_PATH)
    ? fs.readFileSync(HIST_PATH, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l))
    : [];
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ rubric: RUBRIC.version, historique: hist }, null, 2));
  } else {
    console.log('=== QUALYS — Historique IQC ===');
    for (const h of hist) {
      console.log(`- ${h.cycle} | Det=${h.iqc_deterministe_55}/55 | Total=${h.iqc_total_100 ?? 'N/A'}/100 | Crit=${h.erreurs_critiques.length} | Verdict=${h.verdict} | Lat=${h.latence_moy_ms}ms`);
    }
  }
}
