// NILS ENGINE — Tests hors ligne Lot B (Validateur C020) sur le code RÉELLEMENT déployé de Valider + Valider la reprise (cb9645af)
// Vérifie durées/volumes d'entraînement autorisés en conseil sans attribution personnelle, et contre-exemples bloquants (mètres, savoir général, attribution perso, chiffres perso).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { patchValiderLotB } from './lot_b_valider_volumes.mjs';

const [racExportPath] = process.argv.slice(2);
if (!racExportPath) {
  console.error('Usage: node test_lot_b_valider_volumes.mjs <rac_cb9645af_export.json>');
  process.exit(1);
}

const racWf = JSON.parse(fs.readFileSync(racExportPath, 'utf8')).workflow;
assert.equal(racWf.activeVersionId, 'cb9645af-a921-4646-b7fd-55f6c9b8997e');

function buildRunner(nodeName) {
  const orig = racWf.nodes.find(n => n.name === nodeName).parameters.jsCode;
  const patched = patchValiderLotB(orig);
  const fn = new Function('$json', '$', patched);
  return ({ reponse, type = 'conseil', message = 'Fais-moi un programme de practice.', chiffres_utilises = [] }) => {
    const adapterOut = {
      content: [{
        type: 'tool_use',
        id: 'call_test',
        name: 'repondre',
        input: {
          type,
          registre: 'proposition',
          reponse,
          passages_utilises: [],
          chiffres_utilises,
          sujet_compris: { secteur: 'partie', domaine: 'technique', certitude: 'sure' },
          delta: [],
          forme: 'conseil'
        }
      }],
      usage: { input_tokens: 1000, output_tokens: 100 }
    };
    const $ = (name) => {
      if (name === 'Lire la requête') return { first: () => ({ json: { message, moteur_cognitif: 'openai', t0: Date.now() } }) };
      if (name === 'Préparer la rédaction' || name === 'Préparer la reprise') return { first: () => ({ json: { dossier_txt: '{}', epreuve_txt: '', passages_txt: '', passages_meta: [], radar_txt: '', diagnostic_txt: '', requete_anthropic: { messages: [{ role: 'user', content: '' }] } } }) };
      if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { message, moteur_cognitif: 'openai', historique: [], session: {}, lecture_code: { L: {}, registre: 'proposition', theme: 'eos', demande_simple: false } } }) };
      if (name === 'Contexte') return { first: () => ({ json: { historique: [], session: {} } }) };
      if (name === 'Préparer') return { first: () => ({ json: { message, dossier_txt: '{}', passages_txt: '', passages_meta: [] } }) };
      if (name === 'Valider') return { first: () => ({ json: { bloquants: [], flags: [], reponse: '' } }) };
      throw new Error('Unexpected lookup in ' + nodeName + ': ' + name);
    };
    const res = fn(adapterOut, $);
    return Array.isArray(res) ? res[0].json : (res.json || res);
  };
}

for (const nodeName of ['Valider', 'Valider la reprise']) {
  const run = buildRunner(nodeName);

  // 1. ALLOW — Durées & volumes d'entraînement en conseil sans attribution personnelle (C020 + formulations inédites)
  const ok1 = run({ reponse: 'Je propose deux séances de 45 minutes par semaine. Commence par 15 balles au fer court, puis enchaîne 12 répétitions de dosage et 20 secondes de routine avant chaque coup.' });
  assert.equal(ok1.bloquants.some(b => b.includes('chiffre introuvable')), false, `${nodeName}: durées/volumes d'entraînement doivent passer (${ok1.bloquants.join(' | ')})`);

  const ok2 = run({ reponse: 'Exemple de séance de 30 min : 10 séries de 10 balles en variant la cible, puis 12 séances sur le trimestre pour stabiliser le geste.' });
  assert.equal(ok2.bloquants.some(b => b.includes('chiffre introuvable')), false, `${nodeName}: 30 min / 10 séries / 10 balles / 12 séances doivent passer (${ok2.bloquants.join(' | ')})`);

  // 2. DENY — Contre-exemple : MÈTRES non tolérés !
  const koMetres = run({ reponse: 'Place un repère à 85 mètres sur le practice pour étalonner ton wedge.' });
  assert.equal(koMetres.bloquants.some(b => b.includes('chiffre introuvable') && b.includes('85')), true, `${nodeName}: 85 mètres DOIT bloquer`);

  // 3. DENY — Contre-exemple : SAVOIR GÉNÉRAL non toléré (14 clubs / 20 cartes) !
  const koSavoir1 = run({ reponse: 'Tu as droit à 14 clubs maximum dans le sac.' });
  assert.equal(koSavoir1.bloquants.some(b => b.includes('chiffre introuvable') && b.includes('14')), true, `${nodeName}: 14 clubs (savoir général) DOIT bloquer`);
  const koSavoir2 = run({ reponse: 'Le calcul retient les meilleures parmi les 20 dernières cartes.' });
  assert.equal(koSavoir2.bloquants.some(b => b.includes('chiffre introuvable') && b.includes('20')), true, `${nodeName}: 20 cartes (savoir général) DOIT bloquer`);

  // 4. DENY — Contre-exemple : attribution personnelle au joueur sur une durée/volume !
  const koAttrib1 = run({ reponse: 'Tu as passé 45 minutes au practice hier, continue sur cette lancée.' });
  assert.equal(koAttrib1.bloquants.some(b => b.includes('chiffre introuvable') && b.includes('45')), true, `${nodeName}: attribution perso (tu as passé 45 minutes) DOIT bloquer`);
  const koAttrib2 = run({ reponse: 'Avec ton record de 30 balles réussies d’affilée, garde ce rythme.' });
  assert.equal(koAttrib2.bloquants.some(b => b.includes('chiffre introuvable') && b.includes('30')), true, `${nodeName}: attribution perso (ton record de 30 balles) DOIT bloquer`);

  // 5. DENY — Contre-exemple : type === 'donnees' (hors conseil) !
  const koDonnees = run({ type: 'donnees', reponse: 'Ta séance a duré 45 minutes.' });
  assert.equal(koDonnees.bloquants.some(b => b.includes('chiffre introuvable') && b.includes('45')), true, `${nodeName}: type=donnees DOIT bloquer`);

  // 6. DENY — Contre-exemple : chiffres personnels inventés (score, index, chiffres_utilises) !
  const koScore = run({ reponse: 'Avec un score de 82 et un index de 12,4, concentre-toi sur le putting.', chiffres_utilises: ['12,4'] });
  assert.equal(koScore.bloquants.some(b => b.includes('chiffre') && (b.includes('82') || b.includes('12,4'))), true, `${nodeName}: chiffres personnels inventés DOIVENT bloquer`);
}

console.log('TEST_LOT_B_VALIDER_VOLUMES_OK (6/6 groups x 2 nodes passed on real deployed cb9645af Valider + Valider la reprise)');
