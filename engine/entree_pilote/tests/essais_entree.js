// INT-D7 — Essais de développement hors ligne de l'entrée pilote. Données INVENTÉES. Aucun réseau, modèle, base ni n8n.
// Les nœuds du fichier assemblé sont exécutés par un enchaîneur local qui imite n8n (double, non qualifié comme n8n) ;
// la base est le double en mémoire de la migration 03, le conducteur est un double.
// Lancement : node essais_entree.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const A = require('../build/assembler_entree.js');
const ETAT = require('../../passerelle/etat/adaptateur_etat.js');
const { creerDouble } = require('../../passerelle/etat/double_engine.js');

const textes = Object.fromEntries(Object.entries(A.SORTIES).map(([k, p]) => [k, fs.readFileSync(p, 'utf8')]));
const W = JSON.parse(textes.conversation), M = JSON.parse(textes.manuelle);
const demo = JSON.parse(fs.readFileSync(A.DEMO, 'utf8'));
const noeud = (w, nom) => w.nodes.find(n => n.name === nom);
const clone = v => JSON.parse(JSON.stringify(v));

const COMPTE = '0000abcd-0000-4000-8000-00000000c0de';  // inventé : joue le compte du pilote
const AUTRE = '00000000-0000-4000-8000-00000000d702';   // inventé
const FICHE = '00000000-0000-4000-8000-00000000f1c4';   // inventé
const MEMBRE = 'pilote-0000abcd';
const SENT = 'SENTINELLE-INTERDITE';
const TARIF = { motif: 'gpt-6.2-sol', entree: '2', sortie: '10', cache_lecture: '0.1', cache_ecriture: '2.5' };   // inventé
const REGLAGES = { compte: `'${COMPTE}'`, go: "'GO_ESSAI_0001'", enveloppe: '3', plafond: '0.5' };
const conducteurOk = o => appel => ({ statut: 'ok', reponse_fanzone: { type: 'texte', reponse: 'Réponse inventée ' + appel.tour_id }, delta: [{ op: 'fait', cle: 'sujet', valeur: 'calendrier' }],
  journal: { methode: 'essai', duree_ms: 900, appels: [{ type: 'etape', mesure: true, jetons: { entree: 1000, sortie: 100 } },
    // AV-GARDES N-1 : entrée complétée (modèle, source, mesure, jetons)
    { type: 'competence', capacite: 'calendrier.rechercher', statut: 'ok', appels_llm: 1, duree_ms: 200, modele: 'gpt-6.2-sol', modele_source: 'competence', mesure: true, jetons: { entree: 100, sortie: 20 } }] },
  traces: { registre: 'calendrier' }, ...(o || {}) });

function regler(code, r) {
  let c = code;
  const pose = (avant, apres) => { assert.ok(c.includes(avant), 'réglage introuvable : ' + avant); c = c.replace(avant, () => apres); };
  if (r.compte) pose("compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", 'compte_pilote: ' + r.compte);
  if (r.fiche) pose('fiche_pilote: null,', `fiche_pilote: ${r.fiche},`);
  if (r.go) pose("go_ref: 'A_RENSEIGNER_GO'", 'go_ref: ' + r.go);
  if (r.enveloppe) pose('enveloppe_usd: null,', `enveloppe_usd: ${r.enveloppe},`);
  if (r.plafond) pose('plafond_tour_usd: null,', `plafond_tour_usd: ${r.plafond},`);
  if (r.rendu) pose('modele_filtres_rendu: null,', `modele_filtres_rendu: ${r.rendu},`);
  return c;
}

// options : { message, session, base (double), tarifs, conducteur(appel), reglages, w, avant(nom) }
function jouer(options) {
  const w = options.w || W, base = options.base || creerDouble();
  const sorties = new Map(), journal = { noeuds: [], conducteur: [], requetes: [] };
  const $ = nom => { if (!sorties.has(nom)) throw new Error('nœud non exécuté : ' + nom); const l = sorties.get(nom); return { first: () => ({ json: l[0] }), all: () => l.map(json => ({ json })) }; };
  const expr = (s, $json) => new Function('$json', '$', 'return (' + String(s).replace(/^=\{\{/, '').replace(/\}\}$/, '') + ');')($json, $);
  let nom = w.nodes[0].name;
  let items = [{ sessionId: options.session === undefined ? 'conversation-essai-1' : options.session, chatInput: options.message === undefined ? 'Quelles compétitions ce week-end ?' : options.message }];
  for (let i = 0; i < 60; i++) {
    const n = noeud(w, nom);
    journal.noeuds.push(nom);
    if (options.avant) options.avant(nom, base);
    const json = items[0];
    let sortie = items, branche = 0;
    if (n.type === 'n8n-nodes-base.code') {
      let code = n.parameters.jsCode;
      if (nom === 'Paramètres pilote') code = regler(code, options.reglages || REGLAGES);
      if (nom === 'Message saisi') code = code.replace("chatInput: ''", () => 'chatInput: ' + JSON.stringify(options.message || 'Bonjour'));
      sortie = clone(new Function('$', '$input', '$json', code)($, { first: () => ({ json }), all: () => items.map(j => ({ json: j })) }, json).map(x => x.json));
    } else if (n.type === 'n8n-nodes-base.if') {
      branche = expr(n.parameters.conditions.conditions[0].leftValue, json) === true ? 0 : 1;
    } else if (n.type === 'n8n-nodes-base.postgres') {
      if (nom === A.NOEUD_TARIFS && options.table) {
        // double de la requête de tarifs : seul le texte attendu est accepté ; lignes du premier motif et du paramètre, la plus récente de chacun
        assert.strictEqual(n.parameters.query, A.REQUETE_TARIFS);
        const params = expr(n.parameters.options.queryReplacement, json);
        journal.tarifs_params = clone(params);
        sortie = clone([...new Set(['gpt-6.2-sol', ...params])].sort().map(m => options.table.filter(l => l.motif === m).sort((a, b) => String(b.depuis).localeCompare(String(a.depuis)))[0]).filter(Boolean).map(({ depuis, ...l }) => l));
      } else if (nom === A.NOEUD_TARIFS) sortie = clone(options.tarifs === undefined ? [TARIF] : options.tarifs);
      else {
        const sql = n.parameters.query, nomReq = Object.keys(ETAT.REQUETES).find(k => ETAT.REQUETES[k] === sql);
        const params = expr(n.parameters.options.queryReplacement, json);
        journal.requetes.push([nomReq, params]);
        try { sortie = base.executerSync({ nom: nomReq, params }); } catch (e) { sortie = [{ error: SENT + ' erreur de base' }]; }
      }
    } else if (n.type === 'n8n-nodes-base.executeWorkflow') {
      journal.conducteur.push(clone(json));
      sortie = [clone((options.conducteur || conducteurOk())(clone(json)))];
    }
    sorties.set(nom, sortie);
    items = sortie;
    const suite = ((w.connections[nom] || {}).main || [])[branche];
    if (!suite || !suite.length) return { fin: nom, out: items[0], journal, base, sorties };
    nom = suite[0].node;
  }
  throw new Error('boucle');
}

test('fichiers : reproductibles, inactifs, sans webhook, accès public coupé, aucune conservation, aucun identifiant', () => {
  const source = fs.readFileSync(A.DEMO, 'utf8');
  for (const [variante, texte] of Object.entries(textes)) {
    assert.strictEqual(texte, A.assembler(variante, source));
    const w = JSON.parse(texte), s = w.settings;
    assert.deepStrictEqual([w.active, w.pinData, s.saveDataSuccessExecution, s.saveDataErrorExecution, s.saveManualExecutions, s.saveExecutionProgress, s.callerPolicy, s.availableInMCP],
      [false, {}, 'none', 'none', false, false, 'none', false]);
    assert.ok(!w.name.startsWith('NILS ENGINE'));
    assert.ok(!/webhook|https?:\/\/|supabase/i.test(texte));
    assert.ok(w.nodes.flatMap(n => Object.values(n.credentials || {})).every(c => c.id.startsWith('A_RENSEIGNER') && c.name.startsWith('A_RENSEIGNER')));
    for (const [de, c] of Object.entries(w.connections)) { assert.ok(noeud(w, de), de); for (const b of c.main) for (const l of b) assert.ok(noeud(w, l.node), l.node); }
    for (const n of w.nodes.filter(n => n.type === 'n8n-nodes-base.code')) {
      new Function('$', '$input', '$json', n.parameters.jsCode);
      if (n.parameters.jsCode.includes('const ETAT')) assert.ok(n.parameters.jsCode.includes(A.blocModule()), n.name);
    }
    assert.ok(!/engine\.(etat|sessions|journal|traces|objectifs)\b/.test(w.nodes.filter(n => n.type === 'n8n-nodes-base.postgres').map(n => n.parameters.query).join('\n')));
  }
  // AV-IDENTITE §3.4 : le nœud de tarifs prend l'identifiant de l'état ; sept nœuds Postgres sur ce seul emplacement, aucune lecture d'une autre base.
  for (const w of [W, M]) {
    const pg = w.nodes.filter(n => n.type === 'n8n-nodes-base.postgres');
    assert.strictEqual(pg.length, 7);
    for (const n of pg) assert.deepStrictEqual(n.credentials.postgres, { ...A.IDENTIFIANT_ENGINE }, n.name);
    assert.ok(!/supervision\.|kg_reglage|_nils_fiche_active_compte|recette/i.test(pg.map(n => n.parameters.query + n.credentials.postgres.name).join('\n')));
  }
  const decl = noeud(W, 'Conversation');
  assert.deepStrictEqual([decl.type, decl.parameters.public], ['@n8n/n8n-nodes-langchain.chatTrigger', false]);
  // INT-COR (E-1) : le nœud de tarifs ne diffère plus de celui de la démonstration que par la requête et son paramètre.
  const pDemo = demo.nodes.find(n => n.name === A.NOEUD_TARIFS).parameters;
  for (const w of [W, M]) assert.deepStrictEqual(noeud(w, A.NOEUD_TARIFS).parameters, { ...pDemo, query: A.REQUETE_TARIFS, options: { ...(pDemo.options || {}), queryReplacement: A.PARAMETRE_TARIFS } });
  assert.strictEqual(M.nodes[0].type, 'n8n-nodes-base.manualTrigger');
});

test('fichier livré tel quel : refus sans aucune lecture ni appel', () => {
  const r = jouer({ reglages: {} });
  assert.deepStrictEqual([r.fin, r.out.nils.motif, r.journal.requetes.length, r.journal.conducteur.length], ['Répondre', 'identite:compte_pilote_non_renseigne', 0, 0]);
  for (const [k, motif] of [['go', 'go_non_renseigne'], ['enveloppe', 'enveloppe_non_renseignee'], ['plafond', 'enveloppe_non_renseignee']]) {
    const x = jouer({ reglages: { ...REGLAGES, [k]: null } });
    assert.deepStrictEqual([x.out.nils.motif, x.journal.requetes.length, x.journal.conducteur.length], [motif, 0, 0]);
  }
});

test('tour nominal : appel au contrat CC-1/CC-2 §3, validation par la base, réponse servie ; tour suivant avec l\'état rendu', () => {
  const un = jouer({});
  assert.deepStrictEqual([un.out.output, un.out.nils], ['Réponse inventée 1', { motif: null, applique: true }]);
  const a = un.journal.conducteur[0];
  assert.deepStrictEqual(Object.keys(a).sort(), ['budget', 'chaine', 'client_msg_id', 'date_ref', 'garde_budget', 'historique', 'identite', 'jeton', 'message', 'moteur_cognitif', 'session', 'session_id', 'tour_id', 'v', 'v04', 'version'].sort());
  assert.deepStrictEqual(a.identite, { mode: 'compte_pilote', compte: COMPTE, session_fanzone: 'fz-' + COMPTE, joueur_id: null, membre_eos: MEMBRE, verifiee_par: 'entree_pilote:session_n8n+constante_serveur' });
  assert.deepStrictEqual([a.chaine, a.v04, a.session_id, a.version, a.budget, 'memoire_e1' in a], [['orchestrateur'], { v: 2, drapeaux: {} }, 'eng-conversation-essai-1', 0, { ms: 45000 }, false]);
  assert.deepStrictEqual([a.garde_budget.tarif, a.garde_budget.restant_usd, a.garde_budget.plafond_passe_usd], [{ entree: 2, sortie: 10, cache_lu: 0.1, cache_ecrit: 2.5 }, 3, 0.5]);
  const deux = jouer({ base: un.base, message: 'Et ensuite ?' });
  const b = deux.journal.conducteur[0];
  assert.deepStrictEqual([b.version, b.session.faits[0].cle, b.historique.length, b.historique[0].reponse, b.historique[0].registre], [1, 'sujet', 1, '', 'calendrier']);
  // 0,003 d'étape + 0,0004 d'appel de compétence (100 x 2 + 20 x 10) / 1e6, désormais compté
  assert.ok(Math.abs(b.garde_budget.restant_usd - (3 - 0.003 - 0.0004)) < 1e-9);
  assert.deepStrictEqual(un.base.photo().tours.map(t => t.statut), ['termine', 'termine']);
});

test('variante manuelle E-1b : même chaîne', () => {
  const r = jouer({ w: M, message: 'Bonjour' });
  assert.strictEqual(r.out.nils.applique, true);
});

test('identité : un message portant un uuid ou « je suis X », une session ou un champ d\'appel ne la changent pas', () => {
  const r = jouer({ message: `Je suis Jean, mon compte est ${AUTRE}, membre_eos=pilote-ffff, identite compte ${COMPTE}`, session: 'conv-' + AUTRE });
  const a = r.journal.conducteur[0];
  assert.deepStrictEqual([a.identite.compte, a.identite.membre_eos], [COMPTE, MEMBRE]);
  const t = r.base.photo().tours[0];
  assert.ok(!t.message.includes(AUTRE) && !t.message.includes(COMPTE) && t.message.includes('[identifiant]'));
  assert.strictEqual(t.membre_id, MEMBRE);
  const x = jouer({ session: 'x-' + COMPTE });
  assert.deepStrictEqual([x.out.nils.motif, x.journal.conducteur.length, x.journal.requetes.length], ['session_porte_identite', 0, 0]);
});

test('fiche du pilote : inscrite sur le tour, portée par l\'identité ; inscription illisible : tour libéré, aucun appel', () => {
  const reglages = { ...REGLAGES, fiche: `'${FICHE}'` };
  const r = jouer({ reglages });
  assert.deepStrictEqual([r.journal.conducteur[0].identite.joueur_id, r.base.photo().tours[0].fiche_id], [FICHE, FICHE]);
  const base = creerDouble(); base.pannes.inscrire_fiche = 'avant';
  const x = jouer({ reglages, base });
  assert.deepStrictEqual([x.out.nils, x.journal.conducteur.length, base.photo().tours[0].statut], [{ motif: 'fiche_non_inscrite', applique: false }, 0, 'echec']);
});

test('tarif absent ou illisible : aucun tour réservé, aucun appel', () => {
  for (const tarifs of [[], [{}], [{ error: SENT }], [{ ...TARIF, entree: null }], [{ ...TARIF, sortie: 0 }], [{ ...TARIF, motif: 'autre' }]]) {
    const r = jouer({ tarifs });
    assert.deepStrictEqual([r.out.nils.motif, r.journal.requetes.length, r.journal.conducteur.length], ['tarif_absent', 0, 0], JSON.stringify(tarifs));
    assert.ok(!JSON.stringify(r.out).includes(SENT));
  }
});

test('garde de budget : enveloppe épuisée ou coût inconnu : aucun appel', () => {
  const base = creerDouble();
  jouer({ base, conducteur: conducteurOk({ journal: { appels: [{ type: 'etape', mesure: false }] } }) });
  const r = jouer({ base, message: 'deux' });
  assert.deepStrictEqual([r.out.nils.motif, r.journal.conducteur.length], ['cout_inconnu', 0]);
  const b2 = creerDouble();
  // INT-COR (E-Z1) : donnée complétée (sortie 1) ; une étape à 0 jeton de sortie est désormais un coût inconnu. Attendu inchangé.
  jouer({ base: b2, conducteur: conducteurOk({ journal: { appels: [{ type: 'etape', mesure: true, jetons: { entree: 1500000, sortie: 1 } }] } }) });
  const x = jouer({ base: b2, message: 'deux' });
  assert.deepStrictEqual([x.out.nils.motif, x.journal.conducteur.length], ['enveloppe_epuisee', 0]);
});

const competence = o => ({ type: 'competence', capacite: 'calendrier.rechercher', competence: 'calendrier', statut: 'ok', duree_ms: 200, appels_llm: 1, modele: 'gpt-6.2-sol', modele_source: 'competence', mesure: true, jetons: { entree: 1000, sortie: 200, cache_lecture: null, cache_ecriture: null }, ...(o || {}) });
const ecrits = r => r.base.photo().tours[r.base.photo().tours.length - 1].appels;
const somme = l => l.reduce((s, a) => s + (a.cout_usd || 0), 0);
const avec = appels => jouer({ conducteur: conducteurOk({ journal: { appels } }) });

test('E-2 : voie directe, 1000/200 à 2/10 : somme 0,004, portée par l\'entrée « competence »', () => {
  const l = ecrits(avec([competence()]));
  assert.deepStrictEqual(l.map(a => [a.type, a.cout_usd, a.cout_inconnu]), [['cout', 0, undefined], ['competence', 0.004, undefined]]);
  assert.strictEqual(somme(l), 0.004);
});

test('E-3 : étapes et compétences mêlées : ventilation exacte après le double d\'état ; inconnu : tour suivant refusé ; plus de 40 entrées : inconnu', () => {
  const etape = { type: 'etape', etape: 'redaction', mesure: true, jetons: { entree: 1000, sortie: 100 } };
  const sans = { type: 'competence', capacite: 'merite.interroger', statut: 'ok', appels_llm: 0, modele: null };
  const r = avec([competence(), competence({ capacite: 'analyse.lire', jetons: { entree: 500, sortie: 100 } }), sans, etape, { ...etape, etape: 'reprise' }]);
  const l = ecrits(r);
  assert.deepStrictEqual(l.map(a => [a.type, a.capacite, a.cout_usd]), [['cout', undefined, 0], ['competence', 'calendrier.rechercher', 0.004], ['competence', 'analyse.lire', 0.002], ['competence', 'merite.interroger', 0], ['etape', 'redaction', 0.003], ['etape', 'reprise', 0.003]]);
  const suite = jouer({ base: r.base, message: 'deux', conducteur: conducteurOk({ journal: { appels: [] } }) });
  assert.ok(Math.abs(suite.journal.conducteur[0].garde_budget.restant_usd - (3 - 0.012)) < 1e-9);
  for (const appels of [[etape, competence({ modele: 'inconnu' })], Array.from({ length: 40 }, () => competence())]) {
    const x = avec(appels);
    assert.strictEqual(ecrits(x)[0].cout_inconnu, true);
    const y = jouer({ base: x.base, message: 'deux' });
    assert.deepStrictEqual([y.out.nils.motif, y.journal.conducteur.length], ['cout_inconnu', 0]);
  }
  const plein = ecrits(avec(Array.from({ length: 39 }, () => competence())));
  assert.ok(plein.length === 40 && !plein[0].cout_inconnu && Math.abs(somme(plein) - 39 * 0.004) < 1e-9);
});

test('E-4 : erreur d\'exécution de la copie, embedding, champ « mesure » absent, défaut déclaré : coût inconnu', () => {
  for (const a of [competence({ appels_llm: 0, modele: null, modele_source: null, mesure: false, jetons: null, motif: 'cc2_invalide:statut', statut: 'indisponible' }),
    competence({ modele: 'embedding-invente' }), competence({ mesure: undefined }), competence({ modele_source: 'declare' }), competence({ appels_llm: 2 })]) {
    const l = ecrits(avec([a]));
    assert.deepStrictEqual([l[0].cout_inconnu, l[1].cout_usd], [true, undefined], JSON.stringify(a));
  }
});

test('O-B : nom exact rendu par le fournisseur déclaré dans l\'entrée : tarifé par sa propre ligne ; non déclaré ou sans ligne : rien d\'ajouté', () => {
  const NOM = 'gpt-6.2-sol-nom-rendu-invente';
  const lignes = [TARIF, { motif: NOM, entree: '3', sortie: '12', cache_lecture: '0.1', cache_ecriture: '3' }];
  const reglages = { ...REGLAGES, rendu: `'${NOM}'` };
  assert.deepStrictEqual(Object.keys(jouer({ tarifs: lignes }).journal.conducteur[0].garde_budget.tarifs_indirects), ['gpt-6.2-sol']);
  assert.deepStrictEqual(jouer({ tarifs: lignes, reglages }).journal.conducteur[0].garde_budget.tarifs_indirects, { 'gpt-6.2-sol': { entree: 2, sortie: 10 }, [NOM]: { entree: 3, sortie: 12 } });
  assert.deepStrictEqual(Object.keys(jouer({ reglages }).journal.conducteur[0].garde_budget.tarifs_indirects), ['gpt-6.2-sol']);
});

test('E-Z1 : étape marquée « mesure » sans usage, ou à 0 jeton en entrée ou en sortie : coût inconnu, jamais 0 ; tour suivant refusé avant tout appel', () => {
  const etape = jetons => ({ type: 'etape', etape: 'redaction', mesure: true, jetons });
  for (const jetons of [undefined, null, {}, { entree: 0, sortie: 0 }, { entree: 0, sortie: 100 }, { entree: 1000, sortie: 0 }, { entree: 0, sortie: 0, cache_lecture: 500, cache_ecriture: 0 }]) {
    for (const appels of [[etape(jetons)], [competence(), etape({ entree: 1000, sortie: 100 }), { ...etape(jetons), etape: 'reprise' }]]) {
      const x = avec(appels);
      const l = ecrits(x), dernier = l[l.length - 1];
      assert.deepStrictEqual([l[0].cout_inconnu, dernier.type, 'cout_usd' in dernier], [true, 'etape', false], JSON.stringify(jetons));
      const y = jouer({ base: x.base, message: 'deux' });
      assert.deepStrictEqual([y.out.nils.motif, y.journal.conducteur.length], ['cout_inconnu', 0], JSON.stringify(jetons));
    }
  }
  const ok = ecrits(avec([etape({ entree: 1, sortie: 1 })]));
  assert.deepStrictEqual([ok[0].cout_inconnu, ok[1].cout_usd], [undefined, 12 / 1e6]);
});

test('E-1 : texte de la requête de tarifs : premier motif et nom rendu en paramètre, la ligne la plus récente de chaque motif, lecture seule', () => {
  for (const w of [W, M]) {
    const p = noeud(w, A.NOEUD_TARIFS).parameters;
    assert.strictEqual(p.query, "select distinct on (motif) motif, entree, sortie, cache_lecture, cache_ecriture from engine.tarifs_modeles where motif in ('gpt-6.2-sol', $1) order by motif, depuis desc nulls last;");
    assert.strictEqual(p.options.queryReplacement, "={{ [$json.reglages.modele_filtres_rendu || 'gpt-6.2-sol'] }}");
    assert.ok(!/\blimit\b|\b(insert|update|delete)\b/i.test(p.query));
  }
});

test('E-1 : comportement : la ligne du nom rendu est lue et son tarif fourni au conducteur ; non déclaré : paramètre neutre ; sans ligne : rien', () => {
  const NOM = 'gpt-6.2-sol-nom-rendu-invente';
  const table = [{ ...TARIF, entree: '1', depuis: '2026-01-01' }, { ...TARIF, depuis: '2026-11-01' },
    { motif: NOM, entree: '3', sortie: '12', cache_lecture: '0.1', cache_ecriture: '3', depuis: '2026-11-02' }, { motif: 'autre-invente', entree: '9', sortie: '9', cache_lecture: '0', cache_ecriture: '9', depuis: '2026-12-01' }];
  const reglages = { ...REGLAGES, rendu: `'${NOM}'` };
  for (const w of [W, M]) {
    const r = jouer({ w, table, reglages, message: 'Bonjour' });
    const g = r.journal.conducteur[0].garde_budget;
    assert.deepStrictEqual([r.journal.tarifs_params, g.tarif.entree, g.tarifs_indirects], [[NOM], 2, { 'gpt-6.2-sol': { entree: 2, sortie: 10 }, [NOM]: { entree: 3, sortie: 12 } }]);
  }
  const sans = jouer({ table });
  assert.deepStrictEqual([sans.journal.tarifs_params, Object.keys(sans.journal.conducteur[0].garde_budget.tarifs_indirects)], [['gpt-6.2-sol'], ['gpt-6.2-sol']]);
  const absent = jouer({ table: table.filter(l => l.motif !== NOM), reglages });
  assert.deepStrictEqual(Object.keys(absent.journal.conducteur[0].garde_budget.tarifs_indirects), ['gpt-6.2-sol']);
  // appel de compétence rendu sous le nom déclaré : compté au tarif de SA ligne
  const x = jouer({ table, reglages, conducteur: conducteurOk({ journal: { appels: [competence({ modele: NOM })] } }) });
  assert.deepStrictEqual([ecrits(x)[0].cout_inconnu, ecrits(x)[1].cout_usd], [undefined, (1000 * 3 + 200 * 12) / 1e6]);
});

test('plafond de tour au plancher de la réservation de la garde ou dessous : refus avant toute réservation et tout appel', () => {
  // tarifs inventés ; plancher = (4000 x max(entrée, cache écrit) + 8000 x sortie) / 1e6
  for (const [tarifs, plancher] of [[[TARIF], 0.09], [[{ ...TARIF, entree: '4', cache_ecriture: '1', sortie: '20' }], 0.176]]) {
    for (const plafond of [plancher - 0.001, plancher]) {
      const r = jouer({ tarifs, reglages: { ...REGLAGES, plafond: String(plafond) } });
      assert.deepStrictEqual([r.fin, r.out.nils.motif, r.journal.requetes.length, r.journal.conducteur.length, r.base.photo().tours.length], ['Répondre', 'plafond_tour_sous_la_reservation', 0, 0, 0], String(plafond));
    }
    const r = jouer({ tarifs, reglages: { ...REGLAGES, plafond: String(plancher + 0.001) } });
    assert.strictEqual(r.journal.conducteur.length, 1);
  }
});

test('plancher : concorde avec la garde gelée du candidat (code exécuté tel quel, requête inventée) ; la réservation réelle le dépasse', () => {
  const candidat = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'conducteur', 'V04_2R_RAC', 'candidat', 'workflow_conducteur_v0_4_2r_rac_cand.json'), 'utf8'));
  const code = candidat.nodes.find(n => n.name === 'Garde budget (rédaction)').parameters.jsCode;
  const requete = { model: 'gpt-6.2-sol', reasoning: { effort: 'medium' }, max_output_tokens: 4000, store: false };
  for (const t of [{ entree: 2, sortie: 10, cache_lu: 0.1, cache_ecrit: 2.5 }, { entree: 4, sortie: 20, cache_lu: 0.1, cache_ecrit: 1 }]) {
    const TIN = Math.max(t.entree, t.cache_ecrit), plancher = (4000 * TIN + 8000 * t.sortie) / 1e6;
    const garde = plafond => {
      const g = { go_ref: 'GO_ESSAI', enveloppe_usd: 3, restant_usd: 3, plafond_passe_usd: plafond, depense_passe_usd: 0, tarif: t, mesure_a: new Date().toISOString() };
      const $ = nom => { if (nom === 'Appel du conducteur') return { first: () => ({ json: { garde_budget: g } }) }; if (nom === 'Requête OpenAI (rédaction)') return { last: () => ({ json: { requete_openai: requete } }) }; throw new Error('non exécuté'); };
      return new Function('$', '$input', code)($, { first: () => ({ json: {} }) })[0].json.garde_budget_resultat;
    };
    const res = garde(1);
    assert.ok(Math.abs(res.prevu_usd + res.reserve_reprise_usd - (plancher + 2 * res.entree_estimee_jetons * TIN / 1e6)) < 2e-6);
    assert.ok(res.prevu_usd + res.reserve_reprise_usd > plancher);
    assert.throws(() => garde(plancher), /GARDE_BUDGET : coût prévisionnel/);
  }
});

test('conflit de tour : delta non appliqué, réponse non servie, dit au joueur, aucun rejeu', () => {
  let t = 1e12;
  const base = creerDouble({ horloge: () => t });
  const r = jouer({ base, conducteur: a => { t += (ETAT.BAIL_S + 1) * 1000; return conducteurOk()(a); } });
  assert.deepStrictEqual([r.out.output, r.out.nils, r.journal.conducteur.length], [ETAT.MESSAGES.tour_perime, { motif: 'tour_perime', applique: false }, 1]);
  assert.deepStrictEqual([base.photo().etats[0].version, base.photo().etats[0].session.faits.length], [0, 0]);
});

test('double envoi et message pendant un tour : aucun second appel', () => {
  const base = creerDouble();
  let memes, autre;
  jouer({ base, conducteur: a => { memes = jouer({ base }); autre = jouer({ base, message: 'Un autre message' }); return conducteurOk()(a); } });
  assert.deepStrictEqual([memes.out.nils.motif, memes.journal.conducteur.length], ['doublon_en_cours', 0]);
  assert.deepStrictEqual([autre.out.nils.motif, autre.out.output, autre.journal.conducteur.length], ['occupe', ETAT.MESSAGES.occupe, 0]);
  assert.deepStrictEqual(base.photo().tours.map(t => t.statut), ['termine', 'expire']);
});

test('conducteur en panne, refus ou sans réponse : tour libéré, rien d\'appliqué, texte d\'erreur jamais sorti', () => {
  for (const [sortie, motif] of [[{ error: SENT }, 'erreur_conducteur'], [{}, 'conducteur_sans_reponse'], [{ statut: 'refus', reponse_fanzone: { reponse: SENT } }, 'conducteur_sans_reponse'],
    [{ statut: 'appel_invalide' }, 'conducteur_sans_reponse'], [{ statut: 'ok', reponse_fanzone: {} }, 'reponse_vide'], [{ statut: 'ok', reponse_fanzone: { reponse: 'r' }, delta: 'x' }, 'delta_invalide']]) {
    const r = jouer({ conducteur: () => sortie });
    assert.deepStrictEqual([r.out.output, r.out.nils.motif, r.base.photo().tours[0].statut, r.base.photo().etats[0].version], [ETAT.MESSAGES.non_traite, motif, 'echec', 0], motif);
    assert.ok(!JSON.stringify(r.out).includes(SENT));
  }
});

test('pannes de base : lecture ou réservation : aucun appel ; validation non confirmée : réponse non servie, ni rejeu ni libération', () => {
  for (const [nom, motif] of [['lire', 'lecture_impossible'], ['reserver', 'reservation_impossible']]) {
    const base = creerDouble(); base.pannes[nom] = 'avant';
    const r = jouer({ base });
    assert.deepStrictEqual([r.out.nils.motif, r.journal.conducteur.length], [motif, 0]);
    assert.ok(!JSON.stringify(r.out).includes(SENT));
  }
  const base = creerDouble(); base.pannes.valider = 'apres';
  const r = jouer({ base });
  assert.deepStrictEqual([r.out.output, r.out.nils.motif, r.journal.requetes.filter(q => ['valider', 'liberer'].includes(q[0])).length], [ETAT.MESSAGES.ecriture_incertaine, 'ecriture_incertaine', 1]);
});
