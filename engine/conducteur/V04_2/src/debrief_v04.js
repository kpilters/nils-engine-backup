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
