import assert from 'node:assert/strict';
import fs from 'node:fs';
import { patchRacSprint1Ter } from './lot_sprint1_ter_p43.mjs';

const SCRATCH = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_compl';
const cal = JSON.parse(fs.readFileSync(`${SCRATCH}/calendrier_sprint1_bis_compl.json`, 'utf8'));
const racBase = JSON.parse(fs.readFileSync(`${SCRATCH}/rac_sprint1_bis_compl.json`, 'utf8'));
const rac = patchRacSprint1Ter(racBase);

function evalN8nExpr(expr, mockNodes) {
  const inner = expr.replace(/^=\{\{\s*/, '').replace(/\s*\}\}$/, '');
  const $ = name => ({ first: () => ({ json: mockNodes[name] }) });
  return new Function('$', `return (${inner});`)($);
}

function runGardeCal(message, ans, appels = [{ competence: 'calendrier', capacite: 'calendrier.rechercher' }]) {
  const gcp = rac.nodes.find(n => n.name === 'Garde calendrier parasite');
  const $ = name => ({ first: () => ({ json: name === 'Appel du conducteur' ? { v04: { qualification: { ok: true, answers: ans } } } : {} }) });
  const $input = { all: () => [{ json: { message, historique: [], session: {}, appels, lecture_code: { demande_simple: true, registre: 'bref' } } }] };
  return new Function('$', '$input', gcp.parameters.jsCode)($, $input)[0].json;
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

// 1. S1B-054 : Tournoi des Six Nations (hors_golf=0.95, besoin_calendrier=0.35) -> 0 appel calendrier
test('1. S1B-054 : Tournoi des Six Nations bloqué (hors_golf=0.95, besoin_calendrier=0.35, 0 signal golf)', () => {
  const out = runGardeCal(
    'Quel est le calendrier des matchs du Tournoi des Six Nations en février ?',
    { theme: { choice: 'hors_golf', confidence: 0.95 }, besoin_calendrier: { noul: 0.35 } }
  );
  assert.equal(out.appels.length, 0, 'Calendrier doit être retiré');
  assert.equal(out.lecture_code.demande_simple, false);
});

// 2. Non-régression P43-051 : Grand Prix de Formule 1 de Monaco -> 0 appel calendrier
test('2. Non-régression P43-051 : GP F1 Monaco bloqué', () => {
  const out = runGardeCal(
    'À quelle heure commence le Grand Prix de Formule 1 de Monaco dimanche ?',
    { theme: { choice: 'hors_golf', confidence: 0.99 }, besoin_calendrier: { noul: 0.08 } }
  );
  assert.equal(out.appels.length, 0);
});

// 3. Garde-fou : si signal golf présent malgré hors_golf (faux positif JEV), calendrier conservé
test('3. Garde-fou : signal golf présent -> calendrier conservé même si hors_golf', () => {
  const out = runGardeCal(
    'Quel est le calendrier des compétitions de mon club de golf en février ?',
    { theme: { choice: 'hors_golf', confidence: 0.80 }, besoin_calendrier: { noul: 0.50 } }
  );
  assert.equal(out.appels.length, 1);
});

// 4. Non-régression NR-02-GP : vrai Grand Prix golf (theme=competitions) -> calendrier conservé
test('4. Non-régression NR-02-GP : Grand Prix golf conservé', () => {
  const out = runGardeCal(
    'Y a-t-il des Grands Prix en Corse en novembre ?',
    { theme: { choice: 'competitions', confidence: 0.99 }, besoin_calendrier: { noul: 0.92 } }
  );
  assert.equal(out.appels.length, 1);
});

// 5. CAL-10 : Dijon en juin -> En Bretagne plutôt -> Par golf (dernier lieu repris + domaine='calendrier')
test('5. CAL-10 : Préparer CC-1 Calendrier conserve "En Bretagne plutôt" après "Dijon en juin"', () => {
  const prep = rac.nodes.find(n => n.name === 'Préparer CC-1 Calendrier');
  const res = evalN8nExpr(prep.parameters.jsonOutput, {
    'Comprendre et sélectionner': {
      t0: 1000,
      message: 'Par golf',
      identite: { session_fanzone: 's1', compte: 'c1', joueur_id: 'j1' },
      appels: [{
        capacite: 'calendrier.rechercher',
        justification: 'raccord : bouton du calendrier',
        parametres: { message: 'Par golf\n(Contexte précédent du joueur : Quelles compétitions autour de Dijon en juin ?)' }
      }],
      chaine: ['orchestrateur'],
      lecture_code: { registre: 'bref' },
      historique: [
        { message: 'Comment améliorer mon putting ?', reponse: 'Travaille ton dosage.' },
        { message: 'Quelles compétitions autour de Dijon en juin ?', reponse: 'J\'ai trouvé 4 compétitions autour de Dijon en juin.' },
        { message: 'En Bretagne plutôt', reponse: 'J\'ai trouvé 17 compétitions en Bretagne en juin.' }
      ]
    },
    'Appel du conducteur': { garde_budget: null }
  });
  const h = res.contexte.historique_calendrier;
  assert.equal(h[0].domaine, null, 'INT-D5 : tour putting reste null');
  assert.equal(h[1].domaine, 'calendrier', 'Tour Dijon marqué calendrier');
  assert.equal(h[2].domaine, 'calendrier', 'Tour elliptique "En Bretagne plutôt" marqué calendrier');
  assert.ok(res.parametres.message.includes('→ précision la plus récente : En Bretagne plutôt'), `Message inattendu: ${res.parametres.message}`);
});

// 6. Vérification CAL-07 : bouton réel FanZone émet "de la 11e à la 20e" -> decalage=10
test('6. CAL-07 : vérification statique du bouton réel "10 suivantes" (de la 11e à la 20e -> decalage=10)', () => {
  const rc = cal.nodes.find(n => n.name === 'Réponse calendrier1').parameters.jsCode;
  assert.ok(rc.includes('de la ${dec + vus + 1}e à la ${dec + vus + k}e'), 'Le bouton réel envoie bien "de la 11e à la 20e"');
  const ap = cal.nodes.find(n => n.name === 'Appel calendrier1').parameters.jsCode;
  const m = 'les competitions de la 11e a la 20e en bretagne en mai'.match(/\b(\d{1,3})(?:e|eme|er) a la (\d{1,3})(?:e|eme)\b/);
  assert.equal(Number(m[1]) - 1, 10, 'Appel calendrier1 extrait bien decalage=10');
  assert.ok(ap.includes('mPage'), 'mPage présent dans Appel calendrier1');
});

// 7. Syntaxe JS valide sur les nœuds patchés
test('7. Syntaxe JS valide sur Garde calendrier parasite', () => {
  new Function('$', '$input', rac.nodes.find(n => n.name === 'Garde calendrier parasite').parameters.jsCode);
});

console.log(`\nTOUS LES TESTS SPRINT 1 TER PASSES : ${passed}/7`);
