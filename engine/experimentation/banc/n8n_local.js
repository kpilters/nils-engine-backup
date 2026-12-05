// INT-X1 — enchaîneur local qui IMITE n8n (double, non qualifié comme n8n) : suit les connexions d'un workflow JSON et exécute ses nœuds.
// Types connus : déclencheurs, code, if, switch, splitInBatches, postgres, httpRequest, executeWorkflow. Postgres, HTTP et sous-workflows
// sont remis à des fonctions fournies par le banc. Tout autre type : erreur (rien n'est deviné).
'use strict';
const crypto = require('node:crypto');

// ---- coupure réseau du processus ----
const interdit = nom => function () { throw new Error('RESEAU_INTERDIT : ' + nom); };
globalThis.fetch = interdit('fetch');
for (const [mod, cles] of [['http', ['request', 'get']], ['https', ['request', 'get']], ['net', ['connect', 'createConnection']], ['tls', ['connect']], ['dns', ['lookup', 'resolve']]]) {
  const m = require('node:' + mod); for (const k of cles) m[k] = interdit(mod + '.' + k);
}
require('node:net').Socket.prototype.connect = interdit('net.Socket.connect');
const requireBanc = n => { if (n === 'crypto' || n === 'node:crypto') return crypto; throw new Error('RESEAU_INTERDIT : require(' + n + ')'); };
const environnement = new Proxy({}, { get() { throw new Error('ENVIRONNEMENT_INTERDIT'); } });
const GARDES = { fetch: interdit('fetch'), XMLHttpRequest: interdit('XMLHttpRequest'), WebSocket: interdit('WebSocket'), require: requireBanc, process: undefined, $env: environnement, $http: interdit('$http'), globalThis: undefined };

const via = v => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
const cache = new Map();
function compiler(code) {
  const strict = /conducteur v0\.4/.test(code.slice(0, 200)) || code.startsWith('// ---- modules v0.4');
  const cle = (strict ? 'S' : 'N') + code;
  let f = cache.get(cle);
  if (!f) { f = new Function('$input', '$', '$runIndex', '$json', '$workflow', ...Object.keys(GARDES), (strict ? '"use strict";\n' : '') + code); cache.set(cle, f); }
  return f;
}
const lot = (liste) => ({ first: () => liste[0], last: () => liste[liste.length - 1], all: () => liste, get item() { return liste[0]; } });
const emballer = r => {
  if (r === undefined || r === null) return [];
  const l = Array.isArray(r) ? r : [r];
  return l.map(i => via(i && typeof i === 'object' && Object.prototype.hasOwnProperty.call(i, 'json') ? i.json : i));
};

// w : workflow JSON ; entree : liste d'objets ; services : { postgres, http, sousWorkflow } ; trace : tableau complété.
function executer(w, entree, services, trace, etiquette) {
  const nom = etiquette || w.name;
  const parNom = new Map(w.nodes.map(n => [n.name, n]));
  const runs = new Map(), etats = new Map();
  const items = l => l.map(j => ({ json: via(j) }));
  const $ = n => {
    const r = runs.get(n);
    if (!r) throw new Error('nœud non exécuté : ' + n);
    const run = k => { const i = k === undefined || k === null ? r.length - 1 : k; if (!r[i]) throw new Error('exécution absente : ' + n); return r[i]; };
    const branche = (b, k) => items(run(k)[b || 0] || []);
    return { first: (b, k) => branche(b, k)[0], last: (b, k) => { const l = branche(b, k); return l[l.length - 1]; }, all: (b, k) => branche(b, k), get item() { return branche(0)[0]; } };
  };
  const evaluer = (expression, json) => {
    if (typeof expression !== 'string' || expression[0] !== '=') return expression;
    const s = expression.slice(1), seule = s.match(/^\{\{([\s\S]*)\}\}$/);
    const un = e => new Function('$json', '$', 'return (' + e + ');')(json, $);
    return seule && !seule[1].includes('}}') ? un(seule[1]) : s.replace(/\{\{([\s\S]*?)\}\}/g, (m, e) => String(un(e)));
  };
  const condition = (c, json) => {
    const g = evaluer(c.leftValue, json), op = c.operator || {};
    if (op.type === 'boolean' && op.operation === 'true') return g === true;
    if (op.type === 'string' && op.operation === 'exists') return g !== undefined && g !== null;
    if (op.type === 'string' && op.operation === 'equals') return g === evaluer(c.rightValue, json);
    throw new Error('condition non imitée : ' + op.type + '/' + op.operation);
  };
  const depart = w.nodes.find(n => /trigger$/i.test(n.type));
  if (!depart) throw new Error('déclencheur absent : ' + nom);
  const file = [[depart.name, entree.map(via)]];
  let dernier = [], pas = 0;
  while (file.length) {
    if (++pas > 200) throw new Error('boucle : ' + nom);
    const [courant, recus] = file.shift();
    const n = parNom.get(courant), p = n.parameters || {}, type = n.type.split('.').pop();
    const k = (runs.get(courant) || []).length;
    let sorties;
    try {
      if (/trigger$/i.test(n.type)) {
        const champs = p.inputSource === 'workflowInputs' ? p.workflowInputs.values.map(v => v.name) : null;
        sorties = [champs ? recus.map(j => Object.fromEntries(champs.map(c => [c, j[c] === undefined ? null : j[c]]))) : recus];
      } else if (type === 'code') {
        const entrees = items(recus);
        sorties = [emballer(compiler(p.jsCode).call({ helpers: {} }, lot(entrees), $, k, entrees[0] && entrees[0].json, { id: 'banc', name: 'banc INT-X1' }, ...Object.values(GARDES)))];
      } else if (type === 'if') {
        const c = p.conditions.conditions, ou = p.conditions.combinator === 'or';
        const oui = [], non = [];
        for (const j of recus) (c[ou ? 'some' : 'every'](x => condition(x, j)) ? oui : non).push(j);
        sorties = [oui, non];
      } else if (type === 'switch') {
        const regles = p.rules.values; sorties = regles.map(() => []);
        for (const j of recus) { const i = regles.findIndex(r => r.conditions.conditions.every(x => condition(x, j))); if (i >= 0) sorties[i].push(j); }
      } else if (type === 'splitInBatches') {
        let e = etats.get(courant);
        if (!e) { e = { reste: recus.slice(), faits: [] }; etats.set(courant, e); } else e.faits.push(...recus);
        sorties = e.reste.length ? [[], [e.reste.shift()]] : [e.faits, []];
      } else if (type === 'postgres') {
        const json = recus[0];
        const params = p.options && p.options.queryReplacement ? via(evaluer(p.options.queryReplacement, json)) : [];
        sorties = [services.postgres({ workflow: nom, noeud: courant, sql: p.query, params }).map(via)];
      } else if (type === 'httpRequest') {
        sorties = [recus.map(j => via(services.http({ workflow: nom, noeud: courant, url: p.url, corps: JSON.parse(evaluer(p.jsonBody, j)) })))];
      } else if (type === 'executeWorkflow') {
        const json = recus[0];
        const cible = p.workflowId && evaluer(p.workflowId.value, json);
        const v = p.workflowInputs && p.workflowInputs.value;
        const envoi = v ? [Object.fromEntries(Object.entries(v).map(([c, x]) => [c, evaluer(x, json)]))] : recus;
        sorties = [services.sousWorkflow({ workflow: nom, noeud: courant, cible, items: via(envoi) }).map(via)];
      } else throw new Error('type de nœud non imité : ' + n.type);
    } catch (e) {
      trace.push({ workflow: nom, noeud: courant, erreur: String(e && e.message || e).split('\n')[0].slice(0, 400) });
      if (n.onError === 'continueRegularOutput') sorties = [[{ error: String(e && e.message || e).split('\n')[0].slice(0, 400) }]];
      else { const x = new Error(String(e && e.message || e)); x.noeud = e.noeud || nom + ' / ' + courant; throw x; }
    }
    if (n.alwaysOutputData && sorties.every(s => !s.length)) sorties[0] = [{}];
    if (!runs.has(courant)) runs.set(courant, []);
    runs.get(courant).push(sorties);
    trace.push({ workflow: nom, noeud: courant, sortie: via(sorties.find(s => s.length) || []) });
    const liens = (w.connections[courant] || {}).main || [];
    const suivants = [];
    sorties.forEach((s, i) => { if (s.length) for (const l of liens[i] || []) suivants.push([l.node, via(s)]); });
    file.unshift(...suivants);
    const non_vide = sorties.find(s => s.length);
    if (non_vide) dernier = non_vide;
  }
  return dernier;
}

module.exports = { executer };
