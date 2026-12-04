// NILS — Conducteur v0.1.8 (banc L3C, M2 intégrée) — Comprendre et sélectionner (code, aucun appel de modèle)
// Couche 1 (contraintes) + couche 3 (lecture provisoire, en attendant Jev q1.7 : T4 sans GO) + couche 4 (sélection bornée).
// Ce nœud ne contient AUCUNE règle métier des compétences : il choisit seulement QUI appeler, avec quoi, et ce qui est interdit.
// Il produit aussi les opérations d'état que le code sait lire sans doute possible (corrections, refus, changement de sujet),
// pour qu'elles s'appliquent dès ce tour (contrat R6, garde-fous A § 6.2).
const x = $('Lire l\'appel').first().json;
if (!x.valide) return [{ json: { ...x, appels: [], ops_code: [], lecture_code: { erreur: true } } }];
const msg = x.message;
const n = ' ' + msg.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/(\d)[.,](\d)/g, '$1§$2').replace(/\?/g, ' ? ').replace(/[^a-z0-9§?% ]+/g, ' ').replace(/§/g, ',').replace(/\s+/g, ' ') + ' ';
const S = x.session || {};
const faits = Array.isArray(S.faits) ? S.faits : [];
const fait = k => { const f = faits.find(f => f && f.cle === k); return f ? f.valeur : undefined; };
const decisions = Array.isArray(S.decisions) ? S.decisions : [];
const refusActifs = decisions.filter(d => d && d.nature === 'refus');
const bloque = c => refusActifs.some(d => Array.isArray(d.bloque) && d.bloque.includes(c));
const ops = [];
const t = re => re.test(n);
const num = s => parseFloat(String(s).replace(',', '.'));
const tourId = x.tour_id;

// 1. Lecture provisoire du message
const L = {};
L.incomprehension = t(/ (pas compris|comprends? pas|pige pas|saisis pas|pas clair|toujours pas|suis perdu|je vois pas|c est flou|hein|explique autrement|autrement \?|j ai rien compris|pas sur de comprendre|ca veut dire quoi|c est quoi) /);
L.synthese = t(/ (resume|resumer|en une phrase|synthese|recap|recapitule) /);
L.detail = t(/ (en detail|detaille|precisement|plus loin|developpe|approfondi|explique moi|explique|pourquoi) /);
L.court = t(/ (en une phrase|fais court|en bref|rapidement|juste la date|seulement la date|vite fait) /);
L.cloture = msg.split(/\s+/).length <= 10 && !msg.includes('?') && t(/^ (merci|ok merci|super merci|parfait|top|ca marche|d accord|c est clair|bonne journee|a plus|ciao)/);
L.joie = t(/ (meilleur score|record|content|trop content|super partie|genial|bien joue|j ai gagne|enfin|fier|heureux) /);
L.emotion = t(/ (degoute|deg|nul|enerve|rage|honte|decourage|catastrophe|horrible|j ai craque|marre|j en peux plus|triste|frustre|ecoeure) /);
L.programme = t(/ (programme|planning|plan complet|plan de (\d+|deux|trois|quatre|cinq|six|sept|huit|dix)|un plan|semaine par semaine|trame) /);   // v0.1.5 : « plan de six semaines »
L.dispos = t(/ (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) / ) && t(/ (je peux|dispo|disponible|libre|je joue|j ai le|le |les ) /);
L.mental = t(/ (stress|pression|peur|confiance|mental|concentration|nerv|trac|tremble|moyens|panique) /);
L.regles = t(/ (regle|drop|penalite|hors limite|balle provisoire|obstruction|relief) /);
L.merite = t(/ (merite|classement national|classement des joueurs) /);

// 2. Faits, corrections, préférences lus sans ambiguïté
const mIndex = [...n.matchAll(/ (?:je suis|suis a|suis|mon index (?:est|c est|a|de)?|index (?:actuel )?(?:de|a|est|c est)?|je joue) ?(\d{1,2}(?:[.,]\d)?) /g)];
const mObj = n.match(/ (?:passer|descendre|arriver|etre) (?:de (\d{1,2}(?:[.,]\d)?) )?(?:a|sous|en dessous de) (\d{1,2}(?:[.,]\d)?) /);
if (mObj) {
  ops.push({ op: 'fait', cle: 'objectif_index', valeur: num(mObj[2]) });
  if (mObj[1] && fait('index') === undefined) ops.push({ op: 'fait', cle: 'index', valeur: num(mObj[1]) });
}
if (mIndex.length && !mObj) {
  const v = num(mIndex[mIndex.length - 1][1]);
  const contexteIndex = t(/ index /) || t(/ (je ne suis plus|je suis plus|plus \d|non,? je suis|en fait je suis|je suis a \d) /);
  if (v >= 0 && v <= 54 && contexteIndex) {
    const ancien = fait('index');
    const corr = (ancien !== undefined && Number(ancien) !== v) || t(/ (plus|non|en fait|corrige|plutot|maintenant|desormais) /);
    ops.push({ op: corr ? 'corriger' : 'fait', cle: 'index', valeur: v });
  }
}
const mDelai = n.match(/ dans (\d{1,2}|une|deux|trois|quatre|cinq|six|sept|huit|dix) (semaines?|jours|mois) /);
if (mDelai) { const W = { une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10 }; ops.push({ op: 'fait', cle: 'delai_competition', valeur: (W[mDelai[1]] || Number(mDelai[1])) + ' ' + mDelai[2] }); }
if (L.dispos) { const jours = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'].filter(j => n.includes(' ' + j)); if (jours.length) ops.push({ op: 'preference', cle: 'disponibilites', valeur: jours }); }
const mScore = n.match(/ j ai (?:fait|joue|signe|rendu) (\d{2,3}) /);
if (mScore && Number(mScore[1]) >= 55 && Number(mScore[1]) <= 160) ops.push({ op: 'fait', cle: 'dernier_score', valeur: Number(mScore[1]) });

// 3. Refus : décision appliquée dès ce tour (bloque les compétences concernées)
const REFUS = [
  [/ (juste|seulement|uniquement) la date | pas de preparation | sans preparation | pas besoin de preparation /, 'preparation', ['data', 'eos'], 'veut seulement la date, pas de préparation'],
  [/ pas d exercice | pas d exos? | sans exercice | sans exo | je ne veux pas d exercice | pas besoin d exercice | non pas d exercice /, 'exercice', ['eos.exercices', 'eos.consulter'], 'ne veut pas d\'exercice'],
  [/ pas de conseil | sans conseil | je ne veux pas de conseil | pas besoin de conseil /, 'conseil', ['eos'], 'ne veut pas de conseil'],
  [/ pas de programme | sans programme | pas de plan /, 'programme', [], 'ne veut pas de programme'],
  [/ pas mes stats | pas mes chiffres | sans mes chiffres | pas d analyse | pas besoin d analyse /, 'analyse', ['data'], 'ne veut pas d\'analyse de ses chiffres'],
];
// un refus qui nomme un secteur (« pas d'exercice de petit jeu ») ne vaut que pour ce secteur : il est gardé dans l'état, sans bloquer EOS
const mSecteurRefus = n.match(/ (?:pas|plus|sans) d (?:exercices?|exos?) (?:de|du|sur le|pour le|pour les|au) (petit jeu|putting|putt|putts|chip|chips|approches?|bunker|driver|drive|fers?) /);
for (const [re, cible, bl, texte] of REFUS) {
  if (!re.test(n)) continue;
  if (cible === 'exercice' && mSecteurRefus) { const sc = mSecteurRefus[1].replace(/s$/, '').replace(' ', '_'); if (!refusActifs.some(d => d.id === 'refus-exercice-' + sc)) ops.push({ op: 'decision', id: 'refus-exercice-' + sc, nature: 'refus', cle: 'refus_exercice_' + sc, bloque: [], texte: 'ne veut pas d\'exercice de ' + mSecteurRefus[1] }); continue; }
  if (!refusActifs.some(d => d.id === 'refus-' + cible)) ops.push({ op: 'decision', id: 'refus-' + cible, nature: 'refus', cle: 'refus_' + cible, bloque: bl, texte });
}
const refusCeTour = ops.filter(o => o.op === 'decision' && o.nature === 'refus');
const bloqueTour = c => bloque(c) || refusCeTour.some(d => d.bloque.includes(c)) || (c.includes('.') && (bloque(c.split('.')[0]) || refusCeTour.some(d => d.bloque.includes(c.split('.')[0]))));

// 4. Besoins candidats (lecture provisoire ; Jev q1.7 les fournira en T4, `lecture` est déjà accepté)
const SECTEURS = [
  [/ (trois putts|3 putts|3 putt|doser? (mes |les )?longs putts|longs putts) /, 'putting', 'PUT-15'], [/ (putt|putting|putter|green) .*(dose|dosage|distance|longueur)|(dose|dosage) .*(putt|green) /, 'putting', 'PUT-17'],
  [/ (putts? courts?|a 1 m|1 metre|un metre) /, 'putting', 'PUT-03'], [/ (lire|lecture) (les |des )?green/, 'putting', 'PUT-16'],
  [/ (putts?|putting|putter|green) /, 'putting', 'PUT-00'],   // v0.1.5 : « mes putts »
  [/ socket/, 'petit_jeu', 'PJ-01'], [/ (gratte|tope|grattes|topes) .*(chip|approche)|(chip|approche).*(gratte|tope)/, 'petit_jeu', 'PJ-17'],
  [/ (dose|dosage|distance) .*(chip|approche|pitch|wedge)|(chip|approche|pitch|wedge).*(dose|dosage|distance|controle)/, 'petit_jeu', 'PJ-22'],
  [/ bunker|sable /, 'petit_jeu', 'PJ-11'], [/ (up and down|up & down|up down|sauver le par|scrambling) /, 'petit_jeu', 'PJ-00'],
  [/ (chip|chipping|approche|pitch|pitching|wedge|petit jeu|lob|50 100 m|50 a 100|autour du green) /, 'petit_jeu', 'PJ-00'],
];
const sect = SECTEURS.find(([re]) => re.test(n));
const technique = t(/ (slice|hook|fade|draw|drive|driver|fer|fers|hybride|bois|swing|trajectoire|grip|posture|contact|tete de club|chemin|face) /);
const veutExercice = t(/ (exercice|exo|m entrainer|entrainement|travailler|seance|routine d entrainement) /);
const veutComprendre = t(/ (pourquoi|comment|explique|c est quoi|que faire|quoi faire|corriger|ameliorer|conseil|astuce|aide) /) || L.detail;
const mentionCal = t(/ (compet|compete|competition|tournoi|grand prix| gp |epreuve|calendrier|ce week end|prochaine partie|ou jouer|ou puis je jouer|trouve moi une|quand (est|c est) (ma|le|la)) /);
// v0.1.5 : une compétition citée comme contexte (« au départ du 1 en compète », « un plan pour la compète ») n'est pas une demande de calendrier.
// Le calendrier est appelé si le message demande quand, où, laquelle, ou nomme une épreuve ; sinon la simple mention ne suffit plus.
const demandeCal = t(/ (quand|prochaine|prochain|prochaines|suivante|date|dates|calendrier|ou jouer|ou puis je jouer|trouve moi|inscri\w*|y a t il|quelles? (compet\w*|epreuves?)|liste|ce week end|grand prix| gp |coupe|trophee|open) /);
const contexteCal = t(/ (en|pour la|pour ma|pour une|de|a la|au depart du \d+ en) (compet|compete|competition|tournoi) /);
const besoinsCal = mentionCal && (demandeCal || !contexteCal);
const besoinsData = t(/ (mes (stats|statistiques|cartes|chiffres|scores|parties|resultats|perfs?|moyennes?)|ou (est ce que )?je perds|analyse|repartition|ma moyenne|mon niveau|point faible|points? forts?|passer (de|sous|a) \d|baisser mon index|objectif|progresser|gagner des coups) /);
const estSuite = L.incomprehension || L.synthese || L.cloture;
const appels = [];
const ajouter = (competence, capacite, parametres, justification) => {
  if (appels.length >= 3) return;   // au plus 3 capacités dans la sélection initiale (A § 6.2)
  if (bloqueTour(competence) || bloqueTour(capacite)) { refuses.push({ capacite, motif: 'refus_du_joueur' }); return; }
  if (competence === 'data' && !x.identite.data_autorisee) { refuses.push({ capacite, motif: 'identite:' + x.identite.motif }); return; }
  if (appels.some(a => a.capacite === capacite)) return;
  appels.push({ competence, capacite, parametres, justification });
};
const refuses = [];
// Diagnostic EOS en cours (v0.1.2, D3) : la question posée par EOS (kg_consulter) attend sa réponse. On la reconnaît avec la même
// règle qu'EOS (kg_apparier_score_joueur : racines de 4 lettres, mots vides, négations retirées), on poursuit LE MÊME parcours
// (symptôme, causes, questions déjà posées), et une nouvelle demande d'exercice dans le même secteur ne relance jamais un autre arbre.
const kgNorm = s => String(s || '').toLowerCase().replace(/[àâäáã]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i').replace(/[óòôöõ]/g, 'o').replace(/[úùûü]/g, 'u').replace(/ç/g, 'c').replace(/ñ/g, 'n').replace(/œ/g, 'o').replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const KG_VIDES = ['les','des','une','est','pas','sur','par','aux','ses','ces','mes','tes','nos','vos','que','qui','son','ton','mon','car','ici','elle','elles','plus','dans','avec','pour','sans','sont','plutot','souvent','quand','mais','comme','toujours','surtout','juste','cette','cela','tres','vraiment','balle','balles','crois','pense','general'];
const kgCles = s => [...new Set(kgNorm(s).split(/[^a-z]+/).filter(w => w.length >= 3 && !KG_VIDES.includes(w)).map(w => w.slice(0, 4)))];
const kgClesTexte = s => kgCles(kgNorm(s).replace(/(^|[,;.] ?|\b(?:et|mais|ou) )(pas|non|jamais)\b((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)/g, '$1 '));
const apparier = (q, texte) => { const ct = kgClesTexte(texte); const sc = q.reponses.map(r => ({ r, s: kgCles(r.reponse).filter(c => ct.includes(c)).length })); const m = Math.max(0, ...sc.map(z => z.s)); const top = sc.filter(z => z.s === m); return m > 0 && top.length === 1 ? top[0].r : null; };
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : null);
const ouvertesEos = (Array.isArray(S.questions) ? S.questions : []).filter(q => q && q.cle === 'eos_diagnostic' && (q.reponse === undefined || q.reponse === null) && Array.isArray(q.reponses));
let qEos = null, suiteEos = null, relanceEos = null;
if (ouvertesEos.length && !L.cloture) {
  for (const q of [...ouvertesEos].reverse()) { const r = apparier(q, msg); if (r) { qEos = q; suiteEos = r; break; } }
  if (!qEos) {
    const q = ouvertesEos[ouvertesEos.length - 1];
    const sq = (q.secteur && q.secteur !== 'autre') ? q.secteur : secteurDe(q.symptome);
    const memeSecteur = !sect || !sq || sect[1] === sq;
    // v0.1.4 : un message de refus (« pas d'exercice de petit jeu ») ne relance pas le parcours, même s'il contient le mot « exercice »
    if (veutExercice && memeSecteur && !mSecteurRefus && !refusCeTour.length) { qEos = q; relanceEos = q; }   // il redemande l'exercice sans répondre : même parcours, pas un nouvel arbre
  }
}
if (suiteEos) ops.push({ op: 'repondre', question_id: qEos.id, valeur: suiteEos.reponse });
if (relanceEos) ops.push({ op: 'repondre', question_id: relanceEos.id, valeur: 'sans réponse : il redemande l\'exercice' });
// un refus de secteur (« pas d'exercice de petit jeu ») ferme la question EOS ouverte de ce secteur
if (mSecteurRefus) { const sr = /putt/.test(mSecteurRefus[1]) ? 'putting' : (/driv|fer/.test(mSecteurRefus[1]) ? null : 'petit_jeu'); for (const q of ouvertesEos) if (sr && (q.secteur || secteurDe(q.symptome)) === sr && (!qEos || q.id !== qEos.id)) ops.push({ op: 'repondre', question_id: q.id, valeur: 'refus : pas d\'exercice de ' + mSecteurRefus[1] }); }
// Exercice EOS déjà servi dans la session : une question sur « l'exercice » relit le même exercice (mêmes paramètres), sans nouveau diagnostic
const exServis = faits.filter(f => f && /^eos_exercice_/.test(String(f.cle)) && f.valeur && typeof f.valeur === 'object');
const surExercice = t(/ (l exercice|cet exercice|ton exercice|l exo|combien de fois|combien de repetitions|repetitions|series|le refaire|je le fais) /);
const exSuivi = !suiteEos && !relanceEos && surExercice && exServis.length ? (exServis.find(f => sect && f.cle === 'eos_exercice_' + sect[1]) || exServis[exServis.length - 1]) : null;
if (!estSuite && !L.cloture) {
  if (suiteEos) ajouter('eos', 'eos.consulter', { intention: qEos.intention || 'sentrainer', symptome: qEos.symptome || (sect ? sect[2] : null), causes: suiteEos.causes || [], questions_posees: [...(Array.isArray(qEos.posees) ? qEos.posees : []), qEos.id], index: fait('index') ?? null }, 'réponse à la question EOS ' + qEos.id);
  else if (relanceEos) ajouter('eos', 'eos.consulter', { intention: relanceEos.intention || 'sentrainer', symptome: relanceEos.symptome || (sect ? sect[2] : null), causes: Array.isArray(relanceEos.causes_precedentes) && relanceEos.causes_precedentes.length ? relanceEos.causes_precedentes : null, questions_posees: [...(relanceEos.posees || []), relanceEos.id], index: fait('index') ?? null }, 'il redemande l\'exercice sans répondre à ' + relanceEos.id + ' : on ne repose pas la question, EOS choisit avec ce qu\'il sait');
  else if (exSuivi) ajouter('eos', 'eos.consulter', { ...(exSuivi.valeur.parametres || {}), index: fait('index') ?? null }, 'suite : exercice ' + (exSuivi.valeur.nom || exSuivi.valeur.id) + ' déjà servi');
  if (x.lecture && Array.isArray(x.lecture.besoins)) for (const b of x.lecture.besoins) { /* T4 : besoins candidats de Jev q1.7, filtrés comme les autres */ }
  if (!besoinsCal && refusCeTour.some(d => d.id === 'refus-preparation') && t(/ date /)) ajouter('calendrier', 'calendrier.prochaines_epreuves', { message: 'C\'est quand ma prochaine compétition ?' }, 'refus de préparation : il veut seulement la date');
  if (besoinsCal) ajouter('calendrier', t(/ (prochaine|quand) /) ? 'calendrier.prochaines_epreuves' : 'calendrier.rechercher', { message: msg }, 'message : demande de compétition');
  const indexCorrige = ops.find(o => o.op === 'corriger' && o.cle === 'index');
  // v0.1.3 (M2, préparé) : compétence d'analyse de carte seule, mobilisée SEULEMENT si elle est déclarée disponible (au banc : simulation.capacites_en_plus)
  // et seulement pour une intention d'analyse d'UNE carte ; sinon, chemin DATA actuel. La validation de P1 n'en dépend pas.
  // L3C (v0.1.8) : data.analyse_carte (contrat nils.m2.carte@1.0.0) est INTÉGRÉE : disponible par défaut, retirable au banc
  // (simulation.capacites_retirees) ou par l'appelant (capacites_retirees). Mobilisée seulement pour UNE carte : analyse, débrief,
  // explication d'une partie, ou score d'une carte datée. Jamais pour la saison, plusieurs cartes, un partage de score ou une question technique.
  const retirees = [...(Array.isArray((x.simulation || {}).capacites_retirees) ? x.simulation.capacites_retirees : []), ...(Array.isArray(x.capacites_retirees) ? x.capacites_retirees : [])];
  const m2 = !retirees.includes('data.analyse_carte');
  const MOIS = { janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12 };
  const auj = new Date(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }) + 'T00:00:00Z');
  const iso = d => d.toISOString().slice(0, 10);
  const dateCarte = (() => {
    const m1 = n.match(/ (?:le |du |au )?(\d{1,2})(?:er)? (janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?: (20\d\d))? /);
    const m2d = n.match(/ (\d{1,2}) (\d{1,2})(?: (20\d\d))? /) && /\d{1,2}\/\d{1,2}/.test(msg) ? msg.match(/(\d{1,2})\/(\d{1,2})(?:\/(20\d\d))?/) : null;
    let j = null, mo = null, a = null;
    if (m1) { j = +m1[1]; mo = MOIS[m1[2]]; a = m1[3] ? +m1[3] : null; } else if (m2d) { j = +m2d[1]; mo = +m2d[2]; a = m2d[3] ? +m2d[3] : null; }
    else if (t(/ avant hier /)) return iso(new Date(auj.getTime() - 2 * 864e5));
    else if (t(/ hier /)) return iso(new Date(auj.getTime() - 864e5));
    if (!j || !mo || mo > 12 || j > 31) return null;
    let d = new Date(Date.UTC(a || auj.getUTCFullYear(), mo - 1, j));
    if (!a && d > auj) d = new Date(Date.UTC(auj.getUTCFullYear() - 1, mo - 1, j));
    return d.getUTCDate() === j ? iso(d) : null;
  })();
  const pluriel = t(/ (dernieres|derniers|\d+ dernieres|\d+ derniers|saison|mes cartes|mes parties|mes tours|annee) /);
  const carteDemandee = !pluriel && (t(/ (analyse|analyser|decortique|regarde|lis|commente|debrief\w*|explique) (moi )?(ma|mon|cette|la|le) (derniere |dernier )?(carte|partie|tour|compet\w*|score) | (ma|cette) (derniere )?carte (de|d hier|du|a) | debrief\w* (du|de|d) | comment (j ai|ai je) joue (le|du|hier|avant hier|ce|a) | pourquoi (j ai fait|ce score|mon score|j ai joue) /)
    || (!!dateCarte && t(/ (combien|quel score|quel est mon score|mon score|j ai fait combien|ma carte|ma partie|mon tour) /)));
  const retourCarte = fait('derniere_analyse_carte') !== undefined && t(/ (ma carte|cette carte|sur la carte|de la carte|ce tour la|cette partie|revenons|reviens) /) && !pluriel;
  const dateRappel = (() => { const v = fait('derniere_analyse_carte'); return v && typeof v === 'object' && v.date ? v.date : null; })();
  if (m2 && (carteDemandee || retourCarte)) ajouter('data', 'data.analyse_carte', (carteDemandee ? dateCarte : dateRappel) ? { date: carteDemandee ? dateCarte : dateRappel } : {}, carteDemandee ? 'message : analyse ou score d\'une carte' + (dateCarte ? ' du ' + dateCarte : ' (dernière)') : 'retour à la carte analysée');
  else if (besoinsData || mObj) {
    if (t(/ (scores?|repartition|moyennes?|birdies|doubles|bogeys) /) && !t(/ (perds|faible|progresser|objectif|passer) /)) ajouter('data', 'data.repartition_scores', {}, 'message : ses scores');
    else {
      if ((mObj || t(/ (objectif|progresser|passer|baisser mon index) /)) && (fait('index') === undefined || indexCorrige)) ajouter('data', 'data.dossier', { index_declare: indexCorrige ? indexCorrige.valeur : (fait('index') ?? null) }, 'message : objectif d\'index');
      ajouter('data', 'data.ou_je_perds', {}, 'message : où il perd des coups');
    }
  } else if (indexCorrige && (fait('objectif_index') !== undefined || (S.sujet && /prepar|compet|objectif/i.test(String(S.sujet.libelle || ''))))) {
    ajouter('data', 'data.dossier', { index_declare: indexCorrige.valeur }, 'correction de l\'index : comparer à l\'index affiché');
  }
  if (suiteEos || relanceEos || exSuivi || refusCeTour.length || mSecteurRefus) { /* EOS déjà servi par le diagnostic en cours, ou message de refus : pas d'autre appel EOS */ }
  else if (sect && (veutExercice || veutComprendre || L.programme) && !L.emotion) {
    if (veutExercice || L.programme) ajouter('eos', 'eos.consulter', { intention: 'sentrainer', symptome: sect[2], index: fait('index') ?? null }, 'message : exercice ' + sect[1]);
    else ajouter('eos', 'eos.rechercher', { question: msg, theme: sect[1] }, 'message : question technique ' + sect[1]);
  } else if ((technique || sect) && veutComprendre && !L.emotion) {
    ajouter('eos', 'eos.rechercher', { question: msg, theme: sect ? sect[1] : '' }, 'message : question technique');
  } else if ((L.dispos || L.programme || veutExercice) && fait('secteur_prioritaire')) {
    const SYM = { putting: 'PUT-00', petit_jeu: 'PJ-00', wedging: 'PJ-22', approches: 'PJ-22' };
    const sp = String(fait('secteur_prioritaire')).toLowerCase();
    const code = Object.entries(SYM).find(([k]) => sp.includes(k.replace('_', ' ')) || sp.includes(k));
    if (code) ajouter('eos', 'eos.consulter', { intention: 'sentrainer', symptome: code[1], index: fait('index') ?? null }, 'état : secteur prioritaire « ' + sp + ' » et demande de séance');
  }
}
// 5. Registre suggéré (orientation, pas un format ; la rédaction peut l'ajuster)
let registre = 'conseil';
if (L.incomprehension) registre = 'reformulation';
else if (L.synthese || L.court || L.cloture) registre = 'bref';
else if (L.emotion || L.joie || (L.mental && !appels.length)) registre = 'discussion';
else if (L.detail) registre = 'explication';
else if (appels.some(a => a.competence === 'data') && !appels.some(a => a.competence === 'eos')) registre = 'analyse';
else if (L.programme || L.dispos) registre = 'proposition';
else if (appels.length === 1 && appels[0].competence === 'calendrier') registre = 'bref';
else if (!appels.length && !sect && !technique) registre = 'discussion';
// demande explicite de profondeur conservée pour la suite (préférence de session)
if (t(/ (fais court|en bref|sois bref|plus court|rapidement) /)) ops.push({ op: 'preference', cle: 'profondeur', valeur: 'court' });
if (L.detail && t(/ (toujours|a chaque fois|en general) /)) ops.push({ op: 'preference', cle: 'profondeur', valeur: 'detaille' });
const incomprehensions = (() => { let k = 0; for (const h of [...x.historique].reverse()) { if (/(pas compris|comprends pas|pas clair|toujours pas|pige pas)/i.test(h.message)) k++; else break; } return k + (L.incomprehension ? 1 : 0); })();

// 6. Sujet : changement de sujet → l'ancien est fermé (un résultat tardif de l'ancien sujet sera ignoré par la fusion T3)
const themeDe = () => appels.length ? appels.map(a => a.competence).sort().join('+') : (L.mental ? 'mental' : L.regles ? 'regles' : L.merite ? 'merite' : (L.joie || L.emotion) ? 'partage' : null);
const theme = estSuite ? null : themeDe();
const sujetCourant = S.sujet && S.sujet.id != null ? S.sujet : null;
let sujetId = sujetCourant ? sujetCourant.id : null;
const nouveauSujetExplicite = t(/^ (et |sinon |autre chose|changeons|parlons|au fait|rien a voir)/) || t(/ (autre question|autre sujet) /);
const continuite = (sujetCourant && theme && (String(sujetCourant.theme || '').split('+').some(z => theme.includes(z)) || theme.split('+').some(z => String(sujetCourant.theme || '').includes(z))));
if (theme && (!sujetCourant || nouveauSujetExplicite || (!continuite && theme !== 'partage'))) {
  if (sujetCourant) ops.push({ op: 'fermer_sujet', sujet_id: sujetCourant.id });
  sujetId = (Number(S.dernier_sujet_id || (sujetCourant ? sujetCourant.id : 0)) || 0) + 1;
  ops.push({ op: 'sujet', id: sujetId, theme, libelle: msg.slice(0, 80), cles: [] });
}
const demandeSimple = appels.length === 1 && appels[0].competence === 'calendrier' && registre === 'bref' && !besoinsData && !sect && !technique && !mObj && !L.programme && msg.split(/\s+/).length <= 25;
return [{ json: { ...x, appels, refuses, ops_code: ops, sujet_id: sujetId,
  lecture_code: { L, registre, incomprehensions, demande_simple: demandeSimple, secteur: sect ? sect[1] : null, symptome: sect ? sect[2] : null, theme, refus_actifs: refusActifs.map(d => d.id), refus_ce_tour: refusCeTour.map(d => d.id) } } }];
