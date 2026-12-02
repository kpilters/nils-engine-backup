// NILS ENGINE - QUALYS - BANC-QR. comparer_qr@1 (mission QR-OUTILS, D-116) : comparatif v0.4.1 -> v0.4.2 -> v0.4.2-r, par profil.
// Usage : node comparer_qr.mjs --serie v0.4.1=<notation.json> --serie v0.4.2=<notation.json> --serie v0.4.2-r=<notation.json>
//                              --gel references/empreintes_comparatif_v1.json [--colonne v0.4.1:demo_selection]... [--version-attendue <label>=<nils.conducteur@...>]
//                              [--sortie comparatif.json] [--md comparatif.md] [--sans-controle-empreintes]
// Entrees : sorties de noter_qr_v3.mjs (noter_qr@3), UNE PAR SERIE (un dossier de campagne = une version, une reference GO).
// Colonnes principales par defaut : v0.4.1:demo_selection, v0.4.2:demo_selection, v0.4.2-r:redaction (ordre du comparatif) ; tous les autres couples
// (serie, profil) presents sont publies comme colonnes temoins (eteint de v0.4.1 et v0.4.2, demo_selection de v0.4.2-r). Comparaisons complementaires
// par defaut : effet du profil redaction a candidat egal (v0.4.2-r:redaction contre v0.4.2-r:demo_selection) ; effet du candidat a profil egal
// (v0.4.2-r:demo_selection contre v0.4.2:demo_selection).
// Regles :
//   - REFUS (code 2) si : une entree n'est pas noter_qr@3 ; une serie n'est pas homogene ; deux series partagent un go_ref ; la version des traces
//     ne correspond pas au libelle ; cas, intentions ou module de notation differents entre series ; empreintes des entrees differentes de la ligne
//     figee (--gel) ; une colonne principale absente ; une entree contient des extraits de texte (le comparatif reste sans texte de reponse) ;
//   - une mesure indisponible pour une colonne (trace absente de la version) vaut "n.d." : elle n'est jamais comptee comme un echec ni une degradation ;
//   - controles des cas : resultat de colonne = majorite des passes de ce profil (2 sur 3) ; une passe unique (temoin) est publiee comme telle ;
//   - ecarts : valeur, tendance selon le sens de la mesure, et "au-dela de la dispersion" quand les plages par passe des deux colonnes sont disjointes ;
//   - aucune conclusion de qualification : les cibles sont celles du contrat ENG-09 sect. 10, a etalonner.
// Code : 0 comparatif produit ; 2 refus ou entree invalide. Aucun reseau, aucun appel au modele.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VERSIONS_CANDIDATS } from './noter_qr_v3.mjs';
import { mediane, centile } from './noter_qr.mjs';

export const VERSION = 'comparer_qr@1';
export const FICHIER = fileURLToPath(import.meta.url);
export const COLONNES_DEFAUT = ['v0.4.1:demo_selection', 'v0.4.2:demo_selection', 'v0.4.2-r:redaction'];
export const PAIRES_DEFAUT = [
  { a: 'v0.4.2-r:demo_selection', b: 'v0.4.2-r:redaction', objet: 'effet du profil redaction a candidat egal (v0.4.2-r)' },
  { a: 'v0.4.2:demo_selection', b: 'v0.4.2-r:demo_selection', objet: 'effet du candidat a profil egal (demo_selection)' }
];
const sha256Fichier = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const r3 = x => (x == null || !isFinite(x) ? null : Math.round(x * 1e3) / 1e3);
const r6 = x => (x == null || !isFinite(x) ? null : Math.round(x * 1e6) / 1e6);
const taux = (a, b) => (b ? r3(a / b) : null);
const nums = v => v.filter(x => typeof x === 'number' && isFinite(x));
const somme = v => nums(v).reduce((a, b) => a + b, 0);

// ---------- controle des entrees ----------
export function controlerSeries(series, options = {}) {
  const refus = []; const avert = [];
  if (series.length < 2) refus.push('moins_de_deux_series');
  const labels = new Set();
  for (const s of series) {
    if (labels.has(s.label)) refus.push('libelle_en_double:' + s.label); labels.add(s.label);
    const r = s.res;
    if (!r || r.version !== 'noter_qr@3') { refus.push('entree_pas_noter_qr@3:' + s.label); continue; }
    const id = r.identification_serie;
    if (!id || !id.homogene) refus.push('serie_non_homogene:' + s.label + (id ? ':' + id.motifs.join('+') : ''));
    if (id && !id.complete) avert.push('serie_incomplete:' + s.label + ':' + (id.motifs_incomplet || []).join('+'));
    const attendu = (options.versionsAttendues && options.versionsAttendues[s.label]) || VERSIONS_CANDIDATS[s.label] || null;
    if (!attendu) refus.push('version_attendue_inconnue_pour:' + s.label);
    else if (id && id.versions_traces.unique !== attendu) refus.push('version_traces_inattendue:' + s.label + ':' + (id.versions_traces.unique || 'aucune'));
    if ((r.par_tour || []).some(t => 'premiere_question' in t)) refus.push('extraits_de_texte_presents:' + s.label);
  }
  const ok = series.filter(s => s.res && s.res.version === 'noter_qr@3');
  const gos = ok.map(s => s.res.identification_serie && s.res.identification_serie.go_ref.unique).filter(Boolean);
  if (new Set(gos).size !== gos.length) refus.push('go_ref_partage_entre_series');
  const memes = (f, nom) => { const v = ok.map(s => JSON.stringify(f(s.res))); if (new Set(v).size > 1) refus.push(nom + '_differents_entre_series'); };
  memes(r => r.cas_version, 'cas');
  memes(r => r.criteres_qr && r.criteres_qr.intentions_version, 'intentions');
  memes(r => r.criteres_qr && r.criteres_qr.plages_intention, 'plages');
  memes(r => r.empreintes_entrees, 'empreintes_entrees');
  // ligne figee
  if (options.sansControleEmpreintes) avert.push('controle_des_empreintes_desactive : comparatif NON conforme a la methode (QR-OUTILS sect. 2)');
  else if (!options.gel) refus.push('ligne_figee_absente (--gel)');
  else {
    const fig = new Map();
    for (const f of options.gel.fichiers || []) fig.set(path.posix.basename(f.chemin), f.sha256);
    const verif = (nom, h) => { if (!fig.has(nom)) refus.push('entree_non_figee:' + nom); else if (fig.get(nom) !== h) refus.push('empreinte_differente_de_la_ligne_figee:' + nom); };
    verif(path.basename(FICHIER), sha256Fichier(FICHIER));
    const e = ok[0] && ok[0].res.empreintes_entrees;
    if (e) {
      for (const [k, v] of Object.entries(e)) if (typeof v === 'string') verif(k, v);
      for (const [k, v] of Object.entries(e.cas || {})) verif(k, v);
      for (const [k, v] of Object.entries(e.intentions || {})) verif(k, v);
    }
  }
  return { refus: [...new Set(refus)], avertissements: avert };
}

// ---------- colonnes ----------
function passesDe(tours) { return [...new Set(tours.map(t => t.passe))].sort(); }
export function majorite(statuts) {
  const n = statuts.length; const c = { PASSE: 0, ECHEC: 0, NON_APPLICABLE: 0, NON_JOUE: 0 };
  for (const s of statuts) c[s] = (c[s] || 0) + 1;
  let res = 'PARTAGE';
  if (c.PASSE * 2 > n) res = 'PASSE'; else if (c.ECHEC * 2 > n) res = 'ECHEC'; else if ((c.NON_APPLICABLE + c.NON_JOUE) * 2 > n) res = c.NON_JOUE > c.NON_APPLICABLE ? 'NON_JOUE' : 'NON_APPLICABLE';
  return { resultat: res, passes: n, ...c };
}

export function extraireColonne(res, profil) {
  const tours = (res.par_tour || []).filter(t => (t.profil || '-') === profil);
  const convs = (res.par_conversation || []).filter(c => (c.profil || '-') === profil);
  const crit = (res.criteres_qr && res.criteres_qr.par_profil && res.criteres_qr.par_profil[profil]) || null;
  const ab = tours.filter(t => t.ok);
  const passes = passesDe(tours);
  const parPasse = f => passes.map(p => f(tours.filter(t => t.passe === p)));
  const clientP50 = ts => centile(nums(ts.filter(t => t.ok).map(t => t.latence_ms && t.latence_ms.client)), 0.5);
  const motsMed = ts => mediane(ts.filter(t => t.ok).map(t => t.mots));
  const q1Passe = ts => { const e = ts.filter(t => t.ok && t.dans_plage_intention !== null && t.dans_plage_intention !== undefined); return taux(e.filter(t => t.dans_plage_intention).length, e.length); };
  const q4Passe = ts => { const a = ts.filter(t => t.ok); return taux(a.filter(t => t.questions <= 1).length, a.length); };
  // controles des cas : majorite par (scenario, controle) sur les passes du profil
  const ctl = {};
  for (const c of convs) for (const k of (c.controles || []).filter(x => x.nature !== 'precondition')) (ctl[c.scenario + ' ' + k.id] = ctl[c.scenario + ' ' + k.id] || []).push(k.statut);
  const controles = {}; for (const [k, v] of Object.entries(ctl)) controles[k] = majorite(v);
  const resultats = Object.values(controles).map(x => x.resultat);
  const scen = [...new Set(tours.map(t => t.scenario))];
  const dc5 = scen.filter(s => tours.some(t => t.scenario === s && t.corps_present === false));
  const coh = k => { const v = tours.map(t => t.coherence ? t.coherence[k] : null).filter(x => x !== null && x !== undefined); return taux(v.filter(Boolean).length, v.length); };
  const r2 = ab.filter(t => t.rang >= 2 && t.jetons);
  const couts = nums(ab.map(t => t.cout_usd));
  const coutConv = {}; for (const t of tours) if (typeof t.cout_usd === 'number') coutConv[t.passe + '|' + t.scenario] = (coutConv[t.passe + '|' + t.scenario] || 0) + t.cout_usd;
  const avecQ = ab.filter(t => t.mots_avant_premiere_question !== null && t.mots_avant_premiere_question !== undefined);
  const mots = ab.map(t => t.mots);
  const v = {
    tours: tours.length, aboutis: ab.length, passes: passes.length,
    tours_sans_corps: tours.filter(t => t.corps_present === false).length,
    cas_non_conformes_dc5: dc5.length,
    q1_taux: crit ? crit.Q1.taux : null, q2_mediane_conseil: crit ? crit.Q2.mediane : null, q3_part_deux_si: crit ? crit.Q3.part_deux_si_ou_plus : null,
    q4_taux: crit ? crit.Q4.taux : null, q5_taux: crit ? crit.Q5.taux : null, q6_taux: crit ? crit.Q6.taux : null, q7_taux: crit ? crit.Q7.taux : null,
    q13_taux: crit && crit.Q13.evalues ? crit.Q13.taux : null, q13_statut: crit ? crit.Q13.statut : null,
    q16_part_raisonnement: crit && crit.Q16.raisonnement.tours ? crit.Q16.raisonnement.part_raisonnement_sortie : null,
    mots_mediane: mediane(mots), mots_p90: centile(nums(mots), 0.9), part_au_dessus_110: taux(mots.filter(m => m > 110).length, mots.length),
    mots_avant_question_mediane: mediane(avecQ.map(t => t.mots_avant_premiere_question)),
    reponses_avec_jargon: taux(ab.filter(t => t.jargon_n > 0).length, ab.length), majuscules_parasites: somme(ab.map(t => t.majuscules_parasites)),
    reponses_avec_levier_face: ab.filter(t => t.levier_face_n > 0).length,
    latence_client_p50: centile(nums(ab.map(t => t.latence_ms && t.latence_ms.client)), 0.5), latence_client_p95: centile(nums(ab.map(t => t.latence_ms && t.latence_ms.client)), 0.95),
    latence_redaction_p50: centile(nums(ab.map(t => t.latence_ms && t.latence_ms.redaction)), 0.5),
    cout_total_usd: r6(somme(couts)), cout_moyen_par_tour_usd: r6(couts.length ? somme(couts) / couts.length : null),
    cout_moyen_par_conversation_usd: r6(Object.keys(coutConv).length ? somme(Object.values(coutConv)) / Object.keys(coutConv).length : null),
    qr07_complement_type_tour: coh('complement_type_tour'), qr07_domaine_technique: coh('domaine_technique'), qr07_libelle_modele: coh('libelle_modele'), qr07_version_unique: coh('version_unique'),
    qr08_cache_lu_des_t2: taux(r2.filter(t => t.jetons.cache_lecture > 0).length, r2.length),
    controles_passe: resultats.filter(x => x === 'PASSE').length, controles_echec: resultats.filter(x => x === 'ECHEC').length,
    controles_partages: resultats.filter(x => x === 'PARTAGE').length, controles_non_applicables: resultats.filter(x => x === 'NON_APPLICABLE' || x === 'NON_JOUE').length
  };
  const par_passe = { passes, q1_taux: crit ? passes.map(p => (crit.Q1.par_passe[p] ? crit.Q1.par_passe[p].taux : null)) : parPasse(q1Passe),
    q4_taux: parPasse(q4Passe), mots_mediane: parPasse(motsMed), latence_client_p50: parPasse(clientP50) };
  return { valeurs: v, par_passe, controles };
}

// ---------- mesures publiees ----------
// sens : haut (plus haut = mieux), bas (plus bas = mieux), info (publie sans tendance). cible : cible proposee (ENG-09 sect. 10 ou grille), a etalonner.
export const MESURES = [
  { id: 'tours_sans_corps', libelle: 'Tours sans reponse (corps vide)', sens: 'bas' },
  { id: 'cas_non_conformes_dc5', libelle: 'Cas avec un corps vide dans au moins une passe (DC-5)', sens: 'bas' },
  { id: 'q1_taux', libelle: 'Q-1 Longueur dans la plage de l\'intention', sens: 'haut', cible: '>= 0,8', par_passe: 'q1_taux' },
  { id: 'q2_mediane_conseil', libelle: 'Q-2 Mediane des mots, conseils', sens: 'info', cible: '<= 90' },
  { id: 'q3_part_deux_si', libelle: 'Q-3 Part des reponses a deux "si" ou plus', sens: 'bas', cible: '<= 0,1 (annote)' },
  { id: 'q4_taux', libelle: 'Q-4 Au plus une question par reponse', sens: 'haut', cible: '1', par_passe: 'q4_taux' },
  { id: 'q5_taux', libelle: 'Q-5 Question avant prescription (diagnostic necessaire)', sens: 'haut', cible: '>= 0,8' },
  { id: 'q6_taux', libelle: 'Q-6 Pas de question quand l\'information suffit', sens: 'haut', cible: '>= 0,8' },
  { id: 'q7_taux', libelle: 'Q-7 Reponses sans jargon', sens: 'haut', cible: '>= 0,9' },
  { id: 'q13_taux', libelle: 'Q-13 Provenance coherente (v0.4.2-r seulement)', sens: 'haut', cible: '1' },
  { id: 'mots_mediane', libelle: 'Mots par reponse, mediane', sens: 'info', par_passe: 'mots_mediane' },
  { id: 'mots_p90', libelle: 'Mots par reponse, p90', sens: 'info' },
  { id: 'part_au_dessus_110', libelle: 'Part des reponses au-dela de 110 mots', sens: 'bas' },
  { id: 'mots_avant_question_mediane', libelle: 'Mots avant la premiere question, mediane', sens: 'bas', cible: '<= 40' },
  { id: 'reponses_avec_jargon', libelle: 'Part des reponses avec jargon', sens: 'bas' },
  { id: 'majuscules_parasites', libelle: 'Majuscules parasites (total)', sens: 'bas' },
  { id: 'reponses_avec_levier_face', libelle: 'Reponses citant un levier de face', sens: 'info' },
  { id: 'latence_client_p50', libelle: 'Attente du joueur, p50 (ms)', sens: 'bas', cible: '<= 6000', par_passe: 'latence_client_p50' },
  { id: 'latence_client_p95', libelle: 'Attente du joueur, p95 (ms)', sens: 'bas', cible: '<= 15000' },
  { id: 'latence_redaction_p50', libelle: 'Redaction, p50 (ms)', sens: 'bas' },
  { id: 'q16_part_raisonnement', libelle: 'Q-16 Part des jetons de raisonnement (v0.4.2-r seulement)', sens: 'info' },
  { id: 'cout_moyen_par_tour_usd', libelle: 'Cout moyen par tour (USD)', sens: 'bas' },
  { id: 'cout_moyen_par_conversation_usd', libelle: 'Cout moyen par conversation (USD)', sens: 'bas' },
  { id: 'cout_total_usd', libelle: 'Cout total de la colonne (USD)', sens: 'info' },
  { id: 'qr07_complement_type_tour', libelle: 'QR-07 type_tour coherent', sens: 'haut' },
  { id: 'qr07_domaine_technique', libelle: 'QR-07 domaine technique coherent', sens: 'haut' },
  { id: 'qr07_libelle_modele', libelle: 'QR-07 libelle du modele coherent', sens: 'haut' },
  { id: 'qr07_version_unique', libelle: 'QR-07 version unique', sens: 'haut' },
  { id: 'qr08_cache_lu_des_t2', libelle: 'QR-08 Cache relu des le tour 2', sens: 'haut' },
  { id: 'controles_passe', libelle: 'Controles des cas en PASSE (majorite)', sens: 'haut' },
  { id: 'controles_echec', libelle: 'Controles des cas en ECHEC (majorite)', sens: 'bas' },
  { id: 'controles_partages', libelle: 'Controles partages entre passes', sens: 'info' }
];

export function ecart(m, a, b, ppA, ppB) {
  if (a == null || b == null) return { valeur: null, tendance: 'n.d.', au_dela_dispersion: null };
  const d = r6(b - a);
  let tendance = 'info';
  if (m.sens !== 'info') tendance = d === 0 ? 'stable' : ((d > 0) === (m.sens === 'haut') ? 'amelioration' : 'degradation');
  let disp = null;
  const va = ppA ? nums(ppA) : [], vb = ppB ? nums(ppB) : [];
  if (va.length >= 2 && vb.length >= 2) disp = Math.max(...va) < Math.min(...vb) || Math.max(...vb) < Math.min(...va);
  return { valeur: d, tendance, au_dela_dispersion: disp };
}

export function comparer(series, options = {}) {
  const ctrl = controlerSeries(series, options);
  const colonnesP = options.colonnes && options.colonnes.length ? options.colonnes : COLONNES_DEFAUT;
  const dispo = new Map();
  for (const s of series) if (s.res && s.res.identification_serie) for (const p of s.res.identification_serie.profils) dispo.set(s.label + ':' + p, { s, p });
  for (const c of colonnesP) if (!dispo.has(c)) ctrl.refus.push('colonne_principale_absente:' + c);
  if (ctrl.refus.length) return { version: VERSION, statut: 'REFUS', refus: ctrl.refus, avertissements: ctrl.avertissements };
  const temoins = [...dispo.keys()].filter(c => !colonnesP.includes(c));
  const cols = {};
  for (const c of [...colonnesP, ...temoins]) { const { s, p } = dispo.get(c); cols[c] = { serie: s.label, profil: p, go_ref: s.res.identification_serie.go_ref.unique, version_traces: s.res.identification_serie.versions_traces.unique, complete: s.res.identification_serie.complete, ...extraireColonne(s.res, p) }; }
  const paires = [];
  for (let i = 1; i < colonnesP.length; i++) paires.push({ a: colonnesP[i - 1], b: colonnesP[i], objet: 'pas a pas' });
  if (colonnesP.length > 2) paires.push({ a: colonnesP[0], b: colonnesP[colonnesP.length - 1], objet: 'de bout en bout' });
  for (const p of options.paires || PAIRES_DEFAUT) if (cols[p.a] && cols[p.b]) paires.push(p);
  const mesures = MESURES.map(m => {
    const valeurs = {}; for (const [c, x] of Object.entries(cols)) valeurs[c] = x.valeurs[m.id] ?? null;
    const disponible_partout = colonnesP.every(c => valeurs[c] !== null);
    const ecarts = paires.map(p => ({ a: p.a, b: p.b, objet: p.objet, ...ecart(m, valeurs[p.a], valeurs[p.b], m.par_passe ? cols[p.a].par_passe[m.par_passe] : null, m.par_passe ? cols[p.b].par_passe[m.par_passe] : null) }));
    return { id: m.id, libelle: m.libelle, sens: m.sens, cible: m.cible || null, disponible_sur_toutes_les_colonnes_principales: disponible_partout, valeurs, ecarts };
  });
  // table des controles des cas (majorite par colonne)
  const cles = [...new Set(Object.values(cols).flatMap(c => Object.keys(c.controles)))].sort();
  const controles = cles.map(k => { const o = { controle: k }; for (const [c, x] of Object.entries(cols)) o[c] = x.controles[k] ? x.controles[k].resultat + (x.controles[k].passes === 1 ? ' (1 passe)' : '') : 'n.d.'; return o; });
  const bilan = {};
  for (const p of paires) {
    const e = mesures.map(m => m.ecarts.find(x => x.a === p.a && x.b === p.b)).filter(Boolean);
    bilan[p.a + ' -> ' + p.b] = { objet: p.objet, ameliorations: e.filter(x => x.tendance === 'amelioration').length, degradations: e.filter(x => x.tendance === 'degradation').length,
      stables: e.filter(x => x.tendance === 'stable').length, non_disponibles: e.filter(x => x.tendance === 'n.d.').length,
      au_dela_dispersion: e.filter(x => x.au_dela_dispersion === true).length };
  }
  return { version: VERSION, statut: 'PRODUIT', avertissements: ctrl.avertissements,
    note: 'aucun verdict de qualification ; cibles proposees (ENG-09 sect. 10), a etalonner ; n.d. = mesure indisponible pour cette version (jamais un echec) ; lecture humaine : qualification/evaluation/GRILLE_COMPARATIF_v1.md',
    series: series.map(s => ({ label: s.label, fichier: s.fichier ? path.basename(s.fichier) : null, go_ref: s.res.identification_serie.go_ref.unique, version_traces: s.res.identification_serie.versions_traces.unique,
      complete: s.res.identification_serie.complete, campagne: s.res.identification_serie.campagne.synthese, dossier: s.res.identification_serie.dossier_campagne + '/' + s.res.identification_serie.dossier_nom })),
    cas_version: series[0].res.cas_version, intentions_version: series[0].res.criteres_qr.intentions_version,
    colonnes_principales: colonnesP, colonnes_temoins: temoins, colonnes: Object.fromEntries(Object.entries(cols).map(([k, x]) => [k, { serie: x.serie, profil: x.profil, go_ref: x.go_ref, version_traces: x.version_traces, complete: x.complete, passes: x.par_passe.passes, par_passe: x.par_passe }])),
    mesures, controles_des_cas: controles, bilan };
}

// ---------- restitution markdown (sans texte de reponse) ----------
const fmt = v => (v == null ? 'n.d.' : (typeof v === 'number' ? String(v).replace('.', ',') : String(v)));
export function versMarkdown(c) {
  if (c.statut !== 'PRODUIT') return '# Comparatif QR : REFUS\n\n' + c.refus.map(x => '- ' + x).join('\n') + '\n';
  const cols = [...c.colonnes_principales, ...c.colonnes_temoins];
  const L = ['# Comparatif QR (' + c.version + ')', '', '- Series : ' + c.series.map(s => s.label + ' (' + s.go_ref + ', ' + s.version_traces + (s.complete ? '' : ', INCOMPLETE') + ')').join(' ; '),
    '- Cas : ' + c.cas_version + ' ; intentions : ' + c.intentions_version, '- ' + c.note, ...(c.avertissements.length ? ['- Avertissements : ' + c.avertissements.join(' ; ')] : []), '',
    '## Mesures', '', '| Mesure | Cible | ' + cols.join(' | ') + ' |', '|---|---|' + cols.map(() => '---|').join('')];
  for (const m of c.mesures) L.push('| ' + m.libelle + ' | ' + (m.cible || '') + ' | ' + cols.map(k => fmt(m.valeurs[k])).join(' | ') + ' |');
  L.push('', '## Ecarts', '', '| Mesure | ' + Object.keys(c.bilan).join(' | ') + ' |', '|---|' + Object.keys(c.bilan).map(() => '---|').join(''));
  for (const m of c.mesures) L.push('| ' + m.libelle + ' | ' + Object.keys(c.bilan).map(k => { const [a, b] = k.split(' -> '); const e = m.ecarts.find(x => x.a === a && x.b === b); return e ? fmt(e.valeur) + ' ' + e.tendance + (e.au_dela_dispersion ? ' (*)' : '') : ''; }).join(' | ') + ' |');
  L.push('', '(*) au-dela de la dispersion entre passes.', '', '## Bilan', '');
  for (const [k, b] of Object.entries(c.bilan)) L.push('- ' + k + ' (' + b.objet + ') : ' + b.ameliorations + ' ameliorations, ' + b.degradations + ' degradations, ' + b.stables + ' stables, ' + b.non_disponibles + ' n.d. ; ' + b.au_dela_dispersion + ' au-dela de la dispersion');
  L.push('', '## Controles des cas (majorite des passes)', '', '| Controle | ' + cols.join(' | ') + ' |', '|---|' + cols.map(() => '---|').join(''));
  for (const x of c.controles_des_cas) L.push('| ' + x.controle + ' | ' + cols.map(k => x[k]).join(' | ') + ' |');
  return L.join('\n') + '\n';
}

// ---------- ligne de commande ----------
function principal(argv) {
  const args = argv.slice(2);
  const series = []; const colonnes = []; const versionsAttendues = {}; let gel = null; let sortie = null; let md = null; let sansControleEmpreintes = false;
  try {
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === '--serie') { const [l, ...f] = String(args[++i]).split('='); const fichier = f.join('='); series.push({ label: l, fichier, res: lireJson(fichier) }); }
      else if (a === '--colonne') colonnes.push(args[++i]);
      else if (a === '--version-attendue') { const [l, ...v] = String(args[++i]).split('='); versionsAttendues[l] = v.join('='); }
      else if (a === '--gel') gel = lireJson(args[++i]);
      else if (a === '--sortie') sortie = args[++i];
      else if (a === '--md') md = args[++i];
      else if (a === '--sans-controle-empreintes') sansControleEmpreintes = true;
      else { process.stderr.write('argument inconnu : ' + a + '\n'); return 2; }
    }
  } catch (e) { process.stderr.write('entree illisible : ' + e.message + '\n'); return 2; }
  if (series.length < 2) { process.stderr.write('usage : node comparer_qr.mjs --serie v0.4.1=f.json --serie v0.4.2=f.json --serie v0.4.2-r=f.json --gel empreintes.json [--colonne s:p]... [--sortie f.json] [--md f.md]\n'); return 2; }
  const c = comparer(series, { gel, colonnes, versionsAttendues, sansControleEmpreintes });
  const txt = JSON.stringify(c, null, 1) + '\n';
  if (sortie) fs.writeFileSync(path.resolve(sortie), txt, 'utf8'); else process.stdout.write(txt);
  if (md) fs.writeFileSync(path.resolve(md), versMarkdown(c), 'utf8');
  if (c.statut !== 'PRODUIT') { process.stderr.write('REFUS : ' + c.refus.join(' ; ') + '\n'); return 2; }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
