// NILS — INT-D2 : banc des nœuds « Contrôler » et « Sortie » (hors ligne, base remplacée par des retours inventés). Lancement : node essais_d2.js
// Les essais marqués « ÉCART » CONSTATENT le comportement de la copie tel qu'il est : aucun n'est corrigé.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const B = require('../banc/banc_passerelle.js');
const F = require('../banc/retours_inventes.js');
const { construireEntree, versCC2 } = require('../src/passerelle_cc2.js');

const PAQUET = 'C:/NILS/depot_cartes/core/consultation/n8n/NILS_Passerelle_consultation_v1.json';
const entree = o => ({ base: 'fanzone', compte: F.COMPTE, fonction: 'calendrier', args: {}, ...(o || {}) });
const interdit = () => { throw new Error('la base ne doit pas être appelée'); };
const refus = (o, code) => { const r = B.executer(entree(o), interdit); assert.deepStrictEqual([r.appels, r.sortie.ok, r.sortie.erreur, r.sortie.resultat], [0, false, code, null], JSON.stringify(o).slice(0, 120)); };

test('copies identiques au code des deux nœuds du paquet (lecture seule)', () => {
  const noeuds = JSON.parse(fs.readFileSync(PAQUET, 'utf8')).nodes;
  const code = n => noeuds.find(z => z.name === n).parameters.jsCode.trimEnd();
  assert.strictEqual(B.lire('controler.js').trimEnd(), code('Contrôler'));
  assert.strictEqual(B.lire('sortie.js').trimEnd(), code('Sortie'));
});

test('base inconnue : refus', () => { for (const base of ['', undefined, 'recette', 'fanzone_prod', 'postgres']) refus({ base }, 'base_inconnue'); });
test('nom de fonction invalide : refus', () => { for (const fonction of ['', undefined, 'ab', 'Calendrier', 'calendrier;drop', 'a b c', 'public.nils', 'x'.repeat(41)]) refus({ fonction }, 'fonction_invalide'); });
test('compte mal formé : refus', () => {
  for (const compte of ['', undefined, 'banc-conducteur', F.COMPTE.slice(1), F.COMPTE + '0', F.COMPTE + "' or 1=1"]) refus({ compte }, 'compte_invalide');
  for (const compte of ['', undefined, 'a b', 'x'.repeat(81), "m';--"]) refus({ base: 'eos', compte, fonction: 'conseil_referentiel' }, 'membre_invalide');
});
test('arguments non objet : refus', () => { for (const args of [[], 5, true, '5', '[1]']) refus({ args }, 'arguments_invalides'); });

test('borne de 8000 : 8000 accepté, 8001 refusé (caractères du texte JSON)', () => {
  const de = n => ({ x: 'a'.repeat(n - JSON.stringify({ x: '' }).length) });
  assert.strictEqual(B.controler(entree({ args: de(8000) })).erreur, undefined);
  assert.strictEqual(B.controler(entree({ args: de(8001) })).erreur, 'arguments_trop_longs');
});

test('ÉCART E-2 : mesure de la borne avec des vecteurs inventés', t => {
  for (const [n, d] of [[384, undefined], [384, 6], [768, 6], [1024, 6], [1536, undefined], [1536, 6], [1536, 4], [3072, 6]]) {
    const args = { emb: F.vecteur(n, d) };
    const taille = JSON.stringify(args).length;
    const c = B.controler({ base: 'eos', compte: F.MEMBRE_EOS, fonction: 'conseil_contenus', args });
    t.diagnostic(`dimension ${n}, ${d === undefined ? 'pleine précision' : d + ' décimales'} : ${taille} caractères, ${c.erreur || 'accepté'}`);
    assert.strictEqual(c.erreur === 'arguments_trop_longs', taille > 8000);
    if (n >= 1024) assert.strictEqual(c.erreur, 'arguments_trop_longs');
  }
});

test('ÉCART E-8 : chaque nom du catalogue passé au contrôle ; seul tour1_tour2 est refusé', t => {
  const refuses = [];
  for (const [base, noms] of Object.entries(F.CATALOGUE)) {
    for (const fonction of noms) {
      const c = B.controler({ base, compte: base === 'eos' ? F.MEMBRE_EOS : F.COMPTE, fonction, args: {} });
      if (c.erreur) refuses.push(`${base}:${fonction}:${c.erreur}`);
    }
  }
  t.diagnostic(`${F.CATALOGUE.fanzone.length} noms fanzone, ${F.CATALOGUE.eos.length} noms eos ; refusés : ${refuses.join(', ')}`);
  assert.deepStrictEqual(refuses, ['fanzone:tour1_tour2:fonction_invalide']);
});

test('ÉCART P-1 : texte d\'arguments illisible remplacé par {} au lieu d\'un refus', () => {
  for (const args of ['{cassé', 'null', '']) assert.strictEqual(B.controler(entree({ args })).args, '{}', args);
});
test('ÉCART P-2 : un tableau d\'un élément est admis comme fonction ou compte', () => {
  assert.strictEqual(B.controler(entree({ fonction: ['calendrier'], compte: [F.COMPTE] })).erreur, undefined);
});
test('ÉCART E-3 et catalogue : « requete », un nom hors catalogue et un nom de l\'autre base passent le contrôle (la base seule les refuse)', () => {
  for (const fonction of ['requete', 'fonction_inventee', 'conseil_contenus']) assert.strictEqual(B.controler(entree({ fonction })).erreur, undefined);
});
test('une clé d\'identité dans les arguments passe le contrôle (la base seule la refuse)', () => {
  assert.strictEqual(B.controler(entree({ args: { membre: F.AUTRE } })).erreur, undefined);
});

test('Sortie : retour ok', () => {
  const s = B.executer(entree(), () => F.brutOk('calendrier', F.calendrierInvente())).sortie;
  assert.deepStrictEqual([s.ok, s.base, s.fonction, s.mode, s.erreur, s.message], [true, 'fanzone', 'calendrier', 'L', null, null]);
  assert.deepStrictEqual(s.resultat, F.calendrierInvente());
  assert.deepStrictEqual(Object.keys(s), ['ok', 'base', 'fonction', 'mode', 'resultat', 'erreur', 'message', 'duree_ms']);
});
test('Sortie : erreur du nœud de base : base_indisponible, message coupé à 300', () => {
  for (const brut of [{ fixture: true, error: 'x'.repeat(500) }, { fixture: true, message: 'y'.repeat(500) }]) {
    const s = B.executer(entree(), () => brut).sortie;
    assert.deepStrictEqual([s.ok, s.erreur, s.resultat, s.message.length], [false, 'base_indisponible', null, 300]);
  }
});
test('Sortie : refus de la porte et code SQL relayés, avec leur message', () => {
  for (const code of ['compte_non_autorise', 'identite_fournie_refusee', 'fonction_non_ouverte', '25006']) {
    const s = B.executer(entree(), () => F.brutRefus('calendrier', code, F.SENTINELLE)).sortie;
    assert.deepStrictEqual([s.ok, s.erreur, s.message], [false, code, F.SENTINELLE]);
  }
});
test('Sortie : réponse en texte', () => {
  assert.strictEqual(B.executer(entree(), () => ({ r: JSON.stringify(F.brutOk('calendrier', []).r) })).sortie.ok, true);
  assert.strictEqual(B.executer(entree(), () => ({ r: '{cassé' })).sortie.erreur, 'reponse_illisible');
});
test('Sortie : élément vide : erreur « inconnue »', () => { assert.strictEqual(B.executer(entree(), () => ({})).sortie.erreur, 'inconnue'); });
test('ÉCART P-3 : r nul (ou texte « null ») : le nœud Sortie lève une exception, aucun retour normalisé', () => {
  for (const brut of [{ r: null }, { r: 'null' }]) assert.throws(() => B.executer(entree(), () => brut), TypeError);
});

test('chaîne raccord, Passerelle copiée, CC-2 : succès, panne, refus', () => {
  const e = construireEntree(F.identite(), { capacite: 'calendrier.prochaines_epreuves', parametres: { message: F.SENTINELLE } }).entree;
  const ctx = { fixture: true, lu_le: '2026-12-04', restitution_autorisee: false, classer: () => ({ statut: 'ok' }) };
  const joue = brut => { const r = B.executer(e, c => { assert.deepStrictEqual([c.identite, c.fonction, c.args], [F.COMPTE, 'calendrier', '{}']); return brut; }); return versCC2(r.sortie, e, ctx); };
  const cas = [[F.brutOk('calendrier', F.calendrierInvente()), 'ok', null], [F.brutOk('calendrier', F.calendrierInvente(F.AUTRE)), 'refus', 'identite:incoherente'],
    [{ fixture: true, error: F.SENTINELLE }, 'indisponible', 'calendrier_indisponible'], [F.brutRefus('calendrier', 'compte_non_autorise'), 'refus', 'compte_non_autorise'],
    [F.brutRefus('calendrier', '57014', F.SENTINELLE), 'indisponible', 'calendrier_indisponible']];
  for (const [brut, statut, motif] of cas) {
    const r = joue(brut);
    assert.deepStrictEqual([r.cc2.statut, r.motif], [statut, motif]);
    assert.ok(!JSON.stringify(r).includes(F.SENTINELLE));
  }
});
