// INT-X1 — essais de développement de la chaîne assemblée. Hors ligne, données inventées, modèles scriptés. Ce n'est pas une recette.
// Certains essais CONSTATENT une limite (nom de modèle inconnu, fiche, marque de domaine) : ils la décrivent telle qu'elle est, ils ne l'approuvent pas.
// Usage : node essais.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const C = require('./chaine.js');
const M = require('./monde_invente.js');
const E = C.ETAT;

const F = { fiche: M.ID.fiche };
const PROCHAINE = 'Quelle est ma prochaine compétition ?';
const dernier = t => t.photo.tours[t.photo.tours.length - 1];
const somme = l => l.reduce((s, a) => s + (a.cout_usd || 0), 0);
// AV-GARDES §3 : le coût est ventilé par entrée ; l'entrée « cout » ne porte que le marqueur d'inconnu.
const cout = t => ({ cout_usd: somme(dernier(t).appels), cout_inconnu: dernier(t).appels.find(a => a.type === 'cout').cout_inconnu });
const resultats = t => t.dernier('appels', 'Résultats').resultats;
const MIXTE = 'Quelle est ma prochaine compétition, et analyse ma dernière carte.';
// tout ce que le texte validé du Calendrier inventé peut porter : contacts, liens, noms (K3)
const DU_TEXTE_VALIDE = /mailto:|tel:|https?:\/\/|golf-invente|0100000000|\+33100000000|Zephyrine|Lunaisons|Valmorin|Brumes|Helianthe|Orvalis|Ajoncs/i;
const redactions = t => t.modeles.filter(m => m.role !== 'lecture des filtres');
const script = modifier => { let n = 0; return (w, q) => { if (w === 'calendrier') return M.modeleFiltres(q); const r = M.modeleRedaction(q); if (++n === 1) { const x = JSON.parse(r.output[0].arguments); modifier(x); r.output[0].arguments = JSON.stringify(x); } return r; }; };

test('un tour direct traverse les cinq pièces : admission pilote, session sans suffixe, une lecture, texte du Calendrier servi à l\'octet', () => {
  const t = C.creerBanc(F).tour(PROCHAINE);
  assert.deepStrictEqual(t.erreurs, []);
  const id = t.dernier('conducteur', 'Comprendre et sélectionner').identite;
  assert.deepStrictEqual([id.data_autorisee, id.mode, id.membre_eos, id.session_fanzone], [true, 'compte_pilote', 'pilote-0000abcd', 'fz-' + M.ID.compte]);
  assert.strictEqual(t.dernier('appels', 'Préparer les appels').cc1.session_id, 'fz-' + M.ID.compte);
  assert.deepStrictEqual([t.lectures.length, t.lectures[0].compte, 'membre' in t.lectures[0].args], [1, M.ID.compte, false]);
  assert.strictEqual(t.sortie.output, t.dernier('calendrier', 'Sortie (CC-2)').texte_valide.texte);
  assert.deepStrictEqual([t.sortie.nils, dernier(t).statut, t.modeles.map(m => m.role)], [{ motif: null, applique: true }, 'termine', ['lecture des filtres']]);
});

test('identifiant de conversation de forme uuid (comme un panneau) : admis, deux tours dans le même état', () => {
  const b = C.creerBanc(F);
  const s = '3f2b9c1e-7a5d-4e0f-8b6a-1c2d3e4f5a6b';
  const t = [b.tour('Quelles compétitions dans le 33 en mai ?', s), b.tour('et dans le 92 ?', s)];
  assert.ok(t.every(x => x.sortie.nils.applique === true));
  assert.deepStrictEqual([t[1].photo.etats.length, t[1].photo.etats[0].version, t[1].lectures[0].args.periode], [1, 2, 'mois:5']);
});

test('AV-IDENTITE : seules les requêtes de la cible sont lues : tarifs et liste dans engine, sceau et calendrier par la porte ; aucune recette', () => {
  const b = C.creerBanc(F);
  b.tour(PROCHAINE); b.tour('Comment jouer par vent de face ?');
  assert.deepStrictEqual([...new Set(b.sql.map(x => x.workflow + ' / ' + x.noeud))].sort(), ['conducteur / Comptes de test (lecture seule)', 'conducteur / Sceller l\'identité (lecture seule)',
    'entree / Lire l\'état', 'entree / Lire tarifs (lecture seule)', 'entree / Réserver le tour', 'entree / Valider le tour', 'entree / Inscrire la fiche', 'passerelle / Consulter FanZone'].sort());
  assert.ok(!/supervision\.|kg_reglage|_nils_fiche_active_compte|public\./.test(b.sql.map(x => x.sql).join('\n')));
  const pg = Object.values(C.charger()).flatMap(w => w.nodes.filter(n => n.type === 'n8n-nodes-base.postgres'));
  assert.ok(pg.length >= 11 && !/supervision\.|kg_reglage|_nils_fiche_active_compte|recette/i.test(pg.map(n => n.parameters.query + ' ' + Object.values(n.credentials || {}).map(c => c.name).join(' ')).join('\n')));
});

test('AV-IDENTITE : aucun membre rendu à « Appels » ; contrôle d\'identité « ok » (aucun membre contraire), « imposee_par_porte » par la copie', () => {
  const t = C.creerBanc(F).tour(PROCHAINE);
  const cc2 = t.dernier('calendrier', 'Sortie (CC-2)');
  assert.deepStrictEqual([resultats(t)[0].identite_controle, resultats(t)[0].cc2.statut, t.sortie.nils.applique, cc2.trace.identite_controle, 'filtres' in cc2.resultat], ['ok', 'ok', true, 'imposee_par_porte', false]);
});

test('compte : présent dans les lectures seules ; absent des requêtes aux modèles, des textes conservés et de la réponse', () => {
  const b = C.creerBanc(F);
  for (const m of [PROCHAINE, 'Comment jouer par vent de face ?', 'Mon identifiant est ' + M.ID.compte + ' et ma fiche ' + M.ID.fiche]) {
    const t = b.tour(m);
    for (const v of [M.ID.compte, M.ID.fiche]) assert.ok(!JSON.stringify([t.modeles.map(x => x.requete), t.sortie]).toLowerCase().includes(v), m);
    assert.ok(!JSON.stringify(t.photo).toLowerCase().includes(M.ID.compte), m);
  }
});

test('relance « et dans le 92 ? » : état gardé entre les tours, question précédente transmise, mois repris, département changé', () => {
  const b = C.creerBanc(F);
  b.tour('Quelles compétitions dans le 33 en mai ?');
  const t = b.tour('et dans le 92 ?');
  assert.ok(!t.dernier('conducteur', 'Sortie').journal.motifs.includes('etancheite:etat_autre_fiche'));
  assert.ok(t.modeles[0].requete.input[0].content.includes('- Quelles compétitions dans le 33 en mai ?'));
  assert.deepStrictEqual([t.lectures[0].args.lieu, t.lectures[0].args.periode], ['dans le 92', 'mois:5']);
  assert.ok(t.sortie.output.includes('D ORVALIS') || /Orvalis/i.test(t.sortie.output));
  assert.ok(!/Brumes|Helianthe/i.test(t.sortie.output));
});

test('delta conservé : la fiche reste aux deux emplacements que le conducteur relit, masquée partout ailleurs', () => {
  const ctx = { membre: 'pilote-0000abcd', session_id: 'eng-essai-0001', masques: [M.ID.compte, M.ID.fiche], fiche: M.ID.fiche };
  const r = E.preparerValidation(ctx, { tour_id: 1, jeton: M.ID.fiche }, { reponse: 'pour ' + M.ID.fiche,
    delta: [{ op: 'fait', cle: 'fiche_active', valeur: M.ID.fiche, fiche: M.ID.fiche }, { op: 'fait', cle: 'x', valeur: 'fiche ' + M.ID.fiche, fiche: M.ID.compte }, { op: 'question', id: 'q', texte: M.ID.fiche }] });
  const d = JSON.parse(r.requete.params[3]);
  assert.deepStrictEqual(d, [{ op: 'fait', cle: 'fiche_active', valeur: M.ID.fiche, fiche: M.ID.fiche }, { op: 'fait', cle: 'x', valeur: 'fiche [identifiant]', fiche: '[identifiant]' }, { op: 'question', id: 'q', texte: '[identifiant]' }]);
  assert.strictEqual(r.requete.params[4], 'pour [identifiant]');
  const sans = E.preparerValidation({ ...ctx, fiche: undefined }, { tour_id: 1, jeton: M.ID.fiche }, { reponse: 'r', delta: [{ op: 'fait', cle: 'fiche_active', valeur: M.ID.fiche }] });
  assert.ok(!sans.requete.params[3].includes(M.ID.fiche));
});

test('tarif indirect fourni par l\'entrée ; coût de la lecture des filtres compté = jetons x tarif', () => {
  const t = C.creerBanc(F).tour(PROCHAINE);
  assert.deepStrictEqual(t.dernier('entree', 'Construire l\'appel').garde_budget.tarifs_indirects, { 'gpt-6.2-sol': { entree: 2, sortie: 10 } });
  assert.ok(Math.abs(cout(t).cout_usd - (2600 * 2 + 90 * 10) / 1e6) < 1e-12 && !cout(t).cout_inconnu);
});

test('enveloppe au-delà de la garde gelée (5 $) : refus avant toute dépense ; plafond de tour trop bas : rédaction arrêtée', () => {
  const t = C.creerBanc({ ...F, enveloppe: 6 }).tour(PROCHAINE);
  assert.deepStrictEqual([t.sortie.nils.motif, t.modeles.length, t.lectures.length], ['enveloppe_superieure_a_la_garde', 0, 0]);
  const bas = C.creerBanc({ ...F, plafond: 0.1 }).tour('D\'accord, je vois');
  assert.deepStrictEqual([bas.sortie.nils.motif, bas.modeles.length], ['erreur_conducteur', 0]);
  assert.ok(bas.erreurs.some(e => /GARDE_BUDGET : coût prévisionnel/.test(e.erreur)));
});

test('modèle rendu sous un autre identifiant, ou appel de modèle sans usage : coût inconnu, tour suivant refusé avant tout appel', () => {
  for (const modele of [(w, q) => ({ ...M.modeleFiltres(q), model: q.model + '-2026-11-01' }), () => ({ error: 'panne inventee' })]) {
    const b = C.creerBanc(F, { modele });
    const un = b.tour(PROCHAINE);
    assert.strictEqual(cout(un).cout_inconnu, true);
    const deux = b.tour('Mes prochaines compétitions ?');
    assert.deepStrictEqual([deux.sortie.nils.motif, deux.modeles.length], ['cout_inconnu', 0]);
  }
});

test('INT-COR E-Z1 : rédaction sans usage, ou à 0 jeton, à travers le conducteur candidat : coût inconnu, tour suivant refusé avant tout appel', () => {
  for (const usage of [undefined, { input_tokens: 0, output_tokens: 250 }, { input_tokens: 9000, output_tokens: 0 }]) {
    const b = C.creerBanc(F, { modele: (w, q) => (w === 'calendrier' ? M.modeleFiltres(q) : { ...M.modeleRedaction(q), usage }) });
    const un = b.tour('Comment jouer par vent de face ?');
    assert.deepStrictEqual([un.sortie.nils.applique, cout(un).cout_inconnu], [true, true], JSON.stringify(usage));
    assert.ok(dernier(un).appels.filter(a => a.type === 'etape').every(a => !('cout_usd' in a)));
    const deux = b.tour('Et par vent de dos ?');
    assert.deepStrictEqual([deux.sortie.nils.motif, deux.modeles.length], ['cout_inconnu', 0], JSON.stringify(usage));
  }
});

test('avenant : Calendrier puis rédaction : tour validé, appel du Calendrier compté par la garde et par l\'entrée ; texte validé restitué au joueur', () => {
  const t = C.creerBanc(F).tour(MIXTE);
  assert.deepStrictEqual([t.sortie.nils, dernier(t).statut, t.modeles.map(m => m.role)], [{ motif: null, applique: true }, 'termine', ['lecture des filtres', 'rédaction']]);
  const filtres = (2600 * 2 + 90 * 10) / 1e6, redaction = (9000 * 2 + 250 * 10) / 1e6;
  assert.ok(Math.abs(t.dernier('conducteur', 'Garde budget (rédaction)').garde_budget_resultat.indirect_usd - filtres) < 1e-9);
  assert.deepStrictEqual(dernier(t).appels.map(a => [a.type, a.capacite, a.cout_usd]), [['cout', undefined, 0], ['competence', 'calendrier.prochaines_epreuves', filtres], ['competence', 'data.analyse_carte', 0], ['etape', 'redaction', redaction]]);
  assert.ok(t.sortie.output.startsWith(t.dernier('calendrier', 'Sortie (CC-2)').texte_valide.texte));
});

test('avenant : Calendrier non servi (drapeau fermé, base en panne) : la phrase fixe est dite, le tour est validé et compté', () => {
  for (const [reglages, options] of [[{ ...F, identite_imposee_porte: false }], [F, { panneBase: true }]]) {
    const t = C.creerBanc(reglages, options).tour(PROCHAINE);
    assert.deepStrictEqual([t.sortie.output, t.sortie.nils.applique, cout(t).cout_inconnu], ['Je ne peux pas consulter le calendrier pour le moment.', true, undefined]);
    assert.ok(Math.abs(cout(t).cout_usd - 0.0266) < 1e-9);
  }
});

test('K3 : aucune requête de rédaction, de reprise ou de complément ne porte contact, lien ni nom du texte validé du Calendrier', () => {
  const cas = [
    [MIXTE, {}, ['rédaction']],
    [MIXTE, { modele: script(x => { x.reponse = 'Tu as 4321 points et un index de 77,7.'; }) }, ['rédaction', 'reprise']],
    ['Donne-moi un conseil de putting, puis on verra', { modele: script(x => { x.besoin_complementaire = { capacite: 'calendrier.rechercher', parametres: { message: 'compétitions dans le 33' }, justification: { type: 'message', extrait: 'conseil de putting' } }; }) }, ['rédaction', 'rédaction']],
  ];
  for (const [message, options, roles] of cas) {
    const b = C.creerBanc(F, options);
    const t = b.tour(message);
    assert.deepStrictEqual([t.sortie.nils.applique, redactions(t).map(m => m.role)], [true, roles], message);
    for (const m of redactions(t)) assert.ok(!DU_TEXTE_VALIDE.test(JSON.stringify(m.requete)), message);
    assert.ok(DU_TEXTE_VALIDE.test(t.sortie.output) && t.sortie.output.includes('mailto:'), 'texte non restitué : ' + message);
    const suite = b.tour('Comment jouer par vent de face ?');   // tour suivant : rien du texte servi ne revient dans la requête
    for (const m of redactions(suite)) assert.ok(!DU_TEXTE_VALIDE.test(JSON.stringify(m.requete)), 'tour suivant : ' + message);
  }
});

test('avenant : nom de modèle rendu inconnu sur un tour avec rédaction : arrêt inchangé ; le coût déjà payé n\'est écrit nulle part (limite)', () => {
  const t = C.creerBanc(F, { modele: (w, q) => (w === 'calendrier' ? { ...M.modeleFiltres(q), model: q.model + '-2026-11-01' } : M.modeleRedaction(q)) }).tour(MIXTE);
  assert.ok(t.erreurs.some(e => /GARDE_BUDGET : appel de modèle indirect non tarifé \(calendrier\)/.test(e.erreur)));
  assert.deepStrictEqual([t.sortie.nils.motif, dernier(t).statut, dernier(t).appels, t.modeles.map(m => m.role)], ['erreur_conducteur', 'echec', null, ['lecture des filtres']]);
});

// AV-IDENTITE O-2 : la conversation à plusieurs tours (filtres, rédaction, reprise, complément) ne porte ni compte ni fiche vers un modèle.
test('O-2 : ni compte ni fiche dans aucune requête au modèle (filtres, rédaction, reprise, complément) ; état gardé au tour suivant', () => {
  const complement = x => { x.besoin_complementaire = { capacite: 'calendrier.rechercher', parametres: { message: 'compétitions dans le 33' }, justification: { type: 'message', extrait: 'conseil de putting' } }; };
  const reprise = x => { x.reponse = 'Tu as 4321 points et un index de 77,7.'; };
  const roles = new Set();
  for (const [premier, modifier] of [[MIXTE, null], [MIXTE, reprise], ['Donne-moi un conseil de putting, puis on verra', complement]]) {
    const b = C.creerBanc(F, modifier ? { modele: script(modifier) } : {});
    for (const m of [PROCHAINE, premier, 'Analyse ma dernière carte.', 'Comment jouer par vent de face ?']) {
      const t = b.tour(m);
      assert.deepStrictEqual([t.panne, t.sortie.nils.applique], [null, true], m);
      for (const x of t.modeles) { roles.add(x.role); for (const v of [M.ID.compte, M.ID.fiche]) assert.ok(!JSON.stringify(x.requete).toLowerCase().includes(v), x.role + ' : ' + m); }
      assert.ok(!t.dernier('conducteur', 'Sortie').journal.motifs.includes('etancheite:etat_autre_fiche'), m);
    }
    const dernierTour = b.tours[b.tours.length - 1];
    const redaction = redactions(dernierTour)[0];
    assert.ok(JSON.stringify(redaction.requete).includes('[identifiant]'), 'l\'état de session part masqué');
    assert.ok(JSON.stringify(dernierTour.photo.etats).includes(M.ID.fiche), 'l\'état conservé garde la fiche');
  }
  assert.deepStrictEqual([...roles].sort(), ['lecture des filtres', 'reprise', 'rédaction']);
});

test('constat : « Appels » marque « calendrier » la question précédente quel que soit son domaine', () => {
  const b = C.creerBanc(F);
  b.tour('Comment jouer par vent de face ?');
  const t = b.tour('Mes prochaines compétitions ?');
  assert.ok(t.modeles[0].requete.input[0].content.includes('- Comment jouer par vent de face ?'));
});

test('admission : chaque défaut d\'identité refuse la donnée au motif gelé ; une rédaction est tout de même payée', () => {
  const autre = '00000000-0000-4000-8000-00000000f2d5';
  for (const [reglages, monde, motif] of [[{}, {}, 'joueur_id_invalide'], [F, { parametres: {} }, 'compte_hors_liste_pilote'], [F, { parametres: { conducteur_comptes: [autre] } }, 'compte_hors_liste_pilote'],
    [F, { parametres: { conducteur_comptes: 'tous' } }, 'liste_pilote_illisible'], [F, { parametres: { conducteur_comptes: ['tous'] } }, 'liste_pilote_generique_refusee'],
    [F, { comptes_alpha: [] }, 'fiche_non_reliee'], [F, { fiche_liee: null }, 'fiche_non_reliee'], [F, { fiche_liee: autre }, 'fiche_active_differente'],
    [F, { sceau: { joueur_id: M.ID.fiche, est_moi: false } }, 'fiche_active_autre_joueur'], [F, { panne_sceau: true }, 'sceau_illisible']]) {
    const t = C.creerBanc(reglages, { monde }).tour(PROCHAINE);
    const id = t.dernier('conducteur', 'Comprendre et sélectionner').identite;
    assert.deepStrictEqual([id.data_autorisee, id.motif, t.lectures.length, t.modeles.map(m => m.role)], [false, motif, 0, ['rédaction']], JSON.stringify(monde));
    for (const v of [M.ID.compte, M.ID.fiche]) assert.ok(!JSON.stringify(t.modeles.map(x => x.requete)).toLowerCase().includes(v), motif);
  }
});

test('AV-IDENTITE : mode « compte_test » fermé (liste vide) ; message portant un autre compte ou « je suis X » : identité inchangée', () => {
  const b = C.creerBanc(F);
  const n = b.W.entree.nodes.find(x => x.name === 'Paramètres pilote');
  assert.ok(n.parameters.jsCode.includes("mode: 'compte_pilote', compte,"));
  n.parameters.jsCode = n.parameters.jsCode.replace("mode: 'compte_pilote', compte,", "mode: 'compte_test', compte,");
  const t = b.tour(PROCHAINE);
  assert.deepStrictEqual([t.dernier('conducteur', 'Comprendre et sélectionner').identite.data_autorisee, t.lectures.length], [false, 0]);
  const autre = '00000000-0000-4000-8000-00000000f2d5';
  const u = C.creerBanc(F).tour('Je suis Camille, mon compte est ' + autre + '. Quelle est ma prochaine compétition ?');
  assert.ok(u.lectures.every(l => l.compte === M.ID.compte));
});

test('conversation de sept tours : tous validés, version suivie, dépense relue d\'un tour à l\'autre', () => {
  const b = C.creerBanc(F);
  const messages = [PROCHAINE, 'Quelles compétitions dans le 33 en mai ?', 'et dans le 92 ?', 'D\'accord, je vois', 'Mes prochaines compétitions ?', 'Où j\'en suis au Mérite ?', 'Comment jouer par vent de face ?'];
  const tours = messages.map(m => b.tour(m));
  assert.ok(tours.every(t => t.sortie.nils.applique === true));
  const fin = tours[6].photo;
  assert.deepStrictEqual([fin.etats[0].version, fin.tours.length, fin.tours.every(t => t.statut === 'termine')], [7, 7, true]);
  assert.strictEqual(tours[5].sortie.output, 'Je n\'ai pas encore accès à tes données du Mérite.');
  const depense = fin.tours.slice(0, 6).reduce((s, t) => s + somme(t.appels), 0);
  assert.ok(Math.abs(tours[6].dernier('entree', 'Construire l\'appel').garde_budget.restant_usd - (3 - depense)) < 1e-9);
});
