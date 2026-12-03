// NILS — HYB-S1 §A.5 : conversion d'un cas (entrée pivot) vers l'appel du conducteur. Module pur : ni fichier, ni horloge, ni réseau.
// Entrée pivot, FERMÉE (toute autre clé : refus du cas, ce qui écarte aussi tout champ d'attendu ou de notation) :
//   { id: texte, message: texte, contexte?: { echanges_precedents?, question_en_attente?, offre_exercice_en_attente?, piste_en_cours? } }
//   echanges_precedents : [ { golfeur?: texte, nils?: texte } ], du plus ancien au plus récent ;
//   question_en_attente : texte, ou { texte, id?, cle?: 'eos_diagnostic', reponses?: [texte | { reponse: texte }], symptome?, intention?, secteur? } ; nul admis ;
//   offre_exercice_en_attente, piste_en_cours : forme libre ; la base n'a aucune structure d'accueil.
// Le contexte n'alimente que des structures existantes de la base (historique, session.questions) ; il n'entre jamais dans « message ». Rien n'est inventé :
// ce qui n'a pas d'accueil, ou n'en a qu'un partiel, est publié par cas dans ecarts_contexte (codes seulement, aucune valeur).
'use strict';
const VERSION_ENTREE = 'nils.s1.entree@1';
const CONTEXTE = ['echanges_precedents', 'question_en_attente', 'offre_exercice_en_attente', 'piste_en_cours'];
const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const present = v => !(v === undefined || v === null || v === false || v === '' || (Array.isArray(v) && !v.length));
const refus = m => { throw new Error('S1 entrée : ' + m); };
const fermee = (o, admis, ou) => { const x = Object.keys(o).filter(k => !admis.includes(k)); if (x.length) refus('clé inconnue dans ' + ou + ' (' + x.length + ')'); };

function lireContexte(contexte) {
  const ecarts = [], historique = [], session = {};
  if (contexte === undefined || contexte === null) return { ecarts, historique, session, tour_id: 1 };
  if (!estObjet(contexte)) refus('contexte non objet');
  fermee(contexte, CONTEXTE, 'contexte');
  const echanges = contexte.echanges_precedents;
  if (present(echanges)) {
    if (!Array.isArray(echanges)) refus('echanges_precedents non liste');
    echanges.forEach((e, i) => {
      if (!estObjet(e)) refus('échange non objet');
      fermee(e, ['golfeur', 'nils'], 'un échange');
      for (const k of ['golfeur', 'nils']) if (e[k] !== undefined && e[k] !== null && typeof e[k] !== 'string') refus('échange : ' + k + ' non texte');
      if (!e.golfeur || !e.nils) ecarts.push('echanges_precedents.' + i + ':incomplet');
      if (String(e.golfeur || '').length > 1500 || String(e.nils || '').length > 3000) ecarts.push('echanges_precedents.' + i + ':coupe_par_la_base');
      historique.push({ message: e.golfeur || '', reponse: e.nils || '', tour_id: i + 1 });
    });
    if (historique.length > 10) ecarts.push('echanges_precedents:au_dela_de_10_non_lus_par_la_base');
  }
  let tour_id = historique.length + 1;
  const q = contexte.question_en_attente;
  if (present(q)) {
    const o = typeof q === 'string' ? { texte: q } : q;
    if (!estObjet(o) || typeof o.texte !== 'string' || !o.texte) refus('question_en_attente sans texte');
    fermee(o, ['texte', 'id', 'cle', 'reponses', 'symptome', 'intention', 'secteur'], 'question_en_attente');
    if (o.cle !== undefined && o.cle !== 'eos_diagnostic') refus('question_en_attente : cle inconnue de la base');
    if (!historique.length) { ecarts.push('question_en_attente:sans_echange_precedent'); tour_id = 2; }
    const el = { id: o.id !== undefined ? String(o.id) : 'q-' + (tour_id - 1), texte: o.texte };   // forme de « Sortie » : « q-<tour précédent> »
    if (o.cle === 'eos_diagnostic') {
      el.cle = o.cle;
      if (o.reponses !== undefined) { if (!Array.isArray(o.reponses)) refus('reponses non liste'); el.reponses = o.reponses.map(r => (typeof r === 'string' ? { reponse: r } : r)); } else ecarts.push('question_en_attente:reponses_absentes');
      for (const k of ['symptome', 'intention', 'secteur']) if (o[k] !== undefined) el[k] = o[k]; else ecarts.push('question_en_attente:' + k + '_absent');
      ecarts.push('question_en_attente:parcours_eos_sans_causes_ni_questions_posees');
    } else for (const k of ['reponses', 'symptome', 'intention', 'secteur']) if (o[k] !== undefined) ecarts.push('question_en_attente:' + k + '_sans_structure_d_accueil');
    session.questions = [el];
  }
  for (const k of ['offre_exercice_en_attente', 'piste_en_cours']) if (present(contexte[k])) ecarts.push(k + ':sans_structure_d_accueil');
  return { ecarts, historique, session, tour_id };
}

// options : { bras: 'T' | 'R', passe: entier ≥ 1, drapeaux: drapeaux du témoin (obligatoires), date_ref: 'AAAA-MM-JJ' (obligatoire), garde_budget? (fourni par l'exécuteur, recopié tel quel) }
function convertir(cas, options) {
  const o = options || {};
  if (!estObjet(cas)) refus('cas non objet');
  fermee(cas, ['id', 'message', 'contexte'], 'le cas');
  if (typeof cas.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,60}$/i.test(cas.id)) refus('id invalide');
  if (typeof cas.message !== 'string' || !cas.message.trim()) refus('message vide');
  if (o.bras !== 'T' && o.bras !== 'R') refus('bras T ou R obligatoire');
  if (!Number.isInteger(o.passe) || o.passe < 1) refus('passe obligatoire');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(o.date_ref || ''))) refus('date_ref obligatoire');
  const t = o.drapeaux;
  if (!estObjet(t) || t.redaction_v04 !== true || t.comprehension_v04 !== true) refus('drapeaux du témoin obligatoires, avec redaction_v04 et comprehension_v04');
  if ('releve_v04' in t || t.aiguillage_seul) refus('releve_v04 vient du bras ; aiguillage_seul exclu');
  const c = lireContexte(cas.contexte);
  const drapeaux = Object.assign({}, t, o.bras === 'R' ? { releve_v04: true } : {});
  const appel = { v: 1, session_id: ('banc-s1-' + cas.id + '-' + o.bras + '-p' + o.passe).toLowerCase(), tour_id: c.tour_id, chaine: ['banc', 's1'], moteur_cognitif: 'openai', date_ref: o.date_ref,
    message: cas.message, session: c.session, historique: c.historique, v04: { v: 2, drapeaux } };
  if (o.garde_budget !== undefined) appel.garde_budget = o.garde_budget;
  return { version: VERSION_ENTREE, id: cas.id, bras: o.bras, passe: o.passe, appel, ecarts_contexte: c.ecarts };
}

module.exports = { VERSION_ENTREE, CONTEXTE, convertir };
