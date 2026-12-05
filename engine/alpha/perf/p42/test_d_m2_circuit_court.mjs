// NILS ENGINE — Tests hors ligne P4.2 / D-M2 (Règle commune circuit court + K3 composite)
import assert from 'node:assert/strict';
import { evaluerCircuitCourt, expurgerDonneesProtegeesK3 } from './d_m2_circuit_court.mjs';
import { buildChoisirLaVoieP42_DM2, buildEnrichirMnemoP42_DM2 } from './overlays_p42.mjs';

const calOk = [{ competence: 'calendrier', cc2: { statut: 'ok', texte_valide: { texte: '8 compétitions...' } } }];
const jevSimple = {
  ok: true,
  answers: {
    theme: { choice: 'competitions', confidence: 1.0, probabilities: { competitions: 1.0, jeu: 0 } },
    besoin_calendrier: { noul: 0.96 },
    bascule: { choice: 'aucune', probabilities: { aucune: 0.95, besoin: 0.05 } }
  }
};

// 1. Demande Calendrier simple mono-intention -> circuit court autorisé
assert.equal(
  evaluerCircuitCourt({ resultats: calOk, qualification: jevSimple, lecture_code: { demande_simple: true, L: {} } }).autorise,
  true
);

// 2. Sans JEV -> passage par la rédaction obligatoire
const sansJev = evaluerCircuitCourt({ resultats: calOk, qualification: null, lecture_code: { demande_simple: true, L: {} } });
assert.equal(sansJev.autorise, false);
assert.equal(sansJev.motif, 'sans_jev_redaction');

// 3. Composite P41-02 (competitions 0.58 + jeu 0.42) -> rédaction
const jevComposite = {
  ok: true,
  answers: {
    theme: { choice: 'competitions', confidence: 0.52, probabilities: { competitions: 0.58, jeu: 0.42 } },
    besoin_calendrier: { noul: 0.95 },
    bascule: { choice: 'aucune', probabilities: { aucune: 0.97, besoin: 0.01 } }
  }
};
assert.equal(
  evaluerCircuitCourt({ resultats: calOk, qualification: jevComposite, lecture_code: { demande_simple: true, L: { mental: true } } }).autorise,
  false
);

// 4. Signal hors portée dans L (ex. mental ou regles) même si JEV est confiant -> rédaction
assert.equal(
  evaluerCircuitCourt({ resultats: calOk, qualification: jevSimple, lecture_code: { demande_simple: true, L: { mental: true } } }).autorise,
  false
);

// 5. Bascule de besoin détectée (multi-intentions même fil) -> rédaction
const jevBascule = {
  ok: true,
  answers: {
    theme: { choice: 'competitions', confidence: 0.85, probabilities: { competitions: 0.88, jeu: 0.12 } },
    besoin_calendrier: { noul: 0.90 },
    bascule: { choice: 'besoin', probabilities: { aucune: 0.60, besoin: 0.35 } }
  }
};
assert.equal(
  evaluerCircuitCourt({ resultats: calOk, qualification: jevBascule, lecture_code: { demande_simple: true, L: {} } }).autorise,
  false
);

// 6. Protection K3 : suppression mailto, email et téléphone avant envoi au modèle en réponse composite
const brutCal = '• [Bluegreen le Croisic](https://bluegreen.fr/croisic) [✉️](mailto:as.golfducroisic@gmail.com?subject=Inscription) — tel 02 40 23 14 60 ou contact@club-golf.fr';
const propreCal = expurgerDonneesProtegeesK3(brutCal);
assert.equal(propreCal.includes('mailto:'), false);
assert.equal(propreCal.includes('@'), false);
assert.equal(propreCal.includes('02 40 23 14 60'), false);
assert.equal(propreCal.includes('Bluegreen le Croisic'), true);

// 7. Vérification syntaxique des nœuds générés pour D-M2
assert.doesNotThrow(() => new Function('$input', '$', buildEnrichirMnemoP42_DM2()));
const exprChoisir = buildChoisirLaVoieP42_DM2();
assert.equal(exprChoisir.startsWith('={{'), true);
assert.equal(exprChoisir.endsWith('}}'), true);

console.log('TEST_D_M2_CIRCUIT_COURT_OK (7/7 assertions groups passed)');
