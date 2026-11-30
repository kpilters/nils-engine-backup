// Tests hors ligne de comparer.mjs sur des CSV SYNTHETIQUES (aucune donnee reelle).
// Execution : node --test outils/eng04/tests/comparer.test.mjs   (Node de reference)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as C from '../comparer.mjs';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'comparer.mjs');
const MD5A = 'a'.repeat(32);
const MD5B = 'b'.repeat(32);
const MD5_CHIFFRES = '12345678901234567890123456789012'; // 32 chiffres : permis dans *_md5

function bac() { return fs.mkdtempSync(path.join(os.tmpdir(), 'eng04b-test-')); }

/** Construit un CSV synthetique. lignes : [section, cle, valeur]. */
function csv(lignes, { recette = true, format = C.FORMAT, total, entete = C.ENTETE, avant = '', eol = '\n', bom = false, ctxExtra = [] } = {}) {
  const base = [
    ['00_contexte', 'format_extraction', format],
    ['00_contexte', 'marqueur_recette_present', String(recette)],
    ['00_contexte', 'role_execution', 'ROLE_SYNTH_SECRET'],
    ['00_contexte', 'horodatage_utc', '2099-01-01T00:00:00Z'],
    ['00_contexte', 'version_serveur', '160000'],
    ...ctxExtra,
  ];
  const toutes = [...base, ...lignes].sort((a, b) => C.comparerOctets(a[0], b[0]) || C.comparerOctets(a[1], b[1]));
  const n = total ?? toutes.length;
  const corps = toutes.map((l) => [...l, n].map(C.echapperCsv).join(',')).join(eol);
  return (bom ? '﻿' : '') + avant + entete + eol + corps + eol;
}

const COMMUN = [
  ['02_relations', 'public.t1', 'type=r;rls=true'],
  ['03_colonnes', 'public.t1.c1', 'type=text;non_null=false;defaut_md5=' + MD5A],
  ['17_objets_alpha', 'relation:supervision.comptes_test', 'true'],
];

function ecrireJeu(dir, jeu) {
  const f = {};
  for (const [nom, contenu] of Object.entries(jeu)) {
    f[nom] = path.join(dir, nom + '.csv');
    fs.writeFileSync(f[nom], contenu);
  }
  return f;
}

function jeuIdentique(extra = {}) {
  const r = csv(COMMUN, { recette: true });
  const p = csv(COMMUN, { recette: false });
  return { 'eos-recette': r, 'eos-production': p, 'fanzone-recette': r, 'fanzone-production': p, ...extra };
}

function lancer(jeu, dateArg = '20991231') {
  const dir = bac();
  const entrees = path.join(dir, 'entrees');
  const sortie = path.join(dir, 'sortie');
  fs.mkdirSync(entrees);
  const f = ecrireJeu(entrees, jeu);
  const args = [];
  for (const k of ['eos-recette', 'eos-production', 'fanzone-recette', 'fanzone-production']) args.push('--' + k, f[k]);
  args.push('--sortie', sortie, '--date', dateArg);
  const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
  return { ...r, dir, entrees, sortie, f, lire: (n) => fs.readFileSync(path.join(sortie, n), 'utf8') };
}

function lignesCsv(texte) { return C.parseCsv(texte).slice(1); }

// --- Analyseur CSV ------------------------------------------------------------------
test('parseCsv : guillemets, virgules, point-virgule, retour a la ligne dans un champ', () => {
  const r = C.parseCsv('a,"b;c,d","e ""x"" f","l1\nl2"\n');
  assert.deepEqual(r, [['a', 'b;c,d', 'e "x" f', 'l1\nl2']]);
});
test('parseCsv : CRLF, ligne vide finale ignoree, champ vide conserve', () => {
  assert.deepEqual(C.parseCsv('a,,c\r\n\r\nd,e,f'), [['a', '', 'c'], ['d', 'e', 'f']]);
});
test('parseCsv : guillemet non ferme leve une erreur', () => {
  assert.throws(() => C.parseCsv('a,"b'));
});
test('echapperCsv : cite seulement si necessaire', () => {
  assert.equal(C.echapperCsv('abc'), 'abc');
  assert.equal(C.echapperCsv('a,b'), '"a,b"');
  assert.equal(C.echapperCsv('a"b'), '"a""b"');
});

// --- Comparaison -------------------------------------------------------------------
test('fichiers identiques : tout est identique, aucun ecart', () => {
  const r = lancer(jeuIdentique());
  assert.equal(r.status, 0);
  for (const p of ['EOS', 'FANZONE']) {
    const l = lignesCsv(r.lire(`ENG04_ECARTS_${p}_20991231.csv`));
    assert.equal(l.length, 3);
    assert.ok(l.every((x) => x[2] === 'identique' && x[5] === ''));
  }
});

test('cle d un seul cote : recette_seule et production_seule', () => {
  const rec = csv([...COMMUN, ['02_relations', 'public.seule_r', 'type=r']]);
  const prd = csv([...COMMUN, ['02_relations', 'public.seule_p', 'type=r']], { recette: false });
  const r = lancer(jeuIdentique({ 'eos-recette': rec, 'eos-production': prd }));
  assert.equal(r.status, 0);
  const l = lignesCsv(r.lire('ENG04_ECARTS_EOS_20991231.csv'));
  const par = Object.fromEntries(l.map((x) => [x[1], x[2]]));
  assert.equal(par['public.seule_r'], 'recette_seule');
  assert.equal(par['public.seule_p'], 'production_seule');
  assert.equal(par['public.t1'], 'identique');
});

test('attribut different : liste des attributs, ordre binaire', () => {
  const rec = csv([['07_fonctions', 'public.f()', `security_definer=true;volatilite=v;corps_md5=${MD5A}`], ...COMMUN]);
  const prd = csv([['07_fonctions', 'public.f()', `security_definer=false;volatilite=v;corps_md5=${MD5B}`], ...COMMUN], { recette: false });
  const r = lancer(jeuIdentique({ 'eos-recette': rec, 'eos-production': prd }));
  const l = lignesCsv(r.lire('ENG04_ECARTS_EOS_20991231.csv'));
  const f = l.find((x) => x[1] === 'public.f()');
  assert.equal(f[2], 'different');
  assert.equal(f[3], 'corps_md5;security_definer');
});

test('attributsDifferents : attribut present d un seul cote, valeur avec = interne', () => {
  assert.deepEqual(C.attributsDifferents('a=1;b=x=y', 'a=1;b=x=z;c=2'), ['b', 'c']);
  assert.deepEqual(C.attributsDifferents('true', 'false'), ['valeur']);
  assert.deepEqual(C.attributsDifferents('a=1;b', 'a=1;b'), []);
});

test('valeurs entre guillemets avec ; et , : lues et comparees', () => {
  const v1 = 'reglages=search_path=public,extensions;config=a;b';
  const rec = csv([['12_roles', 'r1', v1], ...COMMUN]);
  const prd = csv([['12_roles', 'r1', v1.replace('extensions', 'autre')], ...COMMUN], { recette: false });
  const r = lancer(jeuIdentique({ 'eos-recette': rec, 'eos-production': prd }));
  assert.equal(r.status, 0);
  const l = lignesCsv(r.lire('ENG04_ECARTS_EOS_20991231.csv'));
  const x = l.find((y) => y[1] === 'r1');
  assert.equal(x[2], 'different');
  assert.equal(x[3], 'reglages');
});

test('BOM et CRLF toleres, resultat identique au fichier propre', () => {
  const lf = lancer(jeuIdentique());
  const rec = csv(COMMUN, { eol: '\r\n', bom: true });
  const prd = csv(COMMUN, { recette: false, eol: '\r\n', bom: true });
  const crlf = lancer(jeuIdentique({ 'eos-recette': rec, 'eos-production': prd, 'fanzone-recette': rec, 'fanzone-production': prd }));
  assert.equal(crlf.status, 0);
  assert.equal(crlf.lire('ENG04_ECARTS_EOS_20991231.csv'), lf.lire('ENG04_ECARTS_EOS_20991231.csv'));
});

test('lignes non CSV en tete (SET) ignorees', () => {
  const rec = csv(COMMUN, { avant: 'SET\n' });
  const r = lancer(jeuIdentique({ 'eos-recette': rec }));
  assert.equal(r.status, 0);
});

test('determinisme : deux executions donnent des sorties identiques octet pour octet', () => {
  const rec = csv([...COMMUN, ['02_relations', 'public.z', 'type=r'], ['02_relations', 'public.A', 'type=r'], ['02_relations', 'public.a', 'type=r']]);
  const jeu = jeuIdentique({ 'eos-recette': rec });
  const a = lancer(jeu);
  const b = lancer(jeu);
  for (const n of fs.readdirSync(a.sortie)) {
    assert.ok(fs.readFileSync(path.join(a.sortie, n)).equals(fs.readFileSync(path.join(b.sortie, n))), n);
  }
});

test('tri binaire (majuscules avant minuscules)', () => {
  const rec = csv([...COMMUN, ['02_relations', 'public.z', 'type=r'], ['02_relations', 'public.A', 'type=r'], ['02_relations', 'public.a', 'type=r']]);
  const r = lancer(jeuIdentique({ 'eos-recette': rec }));
  const cles = lignesCsv(r.lire('ENG04_ECARTS_EOS_20991231.csv')).map((x) => x[1]);
  assert.deepEqual(cles.filter((c) => /^public\.[Aaz]$/.test(c)), ['public.A', 'public.a', 'public.z']);
});

test('aucune valeur de la section 00 dans les sorties ; section 00 non comparee', () => {
  const rec = csv(COMMUN, { ctxExtra: [['00_contexte', 'autre', 'VALEUR_00_RECETTE']] });
  const prd = csv(COMMUN, { recette: false, ctxExtra: [['00_contexte', 'autre', 'VALEUR_00_PROD']] });
  const r = lancer(jeuIdentique({ 'eos-recette': rec, 'eos-production': prd }));
  assert.equal(r.status, 0);
  for (const n of fs.readdirSync(r.sortie)) {
    const t = fs.readFileSync(path.join(r.sortie, n), 'utf8');
    for (const interdit of ['ROLE_SYNTH_SECRET', '2099-01-01', 'VALEUR_00', '160000', '00_contexte,']) assert.ok(!t.includes(interdit), `${n} contient ${interdit}`);
  }
  assert.ok(!lignesCsv(r.lire('ENG04_ECARTS_EOS_20991231.csv')).some((x) => x[0] === '00_contexte'));
});

test('version_serveur : seulement identique ou different, sans valeur', () => {
  const rec = csv(COMMUN);
  const prd = csv(COMMUN, { recette: false }).replace('160000', '150000');
  const r = lancer(jeuIdentique({ 'eos-production': prd }));
  assert.match(r.lire('ENG04_SYNTHESE_20991231.md'), /EOS[\s\S]*serveur[^\n]*: different\./);
  assert.ok(!r.lire('ENG04_SYNTHESE_20991231.md').includes('150000'));
  void rec;
});

// --- Pertinence --------------------------------------------------------------------
test('pertinence : inventaire, droits, section 17, hors inventaire', () => {
  assert.equal(C.pertinence('03_colonnes', 'public.nils_orch_tours.statut'), 'pertinente_alpha');
  assert.equal(C.pertinence('08_droits_relations', 'public.carnet_joueur|anon|SELECT'), 'pertinente_alpha');
  assert.equal(C.pertinence('10_droits_fonctions', 'public._nils_fiche_active_compte(uuid)|PUBLIC|EXECUTE'), 'pertinente_alpha');
  assert.equal(C.pertinence('11_politiques', 'public.nils_orch_tours.p_lecture_conducteur'), 'pertinente_alpha');
  assert.equal(C.pertinence('07_fonctions', 'public.proto_diagnostic(uuid)'), 'pertinente_alpha');
  assert.equal(C.pertinence('17_objets_alpha', 'role:-.x'), 'pertinente_alpha');
  assert.equal(C.pertinence('03_colonnes', 'public.autre.c'), 'hors_alpha');
  assert.equal(C.pertinence('03_colonnes', 'public.nils_orch_tours_x.c'), 'hors_alpha');
  assert.equal(C.pertinence('12_roles', 'nils_conducteur_lecture'), 'hors_alpha');
  assert.equal(C.pertinence('16_extensions', 'pg_cron'), 'hors_alpha');
});

test('ecarts connus et nouveau : EC-05, EC-06, EC-02, EC-12 ; le reste pertinent est nouveau', () => {
  const rec = csv([...COMMUN,
    ['02_relations', 'public.nils_environnement_recette', 'type=r'],
    ['17_objets_alpha', 'relation:public.nils_environnement_recette', 'true'],
    ['07_fonctions', 'public.carnet_lire_pour_tour(text, bigint, uuid)', 'genre=f'],
    ['17_objets_alpha', 'role:-.nils_lecture_appel', 'true'],
    ['02_relations', 'public.kg_reglage', 'type=r'],
  ]);
  const prd = csv([...COMMUN,
    ['17_objets_alpha', 'relation:public.nils_environnement_recette', 'false'],
    ['17_objets_alpha', 'role:-.nils_lecture_appel', 'false'],
    ['16_extensions', 'pg_cron', 'version=1'],
    ['02_relations', 'public.kg_reglage', 'type=v'],
  ], { recette: false });
  const r = lancer(jeuIdentique({ 'eos-recette': rec, 'eos-production': prd }));
  const m = Object.fromEntries(lignesCsv(r.lire('ENG04_ECARTS_EOS_20991231.csv')).map((x) => [x[0] + '|' + x[1], x]));
  assert.equal(m['02_relations|public.nils_environnement_recette'][5], 'EC-05');
  assert.equal(m['17_objets_alpha|relation:public.nils_environnement_recette'][5], 'EC-05');
  assert.equal(m['07_fonctions|public.carnet_lire_pour_tour(text, bigint, uuid)'][5], 'EC-06');
  assert.equal(m['17_objets_alpha|role:-.nils_lecture_appel'][5], 'EC-06');
  assert.equal(m['16_extensions|pg_cron'][4], 'hors_alpha');
  assert.equal(m['16_extensions|pg_cron'][5], 'EC-12');
  assert.equal(m['02_relations|public.kg_reglage'][5], 'nouveau');
  // le meme ecart cote FanZone n'est pas EC-06 : projet non concerne
  assert.equal(C.referenceConnue('FANZONE', '07_fonctions', 'public.carnet_lire_pour_tour(text, bigint, uuid)', 'recette_seule', []), '');
  // EC-06 ne couvre pas un ecart "different"
  assert.equal(C.referenceConnue('EOS', '07_fonctions', 'public.carnet_lire_pour_tour(text, bigint, uuid)', 'different', ['corps_md5']), '');
});

test('EC-02 : schema pro seulement en production FanZone', () => {
  assert.equal(C.referenceConnue('FANZONE', '02_relations', 'pro.classement', 'production_seule', []), 'EC-02');
  assert.equal(C.referenceConnue('EOS', '02_relations', 'pro.classement', 'production_seule', []), '');
  assert.equal(C.referenceConnue('FANZONE', '02_relations', 'pro.classement', 'recette_seule', []), '');
});

test('EC-07 : statut, defaut seulement ; autre attribut = nouveau', () => {
  assert.equal(C.referenceConnue('EOS', '03_colonnes', 'public.nils_orch_tours.statut', 'different', ['defaut_md5']), 'EC-07');
  assert.equal(C.referenceConnue('EOS', '03_colonnes', 'public.nils_orch_tours.statut', 'different', ['type']), '');
});

// --- Controles K-1 a K-6 -----------------------------------------------------------
function echecAttendu(contenuRecetteEos, code, cle) {
  const r = lancer(jeuIdentique({ 'eos-recette': contenuRecetteEos }));
  assert.equal(r.status, code, r.stderr);
  const ctl = r.lire('ENG04_CONTROLES_20991231.txt');
  assert.match(ctl, new RegExp(`EOS_RECETTE[^\\n]*\\n(  K-[1-6][^\\n]*\\n)*  ${cle} : ECHEC`));
  assert.ok(!fs.existsSync(path.join(r.sortie, 'ENG04_ECARTS_EOS_20991231.csv')), 'pas de comparaison apres rejet');
  return { r, ctl };
}

test('K-1 : en-tete incorrect -> rejet', () => { echecAttendu(csv(COMMUN, { entete: 'section,cle,valeur' }), 2, 'K-1'); });
test('K-1 : ligne a 3 champs -> rejet', () => { echecAttendu(csv(COMMUN) + 'a,b,c\n', 2, 'K-1'); });
test('K-2 : format different -> rejet', () => { echecAttendu(csv(COMMUN, { format: 'ENG04-SQL-v0' }), 2, 'K-2'); });
test('K-3 : export tronque -> rejet', () => { echecAttendu(csv(COMMUN, { total: 99 }), 2, 'K-3'); });
test('K-4 : fichier RECETTE avec marqueur false -> rejet', () => { echecAttendu(csv(COMMUN, { recette: false }), 2, 'K-4'); });
test('K-4 : fichier PRODUCTION avec marqueur true -> rejet', () => {
  const r = lancer(jeuIdentique({ 'eos-production': csv(COMMUN, { recette: true }) }));
  assert.equal(r.status, 2);
  assert.match(r.lire('ENG04_CONTROLES_20991231.txt'), /EOS_PRODUCTION[^\n]*\n(  K-[1-6][^\n]*\n)*  K-4 : ECHEC/);
});
test('K-5 : cle en double -> rejet', () => {
  // le total annonce est coherent avec le nombre de lignes : seul K-5 echoue
  echecAttendu(csv([...COMMUN, ['02_relations', 'public.t1', 'type=r;rls=false']]), 2, 'K-5');
});

for (const [nom, valeur] of [
  ['uuid', 'ref=123e4567-e89b-12d3-a456-426614174000'],
  ['adresse', 'proprietaire=jean.dupont@exemple.test'],
  ['16 chiffres', 'taille=1234567890123456'],
]) {
  test(`K-6 : ${nom} hors section 00 -> arret (code 3), valeur non reproduite`, () => {
    const rec = csv([['03_colonnes', 'public.t1.c1', valeur], ...COMMUN]);
    const { r, ctl } = echecAttendu(rec, 3, 'K-6');
    const tout = ctl + r.stderr + r.stdout;
    assert.ok(!tout.includes(valeur.split('=')[1]));
    assert.ok(!/123e4567|dupont|1234567890123456/.test(tout));
    assert.match(ctl, /K-6 ligne \d+ section 03_colonnes nature/);
  });
}

test('K-6 : le motif dans une cle est aussi detecte', () => {
  const rec = csv([['02_relations', 'public.t_123e4567-e89b-12d3-a456-426614174000', 'type=r'], ...COMMUN]);
  echecAttendu(rec, 3, 'K-6');
});

test('K-6 : empreinte *_md5 avec longue suite de chiffres permise ; section 00 exemptee', () => {
  const rec = csv([['03_colonnes', 'public.t1.c2', `type=text;defaut_md5=${MD5_CHIFFRES}`], ...COMMUN],
    { ctxExtra: [['00_contexte', 'sonde', 'x@y.example 123e4567-e89b-12d3-a456-426614174000 1234567890123456789']] });
  const r = lancer(jeuIdentique({ 'eos-recette': rec }));
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!r.lire('ENG04_CONTROLES_20991231.txt').includes('ECHEC'));
});

test('K-6 : une suite de 16 chiffres hors attribut md5 est detectee meme a cote d un md5', () => {
  const rec = csv([['03_colonnes', 'public.t1.c1', `defaut_md5=${MD5A};n=1234567890123456`], ...COMMUN]);
  echecAttendu(rec, 3, 'K-6');
});

// --- Criteres C-1 a C-4 ------------------------------------------------------------
test('C-2, C-3, C-4 : evaluation sur la section 17 des recettes', () => {
  const keysC2 = C.CRITERES['C-2'].cles.map((c) => ['17_objets_alpha', c, 'true']);
  const keysC3 = C.CRITERES['C-3'].cles.map((c) => ['17_objets_alpha', c, 'true']);
  const keysC4 = C.CRITERES['C-4'].cles.map((c) => ['17_objets_alpha', c, 'true']);
  const eosR = csv(keysC2.concat(keysC4.slice(0, 3)));  // C-4 incomplet : un role manque
  const fzR = csv(keysC3);
  const eosP = csv([], { recette: false });
  const fzP = csv([], { recette: false });
  const r = lancer({ 'eos-recette': eosR, 'eos-production': eosP, 'fanzone-recette': fzR, 'fanzone-production': fzP });
  assert.equal(r.status, 0, r.stderr);
  const s = r.lire('ENG04_SYNTHESE_20991231.md');
  assert.match(s, /C-1 [^\n]*: oui/);
  assert.match(s, /C-2 [^\n]*: oui/);
  assert.match(s, /C-3 [^\n]*: oui/);
  assert.match(s, /C-4 [^\n]*: non - non vrai : `role:-\.nils_lecture_proprietaire`=absente/);
});

test('C-1 : non quand un fichier est rejete (pas de synthese)', () => {
  const r = lancer(jeuIdentique({ 'fanzone-production': csv(COMMUN, { total: 1 }) }));
  assert.equal(r.status, 2);
  assert.ok(!fs.existsSync(path.join(r.sortie, 'ENG04_SYNTHESE_20991231.md')));
});

test('synthese : comptes par section et par classe, liste pertinente_alpha avec nouveau', () => {
  const rec = csv([...COMMUN, ['02_relations', 'public.kg_reglage', 'type=r'], ['02_relations', 'public.autre', 'type=r']]);
  const r = lancer(jeuIdentique({ 'eos-recette': rec }));
  const s = r.lire('ENG04_SYNTHESE_20991231.md');
  assert.match(s, /\| 02_relations \| 1 \| 2 \| 0 \| 0 \| 3 \|/);
  assert.match(s, /Ecarts pertinente_alpha : 1 \(dont nouveau : 1\)/);
  assert.match(s, /`public\.kg_reglage` : recette_seule ; reference : nouveau/);
  assert.ok(!s.includes('public.autre`'));
});

test('synthese : droits regroupes par objet et role, compte reste par ligne', () => {
  const rec = csv([...COMMUN,
    ['08_droits_relations', 'public.kg_reglage|anon|SELECT', 'avec_grant=false'],
    ['08_droits_relations', 'public.kg_reglage|anon|INSERT', 'avec_grant=false'],
    ['08_droits_relations', 'public.kg_reglage|authenticated|SELECT', 'avec_grant=false']]);
  const r = lancer(jeuIdentique({ 'eos-recette': rec }));
  const s = r.lire('ENG04_SYNTHESE_20991231.md');
  assert.match(s, /Ecarts pertinente_alpha : 3 /);
  assert.match(s, /`public\.kg_reglage\|anon` \[SELECT,INSERT\]|`public\.kg_reglage\|anon` \[INSERT,SELECT\]/);
  assert.match(s, /`public\.kg_reglage\|authenticated` \[SELECT\]/);
});

// --- Interface et ecritures --------------------------------------------------------
test('ecriture seulement dans le dossier de sortie ; entrees inchangees', () => {
  const dir = bac();
  const entrees = path.join(dir, 'entrees');
  fs.mkdirSync(entrees);
  const f = ecrireJeu(entrees, jeuIdentique());
  const avant = Object.fromEntries(Object.entries(f).map(([k, p]) => [k, fs.readFileSync(p)]));
  const sortie = path.join(dir, 'sortie');
  const args = [];
  for (const k of Object.keys(f)) args.push('--' + k, f[k]);
  args.push('--sortie', sortie, '--date', '20991231');
  const res = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', cwd: dir });
  assert.equal(res.status, 0);
  assert.deepEqual(fs.readdirSync(dir).sort(), ['entrees', 'sortie']);
  assert.deepEqual(fs.readdirSync(entrees).sort(), Object.keys(f).map((k) => k + '.csv').sort());
  for (const [k, p] of Object.entries(f)) assert.ok(fs.readFileSync(p).equals(avant[k]));
  assert.deepEqual(fs.readdirSync(sortie).sort(), [
    'ENG04_CONTROLES_20991231.txt', 'ENG04_ECARTS_EOS_20991231.csv', 'ENG04_ECARTS_FANZONE_20991231.csv', 'ENG04_SYNTHESE_20991231.md']);
});

test('arguments : manquant, inconnu ou date invalide -> code 64', () => {
  for (const args of [[], ['--date', '2099'], ['--eos-recette']]) {
    const r = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
    assert.equal(r.status, 64);
  }
  const r = lancer(jeuIdentique(), 'demain');
  assert.equal(r.status, 64);
});

test('import du module sans effet de bord (aucun fichier, aucune sortie)', () => {
  const dir = bac();
  const helper = path.join(path.dirname(fileURLToPath(import.meta.url)), 'importer_seulement.mjs');
  const res = spawnSync(process.execPath, [helper], { cwd: dir, encoding: 'utf8' });
  assert.equal(res.status, 0);
  assert.equal(res.stdout + res.stderr, '');
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('empreinte SHA-256 des entrees dans le fichier de controles', () => {
  const r = lancer(jeuIdentique());
  const attendu = C.lireReleve(r.f['eos-recette'], 'recette').sha256;
  assert.match(r.lire('ENG04_CONTROLES_20991231.txt'), new RegExp('sha256=' + attendu));
  assert.match(attendu, /^[0-9a-f]{64}$/);
});
