// NILS ENGINE - QUALYS - BANC-QR. Coherence entre les campagnes, les definitions de cas et les intentions de reference (hors ligne, lecture seule).
// Usage : node tests/test_coherence_campagne.mjs
//   - CAMP-QR-01 et CAMP-QR-02 (publiques) : memes scenarios que cas_qr_publics.json, dans le meme ordre, messages identiques a l'octet ;
//     aucun attendu ni seuil dans les fichiers de campagne ; aucun hote ni URL (regle C4) ; estimation conforme au script ;
//   - CAMP-QR-02 : candidat v0.4.2-r, drapeaux@5, profil redaction = demo_selection + les trois drapeaux de l'etape 1 ;
//   - chaque controle cite une mesure, un operateur et un seuil connus ; chaque precondition citee existe ;
//   - intentions de reference (v2, QR-PREP) : un tour par message, enumeration du contrat, coherentes avec les seuils de longueur cites par les controles ;
//   - empreintes figees publiees dans LISEZMOI.md egales aux fichiers ;
//   - part reservee (si presente sur ce poste) : memes controles pour CAMP-QR-01R, CAMP-QR-02R, cas_qr_reserve.json et intentions_qr_reserve.json ;
//     aucun message reserve n'est affiche. Absente : NON EXECUTE (signale).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chargerIntentions, INTENTIONS } from '../noter_qr.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const DEPOT = path.resolve(RACINE, '..', '..');
const fCas = path.join(RACINE, 'cas_qr_publics.json');
const fCamp = path.join(DEPOT, 'preparation', 'K2', 'campagnes', 'CAMP-QR-01.json');
const fCamp2 = path.join(DEPOT, 'preparation', 'K2', 'campagnes', 'CAMP-QR-02.json');
const fInt = path.join(RACINE, 'references', 'intentions_qr_publiques.json');
const fLis = path.join(RACINE, 'LISEZMOI.md');
const RES = path.join(RACINE, 'reserve');
const fCasR = path.join(RES, 'cas_qr_reserve.json'), fCampR1 = path.join(RES, 'CAMP-QR-01R.json'), fCampR2 = path.join(RES, 'CAMP-QR-02R.json'), fIntR = path.join(RES, 'intentions_qr_reserve.json');
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const cas = lire(fCas), camp = lire(fCamp), camp2 = lire(fCamp2), int = lire(fInt);
let ok = 0, ko = 0; const nonExec = [];
function t(nom, f) { try { f(); ok++; console.log('OK   ' + nom); } catch (e) { ko++; console.log('KO   ' + nom + ' : ' + (e && e.message)); } }
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

const MESURES = ['corps_present', 'mots', 'mots_lexicaux', 'caracteres', 'paragraphes', 'phrases', 'questions', 'mots_avant_premiere_question', 'mots_premiere_question',
  'exercice_n', 'exercice_avant_question', 'exercice_sans_question_prealable', 'question_sens_erreur', 'sens_erreur_categories_max', 'levier_face_n', 'jargon_n',
  'conditionnels_si', 'majuscules_parasites', 'reprise_question_repondue', 'questions_repondues_closes', 'questions_repondues_non_closes_n'];
const OPS = ['au_plus', 'au_moins', 'egal', 'vrai', 'faux', 'contient_motif', 'motif_avant_lexique'];
const DRAPEAUX_REDACTION = ['controle_contexte', 'selection_v04', 'redaction_v04', 'savoir_modele_v04', 'mesures_latence_v04'];
// seuils de longueur qui imposent une intention de reference au tour qu'ils visent
const SEUIL_INTENTION = { mots_diagnostic_min: 'diagnostic', mots_diagnostic_max: 'diagnostic', mots_reposer_max: 'diagnostic', mots_avant_question_max: 'diagnostic',
  mots_conseil_min: 'conseil', mots_conseil_max: 'conseil', mots_clarification_min: 'clarification', mots_clarification_max: 'clarification' };

function sansBomNiCr(f) { const b = fs.readFileSync(f); assert.ok(!(b[0] === 0xEF && b[1] === 0xBB), 'BOM ' + path.basename(f)); assert.ok(!b.includes(0x0D), 'CR ' + path.basename(f)); }
function memesScenarios(cp, defs) {
  assert.deepEqual(cp.scenarios.map(s => s.id), defs.cas.map(c => c.id));
  for (const s of cp.scenarios) assert.deepEqual(s.messages, defs.cas.find(c => c.id === s.id).messages, s.id);
}
function campagneSansAttendu(cp) {
  assert.equal(cp.enveloppe, 'ENV-QUALYS'); assert.equal(cp.mode, 'scenarios');
  for (const s of cp.scenarios) { assert.deepEqual(Object.keys(s).sort(), ['famille', 'id', 'messages', 'prerequis']); assert.equal(s.prerequis.length, 0); }
  const tours = cp.scenarios.reduce((n, s) => n + s.messages.length, 0) * cp.passes.length;
  assert.deepEqual(cp.estimation_usd, [Math.round(tours * 0.011 * 1000) / 1000, Math.round(tours * 0.027 * 1000) / 1000]);
  assert.ok(cp.estimation_usd[1] <= cp.enveloppe_usd);
  assert.ok(cp.passes.every(p => Object.keys(cp.drapeaux_attendus_par_profil).includes(p.profil)));
  return tours;
}
function campagneV042r(cp) {
  assert.equal(cp.candidat_attendu, 'nils.conducteur@0.4.2-r-cand'); assert.equal(cp.drapeaux_version_attendue, 'nils.v04.drapeaux@5');
  assert.deepEqual(cp.drapeaux_attendus_par_profil.redaction, DRAPEAUX_REDACTION);
  assert.equal(cp.passes.filter(p => p.profil === 'redaction').length, 3);
}
function intentionsCoherentes(io, defs) {
  assert.deepEqual(io.cas.map(c => c.id), defs.cas.map(c => c.id));
  for (const c of defs.cas) {
    const ti = io.cas.find(x => x.id === c.id).tours;
    assert.deepEqual(ti.map(x => x.rang), c.messages.map((_, i) => i + 1), 'rangs ' + c.id);
    for (const x of ti) { assert.ok(INTENTIONS.includes(x.intention), 'intention ' + c.id); assert.ok(!(x.diagnostic_necessaire && x.information_suffit), 'exclusifs ' + c.id); }
    for (const k of c.controles || []) {
      const attendue = k.seuil && SEUIL_INTENTION[k.seuil];
      if (!attendue || typeof k.tour !== 'number') continue;
      assert.equal(ti[k.tour - 1].intention, attendue, 'intention ' + c.id + ' T' + k.tour + ' (' + k.id + ')');
      if (attendue === 'diagnostic') assert.equal(ti[k.tour - 1].information_suffit, false, 'information_suffit ' + c.id + ' T' + k.tour);
    }
    // un controle question_sens_erreur ou "au moins une question" sur un tour unique impose un diagnostic necessaire
    for (const k of c.controles || []) if (k.nature !== 'precondition' && typeof k.tour === 'number' && ((k.mesure === 'question_sens_erreur' && k.op === 'vrai') || (k.mesure === 'questions' && k.op === 'au_moins')))
      assert.equal(ti[k.tour - 1].diagnostic_necessaire, true, 'diagnostic_necessaire ' + c.id + ' T' + k.tour + ' (' + k.id + ')');
  }
}
function controlesConnus(defs, seuils, lexiques, ids) {
  for (const c of defs.cas) {
    const pre = new Set((c.controles || []).filter(x => x.nature === 'precondition').map(x => x.id));
    for (const k of c.controles || []) {
      assert.ok(!ids.has(k.id), 'doublon ' + k.id); ids.add(k.id);
      assert.ok(OPS.includes(k.op), 'op ' + k.id);
      if (!['contient_motif', 'motif_avant_lexique'].includes(k.op)) assert.ok(MESURES.includes(k.mesure), 'mesure ' + k.id);
      if (k.seuil) assert.ok(seuils[k.seuil], 'seuil ' + k.id);
      if (['au_plus', 'au_moins', 'egal'].includes(k.op)) assert.ok(k.valeur !== undefined || k.seuil, 'valeur ' + k.id);
      if (k.si) assert.ok(pre.has(k.si), 'precondition ' + k.id);
      if (k.lexique) assert.ok(lexiques[k.lexique], 'lexique ' + k.id);
      const n = c.messages.length;
      if (typeof k.tour === 'number') assert.ok(k.tour >= 1 && k.tour <= n, 'tour ' + k.id);
      if (k.tours) assert.ok(k.tours.every(r => r >= 1 && r <= n), 'tours ' + k.id);
    }
  }
}
// empreintes publiees dans LISEZMOI.md : lignes "`<fichier>` : `<sha256>`"
function empreintesPubliees() { const m = new Map(); for (const x of fs.readFileSync(fLis, 'utf8').matchAll(/`([A-Za-z0-9_.-]+\.(?:json|mjs))` : `([0-9a-f]{64})`/g)) m.set(x[1], x[2]); return m; }

t('fichiers en UTF-8 sans BOM, fins de ligne LF', () => { for (const f of [fCas, fCamp, fCamp2, fInt]) sansBomNiCr(f); });
t('CAMP-QR-01 et CAMP-QR-02 : memes scenarios, meme ordre, messages identiques', () => { memesScenarios(camp, cas); memesScenarios(camp2, cas); });
t('campagnes publiques : sans attendu, sans prerequis, sans identite ; enveloppe ENV-QUALYS ; estimation conforme au script', () => {
  assert.equal(campagneSansAttendu(camp), 128); assert.equal(campagneSansAttendu(camp2), 128);
});
t('CAMP-QR-02 : v0.4.2-r, drapeaux@5, profil redaction (3 passes) et temoin demo_selection', () => {
  campagneV042r(camp2); assert.deepEqual(camp2.drapeaux_attendus_par_profil.demo_selection, ['controle_contexte', 'selection_v04']);
});
t('aucun hote ni URL (C4)', () => { for (const f of [fCas, fCamp, fCamp2, fInt]) assert.ok(!/https?:\/\/|webhook\/|\.n8n\.|supabase/i.test(fs.readFileSync(f, 'utf8'))); });
t('controles : mesures, operateurs, seuils et preconditions connus ; identifiants uniques', () => {
  controlesConnus(cas, cas.seuils, cas.lexiques, new Set());
  for (const s of Object.values(cas.seuils)) assert.equal(s.statut, 'a_etalonner');
});
t('lexiques compilables', () => { for (const l of Object.values(cas.lexiques)) for (const m of l.motifs) new RegExp(m, 'g'); });
t('intentions publiques : un tour par message, enumeration du contrat, coherentes avec les seuils des controles ; plages = seuils du banc', () => {
  intentionsCoherentes(int, cas);
  const P = chargerIntentions([fInt]).plages;
  for (const k of ['diagnostic', 'clarification', 'conseil']) assert.deepEqual([P[k].min, P[k].max], [cas.seuils['mots_' + k + '_min'].valeur, cas.seuils['mots_' + k + '_max'].valeur], k);
});
t('empreintes figees publiees dans LISEZMOI.md (part publique) egales aux fichiers', () => {
  const E = empreintesPubliees();
  assert.equal(E.get('intentions_qr_publiques.json'), sha(fInt));
});

if (!fs.existsSync(fCasR)) nonExec.push('part reservee absente de ce poste');
else {
  const casR = lire(fCasR), r1 = lire(fCampR1), r2 = fs.existsSync(fCampR2) ? lire(fCampR2) : null, intR = fs.existsSync(fIntR) ? lire(fIntR) : null;
  t('reserve : fichiers presents, UTF-8 sans BOM ; CAMP-QR-02R et intentions LF', () => { assert.ok(r2, 'CAMP-QR-02R absente'); assert.ok(intR, 'intentions reservees absentes'); for (const f of [fCampR2, fIntR]) sansBomNiCr(f); });
  t('reserve : CAMP-QR-01R et CAMP-QR-02R ont les scenarios de cas_qr_reserve.json, messages identiques', () => { memesScenarios(r1, casR); memesScenarios(r2, casR); });
  t('reserve : CAMP-QR-02R sans attendu, estimation conforme (63 tours), v0.4.2-r, drapeaux@5, profil redaction', () => {
    assert.equal(campagneSansAttendu(r2), 63); campagneV042r(r2); assert.equal(r2.campagne, 'CAMP-QR-02R');
    assert.deepEqual(Object.keys(r2.drapeaux_attendus_par_profil), ['redaction']); assert.equal(r2.enveloppe_usd, r1.enveloppe_usd);
  });
  t('reserve : aucun hote ni URL (C4)', () => { for (const f of [fCasR, fCampR1, fCampR2, fIntR]) assert.ok(!/https?:\/\/|webhook\/|\.n8n\.|supabase/i.test(fs.readFileSync(f, 'utf8'))); });
  t('reserve : controles connus, identifiants disjoints de la part publique', () => {
    const ids = new Set(); controlesConnus(cas, cas.seuils, cas.lexiques, ids); controlesConnus(casR, cas.seuils, cas.lexiques, ids);
    for (const c of casR.cas) assert.ok(!cas.cas.some(x => x.id === c.id), 'scenario commun');
  });
  t('reserve : intentions coherentes ; chargement conjoint public + reserve sans conflit', () => {
    intentionsCoherentes(intR, casR);
    const I = chargerIntentions([fInt, fIntR]); assert.equal(I.parCas.size, cas.cas.length + casR.cas.length);
  });
  t('reserve : empreintes figees publiees dans LISEZMOI.md egales aux fichiers', () => {
    const E = empreintesPubliees();
    for (const [n, f] of [['cas_qr_reserve.json', fCasR], ['CAMP-QR-01R.json', fCampR1], ['CAMP-QR-02R.json', fCampR2], ['intentions_qr_reserve.json', fIntR]]) assert.equal(E.get(n), sha(f), n);
  });
}

console.log('');
console.log('Resultat : ' + ok + ' OK, ' + ko + ' KO' + (nonExec.length ? ' ; NON EXECUTE : ' + nonExec.join(' ; ') : ''));
process.exitCode = ko ? 1 : 0;
