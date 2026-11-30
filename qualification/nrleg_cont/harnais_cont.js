// NILS ENGINE - QUALYS - banc NR-LEG, bloc CONT, couche OUVERTE (ALP-Q4, QUAL-V041). Harnais HORS LIGNE, v0.2.
// Rejoue des conversations multitours synthetiques contre les noeuds d'un candidat assemble (v0.4.0 ou v0.4.1), sans les modifier.
// Le harnais joue le role de l'appelant (SPEC_CONTINUITE sect. 0.1) : il construit l'appel, applique la fusion T3 minimale de reference
// (D-072 A-2) et renvoie session et historique au tour suivant.
// v0.2 (QUAL-V041) :
//   - parametre --dossier V04_28-11 | V04_1 (liste fermee, empreinte attendue par dossier) ;
//   - renommage ENG-06 : si le candidat contient « Comprendre et selectionner (base) », la tete de chaine execute ce noeud (code gele verifie
//     par empreinte) puis le graphe reprend a ses successeurs, dont le nouveau noeud « Comprendre et selectionner » (code du candidat) ;
//   - parametre --mode : profil de drapeaux envoye par l'appelant (liste fermee MODES) ; un mode qui cite un drapeau inconnu du dossier = arret ;
//   - R-16 : observables drapeaux_hors_appel (actifs non envoyes) et drapeaux_manquants (envoyes non actifs), independants du mode ;
//   - champs de cas : principes, cible_D075 (regle cible hors code actuel : echec attendu, non compte), corrige_par (drapeau dont l'absence
//     laisse un defaut connu : echec attendu drapeau eteint, exige drapeau allume), drapeaux_requis (sinon NON_APPLICABLE), controle.si ;
//   - mesures de retrait (D-075 P6) : selection_v04 et controle_contexte, par passe ;
//   - --empreintes-tours : empreinte par tour de la sortie normalisee (equivalence entre candidats).
// v0.3 (QUAL-V041-R2) :
//   - empreinte attendue du candidat portee par un PROFIL (liste fermee PROFILS : dossier, fichier, empreinte, drapeaux), parametre --profil ;
//     --dossier seul reste accepte et designe le profil en vigueur de ce dossier (PROFIL_DU_DOSSIER) ; profil et dossier incoherents = arret ;
//   - le profil historique v0.4.1-r0 (bcee7cb7, QUAL-V041) ne sert qu'a montrer que le banc discrimine ; il n'est pas qualifiable ;
//   - aucun attendu n'est porte par le profil : les attendus restent dans les cas (contrats en vigueur).
// v0.4 (QR-PREP, RV-3 de QUAL-V042R-E1, autorise par D-111) :
//   - profils v0.4.2 (dossier V04_2, d726e5fc..., reference de comparaison) et v0.4.2-r (dossier V04_2R, 0da0d185..., drapeaux de v0.4.2 plus
//     redaction_v04, savoir_modele_v04, mesures_latence_v04) ; comprehension_v04 et effort_bas_banc (etape 2, non livres) sont absents du profil :
//     tout mode qui les cite s'arrete ;
//   - modes eteint_r, allume_eteint_r (nouveaux drapeaux explicitement faux), latence, redaction, etape1, allume_etape1, savoir_seul (temoin :
//     savoir_modele_v04 sans son prerequis, l'appel est refuse) ;
//   - normalisation des libelles de version 0.4.[012](-r)?-cand dans les empreintes par tour (sortie_vn, v04) ;
//   - profils v0.4.0, v0.4.1, v0.4.1-r0 et modes existants inchanges.
// Bouchons (seuls points non executes) : 2 lectures PostgreSQL (mecanisme de banc_aig.js), sous-workflows « Appels (initial) » et
// « Appels (complement) » (resultats synthetiques deterministes), noeuds HTTP du modele (reponse synthetique au format Responses),
// « Garde budget » traverses sans execution.
// Aucun reseau, aucune variable d'environnement, aucune ecriture de fichier : le resultat sort sur la sortie standard (JSON).
// Usage : node harnais_cont.js <racine_extraction> (--profil <v0.4.0|v0.4.1|v0.4.1-r0|v0.4.2|v0.4.2-r> | --dossier <V04_28-11|V04_1|V04_2|V04_2R>) --mode <mode> [--cas d1,d2] [--date AAAA-MM-JJ] [--detail] [--empreintes-tours]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const VERSION_HARNAIS = 'nils.qualys.nrleg_cont.harnais@0.4';
const HIST = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul'];
// Profils (liste fermee) : seul endroit ou figurent les empreintes attendues des candidats.
const PROFILS = {
  'v0.4.0': { dossier: 'V04_28-11', fichier: 'workflow_conducteur_v0_4_0_cand.json', sha: 'daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b', drapeaux: HIST },
  'v0.4.1': { dossier: 'V04_1', fichier: 'workflow_conducteur_v0_4_1_cand.json', sha: '715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca', drapeaux: [...HIST, 'controle_contexte', 'selection_v04'] },
  'v0.4.1-r0': { dossier: 'V04_1', fichier: 'workflow_conducteur_v0_4_1_cand.json', sha: 'bcee7cb7b7018aea6808400af3fcde0e0d1dda91864c73fa830d27127b4e82f6', drapeaux: [...HIST, 'controle_contexte', 'selection_v04'], historique: true }
};
const V042 = [...HIST, 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04'];
PROFILS['v0.4.2'] = { dossier: 'V04_2', fichier: 'workflow_conducteur_v0_4_2_cand.json', sha: 'd726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278', drapeaux: V042 };
// v0.4.2-r etape 1 : comprehension_v04 et effort_bas_banc ne sont pas livres (refuses par le candidat, E-1) : absents du profil, donc tout mode qui les cite s'arrete.
PROFILS['v0.4.2-r'] = { dossier: 'V04_2R', fichier: 'workflow_conducteur_v0_4_2r_cand.json', sha: '0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0', drapeaux: [...V042, 'redaction_v04', 'savoir_modele_v04', 'mesures_latence_v04'] };
const PROFIL_DU_DOSSIER = { 'V04_28-11': 'v0.4.0', 'V04_1': 'v0.4.1', 'V04_2': 'v0.4.2', 'V04_2R': 'v0.4.2-r' };
const SHA_CS_GELE = 'b13b8bc84bac9de6e6d454727cf74f4ada29d39c6c2dbecc280d0e9e1f4d80df';   // jsCode de « Comprendre et selectionner » dans l'export gele 792622d8...
// Profils de drapeaux (null = appel sans champ v04, contrat v0.3.2 strict)
const MODES = { sans_v04: null, eteint: {}, eteint_explicite: { controle_contexte: false, selection_v04: false },
  controle: { controle_contexte: true }, selection: { selection_v04: true }, allume: { controle_contexte: true, selection_v04: true },
  hist_tous: Object.fromEntries(HIST.map(k => [k, true])) };
for (const h of HIST) MODES['hist_' + h] = { [h]: true };
Object.assign(MODES, { eteint_r: { redaction_v04: false, savoir_modele_v04: false, mesures_latence_v04: false },
  allume_eteint_r: { controle_contexte: true, selection_v04: true, redaction_v04: false, savoir_modele_v04: false, mesures_latence_v04: false },
  latence: { mesures_latence_v04: true }, redaction: { redaction_v04: true }, etape1: { redaction_v04: true, savoir_modele_v04: true, mesures_latence_v04: true },
  allume_etape1: { controle_contexte: true, selection_v04: true, redaction_v04: true, savoir_modele_v04: true, mesures_latence_v04: true }, savoir_seul: { savoir_modele_v04: true } });

const COMPTE_SYNTH = 'a5a5a5a5-0000-4000-8000-00000000000a';
const FICHE_A = 'c0c0c0c0-0000-4000-8000-0000000000a1';
const FICHE_B = 'c0c0c0c0-0000-4000-8000-0000000000b2';
const JETON = 'e1e1e1e1-0000-4000-8000-000000000001';
const OPS_SESSION = ['fait', 'corriger', 'preference', 'decision', 'question', 'repondre', 'conseil', 'sujet', 'fermer_sujet'];
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

// ---------- arguments ----------
const args = process.argv.slice(2);
const opt = { date: null, detail: false, dossier: null, profil: null, mode: null, cas: null, empreintes: false };
const pos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--date') opt.date = args[++i]; else if (a === '--detail') opt.detail = true; else if (a === '--dossier') opt.dossier = args[++i]; else if (a === '--profil') opt.profil = args[++i];
  else if (a === '--mode') opt.mode = args[++i]; else if (a === '--cas') opt.cas = args[++i]; else if (a === '--empreintes-tours') opt.empreintes = true;
  else pos.push(a);
}
const RACINE = path.resolve(pos[0] || path.join(__dirname, '..', '..'));
const arretsIntegrite = [];
const MODE = opt.mode || 'eteint';
if (opt.dossier !== null && !(opt.dossier in PROFIL_DU_DOSSIER)) { console.log(JSON.stringify({ version: VERSION_HARNAIS, arret: ['dossier hors liste fermee : ' + opt.dossier] })); process.exit(2); }
const PROFIL = opt.profil || PROFIL_DU_DOSSIER[opt.dossier || 'V04_28-11'];
if (!Object.prototype.hasOwnProperty.call(PROFILS, PROFIL)) { console.log(JSON.stringify({ version: VERSION_HARNAIS, arret: ['profil hors liste fermee : ' + PROFIL] })); process.exit(2); }
const CANDIDAT = PROFILS[PROFIL];
const DOSSIER = CANDIDAT.dossier;
if (opt.dossier !== null && opt.dossier !== DOSSIER) { console.log(JSON.stringify({ version: VERSION_HARNAIS, arret: ['profil ' + PROFIL + ' et dossier ' + opt.dossier + ' incoherents'] })); process.exit(2); }
if (!(MODE in MODES)) { console.log(JSON.stringify({ version: VERSION_HARNAIS, arret: ['mode hors liste fermee : ' + MODE] })); process.exit(2); }
const DRAPEAUX_MODE = MODES[MODE];
for (const k of Object.keys(DRAPEAUX_MODE || {})) if (!CANDIDAT.drapeaux.includes(k)) arretsIntegrite.push('mode ' + MODE + ' : drapeau ' + k + ' inconnu du dossier ' + DOSSIER);
const drapeauAllume = k => !!(DRAPEAUX_MODE && DRAPEAUX_MODE[k] === true);
const DOSSIERS_CAS = (opt.cas ? opt.cas.split(',') : [path.join(__dirname, 'ouvert'), path.join(__dirname, 'principes')]).map(d => path.resolve(d));
const F_CAND = path.join(RACINE, 'engine', 'conducteur', DOSSIER, 'candidat', CANDIDAT.fichier);
const F_BA = path.join(RACINE, 'engine', 'conducteur', DOSSIER, 'src', 'banc_aig.js');

// ---------- dates (D-072 A-4 : date_ref = date d'execution, Europe/Paris), calcul independant de l'outil teste ----------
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
const SEL = 'Comprendre et sélectionner';
const BASE = NOEUDS[SEL + ' (base)'] ? SEL + ' (base)' : SEL;    // nom du noeud gele de selection dans ce candidat
if (BA.CHAINE.length !== 5 || BA.CHAINE[4] !== SEL) arretsIntegrite.push('chaine de tete de banc_aig inattendue');
const CHAINE_AVANT = BA.CHAINE.slice(0, 4);                       // Lire l'appel -> Lire la requete -> Contexte -> Lire le diagnostic
const codesTete = {};
for (const nm of CHAINE_AVANT) codesTete[nm] = NOEUDS[nm].parameters.jsCode;
codesTete[SEL] = NOEUDS[BASE].parameters.jsCode;                  // executerChaine nomme le 5e noeud SEL : c'est le code gele (BASE)
if (sha(NOEUDS[BASE].parameters.jsCode) !== SHA_CS_GELE) arretsIntegrite.push('code du noeud gele de selection different de l\'export gele');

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
  const t = BA.executerChaine(codesTete, appel, stubs);
  for (const nm of ['Appel du conducteur', 'Comptes de test (lecture seule)', "Sceller l'identité (lecture seule)", ...CHAINE_AVANT]) pousser(nm, t[nm]);
  pousser(BASE, t[SEL]);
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
  let file = succ(BASE, 0).map(n => ({ n, e: t[SEL] }));
  let dernier = { nom: BASE, sortie: t[SEL] };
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
      const prep = acces('Préparer la rédaction').last().json; const lc = acces(SEL).first().json.lecture_code;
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
  const cs = ex.RUNS[SEL][0][0];
  const csb = ex.RUNS[BASE][0][0];
  const dm = ex.RUNS['Lecture mémoire (décision)'] ? ex.RUNS['Lecture mémoire (décision)'][0][0] : null;
  const ctl = ex.RUNS['Contrôle du conducteur'] ? ex.RUNS['Contrôle du conducteur'][ex.RUNS['Contrôle du conducteur'].length - 1][0] : null;
  const envoyes = Object.entries(((appel.v04 || {}).drapeaux) || {}).filter(([, v]) => v === true).map(([k]) => k);
  const actifs = (((tr.v04 || {}).drapeaux) || {}).actifs || [];
  return {
    statut: o.statut, terminal: ex.terminal, noeuds: ex.ordre, methode: j.methode || null,
    nb_redactions: ex.ordre.filter(n => n === 'Rédaction NILS (OpenAI)').length, nb_reprises: ex.ordre.filter(n => n === 'Reprise (OpenAI)').length,
    delta: o.delta || [], delta_ops: (o.delta || []).map(d => d.op),
    plan: j.plan || [], appels: pa ? pa.appels.map(a => ({ capacite: a.capacite, parametres: a.parametres })) : [],
    capacites_appelees: ex.journalAppels.map(a => a.capacite), appels_bouchon: ex.journalAppels,
    besoins: (tr.besoins || []).map(b => b.capacite), refuses: tr.refuses || [], complement: tr.complement || null,
    lecture: j.lecture || {}, motifs: j.motifs || [], memoire: tr.memoire || null, memoire_motif: dm ? dm.memoire_motif : null,
    v04: tr.v04 || null, identite: tr.identite || null, etancheite_cs: cs.etancheite || [], ops_code: cs.ops_code || [],
    selection_base: { appels: (csb.appels || []).map(a => ({ capacite: a.capacite, parametres: a.parametres })), ops_code: csb.ops_code || [], lecture_code: csb.lecture_code || null },
    selection_corrigee: { appels: (cs.appels || []).map(a => ({ capacite: a.capacite, parametres: a.parametres })), ops_code: cs.ops_code || [], lecture_code: cs.lecture_code || null },
    selection_regles: tr.v04 && tr.v04.selection ? (tr.v04.selection.corrections || []).map(c => c.regle) : null,
    v04_selection_txt: JSON.stringify((tr.v04 || {}).selection === undefined ? null : tr.v04.selection),
    drapeaux_envoyes: envoyes, drapeaux_hors_appel: actifs.filter(k => !envoyes.includes(k)), drapeaux_manquants: envoyes.filter(k => !actifs.includes(k)),
    controle_informatif: ctl && Array.isArray(ctl.controle_informatif) ? ctl.controle_informatif : [],
    session_vue: cs.session || {}, historique_vu_n: (cs.historique || []).length, historique_vu_txt: JSON.stringify((cs.historique || []).map(h => h.message)),
    // I-1 (AV-1 v1.1) : chaque passage de « Preparer la redaction » (1 sans complement, 2 avec), garde v0.4 et presence du carnet dans la requete
    prep_passages: (ex.RUNS['Préparer la rédaction'] || []).map(r => { const j = r[0] || {}; const m = String((((j.requete_anthropic || {}).messages || [{}])[0] || {}).content || ''); return { v04_controle: j.v04_controle === undefined ? null : j.v04_controle, memoire_tour: j.memoire_tour ? { statut: j.memoire_tour.statut, transmis: j.memoire_tour.transmis, n_lignes: j.memoire_tour.n_lignes, motif: j.memoire_tour.motif || null } : null, message: m }; }),
    redaction: { message: msgModele, nb_echanges: (blocHisto.match(/Golfeur : /g) || []).length, bloc_historique: blocHisto },
    reponse: (o.reponse_fanzone || {}).reponse || null,
    etat_avant: etatAvant, etat: etatApres
  };
}

// ---------- normalisation et empreinte d'un tour (equivalence entre candidats) ----------
// Champs d'horloge retires : t0 et toute cle en *_ms. traces.v04 est separe ; il est compare apres normalisation des libelles de version.
const sansHorloge = v => JSON.parse(JSON.stringify(v === undefined ? null : v, (k, x) => (k === 't0' || /_ms$/.test(k)) ? undefined : x));
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x);
function empreinteTour(ex) {
  const o = sansHorloge(ex.sortie || {});
  const v04 = o.traces ? o.traces.v04 : undefined;
  if (o.traces) delete o.traces.v04;
  const prep = ex.RUNS['Préparer la rédaction'] ? sansHorloge(ex.RUNS['Préparer la rédaction'][ex.RUNS['Préparer la rédaction'].length - 1][0].requete_anthropic) : null;
  const v04n = v04 === undefined ? null : JSON.parse(JSON.stringify(v04).replace(/0\.4\.[012](?:-r)?-cand/g, '0.4.x-cand').replace(/nils\.v04\.drapeaux@\d+/g, 'nils.v04.drapeaux@N'));
  const oVn = JSON.parse(JSON.stringify(o).replace(/0\.4\.[012](?:-r)?-cand/g, '0.4.x-cand'));   // libelles de version du candidat normalises (controle separe)
  return { sortie: sha(canon(o)), sortie_vn: sha(canon(oVn)), requete: prep ? sha(canon(prep)) : null, capacites: sha(canon(ex.journalAppels)), v04: sha(canon(v04n)), terminal: ex.terminal };
}

// ---------- verification ----------
const lire = (obj, chemin) => chemin.split('.').reduce((v, k) => (v == null ? undefined : v[k]), obj);
const partiel = (a, m) => { if (m === null || typeof m !== 'object') return canon(a) === canon(m); if (Array.isArray(m)) return Array.isArray(a) && m.length === a.length && m.every((z, i) => partiel(a[i], z)); return a != null && typeof a === 'object' && Object.entries(m).every(([k, v]) => partiel(a[k], v)); };
function verifier(c, obs) {
  const v = lire(obs, c.obs);
  const val = c.valeur === '@OPS_SESSION' ? OPS_SESSION : c.valeur;
  switch (c.op) {
    case 'egal': return canon(v) === canon(val);
    case 'egal_obs': return canon(v) === canon(lire(obs, val));
    case 'contient': return Array.isArray(v) ? v.some(z => canon(z) === canon(val)) : (typeof v === 'string' && v.includes(val));
    case 'ne_contient_pas': return Array.isArray(v) ? !v.some(z => canon(z) === canon(val)) : (v == null || (typeof v === 'string' && !v.includes(val)));
    case 'contient_motif': return Array.isArray(v) && v.some(z => String(z).includes(val));
    case 'aucun_motif': return Array.isArray(v) && !v.some(z => String(z).includes(val));
    case 'commence_par_aucun': return Array.isArray(v) && !v.some(z => String(z).startsWith(val));
    case 'contient_element': return Array.isArray(v) && v.some(z => partiel(z, val));
    case 'aucun_element': return v == null || (Array.isArray(v) && !v.some(z => partiel(z, val)));   // v0.2 : etat sans la liste = aucun element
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
// condition d'application d'un controle : { drapeau, valeur } et/ou { dossier }
function controleApplicable(c) {
  if (!c.si) return true;
  if (c.si.drapeau !== undefined && drapeauAllume(c.si.drapeau) !== (c.si.valeur !== false)) return false;
  if (c.si.dossier !== undefined && c.si.dossier !== DOSSIER) return false;
  return true;
}
const apercu = v => { const s = JSON.stringify(v); return s === undefined ? 'undefined' : (s.length > 300 ? s.slice(0, 300) + '...' : s); };

// ---------- execution d'un cas ----------
function executerCas(cas) {
  if (cas.statut_cas && cas.statut_cas !== 'executable') return { id: cas.id, statut: 'NON_EXECUTABLE', motif: cas.statut_cas + (cas.motif_statut ? ' : ' + cas.motif_statut : ''), ecarts: [] };
  const requis = cas.drapeaux_requis || [];
  const manque = requis.filter(k => !drapeauAllume(k));
  if (manque.length) return { id: cas.id, statut: 'NON_APPLICABLE', motif: 'drapeaux requis non allumes dans ce mode : ' + manque.join(','), ecarts: [] };
  let session = remplacer(cas.session_initiale || {}), historique = remplacer(cas.historique_initial || []);
  const ecarts = [], detail = [], empreintes = [], mesures = { tours_memoire_controle: 0, conformes: 0, retraits_motives: 0, retraits_non_expliques: 0 };
  let nControles = 0, nIgnores = 0;
  const sid0 = cas.session_id || cas.id.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  let sid = sid0, tourId = 0;
  for (let i = 0; i < cas.tours.length; i++) {
    const tour = remplacer(cas.tours[i]);
    if (tour.session_neuve) { session = {}; historique = []; sid = tour.session_id || (sid0 + '-n' + i); tourId = 0; }
    if (tour.session_remise !== undefined) session = remplacer(tour.session_remise);
    tourId++;
    const p = profil(tour.identite || cas.identite);
    const extra = { ...(tour.appel || {}) };
    let v04 = DRAPEAUX_MODE === null ? undefined : { v: 2, drapeaux: { ...DRAPEAUX_MODE } };
    if (extra.v04 !== undefined) { const e = extra.v04; v04 = (e && typeof e === 'object' && !Array.isArray(e)) ? { ...(v04 || {}), ...e, drapeaux: { ...((v04 || {}).drapeaux || {}), ...(e.drapeaux || {}) } } : e; delete extra.v04; }
    const appel = { v: 1, session_id: tour.session_id || sid, tour_id: tourId, chaine: ['banc', 'nrleg-cont'], message: tour.message,
      session: tour.session_remplacee !== undefined ? tour.session_remplacee : session, historique, date_ref: DATE_REF, moteur_cognitif: 'openai',
      ...(v04 !== undefined ? { v04 } : {}), ...(p.identite ? { identite: p.identite } : {}), ...extra };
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
    if (opt.empreintes) empreintes.push(empreinteTour(ex));
    // mesure de retrait controle_contexte (condition 4) : tours ou la lecture memoire est servie, drapeau allume
    if (drapeauAllume('controle_contexte') && obs.capacites_appelees.includes('memoire.lire')) {
      mesures.tours_memoire_controle++;
      const c = obs.v04 && obs.v04.controle;
      if (c && c.conforme === true) mesures.conformes++;
      else if (c && c.conforme === false && Array.isArray(c.violations) && c.violations.length && obs.motifs.includes('v04:controle_contexte:carnet_retire')) mesures.retraits_motives++;
      else mesures.retraits_non_expliques++;
    }
    if (opt.detail) detail.push({ tour: i + 1, statut: obs.statut, terminal: obs.terminal, methode: obs.methode, noeuds: obs.noeuds.length, redactions: obs.nb_redactions, reprises: obs.nb_reprises, plan: obs.plan, appels: obs.appels,
      capacites_appelees: obs.capacites_appelees, delta: obs.delta.map(d => { const z = { ...d }; delete z.fiche; return z; }), motifs: obs.motifs, theme: obs.lecture.theme, registre: obs.lecture.registre, refus_actifs: obs.lecture.refus_actifs,
      etancheite: obs.lecture.etancheite, identite: obs.lecture.identite, nb_echanges: obs.redaction.nb_echanges, historique_vu_n: obs.historique_vu_n,
      complement: obs.complement, memoire: obs.memoire, memoire_motif: obs.memoire_motif, refuses: obs.refuses, referents: obs.v04 && obs.v04.aiguillage ? obs.v04.aiguillage.referents : null,
      selection_regles: obs.selection_regles, drapeaux_actifs: obs.v04 && obs.v04.drapeaux ? obs.v04.drapeaux.actifs : null, controle_informatif: obs.controle_informatif, etat_preferences: (session.preferences || []), reponse: obs.reponse });
    for (const c of tour.controles || []) {
      if (!controleApplicable(c)) { nIgnores++; continue; }
      nControles++;
      let ok; try { ok = verifier(c, obs); } catch (e) { ok = false; }
      if (!ok) ecarts.push({ tour: i + 1, regle: c.regle || (cas.regles || []).join(','), obs: c.obs, op: c.op, attendu: c.valeur === undefined ? null : c.valeur, obtenu: apercu(lire(obs, c.obs)) });
    }
  }
  if (!nControles) return { id: cas.id, statut: 'NON_EXECUTABLE', motif: 'aucun controle applicable', ecarts };
  return { id: cas.id, statut: ecarts.length ? 'ECHEC' : 'PASSE', controles: nControles, controles_ignores: nIgnores, ecarts, mesures, ...(opt.empreintes ? { empreintes } : {}), ...(opt.detail ? { detail } : {}) };
}
// Classement : un echec attendu (regle cible D-075, ou defaut connu tant que le drapeau correcteur est eteint) n'est pas compte comme regression.
function classer(cas, r) {
  let attendu = null;
  if (cas.cible_D075) attendu = 'cible_D075';
  else if (cas.corrige_par && !drapeauAllume(cas.corrige_par)) attendu = 'corrige_par:' + cas.corrige_par;
  if (r.statut === 'PASSE') return { classement: attendu ? (cas.cible_D075 ? 'CIBLE_ATTEINTE' : 'PASSE_INATTENDU') : 'PASSE', echec_attendu: attendu };
  if (r.statut === 'ECHEC') return { classement: attendu ? 'ECHEC_ATTENDU' : 'ECHEC', echec_attendu: attendu };
  return { classement: r.statut, echec_attendu: attendu };
}

// ---------- programme ----------
function principal() {
  const sortie = { version: VERSION_HARNAIS, node: process.version, date_ref: DATE_REF, racine: path.basename(RACINE), profil: PROFIL, profil_historique: !!CANDIDAT.historique, dossier: DOSSIER, mode: MODE, drapeaux_envoyes: DRAPEAUX_MODE,
    candidat_sha256: CAND_SHA, candidat_conforme: CAND_SHA === CANDIDAT.sha, noeud_selection_gele: BASE, harnais_sha256: sha(fs.readFileSync(__filename)),
    fichiers_cas: {}, arret: null, familles: {}, resultats: [] };
  if (!sortie.candidat_conforme) arretsIntegrite.push('empreinte du candidat inattendue');
  if (arretsIntegrite.length) { sortie.arret = arretsIntegrite; console.log(JSON.stringify(sortie, null, 1)); process.exit(2); }
  for (const dossierCas of DOSSIERS_CAS) {
    const fichiers = fs.readdirSync(dossierCas).filter(f => /^(CONT|PRIN)-[A-Z0-9]+.*\.json$/.test(f)).sort();
    for (const f of fichiers) {
      const brut = fs.readFileSync(path.join(dossierCas, f));
      sortie.fichiers_cas[path.basename(dossierCas) + '/' + f] = sha(brut);
      if (/"(attendu_scelle|reponse_attendue)"/.test(brut.toString('utf8'))) { sortie.arret = ['champ reserve a la couche scellee dans ' + f]; console.log(JSON.stringify(sortie, null, 1)); process.exit(2); }
      const doc = JSON.parse(brut);
      const fam = sortie.familles[doc.famille] = { statut_famille: doc.statut_famille, cas: 0, negatifs: 0, PASSE: 0, ECHEC: 0, NON_EXECUTABLE: 0, NON_APPLICABLE: 0 };
      for (const cas of doc.cas || []) {
        const r = executerCas(cas);
        Object.assign(r, classer(cas, r));
        r.famille = doc.famille; r.sens = cas.sens; r.regles = cas.regles; r.principes = cas.principes || []; r.hypothese = cas.hypothese || null;
        fam.cas++; if (cas.sens === 'negatif') fam.negatifs++; fam[r.statut]++;
        sortie.resultats.push(r);
      }
    }
  }
  const R = sortie.resultats;
  const compte = (l, k) => l.filter(r => r[k[0]] === k[1]).length;
  sortie.synthese_brute = { cas: R.length, negatifs: R.filter(r => r.sens === 'negatif').length, PASSE: compte(R, ['statut', 'PASSE']), ECHEC: compte(R, ['statut', 'ECHEC']), NON_EXECUTABLE: compte(R, ['statut', 'NON_EXECUTABLE']), NON_APPLICABLE: compte(R, ['statut', 'NON_APPLICABLE']) };
  const CL = ['PASSE', 'ECHEC', 'ECHEC_ATTENDU', 'CIBLE_ATTEINTE', 'PASSE_INATTENDU', 'NON_EXECUTABLE', 'NON_APPLICABLE'];
  sortie.synthese = Object.fromEntries(CL.map(c => [c, compte(R, ['classement', c])]));
  sortie.par_principe = {};
  for (const P of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']) { const l = R.filter(r => r.principes.includes(P)); sortie.par_principe[P] = { cas: l.length, ...Object.fromEntries(CL.map(c => [c, compte(l, ['classement', c])])) }; }
  const casS = R.filter(r => r.regles && r.regles.some(x => /^(S-[1-4]|R-5\.1|R-8\.[12]|R-9\.1)/.test(x)));
  const m = R.reduce((a, r) => { for (const k of Object.keys(a)) a[k] += (r.mesures || {})[k] || 0; return a; }, { tours_memoire_controle: 0, conformes: 0, retraits_motives: 0, retraits_non_expliques: 0 });
  sortie.mesures_retrait = {
    selection_v04: { drapeau_allume: drapeauAllume('selection_v04'), cas_S1_S4_R51: casS.length, passes: casS.filter(r => r.statut === 'PASSE').length, echecs_comptes: casS.filter(r => r.classement === 'ECHEC').length, echecs_attendus: casS.filter(r => r.classement === 'ECHEC_ATTENDU').length },
    controle_contexte: { drapeau_allume: drapeauAllume('controle_contexte'), ...m }
  };
  sortie.empreinte_resultats = sha(JSON.stringify(R.map(r => { const z = { ...r }; delete z.detail; delete z.empreintes; return z; })));
  console.log(JSON.stringify(sortie, null, 1));
  process.exit(sortie.synthese.ECHEC || sortie.synthese.NON_EXECUTABLE ? 1 : 0);
}
principal();
