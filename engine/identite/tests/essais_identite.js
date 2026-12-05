// AV-IDENTITE — essais de développement HORS LIGNE : migrations 1.2 (texte seul), avenant aux deux nœuds, masquage O-2, workflows livrés.
// Valeurs inventées. Aucun réseau, modèle, base ni n8n ; AUCUN SQL exécuté. Aucun contenu de nœud gelé affiché ou écrit. Ce n'est pas une recette.
// Usage : node essais_identite.js
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ENGINE = path.join(__dirname, '..', '..');
const MIG = require('../build/assembler_migrations.js');
const AVI = require(path.join(ENGINE, 'conducteur', 'V04_2R_RAC', 'src', 'avenant_identite.js'));

const lire = f => fs.readFileSync(f, 'utf8');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const wf = f => JSON.parse(lire(path.join(ENGINE, f)));

// empreintes des fichiers de CORE telles que listées avant l'avenant (EMPREINTES.txt, INT-COR) : ils ne sont pas modifiés
const CORE_SHA = ['32e5aa3a', '7af15420', '459927ac'];

test('migrations : fichiers de CORE intacts ; fichiers 1.2 = assemblage ; retirer les ajouts redonne CORE à l\'octet', () => {
  const F = MIG.assembler();
  F.forEach((f, i) => {
    assert.ok(sha(MIG.CORE + f.source).startsWith(CORE_SHA[i]), 'CORE modifié : ' + f.source);
    assert.strictEqual(lire(f.chemin), f.texte, f.sortie);
    const origine = lire(MIG.CORE + f.source), eol = origine.includes('\r\n') ? '\r\n' : '\n';
    let t = f.texte;
    for (const c of [...f.changements].reverse()) {
      const e = s => s.split('\n').join(eol);
      const [pose, avant] = c.par !== undefined ? [e(c.par), e(c.ancre)] : [e(c.ancre) + e(c.apres), e(c.ancre)];
      assert.strictEqual(t.split(pose).length, 2, 'ajout non unique : ' + f.sortie);
      t = t.replace(pose, () => avant);
    }
    assert.strictEqual(t, origine, f.sortie);
  });
});

test('01 v1.2 : seules lignes ajoutées ou changées : en-tête et « identite » (mode L, rend joueur_id et est_moi)', () => {
  const f = MIG.assembler()[0];
  const avant = new Set(lire(MIG.CORE + f.source).split(/\r?\n/));
  const neuves = f.texte.split(/\r?\n/).filter(l => !avant.has(l));
  assert.strictEqual(neuves.length, 4, neuves.length + ' ligne(s)');
  assert.ok(neuves.slice(0, 2).every(l => l.startsWith('-- ')));
  assert.ok(/'lecture_contexte','identite'\) then 'L'$/.test(neuves.find(l => l.includes("then 'L'"))));
  assert.ok(neuves.some(l => /when 'identite' +then return jsonb_build_object\('joueur_id', p_joueur, 'est_moi', p_joueur is not null\);/.test(l)));
});

test('03 v1.2 : table des tarifs, précontrôle, droits : nils_engine ne reçoit que SELECT sur parametres et tarifs_modeles ; retour', () => {
  const [, m, r] = MIG.assembler();
  assert.ok(m.texte.includes("to_regclass('engine.tarifs_modeles') is not null") && m.texte.includes('create table engine.tarifs_modeles ('));
  assert.ok(m.texte.includes("array['orch_etat','orch_tours','parametres','tarifs_modeles']"));
  const droits = m.texte.split(/\r?\n/).filter(l => /^grant /.test(l) && /tarifs_modeles|parametres/.test(l)).map(l => l.replace(/\s*--.*$/, ''));
  assert.deepStrictEqual(droits, ['grant select on engine.parametres to nils_engine;', 'grant select on engine.tarifs_modeles to nils_engine;']);
  assert.ok(!/grant [^;]*all tables/i.test(m.texte));
  for (const c of ['entree         numeric not null check (entree > 0)', 'cache_lecture  numeric not null check (cache_lecture >= 0)', 'cache_ecriture numeric not null check (cache_ecriture > 0)', 'primary key (motif, depuis)']) assert.ok(m.texte.includes(c), c);
  assert.ok(r.texte.indexOf('drop table if exists engine.tarifs_modeles;') > 0);
});

// ---- avenant aux deux nœuds : nœuds INVENTÉS portant les seules ancres ----
const invente = nom => {
  const a = AVI.AVENANT[nom];
  return { name: nom, type: 'n8n-nodes-base.postgres', onError: 'continueRegularOutput', credentials: { postgres: { id: 'x', name: a.identifiantAvant } },
    parameters: { operation: 'executeQuery', query: 'select 1 /* ' + a.ancres.join(' ') + ' */', options: a.remplacement ? { queryReplacement: '={{ [1] }}' } : {} } };
};
test('avenant identité : ancre absente ou répétée, identifiant, forme ou nœud inattendus : refus ; jamais appliqué deux fois', () => {
  for (const nom of AVI.NOEUDS) {
    const n = AVI.appliquer(nom, invente(nom));
    assert.deepStrictEqual([n.parameters.query, n.credentials.postgres], [AVI.AVENANT[nom].query, { ...AVI.AVENANT[nom].identifiant }]);
    assert.throws(() => AVI.appliquer(nom, n), /avenant identité/);
    for (const casser of [x => { x.parameters.query = 'select 1'; }, x => { x.parameters.query += x.parameters.query; }, x => { x.credentials.postgres.name = 'autre'; },
      x => { x.credentials.autre = {}; }, x => { x.type = 'n8n-nodes-base.code'; }, x => { x.onError = undefined; }, x => { x.parameters.options = AVI.AVENANT[nom].remplacement ? {} : { queryReplacement: 'x' }; }]) {
      const x = invente(nom); casser(x);
      assert.throws(() => AVI.appliquer(nom, x), /avenant identité/);
    }
  }
  assert.throws(() => AVI.appliquer('Lire l\'appel', {}), /avenant identité/);
});

// ---- O-2 : nœud « Préparer la rédaction » du candidat assemblé ----
const COMPTE = '00000000-0000-4000-8000-00000000abc1';   // inventé
const FICHE = '00000000-0000-4000-8000-00000000abc2';    // inventé
const redaction = wf('conducteur/V04_2R_RAC/candidat/workflow_conducteur_v0_4_2r_rac_cand.json').nodes.find(n => n.name === 'Préparer la rédaction').parameters.jsCode;
function preparer(requete, refs) {
  const item = { json: { dossier_txt: 'dossier ' + COMPTE + ' ' + FICHE, requete_anthropic: requete } };
  const R = refs || { 'Appel du conducteur': { identite: { compte: COMPTE, joueur_id: FICHE } }, 'Comprendre et sélectionner': { message: 'Question ' + COMPTE, identite: { compte: COMPTE, sceau: { joueur_id: FICHE } } },
    'Sceller l\'identité (lecture seule)': { fiche: { joueur_id: FICHE, est_moi: true } } };
  const $ = n => { if (!R[n]) throw new Error('nœud non exécuté : ' + n); return { first: () => ({ json: R[n] }), last: () => ({ json: R[n] }) }; };
  const items = [item];
  return { items, sortie: new Function('$', '$input', '"use strict";\n' + redaction)($, { all: () => items, first: () => item }) };
}
const sans = v => assert.ok(![COMPTE, FICHE].some(x => v.toLowerCase().includes(x)), v);

test('O-2 : compte et fiche remplacés dans toute chaîne de la requête (instructions, messages, clés, majuscules) ; dossier interne intact', () => {
  const x = preparer({ system: 'S fz-' + COMPTE, messages: [{ role: 'user', content: 'fiche ' + FICHE.toUpperCase() + ' / ' + FICHE }, { role: 'assistant', content: [{ type: 'text', text: COMPTE }] }], tools: [{ [FICHE]: 1 }] });
  const j = x.sortie[0].json;
  sans(JSON.stringify(j.requete_anthropic));
  assert.deepStrictEqual([j.requete_anthropic.system, j.requete_anthropic.messages[0].content], ['S fz-[identifiant]', 'fiche [identifiant] / [identifiant]']);
  assert.strictEqual(j.dossier_txt, 'dossier ' + COMPTE + ' ' + FICHE);
});

test('O-2 : rien à masquer ou identité absente : entrée rendue telle quelle ; fiche seule connue du sceau : masquée', () => {
  const a = preparer({ messages: [{ role: 'user', content: 'rien' }] });
  assert.strictEqual(a.sortie, a.items);
  const b = preparer({ messages: [{ role: 'user', content: FICHE }] }, { 'Appel du conducteur': {} });
  assert.strictEqual(b.sortie, b.items);
  const c = preparer({ messages: [{ role: 'user', content: FICHE }] }, { 'Appel du conducteur': {}, 'Sceller l\'identité (lecture seule)': { fiche: { joueur_id: FICHE } } });
  sans(JSON.stringify(c.sortie[0].json.requete_anthropic));
});

test('O-2 : échec fermé : requête non transformable : plus aucun résultat transmis ; forme fermée impossible : exception, rien d\'envoyé', () => {
  const boucle = { role: 'assistant', content: COMPTE }; boucle.soi = boucle;
  const x = preparer({ system: 'S', messages: [{ role: 'user', content: FICHE }, boucle] });
  const m = x.sortie[0].json.requete_anthropic.messages;
  assert.ok(m.length === 1 && m[0].content.includes('indisponibles pour ce tour') && x.sortie[0].json.passages_txt === '');
  sans(JSON.stringify(x.sortie[0].json.requete_anthropic));
  const s = { texte: COMPTE }; s.soi = s;
  assert.throws(() => preparer({ system: s, messages: [{ role: 'user', content: FICHE }] }), /MASQUAGE_IDENTITE/);
});

// ---- workflows livrés (critère 2) ----
const LIVRES = ['conducteur/V04_2R_RAC/candidat/workflow_conducteur_v0_4_2r_rac_cand.json', 'entree_pilote/candidat/NILS_PILOTE_entree_conversation.workflow.json',
  'entree_pilote/candidat/NILS_PILOTE_entree_manuelle.workflow.json', 'competences/calendrier/candidat/NILS_ENGINE_Calendrier_passerelle.workflow.json',
  'passerelle/n8n/NILS_Passerelle_consultation_v1_1_nils.json', 'appels/patch/NILS_Appels_INT-D3.workflow.json',
  'mise_en_service/banc/NILS_PILOTE_banc_refus.workflow.json', 'mise_en_service/banc/NILS_PILOTE_lancement_calendrier.workflow.json'];

test('workflows livrés : aucune requête ni identifiant Postgres vers une recette ; inactifs', () => {
  let n = 0;
  for (const f of LIVRES) {
    const w = wf(f);
    assert.ok(w.active !== true, f);
    for (const z of w.nodes.filter(z => z.type === 'n8n-nodes-base.postgres')) {
      n++;
      assert.ok(!/supervision\.|kg_reglage|_nils_fiche_active_compte|recette/i.test(z.parameters.query + ' ' + Object.values(z.credentials || {}).map(c => c.name).join(' ')), f + ' / ' + z.name);
    }
  }
  assert.strictEqual(n, 2 + 7 + 7 + 2);
});

test('aucun alias dans les workflows et codes réécrits ; aucun uuid dans les sources et migrations neuves', () => {
  for (const f of LIVRES.filter(f => /entree_pilote|calendrier|lancement/.test(f))) assert.ok(!/alias_compte|alias_pilote|fiche_alias|rendre_alias|alias_rendu|A_RENSEIGNER_ALIAS|IDENTIFIANT_TARIFS/.test(lire(path.join(ENGINE, f))), f);
  const neufs = ['conducteur/V04_2R_RAC/src/avenant_identite.js', 'identite/build/assembler_migrations.js', ...MIG.FICHIERS.map(f => 'identite/migrations/' + f.sortie)];
  for (const f of neufs) assert.ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.test(lire(path.join(ENGINE, f))), f);
});
