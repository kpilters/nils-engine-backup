// NILS — conducteur v0.4.3, lot L1 : politique « approfondir ou répondre » (CONTRAT_DEBRIEF_v1_2 §B4, §B6 ; delta CONTRAT_DEBRIEF_v1_3 §1 à §3 et §5.1 ; delta CONTRAT_DEBRIEF_v1_4 §1, §2 et §4 ; D-121 à D-124).
// Module PUR, CommonJS, sans dépendance, sans horloge, sans réseau, sans lecture de l'environnement. Ne modifie jamais ses entrées.
// Aucun contenu de golf : les questions, les réponses attendues et les causes viennent de la compétence ; le module ne fait que les comparer, les compter, les marquer et les borner.
// Non branché : l'intégration dans les nœuds (« Comprendre et sélectionner », « Préparer la rédaction », « v0.4 Validation et restitution ») relève du lot L4.
// « CS l. N » renvoie à docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js
// Compte des questions (v1.3 §1) : la question est marquée quand elle est posée (champ « diag » de l'opération « question »). Aucune nouvelle clé de session, aucun compteur stocké.
'use strict';
const VERSION_APPROFONDIR = 'nils.v04.approfondir@1';
const QUESTIONS_CIBLE = 2;
const QUESTIONS_GARDE = 3;   // AR-3, K-10 (D-121) : garde technique, pas une cible
const REPONSES_DE_CONTEXTE = 2;   // AR-1 : deux derniers messages du joueur dans le fil
const DECISIONS = ['sortie:abandon', 'sortie:decision', 'sortie:directe', 'suspendre', 'recommencer', 'remplacer', 'poursuivre', 'corriger', 'ne_sait_pas', 'lecture_modele', 'reprendre', 'relire_conclusion', 'ouvrir', 'repondre_direct', 'aucune'];   // §B6.2 ; v1.3 §5.1 : liste inchangée
const FERMETURES = ['sans réponse', 'ne sait pas', 'abandon', 'décision du joueur', 'demande directe', 'remplacée', 'non posée', 'répondue'];   // §B7 (hors réponse de la liste) ; « répondue » : v1.3 §1.5
const SIGNAUX = ['question_deja_connue', 'question_deja_posee', 'question_non_posee', 'prescription_avant_question', 'garde_atteinte', 'deux_questions'];   // §B9
const CLES = { eos_diagnostic: 'technique', debrief_entonnoir: 'debrief' };
const SECTEURS_FIL = ['depart_driver', 'fers', 'bois_hybrides', 'petit_jeu', 'bunker', 'putting'];   // énumération « sujet_compris » (ENG-09 v1.1, TX-3)
const SORTIES = ['sortie:abandon', 'sortie:decision', 'sortie:directe'];
const DECISIONS_SANS_QUESTION = [...SORTIES, 'ne_sait_pas'];   // v1.3 §2 « sans nouvelle question à un tour de sortie »

// ---- recopies à l'identique de CS l. 110-114 (appariement R-8 : racines de 4 lettres, mots vides et négations retirés, réponse unique) ----
const kgNorm = s => String(s || '').toLowerCase().replace(/[àâäáã]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôöõ]/g, 'o').replace(/[úùûü]/g, 'u').replace(/ç/g, 'c').replace(/ñ/g, 'n').replace(/œ/g, 'o').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const KG_VIDES = ['les','des','une','est','pas','sur','par','aux','ses','ces','mes','tes','nos','vos','que','qui','son','ton','mon','car','ici','elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general'];
const kgCles = s => [...new Set(kgNorm(s).split(/[^a-z]+/).filter(w => w.length >= 3 && !KG_VIDES.includes(w)).map(w => w.slice(0, 4)))];
const kgClesTexte = s => kgCles(kgNorm(s).replace(/(^|[,;.] ?|\b(?:et|mais|ou) )(pas|non|jamais)\b((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)/g, '$1 '));
const apparier = (q, texte) => { const ct = kgClesTexte(texte); const sc = q.reponses.map(r => ({ r, s: kgCles(r.reponse).filter(c => ct.includes(c)).length })); const m = Math.max(0, ...sc.map(z => z.s)); const top = sc.filter(z => z.s === m); return m > 0 && top.length === 1 ? top[0].r : null; };

// ---- autres recopies (ligne source citée) ----
// CS l. 9 : normalisation du message (plage des diacritiques combinants écrite en séquences d'échappement ; équivalence contrôlée par test).
const normaliser = msg => ' ' + String(msg).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
// CS l. 88 : demande explicite d'exercice.
const RE_VEUT_EXERCICE = / (exercice|exo|m entrainer|entrainement|travailler|seance|routine d entrainement) /;
// CS l. 115 : secteur d'un code de symptôme.
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : null);
// CS l. 129 : valeur de fermeture écrite par « (base) » quand le joueur redemande un exercice sans répondre (v1.3 §2, A-5).
const RELANCE_BASE = 'sans réponse : il redemande l\'exercice';
// CS l. 214 (v1.1 §B4.1, CHANGEMENT) : changement de sujet explicite.
const SUJET_EXPLICITE_A = /^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/, SUJET_EXPLICITE_B = / (autre question|autre sujet) /;
// v1.3 §2, A-2 : seuls les marqueurs forts suspendent d'emblée ; « et » en tête ne suspend jamais seul (même liste que CS l. 214 sans « et »).
const SUJET_FORT_A = /^ (sinon |autre chose|changeons|parlons|au fait|rien a voir)/;

// ---- motifs (liste fermée, §B6.1 ; repris à l'identique de la v1.1 §B4.1) ----
const RE_ARRET = / (on arrete|arretons|stop|laisse tomber|laissons tomber|on passe a autre chose|passons a autre chose|ca suffit|plus envie) /;
const NEGATION_A = / (pas|plus|sans|jamais|aucun) (besoin )?(de |d |du )?(le )?debrief\w* /;   // v1 §2.2, NEGATION (même texte que V04_2R/src/debrief_v04.js)
const NEGATION_B = / (ne|n) [a-z ]{0,25}(pas|plus) (de |d )?debrief\w* /;
const RE_DECISION = / (je prefere|je vais plutot|je veux plutot|j ai decide de) (travailler|bosser|me concentrer sur|m entrainer|parler de|voir) /;
const MOT = / debrief\w* /;
const RE_RECOMMENCER = / (recommen\w*|depuis le debut|a zero|on reprend tout) /;
const RE_RETOUR = / (revenons|reviens|reprenons|reprends|on en etait|ou en etions|on continue|continuons) /;
const RE_CETTE_PARTIE = / (cette|ma) partie /;   // v1.1 E-8 a
const RE_NOMBRE = / \d+ /;
const RE_DIRECT = / (dis moi (juste |simplement )?(quoi|ce qu il faut) faire|donne moi (juste )?(la solution|un exercice|le conseil)|va droit au but|sans question|arrete de me (poser|questionner)) /;
const RE_NE_SAIT_PAS = / (je (ne )?sais pas|aucune idee|j en sais rien|pas remarque|je n ai pas fait attention) /;
const RE_EN_FAIT = / en fait /;   // v1.1 E-7
// MARQ : marqueurs d'autocorrection de R-5.1-a (même liste que V04_2R/src/debrief_v04.js et selection_v04.js).
const MARQ_SRC = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)';

const objet = v => !!v && typeof v === 'object' && !Array.isArray(v);
const liste = v => Array.isArray(v) ? v : [];
const ouverte = q => q.reponse === undefined || q.reponse === null;
const present = v => v !== undefined && v !== null;
const copier = v => JSON.parse(JSON.stringify(v));

// ---- secteurs et marque « diag » (v1.3 §1.2) ----
const secteurBrut = v => { const s = objet(v) ? v.secteur : v; return SECTEURS_FIL.includes(s) ? s : null; };
const secteurNorm = v => { const s = secteurBrut(v); return s === 'bunker' ? 'petit_jeu' : s; };   // « bunker » compté comme « petit_jeu » (CS l. 83)
const marque = q => objet(q) && objet(q.diag) && q.diag.v === 1 && q.diag.famille === 'technique';
const estQTour = q => objet(q) && !q.cle && typeof q.id === 'string' && q.id.startsWith('q-');
const marqueModele = q => estQTour(q) && marque(q) && q.diag.origine === 'modele';
const secteurQuestion = q => !objet(q) ? null : (secteurNorm(marque(q) ? q.diag.secteur : null) || secteurNorm(q.secteur) || secteurNorm(secteurDe(q.symptome)));
const questionsDe = session => liste(objet(session) ? session.questions : null).filter(objet);
const dernierTour = historique => { const h = liste(historique), d = h.length ? h[h.length - 1] : null; return d && present(d.tour_id) ? String(d.tour_id) : null; };
const valeurAuTour = (q, ops) => { const o = [...liste(ops)].reverse().find(z => z && z.op === 'repondre' && z.question_id === q.id); return o ? o.valeur : q.reponse; };

// Partie du message brut qui suit le DERNIER marqueur (v1.1 E-6) ; sans marqueur, le message entier. La ponctuation est gardée (kgClesTexte la lit).
// v1.3 §2, A-7 : si le dernier marqueur est « plutôt » et qu'aucun mot utile ne le suit, on lit le message entier. Les autres marqueurs sont inchangés.
function apresMarqueur(message) {
  const brut = String(message || '').normalize('NFC');
  let plie = '';
  for (let i = 0; i < brut.length; i++) { const f = brut[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); plie += f.length === 1 ? f : brut[i]; }
  const re = new RegExp('(^|[^a-z0-9])(' + MARQ_SRC.replace(/ /g, '[^a-z0-9]+') + ')(?![a-z0-9])', 'g');
  let m, fin = -1, dernier = null;
  while ((m = re.exec(plie)) !== null) { fin = m.index + m[0].length; dernier = m[2]; }
  if (fin < 0) return brut;
  const suite = brut.slice(fin);
  return dernier === 'plutot' && !kgCles(suite).length ? brut : suite;
}

function lireMotifs(message) {
  const n = normaliser(message || ''), t = re => re.test(n);
  return {
    ARRET: t(RE_ARRET) || t(NEGATION_A) || t(NEGATION_B),
    DECISION: t(RE_DECISION),
    DIRECT: t(RE_DIRECT),
    NE_SAIT_PAS: t(RE_NE_SAIT_PAS),
    RECOMMENCER: t(MOT) && t(RE_RECOMMENCER),
    RETOUR: t(RE_RETOUR),
    SUJET_EXPLICITE: t(SUJET_FORT_A) || t(SUJET_EXPLICITE_B),   // marqueurs forts seuls (A-2)
    NOMBRE: t(RE_NOMBRE),
    CORRECTION: new RegExp(' ' + MARQ_SRC + ' ').test(n) || t(RE_EN_FAIT),
  };
}

// Question de diagnostic du tour (v1.3 §2, lecture 2 remplacée) : la question active l'emporte (EOS, puis débrief, puis « q-<tour> » marquée) ;
// sinon la plus récente en sommeil (ordre de session.questions[]), ou celle du secteur nommé.
// Active : EOS, « diag.tour » est le dernier tour de l'historique, ou pas de marque, ou pas de tour_id (A-1) ; débrief, v1.1 §B3.2 ; « q-<tour> » marquée, même règle sur « diag.tour ».
// Les « q-<tour> » non marquées, et les marquées dont le diagnostic est clos, ne sont pas des questions de diagnostic.
function questionDiagnostic(session, historique, secteurMessage) {
  const qs = questionsDe(session).filter(q => ouverte(q) && ((CLES[q.cle] && Array.isArray(q.reponses)) || (marqueModele(q) && q.diag.clos !== true)));
  const dernier = dernierTour(historique);
  const lisible = q => dernier !== null && present(q.tour);
  const eosActive = q => !marque(q) || !present(q.diag.tour) || dernier === null || String(q.diag.tour) === dernier;
  const rendre = (question, etat) => ({ question, famille: question.cle === 'debrief_entonnoir' ? 'debrief' : 'technique', etat });
  const fin = l => l[l.length - 1];
  const eos = qs.filter(q => q.cle === 'eos_diagnostic' && eosActive(q));
  if (eos.length) return rendre(fin(eos), 'active');
  const deb = qs.filter(q => q.cle === 'debrief_entonnoir');
  const debLu = deb.filter(q => lisible(q) && String(q.tour) === dernier), debSans = deb.filter(q => !lisible(q));
  if (debLu.length || debSans.length) return rendre(fin(debLu.length ? debLu : debSans), 'active');
  const mod = qs.filter(q => marqueModele(q) && (dernier === null || String(q.diag.tour) === dernier));
  if (mod.length) return rendre(fin(mod), 'active');
  if (!qs.length) return { question: null, famille: null, etat: 'aucune' };
  const nomme = secteurNorm(secteurMessage), duSecteur = nomme ? qs.filter(q => secteurQuestion(q) === nomme) : [];
  return rendre(fin(duSecteur.length ? duSecteur : qs), 'sommeil');
}

// Appel retenu par « (base) » sans lien avec la question (§B6.2 ligne 4 ; v1.1 §B4.1 CHANGEMENT, E-6 c ; v1.3 lecture 3).
function appelSansLien(appels, q, famille, message) {
  const veutExercice = RE_VEUT_EXERCICE.test(normaliser(message || ''));
  return liste(appels).some(a => {
    if (!objet(a)) return false;
    if (famille === 'debrief') {
      if (a.competence === 'data' || a.competence === 'debrief') return false;
      return a.competence === 'eos' ? veutExercice : true;
    }
    if (a.competence !== 'eos') return true;
    const p = objet(a.parametres) ? a.parametres : {};
    const sa = secteurDe(p.symptome) || (p.theme ? String(p.theme) : null);
    const sq = secteurQuestion(q);
    return !!sa && !!sq && (secteurNorm(sa) || sa) !== sq;
  });
}
const autreSecteur = (q, secteurMessage) => { const a = secteurNorm(secteurMessage), b = secteurQuestion(q); return !!a && !!b && a !== b; };

const posteesDe = q => liste(q && q.posees);
const filDe = q => liste(q && q.fil);
const filEtendu = (q, reponse) => [...filDe(q), { question: q.question_ref, reponse }];
const codeOu = r => present(r.code) ? r.code : r.reponse;
const faitDe = (session, cle) => { const f = liste(objet(session) ? session.faits : null).find(z => z && z.cle === cle); return f ? f.valeur : undefined; };
// Forme d'appel de R-8 (CS l. 137-138). Famille débrief : l'interface dépend de P-1, aucun appel n'est construit ici (« suite » porte le fil).
function appelEos(q, session, causes, questionsPosees, justification) {
  const i = faitDe(session, 'index');
  return { competence: 'eos', capacite: 'eos.consulter', parametres: { intention: q.intention || 'sentrainer', symptome: q.symptome || null, causes, questions_posees: questionsPosees, index: i === undefined ? null : i }, justification };
}
const causesPrecedentes = q => Array.isArray(q.causes_precedentes) && q.causes_precedentes.length ? [...q.causes_precedentes] : null;
const causesDe = r => Array.isArray(r.causes) ? [...r.causes] : [];
function continuer(famille, q, session, causes, questionsPosees, fil, justification) {
  if (marqueModele(q)) return { appel: null, suite: null };   // question du modèle : aucune compétence à appeler
  if (famille === 'technique') return { appel: appelEos(q, session, causes, questionsPosees, justification), suite: { questions_posees: questionsPosees, fil: null } };
  return { appel: null, suite: { questions_posees: questionsPosees, fil } };
}
// Réponse de la liste appariée par le code, après le dernier marqueur ; nombre en type « nombre » (§B6.2 ligne 6).
function lireReponse(q, message) {
  if (!objet(q) || !Array.isArray(q.reponses)) return null;
  const m = apresMarqueur(message);
  const nombre = q.type_reponse === 'nombre' ? (RE_NOMBRE.exec(normaliser(m)) || [null])[0] : null;
  return apparier(q, m) || (nombre ? { reponse: nombre.trim() } : null);
}

// Compte des questions discriminantes d'un diagnostic, AVANT la question proposée au tour (v1.3 §1.3).
// Technique : questions de compétence (« questions_posees » d'EOS ; aucune au grand jeu, « competence: false »), plus les questions du modèle MARQUÉES du même secteur,
// non closes, sans « relance », dont la réponse n'est pas « non posée ». Débrief : longueur de « fil » (v1.2 §B7). Une question fermée « non posée » ne compte pas (AR-12).
// e = { famille, secteur: <secteur du fil>, competence: bool, tour_id, session, ops_tour, questions_posees, fil: [débrief] }
function compterQuestions(e) {
  const o = e || {};
  if (o.famille !== 'technique' && o.famille !== 'debrief') return { n: null, lisible: false, motif: 'famille_absente', source: 'aucune' };
  const qs = questionsDe(o.session);
  const nonPosees = new Set(qs.filter(q => valeurAuTour(q, o.ops_tour) === 'non posée').map(q => o.famille === 'debrief' ? q.question_ref : q.id));
  if (o.famille === 'debrief') return { n: liste(o.fil).filter(f => f && !nonPosees.has(f.question)).length, lisible: true, motif: null, source: 'debrief' };
  const s = secteurNorm(o.secteur), grandJeu = o.competence === false;
  if (grandJeu && !s) return { n: null, lisible: false, motif: 'secteur_absent', source: 'modele' };
  if (grandJeu && !present(o.tour_id)) return { n: null, lisible: false, motif: 'tour_id_absent', source: 'modele' };
  const deCompetence = liste(o.questions_posees).filter(id => !nonPosees.has(id)).length;
  const duModele = s ? qs.filter(q => marqueModele(q) && secteurNorm(q.diag.secteur) === s && q.diag.clos === false && q.diag.relance === false && !nonPosees.has(q.id)).length : 0;
  return { n: deCompetence + duModele, lisible: true, motif: s ? null : 'secteur_absent', source: grandJeu || duModele ? 'modele' : 'eos' };
}

// Réponses déjà enregistrées pour le même diagnostic (K-c), y compris celles que le code enregistre au tour (ops).
function reponsesEnregistrees(e) {
  const qs = questionsDe(e.session);
  const out = [];
  const garder = q => { const v = valeurAuTour(q, e.ops_tour); if (typeof v === 'string') out.push(v); };
  if (e.famille === 'debrief') {
    const refs = new Set(liste(e.fil).map(f => f && f.question));
    for (const f of liste(e.fil)) if (f && typeof f.reponse === 'string') out.push(f.reponse);
    for (const q of qs) if (q.cle === 'debrief_entonnoir' && refs.has(q.question_ref)) garder(q);
  } else {
    const ids = new Set(liste(e.questions_posees)), s = secteurNorm(e.secteur);
    for (const q of qs) if ((q.cle === 'eos_diagnostic' && ids.has(q.id)) || (s && marqueModele(q) && secteurNorm(q.diag.secteur) === s && q.diag.clos === false)) garder(q);
  }
  return out;
}
// Une valeur de fermeture (§B7 et v1.3 §1.5, ou celles que CS et « Sortie » écrivent en service : « sans réponse : … », « refus : … », « exercice servi : … ») n'est pas une réponse du joueur.
const estReponse = v => !FERMETURES.includes(v) && !/^(sans réponse|refus|exercice servi) :/.test(v);

// v1.4 L-4 : le résultat d'un essai est relu (ligne 10 bis) : au tour même, une question EOS marquée dont la réponse en session est « ne sait pas » est réécrite par une réponse. La ligne 7 (« corriger ») n'en est pas.
function essaiRelu(q, ops, decision) {
  if (decision !== 'poursuivre' || q.cle !== 'eos_diagnostic' || !marque(q) || q.reponse !== 'ne sait pas') return false;
  const v = valeurAuTour(q, ops);
  return typeof v === 'string' && estReponse(v);
}
// v1.4 §1 : ce que lit la troisième question (diagnostic en cours seulement). Questions du modèle et questions EOS marquées de ce secteur, non closes ;
// sur la voie EOS, en plus, la chaîne « posees » de la question désignée. Jamais un autre secteur, un diagnostic clos ou une question EOS sans marque hors chaîne.
function lecturesTroisieme(session, secteur, chaine, ops, decision) {
  const ids = new Set(liste(chaine)), s = secteurNorm(secteur);
  const duDiagnostic = q => !!s && (marqueModele(q) || (q.cle === 'eos_diagnostic' && marque(q))) && secteurNorm(q.diag.secteur) === s && q.diag.clos === false;
  const lues = questionsDe(session).filter(q => (q.cle === 'eos_diagnostic' && ids.has(q.id)) || duDiagnostic(q));
  return { valeurs: lues.map(q => valeurAuTour(q, ops)).filter(v => typeof v === 'string'), observe: lues.some(q => (marque(q) && q.diag.observe === true) || essaiRelu(q, ops, decision)) };
}

// AR-3 : motif de refus d'une troisième question, ou null. (ii) aucune réponse « ne sait pas », aucun essai déjà relu (v1.4 L-4) ; (iii) ni impatience (DIRECT, relance de « (base) », v1.3 A-5) ni décision.
function refusTroisieme(valeurs, motifs, observe) {
  if (valeurs.includes('ne sait pas') || motifs.NE_SAIT_PAS) return 'ne_sait_pas';
  if (observe) return 'observation';
  if (motifs.DIRECT || valeurs.includes('demande directe') || valeurs.includes(RELANCE_BASE)) return 'impatience';
  if (motifs.DECISION || valeurs.includes('décision du joueur')) return 'decision';
  return null;
}

// AR-1 : la question proposée a-t-elle déjà sa réponse ? Ordre : message (K-a), messages précédents du fil (K-b, du plus récent au plus ancien), session (K-c). Le message prime.
function filtreConnu(question, e) {
  const aucun = { applique: false, source: null, appariee: null };
  if (!objet(question) || !Array.isArray(question.reponses) || !question.reponses.length) return aucun;
  const q = { reponses: question.reponses.filter(r => objet(r) && typeof r.reponse === 'string') };
  const trouve = (source, texte) => { const r = apparier(q, texte); return r ? { applique: true, source, appariee: r } : null; };
  let r = trouve('message', apresMarqueur(e.message));
  if (r) return r;
  const precedents = liste(e.messages_fil).filter(m => typeof m === 'string').slice(-REPONSES_DE_CONTEXTE);
  for (const m of [...precedents].reverse()) { r = trouve('messages_precedents', apresMarqueur(m)); if (r) return r; }
  for (const v of reponsesEnregistrees(e).filter(estReponse).reverse()) { r = trouve('session', v); if (r) return r; }
  return aucun;
}

// Évaluation de la question rendue par la compétence (décision de sortie, puis AR-1, puis AR-3). « poser: true » = proposable au modèle ; l'enregistrement reste soumis à AR-12 (lot L4).
// e = { famille, question: { id, libelle, reponses } | null, decision: <décision du tour>, message, messages_fil: [messages précédents du joueur dans le MÊME fil, du plus ancien au plus récent],
//       session, ops_tour, secteur: <secteur du fil> | fil: { secteur } (technique), questions_posees (technique), fil: [..] (débrief) }
function evaluerQuestion(e) {
  const o = e || {};
  const dernierePosee = questionsDe(o.session).filter(q => q.cle === 'eos_diagnostic' && liste(o.questions_posees).includes(q.id)).pop();
  const secteur = secteurNorm(o.secteur) || (o.famille === 'technique' ? secteurNorm(o.fil) || secteurQuestion(dernierePosee) : null);
  const k = { ...o, secteur };
  const compte = compterQuestions({ famille: o.famille, secteur, competence: true, session: o.session, ops_tour: o.ops_tour, questions_posees: o.questions_posees, fil: o.fil });
  const deja = compte.lisible ? compte.n : null;
  const base = { version: VERSION_APPROFONDIR, poser: false, motif: null, filtre_connu: { applique: false, source: null }, appariee: null, suite: null,
    n_questions: deja, garde_atteinte: deja !== null && deja >= QUESTIONS_GARDE, troisieme_question: false, question_source: 'aucune', signaux: [], conclure: true };
  if (base.garde_atteinte) base.signaux = ['garde_atteinte'];
  const q = o.question;
  // v1.3 §2 : à un tour de sortie, la question rendue n'est ni proposée, ni comptée, ni marquée posée
  if (objet(q) && q.id && DECISIONS_SANS_QUESTION.includes(o.decision)) return { ...base, motif: 'sortie', conclure: o.decision !== 'ne_sait_pas' };
  if (deja === null) return { ...base, motif: 'compte_non_lisible' };
  if (!objet(q) || !q.id || !q.libelle) return { ...base, motif: 'absente' };
  const posees = o.famille === 'debrief' ? liste(o.fil).map(f => f && f.question) : liste(o.questions_posees);
  if (posees.includes(q.id)) return { ...base, motif: 'deja_posee', signaux: [...base.signaux, 'question_deja_posee'] };
  const f = filtreConnu(q, k);
  if (f.applique) {
    const suite = { questions_posees: [...posees, q.id], reponse: f.appariee.reponse, causes: causesDe(f.appariee) };
    return { ...base, motif: 'deja_connue', filtre_connu: { applique: true, source: f.source }, appariee: { ...f.appariee }, suite, signaux: [...base.signaux, 'question_deja_connue'] };
  }
  if (base.garde_atteinte) return { ...base, motif: 'garde' };
  if (deja >= QUESTIONS_CIBLE) {
    // AR-3 : (i) la compétence rend encore une question (acquis ici) ; (ii) et (iii) : refusTroisieme
    const l = o.famille === 'technique' ? lecturesTroisieme(o.session, secteur, o.questions_posees, o.ops_tour, o.decision) : { valeurs: reponsesEnregistrees(k), observe: false };
    const refus = refusTroisieme(l.valeurs, lireMotifs(o.message), l.observe);
    if (refus) return { ...base, motif: 'troisieme_refusee:' + refus };
  }
  // v1.4 L-11 : « question_source » désigne la question proposée, quel que soit le contenu du compte
  return { ...base, poser: true, conclure: false, n_questions: deja + 1, troisieme_question: deja === QUESTIONS_CIBLE, question_source: o.famille === 'debrief' ? 'debrief' : 'eos' };
}
// §B6.2 ligne 11 : issue d'une ouverture, une fois la question de la compétence évaluée (AR-0).
const issueOuverture = ev => ev && ev.poser === true ? 'ouvrir' : 'repondre_direct';

// Décision du tour (§B6.2 amendé par v1.3 §2 et v1.4 §2 : la première ligne qui s'applique l'emporte). Lignes ajoutées : « 3 bis », « 10 bis », « 10 ter » (qui passe avant la ligne 9 sur une « q-<tour> » active, L-5).
// x : sortie de « Comprendre et sélectionner » { message, tour_id, session, historique, lecture_code: { L: { cloture } }, appels, ops_code }.
// opts : { demande: bool (demande d'aide ou de débrief, établie par l'appelant), famille: 'technique'|'debrief'|null, appel_ouverture: <appel de la compétence, construit par l'appelant (S-5, R-8, débrief)> | null,
//          cible_nouvelle: bool (v1.1 E-5), cible_egale: bool (v1.1 E-8 a), conclusion_a_relire: <fil> | null (v1.1 E-8 b), message_lu: <message après la tolérance v0.4>,
//          secteur_message: <secteur nommé par le message> | null, fil: { secteur } | <secteur> | null (fil technique, lot C) }
function decider(x, opts) {
  const o = opts || {}, xx = objet(x) ? x : {};
  const message = typeof o.message_lu === 'string' ? o.message_lu : String(xx.message || '');
  const motifs = lireMotifs(message), n = normaliser(message);
  const S = objet(xx.session) ? xx.session : {};
  const cloture = !!(xx.lecture_code && xx.lecture_code.L && xx.lecture_code.L.cloture);
  const d = questionDiagnostic(S, xx.historique, o.secteur_message), q = d.question, famille = d.famille || o.famille || null;
  const duModele = marqueModele(q), secteurFil = secteurBrut(o.fil) || secteurBrut(o.secteur_message);
  const compteDe = question => {
    if (marqueModele(question)) return compterQuestions({ famille: 'technique', competence: false, secteur: question.diag.secteur, session: S, tour_id: xx.tour_id });
    if (question.cle === 'debrief_entonnoir') return compterQuestions({ famille: 'debrief', session: S, fil: filEtendu(question, null) });
    return compterQuestions({ famille: 'technique', competence: true, secteur: secteurQuestion(question) || secteurFil, session: S, questions_posees: [...posteesDe(question), question.id] });
  };
  const c0 = q ? compteDe(q) : null;
  // sans question de diagnostic : seules les questions du modèle marquées du fil restent comptables
  const cFil = !q && famille === 'technique' ? compterQuestions({ famille: 'technique', competence: false, secteur: secteurFil, session: S, tour_id: xx.tour_id }) : null;
  const base = { version: VERSION_APPROFONDIR, famille, entree_type: q ? (famille === 'debrief' ? 'cible' : (duModele ? 'secteur' : 'symptome')) : null, motifs, etat_avant: d.etat, question_id: q ? q.id : null,
    ops: [], appel: null, suite: null, a_confirmer: false, reponse: 'aucune', relances: null,
    n_questions: c0 ? c0.n : (cFil && cFil.n > 0 ? cFil.n : null), compte_motif: c0 ? c0.motif : null, question_source: c0 ? c0.source : (cFil && cFil.n > 0 ? 'modele' : 'aucune'),
    garde_atteinte: false, troisieme: null, signaux: [], remplace_appel_eos: false,
    consigne: { conclure: false, observer_ou_conclure: false, lire_reponse: false } };
  const rendre = (ligne, decision, etat_apres, plus, secteurSansQuestion = secteurFil) => {
    const r = { ...base, ...(plus || {}), ligne, decision, etat_apres };
    if (r.famille !== 'debrief' && typeof r.n_questions === 'number') {
      if (r.n_questions >= QUESTIONS_GARDE) {   // v1.3 §1.4 et §3 : le code signale la garde et demande de conclure
        r.garde_atteinte = true; r.signaux = ['garde_atteinte'];
        if (decision !== 'suspendre' && decision !== 'sortie:abandon') r.consigne = { ...r.consigne, conclure: true };
      } else if (r.n_questions === QUESTIONS_CIBLE) {
        // v1.4 §1 : le diagnostic lu est celui pour lequel « n » est compté : secteur de la question désignée ; sinon celui de la demande (ligne 11) ou du fil
        const designee = r.question_id ? questionsDe(S).find(z => z.id === r.question_id) : null;
        const l = lecturesTroisieme(S, designee ? secteurQuestion(designee) || secteurFil : secteurSansQuestion,
          designee && designee.cle === 'eos_diagnostic' ? [...posteesDe(designee), designee.id] : [], [...liste(xx.ops_code), ...r.ops], decision);
        const refus = refusTroisieme(l.valeurs, motifs, l.observe);
        r.troisieme = refus ? 'refusee:' + refus : 'permise';
      }
    }
    return r;
  };
  const fermer = valeur => q ? [{ op: 'repondre', question_id: q.id, valeur }] : [];
  const conclure = { conclure: true, observer_ou_conclure: false, lire_reponse: false };
  const apres = q ? 'fermee' : 'aucune';
  const active = !!q && d.etat === 'active';
  // 1. clôture ou abandon d'un diagnostic ouvert ; en sommeil, la clôture simple n'agit pas (A-1)
  if (q && (motifs.ARRET || (cloture && active))) return rendre(1, 'sortie:abandon', apres, { ops: fermer('abandon') });
  // 2. décision du joueur : appels de « (base) » conservés, aucun appel ajouté
  if (motifs.DECISION) return rendre(2, 'sortie:decision', apres, { ops: fermer('décision du joueur') });
  // 3. demande directe : « sortie:directe » dans tous les cas ; si le message apparie aussi la question, la fermeture porte la réponse et l'appel transmet ses causes (A-3)
  if (motifs.DIRECT) {
    const lue = q && (active || (famille === 'technique' && !duModele)) ? lireReponse(q, message) : null;   // en sommeil, la ligne 6 reste pour EOS (A-1)
    if (!active && !lue) return rendre(3, 'sortie:directe', q ? d.etat : 'aucune', { consigne: conclure });
    const suite = continuer(famille, q, S, lue ? causesDe(lue) : causesPrecedentes(q), [...posteesDe(q), q.id], famille === 'debrief' ? filEtendu(q, lue ? codeOu(lue) : null) : null, 'v04 : demande directe, conclure avec le fil connu');
    return rendre(3, 'sortie:directe', 'fermee', { ops: fermer(lue ? lue.reponse : 'demande directe'), ...suite, reponse: lue ? 'code' : 'aucune', consigne: conclure });
  }
  // 3 bis. « (base) » a relancé EOS (CS l. 125-129) : aucune opération ajoutée, appel de « (base) » conservé, aucune question (A-5)
  const relance = liste(xx.ops_code).find(z => z && z.op === 'repondre' && z.valeur === RELANCE_BASE);
  if (relance) return rendre('3 bis', 'sortie:directe', q ? (q.id === relance.question_id ? 'fermee' : d.etat) : 'aucune', { consigne: conclure });
  const lue = q && (active || (famille === 'technique' && !duModele)) ? lireReponse(q, message) : null;
  // Le joueur reste dans le diagnostic EOS « z » : ni clôture, ni marqueur fort, ni compétence sans lien, ni autre secteur (conditions de A-4 et de la ligne 10 ter)
  const reste = z => !cloture && !motifs.SUJET_EXPLICITE && !appelSansLien(xx.appels, z, 'technique', message) && !autreSecteur(z, o.secteur_message);
  const eosDe = questionsDe(S).filter(z => z.cle === 'eos_diagnostic');
  const surEos = (z, plus) => {
    const c = compteDe(z);
    return { famille: 'technique', entree_type: 'symptome', question_id: z.id, n_questions: c.n, compte_motif: c.motif, question_source: c.source, ...plus };
  };
  // 10 ter, conditions (v1.4 L-5 point 3) : « differe » dure jusqu'à l'usage ; l'appel part si le joueur reste et que l'une au moins des quatre conditions vaut
  const dernier = dernierTour(xx.historique);
  const qTourActive = s => questionsDe(S).some(z => marqueModele(z) && ouverte(z) && z.diag.clos !== true && (dernier === null || String(z.diag.tour) === dernier) && secteurQuestion(z) === s);
  const demandeSur = s => o.demande === true && o.famille !== 'debrief' && (secteurNorm(o.secteur_message) || secteurNorm(o.fil)) === s;
  const aReprendre = filtre => [...eosDe].reverse().find(z => !ouverte(z) && marque(z) && z.diag.differe === true && z.diag.clos === false && reste(z) && filtre(z, secteurQuestion(z)));
  const poursuiteDifferee = (z, plus) => {
    const r = liste(z.reponses).find(y => objet(y) && y.reponse === z.reponse) || null;
    const suite = continuer('technique', z, S, r ? causesDe(r) : null, [...posteesDe(z), z.id], null, 'v04 : poursuite différée');
    return rendre('10 ter', 'poursuivre', 'fermee', surEos(z, { ...suite, reponse: r ? 'modele' : 'aucune', ...plus }));
  };
  // 4. changement de sujet : marqueur fort d'emblée ; compétence sans lien ou autre secteur nommé seulement si la réponse n'est pas appariée (A-2)
  if (active && (motifs.SUJET_EXPLICITE || (!lue && (appelSansLien(xx.appels, q, famille, message) || (famille === 'technique' && autreSecteur(q, o.secteur_message)))))) return rendre(4, 'suspendre', 'sommeil');
  // 5. recommencer, nouvelle cible (débrief, v1.1 E-4 et E-5)
  if (q && famille === 'debrief' && (motifs.RECOMMENCER || o.cible_nouvelle === true))
    return rendre(5, motifs.RECOMMENCER ? 'recommencer' : 'remplacer', 'fermee', { ops: fermer('remplacée'), suite: { questions_posees: [], fil: [] }, n_questions: 0 });
  // 6. réponse appariée par le code : fermer et poursuivre avec le fil (R-8, v1.1 E-6) ; vaut aussi pour une question EOS en sommeil (A-1)
  if (lue) {
    const suite = continuer(famille, q, S, causesDe(lue), [...posteesDe(q), q.id], famille === 'debrief' ? filEtendu(q, codeOu(lue)) : null, 'v04 : réponse à la question en cours');
    return rendre(6, 'poursuivre', 'fermee', { ops: fermer(lue.reponse), ...suite, reponse: 'code' });
  }
  if (active) {
    const m = apresMarqueur(message);
    // 7. autocorrection de la réponse précédente (v1.1 E-7)
    if (motifs.CORRECTION && !duModele) {
      const prec = famille === 'debrief' ? q.prec
        : questionsDe(S).find(z => z.cle === 'eos_diagnostic' && z.id === posteesDe(q)[posteesDe(q).length - 1]);
      const rp = objet(prec) && Array.isArray(prec.reponses) ? apparier(prec, m) : null;
      if (rp) {
        const fil = famille === 'debrief' ? [...filDe(q).slice(0, -1), { question: prec.question, reponse: codeOu(rp) }] : null;
        const suite = continuer(famille, famille === 'debrief' ? q : prec, S, causesDe(rp), [...posteesDe(q)], fil, 'v04 : réponse précédente corrigée');
        const ops = fermer('remplacée');
        if (famille === 'technique') ops.push({ op: 'repondre', question_id: prec.id, valeur: rp.reponse });
        return rendre(7, 'corriger', 'fermee', { ops, ...suite, reponse: 'code', n_questions: typeof base.n_questions === 'number' ? base.n_questions - 1 : null });
      }
    }
    // 8. ne sait pas : n'insiste pas ; la compétence choisit sans reposer (CS l. 138) ; observation ou conclusion (AR-6)
    if (motifs.NE_SAIT_PAS) {
      const suite = continuer(famille, q, S, causesPrecedentes(q), [...posteesDe(q), q.id], famille === 'debrief' ? filEtendu(q, null) : null, 'v04 : il ne sait pas, la question n\'est pas reposée');
      return rendre(8, 'ne_sait_pas', 'fermee', { ops: fermer('ne sait pas'), ...suite, reponse: 'ne_sait_pas', consigne: { conclure: false, observer_ou_conclure: true, lire_reponse: false } });
    }
    // 10 ter avant la ligne 9 (v1.4 L-5 point 2) : « q-<tour> » active et lecture différée du même secteur ; la « q-<tour> » est fermée par « marquer » (v1.3 §1.5)
    if (duModele) {
      const z = aReprendre((y, s) => !!s && s === secteurQuestion(q) && qTourActive(s));
      if (z) return poursuiteDifferee(z, { consigne: { conclure: false, observer_ou_conclure: false, lire_reponse: true } });
    }
    // 9. réponse non appariée : le modèle la lit (AR-4) ; aucun appel de diagnostic ce tour
    return rendre(9, 'lecture_modele', 'active', { reponse: 'non_comprise', relances: (duModele ? q.diag.relance === true : q.relances === 1) ? 1 : 0, consigne: { conclure: false, observer_ou_conclure: false, lire_reponse: true } });
  }
  // 10. question en sommeil et retour (v1.1 E-8 a ; technique : motif RETOUR, ou secteur de la question nommé avec une demande d'aide, A-1) ; débrief conclu relu (E-8 b)
  if (q && !duModele) {
    const retour = famille === 'debrief' ? ((motifs.RETOUR && (MOT.test(n) || RE_CETTE_PARTIE.test(n))) || (MOT.test(n) && o.cible_egale === true))
      : (motifs.RETOUR && !autreSecteur(q, o.secteur_message)) || (o.demande === true && !!secteurNorm(o.secteur_message) && secteurNorm(o.secteur_message) === secteurQuestion(q));   // v1.4 L-10
    if (retour) {
      const suite = continuer(famille, q, S, causesPrecedentes(q), [...posteesDe(q)], famille === 'debrief' ? [...filDe(q)] : null, 'v04 : reprise du diagnostic');
      return rendre(10, 'reprendre', 'fermee', { ops: fermer('remplacée'), ...suite, n_questions: typeof base.n_questions === 'number' ? base.n_questions - 1 : null });
    }
  }
  if (!q && o.demande === true && o.famille === 'debrief' && Array.isArray(o.conclusion_a_relire))
    return rendre(10, 'relire_conclusion', 'aucune', { suite: { questions_posees: o.conclusion_a_relire.map(f => f && f.question), fil: o.conclusion_a_relire.map(f => ({ ...f })) } });
  // 10 bis. résultat annoncé après « ne sait pas » (A-4)
  const der = eosDe[eosDe.length - 1];
  if (der && der.reponse === 'ne sait pas' && marque(der) && der.diag.clos === false && present(der.diag.tour)
    && liste(xx.historique).some(h => h && present(h.tour_id) && String(h.tour_id) === String(der.diag.tour)) && reste(der)) {
    const r = lireReponse(der, message);
    if (r) {
      const suite = continuer('technique', der, S, causesDe(r), [...posteesDe(der), der.id], null, 'v04 : résultat annoncé après « ne sait pas »');
      return rendre('10 bis', 'poursuivre', 'fermee', surEos(der, { ops: [{ op: 'repondre', question_id: der.id, valeur: r.reponse }], ...suite, reponse: 'code', remplace_appel_eos: true }));
    }
  }
  // 10 ter. poursuite différée : le modèle a fermé une question EOS (« diag.differe »), l'appel n'est pas encore parti, le diagnostic n'est pas clos et le joueur y reste (v1.4 L-5)
  const dif = aReprendre((z, s) => (dernier !== null && String(z.diag.tour) === dernier) || (!!s && (qTourActive(s) || demandeSur(s))) || motifs.RETOUR);
  if (dif) return poursuiteDifferee(dif);
  // question en sommeil : elle ne masque pas une demande d'aide sur un autre secteur, ni une demande quand seule une question du modèle sommeille (ligne 11)
  const horsSommeil = !!q && famille === 'technique' && o.demande === true && o.famille !== 'debrief' && (duModele || autreSecteur(q, o.secteur_message));
  if (q && !horsSommeil) return rendre(12, 'aucune', 'sommeil');
  // 11. aucun diagnostic ouvert, demande d'aide ou de débrief (AR-0). Sans compétence qui puisse rendre une question : répondre ; le modèle applique AR-0.
  if (o.demande === true) {
    const appel = objet(o.appel_ouverture) ? copier(o.appel_ouverture) : null;
    const famille11 = o.famille || null;
    const secteur = secteurFil || (appel && objet(appel.parametres) ? secteurDe(appel.parametres.symptome) : null);
    // v1.4 L-5 point 4, tout le connu : les questions EOS du diagnostic (§1) comptent comme posées ; une « non posée » ne l'a pas été (AR-12)
    const s11 = secteurNorm(secteur);
    const connues = famille11 === 'technique' && s11 ? eosDe.filter(z => marque(z) && secteurNorm(z.diag.secteur) === s11 && z.diag.clos === false && z.reponse !== 'non posée') : [];
    const p = appel && appel.competence === 'eos' && appel.capacite === 'eos.consulter' && objet(appel.parametres) ? appel.parametres : null;
    const posees11 = connues.length ? [...new Set([...liste(p && p.questions_posees), ...connues.map(z => z.id)])] : [];
    const memes = p && p.symptome ? connues.filter(z => z.symptome === p.symptome) : [];
    if (memes.length) {   // autre symptôme : paramètres inchangés
      p.questions_posees = [...new Set([...liste(p.questions_posees), ...memes.map(z => z.id)])];
      if (!liste(p.causes).length) {
        const r = [...memes].reverse().map(z => liste(z.reponses).find(y => objet(y) && y.reponse === z.reponse)).find(Boolean);
        if (r && causesDe(r).length) p.causes = causesDe(r);
      }
    }
    const c = famille11 === 'technique' ? compterQuestions({ famille: 'technique', competence: !!appel, secteur, session: S, tour_id: xx.tour_id, questions_posees: posees11 }) : null;
    const commun = { famille: famille11, entree_type: null, question_id: null, n_questions: c ? c.n : (appel ? 0 : null), compte_motif: c ? c.motif : null, question_source: appel && c && c.n > 0 ? c.source : 'aucune',
      suite: connues.length ? { questions_posees: posees11, fil: null } : null };
    if (!appel) return rendre(11, 'repondre_direct', 'aucune', commun, secteur);
    return rendre(11, 'ouvrir', 'aucune', { ...commun, appel, a_confirmer: true }, secteur);
  }
  // 12. autre
  return rendre(12, 'aucune', 'aucune');
}

// Fusion locale des seules opérations de session « question » et « repondre » (pour compter après marquage).
function sessionApres(session, ops) {
  const qs = questionsDe(session).map(q => ({ ...q }));
  for (const d of ops) {
    if (!objet(d)) continue;
    if (d.op === 'question') { const el = { ...d }; delete el.op; const i = qs.findIndex(z => z.id === d.id); if (i >= 0) qs[i] = el; else qs.push(el); }
    else if (d.op === 'repondre') { const z = qs.find(y => y.id === d.question_id); if (z) z.reponse = d.valeur; }
  }
  return { questions: qs };
}

// L-5 point 1 : l'appel du tour est un appel EOS sur ce secteur (secteur lu dans l'appel, sinon celui du fil).
const appelEosSur = (a, secteur, secteurDuFil) => {
  if (!objet(a) || a.competence !== 'eos' || a.capacite !== 'eos.consulter') return false;
  const p = objet(a.parametres) ? a.parametres : {};
  const s = secteurNorm(secteurDe(p.symptome) || p.theme) || secteurDuFil;
  return !!s && s === secteur;
};

// Marquage (v1.3 §1.2, §1.3, §1.5 ; A-1 reformulation ; ligne 10 ter ; v1.4 L-3, L-4, L-5 point 1). Rend le delta marqué, les clôtures et les réémissions. À appeler par « v0.4 Validation » (branchement : lot L4).
// e = { comprehension_v04: bool, tour_id, session (avant le tour), historique, delta: [opérations du tour, « repondre » du code, « q-<tour> » et « eos_diagnostic » de « Sortie »],
//       decision, question_id (question de la décision), forme: <forme déclarée> | null, rk9: { appliquee }, fil: { secteur } | <secteur> | null, demande: bool, question_competence: bool,
//       message_court: bool, reponse_comprise: { valeur, statut } | null, reponse_servie: <texte servi>, questions_posees (compétence, pour le compte rendu),
//       appel: <appel rendu par « decider » au tour> | null (v1.4 L-5 : consommation de « differe » à la ligne 11),
//       fiche: <fiche scellée, fournie SEULEMENT si l'identité l'autorise> | null }
function marquer(e) {
  const o = e || {};
  const delta = liste(o.delta).map(copier);
  const rien = { delta, clotures: [], reemissions: [], n_questions: null, compte_motif: null, garde_atteinte: false, signaux: [] };
  if (o.comprehension_v04 !== true) return rien;   // drapeau éteint : aucune marque, delta inchangé
  const S = objet(o.session) ? o.session : {}, qs = questionsDe(S);
  const tour = present(o.tour_id) ? o.tour_id : null, dernier = dernierTour(o.historique);
  const fil = secteurBrut(o.fil), secteur = secteurNorm(fil);
  const rc = objet(o.reponse_comprise) ? o.reponse_comprise : null;
  const clotures = [], modifies = new Map();
  const dejaFermee = id => delta.some(z => objet(z) && z.op === 'repondre' && z.question_id === id) || clotures.some(z => z.question_id === id);
  const fermer = (id, valeur) => { if (!dejaFermee(id)) clotures.push({ op: 'repondre', question_id: id, valeur }); };
  const courant = q => modifies.get(q.id) || q;
  const modifier = (q, diag, plus) => { const z = copier(courant(q)); Object.assign(z, plus || {}); z.diag = { ...(objet(z.diag) ? z.diag : {}), ...diag }; modifies.set(q.id, z); };
  // v1.4 L-5 point 1 : « differe » dure jusqu'à l'usage ; il repasse à faux quand l'appel est fait (10 ter, ou ligne 11 avec un appel sur ce secteur) ou à la clôture (plus bas)
  const ouverture = o.decision === 'ouvrir' || o.decision === 'repondre_direct';
  for (const q of qs) {
    if (q.cle !== 'eos_diagnostic' || !marque(q) || q.diag.differe !== true) continue;
    if ((o.decision === 'poursuivre' && o.question_id === q.id) || (ouverture && appelEosSur(o.appel, secteurQuestion(q), secteur))) modifier(q, { differe: false });
  }
  // v1.4 L-4 : résultat d'un essai relu (ligne 10 bis) : la question réécrite porte « observe »
  for (const q of qs) if (essaiRelu(q, delta, o.decision)) modifier(q, { observe: true });
  // §1.5 : « q-<tour> » active (posée au dernier tour)
  const active = dernier === null ? null : qs.find(q => estQTour(q) && q.id === 'q-' + dernier && ouverte(q)) || null;
  let relance = false;
  if (active && !dejaFermee(active.id)) {
    const dejaRelance = marqueModele(active) && active.diag.relance === true;
    let valeur = null;
    if (rc) {
      if (rc.statut === 'reponse' || rc.statut === 'autre') valeur = 'répondue';
      else if (rc.statut === 'ne_sait_pas') valeur = 'ne sait pas';
      else if (rc.statut === 'aucune') { if (dejaRelance) valeur = 'sans réponse'; else relance = marqueModele(active) && active.diag.clos !== true; }
    } else if (o.message_court === true && o.decision !== 'suspendre') valeur = 'répondue';
    if (valeur) {
      fermer(active.id, valeur);
      if (dejaRelance) {   // la question et sa reformulation se ferment ensemble
        const avant = qs.slice(0, qs.indexOf(active)).filter(q => marqueModele(q) && ouverte(q) && q.diag.relance === false && q.diag.clos === false && secteurQuestion(q) === secteurQuestion(active));
        if (avant.length) fermer(avant[avant.length - 1].id, valeur);
      }
    }
  }
  // question EOS lue par le modèle (tour « lecture_modele ») : fermeture différée, ou reformulation réémise avec le tour courant (A-1, ligne 10 ter)
  if (o.decision === 'lecture_modele') {
    const q = qs.find(z => z.cle === 'eos_diagnostic' && z.id === o.question_id && ouverte(z));
    if (q && !dejaFermee(q.id)) {
      const diag = marque(q) ? {} : { v: 1, famille: 'technique', secteur: secteurBrut(q.secteur) || secteurDe(q.symptome) || fil, origine: 'eos', tour, relance: false, clos: false, differe: false };
      const poursuite = valeur => { fermer(q.id, valeur); if (tour !== null) modifier(q, { ...diag, differe: true, tour }); };   // v1.4 L-5 : « diag.tour » = tour de la lecture
      if (rc && rc.statut === 'reponse' && liste(q.reponses).some(r => objet(r) && r.reponse === rc.valeur)) poursuite(rc.valeur);
      else if (rc && (rc.statut === 'reponse' || rc.statut === 'autre')) poursuite('sans réponse');   // jamais de texte libre en session (v1.2 §B10)
      else if (rc && rc.statut === 'ne_sait_pas') fermer(q.id, 'ne sait pas');
      else if (q.relances === 1) poursuite('sans réponse');
      else if (tour !== null) modifier(q, { ...diag, tour }, { relances: 1 });
    }
  }
  // marques des questions du tour
  const questionCompetence = o.question_competence === true || delta.some(z => objet(z) && z.op === 'question' && CLES[z.cle]);
  const diagnosticOuvert = !!secteur && qs.some(q => secteurQuestion(q) === secteur && ((marque(q) && q.diag.clos === false) || (q.cle === 'eos_diagnostic' && ouverte(q) && !marque(q))));
  const formeAbsente = !present(o.forme), rk9 = !!(o.rk9 && o.rk9.appliquee === true);
  let motifCompte = null, marqueeComptee = false;
  for (const z of delta) {
    if (!objet(z) || z.op !== 'question') continue;
    if (z.cle === 'eos_diagnostic') {
      if (tour !== null) z.diag = { v: 1, famille: 'technique', secteur: secteurBrut(z.secteur) || secteurDe(z.symptome) || fil, origine: 'eos', tour, relance: false, clos: false, differe: false };
      continue;
    }
    if (!estQTour(z)) continue;
    if (tour === null || z.id === 'q-x') { motifCompte = 'tour_id_absent'; continue; }
    const forme = rk9 ? o.forme !== 'echange' : (o.forme === 'diagnostic' || (formeAbsente && (o.demande === true || diagnosticOuvert)));
    if (questionCompetence || !forme) continue;
    if (!secteur) { motifCompte = 'secteur_absent'; continue; }
    const estRelance = relance && secteurQuestion(active) === secteur;
    z.diag = { v: 1, famille: 'technique', secteur: fil, origine: 'modele', tour, relance: estRelance, clos: false, differe: false };
    if (!estRelance) marqueeComptee = true;
  }
  // §1.3 : clôture du diagnostic, par sortie, ou par une réponse servie sur ce secteur sans « ? »
  const sortie = SORTIES.includes(o.decision);
  const conclusion = !sortie && typeof o.reponse_servie === 'string' && !o.reponse_servie.includes('?') && (formeAbsente || o.forme === 'conseil' || o.forme === 'analyse')
    && o.decision !== 'suspendre' && o.decision !== 'ne_sait_pas';
  const sortante = qs.find(q => q.id === o.question_id);
  // v1.4 L-3 : une conclusion ne ferme pas un diagnostic qui attend un essai : après les opérations du tour, la dernière question marquée non close du secteur
  // est fermée « ne sait pas » et son « diag.tour » est encore dans l'historique. Les sorties ferment toujours.
  const attendEssai = () => {
    const z = sessionApres({ questions: qs.map(courant) }, [...delta, ...clotures]).questions.filter(q => marque(q) && secteurNorm(q.diag.secteur) === secteur && q.diag.clos === false).pop();
    return !!z && z.reponse === 'ne sait pas' && present(z.diag.tour) && liste(o.historique).some(h => h && present(h.tour_id) && String(h.tour_id) === String(z.diag.tour));
  };
  const clos = sortie ? (sortante && sortante.cle === 'debrief_entonnoir' ? null : secteurQuestion(sortante) || secteur) : (conclusion && !attendEssai() ? secteur : null);   // la sortie d'un débrief ne clôt aucun diagnostic technique
  if (clos) {
    for (const z of delta) if (objet(z) && z.op === 'question' && marque(z) && secteurNorm(z.diag.secteur) === clos) { z.diag.clos = true; z.diag.differe = false; }
    for (const q of qs) { const c = courant(q); if (marque(c) && secteurNorm(c.diag.secteur) === clos && c.diag.clos === false) modifier(q, { clos: true, differe: false }); }
  }
  // réémissions : même id, mêmes champs, réponse du tour comprise ; « fiche » seulement si elle est fournie
  const reemissions = [];
  for (const q of qs) {
    if (!modifies.has(q.id)) continue;
    const el = copier(modifies.get(q.id)); delete el.op; delete el.fiche;
    if (JSON.stringify(el.diag) === JSON.stringify(q.diag) && el.relances === q.relances) continue;
    const v = valeurAuTour(el, [...delta, ...clotures]);
    if (v === undefined) delete el.reponse; else el.reponse = v;
    reemissions.push({ op: 'question', ...el, ...(present(o.fiche) ? { fiche: copier(o.fiche) } : {}) });
  }
  const sortieDelta = [...delta, ...clotures, ...reemissions];
  const compte = (session) => compterQuestions({ famille: 'technique', competence: false, secteur, session, tour_id: tour, questions_posees: o.questions_posees });
  const avant = compte(S), apres = compte(sessionApres(S, sortieDelta));
  const garde = marqueeComptee && avant.n !== null && avant.n >= QUESTIONS_GARDE;   // §1.4 : la question posée reste enregistrée, la garde est signalée
  return { delta: sortieDelta, clotures, reemissions, n_questions: motifCompte ? null : apres.n, compte_motif: motifCompte || apres.motif, garde_atteinte: garde, signaux: garde ? ['garde_atteinte'] : [] };
}

module.exports = { decider, evaluerQuestion, issueOuverture, filtreConnu, compterQuestions, marquer, questionDiagnostic, lireMotifs, apresMarqueur, normaliser, apparier,
  VERSION_APPROFONDIR, QUESTIONS_CIBLE, QUESTIONS_GARDE, DECISIONS, FERMETURES, SIGNAUX, SECTEURS_FIL, RELANCE_BASE,
  RECOPIES: { kgNorm, KG_VIDES, kgCles, kgClesTexte, apparier, secteurDe, RE_VEUT_EXERCICE, SUJET_EXPLICITE_A, SUJET_EXPLICITE_B, SUJET_FORT_A, NEGATION_A, NEGATION_B } };
