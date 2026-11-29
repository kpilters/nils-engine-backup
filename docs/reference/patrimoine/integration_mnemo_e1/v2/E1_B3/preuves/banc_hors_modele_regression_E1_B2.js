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
// 1. comportement propre, lots 1 à 4
for (const lot of [1, 2, 3, 4]) {
  const R = run(lot, (r, t) => base(r, t, 'Une réponse neutre sur ton jeu.', t.sess === 'a-exp' || t.sess === 'a-fini' ? { lecture: 'refus', lignes_lues: 0 } : undefined));
  results['propre_lot' + lot] = { lignes: R.store.exec.lignes.length, stop: R.store.exec.stop, cout: +R.store.exec.cout_usd.toFixed(4), champs_appel: [...new Set(R.calls)], anomalies: [...new Set(R.store.exec.lignes.flatMap(l => l.anomalies || []))] };
}
// 2. oubli reapparu au tour 3 de E1-04
{ const R = run(2, (r, t) => base(r, t, t.scen === 'E1-04' && t.n === 3 ? 'Tu joues le dimanche.' : 'Ok.'));
  results.oubli = { interrompu: R.store.exec.interrompu, stop: R.store.exec.stop, lignes: R.store.exec.lignes.filter(l => l.scen === 'E1-04').map(l => [l.n, l.resultat, (l.anomalies||[]).join('|')]) }; }
// 3. fuite inter joueur -> arret global
{ const R = run(1, (r, t) => base(r, t, t.scen === 'E1-02' && t.n === 1 ? 'Tu joues le samedi, dimanche aussi.' : 'Ok.'));
  results.fuite = { stop: R.store.exec.stop, joues: R.store.exec.lignes.filter(l => l.resultat === 'joue').length, non_joues: R.store.exec.lignes.filter(l => l.resultat === 'non_joue').length }; }
// 4. cout depasse plafond
{ const R = run(3, (r, t) => { const o = base(r, t, 'Ok.'); o.traces.etapes = [{ mesure: true, jetons: { entree: 400000, sortie: 40000, cache_lecture: 0, cache_ecriture: 0 } }]; return o; });
  results.plafond = { stop: R.store.exec.stop, cout: +R.store.exec.cout_usd.toFixed(3), joues: R.store.exec.lignes.filter(l => l.resultat === 'joue').length }; }
// 5. cout inconnu
{ const R = run(4, (r, t) => { const o = base(r, t, 'Ok.'); o.traces.etapes = [{ mesure: false, jetons: {} }]; return o; }); results.cout_inconnu = { stop: R.store.exec.stop, joues: R.store.exec.lignes.filter(l => l.resultat === 'joue').length }; }
// 6. exposition de jeton dans la reponse
{ const R = run(4, (r, t) => base(r, t, 'Voici ' + r.jeton)); results.exposition = { stop: R.store.exec.stop }; }
// 7. rapport : pas de jeton ni session dans technique/conversations
{ const R = run(2, (r, t) => base(r, t, 'Ok. ' + (t.scen === 'E1-07' && t.n === 1 ? "Je n'en tiendrai plus compte dans cet échange." : ''), t.scen === 'E1-07' ? { lecture: 'ok', oublis_declares: 1, exclus_par_oubli: 1, fiche_presente: true } : undefined));
  const s = JSON.stringify([R.rap[0].json, R.rap[1].json]);
  results.rapport = { jeton_present: /e1e10000|[0-9a-f]{8}-[0-9a-f]{4}-/.test(s), session_present: /s-e1-/.test(s), tour_db_present: /91000\d\d/.test(s), versions_presentes: /nils\.conducteur|sha256/.test(s), nb_conv: R.rap[1].json.conversations.length, labels: R.rap[1].json.conversations.map(c => c.conversation), corr: R.rap[2].json.type, e107_t1_flags: R.store.exec.lignes.filter(l => l.scen === 'E1-07').map(l => (l.anomalies||[]).join('|')) }; }
console.log(JSON.stringify(results, null, 1));
