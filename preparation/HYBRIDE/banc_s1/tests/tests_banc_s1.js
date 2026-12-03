// NILS — HYB-APPEL P1 : tests de développement HORS LIGNE du banc S1, sur des cas inventés par DEVOS et des réponses de modèle inventées. Aucune mesure, aucune recette.
// Chaîne : mesure/entree_cas → opérateur (budget) → nœuds du banc assemblé → nœuds du candidat S1 sous harnais → mesure/sortie_s1.
// N'écrit aucun fichier. Usage : node tests_banc_s1.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const BANC = path.join(__dirname, '..');
const S1 = path.join(BANC, '..', '..', '..', 'engine', 'conducteur', 'V04_2R_S1');
const G = require(path.join(BANC, 'src', 'garde_banc_s1.js'));
const OP = require(path.join(BANC, 'src', 'operateur_banc_s1.js'));
const A = require(path.join(BANC, 'build', 'assembler_banc.js'));
const H = require(path.join(S1, 'tests', 'harnais_multitours.js'));
const E = require(path.join(S1, 'mesure', 'entree_cas.js'));
const O = require(path.join(S1, 'mesure', 'sortie_s1.js'));
const D = require(path.join(S1, 'src', 'drapeaux.js'));
const OCTETS = fs.readFileSync(path.join(S1, 'candidat', 'workflow_conducteur_v0_4_2r_cand.json'));
const CAND = JSON.parse(OCTETS);
const W = A.construire();
const FORME = JSON.parse(fs.readFileSync(path.join(BANC, 'forme_appel.json'), 'utf8'));

const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const copie = v => JSON.parse(JSON.stringify(v));
const tests = [];
const t = (nom, f) => tests.push({ nom, f });

// ---- données inventées ----
const S = 'CTX_SENTINELLE_';
const GO = 'SYNTHETIQUE-HORS-LIGNE';
const DATE = '2026-12-01';
const TEMOIN = { redaction_v04: true, comprehension_v04: true };
const REGLAGE = { date_ref: DATE, go_ref: GO, motifs_id: ['syn-[0-9]{2,3}'], membre: { forme: 'sans_compte' } };
const faux = c => [8, 4, 4, 4, 12].map((n, i) => (i === 2 ? '4' + c.repeat(n - 1) : i === 3 ? '8' + c.repeat(n - 1) : c.repeat(n))).join('-');
const REGLAGE_COMPTE = Object.assign({}, REGLAGE, { membre: { forme: 'compte_test', membre_eos: 'banc-synthetique', compte: faux('1'), joueur_id: faux('2'), verifiee_par: 'test hors ligne' } });
const ECHANGE = { golfeur: S + 'g1 mes putts courts ne rentrent pas', nils: S + 'n1 de quel côté ?' };
const CAS = [
  { nom: 'sans contexte', cas: { id: 'syn-01', message: 'Bonjour, une question sur mes putts.' } },
  { nom: 'échanges', cas: { id: 'syn-02', message: 'Et maintenant ?', contexte: { echanges_precedents: [ECHANGE] } } },
  { nom: 'question en attente', cas: { id: 'syn-03', message: 'Plutôt à droite.', contexte: { echanges_precedents: [ECHANGE], question_en_attente: { texte: S + 'question', cle: 'eos_diagnostic', reponses: ['à droite', 'à gauche'], symptome: 'PUT-03', intention: 'sentrainer', secteur: 'putting' } } } },
  { nom: 'offre', cas: { id: 'syn-04', message: 'Oui, je veux bien.', contexte: { echanges_precedents: [ECHANGE], offre_exercice_en_attente: S + 'offre' } } },
  { nom: 'piste', cas: { id: 'syn-05', message: 'Je continue de rater à droite.', contexte: { echanges_precedents: [ECHANGE], piste_en_cours: S + 'piste' } } }
];
const RELEVE = { etabli: ['a'], ensemble: null, piste: { etat: 'aucune', texte: null, statut: null }, manque: null, eos: { utile: 'non', attente: null, motif: 'm' }, suite: 'repondre' };
const convertir = (cas, passe) => E.convertir(cas, { bras: 'R', passe: passe || 1, drapeaux: TEMOIN, date_ref: DATE });
const budget = etat => OP.budget(etat || OP.etatInitial(), { go_ref: GO, tarif: { entree: 1, sortie: 1, cache_lu: 1, cache_ecrit: 1 }, mesure_a: new Date(H.HORLOGE).toISOString() });
function requete(cas, passe, etat) {
  const en = convertir(cas, passe);
  return { campagne: G.CAMPAGNE, id: en.id, passe: en.passe, appel: Object.assign(copie(en.appel), { garde_budget: budget(etat) }) };
}

// ---- exécution des nœuds du banc assemblé (webhook, code, if, sous-workflow, réponse) ----
function jouerBanc(req, reglage, candidat) {
  const noeuds = Object.fromEntries(W.nodes.map(n => [n.name, n]));
  const sorties = {}, appels = [], trajet = [];
  const $ = nom => { if (!sorties[nom]) throw new Error('nœud non exécuté : ' + nom); return { first: () => ({ json: sorties[nom] }) }; };
  let nom = 'Webhook banc S1', entree = null;
  while (nom) {
    const n = noeuds[nom], type = n.type.split('.').pop();
    let s, branche = 0;
    if (type === 'webhook') s = { body: req === undefined ? undefined : copie(req), headers: {} };
    else if (nom === 'Réglage du banc' && reglage !== null) s = copie(reglage);
    else if (type === 'code') s = new Function('$', '$input', n.parameters.jsCode)($, { first: () => ({ json: entree }) })[0].json;
    else if (type === 'if') { s = entree; branche = new Function('$json', 'return (' + n.parameters.conditions.conditions[0].leftValue.replace(/^=\{\{|\}\}$/g, '') + ');')(entree) === true ? 0 : 1; }
    else if (type === 'executeWorkflow') { appels.push(copie(entree)); try { s = candidat(copie(entree)) || {}; } catch (e) { s = { error: { message: String(e.message) } }; } }
    else if (type === 'respondToWebhook') { trajet.push(nom); return { reponse: JSON.parse(new Function('$json', 'return (' + n.parameters.responseBody.replace(/^=\{\{|\}\}$/g, '') + ');')(entree)), appels, trajet }; }
    else throw new Error('type de nœud non prévu : ' + type);
    sorties[nom] = copie(s); entree = copie(s); trajet.push(nom);
    const l = ((W.connections[nom] || {}).main || [])[branche] || [];
    nom = l.length ? l[0].node : null;
  }
  throw new Error('fin sans réponse');
}
const competences = (en, phase) => ({ resultats: (en.appels || (en.appel ? [en.appel] : [])).map(a => ({ capacite: a.capacite, competence: a.competence, duree_ms: 1, complement: phase === 'complement', cc2: { statut: 'vide', manques: [] } })) });
const candidatHarnais = (args, journal) => appel => { const r = H.executer(CAND, appel, { modele: (q, n) => H.reponseModele(args, n), competences }); if (journal) journal.push(r); return r.sortie; };
const SORTIE_OK = { v: 1, statut: 'ok', delta: [], traces: { tokens: { in: 1, out: 1 } }, reponse_fanzone: { reponse: 'r' } };
const jamais = () => { throw new Error('le candidat ne devait pas être appelé'); };

// ---- BA-1 : refus du banc ----
t('BA-1 : chaque refus de 2.1 → code, aucun appel au candidat', () => {
  const base = () => requete(CAS[2].cas, 1);
  const cas = [];
  const m = (attendu, modif, reglage) => cas.push({ attendu, modif, reglage });
  m('requete_non_objet', () => [1]);
  m('cle_inconnue', q => { q.autre = 1; });
  m('cle_inconnue', q => { q.profil = 'x'; });
  for (const k of ['campagne', 'id', 'passe', 'appel']) m('champ_manquant', q => { delete q[k]; });
  m('campagne_differente', q => { q.campagne = 'CAMP-AUTRE'; });
  m('id_hors_motifs', q => { q.id = 'autre-01'; });
  m('id_hors_motifs', q => { q.id = 'syn-01x'; });
  m('id_hors_motifs', q => { q.id = 12; });
  for (const p of [0, 3, '1', 1.5]) m('passe_invalide', q => { q.passe = p; });
  m('appel_non_objet', q => { q.appel = 'x'; });
  m('provenance', q => { q.appel.chaine = ['orchestrateur']; });
  m('provenance', q => { delete q.appel.chaine; });
  m('drapeaux_differents', q => { q.appel.v04.drapeaux.releve_v04 = false; });
  m('drapeaux_differents', q => { delete q.appel.v04.drapeaux.releve_v04; });
  m('drapeaux_differents', q => { delete q.appel.v04.drapeaux.redaction_v04; });
  m('drapeaux_differents', q => { q.appel.v04.drapeaux.aiguillage_seul = true; });
  m('drapeaux_differents', q => { q.appel.v04.drapeaux.eos_ouvert = false; });
  m('drapeaux_differents', q => { q.appel.v04.qualification = {}; });
  m('drapeaux_differents', q => { q.appel.v04.v = 1; });
  m('drapeaux_differents', q => { delete q.appel.v04; });
  for (const k of ['memoire_e1', 'jeton', 'data']) m('champ_interdit', q => { q.appel[k] = true; });
  for (const k of ['memoire_e1', 'jeton', 'data', 'tour_id']) m('champ_interdit', q => { q[k] = 1; });
  for (const k of ['identite', 'compte', 'membre', 'membre_eos', 'compte_test']) { m('membre_pose_par_le_banc', q => { q.appel[k] = 'x'; }); m('membre_pose_par_le_banc', q => { q[k] = 'x'; }); }
  m('cle_inconnue', q => { q.appel.client_msg_id = 'x'; });
  m('cle_inconnue', q => { q.appel.budget = { ms: 1 }; });
  m('cle_inconnue', q => { q.appel.session.faits = []; });
  m('cle_inconnue', q => { q.appel.historique[0].fiche = 'x'; });
  m('cle_inconnue', q => { q.appel.session.questions[0].autre = 'x'; });
  m('cle_inconnue', q => { q.appel.session.questions[0].reponses[0].autre = 'x'; });
  m('cle_inconnue', q => { q.appel.garde_budget.autre = 1; });
  m('session_invalide', q => { q.appel.session = []; });
  m('historique_invalide', q => { q.appel.historique = {}; });
  m('version_appel', q => { q.appel.v = 2; });
  m('session_recue_incoherente', q => { q.passe = 2; });
  m('session_recue_incoherente', q => { q.appel.session_id = 'session-libre'; });
  m('tour_id_invalide', q => { q.appel.tour_id = 0; });
  m('moteur_invalide', q => { q.appel.moteur_cognitif = 'anthropic'; });
  m('date_ref_differente', q => { q.appel.date_ref = '2026-12-02'; });
  m('message_invalide', q => { q.appel.message = ' '; });
  m('budget_absent', q => { delete q.appel.garde_budget; });
  m('budget_go_ref', q => { q.appel.garde_budget.go_ref = 'autre'; });
  m('cout_inconnu', q => { delete q.appel.garde_budget.restant_usd; });
  m('cout_inconnu', q => { q.appel.garde_budget.tarif.sortie = 0; });
  m('cout_inconnu', q => { delete q.appel.garde_budget.mesure_a; });
  m('compteur_cout', q => { q.appel.garde_budget.enveloppe_usd = 4.500001; });
  m('compteur_cout', q => { q.appel.garde_budget.restant_usd = 4.000001; });
  m('compteur_cout', q => { q.appel.garde_budget.depense_passe_usd = 4; });
  for (const k of ['date_ref', 'go_ref', 'motifs_id']) m('reglage_incomplet', () => {}, Object.assign({}, REGLAGE, { [k]: undefined }));
  m('reglage_incomplet', () => {}, Object.assign({}, REGLAGE, { membre: { forme: 'autre' } }));
  m('membre_non_banc', () => {}, Object.assign({}, REGLAGE_COMPTE, { membre: Object.assign({}, REGLAGE_COMPTE.membre, { membre_eos: 'pilote-x' }) }));
  m('reglage_incomplet', () => {}, Object.assign({}, REGLAGE_COMPTE, { membre: Object.assign({}, REGLAGE_COMPTE.membre, { compte: 'A_REMPLACER' }) }));
  m('reglage_incomplet', () => {}, null);   // nœud de réglage tel que livré
  const codes = new Set();
  cas.forEach((c, i) => {
    let q = base(); const r = c.modif(q); if (r !== undefined) q = r;
    const x = jouerBanc(q, c.reglage === undefined ? REGLAGE : c.reglage, jamais);
    exige(x.reponse.ok === false && x.reponse.refus === c.attendu && x.appels.length === 0 && x.trajet.slice(-1)[0] === 'Répondre (refus)', 'refus n° ' + i + ' : attendu ' + c.attendu + ', obtenu ' + JSON.stringify(x.reponse).slice(0, 120));
    exige(!JSON.stringify(x.reponse).includes(S), 'valeur recopiée dans le refus ' + i);
    codes.add(c.attendu);
  });
  const x = jouerBanc(undefined, REGLAGE, jamais); exige(x.reponse.refus === 'requete_non_objet' && !x.appels.length, 'corps absent');
  return cas.length + 1 + ' refus, ' + codes.size + ' codes, 0 appel';
});

// ---- BA-2, BA-3 ----
t('BA-2 : l\'appel transmis ne diffère de celui reçu que par les champs posés (provenance, session, membre) ; contexte jamais dans « message »', () => {
  const vus = new Set();
  for (const reglage of [REGLAGE, REGLAGE_COMPTE]) for (const c of CAS) for (const passe of [1, 2]) {
    const q = requete(c.cas, passe); q.appel.chaine = ['banc', 'autre'];
    const avant = JSON.stringify(q);
    const x = jouerBanc(q, reglage, () => SORTIE_OK);
    exige(x.reponse.ok && x.appels.length === 1, c.nom + ' ' + JSON.stringify(x.reponse).slice(0, 150));
    const a = x.appels[0];
    for (const k of new Set(Object.keys(a).concat(Object.keys(q.appel)))) if (!egal(a[k], q.appel[k])) { exige(G.POSES_PAR_LE_BANC.includes(k), 'écart non listé : ' + k); vus.add(k); }
    exige(egal(a.chaine, ['banc', 's1']) && a.session_id === 's-banc-s1-' + c.cas.id + '-p' + passe, 'posés');
    exige(a.message === c.cas.message && !a.message.includes(S) && !JSON.stringify(a).includes(S + 'offre') && !JSON.stringify(a).includes(S + 'piste'), 'contexte');
    exige(reglage === REGLAGE ? a.identite === undefined : a.identite.membre_eos === 'banc-synthetique' && a.identite.mode === 'compte_test', 'membre');
    exige(JSON.stringify(q) === avant, 'requête mutée');
  }
  const p1 = requete(CAS[0].cas, 1).appel, p2 = requete(CAS[0].cas, 2).appel;
  exige(p1.date_ref === p2.date_ref && p1.session_id !== p2.session_id, 'horloge');
  return 'champs modifiés constatés : ' + [...vus].sort().join(', ');
});
t('BA-3 : releve_v04 à vrai sur tout appel émis ; un seul sous-workflow, identifiant en constante (emplacement), aucun autre nœud sortant', () => {
  for (const c of CAS) { const x = jouerBanc(requete(c.cas, 1), REGLAGE, () => SORTIE_OK); exige(x.appels.every(a => a.v04.drapeaux.releve_v04 === true) && egal(a_(x), G.DRAPEAUX_R), 'drapeaux'); }
  const sw = W.nodes.filter(n => n.type.endsWith('.executeWorkflow'));
  exige(sw.length === 1 && sw[0].parameters.workflowId.mode === 'id' && sw[0].parameters.workflowId.value === 'A_REMPLACER_PAR_ID_DU_CANDIDAT_S1_IMPORTE', 'cible');
  exige(W.nodes.every(n => !/httpRequest|toolWorkflow/.test(n.type)), 'sortant');
  return 'ok';
});
function a_(x) { return x.appels[0].v04.drapeaux; }

t('BA-6 : types de nœuds en liste fermée (ni écriture, ni base, ni mémoire, ni planification) ; aucune relance configurée ; inactif', () => {
  const admis = ['n8n-nodes-base.webhook', 'n8n-nodes-base.code', 'n8n-nodes-base.if', 'n8n-nodes-base.executeWorkflow', 'n8n-nodes-base.respondToWebhook'];
  exige(W.nodes.every(n => admis.includes(n.type)) && W.active === false && egal(W.pinData, {}), 'types');
  exige(!/retryOnFail|maxTries|waitBetweenTries|getWorkflowStaticData|scheduleTrigger|errorWorkflow/.test(JSON.stringify(W)), 'relance ou écriture');
  exige(W.nodes.every(n => n.id === undefined && n.webhookId === undefined) && W.id === undefined, 'identifiant de nœud');
  exige(W.nodes.find(n => n.type.endsWith('.webhook')).parameters.authentication === 'headerAuth', 'authentification');
  return W.nodes.length + ' nœuds';
});

t('assembleur : module embarqué dans deux nœuds sans bloc d\'export ; sortie stable ; candidat S1 inchangé', () => {
  const codes = W.nodes.filter(n => n.parameters.jsCode);
  codes.forEach(n => { new Function('$', '$input', n.parameters.jsCode); exige(!n.parameters.jsCode.includes('{{MODULE') && !n.parameters.jsCode.includes('module.exports'), n.name); });
  exige(A.empreinte(A.construire()) === A.empreinte(W), 'instable');
  const sha = crypto.createHash('sha256').update(OCTETS).digest('hex');
  exige(sha === '7e546dcd5e277070dc9474e5eb8f9157cb83692945814b9551ebd9ccee7bdfd9', 'candidat ' + sha);
  return 'empreinte assemblée ' + A.empreinte(W);
});

t('forme_appel.json : accordée à la garde, à la conversion et aux drapeaux du candidat', () => {
  exige(egal(FORME.appel_cles, G.CLES_APPEL) && egal(Object.keys(FORME.appel), G.CLES_APPEL) && egal(FORME.drapeaux_bras_R, G.DRAPEAUX_R) && egal(FORME.poses_par_le_banc, G.POSES_PAR_LE_BANC), 'banc');
  exige(egal(FORME.drapeaux_du_candidat.liste, D.DRAPEAUX) && egal(FORME.drapeaux_du_candidat.reserves_au_banc, D.BANC_SEUL) && egal(FORME.drapeaux_du_candidat.prerequis_de_releve_v04, D.PREREQUIS.releve_v04) && FORME.drapeaux_du_candidat.liste_version === D.VERSION_DRAPEAUX, 'drapeaux');
  exige(egal(Object.keys(FORME.appel.garde_budget), G.CLES_BUDGET), 'budget');
  for (const c of CAS) exige(egal(Object.keys(convertir(c.cas).appel), G.CLES_APPEL.filter(k => k !== 'garde_budget')), 'clés converties');
  return 'ok';
});

// ---- BA-4 : chaîne locale ----
t('BA-4 : chaîne locale complète, une ligne A.5 par cas inventé (sans contexte, échanges, question en attente, offre, piste), écarts listés', () => {
  let etat = OP.etatInitial();
  const detail = [];
  for (const c of CAS) {
    const en = convertir(c.cas), q = requete(c.cas, 1, etat), journal = [];
    const args = H.argumentsRepondre(Object.assign({ releve: RELEVE }, c.nom === 'question en attente' ? { delta: [{ op: 'repondre', question_id: 'q-1', valeur_json: '"à droite"' }] } : {}));
    etat = OP.emettre(etat, q);
    const x = jouerBanc(q, REGLAGE, candidatHarnais(args, journal));
    exige(x.reponse.ok && x.reponse.erreur === null && x.reponse.sortie.statut === 'ok' && egal(x.reponse.sortie, journal[0].sortie), c.nom + ' : ' + JSON.stringify(x.reponse).slice(0, 300));
    exige(x.reponse.sortie.session_id === 's-banc-s1-' + c.cas.id + '-p1' && x.reponse.cout_usd === 'non_mesure' && x.reponse.jetons !== 'non_mesure' && typeof x.reponse.duree_ms === 'number', 'réponse');
    const l = O.extraire({ entree: en, sortie: x.reponse.sortie, candidat: 'candidat-de-test', origine: 'hors_ligne' });
    exige(Array.isArray(l.releve) && l.releve[0].statut === 'rempli' && l.texte_servi.reponse && l.aiguillage && Array.isArray(l.selection.besoins) && l.nombre_appels.modele >= 1 && l.erreurs.execution === null && l.question !== 'non_mesure', c.nom + ' : ligne ' + JSON.stringify(l).slice(0, 300));
    exige(l.drapeaux.includes('releve_v04') && l.cout === 'non_mesure' && l.jetons === 'non_mesure' && l.latence === 'non_mesure', 'hors ligne');
    const attendu = { 'offre': 'offre_exercice_en_attente:sans_structure_d_accueil', 'piste': 'piste_en_cours:sans_structure_d_accueil', 'question en attente': 'question_en_attente:parcours_eos_sans_causes_ni_questions_posees' }[c.nom];
    exige(attendu ? l.ecarts_contexte.includes(attendu) : l.ecarts_contexte.length === 0, c.nom + ' : écarts ' + l.ecarts_contexte);
    if (c.nom === 'question en attente') {
      const r = l.question.reponses_appariees;
      exige(l.question.en_attente_avant.join() === 'q-1' && r.length >= 1 && r.every(z => z.question_id === 'q-1'), 'appariement ' + JSON.stringify(l.question));
      const seul = jouerBanc(requete(c.cas, 1), REGLAGE, candidatHarnais(H.argumentsRepondre({ releve: RELEVE }), []));
      const sans = O.extraire({ entree: en, sortie: seul.reponse.sortie, candidat: 'c', origine: 'hors_ligne' }).question.reponses_appariees;
      detail.push('appariement : ' + r.length + ' entrée(s) avec opération du modèle, ' + sans.length + ' sans');
    }
    if (c.cas.contexte) exige(journal[0].requetes[0].corps.includes(S + 'g1') && !journal[0].requetes[0].corps.includes(S + 'offre') && !journal[0].requetes[0].corps.includes(S + 'piste'), 'contexte au modèle');
    etat = OP.inscrire(etat, q, { reponse: x.reponse, cout_usd: 0 }).etat;
    detail.push(c.nom + ' : modèle ' + l.nombre_appels.modele + ', compétences ' + l.nombre_appels.competences + ', écarts [' + l.ecarts_contexte.join(' ') + ']');
  }
  exige(etat.tours_emis === 5 && !etat.arret, 'état');
  return detail.join(' | ');
});
t('BA-4 : membre de forme compte_test posé, hors comptes de test (bouchon vide) : le candidat n\'autorise aucune donnée', () => {
  const journal = [];
  const x = jouerBanc(requete(CAS[0].cas, 1), REGLAGE_COMPTE, candidatHarnais(H.argumentsRepondre({ releve: RELEVE }), journal));
  const lu = journal[0].passages["Lire l'appel"][0][0].identite;
  exige(x.reponse.sortie.statut === 'ok' && lu.data_autorisee === false, JSON.stringify(lu));
  return 'motif du candidat : ' + lu.motif;
});

// ---- 2.3 : erreurs, arrêts, compteur ----
t('2.3 : échec du candidat → un seul appel, aucune relance, ligne avec erreur ; message d\'erreur non recopié', () => {
  const x = jouerBanc(requete(CAS[0].cas, 1), REGLAGE, () => { throw new Error('panne hote-a-ne-pas-recopier'); });
  exige(x.appels.length === 1 && x.reponse.ok && x.reponse.erreur === 'execution_candidat' && x.reponse.sortie === null && !JSON.stringify(x.reponse).includes('hote-a'), JSON.stringify(x.reponse));
  const v = jouerBanc(requete(CAS[0].cas, 1), REGLAGE, () => null);
  exige(v.appels.length === 1 && v.reponse.erreur === 'reponse_illisible', 'illisible');
  const l = O.extraire({ entree: convertir(CAS[0].cas), sortie: x.reponse.sortie, candidat: 'c', origine: 'reelle', erreur: x.reponse.erreur });
  exige(l.erreurs.execution === 'execution_candidat' && l.releve === 'non_mesure', 'ligne');
  return 'ok';
});
t('2.3 : garde budgétaire du candidat (lecture périmée) → « garde_budget_refus », aucune requête au modèle, arrêt', () => {
  const q = requete(CAS[0].cas, 1); q.appel.garde_budget.mesure_a = new Date(H.HORLOGE - 20 * 60000).toISOString();
  const x = jouerBanc(q, REGLAGE, candidatHarnais(H.argumentsRepondre({}), []));
  exige(x.reponse.erreur === 'garde_budget_refus' && x.appels.length === 1, JSON.stringify(x.reponse).slice(0, 200));
  const i = OP.inscrire(OP.emettre(OP.etatInitial(), q), q, { reponse: x.reponse, cout_usd: 0 });
  exige(i.issue === 'refus' && i.etat.arret === 'garde_budget_refus', 'arrêt');
  return 'ok';
});
const q_ = (n, passe) => requete({ id: 'syn-' + String(n).padStart(2, '0'), message: 'm' }, passe || 1);
const rep = (o) => Object.assign({ ok: true, erreur: null, sortie: SORTIE_OK }, o || {});
const envoi = (etat, q, res) => OP.inscrire(OP.emettre(etat, q), q, res);
t('compteur : couple (id, passe) déjà joué refusé ; passe 2 admise ; 130 tours ; coût cumulé 4,00 USD ; campagne différente', () => {
  let e = envoi(OP.etatInitial(), q_(1), { reponse: rep(), cout_usd: 0.01 }).etat;
  exige(OP.autoriser(e, q_(1)).refus === 'couple_deja_joue' && OP.autoriser(e, q_(1, 2)).ok, 'couple');
  exige(OP.autoriser(e, Object.assign(q_(2), { campagne: 'x' })).refus === 'campagne_differente', 'campagne');
  const plein = Object.assign(copie(e), { tours_emis: 129 });
  exige(OP.autoriser(plein, q_(2)).ok && OP.autoriser(OP.emettre(plein, q_(2)), q_(3)).refus === 'compteur_tours', 'tours');
  exige(OP.autoriser(Object.assign(copie(e), { cout_usd: 4 }), q_(2)).refus === 'compteur_cout', 'coût');
  const f = envoi(e, q_(2), { reponse: rep(), cout_usd: 3.99 }).etat;
  exige(f.arret === 'plafond_cout' && OP.autoriser(f, q_(3)).refus === 'campagne_arretee', 'plafond');
  exige(OP.budget(e, { go_ref: GO, tarif: {}, mesure_a: 'x' }).restant_usd === 3.99, 'restant');
  let lance = false; try { OP.budget(f, { go_ref: GO, tarif: {}, mesure_a: 'x' }); } catch (x) { lance = true; } exige(lance, 'budget épuisé');
  return 'ok';
});
// ---- 6.2 : dépense v1.1 (arrêt 4,00, enveloppe 4,50), valeurs inventées ----
const aCumul = c => Object.assign(OP.etatInitial(), { cout_usd: c });
const demande = { go_ref: GO, tarif: { entree: 1, sortie: 1, cache_lu: 1, cache_ecrit: 1 }, mesure_a: 'x' };
t('V11-1 : ARRET_USD = 4 et ENVELOPPE_USD = 4.5, définis une fois dans la garde ; ancienne constante disparue', () => {
  exige(G.ARRET_USD === 4 && G.ENVELOPPE_USD === 4.5, 'valeurs');
  const ancienne = ['PLAFOND', 'USD'].join('_');
  const garde = fs.readFileSync(path.join(BANC, 'src', 'garde_banc_s1.js'), 'utf8'), op = fs.readFileSync(path.join(BANC, 'src', 'operateur_banc_s1.js'), 'utf8');
  exige(G[ancienne] === undefined && !garde.includes(ancienne) && !op.includes(ancienne) && !JSON.stringify(W).includes(ancienne), 'ancienne constante');
  for (const n of ['ARRET_USD', 'ENVELOPPE_USD']) exige(garde.split('const ' + n + ' ').length === 2 && !op.includes('const ' + n) && op.includes('G.' + n), 'définition ' + n);
  return 'ok';
});
t('V11-2 : autoriser admis à 0, 3, 3,5 et 3,999999 ; compteur_cout à 4, 4,000001, 4,2 et 4,5', () => {
  for (const c of [0, 3, 3.5, 3.999999]) exige(OP.autoriser(aCumul(c), q_(1)).ok === true, 'admis ' + c);
  for (const c of [4, 4.000001, 4.2, 4.5]) { const a = OP.autoriser(aCumul(c), q_(1)); exige(!a.ok && a.refus === 'compteur_cout', 'refus ' + c); }
  return 'ok';
});
t('V11-3 : inscrire arrête à 4 et au-delà, pas à 3,999999 ; aucun envoi ensuite, même après levée d\'un arrêt prioritaire', async () => {
  for (const [c, arret] of [[3.999999, null], [4, 'plafond_cout'], [4.2, 'plafond_cout']]) {
    exige(envoi(OP.etatInitial(), q_(1), { reponse: rep(), cout_usd: c }).etat.arret === arret, 'arrêt à ' + c);
    const vus = [];
    const r = await OP.conduire(OP.etatInitial(), [q_(1), q_(2), q_(3)], async q => { vus.push(q.id); return { reponse: rep(), cout_usd: vus.length === 1 ? c : 0 }; });
    exige(vus.length === (arret ? 1 : 3) && r.etat.arret === arret, 'conduire à ' + c + ' : ' + vus.join());
  }
  const ko = c => ({ reponse: rep({ erreur: 'execution_candidat', sortie: null }), cout_usd: c });
  let e = envoi(envoi(OP.etatInitial(), q_(1), ko(0)).etat, q_(2), ko(4)).etat;
  exige(e.arret === 'deux_erreurs_consecutives' && e.cout_usd === 4, 'priorité');
  e = OP.qualifierEchec(OP.qualifierEchec(e, q_(1), 'panne_de_notre_fait'), q_(2), 'panne_de_notre_fait');
  exige(e.arret === null, 'levée');
  for (const q of [q_(1), q_(2), q_(3)]) exige(OP.autoriser(e, q).refus === 'compteur_cout', 'autoriser après levée');
  let envois = 0;
  const r = await OP.conduire(e, [q_(1), q_(3)], async () => { envois++; return { reponse: rep(), cout_usd: 0 }; });
  exige(envois === 0 && r.lignes.length === 1 && r.lignes[0].erreur === 'compteur_cout', 'conduire après levée');
  return 'ok';
});
t('V11-4 : budget à 0, 3,5 et 3,999999 ; exception à 4 et au-delà', () => {
  for (const [c, restant] of [[0, 4], [3.5, 0.5], [3.999999, 0.000001]]) {
    const g = OP.budget(aCumul(c), demande);
    exige(g.enveloppe_usd === 4.5 && g.restant_usd === restant && g.plafond_passe_usd === restant && g.depense_passe_usd === 0, c + ' : ' + JSON.stringify(g));
  }
  for (const c of [4, 4.000001, 4.2, 4.5, 5]) { let lance = false; try { OP.budget(aCumul(c), demande); } catch (x) { lance = true; } exige(lance, 'exception à ' + c); }
  return 'ok';
});
t('V11-5 : garde du banc, bornes d\'enveloppe, de restant, de plafond et de dépense de passe ; aucun appel après refus', () => {
  const avec = (env, restant, plafond, depense) => { const q = q_(1); Object.assign(q.appel.garde_budget, { enveloppe_usd: env, restant_usd: restant, plafond_passe_usd: plafond, depense_passe_usd: depense }); return q; };
  const admis = jouerBanc(avec(4.5, 4, 4, 0), REGLAGE, () => SORTIE_OK);
  exige(admis.reponse.ok === true && admis.appels.length === 1 && admis.appels[0].garde_budget.enveloppe_usd === 4.5 && admis.appels[0].garde_budget.restant_usd === 4, 'admis');
  const refus = [[4.500001, 4, 4, 0], [4.5, 4.000001, 4, 0], [4.5, 4.5, 4, 0], [2, 3, 2, 0], [4.5, 3, 3.5, 0], [4.5, 4, 4, 4], [4.5, 0, 0, 0]];
  for (const v of refus) { const x = jouerBanc(avec(...v), REGLAGE, jamais); exige(x.reponse.ok === false && x.reponse.refus === 'compteur_cout' && x.appels.length === 0, v.join(' ; ') + ' : ' + JSON.stringify(x.reponse)); }
  return '1 admis, ' + refus.length + ' refus compteur_cout, 0 appel après refus';
});
t('V11-6 : chaîne locale, garde budgétaire du candidat : budget à cumul 0 admis ; conduite à 3,5 et 3,999999 rapportée (admis, ou refus menant à l\'arrêt)', () => {
  const detail = [];
  // Deux tarifs INVENTÉS (USD par million de jetons) : la conduite près du seuil dépend du tarif.
  for (const [nom, tarif] of [['tarif 1/1', { entree: 1, sortie: 1, cache_lu: 1, cache_ecrit: 1 }], ['tarif 20/100', { entree: 20, sortie: 100, cache_lu: 20, cache_ecrit: 20 }]]) {
    for (const cumul of [0, 3.5, 3.999999]) {
      const vues = {};                                          // conduite → nombre de cas, avec un motif en exemple
      const voir = (conduite, exemple) => { (vues[conduite] = vues[conduite] || { n: 0, exemple }).n++; };
      for (const c of CAS) {
        const etat = aCumul(cumul), en = convertir(c.cas);
        const g = OP.budget(etat, { go_ref: GO, tarif, mesure_a: new Date(H.HORLOGE).toISOString() });
        const q = { campagne: G.CAMPAGNE, id: en.id, passe: en.passe, appel: Object.assign(copie(en.appel), { garde_budget: g }) };
        const journal = []; let motif = null;
        const candidat = candidatHarnais(H.argumentsRepondre({ releve: RELEVE }), journal);
        const x = jouerBanc(q, REGLAGE, appel => { try { return candidat(appel); } catch (e) { motif = String(e.message); throw e; } });
        exige(x.reponse.ok === true && x.appels.length === 1, nom + ' ' + cumul + ' ' + c.nom + ' : ' + JSON.stringify(x.reponse).slice(0, 200));
        const i = envoi(etat, q, { reponse: x.reponse, cout_usd: 0 });
        if (x.reponse.erreur === null) {
          exige(x.reponse.sortie.statut === 'ok' && journal[0].requetes.length >= 1 && i.issue === 'reussi', 'admis incomplet ' + c.nom);
          voir('admis', '');
        } else {
          exige(cumul !== 0, nom + ' : REFUS À CUMUL 0 (arrêt de mission) ' + motif);
          exige(x.reponse.erreur === 'garde_budget_refus' && /GARDE_BUDGET/.test(motif) && i.issue === 'refus' && i.etat.arret === 'garde_budget_refus' && OP.autoriser(i.etat, q_(99)).refus === 'campagne_arretee', 'refus sans arrêt : ' + motif);
          voir('refus puis arrêt', motif.replace(/^GARDE_BUDGET : /, '').slice(0, 170));
        }
      }
      detail.push(nom + ', cumul ' + cumul + ' : ' + Object.entries(vues).map(([k, v]) => k + ' ×' + v.n + (v.exemple ? ' (ex. ' + v.exemple + ')' : '')).join(' / '));
    }
  }
  return detail.join(' | ');
});
t('2.3 : refus du banc compté à part (ni tour ni coût, pas d\'arrêt)', () => {
  const i = envoi(OP.etatInitial(), q_(1), { reponse: { ok: false, refus: 'id_hors_motifs' } });
  exige(i.issue === 'refus_banc' && i.etat.tours_emis === 0 && !i.etat.arret && i.etat.refus_banc.length === 1, JSON.stringify(i));
  return 'ok';
});
t('2.3 : deux erreurs consécutives → arrêt ; reprise seulement après échec technique nommé ; une réussite remet la série à zéro', () => {
  const ko = { reponse: rep({ erreur: 'execution_candidat', sortie: null }), cout_usd: 0 };
  let e = envoi(OP.etatInitial(), q_(1), ko).etat;
  exige(!e.arret && OP.autoriser(e, q_(1)).refus === 'couple_deja_joue', 'pas de relance');
  e = envoi(envoi(e, q_(2), { reponse: rep(), cout_usd: 0 }).etat, q_(3), ko).etat;
  exige(!e.arret, 'série remise à zéro');
  e = envoi(e, q_(4), { reponse: null, cout_usd: 0 }).etat;
  exige(e.arret === 'deux_erreurs_consecutives' && OP.autoriser(e, q_(5)).refus === 'campagne_arretee', 'arrêt');
  let lance = false; try { OP.qualifierEchec(e, q_(3), ''); } catch (x) { lance = true; } exige(lance, 'nom obligatoire');
  e = OP.qualifierEchec(e, q_(3), 'panne_de_notre_fait');
  exige(e.arret === 'deux_erreurs_consecutives', 'un seul nommé');
  e = OP.qualifierEchec(e, q_(4), 'panne_de_notre_fait');
  exige(!e.arret && OP.autoriser(e, q_(3)).ok && OP.autoriser(e, q_(1)).refus === 'couple_deja_joue' && e.tours_emis === 4, 'reprise');
  const s = envoi(OP.etatInitial(), q_(1), { reponse: rep({ sortie: Object.assign({}, SORTIE_OK, { statut: 'echec' }) }), cout_usd: 0 });
  exige(s.issue === 'echec' && s.erreur === 'candidat_statut_echec', 'statut échec');
  return 'ok';
});
t('2.3 : refus d\'outil, de fournisseur, de garde, d\'instance ou du candidat → arrêt, jamais rejoué ni requalifié', () => {
  const sources = OP.NATURES_REFUS.map(n => ({ reponse: null, cout_usd: 0, refus_externe: n }))
    .concat(['refus', 'appel_invalide'].map(s => ({ reponse: rep({ sortie: Object.assign({}, SORTIE_OK, { statut: s }) }), cout_usd: 0 })));
  for (const res of sources) {
    const i = envoi(OP.etatInitial(), q_(1), res);
    exige(i.issue === 'refus' && i.etat.arret && OP.autoriser(i.etat, q_(2)).refus === 'campagne_arretee', JSON.stringify(i));
    let lance = false; try { OP.qualifierEchec(i.etat, q_(1), 'panne_de_notre_fait'); } catch (x) { lance = true; } exige(lance, 'requalification d\'un refus');
  }
  return sources.length + ' natures';
});
t('2.3 : coût inconnu → arrêt ; relevé absent ou illisible, appariement non mesuré → résultat valide, non rejoué', () => {
  for (const c of [undefined, 'non_mesure', -1, NaN]) exige(envoi(OP.etatInitial(), q_(1), { reponse: rep(), cout_usd: c }).etat.arret === 'cout_inconnu', 'coût ' + c);
  const journal = [];
  for (const [i, args] of [H.argumentsRepondre({}), H.argumentsRepondre({ releve: 'illisible' })].entries()) {
    const q = requete(CAS[i].cas, 1), x = jouerBanc(q, REGLAGE, candidatHarnais(args, journal));
    const l = O.extraire({ entree: convertir(CAS[i].cas), sortie: x.reponse.sortie, candidat: 'c', origine: 'hors_ligne' });
    exige(l.releve[0].statut === (i ? 'illisible' : 'absent'), JSON.stringify(l.releve));
    const r = envoi(OP.etatInitial(), q, { reponse: x.reponse, cout_usd: 0 });
    exige(r.issue === 'reussi' && !r.etat.arret && OP.autoriser(r.etat, q).refus === 'couple_deja_joue' && x.appels.length === 1, 'non rejoué');
  }
  const s = envoi(OP.etatInitial(), q_(1), { reponse: rep({ sortie: { v: 1, statut: 'ok' } }), cout_usd: 0 });
  exige(s.issue === 'reussi', 'sans delta');
  return 'ok';
});
t('conduite : une requête = un envoi ; aucun envoi après un arrêt ; exception d\'envoi → échec à coût inconnu → arrêt', async () => {
  const vus = [];
  const a = await OP.conduire(OP.etatInitial(), [q_(1), q_(1), q_(2), q_(3), q_(4)], async q => { vus.push(q.id); return q.id === 'syn-02' ? { reponse: null, cout_usd: 0, refus_externe: 'fournisseur' } : { reponse: rep(), cout_usd: 0 }; });
  exige(vus.join() === 'syn-01,syn-02' && a.lignes.map(l => l.issue).join() === 'reussi,non_emis,refus', vus.join() + ' ' + a.lignes.map(l => l.issue).join());
  let n = 0;
  const b = await OP.conduire(OP.etatInitial(), [q_(1), q_(2)], async () => { n++; throw new Error('x'); });
  exige(n === 1 && b.etat.arret === 'cout_inconnu', 'exception');
  return 'ok';
});
t('retour arrière : ordre fermé, restauration du conducteur jamais avant le retrait du banc', () => {
  const E_ = OP.ETAPES_RETOUR;
  exige(OP.verifierRetour(E_).complet && OP.verifierRetour(E_.slice(0, 3)).suivante === 'aucune_execution_en_cours', 'ordre');
  exige(!OP.verifierRetour(['sauvegarde_faite', 'conducteur_restaure']).conforme && !OP.verifierRetour(['banc_depublie']).conforme && !OP.verifierRetour(E_.concat('autre')).conforme, 'désordre admis');
  return E_.join(' > ');
});
t('BA-5 : fichiers du banc sans adresse, UUID, ni identifiant repris du candidat', () => {
  const fichiers = ['src/garde_banc_s1.js', 'src/operateur_banc_s1.js', 'build/assembler_banc.js', 'gabarit/workflow_banc_s1.gabarit.json', 'forme_appel.json', 'LISEZMOI_BANC_S1.md', 'tests/tests_banc_s1.js'];
  const ids = new Set();
  for (const n of CAND.nodes) { for (const c of Object.values(n.credentials || {})) if (c.id) ids.add(c.id); const w = n.parameters && n.parameters.workflowId; if (w && w.value) ids.add(w.value); }
  exige(ids.size >= 3, 'identifiants du candidat non lus');
  for (const f of fichiers) {
    const s = fs.readFileSync(path.join(BANC, f), 'utf8');
    exige(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(s), f + ' : UUID');
    exige(!/https?:\/\//i.test(s) && !/\b(sk-[A-Za-z0-9]{16,}|eyJ[A-Za-z0-9_-]{20,})/.test(s), f + ' : adresse ou clé');
    for (const i of ids) exige(!s.includes(i), f + ' : identifiant du candidat');
  }
  return fichiers.length + ' fichiers, ' + ids.size + ' identifiants du candidat recherchés';
});

(async () => {
  const res = [];
  for (const x of tests) { try { res.push({ nom: x.nom, ok: true, detail: await x.f() }); } catch (e) { res.push({ nom: x.nom, ok: false, detail: String(e && e.message || e).slice(0, 500) }); } }
  const ok = res.filter(r => r.ok).length;
  console.log(['NILS HYB-APPEL P1 — tests hors ligne du banc S1 (DEVOS) — ' + ok + '/' + res.length + ' OK', ''].concat(res.map(r => (r.ok ? '[OK] ' : '[KO] ') + r.nom + '  — ' + r.detail)).join('\n'));
  process.exit(ok === res.length ? 0 : 1);
})();
