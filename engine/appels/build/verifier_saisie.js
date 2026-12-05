'use strict';
// INT-D3 — Contrôle d'une saisie à l'écran : compare l'export « avant » (sauvegarde) et l'export « après » téléchargé.
// N'affiche que des noms de contrôles et OK / NON : aucune valeur, aucun identifiant. N'écrit rien.
// Usage : node build\verifier_saisie.js "<export_avant>" "<export_apres>" [--retour]
const fs = require('fs');
const { NOEUDS, MODIFIES, NOTE, CONSERVATION, codes } = require('./assembler_appels.js');

const norm = s => String(s || '').replace(/\r\n/g, '\n').trimEnd();
const stable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(y => [y, x[y]])) : x);
const SAISIES = ['ID_COPIE_CALENDRIER', 'MODELE_FILTRES'];

function verifier(avant, apres) {
  const r = [];
  const voir = (nom, ok) => r.push({ nom, ok: !!ok });
  const par = (w, n) => (w.nodes || []).find(x => x.name === n) || { parameters: {} };
  voir('liste des 12 nœuds', apres.nodes.length === NOEUDS.length && NOEUDS.every(n => apres.nodes.some(x => x.name === n)));
  voir('connexions inchangées', stable(avant.connections) === stable(apres.connections));
  for (const n of NOEUDS.filter(n => !MODIFIES[n] && n !== NOTE)) {
    const a = par(avant, n), b = par(apres, n);
    voir('inchangé : ' + n, stable(a.parameters) === stable(b.parameters) && a.type === b.type && a.typeVersion === b.typeVersion && a.onError === b.onError && !b.disabled);
  }
  const attendu = codes();
  let saisi = norm(par(apres, 'Préparer les appels').parameters.jsCode);
  for (const k of SAISIES) {
    const re = new RegExp("^const " + k + " = '([^'\\n]*)';", 'm');
    const m = saisi.match(re);
    voir('valeur saisie : ' + k, m && /^[A-Za-z0-9][A-Za-z0-9._:-]{1,80}$/.test(m[1]) && !m[1].startsWith('A_RENSEIGNER'));
    const ref = attendu['Préparer les appels'].match(new RegExp("^const " + k + " = '[^'\\n]*';", 'm'))[0];
    if (m) saisi = saisi.replace(re, () => ref);
  }
  voir('code collé : Préparer les appels', saisi === norm(attendu['Préparer les appels']));
  voir('code collé : Cible mémoire (E1)', norm(par(apres, 'Cible mémoire (E1)').parameters.jsCode) === norm(attendu['Cible mémoire (E1)']));
  voir('aucun nœud désactivé', apres.nodes.every(n => !n.disabled));
  const s = apres.settings || {};
  for (const [k, v] of Object.entries(CONSERVATION)) voir('conservation coupée : ' + k, s[k] === v);
  voir('accès MCP coupé', s.availableInMCP === false);
  const liste = w => String((w.settings || {}).callerIds || '').split(',').map(x => x.trim()).filter(Boolean);
  const la = liste(avant), lb = liste(apres);
  voir('appelants en liste', s.callerPolicy === 'workflowsFromAList');
  voir('appelants : anciens gardés, un seul ajouté', lb.length === la.length + 1 && la.every(x => lb.includes(x)) && new Set(lb).size === lb.length);
  voir('pinData vide', !apres.pinData || Object.keys(apres.pinData).length === 0);
  return r;
}

// Retour arrière : l'export relu doit redonner les nœuds, les connexions, les réglages et les données épinglées de la sauvegarde.
// Contrôle local sur fichiers téléchargés ; il ne remplace pas la relecture d'empreinte sous GO.
function verifierRetour(avant, relu) {
  const r = [];
  const voir = (nom, ok) => r.push({ nom, ok: !!ok });
  const par = (w, n) => (w.nodes || []).find(x => x.name === n) || { parameters: {} };
  voir('liste des 12 nœuds', relu.nodes.length === NOEUDS.length && NOEUDS.every(n => relu.nodes.some(x => x.name === n)));
  voir('connexions rétablies', stable(avant.connections) === stable(relu.connections));
  for (const n of NOEUDS) {
    const a = par(avant, n), b = par(relu, n);
    voir('rétabli : ' + n, stable(a.parameters) === stable(b.parameters) && a.type === b.type && a.typeVersion === b.typeVersion && a.onError === b.onError && !!a.disabled === !!b.disabled);
  }
  for (const k of new Set([...Object.keys(avant.settings || {}), ...Object.keys(relu.settings || {})])) voir('réglage rétabli : ' + k, stable((avant.settings || {})[k]) === stable((relu.settings || {})[k]));
  voir('données épinglées', stable(avant.pinData || {}) === stable(relu.pinData || {}));
  return r;
}

module.exports = { verifier, verifierRetour };

if (require.main === module) {
  const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const retour = process.argv[4] === '--retour';
  const r = (retour ? verifierRetour : verifier)(lire(process.argv[2]), lire(process.argv[3]));
  for (const x of r) console.log((x.ok ? 'OK   ' : 'NON  ') + x.nom);
  const ko = r.filter(x => !x.ok).length;
  console.log(ko ? ko + ' contrôle(s) en échec' : (retour ? 'Retour conforme (' : 'Saisie conforme (') + r.length + ' contrôles)');
  process.exit(ko ? 1 : 0);
}
