// REJEU HORS LIGNE du nœud « Comprendre et sélectionner » (v0.1.8) du conducteur n8n v0.3.2-mem (id crSYXfMwpLb9zhEN).
// Statut des données : SORTIE RÉELLE du code du conducteur (le fichier .js est extrait tel quel du workflow) ; ENTRÉE SIMULÉE (aucun joueur, session vide fabriquée) ; AUCUN appel modèle, AUCUN accès base, aucune écriture.
// Ce que ça mesure : ce que le CODE du conducteur sait lire dans un message isolé, sans état de session ni lecture JEV (le hook JEV « Jev q1.7 » est un stub dans ce nœud).
import fs from 'node:fs';
const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
const code = fs.readFileSync(new URL('./comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js', import.meta.url), 'utf8');
const corpus = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).cas;      // resultats_m3.json (38 cas : id, cat, message, attendu)
const sortie = [];
for (const c of corpus) {
  const entree = { valide: true, message: c.message, historique: [], session: { faits: [], decisions: [], sujet: null }, tour_id: 1, identite: { mode: 'aucune', data_autorisee: false, motif: 'aucune_identite' }, capacites_retirees: [] };
  const $ = (nom) => { if (nom !== "Lire l'appel") throw new Error('nœud inattendu ' + nom); return { first: () => ({ json: entree }) }; };
  let r;
  try { r = await new AsyncFunction('$', code)($); r = r[0].json; }
  catch (e) { sortie.push({ id: c.id, erreur: String(e.message).slice(0, 120) }); continue; }
  sortie.push({ id: c.id, cat: c.cat, message: c.message,
    ops_code: (r.ops_code || []).map(o => ({ op: o.op, cle: o.cle || o.id || o.sujet_id || null, valeur: o.valeur ?? null })),
    appels: (r.appels || []).map(a => a.competence || a.id || a.appel || JSON.stringify(a).slice(0, 60)),
    refuses: (r.refuses || []).length, theme: (r.lecture_code || {}).theme || null });
}
fs.writeFileSync(process.argv[3], JSON.stringify(sortie, null, 1));
const avecOp = sortie.filter(s => (s.ops_code || []).length).length;
console.log(JSON.stringify({ cas: sortie.length, erreurs: sortie.filter(s => s.erreur).length, cas_avec_operation_de_session: avecOp }));
