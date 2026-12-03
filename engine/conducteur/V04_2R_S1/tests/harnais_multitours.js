// NILS — HYB-S1 : harnais multitours HORS LIGNE. Repris de eng/v043 (V04_3/tests/harnais_multitours.js) et ADAPTÉ : l'original enchaîne le module « approfondir_v04 »,
// exclu de S1 ; ici, ce sont les nœuds d'un candidat assemblé qui s'exécutent, dans l'ordre de ses connexions. Gardés de l'original : la fusion T3 (recopie, comparée à sa source par un test)
// et l'enchaînement tour → delta → session → historique. Aucun modèle, aucune compétence, aucune base, aucun réseau : les trois nœuds externes sont des bouchons synthétiques.
// L'horloge des nœuds est figée : deux candidats se comparent à l'octet.
'use strict';

// ---- recopie à l'identique de preparation/K2/campagnes/noeuds/mesurer.js l. 9-26 (fusion T3 de référence) ; un test la compare à la source ----
function fusionT3(session, delta) { // fusion T3 minimale de référence (D-072 A-2), identique à celle du banc CONT et de l'appelant de démonstration
  const s = JSON.parse(JSON.stringify(session || {}));
  const L = k => (s[k] = Array.isArray(s[k]) ? s[k] : []);
  const parCle = (k, d) => { const l = L(k); const i = l.findIndex(z => z && z.cle === d.cle); const el = Object.assign({}, d); delete el.op; if (i >= 0) l[i] = Object.assign({}, l[i], el); else l.push(el); };
  const parId = (k, d) => { const l = L(k); const el = Object.assign({}, d); delete el.op; const i = l.findIndex(z => z && z.id === d.id); if (i >= 0) l[i] = el; else l.push(el); };
  for (const d of delta || []) {
    if (!d || typeof d !== 'object') continue;
    if (d.op === 'fait' || d.op === 'corriger') parCle('faits', d);
    else if (d.op === 'preference') parCle('preferences', d);
    else if (d.op === 'decision') parId('decisions', d);
    else if (d.op === 'question') parId('questions', d);
    else if (d.op === 'conseil') parId('conseils', d);
    else if (d.op === 'repondre') { const q = L('questions').find(z => z && z.id === d.question_id); if (q) q.reponse = d.valeur; }
    else if (d.op === 'fermer_sujet') { if (s.sujet && s.sujet.id === d.sujet_id) s.sujet = null; }
    else if (d.op === 'sujet') { s.sujet = { id: d.id, theme: d.theme, libelle: d.libelle, cles: d.cles || [] }; s.dernier_sujet_id = d.id; }
  }
  return s;
}

const copie = v => JSON.parse(JSON.stringify(v));
const HORLOGE = Date.parse('2026-12-01T10:00:00Z');
class DateFigee extends Date { constructor(...a) { if (a.length) super(...a); else super(HORLOGE); } static now() { return HORLOGE; } }

// bouchons : { modele(requete, n) → réponse brute de l'API (objet) ; competences(entree, phase) → item rendu par « Appels » }
function executer(candidat, appel, bouchons) {
  const parNom = Object.fromEntries(candidat.nodes.map(n => [n.name, n]));
  const passages = {}, requetes = [], appelsCompetences = [], trajet = [];
  const lire = nom => { const r = passages[nom]; if (!r) throw new Error('nœud non exécuté : ' + nom); return r; };
  const $ = nom => {
    const r = lire(nom);
    const items = k => { const p = r[k === undefined || k === null ? r.length - 1 : k]; if (!p) throw new Error('passage absent : ' + nom); return p.map(j => ({ json: j })); };
    return { first: (b, k) => items(k)[0], last: (b, k) => { const l = items(k); return l[l.length - 1]; }, all: (b, k) => items(k) };
  };
  const declencheur = candidat.nodes.find(n => n.type.endsWith('executeWorkflowTrigger'));
  let nom = declencheur.name, entree = [copie(appel)], sortie = null;
  for (let pas = 0; nom; pas++) {
    if (pas > 150) throw new Error('boucle');
    const n = parNom[nom], type = n.type.split('.').pop(), rang = (passages[nom] || []).length;
    const $input = { first: () => ({ json: entree[0] }), last: () => ({ json: entree[entree.length - 1] }), all: () => entree.map(j => ({ json: j })) };
    let items, branche = 0;
    if (type === 'executeWorkflowTrigger') items = entree;
    else if (type === 'postgres') items = [nom.startsWith('Comptes') ? { comptes_test: [], conducteur_comptes: [] } : { fiche: null }];
    else if (type === 'code') {
      const f = new Function('$input', '$', '$json', '$runIndex', '$workflow', '$getWorkflowStaticData', 'Date', n.parameters.jsCode);
      const r = f($input, $, entree[0], rang, { id: 'hors-ligne', name: candidat.name }, () => { throw new Error('static data interdite'); }, DateFigee);
      items = [].concat(r).map(i => i.json);
    } else if (type === 'if') {
      const expr = n.parameters.conditions.conditions[0].leftValue.replace(/^=\{\{/, '').replace(/\}\}$/, '');
      branche = new Function('$json', '$', 'return (' + expr + ');')(entree[0], $) === true ? 0 : 1;
      items = entree;
    } else if (type === 'executeWorkflow') {
      const phase = nom === 'Appels (complément)' ? 'complement' : 'initial';
      appelsCompetences.push({ phase, entree: copie(entree[0]) });
      items = [copie(bouchons.competences(entree[0], phase))];
    } else if (type === 'httpRequest') {
      const etape = nom === 'Reprise (OpenAI)' ? 'reprise' : 'redaction';
      requetes.push({ etape, corps: JSON.stringify(entree[0].requete_openai) });
      items = [copie(bouchons.modele(entree[0].requete_openai, requetes.length - 1, etape))];
    } else throw new Error('type de nœud non pris en charge : ' + type);
    if (!items.length) throw new Error('sortie vide : ' + nom);
    items = copie(items);
    (passages[nom] = passages[nom] || []).push(items);
    trajet.push(nom);
    sortie = items[0];
    const br = ((candidat.connections[nom] || {}).main || [])[branche] || [];
    entree = copie(items);
    nom = br.length ? br[0].node : null;
  }
  return { sortie: copie(sortie), passages, requetes, appelsCompetences, trajet };
}

// tours : [{ message, modele: [arguments de « repondre », ou { brut: réponse d'API }], competences(entree, phase) }]
// base : champs d'appel communs (session_id, chaine, v04, moteur_cognitif, garde_budget, date_ref…)
function jouer(candidat, base, tours, sessionInitiale, historiqueInitial) {
  let session = copie(sessionInitiale || {});
  const historique = copie(historiqueInitial || []), journal = [];
  tours.forEach((t, i) => {
    const tour_id = historique.length + 1;
    const appel = Object.assign({ v: 1, tour_id }, copie(base), { message: t.message, session: copie(session), historique: copie(historique) });
    const file = (t.modele || []).slice();
    const r = executer(candidat, appel, {
      modele: (requete, n) => { const m = file.shift(); if (!m) throw new Error('appel au modèle non prévu (tour ' + (i + 1) + ', appel ' + (n + 1) + ')'); return m.brut ? m.brut : reponseModele(m, n); },
      competences: t.competences || competencesVides });
    if (file.length) throw new Error('réponses de modèle non consommées (tour ' + (i + 1) + ')');
    const s = r.sortie;
    session = fusionT3(session, s.delta);
    const fz = s.reponse_fanzone || {};
    historique.push({ message: t.message, reponse: fz.reponse || '', type_reponse: fz.type || null, tour_id });
    journal.push(Object.assign(r, { appel, session: copie(session), historique: copie(historique) }));
  });
  return { session, historique, journal };
}

// ---- bouchons synthétiques ----
const argumentsRepondre = o => Object.assign({ type: 'conseil', registre: 'conseil', reponse: 'Réponse synthétique de banc.', passages_utilises: [], chiffres_utilises: [], sujet_compris: { secteur: 'putting', domaine: 'technique', certitude: 'sure' }, delta: [] }, o || {});
function reponseModele(args, n) {
  return { id: 'resp_synthetique_' + n, model: 'gpt-6.2-sol', status: 'completed', output: [{ type: 'function_call', name: 'repondre', call_id: 'call_' + n, arguments: JSON.stringify(args) }], usage: { input_tokens: 100, output_tokens: 50 } };
}
function competencesVides(entree, phase) {
  return { resultats: (entree.appels || (entree.appel ? [entree.appel] : [])).map(a => ({ capacite: a.capacite, competence: a.competence, duree_ms: 1, complement: phase === 'complement', cc2: { statut: 'vide', manques: [] } })) };
}
const appelBanc = (session_id, drapeaux, chaine) => ({ session_id, chaine: chaine || ['banc', 's1'], moteur_cognitif: 'openai', date_ref: '2026-12-01', v04: { v: 2, drapeaux },
  garde_budget: { go_ref: 'SYNTHETIQUE-HORS-LIGNE', enveloppe_usd: 1, restant_usd: 1, plafond_passe_usd: 1, depense_passe_usd: 0, tarif: { entree: 1, sortie: 1, cache_lu: 1, cache_ecrit: 1 }, mesure_a: new Date(HORLOGE).toISOString() } });

module.exports = { executer, jouer, fusionT3, argumentsRepondre, reponseModele, competencesVides, appelBanc, HORLOGE };
