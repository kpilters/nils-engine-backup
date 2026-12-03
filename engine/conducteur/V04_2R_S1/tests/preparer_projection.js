// NILS — HYB-S1, S1-1 : prépare HORS DÉPÔT une « projection » du candidat S1 où les seules différences ADMISES par HYB-S1 §A.3 sont annulées
// (liste des drapeaux : src/drapeaux.js de la base ; identité : nom de workflow de l'étape 2). Les suites héritées, NON MODIFIÉES, s'exécutent ensuite sur cette copie :
// un échec restant ne vient donc pas de ces deux différences. Aucun attendu n'est touché. Aucun processus lancé, aucun réseau.
// Usage : node preparer_projection.js <dossier_neuf_hors_depot>
'use strict';
const fs = require('fs'), path = require('path');
const S1 = path.join(__dirname, '..'), E2 = path.join(S1, '..'), RACINE = path.join(E2, '..', '..');
const arrivee = process.argv[2];
if (!arrivee) throw new Error('dossier de destination obligatoire');
const D = path.resolve(arrivee);
const dedans = (a, b) => { const r = path.relative(b, a); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); };
if (dedans(D, fs.realpathSync(RACINE))) throw new Error('destination dans le dépôt : refus');
if (fs.existsSync(D) && fs.readdirSync(D).length) throw new Error('destination non vide : refus');
const copier = rel => { const a = path.join(D, rel); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.cpSync(path.join(RACINE, rel), a, { recursive: true }); };
for (const rel of ['engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json', 'engine/conducteur/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json',
  'engine/conducteur/P2A_28-11/plan_87_tours.json', 'engine/conducteur/V04_28-11', 'engine/conducteur/V04_1', 'engine/conducteur/V04_2', 'engine/conducteur/V04_2R_S1', 'preparation/ENG-09/CONTRAT_V042R_v1.md']) copier(rel);
const P = path.join(D, 'engine/conducteur/V04_2R_S1');
fs.copyFileSync(path.join(E2, 'V04_2R', 'src', 'drapeaux.js'), path.join(P, 'src', 'drapeaux.js'));
const A = path.join(P, 'build', 'assembler_candidat.js');
const src = fs.readFileSync(A, 'utf8'), neuf = "'NILS — Conducteur v0.4.2-r-s1-cand (RECETTE, inactif)'";
if (!src.includes(neuf)) throw new Error('nom du candidat S1 introuvable dans l\'assembleur');
fs.writeFileSync(A, src.replace(neuf, "'NILS — Conducteur v0.4.2-r-cand (RECETTE, inactif)'"));
process.argv[2] = path.join(D, 'engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
require(A);
console.log('projection prête ; exécuter : node ' + path.join(P, 'tests', 'run_tests_hors_ligne.js'));
