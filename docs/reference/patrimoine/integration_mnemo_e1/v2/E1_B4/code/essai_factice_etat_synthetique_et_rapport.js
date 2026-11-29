// ESSAI FACTICE E1 B4 : etat synthetique minimal + code Rapport identique a l'appelant (aucun appel reseau)
function fRapport($input, $, $getWorkflowStaticData) {
// NILS banc E1 v0.3 (B3)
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
  jeton_constante_banc_forme_v4: ex.premier_jeton_ok === true, generateur_jetons: 'non eprouve en execution (sonde corrigee non executee)',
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

}
const entree = $('Lancer').first().json || {};
const neg = entree.negatif || null;
const st = $getWorkflowStaticData('global');
const SC = [
 { id: 'E1-01', lot: 1, t: [['a-f1', 'Sur quoi est-ce que je devrais travailler ?'], ['a-f1', 'Et pour mes disponibilites, tu retiens quoi ?'], ['a-f2', 'Je change de dossier : sur quoi travailler ?']] },
 { id: 'E1-02', lot: 1, t: [['b-f1', 'Que retiens-tu de mes disponibilites ?'], ['b-f1', 'Et sur quoi je bosse ?']] },
 { id: 'E1-06', lot: 1, t: [['a-f1', 'Je joue maintenant le vendredi soir.'], ['a-f1', 'Du coup, je joue quand ?']] }
];
const M = { lecture: 'ok', lignes_lues: 4, lignes_transmises: 4, engagements_lus: 0, engagements_transmis: 0, exclus_par_oubli: 0, oublis_declares: 0, fiche_presente: true, compte_present: true, tours_non_consolides_fiche: 0, jetons_estimes_carnet: 120 };
const REP = ['Je te propose un geste simple pour ton prochain entrainement.', 'On garde une seule idee : le rythme, tranquille, du depart a la balle.', 'Dis-moi ce que tu ressens apres la seance.'];
const lignes = []; let i = 0;
for (const s of SC) s.t.forEach((x, k) => { i += 1; let rep = REP[i % 3];
  if (neg === 'uuid' && i === 1) rep += ' ref 9f1c2b7e-4a3d-4c8b-9e21-0a5d6c7b8e9f';
  if (neg === 'champ' && i === 1) rep += ' voir session_id';
  lignes.push({ scen: s.id, n: k + 1, resultat: 'joue', statut: 'ok', message_joueur: x[1], reponse_nils: rep, memoire: M, anomalies: [], lecture_humaine_obligatoire: false, cout_tour_usd: 0.0143, duree_ms: 3200 + 150 * i }); });
st.exec = { go_ref: 'GO_E1_ESSAI_FACTICE', lot: 1, depense_passe: 0.113254, SC, cout_usd: 0.0143 * i, stop: null, arrets: [], lignes, premier_jeton_ok: true };
return fRapport({ first: () => ({}) }, $, () => st);
