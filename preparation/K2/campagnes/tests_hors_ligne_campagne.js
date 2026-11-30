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
  'CAMP-DIALOGUE-KRIS': 'ENV-KRIS', 'CAMP-TEST-DLG2': 'ENV-KRIS', 'CAMP-TEST-DLG3': 'ENV-KRIS' };
const PARAMS_TEST = { conducteur_id: 'cAnDiDaTfAkE0001', table_registre_id: 'tAbReGiStReTest01', enveloppes_usd: { 'ENV-TEST': 5, 'ENV-PLAF': 0.035, 'ENV-KRIS': 10 }, campagne_enveloppe: CAMP_ENV,
  campagnes_ouvertes: Object.keys(CAMP_ENV), fenetre_requete_usd: 5, bornes_jetons: { entree: 40000, sortie: 4000 }, tarif_embedding_usd_par_million: 0.1 };
const TARIF = { motif: 'gpt-6.2-sol', entree: '2.00', sortie: '10.00', cache_lecture: '0.10', cache_ecriture: '2.50', depuis: '2026-03-01' };
const TARIF_H = { motif: 'claude-haiku-4', entree: '1.00', sortie: '5.00', cache_lecture: '0.10', cache_ecriture: '1.25', depuis: '2026-01-01' };
const BORNE = (40000 * 2 + 4000 * 10) / 1e6; // 0,12 USD : borne d'une étape au tarif de référence (bornes de Paramètres)
const corps = (o) => Object.assign({ campagne: 'CAMP-TEST-01', enveloppe: 'ENV-TEST', go_ref: 'GO_CAMP_test1', profil: 'demo', session_id: 'sess-test-01', tour_id: 1, message: 'Bonjour', session: {}, historique: [] }, o || {});
const garde = (b, p) => run('Garde campagne', [{}], { [NW]: { body: b }, [NP]: Object.assign({}, PARAMS_TEST, p || {}) })[0].json;

// ---- Structure
const txt = fs.readFileSync(path.join(D, 'workflow_appelant_campagne.json'), 'utf8');
attendu('14 nœuds, inactif, hors MCP, un seul déclencheur : le webhook', wf.nodes.length === 14 && wf.active === false && wf.settings.availableInMCP === false && wf.nodes.filter(n => /Trigger$|webhook$/.test(n.type) && !/respond/i.test(n.type)).length === 1);
attendu('B1 : aucune donnée d\'exécution conservée (succès none, erreur none, exécutions manuelles non enregistrées)', wf.settings.saveDataSuccessExecution === 'none' && wf.settings.saveDataErrorExecution === 'none' && wf.settings.saveManualExecutions === false);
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

// ---- Mesurer
const sortieCond = (extra) => Object.assign({ statut: 'ok', reponse_fanzone: { reponse: 'Voici un exercice.', type: 'texte', choix: [], chiffres_utilises: [{ k: 1 }] }, delta: [{ op: 'preference', cle: 'habitudes_entrainement', valeur: 'mardi' }],
  journal: { methode: 'redaction', duree_ms: 2000, motifs: ['m1'], plan: { capacites: ['eos.consulter'] }, bloquants: [], lecture: { versions: { conducteur: 'nils.conducteur@0.3.2-mem' }, redaction_ms: 1500, domaine: 'exercice' },
    appels: [{ type: 'etape', etape: 'redaction', mesure: true, jetons: { entree: 3000, sortie: 400 } }, { type: 'competence', capacite: 'eos', competence: 'eos.consulter', statut: 'ok', duree_ms: 40, appels_llm: 0, parametres: { date_carte: '2026-11-01' } }] },
  traces: { v04: { version: 'nils.conducteur@0.4.1-cand', drapeaux: { actifs: ['controle_contexte'], erreurs: [] }, aiguillage: { intention: 'exercice', contexte_requis: ['calendrier'], competences: [] } }, memoire: { lignes_lues: 0 }, registre: 'reg1',
    besoins: [{ capacite: 'eos.consulter', justification: 'exercice demande' }], refuses: [{ capacite: 'data', motif: 'refus actif' }], controle_conducteur: { ok: true } } }, extra || {});
const mesx = (o, tar, p, b) => run('Mesurer', [o], { [NPR]: prep(b || corps(), null, tar, p), [NG]: garde(b || corps()) })[0].json;
const mes = o => mesx(o);
const m1 = mes(sortieCond());
attendu('mesurer : sorties par tour (texte, traces.v04, besoins, mémoire, chiffres, compétences, latence, coût, session, delta)', m1.reponse.ok && m1.reponse.texte === 'Voici un exercice.' && m1.reponse.traces_v04.version === 'nils.conducteur@0.4.1-cand' && m1.reponse.memoire.lignes_lues === 0 && m1.reponse.chiffres_utilises.length === 1 && m1.reponse.competences.length === 1 && m1.reponse.latence_ms.conducteur === 2000 && m1.reponse.latence_ms.redaction === 1500 && m1.reponse.delta.length === 1 && m1.reponse.enveloppe === 'ENV-TEST');
attendu('E3 : journal du plan lu dans journal.plan, aiguillage et contexte requis, besoins (capacité, justification) recopiés séparément', m1.reponse.journal_plan.capacites[0] === 'eos.consulter' && m1.reponse.aiguillage.intention === 'exercice' && m1.reponse.contexte_requis[0] === 'calendrier' && m1.reponse.besoins[0].justification === 'exercice demande');
attendu('E3 : paramètres des appels de compétence conservés', /date_carte/.test(m1.reponse.competences[0].parametres) && /2026-11-01/.test(m1.reponse.competences[0].parametres));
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
const hk = sortieCond(); hk.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', modele: 'claude-haiku-4-5', trace: { haiku_in: 1000, haiku_out: 500 } });
const m3 = mesx(hk, [TARIF, TARIF_H]);
attendu('E7 : jetons rendus par la compétence (haiku_in / haiku_out) x tarif du modèle de la table = calculé (1000 x 1 + 500 x 5 = 0,0035)', proche(m3.reponse.cout.calcule_usd, 0.0035) && m3.reponse.cout.estime_usd === 0 && !m3.reponse.anomalies.includes('tarif_competence_absent') && m3.reponse.cout.appels_llm_competences === 1);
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

// ---- Faux webhook local : rejoue Garde, Préparer, Entrée, (faux conducteur), Mesurer avec un faux registre
const TOKEN = 'TOK-' + crypto.randomBytes(16).toString('hex');
const REGISTRE = [], REQUETES = [], ENTREES = [];
function fauxConducteur(e) {
  ENTREES.push(e);
  const msg = e.message;
  if (/INDIRECT/.test(msg)) return { error: { message: 'GARDE_BUDGET : appel de modèle indirect non tarifé (calendrier) : coût inconnu — aucun appel payant lancé' } };
  if (/EMBED/.test(msg)) return { error: { message: 'GARDE_BUDGET : appel d\'embedding non tarifé : coût inconnu — aucun appel payant lancé' } };
  if (/PANNE/.test(msg)) return { error: { message: 'boum' } };
  const o = sortieCond({ reponse_fanzone: { reponse: 'Reponse simulee ' + e.tour_id, type: 'texte', choix: [] } });
  o.traces.v04.drapeaux.actifs = Object.keys(e.v04.drapeaux).sort();
  if (/BADVERSION/.test(msg)) o.traces.v04.version = 'nils.conducteur@0.4.0-cand';
  if (/LLMCOMP/.test(msg)) o.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 1 });
  if (/INCONNU/.test(msg)) o.journal.appels[0].modele = 'modele-inconnu-9';
  return o;
}
function traiter(b) {
  const nodes = { [NW]: { body: b }, [NP]: PARAMS_TEST };
  const g = run('Garde campagne', [{}], nodes)[0].json; if (!g.ok) return g.reponse;
  nodes[NG] = g; nodes['Lire registre'] = REGISTRE.length ? REGISTRE : [{}];
  const pp = run(NPR, [TARIF], nodes)[0].json; if (!pp.ok) return pp.reponse;
  nodes[NPR] = pp;
  const gb = pp.entree.garde_budget; if (!(gb.enveloppe_usd <= 5 && gb.plafond_passe_usd <= gb.restant_usd && gb.restant_usd <= 5)) throw new Error('garde budgétaire du conducteur incohérente');
  const m = run('Mesurer', [fauxConducteur(run('Entrée du conducteur', [{}], nodes)[0].json)], nodes)[0].json;
  REGISTRE.push(m.ligne);
  if (/SANSCOUT/.test(b.message)) delete m.reponse.cout; // réponse sans coût : B3
  return m.reponse;
}
const serveur = http.createServer((req, res) => {
  let buf = []; req.on('data', c => buf.push(c)); req.on('end', () => {
    let corpsRecu = null; try { corpsRecu = JSON.parse(Buffer.concat(buf).toString('utf8')); } catch (x) { /* corps non JSON */ }
    REQUETES.push({ url: req.url, method: req.method, jeton_ok: req.headers['x-nils-campagne'] === TOKEN, content_type: req.headers['content-type'], enveloppe: corpsRecu && corpsRecu.enveloppe });
    if (req.method !== 'POST' || req.headers['x-nils-campagne'] !== TOKEN) { res.writeHead(403, { 'content-type': 'application/json' }); return res.end('{"message":"Forbidden"}'); }
    let r; try { r = traiter(corpsRecu); } catch (e) { r = { ok: false, refus: 'corps_invalide', detail: String(e.message).slice(0, 80) }; }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(r));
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
  const port = serveur.address().port, URL = 'http://127.0.0.1:' + port + '/webhook/test';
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
  attendu('refus : aucune requête envoyée par les refus de configuration, aucun dossier hors de la racine de sortie', REQUETES.length === n0 && !fs.existsSync(path.join(T, 'evasion')) && !fs.existsSync(SORT));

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
  const fDref = camp('CAMP-DIALOGUE-KRIS', { campagne: 'CAMP-DIALOGUE-KRIS', enveloppe: 'ENV-KRIS', mode: 'scenarios', enveloppe_usd: 10, passes: [], scenarios: [] });
  await refusPs('dialoguer.ps1 : refuse un fichier qui n\'est pas un dialogue', 'dialoguer.ps1', ['-Campagne', fDref, '-GoRef', 'GO_CAMP_dlg2', '-Messages', fM, ...base], 'dialogue');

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
