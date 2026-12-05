#!/usr/bin/env node
// NILS FACTORY — QUALYS / BUILDER : test hors ligne Cycle 2 (selection + comprehension_v04 + continuite Calendrier K3-safe + garde K3/O-2)
// Execute les noeuds assembles du candidat RAC (base + Cycle 2) sur REAL, GOLD, CHALLENGE et cas negatifs.
// Aucun reseau, aucune base, aucun modele. N'affiche jamais le contenu de l'export gele.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..', '..', '..');
const CAND_PATH = path.join(ROOT, 'engine', 'conducteur', 'V04_2R_RAC', 'candidat', 'workflow_conducteur_v0_4_2r_rac_cand.json');

const cand = JSON.parse(fs.readFileSync(CAND_PATH, 'utf8'));
const byName = Object.fromEntries(cand.nodes.map(n => [n.name, n]));

function execNode(nom, inputJson, refs = {}) {
  const node = byName[nom];
  if (!node || !node.parameters || typeof node.parameters.jsCode !== 'string') {
    throw new Error('Noeud absent du candidat : ' + nom);
  }
  const items = [{ json: inputJson }];
  const $input = { first: () => items[0], last: () => items[items.length - 1], all: () => items };
  const $ = n => {
    if (!(n in refs)) throw new Error('Noeud non fourni dans refs : ' + n);
    const arr = Array.isArray(refs[n]) ? refs[n] : [refs[n]];
    return {
      first: (b, k) => ({ json: arr[k == null ? 0 : k] }),
      last: () => ({ json: arr[arr.length - 1] }),
      all: (b, r) => (r == null ? arr.map(j => ({ json: j })) : [{ json: arr[r] }])
    };
  };
  const fn = new Function('$input', '$', '$runIndex', node.parameters.jsCode);
  const out = fn($input, $, 0);
  return out[0].json;
}

const DRAPEAUX_CYCLE2 = {
  selection_v04: true,
  comprehension_v04: true,
  redaction_v04: true,
  savoir_modele_v04: true,
  mesures_latence_v04: true,
  controle_contexte: true
};

// Simule un tour complet de selection : (base) -> Comprendre et selectionner (Cycle 2 / Cycle 3 JEV)
function runSelectionTurn({ message, session = {}, historique = [], tour_id = 1, identite = null, drapeaux = DRAPEAUX_CYCLE2, qualification = null }) {
  const appel = {
    v: 1,
    session_id: 'qualys-cycle2-test',
    tour_id,
    chaine: ['alpha', 'qualys'],
    message,
    historique,
    date_ref: '2026-12-04',
    session,
    identite: identite || { compte: '11111111-2222-4333-8444-555555555555', data_autorisee: true, sceau: { joueur_id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee', est_moi: true } },
    v04: { v: 2, drapeaux, ...(qualification ? { qualification } : {}) }
  };
  const lireAppel = {
    valide: true,
    session_id: appel.session_id,
    tour_id,
    message,
    historique,
    session,
    identite: appel.identite,
    date_ref: appel.date_ref,
    t0: Date.now(),
    diagnostic: null
  };
  const refsBase = {
    'Appel du conducteur': appel,
    'Lire l\'appel': lireAppel,
    'Lire la requête': lireAppel,
    'Contexte': { historique, session, identite: appel.identite, message, tour_id, session_id: appel.session_id },
    'Lire le diagnostic': { diagnostic: null }
  };
  const baseOut = execNode('Comprendre et sélectionner (base)', lireAppel, refsBase);
  const selOut = execNode('Comprendre et sélectionner', baseOut, {
    'Appel du conducteur': appel,
    'Comprendre et sélectionner (base)': baseOut
  });
  // Mise a jour simulee de la session a partir de ops_code (comme Sortie)
  const nextSession = JSON.parse(JSON.stringify(session || {}));
  for (const op of (selOut.ops_code || [])) {
    if (op.op === 'fermer_sujet') {
      if (nextSession.sujet && nextSession.sujet.id === op.sujet_id) nextSession.sujet = null;
    } else if (op.op === 'sujet') {
      nextSession.sujet = { id: op.id, theme: op.theme, libelle: op.libelle };
      nextSession.dernier_sujet_id = op.id;
    }
  }
  return { baseOut, selOut, nextSession };
}

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (err) {
    results.push({ name, ok: false, error: err && err.message ? err.message : String(err) });
  }
}

const hasCal = out => (out.appels || []).some(a => a.competence === 'calendrier');
const getCal = out => (out.appels || []).find(a => a.competence === 'calendrier');

// 1. REAL : corpus_conv_01.json (historique_reponses=false + sentinelle K3 dans reponse pour verifier 0 fuite)
const REAL = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine', 'alpha', 'bancs', 'corpus_conv_01.json'), 'utf8'));
const K3_SENTINEL = 'https://secret-calendrier.test/inscrire contact@club-secret.test';

test('REAL corpus_conv_01 : tours 1, 2, 3, 6, 7 declenchent Calendrier en amont ; tour 5 ne declenche pas ; continuite K3-safe', () => {
  let session = {};
  const historique = [];
  const byTour = {};
  for (const t of REAL.tours) {
    const r = runSelectionTurn({ message: t.message, session, historique, tour_id: t.tour });
    byTour[t.tour] = r.selOut;
    session = r.nextSession;
    // Simule historique_reponses=false mais injecte aussi une sentinelle dans reponse sur tour 2/6 pour prouver que rien n'est lu de h.reponse
    historique.push({ tour_id: t.tour, message: t.message, reponse: t.tour === 2 || t.tour === 6 ? K3_SENTINEL : '' });
  }
  // Tour 1 : faute de frappe comeptitions
  assert.equal(hasCal(byTour[1]), true, 'Tour 1 (comeptitions) doit appeler Calendrier');
  // Tour 2 : double faute compeittions + gold
  assert.equal(hasCal(byTour[2]), true, 'Tour 2 (compeittions + gold) doit appeler Calendrier');
  // Tour 3 : relance elliptique horizon ("et di'ci la fin d'année ?")
  assert.equal(hasCal(byTour[3]), true, 'Tour 3 (et di\'ci la fin d\'annee ?) doit appeler Calendrier');
  const p3 = getCal(byTour[3]).parametres.message;
  assert.ok(p3.includes('isabella'), 'Tour 3 doit propager le contexte joueur precedent (isabella), recu: ' + p3);
  assert.ok(!p3.includes(K3_SENTINEL) && !p3.includes('secret-calendrier'), 'Tour 3 fuite K3 detectee');
  // Tour 5 : question pratique ("Comment puis-je m'inscrire ?") -> pas d'appel calendrier force
  assert.equal(hasCal(byTour[5]), false, 'Tour 5 ne doit pas forcer Calendrier');
  // Tour 6 : "ok reste il des competitions à faire dans le finistere ?"
  assert.equal(hasCal(byTour[6]), true, 'Tour 6 (reste il des competitions) doit appeler Calendrier');
  // Tour 7 : "Uniquement les dimanches."
  assert.equal(hasCal(byTour[7]), true, 'Tour 7 (Uniquement les dimanches.) doit appeler Calendrier');
  const p7 = getCal(byTour[7]).parametres.message;
  assert.ok(p7.toLowerCase().includes('finistere'), 'Tour 7 doit propager le contexte joueur precedent (finistere), recu: ' + p7);
  assert.ok(!p7.includes(K3_SENTINEL) && !p7.includes('secret-calendrier'), 'Tour 7 fuite K3 detectee');
});

// 2. GOLD : gold_01.json
const GOLD = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine', 'alpha', 'qualys', 'benches', 'gold_01.json'), 'utf8'));
for (const sc of GOLD.scenarios) {
  test(`GOLD ${sc.id} (${sc.description})`, () => {
    let session = {};
    const historique = [];
    for (let i = 0; i < sc.tours.length; i++) {
      const t = sc.tours[i];
      const r = runSelectionTurn({ message: t.message, session, historique, tour_id: i + 1 });
      if (t.competence_attendue === 'calendrier') {
        assert.equal(hasCal(r.selOut), true, `${sc.id} tour ${i + 1} doit appeler Calendrier`);
        if (t.continuite_attendue) {
          const pm = getCal(r.selOut).parametres.message;
          assert.ok(pm.includes('Contexte précédent du joueur :'), `${sc.id} tour ${i + 1} doit propager le contexte joueur precedent`);
          assert.ok(!pm.includes(K3_SENTINEL), 'Fuite K3');
        }
      } else {
        assert.equal(hasCal(r.selOut), false, `${sc.id} tour ${i + 1} ne doit PAS appeler Calendrier`);
      }
      session = r.nextSession;
      historique.push({ tour_id: i + 1, message: t.message, reponse: K3_SENTINEL });
    }
  });
}

// 3. CHALLENGE : challenge_01.json
const CHALLENGE = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine', 'alpha', 'qualys', 'benches', 'challenge_01.json'), 'utf8'));
for (const sc of CHALLENGE.scenarios) {
  test(`CHALLENGE ${sc.id} (${sc.description})`, () => {
    let session = {};
    const historique = [];
    for (let i = 0; i < sc.tours.length; i++) {
      const t = sc.tours[i];
      const r = runSelectionTurn({ message: t.message, session, historique, tour_id: i + 1 });
      if (t.competence_attendue === 'calendrier') {
        assert.equal(hasCal(r.selOut), true, `${sc.id} tour ${i + 1} doit appeler Calendrier`);
        if (t.continuite_attendue) {
          const pm = getCal(r.selOut).parametres.message;
          assert.ok(pm.includes('Contexte précédent du joueur :'), `${sc.id} tour ${i + 1} doit propager le contexte joueur precedent`);
          assert.ok(!pm.includes(K3_SENTINEL), 'Fuite K3');
        }
      } else {
        assert.equal(hasCal(r.selOut), false, `${sc.id} tour ${i + 1} ne doit PAS appeler Calendrier`);
      }
      session = r.nextSession;
      historique.push({ tour_id: i + 1, message: t.message, reponse: K3_SENTINEL });
    }
  });
}

// 4. Negatifs stricts : questions generales et resultats passes -> 0 faux positif Calendrier
const NEGATIFS = [
  'Comment gerer un putt en descente rapide ?',
  'Quels resultats dans les tournois en mai ?',
  'Comment preparer mes prochaines comeptitions ?',
  'Analyse mes dernieres compeittions',
  'J ai gagne deux tournois en mai',
  'Mes tournois passes dans le Finistere',
  'Les competitions me stressent au depart du 1',
  'Uniquement les dimanches.' // sans sujet calendrier actif
];
test('Negatifs stricts (questions generales, resultats passes, ellipse sans sujet) : 0 faux positif Calendrier', () => {
  for (const msg of NEGATIFS) {
    const r = runSelectionTurn({ message: msg, session: {}, historique: [] });
    assert.equal(hasCal(r.selOut), false, `Faux positif Calendrier sur : "${msg}"`);
  }
});

// 5. Verification K3 + O-2 sur le noeud assemble "Preparer la redaction" (avec comprehension_v04 actif)
test('Garde K3 et O-2 dans "Préparer la rédaction" avec comprehension_v04 actif : 0 fuite texte_valide / compte / fiche', () => {
  const compte = '11111111-2222-4333-8444-555555555555';
  const fiche = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
  const texteValide = 'Coupe de Test — Golf X — contact@club-secret.test — https://club-secret.test/inscrire';
  const appel = { v: 1, session_id: 's-k3', tour_id: 1, chaine: ['alpha'], message: 'Quelles prochaines competitions ?', identite: { compte, joueur_id: fiche, data_autorisee: true, sceau: { joueur_id: fiche, est_moi: true } }, v04: { v: 2, drapeaux: DRAPEAUX_CYCLE2 } };
  const baseSel = { valide: true, message: appel.message, appels: [], ops_code: [], lecture_code: { L: {} }, session: { faits: [], questions: [], decisions: [] }, identite: appel.identite };
  const carnetIn = {
    requete_anthropic: {
      system: 'System prompt',
      messages: [{ role: 'user', content: `Compte ${compte} fiche ${fiche}\nRÉSULTATS DES COMPÉTENCES DE CE TOUR :\n[calendrier.rechercher] statut : ok\ntexte validé du calendrier (informations à reprendre sans les changer) :\n${texteValide}\n\nRéponds uniquement avec l'outil « repondre ».` }],
      tools: [{ name: 'repondre', input_schema: { type: 'object', properties: { reponse: { type: 'string' } }, required: ['reponse'] } }]
    },
    dossier_txt: JSON.stringify({ resultats: [{ capacite: 'calendrier.rechercher', texte: texteValide }] }),
    passages_txt: '',
    passages_meta: []
  };
  const calRes = [{ competence: 'calendrier', capacite: 'calendrier.rechercher', cc2: { statut: 'ok', texte_valide: { texte: texteValide, choix: [] }, sources: [{ restitution_autorisee: true }] } }];
  const out = execNode('Préparer la rédaction', carnetIn, {
    'Appel du conducteur': appel,
    'Comprendre et sélectionner (base)': baseSel,
    'Comprendre et sélectionner': baseSel,
    'Appels (initial)': { resultats: calRes, memoire: null },
    'Appels (complément)': { resultats: [] },
    'Lecture mémoire (décision)': { memoire_actif: false },
    'Préparer la rédaction (base)': carnetIn,
    'Sceller l\'identité (lecture seule)': { fiche: { joueur_id: fiche } }
  });
  const sent = JSON.stringify(out.requete_anthropic);
  assert.ok(!sent.includes('contact@club-secret.test') && !sent.includes('https://club-secret.test'), 'Fuite K3 dans requete_anthropic');
  assert.ok(!sent.toLowerCase().includes(compte) && !sent.toLowerCase().includes(fiche), 'Fuite O-2 dans requete_anthropic');
});

// 6. Cycle 3 : consommation du signal JEV (jev_q17_alpha@1.14.0) sous drapeau qualification=true
const DRAPEAUX_CYCLE3_JEV = { ...DRAPEAUX_CYCLE2, qualification: true };

test('JEV Cycle 3 (1/3) : besoin_calendrier=0.93 -> declenche calendrier.rechercher + sujet calendrier + liste blanche aiguillage', () => {
  const qualif = {
    contrat: 'jev_q17_alpha',
    version: '1.14.0',
    qualifie: true,
    answers: {
      theme: { choice: 'competitions' },
      fil: { choice: 'nouveau' },
      besoin_calendrier: { noul: 0.93 },
      bascule: { noul: 0.05 }
    }
  };
  const r = runSelectionTurn({
    message: 'Je cherche où jouer en mai en Bretagne.',
    session: {},
    historique: [],
    drapeaux: DRAPEAUX_CYCLE3_JEV,
    qualification: qualif
  });
  assert.equal(hasCal(r.selOut), true, 'JEV besoin_calendrier=0.93 doit declencher calendrier.rechercher');
  assert.equal(getCal(r.selOut).capacite, 'calendrier.rechercher');
  assert.equal(r.selOut.lecture_code.theme, 'calendrier');
  assert.ok(r.selOut.sujet_id != null, 'sujet_id doit etre defini');
  assert.equal(r.nextSession.sujet && r.nextSession.sujet.theme, 'calendrier');

  // Verifie egalement que v0.4 Aiguillage accepte jev_q17_alpha@1.14.0
  const aiguillage = require(path.join(ROOT, 'engine', 'conducteur', 'V04_2R', 'src', 'aiguillage.js'));
  const tr = aiguillage.construireTrace(r.selOut, qualif, { drapeau_qualification: true });
  assert.equal(tr.qualification_consommee, true, 'aiguillage doit consommer jev_q17_alpha@1.14.0');
  assert.equal(tr.qualification_motif, 'consommee');
  assert.equal(tr.origine, 'code+qualification');
});

test('JEV Cycle 3 (2/3) : fil=suite + "Uniquement les dimanches." -> appel calendrier.rechercher avec contexte precedent K3-safe', () => {
  const qualif = {
    contrat: 'jev_q17_alpha',
    version: '1.14.0',
    qualifie: true,
    answers: {
      theme: { choice: 'competitions' },
      fil: { choice: 'suite' },
      besoin_calendrier: { noul: 0.62 },
      bascule: { noul: 0.02 }
    }
  };
  const r = runSelectionTurn({
    message: 'Uniquement les dimanches.',
    session: {},
    historique: [{ tour_id: 1, message: 'Où jouer dans le Finistère ?', reponse: K3_SENTINEL }],
    tour_id: 2,
    drapeaux: DRAPEAUX_CYCLE3_JEV,
    qualification: qualif
  });
  assert.equal(hasCal(r.selOut), true, 'JEV fil=suite + competitions doit declencher calendrier.rechercher');
  const pm = getCal(r.selOut).parametres.message;
  assert.ok(pm.includes('Uniquement les dimanches.'), 'Le message actuel doit etre present');
  assert.ok(pm.includes('Contexte précédent du joueur : Où jouer dans le Finistère ?'), 'Le contexte precedent joueur doit etre propage, recu: ' + pm);
  assert.ok(!pm.includes(K3_SENTINEL) && !pm.includes('secret-calendrier'), 'Fuite K3 detectee sur relance JEV');
  assert.equal(r.nextSession.sujet && r.nextSession.sujet.theme, 'calendrier');
});

test('JEV Cycle 3 (3/3) : besoin_calendrier=0.10 / theme=jeu -> aucun appel Calendrier', () => {
  const qualif = {
    contrat: 'jev_q17_alpha',
    version: '1.14.0',
    qualifie: true,
    answers: {
      theme: { choice: 'jeu' },
      fil: { choice: 'nouveau' },
      besoin_calendrier: { noul: 0.10 },
      bascule: { noul: 0.01 }
    }
  };
  const r = runSelectionTurn({
    message: 'Comment mieux sortir d un bunker mouille ?',
    session: {},
    historique: [],
    drapeaux: DRAPEAUX_CYCLE3_JEV,
    qualification: qualif
  });
  assert.equal(hasCal(r.selOut), false, 'JEV besoin_calendrier=0.10 / theme=jeu ne doit PAS appeler Calendrier');
});

const failed = results.filter(r => !r.ok);
console.log('=== QUALYS — Test hors ligne Cycle 2 (selection + comprehension_v04 + K3/O-2) ===');
for (const r of results) {
  console.log((r.ok ? '[OK] ' : '[KO] ') + r.name + (r.error ? ' — ' + r.error : ''));
}
console.log(`\nBilan : ${results.length - failed.length} / ${results.length} verts`);
process.exit(failed.length ? 1 : 0);
