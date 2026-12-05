// NILS — INT-D1 : essais de développement du raccord (hors ligne, données inventées). Lancement : node essais_d1.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { construireEntree, versCC2, refusVersCC2 } = require('../src/passerelle_cc2.js');
const F = require('../banc/retours_inventes.js');

const demande = (capacite, parametres, o) => ({ capacite, parametres, ...(o || {}) });
const cal = () => construireEntree(F.identite(), demande('calendrier.prochaines_epreuves', { message: F.SENTINELLE })).entree;
const carte = () => construireEntree(F.identite(), demande('data.analyse_carte', {})).entree;
const ctx = o => ({ fixture: true, lu_le: '2026-12-04', restitution_autorisee: true, classer: () => ({ statut: 'ok', fiabilite: 'forte', couverture: 'suffisante' }), ...(o || {}) });
const ok = (e, resultat, o) => ({ ok: true, base: e.base, fonction: e.fonction, mode: 'L', resultat, erreur: null, message: null, duree_ms: 3, ...(o || {}) });
const ko = (e, erreur, o) => ({ ok: false, base: e.base, fonction: e.fonction, mode: null, resultat: null, erreur, message: F.SENTINELLE, duree_ms: 3, ...(o || {}) });
const sansSentinelle = v => assert.ok(!JSON.stringify(v).includes(F.SENTINELLE), 'sentinelle présente');

test('identité absente ou non authentifiée : aucune entrée', () => {
  const cas = [undefined, null, 'x', {}, F.identite({ data_autorisee: false }), F.identite({ data_autorisee: 'true' }), F.identite({ verifiee_par: '' }),
    F.identite({ verifiee_par: undefined }), F.identite({ mode: 'compte_test' }), F.identite({ compte: undefined }), F.identite({ compte: 'banc-conducteur' })];
  for (const id of cas) {
    const r = construireEntree(id, demande('data.analyse_carte', { compte: F.AUTRE }));
    assert.strictEqual(r.entree, null);
    assert.deepStrictEqual(r.refus, { statut: 'refus', motif: 'identite_non_prouvee' });
  }
});

test('le compte vient de la seule identité scellée ; message et fonction fournie ignorés', () => {
  const r = construireEntree(F.identite(), demande('calendrier.prochaines_epreuves', { message: F.SENTINELLE }, { fonction: 'requete', compte: F.AUTRE }));
  assert.deepStrictEqual(r, { entree: { base: 'fanzone', compte: F.COMPTE, fonction: 'calendrier', args: {} }, refus: null });
  sansSentinelle(r);
});

test('clé d\'identité dans les paramètres, à toute profondeur : refus', () => {
  const cles = ['membre', 'p_membre', 'joueur_id', 'p_joueur_id', 'user_id', 'compte', 'p_user_id', 'p_autre', 'membre_id', 'fiche', 'contexte', 'session_id', 'joueur', 'MEMBRE'];
  for (const k of cles) {
    for (const params of [{ [k]: F.AUTRE }, { filtres: { [k]: F.AUTRE } }, { liste: [{ a: { [k]: 1 } }] }]) {
      const r = construireEntree(F.identite(), demande('calendrier.prochaines_epreuves', params), { cles_calendrier: ['filtres', 'liste', k] });
      assert.deepStrictEqual(r, { entree: null, refus: { statut: 'refus', motif: 'identite_fournie_refusee' } }, k);
    }
  }
});

test('arguments à clés fixes : hors liste ou valeur invalide, refus sans écho', () => {
  const hors = construireEntree(F.identite(), demande('data.analyse_carte', { [F.SENTINELLE]: 1 }));
  assert.strictEqual(hors.refus.motif, 'parametre_hors_liste');
  sansSentinelle(hors);
  for (const [cap, p] of [['data.analyse_carte', { date: '2026-02-30' }], ['data.analyse_carte', { date: F.SENTINELLE }], ['data.ou_je_perds', { saisons: ['2025'] }],
    ['data.repartition_scores', { portee: 'a b' }], ['data.lecture_index', { index_vise: '12' }]]) {
    const r = construireEntree(F.identite(), demande(cap, p));
    assert.strictEqual(r.refus.motif, 'parametre_invalide', cap);
    sansSentinelle(r);
  }
  assert.strictEqual(construireEntree(F.identite(), demande('calendrier.dans_un_lieu', { departement: '00' })).refus.motif, 'parametre_hors_liste');
  assert.deepStrictEqual(construireEntree(F.identite(), demande('calendrier.dans_un_lieu', { departement: '00' }), { cles_calendrier: ['departement'] }).entree.args, { departement: '00' });
});

test('capacités vers entrées du catalogue', () => {
  const cas = [['data.analyse_carte', { date: '2026-11-01' }, 'analyse_carte'], ['data.ou_je_perds', { saisons: [2025, 2026] }, 'ou_je_perds'],
    ['data.repartition_scores', { debut: '2026-01-01', fin: '2026-06-30', portee: 'tout' }, 'repartition_scores'], ['data.dossier', {}, 'dossier'],
    ['data.lecture_index', { index_vise: 12.5 }, 'lecture_index'], ['calendrier.prochaines_epreuves', {}, 'calendrier']];
  for (const [cap, p, f] of cas) {
    const r = construireEntree(F.identite(), demande(cap, p));
    assert.deepStrictEqual(r.entree, { base: 'fanzone', compte: F.COMPTE, fonction: f, args: p }, cap);
  }
  assert.strictEqual(construireEntree(F.identite(), demande('data.lecture_index', { index_depart: 20 }, { fonction: 'trajet_index' })).entree.fonction, 'trajet_index');
  for (const cap of ['requete', 'data.requete', 'conseil.decider', 'eos.chercher', undefined]) {
    assert.deepStrictEqual(construireEntree(F.identite(), demande(cap, {})).refus, { statut: 'indisponible', motif: 'capacite_sans_entree' });
  }
});

test('Mérite « soi seul » : forme exacte, fiche constante de code', () => {
  const p = { sujet: 'soi', nature: 'situation' };
  assert.strictEqual(construireEntree(F.identite(), demande('merite.interroger', p)).refus.motif, 'fiche_merite_non_etablie');
  const config = { fiche_merite_soi: { champ_invente: 'soi' } };
  assert.deepStrictEqual(construireEntree(F.identite(), demande('merite.interroger', { ...p, message: F.SENTINELLE }), config).entree,
    { base: 'fanzone', compte: F.COMPTE, fonction: 'merite', args: { fiche: { champ_invente: 'soi' } } });
  for (const q of [{ sujet: 'autre', nature: 'situation' }, { sujet: 'soi' }, { ...p, de_plus: 1 }]) assert.strictEqual(construireEntree(F.identite(), demande('merite.interroger', q), config).refus.motif, 'parametre_hors_liste');
  assert.strictEqual(construireEntree(F.identite(), demande('merite.interroger', p), { fiche_merite_soi: { membre: F.AUTRE } }).refus.motif, 'fiche_merite_non_etablie');
});

test('entrées non modifiées', () => {
  const id = F.identite(), d = demande('calendrier.x', { message: 'bonjour', filtres: { a: 1 } }), conf = { cles_calendrier: ['filtres'] };
  const avant = JSON.stringify([id, d, conf]);
  const r = construireEntree(id, d, conf);
  r.entree.args.filtres.a = 2;
  assert.strictEqual(JSON.stringify([id, d, conf]), avant);
});

test('ok avec données : statut de l\'enveloppe, source nommée en lecture seule', () => {
  for (const statut of ['ok', 'partiel', 'vide']) {
    const e = cal();
    const r = versCC2(ok(e, F.calendrierInvente()), e, ctx({ classer: () => ({ statut }) }));
    assert.strictEqual(r.cc2.statut, statut);
    assert.strictEqual(r.identite_controle, 'coherente');
    assert.deepStrictEqual(r.cc2.sources, [{ type: 'passerelle', nom: 'calendrier', base: 'fixture', lu_le: '2026-12-04', lecture_seule: true, fixture: true, restitution_autorisee: true }]);
    assert.strictEqual(r.cc2.fixture, true);
  }
  const e = cal();
  const reel = versCC2(ok(e, { total: 1, filtres: { membre: F.COMPTE.toUpperCase() } }), e, ctx({ fixture: false }));
  assert.strictEqual(reel.cc2.sources[0].base, 'fanzone_production');
  assert.strictEqual(reel.cc2.sources[0].fixture, false);
});

test('restitution_autorisee : booléen explicite, fermé par défaut', () => {
  for (const v of [undefined, null, 'true', 1, false]) {
    const e = cal();
    assert.strictEqual(versCC2(ok(e, F.calendrierInvente()), e, ctx({ restitution_autorisee: v })).cc2.sources[0].restitution_autorisee, false);
  }
});

test('ok sans données : jamais ok', () => {
  for (const [resultat, statut] of [[undefined, 'indisponible'], [null, 'indisponible'], [{}, 'vide'], [[], 'vide'], ['', 'vide']]) {
    for (const e of [cal(), carte()]) {
      const r = versCC2(ok(e, resultat), e, ctx());
      assert.strictEqual(r.cc2.statut, statut, JSON.stringify(resultat));
    }
  }
});

test('aucune_fiche_liee et fonction_non_ouverte dans le résultat : indisponible, motif en trace', () => {
  for (const s of ['aucune_fiche_liee', 'fonction_non_ouverte']) {
    const e = carte();
    const r = versCC2(ok(e, { statut: s }), e, ctx());
    assert.strictEqual(r.cc2.statut, 'indisponible');
    assert.strictEqual(r.motif, s);
    assert.deepStrictEqual(r.cc2.limites, [s]);
  }
});

test('membre rendu différent du compte envoyé : identite:incoherente, rien de servi', () => {
  for (const resultat of [F.calendrierInvente(F.AUTRE), F.calendrierInvente('banc-conducteur'), F.calendrierInvente(null), { membre: F.AUTRE, x: F.SENTINELLE },
    { kg: { membre: F.AUTRE } }, { membre: F.COMPTE, filtres: { membre: F.AUTRE } }, { statut: 'aucune_fiche_liee', membre: F.AUTRE }]) {
    for (const e of [cal(), carte()]) {
      const r = versCC2(ok(e, resultat), e, ctx());
      assert.strictEqual(r.cc2.statut, 'refus');
      assert.strictEqual(r.motif, 'identite:incoherente');
      assert.strictEqual(r.identite_controle, 'incoherente');
      assert.strictEqual(r.essai_autorise, false);
      assert.strictEqual(r.cc2.resultat, null);
      assert.ok(!JSON.stringify(r).includes(F.AUTRE));
      sansSentinelle(r);
    }
  }
});

test('Calendrier sans membre rendu : contrôle impossible, rien de servi', () => {
  const e = cal();
  const r = versCC2(ok(e, { total: 1, epreuves: [] }), e, ctx());
  assert.strictEqual(r.cc2.statut, 'indisponible');
  assert.strictEqual(r.motif, 'identite_non_controlee');
  assert.strictEqual(r.cc2.resultat, null);
});

// INT-C1 §4 : retours à la forme établie (sans membre).
const calP = () => construireEntree(F.identite(), demande('calendrier.rechercher', { perimetre: 'club' }), { cles_calendrier: ['perimetre'] }).entree;
const formes = () => [[cal(), F.calendrierSansMembre()], [calP(), F.calendrierPerimetre()]];
const ouvert = o => ctx({ identite_imposee_porte: true, ...(o || {}) });
const nonControlee = (r, nom) => assert.deepStrictEqual([r.cc2.statut, r.motif, r.identite_controle, r.cc2.resultat, r.cc2.sources.length], ['indisponible', 'identite_non_controlee', 'impossible', null, 0], nom);

test('INT-C1 : drapeau absent ou non booléen true : fermé, rien de servi', () => {
  for (const [e, resultat] of formes()) {
    for (const v of [undefined, null, false, 'true', 1, {}, []]) nonControlee(versCC2(ok(e, resultat), e, ctx({ identite_imposee_porte: v })), String(v));
    nonControlee(versCC2(ok(e, resultat), e, ctx()), 'absent');
  }
});

test('INT-C1 : drapeau ouvert : servi, « imposee_par_porte », jamais « coherente »', () => {
  for (const [e, resultat] of formes()) {
    const r = versCC2(ok(e, resultat), e, ouvert());
    assert.deepStrictEqual([r.cc2.statut, r.motif, r.identite_controle, r.cc2.trace.raccord], ['ok', null, 'imposee_par_porte', 'nils.passerelle.raccord@2']);
    assert.deepStrictEqual(r.cc2.resultat, resultat);
  }
});

test('INT-C1 : mode autre que L : rien de servi', () => {
  for (const [e, resultat] of formes()) {
    for (const mode of ['A', 'l', null, undefined]) nonControlee(versCC2(ok(e, resultat, { mode }), e, ouvert()), String(mode));
  }
});

test('INT-C1 : avec périmètre, « contexte » exigé ; sans périmètre, non exigé', () => {
  for (const contexte of [undefined, null, 'x', [], true]) nonControlee(versCC2(ok(calP(), { ...F.calendrierPerimetre(), contexte }), calP(), ouvert()), String(contexte));
  const e = { ...cal(), args: { perimetre: '' } };
  for (const entree of [cal(), e]) assert.strictEqual(versCC2(ok(entree, F.calendrierSansMembre()), entree, ouvert()).identite_controle, 'imposee_par_porte');
});

test('INT-C1 : drapeau ouvert, membre rendu : discordant refusé, identique « coherente »', () => {
  for (const [e, resultat] of formes()) {
    const r = versCC2(ok(e, { ...resultat, membre: F.AUTRE }), e, ouvert());
    assert.deepStrictEqual([r.cc2.statut, r.motif, r.identite_controle, r.cc2.resultat], ['refus', 'identite:incoherente', 'incoherente', null]);
    assert.strictEqual(versCC2(ok(e, { ...resultat, membre: F.COMPTE }), e, ouvert()).identite_controle, 'coherente');
  }
});

test('INT-C1 : le drapeau ne vaut que pour fanzone / calendrier', () => {
  const autreBase = { base: 'eos', compte: F.MEMBRE_EOS, fonction: 'calendrier', args: {} };
  nonControlee(versCC2(ok(autreBase, F.calendrierSansMembre()), autreBase, ouvert()), 'eos');
  const e = carte();
  assert.ok(!('identite_controle' in versCC2(ok(e, { total: 1 }), e, ouvert())));
});

test('refus d\'identité : refus, aucun second essai', () => {
  for (const c of ['compte_non_autorise', 'identite_fournie_refusee', 'compte_invalide', 'membre_invalide']) {
    const e = cal();
    const r = versCC2(ko(e, c), e, ctx());
    assert.deepStrictEqual([r.cc2.statut, r.motif, r.essai_autorise], ['refus', c, false]);
    sansSentinelle(r);
  }
});

test('défauts de raccord : indisponible, tracé', () => {
  for (const c of ['fonction_non_ouverte', 'base_inconnue', 'fonction_invalide', 'arguments_invalides', 'arguments_trop_longs']) {
    const e = cal();
    const r = versCC2(ko(e, c), e, ctx());
    assert.deepStrictEqual([r.cc2.statut, r.motif, r.cc2.trace.defaut_raccord, r.cc2.trace.code], ['indisponible', c, true, c]);
    sansSentinelle(r);
  }
});

test('base indisponible et codes SQL : indisponible ; Calendrier : calendrier_indisponible', () => {
  for (const c of ['base_indisponible', '57014', '25006', '42P01', 'P0001']) {
    for (const [e, motif] of [[cal(), 'calendrier_indisponible'], [carte(), 'base_indisponible']]) {
      const r = versCC2(ko(e, c), e, ctx());
      assert.deepStrictEqual([r.cc2.statut, r.motif, r.cc2.trace.code], ['indisponible', motif, c]);
      sansSentinelle(r);
    }
  }
});

test('code inconnu ou retour illisible : indisponible, code non recopié', () => {
  const e = cal();
  for (const s of [ko(e, F.SENTINELLE), ko(e, 'inconnue'), ko(e, 'reponse_illisible'), ko(e, undefined), null, undefined, F.SENTINELLE, []]) {
    const r = versCC2(s, e, ctx());
    assert.strictEqual(r.cc2.statut, 'indisponible');
    assert.strictEqual(r.motif, 'calendrier_indisponible');
    sansSentinelle(r);
  }
});

test('message de la Passerelle jamais transmis, y compris sur un retour ok', () => {
  const e = cal();
  sansSentinelle(versCC2(ok(e, F.calendrierInvente(), { message: F.SENTINELLE }), e, ctx()));
});

test('retour d\'une autre fonction ou base, classement absent, contexte incomplet, exception : jamais ok', () => {
  const e = cal(), s = ok(e, F.calendrierInvente());
  assert.strictEqual(versCC2({ ...s, fonction: 'merite' }, e, ctx()).motif, 'retour_incoherent');
  assert.strictEqual(versCC2({ ...s, base: 'eos' }, e, ctx()).motif, 'retour_incoherent');
  assert.strictEqual(versCC2(s, e, ctx({ classer: undefined })).motif, 'classement_absent');
  assert.strictEqual(versCC2(s, e, ctx({ classer: () => ({ statut: 'refus' }) })).motif, 'classement_absent');
  assert.strictEqual(versCC2(s, e, ctx({ classer: () => { throw new Error(F.SENTINELLE); } })).motif, 'raccord_exception');
  sansSentinelle(versCC2(s, e, ctx({ classer: () => { throw new Error(F.SENTINELLE); } })));
  for (const c of [undefined, {}, ctx({ fixture: undefined }), ctx({ lu_le: undefined })]) assert.strictEqual(versCC2(s, e, c).motif, 'raccord_incomplet');
  assert.strictEqual(versCC2(s, null, ctx()).motif, 'raccord_incomplet');
});

test('mélange fixture et réel : refus', () => {
  const e = cal();
  assert.strictEqual(versCC2(ok(e, F.calendrierInvente(), { fixture: true }), e, ctx({ fixture: false })).motif, 'melange_fixture_reel');
});

test('retour EOS : membre comparé à l\'identique', () => {
  const e = { base: 'eos', compte: F.MEMBRE_EOS, fonction: 'conseil_contenus', args: {} };
  assert.strictEqual(versCC2(ok(e, { kg: { membre: F.MEMBRE_EOS }, refs: [] }), e, ctx({ fixture: false })).cc2.sources[0].base, 'eos_production');
  assert.strictEqual(versCC2(ok(e, { kg: { membre: F.MEMBRE_EOS.toUpperCase() } }), e, ctx()).motif, 'identite:incoherente');
  assert.strictEqual(versCC2(ko(e, 'membre_invalide'), e, ctx()).cc2.statut, 'refus');
});

test('refus avant appel rendu en CC-2', () => {
  const c = construireEntree(null, demande('data.analyse_carte', {}));
  const r = refusVersCC2(c.refus, ctx());
  assert.deepStrictEqual([r.cc2.statut, r.motif, r.cc2.fixture, r.cc2.sources.length], ['refus', 'identite_non_prouvee', true, 0]);
});
