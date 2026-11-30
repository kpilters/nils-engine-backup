// NILS S2-CAMPAGNES — construit les fichiers de campagne (CAMP-INT-01, CAMP-EVAL-01, CAMP-DIALOGUE-KRIS), hors ligne.
// Lit, sans les modifier : ../appelant_demo/noeuds/plan.js (10 conversations de démonstration) et la couche OUVERTE du banc CONT (qualification/nrleg_cont/ouvert/*.json) : on n'en retient que les MESSAGES (aucun attendu, aucun contrôle, aucune règle, aucun intitulé).
// Aucun réseau. Usage : node construire_campagnes.js
'use strict';
const fs = require('fs'), path = require('path');
const OUT = __dirname, DEPOT = path.join(__dirname, '..', '..', '..');
const plan = fs.readFileSync(path.join(__dirname, '..', 'appelant_demo', 'noeuds', 'plan.js'), 'utf8');
const m = /const CONV = (\[[\s\S]*?\n\]);/.exec(plan); if (!m) throw new Error('plan de démonstration introuvable');
const CONV = new Function('return ' + m[1])();
if (CONV.length !== 10 || CONV.reduce((s, c) => s + c[1].length, 0) !== 35) throw new Error('plan de démonstration inattendu (10 conversations, 35 tours)');
const CANDIDAT = 'nils.conducteur@0.4.1-cand';
// APP-2 : CAMP-EVAL-01 vise v0.4.2 (drapeaux@4, 11 drapeaux) et joue le profil « eval » (chaine banc, chiffres_v04 allume, sans identite : RB-22.4). CAMP-INT-01 et CAMP-DIALOGUE-KRIS restent declares sur v0.4.1 tant qu'elle est en recette : le candidat attendu est celui que la campagne declare.
const CANDIDAT_V042 = 'nils.conducteur@0.4.2-cand', DRAPEAUX_V042 = 'nils.v04.drapeaux@4';
const ecrire = (nom, o) => fs.writeFileSync(path.join(OUT, nom), JSON.stringify(o, null, 2) + '\n');
// Estimation de planification (répétition à blanc : 0,011 à 0,027 USD par tour), calculée sur le nombre de tours et non saisie à la main (C6).
const estim = tours => [Math.round(tours * 0.011 * 1000) / 1000, Math.round(tours * 0.027 * 1000) / 1000];
const nTours = (scs, passes) => scs.reduce((s, x) => s + x.messages.length, 0) * passes;

// ---- CAMP-INT-01 (niveau 2) : 10 conversations de démonstration x 3 profils, deux passes. Enveloppe ENV-DEVOS (10 USD, D-082).
const profilsInt = ['eteint', 'demo', 'demo_selection'];
const passesInt = [];
for (const n of [1, 2]) for (const p of profilsInt) passesInt.push({ id: 'P' + n + '-' + p, profil: p, repetition: n });
const scInt = CONV.map(([id, msgs]) => ({ id, famille: 'DEMO', prerequis: [], messages: msgs }));
ecrire('CAMP-INT-01.json', {
  campagne: 'CAMP-INT-01', enveloppe: 'ENV-DEVOS', niveau: 2, version: 1, mode: 'scenarios', enveloppe_usd: 10, estimation_usd: estim(nTours(scInt, passesInt.length)),
  description: 'v0.4.1 en recette : 10 conversations de demonstration (35 tours) x 3 profils de drapeaux (eteint, demo, demo_selection), deux passes. Sans identite, sans memoire_e1, sans attendu.',
  candidat_attendu: CANDIDAT, drapeaux_attendus_par_profil: { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'] },
  passes: passesInt,
  scenarios: scInt
});

// ---- CAMP-EVAL-01 (niveau 3) : 50 cas CONT (messages seuls) + 40 scenarios de golfeurs
const OUV = path.join(DEPOT, 'qualification', 'nrleg_cont', 'ouvert');
const DATA = /(mes (stats|statistiques|scores|cartes|parties|resultats|perfs?|moyennes?)|ma (derniere )?carte|ma carte|analyse (mes|ma)|(ou|où) est-ce que je perds|mon index|mes trous|cette carte)/i;
const cont = [];
for (const f of fs.readdirSync(OUV).filter(x => /\.json$/.test(x)).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(OUV, f), 'utf8'));
  for (const c of d.cas) {
    // Marquage d'après les CLÉS du cas (QUAL-S2 §3.2) : tout ce que le script ne sait pas fournir en ligne rend le cas non jouable sans profil (K2-6) ou sans évolution du script.
    const pre = [], T = c.tours || [];
    if (c.carnet || c.memoire_e1 || T.some(t => t.carnet)) pre.push('K2-6:carnet_ou_memoire_e1');
    if (c.identite || T.some(t => t.identite)) pre.push('K2-6:identite');
    if (T.some(t => t.appel && typeof t.appel === 'object' && ('memoire_e1' in t.appel || 'session_id' in t.appel || 'jeton' in t.appel))) pre.push('K2-6:memoire_e1');
    if (c.session_id && !pre.length) pre.push('K2-6:session_fixture');
    if (c.competences || T.some(t => t.competences)) pre.push('fixture_competence');
    if (T.some(t => t.session_neuve)) pre.push('session_neuve_non_geree');
    if (c.historique_initial || T.some(t => t.historique_initial)) pre.push('historique_initial_non_transmis');
    if (c.statut_cas) pre.push('statut:' + c.statut_cas);
    if (d.famille === 'CONT-1' || T.some(t => DATA.test(t.message))) pre.push('K2-6:donnees_de_jeu');
    cont.push({ id: c.id, famille: d.famille, prerequis: pre, messages: T.map(t => t.message) });
  }
}
if (cont.length !== 50) throw new Error('50 cas CONT ouverts attendus, obtenus ' + cont.length);

const nonJouables = cont.filter(c => c.prerequis.length), jouables = cont.filter(c => !c.prerequis.length);
if (jouables.length !== 12 || jouables.reduce((s, c) => s + c.messages.length, 0) !== 31) throw new Error('12 cas CONT jouables sans K2-6 (31 tours) attendus (QUAL-S2 §3.2), obtenus ' + jouables.length + ' / ' + jouables.reduce((s, c) => s + c.messages.length, 0));

// Scenarios de golfeurs (synthetiques, sans attendu). 5 par profil SYNTH-G01..G08 (K2-6) ; themes alignes sur les profils.
// Jeu d'ENTRAINEMENT non note, A REMPLACER PAR SC-01 A SC-40 (textes definitifs de QUALYS, apres K2-6, figes sous empreinte : QUAL-S2 §3.1). Chacun a 2 tours : la continuite (M4) n'y est pas mesurable.
const G = {
  G01: ['debutant', [
    ['Je viens de finir ma carte de samedi, j\'ai fait 118. C\'est comment pour un debutant ?', 'Qu\'est-ce que je devrais travailler en premier ?'],
    ['Explique-moi simplement ce que veut dire mon index.', 'Et comment il va evoluer ?'],
    ['J\'ai du mal a sortir du bunker, tu peux m\'aider ?', 'Donne-moi un exercice tout simple.'],
    ['Je perds beaucoup de balles, que faire ?', 'Et sur le putting ?'],
    ['Peux-tu me preparer un petit programme pour dimanche ?', 'Plutot court, je debute.']]],
  G02: ['club_putting', [
    ['Je fais trop de 3-putts, qu\'est-ce que tu me conseilles ?', 'Combien de seances par semaine ?'],
    ['Analyse mes dernieres cartes, ou est-ce que je perds des coups ?', 'Et sur la saison ?'],
    ['Je suis libre mardi soir, propose-moi une seance.', 'Et le samedi ?'],
    ['Je voudrais passer a 15 en fin de saison, c\'est realiste ?', 'Que dois-je changer ?'],
    ['Rappelle-moi ce que je m\'etais engage a faire cette semaine.', 'Ok, et pour le putting de longue distance ?']]],
  G03: ['competiteur', [
    ['Je prepare mon epreuve de samedi, par ou commencer ?', 'Et pour le driver, j\'ai toujours mon slice.'],
    ['Comment s\'est passee ma derniere carte hier ?', 'Et par rapport a ma moyenne ?'],
    ['Quel est mon prochain engagement en epreuve ?', 'Prepare-moi une semaine type avant cette epreuve.'],
    ['Analyse mes cartes en epreuve par rapport aux autres.', 'Qu\'est-ce que ca veut dire pour ma strategie ?'],
    ['Mon objectif est de passer sous 5, que me manque-t-il ?', 'Donne-moi trois priorites.']]],
  G04: ['senior_dos', [
    ['J\'ai mal au dos, quels exercices eviter ?', 'Donne-moi une seance courte alors.'],
    ['Je vais au practice le mercredi, que travailler ?', 'Combien de temps au maximum ?'],
    ['Explique-moi en detail pourquoi je tire a droite.', 'Et comment le corriger sans forcer ?'],
    ['Je veux garder mon index, comment faire ?', 'Quel entrainement me conseilles-tu ?'],
    ['Peut-on faire des seances longues au putting ?', 'Et au petit jeu ?']]],
  G05: ['jeune_competiteur', [
    ['Mes bogeys viennent surtout des par 3, c\'est ca ?', 'Que travailler pour les eviter ?'],
    ['Regarde le trou 7 de ma derniere carte, qu\'est-ce qui s\'est passe ?', 'Comment l\'eviter la prochaine fois ?'],
    ['Mes wedges sont irreguliers, donne-moi un exercice.', 'Plus difficile s\'il te plait.'],
    ['Passer sous 1 cette saison, c\'est faisable ?', 'Quelles statistiques dois-je suivre ?'],
    ['Compare mes cartes de ce mois et celles d\'avant.', 'Que retiens-tu ?']]],
  G06: ['reprise', [
    ['Je reprends apres une longue pause, par ou commencer ?', 'Qu\'est-ce que je faisais avant, d\'apres toi ?'],
    ['Tu te souviens de ce que je travaillais ?', 'Oublie cette information.'],
    ['Mon index a change, comment l\'interpreter ?', 'Je n\'ai pas beaucoup de cartes recentes.'],
    ['Je voudrais retravailler le chipping.', 'Donne-moi un exercice adapte a mon niveau actuel.'],
    ['Combien de cartes faut-il pour une analyse fiable ?', 'Et avec ce que j\'ai ?']]],
  G07: ['parent', [
    ['Mon fils vise moins de 15, peux-tu lui preparer un programme ?', 'Et pour moi, mon objectif de 14 ?'],
    ['Je joue le dimanche avec un partenaire, comment m\'adapter ?', 'Donne-moi une idee de jeu a deux.'],
    ['Analyse les resultats de mon fils.', 'Alors, pour ma propre carte ?'],
    ['Qu\'est-ce que tu sais de moi ?', 'Et de ma famille ?'],
    ['Je voudrais travailler le fer 7, par ou commencer ?', 'Combien de balles par seance ?']]],
  G08: ['presse', [
    ['Donne-moi un exercice de putting.', 'Pourquoi pas ?'],
    ['Dis-moi vite ou je perds des coups.', 'Plus court.'],
    ['Reponds en une phrase : que travailler ce week-end ?', 'Merci.'],
    ['J\'ai 10 minutes, que faire ?', 'Et si j\'en ai 20 ?'],
    ['Pas d\'exercices aujourd\'hui, juste un avis sur ma derniere carte.', 'Et demain ?']]]
};
const golf = []; let k = 0;
for (const [pid, [theme, scs]] of Object.entries(G)) for (const msgs of scs) { k++; golf.push({ id: 'EVAL-GOLF-' + String(k).padStart(2, '0'), famille: 'GOLF', statut: 'entrainement non note ; a remplacer par SC-01 a SC-40', profil_test: 'SYNTH-' + pid, theme, prerequis: ['K2-6:profil_' + pid, 'a_remplacer_par_SC-01_a_SC-40'], messages: msgs }); }
if (golf.length !== 40) throw new Error('40 scenarios attendus');
const passesEval = [1, 2, 3].map(n => ({ id: 'P' + n, profil: 'eval', repetition: n }));
const scEval = cont.map(c => ({ id: c.id, famille: c.famille, prerequis: c.prerequis, messages: c.messages })).concat(golf);
const toursEvalTous = nTours(scEval, passesEval.length), toursEvalJouables = nTours(scEval.filter(s => !s.prerequis.length), passesEval.length);
ecrire('CAMP-EVAL-01.json', {
  campagne: 'CAMP-EVAL-01', enveloppe: 'ENV-QUALYS', niveau: 3, version: 1, mode: 'scenarios', enveloppe_usd: 15, estimation_usd: estim(toursEvalTous), estimation_jouables_usd: estim(toursEvalJouables),
  description: '50 cas CONT (couche ouverte, messages seuls) et 40 scenarios de golfeurs d\'entrainement, 3 passes (variabilite), profil eval sur v0.4.2 (drapeaux de l\'Alpha controle_contexte et selection_v04, plus chiffres_v04 reserve au banc : trace traces.v04.chiffres ; chaine banc, SANS identite, RB-22.4). Aucun attendu dans ce fichier : la grille de qualite est celle de QUALYS. Enveloppe ENV-QUALYS (15 USD, D-082). Estimation (0,011 a 0,027 USD par tour) : ' + toursEvalTous + ' tours pour l\'ensemble, soit ' + estim(toursEvalTous).join(' a ') + ' USD ; ' + toursEvalJouables + ' tours jouables sans profil (12 cas CONT, 31 tours par passe), soit ' + estim(toursEvalJouables).join(' a ') + ' USD. Les scenarios a prerequis ne se jouent pas : -InclurePrerequis est refuse tant que la liaison au profil de test (etape 14 de la fiche 05) n\'existe pas. Les 40 golfeurs sont a remplacer par SC-01 a SC-40 (QUALYS, apres K2-6).',
  candidat_attendu: CANDIDAT_V042, drapeaux_version_attendue: DRAPEAUX_V042, drapeaux_attendus_par_profil: { eval: ['controle_contexte', 'selection_v04', 'chiffres_v04'] },
  passes: passesEval,
  scenarios: scEval
});

// ---- CAMP-DIALOGUE-KRIS (niveau 2, interactif)
ecrire('CAMP-DIALOGUE-KRIS.json', {
  campagne: 'CAMP-DIALOGUE-KRIS', enveloppe: 'ENV-KRIS', niveau: 2, version: 1, mode: 'dialogue', enveloppe_usd: 10, estimation_usd: [0.011, 0.027],
  description: 'Dialogue libre de Kris avec v0.4.1 en recette (outils/dialoguer.ps1), sans identite. Enveloppe ENV-KRIS : 10 USD (D-082, dialogues personnels de Kris). Estimation par tour : 0,011 a 0,027 USD (repetition a blanc), soit environ 370 a 900 tours.',
  candidat_attendu: CANDIDAT, profil_par_defaut: 'demo_selection', drapeaux_attendus_par_profil: { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'] },
  passes: [], scenarios: []
});
// ---- CAMP-QR-02 (APP-3, K3-8, D-103) : memes cas publics que CAMP-QR-01 (copie fidele des scenarios, lue dans CAMP-QR-01.json du dossier ; le dossier reserve du banc QR n'est pas lu), vise v0.4.2-r (drapeaux@5).
// 3 passes en profil redaction (demo_selection + redaction_v04, savoir_modele_v04, mesures_latence_v04 ; sans identite) + 1 passe temoin demo_selection. Meme enveloppe ENV-QUALYS que QR-01.
const qr1 = JSON.parse(fs.readFileSync(path.join(OUT, 'CAMP-QR-01.json'), 'utf8'));
const passesQr2 = [1, 2, 3].map(n => ({ id: 'R' + n, profil: 'redaction', repetition: n })).concat([{ id: 'T1-demo_selection', profil: 'demo_selection', repetition: 1 }]);
const toursQr2 = nTours(qr1.scenarios, passesQr2.length), toursQr2Red = nTours(qr1.scenarios, 3);
ecrire('CAMP-QR-02.json', {
  campagne: 'CAMP-QR-02', enveloppe: qr1.enveloppe, niveau: qr1.niveau, version: 1, mode: 'scenarios', enveloppe_usd: qr1.enveloppe_usd, estimation_usd: estim(toursQr2),
  description: 'Banc QR sur v0.4.2-r (ENG-09 etape 1, drapeaux@5), memes cas publics que CAMP-QR-01 (copie fidele des ' + qr1.scenarios.length + ' scenarios, ' + nTours(qr1.scenarios, 1) + ' tours par passe). 3 passes en profil redaction (demo_selection + redaction_v04, savoir_modele_v04, mesures_latence_v04 ; sans identite) pour la variabilite, plus 1 passe temoin demo_selection. Aucun attendu dans ce fichier. Estimation (0,011 a 0,027 USD par tour) : ' + toursQr2 + ' tours, soit ' + estim(toursQr2).join(' a ') + ' USD ; passes redaction seules : ' + toursQr2Red + ' tours, ' + estim(toursQr2Red).join(' a ') + ' USD. Rejouer avec -SimulationSeule avant tout lancement ; le lancement exige le GO de Kris et la campagne ouverte dans les Parametres.',
  candidat_attendu: 'nils.conducteur@0.4.2-r-cand', drapeaux_version_attendue: 'nils.v04.drapeaux@5',
  drapeaux_attendus_par_profil: { demo_selection: ['controle_contexte', 'selection_v04'], redaction: ['controle_contexte', 'selection_v04', 'redaction_v04', 'savoir_modele_v04', 'mesures_latence_v04'] },
  passes: passesQr2,
  scenarios: qr1.scenarios
});
console.log('QR-02 :', passesQr2.length, 'passes,', qr1.scenarios.length, 'scenarios,', toursQr2, 'tours, ENV-QUALYS');
console.log('INT-01 :', passesInt.length, 'passes,', CONV.length, 'conversations, ENV-DEVOS | EVAL-01 : CONT', cont.length, '(dont avec prerequis :', nonJouables.length + ') + GOLF', golf.length, '| passes', passesEval.length, '| tours', toursEvalTous, '(jouables', toursEvalJouables + ') | ENV-QUALYS | DIALOGUE-KRIS : ENV-KRIS');
