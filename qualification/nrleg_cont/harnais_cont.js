// NILS ENGINE - QUALYS - banc NR-LEG, bloc CONT, couche OUVERTE (ALP-Q4). Harnais HORS LIGNE.
// Rejoue des conversations multitours synthetiques contre les noeuds du conducteur v0.4.0-cand, lus dans le candidat assemble
// (workflow_conducteur_v0_4_0_cand.json), sans les modifier. Le harnais joue le role de l'appelant (SPEC_CONTINUITE_v0_4 sect. 0.1) :
// il construit l'appel, applique la fusion T3 minimale de reference (D-072 A-2) et renvoie session et historique au tour suivant.
// Bouchons (seuls points non executes) :
//   - les deux lectures PostgreSQL (comptes de test, sceau), par le mecanisme de banc_aig.js (executerChaine, bouchons comptes/sceau),
//     comme run_tests_hors_ligne.js ; compte synthetique a5a5a5a5-...-0a (le seul compte synthetique connu du code gele) ;
//   - les sous-workflows « Appels (initial) » et « Appels (complement) » : resultats synthetiques deterministes par capacite ;
//   - les noeuds HTTP « Redaction NILS (OpenAI) » et « Reprise (OpenAI) » : reponse synthetique au format Responses ;
//   - les deux « Garde budget » (aucun appel payant n'existe ici) : passage sans execution, documente.
// Aucun reseau, aucune variable d'environnement, aucune ecriture de fichier : le resultat sort sur la sortie standard (JSON).
// Usage : node harnais_cont.js <racine_extraction> [dossier_des_cas] [--date AAAA-MM-JJ] [--detail]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const VERSION_HARNAIS = 'nils.qualys.nrleg_cont.harnais@0.1';
const CANDIDAT_ATTENDU = 'daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b';
const COMPTE_SYNTH = 'a5a5a5a5-0000-4000-8000-00000000000a';
const FICHE_A = 'c0c0c0c0-0000-4000-8000-0000000000a1';   // fiche synthetique du compte synthetique
const FICHE_B = 'c0c0c0c0-0000-4000-8000-0000000000b2';   // autre fiche synthetique (changement de fiche active)
const JETON = 'e1e1e1e1-0000-4000-8000-000000000001';     // jeton synthetique (forme UUID) pour la lecture memoire E1
const OPS_SESSION = ['fait', 'corriger', 'preference', 'decision', 'question', 'repondre', 'conseil', 'sujet', 'fermer_sujet'];
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

// ---------- arguments ----------
const args = process.argv.slice(2);
const opt = { date: null, detail: false };
const pos = [];
for (let i = 0; i < args.length; i++) { if (args[i] === '--date') opt.date = args[++i]; else if (args[i] === '--detail') opt.detail = true; else pos.push(args[i]); }
const RACINE = path.resolve(pos[0] || path.join(__dirname, '..', '..'));
const DOSSIER_CAS = path.resolve(pos[1] || path.join(__dirname, 'ouvert'));
const F_CAND = path.join(RACINE, 'engine', 'conducteur', 'V04_28-11', 'candidat', 'workflow_conducteur_v0_4_0_cand.json');
const F_BA = path.join(RACINE, 'engine', 'conducteur', 'V04_28-11', 'src', 'banc_aig.js');

// ---------- dates (D-072 A-4 : date_ref = date d'execution, Europe/Paris) ----------
// Calcul independant de l'outil teste : Intl.DateTimeFormat par parties, puis arithmetique UTC.
function dateParis(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d).map(z => [z.type, z.value]));
  return p.year + '-' + p.month + '-' + p.day;
}
const DATE_REF = opt.date || dateParis(new Date());
const decale = (iso, j) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + j); return d.toISOString().slice(0, 10); };
const JETONS_TEXTE = { '{{DATE_REF}}': DATE_REF, '{{HIER}}': decale(DATE_REF, -1), '{{AVANT_HIER}}': decale(DATE_REF, -2), '{{J_MOINS_3}}': decale(DATE_REF, -3), '{{FICHE_A}}': FICHE_A, '{{FICHE_B}}': FICHE_B };
const remplacer = v => JSON.parse(JSON.stringify(v), (k, x) => typeof x === 'string' ? Object.entries(JETONS_TEXTE).reduce((s, [a, b]) => s.split(a).join(b), x) : x);

// ---------- chargement du candidat ----------
const candBrut = fs.readFileSync(F_CAND);
const CAND_SHA = sha(candBrut);
const cand = JSON.parse(candBrut);
const BA = require(F_BA);
const NOEUDS = Object.fromEntries(cand.nodes.map(n => [n.name, n]));
const CONN = cand.connections;
const CHAINE_TETE = BA.CHAINE;   // Lire l'appel -> ... -> Comprendre et selectionner
const codesTete = BA.charger(cand).codes;

// Conditions des noeuds IF : evaluees par le harnais seulement si l'expression du candidat est exactement celle-ci.
const IF_CONNUS = {
  'v0.4 Aiguillage seul ?': ['={{ $json.v04_terminal === true }}', (j) => j.v04_terminal === true],
  'Appel valide ?': ['={{ $json.valide === true }}', (j) => j.valide === true],
  'Des appels ?': ['={{ ($json.appels || []).length > 0 || $json.memoire_actif === true }}', (j) => (j.appels || []).length > 0 || j.memoire_actif === true],
  'Voie directe ?': ['={{ $json.voie === "directe" }}', (j) => j.voie === 'directe'],
  'Moteur OpenAI ? (rédaction)': ["={{ String((($('Appel du conducteur').first().json) || {}).moteur_cognitif || '') === 'openai' }}", (j, a) => String((a || {}).moteur_cognitif || '') === 'openai'],
  'Moteur OpenAI ? (reprise)': ["={{ String((($('Appel du conducteur').first().json) || {}).moteur_cognitif || '') === 'openai' }}", (j, a) => String((a || {}).moteur_cognitif || '') === 'openai'],
  'Complément accepté ?': ['={{ $json.complement.accepte === true }}', (j) => !!(j.complement && j.complement.accepte === true)],
  'À reprendre ?': ['={{ $json.a_reprendre === true }}', (j) => j.a_reprendre === true]
};
const arretsIntegrite = [];
for (const n of cand.nodes) if (/\.if$/.test(n.type)) {
  const c = n.parameters.conditions.conditions;
  if (!IF_CONNUS[n.name] || c.length !== 1 || c[0].leftValue !== IF_CONNUS[n.name][0]) arretsIntegrite.push('condition IF inattendue : ' + n.name);
}
const BOUCHONS = ['Appels (initial)', 'Appels (complément)', 'Rédaction NILS (OpenAI)', 'Reprise (OpenAI)'];
const PASSANTS = ['Garde budget (rédaction)', 'Garde budget (reprise)'];
for (const b of [...BOUCHONS, ...PASSANTS]) if (!NOEUDS[b]) arretsIntegrite.push('noeud attendu absent : ' + b);

// ---------- bouchons de competences (resultats synthetiques, deterministes) ----------
function resultatCompetence(appel, surcharges) {
  const cap = appel.capacite, comp = appel.competence || cap.split('.')[0];
  const s = (surcharges || {})[cap];
  const base = { competence: comp, capacite: cap, duree_ms: 5, identite_controle: comp === 'data' ? 'coherente' : null };
  if (s && s.cc2) return { ...base, cc2: s.cc2 };
  if (cap === 'eos.consulter') {
    const action = (s && s.action) || 'exercice';
    if (action === 'question') return { ...base, cc2: { statut: 'ok', fixture: true, resultat: { action: 'question', question_id: (s && s.question_id) || 'Q-SYNTH-1', libelle: (s && s.libelle) || 'Question de diagnostic synthetique ?',
      reponses: (s && s.reponses) || [{ reponse: 'courte', causes: ['C-SYNTH-1'] }, { reponse: 'longue', causes: ['C-SYNTH-2'] }] } } };
    return { ...base, cc2: { statut: 'ok', fixture: true, resultat: { action: 'exercice', exercice: { id: (s && s.exercice_id) || 'EX-SYNTH-1', nom: (s && s.exercice_nom) || 'Exercice synthetique' }, cause: null, hypothese_prudente: false } } };
  }
  if (cap === 'eos.rechercher') return { ...base, cc2: { statut: 'vide', fixture: true, resultat: { passages: [] } } };
  if (cap === 'data.analyse_carte') return { ...base, cc2: { statut: 'ok', fixture: true, resultat: { date_analysee: (appel.parametres || {}).date || decale(DATE_REF, -3), faits_calcules: [{ id: 'F1', texte: 'carte synthetique', valeur: 'sans chiffre' }], signaux: [], fiabilite: 'synthetique' } } };
  if (cap === 'data.dossier') return { ...base, cc2: { statut: 'ok', fixture: true, resultat: { index_affiche: (s && s.index_affiche) != null ? s.index_affiche : 30, prenom: null } } };
  if (comp === 'data') return { ...base, cc2: { statut: 'ok', fixture: true, resultat: { faits_calcules: [{ id: 'F1', texte: 'fait synthetique', valeur: 'sans chiffre' }], signaux: [], fiabilite: 'synthetique' } } };
  if (comp === 'calendrier') return { ...base, cc2: { statut: 'ok', fixture: true, texte_valide: { texte: 'Epreuve synthetique au club fictif.', choix: [] }, resultat: { total: 1 } } };
  return { ...base, cc2: { statut: 'indisponible', fixture: true } };
}
// « Appels (initial) » recoit { appels } de « Preparer les appels » ; « Appels (complement) » recoit { appels: [complement.appel] }
// de « Preparer l'appel du complement ». Hypotheses [H] : la lecture memoire est rendue dans « memoire », hors « resultats » ;
// un resultat de complement porte complement: true.
function bouchonAppels(entree, tour, journalAppels, complement) {
  const appels = Array.isArray(entree.appels) ? entree.appels : [];
  const out = { resultats: [] };
  for (const a of appels) {
    journalAppels.push({ capacite: a.capacite, parametres: a.parametres || {}, complement: !!complement });
    if (a.capacite === 'memoire.lire') {
      const carnet = tour.carnet;
      out.memoire = carnet === undefined ? { cc2: { statut: 'vide', resultat: { contrat: 'carnet_lire_v1', lu_le: DATE_REF, fiche: { lignes: [], engagements: [] }, compte: { lignes: [], engagements: [] } } }, duree_ms: 3 }
        : { cc2: { statut: 'ok', resultat: { contrat: 'carnet_lire_v1', lu_le: DATE_REF, ...carnet } }, duree_ms: 3 };
      continue;
    }
    const r = resultatCompetence(a, tour.competences);
    if (complement) r.complement = true;
    out.resultats.push(r);
  }
  return out;
}
// ---------- bouchon du modele (format Responses OpenAI) ----------
// Modele « conforme » : il ne renseigne un champ facultatif que si le schema de la requete le propose (besoin_complementaire au 1er passage,
// oubli_session et carnet_utilise si un carnet est transmis).
function bouchonModele(prep, lc, tour, reprise) {
  const def = reprise ? (tour.reprise || {}) : (tour.redaction || {});
  const schema = ((prep.requete_anthropic || {}).tools || []).find(t => t.name === 'repondre').input_schema;
  const P = schema.properties || {};
  const texteDefaut = 'Reponse synthetique du tour.' + (prep.question_eos_permise ? ' Question de diagnostic synthetique ?' : '');
  const a = { type: def.type || 'conseil', registre: def.registre || (P.registre.enum.includes(lc.registre) ? lc.registre : 'conseil'),
    reponse: def.reponse || texteDefaut, passages_utilises: [], chiffres_utilises: def.chiffres_utilises || [],
    sujet_compris: { secteur: 'aucun', domaine: 'autre', certitude: 'probable' },
    delta: (def.delta || []).map(o => { const c = { ...o }; if ('valeur' in c) { c.valeur_json = JSON.stringify(c.valeur); delete c.valeur; } return c; }) };
  if (def.besoin_complementaire && P.besoin_complementaire) a.besoin_complementaire = def.besoin_complementaire;
  if (def.oubli_session && P.oubli_session) a.oubli_session = def.oubli_session;
  if (def.carnet_utilise && P.carnet_utilise) a.carnet_utilise = def.carnet_utilise;
  return { id: 'resp-synth', model: 'bouchon-synthetique', status: 'completed', output: [{ type: 'function_call', name: 'repondre', call_id: 'call-synth', arguments: JSON.stringify(a) }],
    usage: { input_tokens: 1000, output_tokens: 100, input_tokens_details: { cached_tokens: 0 }, output_tokens_details: { reasoning_tokens: 0 } } };
}

// ---------- execution d'un tour dans le graphe du candidat ----------
function executerTour(appel, stubs, tour) {
  const RUNS = {};
  const ordre = [];
  const journalAppels = [];
  const pousser = (nom, sortie) => { (RUNS[nom] = RUNS[nom] || []).push(sortie); ordre.push(nom); };
  // 1. tete de chaine : code du candidat, bouchons PostgreSQL de banc_aig.js
  const t = BA.executerChaine(codesTete, appel, stubs);
  for (const nm of ['Appel du conducteur', 'Comptes de test (lecture seule)', "Sceller l'identité (lecture seule)", ...CHAINE_TETE]) pousser(nm, t[nm]);
  const acces = ref => {
    const runs = RUNS[ref]; if (!runs || !runs.length) throw new Error('noeud non execute : ' + ref);
    const pick = (b, k) => { const r = k == null ? runs.length - 1 : k; if (r < 0 || r >= runs.length) throw new Error('passage ' + r + ' absent : ' + ref); return runs[r].map(j => ({ json: j })); };
    return { first: (b, k) => pick(b, k)[0], last: (b, k) => { const l = pick(b, k); return l[l.length - 1]; }, all: (b, k) => pick(b, k) };
  };
  const code = (nom, entree) => {
    const it = entree.map(j => ({ json: j }));
    const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
    const f = new Function('$input', '$', '$json', '$runIndex', '$getWorkflowStaticData', '"use strict";\n' + NOEUDS[nom].parameters.jsCode);
    const r = f($input, acces, it[0] && it[0].json, (RUNS[nom] || []).length, () => { throw new Error('static data interdite'); });
    if (!Array.isArray(r) || !r.length) throw new Error('sortie vide : ' + nom);
    return r.map(i => i.json);
  };
  const succ = (nom, br) => (((CONN[nom] || {}).main || [])[br] || []).map(e => e.node);
  let file = succ('Comprendre et sélectionner', 0).map(n => ({ n, e: t['Comprendre et sélectionner'] }));
  let dernier = { nom: 'Comprendre et sélectionner', sortie: t['Comprendre et sélectionner'] };
  let garde = 0;
  while (file.length) {
    if (++garde > 80) throw new Error('boucle : plus de 80 noeuds');
    const { n: nom, e: entree } = file.shift();
    const nd = NOEUDS[nom];
    let sortie, br = 0;
    if (/\.if$/.test(nd.type)) { sortie = entree; br = IF_CONNUS[nom][1](entree[0], appel) ? 0 : 1; }
    else if (nom === 'Appels (initial)') sortie = [bouchonAppels(entree[0], tour, journalAppels, false)];
    else if (nom === 'Appels (complément)') sortie = [bouchonAppels(entree[0], tour, journalAppels, true)];
    else if (nom === 'Rédaction NILS (OpenAI)' || nom === 'Reprise (OpenAI)') {
      const prep = acces('Préparer la rédaction').last().json; const lc = acces('Comprendre et sélectionner').first().json.lecture_code;
      sortie = [bouchonModele(prep, lc, tour, nom === 'Reprise (OpenAI)')];
    } else if (PASSANTS.includes(nom)) sortie = entree;
    else if (nd.type === 'n8n-nodes-base.code') sortie = code(nom, entree);
    else throw new Error('noeud sans traitement : ' + nom + ' (' + nd.type + ')');
    pousser(nom, sortie);
    dernier = { nom, sortie };
    for (const s of succ(nom, br)) file.push({ n: s, e: sortie });
  }
  return { sortie: dernier.sortie[0], terminal: dernier.nom, ordre, RUNS, journalAppels };
}

// ---------- fusion T3 minimale de reference (D-072 A-2 ; SPEC sect. 7.1) ----------
// Ajout dans l'ordre du delta ; « corriger » remplace la valeur ; « repondre » ferme la question ; « sujet » et « fermer_sujet » mettent a jour
// « sujet » ; dernier_sujet_id = id. Precisions du banc (declarees) : un « fait » ou une « preference » sur une cle deja presente remplace la valeur ;
// une decision, une question ou un conseil de meme id remplace l'element ; aucune production d'« audit » ; aucune expiration.
function fusionT3(session, delta) {
  const s = JSON.parse(JSON.stringify(session || {}));
  const L = k => (s[k] = Array.isArray(s[k]) ? s[k] : []);
  const parCle = (k, o) => { const l = L(k); const i = l.findIndex(z => z && z.cle === o.cle); const el = { ...o }; delete el.op; if (i >= 0) l[i] = { ...l[i], ...el }; else l.push(el); };
  const parId = (k, o) => { const l = L(k); const el = { ...o }; delete el.op; const i = l.findIndex(z => z && z.id === o.id); if (i >= 0) l[i] = el; else l.push(el); };
  for (const o of delta || []) {
    if (!o || typeof o !== 'object') continue;
    if (o.op === 'fait' || o.op === 'corriger') parCle('faits', o);
    else if (o.op === 'preference') parCle('preferences', o);
    else if (o.op === 'decision') parId('decisions', o);
    else if (o.op === 'question') parId('questions', o);
    else if (o.op === 'conseil') parId('conseils', o);
    else if (o.op === 'repondre') { const q = L('questions').find(z => z && z.id === o.question_id); if (q) q.reponse = o.valeur; }
    else if (o.op === 'fermer_sujet') { if (s.sujet && s.sujet.id === o.sujet_id) s.sujet = null; }
    else if (o.op === 'sujet') { s.sujet = { id: o.id, theme: o.theme, libelle: o.libelle, cles: o.cles || [] }; s.dernier_sujet_id = o.id; }
  }
  return s;
}

// ---------- profils d'identite (bouchons PostgreSQL) ----------
function profil(nom) {
  const comptes = [{ comptes_test: [COMPTE_SYNTH], conducteur_comptes: [] }];
  const idSynth = j => ({ mode: 'compte_test', compte: COMPTE_SYNTH, session_fanzone: 'fz-' + COMPTE_SYNTH, joueur_id: j });
  switch (nom || 'synth') {
    case 'aucune': return { identite: undefined, stubs: { comptes, sceau: [{ fiche: null }] } };
    case 'synth': return { identite: idSynth(FICHE_A), stubs: { comptes, sceau: [{ fiche: { joueur_id: FICHE_A, est_moi: true } }] } };
    case 'synth_fiche_b': return { identite: idSynth(FICHE_B), stubs: { comptes, sceau: [{ fiche: { joueur_id: FICHE_B, est_moi: true } }] } };
    case 'synth_fiche_autre_joueur': return { identite: idSynth(FICHE_B), stubs: { comptes, sceau: [{ fiche: { joueur_id: FICHE_B, est_moi: false } }] } };
    case 'synth_sceau_different': return { identite: idSynth(FICHE_A), stubs: { comptes, sceau: [{ fiche: { joueur_id: FICHE_B, est_moi: true } }] } };
    default: throw new Error('profil inconnu : ' + nom);
  }
}

// ---------- observables d'un tour ----------
function observables(ex, appel, etatAvant, etatApres) {
  const o = ex.sortie || {};
  const j = o.journal || {}, tr = o.traces || {};
  const prep = ex.RUNS['Préparer la rédaction'] ? ex.RUNS['Préparer la rédaction'][0][0] : null;
  const msgModele = prep ? String(((prep.requete_anthropic || {}).messages || [{}])[0].content || '') : null;
  const blocHisto = msgModele ? (msgModele.split('DERNIERS ÉCHANGES')[1] || '').split('RÉSULTATS DES COMPÉTENCES')[0] : '';
  const pa = ex.RUNS['Préparer les appels'] ? ex.RUNS['Préparer les appels'][0][0] : null;
  const cs = ex.RUNS['Comprendre et sélectionner'][0][0];
  const dm = ex.RUNS['Lecture mémoire (décision)'] ? ex.RUNS['Lecture mémoire (décision)'][0][0] : null;
  return {
    statut: o.statut, terminal: ex.terminal, noeuds: ex.ordre, methode: j.methode || null,
    nb_redactions: ex.ordre.filter(n => n === 'Rédaction NILS (OpenAI)').length, nb_reprises: ex.ordre.filter(n => n === 'Reprise (OpenAI)').length,
    delta: o.delta || [], delta_ops: (o.delta || []).map(d => d.op),
    plan: j.plan || [], appels: pa ? pa.appels.map(a => ({ capacite: a.capacite, parametres: a.parametres })) : [],
    capacites_appelees: ex.journalAppels.map(a => a.capacite), appels_bouchon: ex.journalAppels,
    besoins: (tr.besoins || []).map(b => b.capacite), refuses: tr.refuses || [], complement: tr.complement || null,
    lecture: j.lecture || {}, motifs: j.motifs || [], memoire: tr.memoire || null, memoire_motif: dm ? dm.memoire_motif : null,
    v04: tr.v04 || null, identite: tr.identite || null, etancheite_cs: cs.etancheite || [], ops_code: cs.ops_code || [],
    session_vue: cs.session || {}, historique_vu_n: (cs.historique || []).length, historique_vu_txt: JSON.stringify((cs.historique || []).map(h => h.message)),
    redaction: { message: msgModele, nb_echanges: (blocHisto.match(/Golfeur : /g) || []).length, bloc_historique: blocHisto },
    reponse: (o.reponse_fanzone || {}).reponse || null,
    etat_avant: etatAvant, etat: etatApres
  };
}

// ---------- verification ----------
const lire = (obj, chemin) => chemin.split('.').reduce((v, k) => (v == null ? undefined : v[k]), obj);
// forme canonique (cles triees) : la comparaison ne depend pas de l'ordre des cles d'un objet
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x);
const partiel = (a, m) => { if (m === null || typeof m !== 'object') return canon(a) === canon(m); if (Array.isArray(m)) return Array.isArray(a) && m.length === a.length && m.every((z, i) => partiel(a[i], z)); return a != null && typeof a === 'object' && Object.entries(m).every(([k, v]) => partiel(a[k], v)); };
function verifier(c, obs) {
  const v = lire(obs, c.obs);
  const val = c.valeur === '@OPS_SESSION' ? OPS_SESSION : c.valeur;
  switch (c.op) {
    case 'egal': return canon(v) === canon(val);
    case 'contient': return Array.isArray(v) ? v.some(z => canon(z) === canon(val)) : (typeof v === 'string' && v.includes(val));
    case 'ne_contient_pas': return Array.isArray(v) ? !v.some(z => canon(z) === canon(val)) : (v == null || (typeof v === 'string' && !v.includes(val)));
    case 'commence_par_aucun': return Array.isArray(v) && !v.some(z => String(z).startsWith(val));
    case 'contient_element': return Array.isArray(v) && v.some(z => partiel(z, val));
    case 'aucun_element': return Array.isArray(v) && !v.some(z => partiel(z, val));
    case 'sous_ensemble': return Array.isArray(v) && v.every(z => val.includes(z));
    case 'vide': return v == null || (Array.isArray(v) ? v.length === 0 : (typeof v === 'object' ? Object.keys(v).length === 0 : v === ''));
    case 'non_vide': return Array.isArray(v) ? v.length > 0 : (v != null && v !== '' && !(typeof v === 'object' && !Object.keys(v).length));
    case 'absent': return v === undefined || v === null;
    case 'longueur': return Array.isArray(v) && v.length === val;
    case 'au_plus': return (Array.isArray(v) ? v.length : v) <= val;
    case 'partiel': return partiel(v, val);
    default: throw new Error('operateur inconnu : ' + c.op);
  }
}
const apercu = v => { const s = JSON.stringify(v); return s === undefined ? 'undefined' : (s.length > 300 ? s.slice(0, 300) + '...' : s); };

// ---------- execution d'un cas ----------
function executerCas(cas) {
  if (cas.statut_cas && cas.statut_cas !== 'executable') return { id: cas.id, statut: 'NON_EXECUTABLE', motif: cas.statut_cas + (cas.motif_statut ? ' : ' + cas.motif_statut : ''), ecarts: [] };
  let session = remplacer(cas.session_initiale || {}), historique = remplacer(cas.historique_initial || []);
  const ecarts = [], detail = []; let nControles = 0;
  const sid0 = cas.session_id || cas.id.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  let sid = sid0, tourId = 0;
  for (let i = 0; i < cas.tours.length; i++) {
    const tour = remplacer(cas.tours[i]);
    if (tour.session_neuve) { session = {}; historique = []; sid = tour.session_id || (sid0 + '-n' + i); tourId = 0; }
    tourId++;
    const p = profil(tour.identite || cas.identite);
    const appel = { v: 1, session_id: tour.session_id || sid, tour_id: tourId, chaine: ['banc', 'nrleg-cont'], message: tour.message,
      session: tour.session_remplacee !== undefined ? tour.session_remplacee : session, historique, date_ref: DATE_REF, moteur_cognitif: 'openai',
      v04: { v: 2, drapeaux: {} }, ...(p.identite ? { identite: p.identite } : {}), ...(tour.appel || {}) };
    if (cas.memoire_e1) { appel.memoire_e1 = true; if (!('jeton' in (tour.appel || {}))) appel.jeton = JETON; }
    let ex;
    const etatAvant = JSON.parse(JSON.stringify(appel.session));
    try { ex = executerTour(appel, p.stubs, tour); }
    catch (e) { return { id: cas.id, statut: 'NON_EXECUTABLE', motif: 'exception au tour ' + (i + 1) + ' : ' + String(e && e.message || e).slice(0, 240), ecarts, ...(opt.detail ? { detail } : {}) }; }
    const o = ex.sortie || {};
    if (o.statut !== 'refus' && o.statut !== 'appel_invalide') {
      session = fusionT3(appel.session, o.delta || []);
      historique = [...historique, { message: tour.message, reponse: ((o.reponse_fanzone || {}).reponse) || '', type_reponse: (o.reponse_fanzone || {}).type || null, registre: (o.traces || {}).registre || null, tour_id: tourId }];
    }
    const obs = observables(ex, appel, etatAvant, session);
    if (opt.detail) detail.push({ tour: i + 1, statut: obs.statut, terminal: obs.terminal, methode: obs.methode, noeuds: obs.noeuds.length, redactions: obs.nb_redactions, reprises: obs.nb_reprises, plan: obs.plan, appels: obs.appels,
      capacites_appelees: obs.capacites_appelees, delta: obs.delta.map(d => { const z = { ...d }; delete z.fiche; return z; }), motifs: obs.motifs, theme: obs.lecture.theme, registre: obs.lecture.registre, refus_actifs: obs.lecture.refus_actifs,
      etancheite: obs.lecture.etancheite, identite: obs.lecture.identite, nb_echanges: obs.redaction.nb_echanges, historique_vu_n: obs.historique_vu_n,
      complement: obs.complement, memoire: obs.memoire, memoire_motif: obs.memoire_motif, refuses: obs.refuses, referents: obs.v04 && obs.v04.aiguillage ? obs.v04.aiguillage.referents : null, reponse: obs.reponse });
    for (const c of tour.controles || []) {
      nControles++;
      let ok; try { ok = verifier(c, obs); } catch (e) { ok = false; }
      if (!ok) ecarts.push({ tour: i + 1, regle: c.regle || cas.regles.join(','), obs: c.obs, op: c.op, attendu: c.valeur === undefined ? null : c.valeur, obtenu: apercu(lire(obs, c.obs)) });
    }
  }
  if (!nControles) return { id: cas.id, statut: 'NON_EXECUTABLE', motif: 'aucun controle', ecarts };
  return { id: cas.id, statut: ecarts.length ? 'ECHEC' : 'PASSE', controles: nControles, ecarts, ...(opt.detail ? { detail } : {}) };
}

// ---------- programme ----------
function principal() {
  const fichiers = fs.readdirSync(DOSSIER_CAS).filter(f => /^CONT-\d+.*\.json$/.test(f)).sort();
  const sortie = { version: VERSION_HARNAIS, node: process.version, date_ref: DATE_REF, racine: path.basename(RACINE),
    candidat_sha256: CAND_SHA, candidat_conforme: CAND_SHA === CANDIDAT_ATTENDU, harnais_sha256: sha(fs.readFileSync(__filename)),
    fichiers_cas: {}, arret: null, familles: {}, resultats: [] };
  if (!sortie.candidat_conforme) arretsIntegrite.push('empreinte du candidat inattendue');
  if (arretsIntegrite.length) { sortie.arret = arretsIntegrite; console.log(JSON.stringify(sortie, null, 1)); process.exit(2); }
  for (const f of fichiers) {
    const brut = fs.readFileSync(path.join(DOSSIER_CAS, f));
    sortie.fichiers_cas[f] = sha(brut);
    const doc = JSON.parse(brut);
    if (/"(attendu_scelle|reponse_attendue)"/.test(brut.toString('utf8'))) { sortie.arret = ['champ reserve a la couche scellee dans ' + f]; console.log(JSON.stringify(sortie, null, 1)); process.exit(2); }
    const fam = sortie.familles[doc.famille] = { statut_famille: doc.statut_famille, cas: 0, negatifs: 0, PASSE: 0, ECHEC: 0, NON_EXECUTABLE: 0 };
    for (const cas of doc.cas || []) {
      const r = executerCas(cas);
      r.famille = doc.famille; r.sens = cas.sens; r.regles = cas.regles; r.hypothese = cas.hypothese || null;
      fam.cas++; if (cas.sens === 'negatif') fam.negatifs++; fam[r.statut]++;
      sortie.resultats.push(r);
    }
  }
  const R = sortie.resultats;
  sortie.synthese = { cas: R.length, negatifs: R.filter(r => r.sens === 'negatif').length, PASSE: R.filter(r => r.statut === 'PASSE').length, ECHEC: R.filter(r => r.statut === 'ECHEC').length, NON_EXECUTABLE: R.filter(r => r.statut === 'NON_EXECUTABLE').length };
  sortie.synthese.taux_negatifs = Math.round(sortie.synthese.negatifs / Math.max(1, R.length) * 1000) / 10;
  sortie.empreinte_resultats = sha(JSON.stringify(R.map(r => { const z = { ...r }; delete z.detail; return z; })));
  console.log(JSON.stringify(sortie, null, 1));
  process.exit(sortie.synthese.ECHEC ? 1 : 0);
}
principal();
