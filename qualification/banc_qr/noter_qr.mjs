// NILS ENGINE - QUALYS - BANC-QR. Notation automatique hors ligne des sorties d'une campagne (banc "qualite de redaction").
// Usage : node noter_qr.mjs <dossier_de_sortie_de_campagne> [--cas <fichier.json>]... [--scenario-defaut <ID>] [--sortie <fichier.json>] [--avec-extraits]
//   - lit <dossier>\tours\**\*.json (campagne.ps1 : tours\<passe>\<scenario>_T<nn>.json ; dialoguer.ps1 : tours\T<nnn>.json) et, s'il existe,
//     <dossier>\synthese.json ; lecture seule : rien n'est ecrit dans le dossier lu ;
//   - definition des cas : cas_qr_publics.json (a cote du script) par defaut ; --cas remplace ce choix (repetable, par ex. publics + reserve) ;
//   - --scenario-defaut : identifiant de cas applique aux tours sans scenario (dialogue libre, par ex. QR-KRIS-REJEU) ;
//   - sortie : JSON sur la sortie standard, ou dans --sortie (refuse dans le dossier lu) ; aucun texte de reponse sauf --avec-extraits
//     (premiere question, limitee a 200 caracteres) ;
//   - aucun reseau, aucun appel au modele ; Node de reference : C:\NILS\outils-externes\node-v22.22.3\node.exe.
// Code de sortie : 0 mesure produite ; 2 entree invalide.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const VERSION = 'noter_qr@1';
const ICI = path.dirname(fileURLToPath(import.meta.url));

// ---------- lecture ----------
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const get = (o, chemin) => chemin.split('.').reduce((v, k) => (v == null ? undefined : v[k]), o);

function listerJson(dossier) {
  const out = [];
  if (!fs.existsSync(dossier)) return out;
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) out.push(...listerJson(p));
    else if (e.isFile() && /\.json$/i.test(e.name)) out.push(p);
  }
  return out;
}

// ---------- texte ----------
// Normalisation : minuscules, sans diacritiques, apostrophes et tirets unifies. Une lettre precomposee reste une lettre : les positions sont conservees.
export const normaliser = s => String(s || '').normalize('NFC').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[\u2019\u2018\u02BC`]/g, "'").replace(/[\u2013\u2014]/g, '-').replace(/\u00A0|\u202F/g, ' ').toLowerCase();

// Convention v0.4.1 (QUAL-DLG01 sect. 5, identique a perf:mots du candidat) : decoupage sur les blancs ; un signe isole (" ?") compte.
export const compterMots = t => { const s = String(t || '').trim(); return s ? s.split(/\s+/).length : 0; };
export const compterMotsLexicaux = t => String(t || '').trim().split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
export const compterParagraphes = t => String(t || '').split(/\n\s*\n/).filter(p => p.trim()).length;
export const compterPhrases = t => String(t || '').split(/[.!?\u2026]+(?=\s|$)|\n+/).filter(p => /[\p{L}]/u.test(p)).length;
export const compterQuestions = t => (String(t || '').match(/\?/g) || []).length;

// Phrases interrogatives : du dernier separateur [.!?\n...] precedant un "?" jusqu'a ce "?" (les deux-points restent dans la phrase).
export function phrasesInterrogatives(t) {
  const s = String(t || ''); const res = [];
  let debutPhrase = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '?') { res.push({ debut: debutPhrase, fin: i + 1, texte: s.slice(debutPhrase, i + 1).trim() }); debutPhrase = i + 1; }
    else if (c === '.' || c === '!' || c === '\n' || c === '\u2026') debutPhrase = i + 1;
  }
  return res;
}

function compiler(lexique) { return (lexique || []).map(m => new RegExp(m, 'g')); }
function occurrences(textNorm, regs) {
  const out = [];
  for (const r of regs) { r.lastIndex = 0; let m; while ((m = r.exec(textNorm))) { out.push({ terme: m[0], index: m.index }); if (m[0] === '') r.lastIndex++; } }
  return out.sort((a, b) => a.index - b.index);
}

// Sens de l'erreur (QR-03) : categories distinctes gauche, droite, court, long dans une phrase interrogative ;
// "court"/"long" accoles a "putt(s)" decrivent une longueur de putt, pas le sens de l'erreur : exclus.
export function categoriesSens(phraseNorm) {
  const p = phraseNorm.replace(/\b(putts?\s+(courts?|longs?)|(courts?|longs?)\s+putts?)\b/g, ' ');
  const cats = new Set();
  if (/\bgauches?\b/.test(p)) cats.add('gauche');
  if (/\bdroites?\b/.test(p)) cats.add('droite');
  if (/\bcourt(e|s|es)?\b/.test(p)) cats.add('court');
  if (/\blong(ue|s|ues)?\b/.test(p)) cats.add('long');
  return [...cats];
}

const MOTS_VIDES = new Set(('le la les un une des du de d l au aux a et ou en dans sur sous pour par avec sans que qui quoi ce cet cette ces se s ne n pas plus ' +
  'tu te t ton ta tes il ils elle elles on je j me m mon ma mes est sont es suis fait font y ca c qu plutot encore tres bien').split(' '));
export const motsPleins = sNorm => new Set(sNorm.split(/[^a-z0-9-]+/).filter(w => w.length >= 3 && !MOTS_VIDES.has(w)));
export function jaccard(a, b) { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i); }

// ---------- centiles ----------
// Rang le plus proche (comme Get-Centile de campagne_commun.ps1) : indice = ceil(p * n) - 1.
export function centile(vals, p) { const v = vals.filter(x => typeof x === 'number' && isFinite(x)).sort((a, b) => a - b); if (!v.length) return null; const i = Math.max(0, Math.min(v.length - 1, Math.ceil(p * v.length) - 1)); return v[i]; }
export function mediane(vals) { const v = vals.filter(x => typeof x === 'number' && isFinite(x)).sort((a, b) => a - b); if (!v.length) return null; const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
export function moyenne(vals) { const v = vals.filter(x => typeof x === 'number' && isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
const r6 = x => (x == null ? null : Math.round(x * 1e6) / 1e6);
const r3 = x => (x == null ? null : Math.round(x * 1e3) / 1e3);
export function stats(vals) {
  const v = vals.filter(x => typeof x === 'number' && isFinite(x));
  return { n: v.length, p50: centile(v, 0.5), p90: centile(v, 0.9), p95: centile(v, 0.95), max: v.length ? Math.max(...v) : null, min: v.length ? Math.min(...v) : null, moyenne: r3(moyenne(v)), mediane: mediane(v) };
}

// ---------- mesures d'un tour ----------
export function mesurerTexte(texte, lex) {
  const t = String(texte || '');
  const n = normaliser(t);
  const qs = phrasesInterrogatives(t);
  const q1 = qs[0] || null;
  const exo = occurrences(n, lex.exercice || []);
  const levier = occurrences(n, lex.levier_face || []);
  const jargon = occurrences(n, lex.jargon || []);
  const catsMax = qs.map(q => categoriesSens(normaliser(q.texte))).reduce((m, c) => Math.max(m, c.length), 0);
  const majuscules = (t.match(/\b(ton|ta|tes|mon|ma|mes|le|la|les|un|une|des|du|de|ce|cette|ces)\s+[A-Z\u00C0-\u00D6\u00D8-\u00DD][a-z\u00E0-\u00F6\u00F8-\u00FF]+/g) || []);
  const conditionnels = (n.match(/(^|[.!?\n:]\s*)(si\b|s'ils?\b)/g) || []).length;
  return {
    mots: compterMots(t), mots_lexicaux: compterMotsLexicaux(t), caracteres: t.length, paragraphes: compterParagraphes(t), phrases: compterPhrases(t),
    questions: compterQuestions(t),
    mots_avant_premiere_question: q1 ? compterMots(t.slice(0, q1.debut)) : null,
    mots_premiere_question: q1 ? compterMots(q1.texte) : null,
    exercice_n: exo.length,
    exercice_avant_question: q1 ? exo.some(o => o.index < q1.debut) : null,
    exercice_sans_question_prealable: exo.length > 0 && (!q1 || exo[0].index < q1.debut),
    question_sens_erreur: qs.length ? catsMax >= 2 : false,
    sens_erreur_categories_max: catsMax,
    levier_face_n: levier.length, levier_face_termes: [...new Set(levier.map(o => o.terme))],
    jargon_n: jargon.length, jargon_termes: [...new Set(jargon.map(o => o.terme))],
    conditionnels_si: conditionnels,
    majuscules_parasites: majuscules.length,
    _norm: n, _questions: qs
  };
}

export function mesurerTraces(rep, client) {
  const r = {};
  const appels = (get(rep, 'journal.appels') || []).filter(Boolean);
  const j = appels.reduce((acc, a) => { const x = a.jetons || {}; for (const k of ['entree', 'sortie', 'cache_lecture', 'cache_ecriture']) acc[k] += Number(x[k] || 0); return acc; }, { entree: 0, sortie: 0, cache_lecture: 0, cache_ecriture: 0 });
  r.jetons = appels.length ? j : null;
  const a0 = appels[0] || null;
  r.octets_requete = (a0 && get(a0, 'empreintes_prompt.octets_requete')) ?? get(rep, 'lecture.versions.empreintes_requetes.0.empreintes.octets_requete') ?? null;
  r.latence = { client: client.latence_client_ms ?? null, appelant: get(rep, 'latence_ms.appelant') ?? null, conducteur: get(rep, 'latence_ms.conducteur') ?? null, redaction: get(rep, 'latence_ms.redaction') ?? get(rep, 'journal.redaction_ms') ?? null };
  const cout = get(rep, 'cout') || null;
  r.cout_usd = cout && typeof cout.total_usd === 'number' ? cout.total_usd : null;
  const tarif = cout && cout.tarif_utilise;
  if (tarif && r.jetons) {
    const brut = (j.entree * tarif.entree + j.sortie * tarif.sortie + j.cache_lecture * tarif.cache_lu + j.cache_ecriture * tarif.cache_ecrit) / 1e6;
    r.cout_recalcule_usd = r6(brut);
    r.cout_ecart_usd = r.cout_usd == null ? null : Math.abs(r.cout_usd - brut);
  } else { r.cout_recalcule_usd = null; r.cout_ecart_usd = null; }
  r.mesure_complete = cout ? cout.mesure_complete ?? null : null;
  // Coherence des traces (QR-07) : quatre assertions ; null = non evaluable sur ce tour.
  const typeTour = rep.type_tour ?? client.type_tour ?? null;
  const compDemande = get(rep, 'complement.demande');
  const motifs = get(rep, 'journal.motifs') || [];
  const cadrage = motifs.find(m => /^cadrage:/.test(m)) || null;
  const domaine = get(rep, 'traces_v04.aiguillage.domaine') ?? get(rep, 'aiguillage.domaine') ?? null;
  const motifModele = motifs.find(m => /^perf:modele:/.test(m)) || null;
  const modeles = [...new Set(appels.map(a => a.modele).filter(Boolean))];
  const vTraces = get(rep, 'traces_v04.version') ?? null;
  const vLecture = get(rep, 'lecture.versions.conducteur') ?? get(rep, 'versions.conducteur') ?? null;
  r.coherence = {
    complement_type_tour: typeTour == null ? null : (typeTour !== 'complement' || compDemande === true),
    domaine_technique: cadrage && /^cadrage:[^:]+:technique:/.test(cadrage) ? domaine === 'technique' : null,
    libelle_modele: motifModele && modeles.length ? modeles.includes(motifModele.slice('perf:modele:'.length)) : null,
    version_unique: vTraces && vLecture ? vTraces === vLecture : null
  };
  r.type_tour = typeTour; r.domaine = domaine; r.cadrage = cadrage; r.registre = rep.registre ?? get(rep, 'lecture.registre') ?? null;
  r.modeles = modeles; r.signal_long = motifs.some(m => /^long:/.test(m));
  const pm = motifs.find(x => /^perf:mots:\d+$/.test(x)); r.perf_mots = pm ? Number(pm.split(':')[2]) : null;
  return r;
}

// ---------- chargement d'une campagne ----------
export function chargerCampagne(dossier, scenarioDefaut) {
  const tours = [];
  const anomalies = [];
  for (const f of listerJson(path.join(dossier, 'tours'))) {
    let o;
    try { o = lireJson(f); } catch (e) { anomalies.push({ fichier: path.relative(dossier, f), code: 'json_illisible' }); continue; }
    const c = o.client || {};
    const nom = path.basename(f, '.json');
    const m = /_T(\d+)$/.exec(nom) || /^T(\d+)$/.exec(nom);
    const parent = path.basename(path.dirname(f));
    tours.push({
      fichier: path.relative(dossier, f).split(path.sep).join('/'),
      passe: c.passe ?? (parent !== 'tours' ? parent : '-'),
      scenario: c.scenario ?? scenarioDefaut ?? (c.campagne || 'dialogue'),
      rang: Number(c.rang ?? (m ? m[1] : 0)),
      profil: c.profil ?? null, client: c, reponse: o.reponse ?? null, transport: o.transport ?? null
    });
  }
  tours.sort((a, b) => (a.passe + '|' + a.scenario).localeCompare(b.passe + '|' + b.scenario) || a.rang - b.rang);
  const fsyn = path.join(dossier, 'synthese.json');
  let synthese = null;
  if (fs.existsSync(fsyn)) { try { synthese = lireJson(fsyn); } catch { anomalies.push({ fichier: 'synthese.json', code: 'json_illisible' }); } }
  return { tours, synthese, anomalies };
}

// ---------- controles des cas ----------
function evaluerOp(v, c) {
  if (v === undefined || v === null) return null;
  switch (c.op) {
    case 'au_plus': return v <= c.valeur;
    case 'au_moins': return (typeof v === 'boolean' ? (v ? 1 : 0) : v) >= c.valeur;
    case 'egal': return v === c.valeur;
    case 'vrai': return v === true;
    case 'faux': return v === false;
    default: throw new Error('operateur inconnu : ' + c.op);
  }
}

function mesureTour(t, c, lex) {
  if (c.mesure === 'corps_present') return t.corps_present;
  if (!t.aboutit) return null;
  if (c.op === 'contient_motif') return new RegExp(c.motif).test(t.m._norm);
  if (c.op === 'motif_avant_lexique') {
    const a = occurrences(t.m._norm, [new RegExp(c.motif, 'g')]); const b = occurrences(t.m._norm, lex[c.lexique] || []);
    return a.length > 0 && (b.length === 0 || a[0].index < b[0].index);
  }
  if (c.mesure in t.m) return t.m[c.mesure];
  if (t.ctx && c.mesure in t.ctx) return t.ctx[c.mesure];
  throw new Error('mesure inconnue : ' + c.mesure);
}

export function evaluerControle(c, conv, lex) {
  const valeurPour = t => {
    const v = mesureTour(t, c, lex);
    if (v === null || v === undefined) return { v, ok: null };
    const ok = (c.op === 'contient_motif' || c.op === 'motif_avant_lexique') ? (v === (c.valeur ?? true)) : evaluerOp(v, c);
    return { v, ok };
  };
  const parRang = r => conv.find(t => t.rang === r);
  if (c.tour === 'tous') {
    const res = conv.map(t => ({ rang: t.rang, ...valeurPour(t) })).filter(x => x.ok !== null);
    if (!res.length) return { statut: 'NON_APPLICABLE', valeurs: [] };
    return { statut: res.every(x => x.ok) ? 'PASSE' : 'ECHEC', valeurs: res.map(x => [x.rang, x.v]) };
  }
  if (Array.isArray(c.tours)) {
    const presents = c.tours.map(r => parRang(r)).filter(Boolean);
    if (!presents.length) return { statut: 'NON_JOUE', valeurs: [] };
    const res = presents.map(t => ({ rang: t.rang, ...valeurPour(t) })).filter(x => x.ok !== null);
    if (!res.length) return { statut: 'NON_APPLICABLE', valeurs: [] };
    const ok = c.portee === 'tous_les_tours' ? res.every(x => x.ok) : res.some(x => x.ok);
    return { statut: ok ? 'PASSE' : 'ECHEC', valeurs: res.map(x => [x.rang, x.v]) };
  }
  const t = parRang(c.tour);
  if (!t) return { statut: 'NON_JOUE', valeurs: [] };
  const { v, ok } = valeurPour(t);
  if (ok === null) return { statut: 'NON_APPLICABLE', valeurs: [[t.rang, v ?? null]] };
  return { statut: ok ? 'PASSE' : 'ECHEC', valeurs: [[t.rang, v]] };
}

// Un controle peut citer un seuil nomme ("seuil": "mots_conseil_max") au lieu d'une valeur : la valeur vient de la table des seuils.
export function resoudreSeuil(c, seuils) {
  if (c.valeur !== undefined || !c.seuil) return c;
  const s = seuils && seuils[c.seuil];
  if (!s) throw new Error('seuil inconnu : ' + c.seuil);
  return { ...c, valeur: s.valeur, seuil_statut: s.statut || 'a_etalonner' };
}

// ---------- contexte multitours (questions repondues : CONT-P3-a, DEF-11) ----------
function enrichirContexte(conv) {
  const textesQ = new Map(); const repondues = new Set();
  for (const t of conv) {
    const rep = t.reponse;
    const avant = new Set(repondues);
    // reprise d'une question deja repondue (tours precedents) dans une phrase interrogative de ce tour (Jaccard des mots pleins >= 0,5)
    let reprise = null;
    if (t.aboutit) {
      reprise = false;
      for (const q of t.m._questions) {
        const mq = motsPleins(normaliser(q.texte));
        for (const id of avant) { const tx = textesQ.get(id); if (tx && jaccard(mq, motsPleins(normaliser(tx))) >= 0.5) reprise = true; }
      }
    }
    const delta = rep && Array.isArray(rep.delta) ? rep.delta : [];
    for (const d of delta) if (d && d.op === 'repondre' && d.question_id) repondues.add(d.question_id);
    const qsApres = get(rep, 'session_apres.questions');
    if (Array.isArray(qsApres)) for (const q of qsApres) if (q && q.id && q.texte) textesQ.set(q.id, q.texte);
    let closes = null; const nonCloses = [];
    if (t.aboutit && repondues.size && Array.isArray(qsApres)) {
      for (const id of repondues) {
        const q = qsApres.find(x => x && x.id === id);
        const close = !q || (q.reponse != null) || ['repondue', 'close', 'fermee', 'ferm\u00e9e'].includes(String(q.statut || '').toLowerCase());
        if (!close) nonCloses.push(id);
      }
      closes = nonCloses.length === 0;
    }
    t.ctx = { reprise_question_repondue: reprise, questions_repondues_closes: closes, questions_repondues_non_closes_n: closes === null ? null : nonCloses.length };
  }
}

// ---------- notation ----------
export function noter(dossier, defs, options = {}) {
  const lex = {}; for (const [k, v] of Object.entries(defs.lexiques || {})) lex[k] = compiler(Array.isArray(v) ? v : v.motifs);
  const cas = new Map(); for (const c of defs.cas || []) cas.set(c.id, c);
  const { tours, synthese, anomalies } = chargerCampagne(dossier, options.scenarioDefaut);
  for (const t of tours) {
    const rep = t.reponse;
    t.corps_present = !!rep && (rep.ok === true ? typeof rep.texte === 'string' && rep.texte.trim().length > 0 : !!get(rep, 'erreur.code') || !!rep.refus);
    t.aboutit = !!rep && rep.ok === true && typeof rep.texte === 'string';
    t.m = t.aboutit ? mesurerTexte(rep.texte, lex) : null;
    t.tr = rep ? mesurerTraces(rep, t.client) : { latence: { client: t.client.latence_client_ms ?? null } };
  }
  const convs = new Map();
  for (const t of tours) { const k = t.passe + '|' + t.scenario; if (!convs.has(k)) convs.set(k, []); convs.get(k).push(t); }
  for (const conv of convs.values()) enrichirContexte(conv);

  // par tour
  const parTour = tours.map(t => {
    const o = { fichier: t.fichier, passe: t.passe, scenario: t.scenario, rang: t.rang, profil: t.profil, http: t.client.http ?? null, ok: t.aboutit, corps_present: t.corps_present,
      erreur: t.reponse ? (get(t.reponse, 'erreur.code') ?? t.reponse.refus ?? null) : (t.client.http === 200 ? 'corps_vide' : 'transport') };
    if (t.m) { const { _norm, _questions, ...m } = t.m; Object.assign(o, m); if (options.avecExtraits && _questions[0]) o.premiere_question = _questions[0].texte.slice(0, 200); }
    o.latence_ms = t.tr.latence;
    if (t.reponse) {
      Object.assign(o, { jetons: t.tr.jetons, octets_requete: t.tr.octets_requete, cout_usd: t.tr.cout_usd, cout_recalcule_usd: t.tr.cout_recalcule_usd, mesure_complete: t.tr.mesure_complete,
        type_tour: t.tr.type_tour, domaine: t.tr.domaine, cadrage: t.tr.cadrage, registre: t.tr.registre, modeles: t.tr.modeles, signal_long: t.tr.signal_long, perf_mots: t.tr.perf_mots,
        coherence: t.tr.coherence });
      if (t.m && t.tr.jetons) {
        o.ratio_sortie_mots = t.m.mots ? r3(t.tr.jetons.sortie / t.m.mots) : null;
        o.debit_sortie_jetons_s = t.tr.latence.redaction ? r3(t.tr.jetons.sortie / (t.tr.latence.redaction / 1000)) : null;
      }
    }
    o.contexte = t.ctx;
    return o;
  });

  // par conversation : controles des cas
  const parConversation = [];
  for (const [k, conv] of convs) {
    const [passe, scenario] = k.split('|');
    const def = cas.get(scenario);
    const e = { passe, scenario, profil: conv[0].profil, tours: conv.length, aboutis: conv.filter(t => t.aboutit).length, cas_connu: !!def, controles: [] };
    if (def) {
      const precond = new Map();
      for (const c0 of def.controles || []) {
        const c = resoudreSeuil(c0, defs.seuils);
        const r = evaluerControle(c, conv, lex);
        if (c.nature === 'precondition') { precond.set(c.id, r.statut); e.controles.push({ id: c.id, nature: 'precondition', statut: r.statut, valeurs: r.valeurs }); continue; }
        const na = !!c.si && precond.get(c.si) !== 'PASSE' && r.statut !== 'NON_JOUE';
        const ligne = { id: c.id, defaut: c.defaut || null, mesure: c.mesure || c.op, op: c.op, valeur: c.valeur ?? null, statut: na ? 'NON_APPLICABLE' : r.statut, valeurs: r.valeurs, seuil_statut: c.seuil_statut || 'a_etalonner' };
        if (na) ligne.motif = 'precondition ' + c.si + ' non remplie';
        e.controles.push(ligne);
      }
      e.notation_par_lecture = def.notation || [];
      const ctl = e.controles.filter(c => c.nature !== 'precondition');
      e.bilan = { passe: ctl.filter(c => c.statut === 'PASSE').length, echec: ctl.filter(c => c.statut === 'ECHEC').length, non_applicable: ctl.filter(c => c.statut === 'NON_APPLICABLE').length, non_joue: ctl.filter(c => c.statut === 'NON_JOUE').length };
    }
    parConversation.push(e);
  }

  // bilan par cas (toutes passes)
  const parCas = {};
  for (const e of parConversation.filter(x => x.cas_connu)) {
    const b = parCas[e.scenario] = parCas[e.scenario] || { conversations: 0, controles: {} };
    b.conversations++;
    for (const c of e.controles.filter(x => x.nature !== 'precondition')) { const z = b.controles[c.id] = b.controles[c.id] || { PASSE: 0, ECHEC: 0, NON_APPLICABLE: 0, NON_JOUE: 0 }; z[c.statut]++; }
  }

  // agregats
  const ab = tours.filter(t => t.aboutit);
  const premiers = tours.filter(t => t.rang === 1);
  const coh = k => { const v = tours.map(t => t.tr && t.tr.coherence ? t.tr.coherence[k] : null).filter(x => x !== null && x !== undefined); return { evalues: v.length, conformes: v.filter(Boolean).length }; };
  const jet = ab.filter(t => t.tr.jetons);
  const cacheLuDesT2 = jet.filter(t => t.rang >= 2).map(t => t.tr.jetons.cache_lecture);
  const pearson = (xs, ys) => { const n = xs.length; if (n < 3) return null; const mx = moyenne(xs), my = moyenne(ys); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (xs[i] - mx) * (ys[i] - my); b += (xs[i] - mx) ** 2; c += (ys[i] - my) ** 2; } return b && c ? r3(a / Math.sqrt(b * c)) : null; };
  const paires = jet.filter(t => typeof t.tr.octets_requete === 'number');
  const cout = ab.map(t => t.tr.cout_usd).filter(x => typeof x === 'number');
  const coutConv = [...convs.values()].map(conv => conv.reduce((s, t) => s + (t.tr && typeof t.tr.cout_usd === 'number' ? t.tr.cout_usd : 0), 0));
  const ratio = jet.filter(t => t.m.mots).map(t => t.tr.jetons.sortie / t.m.mots);
  const debit = jet.filter(t => t.tr.latence.redaction).map(t => t.tr.jetons.sortie / (t.tr.latence.redaction / 1000));
  const lat = k => stats(ab.map(t => t.tr.latence[k]).filter(x => typeof x === 'number'));
  const latC = lat('client'), latA = lat('appelant'), latD = lat('conducteur'), latR = lat('redaction');
  const ecarts = ab.map(t => t.tr.cout_ecart_usd).filter(x => typeof x === 'number');
  const mots = ab.map(t => t.m.mots);
  const seuilLong = (defs.seuils && defs.seuils.signal_long_mots && defs.seuils.signal_long_mots.valeur) || 110;
  const agregats = {
    tours: tours.length, aboutis: ab.length,
    qr01_corps: { premiers_tours: premiers.length, premiers_sans_corps: premiers.filter(t => !t.corps_present).length, tours_sans_corps: tours.filter(t => !t.corps_present).length, http200_sans_corps: tours.filter(t => !t.reponse && t.client.http === 200).length },
    longueur: { mots: stats(mots), au_dessus_signal_long: mots.filter(m => m > seuilLong).length, signal_long_mots: seuilLong },
    questions: { max_par_reponse: ab.length ? Math.max(...ab.map(t => t.m.questions)) : null, reponses_plus_d_une_question: ab.filter(t => t.m.questions > 1).length, reponses_sans_question: ab.filter(t => t.m.questions === 0).length,
      reponses_prescription_sans_question_prealable: ab.filter(t => t.m.exercice_sans_question_prealable).length },
    lexiques: { reponses_avec_jargon: ab.filter(t => t.m.jargon_n > 0).length, jargon_occurrences: ab.reduce((s, t) => s + t.m.jargon_n, 0), reponses_avec_levier_face: ab.filter(t => t.m.levier_face_n > 0).length, majuscules_parasites: ab.reduce((s, t) => s + t.m.majuscules_parasites, 0) },
    latence_ms: { client: latC, appelant: latA, conducteur: latD, redaction: latR, part_redaction_moyenne: latC.moyenne && latR.moyenne ? r3(latR.moyenne / latC.moyenne) : null },
    sortie: { ratio_jetons_sortie_par_mot: { min: r3(ratio.length ? Math.min(...ratio) : null), max: r3(ratio.length ? Math.max(...ratio) : null), moyenne: r3(moyenne(ratio)) },
      debit_jetons_par_s: { min: r3(debit.length ? Math.min(...debit) : null), max: r3(debit.length ? Math.max(...debit) : null) } },
    cout_usd: { total: r6(cout.reduce((a, b) => a + b, 0)), tours_factures: cout.filter(x => x > 0).length, moyenne_par_tour_facture: r6(moyenne(cout.filter(x => x > 0))), p95_par_tour: centile(cout, 0.95),
      par_conversation: { n: coutConv.length, moyenne: r6(moyenne(coutConv)), p95: r6(centile(coutConv, 0.95)), max: r6(coutConv.length ? Math.max(...coutConv) : null) },
      ecart_max_recalcul: ecarts.length ? Math.max(...ecarts) : null },
    qr07_coherence: { complement_type_tour: coh('complement_type_tour'), domaine_technique: coh('domaine_technique'), libelle_modele: coh('libelle_modele'), version_unique: coh('version_unique') },
    qr08_mesure_cout: { correlation_octets_jetons_entree_totaux: pearson(paires.map(t => t.tr.octets_requete), paires.map(t => t.tr.jetons.entree + t.tr.jetons.cache_lecture + t.tr.jetons.cache_ecriture)),
      jetons_entree_distincts: [...new Set(jet.map(t => t.tr.jetons.entree))].length, tours_rang2_plus: cacheLuDesT2.length, tours_rang2_plus_cache_lu: cacheLuDesT2.filter(x => x > 0).length },
    def11_questions: { tours_avec_questions_repondues_non_closes: tours.filter(t => t.ctx && t.ctx.questions_repondues_closes === false).length, reprises_de_question_repondue: tours.filter(t => t.ctx && t.ctx.reprise_question_repondue === true).length }
  };
  // synthese.json : rapprochement (si presente)
  let rapprochement = { synthese_presente: !!synthese };
  if (synthese) {
    const lt = get(synthese, 'latence_aboutis_par_type.tous.client_ms') || {};
    rapprochement = { synthese_presente: true, tours_joues_synthese: synthese.tours_joues ?? null, tours_lus: tours.length,
      cout_total_synthese_usd: synthese.cout_total_usd ?? null, cout_total_tours_usd: agregats.cout_usd.total,
      ecart_cout_usd: typeof synthese.cout_total_usd === 'number' ? r6(Math.abs(synthese.cout_total_usd - agregats.cout_usd.total)) : null,
      client_p50_synthese: lt.p50 ?? null, client_p50_tours: latC.p50, client_p95_synthese: lt.p95 ?? null, client_p95_tours: latC.p95, arret: synthese.arret ?? null };
  }
  // seuils globaux proposes (a etalonner)
  const s = defs.seuils || {};
  const verdict = (val, sd) => (val == null || !sd ? 'NON_EVALUE' : (val <= sd.valeur ? 'DANS_LE_SEUIL' : 'HORS_SEUIL'));
  const g = (val, cle) => ({ valeur: val, seuil: s[cle] ? s[cle].valeur : null, seuil_statut: s[cle] ? (s[cle].statut || 'a_etalonner') : null, statut: verdict(val, s[cle]) });
  const seuilsGlobaux = {
    'QR-01 premiers tours sans corps': g(agregats.qr01_corps.premiers_sans_corps, 'qr01_sans_corps_max'),
    'QR-06 latence client p50 (ms)': g(latC.p50, 'latence_client_p50_ms'),
    'QR-06 latence client p95 (ms)': g(latC.p95, 'latence_client_p95_ms'),
    'QR-10 questions par reponse (max)': g(agregats.questions.max_par_reponse, 'questions_par_reponse_max'),
    'QR-04 reponses au-dessus du signal long': g(agregats.longueur.au_dessus_signal_long, 'reponses_signal_long_max')
  };
  return { version: VERSION, cas_version: defs.version || null, dossier_nom: path.basename(path.resolve(dossier)), seuils_statut: 'proposes, a etalonner (non geles)',
    anomalies, agregats, seuils_globaux: seuilsGlobaux, rapprochement_synthese: rapprochement, par_cas: parCas, par_conversation: parConversation, par_tour: parTour };
}

export function chargerDefinitions(fichiers) {
  const defs = { lexiques: {}, seuils: {}, cas: [], version: [] };
  for (const f of fichiers) { const d = lireJson(f); Object.assign(defs.lexiques, d.lexiques || {}); Object.assign(defs.seuils, d.seuils || {}); defs.cas.push(...(d.cas || [])); defs.version.push(d.version || path.basename(f)); }
  defs.version = defs.version.join('+');
  return defs;
}

// ---------- ligne de commande ----------
function principal(argv) {
  const args = argv.slice(2);
  let dossier = null; const fichiersCas = []; let scenarioDefaut; let sortie = null; let avecExtraits = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--cas') fichiersCas.push(args[++i]);
    else if (a === '--scenario-defaut') scenarioDefaut = args[++i];
    else if (a === '--sortie') sortie = args[++i];
    else if (a === '--avec-extraits') avecExtraits = true;
    else if (!dossier && !a.startsWith('--')) dossier = a;
    else { process.stderr.write('argument inconnu : ' + a + '\n'); return 2; }
  }
  if (!dossier || !fs.existsSync(path.join(dossier, 'tours'))) { process.stderr.write('usage : node noter_qr.mjs <dossier_de_campagne contenant tours\\> [--cas f.json]... [--scenario-defaut ID] [--sortie f.json] [--avec-extraits]\n'); return 2; }
  if (!fichiersCas.length) fichiersCas.push(path.join(ICI, 'cas_qr_publics.json'));
  const res = noter(dossier, chargerDefinitions(fichiersCas), { scenarioDefaut, avecExtraits });
  const txt = JSON.stringify(res, null, 1) + '\n';
  if (sortie) {
    const absS = path.resolve(sortie).toLowerCase(), absD = (path.resolve(dossier) + path.sep).toLowerCase();
    if (absS.startsWith(absD)) { process.stderr.write('REFUS : --sortie ne doit pas etre dans le dossier lu.\n'); return 2; }
    fs.writeFileSync(path.resolve(sortie), txt, 'utf8');
  } else process.stdout.write(txt);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
