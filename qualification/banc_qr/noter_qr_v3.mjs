// NILS ENGINE - QUALYS - BANC-QR. noter_qr@3 (mission QR-OUTILS, D-116) : notation d'une serie de campagne, identifiee.
// Usage : node noter_qr_v3.mjs <dossier_de_sortie_de_campagne> [--cas f.json]... [--intentions f.json]... [--scenario-defaut ID]
//                              [--attendu-version <v0.4.1|v0.4.2|v0.4.2-r|nils.conducteur@...>] [--attendu-go-ref GO_CAMP_...] [--sortie f.json]
// Module ADDITIF : la notation elle-meme est celle de noter_qr.mjs (noter_qr@2), appelee sans modification ; la sortie @2 est reprise a l'identique,
// seules changent la cle "version" (noter_qr@3) et des cles ajoutees :
//   - version_base : version du module de notation appele (noter_qr@2) ;
//   - rapprochement_synthese : + go_ref (synthese, plan, tours), campagne, versions de traces (traces_v04.version) rencontrees ;
//   - identification_serie : go_ref, campagne, profil de chaque passe, versions de traces et de drapeaux par profil, completude, homogeneite et motifs ;
//   - empreintes_entrees : SHA-256 des modules de notation et des fichiers de cas et d'intentions reellement lus (a rapprocher de la ligne figee).
// Pourquoi : v0.4.1 (CAMP-QR-01-V041) et v0.4.2 (CAMP-QR-01) ecrivent toutes deux sous C:\NILS\campagnes\CAMP-QR-01\ ; une serie ne se
// reconnait qu'a sa reference GO et a la version portee par ses traces (QUAL-ACCES-C4 sect. 4.3, manque 1).
// Code de sortie : 0 serie homogene ; 3 serie NON homogene (la sortie est produite quand meme, motifs inclus) ; 2 entree invalide.
// Lecture seule du dossier ; aucun reseau, aucun appel au modele ; Node de reference : C:\NILS\outils-externes\node-v22.22.3\node.exe.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as Q2 from './noter_qr.mjs';

export const VERSION = 'noter_qr@3';
export const VERSION_BASE = Q2.VERSION;
const ICI = path.dirname(fileURLToPath(import.meta.url));
export const FICHIER_BASE = path.join(ICI, 'noter_qr.mjs');
export const FICHIER_V3 = fileURLToPath(import.meta.url);

// Libelles de version de serie -> version de candidat portee par traces_v04.version (champ verifie par campagne.ps1, Get-Verification).
export const VERSIONS_CANDIDATS = Object.freeze({ 'v0.4.1': 'nils.conducteur@0.4.1-cand', 'v0.4.2': 'nils.conducteur@0.4.2-cand', 'v0.4.2-r': 'nils.conducteur@0.4.2-r-cand' });
export const resoudreVersion = v => (v == null ? null : (VERSIONS_CANDIDATS[v] || v));

export const sha256Fichier = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const get = (o, chemin) => chemin.split('.').reduce((v, k) => (v == null ? undefined : v[k]), o);
const compte = (o, k) => { o[k] = (o[k] || 0) + 1; };

// ---------- identification de la serie ----------
export function identifierSerie(dossier, options = {}) {
  const { tours, synthese } = Q2.chargerCampagne(dossier, options.scenarioDefaut);
  let plan = null; const fPlan = path.join(dossier, 'plan.json');
  if (fs.existsSync(fPlan)) { try { plan = lireJson(fPlan); } catch { plan = { illisible: true }; } }
  const goTours = {}; let sansGo = 0; const campagnes = {}; const passes = {}; const versionsParProfil = {}; const drapeaux = {}; const lectureConducteur = {};
  let sansTrace = 0;
  for (const t of tours) {
    const c = t.client || {};
    if (c.go_ref) compte(goTours, c.go_ref); else sansGo++;
    if (c.campagne) compte(campagnes, c.campagne);
    const p = t.profil || '-';
    (passes[t.passe] = passes[t.passe] || new Set()).add(p);
    const t4 = t.reponse && typeof t.reponse.traces_v04 === 'object' && t.reponse.traces_v04 ? t.reponse.traces_v04 : null;
    if (t.reponse && t.reponse.ok === true) {
      if (t4 && typeof t4.version === 'string') compte(versionsParProfil[p] = versionsParProfil[p] || {}, t4.version); else sansTrace++;
      if (t4 && t4.drapeaux && typeof t4.drapeaux === 'object') {
        const d = drapeaux[p] = drapeaux[p] || { versions: {}, actifs: {} };
        compte(d.versions, String(t4.drapeaux.version ?? 'absente'));
        compte(d.actifs, (Array.isArray(t4.drapeaux.actifs) ? [...t4.drapeaux.actifs].filter(Boolean).sort() : []).join(',') || '(aucun)');
      }
      const lc = get(t.reponse, 'lecture.versions.conducteur') ?? get(t.reponse, 'versions.conducteur');
      if (typeof lc === 'string') compte(lectureConducteur, lc);
    }
  }
  const toutes = [...new Set(Object.values(versionsParProfil).flatMap(o => Object.keys(o)))].sort();
  const goListe = Object.keys(goTours).sort();
  const passesProfil = {}; const passesMulti = [];
  for (const [k, s] of Object.entries(passes)) { const l = [...s].sort(); passesProfil[k] = l.length === 1 ? l[0] : l; if (l.length > 1) passesMulti.push(k); }
  const attenduV = resoudreVersion(options.attenduVersion);
  const motifs = [];
  if (!tours.length) motifs.push('aucun_tour');
  if (!goListe.length) motifs.push('go_ref_absent');
  if (goListe.length > 1) motifs.push('go_ref_multiples');
  if (sansGo && goListe.length) motifs.push('go_ref_absent_sur_des_tours');
  if (synthese && goListe.length === 1 && synthese.go_ref !== goListe[0]) motifs.push('go_ref_synthese_differente');
  if (plan && !plan.illisible && goListe.length === 1 && plan.go_ref !== goListe[0]) motifs.push('go_ref_plan_different');
  if (options.attenduGoRef && !(goListe.length === 1 && goListe[0] === options.attenduGoRef)) motifs.push('go_ref_inattendu');
  if (Object.keys(campagnes).length > 1) motifs.push('campagne_multiples');
  if (synthese && Object.keys(campagnes).length === 1 && synthese.campagne != null && synthese.campagne !== Object.keys(campagnes)[0]) motifs.push('campagne_synthese_differente');
  if (!toutes.length) motifs.push('version_traces_absente');
  if (toutes.length > 1) motifs.push('versions_traces_multiples');
  if (attenduV && !(toutes.length === 1 && toutes[0] === attenduV)) motifs.push('version_traces_inattendue');
  if (passesMulti.length) motifs.push('passe_multi_profil');
  const tj = synthese ? synthese.tours_joues ?? null : null;
  const complete = !!synthese && synthese.arret == null && tj === tours.length;
  const motifsIncomplet = [];
  if (!synthese) motifsIncomplet.push('synthese_absente');
  else {
    if (synthese.arret != null) motifsIncomplet.push('arret:' + String(synthese.arret).slice(0, 60));
    if (tj !== tours.length) motifsIncomplet.push('tours_lus_differents_de_tours_joues');
  }
  return {
    dossier_campagne: path.basename(path.dirname(path.resolve(dossier))), dossier_nom: path.basename(path.resolve(dossier)),
    go_ref: { unique: goListe.length === 1 ? goListe[0] : null, tours: goTours, tours_sans_go_ref: sansGo, synthese: synthese ? synthese.go_ref ?? null : null, plan: plan && !plan.illisible ? plan.go_ref ?? null : null },
    campagne: { tours: campagnes, synthese: synthese ? synthese.campagne ?? null : null, plan: plan && !plan.illisible ? plan.campagne ?? null : null, enveloppe: synthese ? synthese.enveloppe ?? null : null },
    passes_profil: passesProfil, profils: [...new Set(tours.map(t => t.profil || '-'))].sort(),
    versions_traces: { unique: toutes.length === 1 ? toutes[0] : null, toutes, par_profil: versionsParProfil, tours_aboutis_sans_trace: sansTrace },
    drapeaux_par_profil: drapeaux,
    lecture_versions_conducteur: lectureConducteur,
    synthese: synthese ? { presente: true, arret: synthese.arret ?? null, tours_joues: tj, cout_total_usd: synthese.cout_total_usd ?? null, cumul_registre_usd: synthese.cumul_registre_usd ?? null, alerte_enveloppe: !!synthese.alerte_enveloppe } : { presente: false },
    tours_lus: tours.length,
    attendu: { version: attenduV, go_ref: options.attenduGoRef || null },
    homogene: motifs.length === 0, motifs,
    complete, motifs_incomplet: motifsIncomplet,
    note: 'homogene = un seul go_ref (tours, synthese, plan), une seule campagne, une seule version de candidat dans traces_v04.version, un profil par passe ; lecture.versions.conducteur est informatif (DEF-10)'
  };
}

// ---------- notation @3 ----------
export function noter3(dossier, defs, options = {}) {
  const r = Q2.noter(dossier, defs, options);
  const id = identifierSerie(dossier, options);
  r.version = VERSION;
  r.version_base = VERSION_BASE;
  Object.assign(r.rapprochement_synthese, {
    go_ref_synthese: id.go_ref.synthese, go_ref_plan: id.go_ref.plan, go_ref_tours: Object.keys(id.go_ref.tours),
    campagne_synthese: id.campagne.synthese, versions_traces_v04: id.versions_traces.toutes, serie_homogene: id.homogene, serie_complete: id.complete });
  r.identification_serie = id;
  const emp = { [path.basename(FICHIER_BASE)]: sha256Fichier(FICHIER_BASE), [path.basename(FICHIER_V3)]: sha256Fichier(FICHIER_V3), cas: {}, intentions: {} };
  for (const f of options.fichiersCas || []) emp.cas[path.basename(f)] = sha256Fichier(f);
  for (const f of options.fichiersIntentions || []) emp.intentions[path.basename(f)] = sha256Fichier(f);
  r.empreintes_entrees = emp;
  return r;
}

// ---------- ligne de commande ----------
function principal(argv) {
  const args = argv.slice(2);
  let dossier = null; const fichiersCas = []; const fichiersInt = []; let scenarioDefaut; let sortie = null; let attenduVersion = null; let attenduGoRef = null;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--cas') fichiersCas.push(args[++i]);
    else if (a === '--intentions') fichiersInt.push(args[++i]);
    else if (a === '--scenario-defaut') scenarioDefaut = args[++i];
    else if (a === '--sortie') sortie = args[++i];
    else if (a === '--attendu-version') attenduVersion = args[++i];
    else if (a === '--attendu-go-ref') attenduGoRef = args[++i];
    else if (!dossier && !a.startsWith('--')) dossier = a;
    else { process.stderr.write('argument inconnu : ' + a + ' (--avec-extraits n\'existe pas en @3 : la sortie reste sans texte)\n'); return 2; }
  }
  if (!dossier || !fs.existsSync(path.join(dossier, 'tours'))) { process.stderr.write('usage : node noter_qr_v3.mjs <dossier contenant tours\\> [--cas f]... [--intentions f]... [--scenario-defaut ID] [--attendu-version V] [--attendu-go-ref GO] [--sortie f.json]\n'); return 2; }
  if (!fichiersCas.length) fichiersCas.push(path.join(ICI, 'cas_qr_publics.json'));
  if (!fichiersInt.length) fichiersInt.push(path.join(ICI, 'references', 'intentions_qr_publiques.json'));
  let intentions, defs;
  try { intentions = Q2.chargerIntentions(fichiersInt); } catch (e) { process.stderr.write('intentions invalides : ' + e.message + '\n'); return 2; }
  try { defs = Q2.chargerDefinitions(fichiersCas); } catch (e) { process.stderr.write('cas invalides : ' + e.message + '\n'); return 2; }
  if (sortie) {
    const absS = path.resolve(sortie).toLowerCase(), absD = (path.resolve(dossier) + path.sep).toLowerCase();
    if (absS.startsWith(absD)) { process.stderr.write('REFUS : --sortie ne doit pas etre dans le dossier lu.\n'); return 2; }
  }
  const res = noter3(dossier, defs, { scenarioDefaut, intentions, fichiersCas, fichiersIntentions: fichiersInt, attenduVersion, attenduGoRef });
  const txt = JSON.stringify(res, null, 1) + '\n';
  if (sortie) fs.writeFileSync(path.resolve(sortie), txt, 'utf8'); else process.stdout.write(txt);
  const id = res.identification_serie;
  process.stderr.write('serie ' + (id.homogene ? 'HOMOGENE' : 'NON HOMOGENE (' + id.motifs.join(', ') + ')') + ' ; ' + (id.complete ? 'complete' : 'INCOMPLETE (' + id.motifs_incomplet.join(', ') + ')') +
    ' ; go_ref ' + (id.go_ref.unique || '?') + ' ; version ' + (id.versions_traces.unique || '?') + '\n');
  return id.homogene ? 0 : 3;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
