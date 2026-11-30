// NILS K2-DEMO-APPELANT — contrôles hors ligne de l'appelant de démonstration (aucun réseau, aucun appel n8n). Usage : node tests_hors_ligne_demo.js
// Structure du JSON, garde, plan, profils de drapeaux, multitour (session et historique), arrêts, coût estimé, absence de texte dans le rapport.
'use strict';
const fs = require('fs'), path = require('path');
const codes = JSON.parse(fs.readFileSync(path.join(__dirname, 'codes_noeuds_demo.json'), 'utf8'));
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, 'workflow_appelant_demo.json'), 'utf8'));
const wf0 = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'appelant_v0', 'workflow_appelant_v0.json'), 'utf8'));
let ST = {}; const NODES = {}; let ok = 0, ko = 0;
const run = (name, input) => new Function('$input', '$', '$getWorkflowStaticData', codes[name])(
  { first: () => ({ json: input[0] }), all: () => input.map(j => ({ json: j })) }, n => ({ first: () => ({ json: NODES[n] }) }), () => ST);
const attendu = (nom, cond, detail) => { if (cond) ok++; else ko++; console.log((cond ? 'OK     ' : 'ECHEC  ') + nom + (detail ? ' | ' + detail : '')); };
const refus = (nom, f, motif) => { try { f(); attendu(nom, false, 'aucun refus'); } catch (e) { attendu(nom, e.message.includes(motif), e.message.slice(0, 110)); } };
const base = { go_ref: 'GO_DEMO_test', mode: 'reel', plafond_usd: 3, profil: 'demo', selection_v04_confirme: false, conducteur_id: 'cAnDiDaTfAkE0001', table_registre_id: 'tAbReGiStReDemo01', table_rapports_id: 'tAbRaPpOrTsDemo01' };

// ---- Structure
attendu('16 nœuds, inactif, un seul déclencheur manuel', wf.nodes.length === 16 && wf.active === false && wf.nodes.filter(n => /Trigger$/.test(n.type)).length === 1 && wf.nodes.some(n => n.type === 'n8n-nodes-base.manualTrigger'));
const txt = fs.readFileSync(path.join(__dirname, 'workflow_appelant_demo.json'), 'utf8');
attendu('aucun identifiant du gel, de P2-a ni de credential dans le JSON (hors garde, pour les interdire)', !/crSYXfMwpLb9zhEN|7WP50lh2hvfuxOkn|s1ba4ai3F5zZY1Fc|RnVmtAcnLn3TDf0f/.test(wf.nodes.filter(n => n.name !== 'Garde démo').map(n => JSON.stringify(n)).join('')));
attendu('credential par nom seul', wf.nodes.filter(n => n.credentials).every(n => Object.values(n.credentials).every(c => c.name && !('id' in c))));
const pg = wf.nodes.filter(n => n.type === 'n8n-nodes-base.postgres'); attendu('un seul nœud Postgres, lecture (select)', pg.length === 1 && /^select /i.test(pg[0].parameters.query));
attendu('aucune trace des anciens noms (Garde P2-a, Plan des 87 tours, Lancer V-0) dans le JSON', !/Garde P2-a|Plan des 87 tours|Lancer V-0|candidat v0\.4\)/.test(txt));
const exe = wf.nodes.find(n => n.type === 'n8n-nodes-base.executeWorkflow');
attendu("l'identifiant du conducteur vient de la garde", /Garde démo.*conducteur/.test(exe.parameters.workflowId.value) && exe.parameters.workflowId.value.startsWith('={{'));
const dts = wf.nodes.filter(n => n.type === 'n8n-nodes-base.dataTable');
attendu('4 nœuds de table lus dans la garde (registre ×3, rapports ×1)', dts.length === 4 && dts.every(n => /Garde démo.*(registre|rapports)/.test(n.parameters.dataTableId.value)) && dts.filter(n => /json\.registre/.test(n.parameters.dataTableId.value)).length === 3);
const nomsDe = w => w.nodes.map(n => n.name).length;
attendu('même graphe que V-0 (nombre de nœuds et de liens)', nomsDe(wf0) === nomsDe(wf) && Object.values(wf0.connections).reduce((s, c) => s + c.main.flat().length, 0) === Object.values(wf.connections).reduce((s, c) => s + c.main.flat().length, 0));
const cx = wf.connections;
attendu('boucle : fin vers Rapport, tour vers Appel ; IF vers le conducteur ; Valider revient à la boucle', cx['Un tour à la fois'].main[0][0].node === 'Rapport' && cx['Un tour à la fois'].main[1][0].node === 'Appel' && cx['Tour à jouer ?'].main[0][0].node === exe.name && cx['Valider'].main[0][0].node === 'Un tour à la fois');
attendu('nœuds non modifiés : tables, boucle, IF, Postgres identiques à V-0 (hors renommage)', JSON.stringify(wf0.nodes.filter(n => n.type !== 'n8n-nodes-base.code').map(n => n.parameters).map(p => JSON.stringify(p).split('Garde P2-a').join('Garde démo'))) === JSON.stringify(wf.nodes.filter(n => n.type !== 'n8n-nodes-base.code').map(n => JSON.stringify(n.parameters))));
attendu('plafond 3 et enveloppe 3', /plafond_usd: 3,/.test(codes['Paramètres (à renseigner au GO)']) && /enveloppe_usd: 3/.test(codes['Appel']) && /restant = 3 - dep/.test(codes['Contrôle registre']));
const sdkTxt = fs.readFileSync(path.join(__dirname, 'appelant_demo_sdk.js'), 'utf8');
attendu('source SDK : mêmes 7 codes que le JSON (extraction des littéraux jsCode)', (() => { const lits = [...sdkTxt.matchAll(/jsCode: ("(?:[^"\\]|\\.)*")/g)].map(m => JSON.parse(m[1])); return lits.length === 7 && lits.every(l => Object.values(codes).includes(l)); })());

// ---- Garde
const defaut = { go_ref: '', mode: 'arret', plafond_usd: 3, profil: 'A_CHOISIR', selection_v04_confirme: false, conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE', table_registre_id: 'A_REMPLACER_PAR_ID_TABLE_REGISTRE_DEMO', table_rapports_id: 'A_REMPLACER_PAR_ID_TABLE_RAPPORTS_DEMO' };
const params = new Function(codes['Paramètres (à renseigner au GO)'])()[0].json;
attendu('paramètres livrés = valeurs à remplacer (la garde les refuse)', JSON.stringify(params) === JSON.stringify(defaut));
refus('garde : paramètres livrés', () => run('Garde démo', [defaut]), 'DEMO_REFUSE');
refus('garde : GO de P2-a refusé (GO_P2A_)', () => run('Garde démo', [{ ...base, go_ref: 'GO_P2A_x1' }]), 'GO_DEMO_');
refus('garde : profil non choisi', () => run('Garde démo', [{ ...base, profil: 'A_CHOISIR' }]), 'profil');
refus('garde : profil inconnu', () => run('Garde démo', [{ ...base, profil: 'tout' }]), 'profil');
refus('garde : demo_selection sans confirmation ENG-06', () => run('Garde démo', [{ ...base, profil: 'demo_selection' }]), 'selection_v04_confirme');
refus('garde : confirmation sans demo_selection', () => run('Garde démo', [{ ...base, selection_v04_confirme: true }]), 'selection_v04_confirme');
refus('garde : identifiants non remplacés', () => run('Garde démo', [{ ...base, conducteur_id: defaut.conducteur_id }]), 'conducteur_id');
refus('garde : conducteur gelé interdit', () => run('Garde démo', [{ ...base, conducteur_id: 'crSYXfMwpLb9zhEN' }]), 'ne se vise pas');
refus('garde : table de P2-a interdite (registre)', () => run('Garde démo', [{ ...base, table_registre_id: '7WP50lh2hvfuxOkn' }]), 'tables de P2-a');
refus('garde : table de P2-a interdite (rapports)', () => run('Garde démo', [{ ...base, table_rapports_id: 's1ba4ai3F5zZY1Fc' }]), 'tables de P2-a');
refus('garde : même table deux fois', () => run('Garde démo', [{ ...base, table_rapports_id: base.table_registre_id }]), 'deux tables distinctes');
refus('garde : mode arret', () => run('Garde démo', [{ ...base, mode: 'arret' }]), 'mode reel');
refus('garde : plafond 3,5', () => run('Garde démo', [{ ...base, plafond_usd: 3.5 }]), 'plafond_usd');
refus('garde : champ en trop', () => run('Garde démo', [{ ...base, x: 1 }]), 'champ non admis');
refus('garde : champ manquant (profil)', () => { const b = { ...base }; delete b.profil; return run('Garde démo', [b]); }, 'profil');
for (const [p, conf] of [['eteint', false], ['demo', false], ['demo_selection', true]]) {
  const g = run('Garde démo', [{ ...base, profil: p, selection_v04_confirme: conf }])[0].json;
  attendu('garde : profil ' + p + ' conforme', g.profil === p && g.conducteur === base.conducteur_id && g.registre === base.table_registre_id && g.rapports === base.table_rapports_id);
}

// ---- Registre propre, plan
const tar = { motif: 'gpt-6.2-sol', entree: '2.00', sortie: '10.00', cache_lecture: '0.10', cache_ecriture: '2.50' };
function preparer(profil, conf) {
  ST = {}; NODES['Garde démo'] = run('Garde démo', [{ ...base, profil, selection_v04_confirme: !!conf }])[0].json;
  NODES['Contrôle registre'] = run('Contrôle registre', [{}])[0].json;
  return run('Plan de démonstration', [tar]);
}
NODES['Garde démo'] = run('Garde démo', [base])[0].json;
const reg = run('Contrôle registre', [{}])[0].json;
attendu('registre vide : restant 3 USD, plafond de la passe 3, profil transmis', reg.restant_usd === 3 && reg.plafond_passe_usd === 3 && reg.profil === 'demo');
refus('registre : go_ref déjà utilisée', () => run('Contrôle registre', [{ evenement: 'demarre', go_ref: base.go_ref }, { evenement: 'termine', go_ref: base.go_ref, cout_usd: 1 }]), 'deja utilisee');
refus('registre : enveloppe épuisée', () => run('Contrôle registre', [{ evenement: 'demarre', go_ref: 'GO_DEMO_a' }, { evenement: 'termine', go_ref: 'GO_DEMO_a', cout_usd: 2.97 }]), 'epuisee');
const items = preparer('demo');
const T = items.map(i => i.json);
const convs = [...new Set(T.map(t => t.conv))];
attendu('plan : 10 conversations (8 à 12), 35 tours', convs.length === 10 && T.length === 35, convs.length + ' conv., ' + T.length + ' tours');
attendu('plan : identifiants SYNTH-DEMO-NN et tours SYNTH-DEMO-NN-Tk, uniques', convs.every(c => /^SYNTH-DEMO-\d{2}$/.test(c)) && new Set(T.map(t => t.id)).size === 35 && T.every(t => t.id === t.conv + '-T' + t.rang));
attendu('plan : chaque conversation est multitour (3 à 4 tours), rangs consécutifs', convs.every(c => { const r = T.filter(t => t.conv === c).map(t => t.rang); return r.length >= 3 && r.length <= 4 && r.every((x, i) => x === i + 1); }));
attendu('plan : messages courts (≤ 100 car.), sans courriel, numéro, URL ni nom propre en milieu de phrase', T.every(t => t.message.length <= 100 && !/@|https?:|\d{4,}/.test(t.message) && !/[a-zéèêàç'] [A-ZÉ][a-zéèêàç]+/.test(t.message)));
attendu('plan : aucun champ d\'identité dans les tours', T.every(t => Object.keys(t).sort().join() === 'conv,id,k,message,rang'));
const m = (c, r) => T.find(t => t.conv === c && t.rang === r).message;
attendu('plan : F-1 (exercice de putting puis « l\'exercice de bunker »)', /putting/.test(m('SYNTH-DEMO-01', 1)) && /exercice de bunker/.test(m('SYNTH-DEMO-01', 3)));
attendu('plan : habitude d’entraînement (« je travaille le putting le mardi ») et cas négatif (compétition le samedi)', /travaille le putting le mardi/i.test(m('SYNTH-DEMO-03', 1)) && /compétition de samedi/.test(m('SYNTH-DEMO-03', 4)));
attendu('plan : retour à un sujet précédent (Revenons / Reviens)', T.filter(t => /reven|reviens|reprenons/i.test(t.message)).length >= 3);
attendu('plan : contrôle du contexte sans identité (rappel puis oubli puis rappel)', /Rappelle/.test(m('SYNTH-DEMO-08', 1)) && /Oublie/.test(m('SYNTH-DEMO-08', 2)));
attendu('plan : aucune date relative (EC-4)', !T.some(t => /\bhier\b|demain|avant-hier/i.test(t.message)));
attendu('plan : tarif illisible refusé', (() => { try { preparer0(); return false; } catch (e) { return /DEMO_TARIF/.test(e.message); } function preparer0() { ST = {}; run('Plan de démonstration', [{ motif: 'autre' }]); } })());
refus('plan : profil inconnu refusé', () => { ST = {}; NODES['Contrôle registre'] = { ...reg, profil: 'x' }; run('Plan de démonstration', [tar]); }, 'DEMO_PROFIL');

// ---- Jeux de drapeaux envoyés (champ v04, AV-1) et multitour, par profil
const FLAGS = { eteint: {}, demo: { controle_contexte: true }, demo_selection: { controle_contexte: true, selection_v04: true } };
const DRAP_CANDIDAT = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte']; // drapeaux.js du candidat v0.4.1 (lu par git show eng/02-v041, sans modification)
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique'];
const sortie = (a, o = {}) => {
  const histo = a.historique.length, act = Object.keys(a.v04.drapeaux).filter(k => a.v04.drapeaux[k]);
  const delta = o.delta || (/travaille le putting le mardi/.test(a.message) ? [{ op: 'preference', cle: 'habitudes_entrainement', valeur: ['mardi'] }] : [{ op: 'sujet', id: histo + 1, theme: 'eos', libelle: 'texte libre du sujet' }]);
  return { statut: 'ok', reponse_fanzone: { reponse: 'REPONSE_SYNTHETIQUE_' + a.session_id + '_' + a.tour_id, type: 'texte' }, delta,
    journal: { methode: 'redaction', duree_ms: 9000, lecture: { redaction_ms: 8000, versions: { conducteur: o.vc || 'nils.conducteur@0.3.2-mem' } }, appels: [{ type: 'competence', capacite: 'eos', competence: 'eos', statut: 'ok', appels_llm: 0 }, { type: 'etape', mesure: true, jetons: { entree: 1300 + 300 * histo, cache_lecture: 0, cache_ecriture: 1161, sortie: 516 } }] },
    traces: { registre: 'conseil', versions: { conducteur: o.vc || 'nils.conducteur@0.3.2-mem' }, c5: { version: 'nils.c5.comprendre@0.1.1-proto', natures: [], plafonds: [], duree_ms: 2 }, memoire: { lignes_lues: 0, engagements_lus: 0, transmis_au_modele: false, fiche_presente: false },
      ...(o.sans_v04 ? {} : { v04: { version: o.vv || 'nils.conducteur@0.4.1-cand', drapeaux: { actifs: o.actifs || act, erreurs: o.erreurs || [], version: 'nils.v04.drapeaux@2' },
        aiguillage: { version: 'nils.v04.aiguillage@1', intention: 'conseil', domaine: 'technique', competences: [{ code: 'eos', capacite: 'eos.consulter', role: 'principale', parametres: { intention: 'sentrainer', symptome: 'PJ-11', question: 'Un texte libre qui ne doit pas sortir', index: null }, origine: 'code' }], referents: [], contexte_requis: ['historique'], origine: 'code', refuses: [] },
        ...(act.includes('controle_contexte') ? { controle: { version: 'nils.v04.controle_contexte@2', conforme: true, violations: [], blocs: {}, action: null, transmis_avant: false, transmis_apres: false } } : {}), ecritures_durables: 0 } }) } };
};
function scen(profil, conf, f = sortie) {
  const it = preparer(profil, conf); const envois = [];
  for (const x of it) { const a = run('Appel', [x.json])[0].json; if (a.skip) { run('Valider', [a]); continue; } envois.push(JSON.parse(JSON.stringify(a))); run('Valider', [f(a, x.json)]); }
  return { p: ST.demo, envois };
}
for (const [prof, conf] of [['eteint', false], ['demo', false], ['demo_selection', true]]) {
  const { p, envois } = scen(prof, conf);
  attendu('profil ' + prof + ' : champ v04 = { v: 2, drapeaux: ' + JSON.stringify(FLAGS[prof]) + ' } à chaque tour (35)', envois.length === 35 && envois.every(e => e.v04.v === 2 && JSON.stringify(e.v04.drapeaux) === JSON.stringify(FLAGS[prof]) && Object.keys(e.v04).sort().join() === 'drapeaux,v'));
  attendu('profil ' + prof + ' : 35 tours joués, aucun arrêt, aucune anomalie, coût calculé ≤ 3 USD', p.lignes.filter(l => l.resultat === 'joue').length === 35 && !p.stop && p.lignes.every(l => l.anomalies.length === 0) && p.cout <= 3, 'coût ' + p.cout.toFixed(4));
  if (prof !== 'demo_selection') attendu('profil ' + prof + ' : drapeaux envoyés admis par la liste fermée du candidat et hors banc', Object.keys(envois[0].v04.drapeaux).every(k => DRAP_CANDIDAT.includes(k) && !BANC_SEUL.includes(k)));
  else attendu('profil demo_selection : selection_v04 est le seul drapeau hors de la liste fermée du candidat actuel (attend ENG-06)', Object.keys(envois[0].v04.drapeaux).filter(k => !DRAP_CANDIDAT.includes(k)).join() === 'selection_v04');
  if (prof === 'demo') {
    attendu('profil demo : traces.v04.controle rapportée à chaque tour joué', p.lignes.every(l => l.v04 && l.v04.controle && l.v04.controle.conforme === true));
    NODES.rapport = run('Rapport', [{}])[0].json;
    const r = JSON.parse(NODES.rapport.contenu);
    attendu('rapport : type demo, profil, drapeaux, 35 prévus et joués, 10 conversations, go_ref portée', r.type === 'resultats_techniques_demo' && r.profil === 'demo' && JSON.stringify(r.drapeaux) === '{"controle_contexte":true}' && r.tours_prevus === 35 && r.tours_joues === 35 && Object.keys(r.conversations).length === 10 && NODES.rapport.go_ref === base.go_ref);
    attendu('rapport : champs de P2-a conservés (resultat, competences, c5, jetons, appels_modele) et traces.v04 présentes', r.tours.every(l => l.resultat === 'joue' && Array.isArray(l.competences) && l.c5 && l.jetons && typeof l.appels_modele === 'number' && l.v04 && l.v04.version === 'nils.conducteur@0.4.1-cand' && l.v04.aiguillage.competences[0].parametres.symptome === 'PJ-11'));
    const brut = NODES.rapport.contenu;
    attendu('rapport : aucun texte de message ni de réponse, ni texte libre de la trace ou du delta', !T.some(t => brut.includes(t.message)) && !/REPONSE_SYNTHETIQUE|texte libre/.test(brut) && !/Un texte libre|"valeur"|libelle/.test(brut));
    attendu('rapport : paramètres de compétence assainis (« question » omise), delta réduit à op, cle, thème, id', /<texte_omis>/.test(brut) && r.tours[0].delta_ops[0].op === 'sujet' && r.tours[0].delta_ops[0].theme === 'eos' && !('libelle' in r.tours[0].delta_ops[0]));
    attendu('rapport : habitude d’entraînement visible sans valeur (clé habitudes_entrainement seule)', r.tours.find(l => l.id === 'SYNTH-DEMO-03-T1').etat_apres.preferences_cles.join() === 'habitudes_entrainement' && !/mardi/.test(JSON.stringify(r.tours.find(l => l.id === 'SYNTH-DEMO-03-T1'))));
    attendu('rapport : taille raisonnable (< 150 Ko)', brut.length < 150000, brut.length + ' octets');
    attendu('rapport : état des conversations purgé de la mémoire de l\'exécution', Object.keys(ST.demo.conv).length === 0);
  }
  if (prof === 'eteint') attendu('profil eteint : aucune traces.v04.controle (drapeau éteint)', p.lignes.every(l => l.v04 && l.v04.controle === null));
}
// Multitour : session et historique portés
{
  const { p, envois } = scen('demo', false);
  const c1 = envois.filter(e => e.session_id === 'synth-demo-01');
  attendu('multitour : tour_id 1, 2, 3, 4 et historique croissant 0..3 dans une conversation', c1.map(e => e.tour_id).join() === '1,2,3,4' && c1.map(e => e.historique.length).join() === '0,1,2,3');
  attendu('multitour : l\'historique porte message et réponse du tour précédent', c1[1].historique[0].message === T[0].message && /^REPONSE_SYNTHETIQUE_synth-demo-01_1$/.test(c1[1].historique[0].reponse));
  attendu('multitour : la session reçoit le delta (sujet) du tour précédent', c1[1].session.sujet && c1[1].session.sujet.theme === 'eos');
  const c3 = envois.filter(e => e.session_id === 'synth-demo-03');
  attendu('multitour : la préférence « habitudes_entrainement » est portée à la session au tour suivant', c3[1].session.preferences && c3[1].session.preferences.some(z => z.cle === 'habitudes_entrainement'));
  const c2 = envois.filter(e => e.session_id === 'synth-demo-02');
  attendu('multitour : conversations indépendantes (historique de la conversation 2 sans message de la conversation 1)', c2[0].historique.length === 0 && c2[1].historique.length === 1);
  attendu('Appel : session_id en minuscules, chaîne banc, C5 en ombre, sans identité ni mémoire, date_ref du jour', envois.every(e => /^synth-demo-\d\d$/.test(e.session_id) && e.chaine.join() === 'banc' && e.c5_ombre === true && !('identite' in e) && !('memoire_e1' in e) && /^\d{4}-\d{2}-\d{2}$/.test(e.date_ref) && e.moteur_cognitif === 'openai' && e.v === 1));
  attendu('Appel : garde de coût présente (enveloppe 3, plafond, tarif) à chaque tour', envois.every(e => e.garde_budget.enveloppe_usd === 3 && e.garde_budget.plafond_passe_usd === 3 && e.garde_budget.tarif.entree === 2));
  attendu('Appel : depense_passe croissante d\'un tour à l\'autre', envois.every((e, i) => i === 0 || e.garde_budget.depense_passe_usd > envois[i - 1].garde_budget.depense_passe_usd));
}
// ---- Arrêts de Valider
const arrete = (nom, prof, f, motif, apres) => { const { p } = scen(prof, false, (a, x) => f(a, x)); attendu(nom, p.stop === motif && p.lignes.filter(l => l.resultat === 'joue').length === apres, 'arrêt ' + p.stop + ' après ' + p.lignes.filter(l => l.resultat === 'joue').length + ' tours'); };
arrete('arrêt : traces.v04 absentes (drapeaux non pris en compte) au tour 1', 'demo', a => sortie(a, { sans_v04: true }), 'traces_v04_absentes', 1);
arrete('arrêt : version v04 inattendue au tour 1', 'demo', a => sortie(a, { vv: 'nils.conducteur@0.4.0-cand' }), 'version_v04_inattendue', 1);
arrete('arrêt : drapeaux actifs différents du profil (éteint annoncé alors que demo)', 'demo', a => sortie(a, { actifs: [] }), 'drapeaux_inattendus', 1);
arrete('arrêt : drapeaux en erreur (drapeau inconnu refusé par le candidat)', 'demo', a => sortie(a, { erreurs: ['drapeau_inconnu:selection_v04'] }), 'drapeaux_inattendus', 1);
arrete('arrêt : version du conducteur inattendue', 'demo', a => sortie(a, { vc: 'nils.conducteur@0.4.0-cand' }), 'version_conducteur_inattendue', 1);
arrete('arrêt : profil eteint mais drapeau actif annoncé', 'eteint', a => sortie(a, { actifs: ['controle_contexte'] }), 'drapeaux_inattendus', 1);
{ const { p } = scen('eteint', false, a => sortie(a, { vc: 'nils.conducteur@0.4.1-cand' })); attendu('version du conducteur 0.4.1-cand admise (annonce du candidat en vigueur)', !p.stop); }
{ const { p } = scen('demo', false, (a, x) => x.k === 3 ? { error: { message: 'boom' } } : sortie(a)); attendu('une erreur isolée : coût inconnu, arrêt (garde de P2-a conservée)', p.stop === 'cout_inconnu'); }
{ const { p } = scen('demo', false, a => { const o = sortie(a); delete o.traces.v04.controle; return o; }); attendu('contrôle absent alors que demo : anomalie signalée, sans arrêt', !p.stop && p.lignes.every(l => l.anomalies.includes('controle_contexte_absent'))); }
{ const { p } = scen('demo', false, a => { const o = sortie(a); o.traces.v04.controle = { version: 'v', conforme: false, violations: ['C1'], action: 'carnet_retire', transmis_avant: true, transmis_apres: false }; return o; }); attendu('carnet_retire : anomalie signalée, sans arrêt, violation rapportée', !p.stop && p.lignes[0].anomalies.includes('controle:carnet_retire') && p.lignes[0].v04.controle.violations[0] === '"C1"'); }
{ const { p } = scen('demo', false, a => { const o = sortie(a); o.reponse_fanzone.reponse = 'voir supabase'; return o; }); attendu('exposition technique dans la réponse : arrêt', p.stop === 'exposition_technique'); }
{ const { p } = scen('demo', false, a => { const o = sortie(a); o.journal.appels[0].appels_llm = 1; return o; }); attendu('compétence avec appel modèle déclaré (D-078) : pas d’arrêt, appel décompté et coût des compétences signalé non compté', !p.stop && p.lignes.every(l => l.resultat === 'joue' && l.appels_llm_competences === 1 && l.cout_competences_non_compte === true)); }

// ---- K2-DEMO-2 : échec d'un appel de compétence consigné, sans arrêt ; arrêts conservés
const echecEos = (a, o = {}) => { const r = sortie(a); r.journal.appels[0] = { type: 'competence', capacite: 'eos.consulter', competence: 'eos', statut: 'erreur', motif: 'identite_absente', appels_llm: null, ...o }; return r; };
{
  const { p } = scen('demo', false, a => echecEos(a));
  const j = p.lignes.filter(l => l.resultat === 'joue');
  attendu('échec de eos consigné, démonstration poursuivie : 35 tours joués, aucun arrêt, aucun coût inconnu', !p.stop && j.length === 35 && !p.arrets.length, 'arrêt ' + p.stop);
  attendu('échec consigné par tour : capacité, compétence, statut, motif (code court), sans texte', j.every(l => l.appels_echoues.length === 1 && l.appels_echoues[0].capacite === 'eos.consulter' && l.appels_echoues[0].competence === 'eos' && l.appels_echoues[0].statut === 'erreur' && l.appels_echoues[0].motif === 'identite_absente' && Object.keys(l.appels_echoues[0]).sort().join() === 'capacite,competence,motif,statut'));
  attendu('échec conservé dans la liste des compétences du tour (statut visible)', j[0].competences[0].statut === 'erreur');
  NODES.rapport = run('Rapport', [{}])[0].json; const r = JSON.parse(NODES.rapport.contenu);
  attendu('rapport : appels_echoues total 35, 35 tours concernés, par capacité et statut', r.appels_echoues.total === 35 && r.appels_echoues.tours_concernes === 35 && r.appels_echoues.par_capacite['eos.consulter|erreur'] === 35);
  attendu('rapport : aucun texte de message ou de réponse malgré échec', !T.some(t => NODES.rapport.contenu.includes(t.message)) && !/REPONSE_SYNTHETIQUE/.test(NODES.rapport.contenu));
  const { p: p2 } = scen('demo', false, a => { const o = echecEos(a, { statut: undefined, motif: 'Un texte libre de motif tres long qui ne doit pas sortir' }); return o; });
  attendu('échec sans statut, motif en texte libre : consigné, motif omis, sans arrêt', !p2.stop && p2.lignes[0].appels_echoues[0].statut === null && p2.lignes[0].appels_echoues[0].motif === '<texte_omis>');
  const { p: p3 } = scen('demo', false, a => sortie(a));
  attendu('aucun échec : appels_echoues vide à chaque tour', p3.lignes.every(l => Array.isArray(l.appels_echoues) && l.appels_echoues.length === 0));
  const { p: p4 } = scen('demo', false, a => echecEos(a, { appels_llm: 1 }));
  attendu('échec avec appel modèle déclaré (D-078) : pas d’arrêt, échec consigné et appel décompté', !p4.stop && p4.lignes.every(l => l.appels_echoues.length === 1 && l.appels_llm_competences === 1));
  const { p: p5 } = scen('demo', false, a => echecEos(a, { modele: 'x' }));
  attendu('échec avec modèle déclaré (D-078) : pas d’arrêt, appel décompté', !p5.stop && p5.lignes.every(l => l.appels_llm_competences === 1));
  const { p: p6 } = scen('demo', false, a => { const o = sortie(a); o.journal.appels[0].statut = 'partiel'; return o; });
  attendu('statut partiel : succès, non consigné comme échec', !p6.stop && p6.lignes[0].appels_echoues.length === 0);
  const { p: p7 } = scen('demo', false, (a, x) => x.k === 2 ? echecEos(a, { appels_llm: 1 }) : echecEos(a));
  attendu('échec avec appel modèle au tour 2 (D-078) : pas d’arrêt, un seul appel décompté (rapport : appels_llm_competences_total)', !p7.stop && p7.lignes.filter(l => l.appels_llm_competences > 0).length === 1 && JSON.parse(run('Rapport', [{}])[0].json.contenu).appels_llm_competences_total === 1);
  const { p: p8 } = scen('demo', false, (a, x) => x.k === 3 ? { ...echecEos(a), traces: { ...echecEos(a).traces, versions: { conducteur: 'nils.conducteur@0.4.0-cand' } } } : echecEos(a));
  attendu('version inattendue (avec échec de eos consigné au même tour) : arrêt, démonstration interrompue', p8.stop === 'version_conducteur_inattendue' && p8.lignes.filter(l => l.resultat === 'joue').length === 3 && p8.lignes[2].appels_echoues.length === 1);
  attendu('version inattendue : tours suivants non joués (motif arret:...)', p8.lignes.filter(l => l.resultat === 'non_joue').length === 32 && p8.lignes.filter(l => l.resultat === 'non_joue').every(l => l.motif === 'arret:version_conducteur_inattendue'));
}
{ const { p } = scen('demo', false, (a, x) => x.k === 2 ? sortie(a, { vc: 'nils.conducteur@0.9.9-x' }) : sortie(a)); attendu('version inattendue : arrêt au tour 2, 33 tours non joués', p.stop === 'version_conducteur_inattendue' && p.lignes.filter(l => l.resultat === 'joue').length === 2 && p.lignes.filter(l => l.resultat === 'non_joue').length === 33); }
{ const { p } = scen('demo', false, (a, x) => x.k === 2 ? { error: { message: 'sortie illisible' } } : sortie(a)); attendu('erreur du conducteur (sortie absente ou illisible) : arrêt', p.stop === 'cout_inconnu' && p.lignes[1].resultat === 'erreur'); }

// ---- Coût estimé (pessimiste), au tarif d'essai de P2-a
{
  const t = { entree: 2, sortie: 10, cache_lu: 0.1, cache_ecrit: 2.5 }; let tot = 0;
  for (const c of convs) { const n = T.filter(x => x.conv === c).length; for (let r = 0; r < n; r++) tot += ((1300 + 450 * r) * t.entree + 1161 * t.cache_ecrit + 700 * t.sortie) / 1e6; }
  attendu('coût estimé pessimiste (historique +450 jetons par tour, sortie 700, cache écrit à chaque tour) ≤ 1,5 USD', tot <= 1.5, tot.toFixed(3) + ' USD (référence P2-a : 87 tours ≈ 0,93 USD)');
  attendu('coût estimé ×2 de marge ≤ 3 USD (plafond)', tot * 2 <= 3, (tot * 2).toFixed(3) + ' USD');
}
console.log(`\nRésultat : ${ok} OK, ${ko} ECHEC`); process.exit(ko ? 1 : 0);
