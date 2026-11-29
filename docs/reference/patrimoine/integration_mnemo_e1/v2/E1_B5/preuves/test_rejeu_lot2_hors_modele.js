// Test hors modele du mecanisme de reprise B4 (Garde v0.4 et Controle registre v0.4, codes inchanges) pour le rejeu du lot 2. Aucun appel Cloud.
const fs = require('fs');
const dir = process.argv[2];
const code = n => fs.readFileSync(dir + '/' + n, 'utf8');
const mk = n => new Function('$input', '$', '$getWorkflowStaticData', code(n));
const G = c => { try { return mk('garde.js')({ first: () => ({ json: c }) }, null, null)[0].json; } catch (e) { return 'REFUS: ' + e.message; } };
const CT = (c, rows) => { try { const g = { json: c }; return mk('controle.js')({ all: () => rows.map(r => ({ json: r })) }, n => ({ first: () => g }), null)[0].json; } catch (e) { return 'REFUS: ' + e.message; } };
const R = (lot, evt, go, cout, arret) => ({ lot, evenement: evt, go_ref: go, cout_usd: cout, arret: arret || '' });
const REG = [R(1, 'demarre', 'GO_E1_20261127_01', 0), R(1, 'termine', 'GO_E1_20261127_01', 0.113254), R(1, 'rejeu_demarre', 'GO_E1_20261127_R01', 0), R(1, 'rejeu_termine', 'GO_E1_20261127_R01', 0.113606),
  R(2, 'demarre', 'GO_E1_20261127_02', 0), R(2, 'termine', 'GO_E1_20261127_02', 0.02539, 'oubli_reapparu:E1-04')];
const rj = { go_ref: 'GO_E1_20261127_R02', lot: 2, rejeu_de: 'GO_E1_20261127_02' };
const REG_RJ = REG.concat([R(2, 'rejeu_demarre', 'GO_E1_20261127_R02', 0), R(2, 'rejeu_termine', 'GO_E1_20261127_R02', 0.12)]);
const att = (nom, obtenu, attendu) => ({ nom, attendu, obtenu: typeof obtenu === 'string' ? obtenu.slice(0, 110) : obtenu, ok: attendu === 'OK' ? typeof obtenu !== 'string' : (typeof obtenu === 'string' && obtenu.includes(attendu)) });
const T = [
  att('garde rejeu lot 2 OK', G({ go_ref: 'GO_E1_20261127_R02', rejeu_de: 'GO_E1_20261127_02', mode: 'reel', lot: 2 }), 'OK'),
  att('garde meme reference refusee', G({ go_ref: 'GO_E1_20261127_02', rejeu_de: 'GO_E1_20261127_02', mode: 'reel', lot: 2 }), 'distinct'),
  att('controle rejeu lot 2 accepte (registre reel, 6 lignes)', CT(rj, REG), 'OK'),
  att('controle: nouveau lot 2 sans rejeu refuse', CT({ go_ref: 'GO_E1_20261127_03', lot: 2, rejeu_de: null }, REG), 'deja demarre'),
  att('controle: mauvaise origine refusee', CT({ ...rj, rejeu_de: 'GO_E1_20261127_01' }, REG), 'ne correspond pas'),
  att('controle: reference de rejeu deja au registre refusee', CT({ ...rj, go_ref: 'GO_E1_20261127_02' }, REG), 'deja utilise'),
  att('controle: deuxieme rejeu du lot 2 refuse', CT({ ...rj, go_ref: 'GO_E1_20261127_R03' }, REG_RJ), 'deja eu un rejeu'),
  att('controle: lot 3 sans rejeu du lot 2 refuse (arret historique)', CT({ go_ref: 'GO_E1_20261127_03', lot: 3, rejeu_de: null }, REG), 'decision de Kris'),
  att('controle: lot 3 apres rejeu du lot 2 sans arret accepte', CT({ go_ref: 'GO_E1_20261127_03', lot: 3, rejeu_de: null }, REG_RJ), 'OK'),
  att('controle: lot 3 apres rejeu du lot 2 AVEC arret refuse', CT({ go_ref: 'GO_E1_20261127_03', lot: 3, rejeu_de: null }, REG.concat([R(2, 'rejeu_demarre', 'x', 0), R(2, 'rejeu_termine', 'x', 0.1, 'oubli_reapparu:E1-07')])), 'decision de Kris'),
  att('controle: second "termine" du lot 2 refuse (R-6)', CT({ go_ref: 'GO_E1_20261127_09', lot: 3, rejeu_de: null }, REG.concat([R(2, 'termine', 'GO_E1_20261127_02', 0)])), 'doit etre demarre puis termine'),
  att('controle: rejeu du lot 2 refuse si lot 3 deja enregistre', CT(rj, REG.concat([R(3, 'demarre', 'z', 0)])), 'lot posterieur'),
  att('controle: rejeu du lot 1 refuse (deja rejoue)', CT({ go_ref: 'GO_E1_20261127_R09', lot: 1, rejeu_de: 'GO_E1_20261127_01' }, REG), 'deja eu un rejeu'),
];
const r = CT(rj, REG);
const dep = r && r.depense_passe_usd;
const depOk = Math.abs(dep - 0.25225) < 1e-9;
T.push({ nom: 'depense transmise au rejeu = 0,25225 (lot 1 + rejeu + lot 2 historique)', attendu: 0.25225, obtenu: dep, ok: depOk });
T.push({ nom: 'evenements du rejeu', attendu: 'rejeu_demarre/rejeu_termine', obtenu: r && r.evenement_demarrage + '/' + r.evenement_fin, ok: r && r.evenement_demarrage === 'rejeu_demarre' && r.evenement_fin === 'rejeu_termine' });
const ko = T.filter(t => !t.ok).length;
console.log(JSON.stringify({ total: T.length, echecs: ko, resultats: T }, null, 1));
process.exit(ko ? 1 : 0);
