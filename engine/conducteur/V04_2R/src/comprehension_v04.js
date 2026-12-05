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
