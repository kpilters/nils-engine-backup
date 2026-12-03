// NILS — contrôle de recopie des contenus non restituables (V2-RECOPIE, preparation/CONVERGENCE_V2/CONTRAT_RECOPIE.md §1 à §8). Module PUR :
// sans dépendance, sans horloge, sans réseau, sans lecture d'environnement ; ne modifie jamais ses entrées ; même entrée, même sortie.
// Entrées : résultats d'« Appels (initial) » et « (complément) », sortie du conducteur (réponse et delta), réponse brute du même appel, messages du joueur.
// Sortie : { decision, change, sortie, trace }. La trace ne porte ni texte, ni extrait, ni position, ni empreinte d'une suite, ni message d'exception.
// Aucun drapeau : le contrôle ne se désactive pas. Échec fermé : toute exception ou tout passage introuvable donne un repli.
'use strict';
const VERSION_RECOPIE = 'nils.recopie@1';
const SEUIL = 8;   // mots consécutifs ; réglage INITIAL (D-190), défini ici seulement ; tout changement : ZEUS avec QUALYS et SECURITY (§2.3)
const PHRASE_REPLI = "Je n'ai pas réussi à finir ma réponse là-dessus proprement. Redis-moi en une phrase ce que tu attends en priorité, et je repars de là.";
const LIBELLE_FIXE = 'libellé non repris';
// Découpage des fiches par « Appels », nœud « Lire la réponse » (D-192) : morceaux de 1 080 caractères au plus, suite préfixée « (suite <id>) ».
const TAILLE_MORCEAU = 1080;
const prefixeSuite = id => '(suite ' + id + ') ';
const CODE_COURT = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,39}$/;
const CLES_IDENTIFIANT = ['op', 'id', 'question_id', 'cle', 'fiche', 'sujet_id'];
const OPS_NON_RECUES = ['question', 'conseil'];
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liste = v => (Array.isArray(v) ? v : []);

// §2.2 : même règle des deux côtés
const mots = s => String(s).normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').split(/[^a-z0-9]+/).filter(Boolean);

// parcours de toutes les chaînes d'une valeur ; cles = vrai : les noms de clés sont aussi rendus (sorties seulement)
function parcourir(v, f, cles) {
  if (typeof v === 'string') { f(v); return; }
  if (Array.isArray(v)) { for (const e of v) parcourir(e, f, cles); return; }
  if (isObj(v)) for (const k of Object.keys(v)) { if (cles) f(k); parcourir(v[k], f, cles); }
}

// ---- contenus (§2.1) ----
function restituable(r) {
  const c = isObj(r.cc2) ? r.cc2 : {}, src = c.sources;
  const eos = r.competence === 'eos' || String(r.capacite || '').startsWith('eos.');
  if (eos) return Array.isArray(src) && src.length > 0 && src.every(z => isObj(z) && z.restitution_autorisee === true);
  return !liste(src).some(z => isObj(z) && z.restitution_autorisee === false);
}
const idDe = o => { for (const k of ['id', 'ref_id', 'question_id', 'code', 'fiche_id']) if (typeof o[k] === 'string' && CODE_COURT.test(o[k])) return o[k]; return null; };
const texteDe = o => [o.texte, o.contenu, o.extrait].find(z => typeof z === 'string' && z !== '');
const idMorceau = o => (isObj(o) && typeof texteDe(o) === 'string' ? (o.id || o.ref_id || null) : null);
// morceaux consécutifs de même id : comparés aussi raccordés, préfixe de suite retiré ; un morceau de 1 080 caractères peut avoir été coupé au milieu d'un mot : raccord collé en plus
function raccords(tableau, ajouter) {
  for (let i = 0; i < tableau.length;) {
    const id = idMorceau(tableau[i]);
    let j = i + 1;
    if (id !== null) while (j < tableau.length && idMorceau(tableau[j]) === id) j++;
    if (j - i > 1) {
      let espace = texteDe(tableau[i]), colle = espace, avant = espace, ambigu = false;
      for (let k = i + 1; k < j; k++) {
        const brut = texteDe(tableau[k]), p = prefixeSuite(id), corps = brut.startsWith(p) ? brut.slice(p.length) : brut;
        const coupe = avant.length >= TAILLE_MORCEAU;
        espace += ' ' + corps; colle += (coupe ? '' : ' ') + corps; ambigu = ambigu || coupe; avant = brut;
      }
      const code = CODE_COURT.test(String(id)) ? String(id) : null;
      ajouter(espace, code); if (ambigu) ajouter(colle, code);
    }
    i = j;
  }
}
function lireContenus(resultats) {
  const contenus = [], passages = [];
  let non_restituables = 0;
  for (const r of resultats) {
    if (!isObj(r)) continue;
    const c = isObj(r.cc2) ? r.cc2 : {};
    if (r.competence === 'eos' && isObj(r.cc2)) {   // même liste que « Préparer la rédaction (base) »
      const l = Array.isArray((c.resultat || {}).passages) ? c.resultat.passages : liste(c.explications);
      for (const p of l) passages.push({ id: (p || {}).id || (p || {}).ref_id || null, source: (p || {}).source || (p || {}).type || null });
    }
    if (restituable(r)) continue;
    const avant = contenus.length;
    const ajouter = (texte, id) => contenus.push({ mots: mots(texte), id });
    const visiter = (v, id) => {
      if (typeof v === 'string') { ajouter(v, id); return; }
      if (Array.isArray(v)) { raccords(v, ajouter); for (const e of v) visiter(e, id); return; }
      if (isObj(v)) { const ici = idDe(v) || id; for (const k of Object.keys(v)) visiter(v[k], ici); }
    };
    for (const k of ['resultat', 'explications', 'prescriptions']) visiter(c[k], null);
    if (contenus.length > avant) non_restituables++;
  }
  return { contenus, passages, non_restituables };
}
// passages transmis au modèle (passages_meta) que le contrôle ne retrouve pas (§3, échec fermé)
function passagesRetrouves(meta, passages) {
  if (meta === null || meta === undefined) return true;
  if (!Array.isArray(meta)) return false;
  const cle = p => JSON.stringify([p.id ?? null, p.source ?? null]), reste = new Map();
  for (const p of passages) reste.set(cle(p), (reste.get(cle(p)) || 0) + 1);
  for (const m of meta) { if (!isObj(m)) return false; const n = reste.get(cle(m)) || 0; if (!n) return false; reste.set(cle(m), n - 1); }
  return true;
}

// ---- comparaison (§2.3) ----
function fenetres(messages) {
  const s = new Set();
  for (const m of messages) { if (typeof m !== 'string') continue; const t = mots(m); for (let i = 0; i + SEUIL <= t.length; i++) s.add(t.slice(i, i + SEUIL).join(' ')); }
  return s;
}
function comparateur(contenus, joueur) {
  const positions = new Map(), idEn = [];
  let p = 0;
  for (const c of contenus) { for (const m of c.mots) { let l = positions.get(m); if (!l) positions.set(m, l = []); l.push(p); idEn[p] = c.id; p++; } p++; }   // p++ : aucune suite à cheval sur deux contenus
  const stats = { suite_max: 0, courtes: new Set(), au_seuil: new Set(), codes: new Set() };
  // rend vrai si la chaîne porte une fenêtre de SEUIL mots d'un contenu, non dite en entier par le joueur
  const detecte = chaine => {
    const t = mots(chaine), long = [], fautif = [];
    let prec = new Map();
    for (let i = 0; i < t.length; i++) {
      const cour = new Map(), cles = positions.get(t[i]) || [];
      let max = 0, fen = null;
      for (const q of cles) {
        const n = (prec.get(q - 1) || 0) + 1; cour.set(q, n); if (n > max) max = n;
        if (n >= SEUIL) { if (fen === null) fen = joueur.has(t.slice(i - SEUIL + 1, i + 1).join(' ')) ? false : true; if (fen && idEn[q]) stats.codes.add(idEn[q]); }
      }
      long[i] = max; fautif[i] = fen === true; prec = cour;
    }
    for (let i = 0; i < t.length; i++) {
      const n = long[i];
      if (!n || long[i + 1] === n + 1) continue;   // fin de suite maximale
      if (n > stats.suite_max) stats.suite_max = n;
      const cle = t.slice(i - n + 1, i + 1).join(' ');   // gardée en mémoire seulement : une même suite présente dans plusieurs sorties compte une fois
      if (n === 6 || n === 7) stats.courtes.add(cle);
      if (n >= SEUIL) for (let k = i - n + SEUIL; k <= i; k++) if (fautif[k]) { stats.au_seuil.add(cle); break; }
    }
    return fautif.includes(true);
  };
  return { detecte, stats };
}

// ---- delta (§2.4, §3) ----
const exerciceServi = e => isObj(e) && ((e.op === 'fait' && /^eos_exercice_/.test(String(e.cle))) || (e.op === 'repondre' && typeof e.valeur === 'string' && e.valeur.startsWith('exercice servi : ')));
const recue = e => !(isObj(e) && OPS_NON_RECUES.includes(e.op)) && !exerciceServi(e);
const remplacer = (v, fautive) => (typeof v === 'string' ? (fautive(v) ? LIBELLE_FIXE : v) : (Array.isArray(v) ? v.map(z => remplacer(z, fautive)) : (isObj(v) ? Object.fromEntries(Object.entries(v).map(([k, z]) => [k, remplacer(z, fautive)])) : v)));
// rend { entree (null = retirée), touchee }
function traiterEntree(e, detecte) {
  const fautives = new Set(); let cle = false;
  parcourir(e, s => { if (detecte(s)) fautives.add(s); }, false);
  const cles = v => { if (Array.isArray(v)) v.forEach(cles); else if (isObj(v)) for (const k of Object.keys(v)) { if (detecte(k)) cle = true; cles(v[k]); } };
  cles(e);
  if (!fautives.size && !cle) return { entree: e, touchee: false };
  const diagnostic = isObj(e) && e.op === 'question' && e.cle === 'eos_diagnostic';
  if (cle || !(diagnostic || exerciceServi(e))) return { entree: null, touchee: true };
  const ids = [...CLES_IDENTIFIANT.map(k => e[k]), isObj(e.valeur) ? e.valeur.id : undefined];
  if (ids.some(z => typeof z === 'string' && fautives.has(z))) return { entree: null, touchee: true };
  return { entree: remplacer(e, s => fautives.has(s)), touchee: true };
}

// ---- sorties ----
const reponseRepli = () => ({ type: 'sans_reponse', reponse: PHRASE_REPLI, choix: [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [] });
function composer(sortie, trace, delta, repli) {
  const s = isObj(sortie) ? sortie : {}, j = isObj(s.journal) ? s.journal : {};
  const motifs = [...liste(j.motifs), ...(trace.action === 'aucune' ? [] : ['recopie:' + trace.action])];
  const journal = trace.action === 'aucune' ? s.journal : { ...j, motifs, ...(repli ? { ui_type: 'sans_reponse' } : {}) };
  return { ...s, ...(repli ? { statut: 'echec', reponse_fanzone: reponseRepli() } : {}), ...(delta !== undefined ? { delta } : {}), journal, traces: { ...(isObj(s.traces) ? s.traces : {}), recopie: trace } };
}
const tracer = o => ({ version: VERSION_RECOPIE, seuil: SEUIL, resultats_non_restituables: o.non_restituables || 0, contenus_compares: o.contenus || 0,
  suite_max: o.stats ? o.stats.suite_max : 0, suites_6_7: o.stats ? o.stats.courtes.size : 0, suites_au_seuil: o.stats ? o.stats.au_seuil.size : 0,
  sorties: o.sorties || [], codes: o.stats ? [...o.stats.codes].sort().slice(0, 20) : [], entrees_delta_traitees: o.entrees || 0, action: o.action, motif: o.motif || null });

// Repli technique : sans contenus fiables, ne reste dans « delta » qu'une entrée reçue par le joueur dont aucune chaîne ne peut porter SEUIL mots (hors ses propres messages).
function repliTechnique(entree, motif, comptes) {
  let delta = [];
  try {
    const joueur = fenetres(liste(entree.messages_joueur));
    const sure = s => { const t = mots(s); for (let i = 0; i + SEUIL <= t.length; i++) if (!joueur.has(t.slice(i, i + SEUIL).join(' '))) return false; return true; };
    delta = liste(entree.sortie.delta).filter(e => { if (!isObj(e) || !recue(e)) return false; let ok = true; parcourir(e, s => { if (!sure(s)) ok = false; }, true); return ok; });
  } catch (e) { delta = []; }
  const trace = tracer({ ...(comptes || {}), action: 'repli_technique', motif });
  let sortie;
  try { sortie = composer(entree.sortie, trace, delta, true); }
  catch (e) { sortie = { v: 1, statut: 'echec', reponse_fanzone: reponseRepli(), delta: [], journal: { motifs: ['recopie:repli_technique'], ui_type: 'sans_reponse' }, traces: { recopie: trace } }; }
  return { decision: 'repli_technique', change: true, sortie, trace };
}

function appliquer(entree) {
  const sortie = entree.sortie;
  const lus = lireContenus([...liste(entree.resultats_initial), ...liste(entree.resultats_complement)]);
  const comptes = { non_restituables: lus.non_restituables, contenus: lus.contenus.length };
  if (!passagesRetrouves(entree.passages_meta, lus.passages)) return repliTechnique(entree, 'contenu_introuvable', comptes);
  if (!lus.non_restituables) return { decision: 'sans_objet', change: false, sortie, trace: null };
  const { detecte, stats } = comparateur(lus.contenus, fenetres(liste(entree.messages_joueur)));
  const touchees = new Set();
  const controler1 = (v, nom) => parcourir(v, s => { if (detecte(s)) touchees.add(nom); }, true);
  const fz = isObj(sortie.reponse_fanzone) ? sortie.reponse_fanzone : {};
  if (sortie.reponse_fanzone !== undefined && !isObj(sortie.reponse_fanzone)) controler1(sortie.reponse_fanzone, 'autre');
  for (const k of Object.keys(fz)) {
    const nom = ['reponse', 'texte', 'message', 'blocs'].includes(k) ? 'reponse' : (['choix', 'sujet_compris'].includes(k) ? 'choix' : 'autre');
    if (detecte(k)) touchees.add('autre');
    controler1(fz[k], nom);
  }
  // réponse brute du même appel (une conversion d'unités peut couper une suite dans la réponse servie)
  if (typeof entree.reponse_brute === 'string' && detecte(entree.reponse_brute)) touchees.add('reponse');
  const repli = touchees.size > 0;
  if (sortie.delta !== undefined && sortie.delta !== null && !Array.isArray(sortie.delta)) throw new Error('delta non conforme');
  let entrees = 0;
  const traitees = [];
  for (const e of liste(sortie.delta)) {
    const r = traiterEntree(e, detecte);
    if (r.touchee) entrees++;
    if (r.entree !== null && (!repli || recue(e))) traitees.push(r.entree);
  }
  if (entrees) touchees.add('delta');
  const action = repli ? 'repli' : (entrees ? 'delta_traite' : 'aucune');
  const trace = tracer({ ...comptes, stats, action, entrees, sorties: ['reponse', 'choix', 'delta', 'autre'].filter(z => touchees.has(z)) });
  return { decision: action, change: true, sortie: composer(sortie, trace, repli || entrees ? traitees : undefined, repli), trace };
}

function controler(entree) {
  try { return appliquer(entree); } catch (e) { return repliTechnique(entree || {}, 'exception'); }
}

module.exports = { VERSION_RECOPIE, SEUIL, PHRASE_REPLI, LIBELLE_FIXE, TAILLE_MORCEAU, prefixeSuite, mots, restituable, lireContenus, controler };
