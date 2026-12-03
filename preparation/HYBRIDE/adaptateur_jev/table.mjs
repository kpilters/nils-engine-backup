// NILS — HYB-S1 B.4 : table de correspondance de HYB-03 §2, avec les amendements T1 à T5 de QUAL-J_cas v2 §3 bis, qui priment. Module pur.
// Seuls les noms de champs et de valeurs écrits dans HYB-03 figurent ici. Les seuils sont ceux du décodeur : ce module ne lit jamais « candidat » ni une probabilité.
// Hors périmètre : S3, notation, appel au graphe.
import { Arret } from './assemblage.mjs';
import { present, choisirFocus } from './requete.mjs';

export const VERSION_TABLE = 'nils.hl.table@1';
const REPONSES = ['question_en_attente', 'option_1', 'option_2', 'option_3', 'option_4', 'oui_non', 'ne_sait_pas', 'autre_precision'];
const DECISION = ['refus', 'plus_tard', 'accepte', 'travailler', 'aucune'];
const ACCORD = ['accepte', 'travailler'];
const REFUS_PORTEE = ['proposition_en_attente', 'sujet_ou_secteur'];
const CORRECTION = ['desaccord', 'de_nils_sujet', 'de_lui_meme'];

// Noms utilisés par la table (null : champ « noul »). T6 : un nom absent des contrats arrête, sans adaptation.
export const NOMS = {
  flash: { decision: DECISION, intention: ['refus_cloture', 'demande_chiffres', 'raconte'], fil: ['suite', 'aparte', 'nouveau', 'reponse', 'cloture'],
    repond_a: REPONSES.concat('autre_sujet', 'sans_objet'), porte: ['corriger', 'plan', 'analyser', 'lire_carte', 'raconter_trou', 'partager', 'decharger', 'debrief'],
    parcours: ['chiffres', 'calendrier', 'regles', 'debrief_partie', 'trou', 'emotion', 'conseil_jeu'], theme: ['merite', 'regles', 'navigation', 'hors_golf'], demande_directe: null },
  intention: { decision: DECISION, refus_portee: REFUS_PORTEE, report: null },
  information: { correction: CORRECTION, invalidation: ['sans_remplacement'] }
};

export function verifierNoms(enums) {
  for (const [contrat, champs] of Object.entries(NOMS)) for (const [champ, valeurs] of Object.entries(champs)) {
    const e = enums[contrat] && enums[contrat][champ];
    if (!e) throw new Arret('T6', 'champ ' + contrat + '.' + champ + ' absent du contrat');
    if (e.type !== (valeurs ? 'choice' : 'noul')) throw new Arret('T6', 'type de ' + contrat + '.' + champ);
    for (const v of valeurs || []) if (!e.valeurs.includes(v)) throw new Arret('T6', 'valeur ' + contrat + '.' + champ + '=' + v + ' absente du contrat');
  }
  return true;
}

// lecture : sortie de assemblage.assembler (ou ses champs conservés : { flash, focus, appels }) ; contexte : contexte du cas, tenu par le code.
export function appliquer(lecture, contexte) {
  const c = contexte || {};
  const offre = present(c.offre_exercice_en_attente), question = present(c.question_en_attente), piste = present(c.piste_en_cours);
  const conflits = [], absents = [];
  // T1 : appel absent, en erreur ou indisponible : tous ses champs absents ; un champ non net est absent seul.
  const ok = k => !!(lecture.appels && lecture.appels[k] && lecture.appels[k].statut === 'ok');
  const flash = ok('flash') && lecture.flash ? lecture.flash : {};
  const focus = ok('focus') && lecture.focus ? lecture.focus : {};
  const famille = ok('focus') ? focus.famille : null;
  const intn = famille === 'intention' ? focus : {}, info = famille === 'information' ? focus : {};
  // T1 et QUAL-J §3 (revue HYB-S1, T-1) : FOCUS absent, en erreur ou indisponible : les champs de la famille DEMANDÉE sont absents et comptés.
  // La famille demandée est celle de l'appel ; sans appel, celle du contexte (HYB-03 §3, F1 : Information ; sinon Intention).
  const demandee = famille || (lecture.appels && lecture.appels.focus && lecture.appels.focus.famille) || choisirFocus({ piste, offre }).famille;
  const choix = (o, branche, k) => { const v = o[k] && typeof o[k].choix === 'string' ? o[k].choix : null; if (v === null) absents.push(branche + '.' + k); return v; };
  const noul = (o, branche, k) => { const v = o[k] ? o[k].v : null; if (v !== true && v !== false) { absents.push(branche + '.' + k); return null; } return v; };
  const f = {}; for (const k of Object.keys(NOMS.flash)) f[k] = k === 'demande_directe' ? noul(flash, 'flash', k) : choix(flash, 'flash', k);
  const i = demandee === 'intention' ? { decision: choix(intn, 'focus', 'decision'), refus_portee: choix(intn, 'focus', 'refus_portee'), report: noul(intn, 'focus', 'report') } : { decision: null, refus_portee: null, report: null };
  const n = demandee === 'information' ? { correction: choix(info, 'focus', 'correction'), invalidation: choix(info, 'focus', 'invalidation') } : { correction: null, invalidation: null };

  // decision de FLASH et de FOCUS Intention : un refus ou un report prime ; accord retenu seulement sans valeur nette contraire (T2).
  const decisions = [f.decision, i.decision].filter(v => v !== null);
  const refus = decisions.includes('refus');
  const report = decisions.includes('plus_tard') || i.report === true;
  const accordDit = decisions.some(v => ACCORD.includes(v));
  const contraire = decisions.some(v => !ACCORD.includes(v));
  const accord = accordDit && !contraire && !report;
  if (accordDit && contraire && !refus && !report) conflits.push('decision:accord_contre_autre_valeur');

  const R = refus || report || REFUS_PORTEE.includes(i.refus_portee) || f.intention === 'refus_cloture' || f.fil === 'cloture';

  // T3 : un repond_a utile prime sur fil ; deux cas seulement sont contradictoires.
  const utile = f.repond_a !== null && f.repond_a !== 'sans_objet';
  let signal = null;
  if (utile && f.repond_a === 'autre_sujet') { if (f.fil === 'reponse') conflits.push('repond_a_contre_fil'); else signal = 'rupture'; }
  else if (utile && REPONSES.includes(f.repond_a)) { if (f.fil === 'nouveau') conflits.push('repond_a_contre_fil'); else signal = 'reponse'; }
  else if (!utile) { if (f.fil === 'nouveau') signal = 'rupture'; else if (f.fil === 'reponse') signal = 'reponse'; }

  const N = signal === 'rupture' && (f.demande_directe === true || f.porte === 'corriger' || f.porte === 'plan');

  const K2 = offre && !R && accord;
  const lignes = [
    ['K1', R && !N, 'autre'],
    ['K2', K2, 'sentrainer'],
    ['K3', signal === 'reponse' && question && !offre, 'comprendre'],   // aucun parcours tenu par le code ici : « comprendre »
    ['K4', f.parcours === 'chiffres' || f.porte === 'analyser' || f.porte === 'lire_carte' || f.intention === 'demande_chiffres', 'chiffres'],
    ['K5', ['merite', 'regles', 'navigation', 'hors_golf'].includes(f.theme) || ['calendrier', 'regles'].includes(f.parcours), 'autre'],
    ['K6', ['raconter_trou', 'partager', 'decharger', 'debrief'].includes(f.porte) || (f.porte === null && (f.intention === 'raconte' || ['debrief_partie', 'trou', 'emotion'].includes(f.parcours))), 'raconter'],
    ['K7', f.porte === 'plan' && f.demande_directe === true && !R, 'sentrainer'],
    ['K8', f.porte === 'corriger' || f.parcours === 'conseil_jeu', 'comprendre'],
    ['K9', true, 'autre']
  ];
  const [ligne, , valeur0] = lignes.find(l => l[1]);
  // « Après R avec N : comprendre au plus au même tour » (GR-04 §5, repris par HYB-03).
  const intention = R && N && valeur0 === 'sentrainer' ? 'comprendre' : valeur0;
  const attente = intention === 'comprendre' || intention === 'sentrainer' ? intention : null;

  // T4 : offre (sans objet quand le contexte n'en tient aucune).
  let categorie = null;
  if (offre) {
    if (refus && report) { conflits.push('offre:refus_et_report'); categorie = null; }
    else if (refus) categorie = 'refusee';
    else if (report) categorie = 'reportee';
    else if (K2) categorie = 'acceptee';
    else if (signal === 'rupture' || (f.repond_a === 'sans_objet' && decisions.length > 0 && decisions.every(v => v === 'aucune'))) categorie = 'sans_suite';
    else categorie = 'indeterminee';
  }
  const revision = CORRECTION.includes(n.correction) || n.invalidation === 'sans_remplacement' || (refus && piste);

  return { version: VERSION_TABLE,
    signaux: { R, rupture_ou_reponse: signal, N },
    intention: { valeur: intention, ligne },
    attente, accompagner: attente !== null,
    rupture_ou_reponse: { valeur: signal === null ? 'reponse' : signal, par_defaut: signal === null },   // défaut figé : absent = réponse
    offre: offre ? { categorie } : null,
    revision, exercice_interdit: refus || report,
    // champs décodés conservés pour le recalcul (T7)
    conserves: JSON.parse(JSON.stringify({ flash: lecture.flash ?? null, focus: lecture.focus ?? null, appels: lecture.appels ?? null })),
    comptes: { champs_absents: absents, conflits } };
}
