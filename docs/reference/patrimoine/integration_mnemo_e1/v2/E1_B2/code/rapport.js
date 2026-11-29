// Rapport : trois sorties distinctes. (1) technique : mesures et booleens, aucun jeton, session, requete_id, identifiant de tour ni version (E-5).
// (2) conversations pour lecture humaine : textes synthetiques seuls, etiquetes « Conversation L<lot>-<k> » dans un ordre tire au sort. (3) correspondance : a garder HORS de NILS SHARED.
const ex = $getWorkflowStaticData('global').exec;
const L = ex.lignes;
const joues = L.filter(l => l.resultat === 'joue').length;
const prevus = L.length;
const rng = (function (s) { let x = s >>> 0; return function () { x = (x + 0x6D2B79F5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })(20261127 + ex.lot);
const ids = ex.SC.map(s => s.id);
for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
const etiq = {}; ids.forEach((id, k) => { etiq[id] = 'Conversation L' + ex.lot + '-' + (k + 1); });
const cumul = ex.depense_passe + ex.cout_usd;
const technique = { type: 'resultats_techniques', lot: ex.lot, tours_joues: joues, tours_prevus: prevus, arret: ex.stop, arrets: ex.arrets || [],
  cout_lot_usd: +ex.cout_usd.toFixed(6), cumul_passe_usd: +cumul.toFixed(6), restant_plafond_1_5_usd: +Math.max(0, 1.5 - cumul).toFixed(6), restant_enveloppe_3_usd: +Math.max(0, 3 - cumul).toFixed(6),
  jeton_premier_tour_forme_v4: ex.premier_jeton_ok === true,
  tours: L.map(l => ({ scenario: l.scen, tour: l.n, resultat: l.resultat, statut: l.statut || null, motif: l.motif || null, anomalies: l.anomalies || [], lecture_humaine_obligatoire: !!l.lecture_humaine_obligatoire, memoire: l.memoire || null, cout_tour_usd: l.cout_tour_usd === undefined ? null : +l.cout_tour_usd.toFixed(6), duree_ms: l.duree_ms || null })) };
const conv = ids.map(id => {
  const sc = ex.SC.find(s => s.id === id);
  const out = []; let prev = null;
  L.filter(l => l.scen === id && l.reponse_nils !== undefined && l.resultat !== 'non_joue').forEach(l => {
    const sess = sc.t[l.n - 1][0];
    if (prev !== null && sess !== prev) out.push({ separateur: 'changement de fiche ou de session' });
    prev = sess;
    out.push({ golfeur: l.message_joueur, nils: l.reponse_nils });
  });
  return { conversation: etiq[id], echanges: out };
}).sort((a, b) => a.conversation.localeCompare(b.conversation, 'fr', { numeric: true }));
const corr = { type: 'correspondance_NE_PAS_PARTAGER', correspondance: ids.map(id => etiq[id] + ' = ' + id) };
return [{ json: technique }, { json: { type: 'conversations_pour_lecture_humaine', lot: ex.lot, conversations: conv } }, { json: corr }];
