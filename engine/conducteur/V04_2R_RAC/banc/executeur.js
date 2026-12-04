// RAC-D — banc hors ligne rejouable : exécute le CODE des nœuds (extraction D-407 pour la base ; code assemblé ici pour les trois nœuds du raccordement).
// Aucun réseau, aucun modèle, aucune base : « Appels », les deux lectures SQL et la rédaction sont remplacés par des retours inventés (fixture: true).
// fetch et tout client HTTP fournis au code évalué lèvent une erreur (SEC-RAC-S1 §2.1). Limite : « new Function » n'est pas un bac à sable du système.
// Les LIAISONS entre nœuds ne sont pas données par l'extraction : elles sont déduites du code (références « $('…') ») et de V04_2R/build/assembler_candidat.js.
'use strict';
const fs = require('fs'), path = require('path');
const A = require('../build/assembler_noeuds.js');

// ---- coupure réseau du processus et du code évalué ----
const interdit = nom => function () { throw new Error('RESEAU_INTERDIT : ' + nom); };
globalThis.fetch = interdit('fetch (processus)');
for (const [mod, cles] of [['http', ['request', 'get']], ['https', ['request', 'get']], ['net', ['connect', 'createConnection']], ['tls', ['connect']], ['dns', ['lookup', 'resolve']]]) { const m = require(mod); for (const k of cles) m[k] = interdit(mod + '.' + k); }
require('net').Socket.prototype.connect = interdit('net.Socket.connect');
const client = nom => Object.freeze({ httpRequest: interdit(nom + '.httpRequest'), httpRequestWithAuthentication: interdit(nom + '.httpRequestWithAuthentication'), request: interdit(nom + '.request'), requestWithAuthentication: interdit(nom + '.requestWithAuthentication') });
const requireBanc = n => { if (n === 'crypto' || n === 'node:crypto') return require('crypto'); throw new Error('RESEAU_INTERDIT : require(' + n + ')'); };
const environnement = new Proxy({}, { get() { throw new Error('ENVIRONNEMENT_INTERDIT'); } });
const GARDES = { fetch: interdit('fetch'), XMLHttpRequest: interdit('XMLHttpRequest'), WebSocket: interdit('WebSocket'), EventSource: interdit('EventSource'), require: requireBanc, process: undefined, $env: environnement, $helpers: client('$helpers'), $http: interdit('$http'), globalThis: undefined };

const copie = v => (v === undefined ? v : structuredClone(v));
const cache = new Map();
// refs : { nom : [ [json, …] par exécution ] }
function executer(code, entree, refs, runIndex) {
  const items = entree.map(j => ({ json: copie(j) }));
  const $input = { first: () => items[0], last: () => items[items.length - 1], all: () => items };
  const $ = n => {
    if (!refs[n]) throw new Error('nœud non exécuté : ' + n);
    const runs = refs[n], item = j => ({ json: copie(j) });
    const run = k => { if (!runs[k]) throw new Error('exécution absente : ' + n); return runs[k]; };
    return { first: (b, k) => item(run(k == null ? 0 : k)[0]), last: () => { const r = runs[runs.length - 1]; return item(r[r.length - 1]); }, all: (b, k) => (k == null ? runs.flat() : run(k)).map(item) };
  };
  const strict = code.startsWith('// ---- modules v0.4') || /conducteur v0\.4/.test(code.slice(0, 200));
  const cle = (strict ? 'S' : 'N') + code;
  let f = cache.get(cle);
  if (!f) { f = new Function('$input', '$', '$runIndex', '$json', '$workflow', ...Object.keys(GARDES), (strict ? '"use strict";\n' : '') + code); cache.set(cle, f); }
  const sortie = f.call({ helpers: client('this.helpers') }, $input, $, runIndex || 0, items[0] && items[0].json, { id: 'banc', name: 'banc hors ligne RAC-D' }, ...Object.values(GARDES));
  return { sortie, items };
}

const X = f => fs.readFileSync(path.join(A.EXTRACTION, f), 'utf8');
const RAC = A.codes();
const NOMS_RAC = { 'Comprendre et sélectionner': '45.js', 'Préparer la rédaction': '49.js', 'v0.4 Validation et restitution': '50.js' };
// version : { base: true } (les 53 nœuds extraits, tels quels) ou { modes: {…} } (trois nœuds RAC, constantes allumées en mémoire)
function codesDe(version) {
  const c = {};
  for (const [nom, f] of Object.entries(NOMS_RAC)) c[nom] = version.base ? X(f) : A.allumer((version.codes || RAC)[nom], version.modes);
  return c;
}

const COMPTE = 'a5a5a5a5-0000-4000-8000-00000000000a';   // compte SYNTHÉTIQUE de la recette A/B, seul admis par « Lire l'appel » avec le compte historique (jamais utilisé ici)
const JOUEUR = 'b0b0b0b0-0000-4000-8000-000000000001';   // fiche inventée
const identiteBanc = o => ({ mode: 'compte_test', compte: COMPTE, session_fanzone: 'fz-' + COMPTE, joueur_id: JOUEUR, membre_eos: 'banc-r01', verifiee_par: 'banc RAC-D (inventé)', ...(o || {}) });

// Un tour. t : { message, session, historique, tour_id, v04, identite, appelant (champs ajoutés à l'appel), fiche, appels: (appel, tour) => résultat, redaction: (ctx) => { reponse, … }, version }
function tour(t) {
  const version = t.version || { base: true };
  const C = codesDe(version);
  const refs = {}, journal = { entrees: {}, redactions: 0, appels_competences: [], requetes_modele: [] };
  const poser = (nom, items) => { (refs[nom] = refs[nom] || []).push(items.map(copie)); };
  const run = (nom, code, entree) => {
    const k = refs[nom] ? refs[nom].length : 0;
    const e = executer(code, entree, refs, k);
    (journal.entrees[nom] = journal.entrees[nom] || []).push({ entree, refs: Object.fromEntries(Object.entries(refs).map(([n, v]) => [n, v.slice()])), runIndex: k, sortie: e.sortie.map(i => copie(i.json)), inchangee: e.sortie === e.items });
    poser(nom, e.sortie.map(i => i.json));
    return e.sortie[0].json;
  };
  const appel = { v: 1, session_id: t.session_id || 'banc-rac-0001', tour_id: t.tour_id ?? 1, chaine: ['banc'], moteur_cognitif: 'openai', message: t.message,
    session: t.session || {}, historique: t.historique || [], identite: t.identite === undefined ? identiteBanc() : t.identite, v04: { v: 2, drapeaux: {} }, ...(t.appelant || {}) };
  if (t.v04 !== undefined) appel.v04 = t.v04;
  if (appel.v04 === null) delete appel.v04;
  poser('Appel du conducteur', [appel]);
  poser('Comptes de test (lecture seule)', [{ comptes_test: [COMPTE], conducteur_comptes: [] }]);
  poser('Sceller l\'identité (lecture seule)', [{ fiche: t.fiche === undefined ? { joueur_id: JOUEUR, est_moi: true } : t.fiche }]);
  run('Lire l\'appel', X('03.js'), [appel]);
  run('Lire la requête', X('04.js'), [{}]);
  run('Contexte', X('05.js'), [{}]);
  run('Lire le diagnostic', X('06.js'), [{}]);
  const base = run('Comprendre et sélectionner (base)', X('07.js'), refs['Lire l\'appel'][0]);
  const x = run('Comprendre et sélectionner', C['Comprendre et sélectionner'], [base]);
  const ai = run('v0.4 Aiguillage', X('46.js'), [x]);
  const res = { appel, x, base, journal, refs };
  if (ai.v04_terminal === true) { res.sortie = run('v0.4 Sortie (terminal)', X('48.js'), [ai]); return res; }
  if (x.valide) {
    const dm = run('Lecture mémoire (décision)', X('42.js'), [x]);
    const rendre = (noeud, demande) => {
      const resultats = demande.appels.map(ap => { journal.appels_competences.push(copie(ap)); const r = t.appels(ap, { x, demande }); return { competence: ap.competence, capacite: ap.capacite, duree_ms: 5, ...(ap.complement ? { complement: true } : {}), ...r }; });
      poser(noeud, [{ resultats }]);
      return { resultats };
    };
    let initial = { resultats: [] };
    if ((dm.appels || []).length > 0 || dm.memoire_actif === true) {
      const demande = run('Préparer les appels (initial)', X('10.js'), [dm]);
      res.demande = demande;
      initial = rendre('Appels (initial)', demande);
    }
    const voie = run('Choisir la voie', X('12.js'), [initial]);
    res.voie = voie.voie;
    if (voie.voie !== 'directe') {
      const modele = (etape, requete) => {
        journal.redactions++;
        journal.requetes_modele.push(copie(requete.requete_openai));
        const resultats = [...((refs['Appels (initial)'] || [[{ resultats: [] }]])[0][0].resultats), ...((refs['Appels (complément)'] || [[{ resultats: [] }]])[0][0].resultats)];
        const s = (t.redaction || redactionFidele)({ etape, passe: journal.redactions, resultats, x });
        const input = { type: 'donnees', registre: 'bref', passages_utilises: [], chiffres_utilises: [], sujet_compris: { secteur: 'aucun', domaine: 'autre', certitude: 'sure' }, delta: [], ...s };
        return { content: [{ type: 'tool_use', id: 'scripte-' + journal.redactions, name: 'repondre', input }], model: 'redaction-scriptee-banc', usage: { input_tokens: 0, output_tokens: 0 } };
      };
      const rediger = () => {
        run('Préparer la rédaction (base)', X('15.js'), [initial]);
        const carnet = run('Préparer la rédaction (carnet)', X('39.js'), refs['Préparer la rédaction (base)'].at(-1));
        const prep = run('Préparer la rédaction', C['Préparer la rédaction'], [carnet]);
        const r1 = run('Requête OpenAI (rédaction) (base)', X('17.js'), [prep]);
        const r2 = run('Requête OpenAI (rédaction) (mémoire)', X('40.js'), [r1]);
        const r3 = run('Requête OpenAI (rédaction)', X('51.js'), [r2]);
        const rep = modele('redaction', r3);
        poser('Adapter la réponse OpenAI (rédaction)', [rep]);
        return run('Complément ?', X('20.js'), [rep]);
      };
      let c = rediger();
      if (c.complement.accepte === true) {
        const demande = run('Préparer l\'appel (complément)', X('22.js'), [c]);
        rendre('Appels (complément)', demande);
        c = rediger();
      }
      const p = run('Préparer', X('24.js'), [c]);
      const v = run('Valider', X('25.js'), [p]);
      let ctl = run('Contrôle du conducteur', X('26.js'), [v]);
      res.controle1 = ctl;
      if (ctl.a_reprendre === true) {
        const rp = run('Préparer la reprise', X('28.js'), [ctl]);
        const q1 = run('Requête OpenAI (reprise) (base)', X('30.js'), [rp]);
        const q2 = run('Requête OpenAI (reprise) (mémoire)', X('41.js'), [q1]);
        const q3 = run('Requête OpenAI (reprise)', X('52.js'), [q2]);
        const rep = modele('reprise', q3);
        poser('Adapter la réponse OpenAI (reprise)', [rep]);
        const v2 = run('Valider la reprise', X('33.js'), [rep]);
        ctl = run('Contrôle du conducteur', X('26.js'), [v2]);
      }
      res.controle = ctl;
    }
  }
  const s = run('Sortie', X('14.js'), [{}]);
  const m = run('Mémoire (delta et mesures)', X('43.js'), [s]);
  const v = run('v0.4 Validation et restitution', C['v0.4 Validation et restitution'], [m]);
  res.sortie = run('C5 ombre (mesures)', X('44.js'), [v]);
  return res;
}
// rédaction scriptée « fidèle » : reprend les textes validés reçus ; sinon une phrase sans chiffre. Ce n'est PAS un modèle : aucune réponse rédigée n'est jugée.
function redactionFidele({ resultats }) {
  const t = resultats.map(r => r.cc2 && r.cc2.texte_valide && r.cc2.texte_valide.texte).filter(Boolean);
  return { reponse: t.length ? t.join('\n\n') : 'Voici ce que je peux te dire pour cet échange.' };
}

// application du delta à l'état de session : APPROXIMATION du banc (la fonction de session en base, T3, n'est pas disponible)
function appliquerDelta(session, delta) {
  const S = structuredClone(session || {});
  const maj = (k, e, cle) => { S[k] = (S[k] || []).filter(z => !(cle && z[cle] === e[cle])); S[k].push(e); };
  for (const d of delta || []) {
    const { op, ...e } = d;
    if (op === 'sujet') { S.sujet = { id: e.id, theme: e.theme, libelle: e.libelle }; S.dernier_sujet_id = e.id; }
    else if (op === 'fermer_sujet') { if (S.sujet && S.sujet.id === e.sujet_id) delete S.sujet; }
    else if (op === 'fait' || op === 'corriger') maj('faits', e, 'cle');
    else if (op === 'preference') maj('preferences', e, 'cle');
    else if (op === 'decision') maj('decisions', e, 'id');
    else if (op === 'question') maj('questions', e, 'id');
    else if (op === 'repondre') S.questions = (S.questions || []).map(q => (q.id === e.question_id ? { ...q, reponse: e.valeur } : q));
    else if (op === 'conseil') maj('conseils', e, 'id');
  }
  return S;
}
// conversation : tours successifs, état et historique reportés
function conversation(tours, commun) {
  let session = (commun && commun.session) || {}, historique = [];
  return tours.map((t, i) => {
    const r = tour({ ...commun, ...t, session, historique, tour_id: i + 1 });
    session = appliquerDelta(session, r.sortie.delta);
    const fz = r.sortie.reponse_fanzone || {};
    historique = [...historique, { message: t.message, reponse: fz.reponse || '', type_reponse: fz.type || null, tour_id: i + 1 }];
    r.session_apres = session;
    return r;
  });
}

module.exports = { tour, conversation, executer, appliquerDelta, codesDe, redactionFidele, identiteBanc, X, COMPTE, JOUEUR };
