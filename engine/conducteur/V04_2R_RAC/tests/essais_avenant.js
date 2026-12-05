// AV-DEV — essais de développement HORS LIGNE : avenant aux deux gardes (AV-GARDES G-2 à G-7, E-1) et réduction K3 de la rédaction.
// Le code exécuté est celui extrait du candidat assemblé (et, pour comparaison, de l'export gelé) ; la clôture est celle de l'entrée assemblée.
// Données inventées. Aucun réseau, modèle, base, n8n ni banc de V04_2R_RAC. Aucun contenu de nœud n'est affiché ou écrit. Ce n'est pas une recette.
// Usage : node essais_avenant.js   (G-1 : run_tests_candidat.js)
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const B = require('../build/assembler_candidat_rac.js');
const AV = require('../src/avenant_gardes.js');
const ENTREE = require('../../../entree_pilote/build/assembler_entree.js');

const cand = JSON.parse(fs.readFileSync(B.SORTIE, 'utf8'));
const gele = B.exportGele();
const code = (w, nom) => w.nodes.find(n => n.name === nom).parameters.jsCode;
const entree = JSON.parse(fs.readFileSync(ENTREE.SORTIES.conversation, 'utf8'));

const [REDACTION, REPRISE] = AV.NOEUDS;
const REQ = { [REDACTION]: 'Requête OpenAI (rédaction)', [REPRISE]: 'Requête OpenAI (reprise)' };
const REQUETE = Object.freeze({ model: 'gpt-6.2-sol', reasoning: { effort: 'medium' }, max_output_tokens: 4000, store: false });
const A = 'modele-invente-a', Z = 'modele-invente-z';
const TARIFS = () => ({ [A]: { entree: 2, sortie: 10 }, [Z]: { entree: 1, sortie: 5 } });
const appel = (o) => ({ competence: 'calendrier', capacite: 'calendrier.rechercher', appels_llm: 1, modele: A, modele_source: 'competence', jetons_mesures: true, jetons: { entree: 1000, sortie: 200, cache_lecture: null, cache_ecriture: null }, ...(o || {}) });
const second = (o) => appel({ competence: 'analyse', capacite: 'analyse.lire', modele: Z, jetons: { entree: 500, sortie: 100 }, ...(o || {}) });
const garde = (o) => ({ go_ref: 'GO_ESSAI', enveloppe_usd: 5, restant_usd: 3, plafond_passe_usd: 1, depense_passe_usd: 0, tarif: { entree: 2, sortie: 10, cache_lu: 0.2, cache_ecrit: 2.5 },
  tarifs_indirects: TARIFS(), tarif_embedding_usd_par_million: null, mesure_a: new Date().toISOString(), ...(o || {}) });

// exécute une garde (code d'un workflow) ; o : { g, initial, complement, usages }
function jouer(w, nom, o) {
  const g = o.g || garde();
  const refs = { 'Appel du conducteur': [{ garde_budget: g }], [REQ[nom]]: [{ requete_openai: REQUETE }] };
  if (o.initial) refs['Appels (initial)'] = [{ resultats: o.initial }];
  if (o.complement) refs['Appels (complément)'] = [{ resultats: o.complement }];
  const $ = n => {
    if (n === 'Adapter la réponse OpenAI (rédaction)' && o.usages) return { all: (b, r) => (r < o.usages.length ? [{ json: { usage: o.usages[r] } }] : []) };
    if (!refs[n]) throw new Error('nœud non exécuté : ' + n);
    return { first: () => ({ json: refs[n][0] }), last: () => ({ json: refs[n][refs[n].length - 1] }), all: () => refs[n].map(json => ({ json })) };
  };
  try { return { ok: true, r: new Function('$', '$input', code(w, nom))($, { first: () => ({ json: { v: 1 } }) })[0].json.garde_budget_resultat }; }
  catch (e) { return { ok: false, m: e.message }; }
}
const proche = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, a + ' / ' + b);
const chaque = f => { for (const nom of AV.NOEUDS) f(nom); };

test('G-1 (transformation) : ancre absente, répétée ou corps différent : refus ; assemblage identique deux fois', () => {
  const c = code(gele, REDACTION);
  for (const faux of ['', c.split(AV.CONDITION).join(''), c + AV.CONDITION, c.replace(AV.CONDITION, () => AV.CONDITION + '      var x = 1;\n')]) assert.throws(() => AV.appliquer(faux), /avenant gardes/);
  assert.throws(() => AV.appliquer(code(cand, REDACTION)), /avenant gardes/);   // jamais appliqué deux fois
  assert.strictEqual(B.construire().txt, B.construire().txt);
});

test('G-2 : 1000/200 jetons à 2/10 : passe, 0,004 compté et inclus dans le cumul réel', () => chaque(nom => {
  const x = jouer(cand, nom, { initial: [appel()] });
  assert.ok(x.ok, x.m);
  proche(x.r.indirect_usd, 0.004); proche(x.r.cumul_reel_usd, 0.004);
  assert.strictEqual(jouer(gele, nom, { initial: [appel()] }).ok, false);
}));

test('G-3 : second modèle 500/100 à 1/5 : total 0,005 ; l\'un des deux sans tarif : arrêt nommant sa compétence', () => chaque(nom => {
  proche(jouer(cand, nom, { initial: [appel(), second()] }).r.indirect_usd, 0.005);
  for (const [retire, competence] of [[A, 'calendrier'], [Z, 'analyse']]) {
    const t = TARIFS(); delete t[retire];
    const x = jouer(cand, nom, { g: garde({ tarifs_indirects: t }), initial: [appel(), second()] });
    assert.ok(!x.ok && x.m.includes('appel de modèle indirect non tarifé (' + competence + ')'), x.m);
  }
}));

const VIOLATIONS = () => {
  const j = o => ({ jetons: { entree: 1000, sortie: 200, ...o } });
  const t = v => ({ tarifs: v });
  return [
    ['A-1 deux appels', appel({ appels_llm: 2 })], ['A-1 zéro appel avec modèle', appel({ appels_llm: 0 })], ['A-1 chaîne', appel({ appels_llm: '1' })], ['A-1 absent avec modèle', appel({ appels_llm: undefined })],
    ['A-2 modèle absent', appel({ modele: null })], ['A-2 modèle vide', appel({ modele: '' })], ['A-2 modèle numérique', appel({ modele: 7 })], ['A-2 modèle déclaré par défaut', appel({ modele_source: 'declare' })], ['A-2 source absente', appel({ modele_source: undefined })],
    ['A-3 variante datée', appel({ modele: A + '-2026-11-01' })], ['A-3 préfixe', appel({ modele: 'modele-invente' })], ['A-3 clé héritée', appel({ modele: 'constructor' })], ['A-3 __proto__', appel({ modele: '__proto__' })],
    ['A-3 tarifs absents', appel(), t(undefined)], ['A-3 tarifs nuls', appel(), t(null)], ['A-3 tarifs en tableau', appel(), t([])], ['A-3 tarifs chaîne', appel(), t('x')],
    ...[['entrée nulle', { entree: 0, sortie: 10 }], ['sortie absente', { entree: 2 }], ['chaîne', { entree: '2', sortie: 10 }], ['négatif', { entree: 2, sortie: -1 }], ['NaN', { entree: NaN, sortie: 10 }], ['infini', { entree: 2, sortie: Infinity }], ['entrée du tarif nulle', null]].map(([n, v]) => ['A-3 ' + n, appel(), t({ [A]: v })]),
    ['A-4 non mesurés', appel({ jetons_mesures: false })], ['A-4 « true » en chaîne', appel({ jetons_mesures: 'true' })], ['A-4 jetons absents', appel({ jetons: null })],
    ['A-4 entrée 0', appel(j({ entree: 0 }))], ['A-4 sortie 0', appel(j({ sortie: 0 }))], ['A-4 NaN', appel(j({ entree: NaN }))], ['A-4 chaîne', appel(j({ sortie: '200' }))], ['A-4 négatif', appel(j({ entree: -5 }))],
    ['A-5 cache lu', appel(j({ cache_lecture: 1 }))], ['A-5 cache écrit', appel(j({ cache_ecriture: 3 }))], ['A-5 cache chaîne', appel(j({ cache_lecture: '0' }))],
  ];
};

test('G-4 : chaque violation de A-1 à A-5 arrête, au message identique au gel, sur les deux gardes', () => chaque(nom => {
  for (const [cas, r, o] of VIOLATIONS()) {
    const g = o && 'tarifs' in o ? garde({ tarifs_indirects: o.tarifs }) : garde();
    const x = jouer(cand, nom, { g, initial: [r] }), y = jouer(gele, nom, { g, initial: [r] });
    assert.ok(!x.ok && !y.ok, cas);
    assert.strictEqual(x.m, y.m, cas);
    assert.ok(/appel de modèle indirect non tarifé \(calendrier\) : coût inconnu/.test(x.m), cas + ' : ' + x.m);
  }
  for (const cache of [{ cache_lecture: 0, cache_ecriture: 0 }, { cache_lecture: undefined }]) assert.ok(jouer(cand, nom, { initial: [appel({ jetons: { entree: 1, sortie: 1, ...cache } })] }).ok);
}));

test('G-5 : plafond de passe et restant : juste au-dessus passe, juste au-dessous arrêt aux messages existants', () => chaque(nom => {
  const initial = [appel({ jetons: { entree: 100000, sortie: 20000 } })];   // 0,4 $ indirects
  const x = jouer(cand, nom, { initial });
  proche(x.r.indirect_usd, 0.4);
  // total exact = cumul réel + appel prévu + réserve de reprise (valeurs arrondies à 6 décimales dans le résultat)
  const total = x.r.cumul_reel_usd + x.r.prevu_usd + x.r.reserve_reprise_usd;
  assert.ok(jouer(cand, nom, { g: garde({ plafond_passe_usd: total + 1e-5 }), initial }).ok);
  const sous = jouer(cand, nom, { g: garde({ plafond_passe_usd: total - 1e-5 }), initial });
  assert.ok(!sous.ok && /coût prévisionnel .* > plafond de la passe/.test(sous.m), sous.m);
  assert.ok(jouer(cand, nom, { g: garde({ plafond_passe_usd: total + 1e-5, restant_usd: total + 1e-5 }), initial }).ok);
  const restant = jouer(cand, nom, { g: garde({ plafond_passe_usd: total + 1e-5, restant_usd: total - 1e-5 }), initial });
  assert.ok(!restant.ok && /plafond de la passe supérieur au restant/.test(restant.m), restant.m);
}));

test('G-6 : sans appel indirect et cas embedding : sorties et messages identiques au code gelé', () => chaque(nom => {
  const emb = { competence: 'eos', appels_llm: 1, modele: 'embedding-invente', jetons: { entree: 5000 } };
  const cas = [{ initial: [] }, {}, { initial: [null, { competence: 'merite' }, { competence: 'merite', appels_llm: 0, modele: null }] },
    { initial: [emb] }, { initial: [emb], g: garde({ tarif_embedding_usd_par_million: 0.1 }) }, { initial: [{ ...emb, jetons: null }], g: garde({ tarif_embedding_usd_par_million: 0.1 }) },
    { initial: [{ ...emb, modele: A, embedding_paye: true }] }, { usages: [{ input_tokens: 9000, output_tokens: 250 }] }];
  for (const [i, o] of cas.entries()) { const g = o.g || garde(); assert.deepStrictEqual(jouer(cand, nom, { ...o, g }), jouer(gele, nom, { ...o, g }), 'cas ' + i); }
}));

test('G-7 : complément puis reprise : chaque coût une fois dans chaque garde', () => chaque(nom => {
  const o = { initial: [appel()], complement: [second()], usages: [{ input_tokens: 9000, output_tokens: 250 }] };
  for (let passage = 0; passage < 2; passage++) {
    const x = jouer(cand, nom, o);
    proche(x.r.indirect_usd, 0.005);
    proche(x.r.cumul_reel_usd, +(0.005 + (9000 * 2 + 250 * 10) / 1e6).toFixed(6));
  }
}));

// ---- E-1 : mêmes résultats dans la garde et dans la clôture de l'entrée ----
const ID = '00000000-0000-4000-8000-00000000f1c4';
function cloture(resultats, tarifs) {
  const refs = { 'Paramètres pilote': { contexte: { membre: 'pilote-0000abcd', session_id: 'eng-essai-0001', masques: [] } }, 'Lire la réservation': { reservation: { tour_id: 1, jeton: ID } },
    'Préparer la lecture': { tarif: { entree: 2, sortie: 10, cache_lu: 0.2, cache_ecrit: 2.5 }, tarifs_indirects: tarifs } };
  // mêmes champs que l'entrée « competence » écrite par « Sortie »
  const appels = resultats.map(r => ({ type: 'competence', capacite: r.capacite, competence: r.competence, statut: 'ok', motif: r.motif || null, modele: r.modele || null, modele_source: r.modele_source || null, mesure: r.jetons_mesures === true, jetons: r.jetons || null, appels_llm: r.appels_llm ?? null }));
  const o = { statut: 'ok', reponse_fanzone: { type: 'texte', reponse: 'r' }, delta: [], journal: { appels }, traces: {} };
  const out = new Function('$', '$input', code(entree, 'Préparer la clôture'))(n => ({ first: () => ({ json: refs[n] }) }), { first: () => ({ json: o }) })[0].json;
  const ecrit = JSON.parse(out.requete.params[5]).appels;
  return { inconnu: ecrit.some(a => a.cout_inconnu === true), somme: ecrit.reduce((s, a) => s + (a.cout_usd || 0), 0) };
}

test('E-1 : même coût indirect dans la garde et dans la clôture ; tout cas arrêté par la garde n\'est jamais enregistré comme coût connu', () => {
  for (const resultats of [[appel()], [appel(), second()], [appel(), { competence: 'merite', capacite: 'merite.interroger', appels_llm: 0, modele: null }]]) {
    const x = jouer(cand, REDACTION, { initial: resultats }), y = cloture(resultats, TARIFS());
    assert.ok(x.ok && !y.inconnu); proche(x.r.indirect_usd, y.somme);
  }
  for (const [cas, r, o] of VIOLATIONS()) {
    const tarifs = o && 'tarifs' in o ? o.tarifs : TARIFS();
    assert.strictEqual(jouer(cand, REDACTION, { g: garde({ tarifs_indirects: tarifs }), initial: [r] }).ok, false, cas);
    assert.strictEqual(cloture([r], tarifs).inconnu, true, cas);
  }
});

// ---- K3 : texte envoyé au modèle de rédaction ----
const TETE = 'texte validé du calendrier (informations à reprendre sans les changer) :\n';
const TEXTE = 'Compétition Zephyrine au Golf Inventé [✉️](mailto:contact@golf-invente.example) [📞](tel:+33100000000)\nhttps://golf-invente.example';
const calendrier = (texte) => ({ competence: 'calendrier', capacite: 'calendrier.rechercher', cc2: { statut: 'ok', sources: [{ restitution_autorisee: true }], texte_valide: { texte } } });
function preparer({ resultats, complement, contenu, v04 }) {
  const item = { json: { dossier_txt: JSON.stringify({ resultats: [{ capacite: 'calendrier.rechercher', texte: TEXTE }] }), passages_txt: '', requete_anthropic: { messages: [{ role: 'user', content: contenu }] } } };
  const refs = { 'Appel du conducteur': { v04: v04 === undefined ? { v: 2, drapeaux: {} } : v04 }, 'Appels (initial)': { resultats }, 'Comprendre et sélectionner': { message: 'Question inventée' } };
  if (complement) refs['Appels (complément)'] = { resultats: complement };
  const $ = n => { if (!refs[n]) throw new Error('nœud non exécuté : ' + n); return { first: () => ({ json: refs[n] }), last: () => ({ json: refs[n] }) }; };
  const items = [item];
  const sortie = new Function('$', '$input', '"use strict";\n' + code(cand, 'Préparer la rédaction'))($, { all: () => items, first: () => item });
  return { sortie, items, contenu: sortie[0].json.requete_anthropic.messages[0].content, dossier: sortie[0].json.dossier_txt };
}
const INTERDIT = /mailto:|tel:|https?:|@golf|\+33|Zephyrine|Golf Inventé/;

test('K3 : le texte validé du Calendrier (initial ou complément) ne part pas au modèle ; le dossier interne du contrôle est conservé', () => {
  const contenu = 'AVANT\n\n[calendrier.rechercher] statut : ok\n' + TETE + TEXTE + '\ntotal trouvé : 1\n\nAPRÈS';
  for (const o of [{ resultats: [calendrier(TEXTE)] }, { resultats: [], complement: [calendrier(TEXTE)] }, { resultats: [calendrier(TEXTE)], v04: null }]) {
    const x = preparer({ ...o, contenu });
    assert.ok(!INTERDIT.test(x.contenu), x.contenu);
    assert.ok(x.contenu.startsWith('AVANT') && x.contenu.endsWith('APRÈS') && x.contenu.includes('total trouvé : 1') && x.contenu.includes('texte validé du calendrier : non transmis'));
    assert.strictEqual(x.contenu.includes('NILS l\'affiche lui-même'), o.v04 === undefined);
    assert.ok(x.dossier.includes('Zephyrine'));
  }
});

test('K3 : forme inattendue : échec fermé ; sans texte du Calendrier : entrée rendue telle quelle', () => {
  const x = preparer({ resultats: [calendrier(TEXTE)], contenu: 'AVANT\n' + TETE + 'variante inattendue du texte Zephyrine mailto:x' });
  assert.ok(!INTERDIT.test(x.contenu) && x.contenu.includes('indisponibles pour ce tour'));
  const y = preparer({ resultats: [], contenu: 'AVANT' });
  assert.strictEqual(y.sortie, y.items);
});
