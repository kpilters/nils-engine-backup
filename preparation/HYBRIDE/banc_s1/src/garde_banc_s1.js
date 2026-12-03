// NILS — HYB-APPEL P1 : garde du banc S1 (contrat HYB-APPEL §2.1 et §2.2). Module PUR : ni fichier, ni horloge, ni réseau, ni écriture.
// Embarqué tel quel (sans le bloc d'export) dans deux nœuds du banc par build/assembler_banc.js.
// Un refus ne porte qu'un code et, au plus, un nom de clé : jamais une valeur reçue.
'use strict';
const VERSION_BANC = 'nils.s1.banc@1';
const CAMPAGNE = 'CAMP-BANC-S1-20261203';                 // nom constant, inscrit et daté
const PREFIXE_SESSION = 's-banc-s1-';
const CHAINE_BANC = ['banc', 's1'];
const DRAPEAUX_FIGES_AU_GEL = {};                          // AP-5 : drapeaux témoins en plus, fixés au gel (changer = réassembler et requalifier)
const DRAPEAUX_R = Object.assign({ redaction_v04: true, comprehension_v04: true }, DRAPEAUX_FIGES_AU_GEL, { releve_v04: true });
const PLAFOND_TOURS = 130;
const ARRET_USD = 4;                                      // arrêt de dépense (§2.4) : borne aussi le restant déclaré
const ENVELOPPE_USD = 4.5;                                // enveloppe (§2.4) : la marge au-delà de l'arrêt n'est pas un budget de reprise
const POSES_PAR_LE_BANC = ['chaine', 'session_id', 'identite'];   // « identite » : seulement si le membre désigné a la forme compte_test

const CLES_REQUETE = ['campagne', 'id', 'passe', 'appel'];
const CLES_APPEL = ['v', 'session_id', 'tour_id', 'chaine', 'moteur_cognitif', 'date_ref', 'message', 'session', 'historique', 'v04', 'garde_budget'];
const CLES_QUESTION = ['id', 'texte', 'cle', 'reponses', 'symptome', 'intention', 'secteur'];
const CLES_ECHANGE = ['message', 'reponse', 'tour_id'];
const CLES_BUDGET = ['go_ref', 'enveloppe_usd', 'restant_usd', 'plafond_passe_usd', 'depense_passe_usd', 'tarif', 'mesure_a', 'tarif_embedding_usd_par_million'];
const CLES_TARIF = ['entree', 'sortie', 'cache_lu', 'cache_ecrit'];
const CLES_INTERDITES = ['memoire_e1', 'jeton', 'tour_id', 'data'];           // interdits nommés par le contrat (l'identité est traitée avec le membre)
const CLES_DU_BANC = ['compte', 'membre', 'membre_eos', 'compte_test', 'joueur_id', 'session_fanzone'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MEMBRE = /^banc-[a-z0-9-]{1,40}$/;
const ID_BASE = /^[a-z0-9][a-z0-9_-]{0,60}$/i;

const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const copie = v => JSON.parse(JSON.stringify(v));
const entier = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const nombre = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const texte = v => typeof v === 'string' && v.length > 0;
const aRemplir = v => typeof v !== 'string' || !v || v.indexOf('A_REMPLACER') >= 0;
const non = (refus, cle) => (cle === undefined ? { ok: false, refus } : { ok: false, refus, cle: String(cle).slice(0, 40) });

// Clé non admise : le code dit sa famille, « cle » dit son nom.
function fermee(o, admis, ou) {
  for (const k of Object.keys(o)) {
    if (admis.includes(k)) continue;
    const code = CLES_DU_BANC.includes(k) || k === 'identite' ? 'membre_pose_par_le_banc' : CLES_INTERDITES.includes(k) ? 'champ_interdit' : 'cle_inconnue';
    return non(code, ou + '.' + k);
  }
  return null;
}

// Réglage d'installation (renseigné à l'import) : tout ce qui n'est pas rempli et conforme refuse tout appel.
function controlerReglage(r) {
  if (!estObjet(r)) return non('reglage_incomplet', 'reglage');
  if (aRemplir(r.date_ref) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date_ref)) return non('reglage_incomplet', 'date_ref');
  if (aRemplir(r.go_ref)) return non('reglage_incomplet', 'go_ref');
  if (!Array.isArray(r.motifs_id) || !r.motifs_id.length || r.motifs_id.some(aRemplir)) return non('reglage_incomplet', 'motifs_id');
  try { r.motifs_id.forEach(m => new RegExp('^(?:' + m + ')$')); } catch (e) { return non('reglage_incomplet', 'motifs_id'); }
  const m = r.membre;
  if (!estObjet(m) || (m.forme !== 'sans_compte' && m.forme !== 'compte_test')) return non('reglage_incomplet', 'membre.forme');
  if (m.forme === 'compte_test') {
    if (!MEMBRE.test(String(m.membre_eos || ''))) return non('membre_non_banc', 'membre.membre_eos');
    for (const k of ['compte', 'joueur_id']) if (!UUID.test(String(m[k] || ''))) return non('reglage_incomplet', 'membre.' + k);
    if (aRemplir(m.verifiee_par)) return non('reglage_incomplet', 'membre.verifiee_par');
  }
  return null;
}

function controlerContexte(a) {
  if (!estObjet(a.session)) return non('session_invalide');
  const s = fermee(a.session, ['questions'], 'session'); if (s) return s;
  if (a.session.questions !== undefined) {
    if (!Array.isArray(a.session.questions)) return non('session_invalide', 'session.questions');
    for (const q of a.session.questions) {
      if (!estObjet(q)) return non('session_invalide', 'session.questions');
      const x = fermee(q, CLES_QUESTION, 'session.questions'); if (x) return x;
      if (!texte(q.id) || !texte(q.texte) || (q.cle !== undefined && q.cle !== 'eos_diagnostic')) return non('session_invalide', 'session.questions');
      for (const k of ['symptome', 'intention', 'secteur']) if (q[k] !== undefined && q[k] !== null && typeof q[k] !== 'string') return non('session_invalide', 'session.questions.' + k);
      if (q.reponses !== undefined) {
        if (!Array.isArray(q.reponses)) return non('session_invalide', 'session.questions.reponses');
        for (const r of q.reponses) {
          if (!estObjet(r)) return non('session_invalide', 'session.questions.reponses');
          const y = fermee(r, ['reponse'], 'session.questions.reponses'); if (y) return y;
          if (typeof r.reponse !== 'string') return non('session_invalide', 'session.questions.reponses');
        }
      }
    }
  }
  if (!Array.isArray(a.historique)) return non('historique_invalide');
  for (const h of a.historique) {
    if (!estObjet(h)) return non('historique_invalide');
    const x = fermee(h, CLES_ECHANGE, 'historique'); if (x) return x;
    if (typeof h.message !== 'string' || typeof h.reponse !== 'string' || !entier(h.tour_id, 1, 200)) return non('historique_invalide');
  }
  return null;
}

// garde_budget : fourni par l'opérateur au moment de l'envoi (seul tenant du cumul), transmis sans réécriture. Le banc ne fabrique aucune lecture de coût.
function controlerBudget(g, reglage) {
  if (g === undefined || g === null) return non('budget_absent');
  if (!estObjet(g)) return non('budget_invalide');
  const x = fermee(g, CLES_BUDGET, 'garde_budget'); if (x) return x;
  if (g.go_ref !== reglage.go_ref) return non('budget_go_ref');
  for (const k of ['enveloppe_usd', 'restant_usd', 'plafond_passe_usd', 'depense_passe_usd']) if (!nombre(g[k])) return non('cout_inconnu', 'garde_budget.' + k);
  if (!estObjet(g.tarif)) return non('cout_inconnu', 'garde_budget.tarif');
  const t = fermee(g.tarif, CLES_TARIF, 'garde_budget.tarif'); if (t) return t;
  if (CLES_TARIF.some(k => !nombre(g.tarif[k])) || !(g.tarif.entree > 0 && g.tarif.sortie > 0)) return non('cout_inconnu', 'garde_budget.tarif');
  if (!texte(g.mesure_a)) return non('cout_inconnu', 'garde_budget.mesure_a');
  if (g.tarif_embedding_usd_par_million !== undefined && g.tarif_embedding_usd_par_million !== null && !nombre(g.tarif_embedding_usd_par_million)) return non('budget_invalide', 'garde_budget.tarif_embedding_usd_par_million');
  if (g.enveloppe_usd > ENVELOPPE_USD || g.restant_usd > ARRET_USD || g.restant_usd > g.enveloppe_usd || g.plafond_passe_usd > g.restant_usd || !(g.depense_passe_usd < g.plafond_passe_usd)) return non('compteur_cout');
  return null;
}

// Garde : { ok: true, campagne, id, passe, appel } (appel à transmettre) ou { ok: false, refus, cle? }.
function controler(requete, reglage) {
  const inst = controlerReglage(reglage); if (inst) return inst;
  if (!estObjet(requete)) return non('requete_non_objet');
  const x = fermee(requete, CLES_REQUETE, 'requete'); if (x) return x;
  for (const k of CLES_REQUETE) if (requete[k] === undefined) return non('champ_manquant', k);
  if (requete.campagne !== CAMPAGNE) return non('campagne_differente');
  const id = requete.id, passe = requete.passe;
  if (typeof id !== 'string' || !ID_BASE.test(id) || !reglage.motifs_id.some(m => new RegExp('^(?:' + m + ')$').test(id))) return non('id_hors_motifs');
  if (passe !== 1 && passe !== 2) return non('passe_invalide');
  const a = requete.appel;
  if (!estObjet(a)) return non('appel_non_objet');
  const y = fermee(a, CLES_APPEL, 'appel'); if (y) return y;   // « tour_id » de la conversation admis ici ; ailleurs dans la requête, interdit
  if (a.v !== 1) return non('version_appel');
  if (!Array.isArray(a.chaine) || a.chaine[0] !== CHAINE_BANC[0]) return non('provenance');
  const v = a.v04;
  if (!estObjet(v) || v.v !== 2 || !estObjet(v.drapeaux) || Object.keys(v).some(k => k !== 'v' && k !== 'drapeaux')
    || Object.keys(v.drapeaux).length !== Object.keys(DRAPEAUX_R).length || Object.keys(DRAPEAUX_R).some(k => v.drapeaux[k] !== DRAPEAUX_R[k])) return non('drapeaux_differents');
  if (a.session_id !== ('banc-s1-' + id + '-r-p' + passe).toLowerCase()) return non('session_recue_incoherente');
  if (!entier(a.tour_id, 1, 200)) return non('tour_id_invalide');
  if (a.moteur_cognitif !== 'openai') return non('moteur_invalide');
  if (a.date_ref !== reglage.date_ref) return non('date_ref_differente');
  if (typeof a.message !== 'string' || !a.message.trim() || a.message.length > 3000) return non('message_invalide');
  const c = controlerContexte(a); if (c) return c;
  const b = controlerBudget(a.garde_budget, reglage); if (b) return b;
  const appel = copie(a);
  appel.chaine = CHAINE_BANC.slice();
  appel.session_id = PREFIXE_SESSION + id.toLowerCase() + '-p' + passe;
  appel.v04 = { v: 2, drapeaux: Object.assign({}, appel.v04.drapeaux, DRAPEAUX_R) };
  const m = reglage.membre;
  if (m.forme === 'compte_test') {
    const compte = m.compte.toLowerCase();
    appel.identite = { mode: 'compte_test', compte, session_fanzone: 'fz-' + compte, joueur_id: m.joueur_id.toLowerCase(), membre_eos: m.membre_eos, verifiee_par: m.verifiee_par };
  }
  return { ok: true, campagne: CAMPAGNE, id, passe, appel };
}

// Réponse du banc après l'appel : la sortie brute, sans réécriture, notation ni relance. Le message d'erreur n'est pas recopié (il peut nommer un hôte).
function relever(e) {
  const o = estObjet(e.recu) ? e.recu : {};
  const aSortie = typeof o.statut === 'string';
  let erreur = null;
  if (!aSortie) erreur = o.error ? (/GARDE_BUDGET/.test(JSON.stringify(o.error)) ? 'garde_budget_refus' : 'execution_candidat') : 'reponse_illisible';
  const jetons = aSortie && o.traces && o.traces.tokens !== undefined && o.traces.tokens !== null ? o.traces.tokens : 'non_mesure';
  return { ok: true, version: VERSION_BANC, campagne: e.campagne, id: e.id, passe: e.passe, sortie: aSortie ? o : null, erreur,
    duree_ms: Number.isFinite(e.duree_ms) ? e.duree_ms : 'non_mesure', jetons, cout_usd: 'non_mesure' };
}

// ---- export ----
module.exports = { VERSION_BANC, CAMPAGNE, PREFIXE_SESSION, CHAINE_BANC, DRAPEAUX_R, DRAPEAUX_FIGES_AU_GEL, PLAFOND_TOURS, ARRET_USD, ENVELOPPE_USD, POSES_PAR_LE_BANC, CLES_REQUETE, CLES_APPEL, CLES_QUESTION, CLES_ECHANGE, CLES_BUDGET, CLES_TARIF, controler, controlerReglage, relever };
