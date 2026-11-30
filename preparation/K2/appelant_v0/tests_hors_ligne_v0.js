// NILS K2-V0-APPELANT — contrôles hors ligne de l'appelant V-0 (aucun réseau, aucun appel n8n). Usage : node tests_hors_ligne_v0.js
// Rejoue la garde V-0, puis les scénarios nominal et d'arrêt de P2-a sur les codes V-0 (nœuds inchangés), et vérifie la structure du JSON.
'use strict';
const fs = require('fs'), path = require('path');
const codes = JSON.parse(fs.readFileSync(path.join(__dirname, 'codes_noeuds_v0.json'), 'utf8'));
const wf = JSON.parse(fs.readFileSync(path.join(__dirname, 'workflow_appelant_v0.json'), 'utf8'));
let ST = {}; const NODES = {}; let ok = 0, ko = 0;
const run = (name, input) => new Function('$input', '$', '$getWorkflowStaticData', codes[name])(
  { first: () => ({ json: input[0] }), all: () => input.map(j => ({ json: j })) }, n => ({ first: () => ({ json: NODES[n] }) }), () => ST);
const attendu = (nom, cond, detail) => { if (cond) ok++; else ko++; console.log((cond ? 'OK     ' : 'ECHEC  ') + nom + (detail ? ' | ' + detail : '')); };
const refus = (nom, f, motif) => { try { f(); attendu(nom, false, 'aucun refus'); } catch (e) { attendu(nom, e.message.includes(motif), e.message.slice(0, 110)); } };
const base = { go_ref: 'GO_P2A_V0_test', mode: 'reel', plafond_usd: 3, conducteur_id: 'cAnDiDaTfAkE0001', table_registre_id: 'tAbReGiStReV00001', table_rapports_id: 'tAbRaPpOrTsV00001' };

// Structure
attendu('16 nœuds', wf.nodes.length === 16);
attendu('inactif', wf.active === false);
attendu('un seul déclencheur, manuel', wf.nodes.filter(n => /Trigger$/.test(n.type)).length === 1 && wf.nodes.some(n => n.type === 'n8n-nodes-base.manualTrigger'));
const txt = fs.readFileSync(path.join(__dirname, 'workflow_appelant_v0.json'), 'utf8');
attendu('aucun identifiant du gel, de P2-a ni de credential dans le JSON', !/crSYXfMwpLb9zhEN|7WP50lh2hvfuxOkn|s1ba4ai3F5zZY1Fc|RnVmtAcnLn3TDf0f/.test(txt.replace(/'crSYXfMwpLb9zhEN'|'7WP50lh2hvfuxOkn'|'s1ba4ai3F5zZY1Fc'/g, '')) );
attendu('credential par nom seul', wf.nodes.filter(n => n.credentials).every(n => Object.values(n.credentials).every(c => c.name && !('id' in c))));
const pg = wf.nodes.find(n => n.type === 'n8n-nodes-base.postgres'); attendu('un seul nœud Postgres, requête en lecture (select)', wf.nodes.filter(n => n.type === 'n8n-nodes-base.postgres').length === 1 && /^select /i.test(pg.parameters.query));
const exe = wf.nodes.find(n => n.type === 'n8n-nodes-base.executeWorkflow');
attendu("l'identifiant du conducteur vient de la garde", /Garde P2-a.*conducteur/.test(exe.parameters.workflowId.value) && exe.parameters.workflowId.value.startsWith('={{'));
const dts = wf.nodes.filter(n => n.type === 'n8n-nodes-base.dataTable');
attendu('4 nœuds de table, tous lus dans la garde', dts.length === 4 && dts.every(n => /Garde P2-a.*(registre|rapports)/.test(n.parameters.dataTableId.value)));
attendu('registre : 3 nœuds ; rapports : 1 nœud', dts.filter(n => /json\.registre/.test(n.parameters.dataTableId.value)).length === 3 && dts.filter(n => /json\.rapports/.test(n.parameters.dataTableId.value)).length === 1);
const cx = wf.connections; attendu('boucle : sortie 0 vers Rapport, sortie 1 vers Appel', cx['Un tour à la fois'].main[0][0].node === 'Rapport' && cx['Un tour à la fois'].main[1][0].node === 'Appel');
attendu('IF : vrai vers le conducteur, faux vers Valider', cx['Tour à jouer ?'].main[0][0].node === 'Conducteur visé (candidat v0.4)' && cx['Tour à jouer ?'].main[1][0].node === 'Valider');
attendu('Valider revient à la boucle', cx['Valider'].main[0][0].node === 'Un tour à la fois');
attendu('plafond 3 et enveloppe 3 inchangés', /plafond_usd: 3,/.test(codes['Paramètres (à renseigner au GO)']) && /enveloppe_usd: 3/.test(codes['Appel']) && /restant = 3 - dep/.test(codes['Contrôle registre']));

// Garde V-0
refus('garde : paramètres par défaut (sans GO)', () => run('Garde P2-a', [{ go_ref: '', mode: 'arret', plafond_usd: 3, conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE', table_registre_id: 'A_REMPLACER_PAR_ID_TABLE_REGISTRE_V0', table_rapports_id: 'A_REMPLACER_PAR_ID_TABLE_RAPPORTS_V0' }]), 'P2A_REFUSE');
refus('garde : GO valide mais identifiants non remplacés', () => run('Garde P2-a', [{ ...base, conducteur_id: 'A_REMPLACER_PAR_ID_DU_CANDIDAT_IMPORTE' }]), 'conducteur_id');
refus('garde : table de registre non remplacée', () => run('Garde P2-a', [{ ...base, table_registre_id: 'A_REMPLACER_PAR_ID_TABLE_REGISTRE_V0' }]), 'table_registre_id');
refus('garde : conducteur gelé interdit', () => run('Garde P2-a', [{ ...base, conducteur_id: 'crSYXfMwpLb9zhEN' }]), 'ne se vise pas');
refus('garde : table de registre de P2-a interdite', () => run('Garde P2-a', [{ ...base, table_registre_id: '7WP50lh2hvfuxOkn' }]), 'tables de P2-a');
refus('garde : table de rapports de P2-a interdite', () => run('Garde P2-a', [{ ...base, table_rapports_id: 's1ba4ai3F5zZY1Fc' }]), 'tables de P2-a');
refus('garde : même table pour registre et rapports', () => run('Garde P2-a', [{ ...base, table_rapports_id: base.table_registre_id }]), 'deux tables distinctes');
refus('garde : mode arret', () => run('Garde P2-a', [{ ...base, mode: 'arret' }]), 'mode reel');
refus('garde : plafond 3,5', () => run('Garde P2-a', [{ ...base, plafond_usd: 3.5 }]), 'plafond_usd');
refus('garde : champ en trop', () => run('Garde P2-a', [{ ...base, x: 1 }]), 'champ non admis');
refus('garde : champ manquant (identifiant du conducteur)', () => { const b = { ...base }; delete b.conducteur_id; return run('Garde P2-a', [b]); }, 'conducteur_id');
const g = run('Garde P2-a', [base])[0].json;
attendu('garde : conforme, transmet conducteur, registre, rapports', g.conducteur === base.conducteur_id && g.registre === base.table_registre_id && g.rapports === base.table_rapports_id && g.plafond_usd === 3 && g.go_ref === base.go_ref);

// Registre vide propre à V-0 : plafond de 3 USD intact (P-3)
NODES['Garde P2-a'] = g;
const reg = run('Contrôle registre', [{}])[0].json;
attendu('registre V-0 vide : restant 3 USD, plafond de la passe 3', reg.restant_usd === 3 && reg.plafond_passe_usd === 3 && reg.depense_anterieure_usd === 0);
refus('registre V-0 : go_ref déjà utilisée', () => run('Contrôle registre', [{ evenement: 'demarre', go_ref: g.go_ref }, { evenement: 'termine', go_ref: g.go_ref, cout_usd: 1 }]), 'deja utilisee');

// Nominal et arrêts, mêmes scénarios que P2-a, sur les codes V-0
NODES['Contrôle registre'] = reg;
const tar = { motif: 'gpt-6.2-sol', entree: '2.00', sortie: '10.00', cache_lecture: '0.10', cache_ecriture: '2.50' };
const sortieOK = (v = 'nils.conducteur@0.3.2-mem') => ({ statut: 'ok', reponse_fanzone: { reponse: 'Bien noté.' }, delta: {}, journal: { methode: 'redaction', duree_ms: 9000, lecture: { redaction_ms: 8000, versions: { conducteur: v } }, appels: [{ type: 'competence', capacite: 'data', appels_llm: 0 }, { type: 'etape', mesure: true, jetons: { entree: 1300, cache_lecture: 0, cache_ecriture: 1161, sortie: 516 } }] }, traces: { versions: { conducteur: v }, c5: { version: 'nils.c5.comprendre@0.1.1-proto', natures: [], plafonds: [], duree_ms: 2 }, memoire: { lignes_lues: 0, engagements_lus: 0, transmis_au_modele: false, fiche_presente: false } } });
function scen(sortie) { ST = {}; const items = run('Plan des 87 tours', [tar]); for (const it of items) { const a = run('Appel', [it.json])[0].json; if (!a.skip) run('Valider', [sortie(it.json.k, a)]); else run('Valider', [a]); } return ST.p2a; }
let p = scen(() => sortieOK());
attendu('nominal : 87 tours joués, aucun arrêt, coût calculé ≈ 0,93 USD', p.lignes.filter(l => l.resultat === 'joue').length === 87 && !p.stop && Math.abs(p.cout - 0.9276) < 0.01, 'coût ' + p.cout.toFixed(4));
const rap = run('Rapport', [{}])[0].json;
attendu('rapport : 87 tours prévus et joués, go_ref portée', JSON.parse(rap.contenu).tours_joues === 87 && rap.go_ref === g.go_ref);
// V-0 sur le candidat avec drapeaux éteints : la version reste celle du gel mémoire (traces.v04 absente) -> aucun arrêt
p = scen(() => { const o = sortieOK(); return o; });
attendu('candidat sans traces.v04 : aucune anomalie de version', !p.arrets.includes('version_conducteur_inattendue'));
p = scen(k => k === 3 ? sortieOK('nils.conducteur@0.4.0-cand') : sortieOK());
attendu('version annoncée 0.4.0-cand : arrêt version_conducteur_inattendue au tour 3 (garde conservée)', p.stop === 'version_conducteur_inattendue' && p.lignes.filter(l => l.resultat === 'joue').length === 3);
console.log(`\nRésultat : ${ok} OK, ${ko} ECHEC`); process.exit(ko ? 1 : 0);
