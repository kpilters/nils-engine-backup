// NILS CAMPAGNE — Mesures d'un tour : texte, traces.v04, journal du plan, aiguillage, besoins, refusés, complément, bloquants, contrôle, lecture, mémoire, chiffres utilisés, compétences (avec paramètres), latence, coût en quatre catégories (D-082), session après fusion T3.
// Coût : mesuré (jetons rendus par le fournisseur à l'étape du conducteur x tarif de la table), calculé (jetons rendus par une compétence x tarif), estimé (bornes de jetons x tarif, jamais de forfait), inconnu (aucune base de calcul : arrêt côté script, sauf embedding sans tarif = conversation interrompue).
// Les sorties vont au script appelant (hors dépôt) ; la ligne de registre ne contient ni texte ni session. Données synthétiques seulement (campagnes de recette).
const brut = $input.first().json || {};
const m = $('Préparer l\'appel').first().json.meta;
// APP-4 (E0-S1 B-6) : sur un tour mémoire, le jeton de réservation ne sort ni par la réponse, ni par le registre : la sortie du conducteur est expurgée AVANT toute lecture (donc avant toute coupe de texte), puis la sortie finale l'est de nouveau. Les clés « jeton » et « jeton_tour » sont retirées ; toute occurrence de la valeur (avec ou sans tirets) devient <jeton>.
let jetonVu = false;
const jetonMem = m.memoire === true ? String($('Préparer l\'appel').first().json.entree.jeton || '') : '';
const reJeton = jetonMem ? new RegExp(jetonMem.replace(/[^0-9a-fA-F-]/g, '').split('-').join('-?'), 'gi') : null;
function expurger(v) {
  if (!reJeton) return v;
  if (typeof v === 'string') return v.replace(reJeton, () => { jetonVu = true; return '<jeton>'; });
  if (Array.isArray(v)) return v.map(expurger);
  if (v && typeof v === 'object') { const r = {}; for (const k of Object.keys(v)) if (k !== 'jeton' && k !== 'jeton_tour') r[expurger(k)] = expurger(v[k]); return r; }
  return v;
}
const o = reJeton ? expurger(JSON.parse(JSON.stringify(brut))) : brut;
const T = m.tarif, TARIFS = m.tarifs || {}, jr = o.journal || {}, tr = o.traces || {};
const REF = 'gpt-6.2-sol';
const erreurTxt = o.error ? String(o.error.message || o.error).slice(0, 300).replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '<id>') : '';
function fusionT3(session, delta) { // fusion T3 minimale de référence (D-072 A-2), identique à celle du banc CONT et de l'appelant de démonstration
  const s = JSON.parse(JSON.stringify(session || {}));
  const L = k => (s[k] = Array.isArray(s[k]) ? s[k] : []);
  const parCle = (k, d) => { const l = L(k); const i = l.findIndex(z => z && z.cle === d.cle); const el = Object.assign({}, d); delete el.op; if (i >= 0) l[i] = Object.assign({}, l[i], el); else l.push(el); };
  const parId = (k, d) => { const l = L(k); const el = Object.assign({}, d); delete el.op; const i = l.findIndex(z => z && z.id === d.id); if (i >= 0) l[i] = el; else l.push(el); };
  for (const d of delta || []) {
    if (!d || typeof d !== 'object') continue;
    if (d.op === 'fait' || d.op === 'corriger') parCle('faits', d);
    else if (d.op === 'preference') parCle('preferences', d);
    else if (d.op === 'decision') parId('decisions', d);
    else if (d.op === 'question') parId('questions', d);
    else if (d.op === 'conseil') parId('conseils', d);
    else if (d.op === 'repondre') { const q = L('questions').find(z => z && z.id === d.question_id); if (q) q.reponse = d.valeur; }
    else if (d.op === 'fermer_sujet') { if (s.sujet && s.sujet.id === d.sujet_id) s.sujet = null; }
    else if (d.op === 'sujet') { s.sujet = { id: d.id, theme: d.theme, libelle: d.libelle, cles: d.cles || [] }; s.dernier_sujet_id = d.id; }
  }
  return s;
}
const cl = v => (typeof v === 'string' ? v.slice(0, 80) : null);
const num = v => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : null);
const pick = (e, k) => { for (const src of [e, e && e.trace, e && e.jetons]) { if (src && typeof src === 'object' && src[k] != null) return src[k]; } return null; };
const bref = (v, max) => { if (v == null) return null; let s; try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch (x) { return null; } return s.length > max ? s.slice(0, max) + '…' : s; };
// Bornes de jetons par étape (estimation conservatrice). Sortie : max_output_tokens du conducteur (Paramètres). Entrée : taille estimée par le conducteur si elle est rendue, sinon la borne de Paramètres (borne DEVOS, à confirmer par Kris).
const gbr = [o.garde_budget_resultat, jr.garde_budget_resultat, tr.garde_budget_resultat].find(x => x && typeof x.entree_estimee_jetons === 'number' && x.entree_estimee_jetons > 0);
const B = { entree: gbr ? gbr.entree_estimee_jetons : m.bornes.entree, sortie: m.bornes.sortie, source_entree: gbr ? 'conducteur (garde_budget_resultat)' : 'borne DEVOS, a confirmer par Kris' };
const borne = t => (B.entree * t.entree + B.sortie * t.sortie) / 1e6;
const trouver = nom => { if (!nom) return null; const s = String(nom).toLowerCase(); let best = null; for (const k of Object.keys(TARIFS)) { const kk = k.toLowerCase(); if ((s === kk || s.startsWith(kk)) && (!best || kk.length > best.k.length)) best = { k: kk, t: TARIFS[k] }; } return best && best.t; };
const TMAX = Object.keys(TARIFS).map(k => TARIFS[k]).concat([T]).reduce((a, t) => (borne(t) > borne(a) ? t : a), T); // modèle le plus cher de la table : base de l'estimation quand le modèle est inconnu
const C = { mesure: 0, calcule: 0, estime: 0 }; let inconnuN = 0; const detail = []; const anomalies = [];
const ajouter = (cat, usd, origine, extra) => { if (cat === 'inconnu') { inconnuN++; detail.push(Object.assign({ origine, categorie: 'inconnu', usd: null }, extra || {})); return; } C[cat] += usd; detail.push(Object.assign({ origine, categorie: cat, usd: +usd.toFixed(8) }, extra || {})); };
let appels = 0, nLlm = 0, embInconnu = false, complement = false; const J = { entree: 0, sortie: 0, cache_lu: 0, cache_ecrit: 0 }; const comp = [];
const STATUTS_OK = ['ok', 'partiel', 'vide'];
for (const e of (jr.appels || [])) {
  if (e.type === 'etape') {
    appels++; if (e.etape === 'redaction_complement') complement = true;
    const mod = typeof e.modele === 'string' && e.modele ? e.modele : null;
    const refModele = !mod || mod.toLowerCase().startsWith(REF);
    const t = refModele ? T : trouver(mod); // C4 : le modèle rendu par l'API est confronté à la table des tarifs
    if (!refModele) anomalies.push('modele_etape_inattendu');
    if (!t) { ajouter('inconnu', 0, e.etape || 'etape', { modele: cl(mod) }); anomalies.push('modele_etape_sans_tarif'); continue; }
    const j = e.jetons || {};
    const ok = [j.entree, j.sortie].every(v => typeof v === 'number' && v >= 0) && [j.cache_lecture, j.cache_ecriture].every(v => v == null || (typeof v === 'number' && v >= 0));
    if (e.mesure === true && ok) {
      J.entree += j.entree; J.sortie += j.sortie; J.cache_lu += (j.cache_lecture || 0); J.cache_ecrit += (j.cache_ecriture || 0);
      ajouter('mesure', (j.entree * t.entree + (j.cache_lecture || 0) * t.cache_lu + (j.cache_ecriture || 0) * t.cache_ecrit + j.sortie * t.sortie) / 1e6, e.etape || 'etape', { jetons: { entree: j.entree, sortie: j.sortie } });
    } else { ajouter('estime', borne(t), e.etape || 'etape', { motif: 'etape non mesuree : bornes de jetons' }); anomalies.push('cout_conducteur_estime'); }
  } else if (e.type === 'competence') {
    const emb = e.embedding_paye === true || /embedding/i.test(String(e.modele || ''));
    // E7 (QUAL-S2b) : le conducteur écrit toujours haiku_in / haiku_out au premier niveau de l'entrée, à 0 par défaut. Un 0 n'est donc pas un jeton rendu : on retient la première valeur strictement positive (haiku_*, puis jetons.entree / jetons.sortie), sinon la première valeur présente (0), sinon null (champ absent).
    const posOuPremier = (...v) => { const p = v.find(x => x != null && x > 0); return p != null ? p : (v.find(x => x != null) ?? null); };
    const jI = emb ? num(pick(e, 'haiku_in')) : posOuPremier(num(pick(e, 'haiku_in')), num(e.jetons && e.jetons.entree)), jO = emb ? num(pick(e, 'haiku_out')) : posOuPremier(num(pick(e, 'haiku_out')), num(e.jetons && e.jetons.sortie));
    const n = emb ? 0 : (typeof e.appels_llm === 'number' && e.appels_llm > 0 ? e.appels_llm : (e.modele || (jI != null && jI > 0) || (jO != null && jO > 0) ? 1 : 0)); // E7 : des jetons rendus sans appels_llm ni modele comptent comme un appel modèle
    nLlm += n;
    const nom = cl(e.competence) || cl(e.capacite) || 'competence';
    if (emb) {
      const tin = num(e.jetons && e.jetons.entree);
      if (m.tarif_embedding && tin != null) ajouter('calcule', tin * m.tarif_embedding / 1e6, nom + ':embedding', { jetons: { entree: tin } });
      else { ajouter('inconnu', 0, nom + ':embedding'); embInconnu = true; }
    } else if (n > 0 && jI === 0 && jO === 0) {
      // E7 : appel modèle déclaré (appels_llm > 0, modèle, ou jetons) mais 0 jeton rendu en entrée et en sortie = jetons non rendus. Jamais zéro (D-082) : coût INCONNU (aucune base de calcul), donc arrêt côté script (B3).
      ajouter('inconnu', 0, nom, { appels_llm: n, motif: 'appel modele sans jetons rendus (0 / 0) : cout inconnu', modele: cl(e.modele) }); anomalies.push('cout_competence_inconnu');
    } else if (n > 0) {
      const t = trouver(e.modele);
      if (!t) anomalies.push('tarif_competence_absent');
      const tt = t || TMAX;
      if (jI != null && jO != null) ajouter(t ? 'calcule' : 'estime', (jI * tt.entree + jO * tt.sortie) / 1e6, nom, { jetons: { entree: jI, sortie: jO }, modele: cl(e.modele) });
      else { ajouter('estime', n * borne(tt), nom, { appels_llm: n, motif: 'jetons non rendus : bornes de jetons', modele: cl(e.modele) }); anomalies.push('cout_competence_estime'); }
    }
    comp.push({ capacite: cl(e.capacite), competence: cl(e.competence), statut: e.statut == null ? null : cl(String(e.statut)), ok: STATUTS_OK.includes(e.statut), duree_ms: e.duree_ms ?? null, appels_llm: e.appels_llm ?? null, modele: cl(e.modele), embedding: emb, motif: e.motif == null ? null : cl(String(e.motif)),
      jetons_modele: (jI != null || jO != null) ? { entree: jI, sortie: jO } : null, parametres: bref(e.parametres ?? e.params ?? e.appel ?? e.args ?? null, 600) }); // E3 : paramètres des appels de compétence
  }
}
let code = null, competenceIndirecte = null;
if (o.error) {
  if (/GARDE_BUDGET/.test(erreurTxt)) {
    const mm = /appel de mod[^ ]+le indirect non tarif[^ ]+ \(([^)]{0,40})\)/.exec(erreurTxt);
    if (mm) { code = 'garde_indirect_non_tarife'; competenceIndirecte = mm[1]; }
    else if (/embedding/i.test(erreurTxt)) code = 'garde_embedding_non_tarife'; // C2 : interruption de conversation, comme l'appel modèle indirect ; tarif à renseigner par Kris
    else code = 'garde_budget_refus';
  } else code = 'erreur_conducteur';
  // C3 : un tour en erreur peut avoir engagé des appels non mesurables (rédaction faite puis reprise refusée) : estimé aux bornes, 2 étapes pour un refus de garde, 3 pour une autre erreur. Jamais zéro, jamais un forfait.
  ajouter('estime', (code === 'erreur_conducteur' ? 3 : 2) * borne(T), 'tour_en_erreur', { motif: 'bornes de jetons par etape possible' });
  if (code === 'garde_embedding_non_tarife') { ajouter('inconnu', 0, 'embedding_sans_tarif'); embInconnu = true; }
}
const total = +(C.mesure + C.calcule + C.estime).toFixed(6);
const t4 = tr.v04 && typeof tr.v04 === 'object' ? tr.v04 : null;
const rf = (!o.error && o.reponse_fanzone && typeof o.reponse_fanzone === 'object') ? o.reponse_fanzone : {};
const texte = String(rf.reponse || rf.texte || '');
if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}|\b[0-9a-f]{16,}\b|supabase|n8n|credential/i.test(texte)) anomalies.push('exposition_technique_possible');
if (!o.error && !t4) anomalies.push('traces_v04_absentes');
// APP-2 (ENG-08 §4.3) : un profil qui allume chiffres_v04 doit rendre traces.v04.chiffres sans erreur ; sinon anomalie (non bloquante : comptée dans la synthèse).
if (!o.error && m.drapeaux && m.drapeaux.chiffres_v04 === true && !(t4 && t4.chiffres && typeof t4.chiffres === 'object' && !t4.chiffres.erreur)) anomalies.push('traces_chiffres_absentes');
if (inconnuN > 0 && !o.error) anomalies.push('cout_inconnu');
if (embInconnu) anomalies.push('cout_embedding_inconnu');
complement = complement || !!tr.complement;
const typeTour = complement ? 'complement' : comp.length === 0 ? 'sans_competence' : comp.length === 1 ? 'une_competence' : 'plusieurs_competences';
let sessionApres, historiqueEntree = null;
const sessionAvant = $('Garde campagne').first().json.appel.session;
if (!o.error && o.statut !== 'refus' && o.statut !== 'appel_invalide') {
  sessionApres = fusionT3(sessionAvant, Array.isArray(o.delta) ? o.delta : []);
  // APP-2 (QUAL-V042, ENG-08 §4.3) : la réponse est gardée COMPLÈTE dans l'historique (la coupe à 1 500 caractères perdait des chiffres que le conducteur aurait rattachés). Borne de sécurité 12 000 caractères (le plafond de sortie du conducteur, 4 000 jetons, tient en dessous) ; au-delà : anomalie, jamais de coupe silencieuse.
  if (texte.length > 12000) anomalies.push('reponse_historique_tronquee');
  historiqueEntree = { message: m.message, reponse: texte.slice(0, 12000), type_reponse: rf.type || null, registre: tr.registre || null, tour_id: m.tour_id };
} else sessionApres = sessionAvant;
const cumulApres = +(m.cumul_avant + total).toFixed(6);
// D-085 (a) : alerte à 80 % du plafond de l'enveloppe (cumul de toutes ses campagnes, après ce tour). Non bloquante : le tour est rendu normalement.
const alerte = cumulApres >= +(0.8 * m.plafond).toFixed(6) ? { seuil_pct: 80, enveloppe: m.enveloppe, cumul_usd: cumulApres, plafond_usd: m.plafond, pourcentage: +(100 * cumulApres / m.plafond).toFixed(1), seuil_usd: +(0.8 * m.plafond).toFixed(6) } : null;
const aig = t4 && t4.aiguillage ? t4.aiguillage : null;
const reponse = {
  ok: !o.error, campagne: m.campagne, enveloppe: m.enveloppe, go_ref: m.go_ref, profil: m.profil, drapeaux: m.drapeaux, session_id: m.session_id, tour_id: m.tour_id, message: m.message, type_tour: typeTour,
  statut: o.statut || null, erreur: o.error ? { code, competence: competenceIndirecte, message: erreurTxt } : null,
  texte, choix: Array.isArray(rf.choix) ? rf.choix : [], type_reponse: rf.type || null,
  traces_v04: t4,
  journal_plan: jr.plan ?? null, aiguillage: aig, besoins: tr.besoins ?? (t4 && t4.besoins) ?? null, contexte_requis: (aig && aig.contexte_requis) || null, // E3 : plan du journal, aiguillage et besoins recopiés séparément
  refuses: tr.refuses ?? null, complement: tr.complement ?? null, bloquants: jr.bloquants ?? tr.bloquants ?? null, controle_conducteur: tr.controle_conducteur ?? jr.controle_conducteur ?? null, lecture: jr.lecture ?? null, // E5
  memoire: tr.memoire || null, chiffres_utilises: rf.chiffres_utilises || o.chiffres_utilises || [], passages_utilises: rf.passages_utilises || o.passages_utilises || [],
  competences: comp, versions: Object.assign({}, ((jr.lecture || {}).versions) || {}, tr.versions || {}), registre: tr.registre || null,
  journal: { methode: jr.methode || null, motifs: Array.isArray(jr.motifs) ? jr.motifs.slice(0, 40) : null, duree_ms: jr.duree_ms ?? null, redaction_ms: (jr.lecture || {}).redaction_ms ?? null, appels: jr.appels || [] },
  latence_ms: { conducteur: jr.duree_ms ?? null, redaction: (jr.lecture || {}).redaction_ms ?? null, appelant: Date.now() - m.t0 },
  cout: { mesure_usd: +C.mesure.toFixed(6), calcule_usd: +C.calcule.toFixed(6), estime_usd: +C.estime.toFixed(6), inconnu_n: inconnuN, total_usd: total, appels_llm_competences: nLlm,
    mesure_complete: inconnuN === 0 && !o.error, jetons: J, appels_modele: appels, tarif_utilise: T, bornes_jetons: B, detail },
  campagne_registre: { enveloppe: m.enveloppe, cumul_avant_usd: +m.cumul_avant.toFixed(6), cumul_apres_usd: cumulApres, plafond_usd: m.plafond, cout_previsionnel_usd: m.previsionnel ?? null }, alerte_enveloppe: alerte,
  delta: Array.isArray(o.delta) ? o.delta : [], session_apres: sessionApres, historique_entree: historiqueEntree, anomalies: anomalies.filter((x, i) => anomalies.indexOf(x) === i)
};
const sortie = expurger({ reponse, ligne: { evenement: 'tour', campagne: m.campagne, enveloppe: m.enveloppe, go_ref: m.go_ref, session_id: m.session_id, tour_id: m.tour_id, cout_usd: total, cout_mesure_usd: reponse.cout.mesure_usd, cout_calcule_usd: reponse.cout.calcule_usd, cout_estime_usd: reponse.cout.estime_usd, cout_inconnu_n: inconnuN, statut: o.error ? (code || 'erreur') : (o.statut || 'ok'), horodatage: new Date().toISOString() } });
if (jetonVu) sortie.reponse.anomalies.push('jeton_expurge'); // le conducteur a porté la valeur hors du champ « jeton » : à instruire (critère M-10)
return [{ json: sortie }];
