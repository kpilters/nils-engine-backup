// NILS — conducteur v0.4.3, lot L1 : politique « approfondir ou répondre » (ENG-05 v1.2, CONTRAT_DEBRIEF_v1_2 §B4, §B6 ; plan V043 v1, D-121).
// Module PUR, CommonJS, sans dépendance, sans horloge, sans réseau, sans lecture de l'environnement. Ne modifie jamais ses entrées.
// Aucun contenu de golf : les questions, les réponses attendues et les causes viennent de la compétence ; le module ne fait que les comparer, les compter et les borner.
// Non branché : l'intégration dans les nœuds (« Comprendre et sélectionner », « Préparer la rédaction », « v0.4 Validation et restitution ») relève du lot L4.
// « CS l. N » renvoie à docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js
// NON FAIT, retour à ATHÉNA (plan §4, P-2) : le rattachement des questions « q-<tour> » à un diagnostic, donc le compte au grand jeu. Le module rend alors n_questions = null et ne devine rien.
'use strict';
const VERSION_APPROFONDIR = 'nils.v04.approfondir@1';
const QUESTIONS_CIBLE = 2;
const QUESTIONS_GARDE = 3;   // AR-3, K-10 (D-121) : garde technique, pas une cible
const REPONSES_DE_CONTEXTE = 2;   // AR-1 : deux derniers messages du joueur dans le fil
const DECISIONS = ['sortie:abandon', 'sortie:decision', 'sortie:directe', 'suspendre', 'recommencer', 'remplacer', 'poursuivre', 'corriger', 'ne_sait_pas', 'lecture_modele', 'reprendre', 'relire_conclusion', 'ouvrir', 'repondre_direct', 'aucune'];   // §B6.2
const FERMETURES = ['sans réponse', 'ne sait pas', 'abandon', 'décision du joueur', 'demande directe', 'remplacée', 'non posée'];   // §B7 (hors réponse de la liste)
const SIGNAUX = ['question_deja_connue', 'question_deja_posee', 'question_non_posee', 'prescription_avant_question', 'garde_atteinte', 'deux_questions'];   // §B9
const CLES = { eos_diagnostic: 'technique', debrief_entonnoir: 'debrief' };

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
// CS l. 214 (v1.1 §B4.1, CHANGEMENT) : changement de sujet explicite.
const SUJET_EXPLICITE_A = /^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/, SUJET_EXPLICITE_B = / (autre question|autre sujet) /;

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

// Partie du message brut qui suit le DERNIER marqueur (v1.1 E-6) ; sans marqueur, le message entier. La ponctuation est gardée (kgClesTexte la lit).
function apresMarqueur(message) {
  const brut = String(message || '').normalize('NFC');
  let plie = '';
  for (let i = 0; i < brut.length; i++) { const f = brut[i].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); plie += f.length === 1 ? f : brut[i]; }
  const re = new RegExp('(^|[^a-z0-9])(' + MARQ_SRC.replace(/ /g, '[^a-z0-9]+') + ')(?![a-z0-9])', 'g');
  let m, fin = -1;
  while ((m = re.exec(plie)) !== null) fin = m.index + m[0].length;
  return fin < 0 ? brut : brut.slice(fin);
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
    SUJET_EXPLICITE: t(SUJET_EXPLICITE_A) || t(SUJET_EXPLICITE_B),
    NOMBRE: t(RE_NOMBRE),
    CORRECTION: new RegExp(' ' + MARQ_SRC + ' ').test(n) || t(RE_EN_FAIT),
  };
}

// Question de diagnostic du tour : seules les questions de compétence (eos_diagnostic, debrief_entonnoir). Les « q-<tour> » ne sont pas rattachées (P-2).
// 1. question de débrief dont « tour » est le dernier tour de l'historique (v1.1 §B3.2) ; 2. sinon dernière question EOS ouverte (R-8 en service : aucun champ de tour) ;
// 3. sinon dernière question de débrief ouverte : en sommeil si les deux tours sont lisibles, active à défaut de tour_id (v1.1 §B3.2).
function questionDiagnostic(session, historique) {
  const qs = liste(objet(session) ? session.questions : null).filter(q => objet(q) && CLES[q.cle] && ouverte(q) && Array.isArray(q.reponses));
  const h = liste(historique), dernier = h.length ? h[h.length - 1] : null;
  const tourDernier = dernier && dernier.tour_id !== undefined && dernier.tour_id !== null ? String(dernier.tour_id) : null;
  const lisible = q => tourDernier !== null && q.tour !== undefined && q.tour !== null;
  const deb = qs.filter(q => q.cle === 'debrief_entonnoir'), eos = qs.filter(q => q.cle === 'eos_diagnostic');
  const debActive = deb.filter(q => lisible(q) && String(q.tour) === tourDernier);
  if (debActive.length) return { question: debActive[debActive.length - 1], famille: 'debrief', etat: 'active' };
  if (eos.length) return { question: eos[eos.length - 1], famille: 'technique', etat: 'active' };
  if (deb.length) { const q = deb[deb.length - 1]; return { question: q, famille: 'debrief', etat: lisible(q) ? 'sommeil' : 'active' }; }
  return { question: null, famille: null, etat: 'aucune' };
}

// Appel retenu par « (base) » sans lien avec la question active (§B6.2 ligne 4 ; v1.1 §B4.1 CHANGEMENT, E-6 c).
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
    const sq = q.secteur && q.secteur !== 'autre' ? q.secteur : secteurDe(q.symptome);
    return !!sa && !!sq && sa !== sq;
  });
}

const posteesDe = q => liste(q && q.posees);
const filDe = q => liste(q && q.fil);
const filEtendu = (q, reponse) => [...filDe(q), { question: q.question_ref, reponse }];
const faitDe = (session, cle) => { const f = liste(objet(session) ? session.faits : null).find(z => z && z.cle === cle); return f ? f.valeur : undefined; };
// Forme d'appel de R-8 (CS l. 137-138). Famille débrief : l'interface dépend de P-1, aucun appel n'est construit ici (« suite » porte le fil).
function appelEos(q, session, causes, questionsPosees, justification) {
  const i = faitDe(session, 'index');
  return { competence: 'eos', capacite: 'eos.consulter', parametres: { intention: q.intention || 'sentrainer', symptome: q.symptome || null, causes, questions_posees: questionsPosees, index: i === undefined ? null : i }, justification };
}
const causesPrecedentes = q => Array.isArray(q.causes_precedentes) && q.causes_precedentes.length ? [...q.causes_precedentes] : null;
function continuer(famille, q, session, causes, questionsPosees, fil, justification) {
  if (famille === 'technique') return { appel: appelEos(q, session, causes, questionsPosees, justification), suite: { questions_posees: questionsPosees, fil: null } };
  return { appel: null, suite: { questions_posees: questionsPosees, fil } };
}

// Compte des questions discriminantes d'un diagnostic (§B7), AVANT la question proposée au tour.
// Compétence : longueur de « questions_posees » (EOS) ou de « fil » (débrief) ; une question fermée « non posée » ne compte pas (AR-12).
// P-1 (plan §4) : au tour où RK-9 s'applique, la question posée par le modèle compte pour une ; source « modele ».
// Sans compétence (grand jeu) : non lisible (P-2), jamais deviné.
function compterQuestions(e) {
  const o = e || {};
  if (o.famille !== 'technique' && o.famille !== 'debrief') return { n: null, lisible: false, motif: 'famille_absente', source: 'aucune' };
  if (o.competence === false) return { n: null, lisible: false, motif: 'p2_non_lisible', source: 'modele' };
  const fermees = new Set(liste(objet(o.session) ? o.session.questions : null).filter(q => q && q.reponse === 'non posée').map(q => o.famille === 'debrief' ? q.question_ref : q.id));
  let n = o.famille === 'debrief' ? liste(o.fil).filter(f => f && !fermees.has(f.question)).length : liste(o.questions_posees).filter(id => !fermees.has(id)).length;
  let source = o.famille === 'debrief' ? 'debrief' : 'eos';
  if (o.rk9 && o.rk9.appliquee === true && o.rk9.question_modele_posee === true) { n += 1; source = 'modele'; }
  return { n, lisible: true, motif: null, source };
}

// Réponses déjà enregistrées pour le même diagnostic (K-c), y compris celles que le code enregistre au tour (ops).
function reponsesEnregistrees(e) {
  const qs = liste(objet(e.session) ? e.session.questions : null).filter(objet);
  const ops = liste(e.ops_tour).filter(z => z && z.op === 'repondre');
  const valeurDe = q => { const o = [...ops].reverse().find(z => z.question_id === q.id); return o ? o.valeur : q.reponse; };
  const out = [];
  if (e.famille === 'debrief') {
    const refs = new Set(liste(e.fil).map(f => f && f.question));
    for (const f of liste(e.fil)) if (f && typeof f.reponse === 'string') out.push(f.reponse);
    for (const q of qs) if (q.cle === 'debrief_entonnoir' && refs.has(q.question_ref)) { const v = valeurDe(q); if (typeof v === 'string') out.push(v); }
  } else {
    const ids = new Set(liste(e.questions_posees));
    for (const q of qs) if (q.cle === 'eos_diagnostic' && ids.has(q.id)) { const v = valeurDe(q); if (typeof v === 'string') out.push(v); }
  }
  return out;
}
// Une valeur de fermeture (§B7, ou celles que CS et « Sortie » écrivent en service : « sans réponse : … », « refus : … », « exercice servi : … ») n'est pas une réponse du joueur.
const estReponse = v => !FERMETURES.includes(v) && !/^(sans réponse|refus|exercice servi) :/.test(v);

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

// Évaluation de la question rendue par la compétence (AR-1 puis AR-3). « poser: true » = proposable au modèle ; l'enregistrement reste soumis à AR-12 (lot L4).
// e = { famille, question: { id, libelle, reponses } | null, message, messages_fil: [messages précédents du joueur dans le MÊME fil, du plus ancien au plus récent],
//       session, ops_tour, questions_posees (technique), fil (débrief), rk9 }
function evaluerQuestion(e) {
  const o = e || {};
  const compte = compterQuestions({ famille: o.famille, competence: true, session: o.session, questions_posees: o.questions_posees, fil: o.fil, rk9: o.rk9 });
  const deja = compte.lisible ? compte.n : null;
  const base = { version: VERSION_APPROFONDIR, poser: false, motif: null, filtre_connu: { applique: false, source: null }, appariee: null, suite: null,
    n_questions: deja, garde_atteinte: deja !== null && deja >= QUESTIONS_GARDE, troisieme_question: false, question_source: 'aucune', signaux: [], conclure: true };
  if (deja === null) return { ...base, motif: 'compte_non_lisible' };
  if (base.garde_atteinte) base.signaux = ['garde_atteinte'];
  const q = o.question;
  if (!objet(q) || !q.id || !q.libelle) return { ...base, motif: 'absente' };
  const posees = o.famille === 'debrief' ? liste(o.fil).map(f => f && f.question) : liste(o.questions_posees);
  if (posees.includes(q.id)) return { ...base, motif: 'deja_posee', signaux: [...base.signaux, 'question_deja_posee'] };
  const f = filtreConnu(q, o);
  if (f.applique) {
    const suite = { questions_posees: [...posees, q.id], reponse: f.appariee.reponse, causes: Array.isArray(f.appariee.causes) ? [...f.appariee.causes] : [] };
    return { ...base, motif: 'deja_connue', filtre_connu: { applique: true, source: f.source }, appariee: { ...f.appariee }, suite, signaux: [...base.signaux, 'question_deja_connue'] };
  }
  if (base.garde_atteinte) return { ...base, motif: 'garde' };
  if (deja >= QUESTIONS_CIBLE) {
    // AR-3 : (i) la compétence rend encore une question (acquis ici) ; (ii) aucune réponse « ne sait pas » ; (iii) ni impatience ni décision (motifs DIRECT, DECISION ou fermetures correspondantes)
    const vals = reponsesEnregistrees(o), m = lireMotifs(o.message);
    if (vals.includes('ne sait pas') || m.NE_SAIT_PAS) return { ...base, motif: 'troisieme_refusee:ne_sait_pas' };
    if (m.DIRECT || vals.includes('demande directe')) return { ...base, motif: 'troisieme_refusee:impatience' };
    if (m.DECISION || vals.includes('décision du joueur')) return { ...base, motif: 'troisieme_refusee:decision' };
  }
  return { ...base, poser: true, conclure: false, n_questions: deja + 1, troisieme_question: deja === QUESTIONS_CIBLE, question_source: compte.source === 'modele' ? 'modele' : (o.famille === 'debrief' ? 'debrief' : 'eos') };
}
// §B6.2 ligne 11 : issue d'une ouverture, une fois la question de la compétence évaluée (AR-0).
const issueOuverture = ev => ev && ev.poser === true ? 'ouvrir' : 'repondre_direct';

// Décision du tour (§B6.2 : la première ligne qui s'applique l'emporte).
// x : sortie de « Comprendre et sélectionner » { message, session, historique, lecture_code: { L: { cloture } }, appels }.
// opts : { demande: bool (demande d'aide ou de débrief, établie par l'appelant), famille: 'technique'|'debrief'|null, appel_ouverture: <appel de la compétence, construit par l'appelant (S-5, R-8, débrief)> | null,
//          cible_nouvelle: bool (v1.1 E-5), cible_egale: bool (v1.1 E-8 a), conclusion_a_relire: <fil> | null (v1.1 E-8 b), message_lu: <message après la tolérance v0.4> }
function decider(x, opts) {
  const o = opts || {}, xx = objet(x) ? x : {};
  const message = typeof o.message_lu === 'string' ? o.message_lu : String(xx.message || '');
  const motifs = lireMotifs(message), n = normaliser(message);
  const S = objet(xx.session) ? xx.session : {};
  const cloture = !!(xx.lecture_code && xx.lecture_code.L && xx.lecture_code.L.cloture);
  const d = questionDiagnostic(S, xx.historique), q = d.question, famille = d.famille || o.famille || null;
  let n_questions = null, source = 'aucune';
  if (q) {
    const c = compterQuestions({ famille, competence: true, session: S, questions_posees: [...posteesDe(q), q.id], fil: famille === 'debrief' ? filEtendu(q, null) : null });
    n_questions = c.n; source = c.source;
  }
  const base = { version: VERSION_APPROFONDIR, famille, entree_type: q ? (famille === 'debrief' ? 'cible' : 'symptome') : null, motifs, etat_avant: d.etat, question_id: q ? q.id : null,
    ops: [], appel: null, suite: null, a_confirmer: false, reponse: 'aucune', relances: null, n_questions, compte_motif: null, question_source: source,
    consigne: { conclure: false, observer_ou_conclure: false, lire_reponse: false } };
  const rendre = (ligne, decision, etat_apres, plus) => ({ ...base, ...(plus || {}), ligne, decision, etat_apres });
  const fermer = valeur => q ? [{ op: 'repondre', question_id: q.id, valeur }] : [];
  const conclure = { conclure: true, observer_ou_conclure: false, lire_reponse: false };
  const apres = q ? 'fermee' : 'aucune';
  // 1. clôture ou abandon d'un diagnostic ouvert
  if (q && (cloture || motifs.ARRET)) return rendre(1, 'sortie:abandon', apres, { ops: fermer('abandon') });
  // 2. décision du joueur : appels de « (base) » conservés, aucun appel ajouté
  if (motifs.DECISION) return rendre(2, 'sortie:decision', apres, { ops: fermer('décision du joueur') });
  // 3. demande directe : suite utile avec le fil connu (parcours EOS en cours : forme de la relance, CS l. 138), et conclure
  if (motifs.DIRECT) {
    const suite = q ? continuer(famille, q, S, causesPrecedentes(q), [...posteesDe(q), q.id], famille === 'debrief' ? filEtendu(q, null) : null, 'v04 : demande directe, conclure avec le fil connu') : {};
    return rendre(3, 'sortie:directe', apres, { ops: fermer('demande directe'), ...suite, consigne: conclure });
  }
  const active = !!q && d.etat === 'active';
  // 4. changement de sujet : la question reste ouverte, en sommeil
  if (active && (motifs.SUJET_EXPLICITE || appelSansLien(xx.appels, q, famille, message))) return rendre(4, 'suspendre', 'sommeil');
  // 5. recommencer, nouvelle cible (débrief, v1.1 E-4 et E-5)
  if (q && famille === 'debrief' && (motifs.RECOMMENCER || o.cible_nouvelle === true))
    return rendre(5, motifs.RECOMMENCER ? 'recommencer' : 'remplacer', 'fermee', { ops: fermer('remplacée'), suite: { questions_posees: [], fil: [] }, n_questions: 0 });
  if (active) {
    const m = apresMarqueur(message);
    const nombre = q.type_reponse === 'nombre' ? (RE_NOMBRE.exec(normaliser(m)) || [null])[0] : null;
    const r = apparier(q, m) || (nombre ? { reponse: nombre.trim() } : null);
    // 6. réponse appariée par le code : fermer et poursuivre avec le fil (R-8, v1.1 E-6)
    if (r) {
      const causes = Array.isArray(r.causes) ? [...r.causes] : [];
      const suite = continuer(famille, q, S, causes, [...posteesDe(q), q.id], famille === 'debrief' ? filEtendu(q, r.code !== undefined && r.code !== null ? r.code : r.reponse) : null, 'v04 : réponse à la question en cours');
      return rendre(6, 'poursuivre', 'fermee', { ops: fermer(r.reponse), ...suite, reponse: 'code' });
    }
    // 7. autocorrection de la réponse précédente (v1.1 E-7)
    if (motifs.CORRECTION) {
      const prec = famille === 'debrief' ? q.prec
        : liste(S.questions).find(z => z && z.cle === 'eos_diagnostic' && z.id === posteesDe(q)[posteesDe(q).length - 1]);
      const rp = objet(prec) && Array.isArray(prec.reponses) ? apparier(prec, m) : null;
      if (rp) {
        const causes = Array.isArray(rp.causes) ? [...rp.causes] : [];
        const fil = famille === 'debrief' ? [...filDe(q).slice(0, -1), { question: prec.question, reponse: rp.code !== undefined && rp.code !== null ? rp.code : rp.reponse }] : null;
        const suite = continuer(famille, famille === 'debrief' ? q : prec, S, causes, [...posteesDe(q)], fil, 'v04 : réponse précédente corrigée');
        const ops = fermer('remplacée');
        if (famille === 'technique') ops.push({ op: 'repondre', question_id: prec.id, valeur: rp.reponse });
        return rendre(7, 'corriger', 'fermee', { ops, ...suite, reponse: 'code', n_questions: posteesDe(q).length });
      }
    }
    // 8. ne sait pas : n'insiste pas ; la compétence choisit sans reposer (CS l. 138) ; observation ou conclusion (AR-6)
    if (motifs.NE_SAIT_PAS) {
      const suite = continuer(famille, q, S, causesPrecedentes(q), [...posteesDe(q), q.id], famille === 'debrief' ? filEtendu(q, null) : null, 'v04 : il ne sait pas, la question n\'est pas reposée');
      return rendre(8, 'ne_sait_pas', 'fermee', { ops: fermer('ne sait pas'), ...suite, reponse: 'ne_sait_pas', consigne: { conclure: false, observer_ou_conclure: true, lire_reponse: false } });
    }
    // 9. réponse non appariée : le modèle la lit (AR-4) ; aucun appel de diagnostic ce tour
    return rendre(9, 'lecture_modele', 'active', { reponse: 'non_comprise', relances: q.relances === 1 ? 1 : 0, consigne: { conclure: false, observer_ou_conclure: false, lire_reponse: true } });
  }
  // 10. question en sommeil et retour (v1.1 E-8 a) ; débrief conclu relu (E-8 b)
  if (q && d.etat === 'sommeil') {
    const retour = famille === 'debrief' ? ((motifs.RETOUR && (MOT.test(n) || RE_CETTE_PARTIE.test(n))) || (MOT.test(n) && o.cible_egale === true)) : motifs.RETOUR;
    if (retour) {
      const suite = continuer(famille, q, S, causesPrecedentes(q), [...posteesDe(q)], famille === 'debrief' ? [...filDe(q)] : null, 'v04 : reprise du diagnostic');
      return rendre(10, 'reprendre', 'fermee', { ops: fermer('remplacée'), ...suite, n_questions: posteesDe(q).length });
    }
    return rendre(12, 'aucune', 'sommeil');
  }
  if (!q && o.demande === true && o.famille === 'debrief' && Array.isArray(o.conclusion_a_relire))
    return rendre(10, 'relire_conclusion', 'aucune', { suite: { questions_posees: o.conclusion_a_relire.map(f => f && f.question), fil: o.conclusion_a_relire.map(f => ({ ...f })) } });
  // 11. aucun diagnostic ouvert, demande d'aide ou de débrief (AR-0). Sans compétence qui puisse rendre une question : répondre ; le modèle applique AR-0.
  if (!q && o.demande === true) {
    if (!objet(o.appel_ouverture)) {
      const grandJeu = o.famille === 'technique';
      return rendre(11, 'repondre_direct', 'aucune', { n_questions: null, compte_motif: grandJeu ? 'p2_non_lisible' : null });
    }
    return rendre(11, 'ouvrir', 'aucune', { appel: JSON.parse(JSON.stringify(o.appel_ouverture)), a_confirmer: true, n_questions: 0 });
  }
  // 12. autre
  return rendre(12, 'aucune', q ? d.etat : 'aucune');
}

module.exports = { decider, evaluerQuestion, issueOuverture, filtreConnu, compterQuestions, questionDiagnostic, lireMotifs, apresMarqueur, normaliser, apparier,
  VERSION_APPROFONDIR, QUESTIONS_CIBLE, QUESTIONS_GARDE, DECISIONS, FERMETURES, SIGNAUX,
  RECOPIES: { kgNorm, KG_VIDES, kgCles, kgClesTexte, apparier, secteurDe, RE_VEUT_EXERCICE, SUJET_EXPLICITE_A, SUJET_EXPLICITE_B, NEGATION_A, NEGATION_B } };
