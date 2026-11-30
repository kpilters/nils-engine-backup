// NILS — simulateur des opérations CORE v0.4 (contrat commun R4/AIG v2 §7).
// AVERTISSEMENT : LA RÉUSSITE DE CE SIMULATEUR NE VAUT PAS QUALIFICATION TRANSACTIONNELLE SQL.
// Il reproduit en mémoire, sur un seul fil, les règles du §7.1 ; une partie est PROSPECTIVE (L6 r8.1, P9 : non appliquées en base).
// Il n'ouvre aucune connexion, n'écrit nulle part, et n'est appelé que par le harnais. À qualifier par SECURITY (§7.3) avant tout banc.
'use strict';
const { TRANSITIONS } = require('./validation_propositions.js');
const crypto = require('crypto');
const VERSION_SIMULATEUR = 'nils.v04.simulateur_core@1';
const QUALIFICATION_TRANSACTIONNELLE_SQL = false;
const ECARTS = {
  S1: 'Ni base, ni verrou, ni concurrence, ni échec transactionnel ; un seul fil (T-P3-CONC non couvert)',
  S2: 'Identifiants déterministes du banc au lieu des UUID serveur ; empreintes calculées par la même fonction, sans le registre réel',
  S3: 'Pas de consolidation Mnémo : le texte du carnet n\'évolue que par les oublis',
  S4: 'P9 simulée en suspension instantanée : pas de latence de reconstruction',
  S5: 'Validation CORE immédiate, sans délai ni refus d\'origine technique',
  S6: 'Règles L6 r8.1 et P9 simulées sans être appliquées en base : simulateur prospectif',
  S7: 'Ni RLS, ni rôles, ni séquences, ni journal ou événements persistés, ni politiques SECURITY',
  S8: 'Pas d\'idempotence par client_msg_id entre sessions',
  S9: 'Temps symbolique (date_ref, J±n)',
  S10: 'Pas de migration des clés historiques',
  S11: 'Coupure d\'oubli appliquée au contexte servi par le harnais seulement ; les autres lecteurs (D-6) ne sont pas simulés'
};
const PROSPECTIF = { revision_identite_rejeu: 'P3 r8.1', oubli_cible: 'P5 r8.1', oubli_total_engagements: 'P6 r8.1', statut: 'P8 r8 (L6 suspendu)', oubli_total_carnet: 'P9' };
const empreinte = v => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 16);
const clone = o => JSON.parse(JSON.stringify(o));

function nouvelEtat(initial) {
  const e = clone(initial || {});
  e.engagements = (e.engagements || []).map(x => ({ revision: 1, statut: 'actif', ...x }));
  e.restrictions = e.restrictions || [];
  e.frontieres = e.frontieres || [];
  e.registre = e.registre || {};
  e.session = e.session || { faits: [], decisions: [], questions: [], restrictions: [] };
  e.en_attente = e.en_attente || [];
  e.historique = e.historique || [];
  e.journal = [];
  return e;
}
// Registre d'ordre (tour, op_idx) par objet : applique / doublon / obsolete / conflit / refuse ; idempotent
function registrer(e, objet, tour, op_idx, contenu) {
  if (!(op_idx >= 1 && op_idx <= 999)) return 'refuse';
  const k = objet + '|' + tour + '|' + op_idx;
  const h = empreinte(contenu);
  if (e.registre[k]) return e.registre[k].h === h ? 'doublon' : 'conflit';
  const fr = e.frontieres.filter(f => f.etendue === 'carnet' || f.ref === objet);
  if (fr.some(f => tour < f.tour || (tour === f.tour && op_idx <= (f.rang || 0)))) return 'obsolete';
  e.registre[k] = { h, tour, op_idx };
  return 'applique';
}
// Applique UNE décision CORE. Seule « proposable » touche l'état durable ; « session_seule » et le respect de session ne touchent que la session.
function appliquer(e, decision, proposition, tour) {
  const p = proposition || {}, d = decision || {};
  const j = { tour, rang_op: d.rang_op, decision: d.decision, nature: p.nature, resultat: null, prospectif: null };
  if (d.decision === 'session_seule' || (d.decision === 'non_executable' && d.respect_session)) {
    if (p.nature === 'restriction' || p.nature === 'oubli') e.session.restrictions.push({ ref: p.ref || null, nature: p.nature_restriction || 'oubli_session', tour });
    else e.session.faits.push({ tour, rang: d.rang_op, nature: p.nature, ref: p.ref || null, valeur: p.valeur_finale ?? null });
    j.resultat = 'session'; e.journal.push(j); return j;
  }
  if (d.decision !== 'proposable') { j.resultat = 'sans_effet'; e.journal.push(j); return j; }
  const op = d.rang_op;
  if (p.nature === 'declaration') {
    const ref = 'E-sim-' + tour + '-' + op;                                       // S2
    const r = registrer(e, ref, tour, op, { n: 'declaration', v: p.valeur_finale ?? null });
    if (r === 'applique') {
      const meme = e.engagements.find(x => x.portee === d.portee && x.statut === 'actif' && x.valeur != null && x.valeur === (p.valeur_finale ?? null));
      if (meme) j.resultat = 'doublon'; else { e.engagements.push({ ref, portee: d.portee, texte: p.valeur_finale ?? '', valeur: p.valeur_finale ?? null, statut: 'actif', revision: 1, tour }); j.resultat = 'applique'; j.ref = ref; }
    } else j.resultat = r;
  } else if (p.nature === 'revision') {
    const x = e.engagements.find(z => z.ref === p.ref);
    const r = x ? registrer(e, p.ref, tour, op, { n: 'revision', v: p.valeur_finale }) : 'refuse';
    if (r === 'applique') { if (x.valeur === (p.valeur_finale ?? null)) j.resultat = 'doublon'; else { x.valeur = p.valeur_finale ?? null; x.texte = p.valeur_finale ?? x.texte; x.revision += 1; j.resultat = 'applique'; } }
    else j.resultat = r;
    j.prospectif = PROSPECTIF.revision_identite_rejeu;
  } else if (p.nature === 'statut') {
    const x = e.engagements.find(z => z.ref === p.ref);
    const ok = x && (TRANSITIONS[x.statut] || []).includes(p.statut_cible);
    const r = ok ? registrer(e, p.ref, tour, op, { n: 'statut', v: p.statut_cible }) : 'refuse';
    if (r === 'applique') { x.statut = p.statut_cible; j.resultat = 'applique'; } else j.resultat = r;
    j.prospectif = PROSPECTIF.statut;
  } else if (p.nature === 'oubli') {
    if (p.ref) { const r = registrer(e, p.ref, tour, op, { n: 'oubli' }); if (r === 'applique') { e.frontieres.push({ etendue: 'cible', ref: p.ref, tour, rang: op }); j.resultat = 'applique'; } else j.resultat = r; j.prospectif = PROSPECTIF.oubli_cible; }
    else { e.frontieres.push({ etendue: 'carnet', portee: d.portee, tour, rang: op }); j.resultat = 'applique'; j.prospectif = PROSPECTIF.oubli_total_engagements + ' + ' + PROSPECTIF.oubli_total_carnet; }   // S4, S6
  } else if (p.nature === 'restriction') {
    const r = registrer(e, p.ref, tour, op, { n: 'restriction', v: p.nature_restriction });
    if (r === 'applique') { e.restrictions.push({ ref: p.ref, nature: p.nature_restriction, tour }); j.resultat = 'applique'; } else j.resultat = r;
  } else j.resultat = 'refuse';
  e.journal.push(j); return j;
}
// Événements système (contrat commun v2 §2)
function evenement(e, ev, tour) {
  if (!ev || !ev.type) return { type: null, effet: 'ignore' };
  if (ev.type === 'changement_fiche') { e.fiche_active = ev.vers; e.portee_du_tour = 'fiche:' + ev.vers; return { type: ev.type, effet: 'portee:' + e.portee_du_tour }; }
  if (ev.type === 'reprise') { e.historique = []; e.session = { faits: [], decisions: [], questions: [], restrictions: [] }; e.en_attente = e.en_attente.filter(q => q.type === 'validation_core'); return { type: ev.type, effet: 'nouvelle_session' }; }
  if (ev.type === 'oubli_execute') { e.frontieres.push(ev.etendue === 'carnet' ? { etendue: 'carnet', portee: e.portee_du_tour, tour, rang: 0 } : { etendue: 'cible', ref: ev.cible, tour, rang: 0 }); return { type: ev.type, effet: 'frontiere' }; }
  if (ev.type === 'temps') { e.date_ref = ev.date_ref; return { type: ev.type, effet: 'date_ref' }; }
  if (ev.type === 'validation_core') return { type: ev.type, effet: 'mode_guide_seulement' };   // appliquée par le harnais en mode guidé
  return { type: ev.type, effet: 'inconnu' };
}
module.exports = { nouvelEtat, appliquer, evenement, registrer, ECARTS, PROSPECTIF, VERSION_SIMULATEUR, QUALIFICATION_TRANSACTIONNELLE_SQL };
