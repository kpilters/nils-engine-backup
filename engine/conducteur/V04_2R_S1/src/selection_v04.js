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
