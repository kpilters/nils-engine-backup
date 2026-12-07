import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  patchCalendrierL4,
  patchRacL4,
  chiffrerCheminsL4,
  TIMEOUT_ROUTE_MS,
} from './greffe_l4_calendrier.mjs';

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'engine', 'alpha', 'backups', 'sprint1_ref_2026-12-06');

const calRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '03_calendrier_YruyAHdECJrL0ir5.json'), 'utf8'));
const racRef = JSON.parse(fs.readFileSync(path.join(REF_DIR, '02_conducteur_rac_MY2fCy2AQSrpmdli.json'), 'utf8'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

function runN8nCode(jsCode, inputJson, nodeLookup = {}) {
  const $input = {
    first: () => ({ json: inputJson }),
    all: () => (Array.isArray(inputJson) ? inputJson.map(j => ({ json: j })) : [{ json: inputJson }]),
  };
  const $ = name => ({
    first: () => ({ json: nodeLookup[name] }),
  });
  const fn = new Function('$input', '$', jsCode);
  return fn($input, $);
}

/** Applique un delta (op: fait/preference/supprimer/decision) sur une session en memoire (miroir session_fusionner). */
function appliquerDeltaSession(session, delta) {
  const s = JSON.parse(JSON.stringify(session));
  s.faits = Array.isArray(s.faits) ? s.faits : [];
  s.preferences = Array.isArray(s.preferences) ? s.preferences : [];
  s.decisions = Array.isArray(s.decisions) ? s.decisions : [];
  for (const op of delta || []) {
    if (!op || typeof op !== 'object') continue;
    if (op.op === 'supprimer' && op.cle) {
      s.faits = s.faits.filter(f => f && f.cle !== op.cle);
      s.preferences = s.preferences.filter(p => p && p.cle !== op.cle);
    } else if (op.op === 'fait' && op.cle) {
      s.faits = s.faits.filter(f => f && f.cle !== op.cle);
      s.faits.push({ cle: op.cle, valeur: op.valeur });
    } else if (op.op === 'preference' && op.cle) {
      s.preferences = s.preferences.filter(p => p && p.cle !== op.cle);
      s.preferences.push({ cle: op.cle, valeur: op.valeur });
    } else if (op.op === 'decision') {
      s.decisions.push(op);
    }
  }
  return s;
}

console.log('=== Tests hors ligne — Lot L4 Étape 1 (Greffe Compétitions + Oubli + Position fictive) ===');

// 1. Export par defaut : MOTEUR_PARTAGE=false, POSITION_AUTORISEE=false, timeout=5000 ms
const calDefault = patchCalendrierL4(calRef);
const calOn = patchCalendrierL4(calRef, { moteurPartage: true, positionAutorisee: false });
const calPosSim = patchCalendrierL4(calRef, { moteurPartage: true, positionAutorisee: true });
const racL4 = patchRacL4(racRef);

const codeGardeDef = calDefault.nodes.find(n => n.name === 'Garde boutons & préparer L4').parameters.jsCode;
const codeGardeOn = calOn.nodes.find(n => n.name === 'Garde boutons & préparer L4').parameters.jsCode;
const codeCtrlOff = calOn.nodes.find(n => n.name === 'Contrôler route L4').parameters.jsCode;
const codeCtrlPosSim = calPosSim.nodes.find(n => n.name === 'Contrôler route L4').parameters.jsCode;
const codeGardeOubli = racL4.nodes.find(n => n.name === 'Garde oubli delta').parameters.jsCode;
const codeEnrichir = racL4.nodes.find(n => n.name === 'Enrichir MNÉMO').parameters.jsCode;

test('Export par defaut : MOTEUR_PARTAGE=false, POSITION_AUTORISEE=false, timeout=5000ms, credential NILS interne', () => {
  assert.match(codeGardeDef, /const MOTEUR_PARTAGE = false;/);
  assert.match(codeGardeDef, /const POSITION_AUTORISEE = false;/);
  assert.match(codeCtrlOff, /const POSITION_AUTORISEE = false;/);
  const httpNode = calDefault.nodes.find(n => n.name === 'Comprendre (moteur Compétitions)');
  assert.equal(httpNode.parameters.options.timeout, TIMEOUT_ROUTE_MS);
  assert.equal(httpNode.credentials.httpHeaderAuth.name, 'NILS interne');
  assert.equal(httpNode.onError, 'continueRegularOutput');
});

test('Interrupteur MOTEUR_PARTAGE=false : aucun appel HTTP, bascule propre sur chemin OpenAI actuel', () => {
  const out = runN8nCode(codeGardeDef, {}, {
    "Lire l'appel (CC-1)": { message: 'compétitions en Bretagne en mai', requete_id: 'req-1' },
    'Mémoire': { historique: [] },
  })[0].json;
  assert.equal(out.appeler_route, false);
  assert.equal(out.mode_l4, 'repli_desactive');
});

test('Garde boutons : 10 suivantes, Par golf, pagination -> 0 appel HTTP (non-regression CAL-07/CAL-10)', () => {
  for (const btn of ['10 suivantes', 'Par golf', 'Les compétitions de la 11e à la 20e']) {
    const out = runN8nCode(codeGardeOn, {}, {
      "Lire l'appel (CC-1)": { message: btn, requete_id: 'req-btn' },
      'Mémoire': { historique: [] },
    })[0].json;
    assert.equal(out.appeler_route, false, `Bouton ne doit pas appeler HTTP: ${btn}`);
    assert.equal(out.est_bouton, true);
    assert.equal(out.mode_l4, 'garde_boutons');
  }
});

test('Payload POST /v1/interne/comprendre : zero identite, zero position, nominal 1 appel avec calendrier_precedent', () => {
  const cpDijon = {
    message: 'compétitions à Dijon en juin',
    comprehension: { lieu: { type: 'commune', valeur: 'Dijon' }, periode: { debut: '2026-06-01', fin: '2026-06-30' } },
  };
  const out = runN8nCode(codeGardeOn, {}, {
    "Lire l'appel (CC-1)": {
      message: 'et en scramble ?',
      requete_id: 'req-suite-1',
      joueur: { fanzone_uuid: '11111111-2222-4333-8444-555555555555', joueur_id: 'secret-id' },
      position: { lat: 48.856614, lng: 2.3522219 }, // coordonnees fictives
      calendrier_precedent: cpDijon,
    },
    'Mémoire': { historique: [] },
  })[0].json;
  assert.equal(out.appeler_route, true);
  assert.equal(out.mode_precedent, 'calendrier_precedent');
  assert.deepEqual(out.payload_route.precedent, cpDijon);
  const raw = JSON.stringify(out.payload_route);
  assert.equal(raw.includes('11111111'), false);
  assert.equal(raw.includes('secret-id'), false);
  assert.equal(raw.includes('48.856'), false);
  assert.equal(raw.includes('2.352'), false);
});

test('Repli automatique OpenAI : 401, 500, timeout, JSON invalide -> route_ok=false sans erreur visible', () => {
  const ctx = {
    "Lire l'appel (CC-1)": { message: 'GP en Bretagne en mai' },
    'Garde boutons & préparer L4': { mode_precedent: 'aucun' },
  };
  for (const bad of [
    { statusCode: 401, erreur: 'non autorisé' },
    { statusCode: 500, error: { message: 'Internal Server Error' } },
    { error: { message: 'ETIMEDOUT after 5000ms' } },
    { statusCode: 200, corps_nils: null },
  ]) {
    const res = runN8nCode(codeCtrlOff, bad, ctx)[0].json;
    assert.equal(res.route_ok, false);
    assert.equal(res.source_comprehension, 'repli_openai');
  }
});

test('Nominal corps_nils : passe 30j, categorie GP, aussi en X -> corps_calendrier + calendrier_precedent propre', () => {
  const simRep = {
    version_moteur: '7i',
    couche: 'regles',
    duree_ms: 380,
    suite: true,
    comprehension: {
      lieu: { type: 'region', valeur: 'Bretagne' },
      sens: 'passees',
      categorie_max: 3,
      non_compris: ['tarif'],
    },
    corps_nils: { perimetre: 'federal', familles: ['grand_prix'], sens: 'passees', categorie_max: 3, lieu: 'Bretagne', ligue: '' },
  };
  const res = runN8nCode(codeCtrlOff, simRep, {
    "Lire l'appel (CC-1)": { message: 'aussi en Bretagne, GP cat 3 passés' },
    'Garde boutons & préparer L4': { mode_precedent: 'calendrier_precedent' },
  })[0].json;
  assert.equal(res.route_ok, true);
  assert.equal(res.question_ville, false);
  assert.equal(res.corps_calendrier.p.sens, 'passees');
  assert.equal(res.corps_calendrier.p.categorie_max, 3);
  assert.equal(res.corps_calendrier.p.lieu, 'Bretagne');
  assert.deepEqual(res.non_compris, ['tarif']);
  assert.equal(res.calendrier_precedent.comprehension.lieu.valeur, 'Bretagne');
});

// CONDITION 2 : Position (coordonnees fictives uniquement, POSITION_AUTORISEE=false par defaut)
test('Condition 2 (Position) : autour de moi sans position ou POSITION_AUTORISEE=false -> question de ville, 0 coordonnees', () => {
  const simAutour = {
    version_moteur: '7i',
    couche: 'regles',
    duree_ms: 210,
    comprehension: { lieu: { type: 'autour_de_moi', valeur: 'autour de moi' } },
    corps_nils: { perimetre: 'tous', lieu: 'près de chez moi', ligue: '' },
  };

  // Sans position
  const rSans = runN8nCode(codeCtrlOff, simAutour, {
    "Lire l'appel (CC-1)": { message: 'compétitions autour de moi', position: null },
    'Garde boutons & préparer L4': { mode_precedent: 'aucun' },
  })[0].json;
  assert.equal(rSans.route_ok, true);
  assert.equal(rSans.question_ville, true);
  assert.match(rSans.question_texte, /ville|région/i);

  // Avec coordonnees fictives MAIS POSITION_AUTORISEE = false (defaut strict)
  const rBloque = runN8nCode(codeCtrlOff, simAutour, {
    "Lire l'appel (CC-1)": { message: 'compétitions autour de moi', position: { lat: 48.856614, lng: 2.3522219 } },
    'Garde boutons & préparer L4': { mode_precedent: 'aucun' },
  })[0].json;
  assert.equal(rBloque.question_ville, true);
  assert.equal(JSON.stringify(rBloque).includes('48.85'), false);

  // Simulation unitaire POSITION_AUTORISEE = true avec coordonnees fictives -> arrondi 3 decimales dans corps_calendrier UNIQUEMENT
  const rSim = runN8nCode(codeCtrlPosSim, simAutour, {
    "Lire l'appel (CC-1)": { message: 'compétitions autour de moi', position: { lat: 48.856614, lng: 2.3522219 } },
    'Garde boutons & préparer L4': { mode_precedent: 'aucun' },
  })[0].json;
  assert.equal(rSim.question_ville, false);
  assert.equal(rSim.corps_calendrier.p.lat, 48.857);
  assert.equal(rSim.corps_calendrier.p.lng, 2.352);
  assert.equal(rSim.corps_calendrier.p.lieu, undefined);
  assert.equal(JSON.stringify(rSim.filtres_calendrier).includes('48.857'), false);
  assert.equal(JSON.stringify(rSim.calendrier_precedent).includes('48.857'), false);
});

// CONDITION 1 : Oubli sur calendrier_precedent (cible "oublie que je cherche a Dijon" + global + cible sans rapport)
test('Condition 1a (Oubli cible) : "oublie que je cherche a Dijon" -> purge session, redacteur et tour calendrier suivant', () => {
  const sessionInit = {
    faits: [
      { cle: 'fiche_active', valeur: 'fiche-pilote' },
      {
        cle: 'calendrier_precedent',
        valeur: {
          message: 'compétitions à Dijon en juin',
          comprehension: { lieu: { type: 'commune', valeur: 'Dijon' }, periode: { debut: '2026-06-01', fin: '2026-06-30' } },
        },
      },
    ],
    preferences: [{ cle: 'jour_prefere', valeur: 'jeudi' }],
    decisions: [],
  };
  const historiqueInit = [
    { tour_id: 1, message: 'compétitions à Dijon en juin', reponse: 'Voici les compétitions à Dijon en juin.' },
    { tour_id: 2, message: 'oublie que je cherche à Dijon', reponse: 'Je n’en tiendrai plus compte dans cet échange.' },
  ];

  // Le redacteur confirme un oubli cible (meme s'il ne nomme que 'lieu_recherche' et pas 'calendrier_precedent')
  const sortieOubli = runN8nCode(
    codeGardeOubli,
    {
      statut: 'ok',
      tour_id: 2,
      reponse_fanzone: { type: 'discussion', reponse: 'Je n’en tiendrai plus compte dans cet échange.' },
      delta: [
        { op: 'decision', nature: 'refus', cle: 'oubli_session', valeur: { supprimer: ['lieu_recherche'] } },
      ],
    },
    {
      'Comprendre et sélectionner': {
        message: 'oublie que je cherche à Dijon',
        session: sessionInit,
        historique: historiqueInit.slice(0, 1),
      },
    }
  )[0].json;

  // 1) Delta contient bien la suppression de calendrier_precedent
  assert.ok(sortieOubli.delta.some(d => d.op === 'supprimer' && d.cle === 'calendrier_precedent'));

  // 2) Etat de session apres application du delta : calendrier_precedent absent, jour_prefere preserve
  const sessionApres = appliquerDeltaSession(sessionInit, sortieOubli.delta);
  assert.equal(sessionApres.faits.some(f => f.cle === 'calendrier_precedent'), false);
  assert.equal(JSON.stringify(sessionApres).toLowerCase().includes('dijon'), false);
  assert.equal(sessionApres.preferences.some(p => p.cle === 'jour_prefere'), true);

  // 3) Contenu reellement envoye au redacteur (Enrichir MNÉMO) au tour 3 : zero 'Dijon'
  const promptRedacteur = runN8nCode(
    codeEnrichir,
    {
      requete_anthropic: {
        messages: [{
          role: 'user',
          content:
            'DERNIERS ÉCHANGES :\nGolfeur : compétitions à Dijon en juin\nNILS : Voici les compétitions à Dijon.\n\n' +
            'RÉSULTATS DES COMPÉTENCES DE CE TOUR :\naucun\n\n' +
            'ÉTAT DE LA CONVERSATION :\n' + JSON.stringify(sessionApres),
        }],
      },
    },
    {
      'Comprendre et sélectionner': {
        message: 'et en scramble ?',
        session: sessionApres,
        historique: historiqueInit,
        appels: [],
      },
    }
  )[0].json;
  const contenuEnvoye = promptRedacteur.requete_anthropic.messages[0].content;
  assert.equal(contenuEnvoye.toLowerCase().includes('dijon'), false, 'Dijon ne doit plus apparaitre dans le prompt redacteur');

  // 4) Préparer CC-1 Calendrier au tour 3 avec historiqueInit contenant ENCORE Dijon : la coupure oubli retire Dijon de historique_calendrier !
  const prepCalExpr = racL4.nodes.find(n => n.name === 'Préparer CC-1 Calendrier').parameters.jsonOutput
    .replace(/^=\{\{\s*/, '').replace(/\s*\}\}$/, '');
  const cc1ApresOubli = new Function('$', 'return ' + prepCalExpr)(name => ({
    first: () => ({
      json: name === 'Comprendre et sélectionner'
        ? { message: 'et en scramble ?', appels: [{ capacite: 'calendrier.rechercher', parametres: { message: 'et en scramble ?' } }], identite: { session_fanzone: 's1' }, session: sessionApres, historique: historiqueInit, chaine: [] }
        : { garde_budget: null },
    }),
  }));
  assert.equal(cc1ApresOubli.contexte.calendrier_precedent, null);
  assert.equal(JSON.stringify(cc1ApresOubli.contexte.historique_calendrier).toLowerCase().includes('dijon'), false, 'historique_calendrier ne doit plus contenir Dijon apres oubli');

  // 5) Tour calendrier suivant : calendrier_precedent absent ET Mémoire alimentee par historique_calendrier coupe -> zero Dijon dans payload_route
  const calApresOubli = runN8nCode(codeGardeOn, {}, {
    "Lire l'appel (CC-1)": {
      message: 'et en scramble ?',
      requete_id: 'req-apres-oubli',
      calendrier_precedent: cc1ApresOubli.contexte.calendrier_precedent,
    },
    'Mémoire': { historique: cc1ApresOubli.contexte.historique_calendrier },
  })[0].json;
  assert.equal(calApresOubli.mode_precedent, 'aucun');
  assert.equal(JSON.stringify(calApresOubli.payload_route).toLowerCase().includes('dijon'), false);
});

test('Condition 1b (Oubli global sans cible) : purge calendrier_precedent + preferences (hors fiche_active)', () => {
  const sessionInit = {
    faits: [
      { cle: 'fiche_active', valeur: 'fiche-pilote' },
      { cle: 'calendrier_precedent', valeur: { message: 'Dijon en juin', comprehension: { lieu: { valeur: 'Dijon' } } } },
    ],
    preferences: [{ cle: 'jour_prefere', valeur: 'jeudi' }],
    decisions: [],
  };
  const out = runN8nCode(
    codeGardeOubli,
    {
      statut: 'ok',
      tour_id: 3,
      reponse_fanzone: { type: 'discussion', reponse: 'Je n’en tiendrai plus compte dans cet échange.' },
      delta: [{ op: 'decision', nature: 'refus', cle: 'oubli_session', valeur: {} }],
    },
    {
      'Comprendre et sélectionner': { message: 'oui oublie tout', session: sessionInit, historique: [] },
    }
  )[0].json;
  const sessionApres = appliquerDeltaSession(sessionInit, out.delta);
  assert.equal(sessionApres.faits.some(f => f.cle === 'calendrier_precedent'), false);
  assert.equal(sessionApres.preferences.length, 0);
  assert.equal(sessionApres.faits.some(f => f.cle === 'fiche_active'), true);
});

test('Condition 1c (Oubli cible sans rapport) : "oublie mon jour prefere" preserve calendrier_precedent', () => {
  const sessionInit = {
    faits: [
      { cle: 'calendrier_precedent', valeur: { message: 'Dijon en juin', comprehension: { lieu: { valeur: 'Dijon' } } } },
    ],
    preferences: [{ cle: 'jour_prefere', valeur: 'jeudi' }],
    decisions: [],
  };
  const out = runN8nCode(
    codeGardeOubli,
    {
      statut: 'ok',
      tour_id: 4,
      reponse_fanzone: { type: 'discussion', reponse: 'Je n’en tiendrai plus compte.' },
      delta: [{ op: 'decision', nature: 'refus', cle: 'oubli_session', valeur: { supprimer: ['jour_prefere'] } }],
    },
    {
      'Comprendre et sélectionner': { message: 'oublie que je préfère jouer le jeudi', session: sessionInit, historique: [] },
    }
  )[0].json;
  const sessionApres = appliquerDeltaSession(sessionInit, out.delta);
  assert.equal(sessionApres.preferences.length, 0);
  assert.equal(sessionApres.faits.some(f => f.cle === 'calendrier_precedent'), true);
});

test('Chiffrage latence et cout des deux chemins + option couche 1 seule disponible et coherent', () => {
  const ch = chiffrerCheminsL4();
  assert.equal(ch.chemins_suite_multi_tours.chemin_1_nominal_avec_calendrier_precedent.nb_appels_moteur, 1);
  assert.equal(ch.chemins_suite_multi_tours.chemin_2_degrade_actuel_double_appel.nb_appels_moteur, 2);
  assert.ok(
    ch.chemins_suite_multi_tours.chemin_1_nominal_avec_calendrier_precedent.latence_p90_ms <
    ch.chemins_suite_multi_tours.option_proposition_degrade_couche_1_seule.latence_p90_ms
  );
  assert.ok(
    ch.chemins_suite_multi_tours.option_proposition_degrade_couche_1_seule.latence_p90_ms <
    ch.chemins_suite_multi_tours.chemin_2_degrade_actuel_double_appel.latence_p90_ms
  );
});

console.log(`\nTOTAL : ${passed}/${passed} PASS (0 echec)`);
