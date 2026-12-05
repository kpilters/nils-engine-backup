// Tests hors ligne P5-2 — Pont ENGINE <-> MNEMO (ESM, Node v22.22.3)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('./mnemo_pont_v1.js');

const tests = [
  ['1. Drapeau mnemo_lecture_active=false (defaut) -> aucune requete', () => {
    const r = P.preparerLectureSynthese('pilote-9f520f78');
    assert.equal(r.actif, false);
    assert.equal(r.sql, null);
  }],
  ['2. Drapeau mnemo_lecture_active=true -> requete parametree + timeout <= 150ms', () => {
    const r = P.preparerLectureSynthese('pilote-9f520f78', { mnemo_lecture_active: true });
    assert.equal(r.actif, true);
    assert.equal(r.timeout_ms, 150);
    assert.deepEqual(r.params, ['pilote-9f520f78']);
  }],
  ['3. Lecture ready vs invalidated_pending_forgetting vs panne (non bloquant)', () => {
    const ok = P.interpreterLectureSynthese([{ r: { status: 'ready', contenu_naturel: 'Golfeur loisir du dimanche.', invalidation_seq: 2 } }]);
    assert.equal(ok.disponible, true);
    assert.equal(ok.contenu_naturel, 'Golfeur loisir du dimanche.');

    const inv = P.interpreterLectureSynthese([{ r: { status: 'invalidated_pending_forgetting', contenu_naturel: 'Ne doit jamais sortir', invalidation_seq: 3 } }]);
    assert.equal(inv.disponible, false);
    assert.equal(inv.contenu_naturel, null);

    const err = P.interpreterLectureSynthese(null);
    assert.equal(err.disponible, false);
    assert.equal(err.status, 'indisponible');
  }],
  ['4. Detection oubli deterministe (0 modif JEV) : positifs et negatifs', () => {
    assert.equal(P.detecterSignalOubli('Oublie que je joue avec ma soeur le dimanche.').detecte, true);
    assert.equal(P.detecterSignalOubli('Ne retiens pas mon score catastrophique d hier').detecte, true);
    assert.equal(P.detecterSignalOubli('Ne me parle plus de mon classement club').detecte, true);
    assert.equal(P.detecterSignalOubli('Quelles sont les prochaines competitions dans le 78 ?').detecte, false);
    assert.equal(P.detecterSignalOubli('Comment oublier un mauvais trou sur le parcours ?').detecte, false);
  }],
  ['5. Invalidation immediate + filtre fenetre masque_memoire=true', () => {
    const inv = P.preparerInvalidationOubli('pilote-9f520f78', { type: 'oubli', tour_id: 42, message_nettoye: 'Oublie ma soeur' });
    assert.equal(inv.ok, true);
    assert.equal(inv.params[2], 42);
    const hist = P.filtrerHistoriqueFenetre([
      { id: 1, message: 'msg normal', masque_memoire: false },
      { id: 2, message: 'msg oublie', masque_memoire: true },
      { id: 3, message: 'msg recent' }
    ]);
    assert.deepEqual(hist.map(x => x.id), [1, 3]);
  }]
];

let passed = 0;
for (const [name, fn] of tests) {
  fn();
  passed++;
  console.log('OK -', name);
}
console.log(`\nP5-2 pont MNEMO : ${passed}/${tests.length} verts`);
