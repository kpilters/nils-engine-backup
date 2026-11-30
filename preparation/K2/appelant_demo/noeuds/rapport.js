// NILS DEMO — Rapport technique (aucun texte de message ni de réponse). Purge l'état des conversations (session, historique) de la mémoire de l'exécution.
const ex = $getWorkflowStaticData('global').demo;
const L = ex.lignes, joues = L.filter(l => l.resultat === 'joue');
const q = (a, p) => { const s = a.filter(x => typeof x === 'number').sort((x, y) => x - y); if (!s.length) return null; return s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]; };
const tot = joues.reduce((s, l) => ({ entree: s.entree + l.jetons.entree, sortie: s.sortie + l.jetons.sortie, cache_lu: s.cache_lu + l.jetons.cache_lu, cache_ecrit: s.cache_ecrit + l.jetons.cache_ecrit }), { entree: 0, sortie: 0, cache_lu: 0, cache_ecrit: 0 });
const convs = {}; for (const l of L) if (l.conv) { convs[l.conv] = convs[l.conv] || { prevus: 0, joues: 0 }; convs[l.conv].prevus++; if (l.resultat === 'joue') convs[l.conv].joues++; }
const r = { type: 'resultats_techniques_demo', go_ref: ex.go_ref, profil: ex.profil, drapeaux: ex.drapeaux, tours_prevus: ex.n_tours, tours_joues: joues.length, conversations: convs, arret: ex.stop, arrets: ex.arrets, cout_calcule_usd: +ex.cout.toFixed(6),
  cumul_enveloppe_usd: +(ex.dep_ant + ex.cout).toFixed(6), plafond_passe_usd: ex.plafond, tarif: ex.tarif, jetons_total: tot, appels_modele_total: joues.reduce((s, l) => s + l.appels_modele, 0), appels_llm_competences_total: joues.reduce((s, l) => s + (l.appels_llm_competences || 0), 0),
  appels_echoues: { total: joues.reduce((s, l) => s + (l.appels_echoues || []).length, 0), tours_concernes: joues.filter(l => (l.appels_echoues || []).length).length, par_capacite: joues.reduce((o, l) => { for (const z of (l.appels_echoues || [])) { const k = (z.capacite || "?") + "|" + (z.statut || "?"); o[k] = (o[k] || 0) + 1; } return o; }, {}) },
  latence_totale_ms: { p50: q(joues.map(l => l.duree_totale_ms), 0.5), p95: q(joues.map(l => l.duree_totale_ms), 0.95) },
  redaction_ms: { p50: q(joues.map(l => l.redaction_ms), 0.5), p95: q(joues.map(l => l.redaction_ms), 0.95) },
  c5_ms: { p50: q(joues.map(l => l.c5 && l.c5.duree_ms), 0.5), p95: q(joues.map(l => l.c5 && l.c5.duree_ms), 0.95) },
  tours: L };
ex.conv = {};
return [{ json: { go_ref: ex.go_ref, type: 'technique', contenu: JSON.stringify(r), horodatage: new Date().toISOString(), cout_usd: +ex.cout.toFixed(6), arret: ex.stop || '' } }];
