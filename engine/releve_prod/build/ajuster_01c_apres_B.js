// REL-01c (D-494) : variante « après INC-DROITS B » de 01c et de son retour, dérivée des fichiers CORE. Hors ligne.
//   node ajuster_01c_apres_B.js           écrit les deux SQL et EMPREINTES_01c_apres_B.txt (échec si l'un existe)
//   node ajuster_01c_apres_B.js --verif   régénère en mémoire, compare, n'écrit rien
// Aucun SQL n'est exécuté. Le paquet CORE n'est que lu.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const R = path.resolve(__dirname, '..');
const CORE = 'C:\\NILS\\depot_cartes\\core\\consultation\\corrections';
const BASE = '20261204_01c_fanzone_definer_sans_public_';
const SRC_ALLER = path.join(CORE, 'migrations', BASE + 'NON_APPLIQUEE.sql');
const SRC_RETOUR = path.join(CORE, 'migrations', BASE + 'RETOUR.sql');
const ALLER = path.join(R, BASE + 'apres_B_NON_APPLIQUEE.sql');
const RETOUR = path.join(R, BASE + 'apres_B_RETOUR.sql');
const EMPREINTES = path.join(R, 'EMPREINTES_01c_apres_B.txt');
const B = ['public.maj_hole_stats_licences(text[],integer)', 'public.supprimer_competition(text,text)'];

const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

// Les sources doivent être celles que CORE a empreintes.
const declarees = fs.readFileSync(path.join(CORE, 'SHA256_CORRECTIONS.txt'), 'utf8');
for (const f of [SRC_ALLER, SRC_RETOUR]) {
  assert.ok(declarees.includes(sha(f) + '  ./migrations/' + path.basename(f)), 'source différente de SHA256_CORRECTIONS : ' + f);
}

// Remplacement exact : le motif doit être présent le nombre de fois annoncé.
function remplacer(texte, avant, apres, fois) {
  const morceaux = texte.split(avant);
  assert.equal(morceaux.length - 1, fois, 'motif attendu ' + fois + ' fois : ' + avant);
  return morceaux.join(apres);
}

let aller = fs.readFileSync(SRC_ALLER, 'utf8');
const retourSrc = fs.readFileSync(SRC_RETOUR, 'utf8');

// 1. En-tête de l'aller
aller = remplacer(aller, '(M1)\n', '(M1), APRÈS INC-DROITS B\n', 1);
aller = remplacer(aller, `-- Fichier : ${BASE}NON_APPLIQUEE.sql          CORE, 04/12/2026\n`,
  `-- Fichier : ${BASE}apres_B_NON_APPLIQUEE.sql\n` +
  '-- Variante de la 01c de CORE (04/12/2026), DEVOS REL-01c (D-494). À jouer SEULEMENT si le geste B du plan INC-DROITS\n' +
  '-- est fait : public.supprimer_competition(text,text) et public.maj_hole_stats_licences(text[],integer) en sont\n' +
  '-- retirées (aucun droit changé, jamais appelées) ; le précontrôle exige leur état après B.\n', 1);
aller = remplacer(aller, '-- exécutables par PUBLIC ; 38 traitées ici, 6 déclencheurs exclus (voir RELEVE_M1_fanzone_definer_public.md).\n',
  '-- exécutables par PUBLIC ; 36 traitées ici, 2 par le geste B, 6 déclencheurs exclus (voir RELEVE_M1_fanzone_definer_public.md).\n', 1);
aller = remplacer(aller, `-- Retour arrière : ${BASE}RETOUR.sql\n`, `-- Retour arrière : ${BASE}apres_B_RETOUR.sql\n`, 1);

// 2. Les deux signatures sortent des trois listes (précontrôle, accords et retraits, contrôle)
aller = remplacer(aller, `    '${B[0]}',\n`, '', 3);
aller = remplacer(aller, `    '${B[1]}',\n`, '', 3);

// 3. Précontrôle : état attendu après B, dans le même bloc, avant toute instruction de droits
aller = remplacer(aller,
  '  end loop;\n  if cardinality(ecarts) > 0 then\n',
  '  end loop;\n' +
  '  -- INC-DROITS, geste B : état attendu sur les deux fonctions, que cette migration ne touche pas\n' +
  '  foreach s in array array[\n' +
  `    '${B[0]}',\n` +
  `    '${B[1]}']\n` +
  '  loop\n' +
  '    p := to_regprocedure(s);\n' +
  "    if p is null then ecarts := ecarts || ('absente : ' || s);\n" +
  '    else\n' +
  "      if has_function_privilege('public', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, PUBLIC a EXECUTE : ' || s); end if;\n" +
  "      if has_function_privilege('anon', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, anon a EXECUTE : ' || s); end if;\n" +
  "      if not has_function_privilege('authenticated', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, authenticated sans EXECUTE : ' || s); end if;\n" +
  "      if not has_function_privilege('service_role', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, service_role sans EXECUTE : ' || s); end if;\n" +
  '    end if;\n' +
  '  end loop;\n' +
  '  if cardinality(ecarts) > 0 then\n', 1);

// 4. Retour
let retour = retourSrc;
retour = remplacer(retour, '-- Retour arrière de 20261204_01c (FanZone). NON APPLIQUÉ.\n',
  '-- Retour arrière de 20261204_01c APRÈS INC-DROITS B (FanZone). NON APPLIQUÉ. Variante DEVOS REL-01c (D-494).\n' +
  `-- Retourne ${BASE}apres_B_NON_APPLIQUEE.sql ; vaut aussi, sur les mêmes 36 fonctions,\n` +
  "-- si la 01c de CORE a été jouée et le geste B fait ensuite. Sans précontrôle : à ne jouer qu'après l'une des deux.\n" +
  "-- Les deux fonctions du geste B n'y figurent pas : ce retour ne leur rend aucun droit, ni à PUBLIC ni à anon.\n", 1);
retour = remplacer(retour, '-- Réaccorde EXECUTE à PUBLIC sur les 38 fonctions,', '-- Réaccorde EXECUTE à PUBLIC sur les 36 fonctions,', 1);
for (const s of B) retour = remplacer(retour, `grant execute on function ${s} to public;\n`, '', 1);

// 5. Contrôles statiques sur les textes produits
const listes = t => [...t.matchAll(/array\[\n([\s\S]*?)\]\n/g)].map(m => [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]));
const src = listes(fs.readFileSync(SRC_ALLER, 'utf8'));
assert.equal(src.length, 3);
for (const l of src) assert.deepEqual(l, src[0]);
assert.equal(src[0].length, 38);
const attendu = src[0].filter(s => !B.includes(s));
assert.equal(attendu.length, 36);
const neuf = listes(aller);
assert.equal(neuf.length, 4);
assert.deepEqual(neuf[0], attendu);
assert.deepEqual(neuf[1], B);
assert.deepEqual(neuf[2], attendu);
assert.deepEqual(neuf[3], attendu);

const instructions = t => t.split('\n').filter(l => l.trim() && !l.trim().startsWith('--'));
const accords = instructions(retour).filter(l => / to public;/.test(l)).map(l => /^grant execute on function (.+) to public;$/.exec(l)[1]);
assert.deepEqual(accords, attendu);
assert.ok(!instructions(retour).some(l => /supprimer_competition|maj_hole_stats_licences/.test(l)), 'le retour cite une fonction du geste B');
// Hors lignes de grant retirées et en-tête, les instructions du retour sont celles de CORE, dans le même ordre.
assert.deepEqual(instructions(retour), instructions(retourSrc).filter(l => !B.some(s => l.includes(s))));

// 6. Écriture ou comparaison
const empreintes = () => [
  ['01c après INC-DROITS B et son retour (NON APPLIQUÉS)', [ALLER, RETOUR]],
  ['Sources CORE (non modifiées)', [SRC_ALLER, SRC_RETOUR]],
  ['Script', [__filename]],
].map(([t, l]) => '# ' + t + '\n' + l.map(f => sha(f) + '  ' + f).join('\n')).join('\n\n') + '\n';

if (process.argv[2] === '--verif') {
  assert.equal(fs.readFileSync(ALLER, 'utf8'), aller, 'ÉCART aller');
  assert.equal(fs.readFileSync(RETOUR, 'utf8'), retour, 'ÉCART retour');
  assert.equal(fs.readFileSync(EMPREINTES, 'utf8'), empreintes(), 'ÉCART empreintes');
  console.log('aucun écart');
} else {
  assert.equal(process.argv[2], undefined, 'argument inconnu');
  for (const f of [ALLER, RETOUR, EMPREINTES]) assert.ok(!fs.existsSync(f), 'existe déjà : ' + f);
  fs.writeFileSync(ALLER, aller, { flag: 'wx' });
  fs.writeFileSync(RETOUR, retour, { flag: 'wx' });
  fs.writeFileSync(EMPREINTES, empreintes(), { flag: 'wx' });
  console.log(empreintes());
}
