// NILS — conducteur v0.4.2-r-cand — lot L (ENG-09 CONTRAT v1 §6 ; AV-1 v1.3 L-5, K3-7 accordé) : mesures de latence. Module pur : ni horloge (les durées sont injectées), ni réseau, ni écriture. Lecture seule, aucun effet sur la réponse.
// Les jetons sont lus dans l'USAGE BRUT de la réponse OpenAI (nœuds « Rédaction NILS (OpenAI) » et « Reprise (OpenAI) »), exécution par exécution : ils corrigent la lecture « perf:pensee:0 » de « Valider » (gelé), qui cherche
// output_tokens_details.thinking_tokens, absent de cette forme (DIAG_DLG01). Le temps avant le premier jeton n'est pas observable (requête sans flux) : null, motif « voie_sans_flux ».
'use strict';
const { octets } = require('./sha256_pur.js');
const VERSION_LATENCE = 'nils.v04.latence@1';
const TYPES_TOUR = ['sans_competence', 'une_competence', 'plusieurs_competences', 'complement'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = v => (typeof v === 'number' && isFinite(v) ? v : null);
const somme = l => l.reduce((s, v) => (v === null || v === undefined ? s : s + v), 0);

// Statut d'un appel : lu sur la réponse brute (erreur HTTP gardée par onError « continue »), puis sur l'adaptateur. Aucun texte d'erreur n'est recopié.
function statutDe(brut, adapte) {
  if (!isObj(brut)) return 'illisible';
  if (brut.error) return 'erreur_http';
  if (typeof brut.status === 'string' && brut.status !== 'completed') return 'statut_' + brut.status.slice(0, 30);
  if (!isObj(brut.usage)) return 'illisible';
  if (isObj(adapte) && isObj(adapte.error) && typeof adapte.error.code === 'string') return 'erreur_adaptateur:' + adapte.error.code.slice(0, 40);
  return 'ok';
}
function jetonsDe(brut) {
  const u = isObj(brut) && isObj(brut.usage) ? brut.usage : null;
  if (!u) return { entree_total: null, cache_lu: null, sortie_total: null, raisonnement: null, texte: null };
  const d = isObj(u.input_tokens_details) ? u.input_tokens_details : {}, o = isObj(u.output_tokens_details) ? u.output_tokens_details : {};
  const sortie = num(u.output_tokens), rais = num(o.reasoning_tokens);
  return { entree_total: num(u.input_tokens), cache_lu: num(d.cached_tokens), sortie_total: sortie, raisonnement: rais, texte: sortie !== null && rais !== null ? Math.max(0, sortie - rais) : null };
}
function contexteDe(requete, n_historique, n_passages) {
  const r = isObj(requete) ? requete : {}, req = isObj(r.requete_openai) ? r.requete_openai : {}, emp = isObj(r.empreintes) ? r.empreintes : {};
  return { octets_requete: num(emp.octets_requete) ?? (isObj(r.requete_openai) ? octets(JSON.stringify(req)) : null),
    octets_instructions: typeof req.instructions === 'string' ? octets(req.instructions) : null,
    octets_entree: req.input !== undefined ? octets(JSON.stringify(req.input)) : null,
    octets_outils: req.tools !== undefined ? octets(JSON.stringify(req.tools)) : null,
    n_historique: num(n_historique), n_passages_eos: num(n_passages) };
}
const effortDe = requete => (isObj(requete) && isObj(requete.requete_openai) && isObj(requete.requete_openai.reasoning) && typeof requete.requete_openai.reasoning.effort === 'string' ? requete.requete_openai.reasoning.effort : null);

// ENG-09 lot B : si « v0.4 Effort (banc) » a modifié la requête, la requête réellement envoyée est la sienne ; la trace porte l'écart avec la configuration validée par la garde (clé « effort_banc » absente sinon).
function envoyee(requete, effort) {
  if (!(isObj(effort) && isObj(effort.effort_banc) && effort.effort_banc.applique === true && isObj(effort.requete_openai))) return { requete, ecart: {} };
  return { requete: { requete_openai: effort.requete_openai, empreintes: {} }, ecart: { effort_banc: { applique: true, garde_config: effort.effort_banc.garde_config } } };
}

// type de tour d'après les appels RÉELLEMENT exécutés (DEF-06 : le « type_tour » du journal gelé est défaillant)
function typeTour(resultats_initial, complement_accepte) {
  if (complement_accepte > 0) return 'complement';
  const codes = new Set((Array.isArray(resultats_initial) ? resultats_initial : []).filter(isObj).map(r => String(r.competence || String(r.capacite || '').split('.')[0] || '?')));
  return codes.size === 0 ? 'sans_competence' : (codes.size === 1 ? 'une_competence' : 'plusieurs_competences');
}

// e : { http_redaction[], http_reprise[], adapte_redaction[], adapte_reprise[], requetes_redaction[], requetes_reprise[] (sorties des nœuds « Requête OpenAI »), complements[] (sorties de « Complément ? », une par rédaction),
//       duree_reprise_ms, n_historique, n_passages_eos, resultats_initial, total_ms, avant_redaction_ms }
function tracerLatence(e) {
  const li = k => (Array.isArray(e[k]) ? e[k] : []);
  const h1 = li('http_redaction'), h2 = li('http_reprise'), a1 = li('adapte_redaction'), a2 = li('adapte_reprise'), q1 = li('requetes_redaction'), q2 = li('requetes_reprise'), cp = li('complements');
  const appels = []; let rang = 0;
  h1.forEach((brut, k) => { rang++; const s = envoyee(q1[k] || null, li('effort_redaction')[k]), q = s.requete;
    appels.push({ etape: k === 0 ? 'redaction' : 'redaction_' + k, tentative: rang, statut: statutDe(brut, a1[k]), modele: (isObj(brut) && typeof brut.model === 'string' ? brut.model : null) ?? (isObj(a1[k]) ? a1[k].model ?? null : null) ?? null, effort_effectif: effortDe(q),
      duree_ms: num((cp[k] || {}).redaction_ms), premier_jeton_ms: null, premier_jeton_motif: 'voie_sans_flux', jetons: jetonsDe(brut), contexte: contexteDe(q, e.n_historique, e.n_passages_eos), ...s.ecart }); });
  h2.forEach((brut, k) => { rang++; const s = envoyee(q2[k] || null, li('effort_reprise')[k]), q = s.requete;
    appels.push({ etape: 'reprise', tentative: rang, statut: statutDe(brut, a2[k]), modele: (isObj(brut) && typeof brut.model === 'string' ? brut.model : null) ?? (isObj(a2[k]) ? a2[k].model ?? null : null) ?? null, effort_effectif: effortDe(q),
      duree_ms: num(e.duree_reprise_ms), premier_jeton_ms: null, premier_jeton_motif: 'voie_sans_flux', jetons: jetonsDe(brut), contexte: contexteDe(q, e.n_historique, e.n_passages_eos), ...s.ecart }); });
  const decisions = cp.map(c => (isObj(c) && isObj(c.complement) ? c.complement : {}));
  const tentatives = { redaction: h1.length, reprise: h2.length, complement_demande: decisions.filter(d => d.demande === true).length, complement_accepte: decisions.filter(d => d.accepte === true).length };
  const dur = appels.map(a => a.duree_ms).filter(v => v !== null);
  const sorties = appels.map(a => a.jetons.sortie_total).filter(v => v !== null);
  const redactionMs = dur.length ? somme(dur) : null;
  const total = num(e.total_ms), avant = num(e.avant_redaction_ms);
  const repartition_ms = { avant_redaction: avant, redaction: redactionMs, apres_redaction: total !== null && avant !== null && redactionMs !== null ? Math.max(0, total - avant - redactionMs) : null };
  const sortieTot = somme(sorties);
  const estim = appels.filter(a => a.duree_ms !== null && a.jetons.raisonnement !== null && a.jetons.sortie_total > 0).map(a => a.duree_ms * a.jetons.raisonnement / a.jetons.sortie_total);
  const derive = { ms_par_jeton_sortie: redactionMs !== null && sortieTot > 0 ? Math.round(redactionMs / sortieTot * 100) / 100 : null,
    part_raisonnement_estimee: estim.length ? Math.round(somme(estim)) : null };   // ESTIMATION, en ms : duree_ms × raisonnement / sortie_total, sommée sur les appels
  return { version: VERSION_LATENCE, appels_modele: appels, tentatives, repartition_ms, derive, type_tour_v04: typeTour(e.resultats_initial, tentatives.complement_accepte) };
}
module.exports = { VERSION_LATENCE, TYPES_TOUR, tracerLatence, typeTour, statutDe, jetonsDe, contexteDe };
