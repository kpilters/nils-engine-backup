'use strict';
// INT-D3 — Essais hors ligne : codes assemblés (noeuds\) et codes inchangés lus dans l'export déposé ; retours INVENTÉS, aucun réseau.
// Usage : node tests\essais_appels.js "<export>"
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const A = require('../build/assembler_appels.js');
const { verifier, verifierRetour } = require('../build/verifier_saisie.js');

const RACINE = path.join(__dirname, '..');
const W = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const origine = n => W.nodes.find(x => x.name === n).parameters.jsCode;
const livre = f => fs.readFileSync(path.join(RACINE, 'noeuds', f), 'utf8');
const PREPARER = livre('preparer_les_appels.js'), MEMOIRE = livre('cible_memoire_e1.js');
const DERIVE = JSON.parse(fs.readFileSync(path.join(RACINE, 'patch', 'NILS_Appels_INT-D3.workflow.json'), 'utf8'));

const ID = 'CopieInventee001', MODELE = 'modele-invente-1';
const rempli = (code, id = ID, modele = MODELE) => code.replace("const ID_COPIE_CALENDRIER = 'A_RENSEIGNER_ID_COPIE_CALENDRIER';", () => "const ID_COPIE_CALENDRIER = '" + id + "';")
  .replace("const MODELE_FILTRES = 'A_RENSEIGNER_MODELE_OPENAI';", () => "const MODELE_FILTRES = '" + modele + "';");
function jouer(code, entrees, refs = {}) {
  const lot = l => ({ first: () => l[0], all: () => l });
  const items = entrees.map(json => ({ json }));
  const $ = nom => { if (!(nom in refs)) throw new Error('référence non fournie : ' + nom); return lot([{ json: refs[nom] }]); };
  return new Function('$input', '$', code)(lot(items), $).map(i => i.json);
}

const SESSION_CONV = 'SENTINELLE-SESSION-CONVERSATION';
const SESSION_ID = 'fz-compte-invente';
const demande = (plus = {}) => ({
  appels: [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message: 'Et dans le 92 ?' }, justification: 'essai' }],
  identite: { data_autorisee: true, session_fanzone: SESSION_ID, joueur_id: 'joueur-invente', compte: 'compte-invente', membre_eos: 'membre-invente', sceau: { joueur_id: 'joueur-invente' } },
  chaine: ['orchestrateur'], simulation: null, t0: Date.now(), budget_ms: 25000, tour: 1,
  requete_id: SESSION_CONV + ':t1', session_id: SESSION_CONV, sujet_id: 'sujet-1',
  garde_budget: { tarifs_indirects: { [MODELE]: { entree: 1, sortie: 5 } } },
  historique_calendrier: Array.from({ length: 8 }, (_, i) => ({ quand: 'session', question: 'question ' + i, reponse: 'SENTINELLE-REPONSE ' + i })),
  ...plus });

function chaine(d, code = rempli(PREPARER)) {
  const p = jouer(code, [d]);
  const m = jouer(MEMOIRE, p);
  return m.map(j => {
    const t = jouer(origine('Temps restant'), [j])[0];
    return { prep: t, saute: t.sauter ? jouer(origine('Sauté'), [t])[0] : null };
  });
}
const un = (d, code) => chaine(d, code)[0];
const coupe = (x, statut, motif) => { assert.strictEqual(x.prep.sauter, true); assert.strictEqual(x.saute.cc2.statut, statut); assert.deepStrictEqual(x.saute.cc2.manques, [motif]); };
const appel = (competence, capacite, parametres = {}) => ({ competence, capacite, parametres });

const cc2Copie = (plus = {}) => ({ v: 1, capacite: 'calendrier.rechercher', statut: 'ok', fixture: true,
  resultat: { total: 1, blocs: [{ chemin: '', total: 1, n: 1 }], donnees: { epreuves: [{ nom: 'Coupe inventée' }] } },
  sources: [], limites: [], manques: [], conclusions_interdites: [], texte_valide: { texte: 'Texte inventé', garder: true },
  trace: { modele: MODELE, appels_llm: 1, tokens_in: 100, tokens_out: 20, identite_controle: 'imposee_par_porte' }, ...plus });
const lire = (prep, retour) => jouer(origine('Lire la réponse'), [retour], { 'Temps restant': prep })[0];

const essais = [];
const essai = (nom, f) => essais.push({ nom, f });

essai('E01 emplacements non renseignés : aucun appel (indisponible)', () => { const x = un(demande(), PREPARER); coupe(x, 'indisponible', 'non_isole_en_recette'); assert.strictEqual(x.prep.workflow_id, null); assert.strictEqual(x.prep.cc1, null); });
essai('E02 CC-1 du Calendrier conforme à RAC-A1c §2', () => {
  const x = un(demande()); const c = x.prep.cc1;
  assert.strictEqual(x.prep.sauter, false); assert.strictEqual(x.prep.workflow_id, ID);
  assert.deepStrictEqual(Object.keys(c).sort(), ['budget', 'but', 'capacite', 'chaine', 'contexte', 'joueur', 'parametres', 'profondeur', 'requete_id', 'session_id', 'sujet_id', 'v']);
  assert.strictEqual(c.session_id, SESSION_ID); assert.deepStrictEqual(c.joueur, { joueur_id: 'joueur-invente' }); assert.deepStrictEqual(c.parametres, { message: 'Et dans le 92 ?' });
  assert.deepStrictEqual(Object.keys(c.contexte), ['historique_calendrier']); assert.deepStrictEqual(c.chaine, ['orchestrateur', 'conducteur']); assert.strictEqual(c.budget.appels_llm_max, 1);
  assert.deepStrictEqual(jouer(origine('CC-1'), [x.prep])[0], c);
});
essai('E03 session conversationnelle sentinelle absente du CC-1 (session_id et requete_id)', () => assert.ok(!JSON.stringify(un(demande()).prep.cc1).includes(SESSION_CONV)));
essai('E04 historique : questions seules, réponses vidées, domaine calendrier, 6 au plus', () => {
  const h = un(demande()).prep.cc1.contexte.historique_calendrier;
  assert.strictEqual(h.length, 6); assert.deepStrictEqual(h[0], { quand: 'session', question: 'question 2', reponse: '', domaine: 'calendrier' });
  assert.ok(h.every(e => e.domaine === 'calendrier' && e.reponse === '')); assert.ok(!JSON.stringify(h).includes('SENTINELLE-REPONSE'));
  assert.deepStrictEqual(un(demande({ historique_calendrier: [null, { reponse: 'seule' }] })).prep.cc1.contexte.historique_calendrier, []);
});
essai('E05 identité non prouvée : refus, aucun CC-1', () => {
  for (const identite of [null, {}, { data_autorisee: false, session_fanzone: SESSION_ID }, { data_autorisee: 'true', session_fanzone: SESSION_ID }, { data_autorisee: true }, { data_autorisee: true, session_fanzone: '' }]) {
    const x = un(demande({ identite })); coupe(x, 'refus', 'identite_non_prouvee'); assert.strictEqual(x.prep.cc1, null);
  }
});
essai('E06 tarif indirect absent, invalide ou d un autre modèle : refus', () => {
  for (const garde_budget of [undefined, null, {}, { tarifs_indirects: {} }, { tarifs_indirects: { autre: { entree: 1, sortie: 5 } } }, { tarifs_indirects: { [MODELE]: { entree: 1 } } },
    { tarifs_indirects: { [MODELE]: { entree: 0, sortie: 5 } } }, { tarifs_indirects: { [MODELE]: { entree: '1', sortie: 5 } } }]) coupe(un(demande({ garde_budget })), 'refus', 'tarif_indirect_absent');
});
essai('E07 modèle des filtres non renseigné : refus', () => coupe(un(demande(), rempli(PREPARER, ID, 'A_RENSEIGNER_MODELE_OPENAI')), 'refus', 'modele_filtres_non_renseigne'));
essai('E08 data, EOS, débrief, recherche : coupés ; règles, Mérite : refus ; aucun identifiant de cible', () => {
  const l = [appel('data', 'data.analyse_carte'), appel('eos', 'eos.rechercher'), appel('eos', 'eos.consulter'), appel('eos', 'eos.exercices'), appel('debrief', 'debrief.dossier_epreuve'), appel('recherche', 'recherche.joueurs')];
  for (const x of chaine(demande({ appels: l }))) { coupe(x, 'indisponible', 'non_isole_en_recette'); assert.strictEqual(x.prep.workflow_id, null); assert.strictEqual(x.prep.cc1, null); }
  for (const x of chaine(demande({ appels: [appel('regles', 'regles.question'), appel('merite', 'merite.interroger')] }))) { coupe(x, 'refus', 'ecriture_prod_non_isolee'); assert.strictEqual(x.prep.workflow_id, null); }
});
essai('E09 mémoire coupée même avec état authentifié ; rendue à part par « Résultats »', () => {
  const r = chaine(demande({ appels: [appel('memoire', 'memoire.lire'), demande().appels[0]], auth_memoire: { session_id: 's', tour_id: 1, jeton: 'jeton-invente' } }));
  coupe(r[0], 'indisponible', 'non_isole_en_recette'); assert.strictEqual(r[0].prep.workflow_id, null); assert.strictEqual(r[0].prep.cc1, null);
  assert.ok(!JSON.stringify(r).includes('jeton-invente')); assert.strictEqual(r[1].prep.sauter, false);
  const s = jouer(origine('Résultats'), [r[0].saute, lire(r[1].prep, cc2Copie())])[0];
  assert.strictEqual(s.n, 1); assert.strictEqual(s.memoire.cc2.statut, 'indisponible');
});
essai('E10 identité glissée dans les paramètres : jamais reprise', () => {
  const c = un(demande({ appels: [appel('calendrier', 'calendrier.rechercher', { message: 'm', session_id: 'SENTINELLE-X', membre: 'SENTINELLE-X', fanzone_uuid: 'SENTINELLE-X' })] })).prep.cc1;
  assert.ok(!JSON.stringify(c).includes('SENTINELLE-X')); assert.deepStrictEqual(c.parametres, { message: 'm' });
});
essai('E11 mélange fixture et réel refusé ; aucune fixture servie', () => {
  coupe(un(demande({ tour_fixture: true })), 'refus', 'melange_fixture_reel');
  const r = chaine(demande({ chaine: ['banc'], simulation: { fixtures: { 'data.analyse_carte': { v: 1 } } }, appels: [appel('data', 'data.analyse_carte'), demande().appels[0]] }));
  coupe(r[0], 'indisponible', 'non_isole_en_recette'); coupe(r[1], 'refus', 'melange_fixture_reel');
});
essai('E12 R-1 : retour réel sans « filtres » accepté par « Lire la réponse » inchangé', () => {
  const p = un(demande()).prep;
  const s = lire(p, cc2Copie({ fixture: false }));
  assert.strictEqual(s.cc2.statut, 'ok'); assert.strictEqual(s.motif, null); assert.strictEqual(s.modele, MODELE); assert.strictEqual(s.modele_source, 'competence');
  assert.deepStrictEqual([s.jetons.entree, s.jetons.sortie, s.appels_llm], [100, 20, 1]);
});
essai('E13 retours inventés : vide, refus, indisponible, invalide, panne, membre discordant', () => {
  const p = un(demande()).prep;
  for (const statut of ['vide', 'refus', 'indisponible']) assert.strictEqual(lire(p, cc2Copie({ statut, resultat: null })).cc2.statut, statut);
  assert.strictEqual(lire(p, { v: 1, statut: 'parfait' }).cc2.statut, 'erreur');
  assert.strictEqual(lire(p, { error: { message: 'panne inventée' } }).cc2.statut, 'indisponible');
  assert.strictEqual(lire(p, cc2Copie({ fixture: false, resultat: { filtres: { membre: 'autre' } } })).motif, 'identite_incoherente');
});
essai('E14 workflow dérivé : inactif, appelants en emplacements, conservation coupée, sans identifiant réel ni URL', () => {
  assert.strictEqual(DERIVE.active, false); assert.deepStrictEqual(DERIVE.pinData, {}); assert.ok(!('staticData' in DERIVE));
  assert.strictEqual(DERIVE.settings.callerIds, A.APPELANTS); assert.strictEqual(DERIVE.settings.availableInMCP, false);
  for (const [k, v] of Object.entries(A.CONSERVATION)) assert.strictEqual(DERIVE.settings[k], v);
  A.controlerPropre(JSON.stringify(DERIVE), A.identifiantsReels(W), 'dérivé');
  assert.deepStrictEqual(DERIVE.connections, W.connections);
  for (const n of A.NOEUDS.filter(n => !A.MODIFIES[n] && n !== A.NOTE && n !== 'Lire la réponse')) assert.deepStrictEqual(DERIVE.nodes.find(x => x.name === n).parameters, W.nodes.find(x => x.name === n).parameters, n);
  const d = DERIVE.nodes.find(x => x.name === 'Lire la réponse').parameters.jsCode.split('\n'), o = origine('Lire la réponse').split('\n');
  assert.strictEqual(d.length, o.length); assert.strictEqual(d.filter((l, i) => l !== o[i]).length, 1);
});
essai('E15 module CC-1 repris sans modification ; codes livrés = assemblage', () => {
  const m = fs.readFileSync(path.join(RACINE, '..', 'conducteur', 'V04_2R_RAC', 'src', 'cc1_calendrier.js'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(PREPARER.includes(m.slice(m.indexOf('const VERSION_CC1_CALENDRIER'), m.indexOf('module.exports')).trimEnd()));
  assert.strictEqual(PREPARER, A.codes()['Préparer les appels']); assert.strictEqual(MEMOIRE, A.codes()['Cible mémoire (E1)']);
});
essai('E16 contrôle de saisie : saisie simulée conforme ; écarts détectés', () => {
  const apres = () => { const x = JSON.parse(JSON.stringify(W));
    x.nodes.find(n => n.name === 'Préparer les appels').parameters.jsCode = rempli(PREPARER).replace(/\n/g, '\r\n');
    x.nodes.find(n => n.name === 'Cible mémoire (E1)').parameters.jsCode = MEMOIRE;
    x.settings.availableInMCP = false; x.settings.callerIds += ',ConducteurInv001'; return x; };
  const ko = x => verifier(W, x).filter(r => !r.ok).map(r => r.nom);
  assert.deepStrictEqual(ko(apres()), []);
  assert.ok(ko(W).length > 0);
  let x = apres(); x.settings.saveDataSuccessExecution = 'all'; assert.deepStrictEqual(ko(x), ['conservation coupée : saveDataSuccessExecution']);
  x = apres(); x.nodes.find(n => n.name === 'Sauté').parameters.jsCode += ' '; assert.deepStrictEqual(ko(x), ['inchangé : Sauté']);
  x = apres(); x.nodes.find(n => n.name === 'Préparer les appels').parameters.jsCode = PREPARER; assert.deepStrictEqual(ko(x), ['valeur saisie : ID_COPIE_CALENDRIER', 'valeur saisie : MODELE_FILTRES']);
  x = apres(); x.settings.callerIds = 'ConducteurInv001'; assert.deepStrictEqual(ko(x), ['appelants : anciens gardés, un seul ajouté']);
});

essai('E17 contrôle du retour arrière : sauvegarde relue conforme ; saisie non annulée détectée', () => {
  assert.deepStrictEqual(verifierRetour(W, JSON.parse(JSON.stringify(W))).filter(r => !r.ok), []);
  const x = JSON.parse(JSON.stringify(W)); x.nodes.find(n => n.name === 'Cible mémoire (E1)').parameters.jsCode = MEMOIRE; x.settings.availableInMCP = false;
  assert.deepStrictEqual(verifierRetour(W, x).filter(r => !r.ok).map(r => r.nom), ['rétabli : Cible mémoire (E1)', 'réglage rétabli : availableInMCP']);
});

let ko = 0;
for (const e of essais) {
  try { e.f(); console.log('OK   ' + e.nom); }
  catch (err) { ko++; console.log('NON  ' + e.nom + ' :: ' + String(err.message).split('\n')[0].slice(0, 200)); }
}
console.log((essais.length - ko) + '/' + essais.length + ' (retours inventés, hors ligne)');
process.exit(ko ? 1 : 0);
