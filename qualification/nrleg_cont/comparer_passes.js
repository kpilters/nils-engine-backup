// NILS ENGINE - QUALYS - QUAL-V041. Comparaison de passes du harnais CONT (sorties JSON de harnais_cont.js v0.2 ou v0.3). Lecture seule.
// Usage : node comparer_passes.js <reference.json> <passe.json> [<passe.json> ...]
//   - regression : cas PASSE dans la reference et, dans une passe, ni PASSE ni echec attendu (cible_D075, corrige_par eteint) ni NON_APPLICABLE ;
//   - changement de statut ou d'ecarts entre la reference et chaque passe (liste) ;
//   - si les deux passes portent des empreintes par tour (--empreintes-tours) : equivalence tour par tour (sortie hors traces.v04, la meme
//     a libelles de version normalises « sortie_vn », requete au modele, appels de competence, traces.v04 normalisee, noeud terminal), par cas ;
//   - chaque difference portant sur autre chose que traces.v04 et les libelles de version est rattachee aux corrections tracees du tour
//     (detail.selection_regles de la passe, si --detail) : « non_expliquees » compte celles sans correction tracee.
// Sortie : JSON sur la sortie standard. Code 0 si aucune regression, 1 sinon.
'use strict';
const fs = require('fs');
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x);
const [fRef, ...fPasses] = process.argv.slice(2);
const ref = lireJson(fRef);
const parId = s => Object.fromEntries(s.resultats.map(r => [r.id, r]));
const R0 = parId(ref);
const nom = s => (s.profil ? s.profil + '/' : '') + s.dossier + ':' + s.mode;   // v0.3 (QUAL-V041-R2) : profil du harnais v0.3 s'il existe
const out = { reference: nom(ref), reference_candidat: ref.candidat_sha256, passes: [], regressions_total: 0 };
const ecartsCanon = r => canon((r.ecarts || []).map(e => ({ tour: e.tour, obs: e.obs, op: e.op, obtenu: e.obtenu })));
const FOND = ['sortie_vn', 'requete', 'capacites', 'terminal'];   // differences de fond (hors traces.v04 et libelles de version)
for (const f of fPasses) {
  const s = lireJson(f);
  const R = parId(s);
  const p = { passe: nom(s), candidat: s.candidat_sha256, arret: s.arret, synthese: s.synthese, regressions: [], changements: [], absents: [], equivalence: null };
  for (const [id, r0] of Object.entries(R0)) {
    const r = R[id];
    if (!r) { p.absents.push(id); continue; }
    if (r0.statut === 'PASSE' && !['PASSE', 'ECHEC_ATTENDU', 'NON_APPLICABLE', 'CIBLE_ATTEINTE'].includes(r.classement || r.statut)) p.regressions.push({ id, reference: r0.statut, passe: r.classement || r.statut, ecarts: r.ecarts });
    if (r0.statut !== r.statut || ecartsCanon(r0) !== ecartsCanon(r)) p.changements.push({ id, reference: r0.classement || r0.statut, passe: r.classement || r.statut });
  }
  const avecEmp = Object.values(R0).some(r => r.empreintes) && Object.values(R).some(r => r.empreintes);
  if (avecEmp) {
    const eq = { cas_compares: 0, tours_compares: 0, tours_identiques: 0, tours_v04_seul: 0, tours_libelles_version_seuls: 0, tours_fond: 0, fond_expliques: 0, fond_non_expliques: 0, differences: [] };
    for (const [id, r0] of Object.entries(R0)) {
      const r = R[id];
      if (!r || !r0.empreintes || !r.empreintes) continue;
      eq.cas_compares++;
      const n = Math.max(r0.empreintes.length, r.empreintes.length);
      for (let i = 0; i < n; i++) {
        eq.tours_compares++;
        const a = r0.empreintes[i] || {}, b = r.empreintes[i] || {};
        const champs = ['sortie', 'sortie_vn', 'requete', 'capacites', 'v04', 'terminal'].filter(k => a[k] !== b[k]);
        if (!champs.length) { eq.tours_identiques++; continue; }
        const fond = champs.filter(k => FOND.includes(k));
        const d = { id, tour: i + 1, champs };
        if (!fond.length) { if (champs.includes('sortie')) eq.tours_libelles_version_seuls++; else eq.tours_v04_seul++; }
        else {
          eq.tours_fond++;
          const det = (r.detail || [])[i] || {};
          d.selection_regles = det.selection_regles || null;
          if (Array.isArray(det.selection_regles) && det.selection_regles.length) eq.fond_expliques++; else { eq.fond_non_expliques++; d.non_expliquee = true; }
        }
        eq.differences.push(d);
      }
    }
    p.equivalence = eq;
  }
  out.regressions_total += p.regressions.length;
  out.passes.push(p);
}
console.log(JSON.stringify(out, null, 1));
process.exit(out.regressions_total ? 1 : 0);
