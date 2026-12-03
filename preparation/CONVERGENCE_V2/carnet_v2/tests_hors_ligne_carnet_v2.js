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

// ---- Jetons (D-200) : constantes de fixture pour les deux sessions lues (a-f1, a-f2), égales à la table fermée de l'appelant ; jeton de la session témoin b-f1 généré à l'exécution.
// Les valeurs sont lues dans les sources, jamais écrites ici ni affichées. Aucune valeur de fixture SYNTH-E1 reprise.
const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const NOMS = ['ja1', 'ja2', 'jb1'], CONSTS = ['ja1', 'ja2'];
const generes = t => [...t.matchAll(/^ (j[ab]\d) constant uuid := gen_random_uuid\(\);$/gm)].map(m => m[1]);
const constantes = t => [...t.matchAll(/^ (j[ab]\d) constant uuid := '([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})';$/gm)].map(m => [m[1], m[2]]);
const e1 = fs.readFileSync(path.join(DEPOT, 'docs', 'reference', 'patrimoine', 'integration_mnemo_e1', 'M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql'), 'utf8');
const anciens = new Set((e1.match(uuid) || []).map(v => v.toLowerCase()));
const decl = constantes(A), VALEURS = decl.map(d => d[1]);
attendu('jetons des deux sessions lues : deux constantes (ja1, ja2) ; jeton du témoin b-f1 (jb1) généré à l\'exécution ; rien de cela dans le retrait ni la fumée', [A, AX].every(t => constantes(t).map(d => d[0]).join() === CONSTS.join() && JSON.stringify(constantes(t)) === JSON.stringify(decl) && generes(t).join() === 'jb1' && (t.match(/gen_random_uuid\(\)/g) || []).length === 1) && [R, RX, F].every(t => !/gen_random_uuid|\bj[ab]\d\b/.test(sansCom(t))));
attendu('une session en cours par jeton : trois jetons distincts employés ; chaque variable sur sa session et son membre synthétiques', etats.map(e => e[4]).sort().join() === NOMS.join() && etats.map(e => [e[4], e[1], e[2]].join(':')).sort().join() === 'ja1:s-e1-v2-a-f1:ma,ja2:s-e1-v2-a-f2:ma,jb1:s-e1-v2-b-f1:mb');
const fiches = [...A.matchAll(/^ f[ab]\d constant text := '([0-9a-f-]{36})';/gm)].map(m => m[1]);
const compte = (t, v) => t.toLowerCase().split(v.toLowerCase()).length - 1;
attendu('emplacements admis : dans les applications, les seuls UUID sont les trois fiches et les deux constantes, chacune écrite une seule fois (sa déclaration) ; retrait et fumée : fiches seules ; aucune chaîne de 32 hexadécimaux', fiches.length === 3 && VALEURS.length === 2 && [A, AX].every(t => (t.match(uuid) || []).every(v => fiches.includes(v) || VALEURS.includes(v)) && VALEURS.every(v => compte(t, v) === 1)) && [R, RX, F].every(t => (t.match(uuid) || []).every(v => fiches.includes(v))) && [A, AX, R, RX, F].every(t => !/[0-9a-f]{32}/i.test(t)));
attendu('constantes visiblement synthétiques (forme UUID, au moins 16 zéros sur 32), distinctes entre elles, des fiches et de tout UUID de M2_01', VALEURS.length === 2 && new Set(VALEURS).size === 2 && VALEURS.every(v => (v.replace(/-/g, '').match(/0/g) || []).length >= 16 && !fiches.includes(v) && !anciens.has(v.toLowerCase())));
const CAMP = path.join(DEPOT, 'preparation', 'K2', 'campagnes');
const codesApp = JSON.parse(fs.readFileSync(path.join(CAMP, 'codes_noeuds_campagne.json'), 'utf8'));
const table = [...codesApp["Préparer l'appel"].matchAll(/\b(\w+): \{ session_id: '([^'\n]*)', tour_id: (\d+), jeton: '([^'\n]*)' \}/g)].filter(m => m[2].startsWith('s-e1-v2-'));
attendu('table fermée de l\'appelant = scripts : un profil par session lue (a-f1, a-f2), même session, même tour en cours, même constante ; aucun profil pour le témoin b-f1', table.length === 2 && CONSTS.every(n => { const e = etats.find(x => x[4] === n); const l = e && table.filter(m => m[2] === e[1]); const d = decl.find(x => x[0] === n); return !!d && l.length === 1 && l[0][3] === e[3] && l[0][4] === d[1]; }));
const lot = f => fs.readFileSync(path.join(DEPOT, 'preparation', f), 'utf8');
const SANS_JETON = ['K2/campagnes/noeuds/garde.js', 'K2/campagnes/noeuds/mesurer.js', 'K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt', 'K2/campagnes/NOTE_APPELANT_CAMPAGNE.md', 'K2/campagnes/tests_hors_ligne_app4.js', 'K2/campagnes/tests_hors_ligne_app4_acces.ps1', 'CONVERGENCE_V2/carnet_v2/tests_hors_ligne_carnet_v2.js', 'CONVERGENCE_V2/E0-D1-D3_rapport.md'];
const AVEC_JETON = ['K2/campagnes/noeuds/preparer.js', 'K2/campagnes/codes_noeuds_campagne.json', 'K2/campagnes/workflow_appelant_campagne.json'];
attendu('hors scripts : les constantes ne sont que dans la table et l\'appelant construit (une fois chacune) ; absentes, avec et sans tirets, des autres fichiers du lot', VALEURS.length === 2 && AVEC_JETON.every(f => VALEURS.every(v => compte(lot(f), v) === 1)) && SANS_JETON.every(f => VALEURS.every(v => compte(lot(f), v) === 0 && compte(lot(f), v.replace(/-/g, '')) === 0)));
attendu('accès borné à la recette : les trois gardes précèdent toute écriture ; seuls membres écrits : SYNTH-V2-A et SYNTH-V2-B', [A, AX].every(t => { const c = sansCom(t), i = c.indexOf('insert into'); return i > 0 && ['nils_environnement_recette', 'supervision.ia_tarifs', "current_user <> 'postgres'"].every(g => c.indexOf(g) > 0 && c.indexOf(g) < i) && /\n ma  constant text := 'SYNTH-V2-A';\n mb  constant text := 'SYNTH-V2-B';\n/.test(t) && !/SYNTH-(?!V2|MEM-R2|E1|EX-A)/.test(c); }));
attendu('jetons jamais affichés : chaque nom sert à sa déclaration et aux deux insertions seulement, dans aucun raise', [A, AX].every(t => { const code = sansTexte(t); return NOMS.every(n => (code.match(new RegExp('\\b' + n + '\\b', 'g')) || []).length === 3) && !/raise\s+(exception|notice|warning|info|log|debug)\b[^;]*(\bj[ab]\d\b|jeton)/i.test(code) && !/\braise\s+(notice|warning|info|log|debug)\b/i.test(code); }));
attendu('aucun identifiant ni jeton de M2_01 repris dans les scripts V2', anciens.size > 0 && [A, AX, R, RX, F].every(t => (t.match(uuid) || []).every(v => !anciens.has(v.toLowerCase()))));

// ---- Fumée
const f = sansTexte(F);
attendu('fumée : une seule instruction SELECT, aucune écriture ni droit', (f.match(/;/g) || []).length === 1 && /^\s*with\b/i.test(f) && !/\b(insert|update|delete|grant|revoke|create|alter|drop|truncate|do|set)\b/i.test(f));
attendu('fumée : ni jeton ni contenu de carnet en sortie, aucun appel de la fonction de lecture', (F.match(uuid) || []).length === 0 && !/\b(bloc_chat|bloc_complet)\b/.test(f) && !/carnet_lire_pour_tour\s*\(/.test(f) && (f.match(/jeton_tour/g) || []).length === 1 && /t\.jeton = e\.jeton_tour/.test(f));

console.log('\n' + ok + ' OK, ' + ko + ' échec(s)');
process.exit(ko ? 1 : 0);
