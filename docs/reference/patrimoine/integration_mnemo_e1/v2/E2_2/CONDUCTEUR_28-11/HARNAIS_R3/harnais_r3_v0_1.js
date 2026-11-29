// NILS — harnais de rejeu R3 v0.1 (hors ligne, sans modèle, sans base). Rejoue un banc multitour sur le module C5 GELÉ (6f8b301c…) + validation N2.
// Usage : node harnais_r3_v0_1.js <entrees_R3.json> <sorties.json>   puis : sha256sum <sorties.json>  -> DÉPÔT AVANT toute communication des attendus.
// Le harnais refuse un fichier d'entrée qui contient des attendus (champs attendu*, expected*, correction*) : CORE ne doit pas les voir.
'use strict';
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const MODULE = path.join(__dirname, '..', 'GEL_C5_v0_1_1', 'c5_module_v0_1_1.js');
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
if (sha(MODULE) !== '6f8b301c5ba6afd805f84ee99683af056a6f2b72e3f85a716942442f1f9d4057') { console.error('MODULE_NON_GELE : empreinte différente, arrêt'); process.exit(2); }
const { comprendre, VERSION } = require(MODULE);
const N2 = require('./validation_n2_v0_1.js');
const [, , fin, fout] = process.argv;
const brut = fs.readFileSync(fin, 'utf8');
if (/"(attendu|attendus|expected|correction|corrige)[a-z_]*"\s*:/i.test(brut)) { console.error('ENTREE_REFUSEE : le fichier contient des attendus ; CORE ne doit recevoir que les entrées'); process.exit(3); }
const banc = JSON.parse(brut);
const res = { harnais: 'nils.c5.harnais_r3@0.1.0', module: VERSION, module_sha256: sha(MODULE), n2: N2.VERSION_N2, n2_sha256: sha(path.join(__dirname, 'validation_n2_v0_1.js')),
  harnais_sha256: sha(__filename), entree_sha256: crypto.createHash('sha256').update(brut).digest('hex'), execute_le: new Date().toISOString(), cas: [] };
for (const cas of banc.cas) {
  let etat = JSON.parse(JSON.stringify(cas.etat_initial || {}));
  const tours = [];
  (cas.tours || []).forEach((tour, i) => {
    if (tour.etat_tour) etat = JSON.parse(JSON.stringify(tour.etat_tour));
    const ctx = N2.contexteLisible(cas, tour, etat);
    let s, err = null;
    try { s = comprendre(String(tour.message || ''), ctx); } catch (e) { err = String(e && e.message || e).slice(0, 200); s = { propositions_core: [], clarification: false, annulee_meme_tour: false, retour_existant: false, mesures: {} }; }
    const valid = N2.valider(cas, etat, s);
    tours.push({ tour: i + 1,
      propositions: s.propositions_core.map(p => ({ rang_op: p.rang_op, nature: p.nature, plafond: p.plafond, valeur: p.valeur || null, restriction: p.restriction || null, referent: p.cible || p.cible_designee || null, regle: p.regle })),
      validation_n2: valid,
      ambiguite: s.clarification ? 'clarification_demandee' : null,
      annulee_meme_tour: !!s.annulee_meme_tour, retour_existant: !!s.retour_existant,
      abstention: s.propositions_core.length === 0 ? (s.clarification ? 'clarification' : (s.annulee_meme_tour ? 'annulation_meme_tour' : ((s.regles || [])[0] || 'aucune_intention_memorielle'))) : null,
      contexte_masque: ctx._masques, erreur: err, duree_us: s.mesures && s.mesures.duree_us });
  });
  res.cas.push({ id: cas.id, tours });
}
fs.writeFileSync(fout, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ cas: res.cas.length, tours: res.cas.reduce((n, c) => n + c.tours.length, 0), sortie_sha256: sha(fout) }));
