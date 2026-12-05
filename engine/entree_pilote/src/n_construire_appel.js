// INT-D7 — Entrée du conducteur (CC-1/CC-2 §3, appel_conducteur@0) : état, version et jeton rendus par la réservation ; identité en constante serveur.
// Rendu : l'objet d'appel seul (transmis tel quel au conducteur), ou la libération du tour si la fiche n'a pas pu être inscrite.
//@@MODULE_ETAT@@
const p = $('Paramètres pilote').first().json;
const prep = $('Préparer la réservation').first().json;
const lu = $('Lire la réservation').first().json;
const t = $('Préparer la lecture').first().json.tarif;
const tarifs_indirects = $('Préparer la lecture').first().json.tarifs_indirects;
const r = lu.reservation;
if (lu.fiche) {
  const g = ETAT.interpreterGeste($input.all().map(i => i.json));
  if (g !== 'inscrite' && g !== 'sans_effet') return [{ json: { requete: ETAT.preparerLiberation(p.contexte, r).requete, motif: 'fiche_non_inscrite' } }];
}
let date_ref;
try { date_ref = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { date_ref = new Date().toISOString().slice(0, 10); }
return [{ json: { v: 1, session_id: p.contexte.session_id, tour_id: r.tour_id, jeton: r.jeton, version: r.version, client_msg_id: prep.client_msg_id, moteur_cognitif: 'openai',
  message: p.message, session: r.session, historique: prep.historique, identite: p.identite, chaine: ['orchestrateur'], budget: { ms: p.reglages.budget_ms }, date_ref,
  // Garde de budget du conducteur gelé : une « passe » vaut ici un tour.
  garde_budget: { go_ref: p.reglages.go_ref, enveloppe_usd: p.reglages.enveloppe_usd, restant_usd: prep.restant_usd, plafond_passe_usd: prep.plafond_usd, depense_passe_usd: 0,
    tarif: t, tarifs_indirects, mesure_a: new Date().toISOString(), tarif_embedding_usd_par_million: null },
  v04: { v: 2, drapeaux: p.reglages.drapeaux } } }];
