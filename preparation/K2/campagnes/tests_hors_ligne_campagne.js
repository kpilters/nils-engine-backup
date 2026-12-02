// NILS S2-CAMPAGNES — contrôles hors ligne de l'appelant de campagne et des scripts (campagne.ps1, dialoguer.ps1). Aucun réseau hors boucle locale : un faux webhook local (127.0.0.1) rejoue le code des nœuds livrés avec un faux conducteur et un faux registre.
// Aucun appel n8n, Supabase ou LLM. Usage : node tests_hors_ligne_campagne.js  (Node de référence ; PowerShell 5.1 pour les scripts)
// Corrigé S2-CAMPAGNES-CORR : enveloppes par agent (D-082), coût en quatre catégories sans forfait, B1, B3, N2, N3, C2 à C6, E3 à E5, E7, marquage CONT, refus de -InclurePrerequis.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), crypto = require('crypto');
const { spawn } = require('child_process');
const D = __dirname, DEPOT = path.join(D, '..', '..', '..'), OUTILS = path.join(DEPOT, 'outils');
const codes = JSON.parse(fs.readFileSync(path.join(D, 'codes_noeuds_campagne.json'), 'utf8'));
const wf = JSON.parse(fs.readFileSync(path.join(D, 'workflow_appelant_campagne.json'), 'utf8'));
let ok = 0, ko = 0;
const attendu = (nom, cond, detail) => { if (cond) ok++; else ko++; console.log((cond ? 'OK     ' : 'ECHEC  ') + nom + (detail && !cond ? ' | ' + detail : '')); };
const proche = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;

// ---- harnais de nœuds de code
function run(nom, input, nodes) {
  const mk = v => { const a = Array.isArray(v) ? v : [v]; return { first: () => ({ json: a[0] }), all: () => a.map(j => ({ json: j })) }; };
  return new Function('$input', '$', codes[nom])(mk(input), n => { if (!(n in nodes)) throw new Error('nœud inconnu ' + n); return mk(nodes[n]); });
}
const NP = 'Paramètres (à renseigner par Kris)', NG = 'Garde campagne', NPR = "Préparer l'appel", NW = 'Webhook campagne';
const CAMP_ENV = { 'CAMP-TEST-01': 'ENV-TEST', 'CAMP-TEST-PLAF': 'ENV-PLAF', 'CAMP-TEST-VERS': 'ENV-TEST', 'CAMP-TEST-B3': 'ENV-TEST', 'CAMP-TEST-B3C': 'ENV-TEST', 'CAMP-TEST-EMB': 'ENV-TEST', 'CAMP-TEST-LOCK': 'ENV-TEST', 'CAMP-TEST-ID': 'ENV-TEST',
  'CAMP-DIALOGUE-KRIS': 'ENV-KRIS', 'CAMP-TEST-DLG2': 'ENV-KRIS', 'CAMP-TEST-DLG3': 'ENV-KRIS',
  // OUT-1 : prévisionnel (ENV-PREV), alerte à 80 % (ENV-ALERT, ENV-ALERTD), échéance, verrou par enveloppe, E7 en script
  'CAMP-TEST-PREV': 'ENV-PREV', 'CAMP-TEST-ALERT': 'ENV-ALERT', 'CAMP-TEST-ALERTD': 'ENV-ALERTD', 'CAMP-TEST-ALERT2': 'ENV-ALERT2', 'CAMP-TEST-ECH': 'ENV-TEST', 'CAMP-TEST-ECHD': 'ENV-KRIS', 'CAMP-TEST-ENV2': 'ENV-TEST', 'CAMP-TEST-LLMZ': 'ENV-TEST', 'CAMP-TEST-LENT': 'ENV-TEST', 'CAMP-TEST-DLGK': 'ENV-KRIS',
  // APP-2 : v0.4.2 / profil eval, réponses vides ou non-objet, interruption, latence par palier (enveloppe propre : le cumul du registre partagé des autres tests ne les touche pas)
  'CAMP-TEST-A2E': 'ENV-APP2', 'CAMP-TEST-A2V': 'ENV-APP2', 'CAMP-TEST-A2R': 'ENV-APP2', 'CAMP-TEST-A2D': 'ENV-APP2', 'CAMP-TEST-A2K': 'ENV-APP2', 'CAMP-TEST-A2X': 'ENV-APP2', 'CAMP-TEST-A2Q': 'ENV-APP2', 'CAMP-TEST-A2N': 'ENV-APP2',
  'CAMP-EVAL-01': 'ENV-QUALYS', 'CAMP-QR-02': 'ENV-QUALYS' }; // CAMP-EVAL-01 livrée : jouée (un scénario, une passe) sur le faux conducteur v0.4.2 avec le profil eval
// Échéance du canal (E1 à E4) : valeur modifiable par les tests ; 24 h par défaut (dans la fenêtre de 7 jours).
const JOUR = 24 * 3600 * 1000;
const PARAMS_TEST = { conducteur_id: 'cAnDiDaTfAkE0001', table_registre_id: 'tAbReGiStReTest01', enveloppes_usd: { 'ENV-TEST': 5, 'ENV-PLAF': 0.035, 'ENV-KRIS': 10, 'ENV-PREV': 0.525, 'ENV-ALERT': 0.1, 'ENV-ALERT2': 0.1, 'ENV-ALERTD': 0.05, 'ENV-APP2': 50, 'ENV-QUALYS': 15 }, campagne_enveloppe: CAMP_ENV,
  campagnes_ouvertes: Object.keys(CAMP_ENV), ouvert_jusqu_au: new Date(Date.now() + JOUR).toISOString(), fenetre_requete_usd: 5, bornes_jetons: { entree: 40000, sortie: 4000 }, tarif_embedding_usd_par_million: 0.1 };
// Enveloppes dont le test isole un autre contrôle que le prévisionnel : bornes de jetons minimales (prévisionnel ~ 0) pour que le contrôle testé (plafond dur, alerte) soit seul en jeu.
const BORNES_PAR_ENV = { 'ENV-PLAF': { entree: 1, sortie: 1 }, 'ENV-ALERT': { entree: 1, sortie: 1 }, 'ENV-ALERT2': { entree: 1, sortie: 1 }, 'ENV-ALERTD': { entree: 1, sortie: 1 } };
const TARIF = { motif: 'gpt-6.2-sol', entree: '2.00', sortie: '10.00', cache_lecture: '0.10', cache_ecriture: '2.50', depuis: '2026-03-01' };
const TARIF_H = { motif: 'claude-haiku-4', entree: '1.00', sortie: '5.00', cache_lecture: '0.10', cache_ecriture: '1.25', depuis: '2026-01-01' };
const BORNE = (40000 * 2 + 4000 * 10) / 1e6; // 0,12 USD : borne d'une étape au tarif de référence (bornes de Paramètres)
const corps = (o) => Object.assign({ campagne: 'CAMP-TEST-01', enveloppe: 'ENV-TEST', go_ref: 'GO_CAMP_test1', profil: 'demo', session_id: 'sess-test-01', tour_id: 1, message: 'Bonjour', session: {}, historique: [] }, o || {});
const garde = (b, p) => run('Garde campagne', [{}], { [NW]: { body: b }, [NP]: Object.assign({}, PARAMS_TEST, p || {}) })[0].json;

// ---- Structure
const txt = fs.readFileSync(path.join(D, 'workflow_appelant_campagne.json'), 'utf8');
attendu('14 nœuds, inactif, hors MCP, un seul déclencheur : le webhook', wf.nodes.length === 14 && wf.active === false && wf.settings.availableInMCP === false && wf.nodes.filter(n => /Trigger$|webhook$/.test(n.type) && !/respond/i.test(n.type)).length === 1);
// ATTENDU MODIFIE, impose par D-113 (N8N-C6b) : l'ancien attendu B1 (SEC-NE-19) exigeait succes none, erreur none, executions manuelles non enregistrees ; D-113 exige la journalisation des executions (all, all, true).
attendu('D-113 : journalisation des exécutions exigée (succès all, erreur all, exécutions manuelles enregistrées) ; remplace B1', wf.settings.saveDataSuccessExecution === 'all' && wf.settings.saveDataErrorExecution === 'all' && wf.settings.saveManualExecutions === true);
const wh = wf.nodes.find(n => n.type === 'n8n-nodes-base.webhook');
attendu('webhook POST, authentification par en-tête (jeton comparé par n8n), réponse par nœud', wh.parameters.httpMethod === 'POST' && wh.parameters.authentication === 'headerAuth' && wh.parameters.responseMode === 'responseNode' && wh.credentials.httpHeaderAuth.name === 'NILS Campagne - jeton');
attendu('chemin du webhook à remplacer (aucun chemin devinable livré)', /^A_REMPLACER/.test(wh.parameters.path));
attendu('credentials par nom seul', wf.nodes.filter(n => n.credentials).every(n => Object.values(n.credentials).every(c => c.name && !('id' in c))));
attendu('aucun identifiant du gel, de P2-a, de credential ni jeton dans le JSON (hors la garde, qui interdit le gel)', !/crSYXfMwpLb9zhEN|7WP50lh2hvfuxOkn|s1ba4ai3F5zZY1Fc|RnVmtAcnLn3TDf0f|Bearer |sk-[A-Za-z0-9]{10}/.test(JSON.stringify(wf.nodes.filter(n => n.name !== 'Garde campagne'))));
const pg = wf.nodes.filter(n => n.type === 'n8n-nodes-base.postgres');
attendu('un seul nœud Postgres, lecture (select), toute la table des tarifs : aucun filtre de modèle, ordre motif puis depuis décroissant', pg.length === 1 && /^select /i.test(pg[0].parameters.query) && !/where|insert|update|delete/i.test(pg[0].parameters.query) && /order by motif, depuis desc/.test(pg[0].parameters.query) && /depuis from supervision\.ia_tarifs/.test(pg[0].parameters.query), pg[0].parameters.query);
attendu("conducteur et table lus dans Paramètres (jamais dans la requête)", /Paramètres.*conducteur_id/.test(wf.nodes.find(n => n.type === 'n8n-nodes-base.executeWorkflow').parameters.workflowId.value) && wf.nodes.filter(n => n.type === 'n8n-nodes-base.dataTable').every(n => /Paramètres.*table_registre_id/.test(n.parameters.dataTableId.value)));
const cx = wf.connections;
attendu('graphe : refus de garde et plafond atteint répondent sans appeler le conducteur', cx['Garde ok ?'].main[1][0].node === 'Répondre (refus)' && cx['Appel autorisé ?'].main[1][0].node === 'Répondre (refus)' && cx['Appel autorisé ?'].main[0][0].node === 'Entrée du conducteur' && cx['Inscrire registre'].main[0][0].node === 'Répondre (tour)');
const livre = new Function(codes[NP])()[0].json;
attendu('paramètres livrés : identifiants à remplacer, aucune campagne ouverte, tarif embedding vide, enveloppes DEVOS 10 / QUALYS 15 / BENCH 15 / KRIS 10, fenêtre 5',
  /^A_REMPLACER/.test(livre.conducteur_id) && /^A_REMPLACER/.test(livre.table_registre_id) && livre.campagnes_ouvertes.length === 0 && livre.tarif_embedding_usd_par_million === null
  && livre.enveloppes_usd['ENV-DEVOS'] === 10 && livre.enveloppes_usd['ENV-QUALYS'] === 15 && livre.enveloppes_usd['ENV-BENCH'] === 15 && livre.enveloppes_usd['ENV-KRIS'] === 10 && livre.fenetre_requete_usd === 5);
attendu('paramètres livrés : campagnes rattachées à leur enveloppe (INT-01 DEVOS, EVAL-01 QUALYS, DIALOGUE-KRIS KRIS) ; bornes de jetons 40000 / 4000 ; plus aucun forfait ni plafond par campagne',
  livre.campagne_enveloppe['CAMP-INT-01'] === 'ENV-DEVOS' && livre.campagne_enveloppe['CAMP-EVAL-01'] === 'ENV-QUALYS' && livre.campagne_enveloppe['CAMP-DIALOGUE-KRIS'] === 'ENV-KRIS' && livre.bornes_jetons.entree === 40000 && livre.bornes_jetons.sortie === 4000
  && !('forfait_competence_llm_usd' in livre) && !('plafonds_campagne_usd' in livre));
attendu('garde : paramètres livrés refusés (installation_incomplete)', run('Garde campagne', [{}], { [NW]: { body: corps() }, [NP]: livre })[0].json.reponse.refus === 'installation_incomplete');

// ---- Échéance du canal (SEC-NE-20 E1 à E3)
attendu('E1 : ouvert_jusqu_au livré à null, commenté (ISO 8601 avec décalage horaire, 7 jours au plus)', livre.ouvert_jusqu_au === null && /ouvert_jusqu_au: null/.test(codes[NP]) && /ISO 8601/.test(codes[NP]) && /7 jours/.test(codes[NP]) && Object.keys(livre).includes('ouvert_jusqu_au'));
const dans = ms => new Date(Date.now() + ms).toISOString();
const gech = (v, b) => garde(b === undefined ? corps() : b, { ouvert_jusqu_au: v });
const ech = (nom, v, code, b) => { const r = gech(v, b); attendu('E3 ' + nom, r.ok === false && r.reponse.refus === code, JSON.stringify(r.reponse)); };
ech('(a) valeur livrée (null) = canal_sans_echeance', livre.ouvert_jusqu_au, 'canal_sans_echeance');
ech('(a bis) valeur absente (undefined) = canal_sans_echeance', undefined, 'canal_sans_echeance');
ech('(b) date sans décalage horaire = canal_sans_echeance', '2099-01-01T10:00:00', 'canal_sans_echeance');
ech('(b bis) date illisible = canal_sans_echeance', 'demain', 'canal_sans_echeance');
ech('(b ter) date seule (sans heure ni décalage) = canal_sans_echeance', '2099-01-01', 'canal_sans_echeance');
ech('(b quater) horodatage numérique (Date.now()) = canal_sans_echeance', Date.now() + JOUR, 'canal_sans_echeance');
ech('(b quinquies) chaîne vide = canal_sans_echeance', '', 'canal_sans_echeance');
ech('(b sexies) décalage mal formé (+0100) = canal_sans_echeance', '2099-01-01T10:00:00+0100', 'canal_sans_echeance');
ech('(c) date passée = canal_expire', '2020-01-01T00:00:00Z', 'canal_expire');
ech('(c bis) échéance égale à maintenant (>=) = canal_expire', new Date(Date.now()).toISOString(), 'canal_expire');
ech('(d) maintenant + 8 jours = echeance_trop_lointaine', dans(8 * JOUR), 'echeance_trop_lointaine');
const avecDecalage = (ms, minutes) => { const t = new Date(Date.now() + ms + minutes * 60000); const s = t.toISOString().slice(0, 19); const a = Math.abs(minutes); return s + (minutes < 0 ? '-' : '+') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0'); };
ech('(d bis) + 8 jours écrit avec décalage +02:00 = echeance_trop_lointaine', avecDecalage(8 * JOUR, 120), 'echeance_trop_lointaine');
const e1h = gech(dans(3600 * 1000));
attendu('E3 (e) maintenant + 1 heure, campagne ouverte = ok:true', e1h.ok === true && e1h.appel.campagne === 'CAMP-TEST-01', JSON.stringify(e1h));
const eOff = gech(avecDecalage(3600 * 1000, 120));
attendu('E3 (e bis) maintenant + 1 heure écrit avec décalage +02:00 = ok:true (le décalage est pris en compte)', eOff.ok === true);
ech('(f) date passée ET corps invalide (null) = canal_expire : le contrôle précède le corps', '2020-01-01T00:00:00Z', 'canal_expire', null);
ech('(f bis) date passée ET champ non admis = canal_expire (et non champ_non_admis)', '2020-01-01T00:00:00Z', 'canal_expire', corps({ drapeaux: { x: 1 } }));
ech('(f ter) date passée ET campagne non ouverte = canal_expire', '2020-01-01T00:00:00Z', 'canal_expire', corps({ campagne: 'CAMP-AUTRE' }));
ech('(f quater) échéance absente ET corps invalide = canal_sans_echeance (avant corps_invalide)', null, 'canal_sans_echeance', null);
const verifG = run('Garde campagne', [{}], { [NW]: { body: corps() }, [NP]: Object.assign({}, PARAMS_TEST, { ouvert_jusqu_au: '2020-01-01T00:00:00Z' }) })[0].json;
attendu('E3 (g) refus d\'échéance : la garde n\'a lu que « Webhook campagne » et « Paramètres » (le harnais lève une erreur pour tout autre nœud) ; la branche de refus du graphe ne mène qu\'à « Répondre (refus) » : ni registre, ni conducteur', verifG.ok === false && verifG.reponse.refus === 'canal_expire' && cx['Garde ok ?'].main[1].length === 1 && cx['Garde ok ?'].main[1][0].node === 'Répondre (refus)' && !/Lire registre|Conducteur|Inscrire/.test(codes[NG]));
attendu('E3 (h) borne exacte : maintenant + 7 jours - 1 minute = acceptée', gech(dans(7 * JOUR - 60000)).ok === true);
ech('(h bis) maintenant + 7 jours + 1 minute = echeance_trop_lointaine', dans(7 * JOUR + 60000), 'echeance_trop_lointaine');
attendu('E2 : la garde ne lève jamais d\'erreur sur une échéance incohérente (objet, tableau, booléen) : réponse {ok:false, refus}', [{}, [], true, 0, NaN].every(v => { try { return gech(v).reponse.refus === 'canal_sans_echeance'; } catch (x) { return false; } }));
attendu('E2 : les contrôles d\'installation précèdent l\'échéance (installation_incomplete prime sur canal_expire)', garde(corps(), { ouvert_jusqu_au: '2020-01-01T00:00:00Z', conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE' }).reponse.refus === 'installation_incomplete');
attendu('E6 : aucune référence à « headers » (en-têtes) ajoutée dans les nœuds de code ni dans le JSON de l\'appelant (le jeton n\'est lu que par n8n)', !/headers/i.test(JSON.stringify(codes)) && !/headers/i.test(txt));

// ---- Garde
const refus = (nom, b, code, p) => { const r = garde(b, p); attendu('garde : ' + nom, r.ok === false && r.reponse.refus === code, JSON.stringify(r.reponse)); };
const bon = garde(corps({ profil: 'demo_selection' }));
attendu('garde : requête conforme, drapeaux du profil demo_selection (controle_contexte, selection_v04), enveloppe de la campagne', bon.ok === true && JSON.stringify(Object.keys(bon.appel.drapeaux).sort()) === '["controle_contexte","selection_v04"]' && bon.appel.enveloppe === 'ENV-TEST');
attendu('garde : profil eteint = aucun drapeau ; demo = controle_contexte seul', Object.keys(garde(corps({ profil: 'eteint' })).appel.drapeaux).length === 0 && JSON.stringify(garde(corps()).appel.drapeaux) === '{"controle_contexte":true}');
refus('campagne non ouverte', corps(), 'campagne_non_ouverte', { campagnes_ouvertes: [] });
refus('campagne sans enveloppe (absente de la table)', corps({ campagne: 'CAMP-AUTRE' }), 'campagne_sans_enveloppe');
refus('enveloppe incohérente avec celle de la campagne', corps({ enveloppe: 'ENV-KRIS' }), 'enveloppe_incoherente');
refus('enveloppe absente de la requête', corps({ enveloppe: undefined }), 'enveloppe_incoherente');
refus('enveloppe sans plafond (absente de enveloppes_usd)', corps({ enveloppe: 'ENV-X' }), 'enveloppe_sans_plafond', { campagne_enveloppe: { 'CAMP-TEST-01': 'ENV-X' } });
refus('enveloppe au plafond nul', corps(), 'enveloppe_sans_plafond', { enveloppes_usd: { 'ENV-TEST': 0 } });
refus('go_ref de P2-a ou démonstration refusé', corps({ go_ref: 'GO_P2A_x1' }), 'go_ref_invalide');
refus('profil inconnu', corps({ profil: 'banc' }), 'profil_inconnu');
for (const k of ['drapeaux', 'v04', 'conducteur_id', 'garde_budget', 'compte', 'identite', 'memoire_e1', 'contexte_c5', 'chaine', 'table_registre_id']) refus('champ non admis : ' + k, corps({ [k]: 'x' }), 'champ_non_admis');
refus('tour_id hors plage', corps({ tour_id: 0 }), 'tour_id_invalide');
refus('message vide', corps({ message: '   ' }), 'message_invalide');
refus('message trop long', corps({ message: 'x'.repeat(2001) }), 'message_invalide');
refus('session invalide', corps({ session: [] }), 'session_invalide');
refus('historique invalide', corps({ historique: {} }), 'historique_invalide');
refus('conducteur gelé interdit', corps(), 'installation_incomplete', { conducteur_id: 'crSYXfMwpLb9zhEN' });
attendu('garde : ne lève jamais d\'erreur sur un corps absent', garde(null).reponse.refus === 'corps_invalide');

// ---- Préparer
const prep = (b, reg, tar, p) => run(NPR, tar || [TARIF], { [NP]: Object.assign({}, PARAMS_TEST, p || {}), [NG]: garde(b), 'Lire registre': reg || [{}] })[0].json;
const p1 = prep(corps());
attendu('préparer : garde budgétaire du conducteur (enveloppe 5, fenêtre 5, plafond de passe = restant, dépense 0, tarif lu, embedding paramétré)', p1.ok && p1.entree.garde_budget.enveloppe_usd === 5 && p1.entree.garde_budget.restant_usd === 5 && p1.entree.garde_budget.plafond_passe_usd === 5 && p1.entree.garde_budget.depense_passe_usd === 0 && p1.entree.garde_budget.tarif.entree === 2 && p1.entree.garde_budget.tarif.cache_ecrit === 2.5 && p1.entree.garde_budget.tarif_embedding_usd_par_million === 0.1);
attendu("préparer : champs d'appel du conducteur (v04.v 2, chaîne banc, sans identité ni mémoire, C5 en ombre)", p1.entree.v04.v === 2 && p1.entree.chaine[0] === 'banc' && !('memoire_e1' in p1.entree) && p1.entree.c5_ombre === true && p1.entree.jeton === null && p1.entree.message === 'Bonjour' && /^\d{4}-\d{2}-\d{2}$/.test(p1.entree.date_ref));
attendu('préparer : méta (enveloppe, bornes de jetons, plafond de l\'enveloppe) transmises à Mesurer', p1.meta.enveloppe === 'ENV-TEST' && p1.meta.bornes.entree === 40000 && p1.meta.bornes.sortie === 4000 && p1.meta.plafond === 5);
const reg = (c, n, env, usd) => Array.from({ length: n }, () => ({ evenement: 'tour', campagne: c, enveloppe: env || 'ENV-TEST', cout_usd: usd == null ? 0.5 : usd }));
const p2 = prep(corps(), reg('CAMP-TEST-01', 2).concat(reg('CAMP-AUTRE', 50, 'ENV-AUTRE')));
attendu('préparer : cumul de la seule enveloppe (1,0 USD ; les lignes d\'une autre enveloppe sont ignorées) ; plafond 5 ; la fenêtre reste 4 (restant)', p2.ok && p2.meta.cumul_avant === 1 && p2.entree.garde_budget.restant_usd === 4 && p2.meta.plafond === 5);
const p2b = prep(corps(), reg('CAMP-TEST-01', 1).concat(reg('CAMP-TEST-VERS', 3)));
attendu('préparer : le cumul porte sur toutes les campagnes de l\'enveloppe (1 + 3 lignes de 0,5 = 2,0)', p2b.ok && p2b.meta.cumul_avant === 2 && p2b.entree.garde_budget.restant_usd === 3);
const p3 = prep(corps(), reg('CAMP-TEST-01', 9));
attendu('préparer : plafond d\'enveloppe approché (4,5 sur 5 → fenêtre 0,5), puis refus plafond_enveloppe_atteint à 5', p3.ok && p3.entree.garde_budget.restant_usd === 0.5 && prep(corps(), reg('CAMP-TEST-01', 10)).reponse.refus === 'plafond_enveloppe_atteint');
attendu('préparer : tarif illisible = aucun appel (aucune ligne gpt-6.2-sol exploitable)', prep(corps(), null, [{ motif: 'autre' }]).reponse.refus === 'tarif_illisible' && prep(corps(), null, [TARIF_H]).reponse.refus === 'tarif_illisible');
const pm = prep(corps(), null, [Object.assign({}, TARIF, { depuis: '2026-01-01', entree: '1.00' }), TARIF, TARIF_H, { motif: 'ligne-cassee', entree: 'x' }]);
attendu('préparer : table des tarifs multi-lignes : une entrée par modèle, la plus récente (depuis) gagne, ligne illisible ignorée', pm.ok && pm.entree.garde_budget.tarif.entree === 2 && Object.keys(pm.meta.tarifs).sort().join() === 'claude-haiku-4,gpt-6.2-sol' && pm.meta.tarifs['claude-haiku-4'].sortie === 5);
attendu('préparer : tarif embedding absent = null (la garde du conducteur refuse un embedding indirect)', prep(corps(), null, null, { tarif_embedding_usd_par_million: null }).entree.garde_budget.tarif_embedding_usd_par_million === null);
attendu('préparer : bornes absentes ou invalides = valeurs par défaut 40000 / 4000', prep(corps(), null, null, { bornes_jetons: { entree: -1 } }).meta.bornes.entree === 40000 && prep(corps(), null, null, { bornes_jetons: null }).meta.bornes.sortie === 4000);
attendu('entrée du conducteur : objet d\'appel seul', JSON.stringify(run('Entrée du conducteur', [{}], { [NPR]: p1 })[0].json) === JSON.stringify(p1.entree));

// ---- Coût prévisionnel avant chaque appel (D-085 b) : cumul de l'enveloppe + estimation prudente du tour à venir <= plafond, sinon refus sans coût
const PREV = 3 * BORNE; // 3 étapes payantes au plus (maximum inscrit par Mesurer pour un tour), bornes 40 000 / 4 000, tarif de référence : 0,36 USD
attendu('prévisionnel : le tour à venir est estimé à 3 étapes x bornes de jetons (40 000 entrée, 4 000 sortie) x tarif de la table = 0,36 USD, rendu dans la méta ; jamais zéro, jamais un forfait', proche(p1.meta.previsionnel, 0.36) && proche(PREV, 0.36));
const pv1 = prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.65));
attendu('prévisionnel : cumul 4,65 + 0,36 > plafond 5 (alors que le plafond n\'est pas atteint) = refus cout_previsionnel_depasse, aucune entrée de conducteur construite, estimation et cumul rendus', pv1.ok === false && pv1.reponse.refus === 'cout_previsionnel_depasse' && !('entree' in pv1) && proche(pv1.reponse.campagne_registre.cout_previsionnel_usd, 0.36) && proche(pv1.reponse.campagne_registre.cumul_usd, 4.65) && pv1.reponse.campagne_registre.plafond_usd === 5, JSON.stringify(pv1));
attendu('prévisionnel : code distinct de plafond_enveloppe_atteint ; le refus ne porte aucun coût (ni bloc cout, ni ligne de registre)', pv1.reponse.refus !== 'plafond_enveloppe_atteint' && !('cout' in pv1.reponse) && !('ligne' in pv1));
const pv2 = prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.6));
attendu('prévisionnel : cumul 4,6 + 0,36 <= 5 = appel autorisé ; la fenêtre du conducteur reste restant = 0,4', pv2.ok === true && proche(pv2.entree.garde_budget.restant_usd, 0.4));
attendu('prévisionnel : toutes les campagnes de l\'enveloppe comptent (4,0 sur CAMP-TEST-01 + 0,7 sur CAMP-TEST-VERS = 4,7 -> refus) ; les lignes d\'une autre enveloppe ne comptent pas', prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.0).concat(reg('CAMP-TEST-VERS', 1, 'ENV-TEST', 0.7))).reponse.refus === 'cout_previsionnel_depasse' && prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.0).concat(reg('CAMP-X', 1, 'ENV-KRIS', 9))).ok === true);
const pv3 = prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.9), null, { bornes_jetons: { entree: 10000, sortie: 1000 } });
attendu('prévisionnel : suit les bornes de jetons de Paramètres (10 000 / 1 000 -> 0,09 USD ; cumul 4,9 + 0,09 <= 5 = autorisé)', pv3.ok === true && proche(pv3.meta.previsionnel, 0.09));
attendu('prévisionnel : suit le tarif de la table (entrée 4 USD / million au lieu de 2 : 3 x (40 000 x 4 + 4 000 x 10) / 1e6 = 0,6)', proche(prep(corps(), null, [Object.assign({}, TARIF, { entree: '4.00' })]).meta.previsionnel, 0.6));
attendu('prévisionnel : tarif manquant ou illisible = refus tarif_illisible (aucun forfait de remplacement, aucun contournement), même avec un cumul nul', prep(corps(), null, [TARIF_H]).reponse.refus === 'tarif_illisible' && prep(corps(), null, [Object.assign({}, TARIF, { sortie: '0' })]).reponse.refus === 'tarif_illisible' && prep(corps(), null, [Object.assign({}, TARIF, { cache_ecriture: '0' })]).reponse.refus === 'tarif_illisible' && prep(corps(), null, []).reponse.refus === 'tarif_illisible');
attendu('prévisionnel : le plafond atteint garde son code propre (cumul >= plafond = plafond_enveloppe_atteint, avant le prévisionnel)', prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 5)).reponse.refus === 'plafond_enveloppe_atteint' && prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 6)).reponse.refus === 'plafond_enveloppe_atteint');

// ---- Alerte à 80 % de l'enveloppe (D-085 a), calculée côté recette sur le cumul de l'enveloppe (toutes campagnes), non bloquante
// (définie ici, exécutée après la section « Mesurer » dont elle réutilise sortieCond et ligneKeys)
const testsAlerte = () => {
const mesReg = (o, lignes, b) => run('Mesurer', [o], { [NPR]: prep(b || corps(), lignes), [NG]: garde(b || corps()) })[0].json;
const a0 = mesReg(sortieCond(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 3.9));
attendu('alerte : cumul après tour 3,91 sur 5 (78,2 %) = aucune alerte (alerte_enveloppe null)', a0.reponse.ok === true && a0.reponse.alerte_enveloppe === null);
const a1 = mesReg(sortieCond(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 3.99));
attendu('alerte : cumul après tour 4,00 sur 5 (exactement 80 %) = alerte, avec enveloppe, cumul, plafond, pourcentage, seuil', a1.reponse.alerte_enveloppe && a1.reponse.alerte_enveloppe.enveloppe === 'ENV-TEST' && proche(a1.reponse.alerte_enveloppe.cumul_usd, 4) && a1.reponse.alerte_enveloppe.plafond_usd === 5 && a1.reponse.alerte_enveloppe.pourcentage === 80 && a1.reponse.alerte_enveloppe.seuil_pct === 80 && proche(a1.reponse.alerte_enveloppe.seuil_usd, 4), JSON.stringify(a1.reponse.alerte_enveloppe));
const a2 = mesReg(sortieCond(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 2.0).concat(reg('CAMP-TEST-VERS', 1, 'ENV-TEST', 1.995)).concat(reg('CAMP-X', 3, 'ENV-KRIS', 9)));
attendu('alerte : calculée sur le cumul de l\'enveloppe, toutes campagnes confondues (2,0 + 1,995 + 0,01 = 4,005 ; les 27 USD d\'une autre enveloppe sont ignorés)', a2.reponse.alerte_enveloppe && proche(a2.reponse.alerte_enveloppe.cumul_usd, 4.005) && a2.reponse.alerte_enveloppe.pourcentage === 80.1);
attendu('alerte : non bloquante : le tour est rendu normalement (ok, texte, coût, session) avec l\'alerte ; la ligne de registre reste sans champ d\'alerte', a1.reponse.ok === true && a1.reponse.texte === 'Voici un exercice.' && proche(a1.reponse.cout.total_usd, 0.01) && Object.keys(a1.ligne).sort().join() === ligneKeys.join());
attendu('alerte : un tour en erreur compte aussi dans le cumul de l\'alerte (3,7 + 0,24 = 3,94 : non ; 3,8 + 0,24 = 4,04 : oui)', mesReg({ error: { message: 'GARDE_BUDGET : x' } }, reg('CAMP-TEST-01', 1, 'ENV-TEST', 3.7)).reponse.alerte_enveloppe === null && mesReg({ error: { message: 'GARDE_BUDGET : x' } }, reg('CAMP-TEST-01', 1, 'ENV-TEST', 3.8)).reponse.alerte_enveloppe !== null);
const al3 = prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.7));
attendu('alerte : renvoyée aussi dans un refus (prévisionnel à 94 %) et au plafond atteint (100 %)', al3.reponse.alerte_enveloppe && al3.reponse.alerte_enveloppe.pourcentage === 94 && prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 5)).reponse.alerte_enveloppe.pourcentage === 100);
attendu('alerte : absente d\'une préparation autorisée sous 80 % (rien à signaler) et la campagne continue (ok:true) entre 80 % et le plafond', prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 3.0)).ok === true && prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.2)).ok === true && prep(corps(), reg('CAMP-TEST-01', 1, 'ENV-TEST', 4.2)).ok === true);
attendu('alerte : la sortie du refus d\'échéance n\'en porte pas (refus avant tout calcul d\'enveloppe)', !('alerte_enveloppe' in gech('2020-01-01T00:00:00Z').reponse));
};

// ---- Mesurer
const sortieCond = (extra) => Object.assign({ statut: 'ok', reponse_fanzone: { reponse: 'Voici un exercice.', type: 'texte', choix: [], chiffres_utilises: [{ k: 1 }] }, delta: [{ op: 'preference', cle: 'habitudes_entrainement', valeur: 'mardi' }],
  journal: { methode: 'redaction', duree_ms: 2000, motifs: ['m1'], plan: { capacites: ['eos.consulter'] }, bloquants: [], lecture: { versions: { conducteur: 'nils.conducteur@0.3.2-mem' }, redaction_ms: 1500, domaine: 'exercice' },
    appels: [{ type: 'etape', etape: 'redaction', mesure: true, jetons: { entree: 3000, sortie: 400 } }, { type: 'competence', capacite: 'eos', competence: 'eos.consulter', statut: 'ok', duree_ms: 40, appels_llm: 0, haiku_in: 0, haiku_out: 0 }] }, // forme réelle du conducteur 715e4388 (QUAL-S2b E3, E7) : haiku_in / haiku_out toujours présents à 0, aucun champ « parametres » dans journal.appels
  traces: { v04: { version: 'nils.conducteur@0.4.1-cand', drapeaux: { actifs: ['controle_contexte'], erreurs: [] }, aiguillage: { intention: 'exercice', contexte_requis: ['calendrier'], competences: [] } }, memoire: { lignes_lues: 0 }, registre: 'reg1',
    besoins: [{ capacite: 'eos.consulter', justification: 'exercice demande' }], refuses: [{ capacite: 'data', motif: 'refus actif' }], controle_conducteur: { ok: true } } }, extra || {});
const mesx = (o, tar, p, b) => run('Mesurer', [o], { [NPR]: prep(b || corps(), null, tar, p), [NG]: garde(b || corps()) })[0].json;
const mes = o => mesx(o);
const m1 = mes(sortieCond());
attendu('mesurer : sorties par tour (texte, traces.v04, besoins, mémoire, chiffres, compétences, latence, coût, session, delta)', m1.reponse.ok && m1.reponse.texte === 'Voici un exercice.' && m1.reponse.traces_v04.version === 'nils.conducteur@0.4.1-cand' && m1.reponse.memoire.lignes_lues === 0 && m1.reponse.chiffres_utilises.length === 1 && m1.reponse.competences.length === 1 && m1.reponse.latence_ms.conducteur === 2000 && m1.reponse.latence_ms.redaction === 1500 && m1.reponse.delta.length === 1 && m1.reponse.enveloppe === 'ENV-TEST');
attendu('E3 : journal du plan lu dans journal.plan, aiguillage et contexte requis, besoins (capacité, justification) recopiés séparément', m1.reponse.journal_plan.capacites[0] === 'eos.consulter' && m1.reponse.aiguillage.intention === 'exercice' && m1.reponse.contexte_requis[0] === 'calendrier' && m1.reponse.besoins[0].justification === 'exercice demande');
// QUAL-S2b E3 : le conducteur 715e4388 ne porte pas les paramètres dans journal.appels. L'attendu d'origine (paramètres lus sur une entrée qui les portait) est CONSERVE tel quel dans la variante ci-dessous (lecture défensive, utile quand ENG-08 les rendra) ; l'attendu sur la forme réelle est ajouté.
attendu('E3 (forme réelle du conducteur) : entrée de compétence sans champ de paramètres = parametres null, rien d\'inventé, aucune erreur', m1.reponse.competences[0].parametres === null && m1.reponse.competences.length === 1);
const sP = sortieCond(); sP.journal.appels[1].parametres = { date_carte: '2026-11-01' };
attendu('E3 (variante défensive, attendu d\'origine) : si une entrée de compétence porte des paramètres, ils sont conservés', /date_carte/.test(mes(sP).reponse.competences[0].parametres) && /2026-11-01/.test(mes(sP).reponse.competences[0].parametres));
attendu('E5 : refusés, bloquants, contrôle du conducteur, lecture (domaine, versions) recopiés', m1.reponse.refuses[0].motif === 'refus actif' && Array.isArray(m1.reponse.bloquants) && m1.reponse.controle_conducteur.ok === true && m1.reponse.lecture.domaine === 'exercice' && 'complement' in m1.reponse);
attendu('mesurer : type de tour (une compétence)', m1.reponse.type_tour === 'une_competence');
const c1 = m1.reponse.cout;
attendu('coût : quatre catégories, étape mesurée (3000 x 2 + 400 x 10 = 0,01 USD) : mesuré 0,01, calculé 0, estimé 0, inconnu 0, total 0,01', proche(c1.mesure_usd, 0.01) && c1.calcule_usd === 0 && c1.estime_usd === 0 && c1.inconnu_n === 0 && proche(c1.total_usd, 0.01) && c1.mesure_complete === true && proche(m1.ligne.cout_usd, 0.01) && !('conducteur_usd' in c1) && !('competences_estime_usd' in c1));
attendu('mesurer : session après fusion T3 (préférence posée), historique enrichi, session avant inchangée', m1.reponse.session_apres.preferences.length === 1 && m1.reponse.session_apres.preferences[0].cle === 'habitudes_entrainement' && m1.reponse.historique_entree.tour_id === 1 && m1.reponse.historique_entree.reponse === 'Voici un exercice.');
const ligneKeys = ['campagne', 'cout_calcule_usd', 'cout_estime_usd', 'cout_inconnu_n', 'cout_mesure_usd', 'cout_usd', 'enveloppe', 'evenement', 'go_ref', 'horodatage', 'session_id', 'statut', 'tour_id'];
attendu('mesurer : la ligne de registre (enveloppe, coût par catégorie) ne contient ni texte ni session', !/exercice|preferences|Bonjour/.test(JSON.stringify(m1.ligne)) && Object.keys(m1.ligne).sort().join() === ligneKeys.join() && m1.ligne.enveloppe === 'ENV-TEST' && m1.ligne.cout_mesure_usd === c1.mesure_usd);
const insCols = Object.keys(wf.nodes.find(n => n.name === 'Inscrire registre').parameters.columns.value).sort().join();
attendu('registre : les colonnes inscrites par le workflow sont exactement celles de la ligne produite par Mesurer', insCols === ligneKeys.join(), insCols);

const llm = sortieCond(); llm.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 2 });
const m2 = mes(llm);
attendu('coût estimé (jamais de forfait) : 2 appels modèle de compétence sans jetons ni modèle = 2 x borne de l\'étape au tarif le plus cher (0,24), anomalies', proche(m2.reponse.cout.estime_usd, 2 * BORNE) && m2.reponse.cout.appels_llm_competences === 2 && proche(m2.reponse.cout.total_usd, 0.01 + 2 * BORNE) && m2.reponse.anomalies.includes('cout_competence_estime') && m2.reponse.anomalies.includes('tarif_competence_absent') && m2.reponse.type_tour === 'plusieurs_competences');
// QUAL-S2b E7 : forme réelle du conducteur = haiku_in / haiku_out au PREMIER niveau de l'entrée (pas sous « trace »), toujours présents (0 par défaut). L'attendu d'origine (sous « trace ») est conservé dans la variante hkT.
const hk = sortieCond(); hk.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', modele: 'claude-haiku-4-5', appels_llm: 1, haiku_in: 1000, haiku_out: 500 });
const m3 = mesx(hk, [TARIF, TARIF_H]);
attendu('E7 (forme réelle) : jetons rendus par la compétence (haiku_in / haiku_out au premier niveau) x tarif du modèle de la table = calculé (1000 x 1 + 500 x 5 = 0,0035)', proche(m3.reponse.cout.calcule_usd, 0.0035) && m3.reponse.cout.estime_usd === 0 && m3.reponse.cout.inconnu_n === 0 && !m3.reponse.anomalies.includes('tarif_competence_absent') && m3.reponse.cout.appels_llm_competences === 1);
const hkT = sortieCond(); hkT.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', modele: 'claude-haiku-4-5', trace: { haiku_in: 1000, haiku_out: 500 } });
const m3T = mesx(hkT, [TARIF, TARIF_H]);
attendu('E7 (variante tolérée, attendu d\'origine) : haiku_in / haiku_out sous « trace » = calculé (0,0035)', proche(m3T.reponse.cout.calcule_usd, 0.0035) && m3T.reponse.cout.estime_usd === 0 && !m3T.reponse.anomalies.includes('tarif_competence_absent') && m3T.reponse.cout.appels_llm_competences === 1);
// E7 : appel modèle déclaré, jetons non rendus = haiku_* à 0 (forme réelle) : INCONNU, jamais 0 « calculé » (D-082), donc B3 (arrêt côté script)
const z1 = sortieCond(); z1.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 2, haiku_in: 0, haiku_out: 0 });
const mz1 = mes(z1);
attendu('E7 : appels_llm 2 avec haiku_in / haiku_out à 0 (forme réelle) = coût INCONNU (inconnu_n 1, aucun montant inventé : total inchangé 0,01), anomalies cout_competence_inconnu et cout_inconnu, mesure incomplète', mz1.reponse.cout.inconnu_n === 1 && proche(mz1.reponse.cout.total_usd, 0.01) && mz1.reponse.cout.calcule_usd === 0 && mz1.reponse.cout.estime_usd === 0 && mz1.reponse.anomalies.includes('cout_competence_inconnu') && mz1.reponse.anomalies.includes('cout_inconnu') && mz1.reponse.cout.mesure_complete === false && mz1.ligne.cout_inconnu_n === 1 && mz1.reponse.cout.appels_llm_competences === 2);
const z2 = sortieCond(); z2.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', modele: 'claude-haiku-4-5', haiku_in: 0, haiku_out: 0 });
const mz2 = mesx(z2, [TARIF, TARIF_H]);
attendu('E7 : un modèle déclaré sans appels_llm et sans jetons (0 / 0) = inconnu aussi, même si le tarif du modèle est dans la table', mz2.reponse.cout.inconnu_n === 1 && proche(mz2.reponse.cout.total_usd, 0.01) && mz2.reponse.cout.calcule_usd === 0 && mz2.reponse.anomalies.includes('cout_competence_inconnu'));
const z3 = sortieCond(); z3.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', modele: 'claude-haiku-4-5', haiku_in: 0, haiku_out: 0, jetons: { entree: 1000, sortie: 500 } });
const mz3 = mesx(z3, [TARIF, TARIF_H]);
attendu('E7 : jetons rendus dans jetons.entree / jetons.sortie alors que haiku_* vaut 0 (cas C de QUAL-S2b) = utilisés, calculé 0,0035, plus ignorés', proche(mz3.reponse.cout.calcule_usd, 0.0035) && mz3.reponse.cout.inconnu_n === 0 && !mz3.reponse.anomalies.includes('cout_competence_inconnu'));
const z4 = sortieCond(); z4.journal.appels.push({ type: 'competence', capacite: 'eos', competence: 'eos.statistiques', statut: 'ok', appels_llm: 0, haiku_in: 0, haiku_out: 0 });
const mz4 = mes(z4);
attendu('E7 : compétence sans appel modèle (appels_llm 0, aucun modèle, haiku_* à 0) = aucun coût et aucun inconnu (pas de faux positif)', mz4.reponse.cout.inconnu_n === 0 && proche(mz4.reponse.cout.total_usd, 0.01) && mz4.reponse.cout.appels_llm_competences === 0 && !mz4.reponse.anomalies.includes('cout_inconnu'));
const hk2 = sortieCond(); hk2.journal.appels.push({ type: 'competence', competence: 'x', statut: 'ok', haiku_in: 1000, haiku_out: 500 });
const m3b = mes(hk2);
attendu('E7 : jetons rendus sans modèle ni appels_llm = un appel modèle, estimé au tarif le plus cher (1000 x 2 + 500 x 10 = 0,007), anomalie tarif_competence_absent', proche(m3b.reponse.cout.estime_usd, 0.007) && m3b.reponse.cout.appels_llm_competences === 1 && m3b.reponse.anomalies.includes('tarif_competence_absent'));
const emb = sortieCond(); emb.journal.appels.push({ type: 'competence', capacite: 'eos', competence: 'eos.rechercher', statut: 'ok', embedding_paye: true, jetons: { entree: 1000000 } });
const mEmb = mes(emb), mEmbSans = mesx(emb, null, { tarif_embedding_usd_par_million: null });
attendu('embedding : jetons x tarif d\'installation = calculé (0,1 USD)', proche(mEmb.reponse.cout.calcule_usd, 0.1) && mEmb.reponse.cout.inconnu_n === 0);
attendu('embedding sans tarif : élément inconnu (inconnu_n 1, aucun montant inventé), anomalies cout_embedding_inconnu et cout_inconnu, mesure incomplète', mEmbSans.reponse.cout.inconnu_n === 1 && proche(mEmbSans.reponse.cout.total_usd, 0.01) && mEmbSans.reponse.anomalies.includes('cout_embedding_inconnu') && mEmbSans.reponse.anomalies.includes('cout_inconnu') && mEmbSans.reponse.cout.mesure_complete === false && mEmbSans.ligne.cout_inconnu_n === 1);
const inc = sortieCond(); inc.journal.appels[0].mesure = false;
const mInc = mes(inc);
attendu('étape non mesurée : estimée aux bornes de jetons (0,12), anomalie cout_conducteur_estime, jamais zéro', proche(mInc.reponse.cout.estime_usd, BORNE) && mInc.reponse.cout.mesure_usd === 0 && mInc.reponse.anomalies.includes('cout_conducteur_estime') && mInc.reponse.cout.bornes_jetons.sortie === 4000);
const inc2 = sortieCond(); inc2.journal.appels[0].mesure = false; inc2.journal.garde_budget_resultat = { entree_estimee_jetons: 10000 };
const mInc2 = mes(inc2);
attendu('étape non mesurée : la taille d\'entrée estimée par le conducteur remplace la borne d\'entrée (10000 x 2 + 4000 x 10 = 0,06)', proche(mInc2.reponse.cout.estime_usd, 0.06) && /conducteur/.test(mInc2.reponse.cout.bornes_jetons.source_entree) && /borne DEVOS/.test(m1.reponse.cout.bornes_jetons.source_entree));
const c4a = sortieCond(); c4a.journal.appels[0].modele = 'modele-inconnu-9';
const mC4a = mes(c4a);
attendu('C4 : modèle d\'étape absent de la table des tarifs = inconnu (aucun calcul), anomalies modele_etape_inattendu et modele_etape_sans_tarif', mC4a.reponse.cout.inconnu_n === 1 && mC4a.reponse.cout.mesure_usd === 0 && mC4a.reponse.anomalies.includes('modele_etape_sans_tarif') && mC4a.reponse.anomalies.includes('modele_etape_inattendu') && mC4a.reponse.anomalies.includes('cout_inconnu'));
const c4b = sortieCond(); c4b.journal.appels[0].modele = 'claude-haiku-4-5'; c4b.journal.appels[0].jetons = { entree: 1000, sortie: 500 };
const mC4b = mesx(c4b, [TARIF, TARIF_H]);
attendu('C4 : modèle d\'étape présent dans la table = tarif de ce modèle (1000 x 1 + 500 x 5 = 0,0035 mesuré), signalé modele_etape_inattendu', proche(mC4b.reponse.cout.mesure_usd, 0.0035) && mC4b.reponse.anomalies.includes('modele_etape_inattendu') && !mC4b.reponse.anomalies.includes('modele_etape_sans_tarif'));
const c4c = sortieCond(); c4c.journal.appels[0].modele = 'gpt-6.2-sol-2026-03-01';
attendu('C4 : modèle de la famille de référence = tarif de référence, aucune anomalie de modèle', proche(mes(c4c).reponse.cout.mesure_usd, 0.01) && !mes(c4c).reponse.anomalies.includes('modele_etape_inattendu'));
const cache = sortieCond(); cache.journal.appels[0].jetons = { entree: 1000, sortie: 100, cache_lecture: 2000, cache_ecriture: 500 };
attendu('coût mesuré : jetons de cache lus et écrits à leurs tarifs (1000 x 2 + 2000 x 0,1 + 500 x 2,5 + 100 x 10 = 0,00445)', proche(mes(cache).reponse.cout.mesure_usd, 0.00445));
const e1 = mes({ error: { message: 'GARDE_BUDGET : appel de modèle indirect non tarifé (calendrier) : coût inconnu — aucun appel payant lancé' } });
attendu('C3 : refus de garde pour appel modèle indirect = code garde_indirect_non_tarife + compétence ; coût estimé à 2 étapes aux bornes (0,24), jamais zéro ni forfait ; session inchangée', e1.reponse.ok === false && e1.reponse.erreur.code === 'garde_indirect_non_tarife' && e1.reponse.erreur.competence === 'calendrier' && proche(e1.reponse.cout.estime_usd, 2 * BORNE) && proche(e1.reponse.cout.total_usd, 2 * BORNE) && e1.reponse.historique_entree === null && e1.ligne.statut === 'garde_indirect_non_tarife' && proche(e1.ligne.cout_estime_usd, 2 * BORNE));
const eEmb = mes({ error: { message: 'GARDE_BUDGET : appel d\'embedding non tarifé : coût inconnu — aucun appel payant lancé' } });
attendu('C2 : refus de garde sur embedding sans tarif = code garde_embedding_non_tarife (interruption de conversation), élément inconnu, estimé 0,24, anomalie cout_embedding_inconnu', eEmb.reponse.erreur.code === 'garde_embedding_non_tarife' && eEmb.reponse.cout.inconnu_n === 1 && proche(eEmb.reponse.cout.estime_usd, 2 * BORNE) && eEmb.reponse.anomalies.includes('cout_embedding_inconnu') && eEmb.ligne.statut === 'garde_embedding_non_tarife' && eEmb.ligne.cout_inconnu_n === 1);
const e2 = mes({ error: { message: 'GARDE_BUDGET : coût prévisionnel 6 $' } }), e3 = mes({ error: 'boum 12345678-1234-1234-1234-123456789abc' });
attendu('mesurer : autre refus de garde (2 étapes, 0,24) et erreur quelconque (3 étapes, 0,36), identifiants masqués', e2.reponse.erreur.code === 'garde_budget_refus' && proche(e2.reponse.cout.total_usd, 2 * BORNE) && e3.reponse.erreur.code === 'erreur_conducteur' && proche(e3.reponse.cout.total_usd, 3 * BORNE) && !/12345678-1234/.test(e3.reponse.erreur.message));
attendu('mesurer : exposition technique signalée', mes(sortieCond({ reponse_fanzone: { reponse: 'voir n8n credential', type: 'texte' } })).reponse.anomalies.includes('exposition_technique_possible'));
attendu('mesurer : cumul de l\'enveloppe rendu (avant, après, plafond)', m1.reponse.campagne_registre.enveloppe === 'ENV-TEST' && m1.reponse.campagne_registre.plafond_usd === 5 && proche(m1.reponse.campagne_registre.cumul_apres_usd, 0.01));

testsAlerte();

// ---- APP-2 : profil eval, RB-22.4 (identité), anomalie traces_chiffres_absentes, réponse non tronquée, empreintes
const PROFILS_SRC = new Function('return ' + /const PROFILS = (\{.*\});/.exec(codes[NG])[1])();
const profChiffres = Object.keys(PROFILS_SRC).filter(k => PROFILS_SRC[k].chiffres_v04 === true);
const geEval = garde(corps({ profil: 'eval' }));
attendu('APP-2 : profil eval = controle_contexte + selection_v04 + chiffres_v04, et il est le seul profil qui allume chiffres_v04 ; les trois profils existants sont inchangés', geEval.ok === true && JSON.stringify(Object.keys(geEval.appel.drapeaux).sort()) === '["chiffres_v04","controle_contexte","selection_v04"]' && Object.values(geEval.appel.drapeaux).every(v => v === true)
  && profChiffres.join() === 'eval' && Object.keys(PROFILS_SRC).sort().join() === 'demo,demo_selection,eteint,eval,redaction' && JSON.stringify(PROFILS_SRC.demo) === '{"controle_contexte":true}' && Object.keys(PROFILS_SRC.eteint).length === 0 && !('chiffres_v04' in PROFILS_SRC.demo_selection));
const IDENT_CLES = ['identite', 'compte', 'compte_test', 'data_autorisee', 'sceau', 'joueur_id', 'memoire_e1'];
const IDENT_VALEURS = [{ compte: 'a5a5a5a5-0000-4000-8000-00000000000a' }, {}, null, 'x', true, { compte: 'a5a5a5a5-0000-4000-8000-00000000000a', data_autorisee: false }];
attendu('RB-22.4 : pour TOUT profil qui allume chiffres_v04 (déduit du code de la garde), toute clé d\'identité ou de mémoire de joueur, quelle que soit la valeur (dont le compte synthétique : « absente » est plus strict que « absente ou synthétique »), est refusée avec le code identite_interdite_profil_chiffres, sans appel',
  profChiffres.length >= 1 && profChiffres.every(pf => IDENT_CLES.every(k => IDENT_VALEURS.every(v => { const r = garde(corps({ profil: pf, [k]: v })); return r.ok === false && r.reponse.refus === 'identite_interdite_profil_chiffres' && r.reponse.detail === k; }))));
attendu('RB-22.4 : pour les autres profils l\'identité reste refusée en bloc par la liste fermée des champs (champ_non_admis) ; le drapeau chiffres_v04 ne peut pas être demandé par la requête (champ_non_admis) ; sans clé d\'identité, le profil eval est accepté',
  Object.keys(PROFILS_SRC).filter(k => !profChiffres.includes(k)).every(pf => IDENT_CLES.every(k => garde(corps({ profil: pf, [k]: {} })).reponse.refus === 'champ_non_admis'))
  && garde(corps({ profil: 'eval', drapeaux: { chiffres_v04: true } })).reponse.refus === 'champ_non_admis' && garde(corps({ profil: 'demo_selection', v04: { v: 2 } })).reponse.refus === 'champ_non_admis' && garde(corps({ profil: 'eval' })).ok === true);
attendu('RB-22.4 : le contrôle d\'identité du profil eval précède la liste fermée et l\'échéance reste prioritaire (canal expiré = canal_expire)', garde(corps({ profil: 'eval', identite: {} }), { ouvert_jusqu_au: '2020-01-01T00:00:00Z' }).reponse.refus === 'canal_expire' && /identite_interdite_profil_chiffres/.test(codes[NG]) && codes[NG].indexOf('identite_interdite_profil_chiffres') < codes[NG].indexOf('champ_non_admis'));
const prE = prep(corps({ profil: 'eval' }));
const CLES_ENTREE = ['v', 'session_id', 'tour_id', 'jeton', 'version', 'client_msg_id', 'moteur_cognitif', 'message', 'session', 'historique', 'chaine', 'budget', 'date_ref', 'garde_budget', 'c5_ombre', 'contexte_c5', 'v04'];
attendu('RB-22.4 : l\'appel du conducteur du profil eval est en chaîne banc, porte v04.drapeaux (3 drapeaux dont chiffres_v04), et aucune clé d\'identité ni de mémoire : ses clés sont exactement celles du contrat d\'appel', prE.ok === true && prE.entree.chaine.length === 1 && prE.entree.chaine[0] === 'banc' && prE.entree.v04.v === 2 && prE.entree.v04.drapeaux.chiffres_v04 === true && Object.keys(prE.entree.v04.drapeaux).length === 3
  && IDENT_CLES.every(k => !(k in prE.entree)) && Object.keys(prE.entree).sort().join() === CLES_ENTREE.slice().sort().join() && prE.meta.drapeaux.chiffres_v04 === true);
const tamper = extra => run(NPR, [TARIF], { [NP]: PARAMS_TEST, [NG]: { ok: true, appel: Object.assign({}, geEval.appel, extra) }, 'Lire registre': [{}] })[0].json;
attendu('RB-22.4 (seconde barrière, Préparer l\'appel) : si un appel de profil eval portait une identité malgré la garde, l\'appel du conducteur n\'est pas construit (refus identite_interdite_profil_chiffres) ; sans ajout, il est construit', IDENT_CLES.every(k => { const t = tamper({ [k]: {} }); return t.ok === false && t.reponse.refus === 'identite_interdite_profil_chiffres' && !('entree' in t); }) && tamper({}).ok === true);
const mEval = (extra, p) => mesx(sortieCond(extra), null, p, corps({ profil: 'eval' })).reponse;
const chOk = { version: 'nils.v04.chiffres@1', citables: [], cites: [], declares: { n: 0 } };
const sansChiffres = mEval();
const avecChiffres = (() => { const o = sortieCond(); o.traces.v04.chiffres = chOk; return mesx(o, null, null, corps({ profil: 'eval' })).reponse; })();
const chErreur = (() => { const o = sortieCond(); o.traces.v04.chiffres = { erreur: 'x' }; return mesx(o, null, null, corps({ profil: 'eval' })).reponse; })();
const sansChiffresSel = mes(sortieCond()).reponse;
attendu('ENG-08 §4.3 : anomalie traces_chiffres_absentes si le profil allume chiffres_v04 et que traces.v04.chiffres manque ou porte une erreur ; rien si la trace est présente ; rien pour un profil qui n\'allume pas chiffres_v04 ; la trace est recopiée en entier', sansChiffres.anomalies.includes('traces_chiffres_absentes') && chErreur.anomalies.includes('traces_chiffres_absentes') && !avecChiffres.anomalies.includes('traces_chiffres_absentes') && !sansChiffresSel.anomalies.includes('traces_chiffres_absentes') && JSON.stringify(avecChiffres.traces_v04.chiffres) === JSON.stringify(chOk));
const longTxt = n => 'Chiffre 12 et 3,5. '.repeat(Math.ceil(n / 19)).slice(0, n);
const mLong = n => mes(sortieCond({ reponse_fanzone: { reponse: longTxt(n), type: 'texte', choix: [] } })).reponse;
attendu('QUAL-V042 : la réponse de l\'historique n\'est plus coupée à 1 500 caractères : 1 500, 3 001, 5 000 et 12 000 caractères sont gardés en entier, identiques au texte rendu', [1500, 1501, 3001, 5000, 12000].every(n => { const r = mLong(n); return r.historique_entree.reponse.length === n && r.historique_entree.reponse === r.texte && !r.anomalies.includes('reponse_historique_tronquee'); }));
attendu('QUAL-V042 : au-delà de 12 000 caractères, la coupe n\'est jamais silencieuse (anomalie reponse_historique_tronquee) ; le texte rendu au script reste complet ; la ligne de registre ne porte aucun texte', (() => { const r = mLong(13000); return r.historique_entree.reponse.length === 12000 && r.texte.length === 13000 && r.anomalies.includes('reponse_historique_tronquee') && !/Chiffre/.test(JSON.stringify(mes(sortieCond({ reponse_fanzone: { reponse: longTxt(13000), type: 'texte', choix: [] } })).ligne)); })());
{
  const empr = fs.readFileSync(path.join(D, 'EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt'), 'utf8').trim().split('\n');
  const shaT = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
  const noeudsSrc = { 'Garde campagne': 'garde.js', "Préparer l'appel": 'preparer.js', 'Mesurer': 'mesurer.js', 'Entrée du conducteur': 'entree.js', 'Paramètres (à renseigner par Kris)': 'parametres.js' };
  attendu('APP-2 : le fichier d\'empreintes, les codes extraits et le JSON du workflow sont ceux des sources noeuds/*.js (régénérés après modification) ; 5 nœuds de code', Object.entries(noeudsSrc).every(([nom, f]) => { const s = fs.readFileSync(path.join(D, 'noeuds', f), 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, ''); return codes[nom] === s && wf.nodes.find(n => n.name === nom).parameters.jsCode === s && empr.includes(shaT(s) + '  ' + nom); }) && empr.length === 5);
}

// ---- Faux webhook local : rejoue Garde, Préparer, Entrée, (faux conducteur), Mesurer avec un faux registre
const TOKEN = 'TOK-' + crypto.randomBytes(16).toString('hex');
const REGISTRE = [], REQUETES = [], ENTREES = [];
// APP-2 : version et trace que rend le faux conducteur (réglées par les tests : v0.4.1 par défaut, v0.4.2 = drapeaux@4 avec traces.v04.chiffres quand chiffres_v04 est allumé)
const FAUX = { version: 'nils.conducteur@0.4.1-cand', drapeauxVersion: undefined, chiffres: false };
let URL_SERVEUR = '';
function fauxConducteur(e) {
  ENTREES.push(e);
  const msg = e.message;
  if (/INDIRECT/.test(msg)) return { error: { message: 'GARDE_BUDGET : appel de modèle indirect non tarifé (calendrier) : coût inconnu — aucun appel payant lancé' } };
  if (/EMBED/.test(msg)) return { error: { message: 'GARDE_BUDGET : appel d\'embedding non tarifé : coût inconnu — aucun appel payant lancé' } };
  if (/PANNE/.test(msg)) return { error: { message: 'boum' } };
  const o = sortieCond({ reponse_fanzone: { reponse: 'Reponse simulee ' + e.tour_id, type: 'texte', choix: [] } });
  o.traces.v04.drapeaux.actifs = Object.keys(e.v04.drapeaux).sort();
  o.traces.v04.version = FAUX.version; if (FAUX.drapeauxVersion) o.traces.v04.drapeaux.version = FAUX.drapeauxVersion;
  if (FAUX.chiffres && e.v04.drapeaux.chiffres_v04) o.traces.v04.chiffres = { version: 'nils.v04.chiffres@1', citables: [], cites: [], declares: { n: 0 } };
  if (/LONGUE/.test(msg)) o.reponse_fanzone.reponse = 'Texte long. '.repeat(334).slice(0, 4000);
  if (/BADVERSION/.test(msg)) o.traces.v04.version = 'nils.conducteur@0.4.0-cand';
  if (/LLMCOMP/.test(msg)) o.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 1 });
  // E7 (forme réelle du conducteur : haiku_in / haiku_out toujours présents au premier niveau, 0 par défaut) : appel modèle déclaré sans jetons rendus
  if (/LLMZERO/.test(msg)) o.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 1, haiku_in: 0, haiku_out: 0 });
  if (/INCONNU/.test(msg)) o.journal.appels[0].modele = 'modele-inconnu-9';
  return o;
}
function traiter(b) {
  const nodes = { [NW]: { body: b }, [NP]: (b && BORNES_PAR_ENV[b.enveloppe]) ? Object.assign({}, PARAMS_TEST, { bornes_jetons: BORNES_PAR_ENV[b.enveloppe] }) : PARAMS_TEST };
  const g = run('Garde campagne', [{}], nodes)[0].json; if (!g.ok) return g.reponse;
  nodes[NG] = g; nodes['Lire registre'] = REGISTRE.length ? REGISTRE : [{}];
  const pp = run(NPR, [TARIF], nodes)[0].json; if (!pp.ok) return pp.reponse;
  nodes[NPR] = pp;
  const gb = pp.entree.garde_budget; if (!(gb.enveloppe_usd <= 5 && gb.plafond_passe_usd <= gb.restant_usd && gb.restant_usd <= 5)) throw new Error('garde budgétaire du conducteur incohérente');
  const m = run('Mesurer', [fauxConducteur(run('Entrée du conducteur', [{}], nodes)[0].json)], nodes)[0].json;
  REGISTRE.push(m.ligne);
  if (/SANSCOUT/.test(b.message)) delete m.reponse.cout; // réponse sans coût : B3
  if (/TOTALBAD/.test(b.message)) m.reponse.cout.total_usd = 'abc'; // APP-2 : coût illisible = erreur du script (sortie anormale : try/finally)
  return m.reponse;
}
const serveur = http.createServer((req, res) => {
  let buf = []; req.on('data', c => buf.push(c)); req.on('end', () => {
    let corpsRecu = null; try { corpsRecu = JSON.parse(Buffer.concat(buf).toString('utf8')); } catch (x) { /* corps non JSON */ }
    REQUETES.push({ url: req.url, method: req.method, jeton_ok: req.headers['x-nils-campagne'] === TOKEN, content_type: req.headers['content-type'], enveloppe: corpsRecu && corpsRecu.enveloppe });
    if (req.method !== 'POST' || req.headers['x-nils-campagne'] !== TOKEN) { res.writeHead(403, { 'content-type': 'application/json' }); return res.end('{"message":"Forbidden"}'); }
    // APP-2 / OUT-3 : réponses HTTP 200 sans objet JSON, rendues telles quelles (sans coût, sans registre) quand le message commence par un marqueur REP...
    const BRUT = { REPVIDE: '', REPNULL: 'null', REPTAB: '[]', REPBLANC: '  \r\n  ', REPSCAL: '42', REPTAB1: '[{"ok":true}]', REPTEXTE: () => 'Bad gateway ' + URL_SERVEUR + ' https://interne.exemple.invalid/webhook/zz jeton ' + TOKEN };
    const mBrut = corpsRecu && typeof corpsRecu.message === 'string' ? /^(REP[A-Z0-9]+)/.exec(corpsRecu.message) : null;
    if (mBrut && mBrut[1] in BRUT) { const v = BRUT[mBrut[1]]; res.writeHead(200, { 'content-type': mBrut[1] === 'REPTEXTE' ? 'text/plain' : 'application/json' }); return res.end(typeof v === 'function' ? v() : v); }
    let r; try { r = traiter(corpsRecu); } catch (e) { r = { ok: false, refus: 'corps_invalide', detail: String(e.message).slice(0, 80) }; }
    const repondre = () => { res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(r)); };
    if (corpsRecu && typeof corpsRecu.message === 'string' && /LENT/.test(corpsRecu.message)) setTimeout(repondre, 9000); else repondre(); // LENT : réponse retardée, pour tenir un processus « en vol » (verrou par enveloppe)
  });
});
const PS = process.env.SystemRoot ? path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe') : 'powershell.exe';
function psFichier(fichier, args) {
  return new Promise(resolve => {
    const p = spawn(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', fichier, ...args], { windowsHide: true });
    let out = '', err = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('close', code => resolve({ code, out, err }));
  });
}
const ps = (script, args) => psFichier(path.join(OUTILS, script), args);
function toutLire(dir) { const r = []; (function w(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) w(p); else r.push(p); } })(dir); return r; }
const dernier = d => path.join(d, fs.readdirSync(d, { withFileTypes: true }).filter(x => x.isDirectory()).map(x => x.name).sort().pop());
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));

(async () => {
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  const port = serveur.address().port, URL = 'http://127.0.0.1:' + port + '/webhook/test'; URL_SERVEUR = URL;
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'nils-camp-test-'));
  const fJeton = path.join(T, 'jeton.txt'); fs.writeFileSync(fJeton, TOKEN + '\n');
  const fMauvais = path.join(T, 'mauvais.txt'); fs.writeFileSync(fMauvais, 'MAUVAIS-' + crypto.randomBytes(16).toString('hex'));
  const SORT = path.join(T, 'sorties');
  const camp = (nom, o) => { const f = path.join(T, nom + '.json'); fs.writeFileSync(f, JSON.stringify(Object.assign({ version: 1, niveau: 2, mode: 'scenarios', enveloppe: 'ENV-TEST', estimation_usd: [0, 1], candidat_attendu: 'nils.conducteur@0.4.1-cand', drapeaux_attendus_par_profil: { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'] } }, o)), 'utf8'); return f; };
  const base = ['-Webhook', URL, '-FichierJeton', fJeton, '-ModeTest', '-RacineSorties', SORT];
  const un = (id, msgs) => ({ id, prerequis: [], messages: msgs });

  // -- simulation seule : aucun réseau, aucun fichier
  const fInt = path.join(D, 'CAMP-INT-01.json'), fEval = path.join(D, 'CAMP-EVAL-01.json');
  const n0 = REQUETES.length;
  let r = await ps('campagne.ps1', ['-Campagne', fInt, '-Webhook', URL, '-GoRef', 'GO_CAMP_sim1', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('campagne.ps1 -SimulationSeule : plan et estimation (2,31 à 5,67), aucun jeton lu, aucune requête, aucun fichier', r.code === 0 && /6 passe\(s\), 10 scenario\(s\) jouable\(s\), 0 ignore\(s\) \(prerequis K2-6\), 210 tour\(s\)/.test(r.out) && /Estimation/.test(r.out) && /2\.31 a 5\.67 USD/.test(r.out) && /ENV-DEVOS/.test(r.out) && REQUETES.length === n0 && !fs.existsSync(SORT), r.out + r.err);
  r = await ps('campagne.ps1', ['-Campagne', fEval, '-Webhook', URL, '-GoRef', 'GO_CAMP_sim2', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('CAMP-EVAL-01 : marquage d\'après les clés des cas : 12 cas CONT jouables, 78 scénarios ignorés, 93 tours (3 passes x 31)', r.code === 0 && /3 passe\(s\), 12 scenario\(s\) jouable\(s\), 78 ignore\(s\)/.test(r.out) && /93 tour\(s\)/.test(r.out) && /ENV-QUALYS/.test(r.out), r.out + r.err);
  const refusPs = async (nom, script, args, motif) => { const x = await ps(script, args); attendu(nom, x.code !== 0 && new RegExp(motif).test(x.out + x.err) && !(x.out + x.err).includes(TOKEN), (x.out + x.err).slice(0, 300)); };
  await refusPs('-InclurePrerequis refusé sans liaison au profil, même en -SimulationSeule', 'campagne.ps1', ['-Campagne', fEval, '-Webhook', URL, '-GoRef', 'GO_CAMP_sim3', '-SimulationSeule', '-InclurePrerequis', '-ModeTest', '-RacineSorties', SORT], 'InclurePrerequis');
  await refusPs('-InclurePrerequis refusé sans liaison au profil, hors simulation (aucun jeton lu)', 'campagne.ps1', ['-Campagne', fEval, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_sim4', '-InclurePrerequis', ...['-ModeTest', '-RacineSorties', SORT]], 'liaison au profil');
  attendu('-InclurePrerequis : aucune requête, aucun fichier', REQUETES.length === n0 && !fs.existsSync(SORT));

  // -- refus de configuration
  const fT = camp('CAMP-TEST-01', { campagne: 'CAMP-TEST-01', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }, { id: 'P2', profil: 'demo_selection' }],
    scenarios: [un('S1', ['Bonjour', 'Un exercice de putting ?']), un('S2', ['Salut', 'Un exercice LLMCOMP', 'Merci']), { id: 'S3', prerequis: ['K2-6:carnet'], messages: ['Rappelle-moi'] }, un('S4', ['Ok', 'Un exercice INDIRECT', 'jamais envoye'])] });
  await refusPs('refus : URL https hors -ModeTest ne passe pas en -ModeTest', 'campagne.ps1', ['-Campagne', fT, '-Webhook', 'https://exemple.invalid/webhook/x', '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', SORT], 'REFUS');
  await refusPs('refus : sans -ModeTest, URL http de boucle locale refusée', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1'], 'https');
  await refusPs('refus : jeton passé dans l\'URL', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL + '?jeton=abc', '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', SORT], 'parametre');
  await refusPs('refus : -GoRef absent de la forme GO_CAMP_', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_DEMO_x1', '-ModeTest', '-RacineSorties', SORT], 'GO_CAMP_');
  await refusPs('refus : fichier de jeton dans le dépôt', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fInt, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', SORT], 'depot');
  await refusPs('refus : sorties dans le dépôt', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', path.join(DEPOT, 'sorties_refusees')], 'depot');
  // N3 : identifiants validés avant toute construction de chemin ; enveloppe obligatoire
  const fId1 = camp('CAMP-TEST-ID', { campagne: 'CAMP-TEST-ID', enveloppe_usd: 10, passes: [{ id: '..\\..\\evasion', profil: 'demo' }], scenarios: [un('S1', ['a'])] });
  await refusPs('N3 : identifiant de passe hors du jeu de caractères sûr refusé (chemin non construit)', 'campagne.ps1', ['-Campagne', fId1, '-GoRef', 'GO_CAMP_tst1', ...base], 'identifiant de passe');
  const fId2 = camp('CAMP-TEST-ID', { campagne: 'CAMP-TEST-ID', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1/../x', ['a'])] });
  await refusPs('N3 : identifiant de scénario hors du jeu de caractères sûr refusé', 'campagne.ps1', ['-Campagne', fId2, '-GoRef', 'GO_CAMP_tst1', ...base], 'identifiant de scenario');
  const fId3 = camp('CAMP-TEST-ID', { campagne: 'CAMP-TEST-ID', enveloppe: undefined, enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['a'])] });
  await refusPs('fichier de campagne sans enveloppe d\'agent refusé', 'campagne.ps1', ['-Campagne', fId3, '-GoRef', 'GO_CAMP_tst1', ...base], 'enveloppe');
  // SEC-NE-20 E5 : chemin officiel du jeton. Ces essais ne lisent JAMAIS le fichier officiel : le refus est un calcul de chaîne, avant toute lecture (message de refus, et non « introuvable »).
  const OFFICIEL = 'C:\\NILS\\restreint\\K2\\jeton_campagne.txt';
  const fD0 = camp('CAMP-TEST-DLGK', { campagne: 'CAMP-TEST-DLGK', enveloppe: 'ENV-KRIS', mode: 'dialogue', enveloppe_usd: 10, profil_par_defaut: 'demo', passes: [], scenarios: [] });
  const sansJeton = ['-Webhook', URL, '-ModeTest', '-RacineSorties', SORT];
  for (const [nom, script, cible] of [['campagne.ps1', 'campagne.ps1', fT], ['dialoguer.ps1', 'dialoguer.ps1', fD0]]) {
    for (const chemin of [OFFICIEL, 'c:/nils/restreint/k2/jeton_campagne.txt', 'C:\\NILS\\restreint\\K2\\..\\autre.txt']) {
      const x = await ps(script, ['-Campagne', cible, '-GoRef', 'GO_CAMP_e5a', '-FichierJeton', chemin, ...sansJeton]);
      attendu('E5 : ' + nom + ' -ModeTest avec un chemin sous C:\\NILS\\restreint (' + chemin.slice(0, 22) + '...) = REFUS avant toute lecture (message de refus, jamais « introuvable »), code non nul', x.code !== 0 && /le chemin officiel du jeton est refuse/.test(x.out + x.err) && !/introuvable/.test(x.out + x.err), (x.out + x.err).slice(0, 300));
    }
    const y = await ps(script, ['-Campagne', cible, '-GoRef', 'GO_CAMP_e5b', ...sansJeton]);
    attendu('E5 : ' + nom + ' -ModeTest sans -FichierJeton = REFUS (pas de valeur par défaut en test : jeton fictif obligatoire)', y.code !== 0 && /-FichierJeton est obligatoire/.test(y.out + y.err), (y.out + y.err).slice(0, 300));
  }
  const src = f => fs.readFileSync(path.join(OUTILS, f), 'utf8');
  attendu('E5 : -FichierJeton facultatif dans campagne.ps1 et dans dialoguer.ps1 ; valeur par défaut = chemin officiel (hors -ModeTest)', ['campagne.ps1', 'dialoguer.ps1'].every(f => /\[string\]\$FichierJeton,/.test(src(f)) && !/Mandatory = \$true\)\]\[string\]\$FichierJeton/.test(src(f)) && /Resolve-FichierJeton -Fichier \$FichierJeton -ModeTest:\$ModeTest/.test(src(f))) && /FichierJetonOfficiel = 'C:\\NILS\\restreint\\K2\\jeton_campagne\.txt'/.test(src('campagne_commun.ps1')));
  const sc = src('campagne.ps1');
  attendu('E5 : -SimulationSeule sort (exit 0) avant toute résolution et lecture du jeton', sc.indexOf('if ($SimulationSeule) {') > 0 && sc.indexOf('if ($SimulationSeule) {') < sc.indexOf('exit 0') && sc.indexOf('exit 0') < sc.indexOf('Resolve-FichierJeton -Fichier') && sc.indexOf('Resolve-FichierJeton -Fichier') < sc.indexOf('Lire-Jeton -Fichier'));
  // D5 (cycle 1) : ce test ne touche JAMAIS le chemin officiel. Il tourne en -ModeTest, sans -FichierJeton : si la simulation résolvait le chemin du jeton, Resolve-FichierJeton refuserait (« -FichierJeton est obligatoire ») et le test échouerait, sans aucune lecture. Un code 0 prouve donc la sortie avant toute résolution.
  r = await ps('campagne.ps1', ['-Campagne', fInt, '-Webhook', 'https://exemple.invalid/webhook/x', '-GoRef', 'GO_CAMP_sim5', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('E5 / D5 : -SimulationSeule en -ModeTest sans -FichierJeton : code 0, « aucun jeton lu », jamais « obligatoire » (sortie avant toute résolution du chemin du jeton, donc incapable de lire le fichier officiel), aucune requête, aucun fichier', r.code === 0 && /aucun jeton lu/.test(r.out) && !/obligatoire/.test(r.out + r.err) && REQUETES.length === n0 && !fs.existsSync(SORT), r.out + r.err);  attendu('refus : aucune requête envoyée par les refus de configuration, aucun dossier hors de la racine de sortie', REQUETES.length === n0 && !fs.existsSync(path.join(T, 'evasion')) && !fs.existsSync(SORT));
  // Fonctions communes (chaînes seulement, aucun fichier lu) : défaut officiel, racine épinglée (E8), L4
  const psS = async (nom, lignes) => { const f = path.join(T, nom + '.ps1'); fs.writeFileSync(f, ["$ErrorActionPreference = 'Stop'", ". '" + path.join(OUTILS, 'campagne_commun.ps1') + "'", ...lignes].join('\r\n') + '\r\n', 'ascii'); return psFichier(f, []); };
  const sn = await psS('defauts', ["Write-Host ('D1=' + (Resolve-FichierJeton -Fichier ''))", "Write-Host ('D2=' + (Resolve-FichierJeton -Fichier 'C:\\Temp\\fictif.txt' -ModeTest))",
    "try { [void](Resolve-FichierJeton -Fichier '' -ModeTest); Write-Host 'D3=pas de refus' } catch { Write-Host ('D3=' + $_.Exception.Message) }",
    "foreach ($x in @('C:\\NILS\\campagnes', 'C:\\NILS\\campagnes\\')) { try { [void](Resolve-RacineSorties -Racine $x); Write-Host ('R=accepte') } catch { Write-Host ('R=refuse') } }",
    "foreach ($x in @('C:\\NILS\\campagnes\\sous', 'C:\\NILS\\campagnes2', 'D:\\ailleurs', 'C:\\NILS\\campagnes\\..\\autre')) { try { [void](Resolve-RacineSorties -Racine $x); Write-Host ('X=accepte') } catch { Write-Host ('X=refuse') } }",
    "try { [void](Resolve-RacineSorties -Racine 'D:\\ailleurs' -ModeTest); Write-Host 'T=accepte' } catch { Write-Host 'T=refuse' }"]);
  const lg = sn.out.split(/\r?\n/).map(s => s.trim());
  attendu('E5 : sans -FichierJeton et hors -ModeTest, le chemin par défaut est C:\\NILS\\restreint\\K2\\jeton_campagne.txt (calcul de chaîne, aucune lecture) ; en -ModeTest, un jeton fictif hors restreint est rendu tel quel et l\'absence de fichier est refusée', lg.includes('D1=' + OFFICIEL) && lg.includes('D2=C:\\Temp\\fictif.txt') && lg.some(l => /^D3=REFUS : en -ModeTest, -FichierJeton est obligatoire/.test(l)), sn.out + sn.err);
  attendu('E8 : racine des sorties épinglée hors -ModeTest : C:\\NILS\\campagnes (avec ou sans barre finale) acceptée ; un sous-dossier, un nom voisin, un autre disque, un chemin remonté sont refusés ; en -ModeTest toute racine hors dépôt reste admise', lg.filter(l => l === 'R=accepte').length === 2 && lg.filter(l => l === 'X=refuse').length === 4 && lg.includes('T=accepte'), sn.out + sn.err);
  // -- SEC-NE-20b R1 (cycle 1) puis OUT-2 (SEC-NE-21 Q1 et Q2, SEC-NE-20c N1 et N2, QUAL-OUT1-R1 O1) : destination du jeton epinglee hors -ModeTest. Aucun de ces essais ne lit ni ne cree de fichier sous C:\NILS\restreint : les chemins du jeton sont des chaines (calcul pur), les fichiers d'URL sont des fichiers temporaires injectes (-FichierUrl est obligatoire, sans valeur par defaut), et le banc au niveau des scripts (O1) tourne sur une COPIE dont les constantes officielles sont redirigees vers des chemins temporaires.
  const wr = (nom, txt) => { const f = path.join(T, nom); fs.writeFileSync(f, txt); return f; };
  const URL_R = 'https://recette.exemple.invalid/webhook/abc-123_x/def';
  const uOk = wr('url_ok.txt', 'https://Recette.Exemple.Invalid/webhook/abc-123_x/def\r\n'), uAbsent = path.join(T, 'url_absent.txt'),
    uFich = { VIDE: wr('url_vide.txt', '  \r\n'), DEUX: wr('url_deux.txt', URL_R + '\r\n' + URL_R + '\r\n'), HTTP: wr('url_http.txt', 'http://recette.exemple.invalid/webhook/abc-123_x/def\n'),
      HOTE: wr('url_hote_seul.txt', 'recette.exemple.invalid\n'), QUERY: wr('url_query.txt', URL_R + '?a=1\n'), USER: wr('url_user.txt', 'https://u:p@recette.exemple.invalid/webhook/abc-123_x/def\n'),
      BOUCLE: wr('url_boucle.txt', 'https://127.0.0.1/webhook/abc-123_x/def\n'), SANSWH: wr('url_sans_webhook.txt', 'https://recette.exemple.invalid/autre/abc-123_x/def\n'), POINT: wr('url_point.txt', 'https://recette.exemple.invalid/webhook/abc-123_x/../def\n'),
      UNI: wr('url_unicode.txt', Buffer.from('https://r\u00e9cette.exemple.invalid/webhook/abc-123_x/def\n', 'utf8')), HTTPMAJ: wr('url_maj.txt', 'HTTPS://recette.exemple.invalid/webhook/abc-123_x/def\n') };
  attendu('R1 / OUT-2 : les fichiers d\'URL des tests sont tous des fichiers temporaires (jamais sous restreint)', [uOk, uAbsent, ...Object.values(uFich)].every(f => f.startsWith(T) && !/restreint/i.test(f)));
  const q = s => "'" + s + "'";
  const cas = [ // [id, expression PowerShell de -Webhook (null = omis), fichier, option]
    ['A1', q(URL_R), uOk, ''], ['A2', q('https://RECETTE.exemple.invalid/webhook/abc-123_x/def'), uOk, ''], ['A3', q('https://recette.exemple.invalid:443/webhook/abc-123_x/def'), uOk, ''], ['A4', null, uOk, ''],
    ['B1', q('https://autre.exemple.invalid/webhook/abc-123_x/def'), uOk, ''], ['B2', q('https://recette.exemple.invalid:8443/webhook/abc-123_x/def'), uOk, ''], ['B3', q('https://recette.exemple.invalid/webhook/prod/zzz'), uOk, ''],
    ['B4', q('https://recette.exemple.invalid/webhook/ABC-123_x/def'), uOk, ''], ['B5', q(URL_R + '/'), uOk, ''], ['B6', q('http://recette.exemple.invalid/webhook/abc-123_x/def'), uOk, ''],
    ['B7', q(URL_R + '?a=1'), uOk, ''], ['B8', q('https://u@recette.exemple.invalid/webhook/abc-123_x/def'), uOk, ''], ['B9', q('https://recette.exemple.invalid/webhook/abc-123_x/x/../def'), uOk, ''],
    ['B10', "('https://r' + [char]0xE9 + 'cette.exemple.invalid/webhook/abc-123_x/def')", uOk, ''], ['B11', q('https://recette.exemple.invalid/webhook/abc-123_x/%2e%2e/def'), uOk, ''],
    ['B12', q('https://recette.exemple.invalid./webhook/abc-123_x/def'), uOk, ''], ['B13', q('HTTPS://recette.exemple.invalid/webhook/abc-123_x/def'), uOk, ''], ['B14', q('https://recette.exemple.invalid/webhook/abc-123_x'), uOk, ''],
    ['F0', q(URL_R), uAbsent, ''], ['F0b', null, uAbsent, ''],
    ...Object.entries(uFich).flatMap(([k, f]) => [['F' + k, q(URL_R), f, ''], ['G' + k, null, f, '']]),
    ['T1', q('http://127.0.0.1:1234/webhook/test'), uAbsent, ' -ModeTest'], ['T2', null, uAbsent, ' -ModeTest'], ['T3', q(URL_R), uAbsent, ' -ModeTest'], ['T4', q('http://localhost/webhook/test'), uAbsent, ' -ModeTest']];
  const su = await psS('url_recette', [
    "foreach ($x in @('C:\\NILS\\restreint\\K2\\jeton_faux.txt', 'c:/nils/restreint/k2/sous/jeton_faux.txt')) { try { [void](Resolve-FichierJeton -Fichier $x); Write-Host 'J=accepte' } catch { Write-Host 'J=refuse' } }",
    "foreach ($x in @('C:\\Temp\\fictif.txt', 'C:\\NILS\\restreint\\jeton_campagne.txt', 'C:\\NILS\\restreint\\K2\\..\\autre.txt', 'C:\\NILS\\restreint\\K22\\x.txt', 'C:\\NILS\\campagnes\\jeton.txt')) { try { [void](Resolve-FichierJeton -Fichier $x); Write-Host 'JX=accepte' } catch { Write-Host ('JX=' + $_.Exception.Message) } }",
    "try { [void](Resolve-FichierJeton -Fichier 'C:\\Temp\\fictif.txt' -ModeTest); Write-Host 'JT=accepte' } catch { Write-Host 'JT=refuse' }",
    // N2 : un -FichierJeton relatif (ou lie au dossier courant) est refuse hors -ModeTest ; en -ModeTest il reste admis (jeton fictif)
    "foreach ($x in @('jeton.txt', '.\\jeton.txt', '..\\K2\\jeton_faux.txt', 'K2\\jeton_faux.txt', 'C:jeton_faux.txt', '\\NILS\\restreint\\K2\\jeton_faux.txt', '/NILS/restreint/K2/jeton_faux.txt')) { try { [void](Resolve-FichierJeton -Fichier $x); Write-Host 'N2=accepte' } catch { Write-Host ('N2=' + $_.Exception.Message) } }",
    "try { [void](Resolve-FichierJeton -Fichier 'jeton_relatif.txt' -ModeTest); Write-Host 'N2T=accepte' } catch { Write-Host 'N2T=refuse' }",
    ...cas.map(([id, w, f, opt]) => "try { $r = Resolve-UrlWebhook " + (w === null ? '' : '-Webhook ' + w + ' ') + "-FichierUrl '" + f + "'" + opt + "; Write-Host ('" + id + "=accepte:' + ($r -is [string]) + ':' + ($r.Length)) } catch { Write-Host ('" + id + "=' + $_.Exception.Message) }")]);
  const l1 = su.out.split(/\r?\n/).map(s => s.trim());
  const val = k => l1.filter(l => l.startsWith(k + '=')).map(l => l.slice(k.length + 1));
  const msg = k => val(k)[0] || '';
  // APP-2 / T1 (QUAL-OUT2) : le texte « aucun jeton lu » est exige au niveau unitaire pour chaque refus d'URL (et non plus « aucun jeton lu » OU un message qui commence par REFUS).
  const refuse = (k, motif) => new RegExp(motif).test(msg(k)) && /^REFUS/.test(msg(k)) && /aucun jeton lu/.test(msg(k)) && !/^accepte/.test(msg(k));
  attendu('R1 : hors -ModeTest, -FichierJeton n\'est admis que sous C:\\NILS\\restreint\\K2\\ (calcul de chaine, aucune lecture) ; accepte, y compris en minuscules et avec « / »', val('J').length === 2 && val('J').every(v => v === 'accepte'), su.out + su.err);
  attendu('R1 : hors -ModeTest, refuses avant toute lecture : un fichier hors restreint, restreint hors K2, K2\\..\\autre, un dossier voisin K22, les sorties de campagne ; en -ModeTest un jeton fictif hors restreint reste admis', val('JX').length === 5 && val('JX').every(v => /n est admis que sous C:\\NILS\\restreint\\K2\\/.test(v)) && val('JT')[0] === 'accepte', su.out + su.err);
  attendu('N2 (SEC-NE-20c) : hors -ModeTest, un -FichierJeton relatif ou lie au dossier courant (jeton.txt, .\\x, ..\\x, K2\\x, C:x, \\x, /x) est refuse avant toute lecture ; en -ModeTest un chemin relatif de jeton fictif reste admis', val('N2').length === 7 && val('N2').every(v => /doit etre un chemin absolu/.test(v)) && val('N2T')[0] === 'accepte', su.out + su.err);
  const accepte = k => /^accepte:True:\d+$/.test(msg(k));
  attendu('OUT-2 : URL identique au fichier d\'URL (casse de l\'hote indifferente, port 443 explicite = port effectif 443, fichier avec casse mixte et CRLF) : acceptee ; -Webhook omis : l\'URL du fichier est utilisee', accepte('A1') && accepte('A2') && accepte('A3') && accepte('A4') && msg('A4').endsWith(':' + 'https://Recette.Exemple.Invalid/webhook/abc-123_x/def'.length), su.out + su.err);
  attendu('OUT-2 : hote different, port different (8443), chemin different (webhook de production du meme hote), casse du chemin, barre finale, hote avec point final, chemin tronque : refus « ne correspond pas », avant toute lecture du jeton', ['B1', 'B2', 'B3', 'B4', 'B5', 'B12', 'B14'].every(k => refuse(k, 'ne correspond pas')), ['B1', 'B2', 'B3', 'B4', 'B5', 'B12', 'B14'].map(msg).join(' | '));
  attendu('OUT-2 : -Webhook en http, avec parametre, avec identifiant, avec segment .., avec %2e, en HTTPS majuscule, avec un hote non ASCII : refus de forme (ASCII https://hote[:port]/webhook/chemin)', ['B6', 'B7', 'B8', 'B9', 'B10', 'B11', 'B13'].every(k => refuse(k, 'doit etre une URL https')), ['B6', 'B7', 'B8', 'B9', 'B10', 'B11', 'B13'].map(msg).join(' | '));
  attendu('OUT-2 : fichier d\'URL absent : refus « absent », « aucun jeton lu » (avec ou sans -Webhook) ; fichier vide : refus « vide »', refuse('F0', 'absent') && refuse('F0b', 'absent') && refuse('FVIDE', 'vide') && refuse('GVIDE', 'vide'), ['F0', 'F0b', 'FVIDE', 'GVIDE'].map(msg).join(' | '));
  attendu('OUT-2 : fichier d\'URL mal forme ou contenant autre chose qu\'une URL https (deux lignes, hote seul de l\'ancien fichier d\'hote, http, parametre, identifiant, chemin hors /webhook/, segment .., majuscule du schema, non ASCII) : refus, avec ou sans -Webhook', ['DEUX', 'HTTP', 'HOTE', 'QUERY', 'USER', 'SANSWH', 'POINT', 'UNI', 'HTTPMAJ'].every(k => refuse('F' + k, 'une seule ligne') && refuse('G' + k, 'une seule ligne')), ['DEUX', 'HTTP', 'HOTE', 'QUERY', 'USER', 'SANSWH', 'POINT', 'UNI', 'HTTPMAJ'].map(k => msg('F' + k)).join(' | '));
  attendu('OUT-2 : fichier d\'URL en https mais sur une boucle locale (127.0.0.1) : refuse', refuse('FBOUCLE', 'refusee') && refuse('GBOUCLE', 'refusee'), msg('FBOUCLE'));
  attendu('OUT-2 : en -ModeTest, le fichier d\'URL n\'est pas lu (fichier absent, accepte) ; http://127.0.0.1 et localhost admis ; -Webhook obligatoire ; une URL https y est refusee', accepte('T1') && accepte('T4') && /obligatoire/.test(msg('T2')) && /seule une URL http/.test(msg('T3')), ['T1', 'T2', 'T3', 'T4'].map(msg).join(' | '));
  attendu('OUT-2 : aucun message de refus n\'affiche l\'URL ni un hote (ni celui du webhook, ni celui du fichier, ni 127.0.0.1)', cas.filter(([id]) => !/^(A|T)/.test(id)).every(([id]) => msg(id) !== '' && !/exemple\.invalid|autre\.|abc-123|127\.0\.0\.1/i.test(msg(id))), cas.map(([id]) => id + '=' + msg(id)).filter(s => /exemple\.invalid|abc-123|127\.0\.0\.1/i.test(s)).join(' | '));
  const cc = src('campagne_commun.ps1');
  attendu('N1 (SEC-NE-20c) : comparaison ordinale et ASCII : forme ASCII [A-Za-z0-9.-]+ imposee (-cnotmatch), hote compare sur IdnHost en OrdinalIgnoreCase, chemin en Ordinal (sensible a la casse), schema en -ceq, port effectif', /-cnotmatch '\^https:\/\/\[A-Za-z0-9\.-\]\+/.test(cc) && /\$u\.IdnHost -cnotmatch '\^\[A-Za-z0-9\.-\]\+\$'/.test(cc) && /Hote = \[string\]\$u\.IdnHost/.test(cc) && /OrdinalIgnoreCase\)/.test(cc) && /\[System\.StringComparison\]::Ordinal\)/.test(cc) && /\$w\.Schema -ceq \$ref\.Schema/.test(cc) && /\$w\.Port -eq \$ref\.Port/.test(cc) && /Port = \[int\]\$u\.Port/.test(cc));
  attendu('OUT-2 : fichier d\'URL officiel = C:\\NILS\\restreint\\K2\\url_webhook_recette.txt ; -FichierUrl obligatoire (sans valeur par defaut : aucun test ne peut lire le chemin officiel par omission) ; plus de fichier d\'hote', /FichierUrlOfficiel = 'C:\\NILS\\restreint\\K2\\url_webhook_recette\.txt'/.test(cc) && /Mandatory = \$true\)\]\[string\]\$FichierUrl,/.test(cc) && !/hote_recette|Assert-HoteRecette|FichierHoteOfficiel/.test(cc));
  for (const [nom, script, cible] of [['campagne.ps1', 'campagne.ps1', fT], ['dialoguer.ps1', 'dialoguer.ps1', fD0]]) {
    const x = await ps(script, ['-Campagne', cible, '-GoRef', 'GO_CAMP_r1a', '-Webhook', URL_R, '-FichierJeton', fJeton, '-RacineSorties', SORT]);
    attendu('R1 : ' + nom + ' hors -ModeTest avec un -FichierJeton hors C:\\NILS\\restreint\\K2\\ : code 1, refus clair avant toute lecture (ni jeton, ni fichier d\'URL, ni verrou, ni sortie)', x.code === 1 && /n est admis que sous C:\\NILS\\restreint\\K2\\/.test(x.out + x.err) && !(x.out + x.err).includes(TOKEN) && !fs.existsSync(SORT), (x.out + x.err).slice(0, 300));
    const x2 = await ps(script, ['-Campagne', cible, '-GoRef', 'GO_CAMP_n2a', '-Webhook', URL_R, '-FichierJeton', 'jeton_relatif.txt', '-RacineSorties', SORT]);
    attendu('N2 : ' + nom + ' hors -ModeTest avec un -FichierJeton relatif : code 1, « chemin absolu », avant toute lecture (ni fichier d\'URL, ni jeton, ni sortie)', x2.code === 1 && /doit etre un chemin absolu/.test(x2.out + x2.err) && !fs.existsSync(SORT), (x2.out + x2.err).slice(0, 300));
    const s = src(script);
    attendu('OUT-2 : ' + nom + ' : -Webhook facultatif ; ordre Test-UrlWebhook, Resolve-FichierJeton, Resolve-UrlWebhook (fichier officiel passe explicitement), Lire-Jeton : l\'URL est controlee avant toute lecture du jeton', !/Mandatory = \$true\)\]\[string\]\$Webhook/.test(s) && /\[string\]\$Webhook,/.test(s) && s.indexOf('Test-UrlWebhook') < s.indexOf('Resolve-FichierJeton -Fichier') && s.indexOf('Resolve-FichierJeton -Fichier') < s.indexOf('Resolve-UrlWebhook -Webhook') && s.indexOf('Resolve-UrlWebhook -Webhook') < s.indexOf('Lire-Jeton -Fichier') && /\$Webhook = Resolve-UrlWebhook -Webhook \$Webhook -FichierUrl \$script:FichierUrlOfficiel -ModeTest:\$ModeTest/.test(s) && !/Assert-HoteRecette/.test(s));
    const xm = await ps(script, ['-Campagne', cible, '-GoRef', 'GO_CAMP_m1a', '-FichierJeton', fJeton, '-ModeTest', '-RacineSorties', SORT]);
    attendu('OUT-2 : ' + nom + ' -ModeTest sans -Webhook : refus (code 1), rien de reel lu, aucune sortie', xm.code === 1 && /-Webhook est obligatoire/.test(xm.out + xm.err) && !fs.existsSync(SORT), (xm.out + xm.err).slice(0, 300));
  }

  // -- OUT-2 / O1 (QUAL-OUT1-R1) : banc au niveau des SCRIPTS sur une COPIE de outils\ dont les constantes officielles sont redirigees vers des chemins temporaires. Rien n'est lu ni cree sous C:\NILS\restreint : la copie ne contient plus aucun chemin officiel (verifie ci-dessous), et le banc ne tourne que si cette verification passe. Aucun reseau : tous les cas sont refuses avant la requete, ou s'arretent a « jeton introuvable ».
  const B = path.join(fs.realpathSync.native(T), 'banc'), outB = path.join(B, 'depot', 'outils'), restB = path.join(B, 'restreint'), k2B = path.join(restB, 'K2'), sortB = path.join(B, 'campagnes');
  fs.mkdirSync(outB, { recursive: true }); fs.mkdirSync(k2B, { recursive: true });
  const redirections = [["$script:RacineSortiesOfficielle = 'C:\\NILS\\campagnes'", sortB], ["$script:FichierJetonOfficiel = 'C:\\NILS\\restreint\\K2\\jeton_campagne.txt'", path.join(k2B, 'jeton_campagne.txt')], ["$script:DossierRestreint = 'C:\\NILS\\restreint'", restB],
    ["$script:DossierJetonRecette = 'C:\\NILS\\restreint\\K2'", k2B], ["$script:FichierUrlOfficiel = 'C:\\NILS\\restreint\\K2\\url_webhook_recette.txt'", path.join(k2B, 'url_webhook_recette.txt')]];
  redirections.push(["$RacineSorties = 'C:\\NILS\\campagnes'", sortB]);   // valeur par defaut du parametre -RacineSorties des deux scripts (une redirection par fichier)
  let nRed = 0;
  for (const f of ['campagne_commun.ps1', 'campagne.ps1', 'dialoguer.ps1']) {
    let s = src(f);
    for (const [ancien, chemin] of redirections) { const nouveau = ancien.replace(/'.*'$/, () => "'" + chemin + "'"); if (s.includes(ancien)) { s = s.replace(ancien, () => nouveau); nRed++; } }
    fs.writeFileSync(path.join(outB, f), s, 'ascii');
  }
  const sansCommentaires = t => t.replace(/<#[\s\S]*?#>/g, '').split(/\r?\n/).filter(l => !/^\s*#/.test(l)).map(l => l.replace(/\s+#\s.*$/, '')).join('\n');
  const copieSure = nRed === 7 &&['campagne_commun.ps1', 'campagne.ps1', 'dialoguer.ps1'].every(f => !/NILS\\(restreint|campagnes)/i.test(sansCommentaires(fs.readFileSync(path.join(outB, f), 'utf8'))));
  attendu('O1 : banc : 7 redirections (5 constantes officielles de campagne_commun.ps1 + la valeur par defaut de -RacineSorties dans chacun des deux scripts) vers des chemins temporaires dans la copie ; la copie du code ne contient plus aucun chemin C:\\NILS\\restreint ni C:\\NILS\\campagnes hors commentaires (garde : sinon le banc ne tourne pas)', copieSure, 'redirections=' + nRed);
  if (copieSure) {
    const fUrlB = path.join(k2B, 'url_webhook_recette.txt'), fJetonB = path.join(k2B, 'jeton_campagne.txt'), CANARI = 'CANARI-' + crypto.randomBytes(16).toString('hex');
    const bps = (script, cible, extra) => psFichier(path.join(outB, script), ['-Campagne', cible, '-GoRef', 'GO_CAMP_o1b', '-RacineSorties', sortB, ...extra]);
    const sans = x => !(x.out + x.err).includes(CANARI) && !/exemple\.invalid|abc-123/i.test(x.out + x.err) && !fs.existsSync(sortB);
    const wU = s => fs.writeFileSync(fUrlB, s);
    for (const [nom, script, cible] of [['campagne.ps1', 'campagne.ps1', fT], ['dialoguer.ps1', 'dialoguer.ps1', fD0]]) {
      fs.rmSync(fUrlB, { force: true }); fs.rmSync(fJetonB, { force: true });
      let x = await bps(script, cible, ['-Webhook', URL_R]);
      attendu('O1 banc ' + nom + ' : fichier d\'URL absent, jeton absent : code 1, refus d\'URL (« absent », « aucun jeton lu »), jamais « introuvable » (l\'URL est controlee AVANT Lire-Jeton), aucune sortie', x.code === 1 && /URL de recette absent/.test(x.out + x.err) && /aucun jeton lu/.test(x.out + x.err) && !/introuvable/.test(x.out + x.err) && sans(x), (x.out + x.err).slice(0, 300));
      fs.writeFileSync(fJetonB, CANARI + '\n'); wU(URL_R + '\n');
      for (const [libelle, args, motif] of [['hote different', ['-Webhook', 'https://autre.exemple.invalid/webhook/abc-123_x/def'], 'ne correspond pas'], ['port different', ['-Webhook', 'https://recette.exemple.invalid:8443/webhook/abc-123_x/def'], 'ne correspond pas'],
        ['chemin different (webhook de production du meme hote)', ['-Webhook', 'https://recette.exemple.invalid/webhook/prod/zzz'], 'ne correspond pas'], ['schema http', ['-Webhook', 'http://recette.exemple.invalid/webhook/abc-123_x/def'], 'https'], ['parametre dans l\'URL', ['-Webhook', URL_R + '?jeton=abc'], 'parametre']]) {
        x = await bps(script, cible, args);
        attendu('O1 banc ' + nom + ' : ' + libelle + ' (jeton canari present, fichier d\'URL valide) : code 1, refus avant toute lecture du jeton, canari et URL jamais affiches, aucune sortie', x.code === 1 && new RegExp(motif).test(x.out + x.err) && !/introuvable/.test(x.out + x.err) && sans(x), (x.out + x.err).slice(0, 300));
      }
      for (const [libelle, contenu] of [['vide', ''], ['hote seul (ancien format)', 'recette.exemple.invalid\n'], ['deux lignes', URL_R + '\n' + URL_R + '\n'], ['http', 'http://recette.exemple.invalid/webhook/abc-123_x/def\n'], ['hors /webhook/', 'https://recette.exemple.invalid/autre/abc-123_x/def\n']]) {
        wU(contenu);
        for (const args of [['-Webhook', URL_R], []]) {
          x = await bps(script, cible, args);
          attendu('O1 banc ' + nom + ' : fichier d\'URL ' + libelle + (args.length ? ' avec -Webhook' : ' sans -Webhook') + ' : code 1, refus, jeton canari jamais lu ni affiche, aucune sortie', x.code === 1 && /aucun jeton lu/.test(x.out + x.err) && !/introuvable/.test(x.out + x.err) && sans(x), (x.out + x.err).slice(0, 300));
        }
      }
      // temoins positifs : URL egale (casse de l'hote, port 443 explicite) ou -Webhook omis : le controle d'URL passe, la chaine s'arrete a Lire-Jeton (jeton absent) sans requete
      wU(URL_R + '\n'); fs.rmSync(fJetonB, { force: true });
      for (const [libelle, args] of [['-Webhook identique', ['-Webhook', URL_R]], ['-Webhook identique (hote en majuscules, port 443)', ['-Webhook', 'https://RECETTE.exemple.invalid:443/webhook/abc-123_x/def']], ['-Webhook omis (URL du fichier)', []]]) {
        const n1 = REQUETES.length; x = await bps(script, cible, args);
        attendu('O1 banc ' + nom + ' temoin positif (' + libelle + ') : l\'URL passe, la chaine continue jusqu\'a Lire-Jeton (« introuvable », jeton absent), code 1, aucune requete, aucune sortie', x.code === 1 && /fichier de jeton introuvable/.test(x.out + x.err) && REQUETES.length === n1 && !fs.existsSync(sortB), (x.out + x.err).slice(0, 300));
      }
      x = await bps(script, cible, ['-Webhook', URL_R, '-FichierJeton', 'jeton_relatif.txt']);
      attendu('O1 banc ' + nom + ' : N2 -FichierJeton relatif : code 1, « chemin absolu », avant le fichier d\'URL', x.code === 1 && /doit etre un chemin absolu/.test(x.out + x.err) && sans(x), (x.out + x.err).slice(0, 300));
      x = await bps(script, cible, ['-Webhook', URL_R, '-FichierJeton', fJeton]);
      attendu('O1 banc ' + nom + ' : -FichierJeton hors du K2 du banc : code 1, refus avant le fichier d\'URL', x.code === 1 && /n est admis que sous/.test(x.out + x.err) && sans(x), (x.out + x.err).slice(0, 300));
    }
  }
  const sl4 = await psS('l4', ["Write-Host ('C1=' + (Get-Centile ([double[]]@(0)) 0.5))", "$s = Get-Stats ([double[]]@(0)); Write-Host ('S1=' + $s.n + '/' + $s.p50 + '/' + $s.p90 + '/' + $s.p95 + '/' + $s.max)",
    "$e = Get-Centile ([double[]]@()) 0.5; Write-Host ('E1=' + $(if ($null -eq $e) { 'null' } else { 'valeur' }))", "Write-Host ('M1=' + (Get-Centile ([double[]]@(5, 1, 3)) 0.5) + '/' + (Get-Centile ([double[]]@(5, 1, 3)) 0.95))",
    "$l = Get-LatenceParType -Lignes @([pscustomobject]@{ ok = $true; type_tour = 'sans_competence'; ms = 0; appelant_ms = 0 }); Write-Host ('L1=' + $l['tous'].client_ms.n + '/' + $l['tous'].client_ms.p50 + '/' + $l['tous'].client_ms.max + '/' + $l['sans_competence'].appelant_ms.p50)"]);
  const l4 = sl4.out.split(/\r?\n/).map(s => s.trim());
  attendu('L4 : Get-Centile et Get-Stats d\'une série d\'une seule valeur égale à 0 rendent 0 (et non null) : p50, p90, p95, max à 0 ; série vide = null ; série normale inchangée ; latence par type avec une seule mesure à 0', l4.includes('C1=0') && l4.includes('S1=1/0/0/0/0') && l4.includes('E1=null') && l4.includes('M1=3/5') && l4.includes('L1=1/0/0/0'), sl4.out + sl4.err);

  // -- passage complet
  r = await ps('campagne.ps1', ['-Campagne', fT, '-GoRef', 'GO_CAMP_tst1', ...base]);
  const dir1 = dernier(path.join(SORT, 'CAMP-TEST-01'));
  const syn = lireJson(path.join(dir1, 'synthese.json'));
  // P1 : S1 2 tours, S2 3 tours (LLMCOMP au tour 2), S3 ignoré, S4 : tour 1 ok, tour 2 refus indirect (conversation interrompue) -> 2 ; total par passe 7 ; 2 passes = 14
  attendu('campagne.ps1 : 14 tours (7 par passe), S3 ignoré, conversation INDIRECT interrompue et campagne poursuivie, code 0', r.code === 0 && syn.tours_joues === 14 && syn.arret === null && syn.scenarios_ignores_prerequis[0] === 'S3', r.out + r.err + JSON.stringify(syn.erreurs));
  attendu('campagne.ps1 : erreurs comptées par code (2 x garde_indirect_non_tarife) ; 12 tours aboutis', syn.erreurs.length === 1 && syn.erreurs[0].code === 'garde_indirect_non_tarife' && syn.erreurs[0].n === 2 && syn.tours_ok === 12);
  const coutAttendu = 12 * 0.01 + 2 * BORNE /*LLMCOMP x2 passes : 1 appel modèle estimé à la borne*/ + 2 * 2 * BORNE /*erreur de garde : 2 étapes estimées x2 passes*/;
  attendu('campagne.ps1 : coût total = mesuré + estimé aux bornes, sans forfait (' + coutAttendu.toFixed(2) + ') ; cumul du registre de l\'enveloppe identique', proche(syn.cout_total_usd, coutAttendu) && proche(syn.cumul_registre_usd, coutAttendu), syn.cout_total_usd + ' / ' + syn.cumul_registre_usd);
  attendu('campagne.ps1 : coût par catégorie (mesuré 0,12 ; calculé 0 ; estimé 0,72 ; inconnu 0)', proche(syn.cout_par_categorie.mesure_usd, 0.12) && syn.cout_par_categorie.calcule_usd === 0 && proche(syn.cout_par_categorie.estime_usd, 6 * BORNE) && syn.cout_par_categorie.inconnu_n === 0 && proche(syn.cout_par_categorie.total_usd, coutAttendu), JSON.stringify(syn.cout_par_categorie));
  const cv = syn.cout_par_conversation, cvS2 = cv.find(x => x.passe === 'P1' && x.scenario === 'S2');
  attendu('campagne.ps1 : coût par conversation (6 conversations ; P1 S2 : 3 tours, 0,03 mesuré + 0,12 estimé)', cv.length === 6 && cvS2.tours === 3 && proche(cvS2.mesure_usd, 0.03) && proche(cvS2.estime_usd, BORNE) && proche(cvS2.total_usd, 0.03 + BORNE), JSON.stringify(cv));
  const lat = syn.latence_aboutis_par_type;
  attendu('campagne.ps1 : latence sur les seuls tours aboutis, par type : tous (12), une compétence (10), plusieurs (2) ; p50, p90, p95, max', lat.tous.client_ms.n === 12 && lat.une_competence.client_ms.n === 10 && lat.plusieurs_competences.client_ms.n === 2 && lat.sans_competence.client_ms.n === 0 && lat.complement.client_ms.n === 0
    && ['p50', 'p90', 'p95', 'max'].every(k => typeof lat.tous.client_ms[k] === 'number') && lat.tous.client_ms.p50 <= lat.tous.client_ms.p90 && lat.tous.client_ms.p90 <= lat.tous.client_ms.p95 && lat.tous.client_ms.p95 <= lat.tous.client_ms.max && lat.tous.appelant_ms.n === 12 && lat.sans_competence.client_ms.p50 === null, JSON.stringify(lat.tous));
  const fichiers = toutLire(dir1);
  attendu('sorties : un fichier par tour, synthèse, rapport, journal, plan ; verrou libéré à la fin', fichiers.filter(f => /tours[\\/]P\d[\\/]S\d_T\d\d\.json$/.test(f)).length === 14 && ['synthese.json', 'rapport.md', 'journal.log', 'plan.json'].every(n => fs.existsSync(path.join(dir1, n))) && !fs.existsSync(path.join(SORT, 'CAMP-TEST-01', 'verrou.lock')));
  const t = lireJson(path.join(dir1, 'tours', 'P2', 'S2_T02.json'));
  attendu('E4 : fichier de tour = client (message, passe, scénario, rang, profil, type de tour, latence client, enveloppe) + réponse brute conservée', t.client.message === 'Un exercice LLMCOMP' && t.client.passe === 'P2' && t.client.scenario === 'S2' && t.client.rang === 2 && t.client.profil === 'demo_selection' && t.client.type_tour === 'plusieurs_competences' && typeof t.client.latence_client_ms === 'number' && t.client.enveloppe === 'ENV-TEST' && t.client.ok === true);
  attendu('sortie d\'un tour : texte, traces.v04, journal du plan, besoins, mémoire, chiffres, compétences, latence, coût, session, tout en UTF-8', t.reponse.texte === 'Reponse simulee 2' && t.reponse.traces_v04 && t.reponse.journal_plan && t.reponse.besoins && t.reponse.memoire && t.reponse.chiffres_utilises && t.reponse.competences.length === 2 && t.reponse.latence_ms && proche(t.reponse.cout.estime_usd, BORNE) && t.reponse.session_apres.preferences.length >= 1 && t.reponse.drapeaux.selection_v04 === true);
  const tErr = lireJson(path.join(dir1, 'tours', 'P1', 'S4_T02.json'));
  attendu('E4 : le message d\'un tour en erreur n\'est pas perdu (fichier de tour : message + erreur)', tErr.client.message === 'Un exercice INDIRECT' && tErr.client.ok === false && tErr.reponse.erreur.code === 'garde_indirect_non_tarife');
  attendu('requêtes : jeton présent dans l\'en-tête X-NILS-Campagne à chaque requête, en JSON UTF-8, jamais dans l\'URL ; enveloppe de la campagne dans le corps', REQUETES.slice(n0).every(q => q.jeton_ok && /utf-8/i.test(q.content_type || '') && q.url === '/webhook/test' && q.enveloppe === 'ENV-TEST'));
  const S2 = ENTREES.filter(e => /^camp-CAMP-TEST-01-.*-p1-s2-/.test(e.client_msg_id));
  attendu('multitour : tour_id 1, 2, 3 ; la session et l\'historique du tour précédent sont portés (historique 0, 1, 2)', S2.length === 3 && S2.map(e => e.tour_id).join() === '1,2,3' && S2.map(e => e.historique.length).join() === '0,1,2' && S2[1].session.preferences && S2[1].session.preferences.length === 1, JSON.stringify(S2.map(e => e.historique.length)));
  attendu('requêtes : aucun champ hors contrat d\'appel (pas de drapeaux libres, identité, memoire_e1), profil du passage respecté', ENTREES.every(e => !('memoire_e1' in e) && e.chaine[0] === 'banc' && e.garde_budget.enveloppe_usd === 5 && e.garde_budget.restant_usd <= 5) && ENTREES.some(e => e.v04.drapeaux.selection_v04 === true) && ENTREES.some(e => !e.v04.drapeaux.selection_v04));
  const tout = fichiers.map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err;
  attendu('le jeton n\'apparaît ni dans les sorties, ni dans le journal, ni dans l\'affichage', !tout.includes(TOKEN) && !/jeton_test|X-NILS-Campagne:/.test(fs.readFileSync(path.join(dir1, 'journal.log'), 'utf8')));
  attendu('le journal ne contient aucun texte de message ni de réponse', !/Bonjour|exercice de putting|Reponse simulee|LLMCOMP/.test(fs.readFileSync(path.join(dir1, 'journal.log'), 'utf8')));
  attendu('rapport.md : enveloppe, coût par catégorie, latence p50 p90 p95 max', /ENV-TEST/.test(fs.readFileSync(path.join(dir1, 'rapport.md'), 'utf8')) && /Par categorie/.test(fs.readFileSync(path.join(dir1, 'rapport.md'), 'utf8')) && /p90/.test(fs.readFileSync(path.join(dir1, 'rapport.md'), 'utf8')));

  // -- plafond de l'enveloppe (côté registre)
  const fP = camp('CAMP-TEST-PLAF', { campagne: 'CAMP-TEST-PLAF', enveloppe: 'ENV-PLAF', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'])] });
  r = await ps('campagne.ps1', ['-Campagne', fP, '-GoRef', 'GO_CAMP_tst2', ...base]);
  const s2 = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-PLAF')), 'synthese.json'));
  attendu('plafond de l\'enveloppe côté registre : refus au 5e tour (cumul 0,04 >= plafond 0,035), arrêt plafond_enveloppe_atteint, code 2', r.code === 2 && s2.arret === 'refus:plafond_enveloppe_atteint' && s2.tours_joues === 5 && s2.tours_ok === 4, r.out + r.err + s2.arret);
  // -- OUT-1 (b) coût prévisionnel : le tour à venir est refusé AVANT l'appel quand cumul + estimation (0,36) dépasserait le plafond de l'enveloppe, sans coût, avec un code distinct
  const fPv = camp('CAMP-TEST-PREV', { campagne: 'CAMP-TEST-PREV', enveloppe: 'ENV-PREV', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', Array.from({ length: 20 }, (_, i) => 'pv' + (i + 1)))] });
  const nPvE = ENTREES.length, nPvR = REGISTRE.length;
  r = await ps('campagne.ps1', ['-Campagne', fPv, '-GoRef', 'GO_CAMP_pv1', ...base]);
  const dPv = dernier(path.join(SORT, 'CAMP-TEST-PREV')), sPv = lireJson(path.join(dPv, 'synthese.json'));
  const tPv = lireJson(path.join(dPv, 'tours', 'P1', 'S1_T18.json'));
  attendu('prévisionnel (script) : plafond 0,525, tours de 0,01 : 17 tours aboutis (cumul 0,17 ; 0,16 + 0,36 <= 0,525), le 18e refusé AVANT l\'appel (0,17 + 0,36 > 0,525), arrêt refus:cout_previsionnel_depasse, code 2', r.code === 2 && sPv.tours_joues === 18 && sPv.tours_ok === 17 && sPv.arret === 'refus:cout_previsionnel_depasse' && sPv.lignes[17].refus === 'cout_previsionnel_depasse', r.out + r.err + sPv.arret);
  attendu('prévisionnel (script) : le refus ne coûte rien : aucun appel du conducteur au 18e tour (17 entrées), aucune ligne de registre (17), coût de la ligne refusée 0, coût total 0,17 ; code distinct de plafond_enveloppe_atteint', ENTREES.length === nPvE + 17 && REGISTRE.length === nPvR + 17 && sPv.lignes[17].cout_usd === 0 && proche(sPv.cout_total_usd, 0.17) && tPv.reponse.refus === 'cout_previsionnel_depasse' && !('cout' in tPv.reponse) && proche(tPv.reponse.campagne_registre.cout_previsionnel_usd, 0.36), JSON.stringify(tPv.reponse));
  // -- OUT-1 (a) alerte à 80 % de l'enveloppe : non bloquante, affichée, écrite dans synthese.json, rapport.md et le journal, marqueur final
  const fAl = camp('CAMP-TEST-ALERT', { campagne: 'CAMP-TEST-ALERT', enveloppe: 'ENV-ALERT', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', Array.from({ length: 14 }, (_, i) => 'al' + (i + 1)))] });
  r = await ps('campagne.ps1', ['-Campagne', fAl, '-GoRef', 'GO_CAMP_al1', ...base]);
  const dAl = dernier(path.join(SORT, 'CAMP-TEST-ALERT')), sAl = lireJson(path.join(dAl, 'synthese.json'));
  const tAl7 = lireJson(path.join(dAl, 'tours', 'P1', 'S1_T07.json')), tAl8 = lireJson(path.join(dAl, 'tours', 'P1', 'S1_T08.json'));
  attendu('alerte (script) : plafond 0,1, tours de 0,01 : pas d\'alerte au tour 7 (0,07), alerte au tour 8 (0,08 = 80 %) ; NON bloquante : les tours 8, 9 et 10 sont joués, la campagne s\'arrête au plafond (refus plafond_enveloppe_atteint au tour 11, code 2)', r.code === 2 && tAl7.reponse.alerte_enveloppe === null && tAl8.reponse.alerte_enveloppe && tAl8.reponse.alerte_enveloppe.enveloppe === 'ENV-ALERT' && sAl.tours_ok === 10 && sAl.tours_joues === 11 && sAl.lignes.slice(7, 10).every(l => l.ok === true) && sAl.arret === 'refus:plafond_enveloppe_atteint', r.out + r.err + sAl.arret);
  attendu('alerte (script) : affichée une fois, clairement (« >>> ALERTE 80 % : enveloppe ENV-ALERT ... »), puis marqueur final ALERTE_ENVELOPPE_80_POURCENT ... A REMONTER A ZEUS en dernière ligne', (r.out.match(/>>> ALERTE 80 %/g) || []).length === 1 && />>> ALERTE 80 % : enveloppe ENV-ALERT a 80 % \(cumul 0\.08 USD sur un plafond de 0\.1 USD/.test(r.out) && /Non bloquante : la campagne continue jusqu au plafond/.test(r.out) && /^ALERTE_ENVELOPPE_80_POURCENT enveloppe=ENV-ALERT cumul_usd=0\.1 plafond_usd=0\.1 : A REMONTER A ZEUS/.test(r.out.trim().split(/\r?\n/).pop()), r.out);
  attendu('alerte (script) : écrite dans synthese.json (alerte_enveloppe : enveloppe, cumul, plafond, pourcentage), rapport.md et journal.log', sAl.alerte_enveloppe && sAl.alerte_enveloppe.enveloppe === 'ENV-ALERT' && sAl.alerte_enveloppe.plafond_usd === 0.1 && /Alerte a 80 % de l enveloppe : ALERTE 80 % : enveloppe ENV-ALERT/.test(fs.readFileSync(path.join(dAl, 'rapport.md'), 'utf8')) && /ALERTE_80 enveloppe=ENV-ALERT/.test(fs.readFileSync(path.join(dAl, 'journal.log'), 'utf8')) && /ALERTE_80 enveloppe=ENV-ALERT cumul=0\.1 plafond=0\.1/.test(fs.readFileSync(path.join(dAl, 'journal.log'), 'utf8').trim().split(/\r?\n/).pop()));
  const fAl2 = camp('CAMP-TEST-ALERT2', { campagne: 'CAMP-TEST-ALERT2', enveloppe: 'ENV-ALERT2', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', Array.from({ length: 9 }, (_, i) => 'bl' + (i + 1)))] });
  r = await ps('campagne.ps1', ['-Campagne', fAl2, '-GoRef', 'GO_CAMP_al2', ...base]);
  const sAl2 = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-ALERT2')), 'synthese.json'));
  attendu('alerte (script) : campagne menée à son terme avec alerte (9 tours sur un plafond de 0,1 : 90 %) = code 0, aucun arrêt, marqueur final présent : l\'alerte ne bloque rien', r.code === 0 && sAl2.arret === null && sAl2.tours_ok === 9 && sAl2.alerte_enveloppe && sAl2.alerte_enveloppe.pourcentage === 90 && /^ALERTE_ENVELOPPE_80_POURCENT enveloppe=ENV-ALERT2 /.test(r.out.trim().split(/\r?\n/).pop()), r.out + r.err);
  attendu('alerte (script) : aucune alerte sous 80 % (passage complet de CAMP-TEST-01, enveloppe de 5 USD) : synthese.alerte_enveloppe null, rapport « aucune », journal sans ALERTE', syn.alerte_enveloppe === null && /Alerte a 80 % de l enveloppe : aucune/.test(fs.readFileSync(path.join(dir1, 'rapport.md'), 'utf8')) && !/ALERTE/.test(fs.readFileSync(path.join(dir1, 'journal.log'), 'utf8')));
  // -- version inattendue
  const fV = camp('CAMP-TEST-VERS', { campagne: 'CAMP-TEST-VERS', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['b1', 'BADVERSION', 'b3'])] });
  r = await ps('campagne.ps1', ['-Campagne', fV, '-GoRef', 'GO_CAMP_tst3', ...base]);
  const s3 = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-VERS')), 'synthese.json'));
  attendu('version de v04 inattendue : arrêt immédiat (version_v04_inattendue), code 2', r.code === 2 && s3.arret === 'version_v04_inattendue' && s3.tours_joues === 2, r.out + r.err);
  // -- B3 : coût non mesuré
  const fB3 = camp('CAMP-TEST-B3', { campagne: 'CAMP-TEST-B3', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['c1', 'Un exercice INCONNU', 'c3'])] });
  r = await ps('campagne.ps1', ['-Campagne', fB3, '-GoRef', 'GO_CAMP_tst6', ...base]);
  const sB3 = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-B3')), 'synthese.json'));
  attendu('B3 : tour abouti dont un élément de coût est inconnu (modèle d\'étape sans tarif) : arrêt cout_non_mesure, code 2, rien après', r.code === 2 && sB3.arret === 'cout_non_mesure' && sB3.tours_joues === 2 && sB3.lignes[1].cout_inconnu_n === 1 && sB3.lignes[1].arrets[0] === 'cout_non_mesure' && sB3.cout_par_categorie.inconnu_n === 1, r.out + r.err + sB3.arret);
  const fB3c = camp('CAMP-TEST-B3C', { campagne: 'CAMP-TEST-B3C', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['d1', 'Un exercice SANSCOUT', 'd3'])] });
  r = await ps('campagne.ps1', ['-Campagne', fB3c, '-GoRef', 'GO_CAMP_tst7', ...base]);
  const sB3c = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-B3C')), 'synthese.json'));
  attendu('B3 : tour abouti sans bloc de coût dans la réponse : arrêt cout_non_mesure, code 2', r.code === 2 && sB3c.arret === 'cout_non_mesure' && sB3c.tours_joues === 2, r.out + r.err + sB3c.arret);
  // -- E7 (QUAL-S2b) : appel modèle d'une compétence sans jetons rendus (forme réelle : haiku_in / haiku_out à 0) = coût inconnu = B3
  const fLz = camp('CAMP-TEST-LLMZ', { campagne: 'CAMP-TEST-LLMZ', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['z1', 'Un exercice LLMZERO', 'z3'])] });
  r = await ps('campagne.ps1', ['-Campagne', fLz, '-GoRef', 'GO_CAMP_lz1', ...base]);
  const sLz = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-LLMZ')), 'synthese.json'));
  attendu('E7 (script) : tour abouti dont une compétence a appelé un modèle sans jetons rendus (haiku 0 / 0) : coût inconnu (jamais 0 compté), arrêt cout_non_mesure (B3), code 2, rien après', r.code === 2 && sLz.arret === 'cout_non_mesure' && sLz.tours_joues === 2 && sLz.lignes[1].cout_inconnu_n === 1 && sLz.lignes[1].arrets[0] === 'cout_non_mesure' && sLz.cout_par_categorie.inconnu_n === 1 && sLz.cout_par_categorie.calcule_usd === 0 && proche(sLz.lignes[1].cout_usd, 0.01), r.out + r.err + sLz.arret);
  // -- C2 : embedding non tarifé = interruption de conversation, campagne poursuivie
  const fEmb = camp('CAMP-TEST-EMB', { campagne: 'CAMP-TEST-EMB', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['e1', 'Un exercice EMBED', 'jamais envoye']), un('S2', ['f1', 'f2'])] });
  r = await ps('campagne.ps1', ['-Campagne', fEmb, '-GoRef', 'GO_CAMP_tst8', ...base]);
  const sEmb = lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-EMB')), 'synthese.json'));
  attendu('C2 : garde_embedding_non_tarife interrompt la conversation, la campagne continue (4 tours, aucun arrêt, code 0), élément inconnu compté', r.code === 0 && sEmb.arret === null && sEmb.tours_joues === 4 && sEmb.tours_ok === 3 && sEmb.erreurs[0].code === 'garde_embedding_non_tarife' && sEmb.cout_par_categorie.inconnu_n === 1, r.out + r.err + JSON.stringify(sEmb.erreurs));
  // -- enveloppe du fichier
  const fE = camp('ENV-TEST', { campagne: 'CAMP-TEST-01', enveloppe_usd: 0.03, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['c1', 'c2', 'c3', 'c4'])] });
  r = await ps('campagne.ps1', ['-Campagne', fE, '-GoRef', 'GO_CAMP_tst4', ...base, '-MaxTours', '0']);
  attendu('estimation haute au-dessus de 120 % de l\'enveloppe : refus avant tout appel', r.code !== 0 && /20 %/.test(r.out + r.err), r.out + r.err);
  // -- mauvais jeton
  const nAvant = ENTREES.length;
  r = await ps('campagne.ps1', ['-Campagne', fT, '-GoRef', 'GO_CAMP_tst5', '-Webhook', URL, '-FichierJeton', fMauvais, '-ModeTest', '-RacineSorties', SORT]);
  const mauvaisTxt = fs.readFileSync(fMauvais, 'utf8');
  const dirM = dernier(path.join(SORT, 'CAMP-TEST-01'));
  const sM = lireJson(path.join(dirM, 'synthese.json'));
  attendu('jeton refusé par le webhook (403) : arrêt acces_refuse, aucun appel du conducteur, jeton absent des sorties', r.code === 2 && sM.arret === 'acces_refuse' && ENTREES.length === nAvant && !toutLire(dirM).map(f => fs.readFileSync(f, 'utf8')).join(r.out + r.err).includes(mauvaisTxt), r.out + r.err);

  // E6 : le test ci-dessus (acces_refuse) est étendu : le jeton fictif (bon et mauvais) est absent de TOUS les fichiers (tours, synthese.json, rapport.md, journal.log, plan.json) et de la console
  const filesM = toutLire(dirM);
  attendu('E6 : refus acces_refuse (403) : ni le mauvais jeton ni le jeton valide dans les fichiers de tour, synthese.json, rapport.md, journal.log, ni dans la console', ['synthese.json', 'rapport.md', 'journal.log'].every(n => filesM.some(f => path.basename(f) === n)) && !(filesM.map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err).includes(mauvaisTxt.trim()) && !(filesM.map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err).includes(TOKEN));

  // -- SEC-NE-20 E4 : les trois refus d'échéance arrêtent campagne.ps1 (code 2) et dialoguer.ps1, avec le message ; aucun tour de plus ; ni registre ni conducteur atteints ; jeton absent des sorties (E6)
  const fEch = camp('CAMP-TEST-ECH', { campagne: 'CAMP-TEST-ECH', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['g1', 'g2', 'g3'])] });
  const fEchD = camp('CAMP-TEST-ECHD', { campagne: 'CAMP-TEST-ECHD', enveloppe: 'ENV-KRIS', mode: 'dialogue', enveloppe_usd: 10, profil_par_defaut: 'demo', passes: [], scenarios: [] });
  const fMe = path.join(T, 'messages_ech.txt'); fs.writeFileSync(fMe, 'un\ndeux\ntrois\n', 'utf8');
  const MSG_ECH = 'canal de campagne expire ou sans echeance : revenir a ZEUS';
  const echeanceNormale = PARAMS_TEST.ouvert_jusqu_au;
  for (const [code, val] of [['canal_sans_echeance', null], ['canal_expire', '2020-01-01T00:00:00Z'], ['echeance_trop_lointaine', dans(8 * JOUR)]]) {
    PARAMS_TEST.ouvert_jusqu_au = val;
    let nR = REQUETES.length, nE = ENTREES.length, nG = REGISTRE.length;
    r = await ps('campagne.ps1', ['-Campagne', fEch, '-GoRef', 'GO_CAMP_ech1', ...base]);
    const dE = dernier(path.join(SORT, 'CAMP-TEST-ECH')), sE = lireJson(path.join(dE, 'synthese.json')), fE = toutLire(dE);
    attendu('E4 campagne.ps1 : ' + code + ' = arrêt code 2, message « ' + MSG_ECH + ' », un seul tour tenté (aucun tour de plus), ni conducteur ni registre atteints, coût 0', r.code === 2 && r.out.includes(MSG_ECH) && sE.arret === 'refus:' + code && sE.tours_joues === 1 && sE.tours_ok === 0 && sE.lignes[0].refus === code && sE.lignes[0].cout_usd === 0 && REQUETES.length === nR + 1 && ENTREES.length === nE && REGISTRE.length === nG, r.out + r.err + sE.arret);
    attendu('E6 : refus ' + code + ' : jeton fictif absent des fichiers de tour, synthese.json, rapport.md, journal.log et de la console', ['synthese.json', 'rapport.md', 'journal.log'].every(n => fE.some(f => path.basename(f) === n)) && !(fE.map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err).includes(TOKEN));
    nR = REQUETES.length; nE = ENTREES.length; nG = REGISTRE.length;
    r = await ps('dialoguer.ps1', ['-Campagne', fEchD, '-GoRef', 'GO_CAMP_ech2', '-Messages', fMe, ...base]);
    const dD2 = dernier(path.join(SORT, 'CAMP-TEST-ECHD')), sD2 = lireJson(path.join(dD2, 'synthese.json'));
    attendu('E4 dialoguer.ps1 : ' + code + ' = arrêt code 2 avec le message, un seul tour tenté (les 2 messages suivants non envoyés), ni conducteur ni registre atteints, jeton absent des sorties et de la console', r.code === 2 && r.out.includes(MSG_ECH) && sD2.arret === 'refus:' + code && sD2.tours === 1 && REQUETES.length === nR + 1 && ENTREES.length === nE && REGISTRE.length === nG && !(toutLire(dD2).map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err).includes(TOKEN), r.out + r.err + sD2.arret);
  }
  PARAMS_TEST.ouvert_jusqu_au = echeanceNormale;
  r = await ps('campagne.ps1', ['-Campagne', fEch, '-GoRef', 'GO_CAMP_ech3', ...base]);
  attendu('E4 : échéance rétablie (24 h), la même campagne se joue normalement (3 tours, code 0) : le refus ne dépendait que de l\'échéance', r.code === 0 && lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-ECH')), 'synthese.json')).tours_ok === 3, r.out + r.err);

  // -- N2 : un seul processus par campagne (verrou FileShare.None)
  const fL = camp('CAMP-TEST-LOCK', { campagne: 'CAMP-TEST-LOCK', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['l1'])] });
  const fHold = path.join(T, 'tenir_verrou.ps1');
  fs.writeFileSync(fHold, "$ErrorActionPreference = 'Stop'\r\n. '" + path.join(OUTILS, 'campagne_commun.ps1') + "'\r\n$v = Prendre-Verrou -Dossier '" + path.join(SORT, 'CAMP-TEST-LOCK') + "'\r\nWrite-Host 'PRET'\r\nStart-Sleep -Seconds 120\r\n", 'ascii');
  const holder = spawn(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', fHold], { windowsHide: true });
  const hClose = new Promise(res => holder.on('close', res));
  await new Promise(res => { let o = ''; holder.stdout.on('data', d => { o += d; if (/PRET/.test(o)) res(); }); holder.on('close', res); });
  const nLock = REQUETES.length;
  r = await ps('campagne.ps1', ['-Campagne', fL, '-GoRef', 'GO_CAMP_tst9', ...base]);
  attendu('N2 : une seconde exécution de la même campagne est refusée tant que le verrou est tenu (aucune requête)', r.code !== 0 && /verrou/.test(r.out + r.err) && REQUETES.length === nLock, r.out + r.err);
  holder.kill(); await hClose;
  r = await ps('campagne.ps1', ['-Campagne', fL, '-GoRef', 'GO_CAMP_tst9', ...base]);
  attendu('N2 : le verrou libéré, la campagne se joue (1 tour, code 0) et le fichier de verrou est retiré', r.code === 0 && REQUETES.length === nLock + 1 && !fs.existsSync(path.join(SORT, 'CAMP-TEST-LOCK', 'verrou.lock')), r.out + r.err);

  // -- D-085 (b), SEC-NE-20 E8 : verrou par ENVELOPPE (en plus de celui par campagne). Deux vrais processus de la même enveloppe : le second est refusé tant que le premier est en vol (réponse du faux webhook retardée de 9 s)
  const fLent = camp('CAMP-TEST-LENT', { campagne: 'CAMP-TEST-LENT', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['premier tour LENT'])] });
  const fEnv2 = camp('CAMP-TEST-ENV2', { campagne: 'CAMP-TEST-ENV2', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [un('S1', ['e2'])] });
  const attendre = async (cond, ms) => { const t0 = Date.now(); while (!cond() && Date.now() - t0 < ms) await new Promise(res => setTimeout(res, 50)); return cond(); };
  const nL = REQUETES.length;
  const enVol = ps('campagne.ps1', ['-Campagne', fLent, '-GoRef', 'GO_CAMP_lent1', ...base]);
  const enVolOk = await attendre(() => REQUETES.length > nL, 60000);
  const nB = REQUETES.length;
  const rB = await ps('campagne.ps1', ['-Campagne', fEnv2, '-GoRef', 'GO_CAMP_lent2', ...base]);
  attendu('E8 : un second processus de la MÊME enveloppe (autre campagne, ENV-TEST) est refusé tant que le premier est en vol (verrou d\'enveloppe), aucune requête envoyée, code non nul', enVolOk && rB.code !== 0 && /verrou de enveloppe ENV-TEST indisponible/.test(rB.out + rB.err) && REQUETES.length === nB, rB.out + rB.err);
  attendu('E8 : le refus libère le verrou de campagne qu\'il avait pris (aucun fichier verrou.lock laissé pour la campagne refusée)', !fs.existsSync(path.join(SORT, 'CAMP-TEST-ENV2', 'verrou.lock')));
  const nK = REQUETES.length;
  const rK = await ps('dialoguer.ps1', ['-Campagne', fD0, '-GoRef', 'GO_CAMP_lent3', '-Messages', fMe, ...base]);
  attendu('E8 : le verrou est PAR enveloppe : une autre enveloppe (ENV-KRIS) joue pendant que ENV-TEST est tenue (3 tours, code 0)', rK.code === 0 && /Fin : 3 tour/.test(rK.out) && REQUETES.length === nK + 3, rK.out + rK.err);
  const rLent = await enVol;
  attendu('E8 : le premier processus va à son terme (1 tour, code 0) ; verrous de campagne et d\'enveloppe libérés (aucun fichier laissé sous le dossier _enveloppes de la racine temporaire de test)', rLent.code === 0 && lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-LENT')), 'synthese.json')).tours_ok === 1 && !fs.existsSync(path.join(SORT, 'CAMP-TEST-LENT', 'verrou.lock')) && !fs.existsSync(path.join(SORT, '_enveloppes', 'ENV-TEST.lock')), rLent.out + rLent.err);
  const rB2 = await ps('campagne.ps1', ['-Campagne', fEnv2, '-GoRef', 'GO_CAMP_lent2', ...base]);
  attendu('E8 : le verrou d\'enveloppe libéré, la campagne refusée plus haut se joue (1 tour, code 0)', rB2.code === 0 && REQUETES.length >= nB + 4, rB2.out + rB2.err);
  // verrou d'enveloppe tenu par un autre processus (mécanisme seul) : la campagne d'une enveloppe voisine n'est pas touchée, celle de la même enveloppe est refusée
  const fHold2 = path.join(T, 'tenir_verrou_env.ps1');
  fs.writeFileSync(fHold2, "$ErrorActionPreference = 'Stop'\r\n. '" + path.join(OUTILS, 'campagne_commun.ps1') + "'\r\n$v = Prendre-Verrou -Dossier '" + path.join(SORT, '_enveloppes') + "' -Nom 'ENV-TEST.lock' -Libelle 'enveloppe ENV-TEST'\r\nWrite-Host 'PRET'\r\nStart-Sleep -Seconds 120\r\n", 'ascii');
  const holder2 = spawn(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', fHold2], { windowsHide: true });
  const h2Close = new Promise(res => holder2.on('close', res));
  await new Promise(res => { let o = ''; holder2.stdout.on('data', d => { o += d; if (/PRET/.test(o)) res(); }); holder2.on('close', res); });
  const nH = REQUETES.length;
  const rH = await ps('campagne.ps1', ['-Campagne', fL, '-GoRef', 'GO_CAMP_lent4', ...base]);
  attendu('E8 : verrou d\'enveloppe tenu par un autre processus : toute campagne de cette enveloppe est refusée sans requête (message verrou, code non nul)', rH.code !== 0 && /verrou de enveloppe ENV-TEST/.test(rH.out + rH.err) && REQUETES.length === nH, rH.out + rH.err);
  holder2.kill(); await h2Close;

  // -- dialoguer
  const fD = camp('CAMP-DIALOGUE-KRIS', { campagne: 'CAMP-DIALOGUE-KRIS', enveloppe: 'ENV-KRIS', mode: 'dialogue', enveloppe_usd: 10, profil_par_defaut: 'demo_selection', passes: [], scenarios: [] });
  const fM = path.join(T, 'messages.txt'); fs.writeFileSync(fM, 'Bonjour NILS\n/profil demo\nUn exercice de bunker ?\n/cout\n/fin\njamais lu\n', 'utf8');
  r = await ps('dialoguer.ps1', ['-Campagne', fD, '-GoRef', 'GO_CAMP_dlg1', '-Messages', fM, ...base]);
  const dD = dernier(path.join(SORT, 'CAMP-DIALOGUE-KRIS'));
  const tr = fs.readFileSync(path.join(dD, 'transcript.md'), 'utf8');
  attendu('dialoguer.ps1 : 2 tours, transcript (message de Kris et réponse), commandes /profil /cout /fin, code 0', r.code === 0 && /Fin : 2 tour/.test(r.out) && /Kris\*\* : Bonjour NILS/.test(tr) && /Reponse simulee 2/.test(tr) && !/jamais lu/.test(tr), r.out + r.err);
  attendu('dialoguer.ps1 : profil par défaut demo_selection puis demo après /profil ; session continue (historique 1 au tour 2) ; enveloppe ENV-KRIS dans le corps', ENTREES.slice(-2)[0].v04.drapeaux.selection_v04 === true && !ENTREES.slice(-1)[0].v04.drapeaux.selection_v04 && ENTREES.slice(-1)[0].historique.length === 1 && REQUETES.slice(-2).every(q => q.enveloppe === 'ENV-KRIS'));
  attendu('dialoguer.ps1 : le jeton n\'apparaît nulle part', !(toutLire(dD).map(f => fs.readFileSync(f, 'utf8')).join('') + r.out + r.err).includes(TOKEN));
  const tD = lireJson(path.join(dD, 'tours', 'T001.json')), sD = lireJson(path.join(dD, 'synthese.json'));
  attendu('dialoguer.ps1 : fichier de tour (message, type de tour, latence, réponse brute) et synthèse (coût par catégorie, latence par type)', tD.client.message === 'Bonjour NILS' && typeof tD.client.latence_client_ms === 'number' && tD.reponse.texte === 'Reponse simulee 1' && proche(sD.cout_par_categorie.mesure_usd, 0.02) && sD.latence_aboutis_par_type.tous.client_ms.n === 2 && !fs.existsSync(path.join(SORT, 'CAMP-DIALOGUE-KRIS', 'verrou.lock')));
  const fD2 = camp('CAMP-TEST-DLG2', { campagne: 'CAMP-TEST-DLG2', enveloppe: 'ENV-KRIS', mode: 'dialogue', enveloppe_usd: 10, profil_par_defaut: 'demo', passes: [], scenarios: [] });
  const fM2 = path.join(T, 'messages2.txt'); fs.writeFileSync(fM2, 'Un exercice EMBED\nUn exercice EMBED\nUn exercice EMBED\nsuite normale\n/fin\n', 'utf8');
  r = await ps('dialoguer.ps1', ['-Campagne', fD2, '-GoRef', 'GO_CAMP_dlg2', '-Messages', fM2, ...base]);
  attendu('C2 dialogue : embedding non tarifé = conversation interrompue signalée, le dialogue continue (pas d\'arrêt sur erreurs consécutives), code 0', r.code === 0 && /CONVERSATION INTERROMPUE : garde_embedding_non_tarife/.test(r.out) && !/Deux erreurs/.test(r.out) && /Fin : 4 tour/.test(r.out), r.out + r.err);
  const fD3 = camp('CAMP-TEST-DLG3', { campagne: 'CAMP-TEST-DLG3', enveloppe: 'ENV-KRIS', mode: 'dialogue', enveloppe_usd: 10, profil_par_defaut: 'demo', passes: [], scenarios: [] });
  const fM3 = path.join(T, 'messages3.txt'); fs.writeFileSync(fM3, 'Un exercice INCONNU\njamais envoye\n', 'utf8');
  r = await ps('dialoguer.ps1', ['-Campagne', fD3, '-GoRef', 'GO_CAMP_dlg3', '-Messages', fM3, ...base]);
  attendu('B3 dialogue : tour abouti au coût non mesuré = arrêt cout_non_mesure après ce tour', r.code === 0 && /Arret : cout_non_mesure/.test(r.out) && /Fin : 1 tour/.test(r.out) && lireJson(path.join(dernier(path.join(SORT, 'CAMP-TEST-DLG3')), 'synthese.json')).arret === 'cout_non_mesure', r.out + r.err);
  // alerte à 80 % dans le dialogue de Kris : plafond 0,05, tours de 0,01 : alerte aux tours 4 et 5, non bloquante (le dialogue va à son terme, code 0), marqueur final
  const fDa = camp('CAMP-TEST-ALERTD', { campagne: 'CAMP-TEST-ALERTD', enveloppe: 'ENV-ALERTD', mode: 'dialogue', enveloppe_usd: 10, profil_par_defaut: 'demo', passes: [], scenarios: [] });
  const fMa = path.join(T, 'messages_alerte.txt'); fs.writeFileSync(fMa, 'a1\na2\na3\na4\na5\n/fin\n', 'utf8');
  r = await ps('dialoguer.ps1', ['-Campagne', fDa, '-GoRef', 'GO_CAMP_dla1', '-Messages', fMa, ...base]);
  const dDa = dernier(path.join(SORT, 'CAMP-TEST-ALERTD')), sDa = lireJson(path.join(dDa, 'synthese.json'));
  attendu('alerte (dialogue) : affichée aux tours 4 et 5 seulement (80 % de 0,05), non bloquante (5 tours joués, code 0, aucun arrêt), écrite dans synthese.json et journal.log, marqueur ALERTE_ENVELOPPE_80_POURCENT en dernière ligne', r.code === 0 && (r.out.match(/>>> ALERTE 80 % : enveloppe ENV-ALERTD/g) || []).length === 2 && /Fin : 5 tour/.test(r.out) && sDa.arret === null && sDa.alerte_enveloppe && sDa.alerte_enveloppe.enveloppe === 'ENV-ALERTD' && sDa.alerte_enveloppe.pourcentage === 100 && /ALERTE_80 enveloppe=ENV-ALERTD/.test(fs.readFileSync(path.join(dDa, 'journal.log'), 'utf8')) && /^ALERTE_ENVELOPPE_80_POURCENT enveloppe=ENV-ALERTD .*A REMONTER A ZEUS/.test(r.out.trim().split(/\r?\n/).pop()) && !(toutLire(dDa).map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err).includes(TOKEN), r.out + r.err);
  const fDref = camp('CAMP-DIALOGUE-KRIS', { campagne: 'CAMP-DIALOGUE-KRIS', enveloppe: 'ENV-KRIS', mode: 'scenarios', enveloppe_usd: 10, passes: [], scenarios: [] });
  await refusPs('dialoguer.ps1 : refuse un fichier qui n\'est pas un dialogue', 'dialoguer.ps1', ['-Campagne', fDref, '-GoRef', 'GO_CAMP_dlg2', '-Messages', fM, ...base], 'dialogue');

  // ======== APP-2 ========
  const sha12 = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 12);
  const tousTextes = d => toutLire(d).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  const FUITE = /127\.0\.0\.1|localhost|interne\.exemple|webhook\/(test|zz)/i;
  const D_ALL = { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'], eval: ['controle_contexte', 'selection_v04', 'chiffres_v04'] };
  const c42 = (nom, o) => camp(nom, Object.assign({ campagne: nom, enveloppe: 'ENV-APP2', enveloppe_usd: 50, candidat_attendu: 'nils.conducteur@0.4.2-cand', drapeaux_version_attendue: 'nils.v04.drapeaux@4', drapeaux_attendus_par_profil: D_ALL }, o));
  const dlg = (nom, o) => camp(nom, Object.assign({ campagne: nom, enveloppe: 'ENV-APP2', mode: 'dialogue', enveloppe_usd: 50, profil_par_defaut: 'demo', passes: [], scenarios: [] }, o));
  const msgs = (nom, lignes) => { const f = path.join(T, nom + '.txt'); fs.writeFileSync(f, lignes.join('\n') + '\n', 'utf8'); return f; };
  const synD = nom => lireJson(path.join(dernier(path.join(SORT, nom)), 'synthese.json'));
  const dirD = nom => dernier(path.join(SORT, nom));
  const verrousLibres = nom => !fs.existsSync(path.join(SORT, nom, 'verrou.lock')) && !fs.existsSync(path.join(SORT, '_enveloppes', 'ENV-APP2.lock'));

  // -- 1. Compatibilite v0.4.2 (drapeaux@4, 11 drapeaux) et v0.4.1 : le candidat attendu est declare par la campagne
  FAUX.version = 'nils.conducteur@0.4.2-cand'; FAUX.drapeauxVersion = 'nils.v04.drapeaux@4'; FAUX.chiffres = true;
  const fA = c42('CAMP-TEST-A2E', { passes: [{ id: 'E1', profil: 'eval' }, { id: 'E2', profil: 'demo_selection' }, { id: 'E3', profil: 'eteint' }], scenarios: [un('S1', ['Bonjour', 'Un exercice LONGUE', 'Merci'])] });
  let nA = ENTREES.length;
  r = await ps('campagne.ps1', ['-Campagne', fA, '-GoRef', 'GO_CAMP_app21', ...base]);
  let sA = synD('CAMP-TEST-A2E'), eA = ENTREES.slice(nA), dA = dirD('CAMP-TEST-A2E');
  attendu('APP-2 / 1 : campagne déclarant v0.4.2 + drapeaux@4, passes eval, demo_selection, eteint : 9 tours aboutis, aucun arrêt (ni version_v04_inattendue ni drapeaux_inattendus), aucune anomalie, code 0', r.code === 0 && sA.arret === null && sA.tours_joues === 9 && sA.tours_ok === 9 && sA.anomalies.length === 0, r.out + r.err + JSON.stringify(sA.anomalies));
  attendu('RB-22.4 (appel réel) : seuls les tours du profil eval allument chiffres_v04 ; chaîne banc, aucune identité ni mémoire dans aucun appel du conducteur', eA.length === 9 && eA.slice(0, 3).every(e => e.v04.drapeaux.chiffres_v04 === true && e.chaine[0] === 'banc') && eA.slice(3).every(e => !('chiffres_v04' in e.v04.drapeaux)) && eA.every(e => IDENT_CLES.every(k => !(k in e))));
  attendu('ENG-08 §4.3 : la trace traces.v04.chiffres est recopiée dans le fichier de tour du profil eval ; les autres profils n\'en portent pas', lireJson(path.join(dA, 'tours', 'E1', 'S1_T01.json')).reponse.traces_v04.chiffres.version === 'nils.v04.chiffres@1' && !('chiffres' in lireJson(path.join(dA, 'tours', 'E2', 'S1_T01.json')).reponse.traces_v04) && lireJson(path.join(dA, 'tours', 'E1', 'S1_T01.json')).reponse.traces_v04.drapeaux.version === 'nils.v04.drapeaux@4');
  attendu('QUAL-V042 (appel réel) : la réponse de 4 000 caractères du tour 2 revient en entier dans l\'historique du tour 3 (et non coupée à 1 500)', eA[2].historique.length === 2 && eA[2].historique[1].reponse.length === 4000 && lireJson(path.join(dA, 'tours', 'E1', 'S1_T02.json')).reponse.texte.length === 4000);
  const versions = async (nom, conduc, campOpts, profil) => {
    FAUX.version = conduc.version; FAUX.drapeauxVersion = conduc.dv; FAUX.chiffres = conduc.chiffres !== false;
    const f = c42('CAMP-TEST-A2V', Object.assign({ passes: [{ id: 'V1', profil: profil || 'demo_selection' }], scenarios: [un('S1', ['Bonjour', 'Merci'])] }, campOpts));
    const x = await ps('campagne.ps1', ['-Campagne', f, '-GoRef', 'GO_CAMP_app2v', ...base]);
    return { x, s: synD('CAMP-TEST-A2V') };
  };
  let v = await versions('v041_vs_042', { version: 'nils.conducteur@0.4.1-cand', dv: undefined });
  attendu('APP-2 / 1 : le conducteur v0.4.1 face à une campagne qui attend v0.4.2 : arrêt immédiat version_v04_inattendue, code 2 (1 tour)', v.x.code === 2 && v.s.arret === 'version_v04_inattendue' && v.s.tours_joues === 1, v.x.out + v.x.err);
  v = await versions('v042_vs_041', { version: 'nils.conducteur@0.4.2-cand', dv: 'nils.v04.drapeaux@4' }, { candidat_attendu: 'nils.conducteur@0.4.1-cand' });
  attendu('APP-2 / 1 : le conducteur v0.4.2 face à une campagne qui attend v0.4.1 : version_v04_inattendue (le candidat attendu est celui de la campagne, pas une liste implicite)', v.x.code === 2 && v.s.arret === 'version_v04_inattendue', v.x.out + v.x.err);
  v = await versions('liste_v3', { version: 'nils.conducteur@0.4.2-cand', dv: 'nils.v04.drapeaux@3' });
  attendu('APP-2 / 1 : v0.4.2 mais liste de drapeaux @3 au lieu de @4 (campagne qui déclare drapeaux_version_attendue) : arrêt drapeaux_inattendus, code 2', v.x.code === 2 && v.s.arret === 'drapeaux_inattendus', v.x.out + v.x.err);
  v = await versions('eval_sans_chiffres_attendu', { version: 'nils.conducteur@0.4.2-cand', dv: 'nils.v04.drapeaux@4' }, { drapeaux_attendus_par_profil: { eval: ['controle_contexte', 'selection_v04'] } }, 'eval');
  attendu('APP-2 / 1 : profil eval dont la liste attendue omet chiffres_v04 alors que le conducteur l\'allume : drapeaux_inattendus (la liste est vérifiée à l\'identique), code 2', v.x.code === 2 && v.s.arret === 'drapeaux_inattendus', v.x.out + v.x.err);
  v = await versions('v041_ok', { version: 'nils.conducteur@0.4.1-cand', dv: undefined }, { candidat_attendu: 'nils.conducteur@0.4.1-cand', drapeaux_version_attendue: undefined });
  attendu('APP-2 / 1 : v0.4.1 reste acceptée tant qu\'elle est en recette : campagne qui déclare v0.4.1 (sans version de liste) face à un conducteur v0.4.1 = 2 tours, aucun arrêt, code 0', v.x.code === 0 && v.s.arret === null && v.s.tours_ok === 2, v.x.out + v.x.err);
  // anomalie traces_chiffres_absentes comptée dans la synthèse, non bloquante
  FAUX.version = 'nils.conducteur@0.4.2-cand'; FAUX.drapeauxVersion = 'nils.v04.drapeaux@4'; FAUX.chiffres = false;
  const fC = c42('CAMP-TEST-A2E', { passes: [{ id: 'E1', profil: 'eval' }], scenarios: [un('S1', ['Bonjour', 'Merci'])] });
  r = await ps('campagne.ps1', ['-Campagne', fC, '-GoRef', 'GO_CAMP_app22', ...base]);
  sA = synD('CAMP-TEST-A2E');
  attendu('ENG-08 §4.3 (script) : profil eval sans traces.v04.chiffres : anomalie traces_chiffres_absentes comptée (2), campagne non arrêtée, code 0', r.code === 0 && sA.arret === null && sA.tours_ok === 2 && sA.anomalies.length === 1 && sA.anomalies[0].code === 'traces_chiffres_absentes' && sA.anomalies[0].n === 2, r.out + r.err + JSON.stringify(sA.anomalies));
  FAUX.chiffres = true;
  // CAMP-EVAL-01 livrée : un scénario CONT jouable, une passe, profil eval sur le faux conducteur v0.4.2
  const cEv = lireJson(fEval); const scEv = cEv.scenarios.find(s => s.id === 'SYNTH-CONT-02-03');
  nA = ENTREES.length;
  r = await ps('campagne.ps1', ['-Campagne', fEval, '-GoRef', 'GO_CAMP_app23', '-Scenarios', 'SYNTH-CONT-02-03', '-Passes', 'P1', ...base]);
  sA = synD('CAMP-EVAL-01');
  attendu('APP-2 / 2 : CAMP-EVAL-01 livrée, scénario CONT jouable, passe P1 (profil eval) sur v0.4.2 : tours aboutis sans arrêt ni anomalie, appels en profil eval (chiffres_v04, chaîne banc, sans identité), code 0', r.code === 0 && sA.arret === null && sA.tours_ok === scEv.messages.length && sA.anomalies.length === 0 && ENTREES.slice(nA).length === scEv.messages.length && ENTREES.slice(nA).every(e => e.v04.drapeaux.chiffres_v04 === true && e.chaine[0] === 'banc' && IDENT_CLES.every(k => !(k in e))), r.out + r.err + JSON.stringify(sA.anomalies));

  // -- 2. Fichiers de campagne livres : coherents avec les profils de la garde
  const cQR = lireJson(path.join(D, 'CAMP-QR-01.json')), cInt2 = lireJson(fInt), cDlg2 = lireJson(path.join(D, 'CAMP-DIALOGUE-KRIS.json'));
  const coherent = c => (c.passes || []).every(p => p.profil in PROFILS_SRC && JSON.stringify(Object.keys(PROFILS_SRC[p.profil]).sort()) === JSON.stringify((c.drapeaux_attendus_par_profil[p.profil] || []).slice().sort()));
  attendu('APP-2 : chaque profil joué par une campagne livrée (INT-01, EVAL-01, QR-01) est connu de la garde et sa liste de drapeaux attendus est exactement celle de la garde ; QR-01 vise v0.4.2 sans modification et est rattachée à son enveloppe dans les Paramètres livrés', [cInt2, cEv, cQR].every(coherent) && cQR.candidat_attendu === 'nils.conducteur@0.4.2-cand' && cQR.enveloppe === livre.campagne_enveloppe[cQR.campagne] && cDlg2.profil_par_defaut in PROFILS_SRC);
  attendu('APP-2 : CAMP-EVAL-01 livrée = v0.4.2 (drapeaux@4), 3 passes de profil eval, liste attendue controle_contexte + selection_v04 + chiffres_v04 ; CAMP-INT-01 et CAMP-DIALOGUE-KRIS restent déclarées sur v0.4.1 (toujours acceptée)', cEv.candidat_attendu === 'nils.conducteur@0.4.2-cand' && cEv.drapeaux_version_attendue === 'nils.v04.drapeaux@4' && cEv.passes.length === 3 && cEv.passes.every(p => p.profil === 'eval') && JSON.stringify(cEv.drapeaux_attendus_par_profil.eval) === '["controle_contexte","selection_v04","chiffres_v04"]'
    && cInt2.candidat_attendu === 'nils.conducteur@0.4.1-cand' && cDlg2.candidat_attendu === 'nils.conducteur@0.4.1-cand' && !/"(identite|compte|compte_test|data_autorisee|memoire_e1)":/.test(JSON.stringify(cEv)));
  r = await ps('campagne.ps1', ['-Campagne', fEval, '-Webhook', URL, '-GoRef', 'GO_CAMP_sim6', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('APP-2 : -SimulationSeule de CAMP-EVAL-01 annonce le profil eval pour les trois passes (93 tours jouables)', r.code === 0 && (r.out.match(/passe P\d profil eval/g) || []).length === 3 && /93 tour\(s\)/.test(r.out), r.out + r.err);
  const fDp = dlg('CAMP-TEST-A2D');
  await refusPs('RB-22.4 : dialoguer.ps1 ne sait pas jouer le profil eval (chiffres_v04 n\'est pas allumable dans le dialogue de Kris) : -Profil eval refusé', 'dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app24', '-Profil', 'eval', '-Messages', fM, ...base], 'profil inconnu');
  let nD = ENTREES.length;
  r = await ps('dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app25', '-Messages', msgs('m_eval', ['/profil eval', 'Bonjour', '/fin']), ...base]);
  attendu('RB-22.4 : « /profil eval » est refusé dans le dialogue (« Profil inconnu. ») ; le tour suivant part avec le profil précédent, sans chiffres_v04', r.code === 0 && /Profil inconnu\./.test(r.out) && ENTREES.length === nD + 1 && !('chiffres_v04' in ENTREES[nD].v04.drapeaux), r.out + r.err);

  // -- 2 bis. APP-3 (K3-8, D-103) : profil redaction pour v0.4.2-r (drapeaux@5) ; CAMP-QR-02
  const DRAP = require(path.join(D, '..', '..', '..', 'engine', 'conducteur', 'V04_2R', 'src', 'drapeaux.js'));
  const REDACTION = ['controle_contexte', 'mesures_latence_v04', 'redaction_v04', 'savoir_modele_v04', 'selection_v04'];
  const gRd = garde(corps({ profil: 'redaction' }));
  attendu('APP-3 : profil redaction = demo_selection + redaction_v04 + savoir_modele_v04 + mesures_latence_v04 (5 drapeaux, tous vrais), sans chiffres_v04 ; les profils existants sont inchangés', gRd.ok === true && JSON.stringify(Object.keys(gRd.appel.drapeaux).sort()) === JSON.stringify(REDACTION) && Object.values(gRd.appel.drapeaux).every(x => x === true)
    && JSON.stringify(PROFILS_SRC.demo_selection) === '{"controle_contexte":true,"selection_v04":true}' && JSON.stringify(PROFILS_SRC.eval) === '{"controle_contexte":true,"selection_v04":true,"chiffres_v04":true}' && JSON.stringify(PROFILS_SRC.demo) === '{"controle_contexte":true}' && Object.keys(PROFILS_SRC.eteint).length === 0
    && Object.keys(PROFILS_SRC).sort().join() === 'demo,demo_selection,eteint,eval,redaction' && profChiffres.join() === 'eval');
  const lr = DRAP.lireDrapeaux({ v04: { v: 2, drapeaux: PROFILS_SRC.redaction } });
  attendu('APP-3 : le moteur v0.4.2-r (drapeaux.js, drapeaux@5) accepte le profil redaction hors banc, sans erreur : aucun drapeau réservé au banc ni non livré, prérequis de savoir_modele_v04 satisfait, actifs = liste attendue', DRAP.VERSION_DRAPEAUX === 'nils.v04.drapeaux@5' && lr.version === 'nils.v04.drapeaux@5' && lr.erreurs.length === 0 && JSON.stringify(lr.actifs.slice().sort()) === JSON.stringify(REDACTION)
    && Object.keys(PROFILS_SRC.redaction).every(k => !DRAP.BANC_SEUL.includes(k) && !DRAP.NON_LIVRES.includes(k)) && DRAP.PREREQUIS.savoir_modele_v04 === 'redaction_v04' && PROFILS_SRC.redaction.redaction_v04 === true);
  attendu('APP-3 / RB-22.4 : le profil redaction est joué SANS identité : toute clé d\'identité, tout drapeau ou champ v04 demandé par la requête est refusé (champ_non_admis) ; l\'appel du conducteur est en chaîne banc, porte les 5 drapeaux et aucune clé d\'identité ni de mémoire',
    IDENT_CLES.every(k => garde(corps({ profil: 'redaction', [k]: {} })).reponse.refus === 'champ_non_admis') && garde(corps({ profil: 'redaction', drapeaux: { chiffres_v04: true } })).reponse.refus === 'champ_non_admis' && garde(corps({ profil: 'redaction', v04: { v: 2 } })).reponse.refus === 'champ_non_admis');
  const prRd = prep(corps({ profil: 'redaction' }));
  attendu('APP-3 : « Préparer l\'appel » construit l\'appel du profil redaction : chaîne banc, v04.v 2, les 5 drapeaux seulement, aucune identité ni mémoire', prRd.ok === true && prRd.entree.chaine.length === 1 && prRd.entree.chaine[0] === 'banc' && prRd.entree.v04.v === 2 && JSON.stringify(Object.keys(prRd.entree.v04.drapeaux).sort()) === JSON.stringify(REDACTION) && IDENT_CLES.every(k => !(k in prRd.entree)));
  const fQR2 = path.join(D, 'CAMP-QR-02.json'), cQR2 = lireJson(fQR2), cQR1 = lireJson(path.join(D, 'CAMP-QR-01.json'));
  attendu('APP-3 : Paramètres livrés : CAMP-QR-02 -> ENV-QUALYS (CAMP-QR-01 et les autres rattachements inchangés)', livre.campagne_enveloppe['CAMP-QR-02'] === 'ENV-QUALYS' && livre.campagne_enveloppe['CAMP-QR-01'] === 'ENV-QUALYS' && livre.campagne_enveloppe['CAMP-INT-01'] === 'ENV-DEVOS' && livre.campagne_enveloppe['CAMP-EVAL-01'] === 'ENV-QUALYS' && livre.campagne_enveloppe['CAMP-DIALOGUE-KRIS'] === 'ENV-KRIS' && Object.keys(livre.campagne_enveloppe).length === 7);
  // APP-3, cycle de correction n° 1 (QUAL-APP3 D-2) : le nombre d'entrées de la table passe de 5 à 7 (CAMP-QR-01R et CAMP-QR-02R, identifiants seulement) ; les 5 rattachements d'origine sont vérifiés ci-dessus, inchangés.
  const ceApp2 = { 'CAMP-INT-01': 'ENV-DEVOS', 'CAMP-EVAL-01': 'ENV-QUALYS', 'CAMP-DIALOGUE-KRIS': 'ENV-KRIS', 'CAMP-QR-01': 'ENV-QUALYS', 'CAMP-QR-02': 'ENV-QUALYS' };
  const pLiv = ce => ({ enveloppes_usd: livre.enveloppes_usd, campagne_enveloppe: ce, campagnes_ouvertes: Object.keys(ce) });
  attendu('APP-3 cycle 1 : Paramètres livrés : CAMP-QR-01R et CAMP-QR-02R -> ENV-QUALYS ; table de 7 entrées exactement (les 5 d\'APP-2 et APP-3 plus ces 2) ; chaque enveloppe visée existe dans enveloppes_usd',
    livre.campagne_enveloppe['CAMP-QR-01R'] === 'ENV-QUALYS' && livre.campagne_enveloppe['CAMP-QR-02R'] === 'ENV-QUALYS' && Object.keys(livre.campagne_enveloppe).length === 7
    && Object.keys(ceApp2).every(k => livre.campagne_enveloppe[k] === ceApp2[k]) && Object.values(livre.campagne_enveloppe).every(e => e in livre.enveloppes_usd));
  const gR1 = garde(corps({ campagne: 'CAMP-QR-01R', enveloppe: 'ENV-QUALYS', profil: 'demo_selection' }), pLiv(livre.campagne_enveloppe));
  const gR2 = garde(corps({ campagne: 'CAMP-QR-02R', enveloppe: 'ENV-QUALYS', profil: 'redaction' }), pLiv(livre.campagne_enveloppe));
  attendu('APP-3 cycle 1 : avec les Paramètres livrés, la garde accepte CAMP-QR-01R et CAMP-QR-02R (enveloppe ENV-QUALYS)', gR1.ok === true && gR2.ok === true, JSON.stringify(gR1.reponse) + JSON.stringify(gR2.reponse));
  const gA2 = garde(corps({ campagne: 'CAMP-QR-02R', enveloppe: 'ENV-QUALYS', profil: 'redaction' }), pLiv(ceApp2));
  attendu('APP-3 cycle 1 : reprendre la table campagne_enveloppe d\'APP-2 / APP-3 (sans les R) fait refuser CAMP-QR-02R (campagne_sans_enveloppe) : la fiche impose de garder celle du nouveau JSON', gA2.ok === false && gA2.reponse.refus === 'campagne_sans_enveloppe', JSON.stringify(gA2.reponse));
  attendu('APP-3 : CAMP-QR-02.json = mêmes cas publics que CAMP-QR-01 (scénarios identiques, 15 scénarios, 32 tours par passe) ; 3 passes redaction + 1 passe témoin demo_selection ; candidat 0.4.2-r-cand, drapeaux@5 ; liste attendue de chaque profil = celle de la garde ; ENV-QUALYS ; sans identité ni attendu',
    JSON.stringify(cQR2.scenarios) === JSON.stringify(cQR1.scenarios) && cQR2.scenarios.length === 15 && cQR2.scenarios.reduce((s, x) => s + x.messages.length, 0) === 32
    && cQR2.passes.length === 4 && cQR2.passes.filter(p => p.profil === 'redaction').length === 3 && cQR2.passes.filter(p => p.profil === 'demo_selection').length === 1 && cQR2.passes.every(p => /^[A-Za-z0-9_-]{1,40}$/.test(p.id))
    && cQR2.candidat_attendu === 'nils.conducteur@0.4.2-r-cand' && cQR2.drapeaux_version_attendue === 'nils.v04.drapeaux@5' && coherent(cQR2) && cQR2.enveloppe === livre.campagne_enveloppe['CAMP-QR-02'] && cQR2.mode === 'scenarios' && cQR2.campagne === 'CAMP-QR-02'
    && !/"(identite|compte|compte_test|data_autorisee|memoire_e1|attendu|attendus)":/.test(JSON.stringify(cQR2)) && cQR2.scenarios.every(s => s.prerequis.length === 0));
  const nSim = REQUETES.length, nEntSim = ENTREES.length;
  r = await ps('campagne.ps1', ['-Campagne', fQR2, '-Webhook', URL, '-GoRef', 'GO_CAMP_app3s', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('APP-3 : -SimulationSeule de CAMP-QR-02 : 4 passes (3 redaction, 1 demo_selection), 128 tours, estimation 1.408 a 3.456 USD (enveloppe du fichier 5 USD), aucun réseau, aucun appel du conducteur', r.code === 0 && (r.out.match(/passe R\d profil redaction/g) || []).length === 3 && /passe T1-demo_selection profil demo_selection/.test(r.out) && /128 tour\(s\)/.test(r.out) && /1[.,]408 a 3[.,]456 USD/.test(r.out) && /Simulation seule/.test(r.out) && REQUETES.length === nSim && ENTREES.length === nEntSim, r.out + r.err);
  const FAUX_AVANT = { version: FAUX.version, drapeauxVersion: FAUX.drapeauxVersion, chiffres: FAUX.chiffres };
  FAUX.version = 'nils.conducteur@0.4.2-r-cand'; FAUX.drapeauxVersion = 'nils.v04.drapeaux@5'; FAUX.chiffres = false;
  nA = ENTREES.length;
  r = await ps('campagne.ps1', ['-Campagne', fQR2, '-GoRef', 'GO_CAMP_app3a', '-Scenarios', 'QR-01-A', ...base]);
  sA = synD('CAMP-QR-02'); eA = ENTREES.slice(nA);
  attendu('APP-3 : CAMP-QR-02 livrée jouée sur le faux conducteur v0.4.2-r (drapeaux@5), scénario QR-01-A, 4 passes : 4 tours aboutis, aucun arrêt (ni version_v04_inattendue ni drapeaux_inattendus), aucune anomalie, code 0 ; les 3 premiers appels allument les 5 drapeaux redaction, le témoin les 2 de demo_selection ; chaîne banc ; aucune identité',
    r.code === 0 && sA.arret === null && sA.tours_joues === 4 && sA.tours_ok === 4 && sA.anomalies.length === 0 && eA.length === 4
    && eA.slice(0, 3).every(e => JSON.stringify(Object.keys(e.v04.drapeaux).sort()) === JSON.stringify(REDACTION) && e.chaine[0] === 'banc') && JSON.stringify(Object.keys(eA[3].v04.drapeaux).sort()) === '["controle_contexte","selection_v04"]' && eA.every(e => IDENT_CLES.every(k => !(k in e)) && !('chiffres_v04' in e.v04.drapeaux)), r.out + r.err + JSON.stringify(sA.anomalies));
  FAUX.version = 'nils.conducteur@0.4.2-cand'; FAUX.drapeauxVersion = 'nils.v04.drapeaux@4';
  r = await ps('campagne.ps1', ['-Campagne', fQR2, '-GoRef', 'GO_CAMP_app3b', '-Scenarios', 'QR-01-A', '-Passes', 'R1', ...base]);
  attendu('APP-3 : CAMP-QR-02 face à un conducteur v0.4.2 (drapeaux@4) : arrêt immédiat version_v04_inattendue, code 2', r.code === 2 && synD('CAMP-QR-02').arret === 'version_v04_inattendue', r.out + r.err);
  FAUX.version = 'nils.conducteur@0.4.2-r-cand';
  r = await ps('campagne.ps1', ['-Campagne', fQR2, '-GoRef', 'GO_CAMP_app3c', '-Scenarios', 'QR-01-A', '-Passes', 'R1', ...base]);
  attendu('APP-3 : CAMP-QR-02 face à v0.4.2-r mais liste de drapeaux @4 au lieu de @5 : arrêt drapeaux_inattendus, code 2', r.code === 2 && synD('CAMP-QR-02').arret === 'drapeaux_inattendus', r.out + r.err);
  FAUX.version = FAUX_AVANT.version; FAUX.drapeauxVersion = FAUX_AVANT.drapeauxVersion; FAUX.chiffres = FAUX_AVANT.chiffres;
  const fDr = dlg('CAMP-TEST-A2D');
  nD = ENTREES.length;
  r = await ps('dialoguer.ps1', ['-Campagne', fDr, '-GoRef', 'GO_CAMP_app3d', '-Profil', 'redaction', '-Messages', msgs('m_redac', ['Bonjour', '/profil demo_selection', 'Merci', '/profil redaction', 'Encore', '/fin']), ...base]);
  attendu('APP-3 : dialoguer.ps1 accepte -Profil redaction et « /profil redaction » (3 tours : redaction, demo_selection, redaction), jamais chiffres_v04 ni identité ; « /profil eval » reste refusé (testé plus haut)', r.code === 0 && /Fin : 3 tour/.test(r.out) && /Profil : demo_selection/.test(r.out) && /Profil : redaction/.test(r.out) && ENTREES.length === nD + 3
    && JSON.stringify(Object.keys(ENTREES[nD].v04.drapeaux).sort()) === JSON.stringify(REDACTION) && JSON.stringify(Object.keys(ENTREES[nD + 1].v04.drapeaux).sort()) === '["controle_contexte","selection_v04"]' && JSON.stringify(Object.keys(ENTREES[nD + 2].v04.drapeaux).sort()) === JSON.stringify(REDACTION)
    && ENTREES.slice(nD).every(e => !('chiffres_v04' in e.v04.drapeaux) && IDENT_CLES.every(k => !(k in e))), r.out + r.err);

  // -- 3. OUT-3 : reponse vide ou non-objet, classee et tracee
  const CLASSES = [['REPVIDE', 'reponse_vide', 0, /REPONSE VIDE du webhook \(http 200\)/], ['REPBLANC', 'reponse_vide', 0, /REPONSE VIDE/], ['REPNULL', 'reponse_non_objet', 4, /REPONSE INATTENDUE du webhook \(http 200, 4 caracteres\)/], ['REPTAB', 'reponse_non_objet', 2, /REPONSE INATTENDUE/],
    ['REPSCAL', 'reponse_non_objet', 2, /REPONSE INATTENDUE/], ['REPTAB1', 'reponse_non_objet', 13, /REPONSE INATTENDUE/], ['REPTEXTE', 'reponse_non_json', null, /REPONSE ILLISIBLE du webhook \(http 200,/]];
  const resC = [];
  for (const [mk, classe, lg, rx] of CLASSES) {
    nD = ENTREES.length;
    const x = await ps('dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app26', '-Messages', msgs('m_' + mk, [mk, 'Bonjour suite', '/fin']), ...base]);
    const d = dirD('CAMP-TEST-A2D'), t1 = lireJson(path.join(d, 'tours', 'T001.json')), t2 = lireJson(path.join(d, 'tours', 'T002.json')), jr = fs.readFileSync(path.join(d, 'journal.log'), 'utf8');
    const tout = tousTextes(d) + x.out + x.err;
    resC.push([mk, x.code === 0 && rx.test(x.out) && !/ERREUR : transport/.test(x.out) && /renvoyer le message/.test(x.out)
      && t1.reponse === null && t1.diagnostic.classe === classe && (lg === null ? t1.diagnostic.longueur_corps > 0 : t1.diagnostic.longueur_corps === lg) && t1.transport === { reponse_vide: 'reponse vide', reponse_non_objet: 'reponse non objet', reponse_non_json: 'reponse non JSON' }[classe] && typeof t1.diagnostic.content_type === 'string'
      && new RegExp(classe + ' http=200 longueur=').test(jr) && t2.reponse && t2.reponse.ok === true && /Fin : 2 tour/.test(x.out) && ENTREES.length === nD + 1 && ENTREES[nD].historique.length === 0 && ENTREES[nD].tour_id === 2
      && !tout.includes(TOKEN) && !FUITE.test(tout)]);
  }
  attendu('OUT-3 / T1 : réponse HTTP 200 vide, blanche, null, [], scalaire, [{ok}] (non-objet) ou texte non JSON : classée (reponse_vide / reponse_non_objet / reponse_non_json) dans le fichier de tour avec longueur, type de contenu, journal ; message clair dans dialoguer.ps1 (et non « ERREUR : transport ») ; le tour suivant est accepté, l\'historique n\'a pas avancé ; ni jeton ni URL ni hôte nulle part', resC.every(x => x[1]), JSON.stringify(resC.filter(x => !x[1]).map(x => x[0])));
  { const d = dirD('CAMP-TEST-A2D'); const t1 = lireJson(path.join(d, 'tours', 'T001.json'));
    attendu('OUT-3 : un corps texte qui cite le jeton et des URL (la sienne et une autre) est conservé en extrait de 500 caractères au plus, avec jeton, URL, hôte et chemin remplacés (<jeton>, <url>)', /REPTEXTE/.test(t1.client.message) && t1.diagnostic.corps_extrait.length <= 500 && /<jeton>/.test(t1.diagnostic.corps_extrait) && (t1.diagnostic.corps_extrait.match(/<url>/g) || []).length >= 2 && !FUITE.test(t1.diagnostic.corps_extrait) && !t1.diagnostic.corps_extrait.includes(TOKEN)); }
  nD = ENTREES.length;
  r = await ps('dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app27', '-Messages', msgs('m_vv', ['REPVIDE', 'REPVIDE', 'jamais envoye']), ...base]);
  attendu('OUT-3 / décision 4 (DIAG) : deux réponses vides de suite arrêtent le dialogue (comptées comme des erreurs), aucun troisième tour', r.code === 0 && /Deux erreurs consecutives/.test(r.out) && /Fin : 2 tour/.test(r.out) && synD('CAMP-TEST-A2D').arret === 'deux_erreurs_consecutives' && ENTREES.length === nD, r.out + r.err);
  nD = ENTREES.length;
  r = await ps('dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app28', '-Messages', msgs('m_vov', ['REPVIDE', 'Bonjour', 'REPNULL', 'Merci', '/fin']), ...base]);
  attendu('OUT-3 : une réponse vide suivie d\'un tour réussi remet le compteur à zéro (4 tours, aucun arrêt)', r.code === 0 && /Fin : 4 tour/.test(r.out) && !/Deux erreurs/.test(r.out) && synD('CAMP-TEST-A2D').arret === null && ENTREES.length === nD + 2, r.out + r.err);
  r = await ps('dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app29', '-Messages', msgs('m_403', ['un', 'deux']), '-Webhook', URL, '-FichierJeton', fMauvais, '-ModeTest', '-RacineSorties', SORT]);
  const d403 = dirD('CAMP-TEST-A2D'), t403 = lireJson(path.join(d403, 'tours', 'T001.json'));
  attendu('OUT-3 / T2 : un refus HTTP (403) reste « ERREUR : transport (http 403) » (classe transport), non confondu avec une réponse vide ; le journal garde la cause nettoyée', /ERREUR : transport \(http 403\)/.test(r.out) && !/REPONSE (VIDE|INATTENDUE|ILLISIBLE)/.test(r.out) && t403.diagnostic.classe === 'transport' && t403.reponse === null && /transport http=403/.test(fs.readFileSync(path.join(d403, 'journal.log'), 'utf8')) && !(tousTextes(d403) + r.out).includes('MAUVAIS'), r.out + r.err);
  r = await ps('dialoguer.ps1', ['-Campagne', fDp, '-GoRef', 'GO_CAMP_app30', '-Messages', msgs('m_down', ['un', 'deux']), '-Webhook', 'http://127.0.0.1:1/webhook/test', '-FichierJeton', fJeton, '-ModeTest', '-RacineSorties', SORT, '-TimeoutSec', '10']);
  const dDw = dirD('CAMP-TEST-A2D');
  attendu('OUT-3 / T2 / N-A : serveur injoignable (hors délai) : « ERREUR : transport (http 0) », deux erreurs arrêtent, le journal et le fichier de tour ne contiennent ni hôte, ni URL, ni port', /ERREUR : transport \(http 0\)/.test(r.out) && lireJson(path.join(dDw, 'tours', 'T001.json')).diagnostic.classe === 'transport' && !/127\.0\.0\.1|localhost|:1\/webhook/.test(tousTextes(dDw) + r.out + r.err), r.out + r.err);
  // campagne.ps1 : reponses vides
  const fR = c42('CAMP-TEST-A2R', { passes: [{ id: 'R1', profil: 'demo_selection' }], scenarios: [un('S1', ['REPVIDE', 'Bonjour']), un('S2', ['Merci'])] });
  FAUX.version = 'nils.conducteur@0.4.2-cand';
  r = await ps('campagne.ps1', ['-Campagne', fR, '-GoRef', 'GO_CAMP_app31', ...base]);
  let sR = synD('CAMP-TEST-A2R'), dR = dirD('CAMP-TEST-A2R');
  attendu('OUT-3 (campagne.ps1) : réponse vide au tour 1 de S1 = erreur reponse_vide comptée (n=1), non bloquante (la campagne n\'arrête qu\'à deux erreurs de suite) : tour 2 de S1 et S2 joués, 2 tours aboutis sur 3, arrêt null, code 0 ; trace du tour classée ; ni URL ni jeton', r.code === 0 && sR.arret === null && sR.tours_joues === 3 && sR.tours_ok === 2 && sR.erreurs.length === 1 && sR.erreurs[0].code === 'reponse_vide' && sR.erreurs[0].n === 1 && lireJson(path.join(dR, 'tours', 'R1', 'S1_T01.json')).diagnostic.classe === 'reponse_vide' && /reponse_vide http=200 longueur=0/.test(fs.readFileSync(path.join(dR, 'journal.log'), 'utf8')) && !FUITE.test(tousTextes(dR)), r.out + r.err + JSON.stringify(sR.erreurs));
  const fR2 = c42('CAMP-TEST-A2R', { passes: [{ id: 'R1', profil: 'demo_selection' }], scenarios: [un('S1', ['REPNULL', 'REPTAB', 'jamais envoye']), un('S2', ['jamais non plus'])] });
  r = await ps('campagne.ps1', ['-Campagne', fR2, '-GoRef', 'GO_CAMP_app32', ...base]);
  sR = synD('CAMP-TEST-A2R');
  attendu('OUT-3 (campagne.ps1) : deux réponses non-objet de suite (null puis []) arrêtent la campagne (deux_erreurs_consecutives, code 2) ; erreurs comptées par classe', r.code === 2 && sR.arret === 'deux_erreurs_consecutives' && sR.tours_joues === 2 && sR.erreurs.length === 1 && sR.erreurs[0].code === 'reponse_non_objet' && sR.erreurs[0].n === 2, r.out + r.err + JSON.stringify(sR.erreurs));

  // -- 4. N-A : empreinte a la place de l'hote ; message transport nettoye
  const jD = fs.readFileSync(path.join(dirD('CAMP-TEST-A2D'), 'journal.log'), 'utf8'), jC = fs.readFileSync(path.join(dR, 'journal.log'), 'utf8');
  const jD1 = fs.readFileSync(path.join(d403, 'journal.log'), 'utf8');
  attendu('N-A (SEC-NE-21b) : la ligne « debut » des deux journaux porte url_empreinte = 12 premiers caractères hexadécimaux du SHA-256 de l\'URL appelée, et plus « hote= » ; ni hôte, ni URL, ni port dans le journal', new RegExp('debut CAMP-TEST-A2R ENV-APP2 GO_CAMP_app31 url_empreinte=' + sha12(URL) + '\\r?\\n').test(jC) && new RegExp('debut CAMP-TEST-A2D ENV-APP2 GO_CAMP_app29 url_empreinte=' + sha12(URL) + '\\r?\\n').test(jD1) && !/hote=/.test(jC + jD + jD1) && !FUITE.test(jC + jD + jD1));
  const sn2 = await psS('na', ["$u = 'https://recette.exemple.invalid:8443/webhook/abc-123_x/def'; $j = 'JETONFICTIF0123456789'",
    "Write-Host ('M1=' + (Clear-Message -Texte ('Impossible de resoudre le nom distant : ''recette.exemple.invalid'' ; ' + $u + ' ; jeton ' + $j + ' ; chemin /webhook/abc-123_x/def ; autre http://interne.exemple.invalid/x?y=1') -Jeton $j -Url $u))",
    "Write-Host ('M2=' + (Clear-Message -Texte ('x' * 300) -Jeton $j -Url $u -Max 200).Length)",
    "Write-Host ('M3=' + (Clear-Message -Texte 'Le delai attendu est depasse' -Jeton $j -Url $u))",
    "Write-Host ('E1=' + (Get-EmpreinteUrl -Url 'abc') + ' ' + (Get-EmpreinteUrl -Url $u).Length)"]);
  const lN = sn2.out.split(/\r?\n/).map(s => s.trim()), vN = k => (lN.find(l => l.startsWith(k + '=')) || '').slice(k.length + 1);
  attendu('N-A : le message réseau est nettoyé du jeton, de l\'URL complète, de l\'hôte (sans tenir compte de la casse), du chemin du webhook et de toute URL résiduelle ; tronqué à 200 ; un message sans URL est inchangé ; empreinte = SHA-256 (abc -> ba7816bf8f01…), 12 caractères', !/JETONFICTIF|exemple\.invalid|abc-123_x|8443|https?:/i.test(vN('M1')) && /<jeton>/.test(vN('M1')) && /<hote>/.test(vN('M1')) && /<chemin>/.test(vN('M1')) && /<url>/.test(vN('M1')) && vN('M2') === '200' && vN('M3') === 'Le delai attendu est depasse' && /^ba7816bf8f01 12$/.test(vN('E1')), sn2.out + sn2.err);

  // -- 5. N-E : commentaires de la ligne 9
  attendu('N-E (SEC-NE-21b) : ligne 9 de campagne.ps1 et de dialoguer.ps1 : la seule URL appelée est celle du fichier d\'URL de recette (plus « seule URL appelée : -Webhook »)', ['campagne.ps1', 'dialoguer.ps1'].every(f => { const L = src(f).split('\n'); return /fichier d'URL de recette/.test(L[8]) && !/URL appelee (est )?: ?-Webhook\.|URL appelee est -Webhook\./.test(src(f)); }));

  // -- 6. OUT-3 : try/finally, synthese partielle en_cours, interruption
  const fX = c42('CAMP-TEST-A2X', { passes: [{ id: 'X1', profil: 'demo' }], scenarios: [un('S1', ['Bonjour', 'Un tour TOTALBAD', 'jamais envoye'])] });
  const nX = REQUETES.length;
  r = await ps('campagne.ps1', ['-Campagne', fX, '-GoRef', 'GO_CAMP_app33', ...base]);
  let sX = synD('CAMP-TEST-A2X'), dX = dirD('CAMP-TEST-A2X');
  attendu('OUT-3 (campagne.ps1) : erreur du script au tour 2 (coût illisible) : try/finally = synthese.json écrite avec arret = interrompu et le tour 1 compté, journal « fin arret=interrompu », verrous de campagne et d\'enveloppe libérés, code non nul, aucun troisième tour', r.code !== 0 && sX.arret === 'interrompu' && sX.tours_joues === 2 && REQUETES.length === nX + 2 && /fin arret=interrompu/.test(fs.readFileSync(path.join(dX, 'journal.log'), 'utf8')) && verrousLibres('CAMP-TEST-A2X'), r.out + r.err);
  const fDx = dlg('CAMP-TEST-A2D');
  r = await ps('dialoguer.ps1', ['-Campagne', fDx, '-GoRef', 'GO_CAMP_app34', '-Messages', msgs('m_bad', ['Bonjour', 'Un tour TOTALBAD', 'suite']), ...base]);
  const sDx = synD('CAMP-TEST-A2D');
  attendu('OUT-3 (dialoguer.ps1) : erreur du script au tour 2 : synthese.json arret = interrompu (tours 2), verrous libérés, code non nul', r.code !== 0 && sDx.arret === 'interrompu' && sDx.tours === 2 && verrousLibres('CAMP-TEST-A2D'), r.out + r.err);
  r = await ps('dialoguer.ps1', ['-Campagne', fDx, '-GoRef', 'GO_CAMP_app35', '-Messages', msgs('m_ok', ['Bonjour', 'Merci', '/fin']), ...base]);
  attendu('OUT-3 : après une sortie anormale, le verrou est reprenable (le dialogue suivant se joue : 2 tours, arrêt null) ; la fin normale réécrit la synthèse (plus en_cours ni interrompu)', r.code === 0 && /Fin : 2 tour/.test(r.out) && synD('CAMP-TEST-A2D').arret === null && synD('CAMP-TEST-A2D').tours === 2 && verrousLibres('CAMP-TEST-A2D'), r.out + r.err);
  r = await ps('campagne.ps1', ['-Campagne', fA, '-GoRef', 'GO_CAMP_app36', '-Scenarios', 'S1', '-Passes', 'E1', ...base]);
  attendu('OUT-3 : fin normale de campagne.ps1 = synthese.json arret null (jamais en_cours) ; verrous libérés', r.code === 0 && synD('CAMP-TEST-A2E').arret === null && !/en_cours|interrompu/.test(fs.readFileSync(path.join(dirD('CAMP-TEST-A2E'), 'synthese.json'), 'utf8')) && verrousLibres('CAMP-TEST-A2E'), r.out + r.err);
  // arret force du processus (fenetre fermee) : le bloc finally ne s'execute pas ; la synthese ecrite apres le dernier tour (en_cours) reste, et le verrou orphelin se reprend
  const fK = c42('CAMP-TEST-A2K', { passes: [{ id: 'K1', profil: 'demo' }], scenarios: [un('S1', ['k1', 'k2 LENT', 'k3'])] });
  const pk = spawn(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(OUTILS, 'campagne.ps1'), '-Campagne', fK, '-GoRef', 'GO_CAMP_app37', ...base], { windowsHide: true });
  const kClose = new Promise(res => pk.on("close", res)); const nKill = REQUETES.length;
  const kOk = await attendre(() => REQUETES.length >= nKill + 2, 60000);
  pk.kill(); await kClose;
  const sK = synD('CAMP-TEST-A2K');
  attendu('OUT-3 : arrêt forcé du processus en plein tour 2 : synthese.json du tour 1 présente avec arret = en_cours (1 tour joué, 1 ok) ; le verrou orphelin (fichier laissé, plus aucun processus) ne bloque pas', kOk && sK.arret === 'en_cours' && sK.tours_joues === 1 && sK.tours_ok === 1 && fs.existsSync(path.join(SORT, 'CAMP-TEST-A2K', 'verrou.lock')));
  const fK2 = c42('CAMP-TEST-A2K', { passes: [{ id: 'K1', profil: 'demo' }], scenarios: [un('S1', ['k1'])] });
  r = await ps('campagne.ps1', ['-Campagne', fK2, '-GoRef', 'GO_CAMP_app38', ...base]);
  attendu('OUT-3 : le verrou orphelin est repris par l\'exécution suivante (1 tour, code 0, arret null) puis retiré', r.code === 0 && synD('CAMP-TEST-A2K').arret === null && verrousLibres('CAMP-TEST-A2K'), r.out + r.err);
  // synthese en_cours pendant la campagne : relue apres le tour 1 d'un processus en vol (voir ci-dessus) ; ici, ecriture a chaque tour = le fichier existe avant la fin
  attendu('OUT-3 : le code écrit la synthèse partielle à chaque tour (Sauver-Synthese -Arret \'en_cours\') et en bloc finally (interrompu) dans les deux scripts', ['campagne.ps1', 'dialoguer.ps1'].every(f => /Sauver-Synthese -Arret 'en_cours'/.test(src(f)) && /Sauver-Synthese -Arret 'interrompu'/.test(src(f)) && /\} finally \{/.test(src(f)) && /Liberer-Verrou -Verrou \$verrou/.test(src(f))));

  // -- 7. Latence par palier
  const slat = await psS('latence', ["$l = Get-LatenceParType -Lignes @([pscustomobject]@{ ok = $true; type_tour = 'sans_competence'; ms = 10000; appelant_ms = 9400; conducteur_ms = 8900; redaction_ms = 8200 }, [pscustomobject]@{ ok = $true; type_tour = 'sans_competence'; ms = 5000; appelant_ms = 4500; conducteur_ms = $null; redaction_ms = $null }, [pscustomobject]@{ ok = $false; type_tour = 'sans_competence'; ms = 1; appelant_ms = 1; conducteur_ms = 1; redaction_ms = 1 })",
    "$t = $l['tous']; Write-Host ('P1=' + $t.client_ms.n + '/' + $t.appelant_ms.n + '/' + $t.conducteur_ms.n + '/' + $t.redaction_ms.n + '/' + $t.reste_ms.n)",
    "Write-Host ('P2=' + $t.reste_ms.p50 + '/' + $t.client_vers_appelant_ms.max + '/' + $t.appelant_hors_conducteur_ms.p50 + '/' + $t.conducteur_hors_redaction_ms.p50 + '/' + $t.part_redaction_pct.p50 + '/' + $t.redaction_ms.p50 + '/' + $t.conducteur_ms.p50)",
    "Write-Host ('P3=' + (($t.Keys) -join ','))", "Write-Host ('P4=' + $l['une_competence'].redaction_ms.n + '/' + $l['une_competence'].reste_ms.p50)"]);
  const lL = slat.out.split(/\r?\n/).map(s => s.trim()), vL = k => (lL.find(l => l.startsWith(k + '=')) || '').slice(k.length + 1);
  attendu('DIAG-DLG01 (3) : latence par palier, tours aboutis seulement : client / appelant / conducteur / rédaction (n par palier ; un palier absent est ignoré, jamais compté 0) ; reste = client - rédaction = 1 800 ; segments client->appelant 600, appelant->conducteur 500, conducteur->rédaction 700 ; part de la rédaction 82 % ; types sans mesure = null', vL('P1') === '2/2/1/1/1' && vL('P2') === '1800/600/500/700/82/8200/8900' && vL('P3') === 'client_ms,appelant_ms,conducteur_ms,redaction_ms,reste_ms,client_vers_appelant_ms,appelant_hors_conducteur_ms,conducteur_hors_redaction_ms,part_redaction_pct' && vL('P4') === '0/', slat.out + slat.err);
  const lt9 = lireJson(path.join(dA, 'synthese.json')).latence_aboutis_par_type.tous;
  attendu('DIAG-DLG01 (3) : synthese.json de campagne.ps1 porte le découpage par palier (9 tours : conducteur, rédaction 1 500 ms au faux conducteur, reste, segments, part) ; lignes avec conducteur_ms et redaction_ms ; ancien contenu (client_ms, appelant_ms) conservé', lt9.client_ms.n === 9 && lt9.conducteur_ms.n === 9 && lt9.redaction_ms.n === 9 && lt9.redaction_ms.p50 === 1500 && lt9.conducteur_ms.p50 === 2000 && lt9.reste_ms.n === 9 && lt9.part_redaction_pct.n === 9 && lt9.appelant_ms.n === 9 && lireJson(path.join(dA, 'synthese.json')).lignes.every(l => l.redaction_ms === 1500 && l.conducteur_ms === 2000));
  const sLd = lireJson(path.join(dirD('CAMP-TEST-A2D'), 'synthese.json')).latence_aboutis_par_type.tous;
  attendu('DIAG-DLG01 (3) : synthese.json de dialoguer.ps1 porte aussi le découpage par palier (rédaction 1 500 ms, conducteur 2 000 ms)', sLd.redaction_ms.p50 === 1500 && sLd.conducteur_ms.p50 === 2000 && sLd.reste_ms.n === sLd.client_ms.n);

  // -- scripts : ASCII seulement (PowerShell 5.1 lit sans BOM selon la page de code)
  attendu('scripts PowerShell : ASCII seulement', ['campagne.ps1', 'campagne_commun.ps1', 'dialoguer.ps1'].every(f => /^[\x00-\x7F]*$/.test(fs.readFileSync(path.join(OUTILS, f), 'utf8'))));

  // -- fichiers de campagne livrés
  const ci = lireJson(fInt), ce = lireJson(fEval), cd = lireJson(path.join(D, 'CAMP-DIALOGUE-KRIS.json'));
  attendu('CAMP-INT-01 : enveloppe ENV-DEVOS (10), 6 passes (3 profils x 2), 10 conversations, 35 tours, sans identité ; estimation 2,31 à 5,67', ci.enveloppe === 'ENV-DEVOS' && ci.enveloppe_usd === 10 && ci.passes.length === 6 && ci.scenarios.length === 10 && ci.scenarios.reduce((s, x) => s + x.messages.length, 0) === 35 && ci.scenarios.every(s => s.prerequis.length === 0) && proche(ci.estimation_usd[0], 2.31) && proche(ci.estimation_usd[1], 5.67));
  attendu('CAMP-EVAL-01 : enveloppe ENV-QUALYS (15), 3 passes demo_selection, 50 cas CONT + 40 golfeurs, messages seuls (aucune clé d\'attendu) ; estimation C6 (558 tours : 6,138 à 15,066)', ce.enveloppe === 'ENV-QUALYS' && ce.enveloppe_usd === 15 && ce.passes.length === 3 && ce.scenarios.filter(s => /^CONT/.test(s.famille)).length === 50 && ce.scenarios.filter(s => s.famille === 'GOLF').length === 40 && ce.scenarios.every(s => Object.keys(s).every(k => ['id', 'famille', 'prerequis', 'messages', 'profil_test', 'theme', 'statut'].includes(k)) && s.messages.length > 0 && s.messages.every(m => typeof m === 'string'))
    && ce.passes.length * ce.scenarios.reduce((s, x) => s + x.messages.length, 0) === 558 && proche(ce.estimation_usd[0], 6.138) && proche(ce.estimation_usd[1], 15.066));
  const cont = ce.scenarios.filter(s => /^CONT/.test(s.famille)), jouables = cont.filter(s => !s.prerequis.length);
  attendu('CAMP-EVAL-01 : marquage CONT d\'après les clés : exactement les 12 cas jouables de QUAL-S2 (31 tours)', jouables.map(s => s.id).join() === ['02-03', '03-03', '04-04', '07-01', '07-02', '07-03', '08-03', '08-04', '08-05', '10-04', '11-03', '11-04'].map(x => 'SYNTH-CONT-' + x).join() && jouables.reduce((s, x) => s + x.messages.length, 0) === 31, jouables.map(s => s.id).join());
  const pre = id => (cont.find(s => s.id === 'SYNTH-CONT-' + id) || { prerequis: [] }).prerequis.join();
  attendu('CAMP-EVAL-01 : marques ajoutées (fixture de compétence, session neuve, historique initial, mémoire E1, identité par tour)', /fixture_competence/.test(pre('08-02')) && /session_neuve_non_geree/.test(pre('09-01')) && /session_neuve_non_geree/.test(pre('09-03')) && /historique_initial_non_transmis/.test(pre('11-05')) && /K2-6:memoire_e1/.test(pre('05-04')) && /K2-6:identite/.test(pre('10-02')) && /K2-6:identite/.test(pre('10-03')), ['08-02', '09-01', '09-03', '11-05', '05-04', '10-02', '10-03'].map(pre).join(' | '));
  attendu('CAMP-EVAL-01 : tous les golfeurs portent un prérequis K2-6 et la marque « à remplacer par SC-01 à SC-40 »', ce.scenarios.filter(s => s.famille === 'GOLF').every(s => s.prerequis.some(p => /^K2-6/.test(p)) && s.prerequis.includes('a_remplacer_par_SC-01_a_SC-40') && /SC-01 a SC-40/.test(s.statut)));
  attendu('CAMP-DIALOGUE-KRIS : enveloppe ENV-KRIS (10), dialogue, profil par défaut demo_selection', cd.enveloppe === 'ENV-KRIS' && cd.enveloppe_usd === 10 && cd.mode === 'dialogue' && cd.profil_par_defaut === 'demo_selection');
  attendu('les trois campagnes livrées correspondent à la table campagne -> enveloppe de Paramètres', ci.enveloppe === livre.campagne_enveloppe[ci.campagne] && ce.enveloppe === livre.campagne_enveloppe[ce.campagne] && cd.enveloppe === livre.campagne_enveloppe[cd.campagne]);

  serveur.close();
  fs.rmSync(T, { recursive: true, force: true });
  console.log('\n' + ok + ' OK, ' + ko + ' échec(s)');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('ERREUR DU TEST :', e); process.exit(2); });
