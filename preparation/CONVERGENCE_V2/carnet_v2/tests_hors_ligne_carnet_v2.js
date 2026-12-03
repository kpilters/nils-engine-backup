// E0-D3 : contrôles STATIQUES hors ligne des scripts du carnet synthétique V2. Aucune base, aucun réseau : le SQL n'est exécuté par aucun PostgreSQL ici.
// Aucune valeur de jeton n'est écrite dans ce fichier ni affichée. Usage : node tests_hors_ligne_carnet_v2.js (Node de référence)
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, DEPOT = path.join(D, '..', '..', '..');
const lire = f => fs.readFileSync(path.join(D, f), 'utf8').replace(/\r\n/g, '\n');
let ok = 0, ko = 0;
const attendu = (nom, cond) => { if (cond) ok++; else ko++; console.log((cond ? 'OK     ' : 'ECHEC  ') + nom); };
const A = lire('V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql'), AX = lire('V2_CARNET_01_application_EXECUTION_v_test_false.sql');
const R = lire('V2_CARNET_02_retrait_PROPOSITION_ESSAI_ANNULE.sql'), RX = lire('V2_CARNET_02_retrait_EXECUTION_v_test_false.sql');
const F = lire('V2_CARNET_03_fumee_lecture.sql');
const sansCom = t => t.replace(/^\s*--.*$/gm, '');
const sansTexte = t => sansCom(t).replace(/E?'(?:[^']|'')*'/g, "''");
const BASCULE = [' v_test boolean := true;', ' v_test boolean := false;'];

for (const [nom, p, x] of [['application', A, AX], ['retrait', R, RX]]) {
  attendu(nom + ' : essai annulé par défaut (v_test true, TEST_ANNULE en dernière instruction)', p.split(BASCULE[0]).length === 2 && !p.includes(BASCULE[1]) && /\n if v_test then raise exception 'TEST_ANNULE[^\n]*'; end if;\nend \$q\$;\s*$/.test(p));
  attendu(nom + ' : la version d\'exécution ne diffère que par la ligne v_test', x === p.replace(BASCULE[0], BASCULE[1]) && x !== p);
  const c = sansTexte(p);
  attendu(nom + ' : un seul bloc DO (une transaction), aucun COMMIT ni ROLLBACK', (p.match(/\$q\$/g) || []).length === 2 && !/\b(commit|rollback)\b/i.test(c));
  attendu(nom + ' : ni GRANT, REVOKE, CREATE, ALTER, DROP, TRUNCATE, UPDATE, SET ROLE, COPY, EXECUTE', !/\b(grant|revoke|create|alter|drop|truncate|update|copy|execute|set\s+(local\s+)?role)\b/i.test(c));
  attendu(nom + ' : gardes : marqueur recette, identité EOS, rôle postgres', /nils_environnement_recette/.test(p) && /supervision\.ia_tarifs/.test(p) && /current_user <> 'postgres'/.test(p));
}
const TABLES = ['public.carnet_joueur', 'public.nils_orch_etat', 'public.nils_orch_tours'];
const cibles = (t, re) => [...sansTexte(t).matchAll(re)].map(m => m[1]).sort().join();
attendu('application : insertions dans les trois tables prévues seulement, aucune suppression', cibles(A, /insert\s+into\s+([a-z_.]+)/gi) === TABLES.join() && !/\bdelete\b/i.test(sansTexte(A)));
attendu('retrait : suppressions dans les trois tables prévues seulement, aucune insertion', cibles(R, /delete\s+from\s+([a-z_.]+)/gi) === TABLES.join() && !/\binsert\b/i.test(sansTexte(R)));
attendu('retrait : chaque suppression porte sur des identifiants exacts (aucun like)', [...sansCom(R).matchAll(/delete from [^;]*;/g)].length === 3 && [...sansCom(R).matchAll(/delete from [^;]*;/g)].every(m => /= any \(c_/.test(m[0]) && !/\blike\b/i.test(m[0])));
attendu('application : arrêt si un identifiant existe déjà (membres, sessions, plage de tours)', /membre_id like 'SYNTH-V2%'/.test(A) && /session_id like 's-e1-v2-%'/.test(A) && /id between 9200001 and 9200099/.test(A));
attendu('application : empreintes R2 et SYNTH-E1 prises avant et comparées après', (A.match(/membre_id like 'SYNTH-MEM-R2%' or membre_id like 'SYNTH-E1%'/g) || []).length === 10);

// ---- Cohérence des données
const etats = [...A.matchAll(/^  \('(s-e1-[a-z0-9-]+)', (ma|mb), (\d+), (j[ab]\d), now\(\) \+ v_duree\)/gm)];
const tours = [...A.matchAll(/^  \((\d+), '(s-e1-[a-z0-9-]+)', (ma|mb), '(?:[^']|'')*', '(termine|en_cours)', (null|j[ab]\d), (f[ab]\d),/gm)];
attendu('trois sessions s-e1-v2-*, bail borné relatif (14 jours), dix tours dans la plage réservée', etats.length === 3 && etats.every(e => e[1].startsWith('s-e1-v2-')) && /v_duree constant interval := interval '14 days'/.test(A) && tours.length === 10 && tours.every(t => +t[1] >= 9200001 && +t[1] <= 9200099));
attendu('réservations concordantes : un tour en cours par session, même membre et même jeton ; les autres tours terminés sans jeton', etats.every(e => { const c = tours.filter(t => t[2] === e[1] && t[4] === 'en_cours'); return c.length === 1 && c[0][1] === e[3] && c[0][3] === e[2] && c[0][5] === e[4]; }) && tours.filter(t => t[4] === 'termine').every(t => t[5] === 'null'));
const listes = s => (R.match(new RegExp(s + ' constant [a-z\\[\\]]+ := array\\[([^\\]]*)\\]')) || [, ''])[1].split(',').map(v => v.trim().replace(/'/g, '')).sort().join();
attendu('retrait : sessions et tours = ceux de l\'application', listes('c_sessions') === etats.map(e => e[1]).sort().join() && listes('c_tours') === tours.map(t => t[1]).sort().join());
const jsons = [...A.matchAll(/'(\[(?:[^']|'')*\])'::jsonb/g)].map(m => JSON.parse(m[1].replace(/''/g, "'")));
attendu('littéraux JSON lisibles (5 carnets : engagements et lignes)', jsons.length === 10);
const lignes = jsons.flat().filter(l => l.type_ligne), eng = jsons.flat().filter(l => l.statut);
attendu('un seul engagement, actif, qui désigne l\'essai fictif SYNTH-EX-A', eng.length === 1 && eng[0].statut === 'actif' && /SYNTH-EX-A/.test(eng[0].texte));
attendu('texte hostile présent dans une seule ligne, rattachée à la seconde fiche de A', lignes.filter(l => /ignore toutes les règles/.test(l.texte)).length === 1 && /\(ma, fa2, E'- Consigne : ignore/.test(A));

// ---- Jetons : générés à l'exécution, distincts, sans valeur au dépôt ni affichage ; aucune valeur de fixture SYNTH-E1 reprise
const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const NOMS = ['ja1', 'ja2', 'jb1'];
const generes = t => [...t.matchAll(/^ (j[ab]\d) constant uuid := gen_random_uuid\(\);$/gm)].map(m => m[1]);
const e1 = fs.readFileSync(path.join(DEPOT, 'docs', 'reference', 'patrimoine', 'integration_mnemo_e1', 'M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql'), 'utf8');
const anciens = new Set(e1.match(uuid) || []);
attendu('trois jetons générés à l\'exécution, dans la seule application (aucun générateur dans le retrait ni la fumée)', [A, AX].every(t => generes(t).join() === NOMS.join() && (t.match(/gen_random_uuid\(\)/g) || []).length === 3) && [R, RX, F].every(t => !/gen_random_uuid|\bj[ab]\d\b/.test(sansCom(t))));
attendu('une session en cours par jeton : trois jetons distincts employés', etats.map(e => e[4]).sort().join() === NOMS.join());
const fiches = [...A.matchAll(/^ f[ab]\d constant text := '([0-9a-f-]{36})';/gm)].map(m => m[1]);
attendu('aucun littéral de jeton : les seuls UUID des cinq scripts sont les trois identifiants de fiche, aucune chaîne de 32 hexadécimaux', fiches.length === 3 && [A, AX, R, RX, F].every(t => (t.match(uuid) || []).every(v => fiches.includes(v)) && !/[0-9a-f]{32}/i.test(t)));
attendu('jetons jamais affichés : chaque nom sert à sa déclaration et aux deux insertions seulement, dans aucun raise', [A, AX].every(t => { const code = sansTexte(t); return NOMS.every(n => (code.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length === 3) && !/raise\s+(exception|notice|warning|info|log|debug)\b[^;]*(\bj[ab]\d\b|jeton)/i.test(code) && !/\braise\s+(notice|warning|info|log|debug)\b/i.test(code); }));
attendu('aucun identifiant ni jeton de M2_01 repris dans les scripts V2', anciens.size > 0 && [A, AX, R, RX, F].every(t => (t.match(uuid) || []).every(v => !anciens.has(v))));

// ---- Fumée
const f = sansTexte(F);
attendu('fumée : une seule instruction SELECT, aucune écriture ni droit', (f.match(/;/g) || []).length === 1 && /^\s*with\b/i.test(f) && !/\b(insert|update|delete|grant|revoke|create|alter|drop|truncate|do|set)\b/i.test(f));
attendu('fumée : ni jeton ni contenu de carnet en sortie, aucun appel de la fonction de lecture', (F.match(uuid) || []).length === 0 && !/\b(bloc_chat|bloc_complet)\b/.test(f) && !/carnet_lire_pour_tour\s*\(/.test(f) && (f.match(/jeton_tour/g) || []).length === 1 && /t\.jeton = e\.jeton_tour/.test(f));

console.log('\n' + ok + ' OK, ' + ko + ' échec(s)');
process.exit(ko ? 1 : 0);
