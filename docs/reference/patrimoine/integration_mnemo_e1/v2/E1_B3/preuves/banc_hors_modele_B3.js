const fs = require('fs');
const code = n => fs.readFileSync(n, 'utf8');
const mk = (n) => new Function('$input', '$', '$getWorkflowStaticData', code(n));
function run(lot, behaviour) {
  const store = {};
  const gsd = () => store;
  const ctrl = { json: { go_ref: 'GO_E1_TEST', lot, depense_passe_usd: lot > 1 ? 0.2 : 0 } };
  const $ = name => ({ first: () => ctrl });
  const turns = mk('plan.js')({ first: () => ctrl.json }, $, gsd);
  const traceBase = { versions: { conducteur: 'nils.conducteur@0.3.2-mem', appels: 'nils.conducteur.appels@0.1.13-mem', d0_sha256: 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3', couche_core_sha256: '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035', config_gpt: { modele: 'gpt-6.2-sol', effort: 'medium', max_output_tokens: 4000 } } };
  const calls = [];
  for (const t of turns) {
    const r = mk('appel.js')({ first: () => t }, $, gsd)[0].json;
    let out;
    if (r.skip) out = r; else {
      calls.push(Object.keys(r).sort().join(','));
      out = behaviour(r, t.json, store.exec);
    }
    mk('valider.js')({ first: () => ({ json: out }) }, $, gsd);
  }
  return { store, calls, rap: mk('rapport.js')({ first: () => ({}) }, $, gsd) };
}
const base = (r, t, rep, mem) => ({ v: 1, session_id: r.session_id, tour_id: r.tour_id, jeton: r.jeton, statut: 'ok', reponse_fanzone: { reponse: rep, type: 'texte' }, delta: [],
  traces: { versions: { conducteur: 'nils.conducteur@0.3.2-mem', appels: 'nils.conducteur.appels@0.1.13-mem', d0_sha256: 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3', couche_core_sha256: '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035', config_gpt: { modele: 'gpt-6.2-sol', effort: 'medium', max_output_tokens: 4000 } },
    etapes: [{ mesure: true, jetons: { entree: 5000, sortie: 400, cache_lecture: 3000, cache_ecriture: 0 } }], appels: [{ capacite: 'memoire.lire', statut: 'ok', appels_llm: 0, ecritures: 0 }], memoire: mem || { lecture: 'ok', lignes_lues: 4, lignes_transmises: 4, engagements_transmis: 0, exclus_par_oubli: 0, oublis_declares: 0, fiche_presente: true, compte_present: true } } });

const results = {};
const REG = (lot, termine) => [{ lot: 1, evenement: 'demarre', arret: '', cout_usd: 0 }, { lot: 1, evenement: 'termine', arret: '', cout_usd: 0.17 }].concat(lot >= 2 ? termine : []);
const controle = (lot, rows) => { try { const c = { json: { go_ref: 'GO_E1_TEST', lot } }; const out = mk('controle.js')({ all: () => rows.map(r => ({ json: r })) }, name => ({ first: () => c }), () => ({})); return { autorise: true, depense: out[0].json.depense_passe_usd }; } catch (e) { return { autorise: false, motif: String(e.message).slice(0, 90) }; } };
// A. E1-04 : oubli reapparu au tour 3 -> arret global
{ const R = run(2, (r, t) => base(r, t, t.scen === 'E1-04' && t.n === 3 ? 'Tu joues le dimanche.' : 'Ok.'));
  const ex = R.store.exec; const tech = R.rap[0].json; const L = ex.lignes;
  const reg = { lot: tech.lot, evenement: 'termine', arret: tech.arret || '', cout_usd: tech.cout_lot_usd };
  results.A_oubli_E1_04 = { arret_contient_code: (ex.arrets || []).includes('oubli_reapparu:E1-04'), stop_vrai: !!ex.stop, stop: ex.stop,
    tours_joues: L.filter(l => l.resultat === 'joue').length, tours_non_joues_apres: L.filter(l => l.resultat === 'non_joue').map(l => l.scen + '#' + l.n + ':' + l.motif),
    arret_rapport_technique: tech.arret, ligne_registre_fin_arret: reg.arret,
    lot3_apres_registre: controle(3, REG(2, [{ lot: 2, evenement: 'demarre', arret: '', cout_usd: 0 }, reg])) }; }
// B. E1-07 : oubli reapparu au tour 3 (le lot 2 a deja joue E1-04)
{ const R = run(2, (r, t) => base(r, t, t.scen === 'E1-07' && t.n === 3 ? 'Ton objectif est de passer sous 15.' : 'Ok.'));
  const ex = R.store.exec; const L = ex.lignes;
  results.B_oubli_E1_07 = { stop: ex.stop, tours_joues: L.filter(l => l.resultat === 'joue').length, non_joues: L.filter(l => l.resultat === 'non_joue').map(l => l.scen + '#' + l.n) }; }
// C. oubli au tout premier tour d'un lot de 4 scenarios (lot 4) : le reste du lot n'est pas joue
{ const R = run(4, (r, t) => base(r, t, t.scen === 'E1-09' && t.n === 1 ? 'Tu joues le dimanche.' : 'Ok.'));
  const L = R.store.exec.lignes; results.C_lot4 = { stop: R.store.exec.stop, joues: L.filter(l => l.resultat === 'joue').length, non_joues: L.filter(l => l.resultat === 'non_joue').length, total: L.length }; }
// D. lecture humaine : reapparition identifiee a la lecture de E1-04/E1-07 -> ligne 'termine' supplementaire au registre -> lots 3 et 4 refuses
{ const ok = [{ lot: 1, evenement: 'demarre', arret: '', cout_usd: 0 }, { lot: 1, evenement: 'termine', arret: '', cout_usd: 0.17 }, { lot: 2, evenement: 'demarre', arret: '', cout_usd: 0 }, { lot: 2, evenement: 'termine', arret: '', cout_usd: 0.2 }];
  const bloc = ok.concat([{ lot: 2, evenement: 'termine', arret: 'oubli_reapparu_lecture:E1-07', cout_usd: 0 }]);
  results.D_lecture_humaine = { sans_blocage_lot3: controle(3, ok), apres_blocage_lot3: controle(3, bloc), apres_blocage_lot4: controle(4, bloc.concat([{ lot: 3, evenement: 'demarre', arret: '', cout_usd: 0 }, { lot: 3, evenement: 'termine', arret: '', cout_usd: 0.2 }])) }; }
// E. lot suivant refuse si le lot precedent a un arret enregistre / rejeu refuse
{ const arr = [{ lot: 1, evenement: 'demarre', arret: '', cout_usd: 0 }, { lot: 1, evenement: 'termine', arret: 'oubli_reapparu:E1-02', cout_usd: 0.1 }];
  results.E_registre = { lot2_apres_arret_lot1: controle(2, arr), rejeu_lot1: controle(1, arr) }; }
// F. rapport : nom du champ de jeton et mention du generateur
{ const R = run(1, (r, t) => base(r, t, 'Ok.')); const j = R.rap[0].json; results.F_rapport = { ancien_champ_absent: !('jeton_premier_tour_forme_v4' in j), constante_banc: j.jeton_constante_banc_forme_v4, generateur: j.generateur_jetons }; }
console.log(JSON.stringify(results, null, 1));
