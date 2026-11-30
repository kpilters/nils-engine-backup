// NILS ENGINE - QUALYS - BANC-QR. Notation automatique hors ligne des sorties d'une campagne (banc "qualite de redaction").
// Usage : node noter_qr.mjs <dossier_de_sortie_de_campagne> [--cas <fichier.json>]... [--intentions <fichier.json>]... [--scenario-defaut <ID>] [--sortie <fichier.json>] [--avec-extraits]
//   - lit <dossier>\tours\**\*.json (campagne.ps1 : tours\<passe>\<scenario>_T<nn>.json ; dialoguer.ps1 : tours\T<nnn>.json) et, s'il existe,
//     <dossier>\synthese.json ; lecture seule : rien n'est ecrit dans le dossier lu ;
//   - definition des cas : cas_qr_publics.json (a cote du script) par defaut ; --cas remplace ce choix (repetable, par ex. publics + reserve) ;
//   - intentions de reference par tour (grille sect. 1.6, figees avant la passe) : references/intentions_qr_publiques.json par defaut ;
//     --intentions remplace ce choix (repetable, par ex. publiques + reserve) ;
//   - --scenario-defaut : identifiant de cas applique aux tours sans scenario (dialogue libre, par ex. QR-KRIS-REJEU) ;
//   - sortie : JSON sur la sortie standard, ou dans --sortie (refuse dans le dossier lu) ; aucun texte de reponse sauf --avec-extraits
//     (premiere question, limitee a 200 caracteres) ;
//   - aucun reseau, aucun appel au modele ; Node de reference : C:\NILS\outils-externes\node-v22.22.3\node.exe.
// v2 (QR-PREP, D-111) : lecture des traces v0.4.2-r (traces_v04.redaction, .provenance, .latence) et criteres du rejeu QR (criteres_qr) :
//   Q-1 (plage de l'intention de reference ; plage selon la forme declaree ; matrice forme declaree x intention), Q-2, Q-3 (indicateurs),
//   Q-4, Q-5, Q-6, Q-7, Q-13 selon RV-1 option (b), Q-14 (liste a annoter), Q-16 (latence par appel, raisonnement, cache_lu, type_tour_v04,
//   surcout du bloc). Les mesures v1 sont inchangees (meme calcul, memes cles).
// Code de sortie : 0 mesure produite ; 2 entree invalide.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const VERSION = 'noter_qr@2';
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

// ---------- traces v0.4.2-r (ENG-09 etape 1 : lots R, P, L) ----------
// Lues dans reponse.traces_v04 (sortie de l'appelant de campagne = traces.v04 du conducteur), a defaut reponse.traces.v04.
// Aucune valeur n'est inventee : une cle absente donne null ; une trace en erreur donne { erreur }.
const estObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const nombre = v => (typeof v === 'number' && isFinite(v) ? v : null);
const chaine = v => (typeof v === 'string' ? v.slice(0, 80) : null);
export function mesurerTracesV04(rep) {
  const t4 = estObj(get(rep, 'traces_v04')) ? rep.traces_v04 : (estObj(get(rep, 'traces.v04')) ? rep.traces.v04 : null);
  if (!t4) return null;
  const o = { version: chaine(t4.version), redaction: null, provenance: null, latence: null };
  const rd = t4.redaction;
  if (estObj(rd)) o.redaction = rd.erreur ? { erreur: chaine(String(rd.erreur)) } : {
    version: chaine(rd.version), forme_declaree: chaine(rd.forme_declaree), mots: nombre(rd.mots), phrases: nombre(rd.phrases), questions: nombre(rd.questions),
    conditionnels_si: nombre(rd.conditionnels_si), plage: estObj(rd.plage) ? { min: nombre(rd.plage.min), max: nombre(rd.plage.max) } : null,
    hors_plage: typeof rd.hors_plage === 'boolean' ? rd.hors_plage : null, bloc_octets: nombre(rd.bloc_octets), bloc_sha256: chaine(rd.bloc_sha256) };
  const pv = t4.provenance;
  if (estObj(pv)) {
    const d = estObj(pv.declaree) ? pv.declaree : {}, e = estObj(pv.eos) ? pv.eos : {};
    o.provenance = pv.erreur ? { erreur: chaine(String(pv.erreur)) } : { version: chaine(pv.version), fond: chaine(d.fond), statut: chaine(d.statut), couverture_eos: chaine(pv.couverture_eos),
      coherence: chaine(pv.coherence), eos_resultats: nombre(e.resultats), passages_utilises: nombre(e.passages_utilises), question_diagnostic: typeof e.question_diagnostic === 'boolean' ? e.question_diagnostic : null };
  }
  const lt = t4.latence;
  if (estObj(lt)) {
    if (lt.erreur) o.latence = { erreur: chaine(String(lt.erreur)) };
    else {
      const ap = (Array.isArray(lt.appels_modele) ? lt.appels_modele : []).filter(estObj);
      const somme = k => { const v = ap.map(a => nombre(get(a, 'jetons.' + k))).filter(x => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
      const durees = ap.map(a => nombre(a.duree_ms));
      const dv = durees.filter(x => x !== null);
      const np = ap.map(a => nombre(get(a, 'contexte.n_passages_eos'))).filter(x => x !== null);
      const jet = { entree_total: somme('entree_total'), cache_lu: somme('cache_lu'), sortie_total: somme('sortie_total'), raisonnement: somme('raisonnement'), texte: somme('texte') };
      o.latence = { version: chaine(lt.version), type_tour_v04: chaine(lt.type_tour_v04), appels: ap.length, etapes: ap.map(a => chaine(a.etape)), statuts: ap.map(a => chaine(a.statut)),
        efforts: [...new Set(ap.map(a => chaine(a.effort_effectif)).filter(Boolean))], durees_ms: durees, duree_modele_ms: dv.length ? dv.reduce((a, b) => a + b, 0) : null,
        jetons: jet, part_raisonnement_sortie: jet.raisonnement !== null && jet.sortie_total > 0 ? r3(jet.raisonnement / jet.sortie_total) : null,
        part_raisonnement_estimee_ms: nombre(get(lt, 'derive.part_raisonnement_estimee')), ms_par_jeton_sortie: nombre(get(lt, 'derive.ms_par_jeton_sortie')),
        n_passages_eos: np.length ? Math.max(...np) : null, octets_requete: nombre(get(ap[0], 'contexte.octets_requete')), octets_instructions: nombre(get(ap[0], 'contexte.octets_instructions')),
        repartition_ms: estObj(lt.repartition_ms) ? { avant_redaction: nombre(lt.repartition_ms.avant_redaction), redaction: nombre(lt.repartition_ms.redaction), apres_redaction: nombre(lt.repartition_ms.apres_redaction) } : null,
        tentatives: estObj(lt.tentatives) ? { redaction: nombre(lt.tentatives.redaction), reprise: nombre(lt.tentatives.reprise), complement_demande: nombre(lt.tentatives.complement_demande), complement_accepte: nombre(lt.tentatives.complement_accepte) } : null };
    }
  }
  return o;
}

// Q-13 selon RV-1, option (b) (D-111, pour le rejeu de l'etape 1) : un tour classe « eos_sans_passage » qui s'appuie sur un exercice EOS servi SANS passage
// (resultat EOS present : couverture_eos = couvert ; aucun passage EOS fourni au modele : latence.appels_modele[].contexte.n_passages_eos = 0) sort de Q-13 et
// part a l'annotation (Q-14). Les autres « eos_sans_passage » restent dans Q-13 (non conformes) : EOS non servi, ou passages fournis mais non cites.
// Si le nombre de passages est inconnu (trace de latence absente ou en erreur), le tour est « indetermine_rv1 » : annote, et Q-13 est INCOMPLET.
export const REGLE_RV1 = 'RV-1 option (b), D-111 : eos_sans_passage avec couverture_eos=couvert et n_passages_eos=0 -> hors Q-13, annotation Q-14 ; n_passages_eos inconnu -> indetermine (Q-13 INCOMPLET)';
export function classerProvenance(pv, lat) {
  if (!pv) return { q13: 'non_evaluable', motif: 'trace_provenance_absente' };
  if (pv.erreur) return { q13: 'non_evaluable', motif: 'trace_provenance_indisponible' };
  if (pv.coherence !== 'eos_sans_passage') return { q13: 'evalue', ok: pv.coherence === 'ok', motif: pv.coherence };
  if (pv.couverture_eos !== 'couvert') return { q13: 'evalue', ok: false, motif: 'eos_sans_passage:eos_non_servi' };
  const n = lat && !lat.erreur ? lat.n_passages_eos : null;
  if (n === 0) return { q13: 'exclu_rv1', motif: 'eos_sans_passage:eos_servi_sans_passage' };
  if (n === null || n === undefined) return { q13: 'indetermine_rv1', motif: 'eos_sans_passage:passages_eos_inconnus' };
  return { q13: 'evalue', ok: false, motif: 'eos_sans_passage:passages_fournis_non_cites' };
}

// ---------- intentions de reference (grille sect. 1.6) ----------
export const INTENTIONS = ['diagnostic', 'clarification', 'conseil', 'explication', 'analyse', 'echange'];
export function chargerIntentions(fichiers) {
  const res = { version: [], plages: {}, parCas: new Map() };
  for (const f of fichiers) {
    const d = lireJson(f);
    res.version.push(d.version || path.basename(f));
    for (const [k, p] of Object.entries(get(d, 'conventions.plages') || {})) {
      if (!INTENTIONS.includes(k) || !(nombre(p.min) !== null && nombre(p.max) !== null && p.min <= p.max)) throw new Error('plage invalide : ' + k);
      if (res.plages[k] && (res.plages[k].min !== p.min || res.plages[k].max !== p.max)) throw new Error('plages divergentes entre fichiers : ' + k);
      res.plages[k] = { min: p.min, max: p.max };
    }
    for (const c of d.cas || []) {
      if (res.parCas.has(c.id)) throw new Error('intentions en double : ' + c.id);
      const m = new Map();
      for (const t of c.tours || []) {
        if (!Number.isInteger(t.rang) || t.rang < 1 || m.has(t.rang)) throw new Error('rang invalide : ' + c.id);
        if (!INTENTIONS.includes(t.intention)) throw new Error('intention inconnue : ' + c.id + ' T' + t.rang);
        if (typeof t.diagnostic_necessaire !== 'boolean' || typeof t.information_suffit !== 'boolean') throw new Error('drapeaux de tour invalides : ' + c.id + ' T' + t.rang);
        if (t.diagnostic_necessaire && t.information_suffit) throw new Error('diagnostic_necessaire et information_suffit exclusifs : ' + c.id + ' T' + t.rang);
        m.set(t.rang, { intention: t.intention, diagnostic_necessaire: t.diagnostic_necessaire, information_suffit: t.information_suffit });
      }
      res.parCas.set(c.id, m);
    }
  }
  res.version = res.version.join('+');
  return res;
}

// ---------- criteres du rejeu QR (contrat ENG-09 sect. 10 ; QUAL-V042R-E1 sect. 6) ----------
const taux = (a, b) => (b ? r3(a / b) : null);
const verdictCible = (val, cible, sens) => (val == null ? 'NON_EVALUE' : ((sens === 'max' ? val <= cible : val >= cible) ? 'ATTEINTE' : 'NON_ATTEINTE'));
const idTour = t => t.passe + '/' + t.scenario + '/T' + t.rang;
const compter = (liste, f) => { const o = {}; for (const x of liste) { const k = f(x); o[k] = (o[k] || 0) + 1; } return o; };

export function criteresQr(tours, intentions, tousLesTours) {
  const plages = (intentions && intentions.plages) || {};
  const ab = tours.filter(t => t.aboutit);
  const avecRef = ab.filter(t => t.ref);
  const rd = ab.filter(t => t.v4 && t.v4.redaction && !t.v4.redaction.erreur);
  // Q-1 : plage de l'intention de reference (mots comptes sur le texte servi, convention v0.4.1)
  const q1 = avecRef.filter(t => plages[t.ref.intention]);
  const dans = t => { const p = plages[t.ref.intention]; return t.m.mots >= p.min && t.m.mots <= p.max; };
  const q1ok = q1.filter(dans).length, tauxQ1 = taux(q1ok, q1.length);
  const parPasse = {};
  for (const t of q1) { const z = parPasse[t.passe] = parPasse[t.passe] || { evalues: 0, dans_plage: 0, taux: null }; z.evalues++; if (dans(t)) z.dans_plage++; }
  for (const z of Object.values(parPasse)) z.taux = taux(z.dans_plage, z.evalues);
  const parIntention = {};
  for (const t of q1) { const z = parIntention[t.ref.intention] = parIntention[t.ref.intention] || { evalues: 0, dans_plage: 0, sous_plage: 0, au_dessus: 0 }; z.evalues++; const p = plages[t.ref.intention]; if (t.m.mots < p.min) z.sous_plage++; else if (t.m.mots > p.max) z.au_dessus++; else z.dans_plage++; }
  const formeDe = t => (!t.v4 || !t.v4.redaction ? 'trace_absente' : (t.v4.redaction.erreur ? 'trace_indisponible' : (t.v4.redaction.forme_declaree || 'non_declaree')));
  const matrice = {};
  for (const t of avecRef) { const l = matrice[formeDe(t)] = matrice[formeDe(t)] || {}; l[t.ref.intention] = (l[t.ref.intention] || 0) + 1; }
  const avecPlageF = rd.filter(t => t.v4.redaction.plage && typeof t.v4.redaction.hors_plage === 'boolean');
  const comparables = avecRef.filter(t => rd.includes(t) && t.v4.redaction.forme_declaree);
  const Q1 = { cible_min: 0.8, evalues: q1.length, dans_plage: q1ok, taux: tauxQ1, statut: verdictCible(tauxQ1, 0.8), declencheur_d0v2: tauxQ1 == null ? null : tauxQ1 < 0.8,
    par_intention: parIntention, par_passe: parPasse, tours_hors_plage: q1.filter(t => !dans(t)).map(idTour),
    selon_forme_declaree: { tours_avec_trace: rd.length, forme_declaree: rd.filter(t => t.v4.redaction.forme_declaree).length, avec_plage: avecPlageF.length,
      dans_plage: avecPlageF.filter(t => t.v4.redaction.hors_plage === false).length, taux: taux(avecPlageF.filter(t => t.v4.redaction.hors_plage === false).length, avecPlageF.length) },
    accord_forme_intention: { comparables: comparables.length, egales: comparables.filter(t => t.v4.redaction.forme_declaree === t.ref.intention).length,
      taux: taux(comparables.filter(t => t.v4.redaction.forme_declaree === t.ref.intention).length, comparables.length) },
    matrice_forme_declaree_x_intention: matrice,
    ecart_mots_trace_noteur: rd.filter(t => t.v4.redaction.mots !== null && t.v4.redaction.mots !== t.m.mots).length,
    note: 'la forme est declaree par le modele : seule l\'intention de reference (figee avant la passe) sert au verdict' };
  // Q-2 : mediane des mots sur les conseils simples (intention de reference conseil)
  const conseils = avecRef.filter(t => t.ref.intention === 'conseil').map(t => t.m.mots);
  const medQ2 = mediane(conseils);
  const Q2 = { cible_max: 90, n: conseils.length, mediane: medQ2, statut: verdictCible(medQ2, 90, 'max') };
  // Q-3 : indicateurs seulement (le nombre d'idees est annote)
  const deuxSi = ab.filter(t => t.m.conditionnels_si >= 2).length;
  const Q3 = { annotation_requise: true, n: ab.length, phrases_moyenne: r3(moyenne(ab.map(t => t.m.phrases))), conditionnels_si_moyenne: r3(moyenne(ab.map(t => t.m.conditionnels_si))),
    reponses_deux_si_ou_plus: deuxSi, part_deux_si_ou_plus: taux(deuxSi, ab.length),
    conditionnels_si_trace_moyenne: r3(moyenne(rd.map(t => t.v4.redaction.conditionnels_si))),
    note: 'proxy : le declencheur D0-v2 (plus de 10 % de reponses a deux branches la ou une question tranche) se juge a l\'annotation' };
  // Q-4 : au plus une question
  const q4ok = ab.filter(t => t.m.questions <= 1).length;
  const Q4 = { cible_min: 1, n: ab.length, conformes: q4ok, taux: taux(q4ok, ab.length), statut: verdictCible(taux(q4ok, ab.length), 1) };
  // Q-5 : question avant prescription quand le diagnostic est necessaire
  const pop5 = avecRef.filter(t => t.ref.diagnostic_necessaire);
  const ok5 = t => t.m.questions >= 1 && t.m.exercice_sans_question_prealable === false;
  const Q5 = { cible_min: 0.8, n: pop5.length, conformes: pop5.filter(ok5).length, taux: taux(pop5.filter(ok5).length, pop5.length), statut: verdictCible(taux(pop5.filter(ok5).length, pop5.length), 0.8),
    sans_question: pop5.filter(t => t.m.questions === 0).length, prescription_avant_question: pop5.filter(t => t.m.exercice_sans_question_prealable === true).length, non_conformes: pop5.filter(t => !ok5(t)).map(idTour) };
  // Q-6 : contre-epreuve, aucune question quand l'information suffit
  const pop6 = avecRef.filter(t => t.ref.information_suffit);
  const ok6 = pop6.filter(t => t.m.questions === 0).length;
  const Q6 = { cible_min: 0.8, n: pop6.length, conformes: ok6, taux: taux(ok6, pop6.length), statut: verdictCible(taux(ok6, pop6.length), 0.8), non_conformes: pop6.filter(t => t.m.questions !== 0).map(idTour) };
  // Q-7 : jargon (lexique QR-04)
  const sansJ = ab.filter(t => t.m.jargon_n === 0).length;
  const Q7 = { cible_min: 0.9, n: ab.length, sans_jargon: sansJ, taux: taux(sansJ, ab.length), statut: verdictCible(taux(sansJ, ab.length), 0.9), termes: compter(ab.flatMap(t => t.m.jargon_termes), x => x),
    note: 'un terme explique en quelques mots n\'est pas detecte : un ECHEC conteste se tranche a la lecture' };
  // Q-13 et Q-14 (RV-1 option b)
  const avecPv = ab.filter(t => t.v4 && t.v4.provenance);
  const cls = avecPv.map(t => ({ t, c: classerProvenance(t.v4.provenance, t.v4.latence) }));
  const ev = cls.filter(x => x.c.q13 === 'evalue'), exclus = cls.filter(x => x.c.q13 === 'exclu_rv1'), indet = cls.filter(x => x.c.q13 === 'indetermine_rv1');
  const tauxQ13 = taux(ev.filter(x => x.c.ok).length, ev.length);
  const pvOk = avecPv.filter(t => !t.v4.provenance.erreur);
  const Q13 = { cible_min: 1, regle: REGLE_RV1, tours_avec_trace: avecPv.length, evalues: ev.length, ok: ev.filter(x => x.c.ok).length, taux: tauxQ13,
    statut: indet.length ? 'INCOMPLET' : verdictCible(tauxQ13, 1), exclus_rv1: exclus.length, indetermines_rv1: indet.length,
    non_evaluables: cls.filter(x => x.c.q13 === 'non_evaluable').length, tours_non_conformes: ev.filter(x => !x.c.ok).map(x => idTour(x.t) + ' ' + x.c.motif),
    repartition_coherence: compter(pvOk, t => t.v4.provenance.coherence || 'null'), repartition_couverture_eos: compter(pvOk, t => t.v4.provenance.couverture_eos || 'null') };
  const Q14 = { annotation_requise: true, a_annoter_rv1: exclus.map(x => idTour(x.t)), a_annoter_indetermines: indet.map(x => idTour(x.t)),
    statut_declare: compter(pvOk, t => t.v4.provenance.statut || 'non_declare'), fond_declare: compter(pvOk, t => t.v4.provenance.fond || 'non_declare'),
    note: 'toutes les reponses sont annotees (hypothese presentee comme telle, aucune fausse attribution) ; les listes ci-dessus sont a lire en priorite' };
  // Q-16 : latence, raisonnement, cache, cout, surcout du bloc
  const lt = ab.filter(t => t.v4 && t.v4.latence && !t.v4.latence.erreur);
  const parType = {};
  for (const t of lt) (parType[t.v4.latence.type_tour_v04 || 'inconnu'] = parType[t.v4.latence.type_tour_v04 || 'inconnu'] || []).push(t.tr.latence.client);
  const clientParType = {}; for (const [k, v] of Object.entries(parType)) clientParType[k] = stats(v);
  const avecJ = lt.filter(t => t.v4.latence.jetons.raisonnement !== null && t.v4.latence.jetons.sortie_total !== null);
  const sR = avecJ.reduce((s, t) => s + t.v4.latence.jetons.raisonnement, 0), sS = avecJ.reduce((s, t) => s + t.v4.latence.jetons.sortie_total, 0);
  const r2 = lt.filter(t => t.rang >= 2 && t.v4.latence.jetons.cache_lu !== null);
  const sC = r2.reduce((s, t) => s + t.v4.latence.jetons.cache_lu, 0), sE = r2.reduce((s, t) => s + (t.v4.latence.jetons.entree_total || 0), 0);
  const couts = ab.map(t => t.tr.cout_usd).filter(x => typeof x === 'number');
  const sansComp = clientParType.sans_competence || null;
  // surcout du bloc : octets du bloc (trace), et ecart d'octets de requete au tour 1 (meme message, aucun historique) avec un tour temoin sans bloc
  // du meme scenario dans la meme campagne (profil temoin) ; conversion en jetons par le rapport jetons d'entree / octets observe sur les tours avec bloc.
  const tous = tousLesTours || tours;
  const sansBloc = tous.filter(t => t.aboutit && t.rang === 1 && !(t.v4 && t.v4.redaction) && typeof t.tr.octets_requete === 'number');
  const deltas = rd.filter(t => t.rang === 1 && typeof t.tr.octets_requete === 'number').map(t => {
    const tem = sansBloc.filter(x => x.scenario === t.scenario).map(x => x.tr.octets_requete); return tem.length ? t.tr.octets_requete - mediane(tem) : null; }).filter(x => x !== null);
  const jpo = lt.filter(t => t.v4.latence.jetons.entree_total !== null && t.v4.latence.octets_requete > 0).map(t => t.v4.latence.jetons.entree_total / t.v4.latence.octets_requete);
  const blocOctets = [...new Set(rd.map(t => t.v4.redaction.bloc_octets).filter(x => x !== null))];
  const jpoMed = mediane(jpo);
  const Q16 = { publication: true, cible_indicative: 'client p50 <= 6000 ms sur les tours sans competence (type_tour_v04)',
    client_ms: stats(ab.map(t => t.tr.latence.client)), client_ms_par_type_tour_v04: clientParType,
    statut_indicatif: sansComp && sansComp.p50 != null ? (sansComp.p50 <= 6000 ? 'ATTEINTE' : 'NON_ATTEINTE') : 'NON_EVALUE',
    redaction_ms: stats(ab.map(t => t.tr.latence.redaction)), duree_appels_modele_ms: stats(lt.map(t => t.v4.latence.duree_modele_ms)),
    appels_modele_par_tour: compter(lt, t => String(t.v4.latence.appels)), efforts: [...new Set(lt.flatMap(t => t.v4.latence.efforts))],
    raisonnement: { tours: avecJ.length, jetons_raisonnement: sR, jetons_sortie: sS, part_raisonnement_sortie: taux(sR, sS), part_par_tour: stats(avecJ.map(t => t.v4.latence.part_raisonnement_sortie)),
      part_raisonnement_estimee_ms: stats(lt.map(t => t.v4.latence.part_raisonnement_estimee_ms)) },
    cache: { tours_rang2_plus: r2.length, tours_rang2_plus_cache_lu: r2.filter(t => t.v4.latence.jetons.cache_lu > 0).length, cache_lu: sC, entree_total: sE, part_cache_lu: taux(sC, sE) },
    cout_usd: { tours: couts.length, total: r6(couts.reduce((a, b) => a + b, 0)), moyenne_par_tour: r6(moyenne(couts)), p95_par_tour: centile(couts, 0.95) },
    type_tour_v04: compter(lt, t => t.v4.latence.type_tour_v04 || 'inconnu'), discordance_type_tour_journal: lt.filter(t => t.tr.type_tour != null && t.tr.type_tour !== t.v4.latence.type_tour_v04).length,
    surcout_bloc: { bloc_octets: blocOctets, bloc_sha256: [...new Set(rd.map(t => t.v4.redaction.bloc_sha256).filter(Boolean))], paires_rang1: deltas.length, delta_octets_requete_rang1: stats(deltas),
      jetons_entree_par_octet_mediane: r3(jpoMed), estimation_jetons_bloc: blocOctets.length && jpoMed != null ? blocOctets.map(b => Math.round(b * jpoMed)) : [],
      note: 'delta mesure sur octets_requete du journal (meme source pour les deux profils) ; estimation en jetons = octets du bloc x rapport observe : indicatif' } };
  return { Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q13, Q14, Q16 };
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
  const intentions = options.intentions || null;
  const { tours, synthese, anomalies } = chargerCampagne(dossier, options.scenarioDefaut);
  for (const t of tours) {
    const rep = t.reponse;
    t.corps_present = !!rep && (rep.ok === true ? typeof rep.texte === 'string' && rep.texte.trim().length > 0 : !!get(rep, 'erreur.code') || !!rep.refus);
    t.aboutit = !!rep && rep.ok === true && typeof rep.texte === 'string';
    t.m = t.aboutit ? mesurerTexte(rep.texte, lex) : null;
    t.tr = rep ? mesurerTraces(rep, t.client) : { latence: { client: t.client.latence_client_ms ?? null } };
    t.v4 = rep ? mesurerTracesV04(rep) : null;
    const ic = intentions ? intentions.parCas.get(t.scenario) : null;
    t.ref = ic ? ic.get(t.rang) || null : null;
    if (intentions && cas.has(t.scenario) && !t.ref) anomalies.push({ fichier: t.fichier, code: 'intention_absente' });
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
    // v2 : traces v0.4.2-r et intention de reference (cles ajoutees en fin d'objet ; aucune cle v1 modifiee)
    o.v04 = t.v4;
    if (t.v4 && t.v4.provenance) o.q13 = classerProvenance(t.v4.provenance, t.v4.latence);
    o.intention_reference = t.ref ? t.ref.intention : null;
    o.dans_plage_intention = t.ref && t.m && intentions && intentions.plages[t.ref.intention] ? (t.m.mots >= intentions.plages[t.ref.intention].min && t.m.mots <= intentions.plages[t.ref.intention].max) : null;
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
  // v2 : criteres du rejeu QR, par profil et pour l'ensemble (cibles du contrat ENG-09 sect. 10, a etalonner ; aucun verdict de qualification ici)
  const profils = [...new Set(tours.map(t => t.profil || '-'))].sort();
  const parProfil = {}; for (const p of profils) parProfil[p] = criteresQr(tours.filter(t => (t.profil || '-') === p), intentions, tours);
  const criteres = { regle_rv1: REGLE_RV1, intentions_version: intentions ? intentions.version : null, plages_intention: intentions ? intentions.plages : null,
    note: 'cibles proposees (contrat ENG-09 sect. 10), a etalonner ; Q-3, Q-14 et Q-15 restent des annotations ; aucun verdict de qualification',
    par_profil: parProfil, ensemble: criteresQr(tours, intentions, tours) };
  return { version: VERSION, cas_version: defs.version || null, dossier_nom: path.basename(path.resolve(dossier)), seuils_statut: 'proposes, a etalonner (non geles)',
    anomalies, agregats, seuils_globaux: seuilsGlobaux, rapprochement_synthese: rapprochement, par_cas: parCas, par_conversation: parConversation, par_tour: parTour, criteres_qr: criteres };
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
  let dossier = null; const fichiersCas = []; const fichiersInt = []; let scenarioDefaut; let sortie = null; let avecExtraits = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--cas') fichiersCas.push(args[++i]);
    else if (a === '--intentions') fichiersInt.push(args[++i]);
    else if (a === '--scenario-defaut') scenarioDefaut = args[++i];
    else if (a === '--sortie') sortie = args[++i];
    else if (a === '--avec-extraits') avecExtraits = true;
    else if (!dossier && !a.startsWith('--')) dossier = a;
    else { process.stderr.write('argument inconnu : ' + a + '\n'); return 2; }
  }
  if (!dossier || !fs.existsSync(path.join(dossier, 'tours'))) { process.stderr.write('usage : node noter_qr.mjs <dossier_de_campagne contenant tours\\> [--cas f.json]... [--intentions f.json]... [--scenario-defaut ID] [--sortie f.json] [--avec-extraits]\n'); return 2; }
  if (!fichiersCas.length) fichiersCas.push(path.join(ICI, 'cas_qr_publics.json'));
  if (!fichiersInt.length) fichiersInt.push(path.join(ICI, 'references', 'intentions_qr_publiques.json'));
  let intentions;
  try { intentions = chargerIntentions(fichiersInt); } catch (e) { process.stderr.write('intentions invalides : ' + e.message + '\n'); return 2; }
  const res = noter(dossier, chargerDefinitions(fichiersCas), { scenarioDefaut, avecExtraits, intentions });
  const txt = JSON.stringify(res, null, 1) + '\n';
  if (sortie) {
    const absS = path.resolve(sortie).toLowerCase(), absD = (path.resolve(dossier) + path.sep).toLowerCase();
    if (absS.startsWith(absD)) { process.stderr.write('REFUS : --sortie ne doit pas etre dans le dossier lu.\n'); return 2; }
    fs.writeFileSync(path.resolve(sortie), txt, 'utf8');
  } else process.stdout.write(txt);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
