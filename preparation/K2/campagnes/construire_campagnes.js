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
const ecrire = (nom, o) => fs.writeFileSync(path.join(OUT, nom), JSON.stringify(o, null, 2) + '\n');

// ---- CAMP-INT-01 (niveau 2) : 10 conversations de démonstration x 3 profils, deux passes
const profilsInt = ['eteint', 'demo', 'demo_selection'];
const passesInt = [];
for (const n of [1, 2]) for (const p of profilsInt) passesInt.push({ id: 'P' + n + '-' + p, profil: p, repetition: n });
ecrire('CAMP-INT-01.json', {
  campagne: 'CAMP-INT-01', niveau: 2, version: 1, mode: 'scenarios', enveloppe_usd: 10, estimation_usd: [2.5, 6],
  description: 'v0.4.1 en recette : 10 conversations de demonstration (35 tours) x 3 profils de drapeaux (eteint, demo, demo_selection), deux passes. Sans identite, sans memoire_e1, sans attendu.',
  candidat_attendu: CANDIDAT, drapeaux_attendus_par_profil: { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'] },
  passes: passesInt,
  scenarios: CONV.map(([id, msgs]) => ({ id, famille: 'DEMO', prerequis: [], messages: msgs }))
});

// ---- CAMP-EVAL-01 (niveau 3) : 50 cas CONT (messages seuls) + 40 scenarios de golfeurs
const OUV = path.join(DEPOT, 'qualification', 'nrleg_cont', 'ouvert');
const DATA = /(mes (stats|statistiques|scores|cartes|parties|resultats|perfs?|moyennes?)|ma (derniere )?carte|ma carte|analyse (mes|ma)|(ou|où) est-ce que je perds|mon index|mes trous|cette carte)/i;
const cont = [];
for (const f of fs.readdirSync(OUV).filter(x => /\.json$/.test(x)).sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(OUV, f), 'utf8'));
  for (const c of d.cas) {
    const pre = [];
    if (c.carnet || c.memoire_e1 || (c.tours || []).some(t => t.carnet)) pre.push('K2-6:carnet_ou_memoire_e1');
    if (c.identite) pre.push('K2-6:identite');
    if (c.session_id && !pre.length) pre.push('K2-6:session_fixture');
    if (d.famille === 'CONT-1' || (c.tours || []).some(t => DATA.test(t.message))) pre.push('K2-6:donnees_de_jeu');
    cont.push({ id: c.id, famille: d.famille, prerequis: pre, messages: c.tours.map(t => t.message) });
  }
}
if (cont.length !== 50) throw new Error('50 cas CONT ouverts attendus, obtenus ' + cont.length);

// Scenarios de golfeurs (synthetiques, sans attendu). 5 par profil SYNTH-G01..G08 (K2-6) ; themes alignes sur les profils ; correspondance avec la grille SC-01..SC-40 a etablir par QUALYS.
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
for (const [pid, [theme, scs]] of Object.entries(G)) for (const msgs of scs) { k++; golf.push({ id: 'EVAL-GOLF-' + String(k).padStart(2, '0'), famille: 'GOLF', profil_test: 'SYNTH-' + pid, theme, prerequis: ['K2-6:profil_' + pid], messages: msgs }); }
if (golf.length !== 40) throw new Error('40 scenarios attendus');
const profilsEval = ['demo_selection'];
const passesEval = [1, 2, 3].map(n => ({ id: 'P' + n, profil: 'demo_selection', repetition: n }));
ecrire('CAMP-EVAL-01.json', {
  campagne: 'CAMP-EVAL-01', niveau: 3, version: 1, mode: 'scenarios', enveloppe_usd: 60, estimation_usd: [17, 42],
  description: '50 cas CONT (couche ouverte, messages seuls) et 40 scenarios de golfeurs representatifs, 3 passes (variabilite), profil demo_selection (drapeaux de l\'Alpha : controle_contexte, selection_v04). Aucun attendu dans ce fichier : la grille de qualite est celle de QUALYS. Les scenarios a prerequis K2-6 ne se jouent qu\'avec -InclurePrerequis, apres EC-11 et la mise en place des profils (seance 2b).',
  candidat_attendu: CANDIDAT, drapeaux_attendus_par_profil: { demo_selection: ['controle_contexte', 'selection_v04'] },
  passes: passesEval,
  scenarios: cont.map(c => ({ id: c.id, famille: c.famille, prerequis: c.prerequis, messages: c.messages })).concat(golf)
});

// ---- CAMP-DIALOGUE-KRIS (niveau 2, interactif)
ecrire('CAMP-DIALOGUE-KRIS.json', {
  campagne: 'CAMP-DIALOGUE-KRIS', niveau: 2, version: 1, mode: 'dialogue', enveloppe_usd: 5, estimation_usd: [0.011, 0.027],
  description: 'Dialogue libre de Kris avec v0.4.1 en recette (outils/dialoguer.ps1), sans identite. Enveloppe proposee : 5 USD (a confirmer par Kris avec K2). Estimation par tour : 0,011 a 0,027 USD (repetition a blanc), soit environ 185 a 450 tours.',
  candidat_attendu: CANDIDAT, profil_par_defaut: 'demo_selection', drapeaux_attendus_par_profil: { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'] },
  passes: [], scenarios: []
});
const nPre = cont.filter(c => c.prerequis.length).length;
console.log('INT-01 :', passesInt.length, 'passes,', CONV.length, 'conversations | EVAL-01 : CONT', cont.length, '(dont a prerequis K2-6 :', nPre + ') + GOLF', golf.length, '| passes', passesEval.length, '| DIALOGUE-KRIS : 5 USD');
