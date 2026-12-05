// NILS ENGINE — Tests hors ligne P4.2 / D-M2 + JEV jev_q18_alpha (Règle courte circuit court + K3)
import assert from 'node:assert/strict';
import { CONTRAT_JEV_V2, QUESTION_JEV_DEMANDE, evaluerCircuitCourt, expurgerDonneesProtegeesK3 } from './d_m2_circuit_court.mjs';
import { buildChoisirLaVoieP42_DM2, buildEnrichirMnemoP42_DM2 } from './overlays_p42.mjs';

const calOk = [{ competence: 'calendrier', cc2: { statut: 'ok', texte_valide: { texte: '8 compétitions...' } } }];

const jevFactuelleUnique = {
  ok: true,
  contrat: CONTRAT_JEV_V2,
  answers: {
    theme: { choice: 'competitions', confidence: 0.99, probabilities: { competitions: 0.99, jeu: 0.01 } },
    demande: {
      choice: 'factuelle_unique',
      confidence: 0.95,
      probabilities: { aucune: 0, factuelle_unique: 0.95, conseil_ou_jugement: 0.03, multiples: 0.02 }
    },
    besoin_calendrier: { noul: 0.95 },
    bascule: { choice: 'aucune', probabilities: { aucune: 0.95, besoin: 0.03 } }
  }
};

// 1. Demande factuelle, unique, nette et couverte -> circuit court autorisé (sans dépendance à demande_simple lexical)
assert.equal(evaluerCircuitCourt({ resultats: calOk, qualification: jevFactuelleUnique }).autorise, true);

// 2. Sans JEV -> rédaction obligatoire
const sansJev = evaluerCircuitCourt({ resultats: calOk, qualification: null });
assert.equal(sansJev.autorise, false);
assert.equal(sansJev.motif, 'sans_jev_redaction');

// 3. Ancien contrat JEV (jev_q17_alpha, sans answers.demande) -> accepté sans erreur, bascule en rédaction
const ancienJev = {
  ok: true,
  contrat: 'jev_q17_alpha',
  answers: {
    theme: { choice: 'competitions', confidence: 1.0, probabilities: { competitions: 1.0 } },
    besoin_calendrier: { noul: 0.95 },
    bascule: { choice: 'aucune', probabilities: { aucune: 1.0 } }
  }
};
const resAncien = evaluerCircuitCourt({ resultats: calOk, qualification: ancienJev });
assert.equal(resAncien.autorise, false);
assert.equal(resAncien.motif, 'sans_answers_demande_redaction');

// 4. Jugement / recommandation sur compétitions (« laquelle me conviendrait le mieux ? ») -> rédaction
const jevJugement = {
  ...jevFactuelleUnique,
  answers: {
    ...jevFactuelleUnique.answers,
    demande: { choice: 'conseil_ou_jugement', confidence: 0.92, probabilities: { conseil_ou_jugement: 0.92, factuelle_unique: 0.08 } }
  }
};
assert.equal(evaluerCircuitCourt({ resultats: calOk, qualification: jevJugement }).autorise, false);

// 5. Intentions multiples dans un même thème -> rédaction
const jevMultiples = {
  ...jevFactuelleUnique,
  answers: {
    ...jevFactuelleUnique.answers,
    demande: { choice: 'multiples', confidence: 0.88, probabilities: { multiples: 0.88, factuelle_unique: 0.12 } }
  }
};
assert.equal(evaluerCircuitCourt({ resultats: calOk, qualification: jevMultiples }).autorise, false);

// 6. Doute (confiance demande < 0.75 ou classe concurrente >= 0.20) -> rédaction
const jevDoute = {
  ...jevFactuelleUnique,
  answers: {
    ...jevFactuelleUnique.answers,
    demande: { choice: 'factuelle_unique', confidence: 0.68, probabilities: { factuelle_unique: 0.72, multiples: 0.22, conseil_ou_jugement: 0.06 } }
  }
};
assert.equal(evaluerCircuitCourt({ resultats: calOk, qualification: jevDoute }).autorise, false);

// 7. Protection K3
const brutCal = '• [Bluegreen le Croisic](https://bluegreen.fr/croisic) [✉️](mailto:as.golfducroisic@gmail.com?subject=Inscription) — tel 02 40 23 14 60';
const propreCal = expurgerDonneesProtegeesK3(brutCal);
assert.equal(propreCal.includes('mailto:'), false);
assert.equal(propreCal.includes('@'), false);
assert.equal(propreCal.includes('02 40 23 14 60'), false);

// 8. Contrat JEV v2 valide et syntaxe des nœuds générés
assert.deepEqual(Object.keys(QUESTION_JEV_DEMANDE.criteria), ['aucune', 'factuelle_unique', 'conseil_ou_jugement', 'multiples']);
assert.doesNotThrow(() => new Function('$input', '$', buildEnrichirMnemoP42_DM2()));
const exprChoisir = buildChoisirLaVoieP42_DM2();
assert.equal(exprChoisir.startsWith('={{'), true);
assert.equal(exprChoisir.endsWith('}}'), true);

console.log('TEST_D_M2_JEV_Q18_OK (8/8 assertions groups passed)');
