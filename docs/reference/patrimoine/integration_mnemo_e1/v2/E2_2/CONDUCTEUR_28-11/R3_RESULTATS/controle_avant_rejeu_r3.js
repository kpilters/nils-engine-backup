// NILS — contrôle automatique AVANT rejeu R3 (GO R3 v1.1 §4). Lecture seule : n'écrit que son propre rapport ; ne modifie ni les entrées, ni le harnais, ni le module.
// Usage : node controle_avant_rejeu_r3.js <entrees.json> <rapport_controle.json>   ; code de sortie 0 = rejeu autorisé, 5 = incompatibilité bloquante.
'use strict';
const fs = require('fs'), crypto = require('crypto'), path = require('path');
const [, , fin, fout] = process.argv;
const brut = fs.readFileSync(fin, 'utf8');
const N2 = require(path.join(__dirname, '..', 'HARNAIS_R3', 'validation_n2_v0_1.js'));
const b = JSON.parse(brut), cas = Array.isArray(b.cas) ? b.cas : [];
const bloquants = [], obs = {};
const RX_ATT = /^(attendu|attendus|expected|correction|corrige|solution|reponse_attendue|verdict|note_jev|bareme)/i;
// 1-2. Cas et identifiants
obs.nb_cas = cas.length; obs.nb_ids_distincts = new Set(cas.map(c => c.id)).size;
if (obs.nb_cas !== 100) bloquants.push('nb_cas_different_de_100');
if (obs.nb_ids_distincts !== 100 || cas.some(c => typeof c.id !== 'string' || !c.id)) bloquants.push('identifiants_non_distincts_ou_absents');
// 3-5. Message courant, structures requises, tours exécutables
let tours = 0, toursExec = 0; const manq = {};
const m = (k, id) => { (manq[k] = manq[k] || []).push(id); };
for (const c of cas) {
  if (!c.identite || typeof c.identite !== 'object') m('identite', c.id); else if (!('fiche_active' in c.identite)) m('identite.fiche_active', c.id);
  if (!c.portees || !Array.isArray(c.portees.lecture) || !Array.isArray(c.portees.ecriture)) m('portees.lecture/ecriture', c.id);
  if (c.etat_initial !== undefined && (typeof c.etat_initial !== 'object' || (c.etat_initial.engagements && !Array.isArray(c.etat_initial.engagements)) || (c.etat_initial.restrictions && !Array.isArray(c.etat_initial.restrictions)))) m('etat_initial', c.id);
  for (const e of ((c.etat_initial || {}).engagements || [])) { if (typeof e.cle !== 'string' || typeof e.portee !== 'string') m('engagement.cle/portee', c.id); }
  if (!Array.isArray(c.tours) || !c.tours.length) { m('tours', c.id); continue; }
  for (const t of c.tours) { tours++; if (typeof t.message === 'string' && t.message.trim()) toursExec++; else m('tours[].message', c.id); }
}
obs.tours_fournis = tours; obs.tours_executables = toursExec; obs.structures_manquantes = manq;
if (Object.keys(manq).length) bloquants.push('structures_requises_manquantes');
if (toursExec === 0) bloquants.push('aucun_tour_executable');
if (toursExec !== tours) bloquants.push('tours_sans_message');
// 6. Attendus : filtre du harnais (texte brut) + recherche de clés suspectes à toute profondeur + contrôle du contexte réellement transmis au module
obs.filtre_harnais_declenche = /"(attendu|attendus|expected|correction|corrige)[a-z_]*"\s*:/i.test(brut);
const cles = new Set(); (function walk(v) { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { cles.add(k); walk(x); } })(b);
obs.cles_suspectes = [...cles].filter(k => RX_ATT.test(k));
if (obs.filtre_harnais_declenche || obs.cles_suspectes.length) bloquants.push('attendus_presents');
const CLES_CTX = new Set(['engagements_existants', 'question_en_attente', 'proposition_en_attente', '_masques']);
let ctxHors = 0;
for (const c of cas) { let etat = JSON.parse(JSON.stringify(c.etat_initial || {}));
  for (const t of (c.tours || [])) { if (t.etat_tour) etat = t.etat_tour; const ctx = N2.contexteLisible(c, t, etat);
    if (Object.keys(ctx).some(k => !CLES_CTX.has(k)) || ctx.engagements_existants.some(e => Object.keys(e).some(k => !['cle', 'valeur', 'statut'].includes(k)))) ctxHors++; } }
obs.contextes_avec_champ_hors_contrat_transmis_au_module = ctxHors;
if (ctxHors) bloquants.push('contexte_module_hors_contrat');
// 7. Absence de transformation : le fichier est transmis tel quel au harnais (empreinte de lecture = empreinte du fichier)
obs.entree_sha256 = crypto.createHash('sha256').update(brut).digest('hex'); obs.transformation_core = 'aucune (fichier transmis tel quel au harnais ; aucun adaptateur)';
// Inventaire fourni / consommé (pour les limites expérimentales)
const champsCas = {}, champsTour = {}, champsEng = {}, champsRes = {}, statuts = {}, natures = {}, champsEtat = {};
const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
for (const c of cas) { Object.keys(c).forEach(k => inc(champsCas, k)); Object.keys(c.etat_initial || {}).forEach(k => inc(champsEtat, k));
  for (const e of ((c.etat_initial || {}).engagements || [])) { Object.keys(e).forEach(k => inc(champsEng, k)); inc(statuts, String(e.statut)); }
  for (const r of ((c.etat_initial || {}).restrictions || [])) { Object.keys(r).forEach(k => inc(champsRes, k)); inc(natures, String(r.nature)); }
  for (const t of (c.tours || [])) Object.keys(t).forEach(k => inc(champsTour, k)); }
obs.inventaire = { champs_cas: champsCas, champs_etat_initial: champsEtat, champs_tour: champsTour, champs_engagement: champsEng, statuts_engagement: statuts, champs_restriction: champsRes, natures_restriction: natures };
const rapport = { controle: 'nils.r3.controle_avant_rejeu@1.0', verdict: bloquants.length ? 'BLOQUANT' : 'REJEU_AUTORISE', bloquants, observations: obs };
fs.writeFileSync(fout, JSON.stringify(rapport, null, 1));
console.log(JSON.stringify({ verdict: rapport.verdict, bloquants, nb_cas: obs.nb_cas, ids: obs.nb_ids_distincts, tours_executables: toursExec, tours_fournis: tours }));
process.exit(bloquants.length ? 5 : 0);
