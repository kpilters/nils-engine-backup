const fs = require('fs');
const code = n => fs.readFileSync(n, 'utf8');
const mk = (n) => new Function('$input', '$', '$getWorkflowStaticData', code(n));
const results = {};
const G = (c) => { try { return mk('garde.js')({ first: () => ({ json: c }) }, null, null)[0].json; } catch (e) { return 'REFUS: ' + e.message; } };
const CT = (c, rows) => { try { const g = { json: c }; return mk('controle.js')({ all: () => rows.map(r => ({ json: r })) }, n => ({ first: () => g }), null)[0].json; } catch (e) { return 'REFUS: ' + e.message; } };
const R = (lot, evt, go, cout, arret) => ({ lot, evenement: evt, go_ref: go, cout_usd: cout, arret: arret || '' });
const L1 = [R(1, 'demarre', 'GO_E1_20261127_01', 0), R(1, 'termine', 'GO_E1_20261127_01', 0.113254)];
results.garde = {
  underscore: G({ go_ref: 'GO_E1_20261127_01', mode: 'reel', lot: 1 }),
  tiret: G({ go_ref: 'GO_E1_20261127-01', mode: 'reel', lot: 1 }),
  espace_refuse: G({ go_ref: 'GO_E1_2026 11', mode: 'reel', lot: 1 }),
  rejeu_ok: G({ go_ref: 'GO_E1_20261127_R1', rejeu_de: 'GO_E1_20261127_01', mode: 'reel', lot: 1 }),
  rejeu_meme_ref: G({ go_ref: 'GO_E1_20261127_01', rejeu_de: 'GO_E1_20261127_01', mode: 'reel', lot: 1 }),
  champ_inconnu: G({ go_ref: 'GO_E1_20261127_01', mode: 'reel', lot: 1, x: 1 })
};
const g1 = { go_ref: 'GO_E1_20261127_01', lot: 1, rejeu_de: null };
const rj = { go_ref: 'GO_E1_20261127_R1', lot: 1, rejeu_de: 'GO_E1_20261127_01' };
results.controle = {
  lot1_vide: CT(g1, []),
  lot1_deja_joue_sans_rejeu: CT({ ...g1, go_ref: 'GO_E1_X_02' }, L1),
  rejeu_lot1_ok: CT(rj, L1),
  rejeu_mauvaise_origine: CT({ ...rj, rejeu_de: 'GO_E1_AUTRE_01' }, L1),
  rejeu_go_deja_utilise: CT({ ...rj, go_ref: 'GO_E1_20261127_01' }, L1),
  rejeu_deuxieme: CT({ ...rj, go_ref: 'GO_E1_20261127_R2' }, L1.concat([R(1, 'rejeu_demarre', 'GO_E1_20261127_R1', 0), R(1, 'rejeu_termine', 'GO_E1_20261127_R1', 0.11)])),
  rejeu_apres_lot2: CT(rj, L1.concat([R(2, 'demarre', 'GO_E1_Z', 0)])),
  rejeu_lot_non_termine: CT(rj, [R(1, 'demarre', 'GO_E1_20261127_01', 0)]),
  lot2_apres_rejeu_ok: CT({ go_ref: 'GO_E1_L2_01', lot: 2, rejeu_de: null }, L1.concat([R(1, 'rejeu_demarre', 'GO_E1_20261127_R1', 0), R(1, 'rejeu_termine', 'GO_E1_20261127_R1', 0.11)])),
  lot2_rejeu_non_termine: CT({ go_ref: 'GO_E1_L2_01', lot: 2, rejeu_de: null }, L1.concat([R(1, 'rejeu_demarre', 'GO_E1_20261127_R1', 0)])),
  lot2_rejeu_arret: CT({ go_ref: 'GO_E1_L2_01', lot: 2, rejeu_de: null }, L1.concat([R(1, 'rejeu_demarre', 'x', 0), R(1, 'rejeu_termine', 'x', 0.1, 'oubli_reapparu:E1-02')])),
  rejeu_plafond: CT({ ...rj }, [R(1, 'demarre', 'GO_E1_20261127_01', 0), R(1, 'termine', 'GO_E1_20261127_01', 1.49)]),
  lot3_avec_R6_bloc: CT({ go_ref: 'GO_E1_L3', lot: 3, rejeu_de: null }, [R(1, 'demarre', 'a', 0), R(1, 'termine', 'a', 0.1), R(2, 'demarre', 'b', 0), R(2, 'termine', 'b', 0.2), R(2, 'termine', 'b', 0, 'oubli_reapparu_lecture:E1-07')])
};
console.log(JSON.stringify(results, null, 1));
