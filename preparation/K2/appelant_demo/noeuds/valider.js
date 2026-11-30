// NILS DEMO — Valider un tour. Mesures lues dans la sortie du conducteur : journal.appels (étapes modèle et compétences), versions, traces.c5, traces.v04 (drapeaux, aiguillage, contrôle).
// Coût = jetons mesurés x tarif (entrée hors cache, comme l'adaptateur OpenAI). Le texte de la réponse n'est jamais conservé dans le rapport ; session et historique de la conversation ne vivent que dans la mémoire de l'exécution et sont purgés par « Rapport ».
const ex = $getWorkflowStaticData('global').demo;
const o = $input.first().json || {};
const cur = ex.cur || {};
if (o.skip) { ex.lignes.push({ k: o.k, id: o.id, conv: o.conv || null, resultat: 'non_joue', motif: o.motif }); return [{ json: { ok: true } }]; }
const T = ex.tarif, jr = o.journal || {}, tr = o.traces || {}, arret = [], anomalies = [];
const erreurTxt = o.error ? String(o.error.message || o.error).slice(0, 200) : '';
// Fusion T3 minimale de référence (D-072 A-2), identique à celle du banc CONT : le delta est appliqué à la seule session de la conversation, jamais écrit ailleurs.
function fusionT3(session, delta) {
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
// Assainissement : un code court (symptôme, date, intention) passe ; tout le reste est omis. Aucun texte de conversation ne sort.
const sc = v => (typeof v === 'string' ? (/^[A-Za-z0-9_.:-]{1,32}$/.test(v) ? v : '<texte_omis>') : (typeof v === 'number' || typeof v === 'boolean' || v === null ? v : '<structure_omise>'));
const cl = v => (typeof v === 'string' ? v.slice(0, 40) : null);
let cout = 0, inconnu = false, appels = 0, J = { entree: 0, sortie: 0, cache_lu: 0, cache_ecrit: 0 }; const comp = [], echoues = []; let llmComp = 0;
// K2-DEMO-2 : l'échec d'un appel de compétence (statut hors ok, partiel, vide ; par exemple eos sans identité, EC-11) est consigné, sans arrêt ni texte, et la démonstration continue. D-078 (corrections de ZEUS sur D-077) : un appel modèle déclaré par une compétence (appels_llm non nul, ou modèle nommé) n'est plus un arrêt ; il est décompté (appels_llm_competences) et signalé (cout_competences_non_compte : le coût de ces appels n'est pas dans le coût calculé ici). Seul le plafond de l'enveloppe de la campagne arrête la passe.
const STATUTS_OK = ['ok', 'partiel', 'vide'];
for (const e of (jr.appels || [])) {
  if (e.type === 'etape') {
    appels++; const j = e.jetons || {};
    const ok = [j.entree, j.sortie].every(v => typeof v === 'number' && v >= 0) && [j.cache_lecture, j.cache_ecriture].every(v => v == null || (typeof v === 'number' && v >= 0));
    if (e.mesure !== true || !ok) { inconnu = true; continue; }
    J.entree += j.entree; J.sortie += j.sortie; J.cache_lu += (j.cache_lecture || 0); J.cache_ecrit += (j.cache_ecriture || 0);
    cout += (j.entree * T.entree + (j.cache_lecture || 0) * T.cache_lu + (j.cache_ecriture || 0) * T.cache_ecrit + j.sortie * T.sortie) / 1e6;
  } else if (e.type === 'competence') {
    comp.push({ capacite: e.capacite || null, competence: e.competence || null, statut: e.statut || null, duree_ms: e.duree_ms ?? null, appels_llm: e.appels_llm ?? null });
    const echec = !STATUTS_OK.includes(e.statut);
    if (echec) echoues.push({ capacite: cl(e.capacite), competence: cl(e.competence), statut: e.statut == null ? null : sc(e.statut), motif: e.motif == null ? null : sc(e.motif) });
    const nllm = typeof e.appels_llm === 'number' && e.appels_llm > 0 ? e.appels_llm : (e.modele ? 1 : 0);
    if (nllm) llmComp += nllm;
  }
}
if (o.error) { anomalies.push('erreur_conducteur'); if (/GARDE_BUDGET/.test(erreurTxt)) arret.push('garde_budget_refus'); else inconnu = true; }
ex.cout += cout;
const V = Object.assign({}, ((jr.lecture || {}).versions) || {}, tr.versions || {});
if (!o.error && !ex.versions_conducteur_ok.includes(V.conducteur)) arret.push('version_conducteur_inattendue');
if (!o.error && !(tr.c5 && tr.c5.version === 'nils.c5.comprendre@0.1.1-proto' && !tr.c5.erreur)) arret.push('traces_c5_absentes_ou_en_erreur');
if (!o.error && tr.memoire && ((tr.memoire.lignes_lues || 0) > 0 || (tr.memoire.engagements_lus || 0) > 0 || tr.memoire.transmis_au_modele === true || tr.memoire.fiche_presente === true)) arret.push('lecture_memoire_inattendue');
// traces.v04 : présente (le champ v04 est envoyé à chaque tour), version et drapeaux conformes au profil
const t4 = tr.v04 && typeof tr.v04 === 'object' ? tr.v04 : null;
const d4 = t4 && t4.drapeaux ? t4.drapeaux : null;
if (!o.error) {
  if (!t4) arret.push('traces_v04_absentes');
  else {
    if (!ex.versions_v04_ok.includes(t4.version)) arret.push('version_v04_inattendue');
    const actifs = d4 && Array.isArray(d4.actifs) ? [...d4.actifs].sort() : null;
    if (!actifs || JSON.stringify(actifs) !== JSON.stringify(ex.actifs_attendus) || !Array.isArray(d4.erreurs) || d4.erreurs.length) arret.push('drapeaux_inattendus');
    if (ex.drapeaux.controle_contexte === true && !t4.controle) anomalies.push('controle_contexte_absent');
    if (!ex.drapeaux.controle_contexte && t4.controle) anomalies.push('controle_present_drapeau_eteint');
    if (t4.controle && t4.controle.action === 'carnet_retire') anomalies.push('controle:carnet_retire');
  }
}
const rep = (!o.error && o.reponse_fanzone) ? String(o.reponse_fanzone.reponse || o.reponse_fanzone.texte || '') : '';
if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}|\b[0-9a-f]{16,}\b|supabase|n8n|credential/i.test(rep)) arret.push('exposition_technique');
// état de la conversation (session et historique) pour le tour suivant
const cv = ex.conv[cur.conv];
let etat = null;
if (!o.error && cv && o.statut !== 'refus' && o.statut !== 'appel_invalide') {
  cv.session = fusionT3(cv.session, Array.isArray(o.delta) ? o.delta : []);
  cv.historique.push({ message: cur.message, reponse: rep.slice(0, 1500), type_reponse: (o.reponse_fanzone || {}).type || null, registre: tr.registre || null, tour_id: cur.tid });
  const S = cv.session;
  etat = { sujet_theme: S.sujet ? sc(S.sujet.theme) : null, faits_cles: (S.faits || []).map(z => cl(z && z.cle)), preferences_cles: (S.preferences || []).map(z => cl(z && z.cle)), n_decisions: (S.decisions || []).length, historique_n: cv.historique.length };
}
if (o.error) ex.erreurs_consec += 1; else ex.erreurs_consec = 0;
if (ex.erreurs_consec >= 2) arret.push('deux_erreurs_consecutives');
if (inconnu) arret.push('cout_inconnu');
if (ex.cout >= ex.plafond) arret.push('plafond_atteint');
if (arret.length && !ex.stop) ex.stop = arret[0];
if (arret.length) ex.arrets.push(...arret);
const c5 = tr.c5 || null;
const ag = t4 && t4.aiguillage ? t4.aiguillage : null;
const v04 = t4 ? { version: cl(t4.version), drapeaux: d4 ? { actifs: Array.isArray(d4.actifs) ? d4.actifs.map(cl) : null, erreurs: Array.isArray(d4.erreurs) ? d4.erreurs.map(z => cl(String(z))) : null, version: cl(d4.version) } : null,
  aiguillage: ag ? { intention: cl(ag.intention), domaine: cl(ag.domaine), origine: cl(ag.origine), contexte_requis: Array.isArray(ag.contexte_requis) ? ag.contexte_requis.map(cl) : null, n_referents: Array.isArray(ag.referents) ? ag.referents.length : null,
    competences: (Array.isArray(ag.competences) ? ag.competences : []).map(z => ({ code: cl(z && z.code), capacite: cl(z && z.capacite), role: cl(z && z.role), origine: cl(z && z.origine), parametres: Object.fromEntries(Object.entries((z && z.parametres) || {}).slice(0, 12).map(([k2, v2]) => [String(k2).slice(0, 30), sc(v2)])) })),
    refuses: (Array.isArray(ag.refuses) ? ag.refuses : []).map(z => ({ capacite: cl(z && z.capacite), motif: cl(z && z.motif) })) } : null,
  controle: t4.controle ? { version: cl(t4.controle.version), conforme: t4.controle.conforme === true, violations: (Array.isArray(t4.controle.violations) ? t4.controle.violations : []).map(z => JSON.stringify(z).slice(0, 60)), action: cl(t4.controle.action), transmis_avant: t4.controle.transmis_avant === true, transmis_apres: t4.controle.transmis_apres === true } : null,
  ecritures_durables: typeof t4.ecritures_durables === 'number' ? t4.ecritures_durables : null } : null;
const delta_ops = (Array.isArray(o.delta) ? o.delta : []).map(z => ({ op: cl(z && z.op), cle: cl(z && z.cle), theme: z && z.theme ? sc(z.theme) : undefined, id: z && z.id != null ? sc(z.id) : undefined, sujet_id: z && z.sujet_id != null ? sc(z.sujet_id) : undefined }));
ex.lignes.push({ k: cur.k, id: cur.id, conv: cur.conv, rang: cur.rang, resultat: o.error ? 'erreur' : 'joue', statut: o.statut || null, methode: jr.methode || null, appels_modele: appels, jetons: J, cout_calcule_usd: +cout.toFixed(6),
  duree_totale_ms: jr.duree_ms ?? null, redaction_ms: (jr.lecture || {}).redaction_ms ?? null, competences: comp, appels_echoues: echoues, appels_llm_competences: llmComp, cout_competences_non_compte: llmComp > 0,
  c5: c5 ? { natures: c5.natures, plafonds: c5.plafonds, plafond_max: c5.plafond_max, n_propositions: c5.n_propositions, duree_ms: c5.duree_ms } : null,
  v04, delta_ops, etat_apres: etat, registre: cl(tr.registre),
  taille_delta: o.delta ? JSON.stringify(o.delta).length : 0, duree_appelant_ms: Date.now() - (cur.t0 || Date.now()), longueur_reponse: rep.length,
  erreur: erreurTxt ? erreurTxt.replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, '<id>') : null, anomalies: [...arret, ...anomalies] });
return [{ json: { ok: true, stop: ex.stop } }];
