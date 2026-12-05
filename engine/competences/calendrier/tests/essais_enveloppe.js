// INT-D5 — Essais de développement hors ligne de la copie adaptée. Données INVENTÉES (fixture: true). Aucun réseau, modèle, base ni n8n.
// Les nœuds de code du fichier assemblé sont exécutés par un enchaîneur local qui imite n8n (double, non qualifié comme n8n).
// La Passerelle est jouée par le banc INT-D2 (copies des nœuds « Contrôler » et « Sortie » de CORE) devant une base inventée.
// Usage : node essais_enveloppe.js "<export déposé de l'enveloppe Calendrier>"
// « --sans-export » (AV-IDENTITE) : l'export n'est pas ouvert ; la comparaison à l'export (structure, identifiants d'origine) n'est PAS exécutée.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const A = require('../build/assembler_enveloppe.js');
const PASS = require('../../../passerelle/banc/banc_v11.js');   // INT-V11 : notre Passerelle v1.1 (M10)

const source = process.argv[2] || process.env.INT_D5_SOURCE;
if (!source) throw new Error('chemin de l export requis (ou --sans-export)');
const SANS_EXPORT = source === '--sans-export';
const texteOrigine = SANS_EXPORT ? null : fs.readFileSync(source, 'utf8');
const origine = SANS_EXPORT ? null : JSON.parse(texteOrigine);
const texteCandidat = fs.readFileSync(A.SORTIE, 'utf8');
const W = JSON.parse(texteCandidat);
const noeud = (w, nom) => w.nodes.find(n => n.name === nom);

const COMPTE = '00000000-0000-4000-8000-00000000d501';   // inventé : joue le compte du pilote (constante serveur de la copie)
const AUTRE = '00000000-0000-4000-8000-00000000d502';    // inventé
const SENT = 'SENTINELLE-INTERDITE';
const clone = v => JSON.parse(JSON.stringify(v));

const appel = o => ({ v: 1, capacite: 'calendrier.rechercher', requete_id: 'essai-1', session_id: 'fz-' + COMPTE, chaine: ['banc'],
  parametres: { message: 'Quelles compétitions dans mon club ce week-end ?' }, contexte: { sujet_id: 1, historique_calendrier: [] }, ...(o || {}) });
const baseInventee = o => ({ statut: 'ok', membre: COMPTE, contexte: { club_connu: true, a_une_fiche: true, club: 'Golf Fictif' },
  club: { statut: 'ok', total: 1, golf: { nom: 'Golf Fictif', est_mon_club: true }, filtres: {}, competitions: [{ nom: 'Coupe inventee', golf: 'Golf Fictif', date_debut: '2026-12-12', date_fin: '2026-12-12' }] },
  federal: { statut: 'ok', total: 0, competitions: [] }, ...(o || {}) });
const modeleOutil = args => () => ({ model: 'modele-invente-1', output: [{ type: 'function_call', name: 'chercher_calendrier', arguments: JSON.stringify(args || { perimetre: 'club', intention: 'lister', periode: 'ce_week_end' }) }], usage: { input_tokens: 2000, output_tokens: 100 } });

const REGLAGES = { compte_pilote: `'${COMPTE}'`, modele: "'modele-invente'", tarif: '{ entree: 1, sortie: 2 }', restitution: 'true', fixture: 'true' };
function regler(code, r) {
  let c = code;
  const pose = (avant, apres) => { assert.ok(c.includes(avant), 'réglage introuvable : ' + avant); c = c.replace(avant, () => apres); };
  if (r.compte_pilote) pose("compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", 'compte_pilote: ' + r.compte_pilote);
  if (r.modele) pose("modele: 'gpt-6.2-sol'", 'modele: ' + r.modele);
  if (r.tarif) pose('tarif_usd_par_million: { entree: null, sortie: null }', 'tarif_usd_par_million: ' + r.tarif);
  if (r.restitution) pose('restitution_autorisee: true,', `restitution_autorisee: ${r.restitution},`);
  if (r.fixture) pose('fixture: false,', `fixture: ${r.fixture},`);
  if (r.porte) pose('identite_imposee_porte: false,', `identite_imposee_porte: ${r.porte},`);
  return c;
}

// Enchaîneur : suit les connexions du fichier. options : { entree, modele(requete), base(controle), brutPasserelle, reglages }
function jouer(options) {
  const sorties = new Map(), journal = { modele: [], passerelle: [], noeuds: [] };
  const $ = nom => { if (!sorties.has(nom)) throw new Error('nœud non exécuté : ' + nom); return { first: () => ({ json: sorties.get(nom) }) }; };
  const expr = (s, $json) => new Function('$json', '$', 'return (' + String(s).replace(/^=\{\{/, '').replace(/\}\}$/, '') + ');')($json, $);
  let nom = 'Appel de compétence', json = clone(options.entree);
  for (let i = 0; i < 40; i++) {
    const n = noeud(W, nom);
    journal.noeuds.push(nom);
    let sortie = json, branche = 0;
    if (n.type === 'n8n-nodes-base.code') {
      const code = nom === 'Contrôle serveur' ? regler(n.parameters.jsCode, options.reglages || REGLAGES) : n.parameters.jsCode;
      const r = new Function('$', '$input', '$json', code)($, { first: () => ({ json }) }, json);
      sortie = clone(r[0].json);
    } else if (n.type === 'n8n-nodes-base.if') {
      branche = expr(n.parameters.conditions.conditions[0].leftValue, json) === true ? 0 : 1;
    } else if (n.type === 'n8n-nodes-base.httpRequest') {
      assert.strictEqual(nom, A.NOM_MODELE, 'seul le modèle est appelé en HTTP');
      const requete = JSON.parse(expr(n.parameters.jsonBody, json));
      journal.modele.push(requete);
      sortie = clone((options.modele || modeleOutil())(requete));
    } else if (n.type === 'n8n-nodes-base.executeWorkflow') {
      const entree = Object.fromEntries(Object.entries(n.parameters.workflowInputs.value).map(([k, v]) => [k, expr(v, json)]));
      journal.passerelle.push(clone(entree));
      if (options.brutPasserelle) sortie = clone(options.brutPasserelle);
      else sortie = { ...PASS.executer(entree, options.base || (c => ({ r: { ok: true, fonction: c.fonction, mode: 'L', resultat: baseInventee() } }))).sortie, fixture: true };
    }
    sorties.set(nom, sortie);
    json = sortie;
    const suite = ((W.connections[nom] || {}).main || [])[branche];
    if (!suite || !suite.length) return { fin: nom, cc2: json, journal, sorties };
    nom = suite[0].node;
  }
  throw new Error('boucle');
}
const reussite = resultat => c => ({ r: { ok: true, fonction: c.fonction, mode: 'L', resultat } });
const echec = erreur => c => ({ r: { ok: false, fonction: c.fonction, erreur, message: SENT + ' texte SQL' } });

test('structure : nœuds non listés identiques à l\'octet ; liste des modifiés et des nouveaux exacte', { skip: SANS_EXPORT && 'export non fourni' }, () => {
  const ser = n => JSON.stringify(n, null, 2).replace(/\n/g, '\n    ');
  const intacts = origine.nodes.filter(n => !A.MODIFIES.includes(n.name));
  assert.deepStrictEqual(intacts.map(n => n.name).sort(), ['Appel de compétence', 'Appel valide ?', 'Lire l\'appel (CC-1)', 'Mémoire', 'Panne simulée ?', 'Refus (CC-2)', 'Réponse calendrier1']);
  for (const n of intacts) {
    assert.ok(texteOrigine.includes(ser(n)), 'sérialisation source : ' + n.name);
    assert.ok(texteCandidat.includes(ser(n)), 'identique à l\'octet : ' + n.name);
  }
  const noms = origine.nodes.map(n => n.name === 'Comprendre le calendrier (Claude)1' ? A.NOM_MODELE : n.name).concat(A.NOUVEAUX).sort();
  assert.deepStrictEqual(W.nodes.map(n => n.name).sort(), noms);
  for (const n of origine.nodes.filter(n => A.MODIFIES.includes(n.name))) assert.ok(!texteCandidat.includes(ser(n)), 'listé mais inchangé : ' + n.name);
  assert.strictEqual(texteCandidat, A.assembler(texteOrigine), 'le fichier livré est celui que l\'assembleur produit');
});

test('fichier : inactif, sans identifiant d\'origine ni accès réel, sans exécution conservée, sans nœud écrivant', () => {
  assert.strictEqual(W.active, false);
  assert.deepStrictEqual(W.pinData, {});
  for (const k of ['id', 'versionId', 'meta', 'staticData']) assert.ok(!(k in W), k);
  if (!SANS_EXPORT) for (const v of [origine.id, origine.versionId, origine.meta.instanceId]) assert.ok(!texteCandidat.includes(v));
  assert.strictEqual(A.reprendre(texteCandidat), texteCandidat, 'codes de « src » et note à jour dans le fichier livré');
  assert.ok(!/supabase\.(co|in)|anthropicApi|supabaseApi|api\.anthropic/.test(texteCandidat));
  const creds = W.nodes.flatMap(n => Object.values(n.credentials || {}));
  assert.ok(creds.length === 1 && creds.every(c => c.id.startsWith('A_RENSEIGNER') && c.name.startsWith('A_RENSEIGNER')));
  assert.deepStrictEqual([...new Set(W.nodes.map(n => n.type))].sort(), ['n8n-nodes-base.code', 'n8n-nodes-base.executeWorkflow', 'n8n-nodes-base.executeWorkflowTrigger', 'n8n-nodes-base.httpRequest', 'n8n-nodes-base.if', 'n8n-nodes-base.stickyNote']);
  assert.deepStrictEqual(W.nodes.filter(n => n.type === 'n8n-nodes-base.httpRequest').map(n => [n.name, n.parameters.url, n.retryOnFail]), [[A.NOM_MODELE, 'https://api.openai.com/v1/responses', false]]);
  const s = W.settings;
  assert.deepStrictEqual([s.saveDataSuccessExecution, s.saveDataErrorExecution, s.saveManualExecutions, s.saveExecutionProgress, s.availableInMCP, s.callerPolicy], ['none', 'none', false, false, false, 'workflowsFromAList']);
  for (const [de, c] of Object.entries(W.connections)) { assert.ok(noeud(W, de), de); for (const b of c.main) for (const l of b) assert.ok(noeud(W, l.node), l.node); }
  for (const n of W.nodes.filter(n => n.type === 'n8n-nodes-base.code')) new Function('$', '$input', '$json', n.parameters.jsCode);
  for (const nom of ['Contrôle serveur', 'Entrée Passerelle', 'Retour Passerelle']) assert.ok(noeud(W, nom).parameters.jsCode.includes(A.blocModule()), 'module INT-D1 repris : ' + nom);
});

test('fichier livré tel quel (emplacements non renseignés) : refus, aucun modèle, aucune lecture', () => {
  const r = jouer({ entree: appel(), reglages: {} });
  assert.strictEqual(r.cc2.statut, 'refus');
  assert.deepStrictEqual(r.cc2.limites, ['identite:compte_pilote_non_renseigne', 'tarif_modele_inconnu']);   // INT-V11 : le modèle est livré renseigné (D-458)
  assert.deepStrictEqual([r.journal.modele.length, r.journal.passerelle.length, r.cc2.trace.appels_llm], [0, 0, 0]);
});

test('chaîne servie : CC-2 avec texte validé, sources nommées, restitution explicite, 0 écriture', () => {
  const r = jouer({ entree: appel() });
  const c = r.cc2;
  assert.strictEqual(r.fin, 'Sortie (CC-2)');
  assert.strictEqual(c.statut, 'ok', JSON.stringify(c.limites));
  assert.ok(c.texte_valide.texte.length > 0 && c.texte_valide.garder === true);
  assert.strictEqual(c.resultat.total, 1);
  assert.ok(!('filtres' in c.resultat) && !JSON.stringify(c).includes(COMPTE));   // INT-C3 (D-450) : plus aucun identifiant
  assert.ok(!('_raccord' in c.resultat.donnees));
  assert.strictEqual(c.fixture, true);
  for (const s of c.sources) { assert.strictEqual(typeof s.restitution_autorisee, 'boolean'); assert.strictEqual(s.lecture_seule, true); assert.ok(s.type && s.nom && s.base && s.lu_le); }
  assert.deepStrictEqual([c.trace.appels_llm, c.trace.ecritures, c.trace.modele, c.trace.identite_controle], [1, 0, 'modele-invente-1', 'coherente']);
  assert.ok(Math.abs(c.trace.cout_estime_usd - 0.0022) < 1e-12);
  assert.deepStrictEqual([r.journal.modele.length, r.journal.passerelle.length], [1, 1]);
});

test('restitution : true à la livraison (D-458), false si la constante le dit ; hors banc, base de production nommée', () => {
  for (const [reglage, attendu] of [[null, true], ['false', false], ["'true'", false]]) {
    const r = jouer({ entree: appel(), reglages: { ...REGLAGES, restitution: reglage, fixture: null }, brutPasserelle: { ok: true, base: 'fanzone', fonction: 'calendrier', mode: 'L', resultat: baseInventee() } });
    assert.strictEqual(r.cc2.statut, 'ok');
    assert.deepStrictEqual(r.cc2.sources.map(s => [s.base, s.restitution_autorisee, s.fixture]), [['fanzone_production', attendu, false], ['openai', attendu, false]]);
  }
});

test('retour inventé marqué fixture hors banc : mélange refusé', () => {
  const r = jouer({ entree: appel(), reglages: { ...REGLAGES, fixture: null } });
  assert.deepStrictEqual([r.cc2.statut, r.cc2.texte_valide, r.cc2.trace.erreur], ['refus', null, 'melange_fixture_reel']);
});

test('modèle (M-b, K3, X-2) : question et 2 dernières questions du Calendrier seulement', () => {
  const h = (question, domaine) => ({ quand: 'session', question, reponse: SENT + '-reponse', ...(domaine ? { domaine } : {}) });
  const r = jouer({ entree: appel({ joueur: { fanzone_uuid: COMPTE, joueur_id: SENT + '-joueur' }, identite: { nom: SENT + '-nom' }, memoire: SENT + '-memoire',
    parametres: { message: 'Et dans le 92 ? joignable 06 12 34 56 78, test@exemple.invalid, 48.85661, 2.35222, licence 123456789', position: { lat: 48.85661, lng: 2.35222 } },
    contexte: { sujet_id: SENT + '-sujet', historique_calendrier: [h('Ancienne question calendrier', 'calendrier'), h('Avant-derniere calendrier', 'calendrier'), h(SENT + '-carte', 'data'), h(SENT + '-sans-domaine'), h('Derniere calendrier ' + AUTRE, 'calendrier'), { ...h(SENT + '-visite', 'calendrier'), quand: 'visite_precedente' }] } }) });
  const q = JSON.stringify(r.journal.modele[0]);
  for (const x of [SENT, COMPTE, AUTRE, 'fz-', '06 12 34', 'exemple.invalid', '48.85', '2.35222', '123456789', 'Ancienne question', 'Golf Fictif']) assert.ok(!q.includes(x), x);
  const u = r.journal.modele[0].input[0].content;
  assert.ok(u.includes('- Avant-derniere calendrier\n- Derniere calendrier [identifiant]'), u);
  assert.ok(u.includes('Son message : Et dans le 92 ?'));
  assert.deepStrictEqual([r.journal.modele[0].store, r.journal.modele[0].tool_choice.name, r.journal.modele[0].tools.length], [false, 'chercher_calendrier', 1]);
  assert.ok(!JSON.stringify(r.journal.passerelle).includes('48.85661,') && !('position' in r.journal.passerelle[0].args));
});

test('historique sans marque de domaine : rien n\'en part au modèle', () => {
  const r = jouer({ entree: appel({ contexte: { historique_calendrier: [{ quand: 'session', question: SENT, reponse: SENT }] } }) });
  assert.ok(!JSON.stringify(r.journal.modele).includes(SENT));
  assert.ok(!r.journal.modele[0].input[0].content.includes('messages précédents'));
});

test('Passerelle (D-1, D-2) : compte constant du serveur ; args à clés fixes, sans identité, fiche ni position, même si le modèle en propose', () => {
  const r = jouer({ entree: appel(), modele: modeleOutil({ perimetre: 'club', intention: 'lister', membre: AUTRE, fiche: AUTRE, compte: AUTRE, joueur_id: AUTRE, position: { lat: 1, lng: 2 }, p_membre: AUTRE }) });
  const e = r.journal.passerelle[0];
  assert.deepStrictEqual([e.base, e.fonction, e.compte], ['fanzone', 'calendrier', COMPTE]);
  assert.deepStrictEqual(Object.keys(e.args).sort(), ['action', 'limite', 'perimetre']);
  assert.ok(!JSON.stringify(r.journal.passerelle).includes(AUTRE));
});

test('bouton « Autour de moi » : position ignorée, dite par le gabarit', () => {
  const r = jouer({ entree: appel({ parametres: { message: 'Les compétitions autour de moi', position: { lat: 45.1, lng: 5.7 } } }) });
  const a = r.journal.passerelle[0].args;
  assert.strictEqual(a.sans_position, true);
  assert.ok(!('position' in a) && !('position_recue' in a));
  assert.ok(r.cc2.texte_valide.texte.includes('Je n\'ai pas ta position'));
});

test('identité (C-f, D-2) : refus avant modèle et lecture, sans écho', () => {
  const cas = [
    [{ session_id: undefined }, 'identite:session_absente'], [{ session_id: SENT }, 'identite:session_invalide'], [{ session_id: 'fz-' + AUTRE }, 'identite:session_discordante'],
    [{ session_id: 'fz-' + COMPTE + '__' + AUTRE }, 'identite:fiche_non_admise'], [{ joueur: { fanzone_uuid: AUTRE } }, 'identite:membre_discordant'],
    // AV-IDENTITE : le compte constant seul, sans suffixe ; session et membre d'un autre compte ensemble : refus.
    [{ session_id: 'fz-' + COMPTE + '__x' }, 'identite:fiche_non_admise'], [{ session_id: 'fz-' + AUTRE, joueur: { fanzone_uuid: AUTRE } }, 'identite:session_discordante']];
  for (const k of ['membre', 'fiche', 'compte', 'joueur_id', 'user_id', 'p_membre', 'p_user_id', 'session_id', 'identite']) cas.push([{ parametres: { message: 'x', [k]: AUTRE } }, 'identite_fournie_refusee']);
  cas.push([{ parametres: { message: 'x', comprehension: { perimetre: 'club' } } }, 'parametre_hors_liste']);
  for (const [o, motif] of cas) {
    const r = jouer({ entree: appel(o) });
    assert.strictEqual(r.fin, 'Refus (CC-2)', motif);
    assert.deepStrictEqual(r.cc2.limites, [motif]);
    assert.deepStrictEqual([r.cc2.statut, r.cc2.resultat, r.cc2.texte_valide, r.journal.modele.length, r.journal.passerelle.length], ['refus', null, null, 0, 0]);
    assert.ok(!JSON.stringify(r.cc2).includes(AUTRE) && !JSON.stringify(r.cc2).includes(SENT));
  }
});

test('tarif ou modèle absent (M-g) : refus avant appel', () => {
  for (const [k, valeur, motif] of [['tarif', null, 'tarif_modele_inconnu'], ['modele', "'A_RENSEIGNER_MODELE_OPENAI'", 'modele_non_renseigne']]) {
    const r = jouer({ entree: appel(), reglages: { ...REGLAGES, [k]: valeur } });
    assert.deepStrictEqual([r.cc2.statut, r.cc2.limites, r.journal.modele.length, r.journal.passerelle.length], ['refus', [motif], 0, 0]);
  }
});

test('contrôle après lecture (D-3) : autre membre refusé ; membre non rendu : rien n\'est servi', () => {
  const a = jouer({ entree: appel(), base: reussite(baseInventee({ membre: AUTRE })) });
  assert.deepStrictEqual([a.cc2.statut, a.cc2.trace.erreur, a.cc2.resultat, a.cc2.texte_valide, a.cc2.sources.filter(s => s.type === 'passerelle').length], ['refus', 'identite:incoherente', null, null, 0]);
  assert.ok(!JSON.stringify(a.cc2).includes(AUTRE) && !JSON.stringify(a.cc2).includes('Coupe inventee'));
  const sans = baseInventee(); delete sans.membre;
  const b = jouer({ entree: appel(), base: reussite(sans) });
  assert.deepStrictEqual([b.cc2.statut, b.cc2.trace.erreur, b.cc2.texte_valide], ['indisponible', 'identite_non_controlee', null]);
  const c = jouer({ entree: appel(), base: reussite({ ...sans, filtres: { membre: COMPTE } }) });
  assert.strictEqual(c.cc2.statut, 'ok');
});

// INT-C1 §1 : forme établie avec périmètre, aucun membre rendu ; valeurs inventées.
const baseSansMembre = o => ({ statut: 'ok', perimetre: 'club', contexte: { club: 'Golf Fictif', club_connu: true, a_une_fiche: true, ligue: 'Ligue inventee' },
  club: { statut: 'ok', total: 1, golf: { nom: 'Golf Fictif' }, filtres: {}, competitions: [{ nom: 'Coupe inventee', golf: 'Golf Fictif', date_debut: '2026-12-12', date_fin: '2026-12-12' }] }, ...(o || {}) });

test('INT-C1 : drapeau livré fermé ; forme sans membre : rien n\'est servi', () => {
  assert.ok(noeud(W, 'Contrôle serveur').parameters.jsCode.includes('identite_imposee_porte: false,'));
  for (const porte of [null, "'true'", '1']) {
    const r = jouer({ entree: appel(), base: reussite(baseSansMembre()), reglages: { ...REGLAGES, porte } });
    assert.deepStrictEqual([r.cc2.statut, r.cc2.trace.erreur, r.cc2.trace.identite_controle, r.cc2.resultat, r.cc2.texte_valide], ['indisponible', 'identite_non_controlee', 'impossible', null, null], String(porte));
  }
});

test('INT-C1 : drapeau ouvert par la constante serveur : servi, « imposee_par_porte » ; l\'appel ne peut pas l\'ouvrir', () => {
  const r = jouer({ entree: appel(), base: reussite(baseSansMembre()), reglages: { ...REGLAGES, porte: 'true' } });
  assert.strictEqual(r.cc2.statut, 'ok', JSON.stringify(r.cc2.limites));
  assert.deepStrictEqual([r.cc2.trace.identite_controle, r.cc2.resultat.total], ['imposee_par_porte', 1]);
  assert.ok(r.cc2.texte_valide.texte.length > 0);
  const f = jouer({ entree: appel({ identite_imposee_porte: true, config: { identite_imposee_porte: true } }), base: reussite(baseSansMembre()) });
  assert.strictEqual(f.cc2.trace.erreur, 'identite_non_controlee');
});

test('INT-C1 : drapeau ouvert : « contexte » absent, mode autre ou membre discordant : rien n\'est servi', () => {
  const reglages = { ...REGLAGES, porte: 'true' };
  const cas = [[reussite(baseSansMembre({ contexte: undefined })), 'identite_non_controlee'],
    [c => ({ r: { ok: true, fonction: c.fonction, mode: 'A', resultat: baseSansMembre() } }), 'identite_non_controlee'],
    [reussite(baseSansMembre({ membre: AUTRE })), 'identite:incoherente']];
  for (const [base, motif] of cas) {
    const r = jouer({ entree: appel(), base, reglages });
    assert.deepStrictEqual([r.cc2.trace.erreur, r.cc2.resultat, r.cc2.texte_valide], [motif, null, null]);
  }
});

test('retours de la Passerelle (D-4) : tableau traduit ; texte d\'erreur SQL jamais sorti ; ok sans données jamais ok', () => {
  const cas = [
    [{ base: echec('compte_non_autorise') }, 'refus', 'compte_non_autorise'], [{ base: echec('identite_fournie_refusee') }, 'refus', 'identite_fournie_refusee'],
    [{ base: echec('fonction_non_ouverte') }, 'indisponible', 'fonction_non_ouverte'], [{ base: echec('57014') }, 'indisponible', 'calendrier_indisponible'],
    [{ base: echec('25006') }, 'indisponible', 'calendrier_indisponible'], [{ base: () => ({ error: SENT + ' connexion' }) }, 'indisponible', 'calendrier_indisponible'],
    [{ brutPasserelle: { error: SENT + ' sous-workflow' } }, 'indisponible', 'calendrier_indisponible'], [{ brutPasserelle: {} }, 'indisponible', 'calendrier_indisponible'],
    [{ base: reussite(null) }, 'indisponible', 'retour_sans_resultat'], [{ base: reussite({}) }, 'indisponible', 'retour_sans_resultat'],
    [{ base: reussite({ statut: 'aucune_fiche_liee' }) }, 'indisponible', 'aucune_fiche_liee'], [{ base: reussite({ statut: 'fonction_non_ouverte' }) }, 'indisponible', 'fonction_non_ouverte']];
  for (const [o, statut, motif] of cas) {
    const r = jouer({ entree: appel(), ...o });
    assert.deepStrictEqual([r.cc2.statut, r.cc2.trace.erreur, r.cc2.resultat, r.cc2.texte_valide], [statut, motif, null, null], motif);
    assert.ok(!JSON.stringify(r.cc2).includes(SENT), motif);
    assert.ok(!JSON.stringify(r.sorties.get('Retour Passerelle')).includes(SENT), motif);
    assert.strictEqual(r.cc2.manques.includes('calendrier_indisponible'), statut === 'indisponible', motif);
    assert.ok(r.cc2.conclusions_interdites.some(x => x.includes('Toute affirmation')));
    assert.deepStrictEqual([r.journal.modele.length, r.journal.passerelle.length], [1, 1]);
  }
});

test('vide : aucune compétition publiée, texte du gabarit, affirmation d\'inexistence interdite', () => {
  const r = jouer({ entree: appel(), base: reussite(baseInventee({ club: { statut: 'ok', total: 0, golf: { nom: 'Golf Fictif', est_mon_club: true }, filtres: {}, competitions: [] } })) });
  assert.strictEqual(r.cc2.statut, 'vide', JSON.stringify(r.cc2.limites));
  assert.ok(r.cc2.texte_valide.texte.length > 0);
  assert.ok(r.cc2.conclusions_interdites.some(x => x.startsWith('Il n y a aucune compétition')));
});

// INT-C3 : formes d'INT-C1 §1, tous les blocs ; valeurs inventées.
const ABSENCE = 'Il n y a aucune compétition';
const epreuve = o => ({ nom: 'Grand Prix invente', date_debut: '2026-12-12', date_fin: '2026-12-13', etat: 'a_venir', famille: 'grand_prix', age: 'adultes', genre: 'mixte', golf: 'Golf Fictif', ville: 'Ville inventee', ligue: 'Ligue inventee', ...(o || {}) });
const blocFederal = (n, o) => ({ statut: 'ok', total: n, categorie_filtre: null, deja_jouees: 0, facettes: {}, epreuves: Array.from({ length: n }, () => epreuve()), derniere_edition: null, autres_familles: null,
  fenetre: { du: '2026-12-04', au: '2027-01-03' }, couverture_jusqu_au: '2027-03-31', hors_couverture: false, filtres: {}, ...(o || {}) });
const blocClub = (n, o) => ({ statut: 'ok', golf: { nom: 'Golf Fictif' }, total: n, competitions: Array.from({ length: n }, () => ({ nom: 'Coupe inventee', golf: 'Golf Fictif', date_debut: '2026-12-12', date_fin: '2026-12-12' })),
  repartition: {}, facettes: {}, contacts_golfs: [], fenetre: { du: '2026-12-04', au: '2027-01-03' }, couverture: {}, filtres: {}, ...(o || {}) });
// Forme à la racine (recherche sans « perimetre ») : la copie pose toujours un périmètre, la chaîne ne la produit donc pas ;
// le nœud « Sortie (CC-2) » assemblé est alors exécuté seul, sur les sorties d'une chaîne servie.
const sortieSeule = resultat => {
  const { sorties } = jouer({ entree: appel() });
  const retour = { ...resultat, _raccord: sorties.get('Retour Passerelle')._raccord };
  const $ = nom => { const v = nom === 'Retour Passerelle' ? retour : sorties.get(nom); if (!v) throw new Error('nœud non exécuté : ' + nom); return { first: () => ({ json: v }) }; };
  return clone(new Function('$', noeud(W, 'Sortie (CC-2)').parameters.jsCode)($)[0].json);
};
const servir = resultat => 'perimetre' in resultat ? jouer({ entree: appel(), base: reussite(resultat), reglages: { ...REGLAGES, porte: 'true' } }).cc2 : sortieSeule(resultat);
const avecPerimetre = o => ({ statut: 'ok', perimetre: 'tous', contexte: { club: 'Golf Fictif', club_connu: true, a_une_fiche: true, ligue: 'Ligue inventee' }, ...o });

test('INT-C3 : blocs comptés aux formes établies (fédéral à la racine ou nommé, ailleurs, club)', () => {
  // Sans périmètre : le modèle n'en pose pas toujours un ; la porte reçoit alors une recherche à la racine.
  const cas = [[blocFederal(3), 3, ['']],
    [avecPerimetre({ perimetre: 'federal', federal: blocFederal(2) }), 2, ['federal']],
    [avecPerimetre({ perimetre: 'federal', federal: blocFederal(0), federal_ailleurs: blocFederal(4) }), 4, ['federal', 'federal_ailleurs']],
    [avecPerimetre({ perimetre: 'club', club: blocClub(2) }), 2, ['club']],
    [avecPerimetre({ federal: blocFederal(2), club: blocClub(1), zone_federale: { niveau: 'region', ligue: 'Ligue inventee', dep_total: 1 } }), 3, ['federal', 'club']]];
  for (const [r, total, chemins] of cas) {
    const c = servir(r);
    assert.deepStrictEqual([c.statut, c.resultat.total, c.resultat.blocs.map(b => b.chemin)], ['ok', total, chemins], JSON.stringify(c.limites));
    assert.deepStrictEqual(c.conclusions_autorisees, ['Épreuves trouvées dans les calendriers publiés : ' + total]);
    assert.ok(!c.conclusions_interdites.some(x => x.includes(ABSENCE)) && !c.manques.includes('bloc_non_lu'));
  }
});

test('INT-C3 : bloc fédéral : couverture à plat reprise dans les limites', () => {
  const c = servir(avecPerimetre({ perimetre: 'federal', federal: blocFederal(0, { hors_couverture: true }) }));
  assert.deepStrictEqual([c.statut, c.manques.includes('hors_couverture')], ['vide', true]);
  assert.ok(c.limites.some(x => x.startsWith('Calendrier connu jusqu au 2027-03-31')) && c.limites.some(x => x.startsWith('Demande hors de la couverture')));
  assert.ok(c.conclusions_interdites.some(x => x.startsWith(ABSENCE)));
});

test('INT-C3 : bloc non lu (saisie à préciser, golfs, lieu) : « aucune trouvée » jamais ouverte', () => {
  const cas = [{ statut: 'ligue_inconnue', saisi: 'texte invente', ligues: [] },
    avecPerimetre({ federal: blocFederal(0), club: { statut: 'sans_club' } }),
    avecPerimetre({ perimetre: 'club', club: { statut: 'periode_inconnue', saisi: 'texte invente' } }),
    avecPerimetre({ perimetre: 'club', club: { statut: 'golf_plusieurs', nb: 2, golfs: [] } }),
    { statut: 'lieu_inconnu', perimetre: 'club', contexte: {}, lieu: { statut: 'lieu_inconnu' } },
    { statut: 'ok', nb: 2, golfs: [] }];
  for (const r of cas) {
    const c = servir(r);
    assert.strictEqual(c.resultat.total, 0, JSON.stringify(c.limites));
    assert.ok(c.manques.includes('bloc_non_lu'), JSON.stringify(r).slice(0, 60));
    assert.ok(!c.conclusions_interdites.some(x => x.startsWith(ABSENCE)) && c.conclusions_interdites.some(x => x.startsWith('Toute affirmation sur la présence')));
  }
});

test('INT-C3 (K3, INT-C1 §6) : seules les clés admises sortent ; texte du gabarit inchangé', () => {
  const X = (k) => `${SENT}-${k}`;
  const interdit = { url_fiche: 'https://exemple.invalid/' + X('url'), url_departs: X('departs'), site: X('site'), email: X('email'), tel: X('tel'), telephone: X('telephone'), adresse: X('adresse'), fermeture: X('fermeture'),
    est_mon_club: true, distance_km: 12.5, km: 12.5, categorie_prec: X('cat'), glf_cod: X('glf'), membre_id: AUTRE, position: { lat: 1, lng: 2 }, inconnu: X('inconnu') };
  const bruit = { saisi: X('saisi'), filtres: { genre_joueur: X('genre'), ligue: X('ligue'), texte: X('texte') }, facettes: { x: X('facettes') }, trace: X('trace') };
  const resultat = avecPerimetre({ contexte: { club: X('club'), ligue: X('ligue-ctx') }, zone_federale: { dep_nom: X('zone') }, lieu: { statut: 'ok', nom: X('lieu') }, ...bruit,
    federal: blocFederal(0, { ...bruit, total: 1, epreuves: [epreuve({ ...interdit, golf: 'Golf Fictif' })], derniere_edition: [{ nom: X('derniere') }], autres_familles: { x: X('autres') }, fenetre: { du: '2026-12-04', au: '2027-01-03', x: X('fenetre') } }),
    club: blocClub(0, { ...bruit, total: 1, golf: { nom: X('club-golf') }, contacts_golfs: [{ email: X('contacts') }], couverture: { calendrier_jusqu_au: '2027-01-31', x: X('couverture') },
      competitions: [{ ...interdit, nom: 'Coupe inventee', golf: 'Golf Fictif', lieu: 'Ville inventee', date_debut: '2026-12-12', date_fin: '2026-12-12', forme_jeu: 'simple', formule_jeu: 'stableford', nb_trous: 18, nb_tours: 1, departs_statut: 'pas_encore', ville: X('ville-club') }] }) });
  const c = servir(resultat);
  assert.strictEqual(c.statut, 'ok', JSON.stringify(c.limites));
  assert.deepStrictEqual(Object.keys(c.resultat).sort(), ['blocs', 'donnees', 'total']);
  assert.deepStrictEqual(c.resultat.donnees, { statut: 'ok', perimetre: 'tous',
    federal: { statut: 'ok', total: 1, couverture_jusqu_au: '2027-03-31', hors_couverture: false, fenetre: { du: '2026-12-04', au: '2027-01-03' }, epreuves: [epreuve()] },
    club: { statut: 'ok', total: 1, fenetre: { du: '2026-12-04', au: '2027-01-03' }, couverture: { calendrier_jusqu_au: '2027-01-31' },
      competitions: [{ nom: 'Coupe inventee', date_debut: '2026-12-12', date_fin: '2026-12-12', golf: 'Golf Fictif', lieu: 'Ville inventee', forme_jeu: 'simple', formule_jeu: 'stableford', nb_trous: 18, nb_tours: 1, departs_statut: 'pas_encore' }] } });
  // Hors « texte_valide » (gabarit rendu au joueur), rien de retiré ne subsiste dans la CC-2.
  const { texte_valide, ...reste } = c;
  const t = JSON.stringify(reste);
  for (const x of [SENT, COMPTE, AUTRE, 'exemple.invalid', 'est_mon_club', 'distance_km']) assert.ok(!t.includes(x), x);
  assert.ok(texte_valide.garder === true && texte_valide.texte.length > 0);
  const reponse = jouer({ entree: appel(), base: reussite(resultat), reglages: { ...REGLAGES, porte: 'true' } });
  assert.strictEqual(reponse.cc2.texte_valide.texte, reponse.sorties.get('Réponse calendrier1').reponse);
});

test('modèle (M-a, M-c, M-f) : panne ou texte libre : un seul appel, rien de libre servi, repli dit', () => {
  const pannes = [() => ({ error: SENT }), () => ({ output: [{ type: 'message', content: [{ type: 'output_text', text: SENT }] }] }),
    () => ({ output: [{ type: 'function_call', name: 'chercher_calendrier', arguments: '{tronque' }] }), () => ({ output: [{ type: 'function_call', name: 'autre_outil', arguments: '{}' }] })];
  for (const modele of pannes) {
    const r = jouer({ entree: appel(), modele });
    assert.deepStrictEqual([r.journal.modele.length, r.journal.passerelle.length, r.cc2.trace.appels_llm], [1, 1, 1]);
    assert.ok(r.cc2.manques.includes('comprehension_absente'));
    assert.ok(r.cc2.limites.some(x => x.startsWith('Demande non comprise')));
    assert.ok(!JSON.stringify(r.cc2).includes(SENT));
  }
});

test('recoupement conservé (M-d) : filtre non dit par le joueur supprimé', () => {
  const r = jouer({ entree: appel({ parametres: { message: 'Les compétitions de mon club' } }), modele: modeleOutil({ perimetre: 'club', intention: 'lister', periode: 'mois_prochain', categorie_max: 3, lieu: 'en Bretagne' }) });
  const a = r.journal.passerelle[0].args;
  assert.ok(!('periode' in a) && !('categorie_max' in a) && !('lieu' in a), JSON.stringify(a));
});

test('panne simulée (banc) : ni modèle, ni Passerelle, ni réseau', () => {
  const r = jouer({ entree: appel({ simulation: 'indisponible' }) });
  assert.deepStrictEqual([r.cc2.statut, r.cc2.texte_valide, r.cc2.trace.appels_llm, r.journal.modele.length, r.journal.passerelle.length], ['indisponible', null, 0, 0, 0]);
});

test('AV-IDENTITE : modèle livré ; un seul compte, en constante serveur ; l\'appel ne le choisit pas ; il ne sort pas', () => {
  const code = noeud(W, 'Contrôle serveur').parameters.jsCode;
  for (const x of ["compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", "modele: 'gpt-6.2-sol'", 'restitution_autorisee: true,', 'identite_imposee_porte: false,']) assert.ok(code.includes(x), x);
  assert.ok(!/alias|rendre_/i.test(JSON.stringify(W)), 'plus aucun alias dans la copie');
  assert.strictEqual(W.nodes.filter(n => JSON.stringify(n).includes('A_RENSEIGNER_COMPTE_PILOTE')).length, 1);
  assert.ok(!W.name.startsWith('NILS ENGINE'));
  const r = jouer({ entree: appel({ compte_pilote: AUTRE, config: { compte: AUTRE }, identite: { compte: AUTRE } }) });
  assert.strictEqual(r.cc2.statut, 'ok', JSON.stringify(r.cc2.limites));
  assert.strictEqual(r.journal.passerelle[0].compte, COMPTE);
  assert.ok(!JSON.stringify(r.cc2).includes(COMPTE) && !JSON.stringify(r.journal.modele).includes(COMPTE) && !('filtres' in r.cc2.resultat));
  const x = jouer({ entree: appel(), reglages: { ...REGLAGES, compte_pilote: null } });
  assert.deepStrictEqual([x.cc2.statut, x.cc2.limites, x.journal.modele.length, x.journal.passerelle.length], ['refus', ['identite:compte_pilote_non_renseigne'], 0, 0]);
});

test('AV-IDENTITE : compte présent dans le retour de la base : jamais rendu (résultat, texte, limites)', () => {
  const resultat = baseInventee({ club: { statut: 'ok', total: 1, golf: { nom: 'Golf ' + COMPTE, est_mon_club: true }, filtres: {}, couverture: { dernier_import: COMPTE.toUpperCase() },
    competitions: [{ nom: 'Coupe ' + COMPTE, golf: 'Golf Fictif', date_debut: '2026-12-12', date_fin: '2026-12-12' }] } });
  const r = jouer({ entree: appel(), base: reussite(resultat) });
  assert.strictEqual(r.cc2.statut, 'ok', JSON.stringify(r.cc2.limites));
  assert.ok(!JSON.stringify(r.cc2).toLowerCase().includes(COMPTE));
  assert.ok(JSON.stringify(r.cc2.resultat).includes('[identifiant]'));
});

test('AV-IDENTITE : aucun membre rendu à « Appels », même si la constante est cherchée dans l\'appel ; rien sur un refus', () => {
  const r = jouer({ entree: appel({ rendre_alias_a_appels: true }) });
  assert.ok(!('filtres' in r.cc2.resultat) && !JSON.stringify(r.cc2).includes(COMPTE));
  const x = jouer({ entree: appel(), base: reussite(baseInventee({ membre: AUTRE })) });
  assert.deepStrictEqual([x.cc2.statut, x.cc2.resultat], ['refus', null]);
  assert.ok(!JSON.stringify(x.cc2).includes(COMPTE) && !JSON.stringify(x.cc2).includes(AUTRE));
});

test('CC-1 invalide : « Refus (CC-2) » inchangé', () => {
  const r = jouer({ entree: appel({ capacite: 'calendrier.inconnue' }) });
  assert.deepStrictEqual([r.fin, r.cc2.statut, r.journal.modele.length, r.journal.passerelle.length], ['Refus (CC-2)', 'refus', 0, 0]);
});
