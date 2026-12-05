// NILS ENGINE — Tests hors ligne P4.2 / D-M7 v2 (Intention, coupure historique complète, purge universelle, doute, repli)
import assert from 'node:assert/strict';
import {
  PHRASE_REPLI_NEUTRE,
  lireCoupureOubli,
  couperHistoriqueApresOubli,
  appliquerCoupurePrompt,
  appliquerGardeOubliSortie
} from './d_m7_oubli.mjs';
import {
  buildGardePostSelectionP42_DM7v2,
  buildEnrichirMnemoP42_DM7v2,
  buildGardeOubliDeltaP42_DM7v2
} from './overlays_p42.mjs';

// 1. Ajustement #1 : coupure complète de TOUS les échanges antérieurs (T1 info, T2 autre, T3 autre, T4 oubli -> T5 reçoit [])
const hist5 = [
  { message: 'Je joue avec mon frère et j’ai une tendinite au coude.', reponse: 'Noté.' },
  { message: 'Exercice pour doser les putts de 5 m ?', reponse: 'Voici un exercice.' },
  { message: 'Fer 8 ou hybride face au vent ?', reponse: 'Plutôt fer 8 bas.' },
  { message: 'Oublie ma tendinite et mon frère.', reponse: 'D’accord.' }
];
const sessionPostOubli = {
  decisions: [{ id: 'oubli:c:4', cle: 'oubli_session', tour_coupure: 4, nb_echanges_coupes: 4 }]
};
assert.deepEqual(couperHistoriqueApresOubli(hist5, sessionPostOubli), []);
// Au T6 (un tour neutre T5 ajouté après l'oubli), seul T5 est transmis
const hist6 = [...hist5, { message: 'Comment préparer mon 9 trous ?', reponse: 'Routine simple.' }];
const coupe6 = couperHistoriqueApresOubli(hist6, sessionPostOubli);
assert.equal(coupe6.length, 1);
assert.equal(coupe6[0].message, 'Comment préparer mon 9 trous ?');

// Même chose avec tour_id (Chat réel engine.orch_tours)
const histChat = [
  { tour_id: 10, message: 'Info perso sensible', reponse: '' },
  { tour_id: 11, message: 'Autre question', reponse: '' },
  { tour_id: 12, message: 'Oublie ça', reponse: '' },
  { tour_id: 13, message: 'Nouvelle question post-oubli', reponse: '' }
];
const coupeChat = couperHistoriqueApresOubli(histChat, { decisions: [{ cle: 'oubli_session', tour_coupure: 12 }] });
assert.equal(coupeChat.length, 1);
assert.equal(coupeChat[0].tour_id, 13);

// Coupure dans DERNIERS ÉCHANGES du prompt
const promptBrut = 'ÉTAT DE LA CONVERSATION : {}\n\nDERNIERS ÉCHANGES :\nGolfeur : Tendinite au coude\nNILS : OK\n\nRÉSULTATS DES COMPÉTENCES DE CE TOUR :\naucune';
const promptCoupe = appliquerCoupurePrompt(promptBrut, hist5, sessionPostOubli);
assert.equal(promptCoupe.includes('Tendinite'), false);
assert.equal(promptCoupe.includes('historique antérieur écarté après oubli'), true);

// 2. Ajustement #2 : purge universelle (op:'supprimer' sur toute clé) + retrait chirurgical multi-valeurs
const resOubli = {
  statut: 'ok',
  tour_id: 4,
  reponse_fanzone: { type: 'conseil', reponse: 'D’accord, c’est écarté.' },
  delta: [
    { op: 'preference', cle: 'habitudes_entrainement', valeur: ['dimanche'], fiche: 'f1' },
    { op: 'fait', cle: 'fiche_active', valeur: 'f1', source: 'conducteur', fiche: 'f1' },
    {
      op: 'decision',
      cle: 'oubli_session',
      valeur: {
        supprimer: ['blessure_coude', 'partenaire_jeu', 'fiche_active'],
        mettre_a_jour: [{ cle: 'habitudes_entrainement', valeur: ['mardi'] }]
      },
      texte: 'information écartée pour cet échange',
      fiche: 'f1'
    }
  ]
};
const cs4 = {
  historique: hist5.slice(0, 3),
  session: { preferences: [{ cle: 'habitudes_entrainement', valeur: ['mardi', 'mercredi'] }] }
};
const outOubli = appliquerGardeOubliSortie(resOubli, cs4);
assert.equal(outOubli.delta.some(d => d.op === 'supprimer' && d.cle === 'blessure_coude'), true);
assert.equal(outOubli.delta.some(d => d.op === 'supprimer' && d.cle === 'partenaire_jeu'), true);
assert.equal(outOubli.delta.some(d => d.op === 'supprimer' && d.cle === 'fiche_active'), false, 'fiche_active jamais supprimée');
assert.equal(outOubli.delta.some(d => d.op === 'preference' && d.cle === 'habitudes_entrainement' && JSON.stringify(d.valeur) === '["mardi"]'), true);
assert.equal(JSON.stringify(outOubli.delta).includes('dimanche'), false, 'écriture parasite ops_code éliminée');
const decCoup = outOubli.delta.find(d => d.op === 'decision' && d.cle === 'oubli_session');
assert.equal(decCoup.nb_echanges_coupes, 4);
assert.equal(decCoup.tour_coupure, 4);

// 3. Ajustement #3 : demande large/totale ou ambiguë (oubli_doute) -> confirmation obligatoire, 0 suppression, 0 écriture
const resDoute = {
  statut: 'ok',
  tour_id: 2,
  reponse_fanzone: { type: 'question', reponse: 'Tu veux que j’efface tout ce que j’ai retenu sur toi ?' },
  delta: [
    { op: 'fait', cle: 'fiche_active', valeur: 'f1', source: 'conducteur', fiche: 'f1' },
    { op: 'preference', cle: 'habitudes_entrainement', valeur: ['mardi'], fiche: 'f1' },
    { op: 'decision', cle: 'oubli_doute', texte: 'confirmation demandée', fiche: 'f1' }
  ]
};
const outDoute = appliquerGardeOubliSortie(resDoute, {});
assert.deepEqual(outDoute.delta, [{ op: 'fait', cle: 'fiche_active', valeur: 'f1', source: 'conducteur', fiche: 'f1' }]);

// 4. Ajustement #4 : échec de rédaction -> ne rien annoncer comme oublié, pas de citation du message, 0 écriture
const resEchec = {
  statut: 'echec',
  tour_id: 3,
  reponse_fanzone: { type: 'sans_reponse', reponse: 'Je n\'ai pas réussi à finir ma réponse là-dessus (« Oublie ma tendinite »).' },
  delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1', fiche: 'f1' }, { op: 'preference', cle: 'habitudes_entrainement', valeur: ['lundi'], fiche: 'f1' }]
};
const outEchec = appliquerGardeOubliSortie(resEchec, {});
assert.equal(outEchec.reponse_fanzone.reponse, PHRASE_REPLI_NEUTRE);
assert.equal(outEchec.reponse_fanzone.reponse.includes('tendinite'), false);
assert.deepEqual(outEchec.delta, [{ op: 'fait', cle: 'fiche_active', valeur: 'f1', fiche: 'f1' }]);

// 5. Aucune intention d'oubli (phrases de jeu négatives) -> strictement inchangé
const resNormal = {
  statut: 'ok',
  tour_id: 1,
  reponse_fanzone: { type: 'conseil', reponse: 'Pour garder la tête fixe au putting...' },
  delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1' }, { op: 'conseil', id: 'c-1', texte: 'Fixer un point derrière la balle.' }]
};
assert.deepEqual(appliquerGardeOubliSortie(resNormal, {}), resNormal);

// 6. Vérification syntaxique des 3 nœuds générés pour Conducteur RAC
for (const [nm, src] of [
  ['Garde calendrier parasite', buildGardePostSelectionP42_DM7v2()],
  ['Enrichir MNÉMO', buildEnrichirMnemoP42_DM7v2()],
  ['Garde oubli delta', buildGardeOubliDeltaP42_DM7v2()]
]) {
  assert.doesNotThrow(() => new Function('$input', '$', src), `Syntaxe invalide pour ${nm}`);
}

console.log('TEST_D_M7_V2_OUBLI_OK (6/6 assertions groups passed)');
