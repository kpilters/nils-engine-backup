// NILS — Conducteur v0.2.0 pilote (P6, 25/11) — Lire l'appel
// Contrat d'entrée « appel_conducteur v0 ». Deux notions séparées (GO T5 § 4) :
//  A. session_id : la session CONVERSATIONNELLE (état T3, historique, deltas). Peut être « banc-conducteur-… ».
//  B. identite : l'identité DATA autorisée, fournie et vérifiée par l'appelant. Le conducteur ne la fabrique JAMAIS à partir de session_id.
// T7 (gouvernance des identités v1, 25/11) — trois autorisations distinctes, jamais déduites l'une de l'autre :
//  A. recette en banc isolé : compte ∈ supervision.comptes_test (EOS, copie faisant autorité), lu en base à chaque tour ;
//  B. données réelles en recette : compte ∈ RECETTE_DONNEES_REELLES (liste versionnée, changée seulement par une nouvelle version + GO de Kris) ;
//  C. participation P1 : contexte « pilote » OUVERT en v0.2.0 pour l'orchestrateur seulement (callerPolicy), et pour les seuls comptes NOMMÉS dans
//     kg_reglage.conducteur_comptes, relue en base à chaque tour. La valeur générique « tous » est REFUSÉE (nils_compte_actif l'accepterait : ici non).
//     Recette de l'orchestrateur (chaine = ['orchestrateur','recette']) : seul le compte historique des bancs (RECETTE_DONNEES_REELLES) est admis, sans toucher la liste.
// Sceau du tour : fiche active relue en base (Fanzone, _nils_fiche_active_compte) ; toute différence avec l'appelant = aucune donnée personnelle.
// État de session : un état ou un historique d'une autre fiche n'est jamais réutilisé (étanchéité, situations 2 et 3).
const RECETTE_DONNEES_REELLES = {
  // compte : décision — seul le compte historique des bancs (GO T6, 24/11 23:45 ; GO T7, 25/11 09:26). Mattea : différée (D5).
  '3edb9e9e-a0db-4f77-b5e3-5e9351b45329': 'compte historique des bancs (GO T6 et T7)',
  // v0.3.1 (26/11, GO Kris) : compte SYNTHETIQUE de la recette A/B (Alice fictive, fixture M2) — aucune donnee reelle.
  'a5a5a5a5-0000-4000-8000-00000000000a': 'synthetique recette A/B (fixture M2 v1.2, GO Kris 26/11)'
};
const t0 = Date.now();
const a = $('Appel du conducteur').first().json || {};
const lecturePiloteOk = (() => { try { return $('Comptes de test (lecture seule)').all().some(i => Array.isArray(i.json.conducteur_comptes)); } catch (e) { return false; } })();
const listeP1 = (() => { try { const r = $('Comptes de test (lecture seule)').all().map(i => i.json).find(x => Array.isArray(x.conducteur_comptes)); return r ? r.conducteur_comptes.map(x => String(x).toLowerCase()) : []; } catch (e) { return []; } })();
const comptesTest = (() => { try { const r = $('Comptes de test (lecture seule)').all().map(i => i.json).find(x => Array.isArray(x.comptes_test)); return r ? r.comptes_test.map(x => String(x).toLowerCase()) : []; } catch (e) { return []; } })();
const lectureComptesOk = (() => { try { return $('Comptes de test (lecture seule)').all().some(i => Array.isArray(i.json.comptes_test)); } catch (e) { return false; } })();
const sceauLu = (() => { try { const r = $('Sceller l\'identité (lecture seule)').all().map(i => i.json); const e = r.find(z => z.error); if (e) return { erreur: true }; const f = (r.find(z => 'fiche' in z) || {}).fiche; return { fiche: f || null }; } catch (e) { return { erreur: true }; } })();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const erreurs = [];
if (Number(a.v) !== 1) erreurs.push('v doit valoir 1');
const sessionId = String(a.session_id || '');
if (!/^[a-z0-9][a-z0-9_-]{2,99}$/i.test(sessionId)) erreurs.push('session_id invalide');
const message = String(a.message || '').trim();
if (!message) erreurs.push('message vide');
if (message.length > 3000) erreurs.push('message trop long');
const chaine = Array.isArray(a.chaine) ? a.chaine.map(String).slice(0, 4) : [];
const banc = chaine[0] === 'banc';
// C : contexte pilote ouvert pour l'orchestrateur (défense en profondeur ; n8n n'autorise de toute façon que les appelants de la liste)
const orch = chaine[0] === 'orchestrateur';
const recette = orch && chaine[1] === 'recette';
const contexte = banc ? 'banc' : orch ? 'pilote' : null;
if (!contexte) erreurs.push('appelant_inconnu');
// Identité DATA
const id = a.identite && typeof a.identite === 'object' ? a.identite : {};
let identite = { mode: 'aucune', data_autorisee: false, motif: 'aucune_identite', contexte };
const identiteOk = (id, mode, compte, joueur, fiche, contexte) => ({ mode, data_autorisee: true, motif: null, contexte, compte, session_fanzone: 'fz-' + compte, joueur_id: joueur,
  membre_eos: /^banc-[a-z0-9-]{1,40}$/.test(String(id.membre_eos || '')) ? String(id.membre_eos) : (contexte === 'pilote' ? 'pilote-' + compte.slice(0, 8) : 'banc-conducteur'), verifiee_par: String(id.verifiee_par || '').slice(0, 80),
  sceau: { joueur_id: String(fiche.joueur_id).toLowerCase(), est_moi: fiche.est_moi === true, source: '_nils_fiche_active_compte' } });
if (contexte === 'banc' && id.mode === 'compte_test') {
  const compte = String(id.compte || '').toLowerCase();
  const joueur = String(id.joueur_id || '').toLowerCase();
  const fiche = sceauLu.fiche;
  const motif = !UUID.test(compte) ? 'compte_invalide'
    : !lectureComptesOk ? 'comptes_test_illisibles'
    : !comptesTest.includes(compte) ? 'compte_hors_comptes_test'                       // A
    : !RECETTE_DONNEES_REELLES[compte] ? 'donnees_reelles_non_autorisees'               // B
    : String(id.session_fanzone || '').toLowerCase() !== 'fz-' + compte ? 'session_fanzone_incoherente'
    : !UUID.test(joueur) ? 'joueur_id_invalide'
    : sceauLu.erreur ? 'sceau_illisible'
    : !fiche || !fiche.joueur_id ? 'fiche_non_reliee'
    : String(fiche.joueur_id).toLowerCase() !== joueur ? 'fiche_active_differente'      // situations 1, 7
    : fiche.est_moi !== true ? 'fiche_active_autre_joueur'                              // fiche d'un joueur lié (enfant, proche) : données d'un autre joueur, non autorisées en recette ni en P1
    : null;
  identite = motif ? { mode: 'compte_test', data_autorisee: false, motif, contexte }
    : { mode: 'compte_test', data_autorisee: true, motif: null, contexte, compte, session_fanzone: 'fz-' + compte, joueur_id: joueur,
        membre_eos: /^banc-[a-z0-9-]{1,40}$/.test(String(id.membre_eos || '')) ? String(id.membre_eos) : 'banc-conducteur', verifiee_par: String(id.verifiee_par || '').slice(0, 80),
        sceau: { joueur_id: String(fiche.joueur_id).toLowerCase(), est_moi: fiche.est_moi === true, source: '_nils_fiche_active_compte' } };
}
// C : contexte pilote (orchestrateur). Autorisation = compte nommé dans la liste P1 (relue en base), jamais « tous », jamais déduite de comptes_test.
if (contexte === 'pilote' && id.mode === 'compte_pilote') {
  const compte = String(id.compte || '').toLowerCase();
  const joueur = String(id.joueur_id || '').toLowerCase();
  const fiche = sceauLu.fiche;
  const admisRecette = recette && !!RECETTE_DONNEES_REELLES[compte];
  const motif = !UUID.test(compte) ? 'compte_invalide'
    : !lecturePiloteOk ? 'liste_pilote_illisible'
    : listeP1.includes('tous') ? 'liste_pilote_generique_refusee'
    : !(listeP1.includes(compte) || admisRecette) ? 'compte_hors_liste_pilote'
    : String(id.session_fanzone || '').toLowerCase() !== 'fz-' + compte ? 'session_fanzone_incoherente'
    : !UUID.test(joueur) ? 'joueur_id_invalide'
    : sceauLu.erreur ? 'sceau_illisible'
    : !fiche || !fiche.joueur_id ? 'fiche_non_reliee'
    : String(fiche.joueur_id).toLowerCase() !== joueur ? 'fiche_active_differente'
    : fiche.est_moi !== true ? 'fiche_active_autre_joueur'
    : null;
  identite = motif ? { mode: 'compte_pilote', data_autorisee: false, motif, contexte }
    : identiteOk(id, 'compte_pilote', compte, joueur, fiche, contexte);
}
// État de session et historique : jamais ceux d'une autre fiche (situations 2 et 3)
const session0 = a.session && typeof a.session === 'object' && !Array.isArray(a.session) ? a.session : {};
const ficheTour = identite.data_autorisee ? identite.sceau.joueur_id : null;
const faFait = (Array.isArray(session0.faits) ? session0.faits : []).find(f => f && f.cle === 'fiche_active');
const ficheEtat = faFait ? String(faFait.valeur || '').toLowerCase() : null;
const etanche = [];
let session = session0, historiqueBrut = Array.isArray(a.historique) ? a.historique : [];
if (ficheEtat && ficheEtat !== ficheTour) {
  etanche.push(ficheTour ? 'etat_autre_fiche' : 'etat_sans_identite');
  session = {}; historiqueBrut = [];
} else {
  const garder = el => !(el && typeof el === 'object' && el.fiche !== undefined && String(el.fiche).toLowerCase() !== ficheTour);
  const nettoyer = el => { if (!el || typeof el !== 'object') return el; const { fiche, ...r } = el; return r; };
  const s2 = {};
  for (const [k, v] of Object.entries(session0)) {
    if (Array.isArray(v) && ['faits', 'preferences', 'decisions', 'questions', 'conseils'].includes(k)) {
      const avant = v.length;
      const g = v.filter(garder);
      if (g.length !== avant) etanche.push('element_autre_fiche:' + k);
      s2[k] = g.filter(el => !(k === 'faits' && el && el.cle === 'fiche_active')).map(nettoyer);
    } else s2[k] = v;
  }
  session = s2;
}
const histo = historiqueBrut.slice(-10).map(h => ({ quand: 'session', message: String(h.message || '').slice(0, 1500), reponse: String(h.reponse || '').slice(0, 3000), type_reponse: h.type_reponse || null, registre: h.registre || null, tour_id: h.tour_id ?? null, cadrage: false }));
const sim = banc && a.simulation && typeof a.simulation === 'object' ? a.simulation : {};
return [{ json: {
  valide: erreurs.length === 0, erreurs, t0,
  session_id: sessionId, tour_id: a.tour_id ?? null, jeton: a.jeton || null, version: a.version ?? null, client_msg_id: a.client_msg_id || null,
  message, session, historique: histo, identite, chaine: chaine.length ? chaine : ['orchestrateur'], banc, contexte,
  lecture: a.lecture && typeof a.lecture === 'object' ? a.lecture : null,
  simulation: sim,
  budget_ms: Math.min(Math.max(Number((a.budget || {}).ms) || 25000, 1), 45000),
  date_ref: /^\d{4}-\d{2}-\d{2}$/.test(String(a.date_ref || '')) ? a.date_ref : new Date().toISOString().slice(0, 10),
  comptes_test_lus: comptesTest.length, etancheite: etanche
} }];