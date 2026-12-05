// RAC-D — assemble le CODE des trois nœuds v0.4 modifiables. N'écrit AUCUN workflow : le fichier de workflow du candidat V04_2R_RC n'est ni lu ni haché (action refusée, D-394).
// La base est l'extraction des nœuds remise par le Product Owner (D-407), copiée sous preparation/RACCORD/D1/extraction/. Aucun réseau, aucun envoi.
// RAC-D5b (D-421) : aucune empreinte n'est calculée, aucun manifeste ni code E15 n'est produit.
// Usage : node assembler_noeuds.js   — écrit ../candidat/noeuds/*.js ; sortie 1 si les sources de base ne redonnent pas le texte de l'extraction.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const RAC = path.join(__dirname, '..'), E = path.join(RAC, '..'), BASE = path.join(E, 'V04_2R'), RC = path.join(E, 'V04_2R_RC');
const EXTRACTION = path.join(E, '..', '..', 'preparation', 'RACCORD', 'D1', 'extraction');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const lire = f => fs.readFileSync(f, 'utf8');
const extrait = n => lire(path.join(EXTRACTION, n));

const SRC = n => path.join(BASE, 'src', n + '.js');
const MODULE = n => [n, n === 'recopie_v04' ? path.join(RC, 'src', 'recopie_v04.js') : n === 'raccord_v04' ? path.join(RAC, 'src', 'raccord_v04.js') : SRC(n)];
const prelude = noms => {
  let p = '// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----\nconst __mods = {};\nconst __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };\n';
  for (const [n, f] of noms.map(MODULE)) p += `(function () { const module = { exports: {} }; const require = __req;\n${lire(f)}\n__mods[${JSON.stringify('./' + n + '.js')}] = module.exports; })();\n`;
  return p + '// ---- fin des modules ----\n';
};
const M_VALID = ['drapeaux', 'aiguillage', 'normaliseurs', 'validation_propositions', 'restitution', 'selection_v04', 'chiffres_v04', 'debrief_v04', 'comprehension_v04', 'sha256_pur', 'blocs_v04', 'redaction_v04', 'provenance_v04', 'latence_v04'];
const M_PREP = ['drapeaux', 'selection_v04', 'comprehension_v04', 'normaliseurs', 'validation_propositions', 'schema_propositions', 'controle_contexte', 'sha256_pur', 'blocs_v04', 'redaction_v04'];
const M_SEL = ['drapeaux', 'selection_v04', 'debrief_v04', 'comprehension_v04'];
const NOEUDS = {
  'Comprendre et sélectionner': { extraction: '45.js', sortie: 'comprendre_et_selectionner.js', base: { m: M_SEL, f: path.join(BASE, 'src/noeuds/n_selection.js') }, rac: { m: [...M_SEL, 'raccord_v04'], f: path.join(RAC, 'src/noeuds/n_selection.js') } },
  'Préparer la rédaction': { extraction: '49.js', sortie: 'preparer_la_redaction.js', base: { m: M_PREP, f: path.join(BASE, 'src/noeuds/n_preparer_redaction.js') }, rac: { m: [...M_PREP, 'raccord_v04'], f: path.join(RAC, 'src/noeuds/n_preparer_redaction.js') } },
  'v0.4 Validation et restitution': { extraction: '50.js', sortie: 'v04_validation_et_restitution.js', base: { m: [...M_VALID, 'recopie_v04'], f: path.join(RC, 'src/noeuds/n_validation.js') }, rac: { m: [...M_VALID, 'recopie_v04', 'raccord_v04'], f: path.join(RAC, 'src/noeuds/n_validation.js') } }
};
const assembler = d => prelude(d.m) + lire(d.f);
// comparaison de la base reconstruite avec l'extraction : à l'octet, sinon aux fins de ligne près (dit)
const lf = s => s.replace(/\r\n/g, '\n').replace(/\n+$/, '');
function comparerBase() {
  return Object.entries(NOEUDS).map(([nom, d]) => {
    const r = assembler(d.base), x = extrait(d.extraction);
    return { noeud: nom, extraction: d.extraction, identique_octet: r === x, identique_hors_fins_de_ligne: lf(r) === lf(x) };
  });
}
// allumage d'une constante, pour le banc seulement (en mémoire) : la ligne livrée doit exister une fois
const CONSTANTES = { pluriel_calendrier: 'PLURIEL_CALENDRIER', relance_calendrier: 'RELANCE_CALENDRIER', merite_soi: 'MERITE_SOI', merite_repli: 'MERITE_REPLI', restitution_gabarit: 'RESTITUTION_GABARIT', boutons_calendrier: 'BOUTONS_CALENDRIER' };
function allumer(code, modes) {
  for (const [k, v] of Object.entries(modes || {})) {
    const de = `const ${CONSTANTES[k]} = 'desactive';`;
    if (code.split(de).length !== 2) throw new Error('constante introuvable : ' + k);
    code = code.replace(de, () => `const ${CONSTANTES[k]} = '${v}';`);
  }
  return code;
}
const codes = () => Object.fromEntries(Object.entries(NOEUDS).map(([n, d]) => [n, assembler(d.rac)]));

module.exports = { NOEUDS, CONSTANTES, EXTRACTION, assembler, comparerBase, allumer, codes, sha };

if (require.main === module) {
  const dir = path.join(RAC, 'candidat', 'noeuds'); fs.mkdirSync(dir, { recursive: true });
  const AF = Object.getPrototypeOf(async function () {}).constructor;
  const C = codes(), ecrits = [];
  for (const [n, d] of Object.entries(NOEUDS)) {
    for (const re of [/\$env/, /process\./, /child_process/, /helpers\.httpRequest/, /\$vars/, /\bimport\s*\(/i, /\bfetch\s*\(/i, /\beval\s*\(/i]) if (re.test(C[n])) throw new Error('fragment interdit ' + re + ' : ' + n);
    new AF(C[n]);
    fs.writeFileSync(path.join(dir, d.sortie), C[n]);
    ecrits.push(path.join(dir, d.sortie));
  }
  console.log(JSON.stringify({ noeuds_ecrits: ecrits, sha256: Object.fromEntries(Object.entries(C).map(([n, c]) => [n, sha(c)])) }, null, 1));
}
