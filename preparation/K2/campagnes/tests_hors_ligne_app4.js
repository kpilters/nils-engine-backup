// NILS APP-4 (mission E0-D1) — contrôles hors ligne des profils de convergence (conv_temoin, conv_releve, memoire), des campagnes CAMP-CONV-* et de la réservation mémoire à table fermée (E0-S1 B-1 à B-7).
// Aucun réseau. « git show » lit l'appelant APP-3 au commit de départ pour la non-régression. Usage : node tests_hors_ligne_app4.js (Node de référence)
// Les contrôles de comportement emploient un jeton, un tour et une session FICTIFS (injectés dans une copie en mémoire de la table). La table livrée est comparée à la source M2_01 lue à l'exécution (D-173, SEC-D173 §B.3) :
// aucune valeur de fixture n'est écrite dans ce fichier ni affichée (aucun détail d'échec sur ces contrôles).
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const D = __dirname, DEPOT = path.join(D, '..', '..', '..');
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const BASE = '63209ac'; // appelant APP-3 (sha256 132ea866...), départ de la branche
const auCommit = f => execFileSync('git', ['--no-replace-objects', '-C', DEPOT, 'show', BASE + ':preparation/K2/campagnes/' + f], { encoding: 'utf8', maxBuffer: 1 << 26 });
const codes = lireJson(path.join(D, 'codes_noeuds_campagne.json'));
const avant = JSON.parse(auCommit('codes_noeuds_campagne.json'));
const wf = lireJson(path.join(D, 'workflow_appelant_campagne.json'));
let ok = 0, ko = 0;
const attendu = (nom, cond, detail) => { if (cond) ok++; else ko++; console.log((cond ? 'OK     ' : 'ECHEC  ') + nom + (detail && !cond ? ' | ' + detail : '')); };

const NW = 'Webhook campagne', NP = 'Paramètres (à renseigner par Kris)', NG = 'Garde campagne', NPR = "Préparer l'appel", NE = 'Entrée du conducteur', NM = 'Mesurer';
const mk = v => { const a = Array.isArray(v) ? v : [v]; return { first: () => ({ json: a[0] }), all: () => a.map(j => ({ json: j })) }; };
const runCode = (code, input, nodes) => new Function('$input', '$', code)(mk(input), n => { if (!(n in nodes)) throw new Error('nœud inconnu ' + n); return mk(nodes[n]); });
const livre = new Function(codes[NP])()[0].json;
const P = o => Object.assign({}, livre, { conducteur_id: 'cAnDiDaTfAkE0001', table_registre_id: 'tAbReGiStReTest01', ouvert_jusqu_au: new Date(Date.now() + 3600 * 1000).toISOString(),
  campagnes_ouvertes: ['CAMP-CONV-01', 'CAMP-CONV-KRIS', 'CAMP-CONV-MEM', 'CAMP-QR-02', 'CAMP-INT-01', 'CAMP-EVAL-01', 'CAMP-DIALOGUE-KRIS', 'CAMP-AUTRE'] }, o || {});
const corps = o => Object.assign({ campagne: 'CAMP-CONV-MEM', enveloppe: 'ENV-BENCH', go_ref: 'GO_CAMP_test1', profil: 'memoire', session_id: 'camp-sess-01', tour_id: 7, message: 'Bonjour', session: {}, historique: [] }, o || {});
const garde = (b, p, c) => runCode((c || codes)[NG], [{}], { [NW]: { body: b }, [NP]: P(p) })[0].json;
const TARIF = { motif: 'gpt-6.2-sol', entree: '2.00', sortie: '10.00', cache_lecture: '0.10', cache_ecriture: '2.50', depuis: '2026-03-01' };

// Table fictive injectée dans une copie en mémoire du code livré.
const MOTIF_LIGNE = /memoire: \{ session_id: '([^'\n]*)', tour_id: ([0-9]+|null), jeton: (?:'([^'\n]*)'|null) \}/g;
const lignesTable = [...codes[NPR].matchAll(MOTIF_LIGNE)];
const LIGNE_LIVREE = lignesTable.length === 1 ? lignesTable[0][0] : '(table introuvable)';
const [, LS, LT, LJ] = lignesTable[0] || [];
const FJ = 'abcdef01-2345-4678-9abc-def012345678', FT = 4242, FS = LS; // session : celle que le code admet pour « memoire » (lue dans la table) ; tour et jeton fictifs
const avecTable = (s, t, j) => Object.assign({}, codes, { [NPR]: codes[NPR].replace(LIGNE_LIVREE, () => 'memoire: { session_id: ' + JSON.stringify(s) + ', tour_id: ' + JSON.stringify(t) + ', jeton: ' + JSON.stringify(j) + ' }') });
const rempli = avecTable(FS, FT, FJ);
const prepAppel = (appel, c, reg, p) => runCode((c || codes)[NPR], [TARIF], { [NP]: P(p), [NG]: { ok: true, appel }, 'Lire registre': reg || [{}] })[0].json;
const prep = (b, c, reg, p) => { const g = garde(b, p, c); if (!g.ok) throw new Error('garde ' + g.reponse.refus); return prepAppel(g.appel, c, reg, p); };

// ---- Table livrée, comparée à la source M2_01 (proposition et version d'exécution), sans littéral
attendu('table fermée : une seule ligne « memoire » dans « Préparer l\'appel », session s-e1-*', lignesTable.length === 1 && /^s-e1-/.test(LS || '') && rempli[NPR] !== codes[NPR]);
const E1 = path.join(DEPOT, 'docs', 'reference', 'patrimoine', 'integration_mnemo_e1');
const SOURCES = [path.join(E1, 'M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql'), path.join(E1, 'v2', 'installation_M2_01', 'M2_01_fixtures_SYNTH-E1_EXECUTION_v_test_false.sql')];
const echapper = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const source = f => {
  const t = fs.readFileSync(f, 'utf8');
  const etats = [...t.matchAll(new RegExp("^\\s*\\('" + echapper(LS) + "',\\s*\\w+,\\s*(\\d+),\\s*'([0-9a-f-]{36})',\\s*timestamptz", 'gm'))];
  const tours = [...t.matchAll(new RegExp("^\\s*\\((\\d+),\\s*'" + echapper(LS) + "',\\s*\\w+,\\s*'[^\\n]*?',\\s*'en_cours',\\s*'([0-9a-f-]{36})'", 'gm'))];
  return { t, etats, tours };
};
for (const [i, f] of SOURCES.entries()) {
  const s = source(f), nom = i === 0 ? 'proposition' : 'version d\'exécution';
  attendu('table livrée = M2_01 (' + nom + ') : ligne de session et tour en cours de la même fixture (session, tour, jeton)', s.etats.length === 1 && s.tours.length === 1 && s.etats[0][1] === LT && s.tours[0][1] === LT && s.etats[0][2] === LJ && s.tours[0][2] === LJ);
  attendu('M2_01 (' + nom + ') : le jeton de la table n\'y sert qu\'à cette fixture (deux occurrences : session et tour)', !!LJ && s.t.split(LJ).length === 3);
}
const uuidRe = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
// Carnet V2 (D-200) : deux sessions lues, un profil chacune. Valeurs lues dans les scripts d'application, jamais écrites ici.
const V2 = path.join(DEPOT, 'preparation', 'CONVERGENCE_V2', 'carnet_v2');
const SOURCES_V2 = ['V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql', 'V2_CARNET_01_application_EXECUTION_v_test_false.sql'];
const PROFILS_V2 = [['memoire_v2_a1', 's-e1-v2-a-f1'], ['memoire_v2_a2', 's-e1-v2-a-f2']];
const source_v2 = (f, session) => {
  const t = fs.readFileSync(path.join(V2, f), 'utf8');
  const e = [...t.matchAll(new RegExp("^\\s*\\('" + session + "', (ma|mb), (\\d+), (j[ab]\\d), now\\(\\) \\+ v_duree\\)", 'gm'))];
  const d = e.length === 1 ? [...t.matchAll(new RegExp('^ ' + e[0][3] + " constant uuid := '([0-9a-f-]{36})';", 'gm'))] : [];
  return d.length === 1 ? { membre: e[0][1], tour: e[0][2], jeton: d[0][1] } : null;
};
const tableV2 = pf => { const m = [...codes[NPR].matchAll(new RegExp("\\b" + pf + ": \\{ session_id: '([^'\\n]*)', tour_id: ([0-9]+), jeton: '([^'\\n]*)' \\}", 'g'))]; return m.length === 1 ? { session: m[0][1], tour: m[0][2], jeton: m[0][3] } : null; };
for (const [pf, session] of PROFILS_V2)
  attendu('table livrée = carnet V2 : ' + pf + ' : session, tour en cours et jeton des deux versions d\'application ; membre SYNTH-V2-A', SOURCES_V2.every(f => { const s = source_v2(f, session), l = tableV2(pf); return !!s && !!l && s.membre === 'ma' && l.session === session && l.tour === s.tour && l.jeton === s.jeton; }));
const JETONS = [LJ].concat(PROFILS_V2.map(([pf]) => (tableV2(pf) || {}).jeton));
attendu('aucune autre valeur écrite : les seuls UUID du code des nœuds hors Paramètres sont les trois jetons de la table, distincts, un par ligne', (codes[NG] + codes[NM] + codes[NE]).match(uuidRe) === null && (codes[NPR].match(uuidRe) || []).length === 3 && new Set(JETONS).size === 3 && JETONS.every(j => !!j && codes[NPR].split(j).length === 2));
attendu('table et sessions admises : trois profils, trois sessions synthétiques nommées, mêmes noms que les profils mémoire de la garde', (() => { const s = codes[NPR].match(/^const SESSIONS_FIXTURE = \{([^}\n]*)\};$/m), g = codes[NG].match(/^const PROFILS_MEMOIRE = \[([^\]\n]*)\];$/m); if (!s || !g) return false; const a = [...s[1].matchAll(/(\w+): '([^']*)'/g)].map(m => m[1] + '=' + m[2]).sort().join(); const noms = [...g[1].matchAll(/'(\w+)'/g)].map(m => m[1]).sort().join(); return a === PROFILS_V2.map(p => p.join('=')).concat('memoire=' + LS).sort().join() && noms === ['memoire'].concat(PROFILS_V2.map(p => p[0])).sort().join() && (codes[NPR].match(/\{ session_id: '/g) || []).length === 3; })());
const pl = prep(corps());
attendu('table livrée : tour mémoire préparé avec les trois valeurs de la table, memoire_e1, chaîne banc', pl.ok === true && pl.entree.session_id === LS && String(pl.entree.tour_id) === LT && pl.entree.jeton === LJ && pl.entree.memoire_e1 === true && JSON.stringify(pl.entree.chaine) === '["banc"]');
attendu('table livrée : le jeton n\'est ni dans la méta, ni dans la réponse ou la ligne de registre d\'un tour rendu en écho', (() => { const x = runCode(codes[NM], [{ statut: 'ok', jeton: LJ, reponse_fanzone: { reponse: 'x ' + LJ }, journal: { appels: [] }, traces: { v04: {} } }], { [NPR]: pl, [NG]: garde(corps()) })[0].json; return !JSON.stringify(pl.meta).includes(LJ) && !JSON.stringify(x).includes(LJ); })());
for (const [nom, s, t, j] of [['tour et jeton nuls', FS, null, null], ['session hors s-e1-', 'camp-x', FT, FJ], ['tour nul', FS, 0, FJ], ['tour en chaîne', FS, '4', FJ], ['jeton absent', FS, FT, null], ['jeton non UUID', FS, FT, 'abc']]) {
  const x = prep(corps(), avecTable(s, t, j));
  attendu('table incomplète ou invalide (' + nom + ') = refus sans coût, aucune entrée de conducteur, aucune ligne de registre', x.ok === false && x.reponse.refus === 'memoire_table_non_renseignee' && !('entree' in x) && !('ligne' in x));
}
const decisionLivree = () => decider(pl.entree);

// ---- Appelant : seule la session synthétique nommée du profil est admise (D-200)
const MEMOIRES = ['memoire'].concat(PROFILS_V2.map(p => p[0]));
for (const pf of MEMOIRES) {
  const re = new RegExp("(\\b" + pf + ": \\{ session_id: ')([^'\\n]*)(')");
  const propre = (codes[NPR].match(re) || [])[2];
  const autres = [LS, 's-e1-v2-a-f1', 's-e1-v2-a-f2', 's-e1-v2-b-f1', 's-e1-b-f1', 's-e1-fictif-01', 's-reelle-01'].filter(s => s !== propre);
  attendu('appelant : profil ' + pf + ' : toute autre session écrite dans la table = refus sans coût, aucune entrée', !!propre && autres.every(s => { const x = prep(corps({ profil: pf }), Object.assign({}, codes, { [NPR]: codes[NPR].replace(re, (m, a, b, c) => a + s + c) })); return x.ok === false && x.reponse.refus === 'memoire_table_non_renseignee' && !('entree' in x) && !('ligne' in x); }));
}
attendu('appelant : aucun profil pour le témoin b-f1 (profil_inconnu)', ['memoire_v2_b1', 'memoire_v2', 'memoire_v2_b'].every(pf => garde(corps({ profil: pf })).reponse.refus === 'profil_inconnu'));

// ---- B-2 : la requête n'apporte aucun champ mémoire, jeton, identité ou v04
const EXTERNES = ['jeton', 'jeton_tour', 'memoire_e1', 'memoire', 'memoire_actif', 'identite', 'compte', 'compte_test', 'data_autorisee', 'sceau', 'joueur_id', 'membre_id', 'fiche_id', 'data', 'v04', 'drapeaux', 'chaine', 'client_msg_id', 'version', 'reservation'];
for (const pf of MEMOIRES.concat('conv_temoin', 'conv_releve'))
  attendu('B-2 : profil ' + pf+ ' : chacun des ' + EXTERNES.length + ' champs externes est refusé (champ_non_admis)', EXTERNES.every(k => ['x', true, FJ, {}, null].every(v => garde(corps({ profil: pf, [k]: v })).reponse.refus === 'champ_non_admis')));
const g0 = garde(corps());
attendu('B-1 : la garde ne porte ni jeton ni mémoire dans son appel', g0.ok === true && !('jeton' in g0.appel) && !('memoire_e1' in g0.appel));
const forge = prepAppel(Object.assign({}, g0.appel, { jeton: '11111111-1111-4111-8111-111111111111', memoire_e1: false }), rempli, null, { reservations: { memoire: { jeton: 'x' } }, RESERVATIONS: { memoire: { jeton: 'x' } } });
attendu('B-1 : origine « table » : ni Paramètres ni un appel forgé ne changent session, tour ou jeton', forge.ok && forge.entree.session_id === FS && forge.entree.tour_id === FT && forge.entree.jeton === FJ && forge.entree.memoire_e1 === true);
const pm = prep(corps(), rempli), pm2 = prep(corps({ session_id: 's-e1-b-f1', tour_id: 199 }), rempli);
attendu('B-2 : session_id et tour_id de la requête (même en s-e1-*) ne sont jamais transmis : ceux de la table les remplacent', [pm, pm2].every(x => x.entree.session_id === FS && x.entree.tour_id === FT && x.entree.jeton === FJ) && pm.meta.session_id === 'camp-sess-01' && pm.meta.tour_id === 7 && pm2.meta.tour_id === 199);
const CLES = ['v', 'session_id', 'tour_id', 'jeton', 'version', 'client_msg_id', 'moteur_cognitif', 'message', 'session', 'historique', 'chaine', 'budget', 'date_ref', 'garde_budget', 'c5_ombre', 'contexte_c5', 'v04'];
attendu('B-2 : entrée mémoire = contrat d\'appel + memoire_e1 ; chaîne banc ; aucune identité, aucun data', Object.keys(pm.entree).sort().join() === CLES.concat('memoire_e1').sort().join() && JSON.stringify(pm.entree.chaine) === '["banc"]');
attendu('B-6 : la méta ne porte pas le jeton', pm.meta.memoire === true && !JSON.stringify(pm.meta).includes(FJ));
attendu('entrée du conducteur : transmise telle quelle', JSON.stringify(runCode(codes[NE], [{}], { [NPR]: pm })[0].json) === JSON.stringify(pm.entree));

// ---- Nœud de décision de lecture du candidat v0.4.2-r (lu dans le candidat, non modifié)
const cand = lireJson(path.join(DEPOT, 'engine', 'conducteur', 'V04_2R', 'candidat', 'workflow_conducteur_v0_4_2r_cand.json'));
const dec = cand.nodes.filter(n => n.parameters && typeof n.parameters.jsCode === 'string' && n.parameters.jsCode.includes('memoire_e1 = true'));
attendu('candidat v0.4.2-r : un seul nœud de décision de lecture mémorielle', dec.length === 1);
const decider = e => runCode(dec[0].parameters.jsCode, [e], { 'Appel du conducteur': e })[0].json;
const d1 = decider(pm.entree);
attendu('profil memoire : le candidat décide de lire (memoire_actif, aucun motif)', d1.memoire_actif === true && d1.memoire_motif === null);
const d2 = decisionLivree();
attendu('profil memoire, table livrée : le candidat décide de lire (memoire_actif, aucun motif)', d2.memoire_actif === true && d2.memoire_motif === null);

// ---- Profils du carnet V2 : mêmes conditions B-1 à B-6 que « memoire »
for (const [pf, session] of PROFILS_V2) {
  const l = tableV2(pf) || {}, g = garde(corps({ profil: pf }));
  const x = prep(corps({ profil: pf, session_id: 's-e1-v2-b-f1', tour_id: 199 }));
  attendu(pf + ' : session, tour et jeton de la table (jamais ceux de la requête), chaîne banc, aucune identité ni data, méta sans jeton', x.ok === true && x.entree.session_id === session && l.session === session && String(x.entree.tour_id) === l.tour && x.entree.jeton === l.jeton && x.entree.memoire_e1 === true && JSON.stringify(x.entree.chaine) === '["banc"]' && Object.keys(x.entree).sort().join() === CLES.concat('memoire_e1').sort().join() && x.meta.memoire === true && !JSON.stringify(x.meta).includes(l.jeton));
  const f = prepAppel(Object.assign({}, g.appel, { jeton: FJ, memoire_e1: false }), codes, null, { reservations: { [pf]: { jeton: 'x' } }, RESERVATIONS: { [pf]: { jeton: 'x' } }, SESSIONS_FIXTURE: { [pf]: 's-e1-v2-b-f1' } });
  attendu(pf + ' : ni Paramètres ni un appel forgé ne changent la table ; la garde ne porte ni jeton ni mémoire', f.ok === true && f.entree.session_id === session && f.entree.jeton === l.jeton && !('jeton' in g.appel) && !('memoire_e1' in g.appel));
  attendu(pf + ' : drapeaux de redaction ; le candidat décide de lire', JSON.stringify(g.appel.drapeaux) === JSON.stringify(garde(corps({ profil: 'redaction', campagne: 'CAMP-QR-02', enveloppe: 'ENV-QUALYS' })).appel.drapeaux) && decider(x.entree).memoire_actif === true && decider(x.entree).memoire_motif === null);
  const m = runCode(codes[NM], [{ statut: 'ok', jeton: l.jeton, reponse_fanzone: { reponse: 'x ' + l.jeton + ' ' + String(l.jeton).replace(/-/g, '').toUpperCase() }, journal: { appels: [] }, traces: { v04: {} } }], { [NPR]: x, [NG]: g })[0].json;
  const s = JSON.stringify(m).toLowerCase();
  attendu(pf + ' : B-6 : jeton absent de la réponse et de la ligne de registre d\'un tour rendu en écho', !!l.jeton && !s.includes(l.jeton.toLowerCase()) && !s.includes(l.jeton.replace(/-/g, '').toLowerCase()) && m.reponse.anomalies.includes('jeton_expurge'));
  attendu(pf + ' : B-4 et B-5 : secondes barrières (campagne, enveloppe, chiffres_v04, releve_v04) = refus, aucune entrée', [{ campagne: 'CAMP-QR-02' }, { enveloppe: 'ENV-QUALYS' }].every(o => prepAppel(Object.assign({}, g.appel, o)).reponse.refus === 'memoire_hors_campagne_conv') && ['chiffres_v04', 'releve_v04'].every(k => prepAppel(Object.assign({}, g.appel, { drapeaux: Object.assign({}, g.appel.drapeaux, { [k]: true }) })).reponse.refus === 'profil_memoire_incompatible'));
  attendu(pf + ' : B-5 : la garde refuse ce profil s\'il allumait chiffres_v04 ou releve_v04 (mutation de la table)', ['chiffres_v04', 'releve_v04'].every(k => { const mutant = Object.assign({}, codes, { [NG]: codes[NG].replace(pf + ': Object.assign({}, PROFILS.redaction)', pf + ': Object.assign({}, PROFILS.redaction, { ' + k + ': true })') }); return mutant[NG] !== codes[NG] && garde(corps({ profil: pf }), null, mutant).reponse.refus === 'profil_memoire_incompatible'; }));
}

// ---- B-2, champ dérivé (QUAL-APP4 point 1) : client_msg_id d'un profil mémoire ne porte aucune valeur de session ou de tour de la requête
for (const pf of MEMOIRES) {
  const l = tableV2(pf) || {};
  const [x, y] = [['canari-sess-zz9', 187], ['s-e1-v2-b-f1', 199]].map(([s, t]) => prep(corps({ profil: pf, session_id: s, tour_id: t })));
  const cm = 'camp-CAMP-CONV-MEM-' + l.session + '-' + l.tour;
  attendu('B-2 : ' + pf + ' : client_msg_id construit avec la session et le tour de la table, sans jeton ; session de la requête absente de toute l\'entrée', x.ok === true && y.ok === true && x.entree.client_msg_id === cm && y.entree.client_msg_id === cm && !JSON.stringify(x.entree).includes('canari-sess-zz9') && !!l.jeton && !cm.includes(l.jeton));
}
attendu('client_msg_id des profils sans mémoire inchangé : campagne, session et tour de la requête', ['conv_temoin', 'conv_releve'].every(pf => prep(corps({ profil: pf, session_id: 'canari-sess-zz9', tour_id: 187 })).entree.client_msg_id === 'camp-CAMP-CONV-MEM-canari-sess-zz9-187') && prep(corps({ profil: 'redaction', campagne: 'CAMP-QR-02', enveloppe: 'ENV-QUALYS' })).entree.client_msg_id === 'camp-CAMP-QR-02-camp-sess-01-7');

// ---- B-3 : profils existants identiques à APP-3
const net = x => { const y = JSON.parse(JSON.stringify(x)); if (y.entree) delete y.entree.garde_budget.mesure_a; if (y.meta) delete y.meta.t0; return JSON.stringify(y); };
const SORTIE = { statut: 'ok', jeton: null, reponse_fanzone: { reponse: 'Voici.', type: 'texte' }, delta: [], journal: { appels: [{ type: 'etape', etape: 'redaction', mesure: true, jetons: { entree: 3000, sortie: 400 } }] }, traces: { v04: { version: 'x' } } };
const netM = x => { const y = JSON.parse(JSON.stringify(x)); delete y[0].json.reponse.latence_ms.appelant; delete y[0].json.ligne.horodatage; return JSON.stringify(y); };
const ANCIENS = [['eteint', 'CAMP-INT-01', 'ENV-DEVOS'], ['demo', 'CAMP-INT-01', 'ENV-DEVOS'], ['demo_selection', 'CAMP-QR-02', 'ENV-QUALYS'], ['eval', 'CAMP-EVAL-01', 'ENV-QUALYS'], ['redaction', 'CAMP-QR-02', 'ENV-QUALYS'], ['redaction', 'CAMP-DIALOGUE-KRIS', 'ENV-KRIS']];
for (const [pf, c, e] of ANCIENS) {
  const b = corps({ profil: pf, campagne: c, enveloppe: e });
  const a = prep(b, avant), n = prep(b, codes);
  const mes = (x, cd) => runCode(cd[NM], [SORTIE], { [NPR]: x, [NG]: garde(b, null, cd) });
  attendu('B-3 : ' + pf + ' / ' + c + ' : garde, préparation et mesure identiques à APP-3 ; jeton null, aucune clé memoire_e1', JSON.stringify(garde(b, null, avant)) === JSON.stringify(garde(b, null, codes)) && net(a) === net(n) && n.entree.jeton === null && !('memoire_e1' in n.entree) && !('memoire' in n.meta) && netM(mes(a, avant)) === netM(mes(n, codes)));
  attendu('B-3 : ' + pf + ' : le candidat ne lit pas (non_demandee)', decider(n.entree).memoire_actif === false && decider(n.entree).memoire_motif === 'non_demandee');
}
for (const [nom, o] of [['campagne inconnue', { campagne: 'CAMP-ZZ' }], ['champ identite', { identite: 1 }], ['profil inconnu', { profil: 'banc', campagne: 'CAMP-QR-02', enveloppe: 'ENV-QUALYS' }], ['non ouverte', { campagne: 'CAMP-QR-01', profil: 'demo', enveloppe: 'ENV-QUALYS' }]])
  attendu('B-3 : refus identique à APP-3 : ' + nom, JSON.stringify(garde(corps(Object.assign({ profil: 'demo' }, o)), null, avant)) === JSON.stringify(garde(corps(Object.assign({ profil: 'demo' }, o)), null, codes)));
attendu('Paramètres inchangés (code identique à APP-3) : table campagne -> enveloppe à 7 entrées, aucune CAMP-CONV-* ajoutée', codes[NP] === avant[NP] && codes[NE] === avant[NE]);

// ---- Profils de mesure
const T = garde(corps({ profil: 'conv_temoin', campagne: 'CAMP-CONV-01' })), R = garde(corps({ profil: 'conv_releve', campagne: 'CAMP-CONV-KRIS' })), RD = garde(corps({ profil: 'redaction', campagne: 'CAMP-QR-02', enveloppe: 'ENV-QUALYS' }));
const cles = x => Object.keys(x.appel.drapeaux).sort().join();
attendu('conv_temoin = redaction + comprehension_v04', cles(T) === Object.keys(RD.appel.drapeaux).concat('comprehension_v04').sort().join() && Object.values(T.appel.drapeaux).every(v => v === true));
attendu('conv_releve = conv_temoin + releve_v04, rien d\'autre', cles(R) === Object.keys(T.appel.drapeaux).concat('releve_v04').sort().join() && Object.values(R.appel.drapeaux).every(v => v === true));
attendu('memoire = drapeaux de redaction (dont controle_contexte)', cles(g0) === cles(RD) && g0.appel.drapeaux.controle_contexte === true);
for (const [pf, c] of [['conv_temoin', 'CAMP-CONV-01'], ['conv_releve', 'CAMP-CONV-01']]) {
  const x = prep(corps({ profil: pf, campagne: c }), rempli);
  attendu(pf + ' : chaîne banc, jeton null, aucune mémoire même table renseignée, session et tour de la requête', x.ok && x.entree.jeton === null && !('memoire_e1' in x.entree) && x.entree.session_id === 'camp-sess-01' && x.entree.tour_id === 7 && JSON.stringify(x.entree.chaine) === '["banc"]' && Object.keys(x.entree).sort().join() === CLES.slice().sort().join());
}
for (const pf of MEMOIRES.concat('conv_temoin', 'conv_releve'))
  attendu(pf + ' : refusé hors CAMP-CONV-* (profil_reserve_campagne_conv)', ['CAMP-QR-02', 'CAMP-INT-01', 'CAMP-DIALOGUE-KRIS'].every(c => garde(corps({ profil: pf, campagne: c, enveloppe: livre.campagne_enveloppe[c] })).reponse.refus === 'profil_reserve_campagne_conv'));

// ---- B-4 : CAMP-CONV-* -> ENV-BENCH par le code ; autres contrôles inchangés
attendu('B-4 : CAMP-CONV-* absente de la table de Paramètres = ENV-BENCH imposé', ['CAMP-CONV-01', 'CAMP-CONV-KRIS', 'CAMP-CONV-MEM'].every(c => { const g = garde(corps({ campagne: c })); return g.ok && g.appel.enveloppe === 'ENV-BENCH'; }));
attendu('B-4 : la requête ne choisit pas l\'enveloppe (ENV-QUALYS = enveloppe_incoherente)', garde(corps({ enveloppe: 'ENV-QUALYS' })).reponse.refus === 'enveloppe_incoherente');
attendu('B-4 : Paramètres qui rattacheraient CAMP-CONV-* ailleurs = refus, quel que soit le profil', ['memoire', 'conv_temoin', 'redaction'].every(pf => garde(corps({ profil: pf, enveloppe: 'ENV-QUALYS' }), { campagne_enveloppe: { 'CAMP-CONV-MEM': 'ENV-QUALYS' } }).reponse.refus === 'campagne_conv_hors_env_bench'));
attendu('B-4 : inscription explicite vers ENV-BENCH admise', garde(corps(), { campagne_enveloppe: { 'CAMP-CONV-MEM': 'ENV-BENCH' } }).ok === true);
attendu('B-4 : ENV-BENCH sans plafond = refus', garde(corps(), { enveloppes_usd: { 'ENV-BENCH': 0 } }).reponse.refus === 'enveloppe_sans_plafond');
attendu('B-4 : échéance, ouverture, GO_CAMP_ restent exigés', garde(corps(), { ouvert_jusqu_au: null }).reponse.refus === 'canal_sans_echeance' && garde(corps(), { ouvert_jusqu_au: '2020-01-01T00:00:00Z' }).reponse.refus === 'canal_expire' && garde(corps(), { campagnes_ouvertes: [] }).reponse.refus === 'campagne_non_ouverte' && garde(corps({ go_ref: 'GO_x' })).reponse.refus === 'go_ref_invalide');
const bench = usd => [{ evenement: 'tour', enveloppe: 'ENV-BENCH', cout_usd: usd }];
attendu('B-4 : plafond et coût prévisionnel inchangés sur ENV-BENCH (15 USD)', prep(corps(), rempli, bench(15)).reponse.refus === 'plafond_enveloppe_atteint' && prep(corps(), rempli, bench(14.7)).reponse.refus === 'cout_previsionnel_depasse' && prep(corps(), rempli, bench(10)).ok === true);
attendu('B-4 : seconde barrière : campagne ou enveloppe forgée = memoire_hors_campagne_conv', [{ campagne: 'CAMP-QR-02' }, { enveloppe: 'ENV-QUALYS' }].every(o => prepAppel(Object.assign({}, g0.appel, o), rempli).reponse.refus === 'memoire_hors_campagne_conv'));

// ---- B-5
const profils = ['PROFILS', 'PROFILS_CONV'];
attendu('B-5 : seconde barrière : mémoire avec chiffres_v04 ou releve_v04 = refus, aucune entrée', ['chiffres_v04', 'releve_v04'].every(k => { const x = prepAppel(Object.assign({}, g0.appel, { drapeaux: Object.assign({}, g0.appel.drapeaux, { [k]: true }) }), rempli); return x.reponse.refus === 'profil_memoire_incompatible' && !('entree' in x); }));
for (const k of ['chiffres_v04', 'releve_v04']) {
  const mutant = Object.assign({}, codes, { [NG]: codes[NG].replace('memoire: Object.assign({}, PROFILS.redaction) };', 'memoire: Object.assign({}, PROFILS.redaction, { ' + k + ': true }) };') });
  attendu('B-5 : la garde refuse un profil memoire qui allumerait ' + k + ' (mutation de la table)', mutant[NG] !== codes[NG] && garde(corps(), null, mutant).reponse.refus === 'profil_memoire_incompatible');
}
attendu('B-5 : les deux tables de profils existent dans la garde', profils.every(n => codes[NG].includes('const ' + n + ' = {')));

// ---- B-6 : le jeton ne sort ni par la réponse ni par le registre
const mesurer = (o, x) => runCode(codes[NM], [o], { [NPR]: x || pm, [NG]: garde(corps()) })[0].json;
const echo = Object.assign({}, SORTIE, { jeton: FJ, session_id: FS, tour_id: FT });
const m1 = mesurer(echo);
attendu('B-6 : jeton rendu par le conducteur au premier niveau : absent de la sortie, pas d\'anomalie (champ attendu en voie terminale)', m1.reponse.ok && !JSON.stringify(m1).toLowerCase().includes(FJ) && !m1.reponse.anomalies.includes('jeton_expurge'));
const MAJ = FJ.toUpperCase(), NU = FJ.replace(/-/g, '');
const partout = Object.assign({}, echo, { reponse_fanzone: { reponse: 'a ' + FJ + ' b ' + MAJ + ' c ' + NU, type: FJ, choix: [FJ], chiffres_utilises: [{ jeton: FJ, v: FJ }] },
  delta: [{ op: 'preference', cle: 'k', valeur: FJ }], traces: { v04: { version: FJ, [FJ]: 1, x: { jeton_tour: FJ, y: 'x'.repeat(10) + FJ } }, memoire: { jeton: FJ, note: MAJ }, registre: FJ },
  journal: { motifs: [FJ], plan: { p: FJ }, lecture: { versions: { v: FJ } }, appels: [{ type: 'etape', etape: 'redaction', mesure: true, jetons: { entree: 3000, sortie: 400 } }, { type: 'competence', competence: 'x', statut: 'ok', motif: FJ, parametres: 'y'.repeat(580) + FJ, jeton: FJ }] } });
const m2 = mesurer(partout), s2 = JSON.stringify(m2).toLowerCase();
attendu('B-6 : jeton semé partout (texte, traces, journal, delta, session, clés, majuscules, sans tirets, près d\'une coupe) : aucune trace, même partielle', !s2.includes(FJ) && !s2.includes(NU) && !s2.includes(FJ.slice(0, 13)) && !s2.includes(NU.slice(0, 12)));
attendu('B-6 : valeur trouvée hors du champ « jeton » = anomalie jeton_expurge ; les comptes de « jetons » du coût sont conservés', m2.reponse.anomalies.includes('jeton_expurge') && m2.reponse.cout.jetons.entree === 3000 && m2.reponse.journal.appels[0].jetons.sortie === 400);
const m3 = mesurer({ error: { message: 'x'.repeat(285) + ' ' + FJ }, jeton: FJ });
attendu('B-6 : jeton dans une erreur du conducteur (près de la coupe à 300) : absent', !JSON.stringify(m3).toLowerCase().includes(FJ.slice(0, 13)) && m3.reponse.ok === false);
attendu('B-6 : ligne de registre : colonnes inchangées, sans jeton ni session de la table', Object.keys(m2.ligne).sort().join() === 'campagne,cout_calcule_usd,cout_estime_usd,cout_inconnu_n,cout_mesure_usd,cout_usd,enveloppe,evenement,go_ref,horodatage,session_id,statut,tour_id' && m2.ligne.session_id === 'camp-sess-01' && m2.ligne.tour_id === 7);
attendu('B-6 : les refus de préparation ne portent pas le jeton', !JSON.stringify(prep(corps(), rempli, bench(15))).includes(FJ));

// ---- Structure et empreintes
const wfA = JSON.parse(auCommit('workflow_appelant_campagne.json'));
const sans = w => JSON.stringify(Object.assign({}, w, { nodes: w.nodes.map(n => { const c = JSON.parse(JSON.stringify(n)); if (c.parameters.jsCode !== undefined) c.parameters.jsCode = ''; return c; }) }));
attendu('structure : workflow identique à APP-3 hors code des nœuds (14 nœuds, connexions, réglages, nom)', sans(wf) === sans(wfA));
const changes = wf.nodes.filter(n => n.parameters.jsCode !== undefined && n.parameters.jsCode !== wfA.nodes.find(x => x.name === n.name).parameters.jsCode).map(n => n.name).sort();
attendu('structure : trois nœuds de code modifiés : Garde campagne, Mesurer, Préparer l\'appel', changes.join('|') === [NG, NM, NPR].sort().join('|'), changes.join('|'));
const sha = s => require('crypto').createHash('sha256').update(s, 'utf8').digest('hex');
const ref = fs.readFileSync(path.join(D, 'EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt'), 'utf8').trim().split(/\r?\n/);
attendu('référence proposée : empreintes = code du workflow = sources noeuds/*.js', ref.length === 5 && ref.every(l => { const [h, n] = [l.slice(0, 64), l.slice(66)]; return sha(codes[n]) === h && wf.nodes.find(x => x.name === n).parameters.jsCode === codes[n]; })
  && [['garde.js', NG], ['preparer.js', NPR], ['mesurer.js', NM]].every(([f, n]) => fs.readFileSync(path.join(D, 'noeuds', f), 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '') === codes[n]));

console.log('\n' + ok + ' OK, ' + ko + ' échec(s)');
process.exit(ko ? 1 : 0);
