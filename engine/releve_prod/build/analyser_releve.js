// REL-AN (D-489) : contrôles des sept relevés de production. Hors ligne : aucune base, aucun réseau ; n'écrit aucun fichier.
//   node analyser_releve.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const g = require('../../mise_en_service/build/generer_02d.js');

const REL = 'C:\\NILS\\depot_cartes\\releve';
const CORE = 'C:\\NILS\\depot_cartes\\core';
const CORR = path.join(CORE, 'consultation', 'corrections');
const ENGINE = path.resolve(__dirname, '..', '..');

const md5 = s => crypto.createHash('md5').update(s, 'utf8').digest('hex');
const sha256 = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const lire = f => fs.readFileSync(f, 'utf8');
const table = f => {
  const l = g.lireCsv(lire(f));
  return { entete: l[0], lignes: l.slice(1).map(c => { if (c.length !== l[0].length) throw new Error('colonnes ' + f); return Object.fromEntries(l[0].map((k, j) => [k, c[j]])); }) };
};
const compacte = s => s.replace(/, /g, ',');
const titre = t => console.log('\n=== ' + t);

for (const base of ['FZ', 'EOS']) {
  titre(base + ' Q1');
  const q = table(path.join(REL, base + '_Q1.csv')).lignes;
  const de = r => q.filter(x => x.rubrique === r);
  console.log('rubriques : ' + [...new Set(q.map(x => x.rubrique))].map(r => r + '=' + de(r).length).join(' '));
  console.log('lecture_seule : ' + de('etat').map(x => x.valeur).join());
  console.log('version : ' + de('version').map(x => x.valeur).join() + ' ; moi : ' + de('moi').map(x => x.objet + ' ' + x.valeur).join());
  console.log('schema_homonyme : ' + de('schema_homonyme').length + ' ; role_homonyme : ' + de('role_homonyme').length);
  console.log('homonymes dans la liste complète des schémas : ' + de('schema').filter(x => ['engine', 'nils_consultation'].includes(x.objet)).length);
  console.log('public_create=true : ' + (de('schema').filter(x => x.valeur.includes('public_create=true')).map(x => x.objet).join() || '(aucun)') + ' sur ' + de('schema').length + ' schémas');
  console.log('public_usage=true : ' + de('schema').filter(x => x.valeur.includes('public_usage=true')).map(x => x.objet).join());
  console.log('extensions : ' + de('extension').map(x => x.objet + ' ' + x.valeur).join(' ; '));
  console.log('relation_public : ' + (de('relation_public').map(x => x.objet + ' [' + x.valeur + ']').join(' ; ') || '(aucune ligne)'));
  console.log('envoi_public : ' + de('envoi_public').length + (de('envoi_public').length ? ' (' + de('envoi_public').map(x => x.objet).join(', ') + ')' : ''));
  console.log('role_connexion : ' + de('role_connexion').map(x => x.objet + (x.valeur.endsWith('true') ? '*' : '')).join(', '));
}

titre('FZ Q2 contre 01c, son retour et le relevé M1');
const texteQ2 = lire(path.join(REL, 'FZ_Q2.csv'));
const q2 = g.lireQ2(texteQ2);
const c2 = g.classer(q2);
const aller = lire(path.join(CORR, 'migrations', '20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql'));
const retour = lire(path.join(CORR, 'migrations', '20261204_01c_fanzone_definer_sans_public_RETOUR.sql'));
const releve = g.lireCsv(lire(path.join(CORR, 'RELEVE_M1_fanzone_definer_public.csv')), ';').slice(1);
const cmp = g.comparerFanzone(texteQ2, aller, lire(path.join(CORR, 'RELEVE_M1_fanzone_definer_public.csv')));
console.log('lignes Q2 : ' + q2.length + ' ; ecrit_m1 : ' + (c2.traitees.length + c2.declencheurs.length) + ' dont déclencheurs ' + c2.declencheurs.length + ' ; traitables : ' + c2.traitees.length);
console.log('comparerFanzone conforme : ' + cmp.conforme + (cmp.ecarts.length ? '\n' + cmp.ecarts.join('\n') : ''));
const listes = [...aller.matchAll(/foreach s in array array\[([\s\S]*?)\]\s*loop/g)].map(m => [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]));
console.log('listes de 01c : ' + listes.map(l => l.length).join('/') + ' ; identiques : ' + listes.every(l => l.join('|') === listes[0].join('|')));
const vues = new Map(c2.traitees.map(r => [compacte(r.fonction), r]));
console.log('ensemble 01c = ensemble Q2 : ' + (listes[0].length === vues.size && listes[0].every(s => vues.has(s))));
const NOMMES = ['anon', 'authenticated', 'service_role'];
let ecartsAcl = 0, ecartsRetour = 0;
const m1 = new Map(releve.map(l => [l[0], l]));
for (const [s, r] of vues) {
  const autres = r.droits.nommes.filter(n => n !== 'postgres').sort();
  const avant = m1.get(s)[1].startsWith('(aucun') ? [] : m1.get(s)[1].split(',').map(x => x.trim()).sort();
  if (autres.join() !== avant.join()) { ecartsAcl++; console.log('ACL (tous rôles hors propriétaire) différente : ' + s + ' Q2=' + autres.join() + ' M1=' + avant.join()); }
  const lignes = retour.split('\n').filter(l => l.includes(' on function ' + s + ' '));
  const g1 = lignes.filter(l => l.startsWith('grant execute') && / to public;/.test(l)).length;
  const rv = lignes.filter(l => l.startsWith('revoke execute')).map(l => l.match(/ from ([^;]+);/)[1].split(', ').sort().join());
  const attendu = NOMMES.filter(n => !r.droits.nommes.includes(n)).join();
  if (g1 !== 1 || (rv[0] || '') !== attendu || rv.length > 1) { ecartsRetour++; console.log('retour 01c incohérent avec Q2 : ' + s); }
}
console.log('écarts d’ACL (tous rôles) : ' + ecartsAcl + ' ; écarts du retour 01c face aux ACL de Q2 : ' + ecartsRetour);
console.log('instructions du retour : ' + retour.split('\n').filter(l => /^(grant|revoke) /.test(l)).length);
for (const r of q2.filter(r => /supprimer_competition|maj_hole_stats_licences/.test(r.fonction))) console.log('INC-DROITS ' + r.fonction + ' ecrit_m1=' + r.ecrit_m1 + ' usage_public=' + r.usage_public + ' anon=' + r.anon + ' acl=' + r.acl);
console.log('ecrit_probable seul, non déclencheur : ' + (c2.a_examiner.map(r => r.fonction).join(' ; ') || '(aucune)'));
console.log('déclencheurs avec ecrit_probable seul : ' + q2.filter(r => r.declencheur && !r.ecrit_m1 && r.ecrit_probable).map(r => r.fonction).join(' ; '));

titre('EOS Q2 et appelants');
const qe = g.lireQ2(lire(path.join(REL, 'EOS_Q2.csv')));
const ce = g.classer(qe);
console.log('lignes : ' + qe.length + ' ; traitées : ' + ce.traitees.length + ' ; déclencheurs écrivants : ' + ce.declencheurs.length + ' ; ecrit_probable seul non déclencheur : ' + ce.a_examiner.length);
for (const r of ce.traitees) console.log('  ' + r.fonction + ' usage_public=' + r.usage_public + ' anon=' + r.anon + ' acl=' + r.acl);
for (const r of qe.filter(r => r.declencheur)) console.log('  déclencheur ' + r.fonction + ' ecrit_m1=' + r.ecrit_m1 + ' ecrit_probable=' + r.ecrit_probable);
console.log('ACL nommant un rôle lab : ' + qe.filter(r => /lab_/.test(r.acl)).map(r => r.fonction).join(' ; '));
console.log('appelants : ' + table(path.join(REL, 'EOS_APPELANTS.csv')).lignes.map(x => x.rolname + ' ' + x.requetes + '/' + x.appels).join(' ; '));

titre('FZ Q3 : 35 signatures de 01 v1.2');
const m01 = lire(path.join(ENGINE, 'identite', 'migrations', '20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql'));
const pre = [...m01.split('-- 0b.')[1].match(/array\[([\s\S]*?)\]\s*loop/)[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
const q3 = table(path.join(REL, 'FZ_Q3.csv')).lignes;
const par = new Map(q3.map(r => [compacte(r.fonction), r]));
const absentes = pre.filter(s => !par.has(s));
console.log('signatures au précontrôle : ' + pre.length + ' ; absentes de Q3 : ' + (absentes.join(' ; ') || '(aucune)'));
const defauts = pre.filter(s => par.has(s)).filter(s => { const r = par.get(s); return !(r.definer === 'true' && r.proprietaire === 'postgres' && r.sql_dyn === 'false' && r.sortant === 'false'); });
console.log('présentes non conformes (definer, postgres, sql_dyn faux, sortant faux) : ' + (defauts.join(' ; ') || '(aucune)'));
console.log('lignes Q3 : ' + q3.length + ' ; sql_dyn vrai : ' + q3.filter(r => r.sql_dyn !== 'false').map(r => r.fonction).join(' ; ') + ' ; sortant non faux : ' + q3.filter(r => r.sortant !== 'false').length);
console.log('propriétaires : ' + [...new Set(q3.map(r => r.proprietaire))].join());

titre('analytics.mon_joueur_id() : lecture octet par octet de core\\02, arrêt à la ligne 6384');
const fd = fs.openSync(path.join(CORE, '02_fonctions_vues_cartes.sql'), 'r');
const un = Buffer.alloc(1);
let ligne = 1; const gardes = [];
while (ligne <= 6384 && fs.readSync(fd, un, 0, 1, null) === 1) {
  if (ligne >= 6373) gardes.push(un[0]);
  if (un[0] === 10) ligne++;
}
fs.closeSync(fd);
const bloc = Buffer.from(gardes).toString('utf8');
console.log('fins de ligne du bloc l.6373-6384 : ' + (bloc.includes('\r\n') ? 'CRLF' : 'LF'));
const comparerDef = (nom, texte, r) => {
  const a = texte.indexOf('$function$'), b = texte.indexOf('$function$', a + 10);
  if (a < 0 || b < 0) throw new Error('délimiteurs : ' + nom);
  const corps = texte.slice(a + 10, b), def = texte.slice(texte.indexOf('CREATE OR REPLACE FUNCTION'), b + 10) + '\n';
  const v = { 'tel quel': s => s, LF: s => s.replace(/\r\n/g, '\n'), CRLF: s => s.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n') };
  const trouve = (s, h) => Object.keys(v).filter(k => md5(v[k](s)) === h);
  return { nom, corps_calcule: md5(corps), corps: trouve(corps, r.empreinte_corps), def: trouve(def, r.empreinte), def_calcule: md5(def) };
};
const mj = comparerDef('analytics.mon_joueur_id()', bloc, par.get('analytics.mon_joueur_id()'));
console.log(JSON.stringify(mj));
console.log('relevé : ' + JSON.stringify(par.get('analytics.mon_joueur_id()')));

titre('nils_calendrier et dépendances : core\\calendrier contre Q3');
const sommes = new Map(lire(path.join(CORE, 'calendrier', 'SHA256_CALENDRIER.txt')).trim().split(/\r?\n/).map(l => { const [h, n] = l.trim().split(/\s+/); return [n.replace(/^\.\//, ''), h]; }));
let total = 0, egaux = 0; const couverts = new Set();
for (const f of ['01_fonctions_calendrier.sql', '02_vues_calendrier.sql']) {
  const p = path.join(CORE, 'calendrier', f);
  console.log(f + ' sha256 conforme à SHA256_CALENDRIER : ' + (sha256(p) === sommes.get(f)));
  const t = lire(p);
  const re = /CREATE OR REPLACE FUNCTION\s+([a-z_]+\.[a-z0-9_]+)\(/g;
  let m;
  while ((m = re.exec(t))) {
    const cands = q3.filter(r => r.fonction.startsWith(m[1] + '('));
    total++;
    if (cands.length !== 1) { console.log('  ' + m[1] + ' : ' + cands.length + ' ligne(s) Q3'); continue; }
    const x = comparerDef(m[1], t.slice(m.index), cands[0]);
    couverts.add(cands[0].fonction);
    const ok = x.corps.length > 0;
    if (ok) egaux++;
    console.log('  ' + cands[0].fonction + ' corps=' + (x.corps.join('/') || 'DIFFÉRENT') + ' définition=' + (x.def.join('/') || 'différente'));
  }
}
console.log('fonctions lues : ' + total + ' ; corps égaux : ' + egaux);
console.log('lignes compagnon ou nils_calendrier de Q3 non couvertes : ' + (q3.filter(r => /^(compagnon\.|public\.nils_calendrier\()/.test(r.fonction) && !couverts.has(r.fonction)).map(r => r.fonction).join(' ; ') || '(aucune)'));

titre('EOS Q3');
const e3 = table(path.join(REL, 'EOS_Q3.csv')).lignes;
for (const [n, h] of [['public.kg_consulter(', '71b9d9b4f83f1a2cd85c6d67628ec6e8'], ['public.kg_apparier(', '8547d04fe97c734b6ad4cb7865031fa7'], ['public.kg_graphe_actif(', '188870cd87ce7a0e06da1a50510eac2c'], ['public.match_coach_chunks_hybrid(', null]]) {
  const r = e3.filter(x => x.fonction.startsWith(n));
  console.log(n + ' lignes=' + r.length + (r.length === 1 ? ' empreinte=' + (h ? r[0].empreinte === h : r[0].empreinte) + ' definer=' + r[0].definer + ' sql_dyn=' + r[0].sql_dyn + ' sortant=' + r[0].sortant + ' ecrit_m1=' + r[0].ecrit_m1 + ' texte=' + (r[0].definition !== 'null') : ''));
}
console.log('lignes : ' + e3.length + ' ; sql_dyn vrai : ' + e3.filter(r => r.sql_dyn !== 'false').length + ' ; sortant vrai : ' + e3.filter(r => r.sortant !== 'false').length);
console.log('definer et ecrit_m1 : ' + e3.filter(r => r.definer === 'true' && r.ecrit_m1 === 'true').map(r => r.fonction).join(' ; '));
