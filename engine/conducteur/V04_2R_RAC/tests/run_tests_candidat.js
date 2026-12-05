// INT-D6 — essais de développement HORS LIGNE du candidat conducteur de raccordement (INT-CONV §7). Ce n'est pas une recette.
// Aucun réseau, modèle ni base ; textes inventés ; compte synthétique du banc seulement. Aucun contenu de nœud ni valeur de l'export n'est affiché ou écrit.
// Les essais de chaîne exécutent les 53 nœuds DU CANDIDAT : l'extraction D-407 n'est pas ouverte (le banc la lit à travers un dossier virtuel, en mémoire).
// Usage : node run_tests_candidat.js [--sans-banc]   — écrit PREUVES_TESTS_CANDIDAT.txt ; sortie 0 si tout est vert, 1 sinon.
// « --sans-banc » (AV-DEV) : rien de ../banc n'est chargé ; le groupe « chaîne » n'est alors PAS exécuté (dit dans les preuves).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

// ---- journal des lectures et dossier virtuel, posés avant tout chargement ----
const lireReel = fs.readFileSync;
const LUS = [];
const VIRTUEL = path.join(__dirname, '__noeuds_du_candidat__');
const virtuels = new Map();
fs.readFileSync = function (f, ...r) {
  const p = path.resolve(String(f));
  if (path.dirname(p) === VIRTUEL) { const v = virtuels.get(path.basename(p)); if (v === undefined) throw new Error('nœud virtuel absent : ' + path.basename(p)); return v; }
  LUS.push(p);
  return lireReel.call(fs, f, ...r);
};

const A = require('../build/assembler_noeuds.js');
const B = require('../build/assembler_candidat_rac.js');
const AV = require('../src/avenant_gardes.js');
const AVI = require('../src/avenant_identite.js');
const SANS_BANC = process.argv.includes('--sans-banc');
const EX = SANS_BANC ? null : require('../banc/executeur.js');
const F = SANS_BANC ? null : require('../banc/fixtures.js');
const RACMOD = require('../src/raccord_v04.js');

const res = []; let courant = '';
const groupe = g => { courant = g; };
const masque = s => String(s).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '<uuid>').split('\n')[0].slice(0, 160);
const t = (nom, f) => { try { const r = f(); res.push({ groupe: courant, nom, ok: r !== false, detail: typeof r === 'string' ? r : null }); } catch (e) { res.push({ groupe: courant, nom, ok: false, detail: masque(e && e.message || e) }); } };
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const canon = v => JSON.stringify(v, (k, z) => (z && typeof z === 'object' && !Array.isArray(z) ? Object.fromEntries(Object.keys(z).sort().map(c => [c, z[c]])) : z));
const egal = (a, b) => canon(a) === canon(b);
const copie = v => JSON.parse(JSON.stringify(v));

const disque = fs.readFileSync(B.SORTIE, 'utf8');
const cand = JSON.parse(disque);
const gele = B.exportGele();
const parNom = w => Object.fromEntries(w.nodes.map(n => [n.name, n]));
const N = parNom(cand), G = parNom(gele);
const RENOMMES = { 'Comprendre et sélectionner': 'Comprendre et sélectionner (base)', 'Préparer la rédaction': 'Préparer la rédaction (carnet)', 'Requête OpenAI (rédaction)': 'Requête OpenAI (rédaction) (mémoire)', 'Requête OpenAI (reprise)': 'Requête OpenAI (reprise) (mémoire)' };
const TROIS = Object.keys(A.NOEUDS);
const QUATRE = Object.keys(B.V042R);
const IF = 'v0.4 Aiguillage seul ?';
const NEUFS = [...TROIS, ...QUATRE, IF];
const code = n => N[n].parameters.jsCode;

groupe('assemblage');
t('fichier du candidat identique à une reconstruction à partir de l\'export gelé et des sources (deux fois)', () => exige(B.construire().txt === disque && B.construire().txt === disque));
t('53 nœuds : 45 gelés et 8 v0.4 ; noms et identifiants de nœud uniques', () => { exige(cand.nodes.length === 53 && gele.nodes.length === 45, 'comptes ' + cand.nodes.length + '/' + gele.nodes.length); exige(Object.keys(N).length === 53, 'noms'); exige(new Set(cand.nodes.map(n => n.id)).size === 53, 'identifiants'); exige(NEUFS.every(n => N[n]), 'nœud v0.4 absent'); });
t('G-1 (AV-GARDES, AV-IDENTITE) : 41 nœuds gelés identiques à l\'export gelé (nœud entier ; quatre renommés : nom seul) ; les deux gardes : seul « jsCode », et dans ce code le seul fragment de l\'avenant ; les deux lectures d\'identité : seuls « credentials » et « parameters.query »', () => {
  const faux = []; let identiques = 0, identite = 0; const fragments = [];
  gele.nodes.forEach((g, i) => {
    const nom = RENOMMES[g.name] || g.name, c = N[nom];
    if (!c) { faux.push(i); return; }
    if (AVI.NOEUDS.includes(g.name)) {
      const a = AVI.AVENANT[g.name];
      exige(c.parameters.query === a.query && egal(c.credentials, { postgres: a.identifiant }), 'valeurs : ' + g.name);
      exige(c.parameters.query !== g.parameters.query && !egal(c.credentials, g.credentials), 'inchangé : ' + g.name);
      exige(egal({ ...c, credentials: g.credentials, parameters: { ...c.parameters, query: g.parameters.query } }, g), 'nœud : ' + g.name);
      exige(c.onError === g.onError && egal(c.parameters.options, g.parameters.options), 'erreur ou paramètres : ' + g.name);
      identite++; return;
    }
    if (AV.NOEUDS.includes(g.name)) {
      const r = AV.appliquer(g.parameters.jsCode);
      exige(c.parameters.jsCode === r.code && c.parameters.jsCode.split(r.neuf).length === 2 && c.parameters.jsCode.replace(r.neuf, () => r.ancien) === g.parameters.jsCode, 'code : ' + g.name);
      exige(egal({ ...c, parameters: { ...c.parameters, jsCode: g.parameters.jsCode } }, g), 'nœud : ' + g.name);
      fragments.push(r.neuf); return;
    }
    if (egal({ ...c, name: g.name }, g)) identiques++; else faux.push(i);
  });
  exige(!faux.length, 'écarts aux rangs ' + faux.join(','));
  exige(identiques === 41 && identite === 2 && fragments.length === 2 && fragments[0] === fragments[1], 'comptes ' + identiques + '/' + identite + '/' + fragments.length);
  return '41 identiques, 2 gardes à fragment unique, 2 lectures d\'identité (requête et identifiant)';
});
t('AV-IDENTITE : aucune requête ni identifiant Postgres du candidat ne vise une recette', () => { const pg = cand.nodes.filter(n => n.type === 'n8n-nodes-base.postgres'); exige(pg.length === 2, pg.length + ' nœuds Postgres'); exige(!/supervision\.|kg_reglage|_nils_fiche_active_compte|recette/i.test(pg.map(n => n.parameters.query + ' ' + Object.values(n.credentials).map(c => c.name).join(' ')).join('\n'))); });
t('trois nœuds = codes RAC au profil, à l\'octet', () => { for (const n of TROIS) exige(code(n) === A.allumer(A.codes()[n], B.ALLUMES), n); });
t('profil : cinq constantes « actif », merite_soi « desactive », une définition chacune dans chacun des trois nœuds', () => { for (const n of TROIS) for (const [k, c] of Object.entries(A.CONSTANTES)) { const m = code(n).match(new RegExp('^const ' + c + " = '(actif|desactive)';", 'gm')) || []; exige(m.length === 1 && m[0] === `const ${c} = '${B.PROFIL[k]}';`, n + ' / ' + k); } exige(egal(Object.keys(B.PROFIL).sort(), Object.keys(A.CONSTANTES).sort()), 'profil incomplet'); exige(B.PROFIL.merite_soi === 'desactive' && Object.values(B.PROFIL).filter(v => v === 'actif').length === 5); });
t('constantes éteintes : codes = candidat/noeuds (assemblage des sources, et candidat remis à « desactive »)', () => { for (const n of TROIS) { const f = fs.readFileSync(path.join(__dirname, '..', 'candidat', 'noeuds', A.NOEUDS[n].sortie), 'utf8'); exige(A.codes()[n] === f, 'sources : ' + n); let c = code(n); for (const k of Object.keys(B.ALLUMES)) c = c.replace(`const ${A.CONSTANTES[k]} = 'actif';`, () => `const ${A.CONSTANTES[k]} = 'desactive';`); exige(c === f, 'candidat éteint : ' + n); } });
t('quatre autres nœuds Code v0.4 = sources V04_2R (égalité avec V04_2R/candidat/codes_noeuds_v04.json)', () => { const ref = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'V04_2R', 'candidat', 'codes_noeuds_v04.json'), 'utf8')); for (const n of QUATRE) exige(code(n) === ref[n] && code(n) === B.codeV042r(n), n); });
t('nœud « v0.4 Aiguillage seul ? » : copie de « Appel valide ? », seule la valeur testée (et les identifiants, la position) changent', () => { const a = copie(N[IF]), m = copie(G['Appel valide ?']); exige(a.parameters.conditions.conditions[0].leftValue === '={{ $json.v04_terminal === true }}'); for (const z of [a, m]) { delete z.id; delete z.name; delete z.position; delete z.parameters.conditions.conditions[0].id; delete z.parameters.conditions.conditions[0].leftValue; } exige(egal(a, m)); });
t('liaisons : toute cible existe ; en retirant les nœuds v0.4 on retrouve les liaisons de l\'export gelé', () => {
  for (const [de, c] of Object.entries(cand.connections)) { exige(N[de], 'source inconnue'); for (const br of c.main || []) for (const e of br || []) exige(N[e.node], 'cible inconnue'); }
  const C = copie(cand.connections);
  const vers = (de, br = 0) => { exige(C[de].main[br].length === 1, 'branche : ' + de); return C[de].main[br][0]; };
  const unSeul = (de, a) => exige(vers(de).node === a && C[de].main.length === 1, 'liaison : ' + de + ' -> ' + a);
  const BASE = RENOMMES['Comprendre et sélectionner'], CARNET = RENOMMES['Préparer la rédaction'], MR = RENOMMES['Requête OpenAI (rédaction)'], MP = RENOMMES['Requête OpenAI (reprise)'];
  unSeul(BASE, 'Comprendre et sélectionner'); unSeul('Comprendre et sélectionner', 'v0.4 Aiguillage'); unSeul('v0.4 Aiguillage', IF); exige(vers(IF, 0).node === 'v0.4 Sortie (terminal)'); exige(!C['v0.4 Sortie (terminal)']);
  unSeul(CARNET, 'Préparer la rédaction'); unSeul('Mémoire (delta et mesures)', 'v0.4 Validation et restitution'); unSeul(MR, 'Requête OpenAI (rédaction)'); unSeul(MP, 'Requête OpenAI (reprise)');
  C[BASE].main[0] = [vers(IF, 1)]; C[CARNET].main[0] = [vers('Préparer la rédaction')]; C['Mémoire (delta et mesures)'].main[0] = [vers('v0.4 Validation et restitution')]; C[MR].main[0] = [vers('Requête OpenAI (rédaction)')]; C[MP].main[0] = [vers('Requête OpenAI (reprise)')];
  for (const n of NEUFS) delete C[n];
  const retour = Object.fromEntries(Object.entries(RENOMMES).map(([a, b]) => [b, a]));
  const R = Object.fromEntries(Object.entries(C).map(([k, v]) => [retour[k] || k, v]));
  for (const v of Object.values(R)) for (const br of v.main || []) for (const e of br || []) e.node = retour[e.node] || e.node;
  exige(egal(R, gele.connections), 'liaisons différentes de l\'export');
});
t('tout nœud lu par son nom dans un code existe dans le candidat', () => { const absents = new Set(); for (const n of cand.nodes) for (const m of String((n.parameters || {}).jsCode || '').matchAll(/\$\('([^'\n]+)'\)/g)) if (!N[m[1]]) absents.add(m[1]); const deja = new Set(); for (const n of gele.nodes) for (const m of String((n.parameters || {}).jsCode || '').matchAll(/\$\('([^'\n]+)'\)/g)) if (!G[m[1]]) deja.add(m[1]); const neufs = [...absents].filter(z => !deja.has(z)); exige(!neufs.length, neufs.length + ' référence(s) absente(s)'); return 'références absentes déjà dans l\'export : ' + deja.size; });
t('tous les nœuds Code se compilent (compilation seule)', () => { const AF = Object.getPrototypeOf(async function () {}).constructor; let n = 0; for (const z of cand.nodes) if (z.parameters && typeof z.parameters.jsCode === 'string') { try { new AF(z.parameters.jsCode); } catch (e) { throw new Error('ne compile pas : ' + z.name); } n++; } return n + ' nœuds Code'; });
t('anti-recopie présent dans le nœud de validation', () => exige(code('v0.4 Validation et restitution').includes('__mods["./recopie_v04.js"]')));

groupe('identité et réglages du candidat');
t('inactif ; champs de tête limités à name, nodes, connections, settings, active (ni identifiant, ni données épinglées ou statiques)', () => { exige(cand.active === false); exige(egal(Object.keys(cand).sort(), ['active', 'connections', 'name', 'nodes', 'settings'])); exige(cand.name === B.NOM && cand.name !== gele.name); });
t('appelants vides (liste fermée vide)', () => exige(cand.settings.callerPolicy === 'workflowsFromAList' && cand.settings.callerIds === ''));
t('aucune conservation d\'exécution : réussite, erreur, manuelle, progression', () => { const s = cand.settings; exige(s.saveDataSuccessExecution === 'none' && s.saveDataErrorExecution === 'none' && s.saveManualExecutions === false && s.saveExecutionProgress === false); });
t('connecteur des agents coupé ; autres réglages = export gelé ; aucun flux d\'erreur désigné', () => { exige(cand.settings.availableInMCP === false); const o = x => Object.fromEntries(Object.entries(x).filter(([k]) => !(k in B.REGLAGES))); exige(egal(o(cand.settings), o(gele.settings))); exige(!cand.settings.errorWorkflow); });
t('aucun déclencheur autre que l\'appel par un autre workflow', () => { const d = cand.nodes.filter(n => /trigger|webhook/i.test(n.type)); exige(d.length === 1 && d[0].type === 'n8n-nodes-base.executeWorkflowTrigger', d.length + ' déclencheur(s)'); });

// ---- chaîne : les nœuds exécutés sont ceux du candidat ----
const NUMEROS = { '03': 'Lire l\'appel', '04': 'Lire la requête', '05': 'Contexte', '06': 'Lire le diagnostic', '07': 'Comprendre et sélectionner (base)', 10: 'Préparer les appels', 12: 'Choisir la voie', 14: 'Sortie', 15: 'Préparer la rédaction (base)', 17: 'Requête OpenAI (rédaction) (base)', 20: 'Complément ?', 22: 'Préparer l\'appel du complément', 24: 'Préparer', 25: 'Valider', 26: 'Contrôle du conducteur', 28: 'Préparer la reprise', 30: 'Requête OpenAI (reprise) (base)', 33: 'Valider la reprise', 39: 'Préparer la rédaction (carnet)', 40: 'Requête OpenAI (rédaction) (mémoire)', 41: 'Requête OpenAI (reprise) (mémoire)', 42: 'Lecture mémoire (décision)', 43: 'Mémoire (delta et mesures)', 44: 'C5 ombre (mesures)', 46: 'v0.4 Aiguillage', 48: 'v0.4 Sortie (terminal)', 51: 'Requête OpenAI (rédaction)', 52: 'Requête OpenAI (reprise)' };
// les numéros sont ceux sous lesquels le banc demande chaque nœud ; les noms sont ceux des nœuds du candidat
if (!SANS_BANC) {
for (const [k, n] of Object.entries(NUMEROS)) { if (!N[n] || typeof code(n) !== 'string') throw new Error('nœud Code absent du candidat : ' + n); virtuels.set(k + '.js', code(n)); }
A.EXTRACTION = VIRTUEL;
const VERSION = { codes: Object.fromEntries(TROIS.map(n => [n, code(n)])), modes: {} };
const CALSUJ = { sujet: { id: 1, theme: 'calendrier', libelle: 'inventé' }, dernier_sujet_id: 1 };
const tour = o => EX.tour({ appels: F.appels(), version: VERSION, ...o });
const rep = r => (r.sortie.reponse_fanzone || {}).reponse || '';
const cal = r => r.x.appels.filter(a => a.competence === 'calendrier').map(a => a.capacite);
const servi = (r, fixture) => rep(r) === fixture().cc2.texte_valide.texte;

groupe('chaîne du candidat (retours inventés)');
t('pluriel : « Mes prochaines compétitions ? » appelle le Calendrier et sert son texte à l\'octet', () => { const r = tour({ message: 'Mes prochaines compétitions ?' }); exige(egal(cal(r), ['calendrier.prochaines_epreuves']), 'appels ' + cal(r)); exige(servi(r, F.CAL.prochaine), 'texte servi différent'); });
t('pluriel : « Quelles compétitions dans le 33 en mai ? » : recherche, texte à l\'octet', () => { const r = tour({ message: 'Quelles compétitions dans le 33 en mai ?' }); exige(egal(cal(r), ['calendrier.rechercher']), 'appels ' + cal(r)); exige(servi(r, F.CAL.dept33), 'texte'); });
t('relance : « Et en juin ? » après un sujet calendrier', () => { const r = tour({ message: 'Et en juin ?', session: CALSUJ }); exige(egal(cal(r), ['calendrier.rechercher']), 'appels ' + cal(r)); exige(servi(r, F.CAL.dept33), 'texte'); });
t('bouton : « Par golf » après un sujet calendrier', () => { const r = tour({ message: 'Par golf', session: CALSUJ }); exige(egal(cal(r), ['calendrier.rechercher']), 'appels ' + cal(r)); exige(servi(r, F.CAL.dept33), 'texte'); });
t('merite_soi éteint : « mon classement au Mérite » n\'appelle pas le Mérite ; la phrase de repli est dite', () => { const r = tour({ message: 'mon classement au Mérite' }); exige(!r.journal.appels_competences.some(a => a.competence === 'merite'), 'appel Mérite'); exige(rep(r).includes(RACMOD.PHRASE_MERITE), 'phrase absente'); });
t('sans extension v04 : aucune règle de raccordement n\'ajoute d\'appel', () => { const r = tour({ message: 'Et en juin ?', session: CALSUJ, v04: null }); exige(!cal(r).length, 'appels ' + cal(r)); });
t('protection conservée : texte dont la source n\'autorise pas la restitution, non servi', () => { const secret = 'Texte inventé non restituable Ambrelune.'; const r = tour({ message: 'Mes prochaines compétitions ?', appels: F.appels({ calendrier: () => F.calendrier(secret, 1, { sources: F.sources({ restitution_autorisee: false }) }) }) }); exige(!JSON.stringify([r.sortie.reponse_fanzone, r.sortie.delta, r.journal.requetes_modele]).includes('Ambrelune'), 'texte présent'); });
t('protection conservée : refus d\'identité et panne du Calendrier : phrase fixe, aucune compétition citée', () => { for (const k of ['refus', 'identiteIncoherente', 'melange', 'indisponible', 'erreur']) { const r = tour({ message: 'Mes prochaines compétitions ?', appels: F.appels({ calendrier: F.CAL[k] }) }); exige(cal(r).length === 1, 'appel absent : ' + k); exige(!/Zéphyrine|Valmorin/.test(rep(r)), k); exige(rep(r) === RACMOD.PHRASE_CALENDRIER, 'phrase fixe absente : ' + k); } });
}

groupe('lectures');
t('aucune lecture dans V04_2R_RC/candidat ni dans preparation/RACCORD/D1/extraction pendant l\'assemblage et les essais', () => { const interdits = LUS.filter(p => /V04_2R_RC[\\/]candidat/i.test(p) || /RACCORD[\\/]D1[\\/]extraction/i.test(p)); exige(!interdits.length, interdits.length + ' lecture(s)'); return LUS.length + ' lectures journalisées'; });

const ko = res.filter(r => !r.ok);
const L = ['INT-D6 — essais du candidat conducteur de raccordement (développement, hors ligne)', 'node ' + process.version, 'candidat sha256 ' + crypto.createHash('sha256').update(disque).digest('hex'), ''];
let g = '';
for (const r of res) { if (r.groupe !== g) { g = r.groupe; L.push('== ' + g); } L.push((r.ok ? '[ok] ' : '[KO] ') + r.nom + (r.detail ? ' — ' + r.detail : '')); }
if (SANS_BANC) L.push('', 'NON EXÉCUTÉ (--sans-banc) : le groupe « chaîne du candidat (retours inventés) », qui charge V04_2R_RAC/banc.');
L.push('', (res.length - ko.length) + ' / ' + res.length + ' verts');
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_CANDIDAT.txt'), L.join('\n') + '\n');
console.log(L.join('\n'));
process.exit(ko.length ? 1 : 0);
