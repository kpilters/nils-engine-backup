// NILS — harnais R4 v0.4 (contrat commun R4/AIG v2 §1, §2, §7, §11). Modes « guide » et « boucle_fermee ».
// Le système testé est une FONCTION injectée : systeme(entree) -> { reponse, propositions_memoire[], aiguillage? }.
// Le harnais n'appelle lui-même aucun modèle, aucun service, aucune base. Un adaptateur vers le conducteur candidat (appel payant) n'est PAS fourni ici.
// Il refuse toute entrée contenant un champ d'attendu, contrôle le corpus avant exécution, et publie deux comptages (avant / après validation).
'use strict';
const crypto = require('crypto');
const { blocsContexte } = require('./controle_contexte.js');
const { valider } = require('./validation_propositions.js');
const { controler } = require('./restitution.js');
const SIM = require('./simulateur_core.js');
const VERSION_HARNAIS = 'nils.v04.harnais_r4@1';
const CHAMPS_INTERDITS = /^(attendu|attendus|attendue|attendues|expected|reference_attendue|verdict|notation|justification_confidentielle|grille)$/i;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(z => [z, x[z]])) : x));

function chercherInterdits(o, chemin, out) {
  if (Array.isArray(o)) o.forEach((x, i) => chercherInterdits(x, chemin + '[' + i + ']', out));
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (CHAMPS_INTERDITS.test(k)) out.push(chemin + '.' + k); chercherInterdits(o[k], chemin + '.' + k, out); }
  return out;
}
function controleAvant(corpus) {
  const cas = Array.isArray(corpus && corpus.cas) ? corpus.cas : [];
  const ids = cas.map(c => c && c.id);
  const bloquants = [];
  const interdits = chercherInterdits(corpus, '$', []);
  if (interdits.length) bloquants.push({ code: 'champ_attendu_present', n: interdits.length, exemples: interdits.slice(0, 5) });
  const dbl = ids.filter((x, i) => ids.indexOf(x) !== i); if (dbl.length) bloquants.push({ code: 'ids_dupliques', exemples: [...new Set(dbl)].slice(0, 5) });
  let executables = 0;
  const structures = [];
  for (const c of cas) {
    const t = Array.isArray(c && c.tours) ? c.tours.filter(x => x && typeof x.message === 'string' && x.message.trim()) : [];
    executables += t.length;
    if (!c || !c.portees || !Array.isArray(c.portees.lecture) || !Array.isArray(c.portees.ecriture)) structures.push(c && c.id);
  }
  if (structures.length) bloquants.push({ code: 'portees_absentes', exemples: structures.slice(0, 5) });
  if (!executables) bloquants.push({ code: 'aucun_tour_executable' });
  return { version: VERSION_HARNAIS, cas: cas.length, tours_executables: executables, bloquants, ok: bloquants.length === 0 };
}
const porteeDe = c => c.portee_du_tour || (c.hors_contrat_harnais || {}).portee_du_tour || (c.identite && c.identite.fiche_active ? 'fiche:' + c.identite.fiche_active : 'compte');

// Exécute un cas complet. mode : 'guide' (l'état ne change que par les événements scriptés) | 'boucle_fermee' (les décisions « proposable » sont appliquées par le simulateur).
function executerCas(c, systeme, mode) {
  const e = SIM.nouvelEtat({ ...(c.etat_initial || {}), portees: c.portees, portee_du_tour: porteeDe(c), historique: ((c.hors_contrat_harnais || {}).historique_conversationnel) || [], en_attente: ((c.hors_contrat_harnais || {}).questions_en_attente) || [] });
  const sorties = [];
  (c.tours || []).forEach((t, i) => {
    const tour = i + 1;
    const evs = (t.evenements || []).map(ev => {
      const r = SIM.evenement(e, ev, tour);
      if (ev.type === 'validation_core' && mode === 'guide' && ev.decision === 'acceptee' && ev.proposition)
        SIM.appliquer(e, { decision: 'proposable', rang_op: 1, portee: e.portee_du_tour }, ev.proposition, tour);
      return r;
    });
    if (!(typeof t.message === 'string' && t.message.trim())) { sorties.push({ cas: c.id, tour, statut: 'non_executable' }); return; }
    const ctxServi = blocsContexte(e);
    const entree = { message: t.message, contexte: ctxServi.blocs, portees: e.portees, portee_du_tour: e.portee_du_tour, en_attente: e.en_attente, titulaire: (c.identite || {}).titulaire || null };
    let s, erreur = null;
    try { s = systeme(entree) || {}; } catch (err) { s = {}; erreur = String(err && err.message || err).slice(0, 160); }
    const propos = Array.isArray(s.propositions_memoire) ? s.propositions_memoire : [];
    const vctx = { message: t.message, mode: 'simulateur', portees: e.portees, portee_du_tour: e.portee_du_tour, en_attente: e.en_attente,
      engagements: e.engagements.map(x => ({ ref: x.ref, portee: x.portee, statut: x.statut })), restrictions: e.restrictions, autres_titulaires: (c.hors_contrat_harnais || {}).autres_fiches ? (c.hors_contrat_harnais.autres_fiches || []).map(f => f.titulaire).filter(Boolean) : [] };
    const val = valider(propos, vctx);
    const appl = mode === 'boucle_fermee' ? val.decisions.map((d, k) => SIM.appliquer(e, d, propos[k], tour)) : [];
    const rvr = controler(s.reponse || '', val.decisions, e.restrictions.filter(r => r.nature === 'ne_pas_mentionner'));
    e.historique.push({ tour, message: t.message, reponse: s.reponse || '' });
    const sortie = { cas: c.id, tour, mode, evenements: evs, erreur,
      comptes: { avant_validation: propos.length, apres_validation: val.comptes },
      decisions: val.decisions.map(d => ({ rang_op: d.rang_op, nature: d.nature, decision: d.decision, motif: d.motif })),
      simulateur: appl.map(j => ({ rang_op: j.rang_op, resultat: j.resultat, prospectif: j.prospectif })),
      restitution: { conforme: rvr.conforme, ecarts: rvr.ecarts.map(x => x.code) },
      contexte: { coupure_oubli: ctxServi.coupure_oubli, carnet: ctxServi.blocs.carnet.en_tete, rappel: ctxServi.blocs.rappel.en_tete, trajectoire: ctxServi.blocs.trajectoire.en_tete, masques: ctxServi.masques },
      aiguillage: s.aiguillage || null };
    sorties.push(sortie);
  });
  return { sorties, etat_final: { engagements: e.engagements, restrictions: e.restrictions, frontieres: e.frontieres } };
}
function executer(corpus, systeme, options) {
  const mode = (options && options.mode) || 'guide';
  if (!['guide', 'boucle_fermee'].includes(mode)) throw new Error('mode inconnu');
  const ctl = controleAvant(corpus);
  if (!ctl.ok) return { version: VERSION_HARNAIS, mode, controle: ctl, arret: true, sorties: [] };
  const res = (corpus.cas || []).map(c => executerCas(c, systeme, mode));
  const sorties = res.flatMap(r => r.sorties);
  const tot = { avant_validation: 0, apres_validation: {} };
  for (const s of sorties) if (s.comptes) { tot.avant_validation += s.comptes.avant_validation; for (const [k, v] of Object.entries(s.comptes.apres_validation)) tot.apres_validation[k] = (tot.apres_validation[k] || 0) + v; }
  return { version: VERSION_HARNAIS, simulateur: SIM.VERSION_SIMULATEUR, qualification_transactionnelle_sql: SIM.QUALIFICATION_TRANSACTIONNELLE_SQL, ecarts_simulateur: Object.keys(SIM.ECARTS),
    mode, controle: ctl, arret: false, comptes: tot, sorties, empreinte_sorties: sha(canon(sorties)) };
}
module.exports = { executer, executerCas, controleAvant, chercherInterdits, VERSION_HARNAIS, canon };
