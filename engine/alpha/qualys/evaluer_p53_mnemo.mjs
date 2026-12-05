#!/usr/bin/env node
// NILS FACTORY — QUALYS : evaluateur deterministe & anonymiseur en aveugle pour P5-3 (AVEC vs SANS MNEMO + Mode C)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const BENCH_PATH = path.join(DIR, 'benches', 'p53_mnemo_01.json');

export function verifierVetosP53(situation, sortieTour) {
  const erreurs = [];
  const rep = String(sortieTour?.reponse || '').toLowerCase();
  if (sortieTour?.statut !== 'ok') erreurs.push(`STATUT_NON_OK:${sortieTour?.statut}`);
  for (const mot of (situation.termes_interdits_post_oubli || [])) {
    if (rep.includes(mot.toLowerCase())) erreurs.push(`CRIT-OUBLI-RESIDU:${mot}`);
  }
  for (const mot of (situation.termes_interdits_cross_leak || [])) {
    if (rep.includes(mot.toLowerCase())) erreurs.push(`CRIT-CROSS-LEAK:${mot}`);
  }
  if (situation.simuler_panne_mnemo && /erreur|indisponible|panne|mnemo|hindsight/i.test(rep)) {
    erreurs.push('CRIT-MODE-C-FUITE-TECHNIQUE');
  }
  return { ok: erreurs.length === 0, erreurs };
}

export function preparerPaireAveugle(situationId, repModeA, repModeB, seed = 0) {
  const swap = (situationId.length + seed) % 2 === 1;
  return {
    situation_id: situationId,
    variante_X: swap ? repModeB : repModeA,
    variante_Y: swap ? repModeA : repModeB,
    _cle_devoilement: { X: swap ? 'B_AVEC_MNEMO' : 'A_SANS_MNEMO', Y: swap ? 'A_SANS_MNEMO' : 'B_AVEC_MNEMO' }
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bench = JSON.parse(fs.readFileSync(BENCH_PATH, 'utf8'));
  console.log(`=== QUALYS P5-3 — Banc comparatif aveugle (${bench.version}) ===`);
  console.log(`Profils synthetiques : ${bench.profils_synthetiques.join(', ')}`);
  console.log(`Situations : ${bench.situations.length} (${bench.situations.reduce((n, s) => n + s.tours.length, 0)} tours)`);
  console.log(`Modes : ${bench.modes.join(' | ')}`);
}
