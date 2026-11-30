// NILS ENGINE - QUALYS - BANC-QR. Coherence entre la campagne publique et la definition des cas publics (hors ligne, lecture seule).
// Usage : node tests/test_coherence_campagne.mjs
//   - memes scenarios, dans le meme ordre, avec des messages identiques a l'octet ;
//   - aucun attendu ni seuil dans le fichier de campagne ; aucun hote ni URL dans les deux fichiers (regle C4) ;
//   - chaque controle cite une mesure, un operateur et un seuil connus ; chaque precondition citee existe.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const DEPOT = path.resolve(RACINE, '..', '..');
const fCas = path.join(RACINE, 'cas_qr_publics.json');
const fCamp = path.join(DEPOT, 'preparation', 'K2', 'campagnes', 'CAMP-QR-01.json');
const txtCas = fs.readFileSync(fCas, 'utf8'), txtCamp = fs.readFileSync(fCamp, 'utf8');
const cas = JSON.parse(txtCas), camp = JSON.parse(txtCamp);
let ok = 0, ko = 0;
function t(nom, f) { try { f(); ok++; console.log('OK   ' + nom); } catch (e) { ko++; console.log('KO   ' + nom + ' : ' + (e && e.message)); } }

const MESURES = ['corps_present', 'mots', 'mots_lexicaux', 'caracteres', 'paragraphes', 'phrases', 'questions', 'mots_avant_premiere_question', 'mots_premiere_question',
  'exercice_n', 'exercice_avant_question', 'exercice_sans_question_prealable', 'question_sens_erreur', 'sens_erreur_categories_max', 'levier_face_n', 'jargon_n',
  'conditionnels_si', 'majuscules_parasites', 'reprise_question_repondue', 'questions_repondues_closes', 'questions_repondues_non_closes_n'];
const OPS = ['au_plus', 'au_moins', 'egal', 'vrai', 'faux', 'contient_motif', 'motif_avant_lexique'];

t('fichiers en UTF-8 sans BOM, fins de ligne LF', () => {
  for (const f of [fCas, fCamp]) { const b = fs.readFileSync(f); assert.ok(!(b[0] === 0xEF && b[1] === 0xBB), 'BOM ' + f); assert.ok(!b.includes(0x0D), 'CR ' + f); }
});
t('memes scenarios, meme ordre, messages identiques', () => {
  assert.deepEqual(camp.scenarios.map(s => s.id), cas.cas.map(c => c.id));
  for (const s of camp.scenarios) assert.deepEqual(s.messages, cas.cas.find(c => c.id === s.id).messages, s.id);
});
t('campagne : sans attendu, sans prerequis, sans identite ; enveloppe ENV-QUALYS ; estimation conforme au script', () => {
  assert.equal(camp.enveloppe, 'ENV-QUALYS'); assert.equal(camp.mode, 'scenarios');
  for (const s of camp.scenarios) { assert.deepEqual(Object.keys(s).sort(), ['famille', 'id', 'messages', 'prerequis']); assert.equal(s.prerequis.length, 0); }
  const tours = camp.scenarios.reduce((n, s) => n + s.messages.length, 0) * camp.passes.length;
  assert.deepEqual(camp.estimation_usd, [Math.round(tours * 0.011 * 1000) / 1000, Math.round(tours * 0.027 * 1000) / 1000]);
  assert.ok(camp.estimation_usd[1] <= camp.enveloppe_usd);
  assert.ok(camp.passes.every(p => Object.keys(camp.drapeaux_attendus_par_profil).includes(p.profil)));
});
t('aucun hote ni URL (C4)', () => { for (const x of [txtCas, txtCamp]) assert.ok(!/https?:\/\/|webhook\/|\.n8n\.|supabase/i.test(x)); });
t('controles : mesures, operateurs, seuils et preconditions connus ; identifiants uniques', () => {
  const ids = new Set();
  for (const c of cas.cas) {
    const pre = new Set((c.controles || []).filter(x => x.nature === 'precondition').map(x => x.id));
    for (const k of c.controles || []) {
      assert.ok(!ids.has(k.id), 'doublon ' + k.id); ids.add(k.id);
      assert.ok(OPS.includes(k.op), 'op ' + k.id);
      if (!['contient_motif', 'motif_avant_lexique'].includes(k.op)) assert.ok(MESURES.includes(k.mesure), 'mesure ' + k.id);
      if (k.seuil) assert.ok(cas.seuils[k.seuil], 'seuil ' + k.id);
      if (['au_plus', 'au_moins', 'egal'].includes(k.op)) assert.ok(k.valeur !== undefined || k.seuil, 'valeur ' + k.id);
      if (k.si) assert.ok(pre.has(k.si), 'precondition ' + k.id);
      if (k.lexique) assert.ok(cas.lexiques[k.lexique], 'lexique ' + k.id);
      const n = c.messages.length;
      if (typeof k.tour === 'number') assert.ok(k.tour >= 1 && k.tour <= n, 'tour ' + k.id);
      if (k.tours) assert.ok(k.tours.every(r => r >= 1 && r <= n), 'tours ' + k.id);
    }
  }
  for (const s of Object.values(cas.seuils)) assert.equal(s.statut, 'a_etalonner');
});
t('lexiques compilables', () => { for (const l of Object.values(cas.lexiques)) for (const m of l.motifs) new RegExp(m, 'g'); });

console.log('');
console.log('Resultat : ' + ok + ' OK, ' + ko + ' KO');
process.exitCode = ko ? 1 : 0;
