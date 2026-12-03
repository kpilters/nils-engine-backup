// NILS — HYB-S1 B.2 : construction des corps de requête JEV, hors ligne. Module pur : aucun fichier, aucun réseau, aucune horloge.
// Format déclaré, jamais constaté : { model, state, questions }. Ni adresse d'envoi, ni en-tête, ni authentification. Rien n'est envoyé.
// « questions » est la section de même nom du contrat chargé, transmise sans réécriture.
// Les libellés d'absence et les constantes de composition viennent d'un fichier de paramètres du dossier temporaire, jamais de ce code. Valeur manquante : refus.

export const MODELE = 'jev-1.14.0';
export const COMPOSITIONS = ['liste_avis', 'convention_constantes'];
export const CLES_CONTEXTE = ['echanges_precedents', 'question_en_attente', 'offre_exercice_en_attente', 'piste_en_cours'];
// Clés dont la mention d'absence est exigée dans le fichier de paramètres, par composition.
export const ABSENCES = { liste_avis: ['echanges_precedents', 'question_en_attente'], convention_constantes: ['echanges_precedents', 'question_en_attente', 'derniere_reponse_type', 'en_cours', 'options_en_attente'] };
export const CONSTANTES = { liste_avis: [], convention_constantes: ['onglet', 'theme_choisi'] };
// Autres clés de la convention : mentions d'absence posées pour les seuls cas sans échange antérieur.
export const AUTRES_CLES = ['derniere_reponse_type', 'en_cours', 'options_en_attente'];

const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
export const present = v => !(v === undefined || v === null || v === false || v === '' || (Array.isArray(v) && v.length === 0));
const refus = m => { throw new Error('refus du cas : ' + m); };
const fermee = (o, admis, ou) => { const n = Object.keys(o).filter(k => !admis.includes(k)).length; if (n) refus('clé inconnue dans ' + ou + ' (' + n + ')'); };
const copie = v => JSON.parse(JSON.stringify(v));

export function lireCas(cas) {
  if (!estObjet(cas)) refus('cas non objet');
  fermee(cas, ['id', 'message', 'contexte'], 'le cas');
  if (typeof cas.id !== 'string' || !cas.id) refus('id absent');
  if (typeof cas.message !== 'string' || !cas.message.trim()) refus('message vide');
  const c = cas.contexte === undefined || cas.contexte === null ? {} : cas.contexte;
  if (!estObjet(c)) refus('contexte non objet');
  fermee(c, CLES_CONTEXTE, 'contexte');
  let echanges = [];
  if (present(c.echanges_precedents)) {
    if (!Array.isArray(c.echanges_precedents)) refus('echanges_precedents non liste');
    echanges = c.echanges_precedents.map(e => {
      if (!estObjet(e)) refus('échange non objet');
      fermee(e, ['golfeur', 'nils'], 'un échange');
      const r = {};
      for (const k of ['golfeur', 'nils']) if (present(e[k])) { if (typeof e[k] !== 'string') refus('échange : ' + k + ' non texte'); r[k] = e[k]; }
      return r;
    });
  }
  let question = null;
  if (present(c.question_en_attente)) {
    const q = c.question_en_attente;
    if (typeof q === 'string') question = q;
    else { if (!estObjet(q) || typeof q.texte !== 'string' || !q.texte) refus('question_en_attente sans texte'); fermee(q, ['texte', 'id', 'cle', 'reponses', 'symptome', 'intention', 'secteur'], 'question_en_attente'); question = q.texte; }
  }
  return { id: cas.id, message: cas.message, echanges, question, offre: present(c.offre_exercice_en_attente), piste: present(c.piste_en_cours) };
}

// HYB-03 §3 : un FOCUS au plus, choisi sur le seul contexte, première ligne vraie.
export function choisirFocus(lu) {
  if (lu.piste) return { famille: 'information', ligne: 'F1' };
  if (lu.offre) return { famille: 'intention', ligne: 'F2' };
  return { famille: 'intention', ligne: 'F3' };
}

export function composerEtat(lu, composition, parametres) {
  if (!COMPOSITIONS.includes(composition)) throw new Error('refus : composition obligatoire, sans défaut (' + COMPOSITIONS.join(' ou ') + ')');
  const p = estObjet(parametres) ? parametres : {};
  const lire = (groupe, k) => { const g = p[groupe]; if (!estObjet(g) || g[k] === undefined || g[k] === null || g[k] === '') throw new Error('refus : paramètre manquant ' + groupe + '.' + k); return copie(g[k]); };
  const absences = Object.fromEntries(ABSENCES[composition].map(k => [k, lire('absences', k)]));
  const constantes = Object.fromEntries(CONSTANTES[composition].map(k => [k, lire('constantes', k)]));
  const state = { message: lu.message, echanges_precedents: lu.echanges.length ? copie(lu.echanges) : absences.echanges_precedents, question_en_attente: lu.question !== null ? lu.question : absences.question_en_attente };
  Object.assign(state, constantes);
  if (composition === 'convention_constantes' && !lu.echanges.length) for (const k of AUTRES_CLES) state[k] = absences[k];
  return state;
}

function corps(state, contrat) {
  if (!estObjet(contrat) || contrat.questions === undefined || contrat.questions === null) throw new Error('refus : contrat sans section « questions »');
  return { model: MODELE, state: copie(state), questions: copie(contrat.questions) };
}

// contrats : { flash, intention, information } chargés. Un FLASH et un FOCUS par cas.
export function construireRequetes(cas, composition, parametres, contrats) {
  const lu = lireCas(cas);
  const state = composerEtat(lu, composition, parametres);
  const f = choisirFocus(lu);
  return { id: lu.id, composition, flash: corps(state, contrats.flash), focus: { famille: f.famille, ligne: f.ligne, corps: corps(state, contrats[f.famille]) } };
}
