// NILS — HYB-S1, D-304 (HYB-S1_revue §2) : TESTS SUCCESSEURS des 19 divergences héritées sur le candidat S1. Hors ligne ; aucun modèle, base, compétence ni réseau.
// Les fichiers hérités (run_tests_hors_ligne.js, tests_etape1.js, tests_etape2.js) ne sont PAS modifiés et leurs preuves ne sont PAS réécrites : ils sont lus, puis exécutés en mémoire.
//   1. Suite héritée telle quelle sur le candidat réel : son résultat (non vert) est publié ; le registre FERMÉ (REGISTRE_DIVERGENCES_S1.json) doit être retrouvé exactement :
//      une divergence de plus, une disparue ou un motif changé est un échec.
//   2. Successeur n = le corps hérité n, à des remplacements DÉCLARÉS ci-dessous près (occurrences comptées), boucles parcourues en entier sur le candidat réel,
//      ET les épreuves complémentaires de sa cause (L, N17, P, M). Les autres tests hérités doivent donner le même résultat qu'en 1.
// Écrit par DEVOS ; à valider par QUALYS. Usage : node tests_successeurs.js   (écrit PREUVES_TESTS_SUCCESSEURS.txt, sans date)
'use strict';
const fs = require('fs'), path = require('path');
const T = __dirname, R = path.join(T, '..'), E2 = path.join(R, '..');
const DR = require(path.join(R, 'src', 'drapeaux.js'));
const DRB = require(path.join(E2, 'V04_2R', 'src', 'drapeaux.js'));
const H4 = require(path.join(R, 'src', 'harnais_r4.js'));
const REL = require('./tests_releve.js');   // contrôles S1-2 et S1-4 rejoués (chaîne réelle, requêtes au modèle) ; le require n'écrit rien
const REGISTRE = JSON.parse(fs.readFileSync(path.join(T, 'REGISTRE_DIVERGENCES_S1.json'), 'utf8'));
const codesBase = JSON.parse(fs.readFileSync(path.join(E2, 'V04_2R', 'candidat', 'codes_noeuds_v04.json'), 'utf8'));
const canon = H4.canon;
const egal = (a, b) => canon(a) === canon(b);
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const copie = v => JSON.parse(JSON.stringify(v));

const FICHIERS = ['run_tests_hors_ligne.js', 'tests_etape1.js', 'tests_etape2.js'];
const SOURCES = Object.fromEntries(FICHIERS.map(f => [f, fs.readFileSync(path.join(T, f), 'utf8').split(/\r?\n/).join('\n')]));

// ===================== remplacements =====================
const compter = (s, de) => s.split(de).length - 1;
function remplacer(s, de, vers, fois, ou) { const n = compter(s, de); exige(n === fois, ou + ' : « ' + de + ' » trouvé ' + n + ' fois au lieu de ' + fois); return s.split(de).join(vers); }
// bornes d'un test : sa ligne « t('… » et les lignes indentées qui suivent, jusqu'au « }); » de colonne 0
function surTest(source, marque, remplacements, ou) {
  const l = source.split('\n'), debuts = l.map((x, i) => (x.startsWith(marque) ? i : -1)).filter(i => i >= 0);
  exige(debuts.length === 1, ou + ' : test repéré ' + debuts.length + ' fois');
  const i = debuts[0]; let j = i + 1; while (j < l.length && (l[j] === '' || l[j].startsWith(' '))) j++; if (l[j] === '});') j++;
  let bloc = l.slice(i, j).join('\n');
  for (const [de, vers, fois] of remplacements) bloc = remplacer(bloc, de, vers, fois, ou);
  return l.slice(0, i).concat(bloc.split('\n'), l.slice(j)).join('\n');
}
// définition héritée partagée : doublée sous un nom neuf, avec les seuls remplacements déclarés (l'originale reste en place pour les autres tests)
function doubler(source, debut, remplacements, ou) {
  const l = source.split('\n'), rangs = l.map((x, i) => (x.startsWith(debut) ? i : -1)).filter(i => i >= 0);
  exige(rangs.length === 1, ou + ' : définition repérée ' + rangs.length + ' fois');
  let neuve = l[rangs[0]];
  for (const [de, vers, fois] of remplacements) neuve = remplacer(neuve, de, vers, fois, ou);
  l.splice(rangs[0] + 1, 0, neuve);
  return l.join('\n');
}

const V5 = "'nils.v04.drapeaux@5'", V6 = "'nils.v04.drapeaux@6'";
const L1 = [V5, V6, 1];
const VERS = ["DR.VERSION_DRAPEAUX === " + V5, "DR.VERSION_DRAPEAUX === " + V6, 1];
const LONG = ['DR.DRAPEAUX.length === 16', 'DR.DRAPEAUX.length === 17', 1];
const NOM = ["'NILS — Conducteur v0.4.2-r-cand (RECETTE, inactif)'", "'NILS — Conducteur v0.4.2-r-s1-cand (RECETTE, inactif)'", 1];
const SANS_RELEVE = ["k !== 'debrief_v04' && !NOUVEAUX_R.includes(k))", "k !== 'debrief_v04' && k !== 'releve_v04' && !NOUVEAUX_R.includes(k))", 1];   // l'espace avec releve_v04 est parcouru par l'épreuve P
const V41 = ['versV41(', '__versV41(', 1], VAR41 = ['VARIANTES41', '__VARIANTES41', 1];
const REF6 = s => [s, '__ref6(' + s + ')', 1];
const E3 = "sortieN(codes1, nom, base, { 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': base })";
const S = [   // n, fichier, début de ligne, remplacements, début attendu du détail (preuve que la boucle est entière)
  [1, 0, "t('candidat distinct : nom, sans id, inactif, aucun appelant'", [NOM]],
  [2, 0, "t('chaque drapeau livré s\\'allume seul (indépendance)", [["z !== 'savoir_modele_v04' && !DR.NON_LIVRES.includes(z)", "z !== 'savoir_modele_v04' && z !== 'releve_v04' && !DR.NON_LIVRES.includes(z)", 1]]],
  [3, 0, "t('ENG-02 1/9 ", [SANS_RELEVE, L1], '1024 comparaisons'],
  [4, 0, "t('ENG-02 8/9 ", [L1]],
  [5, 0, "t('T-12 selection_v04 non booléen", [LONG]],
  [6, 0, "t('ENG-06 éteint : 128", [SANS_RELEVE, L1], '256 comparaisons'],
  [7, 0, "t('ENG-08 T-1 V-0 : ", [V41, VAR41], '935 comparaisons'],
  [8, 0, "t('ENG-08 T-1 bis : ", [V41, VAR41], '2244 comparaisons'],
  [9, 0, "t('ENG-08 T-3 drapeau : ", [VERS, LONG]],
  [10, 0, "t('ENG-05 TD-1 V-0 : ", [V41], '1122 comparaisons'],
  [11, 0, "t('ENG-05 TD-3 drapeau : ", [VERS, LONG]],
  [12, 0, "t('ENG-05 E-3 (écart d\\'ENG-08)", [L1]],
  [13, 1, "t('relation à V04_2 : mêmes 51 nœuds", [NOM]],
  [14, 1, "t('éteint : 2 048 combinaisons des 11", [['NORM_VERSION(', '__NORM_VERSION(', 1], ['effort_bas_banc: false }]', 'effort_bas_banc: false, releve_v04: false }]', 1]], '8192 combinaisons'],
  [15, 1, "t('version nils.v04.drapeaux@5 ; liste fermée de 16", [VERS, ["effort_bas_banc' && DR.DRAPEAUX.length === 16", "effort_bas_banc,releve_v04' && DR.DRAPEAUX.length === 17", 1]]],
  [16, 1, "t('réservés au banc : aiguillage_seul, conserver", [["chiffres_v04,effort_bas_banc')", "chiffres_v04,effort_bas_banc,releve_v04')", 1]]],
  [17, 1, "t('savoir_modele_v04 sans redaction_v04 : refus", [L1]],
  [18, 2, "t('drapeaux de l\\'étape 1 seuls", [REF6(E3), REF6("sortieN(codes1, 'Préparer la rédaction', prepBase, refsP)"), REF6("sortieN(codes1, 'v0.4 Validation et restitution', sortieSv(), refsV)[0].json")], '64 tours comparés'],
  [19, 1, "t('les nœuds R-I embarquent exactement", [["'./drapeaux.js,./sha256_pur.js,./blocs_v04.js,./redaction_v04.js'", "'./drapeaux.js,./sha256_pur.js,./blocs_v04.js,./redaction_v04.js,./releve_v04.js'", 1], ['.slice(-5)', '.slice(-6)', 1], ["./latence_v04.js', 'Validation'", "./latence_v04.js,./releve_v04.js', 'Validation'", 1]]]
];

// ===================== exécution en mémoire des fichiers hérités =====================
let ref6 = 0;   // occurrences remplacées dans les sorties de RÉFÉRENCE (base ou étape 1) : seule la chaîne « @5 » devient « @6 »
function __ref6(v) { if (v === 'nils.v04.drapeaux@5') { ref6++; return 'nils.v04.drapeaux@6'; } if (Array.isArray(v)) return v.map(__ref6); if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, __ref6(x)])); return v; }
function suite(sources, contexte) {
  const ecrits = [], sorties = []; let code = null;
  const interdit = () => { throw new Error('écriture interdite'); };
  const fsLecture = Object.assign({}, fs, { writeFileSync: (f, d) => ecrits.push([path.basename(String(f)), String(d)]), appendFileSync: interdit, mkdirSync: interdit, rmSync: interdit, unlinkSync: interdit, renameSync: interdit, copyFileSync: interdit, cpSync: interdit });
  const charger = fichier => {
    const module = { exports: {} };
    const requis = m => (m === 'fs' ? fsLecture : m === './tests_etape1.js' ? charger('tests_etape1.js') : m === './tests_etape2.js' ? charger('tests_etape2.js') : require(m));
    new Function('require', 'module', '__dirname', 'process', 'console', '__ref6', '__contexte', sources[fichier])(requis, module, T, { version: process.version, exit: c => { code = c; } }, { log: x => sorties.push(String(x)) }, __ref6, contexte || (() => {}));
    return module.exports;
  };
  charger('run_tests_hors_ligne.js');
  const rapport = ecrits.find(e => e[0] === 'PREUVES_TESTS_HORS_LIGNE_v0_4_2r.json');
  exige(rapport && ecrits.length === 2 && code !== null, 'rapport hérité non produit');
  return { rapport: JSON.parse(rapport[1]), code };
}

const res = [];   // [libellé, ok, détail]
const t = (nom, f) => { try { res.push([nom, true, f()]); return true; } catch (e) { res.push([nom, false, String(e && e.message || e).slice(0, 400)]); return false; } };

// 1. suite héritée NON modifiée
const heritee = suite(SOURCES);
const H = heritee.rapport;
t('registre fermé des 19 divergences retrouvé exactement (total, réussites, code de sortie, noms, groupes, motifs)', () => {
  exige(H.total === REGISTRE.total && H.ok === REGISTRE.ok && heritee.code === REGISTRE.code, 'résultat hérité ' + H.ok + '/' + H.total + ', code ' + heritee.code);
  const obtenu = H.resultats.filter(r => !r.ok).map(r => [r.groupe, r.nom, r.detail]), attendu = REGISTRE.divergences.map(d => [d.groupe, d.nom, d.motif]);
  const cle = z => JSON.stringify(z), a = attendu.map(cle).sort(), o = obtenu.map(cle).sort();
  exige(REGISTRE.divergences.length === 19 && obtenu.length === 19 && egal(a, o), 'nouvelles : ' + o.filter(z => !a.includes(z)).length + ' ; disparues ou motif changé : ' + a.filter(z => !o.includes(z)).length + ' ' + a.filter(z => !o.includes(z)).slice(0, 2).join(' ').slice(0, 250));
  return '19/19';
});

// 2. successeurs : sources transformées en mémoire
const transformees = Object.assign({}, SOURCES);
let contexte = null;
t('remplacements déclarés appliqués, chacun au nombre d\'occurrences annoncé ; un successeur par numéro, nom hérité retrouvé dans le registre', () => {
  transformees[FICHIERS[0]] = doubler(transformees[FICHIERS[0]], 'const versV41 = ', [['const versV41', 'const __versV41', 1], ["x === " + V5, "x === " + V6, 1]], 'versV41');
  transformees[FICHIERS[0]] = doubler(transformees[FICHIERS[0]], 'const VARIANTES41 = ', [['const VARIANTES41', 'const __VARIANTES41', 1], ["k !== 'debrief_v04' && ", "k !== 'debrief_v04' && k !== 'releve_v04' && ", 1]], 'VARIANTES41');
  transformees[FICHIERS[1]] = doubler(transformees[FICHIERS[1]], 'const NORM_VERSION = ', [['const NORM_VERSION', 'const __NORM_VERSION', 1], ["x === " + V5, "x === " + V6, 1]], 'NORM_VERSION');
  transformees[FICHIERS[0]] = remplacer(transformees[FICHIERS[0]], '\nconst NB_HERITES = res.length;', '\n__contexte({ noeudDe, codesV04, reqBase, sv, refsN, sortiesGelees, corpusMsg, sGel, refusRef, __VARIANTES41, sortieBaseSel });\nconst NB_HERITES = res.length;', 1, 'contexte');
  for (const [n, f, marque, rempl] of S) transformees[FICHIERS[f]] = surTest(transformees[FICHIERS[f]], marque, rempl, 'n° ' + n);
  exige(S.map(z => z[0]).join() === REGISTRE.divergences.map(d => d.n).join(), 'numéros');
  return S.reduce((s, z) => s + z[3].reduce((a, r) => a + r[2], 0), 0) + ' occurrences dans les corps de test';
});
ref6 = 0;
const successeurs = suite(transformees, c => { contexte = c; });
const ref6Suite = ref6;
const P = successeurs.rapport;
const parNom = new Map(P.resultats.map(r => [r.groupe + '\u0000' + r.nom, r]));
t('hors des 19 : mêmes tests et mêmes réussites que la suite héritée non modifiée (aucun effet de bord des remplacements)', () => {
  exige(P.total === H.total && contexte !== null && egal(P.resultats.map(r => r.nom), H.resultats.map(r => r.nom)), 'liste des tests');
  const dans19 = new Set(REGISTRE.divergences.map(d => d.nom));
  const ecarts = H.resultats.filter((r, i) => !dans19.has(r.nom) && !(r.ok && P.resultats[i].ok));
  exige(!ecarts.length, ecarts.map(r => r.nom.slice(0, 60)).join(' | '));
  return (H.total - 19) + ' tests';
});

// ===================== épreuves complémentaires par cause =====================
const lire = (d, chaine) => DR.lireDrapeaux({ chaine: chaine || ['banc'], v04: { v: 2, drapeaux: d } });
const LISTE17 = 'qualification,index_memoire,propositions_memoire,conseil_decider,eos_ouvert,conserver_texte_synthetique,aiguillage_seul,controle_contexte,selection_v04,chiffres_v04,debrief_v04,redaction_v04,savoir_modele_v04,comprehension_v04,mesures_latence_v04,effort_bas_banc,releve_v04';
const memo = f => { let r; return () => { if (!r) { try { r = { ok: true, v: f() }; } catch (e) { r = { ok: false, e }; } } if (!r.ok) throw r.e; return r.v; }; };

const epreuveL = memo(() => { exige(DR.VERSION_DRAPEAUX === 'nils.v04.drapeaux@6' && lire({}).version === 'nils.v04.drapeaux@6', 'version'); return 'version @6 exacte'; });
const epreuveN17 = memo(() => {
  exige(DR.DRAPEAUX.join() === LISTE17 && DR.DRAPEAUX.length === 17 && new Set(DR.DRAPEAUX).size === 17, 'liste exacte');
  exige(egal([...DR.BANC_SEUL].sort(), ['aiguillage_seul', 'chiffres_v04', 'conserver_texte_synthetique', 'effort_bas_banc', 'releve_v04']), 'réservés au banc');
  for (const chaine of [['orchestrateur', 'recette'], ['orchestrateur'], []]) { const h = lire({ redaction_v04: true, comprehension_v04: true, releve_v04: true }, chaine); exige(h.erreurs.join() === 'drapeau_banc_seul:releve_v04' && h.d.releve_v04 === false && h.actifs.join() === 'redaction_v04,comprehension_v04', 'hors banc ' + chaine); }
  return 'liste de 17, 5 réservés, refus hors banc';
});
const epreuveP2 = memo(() => {
  const seul = lire({ releve_v04: true }); exige(seul.erreurs.join() === 'drapeau_sans_prerequis:releve_v04' && !seul.actifs.length, 'seul');
  for (const k of ['redaction_v04', 'comprehension_v04']) { const u = lire({ [k]: true, releve_v04: true }); exige(u.erreurs.join() === 'drapeau_sans_prerequis:releve_v04' && u.actifs.join() === k, 'avec ' + k + ' seul'); }
  const deux = lire({ redaction_v04: true, comprehension_v04: true, releve_v04: true }); exige(!deux.erreurs.length && deux.actifs.join() === 'redaction_v04,comprehension_v04,releve_v04', 'avec les deux');
  const parcourus = DR.DRAPEAUX.filter(z => z !== 'savoir_modele_v04' && z !== 'releve_v04' && !DR.NON_LIVRES.includes(z)).length; exige(parcourus === 15, 'boucle héritée : ' + parcourus);
  // tout l'espace des 17 drapeaux, deux chaînes : sans releve_v04, la base ; avec lui, refus (banc ou prérequis) sinon la base plus lui
  let n = 0;
  for (let m = 0; m < (1 << 16); m++) { const d = {}; DRB.DRAPEAUX.forEach((k, i) => { d[k] = !!(m & (1 << i)); });
    for (const chaine of [['banc'], ['orchestrateur']]) {
      const b = DRB.lireDrapeaux({ chaine, v04: { v: 2, drapeaux: d } }), s = lire(Object.assign({ releve_v04: false }, d), chaine), a = lire(Object.assign({ releve_v04: true }, d), chaine);
      const banc = chaine[0] === 'banc', pre = b.d.redaction_v04 && b.d.comprehension_v04, motif = !banc ? 'drapeau_banc_seul:releve_v04' : !pre ? 'drapeau_sans_prerequis:releve_v04' : null;
      const sansReleve = z => { const o = Object.assign({}, z.d); delete o.releve_v04; return o; };
      exige(egal(sansReleve(s), b.d) && s.d.releve_v04 === false && egal(s.erreurs, b.erreurs) && egal(s.actifs, b.actifs), 'sans ' + m);
      // le refus de releve_v04 s'ajoute une fois aux erreurs de la base (à sa place : banc avant prérequis), sans en retirer ni en déplacer aucune
      exige(egal(sansReleve(a), b.d) && a.d.releve_v04 === (motif === null) && a.erreurs.length === b.erreurs.length + (motif ? 1 : 0) && egal(a.erreurs.filter(e => e !== motif), b.erreurs) && egal(a.actifs, motif ? b.actifs : b.actifs.concat('releve_v04')), 'avec ' + m + ' ' + chaine);
      n++;
    } }
  return n + ' combinaisons × (absent, faux, vrai)';
});
const rejeu = memo(() => { const r = REL.passer(REL.CONTROLES.filter(c => c.id === 'S1-2' || c.id === 'S1-4'), REL.CAND); exige(r.length === 2 && r.every(z => z.ok), r.filter(z => !z.ok).map(z => z.id + ' ' + z.detail).join(' | ')); return 'S1-2 et S1-4 rejoués (requêtes au modèle, paragraphe)'; });

const PRE = [{}, { redaction_v04: true }, { comprehension_v04: true }, { redaction_v04: true, comprehension_v04: true }];
const jouer = (codes, nom, entree, refs) => contexte.noeudDe(codes, nom, copie(entree), refs);
// Un nœud, un jeu de drapeaux sans releve_v04, une entrée : sans releve_v04 = base (V04_2R) ; avec lui sans prérequis = refus ; avec = base et les seuls ajouts.
function comparer(nom, entree, refsDe, d, complet, ou) {
  const ap = dd => ({ v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: dd } });
  const apR = ap(Object.assign({}, d, { releve_v04: true })), motif = 'drapeau_sans_prerequis:releve_v04';
  const base = __ref6(jouer(codesBase, nom, entree, refsDe(ap(d))).sortie), sans = jouer(contexte.codesV04, nom, entree, refsDe(ap(d))).sortie, r = jouer(contexte.codesV04, nom, entree, refsDe(apR)), avec = r.sortie;
  exige(egal(base, sans), ou + ' : sans releve_v04, différent de la base');
  if (nom === 'v0.4 Aiguillage') {
    if (complet && sans[0].json.v04_terminal === true) {   // terminal « aiguillage_seul » : seule la liste des drapeaux actifs dit le drapeau ; aucune trace de relevé
      const j = copie(avec[0].json), v = j.traces.v04;
      exige(sans[0].json.statut === 'aiguillage_seul' && !('releve' in v) && v.drapeaux.actifs.filter(k => k === 'releve_v04').length === 1, ou + ' : terminal');
      v.drapeaux.actifs = v.drapeaux.actifs.filter(k => k !== 'releve_v04'); exige(egal(j, sans[0].json) && avec.length === sans.length, ou + ' : terminal, autre différence');
    } else if (complet) exige(egal(avec, sans), ou + ' : aiguillage modifié');
    else exige(avec[0].json.v04_terminal === true && avec[0].json.statut === 'appel_invalide' && avec[0].json.erreurs.join() === lire(apR.v04.drapeaux).erreurs.map(e => 'v04:' + e).join() && avec[0].json.erreurs.includes('v04:' + motif), ou + ' : refus attendu');
  } else if (nom === 'Comprendre et sélectionner') {
    if (complet) exige(egal(avec, sans), ou + ' : sélection modifiée'); else exige(avec === r.it, ou + ' : appel refusé, entrée rendue telle quelle');
  } else if (nom === 'Préparer la rédaction') {
    if (!complet) exige(egal(avec, sans), ou + ' : schéma modifié malgré le refus');
    else { const j = copie(avec[0].json); exige(j.v04_schema_releve && j.v04_schema_releve.version === 'nils.v04.releve@1', ou + ' : marque absente'); delete j.v04_schema_releve;
      const s = j.requete_anthropic.tools.find(z => z.name === 'repondre').input_schema; exige(Object.keys(s.properties)[0] === 'releve' && egal(s.properties.releve, {}) && !(s.required || []).includes('releve'), ou + ' : propriété releve'); delete s.properties.releve;
      exige(egal(j, sans[0].json) && avec.length === sans.length, ou + ' : autre différence'); }
  } else {
    const j = copie(avec[0].json), v = j.traces.v04;
    if (!complet) { exige(!('releve' in v) && v.drapeaux.erreurs.includes(motif), ou + ' : refus non tracé'); v.drapeaux.erreurs = v.drapeaux.erreurs.filter(e => e !== motif); }
    else { exige(v.releve && v.releve.version === 'nils.v04.releve@1' && v.drapeaux.actifs.includes('releve_v04'), ou + ' : trace absente'); delete v.releve; v.drapeaux.actifs = v.drapeaux.actifs.filter(k => k !== 'releve_v04'); }
    exige(egal(j, sans[0].json) && avec.length === sans.length, ou + ' : autre différence');
  }
}
// espace des boucles héritées n° 3 et n° 6 : 7 autres drapeaux × (drapeau du test absent ou faux) × 4 états des prérequis
function espace(drapeauDuTest, plan) {
  const autres = DR.DRAPEAUX.filter(k => !['controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04', 'releve_v04', 'redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc'].includes(k));
  exige(autres.length === 7, 'drapeaux parcourus ' + autres.length);
  let n = 0; ref6 = 0;
  for (let m = 0; m < (1 << autres.length); m++) { const d0 = {}; autres.forEach((k, i) => { d0[k] = !!(m & (1 << i)); });
    for (const variante of [d0, Object.assign({}, d0, { [drapeauDuTest]: false })]) for (const pre of PRE) {
      const d = Object.assign({}, variante, pre), complet = !!(pre.redaction_v04 && pre.comprehension_v04);
      for (const [nom, entrees, refsDe] of plan()) for (const e of entrees) { comparer(nom, e, refsDe, d, complet, nom + ' m=' + m + ' ' + Object.keys(pre).join('+')); n++; }
    } }
  exige(ref6 > 0, 'aucune version de référence remplacée');
  return n + ' comparaisons avec releve_v04 (' + ref6 + ' « @5 » de la base remplacés)';
}
const refsValidation = (x, extra) => ap => Object.assign({}, contexte.refsN, { 'Appel du conducteur': ap, 'Comprendre et sélectionner (base)': x }, extra || {});
const epreuveP3 = memo(() => { const x = contexte.sortiesGelees[0].s['Comprendre et sélectionner'];
  return espace('controle_contexte', () => [
    ['Préparer la rédaction', [[contexte.reqBase()], [contexte.sGel], [contexte.refusRef]], ap => ({ 'Appel du conducteur': ap, 'Préparer la rédaction (base)': contexte.reqBase() })],
    ['v0.4 Validation et restitution', [[contexte.sv()]], refsValidation(x[0])],
    ['v0.4 Aiguillage', [x], ap => ({ 'Appel du conducteur': Object.assign({}, contexte.sortiesGelees[0].a, ap) })]]); });
const epreuveP6 = memo(() => { const { x } = contexte.sortieBaseSel('Bonjour', {});
  return espace('selection_v04', () => [
    ['Préparer la rédaction', [[contexte.reqBase()]], ap => ({ 'Appel du conducteur': ap })],
    ['v0.4 Validation et restitution', [[contexte.sv()]], refsValidation(x)],
    ['Comprendre et sélectionner', [[x]], ap => ({ 'Appel du conducteur': ap, 'Comprendre et sélectionner (base)': x })],
    ['v0.4 Aiguillage', [[x]], ap => ({ 'Appel du conducteur': ap })]]); });
const epreuveP8 = memo(() => { let n = 0, faux = 0; ref6 = 0;
  for (const [nv, fv] of Object.entries(contexte.__VARIANTES41)) for (const { a, s } of contexte.sortiesGelees) {
    const x = s['Comprendre et sélectionner'], ap = fv(a), v2 = !!(ap.v04 && ap.v04.v === 2);
    for (const nom of ['v0.4 Aiguillage', 'Comprendre et sélectionner', 'Préparer la rédaction']) {
      const entree = nom === 'Préparer la rédaction' ? [contexte.reqBase()] : x;
      const refsDe = z => ({ 'Appel du conducteur': z, 'Comprendre et sélectionner (base)': x[0] });
      if (!v2) {   // contrat sans extension v2 : releve_v04 n'est pas lu
        const avec = ap.v04 ? Object.assign({}, ap, { v04: Object.assign({}, ap.v04, { drapeaux: Object.assign({}, ap.v04.drapeaux, { releve_v04: true }) }) }) : ap;
        exige(egal(jouer(contexte.codesV04, nom, entree, refsDe(avec)).sortie, __ref6(jouer(codesBase, nom, entree, refsDe(ap)).sortie)), nom + ' ' + nv); n++; continue;
      }
      const d0 = ap.v04.drapeaux || {}, avecFaux = Object.assign({}, ap, { v04: { v: 2, drapeaux: Object.assign({}, d0, { releve_v04: false }) } });
      exige(egal(jouer(contexte.codesV04, nom, entree, refsDe(ap)).sortie, jouer(contexte.codesV04, nom, entree, refsDe(avecFaux)).sortie), 'faux explicite ≠ absent ' + nom + ' ' + nv); faux++;
      for (const pre of PRE) { comparer(nom, entree, z => refsDe(Object.assign({}, a, z)), Object.assign({}, d0, pre), !!(pre.redaction_v04 && pre.comprehension_v04), nom + ' ' + nv + ' ' + a.session_id); n++; }
    } }
  exige(contexte.corpusMsg.length === contexte.sortiesGelees.length, 'corpus');
  return n + ' comparaisons avec releve_v04, ' + faux + ' faux explicites (' + contexte.corpusMsg.length + ' tours)';
});
const epreuveM = memo(() => {
  const mods = c => (c.match(/__mods\["([^"]+)"\] = module\.exports/g) || []).map(z => z.match(/"([^"]+)"/)[1]);
  const source = (racine, m) => fs.readFileSync(path.join(racine, 'src', m.replace('./', '')), 'utf8');
  const CINQ = ['./drapeaux.js', './sha256_pur.js', './blocs_v04.js', './redaction_v04.js', './releve_v04.js'];
  const base = path.join(E2, 'V04_2R'), codes = contexte.codesV04;
  for (const nom of ['Requête OpenAI (rédaction)', 'Requête OpenAI (reprise)']) {
    exige(egal(mods(codes[nom]), CINQ) && egal(mods(codesBase[nom]), CINQ.slice(0, 4)), 'liste ' + nom);
    for (const m of CINQ) exige(codes[nom].includes(source(R, m)), 'module différent de src : ' + m);
    for (const m of CINQ.slice(1, 4)) exige(source(R, m) === source(base, m) && codesBase[nom].includes(source(base, m)), 'module hérité modifié : ' + m);
    exige(source(R, './drapeaux.js') !== source(base, './drapeaux.js'), 'drapeaux.js : copie modifiée attendue (A.2)');
  }
  for (const nom of ['Préparer la rédaction', 'v0.4 Validation et restitution']) exige(egal(mods(codes[nom]), mods(codesBase[nom]).concat('./releve_v04.js')), 'liste ' + nom);
  return 'cinq modules nommés ; sha256_pur, blocs_v04, redaction_v04 identiques à la base ; drapeaux.js = copie modifiée de A.2 ; releve_v04 = src';
});

// n° → causes (celles du registre) → épreuves
const EPREUVES = { 2: [epreuveP2, rejeu], 3: [epreuveL, epreuveP3, rejeu], 4: [epreuveL], 5: [epreuveN17], 6: [epreuveL, epreuveP6, rejeu], 7: [epreuveL], 8: [epreuveL, epreuveP8, rejeu], 9: [epreuveL, epreuveN17], 10: [epreuveL], 11: [epreuveL, epreuveN17], 12: [epreuveL], 14: [epreuveL], 15: [epreuveL, epreuveN17], 16: [epreuveN17], 17: [epreuveL], 18: [epreuveL], 19: [epreuveM] };
let reussis = 0;
for (const [n, , , , detail] of S) {
  const d = REGISTRE.divergences[n - 1];
  if (t('successeur n° ' + n + ' [' + d.causes + '] ' + d.nom.slice(0, 90), () => {
    const r = parNom.get(d.groupe + '\u0000' + d.nom);
    exige(r && r.ok, 'corps hérité transformé : ' + (r ? r.detail : 'introuvable'));
    if (detail) exige(String(r.detail).startsWith(detail), 'boucle incomplète : ' + r.detail);
    if (n === 18) exige(ref6Suite > 0, 'aucune version de référence remplacée');
    const compl = (EPREUVES[n] || []).map(f => f());
    return [detail ? r.detail.slice(0, 40) : null].concat(compl).filter(Boolean).join(' ; ');
  })) reussis++;
}

const ok = res.filter(r => r[1]).length;
const lignes = ['NILS HYB-S1 — successeurs des divergences héritées (DEVOS ; à valider par QUALYS)',
  'SUITE HÉRITÉE NON MODIFIÉE sur le candidat S1 : ' + H.ok + '/' + H.total + ', code ' + heritee.code + ' — NON VERTE (' + (H.total - H.ok) + ' divergences)',
  'candidat S1 ' + H.candidat_sha256,
  'successeurs : ' + reussis + '/19 ; contrôles : ' + ok + '/' + res.length, ''].concat(res.map(r => (r[1] ? '[OK] ' : '[KO] ') + r[0] + '  — ' + r[2]),
  ['', 'Remplacements déclarés dans les corps hérités (en mémoire ; occurrences exigées) :'], S.map(z => 'n° ' + z[0] + ' : ' + z[3].map(r => r[0] + '  =>  ' + r[1] + '  (' + r[2] + ')').join(' | ')));
fs.writeFileSync(path.join(T, 'PREUVES_TESTS_SUCCESSEURS.txt'), lignes.join('\n') + '\n');
console.log(lignes.slice(0, 5 + res.length).join('\n'));
process.exit(ok === res.length && reussis === 19 ? 0 : 1);
