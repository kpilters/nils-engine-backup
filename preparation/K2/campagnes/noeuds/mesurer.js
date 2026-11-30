// NILS CAMPAGNE — Mesures d'un tour : texte, traces.v04, journal du plan, besoins, mémoire, chiffres utilisés, compétences, latence, coût (conducteur mesuré + compétences estimé), session après fusion T3.
// Les sorties vont au script appelant (hors dépôt) ; la ligne de registre ne contient ni texte ni session. Données synthétiques seulement (campagnes de recette).
const o = $input.first().json || {};
const m = $('Préparer l\'appel').first().json.meta;
const T = m.tarif, jr = o.journal || {}, tr = o.traces || {};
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
let coutCond = 0, inconnu = false, appels = 0, embUsd = 0, embInconnu = false, nLlm = 0; const J = { entree: 0, sortie: 0, cache_lu: 0, cache_ecrit: 0 }; const comp = [];
const STATUTS_OK = ['ok', 'partiel', 'vide'];
for (const e of (jr.appels || [])) {
  if (e.type === 'etape') {
    appels++; const j = e.jetons || {};
    const ok = [j.entree, j.sortie].every(v => typeof v === 'number' && v >= 0) && [j.cache_lecture, j.cache_ecriture].every(v => v == null || (typeof v === 'number' && v >= 0));
    if (e.mesure !== true || !ok) { inconnu = true; continue; }
    J.entree += j.entree; J.sortie += j.sortie; J.cache_lu += (j.cache_lecture || 0); J.cache_ecrit += (j.cache_ecriture || 0);
    coutCond += (j.entree * T.entree + (j.cache_lecture || 0) * T.cache_lu + (j.cache_ecriture || 0) * T.cache_ecrit + j.sortie * T.sortie) / 1e6;
  } else if (e.type === 'competence') {
    const emb = e.embedding_paye === true || /embedding/i.test(String(e.modele || ''));
    const n = emb ? 0 : (typeof e.appels_llm === 'number' && e.appels_llm > 0 ? e.appels_llm : (e.modele ? 1 : 0));
    nLlm += n;
    if (emb) { const tin = e.jetons && e.jetons.entree; if (m.tarif_embedding && typeof tin === 'number' && tin >= 0) embUsd += tin * m.tarif_embedding / 1e6; else embInconnu = true; }
    comp.push({ capacite: cl(e.capacite), competence: cl(e.competence), statut: e.statut == null ? null : cl(String(e.statut)), ok: STATUTS_OK.includes(e.statut), duree_ms: e.duree_ms ?? null, appels_llm: e.appels_llm ?? null, modele: cl(e.modele), embedding: emb, motif: e.motif == null ? null : cl(String(e.motif)) });
  }
}
const coutComp = +(nLlm * m.forfait).toFixed(6); // estimé : forfait par appel modèle de compétence non mesuré
let code = null, competenceIndirecte = null;
if (o.error) {
  if (/GARDE_BUDGET/.test(erreurTxt)) {
    const mm = /appel de mod[^ ]+le indirect non tarif[^ ]+ \(([^)]{0,40})\)/.exec(erreurTxt);
    if (mm) { code = 'garde_indirect_non_tarife'; competenceIndirecte = mm[1]; } else code = 'garde_budget_refus';
  } else code = 'erreur_conducteur';
}
const forfaitErreur = o.error ? m.forfait : 0; // un tour en erreur peut avoir engagé des appels non mesurables : estimé, jamais zéro
const total = +(coutCond + embUsd + coutComp + forfaitErreur).toFixed(6);
const t4 = tr.v04 && typeof tr.v04 === 'object' ? tr.v04 : null;
const rf = (!o.error && o.reponse_fanzone && typeof o.reponse_fanzone === 'object') ? o.reponse_fanzone : {};
const texte = String(rf.reponse || rf.texte || '');
const anomalies = [];
if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}|\b[0-9a-f]{16,}\b|supabase|n8n|credential/i.test(texte)) anomalies.push('exposition_technique_possible');
if (!o.error && !t4) anomalies.push('traces_v04_absentes');
if (inconnu) anomalies.push('cout_conducteur_inconnu');
if (embInconnu) anomalies.push('cout_embedding_inconnu');
let sessionApres, historiqueEntree = null;
const sessionAvant = $('Garde campagne').first().json.appel.session;
if (!o.error && o.statut !== 'refus' && o.statut !== 'appel_invalide') {
  sessionApres = fusionT3(sessionAvant, Array.isArray(o.delta) ? o.delta : []);
  historiqueEntree = { message: m.message, reponse: texte.slice(0, 1500), type_reponse: rf.type || null, registre: tr.registre || null, tour_id: m.tour_id };
} else sessionApres = sessionAvant;
const cumulApres = +(m.cumul_avant + total).toFixed(6);
const reponse = {
  ok: !o.error, campagne: m.campagne, go_ref: m.go_ref, profil: m.profil, drapeaux: m.drapeaux, session_id: m.session_id, tour_id: m.tour_id,
  statut: o.statut || null, erreur: o.error ? { code, competence: competenceIndirecte, message: erreurTxt } : null,
  texte, choix: Array.isArray(rf.choix) ? rf.choix : [], type_reponse: rf.type || null,
  traces_v04: t4, journal_plan: (t4 && t4.aiguillage) || tr.plan || null, besoins: (t4 && t4.aiguillage && t4.aiguillage.contexte_requis) || tr.besoins || (t4 && t4.besoins) || null,
  memoire: tr.memoire || null, chiffres_utilises: rf.chiffres_utilises || o.chiffres_utilises || [], passages_utilises: rf.passages_utilises || o.passages_utilises || [],
  competences: comp, versions: Object.assign({}, ((jr.lecture || {}).versions) || {}, tr.versions || {}), registre: tr.registre || null,
  journal: { methode: jr.methode || null, motifs: Array.isArray(jr.motifs) ? jr.motifs.slice(0, 40) : null, duree_ms: jr.duree_ms ?? null, redaction_ms: (jr.lecture || {}).redaction_ms ?? null, appels: jr.appels || [] },
  latence_ms: { conducteur: jr.duree_ms ?? null, redaction: (jr.lecture || {}).redaction_ms ?? null, appelant: Date.now() - m.t0 },
  cout: { conducteur_usd: +coutCond.toFixed(6), embedding_usd: +embUsd.toFixed(8), competences_estime_usd: coutComp, competences_estime: true, appels_llm_competences: nLlm, erreur_forfait_usd: +forfaitErreur.toFixed(6), total_usd: total,
    mesure_complete: !inconnu && !embInconnu && !o.error, jetons: J, appels_modele: appels, tarif_utilise: T },
  campagne_registre: { cumul_avant_usd: +m.cumul_avant.toFixed(6), cumul_apres_usd: cumulApres, plafond_usd: m.plafond },
  delta: Array.isArray(o.delta) ? o.delta : [], session_apres: sessionApres, historique_entree: historiqueEntree, anomalies
};
return [{ json: { reponse, ligne: { evenement: 'tour', campagne: m.campagne, go_ref: m.go_ref, session_id: m.session_id, tour_id: m.tour_id, cout_usd: total, cout_competences_estime_usd: coutComp, statut: o.error ? (code || 'erreur') : (o.statut || 'ok'), horodatage: new Date().toISOString() } } }];
