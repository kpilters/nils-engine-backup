// INT-D8 — Essais de développement hors ligne de la copie adaptée. Données INVENTÉES (fixture: true). Aucun réseau, modèle, base ni n8n.
// Les nœuds de code du fichier assemblé sont exécutés par un enchaîneur local qui imite n8n (double, non qualifié comme n8n).
// La Passerelle est jouée par le banc INT-V11 (copies des nœuds « Contrôler » et « Sortie » de notre v1.1) devant une base inventée.
// Usage : node essais_enveloppe.js "<export déposé de la compétence DATA>"
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const A = require('../build/assembler_enveloppe.js');
const PASS = require('../../../passerelle/banc/banc_v11.js');

const export_ = process.argv[2] || process.env.INT_D8_SOURCE;
if (!export_) throw new Error('chemin de l export requis');
const texteOrigine = fs.readFileSync(export_, 'utf8');
const origine = JSON.parse(texteOrigine);
const texteCandidat = fs.readFileSync(A.SORTIE, 'utf8');
const W = JSON.parse(texteCandidat);
const noeud = (w, nom) => w.nodes.find(n => n.name === nom);
const clone = v => JSON.parse(JSON.stringify(v));

const COMPTE = '00000000-0000-4000-8000-00000000d801';   // inventé
const AUTRE = '00000000-0000-4000-8000-00000000d802';    // inventé
const JOUEUR = '00000000-0000-4000-8000-00000000d803';   // inventé
const SENT = 'SENTINELLE-INTERDITE';

const appel = o => ({ v: 1, capacite: 'data.analyse_carte', requete_id: 'essai-1', sujet_id: 1, session_id: 'fz-' + COMPTE, chaine: ['banc'],
  joueur: { joueur_id: JOUEUR, fanzone_uuid: COMPTE }, parametres: {}, ...(o || {}) });
const carte = o => ({ statut: 'ok', fiabilite: 'moyenne', date_resolue: true,
  meta: { date_analysee: '2026-11-15', perimetre: 'carte', joueur_id: JOUEUR, index_du_jour: { valeur: 14.2, fmt: '14,2' } },
  index_joue_whs: { statut: 'estime', valeur: 16.4, ecart_index: 2.2, fmt: { index: '14,2', valeur: '16,4', ecart_index: '+2,2' } },
  niveau_observe_par: { statut: 'ok', affichable_au_joueur: true, fmt: { niveau: '17,1', fourchette: '15 à 19' } },
  qualite_donnees: { trous_releves: 1, nb_habitudes: 8, nb_habitudes_index_joue_exact: 5 },
  tours: [{ tour_num: 1, date: '2026-11-15', nb_trous: 18, score_brut: 91, score_ajuste: 90, vs_par: 19, parcours: { par: 72, nb_par3: 4, nb_par4: 10, nb_par5: 4, slope: 128, cr: 71.34 },
    trous: { joues: 18, releves: 1, manquants: 0, numeros_releves: [7] }, index_joue_whs: { valeur: 16.4, fmt: '16,4' } }],
  cles: { K1: { statut: 'triggered' }, K2: { statut: 'triggered', coherence: 'divergent', source_verdict: 'whs_estime', whs: { classe: 'dans_habitudes' }, par: { classe: 'au_dela' }, fmt: { ecart_total: '+3,5', habitude: '15,5' } },
    K3: { a_par3: { statut: 'not_triggered', fmt: { pars: '2' } }, b_par5: { statut: 'indisponible', raison: 'un seul tour' } }, K4: { statut: 'not_triggered', sans_double_autorise: false, fmt: { doubles: '2' } },
    K7: { statut: 'triggered', suggestions: [{ signal: 'par3', codes: ['K3'] }] } },
  limites: ['Limite inventée'], conclusions_interdites: ['Interdit inventé'], ...(o || {}) });

const REGLAGES = { compte_pilote: `'${COMPTE}'`, restitution: 'true', fixture: 'true' };
function regler(code, r) {
  let c = code;
  const pose = (avant, apres) => { assert.ok(c.includes(avant), 'réglage introuvable : ' + avant); c = c.replace(avant, () => apres); };
  if (r.compte_pilote) pose("compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", 'compte_pilote: ' + r.compte_pilote);
  if (r.restitution) pose('restitution_autorisee: false,', `restitution_autorisee: ${r.restitution},`);
  if (r.fixture) pose('fixture: false,', `fixture: ${r.fixture},`);
  return c;
}
const reussite = resultat => c => ({ r: { ok: true, fonction: c.fonction, mode: 'L', resultat } });
const echec = erreur => c => ({ r: { ok: false, fonction: c.fonction, erreur, message: `${SENT} ${COMPTE} ${JOUEUR}` } });

// Enchaîneur : suit les connexions du fichier. options : { entree, base(controle), brutPasserelle, reglages }
function jouer(options = {}) {
  const sorties = new Map(), journal = { passerelle: [], noeuds: [] };
  const $ = nom => { if (!sorties.has(nom)) throw new Error('nœud non exécuté : ' + nom); return { first: () => ({ json: sorties.get(nom) }) }; };
  const expr = (s, $json) => new Function('$json', '$', 'return (' + String(s).replace(/^=\{\{/, '').replace(/\}\}$/, '') + ');')($json, $);
  let nom = 'Appel de compétence', json = clone(options.entree || appel());
  for (let i = 0; i < 20; i++) {
    const n = noeud(W, nom);
    journal.noeuds.push(nom);
    let sortie = json, branche = 0;
    if (n.type === 'n8n-nodes-base.code') {
      const code = nom === 'Contrôle serveur' ? regler(n.parameters.jsCode, options.reglages || REGLAGES) : n.parameters.jsCode;
      sortie = clone(new Function('$', '$input', '$json', code)($, { first: () => ({ json }), all: () => [{ json }] }, json)[0].json);
    } else if (n.type === 'n8n-nodes-base.if') {
      branche = expr(n.parameters.conditions.conditions[0].leftValue, json) === true ? 0 : 1;
    } else if (n.type === 'n8n-nodes-base.executeWorkflow') {
      const entree = Object.fromEntries(Object.entries(n.parameters.workflowInputs.value).map(([k, v]) => [k, expr(v, json)]));
      journal.passerelle.push(clone(entree));
      if (options.brutPasserelle) sortie = clone(options.brutPasserelle);
      else {
        const s = PASS.executer(entree, options.base || reussite(carte())).sortie;
        sortie = { ...s, fixture: true };
      }
    } else assert.strictEqual(nom, 'Appel de compétence', 'type de nœud inattendu');
    sorties.set(nom, sortie);
    json = sortie;
    const suite = ((W.connections[nom] || {}).main || [])[branche];
    if (!suite || !suite.length) return { fin: nom, cc2: json, journal };
    nom = suite[0].node;
  }
  throw new Error('boucle');
}

// Nœud « Sortie (CC-2) » d'ORIGINE, exécuté sur le même retour inventé.
function sortieOrigine(r, date = '') {
  const ref = { "Lire l'appel (CC-1)": { valide: true, capacite: 'data.analyse_carte', parametres: { date }, chaine: [], t0: Date.now() },
    "Contrôler l'identité": { autorise: true, fonction: 'nils_analyse_carte', identite: { joueur_id: JOUEUR } } };
  // Même sérialisation JSON que celle de l'enchaîneur (les clés « undefined » disparaissent des deux côtés).
  return clone(new Function('$', '$input', noeud(origine, 'Sortie (CC-2)').parameters.jsCode)(n => ({ first: () => ({ json: ref[n] }) }), { all: () => [{ json: { r: clone(r) } }] })[0].json);
}
const sansSentinelle = cc2 => { const t = JSON.stringify(cc2); for (const s of [SENT, COMPTE, JOUEUR, AUTRE]) assert.ok(!t.includes(s), 'sentinelle présente : ' + s); };
const refusSansAppel = (o, motif, statut = 'refus') => {
  const x = jouer(o);
  assert.strictEqual(x.journal.passerelle.length, 0, 'aucun appel attendu');
  assert.strictEqual(x.cc2.statut, statut);
  assert.ok(x.cc2.manques.includes(motif), motif + ' absent de ' + x.cc2.manques);
  assert.strictEqual(x.cc2.resultat, null);
  sansSentinelle(x.cc2);
  return x;
};

test('fichier : reproductible, inactif, sans base, accès, URL ni identifiant d origine ; aucune conservation', () => {
  assert.strictEqual(A.assembler(texteOrigine), texteCandidat);
  assert.strictEqual(W.active, false);
  assert.deepStrictEqual(W.pinData, {});
  assert.ok(!('staticData' in W) && !('id' in W) && !('versionId' in W) && !('meta' in W));
  assert.ok(!/postgres|"credentials"|https?:\/\/|supabase/i.test(texteCandidat));
  for (const v of [origine.id, origine.versionId, origine.meta.instanceId, ...origine.nodes.flatMap(n => Object.values(n.credentials || {}).flatMap(c => [c.id, c.name]))]) assert.ok(!texteCandidat.includes(v));
  const s = W.settings;
  assert.deepStrictEqual([s.saveManualExecutions, s.saveDataSuccessExecution, s.saveDataErrorExecution, s.saveExecutionProgress, s.availableInMCP, s.callerPolicy, s.callerIds],
    [false, 'none', 'none', false, false, 'workflowsFromAList', 'A_RENSEIGNER_ID_APPELS']);
});

test('nœuds : liste attendue ; repris identiques (position de « Appel valide ? » exceptée) ; connexions fermées', () => {
  assert.deepStrictEqual(W.nodes.map(n => n.name).sort(), [...A.IDENTIQUES, ...A.MODIFIES, ...A.NOUVEAUX].sort());
  for (const nom of A.IDENTIQUES) {
    const a = noeud(origine, nom), b = noeud(W, nom);
    if (nom === 'Appel valide ?') assert.strictEqual(JSON.stringify({ ...b, position: a.position }), JSON.stringify(a));
    else assert.strictEqual(JSON.stringify(b), JSON.stringify(a));
  }
  const noms = new Set(W.nodes.map(n => n.name));
  for (const [k, v] of Object.entries(W.connections)) { assert.ok(noms.has(k)); for (const s of v.main.flat()) assert.ok(noms.has(s.node)); }
});

test('normalisation M2 : bloc d origine présent à l octet, une seule fois', () => {
  const bloc = A.blocM2(noeud(origine, 'Sortie (CC-2)').parameters.jsCode);
  const code = noeud(W, 'Sortie (CC-2)').parameters.jsCode;
  assert.strictEqual(code.split(bloc).length, 2);
  assert.ok(Buffer.from(code).includes(Buffer.from(bloc)));
});

test('nominal : entrée exacte, nils.m2.carte, résultat et chiffres citables identiques à l original', () => {
  for (const [r, date] of [[carte(), ''], [carte({ fiabilite: 'faible' }), '2026-11-15'], [carte({ statut: 'aucune_carte' }), '']]) {
    const x = jouer({ entree: appel({ parametres: date ? { date, message: SENT } : { date: '', message: SENT } }), base: reussite(r) });
    assert.deepStrictEqual(x.journal.passerelle, [{ base: 'fanzone', compte: COMPTE, fonction: 'analyse_carte', args: date ? { date } : {} }]);
    const o = sortieOrigine(r, date);
    assert.strictEqual(x.cc2.resultat.contrat.nom, 'nils.m2.carte');
    for (const k of ['statut', 'resultat', 'fiabilite', 'limites', 'manques', 'conclusions_autorisees', 'conclusions_interdites', 'suggestions', 'couverture']) assert.deepStrictEqual(x.cc2[k], o[k], k);
    assert.deepStrictEqual(x.cc2.resultat.chiffres_citables, o.resultat.chiffres_citables);
    if (r.statut === 'ok') assert.ok(x.cc2.resultat.chiffres_citables.length > 5);
    const s = x.cc2.sources[0];
    assert.deepStrictEqual([s.type, s.nom, s.base, s.lecture_seule, s.fixture, s.restitution_autorisee], ['passerelle', 'analyse_carte', 'fixture', true, true, true]);
    assert.deepStrictEqual([x.cc2.trace.ecritures, x.cc2.trace.appels_llm, x.cc2.trace.lecture_seule], [0, 0, true]);
    sansSentinelle(x.cc2);
  }
});

test('restitution : booléen false tel que livré ; hors banc, base de production nommée', () => {
  const x = jouer({ reglages: { compte_pilote: `'${COMPTE}'` }, brutPasserelle: { ok: true, base: 'fanzone', fonction: 'analyse_carte', mode: 'L', resultat: carte() } });
  assert.deepStrictEqual([x.cc2.sources[0].restitution_autorisee, x.cc2.sources[0].base, x.cc2.fixture], [false, 'fanzone_production', false]);
});

test('retour inventé en banc non déclaré : mélange refusé', () => {
  const x = jouer({ reglages: { compte_pilote: `'${COMPTE}'` } });
  assert.deepStrictEqual([x.cc2.statut, x.cc2.manques], ['refus', ['melange_fixture_reel']]);
});

test('tel que livré : compte non renseigné, refus sans appel', () => refusSansAppel({ reglages: {} }, 'identite:compte_pilote_non_renseigne'));

test('identité absente ou autre : refus sans appel', () => {
  refusSansAppel({ entree: appel({ session_id: undefined }) }, 'session_invalide');
  refusSansAppel({ entree: appel({ session_id: 'fz-' + AUTRE, joueur: { joueur_id: JOUEUR } }) }, 'identite:session_discordante');
  refusSansAppel({ entree: appel({ session_id: `fz-${COMPTE}__${JOUEUR}` }) }, 'identite:fiche_non_admise');
  refusSansAppel({ entree: appel({ joueur: { joueur_id: JOUEUR, fanzone_uuid: AUTRE } }) }, 'compte_incoherent');
  refusSansAppel({ entree: appel({ joueur: {} }) }, 'joueur_id_invalide');
});

test('date invalide ou paramètre ajouté : refus sans appel', () => {
  for (const [date, motif] of [['2026-02-30', 'date_invalide'], ['hier', 'date_invalide'], ['2999-01-01', 'date_hors_plage'], ['2017-12-31', 'date_hors_plage']]) refusSansAppel({ entree: appel({ parametres: { date } }) }, motif);
  refusSansAppel({ entree: appel({ parametres: { date: ['2026-11-15'] } }) }, 'parametre_invalide');
  refusSansAppel({ entree: appel({ parametres: { joueur_id: AUTRE } }) }, 'identite_fournie_refusee');
  refusSansAppel({ entree: appel({ parametres: { filtre: { p_membre: AUTRE } } }) }, 'identite_fournie_refusee');
  refusSansAppel({ entree: appel({ parametres: { saisons: [2026] } }) }, 'parametre_hors_liste');
  refusSansAppel({ entree: appel({ simulation: 'indisponible' }) }, 'simulation_non_admise');
});

test('quatre autres data.* : indisponible, capacite_non_raccordee, sans appel ; capacité inconnue : refus', () => {
  for (const capacite of ['data.dossier', 'data.ou_je_perds', 'data.repartition_scores', 'data.lecture_index']) refusSansAppel({ entree: appel({ capacite }) }, 'capacite_non_raccordee', 'indisponible');
  refusSansAppel({ entree: appel({ capacite: 'data.autre' }) }, 'capacite_inconnue');
});

test('statuts fermés : indisponible avant normalisation, jamais « aucune carte »', () => {
  for (const statut of ['aucune_fiche_liee', 'fonction_non_ouverte']) {
    const x = jouer({ base: reussite({ statut }) });
    assert.deepStrictEqual([x.cc2.statut, x.cc2.manques, x.cc2.resultat], ['indisponible', [statut], null]);
    assert.strictEqual(x.cc2.sources[0].restitution_autorisee, true);
    sansSentinelle(x.cc2);
  }
});

test('chaque retour d échec du tableau : statut CC-2, aucune sentinelle', () => {
  const cas = [['compte_non_autorise', 'refus'], ['identite_fournie_refusee', 'refus'], ['compte_invalide', 'refus'], ['membre_invalide', 'refus'],
    ['fonction_non_ouverte', 'indisponible'], ['base_inconnue', 'indisponible'], ['fonction_invalide', 'indisponible'], ['arguments_invalides', 'indisponible'], ['arguments_trop_longs', 'indisponible'],
    ['base_indisponible', 'indisponible'], ['57014', 'indisponible'], ['25006', 'indisponible'], [SENT, 'indisponible']];
  for (const [erreur, statut] of cas) {
    const x = jouer({ base: echec(erreur) });
    assert.deepStrictEqual([x.cc2.statut, x.cc2.resultat], [statut, null], erreur);
    sansSentinelle(x.cc2);
  }
  for (const base of [() => ({ error: `${SENT} ${JOUEUR}` }), () => ({ message: SENT }), () => ({ r: 'illisible' })]) {
    const x = jouer({ base });
    assert.strictEqual(x.cc2.statut, 'indisponible'); sansSentinelle(x.cc2);
  }
  for (const brutPasserelle of [{}, { error: SENT }]) { const x = jouer({ brutPasserelle }); assert.strictEqual(x.cc2.statut, 'indisponible'); sansSentinelle(x.cc2); }
});

test('retour sans données ou illisible : jamais ok', () => {
  for (const [r, statut] of [[null, 'indisponible'], ['', 'indisponible'], [[], 'indisponible'], ['texte', 'indisponible'], [{}, 'vide'], [carte({ tours: [{}] }), 'erreur']]) {
    const x = jouer({ base: reussite(r) });
    assert.strictEqual(x.cc2.statut, statut, JSON.stringify(r).slice(0, 40));
    sansSentinelle(x.cc2);
  }
});

test('erreur rendue par la fonction : code filtré, texte jamais recopié', () => {
  const x = jouer({ base: reussite({ statut: 'erreur', reason_code: `${SENT} ${JOUEUR}` }) });
  assert.deepStrictEqual([x.cc2.statut, x.cc2.manques], ['erreur', ['lecture_impossible']]);
  sansSentinelle(x.cc2);
});

test('membre rendu différent du compte envoyé : identité incohérente', () => {
  const x = jouer({ base: reussite(carte({ membre: AUTRE })) });
  assert.deepStrictEqual([x.cc2.statut, x.cc2.manques, x.cc2.resultat, x.cc2.sources], ['refus', ['identite:incoherente'], null, []]);
  sansSentinelle(x.cc2);
});
