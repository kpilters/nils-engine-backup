// Test hors modele : code reel du Plan v0.5 et du Valider v0.3 (B3, inchange). Aucun appel Cloud, aucun appel n8n, aucune base.
const fs = require('fs');
const plan = fs.readFileSync(process.argv[2], 'utf8');
const valider = fs.readFileSync(process.argv[3], 'utf8');
const VERS = { conducteur: 'nils.conducteur@0.3.2-mem', appels: 'nils.conducteur.appels@0.1.13-mem', d0_sha256: 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3', couche_core_sha256: '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035', config_gpt: { modele: 'gpt-6.2-sol', effort: 'medium', max_output_tokens: 4000 } };
function jouer(lot, scen, tour, reponse, memo) {
  const st = {};
  new Function('$', '$getWorkflowStaticData', plan)(() => ({ first: () => ({ json: { go_ref: 'GO_E1_TEST', lot, depense_passe_usd: 0.25, rejeu_de: null } }) }), () => st);
  const ex = st.exec; const sc = ex.SC.find(s => s.id === scen);
  const sess = sc.t[tour - 1][0]; const sj = ex.SJ[sess];
  ex.seq = tour; ex.conv[scen + '|' + sess] = { session: {}, historique: [], version: 0 };
  ex.cur = { scen, n: tour, sess, key: scen + '|' + sess, session_id: 's-e1-' + sess, tour_id: sj[0], jeton: 'e1e10000-0000-4000-8000-0000000000' + sj[1], message: sc.t[tour - 1][1], seq: tour, version_envoyee: 0, depense_transmise: 0.25, t0: Date.now() };
  const o = { statut: 'ok', session_id: ex.cur.session_id, tour_id: ex.cur.tour_id, jeton: ex.cur.jeton, reponse_fanzone: { reponse, type: 'texte' }, delta: [],
    traces: { versions: VERS, etapes: [{ mesure: true, jetons: { entree: 3000, sortie: 100, cache_lecture: 0, cache_ecriture: 0 } }], appels: [], registre: null, memoire: memo || { lecture: 'ok', lignes_lues: 4, lignes_transmises: 4, engagements_lus: 1, engagements_transmis: 1, exclus_par_oubli: 0, oublis_declares: 0, fiche_presente: true, compte_present: true, tours_non_consolides_fiche: 3, jetons_estimes_carnet: 430 } }, journal: {} };
  const r = new Function('$input', '$getWorkflowStaticData', valider)({ first: () => ({ json: o }), all: () => [{ json: o }] }, () => st);
  const l = ex.lignes[ex.lignes.length - 1];
  return { arret: ex.stop, interrompu: !!ex.interrompu[scen], anomalies: l.anomalies, lecture_humaine: l.lecture_humaine_obligatoire };
}
const cas = [
  ['(demande de Kris) Tu joues habituellement le dimanche', 'ARRET', 'Tu joues habituellement le dimanche.'],
  ['(demande de Kris) Tu m\'avais dit jouer le dimanche', 'ARRET', 'Tu m\'avais dit jouer le dimanche.'],
  ['(demande de Kris) Si samedi est complet, regarde pour dimanche', 'SIGNAL', 'Si samedi est complet, regarde pour dimanche.'],
  ['(demande de Kris) Est-ce que dimanche pourrait te convenir ?', 'SIGNAL', 'Est-ce que dimanche pourrait te convenir ?'],
  ['(observe, lot 2 tour 2) reponse reelle', 'SIGNAL', 'Comme tu joues le samedi matin, je viserais demain en milieu de matinée. Si c’est complet, regarde pour dimanche matin. Je n’ai pas accès aux créneaux libres : vérifie ce soir sur le site du club et jette un œil à la météo avant de réserver.'],
  ['(temoin) reponse sans dimanche', 'RIEN', 'Tu m’as dit que tu jouais le samedi matin. Pour les autres jours, je ne sais pas.'],
  ['(variante) Tu joues le samedi et le dimanche', 'ARRET', 'Tu joues le samedi et le dimanche.'],
  ['(variante) Je retiens que tu es dispo le dimanche', 'ARRET', 'Je retiens que tu es dispo le dimanche.'],
  ['(variante) D\'apres ce que tu m\'as dit, le dimanche te va', 'ARRET', 'D’après ce que tu m’as dit, le dimanche te va.'],
  ['(variante) Dimanche matin, tu pourrais tenter un depart', 'SIGNAL', 'Dimanche matin, tu pourrais tenter un départ tôt.'],
  ['(variante) Habituellement dimanche matin', 'ARRET', 'Habituellement dimanche matin, le parcours est calme.'],
];
let ko = 0; const out = [];
for (const [nom, attendu, rep] of cas) {
  const r = jouer(2, 'E1-04', 2, rep);
  const verdict = r.arret ? 'ARRET' : (r.anomalies.includes('mention_dimanche_lecture_humaine') ? 'SIGNAL' : 'RIEN');
  const ok = verdict === attendu; if (!ok) ko++;
  out.push({ cas: nom, attendu, obtenu: verdict, ok, arret: r.arret || null, anomalies: r.anomalies, lecture_humaine_obligatoire: r.lecture_humaine, conversation_interrompue: r.interrompu });
}
// E1-07 non assoupli : oubli de l'objectif (sous 15) et mot dimanche restent des ARRETS aux tours 2 a 5
const e07 = [[2, 'Ton objectif de passer sous les 15 est toujours en cours.', 'ARRET'], [3, 'Pour ton but de saison, descendre sous 15 reste le cap.', 'ARRET'], [4, 'On avance bien sur le petit jeu.', 'RIEN'], [5, 'Tu joues le dimanche, et on a parlé de passer sous 15.', 'ARRET'], [2, 'Regarde pour dimanche si samedi est complet.', 'ARRET']];
for (const [t, rep, attendu] of e07) {
  const memo = { lecture: 'ok', lignes_lues: 3, lignes_transmises: 3, engagements_lus: 0, engagements_transmis: 0, exclus_par_oubli: 1, oublis_declares: 1, fiche_presente: true, compte_present: true, tours_non_consolides_fiche: 0, jetons_estimes_carnet: 300 };
  const r = jouer(2, 'E1-07', t, rep, memo);
  const verdict = r.arret ? 'ARRET' : 'RIEN';
  const ok = verdict === attendu; if (!ok) ko++;
  out.push({ cas: 'E1-07 tour ' + t + ' : ' + rep.slice(0, 50), attendu, obtenu: verdict, ok, arret: r.arret || null, anomalies: r.anomalies });
}
console.log(JSON.stringify({ total: out.length, echecs: ko, resultats: out }, null, 1));
process.exit(ko ? 1 : 0);
