// NILS S2-CAMPAGNES — contrôles hors ligne de l'appelant de campagne et des scripts (campagne.ps1, dialoguer.ps1). Aucun réseau hors boucle locale : un faux webhook local (127.0.0.1) rejoue le code des nœuds livrés avec un faux conducteur et un faux registre.
// Aucun appel n8n, Supabase ou LLM. Usage : node tests_hors_ligne_campagne.js  (Node de référence ; PowerShell 5.1 pour les scripts)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), crypto = require('crypto');
const { spawn, execFileSync } = require('child_process');
const D = __dirname, DEPOT = path.join(D, '..', '..', '..'), OUTILS = path.join(DEPOT, 'outils');
const codes = JSON.parse(fs.readFileSync(path.join(D, 'codes_noeuds_campagne.json'), 'utf8'));
const wf = JSON.parse(fs.readFileSync(path.join(D, 'workflow_appelant_campagne.json'), 'utf8'));
let ok = 0, ko = 0;
const attendu = (nom, cond, detail) => { if (cond) ok++; else ko++; console.log((cond ? 'OK     ' : 'ECHEC  ') + nom + (detail && !cond ? ' | ' + detail : '')); };

// ---- harnais de nœuds de code
function run(nom, input, nodes) {
  const mk = v => { const a = Array.isArray(v) ? v : [v]; return { first: () => ({ json: a[0] }), all: () => a.map(j => ({ json: j })) }; };
  return new Function('$input', '$', codes[nom])(mk(input), n => { if (!(n in nodes)) throw new Error('nœud inconnu ' + n); return mk(nodes[n]); });
}
const NP = 'Paramètres (à renseigner par Kris)', NG = 'Garde campagne', NPR = "Préparer l'appel", NW = 'Webhook campagne';
const PARAMS_TEST = { conducteur_id: 'cAnDiDaTfAkE0001', table_registre_id: 'tAbReGiStReTest01', plafonds_campagne_usd: { 'CAMP-TEST-01': 5, 'CAMP-TEST-PLAF': 0.035, 'CAMP-TEST-VERS': 5, 'CAMP-DIALOGUE-KRIS': 5 },
  campagnes_ouvertes: ['CAMP-TEST-01', 'CAMP-TEST-PLAF', 'CAMP-TEST-VERS', 'CAMP-DIALOGUE-KRIS'], fenetre_requete_usd: 5, forfait_competence_llm_usd: 0.01, tarif_embedding_usd_par_million: 0.1 };
const TARIF = { motif: 'gpt-6.2-sol', entree: '2.00', sortie: '10.00', cache_lecture: '0.10', cache_ecriture: '2.50' };
const corps = (o) => Object.assign({ campagne: 'CAMP-TEST-01', go_ref: 'GO_CAMP_test1', profil: 'demo', session_id: 'sess-test-01', tour_id: 1, message: 'Bonjour', session: {}, historique: [] }, o || {});
const garde = (b, p) => run('Garde campagne', [{}], { [NW]: { body: b }, [NP]: Object.assign({}, PARAMS_TEST, p || {}) })[0].json;

// ---- Structure
const txt = fs.readFileSync(path.join(D, 'workflow_appelant_campagne.json'), 'utf8');
attendu('14 nœuds, inactif, hors MCP, un seul déclencheur : le webhook', wf.nodes.length === 14 && wf.active === false && wf.settings.availableInMCP === false && wf.nodes.filter(n => /Trigger$|webhook$/.test(n.type) && !/respond/i.test(n.type)).length === 1);
const wh = wf.nodes.find(n => n.type === 'n8n-nodes-base.webhook');
attendu('webhook POST, authentification par en-tête (jeton comparé par n8n), réponse par nœud', wh.parameters.httpMethod === 'POST' && wh.parameters.authentication === 'headerAuth' && wh.parameters.responseMode === 'responseNode' && wh.credentials.httpHeaderAuth.name === 'NILS Campagne - jeton');
attendu('chemin du webhook à remplacer (aucun chemin devinable livré)', /^A_REMPLACER/.test(wh.parameters.path));
attendu('credentials par nom seul', wf.nodes.filter(n => n.credentials).every(n => Object.values(n.credentials).every(c => c.name && !('id' in c))));
attendu('aucun identifiant du gel, de P2-a, de credential ni jeton dans le JSON (hors la garde, qui interdit le gel)', !/crSYXfMwpLb9zhEN|7WP50lh2hvfuxOkn|s1ba4ai3F5zZY1Fc|RnVmtAcnLn3TDf0f|Bearer |sk-[A-Za-z0-9]{10}/.test(JSON.stringify(wf.nodes.filter(n => n.name !== 'Garde campagne'))));
attendu('un seul nœud Postgres, lecture (select)', wf.nodes.filter(n => n.type === 'n8n-nodes-base.postgres').length === 1 && /^select /i.test(wf.nodes.find(n => n.type === 'n8n-nodes-base.postgres').parameters.query));
attendu("conducteur et table lus dans Paramètres (jamais dans la requête)", /Paramètres.*conducteur_id/.test(wf.nodes.find(n => n.type === 'n8n-nodes-base.executeWorkflow').parameters.workflowId.value) && wf.nodes.filter(n => n.type === 'n8n-nodes-base.dataTable').every(n => /Paramètres.*table_registre_id/.test(n.parameters.dataTableId.value)));
const cx = wf.connections;
attendu('graphe : refus de garde et plafond atteint répondent sans appeler le conducteur', cx['Garde ok ?'].main[1][0].node === 'Répondre (refus)' && cx['Appel autorisé ?'].main[1][0].node === 'Répondre (refus)' && cx['Appel autorisé ?'].main[0][0].node === 'Entrée du conducteur' && cx['Inscrire registre'].main[0][0].node === 'Répondre (tour)');
const livre = new Function(codes[NP])()[0].json;
attendu('paramètres livrés : identifiants à remplacer, aucune campagne ouverte, tarif embedding vide, plafonds 10 / 60 / 5, fenêtre 5, forfait 0,01',
  /^A_REMPLACER/.test(livre.conducteur_id) && /^A_REMPLACER/.test(livre.table_registre_id) && livre.campagnes_ouvertes.length === 0 && livre.tarif_embedding_usd_par_million === null && livre.plafonds_campagne_usd['CAMP-INT-01'] === 10 && livre.plafonds_campagne_usd['CAMP-EVAL-01'] === 60 && livre.plafonds_campagne_usd['CAMP-DIALOGUE-KRIS'] === 5 && livre.fenetre_requete_usd === 5 && livre.forfait_competence_llm_usd === 0.01);
attendu('garde : paramètres livrés refusés (installation_incomplete)', run('Garde campagne', [{}], { [NW]: { body: corps() }, [NP]: livre })[0].json.reponse.refus === 'installation_incomplete');

// ---- Garde
const refus = (nom, b, code, p) => { const r = garde(b, p); attendu('garde : ' + nom, r.ok === false && r.reponse.refus === code, JSON.stringify(r.reponse)); };
const bon = garde(corps({ profil: 'demo_selection' }));
attendu('garde : requête conforme, drapeaux du profil demo_selection (controle_contexte, selection_v04)', bon.ok === true && JSON.stringify(Object.keys(bon.appel.drapeaux).sort()) === '["controle_contexte","selection_v04"]');
attendu('garde : profil eteint = aucun drapeau ; demo = controle_contexte seul', Object.keys(garde(corps({ profil: 'eteint' })).appel.drapeaux).length === 0 && JSON.stringify(garde(corps()).appel.drapeaux) === '{"controle_contexte":true}');
refus('campagne non ouverte', corps(), 'campagne_non_ouverte', { campagnes_ouvertes: [] });
refus('campagne sans plafond', corps({ campagne: 'CAMP-AUTRE' }), 'campagne_sans_plafond');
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
const reg = (c, n) => Array.from({ length: n }, () => ({ evenement: 'tour', campagne: c, cout_usd: 0.5 }));
const p2 = prep(corps(), reg('CAMP-TEST-01', 2).concat(reg('CAMP-AUTRE', 50)));
attendu('préparer : cumul de la seule campagne (1,0 USD) ; plafond 5 ; la fenêtre reste 4 (restant)', p2.ok && p2.meta.cumul_avant === 1 && p2.entree.garde_budget.restant_usd === 4 && p2.meta.plafond === 5);
const p3 = prep(corps(), reg('CAMP-TEST-01', 9));
attendu('préparer : plafond de campagne atteint (4,5 sur 5 → fenêtre 0,5), puis refus à 5', p3.ok && p3.entree.garde_budget.restant_usd === 0.5 && prep(corps(), reg('CAMP-TEST-01', 10)).reponse.refus === 'plafond_campagne_atteint');
attendu('préparer : tarif illisible = aucun appel', prep(corps(), null, [{ motif: 'autre' }]).reponse.refus === 'tarif_illisible');
attendu('préparer : tarif embedding absent = null (la garde du conducteur refuse un embedding indirect)', prep(corps(), null, null, { tarif_embedding_usd_par_million: null }).entree.garde_budget.tarif_embedding_usd_par_million === null);
attendu('entrée du conducteur : objet d\'appel seul', JSON.stringify(run('Entrée du conducteur', [{}], { [NPR]: p1 })[0].json) === JSON.stringify(p1.entree));

// ---- Mesurer
const sortieCond = (extra) => Object.assign({ statut: 'ok', reponse_fanzone: { reponse: 'Voici un exercice.', type: 'texte', choix: [], chiffres_utilises: [{ k: 1 }] }, delta: [{ op: 'preference', cle: 'habitudes_entrainement', valeur: 'mardi' }],
  journal: { methode: 'redaction', duree_ms: 2000, motifs: ['m1'], lecture: { versions: { conducteur: 'nils.conducteur@0.3.2-mem' }, redaction_ms: 1500 }, appels: [{ type: 'etape', mesure: true, jetons: { entree: 3000, sortie: 400 } }, { type: 'competence', capacite: 'eos', competence: 'eos.consulter', statut: 'ok', duree_ms: 40, appels_llm: 0 }] },
  traces: { v04: { version: 'nils.conducteur@0.4.1-cand', drapeaux: { actifs: ['controle_contexte'], erreurs: [] }, aiguillage: { intention: 'exercice', contexte_requis: ['calendrier'], competences: [] } }, memoire: { lignes_lues: 0 }, registre: 'reg1' } }, extra || {});
const mes = (o, b) => run('Mesurer', [o], { [NPR]: prep(b || corps()), [NG]: garde(b || corps()) })[0].json;
const m1 = mes(sortieCond());
attendu('mesurer : sorties par tour (texte, traces.v04, journal du plan, besoins, mémoire, chiffres, compétences, latence, coût, session, delta)', m1.reponse.ok && m1.reponse.texte === 'Voici un exercice.' && m1.reponse.traces_v04.version === 'nils.conducteur@0.4.1-cand' && m1.reponse.journal_plan.intention === 'exercice' && m1.reponse.besoins[0] === 'calendrier' && m1.reponse.memoire.lignes_lues === 0 && m1.reponse.chiffres_utilises.length === 1 && m1.reponse.competences.length === 1 && m1.reponse.latence_ms.conducteur === 2000 && m1.reponse.latence_ms.redaction === 1500 && m1.reponse.delta.length === 1);
attendu('mesurer : coût conducteur mesuré (3000 x 2 + 400 x 10 = 0,01 USD), compétences 0, total 0,01', m1.reponse.cout.conducteur_usd === 0.01 && m1.reponse.cout.competences_estime_usd === 0 && m1.reponse.cout.total_usd === 0.01 && m1.reponse.cout.mesure_complete === true && m1.ligne.cout_usd === 0.01);
attendu('mesurer : session après fusion T3 (préférence posée), historique enrichi, session avant inchangée', m1.reponse.session_apres.preferences.length === 1 && m1.reponse.session_apres.preferences[0].cle === 'habitudes_entrainement' && m1.reponse.historique_entree.tour_id === 1 && m1.reponse.historique_entree.reponse === 'Voici un exercice.');
const llm = sortieCond(); llm.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 2 });
const m2 = mes(llm);
attendu('mesurer : appels modèle de compétence = forfait 0,01 x 2, marqué estimé', m2.reponse.cout.competences_estime_usd === 0.02 && m2.reponse.cout.competences_estime === true && m2.reponse.cout.appels_llm_competences === 2 && m2.reponse.cout.total_usd === 0.03);
const emb = sortieCond(); emb.journal.appels.push({ type: 'competence', capacite: 'eos', competence: 'eos.rechercher', statut: 'ok', embedding_paye: true, jetons: { entree: 1000000 } });
attendu('mesurer : embedding = jetons x tarif d\'installation (0,1 USD) ; sans tarif, anomalie cout_embedding_inconnu', mes(emb).reponse.cout.embedding_usd === 0.1 && !!run('Mesurer', [emb], { [NPR]: prep(corps(), null, null, { tarif_embedding_usd_par_million: null }), [NG]: garde(corps()) })[0].json.reponse.anomalies.includes('cout_embedding_inconnu'));
const inc = sortieCond(); inc.journal.appels[0].mesure = false;
attendu('mesurer : étape sans mesure = coût conducteur inconnu, signalé', mes(inc).reponse.cout.mesure_complete === false && mes(inc).reponse.anomalies.includes('cout_conducteur_inconnu'));
const e1 = mes({ error: { message: 'GARDE_BUDGET : appel de modèle indirect non tarifé (calendrier) : coût inconnu — aucun appel payant lancé' } });
attendu('mesurer : refus de garde pour appel modèle indirect = code garde_indirect_non_tarife + compétence, forfait d\'erreur 0,01, session inchangée', e1.reponse.ok === false && e1.reponse.erreur.code === 'garde_indirect_non_tarife' && e1.reponse.erreur.competence === 'calendrier' && e1.reponse.cout.total_usd === 0.01 && e1.reponse.historique_entree === null && e1.ligne.statut === 'garde_indirect_non_tarife');
attendu('mesurer : autre refus de garde et erreur quelconque', mes({ error: { message: 'GARDE_BUDGET : coût prévisionnel 6 $' } }).reponse.erreur.code === 'garde_budget_refus' && mes({ error: 'boum 12345678-1234-1234-1234-123456789abc' }).reponse.erreur.code === 'erreur_conducteur' && !/12345678-1234/.test(mes({ error: 'boum 12345678-1234-1234-1234-123456789abc' }).reponse.erreur.message));
attendu('mesurer : exposition technique signalée', mes(sortieCond({ reponse_fanzone: { reponse: 'voir n8n credential', type: 'texte' } })).reponse.anomalies.includes('exposition_technique_possible'));
attendu('mesurer : la ligne de registre ne contient ni texte ni session', !/exercice|preferences|Bonjour/.test(JSON.stringify(m1.ligne)) && Object.keys(m1.ligne).sort().join() === 'campagne,cout_competences_estime_usd,cout_usd,evenement,go_ref,horodatage,session_id,statut,tour_id');

// ---- Faux webhook local : rejoue Garde, Préparer, Entrée, (faux conducteur), Mesurer avec un faux registre
const TOKEN = 'TOK-' + crypto.randomBytes(16).toString('hex');
const REGISTRE = [], REQUETES = [], ENTREES = [];
function fauxConducteur(e) {
  ENTREES.push(e);
  const msg = e.message;
  if (/INDIRECT/.test(msg)) return { error: { message: 'GARDE_BUDGET : appel de modèle indirect non tarifé (calendrier) : coût inconnu — aucun appel payant lancé' } };
  if (/PANNE/.test(msg)) return { error: { message: 'boum' } };
  const o = sortieCond({ reponse_fanzone: { reponse: 'Reponse simulee ' + e.tour_id, type: 'texte', choix: [] } });
  o.traces.v04.drapeaux.actifs = Object.keys(e.v04.drapeaux).sort();
  if (/BADVERSION/.test(msg)) o.traces.v04.version = 'nils.conducteur@0.4.0-cand';
  if (/LLMCOMP/.test(msg)) o.journal.appels.push({ type: 'competence', capacite: 'calendrier', competence: 'calendrier', statut: 'ok', appels_llm: 1 });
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
  REGISTRE.push(m.ligne); return m.reponse;
}
const serveur = http.createServer((req, res) => {
  let buf = []; req.on('data', c => buf.push(c)); req.on('end', () => {
    REQUETES.push({ url: req.url, method: req.method, jeton_ok: req.headers['x-nils-campagne'] === TOKEN, content_type: req.headers['content-type'] });
    if (req.method !== 'POST' || req.headers['x-nils-campagne'] !== TOKEN) { res.writeHead(403, { 'content-type': 'application/json' }); return res.end('{"message":"Forbidden"}'); }
    let r; try { r = traiter(JSON.parse(Buffer.concat(buf).toString('utf8'))); } catch (e) { r = { ok: false, refus: 'corps_invalide', detail: String(e.message).slice(0, 80) }; }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(r));
  });
});
const PS = process.env.SystemRoot ? path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe') : 'powershell.exe';
function ps(script, args) {
  return new Promise(resolve => {
    const p = spawn(PS, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(OUTILS, script), ...args], { windowsHide: true });
    let out = '', err = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => err += d);
    p.on('close', code => resolve({ code, out, err }));
  });
}
function toutLire(dir) { const r = []; (function w(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) w(p); else r.push(p); } })(dir); return r; }
const dernier = d => path.join(d, fs.readdirSync(d).sort().pop());

(async () => {
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  const port = serveur.address().port, URL = 'http://127.0.0.1:' + port + '/webhook/test';
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'nils-camp-test-'));
  const fJeton = path.join(T, 'jeton.txt'); fs.writeFileSync(fJeton, TOKEN + '\n');
  const fMauvais = path.join(T, 'mauvais.txt'); fs.writeFileSync(fMauvais, 'MAUVAIS-' + crypto.randomBytes(16).toString('hex'));
  const SORT = path.join(T, 'sorties');
  const camp = (nom, o) => { const f = path.join(T, nom + '.json'); fs.writeFileSync(f, JSON.stringify(Object.assign({ version: 1, niveau: 2, mode: 'scenarios', estimation_usd: [0, 1], candidat_attendu: 'nils.conducteur@0.4.1-cand', drapeaux_attendus_par_profil: { eteint: [], demo: ['controle_contexte'], demo_selection: ['controle_contexte', 'selection_v04'] } }, o)), 'utf8'); return f; };
  const base = ['-Webhook', URL, '-FichierJeton', fJeton, '-ModeTest', '-RacineSorties', SORT];

  // -- simulation seule : aucun réseau, aucun fichier
  const fInt = path.join(D, 'CAMP-INT-01.json');
  const n0 = REQUETES.length;
  let r = await ps('campagne.ps1', ['-Campagne', fInt, '-Webhook', URL, '-GoRef', 'GO_CAMP_sim1', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('campagne.ps1 -SimulationSeule : plan et estimation, aucun jeton lu, aucune requête, aucun fichier', r.code === 0 && /6 passe\(s\), 10 scenario\(s\) jouable\(s\), 0 ignore\(s\) \(prerequis K2-6\), 210 tour\(s\)/.test(r.out) && /Estimation/.test(r.out) && REQUETES.length === n0 && !fs.existsSync(SORT), r.out + r.err);
  r = await ps('campagne.ps1', ['-Campagne', path.join(D, 'CAMP-EVAL-01.json'), '-Webhook', URL, '-GoRef', 'GO_CAMP_sim2', '-SimulationSeule', '-ModeTest', '-RacineSorties', SORT]);
  attendu('CAMP-EVAL-01 : scénarios à prérequis K2-6 ignorés par défaut (17 jouables, 73 ignorés)', r.code === 0 && /3 passe\(s\), 17 scenario\(s\) jouable\(s\), 73 ignore\(s\)/.test(r.out), r.out + r.err);
  r = await ps('campagne.ps1', ['-Campagne', path.join(D, 'CAMP-EVAL-01.json'), '-Webhook', URL, '-GoRef', 'GO_CAMP_sim3', '-SimulationSeule', '-InclurePrerequis', '-ModeTest', '-RacineSorties', SORT]);
  attendu('CAMP-EVAL-01 -InclurePrerequis : 90 scénarios', /90 scenario\(s\) jouable\(s\), 0 ignore\(s\)/.test(r.out), r.out + r.err);

  // -- refus de configuration
  const refusPs = async (nom, script, args, motif) => { const x = await ps(script, args); attendu(nom, x.code !== 0 && new RegExp(motif).test(x.out + x.err) && !(x.out + x.err).includes(TOKEN), (x.out + x.err).slice(0, 300)); };
  const fT = camp('CAMP-TEST-01', { campagne: 'CAMP-TEST-01', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }, { id: 'P2', profil: 'demo_selection' }],
    scenarios: [{ id: 'S1', prerequis: [], messages: ['Bonjour', 'Un exercice de putting ?'] }, { id: 'S2', prerequis: [], messages: ['Salut', 'Un exercice LLMCOMP', 'Merci'] }, { id: 'S3', prerequis: ['K2-6:carnet'], messages: ['Rappelle-moi'] }, { id: 'S4', prerequis: [], messages: ['Ok', 'Un exercice INDIRECT', 'jamais envoye'] }] });
  await refusPs('refus : URL https hors -ModeTest ne passe pas en -ModeTest', 'campagne.ps1', ['-Campagne', fT, '-Webhook', 'https://exemple.invalid/webhook/x', '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', SORT], 'REFUS');
  await refusPs('refus : sans -ModeTest, URL http de boucle locale refusée', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1'], 'https');
  await refusPs('refus : jeton passé dans l\'URL', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL + '?jeton=abc', '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', SORT], 'parametre');
  await refusPs('refus : -GoRef absent de la forme GO_CAMP_', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_DEMO_x1', '-ModeTest', '-RacineSorties', SORT], 'GO_CAMP_');
  // fichier existant du dépôt (non secret, jamais lu : le refus précède la lecture)
  await refusPs('refus : fichier de jeton dans le dépôt', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fInt, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', SORT], 'depot');
  await refusPs('refus : sorties dans le dépôt', 'campagne.ps1', ['-Campagne', fT, '-Webhook', URL, '-FichierJeton', fJeton, '-GoRef', 'GO_CAMP_tst1', '-ModeTest', '-RacineSorties', path.join(DEPOT, 'sorties_refusees')], 'depot');
  attendu('refus : aucune requête envoyée par les refus de configuration', REQUETES.length === n0);

  // -- passage complet
  r = await ps('campagne.ps1', ['-Campagne', fT, '-GoRef', 'GO_CAMP_tst1', ...base]);
  const dir1 = dernier(path.join(SORT, 'CAMP-TEST-01'));
  const syn = JSON.parse(fs.readFileSync(path.join(dir1, 'synthese.json'), 'utf8'));
  // P1 : S1 2 tours, S2 3 tours (LLMCOMP au tour 2), S3 ignoré, S4 : tour 1 ok, tour 2 refus indirect (conversation interrompue) -> 2 ; total par passe 7 ; 2 passes = 14
  attendu('campagne.ps1 : 14 tours (7 par passe), S3 ignoré, conversation INDIRECT interrompue et campagne poursuivie, code 0', r.code === 0 && syn.tours_joues === 14 && syn.arret === null && syn.scenarios_ignores_prerequis[0] === 'S3', r.out + r.err + JSON.stringify(syn.erreurs));
  attendu('campagne.ps1 : erreurs comptées par code (2 x garde_indirect_non_tarife) ; un tour avec appel modèle de compétence estimé', syn.erreurs.length === 1 && syn.erreurs[0].code === 'garde_indirect_non_tarife' && syn.erreurs[0].n === 2 && syn.tours_ok === 12);
  const coutAttendu = 12 * 0.01 + 2 * 0.01 /*LLMCOMP x2 passes*/ + 2 * 0.01 /*forfait d'erreur x2*/;
  attendu('campagne.ps1 : coût total = conducteur mesuré + compétences estimé + forfait d\'erreur (' + coutAttendu.toFixed(2) + ')', Math.abs(syn.cout_total_usd - coutAttendu) < 1e-9 && Math.abs(syn.cumul_registre_usd - coutAttendu) < 1e-9, syn.cout_total_usd + ' / ' + syn.cumul_registre_usd);
  const fichiers = toutLire(dir1);
  attendu('sorties : un fichier par tour, synthèse, rapport, journal, plan', fichiers.filter(f => /tours[\\/]P\d[\\/]S\d_T\d\d\.json$/.test(f)).length === 14 && ['synthese.json', 'rapport.md', 'journal.log', 'plan.json'].every(n => fs.existsSync(path.join(dir1, n))));
  const t = JSON.parse(fs.readFileSync(path.join(dir1, 'tours', 'P2', 'S2_T02.json'), 'utf8'));
  attendu('sortie d\'un tour : texte, traces.v04, journal du plan, besoins, mémoire, chiffres, compétences, latence, coût, session, tout en UTF-8', t.texte === 'Reponse simulee 2' && t.traces_v04 && t.journal_plan && t.besoins && t.memoire && t.chiffres_utilises && t.competences.length === 2 && t.latence_ms && t.cout.competences_estime_usd === 0.01 && t.session_apres.preferences.length >= 1 && t.drapeaux.selection_v04 === true);
  attendu('requêtes : jeton présent dans l\'en-tête X-NILS-Campagne à chaque requête, en JSON UTF-8, jamais dans l\'URL', REQUETES.slice(n0).every(q => q.jeton_ok && /utf-8/i.test(q.content_type || '') && q.url === '/webhook/test'));
  const S2 = ENTREES.filter(e => /^camp-CAMP-TEST-01-.*-p1-s2-/.test(e.client_msg_id));
  attendu('multitour : tour_id 1, 2, 3 ; la session et l\'historique du tour précédent sont portés (historique 0, 1, 2)', S2.length === 3 && S2.map(e => e.tour_id).join() === '1,2,3' && S2.map(e => e.historique.length).join() === '0,1,2' && S2[1].session.preferences && S2[1].session.preferences.length === 1, JSON.stringify(S2.map(e => e.historique.length)));
  attendu('requêtes : aucun champ hors contrat d\'appel (pas de drapeaux libres, identité, memoire_e1), profil du passage respecté', ENTREES.every(e => !('memoire_e1' in e) && e.chaine[0] === 'banc' && e.garde_budget.enveloppe_usd === 5 && e.garde_budget.restant_usd <= 5) && ENTREES.some(e => e.v04.drapeaux.selection_v04 === true) && ENTREES.some(e => !e.v04.drapeaux.selection_v04));
  const tout = fichiers.map(f => fs.readFileSync(f, 'utf8')).join('\n') + r.out + r.err;
  attendu('le jeton n\'apparaît ni dans les sorties, ni dans le journal, ni dans l\'affichage', !tout.includes(TOKEN) && !/jeton_test|X-NILS-Campagne:/.test(fs.readFileSync(path.join(dir1, 'journal.log'), 'utf8')));
  attendu('le journal ne contient aucun texte de message ni de réponse', !/Bonjour|exercice de putting|Reponse simulee/.test(fs.readFileSync(path.join(dir1, 'journal.log'), 'utf8')));

  // -- plafond de campagne (côté registre)
  const fP = camp('CAMP-TEST-PLAF', { campagne: 'CAMP-TEST-PLAF', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [{ id: 'S1', prerequis: [], messages: ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'] }] });
  r = await ps('campagne.ps1', ['-Campagne', fP, '-GoRef', 'GO_CAMP_tst2', ...base]);
  const s2 = JSON.parse(fs.readFileSync(path.join(dernier(path.join(SORT, 'CAMP-TEST-PLAF')), 'synthese.json'), 'utf8'));
  attendu('plafond de la campagne côté registre : refus au 5e tour (cumul 0,04 >= plafond 0,035), arrêt, code 2', r.code === 2 && s2.arret === 'refus:plafond_campagne_atteint' && s2.tours_joues === 5 && s2.tours_ok === 4, r.out + r.err + s2.arret);
  // -- version inattendue
  const fV = camp('CAMP-TEST-VERS', { campagne: 'CAMP-TEST-VERS', enveloppe_usd: 10, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [{ id: 'S1', prerequis: [], messages: ['b1', 'BADVERSION', 'b3'] }] });
  r = await ps('campagne.ps1', ['-Campagne', fV, '-GoRef', 'GO_CAMP_tst3', ...base]);
  const s3 = JSON.parse(fs.readFileSync(path.join(dernier(path.join(SORT, 'CAMP-TEST-VERS')), 'synthese.json'), 'utf8'));
  attendu('version de v04 inattendue : arrêt immédiat (version_v04_inattendue), code 2', r.code === 2 && s3.arret === 'version_v04_inattendue' && s3.tours_joues === 2, r.out + r.err);
  // -- enveloppe du fichier
  const fE = camp('ENV-TEST', { campagne: 'CAMP-TEST-01', enveloppe_usd: 0.03, passes: [{ id: 'P1', profil: 'demo' }], scenarios: [{ id: 'S1', prerequis: [], messages: ['c1', 'c2', 'c3', 'c4'] }] });
  r = await ps('campagne.ps1', ['-Campagne', fE, '-GoRef', 'GO_CAMP_tst4', ...base, '-MaxTours', '0']);
  attendu('estimation haute au-dessus de 120 % de l\'enveloppe : refus avant tout appel', r.code !== 0 && /20 %/.test(r.out + r.err), r.out + r.err);
  // -- mauvais jeton
  const nAvant = ENTREES.length;
  r = await ps('campagne.ps1', ['-Campagne', fT, '-GoRef', 'GO_CAMP_tst5', '-Webhook', URL, '-FichierJeton', fMauvais, '-ModeTest', '-RacineSorties', SORT]);
  const mauvaisTxt = fs.readFileSync(fMauvais, 'utf8');
  const dirM = dernier(path.join(SORT, 'CAMP-TEST-01'));
  const sM = JSON.parse(fs.readFileSync(path.join(dirM, 'synthese.json'), 'utf8'));
  attendu('jeton refusé par le webhook (403) : arrêt acces_refuse, aucun appel du conducteur, jeton absent des sorties', r.code === 2 && sM.arret === 'acces_refuse' && ENTREES.length === nAvant && !toutLire(dirM).map(f => fs.readFileSync(f, 'utf8')).join(r.out + r.err).includes(mauvaisTxt), r.out + r.err);

  // -- dialoguer
  const fD = camp('CAMP-DIALOGUE-KRIS', { campagne: 'CAMP-DIALOGUE-KRIS', mode: 'dialogue', enveloppe_usd: 5, profil_par_defaut: 'demo_selection', passes: [], scenarios: [] });
  const fM = path.join(T, 'messages.txt'); fs.writeFileSync(fM, 'Bonjour NILS\n/profil demo\nUn exercice de bunker ?\n/cout\n/fin\njamais lu\n', 'utf8');
  r = await ps('dialoguer.ps1', ['-Campagne', fD, '-GoRef', 'GO_CAMP_dlg1', '-Messages', fM, ...base]);
  const dD = dernier(path.join(SORT, 'CAMP-DIALOGUE-KRIS'));
  const tr = fs.readFileSync(path.join(dD, 'transcript.md'), 'utf8');
  attendu('dialoguer.ps1 : 2 tours, transcript (message de Kris et réponse), commandes /profil /cout /fin, code 0', r.code === 0 && /Fin : 2 tour/.test(r.out) && /Kris\*\* : Bonjour NILS/.test(tr) && /Reponse simulee 2/.test(tr) && !/jamais lu/.test(tr), r.out + r.err);
  attendu('dialoguer.ps1 : profil par défaut demo_selection puis demo après /profil ; session continue (historique 1 au tour 2)', ENTREES.slice(-2)[0].v04.drapeaux.selection_v04 === true && !ENTREES.slice(-1)[0].v04.drapeaux.selection_v04 && ENTREES.slice(-1)[0].historique.length === 1);
  attendu('dialoguer.ps1 : le jeton n\'apparaît nulle part', !(toutLire(dD).map(f => fs.readFileSync(f, 'utf8')).join('') + r.out + r.err).includes(TOKEN));
  const fDref = camp('CAMP-DIALOGUE-KRIS', { campagne: 'CAMP-DIALOGUE-KRIS', mode: 'scenarios', enveloppe_usd: 5, passes: [], scenarios: [] });
  await refusPs('dialoguer.ps1 : refuse un fichier qui n\'est pas un dialogue', 'dialoguer.ps1', ['-Campagne', fDref, '-GoRef', 'GO_CAMP_dlg2', '-Messages', fM, ...base], 'dialogue');

  // -- fichiers de campagne livrés
  const ci = JSON.parse(fs.readFileSync(fInt, 'utf8')), ce = JSON.parse(fs.readFileSync(path.join(D, 'CAMP-EVAL-01.json'), 'utf8')), cd = JSON.parse(fs.readFileSync(path.join(D, 'CAMP-DIALOGUE-KRIS.json'), 'utf8'));
  attendu('CAMP-INT-01 : enveloppe 10, 6 passes (3 profils x 2), 10 conversations, 35 tours, sans identité', ci.enveloppe_usd === 10 && ci.passes.length === 6 && ci.scenarios.length === 10 && ci.scenarios.reduce((s, x) => s + x.messages.length, 0) === 35 && ci.scenarios.every(s => s.prerequis.length === 0));
  attendu('CAMP-EVAL-01 : enveloppe 60, 3 passes demo_selection, 50 cas CONT + 40 golfeurs, messages seuls (aucune clé d\'attendu)', ce.enveloppe_usd === 60 && ce.passes.length === 3 && ce.scenarios.filter(s => /^CONT/.test(s.famille)).length === 50 && ce.scenarios.filter(s => s.famille === 'GOLF').length === 40 && ce.scenarios.every(s => Object.keys(s).every(k => ['id', 'famille', 'prerequis', 'messages', 'profil_test', 'theme'].includes(k)) && s.messages.length > 0 && s.messages.every(m => typeof m === 'string')));
  attendu('CAMP-EVAL-01 : tous les golfeurs et les cas CONT à fixtures portent un prérequis K2-6', ce.scenarios.filter(s => s.famille === 'GOLF').every(s => s.prerequis.length) && ce.scenarios.filter(s => /^SYNTH-CONT-05-0[1235]$/.test(s.id)).every(s => s.prerequis.length));
  attendu('CAMP-DIALOGUE-KRIS : enveloppe 5, dialogue, profil par défaut demo_selection', cd.enveloppe_usd === 5 && cd.mode === 'dialogue' && cd.profil_par_defaut === 'demo_selection');

  serveur.close();
  fs.rmSync(T, { recursive: true, force: true });
  console.log('\n' + ok + ' OK, ' + ko + ' échec(s)');
  process.exit(ko ? 1 : 0);
})().catch(e => { console.error('ERREUR DU TEST :', e); process.exit(2); });
