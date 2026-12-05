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
