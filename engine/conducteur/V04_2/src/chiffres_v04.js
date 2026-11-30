// NILS — conducteur v0.4.2-cand — chiffres citables et leur source (ENG-08, contrat v1.1, mesure M8) derrière le drapeau « chiffres_v04 » (banc seulement).
// Module PUR : sans dépendance, sans horloge, sans réseau, sans lecture d'environnement. Ne modifie jamais ses entrées. Même entrée, même sortie, octet pour octet.
// Produit traces.v04.chiffres (version nils.v04.chiffres@1) : (1) la table des nombres que la réponse pouvait citer, avec leur valeur, leur unité DÉCLARÉE et leur source ;
// (2) chaque nombre CITÉ dans le texte servi, rattaché ou non à ces sources ; (3) les déclarations « chiffres_utilises » du modèle ; (4) des comptes.
// Elle ne contient jamais de texte (réponse, message, historique, résultat, passage), de prénom, d'identifiant ni de session : des nombres, des codes de liste fermée, des chemins de clés et des positions.
// Limite assumée (K-2) : les VALEURS sont des données de jeu ; elles sont déjà dans le texte servi, la trace les associe à leur provenance (chaîne banc et profils synthétiques seulement).
// « Valider » est GELÉ : ce module ne le modifie pas, il signale (jamais ne refuse). Les recopies ci-dessous reprennent à l'identique les lignes citées du code de « Valider »
// (jsCode du nœud, numéros de ligne du code ; CAND l. 497 = ligne du fichier candidat 715e4388… où ce code se trouve) ; le test « recopies » le vérifie sur le code gelé.
'use strict';
const VERSION_CHIFFRES = 'nils.v04.chiffres@1';
const PLAFOND_PAR_GROUPE = 100, PLAFOND_TOTAL = 300, PROFONDEUR_MAX = 24, RATTACHEMENT_MAX = 5;

// ---- recopies à l'identique de « Valider » (jsCode, CAND l. 497) ----
// l. 7 (normalisation de phrase)
const nO = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
// l. 9, l. 10 (prescription / observation personnelle), l. 11, l. 12
const RECO_CUE = / (essaie|essayez|fais|faites|place|places|pose|poses|vise|visez|commence|commencez|garde|gardez|repete|repetez|prends|prenez|travaille|travaillez|prevois|prevoyez|compte|comptes|lance|lancez|mets|mettez|joue|jouez|recommence|alterne|alternez|installe|tape|tapez|frappe|frappez|echauffe|reste|restez|termine|termines|cible|objectif de|serie|series|repetitions|reps|minutes de|par seance|par jour|par semaine) /;
const PERSO_CUE = / (tu as (joue|fait|rendu|mis|termine|realise|touche|rate|manque|perdu|gagne|pris|eu|obtenu|signe|reussi)|tu (fais|touches|rates|manques|rentres|perds|gagnes|moyennes|realises|enchaines)|ton index|ta carte|tes cartes|ton dernier|ta derniere|tes derniers|tes dernieres|ce tour|cette carte|ta saison|tes resultats|ton score|tes scores|chez toi|tes parties|tes statistiques|tes stats) /;
const phrasesDe = t => String(t || '').split(/(?<=[.!?…])\s+|\n+/).filter(s => s.trim());
const estReco = s => { const n = nO(s); return RECO_CUE.test(n) && !PERSO_CUE.test(n); };
// l. 104 (extraction des nombres), l. 107 (rapprochement ; seule la portée de « sources » est adaptée : elle est ici un paramètre)
const num = s => (String(s).match(/\d+(?:[.,]\d+)?/g) || []).map(x => parseFloat(x.replace(',', '.')));
const faireArrondiOk = sources => {
  const arrondiOk = x => { const d = (String(x).split('.')[1] || '').length; for (const y of sources) { if (Math.abs(y - x) < 1e-9 || Math.abs(Math.abs(y) - x) < 1e-9) return true; if (Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9) return true; if (Math.abs(Number(y.toFixed(d)) - x) < 1e-9) return true; if (Math.abs(Math.abs(y) * 100 - x) < 0.6) return true; } return false; };
  return arrondiOk;
};
// l. 204, l. 205 (unité qui suit un nombre ; numéro de trou)
const UNITE = /^\s?(?:°|degrés?\b|s\b|sec\b|secondes?\b|min\b|minutes?\b|m\b|mètres?\b|metres?\b|cm\b|mm\b|balles?\b|coups d'essai\b|fois\b|répétitions?\b|reps?\b|mph\b|km\b|tr\b|rpm\b|kg\b|yards?\b|jours?\b|semaines?\b|heures?\b|ans\b|mots\b)/i;
const TROU_AVANT = /(?:\btrous?|n°|numéro)\s*(?:\d+\s*(?:,|et)\s*)*$|\b(?:au|sur le|du)\s$/i, TROU_APRES = /^(?:e|ème|ᵉ|er)\b/;

// ---- rattachement : mêmes quatre branches que arrondiOk (l. 107), décomposées pour dire laquelle a joué ----
const modeDe = (y, x, d) => {
  if (Math.abs(y - x) < 1e-9 || Math.abs(Math.abs(y) - x) < 1e-9) return 'exact';
  if (Math.abs(Number(Math.abs(y).toFixed(d)) - x) < 1e-9) return 'arrondi';
  if (Math.abs(Number(y.toFixed(d)) - x) < 1e-9) return 'arrondi';
  if (Math.abs(Math.abs(y) * 100 - x) < 0.6) return 'pourcentage';
  return null;
};
const decimalesDe = x => (String(x).split('.')[1] || '').length;   // même calcul que la première ligne de arrondiOk (l. 107)

// ---- composition du texte servi (même composition que « v0.4 Validation et restitution » de V04_1, l. 33 : reponse_fanzone) ----
const composerTexteServi = fz => { const z = fz && typeof fz === 'object' ? fz : {}; return [z.texte, z.message, z.reponse, ...(Array.isArray(z.blocs) ? z.blocs.map(b => b && b.texte) : [])].filter(v => typeof v === 'string').join('\n'); };
// choix (boutons de cadrage ou de calendrier) : chaînes, ou objets { libelle, question, texte } ; une chaîne par élément
const composerChoix = choix => (Array.isArray(choix) ? choix : []).flatMap(c => typeof c === 'string' ? [c] : (c && typeof c === 'object' ? [c.libelle, c.question, c.texte].filter(v => typeof v === 'string') : []));

// ---- lecture des sources ----
const CLE_OK = /^[A-Za-z0-9_]{1,40}$/;
const ID_OK = /^[A-Za-z0-9_]{1,40}(?:\.[A-Za-z0-9_]{1,40}){0,4}$/;
const CODE_OK = /^[A-Za-z0-9_.%°\/-]{1,24}$/;
const CLE_EXCLUE = /^(?:id|uuid|url|lu_le|contrat|version|requete_id|session_id)$|_id$|_uuid$/;
const SOUS_ARBRE_EXCLU = /^(?:sources|trace)$/;
const UUID_PLEIN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UUID_INTERNE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const HEXA_LONG = /^[0-9a-f]{8,}$/i;
const JETON = /(\d{4})-(\d{2})-(\d{2})|\d+(?:[.,]\d+)?/g;
const seg = k => (CLE_OK.test(String(k)) ? String(k) : '*');
const code = (v, re) => (typeof v === 'string' && re.test(v) ? v : null);
const idSeg = (id, i) => (typeof id === 'string' && ID_OK.test(id) ? id : String(i));

// nombres d'une chaîne : même expression que « Valider » ; une date ISO donne annee, mois, jour ; UUID et chaînes d'allure identifiant exclus
function nombresDeChaine(s, unite) {
  const t = String(s);
  if (UUID_PLEIN.test(t) || HEXA_LONG.test(t)) return [];
  const masque = t.replace(UUID_INTERNE, m => ' '.repeat(m.length));
  const r = [];
  for (const m of masque.matchAll(JETON)) {
    if (m[1] !== undefined) { r.push({ valeur: Number(m[1]), unite: 'annee' }, { valeur: Number(m[2]), unite: 'mois' }, { valeur: Number(m[3]), unite: 'jour' }); }
    else r.push({ valeur: parseFloat(m[0].replace(',', '.')), unite: unite || null });
  }
  return r;
}

// résultat de compétence : parcours générique de cc2.resultat ; liste déclarée « chiffres_citables » en premier
function nombresDeResultat(resultat) {
  const declares = [], autres = [];
  const visiter = (v, chemin, unite, profondeur) => {
    if (profondeur > PROFONDEUR_MAX || v === null || v === undefined) return;
    if (typeof v === 'number') { if (Number.isFinite(v)) autres.push({ valeur: v, unite, champ: chemin.join('.'), declare: false }); return; }
    if (typeof v === 'string') { for (const n of nombresDeChaine(v, unite)) autres.push({ ...n, champ: chemin.join('.'), declare: false }); return; }
    if (Array.isArray(v)) { v.forEach((e, i) => visiter(e, [...chemin, String(i)], unite, profondeur + 1)); return; }
    if (typeof v !== 'object') return;
    const uniteLocale = code(v.unite, CODE_OK) || null;
    for (const k of Object.keys(v)) {
      if (CLE_EXCLUE.test(k) || SOUS_ARBRE_EXCLU.test(k)) continue;
      if (k === 'unite') continue;
      if (k === 'chiffres_citables' && Array.isArray(v[k])) {
        v[k].forEach((c, i) => { if (!c || typeof c !== 'object') return;
          const champ = [...chemin, 'chiffres_citables', idSeg(c.id, i)].join('.'), u = code(c.unite, CODE_OK) || null;
          const feuilles = typeof c.texte === 'number' ? (Number.isFinite(c.texte) ? [{ valeur: c.texte, unite: u }] : []) : (typeof c.texte === 'string' ? nombresDeChaine(c.texte, u) : []);
          for (const n of feuilles) declares.push({ ...n, champ, declare: true }); });
        continue;
      }
      visiter(v[k], [...chemin, seg(k)], uniteLocale, profondeur + 1);
    }
  };
  visiter(resultat, [], null, 0);
  return [...declares, ...autres];
}

function idsCitablesDeclares(resultats) {
  const s = new Set();
  const lire = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach(lire); return; }
    for (const k of Object.keys(v)) { if (CLE_EXCLUE.test(k) || SOUS_ARBRE_EXCLU.test(k)) continue;
      if (k === 'chiffres_citables' && Array.isArray(v[k])) v[k].forEach((c, i) => { if (c && typeof c === 'object') s.add(idSeg(c.id, i)); }); else lire(v[k]); } };
  for (const r of resultats) lire(((r || {}).cc2 || {}).resultat);
  return s;
}

function calculsDe(preparer) {
  const r = [];
  let dossier = null;
  try { dossier = JSON.parse(String((preparer || {}).dossier_txt || 'null')); } catch (e) { dossier = null; }
  const calculs = dossier && Array.isArray(dossier.calculs_conducteur) ? dossier.calculs_conducteur : [];
  calculs.forEach((c, i) => { if (!c || typeof c !== 'object') return; const v = c.valeur;
    const ns = typeof v === 'number' ? (Number.isFinite(v) ? [{ valeur: v, unite: null }] : []) : (typeof v === 'string' ? nombresDeChaine(v, null) : []);
    for (const n of ns) r.push({ ...n, champ: 'calculs_conducteur.' + i }); });
  return r;
}

function etatDe(session) {
  const r = [];
  const faits = session && Array.isArray(session.faits) ? session.faits : [];
  for (const f of faits) { if (!f || typeof f !== 'object') continue; const v = f.valeur;
    let n = null;
    if (typeof v === 'number' && Number.isFinite(v)) n = v;
    else if (typeof v === 'string' && /^\s*[-+]?\d+(?:[.,]\d+)?\s*$/.test(v)) n = parseFloat(v.replace(',', '.'));
    if (n !== null) r.push({ valeur: n, unite: null, champ: 'faits.' + seg(f.cle) }); }
  return r;
}

function historiqueDe(historique) {
  const h = Array.isArray(historique) ? historique : [];
  const r = [];
  h.forEach((e, k) => { if (!e || typeof e !== 'object') return;
    const tour = Number.isInteger(e.tour_id) ? e.tour_id : k - h.length;   // rang négatif : -1 = tour précédent
    for (const champ of ['message', 'reponse']) if (typeof e[champ] === 'string') for (const n of nombresDeChaine(e[champ], null)) r.push({ ...n, champ, tour, ordre: k }); });
  return r;
}

// ---- table des citables ----
const RANG_TYPE = { competence: 0, calcul: 1, etat: 2, message: 3, passages: 4, carnet: 4, diagnostic: 4, epreuve: 4, historique: 5 };
function construireTable({ resultats_initial, resultats_complement, preparer, session, message, historique }) {
  const groupes = [];   // { type, competence, capacite, passage, tour?, items }
  const resultats = [[resultats_initial, 'initial'], [resultats_complement, 'complement']];
  for (const [liste, passage] of resultats) for (const r of (Array.isArray(liste) ? liste : [])) {
    if (!r || typeof r !== 'object') continue;
    groupes.push({ type: 'competence', competence: code(r.competence, ID_OK), capacite: code(r.capacite, ID_OK), passage, items: nombresDeResultat(((r.cc2 || {}).resultat)) }); }
  groupes.push({ type: 'calcul', items: calculsDe(preparer) });
  const bloc = (type, champ) => { const t = preparer && typeof preparer[champ] === 'string' ? preparer[champ] : ''; groupes.push({ type, items: nombresDeChaine(t, null).map(n => ({ ...n, champ: type })) }); };
  bloc('passages', 'passages_txt'); bloc('carnet', 'radar_txt'); bloc('diagnostic', 'diagnostic_txt'); bloc('epreuve', 'epreuve_txt');
  groupes.push({ type: 'etat', items: etatDe(session) });
  groupes.push({ type: 'message', items: typeof message === 'string' ? nombresDeChaine(message, null).map(n => ({ ...n, champ: 'message' })) : [] });
  groupes.push({ type: 'historique', items: historiqueDe(historique) });
  const citables = [], meta = [], n_omis = {};
  let total = 0, tronque = false;
  for (const g of groupes) {
    let garde = 0;
    for (const it of g.items) {
      if (garde >= PLAFOND_PAR_GROUPE || total >= PLAFOND_TOTAL) { n_omis[g.type] = (n_omis[g.type] || 0) + 1; tronque = true; continue; }
      garde++; total++;
      const hist = g.type === 'historique';
      citables.push({ id: 'C' + total, valeur: it.valeur, unite: it.unite === undefined ? null : it.unite,
        source: { type: g.type, competence: g.type === 'competence' ? g.competence : null, capacite: g.type === 'competence' ? g.capacite : null, champ: it.champ, tour: hist ? it.tour : 'courant', passage: g.type === 'competence' ? g.passage : null },
        citable_declare: it.declare === true });
      meta.push({ rang_type: RANG_TYPE[g.type], declare: it.declare === true ? 0 : 1, ordre: hist ? -it.ordre : 0, indice: citables.length - 1 });
    }
  }
  return { citables, meta, tronque, n_omis };
}

// ---- rattachement ----
// « ok » = le prédicat recopié arrondiOk (l. 107) sur l'ensemble des valeurs de la table ; sources et mode viennent de la décomposition modeDe (même résultat, testé)
function rattacher(x, table, arrondiOk) {
  const d = decimalesDe(x), trouves = [];
  table.citables.forEach((c, i) => { const mode = modeDe(c.valeur, x, d); if (mode !== null) trouves.push({ c, mode, m: table.meta[i] }); });
  trouves.sort((a, b) => (a.m.rang_type - b.m.rang_type) || (a.m.declare - b.m.declare) || (a.m.ordre - b.m.ordre) || (a.m.indice - b.m.indice));
  return { d, ok: arrondiOk(x), sources: trouves.slice(0, RATTACHEMENT_MAX).map(z => z.c.id), mode: trouves.length ? trouves[0].mode : null };
}

// ---- nombres cités dans le texte servi ----
const UNITES_CITEES = [[/^\s?%/, '%'], [/^\s?coups?\b/i, 'coups'], [/^\s?putts?\b/i, 'putts'], [/^\s?trous?\b/i, 'trous'], [/^\s?(?:m|mètres?|metres?)\b/i, 'm'], [/^\s?cm\b/i, 'cm'], [/^\s?balles?\b/i, 'balles'],
  [/^\s?minutes?\b/i, 'minutes'], [/^\s?jours?\b/i, 'jours'], [/^\s?semaines?\b/i, 'semaines'], [/^\s?ans?\b/i, 'ans']];
const uniteCitee = apres => { for (const [re, c] of UNITES_CITEES) if (re.test(apres)) return c; return null; };
function phrasesAvecPositions(t) {
  const re = /(?<=[.!?…])\s+|\n+/g, r = [];
  let debut = 0, m;
  while ((m = re.exec(t)) !== null) { r.push([debut, m.index]); debut = m.index + m[0].length; if (m[0].length === 0) re.lastIndex++; }
  r.push([debut, t.length]);
  return r;
}
function citesDe(texte, zone, table, depart, arrondiOk) {
  const t = String(texte || ''), phrases = phrasesAvecPositions(t), sortie = [];
  for (const m of t.matchAll(/\d+(?:[.,]\d+)?/g)) {
    const s = m[0], i = m.index, x = parseFloat(s.replace(',', '.'));
    const apres = t.slice(i + s.length), avant = t.slice(Math.max(0, i - 25), i);
    const ph = phrases.find(p => i >= p[0] && i < p[1]) || [0, t.length];
    const phrase = t.slice(ph[0], ph[1]);
    const r = rattacher(x, table, arrondiOk);
    const v = Number(s.replace(',', '.'));
    const trou = Number.isInteger(v) && v >= 1 && v <= 18 && !/[.,]/.test(s) && (TROU_APRES.test(apres) || TROU_AVANT.test(avant));
    const indice = (phrase.trim() && estReco(phrase)) ? 'prescription' : (trou ? 'trou' : (UNITE.test(apres) ? 'unite_hors_dossier' : null));
    sortie.push({ rang: depart + sortie.length + 1, zone, position: i, valeur: x, decimales: r.d, unite_citee: uniteCitee(apres), statut: r.ok ? 'rattache' : 'non_rattache', sources: r.sources, mode: r.mode,
      petit: !(s.replace(/\D/g, '').length >= 2 || /[.,]/.test(s)), indice });
  }
  return sortie;
}

// ---- déclarations du modèle (chiffres_utilises) ----
const DECLARE_NUMERIQUE = /^\s*[-+]?\d+(?:[.,]\d+)?\s*(?:%|coups?|putts?)?\s*$/;   // même expression que « Valider », l. 109
function declaresDe(chiffres_utilises, resultats, table, arrondiOk) {
  const ids = idsCitablesDeclares(resultats), elements = [];
  let n_non_numeriques = 0;
  (Array.isArray(chiffres_utilises) ? chiffres_utilises : []).forEach((e, i) => {
    const z = String(e), rang = i + 1;
    if (ids.has(z.trim())) {
      const fin = '.' + z.trim(), sources = table.citables.filter(c => c.citable_declare && ('.' + c.source.champ).endsWith('.chiffres_citables' + fin)).slice(0, RATTACHEMENT_MAX).map(c => c.id);
      elements.push({ rang, id_citable: z.trim(), statut: 'rattache', sources });
    } else if (DECLARE_NUMERIQUE.test(z)) {
      const v = Math.abs(parseFloat(z.replace(',', '.').replace(/[^\d.]/g, '')));
      const r = rattacher(v, table, arrondiOk);
      elements.push({ rang, valeur: v, statut: r.ok ? 'rattache' : 'non_rattache', sources: r.sources });
    } else n_non_numeriques++;
  });
  return { elements, n_non_numeriques };
}

function tracerChiffres(entree) {
  const e = entree || {};
  const table = construireTable(e);
  const sourcesNum = table.citables.map(c => c.valeur);
  const arrondiOk = faireArrondiOk(sourcesNum);
  const cites = [...citesDe(typeof e.texte === 'string' ? e.texte : '', 'reponse', table, 0, arrondiOk)];
  cites.push(...citesDe(composerChoix(e.choix).join('\n'), 'choix', table, cites.length, arrondiOk));
  const resultats = [...(Array.isArray(e.resultats_initial) ? e.resultats_initial : []), ...(Array.isArray(e.resultats_complement) ? e.resultats_complement : [])];
  const declares = declaresDe(e.chiffres_utilises, resultats, table, arrondiOk);
  const nr = cites.filter(c => c.statut === 'non_rattache');
  return { version: VERSION_CHIFFRES, citables: table.citables, cites, declares,
    comptes: { n_citables: table.citables.length, n_cites: cites.length, n_rattaches: cites.length - nr.length, n_non_rattaches: nr.length, n_non_rattaches_hors_petits_et_indices: nr.filter(c => !c.petit && c.indice === null).length },
    tronque: table.tronque, n_omis: table.n_omis };
}

module.exports = { VERSION_CHIFFRES, tracerChiffres, composerTexteServi, composerChoix, PLAFOND_PAR_GROUPE, PLAFOND_TOTAL,
  RECOPIES: { nO, RECO_CUE, PERSO_CUE, phrasesDe, estReco, num, faireArrondiOk, UNITE, TROU_AVANT, TROU_APRES }, phrasesAvecPositions, modeDe };
