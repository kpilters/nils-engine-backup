// NILS ENGINE — Tests hors ligne GO 2 MOA : Compatibilité Q17/Q18 sur le code RÉELLEMENT déployé du Conducteur RAC (4a2ff92c)
// Vérifie à la fois l'acceptation du contrat ET l'exploitation effective dans les décisions (Comprendre et sélectionner + v0.4 Aiguillage).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { patchNoeudsCompatJevQ17Q18, TARGET_NODES_V04 } from './compat_jev_q17_q18.mjs';

const racExportPath = process.argv[2];
if (!racExportPath) {
  console.error('Usage: node test_compat_jev_q17_q18.mjs <rac_4a2ff92c_export.json>');
  process.exit(1);
}

const rawOrig = JSON.parse(fs.readFileSync(racExportPath, 'utf8'));
const wfOrig = rawOrig.workflow || rawOrig;
assert.equal(wfOrig.activeVersionId, '4a2ff92c-4b26-47cb-bd2d-107c2ae9c76c', 'Export RAC doit correspondre à 4a2ff92c');

const { workflow: wfPatched, report } = patchNoeudsCompatJevQ17Q18(wfOrig);

// 1. Vérifier que SEULS les 4 nœuds v0.4 ont changé et que leur syntaxe JS est valide
const origByName = Object.fromEntries(wfOrig.nodes.map(n => [n.name, n]));
for (const n of wfPatched.nodes) {
  if (TARGET_NODES_V04.includes(n.name)) {
    assert.notEqual(n.parameters.jsCode, origByName[n.name].parameters.jsCode, `Nœud cible non modifié: ${n.name}`);
    assert.doesNotThrow(() => new Function('$input', '$', n.parameters.jsCode), `Syntaxe invalide: ${n.name}`);
  } else {
    assert.deepEqual(n, origByName[n.name], `Nœud hors périmètre modifié: ${n.name}`);
  }
}

const csCode = wfPatched.nodes.find(n => n.name === 'Comprendre et sélectionner').parameters.jsCode;
const aigCode = wfPatched.nodes.find(n => n.name === 'v0.4 Aiguillage').parameters.jsCode;
const csFn = new Function('$input', '$', csCode);
const aigFn = new Function('$input', '$', aigCode);

function execRacSelectionEtAiguillage({ message, historique = [], session = {}, appelsInit = [], qualification }) {
  const appel = {
    v: 1,
    chaine: ['banc'],
    message,
    historique,
    session,
    v04: {
      v: 2,
      drapeaux: {
        qualification: true,
        aiguillage_seul: true,
        selection_v04: true,
        comprehension_v04: true,
        redaction_v04: true,
        savoir_modele_v04: true,
        controle_contexte: true,
        mesures_latence_v04: true
      },
      qualification
    }
  };
  const baseOut = {
    message,
    historique,
    session,
    appels: appelsInit,
    ops_code: [],
    refuses: [],
    lecture_code: { L: {}, registre: 'bref', theme: null, demande_simple: false, secteur: null },
    t0: Date.now()
  };
  const $cs = (name) => {
    if (name === 'Appel du conducteur') return { first: () => ({ json: appel }) };
    throw new Error('Unexpected node lookup in cs: ' + name);
  };
  const csRes = csFn({ all: () => [{ json: baseOut }] }, $cs)[0].json;

  const $aig = (name) => {
    if (name === 'Appel du conducteur') return { first: () => ({ json: appel }) };
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: csRes }) };
    throw new Error('Unexpected node lookup in aig: ' + name);
  };
  const aigRes = aigFn({ all: () => [{ json: csRes }] }, $aig)[0].json;
  return { csRes, aig: aigRes.traces.v04.aiguillage };
}

// 2. Test C075 (relance elliptique, session.sujet=null comme dans RUN_001) avec jev_q18_alpha@1.14.0 -> acceptation + exploitation effective
const rC075 = execRacSelectionEtAiguillage({
  message: 'et en mai ?',
  historique: [{ tour_id: 1, message: 'Quels grands prix sont prévus en avril dans les Yvelines ?', reponse: 'Voici les GP...' }],
  session: { sujet: null },
  appelsInit: [],
  qualification: {
    contrat: 'jev_q18_alpha',
    version: '1.14.0',
    qualifie: true,
    ok: true,
    answers: {
      theme: { choice: 'competitions', confidence: 0.96 },
      fil: { choice: 'suite', confidence: 0.98 },
      besoin_calendrier: { noul: 0.88 },
      bascule: { choice: 'aucune', confidence: 0.95 },
      demande: { choice: 'factuelle_unique', confidence: 0.96 }
    }
  }
});
assert.equal(rC075.csRes.appels.length, 1, 'C075 doit ajouter calendrier via selectionnerJev');
assert.equal(rC075.csRes.appels[0].competence, 'calendrier');
assert.ok(rC075.csRes.appels[0].justification.startsWith('jev : jev_q18_alpha@1.14.0 (besoin_calendrier=0.88, suite)'), 'Justification dynamique Q18 attendue');
assert.ok(rC075.csRes.appels[0].parametres.message.includes('Contexte précédent du joueur'), 'Contexte précédent doit être propagé sur suite');
assert.equal(rC075.aig.qualification_consommee, true);
assert.equal(rC075.aig.qualification_motif, 'consommee');
assert.equal(rC075.aig.version_qualification, 'jev_q18_alpha@1.14.0');
assert.equal(rC075.aig.origine, 'code+qualification');
assert.equal(rC075.aig.domaine, 'calendrier');

// 3. Test E2E-2 (demande factuelle calendrier sans suite) avec jev_q18_alpha@1.14.0 -> ajout calendrier effectif
const rE2E2 = execRacSelectionEtAiguillage({
  message: "Mon chipping revient bien au practice, du coup donne-moi juste les tournois ouverts dans les Côtes-d'Armor en janvier.",
  appelsInit: [],
  qualification: {
    contrat: 'jev_q18_alpha',
    version: '1.14.0',
    qualifie: true,
    ok: true,
    answers: {
      theme: { choice: 'competitions', confidence: 0.99 },
      fil: { choice: 'nouveau', confidence: 0.98 },
      besoin_calendrier: { noul: 0.96 },
      bascule: { choice: 'aucune', confidence: 0.96 },
      demande: { choice: 'factuelle_unique', confidence: 0.99 }
    }
  }
});
assert.equal(rE2E2.csRes.appels.some(a => a.competence === 'calendrier'), true, 'E2E-2 doit sélectionner calendrier via JEV Q18');
assert.equal(rE2E2.aig.qualification_consommee, true);

// 4. Test P41-03 (hors-calendrier) avec jev_q18_alpha@1.14.0 -> contrat accepté MAIS calendrier NON ajouté
const rP4103 = execRacSelectionEtAiguillage({
  message: "En compétition, mon grand prix à payer c'est le chipping autour des greens : comment le rendre plus régulier ?",
  appelsInit: [],
  qualification: {
    contrat: 'jev_q18_alpha',
    version: '1.14.0',
    qualifie: true,
    ok: true,
    answers: {
      theme: { choice: 'jeu', confidence: 0.99 },
      fil: { choice: 'nouveau', confidence: 1.0 },
      besoin_calendrier: { noul: 0.02 },
      bascule: { choice: 'aucune', confidence: 1.0 },
      demande: { choice: 'conseil_ou_jugement', confidence: 1.0 }
    }
  }
});
assert.equal(rP4103.aig.qualification_consommee, true, 'Contrat Q18 accepté');
assert.equal(rP4103.csRes.appels.some(a => a.competence === 'calendrier'), false, 'Calendrier ne doit PAS être ajouté quand besoin_calendrier=0.02');

// 5. Compatibilité ascendante jev_q17_alpha@1.14.0 -> accepté et exploité
const rQ17 = execRacSelectionEtAiguillage({
  message: 'et en mai ?',
  historique: [{ tour_id: 1, message: 'GP avril Yvelines', reponse: '...' }],
  session: { sujet: null },
  appelsInit: [],
  qualification: {
    contrat: 'jev_q17_alpha',
    version: '1.14.0',
    qualifie: true,
    ok: true,
    answers: {
      theme: { choice: 'competitions', confidence: 0.95 },
      fil: { choice: 'suite', confidence: 0.95 },
      besoin_calendrier: { noul: 0.85 },
      bascule: { choice: 'aucune', confidence: 0.95 }
    }
  }
});
assert.equal(rQ17.aig.qualification_consommee, true);
assert.equal(rQ17.aig.version_qualification, 'jev_q17_alpha@1.14.0');
assert.ok(rQ17.csRes.appels[0].justification.startsWith('jev : jev_q17_alpha@1.14.0'));

// 6. Rejet fail-closed de tout contrat/version non autorisé
for (const [contrat, version] of [['jev_q19_alpha', '1.14.0'], ['jev_q18_alpha', '2.0.0'], ['jev_q18_alpha', '1.15.0']]) {
  const rBad = execRacSelectionEtAiguillage({
    message: 'et en mai ?',
    appelsInit: [],
    qualification: {
      contrat,
      version,
      qualifie: true,
      ok: true,
      answers: { theme: { choice: 'competitions', confidence: 0.99 }, fil: { choice: 'suite', confidence: 0.99 }, besoin_calendrier: { noul: 0.95 } }
    }
  });
  assert.equal(rBad.aig.qualification_consommee, false, `Rejet attendu pour ${contrat}@${version}`);
  assert.equal(rBad.aig.qualification_motif, 'version_non_acceptee');
  assert.equal(rBad.csRes.appels.some(a => a.competence === 'calendrier'), false, `Aucun ajout calendrier pour ${contrat}@${version}`);
}

console.log('REPORT_PATCH_V04:', JSON.stringify(report));
console.log('TEST_COMPAT_JEV_Q17_Q18_OK (6/6 groups passed on real deployed 4a2ff92c code)');
