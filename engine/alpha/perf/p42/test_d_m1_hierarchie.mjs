// NILS ENGINE — Tests hors ligne P4.2 / D-M1 (Hiérarchie sémantique + Parachute lexical secondaire + Clarification)
import assert from 'node:assert/strict';
import { filtrerAppelsHierarchieSemantique, detecterIncertitudeJev } from './d_m1_hierarchie_semantique.mjs';
import {
  buildHierarchieSemantiqueSnippetP42_DM1,
  buildEnrichirMnemoP42_DM1,
  buildGardeOubliDeltaP42_DM1
} from './overlays_p42.mjs';

const appelsCalEos = [
  { competence: 'calendrier', capacite: 'calendrier.prochaines_epreuves' },
  { competence: 'eos', capacite: 'eos.consulter' }
];

// 1. D-M1 : emploi figuré (« grand prix à payer ») -> JEV net jeu(0.99), besCal=0.02 -> calendrier lexical retiré, eos conservé
const jevFigure = {
  ok: true,
  answers: {
    theme: { choice: 'jeu', confidence: 0.99 },
    besoin_calendrier: { noul: 0.02 },
    demande: { choice: 'conseil_ou_jugement', confidence: 1.0 }
  }
};
const r1 = filtrerAppelsHierarchieSemantique({ appels: appelsCalEos, qualification: jevFigure });
assert.deepEqual(r1.appels.map(a => a.competence), ['eos']);
assert.equal(detecterIncertitudeJev(jevFigure), false);

// 2. E2E-2 : mention contextuelle (« chipping ») + demande factuelle unique compétitions -> eos lexical retiré, calendrier conservé
const jevFactCal = {
  ok: true,
  answers: {
    theme: { choice: 'competitions', confidence: 0.99 },
    besoin_calendrier: { noul: 0.96 },
    demande: { choice: 'factuelle_unique', confidence: 0.99 }
  }
};
const r2 = filtrerAppelsHierarchieSemantique({ appels: appelsCalEos, qualification: jevFactCal });
assert.deepEqual(r2.appels.map(a => a.competence), ['calendrier']);

// 3. Composite réel (P41-02 : competitions 0.58 + jeu 0.42, conf 0.52 < 0.75) -> JEV incertain -> filet lexical secondaire intact
const jevComposite = {
  ok: true,
  answers: {
    theme: { choice: 'competitions', confidence: 0.52 },
    besoin_calendrier: { noul: 0.95 },
    demande: { choice: 'multiples', confidence: 1.0 }
  }
};
const r3 = filtrerAppelsHierarchieSemantique({ appels: appelsCalEos, qualification: jevComposite });
assert.deepEqual(r3.appels.map(a => a.competence), ['calendrier', 'eos']);
// Niveau 2 (multiples nettes) : compréhension complexe mais claire, pas d'incertitude
assert.equal(detecterIncertitudeJev(jevComposite), false);

// 4. Sans JEV -> filet lexical secondaire intact
const r4 = filtrerAppelsHierarchieSemantique({ appels: appelsCalEos, qualification: null });
assert.deepEqual(r4.appels.map(a => a.competence), ['calendrier', 'eos']);
assert.equal(r4.filtre_motif, 'repli_lexical_sans_jev');

// 5. Demande ambiguë ou sans demande explicite -> parachute clarification (Niveau 3) activé
assert.equal(detecterIncertitudeJev({ ok: true, answers: { theme: { choice: 'jeu', confidence: 0.62 }, demande: { choice: 'conseil_ou_jugement', confidence: 0.80 } } }), true);
assert.equal(detecterIncertitudeJev({ ok: true, answers: { theme: { choice: 'jeu', confidence: 0.95 }, demande: { choice: 'conseil_ou_jugement', confidence: 0.60 } } }), true);
assert.equal(detecterIncertitudeJev({ ok: true, answers: { theme: { choice: 'jeu', confidence: 0.95 }, demande: { choice: 'sans_demande_explicite', confidence: 0.92 } } }), true);

// 6. Vérification syntaxique des 3 blocs générés pour D-M1 + redaction_complement
for (const [nm, src] of [
  ['Hiérarchie sémantique (D-M1)', buildHierarchieSemantiqueSnippetP42_DM1()],
  ['Enrichir MNÉMO (D-M1)', buildEnrichirMnemoP42_DM1()],
  ['Garde oubli delta (D-M1 + redaction_complement)', buildGardeOubliDeltaP42_DM1()]
]) {
  assert.doesNotThrow(() => new Function('$input', '$', 'a', 'sortie', src), `Syntaxe invalide pour ${nm}`);
}

console.log('TEST_D_M1_HIERARCHIE_OK (6/6 assertions groups passed)');
