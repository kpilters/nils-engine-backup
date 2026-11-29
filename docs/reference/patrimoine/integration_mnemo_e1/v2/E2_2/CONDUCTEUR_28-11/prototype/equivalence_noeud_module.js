// Équivalence : le nœud déposé dans n8n (tel que relu) et le module v0.1.1 rendent les mêmes mesures (hors durée) sur les 87 messages des trois corpus.
const fs = require('fs'); const { comprendre } = require('./c5_module_v0_1_1.js');
const code = fs.readFileSync('noeud_tel_que_depose_n8n.js', 'utf8');
const run = (msg, ctx) => { const $input = { all: () => [{ json: {} }] }; const $ = n => ({ first: () => ({ json: n === 'Appel du conducteur' ? { c5_ombre: true, contexte_c5: ctx } : { message: msg } }) }); return new Function('$input', '$', code)($input, $)[0].json.traces.c5; };
const neutre = (() => { const $input = { all: () => [{ json: { a: 1 } }] }; const $ = n => ({ first: () => ({ json: {} }) }); return JSON.stringify(new Function('$input', '$', code)($input, $)); })();
let n = 0, ko = 0;
for (const f of ['../CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json', '../CORPUS_COMPLEMENTAIRE_SEC_C5_PREENREGISTRE_28-11_v1.json', '../dependances/resultats_m3.json'])
  for (const c of JSON.parse(fs.readFileSync(f, 'utf8')).cas) { n++; const a = run(c.message, c.contexte || {}); const b = comprendre(c.message, c.contexte || {}).mesures; delete a.duree_ms; delete b.duree_us; if (JSON.stringify(a) !== JSON.stringify(b)) ko++; }
console.log(JSON.stringify({ cas: n, ecarts: ko, sortie_sans_drapeau_identique: neutre === JSON.stringify([{ json: { a: 1 } }]) }));
