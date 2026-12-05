// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----
const __mods = {};
const __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — drapeaux (contrat v0.4 §2). Module pur, sans dépendance.
// Le champ d'extension « v04 » de l'appel porte { v: 2, drapeaux, qualification }. Absent, ou v04.v ≠ 2 : contrat v0.3.2 strict, aucun drapeau lu.
// L'enveloppe reste v = 1 : le nœud gelé « Lire l'appel » refuse v ≠ 1 et son code doit rester identique (V-0). Écart E-1 au contrat v0.4 §2, à arbitrer.
// AV-1 / ENG-02 : 8e drapeau « controle_contexte » (faux par défaut, non réservé au banc) : garde v0.4 sur le carnet servi.
// ENG-06 : 9e drapeau « selection_v04 » (faux par défaut, non réservé au banc) : corrections de sélection S-1 à S-4 (R-SEL-1, R-5.1), nœud « Comprendre et sélectionner ».
// ENG-08 : 10e drapeau « chiffres_v04 » (faux par défaut, RÉSERVÉ AU BANC) : trace traces.v04.chiffres (chiffres citables et leur source, M8), nœud « v0.4 Validation et restitution ».
// ENG-05 partie A (K-1 accordé, D-089) : 11e drapeau « debrief_v04 » (faux par défaut, NON réservé au banc) : sélection de « debrief » sur une demande explicite de débrief d'une partie ; mode fixé dans le code (DEBRIEF_APPEL, livré « desactive »).
// ENG-09 (AV-1 v1.3, L-1, D-103 K3 accordé) : VERSION_DRAPEAUX @5, liste fermée de 16 (les 11 de @4 puis, dans l'ordre de L-1, les cinq nouveaux).
//   ÉTAPE 1 (lots L, R, P) : « redaction_v04 » (R, non réservé au banc), « savoir_modele_v04 » (P, non réservé au banc, EXIGE redaction_v04), « mesures_latence_v04 » (L, non réservé au banc).
//   ÉTAPE 2 (lots C, B), livrés : « comprehension_v04 » (C, non réservé au banc), « effort_bas_banc » (B, RÉSERVÉ AU BANC).
// Liste FERMÉE : un drapeau inconnu en v = 2 est une erreur d'appel (aucun comportement deviné).
'use strict';
const VERSION_DRAPEAUX = 'nils.v04.drapeaux@5';
const DRAPEAUX = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04',
  'redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc'];
// Drapeaux réservés au banc (chaine[0] === 'banc') : refusés hors banc.
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique', 'chiffres_v04', 'effort_bas_banc'];
// Drapeaux nommés par le contrat mais non livrés : allumés, l'appel est refusé. Étape 2 : tous livrés, liste vide (« effort_bas_banc » reste réservé au banc).
const NON_LIVRES = [];
// Prérequis : drapeau → drapeau exigé (AV-1 v1.3, L-1).
const PREREQUIS = { savoir_modele_v04: 'redaction_v04' };

function lireDrapeaux(appel) {
  const a = appel || {};
  const ext = a.v04 && typeof a.v04 === 'object' && !Array.isArray(a.v04) ? a.v04 : null;
  const v2 = !!ext && ext.v === 2;
  const d = {}; DRAPEAUX.forEach(k => { d[k] = false; });
  const erreurs = [];
  if (!v2) return { v2: false, d, actifs: [], erreurs, version: VERSION_DRAPEAUX };
  const src = ext.drapeaux === undefined ? {} : ext.drapeaux;
  if (src === null || typeof src !== 'object' || Array.isArray(src)) erreurs.push('drapeaux_non_objet');
  else for (const [k, val] of Object.entries(src)) {
    if (!DRAPEAUX.includes(k)) { erreurs.push('drapeau_inconnu:' + String(k).slice(0, 40)); continue; }
    if (typeof val !== 'boolean') { erreurs.push('drapeau_non_booleen:' + k); continue; }
    d[k] = val;
  }
  const banc = Array.isArray(a.chaine) && a.chaine[0] === 'banc';
  for (const k of BANC_SEUL) if (d[k] && !banc) { erreurs.push('drapeau_banc_seul:' + k); d[k] = false; }
  for (const k of NON_LIVRES) if (d[k]) { erreurs.push('drapeau_non_livre:' + k); d[k] = false; }
  for (const [k, pre] of Object.entries(PREREQUIS)) if (d[k] && !d[pre]) { erreurs.push('drapeau_sans_prerequis:' + k); d[k] = false; }
  return { v2: true, d, actifs: DRAPEAUX.filter(k => d[k]), erreurs, version: VERSION_DRAPEAUX };
}
module.exports = { lireDrapeaux, DRAPEAUX, BANC_SEUL, NON_LIVRES, PREREQUIS, VERSION_DRAPEAUX };

__mods["./drapeaux.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.1-cand — corrections de sélection derrière le drapeau « selection_v04 » (ENG-06, contrat v1.1).
// Module pur, CommonJS, sans dépendance, sans horloge, sans réseau. Ne modifie jamais son entrée.
// Entrée : la sortie du nœud gelé « Comprendre et sélectionner (base) » (code identique à CS). Sortie : { json, corrections }.
// Ordre d'application : S-4, S-1, S-3, S-2. Les lignes citées « CS l. N » sont celles de
// docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js
// (identiques dans l'export gelé 792622d8… et dans le candidat v0.4.0).
// R-SEL-1 : le contexte complète le message, il ne le remplace pas. La compétence des appels, le thème, le sujet, le registre,
// lecture_code et refuses ne changent jamais (aucune question n'est ajoutée : principe 4).
'use strict';
const VERSION_SELECTION = 'nils.v04.selection@2';

// ---- recopies à l'identique de CS (ligne source indiquée) ----
// CS l. 9 : normalisation du message (la plage [̀-ͯ] est celle des diacritiques combinants du source).
const normaliser = msg => ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 38 : objectif d'index.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
// CS l. 67 : refus qui nomme un secteur.
const RE_SECTEUR_REFUS = / (?:pas|plus|sans) d (?:exercices?|exos?) (?:de|du|sur le|pour le|pour les|au) (petit jeu|putting|putt|putts|chip|chips|approches?|bunker|driver|drive|fers?) /;
// CS l. 88, 89 : demande d'exercice, demande de compréhension (L.detail est lu dans lecture_code.L).
const RE_VEUT_EXERCICE = / (exercice|exo|m entrainer|entrainement|travailler|seance|routine d entrainement) /;
const RE_VEUT_COMPRENDRE = / (pourquoi|comment|explique|c est quoi|que faire|quoi faire|corriger|ameliorer|conseil|astuce|aide) /;
// CS l. 96 : besoin de données.
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
// CS l. 134 : question sur « l'exercice ».
const RE_SUR_EXERCICE = / (l exercice|cet exercice|ton exercice|l exo|combien de fois|combien de repetitions|repetitions|series|le refaire|je le fais) /;
// CS l. 169 : désignation explicite de la carte (les mots « revenons » et « reviens » en sont exclus : ce sont eux que S-3 écarte).
const RE_CARTE_EXPLICITE = / (ma carte|cette carte|sur la carte|de la carte|ce tour la|cette partie) /;
// CS l. 115 : secteur d'un symptôme.
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : null);
const GEN = { putting: 'PUT-00', petit_jeu: 'PJ-00' };   // symptôme générique d'un secteur (CS l. 78-84 : PUT-00, PJ-00)
const J_RE_SCORES = / (scores?|repartition|moyennes?|birdies|doubles|bogeys) /, J_RE_PAS_SCORES = / (perds|faible|progresser|objectif|passer) /, J_RE_DOSSIER = / (objectif|progresser|passer|baisser mon index) /;   // CS l. 173, 175

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const ART = '(?:le |les |tous les |chaque |ce |du )?';
const RE_CONTRAINTE = j => [
  new RegExp(' (?:pas|sauf|jamais|plus|ni|indispo|indisponible|impossible) (?:dispo |disponible |libre |possible )?' + ART + j),
  new RegExp(' (?:je ne peux pas|je peux pas|je ne pourrai pas|je pourrai pas|je ne pourrais pas|je pourrais pas)(?: [a-z]+){0,2} ' + ART + j),
  new RegExp(' (?:je travaille|je bosse|je taffe|j ai boulot|je suis au (?:boulot|travail)|je suis pris|je suis occupe) ' + ART + j),
  new RegExp(' ' + j + 's? (?:je (?:ne )?(?:peux|pourrai|suis) pas|je bosse|je taffe|je suis au (?:boulot|travail)|je suis pris|je suis occupe|c est (?:pas possible|impossible|mort|complique)|pas possible|impossible|je travaille (?!(?:mon|ma|mes|le|la|les|au|sur|un|une|du|des) ))')
];
const RE_DISPO = j => [
  new RegExp(' (?:je peux|je pourrai|dispo|disponible|libre|j ai le temps|j ai du temps|je suis la)(?: [a-z]+){0,4} ' + ART + j),
  new RegExp(' ' + j + 's? (?:je peux|je suis dispo|je suis disponible|je suis libre|c est bon|ca me va|oui) ')
];
const RE_ENGAGEMENT_MSG = / (compet\w*|tournoi|grand prix| gp |epreuve|inscri\w*|cours|lecon|rendez vous|rdv|stage|match|interclubs?|prevu|reserve\w*|depart a) /;
const RE_ENGAGEMENT_JOUR = j => [new RegExp(' ' + j + 's? \\d'), new RegExp(' ' + j + ' prochain'), new RegExp(' ce ' + j)];
const RE_HABITUDE_MSG = / (je joue|on joue|je m entraine|on s entraine|je travaille|je fais|je pratique|je vais au (?:practice|golf|club)|d habitude|habituellement|en general|souvent|toujours) /;
const RE_HABITUDE_JOUR = j => new RegExp(' (?:le|les|tous les|chaque) ' + j);

// Classement d'un jour (R-5.1) : la première classe qui correspond l'emporte. Retourne 'contrainte' | 'dispo' | 'engagement' | 'habitude' | null.
function classerJour(n, j) {
  if (RE_CONTRAINTE(j).some(re => re.test(n))) return 'contrainte';
  if (RE_DISPO(j).some(re => re.test(n))) return 'dispo';
  if (RE_ENGAGEMENT_MSG.test(n) || RE_ENGAGEMENT_JOUR(j).some(re => re.test(n))) return 'engagement';
  if (RE_HABITUDE_MSG.test(n) && RE_HABITUDE_JOUR(j).test(n)) return 'habitude';
  return null;
}
const egalListes = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]);
const listeJours = v => (Array.isArray(v) ? v.filter(z => typeof z === 'string') : []);

function corrigerSelection(x) {
  const rien = { json: x, corrections: [] };
  if (!x || typeof x !== 'object' || x.valide === false || typeof x.message !== 'string') return rien;
  const lc = x.lecture_code;
  if (!lc || typeof lc !== 'object' || lc.erreur) return rien;
  if (!Array.isArray(x.appels) || !Array.isArray(x.ops_code)) return rien;
  const n = normaliser(x.message), t = re => re.test(n);
  const S = x.session && typeof x.session === 'object' ? x.session : {};
  const faits = Array.isArray(S.faits) ? S.faits : [];
  const fait = k => { const f = faits.find(f => f && f.cle === k); return f ? f.valeur : undefined; };
  const L = lc.L && typeof lc.L === 'object' ? lc.L : {};
  const sec = lc.secteur || null, sym = lc.symptome || null;
  const refusCeTour = Array.isArray(lc.refus_ce_tour) ? lc.refus_ce_tour : [];
  const mSecteurRefus = n.match(RE_SECTEUR_REFUS);
  const veutExercice = t(RE_VEUT_EXERCICE), veutComprendre = t(RE_VEUT_COMPRENDRE) || !!L.detail;
  const index = fait('index') ?? null;
  const exServis = faits.filter(f => f && /^eos_exercice_/.test(String(f.cle)) && f.valeur && typeof f.valeur === 'object');   // CS l. 133
  const surExercice = t(RE_SUR_EXERCICE);
  let appels = x.appels, ops = x.ops_code;
  const corrections = [];
  const sortieAppel = a => ({ capacite: a.capacite, symptome: a.parametres && a.parametres.symptome !== undefined ? a.parametres.symptome : null });
  const protegesS4 = new Set();   // positions des appels produits par S-4 : S-1 ne s'y applique jamais

  // Exercice du secteur satisfaisant R-8.1 (b) : symptôme nul, égal à sym, ou sym générique du secteur.
  const exerciceReprenable = s => {
    if (!s) return null;
    const ex = exServis.find(f => f.cle === 'eos_exercice_' + s);
    if (!ex) return null;
    const ps = ex.valeur.parametres && ex.valeur.parametres.symptome;
    return (ps === null || ps === undefined || ps === sym || sym === GEN[s]) ? ex : null;
  };
  const appelReprise = ex => ({ competence: 'eos', capacite: 'eos.consulter', parametres: { ...(ex.valeur.parametres || {}), index }, justification: 'suite : exercice ' + (ex.valeur.nom || ex.valeur.id) + ' déjà servi' });   // CS l. 139
  const appelNouvelExercice = () => ({ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome: sym, index }, justification: 'message : exercice ' + sec });   // CS l. 183
  const remplacer = (i, a) => { appels = appels.slice(); appels[i] = a; };

  // ---- S-4 (R-8.2) : diagnostic ouvert face à un autre secteur nommé avec une demande ----
  const PREF_Q = 'réponse à la question EOS ';
  const iQ = appels.findIndex(a => a && a.capacite === 'eos.consulter' && typeof a.justification === 'string' && a.justification.startsWith(PREF_Q));
  if (iQ >= 0) {
    const qid = appels[iQ].justification.slice(PREF_Q.length);
    const questions = Array.isArray(S.questions) ? S.questions : [];
    const q = questions.find(z => z && z.id === qid);
    const opRep = ops.some(o => o && o.op === 'repondre' && o.question_id === qid);
    const sq = q ? ((q.secteur && q.secteur !== 'autre') ? q.secteur : secteurDe(q.symptome)) : null;
    const demande = veutExercice || !!L.programme || veutComprendre;
    if (q && opRep && sq && sec && sec !== sq && demande && !L.emotion && !refusCeTour.length && !mSecteurRefus) {
      const ex = surExercice ? exerciceReprenable(sec) : null;
      const nouveau = ex ? appelReprise(ex)
        : (veutExercice || L.programme) ? appelNouvelExercice()
        : { competence: 'eos', capacite: 'eos.rechercher', parametres: { question: x.message, theme: sec }, justification: 'message : question technique ' + sec };   // CS l. 184
      if (!appels.some((a, i) => i !== iQ && a && a.capacite === nouveau.capacite)) {
        corrections.push({ regle: 'S-4', avant: sortieAppel(appels[iQ]), apres: sortieAppel(nouveau), question_ouverte: true });
        remplacer(iQ, nouveau); protegesS4.add(iQ);
        ops = ops.filter(o => !(o && o.op === 'repondre' && o.question_id === qid));   // la question reste ouverte
      }
    }
  }

  // ---- S-1 (R-8.1) : reprise d'un exercice servi quand le message nomme un secteur ----
  const PREF_S = 'suite : exercice ';
  const iS = appels.findIndex((a, i) => !protegesS4.has(i) && a && a.capacite === 'eos.consulter' && typeof a.justification === 'string' && a.justification.startsWith(PREF_S));
  if (iS >= 0 && sec) {
    if (!exerciceReprenable(sec)) {   // (c) aucun exercice du secteur, ou (d) autre symptôme non nul
      const nouveau = appelNouvelExercice();
      corrections.push({ regle: 'S-1', avant: sortieAppel(appels[iS]), apres: sortieAppel(nouveau) });
      remplacer(iS, nouveau);
    }
  }

  // ---- S-3 (R-9.1) : retour à la carte face à une autre cible data ----
  const iC = appels.findIndex(a => a && a.capacite === 'data.analyse_carte' && a.justification === 'retour à la carte analysée');
  if (iC >= 0) {
    const mObj = n.match(RE_OBJ);
    if (!t(RE_CARTE_EXPLICITE) && (t(RE_BESOINS_DATA) || mObj)) {
      const indexCorrige = ops.find(o => o && o.op === 'corriger' && o.cle === 'index');
      const voulus = [];   // CS l. 173-177
      if (t(J_RE_SCORES) && !t(J_RE_PAS_SCORES)) voulus.push({ competence: 'data', capacite: 'data.repartition_scores', parametres: {}, justification: 'message : ses scores' });
      else {
        if ((mObj || t(J_RE_DOSSIER)) && (fait('index') === undefined || indexCorrige)) voulus.push({ competence: 'data', capacite: 'data.dossier', parametres: { index_declare: indexCorrige ? indexCorrige.valeur : (fait('index') ?? null) }, justification: 'message : objectif d\'index' });
        voulus.push({ competence: 'data', capacite: 'data.ou_je_perds', parametres: {}, justification: 'message : où il perd des coups' });
      }
      const reste = appels.filter((a, i) => i !== iC);
      const inseres = [];
      for (const v of voulus) {
        if (reste.length + inseres.length >= 3) break;   // CS l. 100 : plafond de 3, aucun autre appel retiré
        if (reste.some(a => a && a.capacite === v.capacite) || inseres.some(a => a.capacite === v.capacite)) continue;   // CS l. 103
        inseres.push(v);
      }
      corrections.push({ regle: 'S-3', avant: { capacite: appels[iC].capacite }, apres: inseres.map(a => a.capacite) });
      appels = [...appels.slice(0, iC), ...inseres, ...appels.slice(iC + 1)];
    }
  }

  // ---- S-2 (R-5.1) : disponibilité, contrainte, habitude ; l'engagement n'est jamais posé ----
  const classes = {};
  for (const j of JOURS) {
    if (!n.includes(' ' + j)) continue;   // CS l. 54
    const c = classerJour(n, j);
    if (c) classes[j] = c;
  }
  // R-5.1-a (autocorrection) : après un marqueur de correction suivi d'un jour jc, seul le dernier jour compte.
  // Tout jour j ≠ jc présent seulement avant le marqueur est retiré ; jc sans classe reçoit la classe du dernier jour retiré.
  const MARQ = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)';
  const reCorr = new RegExp(' ' + MARQ + ' ' + ART + '(' + JOURS.join('|') + ')', 'g');
  let mc = null, mm;
  while ((mm = reCorr.exec(n)) !== null) { mc = { p: mm.index, jc: mm[1] }; reCorr.lastIndex = mm.index + 1; }
  if (mc) {
    let dernier = null, posDernier = -1;
    for (const j of JOURS) {
      if (j === mc.jc) continue;
      const pos = n.lastIndexOf(' ' + j);
      if (pos < 0 || pos >= mc.p) continue;   // absent, ou présent aussi après le marqueur
      if (classes[j] && pos > posDernier) { dernier = classes[j]; posDernier = pos; }
      delete classes[j];
    }
    if (!classes[mc.jc] && dernier) classes[mc.jc] = dernier;
  }
  const D = [], C = [], H = [];
  for (const j of JOURS) {
    const c = classes[j];
    if (c === 'dispo') D.push(j); else if (c === 'contrainte') C.push(j); else if (c === 'habitude') H.push(j);
  }
  const pref = k => { const p = Array.isArray(S.preferences) ? S.preferences.find(z => z && z.cle === k) : null; return p ? listeJours(p.valeur) : []; };
  const Detat = pref('disponibilites'), Cetat = pref('indisponibilites');
  const calcule = [];
  if (D.length) calcule.push(['disponibilites', D]);
  else if (C.some(j => Detat.includes(j))) calcule.push(['disponibilites', Detat.filter(j => !C.includes(j))]);
  if (C.length) calcule.push(['indisponibilites', C]);
  else if (D.some(j => Cetat.includes(j))) calcule.push(['indisponibilites', Cetat.filter(j => !D.includes(j))]);
  if (H.length) calcule.push(['habitudes_entrainement', H]);
  const iB = ops.findIndex(o => o && o.op === 'preference' && o.cle === 'disponibilites');
  const B = iB >= 0 ? ops[iB] : null;
  const identique = calcule.length === 1 && calcule[0][0] === 'disponibilites' && B && egalListes(calcule[0][1], B.valeur);
  const rienABase = !calcule.length && !B;
  if (!identique && !rienABase) {
    ops = ops.filter(o => !(o && o.op === 'preference' && o.cle === 'disponibilites'));
    for (const [cle, valeur] of calcule) ops = [...ops, { op: 'preference', cle, valeur }];
    corrections.push({ regle: 'S-2', cles: calcule.map(z => z[0]), retire_base: !!B });
  }

  if (!corrections.length) return rien;
  return { json: { ...x, appels, ops_code: ops }, corrections };
}
module.exports = { corrigerSelection, normaliser, classerJour, VERSION_SELECTION, JOURS, RECOPIES: { RE_OBJ, RE_SECTEUR_REFUS, RE_VEUT_EXERCICE, RE_VEUT_COMPRENDRE, RE_BESOINS_DATA, RE_SUR_EXERCICE, RE_CARTE_EXPLICITE } };

__mods["./selection_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-cand — sélection de « debrief » derrière le drapeau « debrief_v04 » (ENG-05 partie A, contrat v1.1, lecture ; règles de la v1 §2 à §3).
// Module PUR, CommonJS, sans dépendance, sans horloge (aucun objet de date, aucune lecture de l'environnement), sans réseau. Ne modifie jamais son entrée.
// Entrée : la sortie du nœud gelé « Comprendre et sélectionner (base) », corrigée par ENG-06 si selection_v04 est allumé. Sortie : { json, trace }.
// Mode (constante de code, JAMAIS un paramètre de l'appelant : D-085, R-16) : « desactive » (livré) ou « reel ».
//   desactive : la décision est calculée et tracée, aucun appel « debrief.* » n'est émis, json === x (même objet).
//   reel      : ajoute, selon les règles D-1 et D-2, l'appel « debrief » (et, si absent, « data.analyse_carte » avant lui) ; recalcule registre, thème, demande_simple, sujet_id et les opérations de sujet.
// Les lignes citées « CS l. N » sont celles de docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js
// (code identique à celui du nœud gelé « (base) »). Les recopies sont à l'identique ; un test les compare au code gelé.
// L'horloge : « auj » (AAAA-MM-JJ, date de Paris) est INJECTÉ. Le nœud le dérive de t0 (horloge du nœud gelé « Lire l'appel », déjà dans le flux) par aujDepuis().
// La trace ne contient jamais : texte du message, date, valeur, identifiant de joueur, de session ou de question.
'use strict';
const VERSION_DEBRIEF = 'nils.v04.debrief@1';
const DEBRIEF_APPEL = 'desactive';                         // liste fermée : 'desactive' | 'reel'. Passage en « reel » : une ligne, nouvelle empreinte, avis SECURITY (contrat §4.2).
const CAPACITE_DEBRIEF = 'debrief.dossier_epreuve';        // [H, provisoire] : confirmé ou remplacé par la fiche d'interface P-1 (contrat v1.1 §3).
const MODES = ['desactive', 'reel'];
const MOTIFS = ['desactive', 'plafond', 'ecriture_non_disponible', 'negation', 'question_generale', 'tiers', 'hors_portee_pluriel', 'refus_du_joueur', 'autocorrection', 'sans_cible', 'aucun_motif'];   // + 'identite:<motif>'
const CIBLES = ['carte_du_tour', 'message', 'etat', 'derniere'];
const ETATS_DATA = ['deja_presente', 'ajoutee', 'refusee', 'non_ajoutee_plafond'];

// ---- recopies à l'identique de CS (ligne source indiquée) ----
// CS l. 9 : normalisation du message (la plage est celle des diacritiques combinants du source, écrite ici en séquences d'échappement).
const normaliser = msg => ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 38 : objectif d'index.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
// CS l. 87 : vocabulaire technique ; CS l. 96 : besoin de données.
const RE_TECHNIQUE = / (slice|hook|fade|draw|drive|driver|fer|fers|hybride|bois|swing|trajectoire|grip|posture|contact|tete de club|chemin|face) /;
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
// CS l. 166 : demande portant sur plusieurs parties.
const RE_PLURIEL = / (dernieres|derniers|\d+ dernieres|\d+ derniers|saison|mes cartes|mes parties|mes tours|annee) /;
// CS l. 151-165 : date d'une carte. « auj » est injecté (AAAA-MM-JJ) ; aucun objet de date : le calendrier civil est calculé par jours depuis le 1970-01-01.
const MOIS = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
const joursDepuis = (y, m, d) => { const yy = m <= 2 ? y - 1 : y, era = Math.floor(yy / 400), yoe = yy - era * 400, mp = (m + 9) % 12, doy = Math.floor((153 * mp + 2) / 5) + d - 1, doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy; return era * 146097 + doe - 719468; };
const civilDe = z0 => { const z = z0 + 719468, era = Math.floor(z / 146097), doe = z - era * 146097, yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365), doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153), d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9; return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d }; };
const iso = z => { const c = civilDe(z); return String(c.y).padStart(4, '0') + '-' + String(c.m).padStart(2, '0') + '-' + String(c.d).padStart(2, '0'); };
const FORME_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
function dateCarte(n, msg, auj) {
  const t = re => re.test(n);
  const a0 = FORME_DATE.exec(typeof auj === 'string' ? auj : ''), aujJ = a0 ? joursDepuis(+a0[1], +a0[2], +a0[3]) : null;
  const m1 = n.match(/ (?:le |du |au )?(\d{1,2})(?:er)? (janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?: (20\d\d))? /);
  const m2d = n.match(/ (\d{1,2}) (\d{1,2})(?: (20\d\d))? /) && /\d{1,2}\/\d{1,2}/.test(msg) ? msg.match(/(\d{1,2})\/(\d{1,2})(?:\/(20\d\d))?/) : null;
  let j = null, mo = null, a = null;
  if (m1) { j = +m1[1]; mo = MOIS[m1[2]]; a = m1[3] ? +m1[3] : null; } else if (m2d) { j = +m2d[1]; mo = +m2d[2]; a = m2d[3] ? +m2d[3] : null; }
  else if (t(/ avant hier /)) return aujJ === null ? null : iso(aujJ - 2);
  else if (t(/ hier /)) return aujJ === null ? null : iso(aujJ - 1);
  if (!j || !mo || mo > 12 || j > 31) return null;
  if (!a && aujJ === null) return null;   // année inconnue et date du jour inconnue : non résolu (jamais deviné)
  let z = joursDepuis(a || +a0[1], mo, j);
  if (!a && z > aujJ) z = joursDepuis(+a0[1] - 1, mo, j);
  const c = civilDe(z);
  return c.d === j && c.m === mo ? iso(z) : null;
}
// date de Paris (AAAA-MM-JJ) d'un instant en millisecondes, comme CS l. 152 (fuseau Europe/Paris, locale « sv-SE »), sans lire l'horloge : t0 est fourni par le flux.
function aujDepuis(t0) {
  if (typeof t0 !== 'number' || !Number.isFinite(t0)) return null;
  try { const s = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(t0); return FORME_DATE.test(s) ? s : null; } catch (e) { return null; }
}

// ---- motifs (liste fermée, nils.v04.debrief@1) ----
const MOT = / debrief\w* /;
const POINT = / (fais|faire|faisons|on fait|on peut faire) (le|un) (point|bilan) (sur|de) (ma|mon|cette|la|le) (derniere |dernier )?(partie|tour|carte|compet\w*) /;
const DESIGNE_MOT = / (ma|mon|cette|la|le) (derniere |dernier )?(partie|tour|carte|compet\w*|score) /;
const DESIGNE_PRONOM = / (la debrief\w*|on la debrief\w*|debrief\w* la) /;
const ECRITURE_VERBE = / (enregistr\w*|not\w*|gard\w*|sauvegard\w*|ajout\w*|inscri\w*|archiv\w*) /;
const ECRITURE_DANS = / dans (mon|le|ton) debrief\w* /;
const NEGATION_A = / (pas|plus|sans|jamais|aucun) (besoin )?(de |d |du )?(le )?debrief\w* /;
const NEGATION_B = / (ne|n) [a-z ]{0,25}(pas|plus) (de |d )?debrief\w* /;
const GENERAL = / (c est quoi|qu est ce qu\w*|a quoi sert|comment (marche|fonctionne)|tu sais faire|tu fais) [a-z ]{0,20}debrief\w* /;
const TIERS = / (de|du|d) (mon|ma) (fils|fille|femme|mari|pere|mere|frere|soeur|pote|ami|amie|partenaire|copain|copine|coequipier) /;
// MARQ : marqueurs d'autocorrection de R-5.1-a (CONFIRMATIONS ENG-06 §3 ; même liste que selection_v04.js, S-2).
const MARQ_SRC = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)';
const DEMANDE_ANALYSE = / (analyse\w*|score|combien|stats|chiffres|carte) /;
const SUJET_EXPLICITE_A = /^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/, SUJET_EXPLICITE_B = / (autre question|autre sujet) /;   // CS l. 214

// ---- recalcul de registre, thème, sujet (CS l. 195-203 et l. 209-221), sur les appels APRÈS ajout ----
function recalculer(x, n, appels) {
  const lc = x.lecture_code, L = lc.L && typeof lc.L === 'object' ? lc.L : {}, S = x.session && typeof x.session === 'object' ? x.session : {}, msg = x.message;
  const t = re => re.test(n);
  const sect = lc.secteur || null, technique = t(RE_TECHNIQUE), besoinsData = t(RE_BESOINS_DATA), mObj = n.match(RE_OBJ);
  const estSuite = L.incomprehension || L.synthese || L.cloture;
  let registre = 'conseil';
  if (L.incomprehension) registre = 'reformulation';
  else if (L.synthese || L.court || L.cloture) registre = 'bref';
  else if (L.emotion || L.joie || (L.mental && !appels.length)) registre = 'discussion';
  else if (L.detail) registre = 'explication';
  else if (appels.some(a => a.competence === 'data') && !appels.some(a => a.competence === 'eos')) registre = 'analyse';
  else if (L.programme || L.dispos) registre = 'proposition';
  else if (appels.length === 1 && appels[0].competence === 'calendrier') registre = 'bref';
  else if (!appels.length && !sect && !technique) registre = 'discussion';
  const themeDe = () => appels.length ? appels.map(a => a.competence).sort().join('+') : (L.mental ? 'mental' : L.regles ? 'regles' : L.merite ? 'merite' : (L.joie || L.emotion) ? 'partage' : null);
  const theme = estSuite ? null : themeDe();
  const sujetCourant = S.sujet && S.sujet.id != null ? S.sujet : null;
  let sujetId = sujetCourant ? sujetCourant.id : null;
  const nouveauSujetExplicite = t(SUJET_EXPLICITE_A) || t(SUJET_EXPLICITE_B);
  const continuite = (sujetCourant && theme && (String(sujetCourant.theme || '').split('+').some(z => theme.includes(z)) || theme.split('+').some(z => String(sujetCourant.theme || '').includes(z))));
  const ops = [];
  if (theme && (!sujetCourant || nouveauSujetExplicite || (!continuite && theme !== 'partage'))) {
    if (sujetCourant) ops.push({ op: 'fermer_sujet', sujet_id: sujetCourant.id });
    sujetId = (Number(S.dernier_sujet_id || (sujetCourant ? sujetCourant.id : 0)) || 0) + 1;
    ops.push({ op: 'sujet', id: sujetId, theme, libelle: msg.slice(0, 80), cles: [] });
  }
  const demandeSimple = appels.length === 1 && appels[0].competence === 'calendrier' && registre === 'bref' && !besoinsData && !sect && !technique && !mObj && !L.programme && msg.split(/\s+/).length <= 25;
  return { registre, theme, sujetId, ops, demandeSimple };
}

// ---- décision et, en mode « reel », application ----
function lisible(x) {
  if (!x || typeof x !== 'object' || x.valide === false || typeof x.message !== 'string') return false;
  const lc = x.lecture_code;
  return !!lc && typeof lc === 'object' && !lc.erreur && Array.isArray(x.appels) && Array.isArray(x.ops_code);
}
function selectionnerDebrief(x, opts) {
  const o = opts || {};
  const mode = o.mode === 'reel' ? 'reel' : 'desactive';
  const base = { version: VERSION_DEBRIEF, mode, decision: 'aucune', regle: null, motif: null, capacite: null, emis: false, cible: null, data_analyse_carte: null, sujet_recalcule: false };
  const aucune = motif => ({ json: x, trace: { ...base, motif } });
  if (!lisible(x)) return aucune('aucun_motif');
  const msg = x.message, n = normaliser(msg), t = re => re.test(n);
  const S = x.session && typeof x.session === 'object' ? x.session : {};
  const faits = Array.isArray(S.faits) ? S.faits : [];
  const fait = k => { const f = faits.find(z => z && z.cle === k); return f ? f.valeur : undefined; };
  // CS l. 13-15 et l. 73-74 : refus actifs de la session et refus du tour ; un refus bloque une compétence ou une capacité.
  const refusActifs = (Array.isArray(S.decisions) ? S.decisions : []).filter(d => d && d.nature === 'refus');
  const refusCeTour = x.ops_code.filter(d => d && d.op === 'decision' && d.nature === 'refus');
  const bloque = c => refusActifs.some(d => Array.isArray(d.bloque) && d.bloque.includes(c));
  const bd = d => Array.isArray(d.bloque) ? d.bloque : [];
  const bloqueTour = c => bloque(c) || refusCeTour.some(d => bd(d).includes(c)) || (c.includes('.') && (bloque(c.split('.')[0]) || refusCeTour.some(d => bd(d).includes(c.split('.')[0]))));
  // 1 à 6 : évaluées sur le message entier
  if ((t(ECRITURE_VERBE) && t(MOT)) || t(ECRITURE_DANS)) return aucune('ecriture_non_disponible');
  if (t(NEGATION_A) || t(NEGATION_B)) return aucune('negation');
  if (t(GENERAL)) return aucune('question_generale');
  if (t(TIERS)) return aucune('tiers');
  if (t(RE_PLURIEL)) return aucune('hors_portee_pluriel');
  if (bloqueTour('debrief') || bloqueTour(CAPACITE_DEBRIEF)) return aucune('refus_du_joueur');
  // m : autocorrection (principe 1) — la partie qui suit le DERNIER marqueur, si elle porte le mot ou une demande d'analyse
  const reM = new RegExp(' ' + MARQ_SRC + '(?= )', 'g');
  let mm, dernier = null;
  while ((mm = reM.exec(n)) !== null) dernier = mm;
  let m = n;
  if (dernier) { const apres = n.slice(dernier.index + dernier[0].length); if (MOT.test(apres) || DEMANDE_ANALYSE.test(apres)) m = apres; }
  const mt = re => re.test(m);
  const auj = o.auj;
  const date_msg = dateCarte(m, msg, auj);
  if (dernier && m !== n && !(mt(MOT) || mt(POINT)) && (t(MOT) || t(POINT))) return aucune('autocorrection');
  // cible de contexte : une carte déjà dans la sélection, ou une carte analysée dans l'état
  const iData = x.appels.findIndex(a => a && a.capacite === 'data.analyse_carte');
  const vEtat = fait('derniere_analyse_carte');
  const designe = mt(DESIGNE_MOT) || !!date_msg || mt(DESIGNE_PRONOM);
  const contexte = iData >= 0 || vEtat !== undefined;
  let regle = null;
  if (mt(MOT) && (designe || contexte)) regle = 'D-1';
  else if (mt(POINT)) regle = 'D-2';
  else return aucune(mt(MOT) ? 'sans_cible' : 'aucun_motif');
  // §2.3 cible : une seule partie
  let cible, date = null;
  if (iData >= 0) { cible = 'carte_du_tour'; const p = x.appels[iData].parametres; date = p && typeof p.date === 'string' ? p.date : null; }
  else if (date_msg) { cible = 'message'; date = date_msg; }
  else if (vEtat !== undefined) { cible = 'etat'; date = vEtat && typeof vEtat === 'object' && vEtat.date ? vEtat.date : null; }
  else cible = 'derniere';
  if (date !== null && !(typeof date === 'string' && FORME_DATE.test(date))) date = null;   // jamais un paramètre qui n'est pas une date AAAA-MM-JJ
  // §2.4 combinaison avec data.analyse_carte, plafond de 3 (CS l. 100), identité (CS l. 102)
  const identite = x.identite && typeof x.identite === 'object' ? x.identite : {};
  const retirees = [...(Array.isArray((x.simulation || {}).capacites_retirees) ? x.simulation.capacites_retirees : []), ...(Array.isArray(x.capacites_retirees) ? x.capacites_retirees : [])];   // CS l. 149
  const appelDebrief = { competence: 'debrief', capacite: CAPACITE_DEBRIEF, parametres: date ? { date } : {}, justification: regle === 'D-1' ? "message : débrief d'une partie" : 'message : point sur une partie' };
  const appelData = { competence: 'data', capacite: 'data.analyse_carte', parametres: date ? { date } : {}, justification: 'débrief : chiffres de la carte' };
  let ajouts = [], motif = null, data, refuses = Array.isArray(x.refuses) ? x.refuses : [], refusesModifie = false;
  const places = 3 - x.appels.length;
  const dataBloquee = bloqueTour('data') || bloqueTour('data.analyse_carte') || retirees.includes('data.analyse_carte');
  if (!identite.data_autorisee) {
    motif = 'identite:' + identite.motif; data = iData >= 0 ? 'deja_presente' : 'refusee';
    refuses = [...refuses, { capacite: CAPACITE_DEBRIEF, motif }]; refusesModifie = true;
  } else if (iData >= 0) {
    data = 'deja_presente';
    if (places >= 1) ajouts = [appelDebrief]; else motif = 'plafond';
  } else if (places < 1) { motif = 'plafond'; data = dataBloquee ? 'refusee' : 'non_ajoutee_plafond'; }
  else if (dataBloquee) { data = 'refusee'; ajouts = [appelDebrief]; }
  else if (places >= 2) { data = 'ajoutee'; ajouts = [appelData, appelDebrief]; }
  else { data = 'non_ajoutee_plafond'; ajouts = [appelDebrief]; }
  const emis = ajouts.length > 0;
  if (mode === 'desactive') return { json: x, trace: { ...base, decision: 'debrief', regle, motif: 'desactive', capacite: CAPACITE_DEBRIEF, emis: false, cible, data_analyse_carte: data } };
  const trace = { ...base, decision: 'debrief', regle, motif, capacite: CAPACITE_DEBRIEF, emis, cible, data_analyse_carte: data, sujet_recalcule: emis };
  if (!emis) return { json: refusesModifie ? { ...x, refuses } : x, trace };
  const appels = [...x.appels, ...ajouts];
  const r = recalculer(x, n, appels);
  const ops = x.ops_code, estSujet = z => z && (z.op === 'sujet' || z.op === 'fermer_sujet');
  const i0 = ops.findIndex(estSujet);
  const sansSujet = ops.filter(z => !estSujet(z));
  const opsNeuves = i0 < 0 ? [...sansSujet, ...r.ops] : [...ops.slice(0, i0).filter(z => !estSujet(z)), ...r.ops, ...ops.slice(i0).filter(z => !estSujet(z))];
  return { json: { ...x, appels, ops_code: opsNeuves, sujet_id: r.sujetId, lecture_code: { ...x.lecture_code, registre: r.registre, theme: r.theme, demande_simple: r.demandeSimple } }, trace };
}
module.exports = { selectionnerDebrief, aujDepuis, dateCarte, normaliser, joursDepuis, civilDe, iso, VERSION_DEBRIEF, DEBRIEF_APPEL, CAPACITE_DEBRIEF, MODES, MOTIFS, CIBLES, ETATS_DATA,
  RECOPIES: { RE_OBJ, RE_TECHNIQUE, RE_BESOINS_DATA, RE_PLURIEL, SUJET_EXPLICITE_A, SUJET_EXPLICITE_B } };

__mods["./debrief_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — lot C (ENG-09 CONTRAT v1 §5, v1.1 §3 et §4, v1.2 §3 et §4, v1.4 §2 ; D-100, D-103, D-107), drapeau « comprehension_v04 ».
// Compréhension du message, fil technique, S-5 (sélection par le fil), S-6 (relecture tolérante), RK-4 à RK-9, ligne de lecture, fait de session « fil_technique ».
// Module pur, CommonJS, sans dépendance, sans horloge, sans réseau. Ne modifie jamais son entrée. N'ajoute aucun code de compétence, de capacité ni de symptôme.
// La sortie de comprendre() reste EN MÉMOIRE : les nœuds la recalculent de façon déterministe (« Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction », « v0.4 Validation et restitution ») ; ni trace ni session ne la contiennent.
// « CS l. N » : lignes du nœud gelé « Comprendre et sélectionner (base) » (v0.1.8, identique à l'export gelé).
'use strict';
const VERSION_COMPREHENSION = 'nils.v04.comprehension@3';
const VERSION_LEXIQUE = 'nils.v04.lexique_comprehension@1';

// ==================== recopies à l'identique de CS ====================
// CS l. 9 : normalisation (diacritiques combinants écrits ici en séquences d'échappement).
const normaliser = msg => ' ' + String(msg).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 27 et l. 29 : clôture, émotion (appliquées ici aux messages précédents du joueur ; pour le message du tour, lecture_code.L de la base fait foi).
const RE_CLOTURE = / (merci|ok merci|super merci|parfait|top|ca marche|d accord|c est clair|bonne journee|a plus|ciao)/;
const estCloture = (msg, n) => String(msg).split(/\s+/).length <= 10 && !String(msg).includes('?') && /^ (merci|ok merci|super merci|parfait|top|ca marche|d accord|c est clair|bonne journee|a plus|ciao)/.test(n);
const RE_EMOTION = / (degoute|deg|nul|enerve|rage|honte|decourage|catastrophe|horrible|j ai craque|marre|j en peux plus|triste|frustre|ecoeure) /;
// CS l. 67 : refus qui nomme un secteur.
const RE_SECTEUR_REFUS = / (?:pas|plus|sans) d (?:exercices?|exos?) (?:de|du|sur le|pour le|pour les|au) (petit jeu|putting|putt|putts|chip|chips|approches?|bunker|driver|drive|fers?) /;
// CS l. 77-85 : table secteur → symptôme.
const SECTEURS = [
  [/ (trois putts|3 putts|3 putt|doser? (mes |les )?longs putts|longs putts) /, 'putting', 'PUT-15'], [/ (putt|putting|putter|green) .*(dose|dosage|distance|longueur)|(dose|dosage) .*(putt|green) /, 'putting', 'PUT-17'],
  [/ (putts? courts?|a 1 m|1 metre|un metre) /, 'putting', 'PUT-03'], [/ (lire|lecture) (les |des )?green/, 'putting', 'PUT-16'],
  [/ (putts?|putting|putter|green) /, 'putting', 'PUT-00'],   // v0.1.5 : « mes putts »
  [/ socket/, 'petit_jeu', 'PJ-01'], [/ (gratte|tope|grattes|topes) .*(chip|approche)|(chip|approche).*(gratte|tope)/, 'petit_jeu', 'PJ-17'],
  [/ (dose|dosage|distance) .*(chip|approche|pitch|wedge)|(chip|approche|pitch|wedge).*(dose|dosage|distance|controle)/, 'petit_jeu', 'PJ-22'],
  [/ bunker|sable /, 'petit_jeu', 'PJ-11'], [/ (up and down|up & down|up down|sauver le par|scrambling) /, 'petit_jeu', 'PJ-00'],
  [/ (chip|chipping|approche|pitch|pitching|wedge|petit jeu|lob|50 100 m|50 a 100|autour du green) /, 'petit_jeu', 'PJ-00'],
];
// CS l. 88, 89 : demande d'exercice, demande de compréhension.
const RE_VEUT_EXERCICE = / (exercice|exo|m entrainer|entrainement|travailler|seance|routine d entrainement) /;
const RE_VEUT_COMPRENDRE = / (pourquoi|comment|explique|c est quoi|que faire|quoi faire|corriger|ameliorer|conseil|astuce|aide) /;
// CS l. 90, 93, 94, 96 : déclencheurs du calendrier et des données (S-6, K3-9).
const RE_MENTION_CAL = / (compet|compete|competition|tournoi|grand prix| gp |epreuve|calendrier|ce week end|prochaine partie|ou jouer|ou puis je jouer|trouve moi une|quand (est|c est) (ma|le|la)) /;
const RE_DEMANDE_CAL = / (quand|prochaine|prochain|prochaines|suivante|date|dates|calendrier|ou jouer|ou puis je jouer|trouve moi|inscri\w*|y a t il|quelles? (compet\w*|epreuves?)|liste|ce week end|grand prix| gp |coupe|trophee|open) /;
const RE_CONTEXTE_CAL = / (en|pour la|pour ma|pour une|de|a la|au depart du \d+ en) (compet|compete|competition|tournoi) /;
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
// CS l. 38, 173, 175 : sous-branche des données.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
const RE_SCORES = / (scores?|repartition|moyennes?|birdies|doubles|bogeys) /, RE_PAS_SCORES = / (perds|faible|progresser|objectif|passer) /, RE_DOSSIER = / (objectif|progresser|passer|baisser mon index) /;
// CS l. 110-114 : appariement d'une réponse attendue par EOS (recopie verbatim).
const kgNorm = s => String(s || '').toLowerCase().replace(/[àâäáã]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôöõ]/g, 'o').replace(/[úùûü]/g, 'u').replace(/ç/g, 'c').replace(/ñ/g, 'n').replace(/œ/g, 'o').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const KG_VIDES = ['les','des','une','est','pas','sur','par','aux','ses','ces','mes','tes','nos','vos','que','qui','son','ton','mon','car','ici','elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general'];
const kgCles = s => [...new Set(kgNorm(s).split(/[^a-z]+/).filter(w => w.length >= 3 && !KG_VIDES.includes(w)).map(w => w.slice(0, 4)))];
const kgClesTexte = s => kgCles(kgNorm(s).replace(/(^|[,;.] ?|\b(?:et|mais|ou) )(pas|non|jamais)\b((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)/g, '$1 '));
const apparier = (q, texte) => { const ct = kgClesTexte(texte); const sc = q.reponses.map(r => ({ r, s: kgCles(r.reponse).filter(c => ct.includes(c)).length })); const m = Math.max(0, ...sc.map(z => z.s)); const top = sc.filter(z => z.s === m); return m > 0 && top.length === 1 ? top[0].r : null; };
// CS l. 115 : secteur d'un symptôme.
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : null);
const GEN = { putting: 'PUT-00', petit_jeu: 'PJ-00' };   // CS l. 80, 84, 188

// ==================== listes fermées versionnées (VERSION_LEXIQUE) ====================
// Tolérance orthographique (v1 §5.1, maillon 1 a) : mots d'au moins 6 lettres, distance d'édition 1 au plus ; « réglage » exclu (voisin de « règles »).
const MOTS_DEMANDE = ['corriger', 'ameliorer', 'arrete', 'arreter', 'arrive', 'aimerai', 'aimerais', 'voudrais', 'comment', 'pourquoi', 'conseil', 'explique', 'exercice', 'entrainer', 'travailler', 'eviter', 'partent', 'tournent'];
const MOTS_SECTEUR = ['putting', 'putter', 'driver', 'bunker', 'approche', 'approches', 'chipping', 'pitching', 'hybride', 'hybrides'];
const MOTS_PENTE = ['montee', 'descente', 'descend'];
const MOTS_S6 = ['competition', 'competitions', 'compete', 'competes', 'tournoi', 'tournois', 'calendrier', 'calendriers', 'prochaine', 'prochain', 'prochaines', 'prochains', 'suivante', 'suivantes', 'epreuve', 'epreuves', 'trophee', 'trophees', 'statistiques', 'chiffres', 'cartes', 'scores', 'parties', 'resultats', 'moyennes', 'moyenne', 'analyse', 'repartition', 'niveau', 'faible', 'progresser', 'objectif', 'baisser', 'gagner'];
const LISTE_TOLERANCE = [...MOTS_DEMANDE, ...MOTS_SECTEUR, ...MOTS_PENTE, ...MOTS_S6];
// Mots courants voisins d'un mot de la liste : jamais corrigés.
const PROTEGES = ['montre', 'montres', 'monter', 'montes', 'montent', 'monte', 'compte', 'comptes', 'compter', 'compote', 'complet', 'complete', 'completer', 'preuve', 'preuves', 'laisser', 'divers', 'river', 'lutter', 'butter', 'travaille', 'travailles', 'travaillez', 'portent', 'parlent', 'tournant', 'tourment', 'gagne', 'partie', 'carte', 'tartes', 'score', 'stores', 'niveaux', 'fable', 'mayenne', 'arrivee', 'vaudrais', 'arret', 'arrets', 'drive', 'drives'];
// Lexique de demande étendu (v1 §5.1, maillon 1 b), en plus de CS l. 88, 89 et de lecture_code.L.detail.
const RE_DEMANDE_V04 = / (arreter de|arreter les?|arreter mes|arrete de|arrete les?|arrete mes|je n arrive pas|j arrive pas|je n arrive plus|j arrive plus|je n y arrive pas|j y arrive pas|j aimerai|j aimerais|je voudrais|je veux (bien )?(corriger|arreter|ameliorer|eviter|apprendre|reussir|regler|progresser)|aide moi|aidez moi|je fais quoi|je fais comment|comment faire|(mes balles?|ma balle|la balle|ils|elles) (partent|part|tournent|tourne)) /;
const RE_TRAJECTOIRE = / (partent?|tournent?|filent?|devie|devient) (?:\w+ ){0,3}?(gauche|droite) | (slice|slices|slicer|hook|hooks|push|pull) /;
// Grand jeu : mots de secteur hors table EOS (énumération « sujet_compris »).
const GRAND_JEU = [[/ (driver|drivers|drive|drives) /, 'depart_driver'], [/ (fer|fers) /, 'fers'], [/ (bois|hybride|hybrides) /, 'bois_hybrides']];
const FIL_SECTEURS = ['depart_driver', 'fers', 'bois_hybrides', 'petit_jeu', 'bunker', 'putting'];   // « sujet_compris.secteur » sans « partie » ni « aucun »
const FAMILLE_EOS = { putting: 'putting', petit_jeu: 'petit_jeu', bunker: 'petit_jeu' };           // CS l. 83 : le bunker est rangé au petit jeu (PJ-11)
const HORS_EOS = ['depart_driver', 'fers', 'bois_hybrides'];
// v1.4 §2 : changement de sujet explicite. Copie MODIFIÉE de CS l. 214 (« et » en tête retiré) ; marqueurs forts d'ENG-05 v1.3 (A-2).
const RE_RUPTURE_TETE = /^ (sinon |autre chose|changeons|parlons|au fait|rien a voir)/;
const RE_RUPTURE_PARTOUT = / (autre question|autre sujet) /;
// v1.2 §3.2 : pente, liste fermée.
const RE_MONTEE = / (montee|qui monte) /, RE_DESCENTE = / (descente|qui descend) /;
const LIB_PENTE = { montee: 'montée', descente: 'descente', les_deux: 'montée et descente' };
const SEUIL_COURT = 12;   // v1 §5.1 (d)
const FIN = "Réponds uniquement avec l'outil « repondre ».";   // « Préparer la rédaction (base) »
const PREF_S5 = 'v04 : fil technique ';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// ==================== maillon 1 : tolérance ====================
function distanceUn(a, b) {   // vrai si distance de Damerau-Levenshtein (insertion, suppression, substitution, transposition de 2 lettres adjacentes) <= 1
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
function tolererMot(mot) {
  if (!/^[a-z]+$/.test(mot)) return mot;
  const m = mot.replace(/([a-z])\1{2,}/g, '$1$1');   // répétitions au-delà de deux ramenées à deux
  if (m.length < 5 || LISTE_TOLERANCE.includes(m) || PROTEGES.includes(m)) return m;
  return LISTE_TOLERANCE.find(w => w.length >= 6 && distanceUn(m, w)) || m;
}
function tolerer(n) {
  let k = 0;
  const t = n.split(' ').map(w => { const z = w ? tolererMot(w) : w; if (z !== w) k++; return z; }).join(' ');
  return { texte: t, corrections: k };
}
const lireNormalise = msg => tolerer(normaliser(msg));
const aDemande = n => RE_VEUT_EXERCICE.test(n) || RE_VEUT_COMPRENDRE.test(n) || RE_DEMANDE_V04.test(n);

// ==================== secteur, symptôme, distance, pente ====================
function secteurMessage(n) {
  const s = SECTEURS.find(([re]) => re.test(n));
  if (s) return s[2] === 'PJ-11' ? 'bunker' : s[1];
  const g = GRAND_JEU.find(([re]) => re.test(n));
  return g ? g[1] : null;
}
// RK-4 (a) : un « mot de symptôme » est une entrée non générique de la table recopiée, dans la famille du fil.
const symptomeMots = (n, famille) => { const s = SECTEURS.find(([re, f, c]) => f === famille && c !== GEN[f] && re.test(n)); return s ? s[2] : null; };
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
const valeurDe = w => (w === undefined ? null : (/^\d+(,\d+)?$/.test(w) ? parseFloat(w.replace(',', '.')) : (Object.prototype.hasOwnProperty.call(NOMBRES, w) ? NOMBRES[w] : null)));
const UNITES = ['m', 'metre', 'metres'];
function distances(n) {
  const w = n.trim().split(' '), out = [];
  for (let i = 0; i < w.length; i++) {
    let j;
    const colle = w[i].match(/^(\d+(?:,\d+)?)m$/);
    if (colle) { out.push(valeurDe(colle[1])); j = i - 1; }
    else if (UNITES.includes(w[i]) && valeurDe(w[i - 1]) !== null) { out.push(valeurDe(w[i - 1])); j = i - 2; }
    else continue;
    while (j >= 0) {
      if (valeurDe(w[j]) !== null) { out.push(valeurDe(w[j])); j--; }
      else if (['a', 'et', 'ou', ...UNITES].includes(w[j]) && valeurDe(w[j - 1]) !== null) j--;
      else break;
    }
  }
  return out;
}
function bandeDe(v) {
  if (!v.length) return null;
  if (v.every(z => z <= 1)) return 'un_metre';
  if (v.every(z => z > 1 && z < 3)) return '1_3m';
  if (v.every(z => z >= 3 && z <= 5)) return '3_5m';
  if (v.every(z => z > 5)) return 'plus_5m';
  return 'chevauche';
}
function penteDe(textes) {
  const m = textes.some(n => RE_MONTEE.test(n)), d = textes.some(n => RE_DESCENTE.test(n));
  return m && d ? 'les_deux' : (m ? 'montee' : (d ? 'descente' : null));
}

// ==================== maillon 2 : fil ====================
// Segment des messages précédents du joueur depuis la dernière rupture : { secteur, messages: [{ brut, n }] } (ordre chronologique).
function segment(historique) {
  let s = { secteur: null, messages: [] };
  for (const h of (Array.isArray(historique) ? historique : [])) {
    const brut = String((h || {}).message || ''); if (!brut.trim()) continue;
    const n = lireNormalise(brut).texte;
    if (estCloture(brut, n) || (RE_EMOTION.test(n) && !aDemande(n))) { s = { secteur: null, messages: [] }; continue; }
    if (RE_RUPTURE_TETE.test(n) || RE_RUPTURE_PARTOUT.test(n)) s = { secteur: null, messages: [] };
    const sec = secteurMessage(n);
    if (sec && s.secteur && sec !== s.secteur) s = { secteur: null, messages: [] };
    if (sec) s.secteur = sec;
    s.messages.push({ brut, n });
  }
  return s;
}
const faitFilDe = faits => { const f = faits.find(z => z && z.cle === 'fil_technique'); const v = f && f.valeur; return isObj(v) && v.source === 'cadrage' && FIL_SECTEURS.includes(v.secteur) ? v : null; };
const questionOuverte = q => isObj(q) && (q.reponse === undefined || q.reponse === null);
// D-1 : question du modèle du tour précédent : identifiant « q-<t> » (« Sortie ») ou « q-<t>-<rang> » (question du modèle sans identifiant).
function questionDuTourPrecedent(x, questions) {
  const h = Array.isArray(x.historique) && x.historique.length ? x.historique[x.historique.length - 1] : null;
  const t = h && h.tour_id !== null && h.tour_id !== undefined ? h.tour_id : (Number.isInteger(Number(x.tour_id)) && x.tour_id !== null ? Number(x.tour_id) - 1 : null);
  if (t === null) return null;
  const re = new RegExp('^q-' + String(t).replace(/[^A-Za-z0-9_-]/g, '') + '(-\\d+)?$');
  return [...questions].reverse().find(q => questionOuverte(q) && q.cle !== 'eos_diagnostic' && re.test(String(q.id))) || null;
}

// ==================== analyse, S-5, S-6 ====================
// x : sortie de « (base) », corrigée par ENG-06 si « selection_v04 » est allumé. Retourne { json, ana } ; json === x si aucun appel n'est ajouté ; ana === null si l'entrée n'est pas lisible.
function comprendre(x) {
  const rien = { json: x, ana: null };
  if (!isObj(x) || x.valide === false || typeof x.message !== 'string') return rien;
  const lc = x.lecture_code;
  if (!isObj(lc) || lc.erreur || !Array.isArray(x.appels) || !Array.isArray(x.ops_code)) return rien;
  const L = isObj(lc.L) ? lc.L : {};
  const S = isObj(x.session) ? x.session : {};
  const faits = Array.isArray(S.faits) ? S.faits : [];
  const fait = k => { const f = faits.find(z => z && z.cle === k); return f ? f.valeur : undefined; };
  const questions = Array.isArray(S.questions) ? S.questions : [];
  const nO = normaliser(x.message), tol = tolerer(nO), n = tol.texte;

  const secM = secteurMessage(n);
  const marqueur = RE_RUPTURE_TETE.test(n) || RE_RUPTURE_PARTOUT.test(n);
  const cloture = !!L.cloture;
  const demande = aDemande(n) || !!L.detail;
  const emotionSans = !!L.emotion && !demande;
  const seg = segment(x.historique);
  const faitFil = faitFilDe(faits);
  const secteurAvant = faitFil ? faitFil.secteur : seg.secteur;
  const autreSecteur = !!(secM && secteurAvant && secM !== secteurAvant);
  const rupture = marqueur || cloture || emotionSans || autreSecteur;

  const qModele = questionDuTourPrecedent(x, questions);
  let fil = null;
  if (!cloture && !emotionSans) {
    if (secM) fil = { secteur: secM, source: 'message' };
    else if (!marqueur) {
      if (faitFil) fil = { secteur: faitFil.secteur, source: 'fil_technique' };
      else if (qModele) { const sq = seg.secteur || secteurMessage(lireNormalise(qModele.texte || '').texte); if (sq) fil = { secteur: sq, source: 'question_ouverte' }; }
    }
  }
  const precedents = fil && !rupture && (!seg.secteur || seg.secteur === fil.secteur) ? seg.messages.slice(-2).reverse() : [];   // le plus récent d'abord

  const messageCourt = x.message.split(/\s+/).filter(Boolean).length <= SEUIL_COURT;
  const etSeul = /^ et /.test(n) && !secM && x.appels.some(a => a && a.competence !== 'eos');   // v1.4 §2
  const eosOuvertes = questions.filter(q => questionOuverte(q) && q.cle === 'eos_diagnostic');
  const reponseA = messageCourt && !marqueur && !cloture && !autreSecteur && !etSeul ? (eosOuvertes.length ? 'question_eos' : (qModele ? 'question_modele' : null)) : null;

  const secteurEff = secM || (fil && fil.secteur) || null;
  const famille = secteurEff && Object.prototype.hasOwnProperty.call(FAMILLE_EOS, secteurEff) ? FAMILLE_EOS[secteurEff] : null;
  const dist = distances(n), bande = bandeDe(dist);
  let symptome = null, source = null;
  if (famille) {
    symptome = symptomeMots(n, famille); if (symptome) source = 'mot';
    if (!symptome) for (const p of precedents) { symptome = symptomeMots(p.n, famille); if (symptome) { source = 'mot_fil'; break; } }
    if (!symptome && famille === 'putting' && bande === '3_5m') { symptome = 'PUT-08'; source = 'distance'; }   // RK-4 (b), RK-5
    if (!symptome) { symptome = GEN[famille]; source = 'generique'; }
  }
  const conflit = famille === 'putting' && (source === 'mot' || source === 'mot_fil') && bande === '3_5m' && symptome !== 'PUT-08';   // RK-4 bis
  const pente = fil && fil.secteur === 'putting' ? penteDe([n, ...precedents.map(p => p.n)]) : null;   // RK-6

  // ---- refus (recopie CS l. 14, 15, 73, 74) ----
  const actifs = (Array.isArray(S.decisions) ? S.decisions : []).filter(d => d && d.nature === 'refus');
  const duTour = x.ops_code.filter(o => o && o.op === 'decision' && o.nature === 'refus');
  const bl = c => actifs.some(d => Array.isArray(d.bloque) && d.bloque.includes(c)) || duTour.some(d => Array.isArray(d.bloque) && d.bloque.includes(c));
  const bloqueTour = c => bl(c) || (c.includes('.') && bl(c.split('.')[0]));
  const familleRefus = s => /putt/.test(s) ? 'putting' : (/chip|approche|bunker|petit/.test(s) ? 'petit_jeu' : null);
  const mRefus = n.match(RE_SECTEUR_REFUS);
  const refusSecteur = f => !!(mRefus && familleRefus(mRefus[1]) === f) || [...actifs, ...duTour].some(d => /^refus-exercice-./.test(String(d.id)) && familleRefus(String(d.id)) === f);

  let motif;
  if (x.appels.some(a => a && /^eos\./.test(String(a.capacite)))) motif = 'eos_deja_appele';
  else if (x.appels.length >= 3) motif = 'plafond';
  else if (cloture) motif = 'cloture';
  else if (emotionSans) motif = 'emotion';
  else if (!secteurEff) motif = 'sans_secteur';
  else if (!famille) motif = 'secteur_hors_eos';
  else if (bloqueTour('eos') || bloqueTour('eos.consulter')) motif = 'refus';
  else if (refusSecteur(famille)) motif = 'refus_secteur';
  else if (etSeul) motif = 'et_autre_competence';
  else if (!demande && !(reponseA && fil)) motif = 'sans_demande';
  else if (eosOuvertes.some(q => ((q.secteur && q.secteur !== 'autre') ? q.secteur : secteurDe(q.symptome)) === famille)) motif = 'question_eos_ouverte';
  else if (faits.some(f => f && f.cle === 'eos_exercice_' + famille && isObj(f.valeur) && isObj(f.valeur.parametres) && f.valeur.parametres.symptome === symptome)) motif = 'exercice_servi';
  else motif = 'applique';

  const appels = x.appels.slice();
  if (motif === 'applique') appels.push({ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome, index: fait('index') ?? null }, justification: PREF_S5 + secteurEff });

  // ---- S-6 (v1.1 §4.3, accordé D-107 ; Cycle 2 : pluriels + transpositions Calendrier) : relecture, sur le texte corrigé, des déclencheurs ; mêmes gardes. « refuses » inchangé. ----
  const s6 = [];
  if (tol.corrections > 0 && !L.cloture && !L.incomprehension && !L.synthese) {
    const RE_MENTION_CAL_S6 = / (compet|compets|compete|competes|competition|competitions|tournoi|tournois|grand prix| gp |epreuve|epreuves|calendrier|calendriers|ce week end|prochaine partie|ou jouer|ou puis je jouer|trouve moi une|quand (est|c est) (ma|le|la)) /;
    const RE_DEMANDE_CAL_S6 = / (quand|prochaine|prochain|prochaines|prochains|suivante|suivantes|date|dates|calendrier|calendriers|ou jouer|ou puis je jouer|trouve moi|donne moi|montre moi|cherche moi|affiche|inscri\w*|y a t il|reste (?:t )?il|quelles? (compet\w*|epreuves?)|quels? (tournois?|grands? prix)|liste|ce week end|grand prix| gp |coupe|trophees?|open) /;
    const RE_EXCLUS_CAL_S6 = / (?:(?:prepar|entrain|travaill|analys)[a-z]*|resultats?|scores?|saison|passees|derniere?s?) /;
    const besoinsCal = t => RE_MENTION_CAL_S6.test(t) && (RE_DEMANDE_CAL_S6.test(t) || !RE_CONTEXTE_CAL.test(t)) && !RE_EXCLUS_CAL_S6.test(t);
    const ajouter = (competence, capacite, parametres) => {
      if (appels.length >= 3 || bloqueTour(competence) || bloqueTour(capacite) || appels.some(a => a.capacite === capacite)) return;
      if (competence === 'data' && !(isObj(x.identite) && x.identite.data_autorisee)) return;
      appels.push({ competence, capacite, parametres, justification: 'v04 : relecture tolérante (S-6)' });
      if (!s6.includes(competence)) s6.push(competence);
    };
    if (besoinsCal(n) && !besoinsCal(nO) && !x.appels.some(a => a && a.competence === 'calendrier')) ajouter('calendrier', / (prochaine?s?|quand) /.test(n) ? 'calendrier.prochaines_epreuves' : 'calendrier.rechercher', { message: x.message });
    if (RE_BESOINS_DATA.test(n) && !RE_BESOINS_DATA.test(nO) && !x.appels.some(a => a && a.competence === 'data')) {
      if (RE_SCORES.test(n) && !RE_PAS_SCORES.test(n)) ajouter('data', 'data.repartition_scores', {});
      else {
        const corrige = x.ops_code.find(o => o && o.op === 'corriger' && o.cle === 'index');
        if ((RE_OBJ.test(n) || RE_DOSSIER.test(n)) && (fait('index') === undefined || corrige)) ajouter('data', 'data.dossier', { index_declare: corrige ? corrige.valeur : (fait('index') ?? null) });
        ajouter('data', 'data.ou_je_perds', {});
      }
    }
  }

  const ana = {
    secteur_message: secM, trajectoire: RE_TRAJECTOIRE.test(n), message_court: messageCourt, reponse_a: reponseA, fil, rupture, demande,
    tolerance_appliquee: tol.corrections, message: x.message, message_tolerant: n, precedents,
    secteur_effectif: secteurEff, famille, hors_eos: !!(secteurEff && HORS_EOS.includes(secteurEff)),
    symptome, source_symptome: source, indice_distance: { present: dist.length > 0, bande, source_symptome: source, conflit }, indice_pente: pente,
    s5: { applique: motif === 'applique', motif }, s6: { applique: s6.length > 0, competences: s6 }
  };
  return { json: appels.length === x.appels.length ? x : { ...x, appels }, ana };
}

// ==================== RK-7, RK-9 : lecture des résultats du tour ====================
const estEosConsulter = r => isObj(r) && r.competence === 'eos' && r.capacite === 'eos.consulter' && isObj(r.cc2) && isObj(r.cc2.resultat);
// RK-9 (v1.2 §4.1), voie V9-b « signale » (D-3). resultats : liste dont les résultats initiaux sont en tête. rang : position du résultat retenu.
function etatRK9(ana, resultats_initial) {
  const non = { appliquee: false, voie: null, motif: null, rang: -1 };
  if (!ana || !ana.s5.applique || !['generique', 'distance'].includes(ana.source_symptome) || ana.reponse_a === 'question_modele') return non;
  const rang = (Array.isArray(resultats_initial) ? resultats_initial : []).findIndex(r => estEosConsulter(r) && !r.complement && r.cc2.resultat.action === 'exercice');
  return rang < 0 ? non : { appliquee: true, voie: 'signale', motif: ana.source_symptome, rang };
}
// RK-7 (v1.1 §3.2, v1.2 §3.3). reponse : réponse attendue rendue par EOS (en mémoire, jamais tracée).
function dejaRepondue(ana, resultats) {
  const non = { appliquee: false, mode: null, source: null, reponse: null };
  if (!ana) return non;
  const r = (Array.isArray(resultats) ? resultats : []).filter(z => estEosConsulter(z) && z.cc2.resultat.action === 'question' && z.cc2.resultat.libelle).pop();
  if (!r) return non;
  const q = { reponses: (Array.isArray(r.cc2.resultat.reponses) ? r.cc2.resultat.reponses : []).filter(z => isObj(z) && typeof z.reponse === 'string') };
  const textes = [ana.message, ...ana.precedents.map(p => p.brut)];
  for (let i = 0; i < textes.length; i++) {   // le message le plus récent qui touche une réponse prévue décide : une seule → (a) ; plusieurs → pas de (a)
    const cles = kgClesTexte(textes[i]);
    if (!q.reponses.some(z => kgCles(z.reponse).some(c => cles.includes(c)))) continue;
    const a = apparier(q, textes[i]);
    if (a) return { appliquee: true, mode: 'apparie', source: i === 0 ? 'message' : 'messages_precedents', reponse: String(a.reponse).replace(/\s+/g, ' ').slice(0, 200) };
    break;
  }
  return ana.fil && (ana.precedents.length > 0 || !ana.message_court) ? { appliquee: true, mode: 'rappel', source: null, reponse: null } : non;
}

// ==================== ligne de lecture (v1 §5.3, v1.2 §3.4) ====================
function ligneLecture(ana, rk7, rk9) {
  if (!ana) return null;
  const p = [];
  if (ana.fil) p.push('fil technique « ' + ana.fil.secteur + ' » (' + ana.fil.source + ')');
  if (ana.reponse_a) p.push('message court, lu comme la réponse à ta question précédente');
  if (rk7 && rk7.mode === 'apparie') p.push('la question EOS a déjà une réponse dans ce qu\'il a dit : « ' + rk7.reponse + ' », ne la repose pas');
  if (rk7 && rk7.mode === 'rappel') p.push('avant de poser la question EOS, vérifie si ses messages de ce fil y répondent déjà ; si oui, ne la pose pas');
  if (ana.indice_pente) p.push('il a déjà précisé la pente : ' + LIB_PENTE[ana.indice_pente] + ', à exploiter si c\'est utile');
  if (rk9 && rk9.appliquee) p.push('diagnostic non départagé : ne prescris pas d\'exercice à ce tour ; utilise d\'abord ce qu\'il a déjà dit, puis pose au plus une question qui départage');
  return p.length ? 'LECTURE v0.4 (code, indicative) : ' + p.join(' ; ') + '.' : null;
}
// V9-b : retire l'exercice du résultat retenu du message au modèle et des champs de contrôle. Les passages numérotés restent. Bloc introuvable : exception, aucun appel (jamais de prescription par défaut).
const LIGNES_RETIREES = ['exercices validés (fond gardé', 'lecture EOS : ', 'EXERCICE CHOISI SUR UNE HYPOTHÈSE PRUDENTE', 'conclusions autorisées : '];
function retirerExercice(j, resultats, rang) {
  const r = resultats[rang], c = r.cc2;
  const ra = JSON.parse(JSON.stringify(j.requete_anthropic)), u = ra.messages[0];
  const tete = '[' + r.capacite + '] statut : ' + c.statut + (r.motif ? ' (' + r.motif + ')' : '');
  const marque = 'RÉSULTATS DES COMPÉTENCES DE CE TOUR :\n';
  const texte = typeof u.content === 'string' ? u.content : '';
  const m = texte.lastIndexOf(marque);
  let i = m < 0 ? -1 : m + marque.length;
  while (i >= 0 && !(texte.startsWith(tete + '\n', i) || texte.startsWith(tete + '\n\n', i))) { const k = texte.indexOf('\n\n[', i); i = k < 0 ? -1 : k + 2; }
  if (i < 0) throw new Error('V04 : RK-9 — bloc du résultat EOS retenu introuvable — aucun appel lancé');
  let f = texte.indexOf('\n\n', i); if (f < 0) f = texte.length;
  const bloc = texte.slice(i, f).split('\n').filter(l => !LIGNES_RETIREES.some(d => l.startsWith(d))).join('\n');
  u.content = texte.slice(0, i) + bloc + texte.slice(f);
  const out = { ...j, requete_anthropic: ra };
  const d = JSON.parse(j.dossier_txt);
  if (!Array.isArray(d.resultats) || !d.resultats[rang] || d.resultats[rang].capacite !== r.capacite) throw new Error('V04 : RK-9 — dossier de contrôle inattendu — aucun appel lancé');
  d.resultats[rang].resultat = null; out.dossier_txt = JSON.stringify(d);
  const prescriptions = sauf => { const l = []; resultats.forEach((z, k) => { if (k !== sauf && z && z.competence === 'eos' && z.cc2 && Array.isArray(z.cc2.prescriptions)) l.push(...z.cc2.prescriptions); }); return l; };
  const toutes = prescriptions(-1), reste = prescriptions(rang);
  if (toutes.length) {
    const suffixe = '\n\n' + JSON.stringify(toutes);
    if (!String(j.passages_txt).endsWith(suffixe)) throw new Error('V04 : RK-9 — prescriptions de contrôle inattendues — aucun appel lancé');
    out.passages_txt = String(j.passages_txt).slice(0, -suffixe.length) + (reste.length ? '\n\n' + JSON.stringify(reste) : '');
  }
  return out;
}
// j : sortie de « Préparer la rédaction (carnet) » (ou déjà gardée). initial, complement : résultats du tour.
function appliquerLecture(j, ana, initial, complement) {
  const resultats = [...(Array.isArray(initial) ? initial : []), ...(Array.isArray(complement) ? complement : [])];
  const rk9 = etatRK9(ana, initial), rk7 = dejaRepondue(ana, resultats), ligne = ligneLecture(ana, rk7, rk9);
  if (!ligne && !rk9.appliquee) return j;
  const out = rk9.appliquee ? retirerExercice(j, resultats, rk9.rang) : { ...j, requete_anthropic: JSON.parse(JSON.stringify(j.requete_anthropic)) };
  if (ligne) {
    const u = out.requete_anthropic.messages[0];
    if (typeof u.content !== 'string') throw new Error('V04 : message utilisateur de forme inattendue — aucun appel lancé');
    u.content = u.content.endsWith(FIN) ? u.content.slice(0, u.content.length - FIN.length) + ligne + '\n\n' + FIN : u.content + '\n\n' + ligne;
  }
  return out;
}

// ==================== fait de session « fil_technique » (L-8, K3-4) ====================
function operationFil(ana, sujet_compris, session, tour_id) {
  if (!ana) return null;
  const sc = isObj(sujet_compris) ? sujet_compris : null;
  const op = (secteur, domaine) => ({ op: 'fait', cle: 'fil_technique', valeur: { secteur, domaine, tour_id: tour_id ?? null, source: 'cadrage' } });
  if (sc && sc.certitude === 'sure' && sc.domaine === 'technique' && FIL_SECTEURS.includes(sc.secteur)) return op(sc.secteur, 'technique');
  const faits = isObj(session) && Array.isArray(session.faits) ? session.faits : [];
  return faitFilDe(faits) && ana.rupture ? op('aucun', 'autre') : null;
}

// ==================== trace nils.v04.comprehension@3 (aucun texte, aucune valeur de distance, aucun identifiant) ====================
function tracer(ana, e) {
  const o = e || {}, rk9 = o.rk9 || {}, rk7 = o.rk7 || {};
  return { version: VERSION_COMPREHENSION,
    lecture: { intention: o.intention ?? null, domaine: o.domaine ?? null, secteur: ana.secteur_message, trajectoire: ana.trajectoire, message_court: ana.message_court, reponse_a: ana.reponse_a, fil: ana.fil ? { secteur: ana.fil.secteur, source: ana.fil.source } : null, tolerance_appliquee: ana.tolerance_appliquee },
    s5: { applique: ana.s5.applique, motif: ana.s5.motif }, couverture_eos: o.couverture_eos ?? null, fil_ecrit: o.fil_ecrit === true,
    indice_distance: { ...ana.indice_distance }, indice_pente: ana.indice_pente,
    deja_repondue: { appliquee: rk7.appliquee === true, mode: rk7.mode ?? null, source: rk7.source ?? null },
    rk9: { appliquee: rk9.appliquee === true, voie: rk9.voie ?? null, motif: rk9.motif ?? null },
    s6: { applique: ana.s6.applique, competences: [...ana.s6.competences] } };
}

module.exports = { VERSION_COMPREHENSION, VERSION_LEXIQUE, comprendre, etatRK9, dejaRepondue, ligneLecture, retirerExercice, appliquerLecture, operationFil, tracer,
  normaliser, tolerer, secteurMessage, symptomeMots, distances, bandeDe, penteDe, segment, PREF_S5, FIL_SECTEURS, HORS_EOS, LISTE_TOLERANCE, PROTEGES,
  RECOPIES: { RE_CLOTURE, RE_EMOTION, RE_SECTEUR_REFUS, SECTEURS, RE_VEUT_EXERCICE, RE_VEUT_COMPRENDRE, RE_MENTION_CAL, RE_DEMANDE_CAL, RE_CONTEXTE_CAL, RE_BESOINS_DATA, RE_OBJ, RE_SCORES, RE_PAS_SCORES, RE_DOSSIER, KG_VIDES, apparier } };

__mods["./comprehension_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — raccordement des compétences (RAC-D) : preparation/RACCORD/RAC-A1_contrat.md §5 à §7 et RAC-A1b_complement.md §0 à §5 (le complément prévaut).
// RAC-D5b : RAC-A1d.md §3 (restitution_gabarit) et §5 (E-9 à E-11), RAC-A1c.md §1 (boutons_calendrier). Libellés des phrases fixes : Product Owner (D-420).
// Module PUR, CommonJS, sans dépendance, sans horloge, sans réseau, sans lecture d'environnement. Ne modifie jamais ses entrées. Aucun appel de modèle.
// Constantes de code à liste fermée 'desactive' | 'actif', LIVRÉES 'desactive'. Constante absente ou inconnue : entrée rendue inchangée.
// Exception : entrée rendue inchangée, SAUF la garde du §5, la préparation du contexte et restitution_gabarit allumée, qui échouent fermées (repli).
// Les règles §1 à §4, boutons_calendrier et restitution_gabarit n'agissent que sur v04.v = 2 sans erreur de drapeau (contrôlé par les nœuds appelants). La garde du §5 n'a ni constante ni drapeau et échoue fermée.
// Les lignes citées « CS l. N » sont celles du nœud gelé « Comprendre et sélectionner (base) ».
'use strict';
const VERSION_RACCORD = 'nils.v04.raccord@1';
const PLURIEL_CALENDRIER = 'desactive';
const RELANCE_CALENDRIER = 'desactive';
const MERITE_SOI = 'desactive';
const MERITE_REPLI = 'desactive';
const RESTITUTION_GABARIT = 'desactive';   // RAC-A1d §3 ; merite_soi n'agit que si elle est « actif »
const BOUTONS_CALENDRIER = 'desactive';    // RAC-A1c §1
const MODES = Object.freeze({ pluriel_calendrier: PLURIEL_CALENDRIER, relance_calendrier: RELANCE_CALENDRIER, merite_soi: MERITE_SOI, merite_repli: MERITE_REPLI, restitution_gabarit: RESTITUTION_GABARIT, boutons_calendrier: BOUTONS_CALENDRIER });
const actif = (modes, k) => !!modes && modes[k] === 'actif';

// phrases fixes : libellés du Product Owner, au mot près (D-420)
const PHRASE_MERITE = 'Je n\'ai pas encore accès à tes données du Mérite.';
const PHRASE_CALENDRIER = 'Je ne peux pas consulter le calendrier pour le moment.';
const PHRASE_NOMBRE = 'Je préfère ne pas te donner de chiffres que je ne peux pas vérifier.';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liste = v => (Array.isArray(v) ? v : []);

// ---- recopies à l'identique de CS ----
// CS l. 9 : normalisation du message.
const normaliser = msg => ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 38, 87, 96, 214.
const RE_OBJ = / (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /;
const RE_TECHNIQUE = / (slice|hook|fade|draw|drive|driver|fer|fers|hybride|bois|swing|trajectoire|grip|posture|contact|tete de club|chemin|face) /;
const RE_BESOINS_DATA = / (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /;
const SUJET_EXPLICITE_A = /^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/, SUJET_EXPLICITE_B = / (autre question|autre sujet) /;

// CS l. 195-203 et l. 209-221 : registre, thème, sujet, demande simple, sur les appels APRÈS ajout.
function recalculer(x, n, appels) {
  const lc = x.lecture_code, L = isObj(lc.L) ? lc.L : {}, S = isObj(x.session) ? x.session : {}, msg = x.message;
  const t = re => re.test(n);
  const sect = lc.secteur || null, technique = t(RE_TECHNIQUE), besoinsData = t(RE_BESOINS_DATA), mObj = n.match(RE_OBJ);
  const estSuite = L.incomprehension || L.synthese || L.cloture;
  let registre = 'conseil';
  if (L.incomprehension) registre = 'reformulation';
  else if (L.synthese || L.court || L.cloture) registre = 'bref';
  else if (L.emotion || L.joie || (L.mental && !appels.length)) registre = 'discussion';
  else if (L.detail) registre = 'explication';
  else if (appels.some(a => a.competence === 'data') && !appels.some(a => a.competence === 'eos')) registre = 'analyse';
  else if (L.programme || L.dispos) registre = 'proposition';
  else if (appels.length === 1 && appels[0].competence === 'calendrier') registre = 'bref';
  else if (!appels.length && !sect && !technique) registre = 'discussion';
  const themeDe = () => appels.length ? appels.map(a => a.competence).sort().join('+') : (L.mental ? 'mental' : L.regles ? 'regles' : L.merite ? 'merite' : (L.joie || L.emotion) ? 'partage' : null);
  const theme = estSuite ? null : themeDe();
  const sujetCourant = S.sujet && S.sujet.id != null ? S.sujet : null;
  let sujetId = sujetCourant ? sujetCourant.id : null;
  const nouveauSujetExplicite = t(SUJET_EXPLICITE_A) || t(SUJET_EXPLICITE_B);
  const continuite = (sujetCourant && theme && (String(sujetCourant.theme || '').split('+').some(z => theme.includes(z)) || theme.split('+').some(z => String(sujetCourant.theme || '').includes(z))));
  const ops = [];
  if (theme && (!sujetCourant || nouveauSujetExplicite || (!continuite && theme !== 'partage'))) {
    if (sujetCourant) ops.push({ op: 'fermer_sujet', sujet_id: sujetCourant.id });
    sujetId = (Number(S.dernier_sujet_id || (sujetCourant ? sujetCourant.id : 0)) || 0) + 1;
    ops.push({ op: 'sujet', id: sujetId, theme, libelle: msg.slice(0, 80), cles: [] });
  }
  const demandeSimple = appels.length === 1 && appels[0].competence === 'calendrier' && registre === 'bref' && !besoinsData && !sect && !technique && !mObj && !L.programme && msg.split(/\s+/).length <= 25;
  return { registre, theme, sujetId, ops, demandeSimple };
}
const estSujet = z => isObj(z) && (z.op === 'sujet' || z.op === 'fermer_sujet');
// Les opérations de sujet de la base sont remplacées (jamais cumulées), à leur place.
function remplacerSujet(ops, neuves) {
  const i = ops.findIndex(estSujet);
  if (i < 0) return [...ops, ...neuves];
  return [...ops.slice(0, i).filter(z => !estSujet(z)), ...neuves, ...ops.slice(i).filter(z => !estSujet(z))];
}
function avecAppels(x, n, appels) {
  const r = recalculer(x, n, appels);
  return { ...x, appels, ops_code: remplacerSujet(x.ops_code, r.ops), sujet_id: r.sujetId, lecture_code: { ...x.lecture_code, registre: r.registre, theme: r.theme, demande_simple: r.demandeSimple } };
}

// ---- refus ----
const refusDe = x => [...liste((x.session || {}).decisions), ...liste(x.ops_code).filter(o => isObj(o) && o.op === 'decision')].filter(d => isObj(d) && d.nature === 'refus');
const vise = (d, c) => liste(d.bloque).some(b => b === c || String(b).startsWith(c + '.'));
const refusVise = (x, c) => refusDe(x).some(d => vise(d, c));
const refusCeTour = x => liste(x.lecture_code.refus_ce_tour).length > 0 || liste(x.ops_code).some(o => isObj(o) && o.op === 'decision' && o.nature === 'refus');
const aCompetence = (x, c) => x.appels.some(a => a.competence === c || String(a.capacite || '').startsWith(c + '.'));

// ---- §1 : Calendrier au pluriel ----
const M = '(?:competitions|competes|compets|tournois|epreuves|calendriers|grands prix)';
const MOIS = '(?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)';
const DEPT = '(?:0[1-9]|[1-8][0-9]|9[0-5]|2a|2b|97[1-6])';
const F1 = new RegExp(' (?:quels|quelles) (?:sont )?(?:(?:les|mes|des) )?(?:autres )?(?:(?:prochains|prochaines) )?' + M + ' ');
const F2A = new RegExp(' (?:y a t il|est ce qu il y a|reste (?:t )?il) des ' + M + ' ');
const F2B = new RegExp(' (?:il y a|il reste) des ' + M + ' ');   // avec « ? » seulement
const F3 = new RegExp(' (?:mes|les) (?:prochains|prochaines|futurs|futures) ' + M + ' ');
const F4 = new RegExp(' (?:quand sont|quand ont lieu) (?:mes|les) ' + M + ' ');
const F5 = new RegExp(' (?:liste|donne moi|montre moi|trouve moi|cherche moi|affiche) (?:la liste )?(?:des|les|mes) ' + M + ' ');
// E-9 (RAC-A1d §5) : « M suivi de lieu ou mois » ancrée au début du message normalisé, précédée au plus de « et » puis « les », « des » ou « mes »
const F6A = new RegExp('^ (?:et )?(?:(?:les|des|mes) )?' + M + ' (?:dans le ' + DEPT + '|en ' + MOIS + ') ');
const F6B = new RegExp('^ (?:et )?(?:mes|les) ' + M + ' (?:\\? )? *$');   // la normalisation de CS laisse deux espaces après un « ? » final
const EXCLUS_MOTS = [/ (?:prepar|entrain|travaill|analys)[a-z]*(?= )/, / (?:resultats?|scores?|saison|passees|derniere?s?) /,
  new RegExp(' (?:pas|sans|plus) (?:(?:le|la|les|l|de|des|d|du|un|une|mes) )?' + M + ' '),
  new RegExp(' ' + M + ' de (?:mon|ma) (?:fils|fille|femme|mari|pere|mere|frere|soeur|pote|ami|amie|partenaire|copain|copine|coequipier) ')];
function formePluriel(n, msg) {
  const formes = [['F1', F1.test(n)], ['F2', F2A.test(n) || (msg.includes('?') && F2B.test(n))], ['F3', F3.test(n)], ['F4', F4.test(n)], ['F5', F5.test(n)], ['F6', F6A.test(n) || F6B.test(n)]];
  const f = formes.find(z => z[1]);
  return f ? f[0] : null;
}
const SUIVI_EOS = /^(?:réponse à la question EOS |il redemande l'exercice |suite : exercice )/;
function pluriel(x) {
  const L = x.lecture_code.L || {}, msg = x.message, n = normaliser(msg);
  if (aCompetence(x, 'calendrier') || x.appels.length >= 3 || refusVise(x, 'calendrier')) return null;
  if (L.cloture || L.incomprehension || L.synthese || L.programme || L.emotion || L.regles) return null;
  if (EXCLUS_MOTS.some(re => re.test(n))) return null;
  const forme = formePluriel(n, msg);
  if (!forme) return null;
  const capacite = / (?:prochaine?s?|quand) /.test(n) ? 'calendrier.prochaines_epreuves' : 'calendrier.rechercher';
  const appel = { competence: 'calendrier', capacite, parametres: { message: msg }, justification: 'raccord : demande de compétition au pluriel (' + forme + ')' };
  const i = x.appels.findIndex(a => a.competence === 'eos' && SUIVI_EOS.test(String(a.justification || '')));
  const appels = i >= 0 ? [...x.appels.slice(0, i + 1), appel, ...x.appels.slice(i + 1)] : [appel, ...x.appels];
  return avecAppels(x, n, appels);
}

// ---- §2 et §3 : suite elliptique (Cycle 2 : horizons temporels, filtres jour de semaine, propagation K3-safe du message joueur précédent) ----
// E-10 (RAC-A1d §5) : « au golf (de|d) <1 à 4 mots> », aucun de ces mots n'étant dans la liste exclue
const MOT_GOLF = '(?!(?:et|mais|ou|mon|ma|mes|je|j|tu|comment)(?![a-z0-9]))[a-z0-9]+';
const F_LIEU = '(?:dans le ' + DEPT + '|dans le departement ' + DEPT + '|au (?:golf|gold) (?:de|d) ' + MOT_GOLF + '(?: ' + MOT_GOLF + '){0,3})';
const F_PERIODE_BASE = '(?:en ' + MOIS + '|ce mois ci|le mois prochain|la semaine prochaine|le week end prochain)';
const F_HORIZON = '(?:(?:d ?ici|di ?ci|jusqu a|jusqu au|avant) (?:la )?(?:fin (?:de |du |d )?(?:semaine|mois|annee|' + MOIS + ')|' + MOIS + '|le week end|dimanche|samedi)|(?:en )?fin (?:de semaine|de mois|d annee)|cette semaine|ce week end|cette annee|l annee prochaine|le mois d apres|les prochains jours|les prochaines semaines|les prochains mois)';
const JOURS_SEM = '(?:lundis?|mardis?|mercredis?|jeudis?|vendredis?|samedis?|dimanches?)';
const F_JOUR = '(?:(?:uniquement|seulement|juste|plutot) )?(?:(?:le|les|en|un) )?(?:' + JOURS_SEM + '|week ends?|en semaine)(?: (?:uniquement|seulement|matin|apres midi))?';
const F_PERIODE = '(?:' + F_PERIODE_BASE + '|' + F_HORIZON + '|' + F_JOUR + ')';
const RE_ELLIPSE = new RegExp('^(?:(?:et sinon|et|sinon) )?(?:aussi )?(?:' + F_LIEU + '|' + F_PERIODE + ')(?: (?:' + F_LIEU + '|' + F_PERIODE + '))*(?: \\?)?$');
const RE_PERIODE = new RegExp('(?:^| )' + F_PERIODE + '(?= |$)');
// Cycle 2 (K3-safe) : récupère le seul message joueur précédent (jamais h.reponse / texte_valide / contact / URL) pour ancrer une relance elliptique.
function messagePrecedentCal(x) {
  const h = liste(x.historique);
  for (let i = h.length - 1; i >= 0; i--) {
    const m = h[i] && typeof h[i].message === 'string' ? h[i].message.trim() : '';
    if (!m) continue;
    const nm = normaliser(m).trim();
    if (!RE_ELLIPSE.test(nm) && !RE_BOUTON.test(nm)) return m.slice(0, 300);
  }
  for (let i = h.length - 1; i >= 0; i--) {
    const m = h[i] && typeof h[i].message === 'string' ? h[i].message.trim() : '';
    if (m) return m.slice(0, 300);
  }
  return null;
}
function relance(x) {
  const L = x.lecture_code.L || {}, msg = x.message, n = normaliser(msg), s = n.trim();
  if (x.appels.length) return null;
  if (refusCeTour(x) || refusVise(x, 'calendrier')) return null;
  if (L.cloture || L.incomprehension || L.synthese || L.emotion) return null;
  if (msg.trim().split(/\s+/).length > 12) return null;
  const sujet = (x.session || {}).sujet;
  if (!sujet || sujet.id == null) return null;
  const themes = String(sujet.theme || '').split('+');
  if (!themes.includes('calendrier')) return null;
  if (!RE_ELLIPSE.test(s)) return null;
  if (themes.length > 1 && RE_PERIODE.test(s)) return null;   // sujet combiné : lieu seulement
  return rechercherSujetGarde(x, n, sujet, 'raccord : suite elliptique d\'une demande de calendrier');
}
// un seul « calendrier.rechercher » ; sujet courant GARDÉ : aucune opération « fermer_sujet » ni « sujet »
function rechercherSujetGarde(x, n, sujet, justification) {
  const prev = messagePrecedentCal(x);
  const message = prev ? x.message + '\n(Contexte précédent du joueur : ' + prev + ')' : x.message;
  const appels = [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message }, justification }];
  const r = recalculer(x, n, appels);
  return { ...x, appels, ops_code: x.ops_code.filter(z => !estSujet(z)), sujet_id: sujet.id, lecture_code: { ...x.lecture_code, registre: r.registre, theme: 'calendrier', demande_simple: r.demandeSimple } };
}

// ---- RAC-A1c §1 : boutons du gabarit Calendrier ----
// Liste PROVISOIRE, fermée, message entier : remplacée par les « question » du gabarit après lecture de F1.
const RE_BOUTON = /^(?:les 10 suivantes|par golf|18 trous|autour de moi|comment je m inscris|les departs sont sortis)(?: \?)?$/;
function boutons(x) {
  const L = x.lecture_code.L || {}, n = normaliser(x.message);
  if (x.appels.length) return null;
  if (refusCeTour(x) || refusVise(x, 'calendrier')) return null;
  if (L.cloture || L.incomprehension || L.synthese || L.emotion) return null;
  const sujet = (x.session || {}).sujet;
  if (!sujet || sujet.id == null || sujet.theme !== 'calendrier') return null;
  if (!RE_BOUTON.test(n.trim())) return null;
  return rechercherSujetGarde(x, n, sujet, 'raccord : bouton du calendrier');
}

// ---- RAC-A1 §7 : Mérite, situation du joueur lui-même (voie M-1) ----
// Liste fermée : les deux formes de RAC-A1 §7 et les deux de RAC-A1d §5 (E-11), message entier. Tout élargissement est une décision de contrat.
const RE_MERITE_SOI = /^(?:ou j en suis au merite|mon classement au merite|ou est ce que j en suis au merite|quel est mon classement au merite)(?: \?)?$/;
const formeSoi = msg => typeof msg === 'string' && RE_MERITE_SOI.test(normaliser(msg).trim());
function meriteSoi(x) {
  if (!formeSoi(x.message)) return null;
  const id = x.identite || {};
  if (!(id.data_autorisee === true && id.sceau && id.sceau.est_moi === true)) return null;
  if (aCompetence(x, 'merite') || x.appels.length >= 3 || refusCeTour(x) || refusVise(x, 'merite')) return null;
  const appels = [...x.appels, { competence: 'merite', capacite: 'merite.interroger', parametres: { sujet: 'soi', nature: 'situation' }, justification: 'raccord : sa propre situation au Mérite' }];
  return avecAppels(x, normaliser(x.message), appels);
}

const lisible = x => isObj(x) && x.valide !== false && typeof x.message === 'string' && isObj(x.lecture_code) && !x.lecture_code.erreur && Array.isArray(x.appels) && Array.isArray(x.ops_code);
// Sélection : entrée = sortie de « Comprendre et sélectionner » après la base, ENG-06 et ENG-05. Rien d'allumé : le MÊME objet est rendu.
function selectionner(x, modes) {
  try {
    if (!lisible(x)) return { json: x, regles: [] };
    let y = x;
    const regles = [];
    for (const [cle, f] of [['pluriel_calendrier', pluriel], ['relance_calendrier', relance], ['boutons_calendrier', boutons], ['merite_soi', meriteSoi]]) {
      if (!actif(modes, cle)) continue;
      if (cle === 'merite_soi' && !actif(modes, 'restitution_gabarit')) continue;   // RAC-A1d §3
      const r = f(y);
      if (r) { y = r; regles.push(cle); }
    }
    if (actif(modes, 'pluriel_calendrier') && aCompetence(y, 'calendrier') && !String((y.lecture_code || {}).theme || '').includes('calendrier')) {
      y = avecAppels(y, normaliser(y.message), y.appels);
    }
    return { json: y, regles };
  } catch (e) { return { json: x, regles: [], erreur: true }; }
}

// ---- Cycle 3 : consommation du signal JEV (jev_q17_alpha@1.14.0), uniquement sous drapeau qualification=true ----
// K3-safe : en mode suite, ne propage jamais h.reponse (seul messagePrecedentCal sur h.message).
function selectionnerJev(x, qualification) {
  try {
    if (!lisible(x)) return { json: x, applique: false };
    if (!isObj(qualification) || qualification.qualifie !== true) return { json: x, applique: false };
    if (qualification.contrat !== 'jev_q17_alpha' || qualification.version !== '1.14.0') return { json: x, applique: false };
    if (aCompetence(x, 'calendrier') || x.appels.length >= 3 || refusCeTour(x) || refusVise(x, 'calendrier')) return { json: x, applique: false };
    const ans = isObj(qualification.answers) ? qualification.answers : null;
    if (!ans) return { json: x, applique: false };
    const noul = isObj(ans.besoin_calendrier) && typeof ans.besoin_calendrier.noul === 'number' ? ans.besoin_calendrier.noul : 0;
    const themeChoice = isObj(ans.theme) ? ans.theme.choice : null;
    const filChoice = isObj(ans.fil) ? ans.fil.choice : null;
    const declenche = noul >= 0.70 || (themeChoice === 'competitions' && filChoice === 'suite' && noul >= 0.50);
    if (!declenche) return { json: x, applique: false };
    const n = normaliser(x.message);
    const estSuite = filChoice === 'suite';
    const prev = estSuite ? messagePrecedentCal(x) : null;
    const message = prev ? x.message + '\n(Contexte précédent du joueur : ' + prev + ')' : x.message;
    const justification = 'jev : jev_q17_alpha@1.14.0 (besoin_calendrier=' + noul.toFixed(2) + (estSuite ? ', suite' : '') + ')';
    const sujet = (x.session || {}).sujet;
    if (estSuite && !x.appels.length && sujet && sujet.id != null && String(sujet.theme || '').split('+').includes('calendrier')) {
      const appels = [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message }, justification }];
      const r = recalculer(x, n, appels);
      return {
        json: { ...x, appels, ops_code: x.ops_code.filter(z => !estSujet(z)), sujet_id: sujet.id, lecture_code: { ...x.lecture_code, registre: r.registre, theme: 'calendrier', demande_simple: r.demandeSimple } },
        applique: true
      };
    }
    const appel = { competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message }, justification };
    const appels = [appel, ...x.appels];
    return { json: avecAppels(x, n, appels), applique: true };
  } catch (e) { return { json: x, applique: false, erreur: true }; }
}

// ---- RAC-A1b §5 : droit de restitution du « texte_valide » (défaut fermé, sans constante ni drapeau) ----
const competenceDe = r => ['calendrier', 'merite'].find(c => r.competence === c || String(r.capacite || '').startsWith(c + '.')) || null;
const porteTexte = r => isObj(r) && !!competenceDe(r) && isObj(r.cc2) && r.cc2.texte_valide !== undefined && r.cc2.texte_valide !== null;
const servable = r => { const s = r.cc2.sources; return Array.isArray(s) && s.length > 0 && s.every(z => isObj(z) && z.restitution_autorisee === true); };
const nonServables = resultats => liste(resultats).filter(r => porteTexte(r) && !servable(r));

// « delta filtré de même » : après un repli, seules restent les opérations écrites par le CODE (message du joueur, étanchéité, oubli de session) ;
// aucune entrée venue de la rédaction ou d'une compétence. C'est plus strict que le filtre de la recopie.
const sansPortee = e => { const { fiche, sujet_id, ...r } = e; return JSON.stringify(Object.keys(r).sort().map(k => [k, r[k]])) + (e.op === 'fermer_sujet' ? '|' + sujet_id : ''); };
function deltaDuCode(delta, ops_code) {
  const code = new Set(liste(ops_code).filter(isObj).map(sansPortee));
  return liste(delta).filter(e => isObj(e) && (code.has(sansPortee(e))
    || (e.op === 'fait' && e.cle === 'fiche_active' && e.source === 'conducteur')
    || (e.op === 'decision' && e.cle === 'oubli_session' && /^oubli:[ct]:[0-9a-z]+$/.test(String(e.id)) && /^information (?:écartée pour cet échange \(oubli demandé\))$/.test(String(e.texte)))));
}
const sansReponse = texte => ({ type: 'sans_reponse', reponse: texte, choix: [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [] });
function repli(sortie, phrase, delta, motif) {
  const s = isObj(sortie) ? sortie : {}, j = isObj(s.journal) ? s.journal : {};
  return { ...s, statut: 'echec', reponse_fanzone: sansReponse(phrase), delta, journal: { ...j, motifs: [...liste(j.motifs), motif], ui_type: 'sans_reponse' } };
}
// ctx : { resultats, ops_code, phrase (phrase de repli de la recopie) }
function garder(sortie, ctx) {
  try {
    if (!nonServables(ctx.resultats).length) return { change: false, sortie };
    return { change: true, sortie: repli(sortie, ctx.phrase, deltaDuCode(sortie.delta, ctx.ops_code), 'raccord:texte_non_servable') };
  } catch (e) {
    let s;
    try { s = repli(sortie, ctx.phrase, [], 'raccord:garde_exception'); }
    catch (e2) { s = { v: 1, statut: 'echec', reponse_fanzone: sansReponse(ctx.phrase), delta: [], journal: { motifs: ['raccord:garde_exception'], ui_type: 'sans_reponse' }, traces: {} }; }
    return { change: true, sortie: s };
  }
}

// ---- RAC-A1d §3 : règle « restitution_gabarit » ----
// recopies à l'identique du nœud gelé « Valider » : normalisation (l. 7) et motif de douleur (l. 324)
const normValider = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
const RE_DOULEUR = / (douleur|douleurs|j ai mal|mal au|mal a la|mal a l|blessure|blesse|tendinite|inflammation|dechirure|claquage|lumbago|sciatique|hernie|entorse|fracture|elongation|vertige|malaise) /;

// ======== RESTITUTION MOT POUR MOT — PROVISOIRE (D-420 : une restitution naturelle viendra) ========
// Seul endroit qui décide de la forme servie pour un contenu de gabarit. Pour la remplacer : changer cette fonction seule.
// Gabarit avec texte servable : « texte_valide.texte » à l'octet, dans l'ordre des appels. Compétence sans aucun texte servable : sa phrase fixe.
const PHRASES_ABSENCE = Object.freeze({ calendrier: PHRASE_CALENDRIER, merite: PHRASE_MERITE });
const texteServable = r => porteTexte(r) && ['ok', 'vide', 'partiel'].includes(r.cc2.statut) && typeof r.cc2.texte_valide.texte === 'string' && r.cc2.texte_valide.texte.trim() !== '' && servable(r);
function restitutionMotPourMot(gabarits) {
  const avecTexte = new Set(gabarits.filter(texteServable).map(competenceDe));
  const textes = [], choix = [];
  let valide = false;
  for (const r of gabarits) {
    const lu = texteServable(r), c = competenceDe(r);
    const t = lu ? r.cc2.texte_valide.texte : (avecTexte.has(c) ? null : PHRASES_ABSENCE[c]);
    if (t === null || textes.includes(t)) continue;   // un même texte, ou une même phrase fixe, n'est dit qu'une fois
    textes.push(t);
    if (lu) { valide = true; choix.push(...liste(r.cc2.texte_valide.choix)); }
  }
  return { textes, choix, valide, texte: textes.join('\n\n') };
}
// ======== fin de la restitution mot pour mot ========

// Nombre autorisé : égalité exacte après normalisation (virgule, signe, « .0 ») ; ni arrondi, ni exemption de petit chiffre ou de verbe de conseil.
const nf = s => String(s).replace(/[+−\-]/g, '').replace(',', '.').replace(/\.0+$/, '');   // recopie de « Contrôle du conducteur » l. 71
const nombresDe = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(nf);
function ajouterValeurs(v, ok) {   // les valeurs seulement, jamais les noms de clés
  if (typeof v === 'string' || typeof v === 'number') { for (const z of nombresDe(v)) ok.add(z); return; }
  if (Array.isArray(v)) { for (const z of v) ajouterValeurs(z, ok); return; }
  if (isObj(v)) for (const z of Object.values(v)) ajouterValeurs(z, ok);
}
// liste de la carte, construite comme « m2.chiffres_citables » (« Contrôle du conducteur » l. 72-76)
function citables(R, ok) {
  for (const z of (R.chiffres_citables || [])) ok.add(nf(z.texte));
  for (const tr of (R.tours || [])) { String(tr.date || '').split('-').forEach(p => ok.add(String(+p))); ok.add(String(tr.nb_trous)); ok.add(String(tr.tour_num)); ((tr.trous || {}).numeros_releves || []).forEach(v => ok.add(String(v))); ok.add(String((tr.trous || {}).releves ?? '')); }
  if (R.index_du_jour && R.index_du_jour.texte) ok.add(nf(R.index_du_jour.texte));
  if (R.qualite && R.qualite.nb_habitudes != null) ok.add(String(R.qualite.nb_habitudes));
}
const estCarte = r => r.capacite === 'data.analyse_carte';
const carteLue = r => estCarte(r) && isObj(r.cc2) && ['ok', 'partiel'].includes(r.cc2.statut);
// message du tour, carte, autres compétences hors gabarit. Ni historique, ni état, ni textes de gabarit.
function nombresAutorises(message, horsGabarit) {
  const ok = new Set(nombresDe(message));
  for (const r of horsGabarit) {
    if (estCarte(r)) { if (carteLue(r) && isObj(r.cc2.resultat)) citables(r.cc2.resultat, ok); }
    else if (isObj(r.cc2)) ajouterValeurs(r.cc2.resultat, ok);
  }
  return ok;
}
const tousAutorises = (texte, ok) => nombresDe(texte).every(z => ok.has(z));
// retire les seules recopies exactes des textes servis ; une espace évite de coller deux nombres voisins
function retirerRecopies(reponse, textes) {
  let s = reponse;
  for (const t of [...textes].sort((a, b) => b.length - a.length)) s = s.split(t).join(' ');
  if (s !== reponse) s = s.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{3,}/g, '\n\n');
  return s.trim();
}
// delta « filtré par deltaDuCode » ; gardé en plus : le fait « derniere_analyse_carte » tel que « Sortie » l'écrit (l. 92), recalculé depuis le résultat
function deltaRestitue(delta, ops_code, resultats) {
  const code = new Set(deltaDuCode(delta, ops_code));
  const attendus = new Set(resultats.filter(r => carteLue(r) && r.cc2.resultat).map(r => { const R = r.cc2.resultat; return JSON.stringify({ date: R.date_analysee || ((R.carte || {}).date) || null, fixture: !!r.cc2.fixture }); }));
  return liste(delta).filter(e => code.has(e) || (isObj(e) && e.op === 'fait' && e.cle === 'derniere_analyse_carte' && attendus.has(JSON.stringify(e.valeur))));
}
const reponseCode = (texte, choix, valide) => ({ ...sansReponse(texte), type: valide ? 'donnees' : 'sans_reponse', choix });
// ctx : { message, L (lecture du code), resultats, ops_code, phrase (phrase de repli de la recopie, pour l'échec fermé) }
// Rendu : { change, sortie, meriteDit }. À n'appeler que si ni la recopie ni la garde n'ont replié.
function restituer(sortie, ctx, modes) {
  if (!actif(modes, 'restitution_gabarit')) return { change: false, sortie };
  try {
    const tous = liste(ctx.resultats).filter(r => isObj(r) && r.competence !== 'memoire');
    const gabarits = tous.filter(r => competenceDe(r));
    const autres = tous.filter(r => !competenceDe(r));
    if (!gabarits.length && !autres.some(carteLue)) return { change: false, sortie };   // autres tours inchangés
    const message = typeof ctx.message === 'string' ? ctx.message : '';
    const fz = isObj(sortie.reponse_fanzone) ? sortie.reponse_fanzone : {};
    const reponse = typeof fz.reponse === 'string' ? fz.reponse : '';
    const j = isObj(sortie.journal) ? sortie.journal : {};
    const rendre = (champs, nouvelle, motif, meriteDit) => ({ change: true, meriteDit, sortie: { ...sortie, ...champs, reponse_fanzone: nouvelle, journal: { ...j, motifs: [...liste(j.motifs), motif], ui_type: nouvelle.type } } });
    const delta = () => deltaRestitue(sortie.delta, ctx.ops_code, tous);
    if (!gabarits.length) {   // T3 : carte lue, sans gabarit
      if (tousAutorises(reponse, nombresAutorises(message, autres))) return { change: false, sortie };
      return rendre({ statut: 'echec', delta: delta() }, sansReponse(PHRASE_NOMBRE), 'raccord:nombre_non_autorise', false);
    }
    const g = restitutionMotPourMot(gabarits);
    const meriteDit = g.textes.includes(PHRASE_MERITE);
    const emotion = !!(ctx.L && ctx.L.emotion) || RE_DOULEUR.test(normValider(message));
    if (!autres.length && !emotion)   // T1 : gabarit seul, rédaction entièrement écartée
      return rendre({ statut: 'ok', delta: delta() }, reponseCode(g.texte, g.choix, g.valide), 'raccord:restitution_gabarit', meriteDit);
    // T2 : textes d'abord, puis le reste de la rédaction
    const reste = retirerRecopies(reponse, g.textes);
    if (!tousAutorises(reste, nombresAutorises(message, autres)))
      return rendre({ delta: delta() }, reponseCode(g.texte + '\n\n' + PHRASE_NOMBRE, g.choix, g.valide), 'raccord:nombre_non_autorise', meriteDit);
    const nouvelle = reste ? { ...fz, reponse: g.texte + '\n\n' + reste, choix: g.choix } : reponseCode(g.texte, g.choix, g.valide);
    return rendre({}, nouvelle, 'raccord:restitution_gabarit', meriteDit);
  } catch (e) {   // échec fermé
    let s;
    try { s = repli(sortie, ctx.phrase, [], 'raccord:restitution_exception'); }
    catch (e2) { s = { v: 1, statut: 'echec', reponse_fanzone: sansReponse(ctx.phrase), delta: [], journal: { motifs: ['raccord:restitution_exception'], ui_type: 'sans_reponse' }, traces: {} }; }
    return { change: true, sortie: s, meriteDit: false };
  }
}

// ---- RAC-A1b §4 : repli « Mérite indisponible » ----
const estMerite = r => isObj(r) && (r.competence === 'merite' || String(r.capacite || '').startsWith('merite.'));
const meriteAbsent = r => !isObj(r.cc2) || !['ok', 'vide', 'partiel'].includes(r.cc2.statut);
const recueApresRepli = e => !(isObj(e) && (e.op === 'question' || e.op === 'conseil' || (e.op === 'fait' && /^eos_exercice_/.test(String(e.cle))) || (e.op === 'repondre' && typeof e.valeur === 'string' && e.valeur.startsWith('exercice servi : '))));
// ctx : { message, resultats, dejaDit (restitution_gabarit a déjà dit la phrase : une seule phrase Mérite par réponse) }
function repliMerite(sortie, ctx, modes) {
  try {
    if (!actif(modes, 'merite_repli') || !formeSoi(ctx.message) || ctx.dejaDit === true) return { change: false, sortie };
    const tous = liste(ctx.resultats).filter(isObj);
    const mer = tous.filter(estMerite);
    if (mer.length && !mer.every(meriteAbsent)) return { change: false, sortie };
    const autres = tous.filter(r => !estMerite(r) && r.competence !== 'memoire');
    const j = isObj(sortie.journal) ? sortie.journal : {}, motifs = [...liste(j.motifs), 'raccord:merite_repli'];
    if (autres.length) {
      const fz = isObj(sortie.reponse_fanzone) ? sortie.reponse_fanzone : {};
      const avant = typeof fz.reponse === 'string' && fz.reponse ? fz.reponse + '\n\n' : '';
      return { change: true, sortie: { ...sortie, reponse_fanzone: { ...fz, reponse: avant + PHRASE_MERITE }, journal: { ...j, motifs } } };
    }
    return { change: true, sortie: { ...sortie, statut: 'ok', reponse_fanzone: sansReponse(PHRASE_MERITE), delta: liste(sortie.delta).filter(recueApresRepli), journal: { ...j, motifs, ui_type: 'sans_reponse' } } };
  } catch (e) { return { change: false, sortie }; }
}

// ---- « Préparer la rédaction » : RAC-A1b §5.2 (sans constante) puis RAC-A1 §7 (texte validé du Mérite, sous merite_soi) ----
const TETE_CAL = 'texte validé du calendrier (informations à reprendre sans les changer) :\n';
const TETE_MERITE = 'texte validé du Mérite (à reprendre sans le changer) :\n';
const FIN = "Réponds uniquement avec l'outil « repondre ».";
const avecContenu = (j, contenu) => ({ ...j, requete_anthropic: { ...j.requete_anthropic, messages: [{ ...j.requete_anthropic.messages[0], content: contenu }, ...j.requete_anthropic.messages.slice(1)] } });
function filtrerContexte(j, resultats) {
  const interdits = nonServables(resultats);
  if (!interdits.length) return j;
  let contenu = j.requete_anthropic.messages[0].content;
  if (typeof contenu !== 'string') throw new Error('contenu de forme inattendue');
  const textes = interdits.map(r => r.cc2.texte_valide.texte).filter(z => typeof z === 'string' && z !== '');
  for (const z of textes) contenu = contenu.split('\n' + TETE_CAL + z).join('').split(z).join('');
  const dossier = JSON.parse(j.dossier_txt);
  const caps = new Set(interdits.map(r => r.capacite));
  dossier.resultats = dossier.resultats.map(r => (caps.has(r.capacite) ? { ...r, texte: null } : r));
  const dossier_txt = JSON.stringify(dossier);
  if (textes.some(z => contenu.includes(z))) throw new Error('texte encore présent');
  return { ...avecContenu(j, contenu), dossier_txt };
}
function ajouterMerite(j, resultats) {
  let contenu = j.requete_anthropic.messages[0].content;
  if (typeof contenu !== 'string') return j;
  let change = false;
  for (const r of liste(resultats)) {
    if (!porteTexte(r) || !estMerite(r) || !servable(r) || typeof r.cc2.texte_valide.texte !== 'string' || !r.cc2.texte_valide.texte) continue;
    const i = contenu.indexOf('[' + r.capacite + '] statut : ');
    if (i < 0) continue;
    const k = contenu.indexOf('\n', i), fin = k < 0 ? contenu.length : k;
    contenu = contenu.slice(0, fin) + '\n' + TETE_MERITE + r.cc2.texte_valide.texte + contenu.slice(fin);
    change = true;
  }
  return change ? avecContenu(j, contenu) : j;
}
// ctx : { resultats, message, v04ok }
function preparer(j, ctx, modes) {
  let y = j;
  try { y = filtrerContexte(j, ctx.resultats); }
  catch (e) {
    // échec fermé : plus aucun résultat de compétence n'est transmis au modèle ni au contrôle
    const contenu = 'MESSAGE DU GOLFEUR : « ' + String(ctx.message || '') + ' »\n\nRÉSULTATS DES COMPÉTENCES DE CE TOUR :\nindisponibles pour ce tour (aucune donnée, aucune date, aucun chiffre à citer)\n\n' + FIN;
    y = { ...j, dossier_txt: '{}', passages_txt: '', passages_meta: [], requete_anthropic: { ...(j.requete_anthropic || {}), messages: [{ role: 'user', content: contenu }] } };
  }
  if (ctx.v04ok && actif(modes, 'merite_soi') && actif(modes, 'restitution_gabarit')) { try { y = ajouterMerite(y, ctx.resultats); } catch (e) { /* entrée inchangée */ } }
  return y;
}

module.exports = { VERSION_RACCORD, MODES, PHRASE_MERITE, PHRASE_CALENDRIER, PHRASE_NOMBRE, normaliser, recalculer, formePluriel, formeSoi, selectionner, selectionnerJev, garder, restituer, repliMerite, preparer, nonServables,
  RECOPIES: { RE_OBJ, RE_TECHNIQUE, RE_BESOINS_DATA, SUJET_EXPLICITE_A, SUJET_EXPLICITE_B },
  RECOPIES_VALIDER: { RE_DOULEUR } };

__mods["./raccord_v04.js"] = module.exports; })();
// ---- fin des modules ----
// NILS — conducteur v0.4.2-r-rac (RECETTE, hors ligne, non chargé) — « Comprendre et sélectionner ». Reprend V04_2R/src/noeuds/n_selection.js (ENG-06, ENG-05 partie A, inchangés)
// et ajoute APRÈS eux les règles du raccordement (module raccord_v04.js : pluriel du Calendrier, suite elliptique, boutons du Calendrier, Mérite « soi seul »), chacune sous sa constante livrée 'desactive'.
// Sans extension v04, ou v04.v ≠ 2, ou drapeaux en erreur : entrées rendues SANS AUCUNE modification (V-0). Toutes constantes éteintes : sortie identique à la base.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length) return items;
let sortie = items;
if (D.d.selection_v04 === true) {
  const r = __req('./selection_v04.js').corrigerSelection(items[0].json);
  if (r.corrections.length) sortie = [{ json: r.json }];
}
if (D.d.comprehension_v04 === true) {
  try { const r = __req('./comprehension_v04.js').comprendre(sortie[0].json); if (r.json !== sortie[0].json) sortie = [{ json: r.json }]; } catch (e) { /* comprehension_indisponible : aucun appel ajouté */ }
}
if (D.d.debrief_v04 === true) {
  try {
    const DB = __req('./debrief_v04.js');
    const r = DB.selectionnerDebrief(sortie[0].json, { mode: DB.DEBRIEF_APPEL, auj: DB.aujDepuis(sortie[0].json.t0) });
    if (r.json !== sortie[0].json) sortie = [{ json: r.json }];
  } catch (e) { /* debrief_indisponible : la sortie d'ENG-06 (ou l'entrée) est rendue inchangée */ }
}
try {
  const RAC = __req('./raccord_v04.js');
  const r = RAC.selectionner(sortie[0].json, RAC.MODES);
  if (r.json !== sortie[0].json) sortie = [{ json: r.json }];
} catch (e) { /* raccord indisponible : entrée rendue inchangée */ }
if (D.d.qualification === true && a.v04 && a.v04.qualification) {
  try {
    const RAC = __req('./raccord_v04.js');
    const r = RAC.selectionnerJev(sortie[0].json, a.v04.qualification);
    if (r.json !== sortie[0].json) sortie = [{ json: r.json }];
  } catch (e) { /* qualification JEV indisponible : repli code déterministe */ }
}
return sortie;
