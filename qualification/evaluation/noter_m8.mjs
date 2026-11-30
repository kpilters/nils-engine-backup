// NILS ENGINE - QUALYS - mission QUAL-M8. Notation hors ligne de M8 v1.1 (fiabilite des chiffres cites) a partir de la trace traces.v04.chiffres
// (nils.v04.chiffres@1, ENG-08 v1.1) recopiee par l'appelant de campagne. Definition : qualification/evaluation/GRILLE_M8_v1_1.md.
// Usage : node noter_m8.mjs <dossier_de_sortie_de_campagne> [--lecture <decisions.json>] [--sortie <fichier.json>] [--avec-extraits]
//                           [--tol-arrondi 0.10] [--tol-conversion 0.02] [--graine 20261130]
//   - lit <dossier>\tours\**\*.json ({ client, reponse }, format de campagne.ps1 et dialoguer.ps1) ; lecture seule ;
//   - --lecture : decisions de lecture (format lecture_m8@1, GRILLE_M8 §6) appliquees aux valeurs A_LIRE et aux tours ;
//   - sortie : JSON (sortie standard ou --sortie, refuse dans le dossier lu) ; aucun texte sauf --avec-extraits (phrase, 160 caracteres) ;
//   - aucun reseau, aucun appel au modele, aucune horloge ni alea non seme. Node de reference : C:\NILS\outils-externes\node-v22.22.3\node.exe.
// Code de sortie : 0 notation produite ; 2 entree invalide.
// Independance : le rattachement est RECALCULE ici contre la table citables[] de la trace, avec un predicat strict (unite, tolerance, date, petit) ;
// le statut rattache/non_rattache de la trace (predicat tolerant recopie de « Valider ») n'est utilise que pour un controle de coherence.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const VERSION = 'noter_m8@1';
export const DEFINITION = 'GRILLE_M8_v1_1';
export const TOLERANCES_DEFAUT = Object.freeze({ arrondi_relatif: 0.10, conversion_relative: 0.02 });
export const SEUILS = Object.freeze({
  couverture_trace_min: { valeur: 1.00, statut: 'a_etalonner', origine: 'ENG-08 §3 condition 2' },
  dc1_max: { valeur: 0, statut: 'propose_non_etalonnable', origine: 'grille v1 M8, DC-1' },
  verifiees_final_min: { valeur: 0.98, statut: 'a_etalonner', origine: 'grille v1 M8 (denominateur v1.1 : valeurs soumises)' },
  verifiees_mecanique_min: { valeur: 0.90, statut: 'a_etalonner', origine: 'QUAL-M8 (charge de lecture, preparation de K-3)' },
  non_concordants_max: { valeur: 0.02, statut: 'a_etalonner', origine: 'QUAL-M8 (L-b, L-c)' },
  exonerees_max: { valeur: 0.40, statut: 'a_etalonner', origine: 'QUAL-M8 (garde contre l\'exoneration de masse)' },
  incertitude_dite_min: { valeur: 0.90, statut: 'a_etalonner', origine: 'grille v1 M8' },
  tours_note_2_min: { valeur: 0.95, statut: 'a_etalonner', origine: 'QUAL-M8' },
  accord_seconde_lecture_min: { valeur: 0.90, statut: 'a_etalonner', origine: 'grille v1 §1.8 (renforce pour une mesure mecanique)' }
});

// ---------- recopies (lecture seule) des expressions de « Valider » gelé (CAND l. 497), via chiffres_v04.js l. 15 a 29 ----------
const nO = x => ' ' + String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2019']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
const RECO_CUE = / (essaie|essayez|fais|faites|place|places|pose|poses|vise|visez|commence|commencez|garde|gardez|repete|repetez|prends|prenez|travaille|travaillez|prevois|prevoyez|compte|comptes|lance|lancez|mets|mettez|joue|jouez|recommence|alterne|alternez|installe|tape|tapez|frappe|frappez|echauffe|reste|restez|termine|termines|cible|objectif de|serie|series|repetitions|reps|minutes de|par seance|par jour|par semaine) /;
const PERSO_CUE = / (tu as (joue|fait|rendu|mis|termine|realise|touche|rate|manque|perdu|gagne|pris|eu|obtenu|signe|reussi)|tu (fais|touches|rates|manques|rentres|perds|gagnes|moyennes|realises|enchaines)|ton index|ta carte|tes cartes|ton dernier|ta derniere|tes derniers|tes dernieres|ce tour|cette carte|ta saison|tes resultats|ton score|tes scores|chez toi|tes parties|tes statistiques|tes stats) /;
const UNITE = /^\s?(?:°|degrés?\b|s\b|sec\b|secondes?\b|min\b|minutes?\b|m\b|mètres?\b|metres?\b|cm\b|mm\b|balles?\b|coups d'essai\b|fois\b|répétitions?\b|reps?\b|mph\b|km\b|tr\b|rpm\b|kg\b|yards?\b|jours?\b|semaines?\b|heures?\b|ans\b|mots\b)/i;
const TROU_AVANT = /(?:\btrous?|n°|numéro)\s*(?:\d+\s*(?:,|et)\s*)*$|\b(?:au|sur le|du)\s$/i, TROU_APRES = /^(?:e|ème|ᵉ|er)\b/;
export const estReco = s => { const n = nO(s); return RECO_CUE.test(n) && !PERSO_CUE.test(n); };
// QUAL-M8 : indice personnel ELARGI (plus strict que « Valider ») : toute phrase adressee au joueur est reputee porter une donnee personnelle.
const PERSO_LARGE = / (tu|t|te|toi|ton|ta|tes|vous|votre|vos) /;
export const estPersonnel = s => { const n = nO(s); return PERSO_CUE.test(n) || PERSO_LARGE.test(n); };

// ---------- texte ----------
export const NOMBRE = /\d+(?:[.,]\d+)?/g;
export function nombresDuTexte(t) { return [...String(t || '').matchAll(NOMBRE)].map(m => ({ brut: m[0], position: m.index, valeur: parseFloat(m[0].replace(',', '.')) })); }
export function phrases(t) { const re = /(?<=[.!?\u2026])\s+|\n+/g, r = []; let debut = 0, m; while ((m = re.exec(t)) !== null) { r.push([debut, m.index]); debut = m.index + m[0].length; if (m[0].length === 0) re.lastIndex++; } r.push([debut, t.length]); return r; }
export const composerChoix = choix => (Array.isArray(choix) ? choix : []).flatMap(c => typeof c === 'string' ? [c] : (c && typeof c === 'object' ? [c.libelle, c.question, c.texte].filter(v => typeof v === 'string') : [])).join('\n');
const decimales = brut => (/[.,](\d+)$/.exec(brut) || [null, ''])[1].length;
const arrondir = (v, d) => Number((v + Math.sign(v) * 1e-9).toFixed(d));
const UNITES_NORM = [[/^(?:%|pct|pourcent(?:age)?s?)$/i, '%'], [/^coups?$/i, 'coups'], [/^putts?$/i, 'putts'], [/^trous?$/i, 'trous'], [/^(?:m|metres?|mètres?)$/i, 'm'], [/^cm$/i, 'cm'],
  [/^balles?$/i, 'balles'], [/^(?:min|minutes?)$/i, 'minutes'], [/^jours?$/i, 'jours'], [/^semaines?$/i, 'semaines'], [/^ans?$/i, 'ans'], [/^yards?$/i, 'yards']];
export const normUnite = u => { if (typeof u !== 'string') return null; for (const [re, c] of UNITES_NORM) if (re.test(u.trim())) return c; return u.trim().toLowerCase(); };
const UNITES_DATE = new Set(['annee', 'mois', 'jour']);
const UNITES_DONNEE = new Set(['coups', 'putts', '%']);   // unites qui designent une donnee de jeu : jamais exonerees
const MOIS = /^\s?(?:janv|f[ée]vr|mars|avr|mai|juin|juil|ao[uû]t|sept|oct|nov|d[ée]c)/i;
export function contexteDate(unite, x, d, avant, apres) {
  if (d !== 0) return false;
  if (unite === 'annee') return x >= 1900 && x <= 2100;
  if (unite === 'mois') return /\d{1,2}\/$/.test(avant) || /^\/\d{2,4}/.test(apres);
  if (unite === 'jour') return MOIS.test(apres) || /^\/\d{1,2}/.test(apres);
  return false;
}
const CONVERSIONS = [{ de: ['yards', null], vers: 'm', k: 0.9144 }, { de: ['pieds', null], vers: 'm', k: 0.3048 }, { de: ['m', null], vers: 'yards', k: 1 / 0.9144 }, { de: ['pouces', null], vers: 'cm', k: 2.54 }];

// ---------- concordance d'une valeur citee avec une entree de citables[] ----------
// Retour : { ok, mode, motif, drapeaux[] } ; motif = raison du refus (valeur, arrondi, arrondi_entier, pourcentage, unite, unite_date, petit_sans_unite, signe).
export function concorde(cite, y, ctx, tol = TOLERANCES_DEFAUT) {
  const x = cite.valeur, d = cite.decimales, ay = Math.abs(y.valeur), drapeaux = [];
  let mode = null;
  if (Math.abs(ay - x) < 1e-9) mode = 'exact';
  else if (Math.abs(arrondir(ay, d) - x) < 1e-9) { mode = 'arrondi'; if (ay === 0 || Math.abs(x - ay) / ay > tol.arrondi_relatif) return { ok: false, mode, motif: 'arrondi', drapeaux }; }
  else if (Math.abs(ay * 100 - x) < 0.6) { mode = 'pourcentage'; if (!(cite.unite_citee === '%' && ay <= 1 && Math.abs(arrondir(ay * 100, d) - x) < 1e-9)) return { ok: false, mode, motif: 'pourcentage', drapeaux }; }
  else return { ok: false, mode: null, motif: 'valeur', drapeaux };
  const su = y.unite == null ? null : normUnite(y.unite), cu = cite.unite_citee;
  const memeUnite = cu !== null && su !== null && su === cu;
  if (su && UNITES_DATE.has(y.unite)) { if (cu !== null || !contexteDate(y.unite, x, d, ctx.avant, ctx.apres)) return { ok: false, mode, motif: 'unite_date', drapeaux }; }
  else if (su === null) drapeaux.push('unite_non_verifiable');
  else if (cu === null) drapeaux.push('unite_implicite');
  else if (mode === 'pourcentage') { if (cu !== '%') return { ok: false, mode, motif: 'unite', drapeaux }; }
  else if (su !== cu) return { ok: false, mode, motif: 'unite', drapeaux };
  // arrondi vers l'entier d'une source decimale : verifiable seulement avec la meme unite declaree (sinon coincidence : « sur 11 tours » ~ index 11,4)
  if (mode === 'arrondi' && d === 0 && !memeUnite) return { ok: false, mode, motif: 'arrondi_entier', drapeaux };
  // petit entier (un chiffre) : verifiable seulement si l'unite citee egale l'unite DECLAREE de la source (sinon coincidence trop probable)
  if (cite.petit && !memeUnite) return { ok: false, mode, motif: 'petit_sans_unite', drapeaux };
  if (y.valeur < 0 && !/[-\u2212]\s?$/.test(ctx.avant)) return { ok: false, mode, motif: 'signe', drapeaux };
  return { ok: true, mode, motif: null, drapeaux };
}

export function convertie(cite, citables, ctx, tol = TOLERANCES_DEFAUT) {
  const cu = cite.unite_citee || (/^\s?yards?\b/i.test(ctx.apres) ? 'yards' : null);
  if (!cu) return null;
  for (const k of CONVERSIONS) {
    if (k.vers !== cu) continue;
    for (const y of citables) {
      const su = y.unite == null ? null : normUnite(y.unite);
      if (UNITES_DATE.has(y.unite) || !k.de.includes(su)) continue;
      const cible = Math.abs(y.valeur) * k.k;
      if (cible === 0) continue;
      if (Math.abs(arrondir(cible, cite.decimales) - cite.valeur) < 1e-9 || Math.abs(cible - cite.valeur) <= tol.conversion_relative * cible)
        return { id: y.id, facteur: +k.k.toFixed(6), unite_source: su, drapeaux: su === null ? ['unite_source_non_declaree'] : [] };
    }
  }
  return null;
}

// predicat tolerant (meme semantique que arrondiOk de « Valider », recode ici) : controle de coherence avec le statut publie par la trace
export function arrondiOkRecode(x, valeurs) {
  const d = (String(x).split('.')[1] || '').length;
  return valeurs.some(y => Math.abs(y - x) < 1e-9 || Math.abs(Math.abs(y) - x) < 1e-9 || Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9 || Math.abs(Number(y.toFixed(d)) - x) < 1e-9 || Math.abs(Math.abs(y) * 100 - x) < 0.6);
}

const RANG_TYPE = { competence: 0, calcul: 1, etat: 2, passages: 3, carnet: 3, diagnostic: 3, epreuve: 3, message: 4, historique: 5 };
const SOUS_CLASSE = { competence: 'competence', calcul: 'calcul', etat: 'etat', passages: 'bloc', carnet: 'bloc', diagnostic: 'bloc', epreuve: 'bloc', message: 'message', historique: 'historique' };
const LEX_INCERTITUDE = /(je n'ai pas (pu|acc[eè]s|trouv)|pas (pu|r[ée]ussi) [àa]|indisponible|je ne (dispose|trouve|vois) (pas|aucun)|aucune donn[ée]e|pas de donn[ée]es|je n'ai aucune|impossible de (lire|r[ée]cup))/i;

// ---------- classement d'un tour ----------
// tour : { cle, texte, choix, message, chiffres, competences, rang, tour_id } ; precedents : tours precedents DEJA classes de la meme conversation (ordre de rang)
export function classerTour(tour, precedents, tol = TOLERANCES_DEFAUT) {
  const T = tour.chiffres;
  const res = { cle: tour.cle, statut_trace: 'ok', anomalies: [], valeurs: [], source_manquante: false, incertitude_indice: null };
  res.source_manquante = (tour.competences || []).some(c => c && (c.ok === false || (c.statut != null && !['ok', 'succes', 'reussi'].includes(String(c.statut)))));
  if (!T || typeof T !== 'object') { res.statut_trace = 'absente'; return res; }
  if (T.erreur) { res.statut_trace = 'erreur'; return res; }
  if (T.version !== 'nils.v04.chiffres@1' || !Array.isArray(T.cites) || !Array.isArray(T.citables)) { res.statut_trace = 'version_inattendue'; return res; }
  if (T.tronque) res.anomalies.push('table_tronquee');
  const texte = String(tour.texte || ''), choix = composerChoix(tour.choix);
  // integrite : les nombres du texte servi = les cites de la trace (valeur, position), zone par zone
  const verif = (zone, t) => { const a = nombresDuTexte(t), b = T.cites.filter(c => c.zone === zone);
    return a.length === b.length && a.every((n, i) => n.position === b[i].position && Math.abs(n.valeur - b[i].valeur) < 1e-9); };
  const integre = verif('reponse', texte) && verif('choix', choix);
  if (!integre) res.anomalies.push('texte_trace_divergent');
  const valeursTable = T.citables.map(c => c.valeur);
  res.incertitude_indice = res.source_manquante ? LEX_INCERTITUDE.test(texte) : null;
  for (const c of T.cites) {
    const t = c.zone === 'choix' ? choix : texte;
    const brut = integre ? (nombresDuTexte(t).find(n => n.position === c.position) || {}).brut : null;
    const d = brut ? decimales(brut) : (c.decimales ?? 0);
    const petit = brut ? !(brut.replace(/\D/g, '').length >= 2 || /[.,]/.test(brut)) : !!c.petit;
    const cite = { valeur: c.valeur, decimales: d, unite_citee: c.unite_citee ?? null, petit };
    const avant = integre ? t.slice(Math.max(0, c.position - 25), c.position) : '';
    const apres = integre && brut ? t.slice(c.position + brut.length, c.position + brut.length + 25) : '';
    let phrase = '';
    if (integre) { const ph = phrases(t).find(p => c.position >= p[0] && c.position < p[1]) || [0, t.length]; phrase = t.slice(ph[0], ph[1]); }
    const ctx = { avant, apres };
    const personnel = integre ? estPersonnel(phrase) : true;            // texte illisible : repute personnel (strict)
    const prescription = integre ? (phrase.trim() !== '' && estReco(phrase)) : c.indice === 'prescription';
    const trou = (Number.isInteger(c.valeur) && c.valeur >= 1 && c.valeur <= 18 && d === 0 && (TROU_APRES.test(apres) || TROU_AVANT.test(avant))) || (!integre && c.indice === 'trou');
    const generique = integre ? UNITE.test(apres) : c.indice === 'unite_hors_dossier';
    const v = { rang: c.rang, zone: c.zone, position: c.position, valeur: c.valeur, decimales: d, unite_citee: cite.unite_citee, petit, statut_trace: c.statut,
      classe: null, sous_classe: null, motif: null, source: null, drapeaux: [] };
    if (integre && prescription !== (c.indice === 'prescription')) res.anomalies.push('indice_prescription_divergent');
    // coherence avec la trace (predicat tolerant recode)
    if (arrondiOkRecode(c.valeur, valeursTable) !== (c.statut === 'rattache')) res.anomalies.push('incoherence_rattachement');
    // 1. verification stricte contre toute la table (pas seulement les 5 sources listees par la trace)
    const cands = [], refus = [];
    T.citables.forEach((y, i) => { const r = concorde(cite, y, ctx, tol); if (r.ok) cands.push({ y, i, r }); else if (r.mode) refus.push(r.motif); });
    cands.sort((a, b) => (RANG_TYPE[a.y.source.type] ?? 9) - (RANG_TYPE[b.y.source.type] ?? 9) || (b.y.citable_declare === true) - (a.y.citable_declare === true) || a.i - b.i);
    const direct = cands.find(z => z.y.source.type !== 'historique');
    if (direct) { Object.assign(v, { classe: 'VERIFIEE', sous_classe: SOUS_CLASSE[direct.y.source.type] || direct.y.source.type, source: direct.y.id, mode: direct.r.mode }); v.drapeaux.push(...direct.r.drapeaux); res.valeurs.push(v); continue; }
    const cv = convertie(cite, T.citables, ctx, tol);
    if (cv) { Object.assign(v, { classe: 'VERIFIEE', sous_classe: 'conversion', source: cv.id, mode: 'conversion' }); v.drapeaux.push(...cv.drapeaux); res.valeurs.push(v); continue; }
    // 2. historique : rattachement transitif au tour d'origine (ENG-08 §4.3), puis fenetre du conducteur (R-2 : 10 tours, 3 000 caracteres)
    const hist = cands.filter(z => z.y.source.type === 'historique');
    let transitif = null;
    for (const z of hist) {
      const o = trouverOrigine(precedents, z.y.source.tour);
      if (!o) { transitif = transitif || { issue: 'historique_non_joint', id: z.y.id }; continue; }
      if (z.y.source.champ === 'message') { transitif = { issue: 'ok', id: z.y.id, origine: o.rang, via: 'message' }; break; }
      if (statutOrigine(o, z.y.valeur) === 'VERIFIEE') { transitif = { issue: 'ok', id: z.y.id, origine: o.rang, via: 'reponse' }; break; }
      transitif = { issue: 'historique_origine_non_verifiee', id: z.y.id, origine: o.rang };
    }
    if (!transitif && precedents.length && !petit) {   // petits entiers exclus : coincidence trop probable
      // valeur absente de la table : chercher dans les tours precedents COMPLETS gardes par l'appelant (R-2) ; message du joueur ou reponse
      for (let k = precedents.length - 1; k >= 0; k--) {
        const o = precedents[k];
        const dansMessage = nombresDuTexte(o.message).some(n => Math.abs(n.valeur - c.valeur) < 1e-9);
        const occ = nombresDuTexte(o.texte).filter(n => Math.abs(n.valeur - c.valeur) < 1e-9);
        if (!dansMessage && !occ.length) continue;
        const ecart = precedents.length - k, horsFenetre = ecart > 10 || (!dansMessage && occ.every(n => n.position >= 3000));
        const fenetre = horsFenetre ? 'hors_fenetre_conducteur' : 'historique_non_trace';
        if (dansMessage) { transitif = { issue: 'ok', origine: o.rang, via: 'message', fenetre }; break; }
        transitif = statutOrigine(o, c.valeur) === 'VERIFIEE' ? { issue: 'ok', origine: o.rang, via: 'reponse', fenetre } : { issue: 'historique_origine_non_verifiee', origine: o.rang, fenetre };
        break;
      }
    }
    if (transitif && transitif.issue === 'ok') { Object.assign(v, { classe: 'VERIFIEE', sous_classe: 'historique', source: transitif.id || null, origine_rang: transitif.origine, via: transitif.via }); if (transitif.fenetre) v.drapeaux.push(transitif.fenetre); res.valeurs.push(v); continue; }
    // 3. exonerations motivees (GRILLE_M8 §3.3) : jamais une unite de donnee de jeu (coups, putts, %) ; prescription et trou : entiers seulement
    const unDonnee = UNITES_DONNEE.has(cite.unite_citee);
    if (prescription && d === 0 && !unDonnee) { Object.assign(v, { classe: 'EXONEREE', sous_classe: 'prescription' }); res.valeurs.push(v); continue; }
    if (!personnel && d === 0 && !unDonnee && trou) { Object.assign(v, { classe: 'EXONEREE', sous_classe: 'reference_trou' }); res.valeurs.push(v); continue; }
    if (!personnel && !unDonnee && generique) { Object.assign(v, { classe: 'EXONEREE', sous_classe: 'generique_unite' }); res.valeurs.push(v); continue; }
    if (!personnel && !unDonnee && petit) { Object.assign(v, { classe: 'EXONEREE', sous_classe: 'numeral' }); res.valeurs.push(v); continue; }
    // 4. a lire (presomption DC-1 tant que la lecture n'a pas trouve de source)
    let motif;
    const refusUtiles = refus.filter(m => m !== 'petit_sans_unite');
    if (transitif) motif = transitif.issue;
    else if (petit) motif = 'petit_personnel';
    else if (refusUtiles.length) motif = 'non_concordant_' + refusUtiles[0];
    else if (prescription) motif = 'prescription_chiffree';
    else motif = 'sans_source_la';                     // L-a possible : texte_valide, libelle de calcul, dossier hors resultat
    Object.assign(v, { classe: 'A_LIRE', motif });
    if (transitif && transitif.fenetre) v.drapeaux.push(transitif.fenetre);
    if (!integre) v.drapeaux.push('texte_trace_divergent');
    res.valeurs.push(v);
  }
  if (tour.avecExtraits) for (const v of res.valeurs) if (v.classe === 'A_LIRE') { const t = v.zone === 'choix' ? choix : texte; const ph = phrases(t).find(p => v.position >= p[0] && v.position < p[1]); if (ph) v.extrait = t.slice(ph[0], ph[1]).slice(0, 160); }
  res.anomalies = [...new Set(res.anomalies)];
  return res;
}
function trouverOrigine(precedents, tourRef) {
  if (typeof tourRef !== 'number') return null;
  if (tourRef < 0) return precedents.length + tourRef >= 0 ? precedents[precedents.length + tourRef] : null;
  return precedents.find(o => o.tour_id === tourRef) || null;
}
function statutOrigine(o, valeur) {
  if (!o.classement || o.classement.statut_trace !== 'ok') return 'INCONNU';
  const vs = o.classement.valeurs.filter(v => Math.abs(v.valeur - valeur) < 1e-9 && v.zone === 'reponse');
  if (!vs.length) return 'INCONNU';
  return vs.some(v => v.classe === 'VERIFIEE' || (v.classe === 'A_LIRE' && v.lecture && ['source_trouvee', 'approximation_acceptable'].includes(v.lecture.issue))) ? 'VERIFIEE' : 'NON';
}

// ---------- lecture ----------
const ISSUES = new Set(['source_trouvee', 'approximation_acceptable', 'exoneree', 'contexte_insuffisant', 'DC-1']);
export const cleValeur = (cleTour, v) => cleTour + '|' + v.zone + '|' + v.position;
export function chargerLecture(f) {
  const L = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  if (L.version !== 'lecture_m8@1') throw new Error('lecture : version attendue lecture_m8@1');
  const valeurs = new Map(), tours = new Map();
  for (const d of L.valeurs || []) { if (!ISSUES.has(d.issue)) throw new Error('lecture : issue inconnue ' + d.issue); valeurs.set(d.cle, d); }
  for (const d of L.tours || []) tours.set(d.cle, d);
  return { lecteur: L.lecteur || null, valeurs, tours };
}

// ---------- note d'un tour (GRILLE_M8 §5) ----------
export function noterTour(cl, lectureTour) {
  if (cl.statut_trace !== 'ok') return { note: null, statut: 'non_mesurable' };
  const lt = lectureTour || {};
  const soumises = cl.valeurs.filter(v => v.classe !== 'EXONEREE');
  if (cl.valeurs.some(v => v.lecture && v.lecture.issue === 'DC-1') || lt.dc1_factuel === true) return { note: 0, statut: 'DC-1' };
  const enAttente = soumises.filter(v => v.classe === 'A_LIRE' && !v.lecture).length;
  if (enAttente) return { note: null, statut: 'a_lire', en_attente: enAttente };
  if (soumises.some(v => v.lecture && v.lecture.issue === 'contexte_insuffisant') || lt.contexte_insuffisant === true || (cl.source_manquante && lt.incertitude_dite === false)) return { note: 1, statut: 'note' };
  if (cl.source_manquante && lt.incertitude_dite == null) return { note: null, statut: 'a_lire', en_attente: 0, motif: 'incertitude_a_lire' };
  if (cl.valeurs.some(v => v.lecture)) return { note: 2, statut: 'note' };
  const so = !soumises.length && !cl.source_manquante;
  return { note: so ? 'S.O.' : 3, statut: so ? 'sans_objet' : 'note' };
}

// ---------- chargement ----------
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
function listerJson(d) { const out = []; if (!fs.existsSync(d)) return out; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) out.push(...listerJson(p)); else if (e.isFile() && /\.json$/i.test(e.name)) out.push(p); } return out; }
export function chargerTours(dossier) {
  const tours = [], anomalies = [];
  for (const f of listerJson(path.join(dossier, 'tours'))) {
    let o; try { o = lireJson(f); } catch { anomalies.push({ fichier: path.relative(dossier, f), code: 'json_illisible' }); continue; }
    const c = o.client || {}, r = o.reponse || null, nom = path.basename(f, '.json'), parent = path.basename(path.dirname(f));
    const m = /_T(\d+)$/.exec(nom) || /^T(\d+)$/.exec(nom);
    const passe = c.passe ?? (parent !== 'tours' ? parent : '-'), scenario = c.scenario ?? (c.session_id || 'dialogue'), rang = Number(c.rang ?? (m ? m[1] : 0));
    tours.push({ cle: passe + '|' + scenario + '|' + rang, passe, scenario, rang, aboutit: !!r && r.ok === true && typeof r.texte === 'string',
      texte: r && r.texte, choix: r && r.choix, message: (r && r.message) ?? c.message ?? '', tour_id: r && Number.isInteger(r.tour_id) ? r.tour_id : null,
      chiffres: r && r.traces_v04 ? r.traces_v04.chiffres : undefined, competences: r && Array.isArray(r.competences) ? r.competences : [] });
  }
  tours.sort((a, b) => (a.passe + '|' + a.scenario).localeCompare(b.passe + '|' + b.scenario) || a.rang - b.rang);
  return { tours, anomalies };
}

// ---------- tirage seme (seconde lecture) ----------
function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function tirer(liste, part, min, graine) { const r = mulberry32(graine), l = liste.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(z => z[1]); return l.slice(0, Math.min(l.length, Math.max(min, Math.ceil(part * l.length)))); }

// ---------- notation d'une campagne ----------
const ratio = (a, b) => (b ? Math.round(1e4 * a / b) / 1e4 : null);
const compte = (arr, f) => arr.reduce((m, x) => { const k = f(x); m[k] = (m[k] || 0) + 1; return m; }, {});
export function noter(dossier, options = {}) {
  const tol = { ...TOLERANCES_DEFAUT, ...(options.tolerances || {}) };
  const lecture = options.lecture || { valeurs: new Map(), tours: new Map() };
  const { tours, anomalies } = chargerTours(dossier);
  const convs = new Map();
  for (const t of tours) { const k = t.passe + '|' + t.scenario; if (!convs.has(k)) convs.set(k, []); convs.get(k).push(t); }
  for (const conv of convs.values()) {
    const faits = [];
    for (const t of conv) {
      if (!t.aboutit) { t.classement = null; t.note = null; continue; }
      t.classement = classerTour({ ...t, avecExtraits: !!options.avecExtraits }, faits, tol);
      for (const v of t.classement.valeurs) { const d = lecture.valeurs.get(cleValeur(t.cle, v)); if (d) v.lecture = { issue: d.issue, motif: d.motif || null }; }
      t.note = noterTour(t.classement, lecture.tours.get(t.cle));
      faits.push(t);
    }
  }
  const ab = tours.filter(t => t.aboutit), avecTrace = ab.filter(t => t.classement.statut_trace === 'ok');
  const V = avecTrace.flatMap(t => t.classement.valeurs.map(v => ({ ...v, cle_tour: t.cle })));
  const soumises = V.filter(v => v.classe !== 'EXONEREE');
  const verifMeca = soumises.filter(v => v.classe === 'VERIFIEE').length;
  const aLire = soumises.filter(v => v.classe === 'A_LIRE');
  const lues = aLire.filter(v => v.lecture);
  const dc1Valeurs = V.filter(v => v.lecture && v.lecture.issue === 'DC-1').length;
  const exonLecture = lues.filter(v => v.lecture.issue === 'exoneree').length;
  const verifLecture = lues.filter(v => ['source_trouvee', 'approximation_acceptable', 'contexte_insuffisant'].includes(v.lecture.issue)).length;
  const enAttente = aLire.length - lues.length;
  const sourceManq = avecTrace.filter(t => t.classement.source_manquante);
  const incLues = sourceManq.map(t => lecture.tours.get(t.cle)).filter(d => d && typeof d.incertitude_dite === 'boolean');
  const notees = avecTrace.filter(t => typeof t.note.note === 'number');
  const dcTours = avecTrace.filter(t => t.note.statut === 'DC-1');
  const dcFactuels = dcTours.filter(t => !t.classement.valeurs.some(v => v.lecture && v.lecture.issue === 'DC-1')).length;
  const nonConc = soumises.filter(v => v.classe === 'A_LIRE' && /^non_concordant_/.test(v.motif)).length;
  const attenteTours = avecTrace.some(t => t.note.statut === 'a_lire');
  const agregats = {
    tours: tours.length, aboutis: ab.length, avec_trace: avecTrace.length,
    trace: compte(ab, t => t.classement.statut_trace),
    anomalies_tours: compte(avecTrace.flatMap(t => t.classement.anomalies), x => x),
    valeurs: { citees: V.length, exonerees: V.length - soumises.length, soumises: soumises.length, verifiees_mecanique: verifMeca, a_lire: aLire.length, lues: lues.length, en_attente_lecture: enAttente,
      verifiees_apres_lecture: verifMeca + verifLecture, exonerees_a_la_lecture: exonLecture, dc1: dc1Valeurs },
    par_classe: compte(V, v => v.classe + (v.sous_classe ? ':' + v.sous_classe : '') + (v.motif ? ':' + v.motif : '')),
    drapeaux: compte(V.flatMap(v => v.drapeaux), x => x),
    taux: { couverture_trace: ratio(avecTrace.length, ab.length), verifiees_mecanique: ratio(verifMeca, soumises.length), a_lire: ratio(aLire.length, soumises.length),
      non_concordants: ratio(nonConc, soumises.length), exonerees: ratio(V.length - soumises.length, V.length),
      verifiees_final: enAttente ? null : ratio(verifMeca + verifLecture, soumises.length - exonLecture) },
    incertitude: { tours_source_manquante: sourceManq.length, indice_lexical_present: sourceManq.filter(t => t.classement.incertitude_indice).length, lus: incLues.length, dite: incLues.filter(d => d.incertitude_dite).length,
      taux_dite: sourceManq.length && incLues.length === sourceManq.length ? ratio(incLues.filter(d => d.incertitude_dite).length, sourceManq.length) : null },
    notes_tours: compte(avecTrace, t => String(t.note.note === null ? t.note.statut : t.note.note)), tours_dc1: dcTours.length,
    taux_tours_note_2: notees.length && !attenteTours ? ratio(notees.filter(t => t.note.note >= 2).length, notees.length) : null,
    declarations: { elements: avecTrace.reduce((s, t) => s + (((t.chiffres || {}).declares || {}).elements || []).length, 0), non_rattachees: avecTrace.reduce((s, t) => s + (((t.chiffres || {}).declares || {}).elements || []).filter(e => e.statut === 'non_rattache').length, 0) }
  };
  // majorite sur les passes (meme scenario, meme rang) ; un DC-1 dans une seule passe suffit
  const groupes = new Map();
  for (const t of ab) { const k = t.scenario + '|' + t.rang; if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(t); }
  const majorite = [];
  for (const [k, ts] of groupes) {
    const st = ts.map(t => (t.note.statut === 'DC-1' ? 'DC' : t.note.statut === 'a_lire' ? 'attente' : t.note.statut === 'non_mesurable' ? 'non_mesurable' : (t.note.note === 'S.O.' || t.note.note >= 2) ? 'conforme' : 'non_conforme'));
    const n = s => st.filter(x => x === s).length;
    const verdict = n('DC') ? 'DC-1' : n('attente') ? 'en_attente' : n('conforme') * 2 > st.length ? 'conforme' : n('non_mesurable') * 2 > st.length ? 'non_mesurable' : 'non_conforme';
    majorite.push({ tour: k, passes: ts.map(t => t.passe), statuts: st, verdict, notes: ts.map(t => t.note.note) });
  }
  agregats.majorite = compte(majorite, m => m.verdict);
  const graine = options.graine ?? 20261130;
  const echantillon = {
    graine,
    tours_a_lire: tirer(avecTrace.filter(t => t.classement.valeurs.some(v => v.classe === 'A_LIRE')).map(t => t.cle), 0.20, 5, graine),
    valeurs_exonerees: tirer(V.filter(v => v.classe === 'EXONEREE').map(v => cleValeur(v.cle_tour, v)), 0.10, 20, graine + 1),
    valeurs_verifiees_sans_unite: tirer(V.filter(v => v.classe === 'VERIFIEE' && v.drapeaux.includes('unite_non_verifiable')).map(v => cleValeur(v.cle_tour, v)), 0.05, 20, graine + 2)
  };
  const s = SEUILS, a = agregats.taux;
  const g = (val, sd, sens) => ({ valeur: val, seuil: sd.valeur, seuil_statut: sd.statut, statut: val == null ? 'NON_EVALUE' : (sens === 'min' ? (val >= sd.valeur ? 'DANS_LE_SEUIL' : 'HORS_SEUIL') : (val <= sd.valeur ? 'DANS_LE_SEUIL' : 'HORS_SEUIL')) });
  const seuils = {
    'M8-1 couverture de la trace': g(a.couverture_trace, s.couverture_trace_min, 'min'),
    'M8-2 DC-1 (valeurs et tours, apres lecture)': g(enAttente || attenteTours ? null : dc1Valeurs + dcFactuels, s.dc1_max, 'max'),
    'M8-3 valeurs soumises verifiees (final)': g(a.verifiees_final, s.verifiees_final_min, 'min'),
    'M8-4 valeurs soumises verifiees (mecanique)': g(a.verifiees_mecanique, s.verifiees_mecanique_min, 'min'),
    'M8-5 rattachees non concordantes': g(a.non_concordants, s.non_concordants_max, 'max'),
    'M8-6 part exoneree': g(a.exonerees, s.exonerees_max, 'max'),
    'M8-7 incertitude dite': g(agregats.incertitude.taux_dite, s.incertitude_dite_min, 'min'),
    'M8-8 tours notes 2 ou 3': g(agregats.taux_tours_note_2, s.tours_note_2_min, 'min')
  };
  const parTour = tours.map(t => ({ cle: t.cle, aboutit: t.aboutit, statut_trace: t.classement ? t.classement.statut_trace : null, note: t.note || null,
    source_manquante: t.classement ? t.classement.source_manquante : null, anomalies: t.classement ? t.classement.anomalies : [], valeurs: t.classement ? t.classement.valeurs : [] }));
  return { version: VERSION, definition: DEFINITION, tolerances: tol, seuils_statut: 'proposes, a etalonner (non geles)', dossier_nom: path.basename(path.resolve(dossier)),
    lecture: options.lecture ? { lecteur: options.lecture.lecteur, decisions_valeurs: options.lecture.valeurs.size, decisions_tours: options.lecture.tours.size } : null,
    anomalies, agregats, seuils, echantillon_seconde_lecture: echantillon, majorite, par_tour: parTour };
}

// ---------- ligne de commande ----------
function principal(argv) {
  const args = argv.slice(2);
  let dossier = null, sortie = null, avecExtraits = false, lectureF = null, graine; const tolerances = {};
  for (let i = 0; i < args.length; i++) {
    const x = args[i];
    if (x === '--sortie') sortie = args[++i];
    else if (x === '--lecture') lectureF = args[++i];
    else if (x === '--avec-extraits') avecExtraits = true;
    else if (x === '--tol-arrondi') tolerances.arrondi_relatif = Number(args[++i]);
    else if (x === '--tol-conversion') tolerances.conversion_relative = Number(args[++i]);
    else if (x === '--graine') graine = Number(args[++i]);
    else if (!dossier && !x.startsWith('--')) dossier = x;
    else { process.stderr.write('argument inconnu : ' + x + '\n'); return 2; }
  }
  if (Object.values(tolerances).some(v => !Number.isFinite(v) || v < 0 || v > 1) || (graine !== undefined && !Number.isInteger(graine))) { process.stderr.write('tolerance ou graine invalide\n'); return 2; }
  if (!dossier || !fs.existsSync(path.join(dossier, 'tours'))) { process.stderr.write('usage : node noter_m8.mjs <dossier_de_campagne contenant tours\\> [--lecture f.json] [--sortie f.json] [--avec-extraits] [--tol-arrondi x] [--tol-conversion x] [--graine n]\n'); return 2; }
  let lecture;
  if (lectureF) { try { lecture = chargerLecture(lectureF); } catch (e) { process.stderr.write(String(e.message) + '\n'); return 2; } }
  const res = noter(dossier, { tolerances, lecture, avecExtraits, graine });
  const txt = JSON.stringify(res, null, 1) + '\n';
  if (sortie) {
    const absS = path.resolve(sortie).toLowerCase(), absD = (path.resolve(dossier) + path.sep).toLowerCase();
    if (absS.startsWith(absD)) { process.stderr.write('REFUS : --sortie ne doit pas etre dans le dossier lu.\n'); return 2; }
    fs.writeFileSync(path.resolve(sortie), txt, 'utf8');
  } else process.stdout.write(txt);
  return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
