// NILS — Appels, version suivante (INT-D3) · Préparer les appels (contrat CC-1)
// Cette version : SEULE la cible Calendrier est ouverte (copie adaptée à la Passerelle). Data, EOS, mémoire, débrief coupés (D-458) ; recherche, règles, Mérite : cibles nulles.
// CC-1 du Calendrier (RAC-A1c §2) : session_id = identite.session_fanzone ; parametres = { message } ; historique réduit aux questions, marquées domaine 'calendrier'.
// La session conversationnelle n'entre pas dans ce CC-1, y compris par « requete_id ».
// Appel de modèle indirect (lecture des filtres) : garde_budget.tarifs_indirects[MODELE_FILTRES] = { entree, sortie } requis ; absent = refus, aucun appel.
const ID_COPIE_CALENDRIER = 'A_RENSEIGNER_ID_COPIE_CALENDRIER';   // saisi à l'écran : identifiant de la copie Calendrier importée
const MODELE_FILTRES = 'A_RENSEIGNER_MODELE_OPENAI';              // saisi à l'écran : même valeur que « modele » dans « Contrôle serveur » de la copie

// ---- module inséré par l'assembleur depuis engine\conducteur\V04_2R_RAC\src\cc1_calendrier.js (inchangé) ----
const VERSION_CC1_CALENDRIER = 'nils.v04.cc1_calendrier@1';
const HISTORIQUE_MAX = 6;
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const refus = motif => ({ cc1: null, refus: { statut: 'refus', motif } });

// requete : demande transmise à « Appels » ({ identite, historique_calendrier, … }) ; appel : l'appel Calendrier choisi ({ parametres: { message } }).
// Rendu : { cc1, refus: null } ou { cc1: null, refus: { statut: 'refus', motif } }. Refus : AUCUN appel.
function construireCC1Calendrier(requete, appel) {
  try {
    const id = requete.identite;
    if (!isObj(id) || id.data_autorisee !== true || typeof id.session_fanzone !== 'string' || id.session_fanzone === '') return refus('identite_non_prouvee');
    const h = Array.isArray(requete.historique_calendrier) ? requete.historique_calendrier.slice(-HISTORIQUE_MAX) : [];
    return { cc1: {
      session_id: id.session_fanzone,
      joueur: { joueur_id: id.joueur_id ?? null },
      parametres: { message: appel.parametres.message },
      contexte: { historique_calendrier: JSON.parse(JSON.stringify(h)) }
    }, refus: null };
  } catch (e) { return refus('construction_impossible'); }
}
// ---- fin du module ----

const renseigne = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{1,80}$/.test(v) && !v.startsWith('A_RENSEIGNER');
const idCalendrier = renseigne(ID_COPIE_CALENDRIER) ? ID_COPIE_CALENDRIER : null;
const c = $input.first().json;
const WF = { calendrier: idCalendrier, data: null, eos: null, recherche: null, debrief: null, regles: null, merite: null };
const RECETTE_IDS = idCalendrier ? [idCalendrier] : [];
const ECRIVENT = ['regles', 'merite'];
const PERSONNELLES = ['data', 'calendrier', 'recherche', 'debrief'];
const id = c.identite || {};
const banc = Array.isArray(c.chaine) && c.chaine[0] === 'banc';
const sim = banc && c.simulation ? c.simulation : {};
const chaine = [...(c.chaine || []), 'conducteur'];
const fxDe = a => banc && sim.fixtures && sim.fixtures[a.capacite] ? sim.fixtures[a.capacite] : null;
const tourFixture = c.tour_fixture === true || (c.appels || []).some(a => PERSONNELLES.includes(a.competence) && fxDe(a));
const questions = h => (Array.isArray(h) ? h : []).filter(e => e && typeof e.question === 'string' && e.question !== '')
  .map(e => ({ quand: e.quand, question: e.question, reponse: '', domaine: 'calendrier' }));
const tarifConnu = () => {
  const t = (((c.garde_budget || {}).tarifs_indirects) || {})[MODELE_FILTRES];
  return !!t && ['entree', 'sortie'].every(k => typeof t[k] === 'number' && Number.isFinite(t[k]) && t[k] > 0);
};
return (c.appels || []).map((a, i) => {
  const calendrier = a.competence === 'calendrier';
  const fx = fxDe(a);
  const personnelle = PERSONNELLES.includes(a.competence);
  // Aucune fixture n'est servie par cette version : l'enveloppe qui les recevait (EOS) est coupée.
  const wf = fx ? null : (WF[a.competence] || null);
  const ecrit_prod = ECRIVENT.includes(a.competence) && !WF[a.competence];
  const non_isole = !wf || !RECETTE_IDS.includes(wf);
  let bloque = ecrit_prod ? 'ecriture_prod_non_isolee' : (non_isole ? 'non_isole_en_recette' : (personnelle && tourFixture ? 'melange_fixture_reel' : null));
  let cc1 = null;
  if (calendrier && !bloque) {
    const r = construireCC1Calendrier({ identite: id, historique_calendrier: questions(c.historique_calendrier) },
      { parametres: { message: String((a.parametres || {}).message || '') } });
    if (r.refus) bloque = r.refus.motif;
    else if (!renseigne(MODELE_FILTRES)) bloque = 'modele_filtres_non_renseigne';
    else if (!tarifConnu()) bloque = 'tarif_indirect_absent';
    else {
      cc1 = { v: 1, requete_id: 'appels:' + Number(c.t0 || 0) + ':' + (i + 1) + (c.tour ? ':' + c.tour : ''), capacite: a.capacite, but: a.justification || null,
        chaine, profondeur: 1, sujet_id: c.sujet_id ?? null, budget: { ms: 8000, appels_llm_max: 1 }, ...r.cc1 };
      if (banc && ['indisponible', 'delai'].includes(sim.calendrier)) cc1.simulation = sim.calendrier;
    }
  }
  return { json: { n: i + 1, competence: a.competence, capacite: a.capacite, justification: a.justification || null, complement: !!a.complement, workflow_id: wf, cc1, fixture_cc2: null, eos_fiches: false,
    t0: c.t0, budget_ms: c.budget_ms, budget_appel_ms: Number(((sim.budget_appel_ms || {})[a.competence])) || ({ calendrier: 12000, data: 8000, eos: 12000, recherche: 8000, debrief: 8000, regles: 20000, merite: 12000 })[a.competence],
    cc2_invalide: banc && sim.cc2_invalide === a.competence,
    personnelle, bloque, ecrit_prod, sceau: id.data_autorisee && id.sceau ? { joueur_id: String(id.sceau.joueur_id).toLowerCase(), compte: String(id.compte || '').toLowerCase() } : null,
    alterer_identite: banc && Array.isArray(sim.identite_alteree) && sim.identite_alteree.includes(a.capacite + (a.complement ? ':complement' : '')) } };
});
