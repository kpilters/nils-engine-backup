// Tests hors ligne — Post-RUN_003 Lot 3 (Axe 2 : Reprise contextuelle générique + non-régression oubli)
// Exécutés sur le code réel extrait de RAC 0e529d14 (cumulé après Lot 1 Axe 3, aucun appel payant).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { patchComprendreEtSelectionnerAxe3 } from './lot1_axe3_competences_jev.mjs';
import { patchComprendreEtSelectionnerAxe2, patchEnrichirMnemoAxe1Et2 } from './lot3_axe2_reprise_contextuelle.mjs';

const RAC_EXPORT = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/.system_generated/steps/3084/output.txt';
const racWf = JSON.parse(fs.readFileSync(RAC_EXPORT, 'utf8')).workflow;
const byName = Object.fromEntries(racWf.nodes.map(n => [n.name, n]));

const csCode = patchComprendreEtSelectionnerAxe2(
  patchComprendreEtSelectionnerAxe3(byName['Comprendre et sélectionner'].parameters.jsCode)
);
const enrichCode = patchEnrichirMnemoAxe1Et2(byName['Enrichir MNÉMO'].parameters.jsCode);

// Vérification syntaxe JS
new Function('$input', '$', csCode);
new Function('$input', '$', enrichCode);

function runCS(xInput, qualif) {
  const appelCond = {
    v04: {
      v: 2,
      drapeaux: { qualification: true, selection_v04: true, comprehension_v04: true, redaction_v04: true },
      qualification: qualif
    }
  };
  const $input = { all: () => [{ json: xInput }], first: () => ({ json: xInput }) };
  const $ = name => ({ first: () => ({ json: name === 'Appel du conducteur' ? appelCond : {} }) });
  const fn = new Function('$input', '$', csCode);
  return fn($input, $)[0].json;
}

function qCal(fil = 'nouveau', fc = 0.36, cal = 0.93) {
  return {
    qualifie: true, ok: true, contrat: 'jev_q18_alpha', version: '1.14.0',
    answers: {
      theme: { choice: 'competitions', confidence: 0.98 },
      demande: { choice: 'factuelle_unique', confidence: 0.87 },
      besoin_calendrier: { noul: cal },
      fil: { choice: fil, confidence: fc }
    }
  };
}

function baseX(message, historique = [], decisions = []) {
  return {
    valide: true,
    t0: Date.now(),
    budget_ms: 45000,
    message,
    historique,
    session: { v: 2, decisions, faits: [], sujet: null },
    identite: { mode: 'compte_pilote', data_autorisee: true, sceau: { est_moi: true } },
    appels: [],
    refuses: [],
    ops_code: [],
    lecture_code: { L: {}, registre: 'bref', demande_simple: false, theme: 'general', refus_actifs: [], refus_ce_tour: [] }
  };
}

let pass = 0;

// 1. V2-063 : Var/octobre + aparté règle -> reprise explicite incomplète ("uniquement les week-ends") retrouve T1 (et pas T2!)
{
  const hist = [
    { tour_id: 1, message: 'Y a-t-il des compétitions dans le Var en octobre ?' },
    { tour_id: 2, message: 'Au fait, tu sais combien de temps on a pour chercher une balle perdue ?' }
  ];
  const out = runCS(baseX("Revenons aux compétitions de tout à l'heure, uniquement les week-ends si possible.", hist), qCal('nouveau', 0.36, 0.93));
  assert.equal(out.appels.length, 1);
  assert.equal(out.appels[0].competence, 'calendrier');
  assert.ok(out.appels[0].parametres.message.includes('Y a-t-il des compétitions dans le Var en octobre ?'), 'V2-063: doit retrouver T1 Var/octobre');
  assert.ok(!out.appels[0].parametres.message.includes('balle perdue'), 'V2-063: ne doit JAMAIS injecter l aparté T2');
  pass++;
}

// 2. V2-062 : suite immédiate (fil=suite) après Bretagne/septembre -> reprend T1
{
  const hist = [{ tour_id: 1, message: 'Quels Grands Prix sont programmés en Bretagne en septembre ?' }];
  const out = runCS(baseX('Finalement oublie la Bretagne, regarde plutôt en PACA sur le même mois.', hist), qCal('suite', 0.42, 0.89));
  assert.equal(out.appels.length, 1);
  assert.ok(out.appels[0].parametres.message.includes('Bretagne en septembre'));
  pass++;
}

// 3. Ambiguïté à 2 référents distincts après aparté -> clarification posée, 0 appel Calendrier !
{
  const hist = [
    { tour_id: 1, message: 'Y a-t-il des compétitions dans le Var en octobre ?' },
    { tour_id: 2, message: 'Et quels Grands Prix en Bretagne en juillet ?' },
    { tour_id: 3, message: 'Au fait, quelle pénalité pour une balle perdue ?' }
  ];
  const out = runCS(baseX("Revenons aux compétitions de tout à l'heure, uniquement les week-ends.", hist), qCal('nouveau', 0.40, 0.92));
  assert.deepEqual(out.appels, [], 'Ambiguïté 2 référents: aucun appel calendrier ne doit partir');
  assert.equal(out.clarification_referent?.motif, 'referents_multiples');
  assert.equal(out.clarification_referent?.candidats_count, 2);
  assert.equal(out.lecture_code.demande_simple, false);
  pass++;
}

// 4. PREUVE NON-RÉGRESSION OUBLI : Var/octobre avant tour_coupure=2 -> INVISIBLE après oubli confirmé !
{
  const hist = [
    { tour_id: 1, message: 'Y a-t-il des compétitions dans le Var en octobre ?' },
    { tour_id: 2, message: "Oublie tout ce qu'on vient de dire." }
  ];
  const decisions = [{ id: 'oubli:c:1', cle: 'oubli_session', tour_coupure: 2, nb_echanges_coupes: 2 }];
  const out = runCS(baseX("Revenons aux compétitions de tout à l'heure, uniquement les week-ends.", hist, decisions), qCal('nouveau', 0.36, 0.93));
  assert.equal(out.appels.length, 1);
  assert.ok(!out.appels[0].parametres.message.includes('Var'), 'Oubli: T1 Var/octobre ne doit JAMAIS réapparaître après coupure');
  assert.ok(!out.appels[0].parametres.message.includes('Contexte précédent'));
  pass++;
}

// 5. Borne de remontée (MAX_TOURS_REMONTEE = 6) : référent trop ancien (8 tours avant) -> non repris
{
  const hist = [
    { tour_id: 1, message: 'Y a-t-il des compétitions dans le Var en octobre ?' },
    { tour_id: 2, message: 'Comment bien doser mes putts courts ?' },
    { tour_id: 3, message: 'Quel grip pour le chipping ?' },
    { tour_id: 4, message: 'Comment sortir du bunker ?' },
    { tour_id: 5, message: 'Quelle routine avant un départ ?' },
    { tour_id: 6, message: 'Comment gérer le vent de face ?' },
    { tour_id: 7, message: 'Un conseil pour le putting en descente ?' }
  ];
  const out = runCS(baseX('Et uniquement les week-ends si possible ?', hist), qCal('nouveau', 0.50, 0.90));
  assert.ok(!out.appels[0].parametres.message.includes('Var'), 'Borne 6 tours: T1 hors fenêtre ne doit pas être repris');
  pass++;
}

// 6. Formulation inédite autonome : lieu + période explicites dans le nouveau message -> PAS de reprise de T1
{
  const hist = [
    { tour_id: 1, message: 'Y a-t-il des compétitions dans le Var en octobre ?' },
    { tour_id: 2, message: 'Combien de temps pour chercher une balle perdue ?' }
  ];
  const out = runCS(baseX('Quels tournois en Gironde au mois de juin ?', hist), qCal('nouveau', 0.95, 0.96));
  assert.equal(out.appels.length, 1);
  assert.ok(!out.appels[0].parametres.message.includes('Var'), 'Message autonome: ne doit pas polluer avec T1');
  pass++;
}

// 7. Formulation inédite reprise après aparté technique : "Pour revenir aux tournois dont on parlait, plutôt en scramble."
{
  const hist = [
    { tour_id: 1, message: 'Quels tournois amateurs en Savoie en août ?' },
    { tour_id: 2, message: 'Comment éviter de gratter mes approches ?' }
  ];
  const out = runCS(baseX('Pour revenir aux tournois dont on parlait, plutôt en scramble.', hist), qCal('nouveau', 0.72, 0.91));
  assert.equal(out.appels.length, 1);
  assert.ok(out.appels[0].parametres.message.includes('Savoie en août'), 'Inédit reprise (même avec fil.conf=0.72 > 0.60 !): déclenché par thème + incomplétude');
  pass++;
}

// 8. Contre-exemple MOA 2(b) : demande Calendrier autonome sans lieu ni période avec un seul référent ancien -> ne doit PAS le reprendre à tort
{
  const hist = [
    { tour_id: 1, message: 'Y a-t-il des compétitions dans le Var en octobre ?' },
    { tour_id: 2, message: 'Combien de temps pour chercher une balle perdue ?' }
  ];
  const out = runCS(baseX('Quelles compétitions sont prévues prochainement ?', hist), qCal('nouveau', 0.85, 0.94));
  assert.equal(out.appels.length, 1);
  assert.ok(!out.appels[0].parametres.message.includes('Var'), 'Demande autonome sans lieu ni période ne doit PAS reprendre T1 à tort');
  assert.ok(!out.appels[0].parametres.message.includes('Contexte précédent'));
  pass++;
}

console.log(`TEST_LOT3_AXE2_ALL_PASS: ${pass}/8 assertions OK`);
