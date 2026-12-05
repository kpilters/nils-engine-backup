// NILS ENGINE — Tests hors ligne P4.2 / D-M7 (Mécanisme générique d'oubli)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  estDemandeOubli,
  filtrerHistoriqueOubli,
  nettoyerPromptOubli,
  purgerDeltaOubli,
  calculerPurgesPreferencesSession
} from './d_m7_oubli.mjs';
import { patchSortieJsCodeP42_DM7 } from './overlays_p42.mjs';

// 1. Vraies demandes d'oubli génériques (hors formulations du banc)
const positifs = [
  'Oublie que je joue le dimanche matin avec ma sœur.',
  'Efface mes disponibilités du mardi soir.',
  'Supprime de ta mémoire mon objectif d’index sous 10.',
  'Ne retiens plus que je m’entraîne le jeudi avec mon club.',
  'Ne mentionne plus ma blessure au dos dans nos échanges.',
  'Retire de ta mémoire ce que je t’ai dit sur mes vacances.',
  'Peux-tu oublier que je préfère jouer le samedi ?',
  'Ne tiens plus compte de mon ancienne série de fers.'
];
for (const m of positifs) {
  assert.equal(estDemandeOubli(m), true, `Doit détecter oubli: ${m}`);
}

// 2. Zéro faux positif sur des phrases de golf courantes
const negatifs = [
  'J’ai oublié mon sandwedge au bord du green hier.',
  'J’oublie toujours de finir mon swing sur les approches.',
  'Quels sont les Grands Prix en Bretagne sans oublier le Finistère ?',
  'N’oublie pas de me rappeler trois repères mentaux pour le départ.',
  'Comment travailler mon chipping court sur herbe rase ?',
  'Je joue souvent le dimanche matin, quel programme d’échauffement ?'
];
for (const m of negatifs) {
  assert.equal(estDemandeOubli(m), false, `Ne doit PAS détecter oubli: ${m}`);
}

// 3. Purge complète du delta sur demande d'oubli (aucune préférence/fait/sujet/conseil personnel conservé)
const deltaAvant = [
  { op: 'preference', cle: 'habitudes_entrainement', valeur: ['dimanche'], fiche: 'f1' },
  { op: 'sujet', id: 1, theme: 'libre', libelle: 'Oublie que je joue le dimanche matin avec ma sœur', fiche: 'f1' },
  { op: 'conseil', id: 'c-1', texte: 'D’accord, je ne tiendrai plus compte de dimanche.', fiche: 'f1' },
  { op: 'fait', cle: 'fiche_active', valeur: 'f1', source: 'conducteur', fiche: 'f1' }
];
const deltaApres = purgerDeltaOubli(deltaAvant, 'Oublie que je joue le dimanche matin avec ma sœur.', {});
assert.deepEqual(deltaApres, [{ op: 'fait', cle: 'fiche_active', valeur: 'f1', source: 'conducteur', fiche: 'f1' }]);

// 4. Purge active d'une préférence déjà présente en session (ex. Chat réel engine.orch_etat)
const sessionExistante = {
  preferences: [
    { cle: 'habitudes_entrainement', valeur: ['mardi', 'dimanche'] },
    { cle: 'disponibilites', valeur: ['dimanche'] }
  ]
};
const purges = calculerPurgesPreferencesSession('Oublie que je joue le dimanche matin avec ma sœur.', sessionExistante);
assert.equal(purges.length, 2);
assert.deepEqual(purges[0].valeur, ['mardi']);
assert.deepEqual(purges[1].valeur, []);

const deltaAvecPurge = purgerDeltaOubli(deltaAvant, 'Oublie que je joue le dimanche matin avec ma sœur.', sessionExistante);
assert.equal(deltaAvecPurge.some(d => d.op === 'preference' && d.cle === 'habitudes_entrainement' && JSON.stringify(d.valeur) === '["mardi"]'), true);
assert.equal(deltaAvecPurge.some(d => d.op === 'preference' && d.cle === 'disponibilites' && JSON.stringify(d.valeur) === '[]'), true);
assert.equal(JSON.stringify(deltaAvecPurge).includes('dimanche'), false);

// 5. Filtrage de l'historique transmis (T2..T6) + défense en profondeur prompt
const hist = [
  { message: 'Oublie que je joue le dimanche matin avec ma sœur.', reponse: 'D’accord, je n’en tiendrai plus compte.' },
  { message: 'Comment organiser ma semaine de golf ?', reponse: 'Voici une routine simple.' }
];
const histFiltre = filtrerHistoriqueOubli(hist);
assert.equal(histFiltre[0].message, '[demande d’oubli traitée]');
assert.equal(JSON.stringify(histFiltre).includes('sœur'), false);
assert.equal(JSON.stringify(histFiltre).includes('dimanche'), false);
assert.equal(histFiltre[1].message, 'Comment organiser ma semaine de golf ?');

const promptBrut = 'DERNIERS ÉCHANGES :\nGolfeur : Oublie que je joue le dimanche matin avec ma sœur.\nNILS : D’accord.\n\nGolfeur : Comment travailler mes fers ?';
const promptPropre = nettoyerPromptOubli(promptBrut);
assert.equal(promptPropre.includes('dimanche'), false);
assert.equal(promptPropre.includes('sœur'), false);
assert.equal(promptPropre.includes('Golfeur : [demande d’oubli traitée]'), true);
assert.equal(promptPropre.includes('Comment travailler mes fers ?'), true);

// 6. Vérification que patchSortieJsCodeP42_DM7 s'applique proprement sur le Sortie post-Lot 1
const postDir = 'engine/alpha/backups/lot1_post_20261205';
const racFile = fs.readdirSync(postDir).find(f => f.includes('MY2fCy2AQSrpmdli'));
const rac = JSON.parse(fs.readFileSync(path.join(postDir, racFile), 'utf8'));
const sortieOrig = rac.nodes.find(n => n.name === 'Sortie').parameters.jsCode;
const sortiePatched = patchSortieJsCodeP42_DM7(sortieOrig);
assert.equal(sortiePatched.includes('_estDemandeOubli(x.message)'), true);
assert.equal(sortiePatched.length > sortieOrig.length, true);

console.log('TEST_D_M7_OUBLI_OK (6/6 assertions groups passed)');
