import assert from 'node:assert/strict';
import fs from 'node:fs';
import { patchCalendrierComplement, patchRacComplement } from './lot_sprint1_bis_compl.mjs';

const SCRATCH = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_p43';
const calBase = JSON.parse(fs.readFileSync(`${SCRATCH}/calendrier_sprint1_bis.json`, 'utf8'));
const racBase = JSON.parse(fs.readFileSync(`${SCRATCH}/rac_sprint1_bis.json`, 'utf8'));

const cal = patchCalendrierComplement(calBase);
const rac = patchRacComplement(racBase);

function evalN8nExpr(expr, mockNodes) {
  const inner = expr.replace(/^=\{\{\s*/, '').replace(/\s*\}\}$/, '');
  const $ = name => ({ first: () => ({ json: mockNodes[name] }) });
  return new Function('$', `return (${inner});`)($);
}

function runCodeNode(jsCode, mockNodes) {
  const $ = name => ({ first: () => ({ json: mockNodes[name] }) });
  return new Function('$', '$input', jsCode)($, { first: () => ({ json: {} }) });
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

// 1. Circuit court calendrier : saute le court-circuit si Mémoire contient une session calendrier
test('1. Circuit court calendrier désactivé sur suite calendrier ("dans le 78")', () => {
  const ccNode = cal.nodes.find(n => n.name === 'Circuit court calendrier');
  const resAvecHisto = evalN8nExpr(ccNode.parameters.jsonOutput, {
    'Lire la requête': { message: 'dans le 78', fanzone_uuid: 'u1', position: null },
    'Mémoire': { historique: [{ quand: 'session', domaine: 'calendrier', question: 'les scrambles du mois prochain', reponse: 'Rien de publié' }] }
  });
  assert.equal(resAvecHisto._court_circuit, false, 'Doit sauter le court-circuit quand un historique calendrier existe');

  const resSansHisto = evalN8nExpr(ccNode.parameters.jsonOutput, {
    'Lire la requête': { message: 'dans le 78', fanzone_uuid: 'u1', position: null },
    'Mémoire': { historique: [] }
  });
  assert.equal(resSansHisto._court_circuit, true, 'Doit court-circuiter une recherche simple sans historique');

  const resHistoAutre = evalN8nExpr(ccNode.parameters.jsonOutput, {
    'Lire la requête': { message: 'dans le 78', fanzone_uuid: 'u1', position: null },
    'Mémoire': { historique: [{ quand: 'session', domaine: null, question: 'combien de clubs dans le sac ?', reponse: '14' }] }
  });
  assert.equal(resHistoAutre._court_circuit, true, 'Ne doit pas désactiver le court-circuit pour un historique non-calendrier');
});

// 2. Préparer CC-1 Calendrier : marque domaine='calendrier' uniquement pour les tours calendrier (INT-D5)
test('2. Préparer CC-1 Calendrier marque domaine=calendrier (INT-D5 respecté)', () => {
  const prepNode = rac.nodes.find(n => n.name === 'Préparer CC-1 Calendrier');
  const res = evalN8nExpr(prepNode.parameters.jsonOutput, {
    'Comprendre et sélectionner': {
      t0: 1000,
      message: 'et en simple ?',
      identite: { session_fanzone: 's1', compte: 'c1', joueur_id: 'j1' },
      appels: [{ capacite: 'calendrier.rechercher', justification: 'suite', parametres: { message: 'et en simple ?' } }],
      chaine: ['orchestrateur'],
      lecture_code: { registre: 'bref' },
      historique: [
        { message: 'Comment améliorer mon putting ?', reponse: 'Travaille ton dosage.' },
        { message: 'les stableford près de Rouen ce week-end', reponse: 'Aucune compétition trouvée.' }
      ]
    },
    'Appel du conducteur': { garde_budget: null }
  });
  const h = res.contexte.historique_calendrier;
  assert.equal(h.length, 2);
  assert.equal(h[0].domaine, null, 'Le tour putting ne doit PAS recevoir domaine=calendrier');
  assert.equal(h[1].domaine, 'calendrier', 'Le tour stableford doit recevoir domaine=calendrier');
});

// Helper pour exécuter Sortie (CC-2)
function execSortieCC2({ message, filtres, contraintes = [], brut, reponseGabarit }) {
  const cc2Node = cal.nodes.find(n => n.name === 'Sortie (CC-2)');
  return runCodeNode(cc2Node.parameters.jsCode, {
    "Lire l'appel (CC-1)": {
      t0: Date.now(),
      message,
      appel: { capacite: 'calendrier.rechercher', requete_id: 'r1', sujet_id: null, chaine: ['orchestrateur', 'conducteur'] }
    },
    'Contrôle serveur': { compte: 'c1', config: { fixture: false, restitution_autorisee: true, modele: 'gpt-6.2-sol', tarif_usd_par_million: { entree: 0.8, sortie: 4 } } },
    'Réponse calendrier1': { reponse: reponseGabarit, type_reponse: 'donnees', choix: [], flags: [] },
    'Retour Passerelle': { _raccord: { ok: true, trace: {}, identite_controle: 'ok', source: 'fanzone' }, ...brut },
    'Panne simulée (banc)': null,
    'Appel calendrier1': { corps_calendrier: { p: filtres }, filtres_calendrier: filtres, contraintes_non_supportees: contraintes, tokens_in: 100, tokens_out: 20 },
    'Comprendre le calendrier (OpenAI)': { model: 'claude-haiku' }
  })[0].json;
}

// 3. Sortie (CC-2) : 0 ligne [Filtres ...] dans texte joueur + trace.filtres & trace.corps_calendrier présents
test('3. Sortie (CC-2) retire [Filtres ...] du texte joueur et les met dans trace.filtres', () => {
  const out = execSortieCC2({
    message: 'Y a-t-il des épreuves sur 9 trous dames en juin ?',
    filtres: { perimetre: 'club', lieu: 'Rhône', periode: 'mois:6', nb_trous: 9, reservees: 'F' },
    brut: { perimetre: 'club', lieu: { statut: 'ok', libelle: 'Rhône (69)' }, club: { statut: 'ok', total: 0, fenetre: { du: '2027-06-01', au: '2027-06-30' }, competitions: [] } },
    reponseGabarit: 'Pas de compétition dans le Rhône en juin.'
  });
  const txt = out.texte_valide.texte;
  assert.ok(!txt.includes('[Filtres exécutés'), 'Ne doit plus contenir [Filtres exécutés]');
  assert.ok(!txt.includes('[Filtres transmis'), 'Ne doit plus contenir [Filtres transmis]');
  assert.ok(!txt.includes('[Non filtré par le calendrier'), 'Ne doit plus contenir [Non filtré par le calendrier]');
  assert.ok(!txt.includes('[Note NILS :'), 'Aucune note parasite quand 0 défaut et 0 contrainte non filtrable');
  assert.equal(out.trace.filtres.transmis.nb_trous, 9);
  assert.equal(out.trace.filtres.transmis.reservees, 'F');
  assert.deepEqual(out.trace.corps_calendrier, { p: { perimetre: 'club', lieu: 'Rhône', periode: 'mois:6', nb_trous: 9, reservees: 'F' } });
});

// 4. « cet été » retombant sur 30_jours → note lisible avec dates réellement appliquées
test('4. "cet été" retombant sur 30_jours affiche la période appliquée dans [Note NILS : ...]', () => {
  const out = execSortieCC2({
    message: 'Trouve-moi des compétitions en greensome dans le Finistère cet été.',
    filtres: { perimetre: 'club', lieu: 'Finistère', periode: '30_jours', formes: ['greensome'] },
    brut: { perimetre: 'club', lieu: { statut: 'ok', libelle: 'Finistère (29)' }, club: { statut: 'ok', total: 0, fenetre: { du: '2026-12-06', au: '2027-01-05' }, competitions: [] } },
    reponseGabarit: 'Pas de greensome dans le Finistère.'
  });
  const txt = out.texte_valide.texte;
  assert.ok(txt.includes('[Note NILS : période appliquée par défaut : du 2026-12-06 au 2027-01-05 (fenêtre de 30 jours).]'), `Note inattendue: ${txt}`);
  assert.equal((txt.match(/\[Note NILS :/g) || []).length, 1, 'Une seule note NILS');
});

// 5. Portée club par défaut (non demandée) + contrainte non filtrable → une seule [Note NILS : ...]
test('5. Portée club par défaut + contrainte non filtrable = une seule [Note NILS : ...]', () => {
  const out = execSortieCC2({
    message: 'Quelles compétitions avec voiturettes autorisées en mai ?',
    filtres: { perimetre: 'club', periode: 'mois:5' },
    contraintes: ['autre_contrainte'],
    brut: { perimetre: 'club', club: { statut: 'ok', total: 1, fenetre: { du: '2027-05-01', au: '2027-05-31' }, competitions: [{ nom: 'Coupe' }] } },
    reponseGabarit: '1 compétition trouvée.'
  });
  const txt = out.texte_valide.texte;
  assert.ok(txt.includes('recherche limitée à ton club par défaut'));
  assert.ok(txt.includes('non filtré par le calendrier : autre contrainte spécifique'));
  assert.equal((txt.match(/\[Note NILS :/g) || []).length, 1, 'Doit regrouper dans une seule [Note NILS : ...]');
  assert.deepEqual(out.trace.filtres.filtres_non_appliques, ['autre_contrainte']);
});

// 6. NR-01 ("au club" explicite) : pas de note redondante sur portée club, mais note période 30 jours
test('6. NR-01 ("au club") : pas de note portée club redondante, période 30j signalée', () => {
  const out = execSortieCC2({
    message: 'Quelles sont les prochaines compétitions au club ?',
    filtres: { perimetre: 'club', periode: '30_jours' },
    brut: { perimetre: 'club', club: { statut: 'ok', total: 3, fenetre: { du: '2026-12-06', au: '2027-01-05' }, competitions: [{ nom: 'A' }, { nom: 'B' }, { nom: 'C' }] } },
    reponseGabarit: 'À ton club, 3 compétitions.'
  });
  const txt = out.texte_valide.texte;
  assert.ok(!txt.includes('recherche limitée à ton club par défaut'), 'Club déjà demandé explicitement');
  assert.ok(txt.includes('période appliquée par défaut : du 2026-12-06 au 2027-01-05 (fenêtre de 30 jours)'));
});

// 7. Syntaxe JS valide sur tous les nœuds patchés
test('7. Syntaxe JS valide sur Calendrier et RAC patchés', () => {
  new Function('$', '$input', cal.nodes.find(n => n.name === 'Sortie (CC-2)').parameters.jsCode);
  new Function('$', '$input', rac.nodes.find(n => n.name === 'Sortie').parameters.jsCode);
  assert.ok(rac.nodes.find(n => n.name === 'Sortie').parameters.jsCode.includes('corps_calendrier'));
});

console.log(`\nTOUS LES TESTS SPRINT 1 BIS COMPLEMENT PASSES : ${passed}/7`);
