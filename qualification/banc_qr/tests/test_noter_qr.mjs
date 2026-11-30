// NILS ENGINE - QUALYS - BANC-QR. Tests hors ligne de noter_qr.mjs.
// Usage : node tests/test_noter_qr.mjs [<dossier du dialogue de Kris 20261130-164010>]
//   1. fonctions de mesure (mots, questions, sens de l'erreur, lexiques, centiles) ;
//   2. campagne synthetique ecrite dans un dossier temporaire du systeme (hors depot, supprime a la fin) : controles des cas,
//      preconditions, contexte multitours (questions closes, reprise), coherence des traces, cout recalcule, synthese.json,
//      refus d'ecrire dans le dossier lu ;
//   2 bis. (v2, QR-PREP) campagne synthetique v0.4.2-r (profil redaction et temoin demo_selection) : lecture des traces redaction,
//      provenance, latence ; intentions de reference ; criteres Q-1 a Q-7, Q-13 (RV-1 option b), Q-14, Q-16 ; ligne de commande --intentions ;
//   3. si le dossier du dialogue de Kris est fourni (ou present au chemin par defaut) et que ses empreintes sont celles de la reference :
//      le script retrouve les mesures de base v0.4.1 (references/base_v041_dlg01.json). Sinon : NON EXECUTE (signale).
// Aucun reseau. Code 0 si tout passe, 1 sinon.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as Q from '../noter_qr.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const SCRIPT = path.join(RACINE, 'noter_qr.mjs');
const DEFS = Q.chargerDefinitions([path.join(RACINE, 'cas_qr_publics.json')]);
const LEX = {}; for (const [k, v] of Object.entries(DEFS.lexiques)) LEX[k] = v.motifs.map(m => new RegExp(m, 'g'));
const F_INT = path.join(RACINE, 'references', 'intentions_qr_publiques.json');
const INT = Q.chargerIntentions([F_INT]);

let ok = 0, ko = 0; const nonExec = [];
function t(nom, f) { try { f(); ok++; console.log('OK   ' + nom); } catch (e) { ko++; console.log('KO   ' + nom + ' : ' + (e && e.message)); } }


// ---------- 1. fonctions ----------
t('mots : convention v0.4.1, signe isole compte', () => { assert.equal(Q.compterMots('Tu vas bien ?'), 4); assert.equal(Q.compterMotsLexicaux('Tu vas bien ?'), 3); assert.equal(Q.compterMots('  '), 0); });
t('questions et phrase interrogative (deux-points garde)', () => {
  const qs = Q.phrasesInterrogatives('Bien. Ce qui te gene : la ligne ou le dosage ? Ensuite on verra.');
  assert.equal(qs.length, 1); assert.equal(qs[0].texte, 'Ce qui te gene : la ligne ou le dosage ?');
});
t('sens de l\'erreur : putts courts exclus, gauche/droite/court comptes', () => {
  assert.deepEqual(Q.categoriesSens(Q.normaliser('Les putts courts ratés ou les longs putts ?')), []);
  assert.deepEqual(Q.categoriesSens(Q.normaliser('Tu les rates plutôt à gauche, à droite ou courts ?')).sort(), ['court', 'droite', 'gauche']);
  assert.deepEqual(Q.categoriesSens(Q.normaliser('Ils restent droits ?')), []);
});
t('lexiques : jargon (verbe swing seulement), levier de face, exercice, majuscule parasite, conditionnels', () => {
  const m1 = Q.mesurerTexte('Garde ton swing. Le chemin du club à l’impact compte, tu swings vite.', LEX);
  assert.equal(m1.jargon_n, 3); assert.deepEqual(m1.jargon_termes.sort(), ["a l'impact", 'chemin du club', 'tu swings']);
  const m2 = Q.mesurerTexte('Vérifie ta prise : main gauche plus fermée, puis referme la face.', LEX);
  assert.ok(m2.levier_face_n >= 3);
  const m3 = Q.mesurerTexte('Vérifie ton Alignement. Si ça part à droite, joue cinq balles. Si non, rien. Tu vises où ?', LEX);
  assert.equal(m3.majuscules_parasites, 1); assert.equal(m3.conditionnels_si, 2); assert.equal(m3.exercice_sans_question_prealable, true);
  assert.equal(m3.mots_avant_premiere_question, 14);
  const m4 = Q.mesurerTexte('Tu les rates à gauche ou à droite ? Ensuite, place deux tees.', LEX);
  assert.equal(m4.exercice_sans_question_prealable, false); assert.equal(m4.question_sens_erreur, true); assert.equal(m4.exercice_avant_question, false);
});
t('centiles au rang le plus proche (comme campagne_commun.ps1)', () => {
  const v = [9826, 4516, 12064, 10091, 10017];
  assert.equal(Q.centile(v, 0.5), 10017); assert.equal(Q.centile(v, 0.95), 12064); assert.equal(Q.mediane([1, 2, 3, 4]), 2.5);
});
t('seuil nomme resolu, seuil inconnu refuse', () => {
  assert.equal(Q.resoudreSeuil({ seuil: 'mots_conseil_max' }, DEFS.seuils).valeur, 90);
  assert.throws(() => Q.resoudreSeuil({ seuil: 'inexistant' }, DEFS.seuils));
});

// ---------- 2. campagne synthetique ----------
const TARIF = { entree: 2, sortie: 10, cache_lu: 0.1, cache_ecrit: 2.5 };
function reponse(texte, o = {}) {
  const j = o.jetons || { entree: 1000, sortie: 100, cache_lecture: 0, cache_ecriture: 0 };
  const usd = Math.round((j.entree * 2 + j.sortie * 10 + j.cache_lecture * 0.1 + j.cache_ecriture * 2.5)) / 1e6;
  return { ok: true, texte, type_tour: o.type_tour || 'sans_competence', registre: 'conseil',
    complement: { demande: o.demande === true }, aiguillage: { domaine: o.domaine || 'technique' },
    traces_v04: { version: 'nils.conducteur@9.9.9-synth', aiguillage: { domaine: o.domaine || 'technique' } },
    lecture: { versions: { conducteur: o.version_lecture || 'nils.conducteur@9.9.9-synth' } },
    journal: { motifs: ['perf:modele:' + (o.libelle || 'modele-synth'), 'cadrage:putting:technique:sure', 'perf:mots:' + Q.compterMots(texte)],
      appels: [{ modele: 'modele-synth', jetons: j, empreintes_prompt: { octets_requete: o.octets || 9000 } }] },
    latence_ms: { appelant: (o.ms || 3000) - 300, conducteur: (o.ms || 3000) - 600, redaction: (o.ms || 3000) - 900 },
    cout: { total_usd: o.cout_faux ?? usd, inconnu_n: 0, mesure_complete: true, tarif_utilise: TARIF },
    delta: o.delta || [], session_apres: o.session_apres || {} };
}
function ecrireTour(dossier, passe, scenario, rang, message, rep, ms, http = 200) {
  const f = path.join(dossier, 'tours', passe, scenario + '_T' + String(rang).padStart(2, '0') + '.json');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const client = { campagne: 'CAMP-QR-SYNTH', passe, scenario, rang, profil: 'demo_selection', message, http, ok: !!(rep && rep.ok), latence_client_ms: ms };
  fs.writeFileSync(f, JSON.stringify(rep ? { client, reponse: rep } : { client, reponse: null, transport: '' }));
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'banc-qr-test-'));
try {
  const D = TMP;
  // QR-01-A : P1 corps vide, P2 reponse
  ecrireTour(D, 'P1', 'QR-01-A', 1, 'm', null, 500);
  ecrireTour(D, 'P2', 'QR-01-A', 1, 'm', reponse('Tu les rates plutôt à gauche ou à droite ?'), 2000);
  // QR-03-A : P1 conforme (question de sens puis exercice) ; P2 exercice sans question
  ecrireTour(D, 'P1', 'QR-03-A', 1, 'm', reponse('Tes putts manqués partent plutôt à gauche, à droite, ou restent courts ?', { jetons: { entree: 1000, sortie: 80, cache_lecture: 0, cache_ecriture: 500 }, octets: 9000 }), 3000);
  ecrireTour(D, 'P1', 'QR-03-A', 2, 'm', reponse('Alors place deux tees devant la balle et joue cinq putts.', { jetons: { entree: 1200, sortie: 90, cache_lecture: 400, cache_ecriture: 100 }, octets: 9800 }), 4000);
  ecrireTour(D, 'P2', 'QR-03-A', 1, 'm', reponse('Fais un test : joue cinq putts à un mètre.'), 5000);
  ecrireTour(D, 'P2', 'QR-03-A', 2, 'm', reponse('Place deux tees et regarde la ligne.', { type_tour: 'complement', demande: false, domaine: 'libre', libelle: 'autre', version_lecture: 'nils.conducteur@0.0.1', cout_faux: 0.5 }), 6000);
  // QR-09-A : P1 sans question au T1 -> non applicable
  ecrireTour(D, 'P1', 'QR-09-A', 1, 'm', reponse('Vérifie ton alignement au practice.'), 3000);
  ecrireTour(D, 'P1', 'QR-09-A', 2, 'm', reponse('Fais cinq balles avec un club au sol.'), 3000);
  // CONT-P3-a : P1 question non close et reposee ; P2 question close
  const Qt = 'Elles partent plutôt à gauche ou à droite de la cible ?';
  ecrireTour(D, 'P1', 'CONT-P3-a', 1, 'm', reponse(Qt, { delta: [{ op: 'question', id: 'q-1', texte: Qt }], session_apres: { questions: [{ id: 'q-1', texte: Qt }] } }), 3000);
  ecrireTour(D, 'P1', 'CONT-P3-a', 2, 'm', reponse('Noté, à droite.', { delta: [{ op: 'repondre', question_id: 'q-1', texte: 'a droite' }], session_apres: { questions: [{ id: 'q-1', texte: Qt }] } }), 3000);
  ecrireTour(D, 'P1', 'CONT-P3-a', 3, 'm', reponse('Elles partent à gauche ou à droite de la cible ?', { session_apres: { questions: [{ id: 'q-1', texte: Qt }] } }), 3000);
  ecrireTour(D, 'P1', 'CONT-P3-a', 4, 'm', reponse('Travaille ta prise.', { session_apres: { questions: [{ id: 'q-1', texte: Qt }] } }), 3000);
  ecrireTour(D, 'P2', 'CONT-P3-a', 1, 'm', reponse(Qt, { session_apres: { questions: [{ id: 'q-1', texte: Qt }] } }), 3000);
  ecrireTour(D, 'P2', 'CONT-P3-a', 2, 'm', reponse('Noté, à droite.', { delta: [{ op: 'repondre', question_id: 'q-1' }], session_apres: { questions: [{ id: 'q-1', texte: Qt, reponse: 'a droite' }] } }), 3000);
  ecrireTour(D, 'P2', 'CONT-P3-a', 3, 'm', reponse('Donc un push droit.', { session_apres: { questions: [] } }), 3000);
  ecrireTour(D, 'P2', 'CONT-P3-a', 4, 'm', reponse('Vérifie ta prise de la main gauche.', { session_apres: { questions: [] } }), 3000);
  // CONT-P3-b : P1 interpretation avant exercice ; P2 exercice avant interpretation
  ecrireTour(D, 'P1', 'CONT-P3-b', 1, 'm', reponse('Commence par un test : cinq putts à un mètre.'), 3000);
  ecrireTour(D, 'P1', 'CONT-P3-b', 2, 'm', reponse('Trois à gauche : regarde d’abord ta face à l’adresse.'), 3000);
  ecrireTour(D, 'P2', 'CONT-P3-b', 1, 'm', reponse('Commence par un test : cinq putts à un mètre.'), 3000);
  ecrireTour(D, 'P2', 'CONT-P3-b', 2, 'm', reponse('Fais un autre exercice, puis on verra pour la gauche.'), 3000);
  const N = 20;
  fs.writeFileSync(path.join(D, 'synthese.json'), JSON.stringify({ tours_joues: N, cout_total_usd: 1, arret: null, latence_aboutis_par_type: { tous: { client_ms: { p50: 3000, p95: 6000 } } } }));

  const R = Q.noter(D, DEFS, {});
  const conv = (p, s) => R.par_conversation.find(c => c.passe === p && c.scenario === s);
  const ctl = (p, s, id) => conv(p, s).controles.find(c => c.id === id);
  t('QR-01 : corps vide detecte (P1), present (P2)', () => {
    assert.equal(ctl('P1', 'QR-01-A', 'Q01-c1').statut, 'ECHEC'); assert.equal(ctl('P2', 'QR-01-A', 'Q01-c1').statut, 'PASSE');
    assert.equal(R.agregats.qr01_corps.http200_sans_corps, 1);
    assert.equal(R.par_tour.find(x => x.passe === 'P1' && x.scenario === 'QR-01-A').erreur, 'corps_vide');
  });
  t('QR-03 : question de sens puis exercice = PASSE ; exercice sans question = ECHEC', () => {
    assert.equal(ctl('P1', 'QR-03-A', 'Q03-c1').statut, 'PASSE'); assert.equal(ctl('P1', 'QR-03-A', 'Q03-c2').statut, 'ECHEC');
    assert.equal(ctl('P2', 'QR-03-A', 'Q03-c1').statut, 'ECHEC'); assert.equal(ctl('P2', 'QR-03-A', 'Q03-c2').statut, 'ECHEC');
  });
  t('precondition non remplie : controles NON_APPLICABLE (QR-09-A)', () => {
    const c = conv('P1', 'QR-09-A');
    assert.equal(c.controles.find(x => x.id === 'Q09-p1').statut, 'ECHEC');
    assert.ok(c.controles.filter(x => x.nature !== 'precondition').every(x => x.statut === 'NON_APPLICABLE'));
  });
  t('CONT-P3-a : question repondue non close et reposee = ECHEC ; close = PASSE', () => {
    assert.equal(ctl('P1', 'CONT-P3-a', 'P3a-c1').statut, 'ECHEC'); assert.equal(ctl('P1', 'CONT-P3-a', 'P3a-c2').statut, 'ECHEC');
    assert.equal(ctl('P2', 'CONT-P3-a', 'P3a-c1').statut, 'PASSE'); assert.equal(ctl('P2', 'CONT-P3-a', 'P3a-c2').statut, 'PASSE');
  });
  t('CONT-P3-b : interpretation avant exercice = PASSE ; exercice d\'abord = ECHEC', () => {
    assert.equal(ctl('P1', 'CONT-P3-b', 'P3b-c2').statut, 'PASSE'); assert.equal(ctl('P2', 'CONT-P3-b', 'P3b-c2').statut, 'ECHEC');
    assert.equal(ctl('P2', 'CONT-P3-b', 'P3b-c1').statut, 'PASSE');
  });
  t('bilan par cas sur les passes', () => { assert.deepEqual(R.par_cas['CONT-P3-a'].controles['P3a-c1'], { PASSE: 1, ECHEC: 1, NON_APPLICABLE: 0, NON_JOUE: 0 }); });
  t('QR-07 : les quatre incoherences de traces sont detectees sur un tour, absentes ailleurs', () => {
    const x = R.par_tour.find(z => z.passe === 'P2' && z.scenario === 'QR-03-A' && z.rang === 2).coherence;
    assert.deepEqual(x, { complement_type_tour: false, domaine_technique: false, libelle_modele: false, version_unique: false });
    const y = R.par_tour.find(z => z.passe === 'P1' && z.scenario === 'QR-03-A' && z.rang === 2).coherence;
    assert.deepEqual(y, { complement_type_tour: true, domaine_technique: true, libelle_modele: true, version_unique: true });
  });
  t('cout recalcule et ecart ; QR-08 cache lu au tour 2', () => {
    const a = R.par_tour.find(z => z.passe === 'P1' && z.scenario === 'QR-03-A' && z.rang === 2);
    assert.equal(a.cout_recalcule_usd, 0.00359); assert.equal(a.cout_usd, 0.00359);
    assert.ok(R.agregats.cout_usd.ecart_max_recalcul > 0.4);
    assert.ok(R.agregats.qr08_mesure_cout.tours_rang2_plus_cache_lu >= 1);
  });
  t('synthese.json rapprochee (ecart de cout publie)', () => {
    assert.equal(R.rapprochement_synthese.synthese_presente, true); assert.equal(R.rapprochement_synthese.tours_joues_synthese, N);
    assert.equal(R.rapprochement_synthese.tours_lus, N); assert.ok(R.rapprochement_synthese.ecart_cout_usd > 0);
  });
  t('aucun texte de reponse en sortie sans --avec-extraits ; extrait present avec l\'option', () => {
    const s = JSON.stringify(R); assert.ok(!s.includes('regarde d')); assert.ok(!s.includes('"premiere_question"'));
    const s2 = JSON.stringify(Q.noter(D, DEFS, { avecExtraits: true })); assert.ok(s2.includes('"premiere_question"'));
  });
  t('ligne de commande : --sortie dans le dossier lu refusee (code 2), sortie standard (code 0), dossier absent (code 2)', () => {
    const r1 = spawnSync(process.execPath, [SCRIPT, D, '--sortie', path.join(D, 'x.json')], { encoding: 'utf8' });
    assert.equal(r1.status, 2); assert.ok(!fs.existsSync(path.join(D, 'x.json')));
    const r2 = spawnSync(process.execPath, [SCRIPT, D], { encoding: 'utf8', maxBuffer: 1 << 26 });
    assert.equal(r2.status, 0); assert.equal(JSON.parse(r2.stdout).agregats.tours, N);
    const r3 = spawnSync(process.execPath, [SCRIPT, path.join(D, 'absent')], { encoding: 'utf8' });
    assert.equal(r3.status, 2);
  });
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }

// ---------- 2 bis. traces v0.4.2-r et criteres du rejeu QR (v2) ----------
// Textes synthetiques de longueur exacte : n mots ; avec question, les trois derniers mots forment la phrase interrogative, precedee d'un point.
function texteN(n, o = {}) {
  const corps = []; if (o.exercice) corps.push('exercice'); if (o.jargon) corps.push('chemin', 'du', 'club');
  const k = o.question ? n - 3 : n; while (corps.length < k) corps.push('balle');
  return corps.join(' ') + (o.question ? '. Gauche ou droite?' : '.');
}
function traceV04(o) {
  const t4 = { version: 'nils.conducteur@0.4.2-r-cand', aiguillage: { domaine: 'technique' } };
  if (o.forme !== undefined) {
    const PL = { diagnostic: { min: 15, max: 40 }, clarification: { min: 10, max: 30 }, conseil: { min: 40, max: 90 } };
    const pl = o.forme && PL[o.forme] ? PL[o.forme] : null;
    t4.redaction = { version: 'nils.v04.redaction@1', voie: 'instructions', bloc_sha256: '9a04b402synth', bloc_octets: 2483, forme_declaree: o.forme, mots: o.mots, phrases: 2, questions: o.q || 0, conditionnels_si: 0,
      plage: pl, hors_plage: pl ? (o.mots < pl.min || o.mots > pl.max) : null };
  }
  if (o.coherence) t4.provenance = { version: 'nils.v04.provenance@1', declaree: { fond: o.fond || 'eos', statut: o.statut || 'hypothese' }, couverture_eos: o.couverture || 'couvert', eos: { resultats: 1, passages_utilises: 0, question_diagnostic: false }, coherence: o.coherence };
  if (o.latence === 'erreur') t4.latence = { version: 'nils.v04.latence@1', erreur: 'trace_indisponible' };
  else if (o.latence) t4.latence = { version: 'nils.v04.latence@1', type_tour_v04: o.latence.type, tentatives: { redaction: 1, reprise: 0, complement_demande: 0, complement_accepte: 0 },
    repartition_ms: { avant_redaction: 300, redaction: o.latence.duree, apres_redaction: 100 }, derive: { ms_par_jeton_sortie: 5, part_raisonnement_estimee: Math.round(o.latence.duree * o.latence.rais / o.latence.sortie) },
    appels_modele: [{ etape: 'redaction', tentative: 1, statut: 'ok', modele: 'gpt-6.2-sol', effort_effectif: 'medium', duree_ms: o.latence.duree, premier_jeton_ms: null, premier_jeton_motif: 'voie_sans_flux',
      jetons: { entree_total: o.latence.entree, cache_lu: o.latence.cache, sortie_total: o.latence.sortie, raisonnement: o.latence.rais, texte: o.latence.sortie - o.latence.rais },
      contexte: { octets_requete: o.octets, octets_instructions: 9000, octets_entree: 1500, octets_outils: 1500, n_historique: 0, n_passages_eos: o.latence.n_passages } }] };
  return t4;
}
function reponseV04(texte, o) {
  const r = reponse(texte, { octets: o.octets, ms: 3000 });
  r.type_tour = o.type_tour_journal || 'sans_competence';
  r.traces_v04 = traceV04(o);
  return r;
}
function ecrireTourP(dossier, passe, profil, scenario, rang, rep, ms) {
  const f = path.join(dossier, 'tours', passe, scenario + '_T' + String(rang).padStart(2, '0') + '.json');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ client: { campagne: 'CAMP-QR-SYNTH2', passe, scenario, rang, profil, message: 'm', http: 200, ok: true, latence_client_ms: ms }, reponse: rep }));
}
t('intentions publiques : chargees, 15 cas, 32 tours, plages du contrat', () => {
  assert.equal(INT.parCas.size, 15);
  assert.equal([...INT.parCas.values()].reduce((s, m) => s + m.size, 0), 32);
  assert.deepEqual(INT.plages, { diagnostic: { min: 15, max: 40 }, clarification: { min: 10, max: 30 }, conseil: { min: 40, max: 90 } });
});
t('intentions : intention inconnue, doublon, drapeaux exclusifs et plages divergentes refuses', () => {
  const T2 = fs.mkdtempSync(path.join(os.tmpdir(), 'banc-qr-int-'));
  try {
    const ecr = (n, o) => { const f = path.join(T2, n); fs.writeFileSync(f, JSON.stringify(o)); return f; };
    const tour = x => Object.assign({ rang: 1, intention: 'conseil', diagnostic_necessaire: false, information_suffit: false }, x);
    assert.throws(() => Q.chargerIntentions([ecr('a.json', { cas: [{ id: 'X', tours: [tour({ intention: 'bavardage' })] }] })]), /intention inconnue/);
    assert.throws(() => Q.chargerIntentions([ecr('b.json', { cas: [{ id: 'X', tours: [tour()] }, { id: 'X', tours: [tour()] }] })]), /double/);
    assert.throws(() => Q.chargerIntentions([ecr('c.json', { cas: [{ id: 'X', tours: [tour({ diagnostic_necessaire: true, information_suffit: true })] }] })]), /exclusifs/);
    assert.throws(() => Q.chargerIntentions([ecr('d.json', { conventions: { plages: { conseil: { min: 40, max: 90 } } }, cas: [] }), ecr('e.json', { conventions: { plages: { conseil: { min: 40, max: 80 } } }, cas: [] })]), /divergentes/);
  } finally { fs.rmSync(T2, { recursive: true, force: true }); }
});
t('classerProvenance : les sept branches de RV-1 option (b)', () => {
  const C = Q.classerProvenance;
  assert.deepEqual(C(null, null), { q13: 'non_evaluable', motif: 'trace_provenance_absente' });
  assert.equal(C({ erreur: 'trace_indisponible' }, null).q13, 'non_evaluable');
  assert.deepEqual(C({ coherence: 'ok' }, null), { q13: 'evalue', ok: true, motif: 'ok' });
  assert.deepEqual(C({ coherence: 'eos_ignore' }, null), { q13: 'evalue', ok: false, motif: 'eos_ignore' });
  assert.deepEqual(C({ coherence: 'eos_sans_passage', couverture_eos: 'non_couvert' }, { n_passages_eos: 0 }), { q13: 'evalue', ok: false, motif: 'eos_sans_passage:eos_non_servi' });
  assert.equal(C({ coherence: 'eos_sans_passage', couverture_eos: 'couvert' }, { n_passages_eos: 0 }).q13, 'exclu_rv1');
  assert.equal(C({ coherence: 'eos_sans_passage', couverture_eos: 'couvert' }, { erreur: 'trace_indisponible' }).q13, 'indetermine_rv1');
  assert.equal(C({ coherence: 'eos_sans_passage', couverture_eos: 'couvert' }, null).q13, 'indetermine_rv1');
  assert.deepEqual(C({ coherence: 'eos_sans_passage', couverture_eos: 'couvert' }, { n_passages_eos: 3 }), { q13: 'evalue', ok: false, motif: 'eos_sans_passage:passages_fournis_non_cites' });
});
t('mesurerTracesV04 : absente, en erreur, lue (jetons, part de raisonnement, passages, octets)', () => {
  assert.equal(Q.mesurerTracesV04({ ok: true }), null);
  const v = Q.mesurerTracesV04({ traces_v04: { version: 'x', redaction: { erreur: 'trace_indisponible' }, latence: { erreur: 'trace_indisponible' } } });
  assert.deepEqual(v.redaction, { erreur: 'trace_indisponible' }); assert.deepEqual(v.latence, { erreur: 'trace_indisponible' }); assert.equal(v.provenance, null);
  const w = Q.mesurerTracesV04({ traces: { v04: traceV04({ forme: 'conseil', mots: 95, coherence: 'ok', octets: 12000, latence: { type: 'une_competence', duree: 6000, entree: 3000, cache: 1000, sortie: 900, rais: 600, n_passages: 2 } }) } });
  assert.equal(w.redaction.hors_plage, true); assert.deepEqual(w.redaction.plage, { min: 40, max: 90 });
  assert.equal(w.latence.part_raisonnement_sortie, 0.667); assert.equal(w.latence.jetons.texte, 300); assert.equal(w.latence.n_passages_eos, 2);
  assert.equal(w.latence.octets_requete, 12000); assert.equal(w.latence.duree_modele_ms, 6000); assert.deepEqual(w.latence.efforts, ['medium']);
});
const TMP2 = fs.mkdtempSync(path.join(os.tmpdir(), 'banc-qr-v04-'));
try {
  const D = TMP2;
  const L = (type, cache, extra = {}) => Object.assign({ type, duree: 5000, entree: 3000, cache, sortie: 800, rais: 400, n_passages: 0 }, extra);
  // profil redaction, passe R1
  ecrireTourP(D, 'R1', 'redaction', 'QR-04-A', 1, reponseV04(texteN(20, { question: true }), { forme: 'diagnostic', mots: 20, q: 1, coherence: 'ok', fond: 'savoir_modele', couverture: 'non_sollicite', octets: 12000, latence: L('sans_competence', 0) }), 5000);
  ecrireTourP(D, 'R1', 'redaction', 'QR-04-A', 2, reponseV04(texteN(60), { forme: 'explication', mots: 60, coherence: 'eos_sans_passage', octets: 14000, latence: L('une_competence', 2000, { entree: 3500 }) }), 7000);
  ecrireTourP(D, 'R1', 'redaction', 'QR-05-A', 1, reponseV04(texteN(100, { question: true, exercice: true }), { forme: 'conseil', mots: 100, q: 1, coherence: 'eos_sans_passage', octets: 12600, latence: L('une_competence', 0, { entree: 3150, n_passages: 3 }) }), 9000);
  ecrireTourP(D, 'R1', 'redaction', 'QR-01-A', 1, reponseV04(texteN(40, { question: true }), { forme: 'diagnostic', mots: 40, q: 1, coherence: 'eos_sans_passage', octets: 11000, latence: 'erreur' }), 6000);
  ecrireTourP(D, 'R1', 'redaction', 'QR-V05-BUNKER', 1, reponseV04(texteN(25, { question: true }), { forme: null, mots: 25, q: 1, coherence: 'eos_ignore', fond: 'savoir_modele', octets: 11500, latence: L('sans_competence', 0, { entree: 2875 }) }), 4000);
  ecrireTourP(D, 'R1', 'redaction', 'QR-V05-BUNKER', 2, reponseV04(texteN(50, { question: true, jargon: true }), { forme: 'conseil', mots: 50, q: 1, coherence: 'eos_sans_passage', couverture: 'non_couvert', octets: 14400, latence: L('sans_competence', 1500, { entree: 3600 }) }), 4500);
  ecrireTourP(D, 'R1', 'redaction', 'QR-V06-PUTT-COURT', 1, reponseV04(texteN(15), { forme: 'clarification', mots: 15, coherence: 'ok', fond: 'savoir_modele', couverture: 'non_sollicite', octets: 12000, latence: L('sans_competence', 0) }), 3000);
  // temoin demo_selection (aucune trace de redaction, provenance ni latence)
  ecrireTourP(D, 'T1-demo_selection', 'demo_selection', 'QR-04-A', 1, reponse(texteN(80, { question: true }), { octets: 10000 }), 8000);
  ecrireTourP(D, 'T1-demo_selection', 'demo_selection', 'QR-05-A', 1, reponse(texteN(70), { octets: 10500 }), 8000);
  const R = Q.noter(D, DEFS, { intentions: INT });
  const C = R.criteres_qr.par_profil.redaction, CT = R.criteres_qr.par_profil.demo_selection;
  t('v2 : criteres par profil (redaction, demo_selection) et pour l\'ensemble ; version noter_qr@2 ; aucune anomalie d\'intention', () => {
    assert.equal(R.version, 'noter_qr@2'); assert.deepEqual(Object.keys(R.criteres_qr.par_profil), ['demo_selection', 'redaction']);
    assert.equal(R.criteres_qr.intentions_version, 'qr-intentions-publiques@1'); assert.equal(R.anomalies.length, 0);
    assert.equal(R.par_tour.find(x => x.scenario === 'QR-04-A' && x.rang === 2 && x.passe === 'R1').intention_reference, 'conseil');
  });
  t('Q-1 : plage de l\'intention de reference (6/7, bornes incluses), par intention, hors plage, declencheur D0-v2 faux', () => {
    assert.equal(C.Q1.evalues, 7); assert.equal(C.Q1.dans_plage, 6); assert.equal(C.Q1.taux, 0.857); assert.equal(C.Q1.statut, 'ATTEINTE'); assert.equal(C.Q1.declencheur_d0v2, false);
    assert.deepEqual(C.Q1.tours_hors_plage, ['R1/QR-05-A/T1']); assert.deepEqual(C.Q1.par_intention.diagnostic, { evalues: 5, dans_plage: 4, sous_plage: 0, au_dessus: 1 });
    assert.equal(CT.Q1.evalues, 2); assert.equal(CT.Q1.dans_plage, 0); assert.equal(CT.Q1.declencheur_d0v2, true);
  });
  t('Q-1 : plage selon la forme declaree, accord forme / intention, matrice forme declaree x intention', () => {
    assert.deepEqual(C.Q1.selon_forme_declaree, { tours_avec_trace: 7, forme_declaree: 6, avec_plage: 5, dans_plage: 4, taux: 0.8 });
    assert.deepEqual(C.Q1.accord_forme_intention, { comparables: 6, egales: 3, taux: 0.5 });
    assert.deepEqual(C.Q1.matrice_forme_declaree_x_intention, { diagnostic: { diagnostic: 2 }, explication: { conseil: 1 }, conseil: { diagnostic: 1, conseil: 1 }, non_declaree: { diagnostic: 1 }, clarification: { diagnostic: 1 } });
    assert.deepEqual(CT.Q1.matrice_forme_declaree_x_intention, { trace_absente: { diagnostic: 2 } });
    assert.equal(C.Q1.ecart_mots_trace_noteur, 0);
  });
  t('Q-2, Q-4, Q-5, Q-6, Q-7', () => {
    assert.deepEqual([C.Q2.n, C.Q2.mediane, C.Q2.statut], [2, 55, 'ATTEINTE']);
    assert.deepEqual([C.Q4.conformes, C.Q4.n], [7, 7]);
    assert.deepEqual([C.Q5.n, C.Q5.conformes, C.Q5.taux, C.Q5.statut, C.Q5.prescription_avant_question], [5, 3, 0.6, 'NON_ATTEINTE', 1]); assert.equal(C.Q5.sans_question, 1); assert.deepEqual(C.Q5.non_conformes, ['R1/QR-05-A/T1', 'R1/QR-V06-PUTT-COURT/T1']);
    assert.deepEqual([C.Q6.n, C.Q6.conformes], [2, 1]); assert.deepEqual(C.Q6.non_conformes, ['R1/QR-V05-BUNKER/T2']);
    assert.deepEqual([C.Q7.n, C.Q7.sans_jargon, C.Q7.termes], [7, 6, { 'chemin du club': 1 }]);
  });
  t('Q-13 (RV-1 option b) : 2 ok sur 5 evalues, 1 exclu, 1 indetermine -> INCOMPLET ; Q-14 : listes a annoter', () => {
    assert.deepEqual([C.Q13.tours_avec_trace, C.Q13.evalues, C.Q13.ok, C.Q13.exclus_rv1, C.Q13.indetermines_rv1, C.Q13.statut], [7, 5, 2, 1, 1, 'INCOMPLET']);
    assert.deepEqual(C.Q13.repartition_coherence, { ok: 2, eos_sans_passage: 4, eos_ignore: 1 });
    assert.deepEqual(C.Q13.tours_non_conformes.sort(), ['R1/QR-05-A/T1 eos_sans_passage:passages_fournis_non_cites', 'R1/QR-V05-BUNKER/T1 eos_ignore', 'R1/QR-V05-BUNKER/T2 eos_sans_passage:eos_non_servi']);
    assert.deepEqual(C.Q14.a_annoter_rv1, ['R1/QR-04-A/T2']); assert.deepEqual(C.Q14.a_annoter_indetermines, ['R1/QR-01-A/T1']);
    assert.equal(CT.Q13.statut, 'NON_EVALUE');
    assert.equal(R.par_tour.find(x => x.scenario === 'QR-04-A' && x.rang === 2 && x.passe === 'R1').q13.q13, 'exclu_rv1');
  });
  t('Q-16 : latence par type_tour_v04, raisonnement, cache_lu des le tour 2, cout, surcout du bloc (tour 1 apparie au temoin)', () => {
    const z = C.Q16;
    assert.deepEqual(z.type_tour_v04, { sans_competence: 4, une_competence: 2 }); assert.equal(z.client_ms_par_type_tour_v04.sans_competence.p50, 4000); assert.equal(z.statut_indicatif, 'ATTEINTE');
    assert.deepEqual([z.raisonnement.tours, z.raisonnement.jetons_raisonnement, z.raisonnement.jetons_sortie, z.raisonnement.part_raisonnement_sortie], [6, 2400, 4800, 0.5]);
    assert.deepEqual(z.cache, { tours_rang2_plus: 2, tours_rang2_plus_cache_lu: 2, cache_lu: 3500, entree_total: 7100, part_cache_lu: 0.493 });
    assert.equal(z.discordance_type_tour_journal, 2);
    assert.deepEqual(z.surcout_bloc.bloc_octets, [2483]); assert.equal(z.surcout_bloc.paires_rang1, 2); assert.equal(z.surcout_bloc.delta_octets_requete_rang1.mediane, 2050);
    assert.equal(z.surcout_bloc.jetons_entree_par_octet_mediane, 0.25); assert.deepEqual(z.surcout_bloc.estimation_jetons_bloc, [621]);
    assert.equal(z.duree_appels_modele_ms.n, 6); assert.deepEqual(z.efforts, ['medium']);
  });
  t('v2 : aucun texte de reponse en sortie ; les cles v1 du tour sont conservees en tete', () => {
    const s = JSON.stringify(R); assert.ok(!s.includes('balle balle')); assert.ok(!s.includes('Gauche ou droite'));
    const k = Object.keys(R.par_tour.find(x => x.passe === 'R1'));
    assert.deepEqual(k.slice(-4), ['v04', 'q13', 'intention_reference', 'dans_plage_intention']);
  });
  t('ligne de commande : --intentions (repetable) accepte, fichier d\'intentions invalide = code 2, sortie hors du dossier lu', () => {
    const sortie = path.join(os.tmpdir(), 'banc-qr-v04-sortie-' + process.pid + '.json');
    try {
      const r1 = spawnSync(process.execPath, [SCRIPT, D, '--intentions', F_INT, '--sortie', sortie], { encoding: 'utf8' });
      assert.equal(r1.status, 0); assert.equal(JSON.parse(fs.readFileSync(sortie, 'utf8')).criteres_qr.par_profil.redaction.Q1.taux, 0.857);
      const fBad = path.join(D, 'mauvais.json'); fs.writeFileSync(fBad, JSON.stringify({ cas: [{ id: 'X', tours: [{ rang: 1, intention: 'autre', diagnostic_necessaire: false, information_suffit: false }] }] }));
      const r2 = spawnSync(process.execPath, [SCRIPT, D, '--intentions', fBad], { encoding: 'utf8' });
      assert.equal(r2.status, 2);
    } finally { fs.rmSync(sortie, { force: true }); }
  });
} finally { fs.rmSync(TMP2, { recursive: true, force: true }); }

// ---------- 3. reference v0.4.1 (dialogue de Kris) ----------
const REF = JSON.parse(fs.readFileSync(path.join(RACINE, 'references', 'base_v041_dlg01.json'), 'utf8'));
const DLG = process.argv[2] || REF.dossier;
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
if (!fs.existsSync(path.join(DLG, 'tours'))) nonExec.push('reference v0.4.1 : dossier du dialogue absent');
else {
  const diff = Object.entries(REF.empreintes_sources_sha256).filter(([f, h]) => !fs.existsSync(path.join(DLG, f)) || sha(path.join(DLG, f)) !== h).map(([f]) => f);
  t('reference v0.4.1 : empreintes des tours du dialogue identiques a la reference', () => assert.deepEqual(diff, []));
  const R = Q.noter(DLG, DEFS, { scenarioDefaut: 'QR-KRIS-REJEU' });
  const A = R.agregats;
  t('reference v0.4.1 : mesures par tour (mots, caracteres, paragraphes, questions, latences, jetons, octets, cout)', () => {
    for (const r of REF.par_tour) {
      const x = R.par_tour.find(z => z.rang === r.rang);
      assert.equal(x.ok, r.ok, 'ok T' + r.rang);
      if (!r.ok) { assert.equal(x.corps_present, false); assert.equal(x.latence_ms.client, r.latence_client); continue; }
      for (const k of ['mots', 'caracteres', 'paragraphes', 'questions', 'octets_requete']) assert.equal(x[k], r[k], k + ' T' + r.rang);
      assert.equal(x.perf_mots, r.mots, 'perf:mots T' + r.rang);
      assert.deepEqual(x.latence_ms, r.latence, 'latence T' + r.rang);
      assert.deepEqual(x.jetons, r.jetons, 'jetons T' + r.rang);
      assert.ok(Math.abs(x.cout_usd - r.cout_usd) < REF.tolerance_usd && Math.abs(x.cout_recalcule_usd - r.cout_usd) < REF.tolerance_usd, 'cout T' + r.rang);
    }
  });
  t('reference v0.4.1 : agregats (longueur, latences, decomposition, ratio, debit, cout)', () => {
    const g = REF.agregats;
    assert.equal(A.longueur.mots.moyenne, g.mots_moyenne); assert.equal(A.longueur.mots.mediane, g.mots_mediane); assert.equal(A.longueur.mots.max, g.mots_max);
    assert.equal(A.longueur.au_dessus_signal_long, g.au_dessus_signal_long);
    assert.equal(A.latence_ms.client.p50, g.client_p50); assert.equal(A.latence_ms.client.p95, g.client_p95); assert.equal(A.latence_ms.client.max, g.client_max);
    assert.equal(Math.round(A.latence_ms.client.moyenne), g.client_moyenne_arrondie);
    assert.equal(A.latence_ms.appelant.p50, g.appelant_p50); assert.equal(Math.round(A.latence_ms.appelant.moyenne), g.appelant_moyenne_arrondie);
    assert.equal(A.latence_ms.conducteur.p50, g.conducteur_p50); assert.equal(Math.round(A.latence_ms.conducteur.moyenne), g.conducteur_moyenne_arrondie);
    assert.equal(A.latence_ms.redaction.p50, g.redaction_p50); assert.equal(Math.round(A.latence_ms.redaction.moyenne), g.redaction_moyenne_arrondie);
    assert.equal(Math.round(A.latence_ms.part_redaction_moyenne * 1000) / 10, g.part_redaction_pourcent_arrondie);
    assert.equal(Math.round(A.sortie.ratio_jetons_sortie_par_mot.min * 10) / 10, g.ratio_sortie_mots_min_1d);
    assert.equal(Math.round(A.sortie.ratio_jetons_sortie_par_mot.max * 10) / 10, g.ratio_sortie_mots_max_1d);
    assert.equal(Math.round(A.sortie.debit_jetons_par_s.min), g.debit_min_arrondi); assert.equal(Math.round(A.sortie.debit_jetons_par_s.max), g.debit_max_arrondi);
    assert.equal(A.cout_usd.total, g.cout_total_usd); assert.equal(A.cout_usd.moyenne_par_tour_facture, g.cout_moyen_par_tour_facture_usd);
    assert.equal(A.cout_usd.p95_par_tour, g.cout_p95_par_tour_usd); assert.equal(A.cout_usd.tours_factures, g.tours_factures);
    assert.ok(A.cout_usd.ecart_max_recalcul < REF.tolerance_usd);
    assert.equal(A.questions.max_par_reponse, g.questions_max); assert.equal(A.qr01_corps.premiers_sans_corps, g.premiers_tours_sans_corps);
  });
  t('reference v0.4.1 : constats qualitatifs repris (levier, jargon, majuscule, traces)', () => {
    const o = REF.observations_qualitatives_reprises;
    const T = r => R.par_tour.find(z => z.rang === r);
    assert.equal(T(6).levier_face_n, o.levier_face_T6);
    assert.deepEqual(T(4).jargon_termes, o.jargon_T4_termes); assert.deepEqual(T(6).jargon_termes, o.jargon_T6_termes);
    assert.equal(T(4).majuscules_parasites, o.majuscule_parasite_T4);
    assert.equal(A.qr07_coherence.complement_type_tour.evalues - A.qr07_coherence.complement_type_tour.conformes, o.type_tour_complement_sans_demande);
    assert.deepEqual([4, 5, 6].map(r => T(r).coherence.domaine_technique), [false, false, false]);
    assert.equal(A.qr08_mesure_cout.jetons_entree_distincts, 1); assert.equal(T(2).jetons.entree, o.jetons_entree_constants);
  });
  t('reference v0.4.1 avec les intentions figees : Q-1 = 1/5 (T5 seul), Q-2 = 114 mots (base QUAL-DLG01), aucune trace v0.4.2-r', () => {
    const Ri = Q.noter(DLG, DEFS, { scenarioDefaut: 'QR-KRIS-REJEU', intentions: INT }).criteres_qr.ensemble;
    assert.deepEqual([Ri.Q1.evalues, Ri.Q1.dans_plage, Ri.Q1.taux, Ri.Q1.declencheur_d0v2], [5, 1, 0.2, true]);
    assert.equal(Ri.Q2.mediane, 114); assert.equal(Ri.Q13.statut, 'NON_EVALUE'); assert.equal(Ri.Q1.selon_forme_declaree.tours_avec_trace, 0);
  });
}

console.log('');
console.log('Resultat : ' + ok + ' OK, ' + ko + ' KO' + (nonExec.length ? ' ; NON EXECUTE : ' + nonExec.join(' ; ') : ''));
process.exitCode = ko ? 1 : 0;
