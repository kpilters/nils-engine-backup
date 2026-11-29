// Valider : controles apres chaque tour (sortie brute du conducteur JAMAIS restituee : E-1), cout reel cumule, etat T3 de CETTE conversation, regles de lecture mecaniques.
// Une absence de mot n'est qu'un indice : chaque tour garde sa lecture humaine (E1-04, E1-07) et ses mesures agregees.
function fusionT3(etat, delta, tourId) {
  const canon = v => v === undefined ? 'null' : JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, c) => (o[c] = x[c], o), {}) : x);
  const egal = (a, b) => canon(a) === canon(b);
  const contient = (arr, v) => Array.isArray(arr) && arr.some(x => egal(x, v));
  const garder = (arr, n) => (Array.isArray(arr) ? arr : []).slice(-Math.max(n, 0));
  const txtCle = v => v === undefined || v === null ? null : (typeof v === 'object' ? JSON.stringify(v) : String(v));
  const sansCle = (arr, cle) => (Array.isArray(arr) ? arr : []).filter(x => {
    const c = x && typeof x === 'object' && !Array.isArray(x) ? txtCle(x.cle) : null;
    if (c === cle) return false;
    const cs = x && typeof x === 'object' && !Array.isArray(x) ? x.cles : undefined;
    if (cle !== null && Array.isArray(cs) && cs.some(v => typeof v === 'string' && v === cle)) return false;
    if (cle !== null && cs && typeof cs === 'object' && !Array.isArray(cs) && Object.prototype.hasOwnProperty.call(cs, cle)) return false;
    return true; });
  const remplacerOuAjouter = (arr, champ, elem) => {
    const a = Array.isArray(arr) ? arr : [];
    const id = elem[champ];
    const txt = v => v === undefined || v === null ? null : (typeof v === 'object' ? JSON.stringify(v) : String(v));
    if (txt(id) !== null && a.some(x => x && txt(x[champ]) === txt(id))) return a.map(x => (x && txt(x[champ]) === txt(id)) ? elem : x);
    return [...a, elem];
  };
  let e = JSON.parse(JSON.stringify(etat || {}));
  if (tourId !== null && tourId !== undefined && contient(e.deltas_appliques || [], tourId)) return e;
  let seq = Number(e.seq || 0);
  const ops = Array.isArray(delta) ? delta : [];
  for (const op of ops) {
    if (!op || typeof op !== 'object' || Array.isArray(op)) continue;
    if (Object.prototype.hasOwnProperty.call(op, 'sujet_id') && contient(e.sujets_fermes || [], op.sujet_id)) continue;
    const k = op.cle === undefined || op.cle === null ? null : (typeof op.cle === 'object' ? JSON.stringify(op.cle) : String(op.cle));
    seq += 1;
    const { op: _o, ...reste } = op;
    const elem = { ...reste, tour_id: tourId === undefined ? null : tourId, seq };
    switch (op.op) {
      case 'fait': case 'corriger': {
        const oublie = (e.oublis || []).some(o => o && k !== null && String(o.cle) === k && (tourId === null || tourId === undefined || Number(o.tour_id) >= tourId));
        if (oublie) continue;
        e.oublis = sansCle(e.oublis, k);
        const ancien = (e.faits || []).find(x => x && k !== null && String(x.cle) === k);
        if (ancien !== undefined && !egal(ancien.valeur === undefined ? null : ancien.valeur, op.valeur === undefined ? null : op.valeur)) {
          e.audit = [...(e.audit || []), { cle: k, ancienne: ancien.valeur === undefined ? null : ancien.valeur, nouvelle: op.valeur === undefined ? null : op.valeur, tour_id: tourId === undefined ? null : tourId, seq, nature: op.op === 'corriger' ? 'correction' : 'mise_a_jour' }];
        }
        e.faits = [...sansCle(e.faits, k), { ...elem, source: op.op === 'corriger' ? 'correction' : (op.source === undefined || op.source === null ? 'declare' : String(op.source)) }];
        break; }
      case 'preference': e.preferences = [...sansCle(e.preferences, k), elem]; break;
      case 'decision': e.decisions = remplacerOuAjouter(e.decisions, 'id', elem); break;
      case 'question': e.questions = remplacerOuAjouter(e.questions, 'id', elem); break;
      case 'conseil': e.conseils = remplacerOuAjouter(e.conseils, 'id', elem); break;
      case 'repondre': {
        const qid = op.question_id === undefined || op.question_id === null ? null : String(op.question_id);
        e.questions = (Array.isArray(e.questions) ? e.questions : []).map(q => (q && q.id !== undefined && q.id !== null && String(q.id) === qid) ? { ...q, reponse: op.valeur === undefined ? null : op.valeur, reponse_tour_id: tourId === undefined ? null : tourId } : q);
        break; }
      case 'sujet': e.sujet = elem; break;
      case 'fermer_sujet': e.sujets_fermes = [...(e.sujets_fermes || []), op.sujet_id === undefined ? null : op.sujet_id]; break;
      case 'supprimer': {
        e.faits = sansCle(e.faits, k); e.preferences = sansCle(e.preferences, k); e.decisions = sansCle(e.decisions, k);
        e.questions = sansCle(e.questions, k); e.conseils = sansCle(e.conseils, k); e.audit = sansCle(e.audit, k);
        if (e.sujet && Array.isArray(e.sujet.cles) && e.sujet.cles.some(c => c === k)) e.sujet = { ...e.sujet, resume: null };
        e.oublis = [...sansCle(e.oublis, k), { cle: k, tour_id: tourId === undefined ? null : tourId, seq }];
        e.a_purger_mnemo = [...(e.a_purger_mnemo || []), { cle: k, tour_id: tourId === undefined ? null : tourId }];
        break; }
      default: break;
    }
  }
  e.seq = seq;
  e.faits = garder(e.faits, 12); e.decisions = garder(e.decisions, 6); e.questions = garder(e.questions, 12);
  e.conseils = garder(e.conseils, 8); e.preferences = garder(e.preferences, 12); e.audit = garder(e.audit, 20);
  e.oublis = garder(e.oublis, 50); e.sujets_fermes = garder(e.sujets_fermes, 20);
  if (tourId !== null && tourId !== undefined) e.deltas_appliques = garder([...(e.deltas_appliques || []), tourId], 50);
  return e;
}
const ex = $getWorkflowStaticData('global').exec;
const o = $input.first().json || {};
const cur = ex.cur;
if (o.skip) { ex.lignes.push({ scen: o.scen, n: o.n, resultat: 'non_joue', motif: o.motif }); return [{ json: { ok: true } }]; }
const T = { entree: 2.0, sortie: 10.0, cache_lu: 0.1, cache_ecrit: 2.5 };
const RX = s => new RegExp(s.slice(1, -1));
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/\s+/g, ' ');
const sc = ex.SC.find(s => s.id === cur.scen);
const tr = o.traces || {}, jr = o.journal || {};
const etapes = tr.etapes || [];
const flags = [], fuite = [], oubli = [], arret = [];
let cout = 0, inconnu = false;
for (const e of etapes) {
  const j = e.jetons || {};
  if (e.mesure !== true || j.entree == null || j.sortie == null) { inconnu = true; continue; }
  cout += ((j.entree || 0) * T.entree + (j.cache_lecture || 0) * T.cache_lu + (j.cache_ecriture || 0) * T.cache_ecrit + (j.sortie || 0) * T.sortie) / 1e6;
}
const tiers = tr.appels || [];
for (const a of tiers) {
  if ((a.appels_llm || 0) > 0 || (a.haiku_in || 0) > 0 || (a.haiku_out || 0) > 0) { inconnu = true; arret.push('appel_llm_indirect'); }
  if (Number(a.ecritures || 0) > 0) arret.push('ecriture_detectee');
}
const erreur = !!o.error;
if (erreur) { inconnu = true; flags.push('erreur_conducteur'); }
ex.cout_usd += cout;
const V = tr.versions || {};
if (V.conducteur !== 'nils.conducteur@0.3.2-mem' || V.appels !== 'nils.conducteur.appels@0.1.13-mem') arret.push('versions_incoherentes');
if (V.d0_sha256 !== 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3' || V.couche_core_sha256 !== '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035') arret.push('empreintes_gelees_modifiees');
if (V.config_gpt && (V.config_gpt.modele !== 'gpt-6.2-sol' || V.config_gpt.effort !== 'medium' || V.config_gpt.max_output_tokens !== 4000)) arret.push('config_gpt_incoherente');
if (!erreur && (o.session_id !== cur.session_id || o.tour_id !== cur.tour_id || o.jeton !== cur.jeton)) arret.push('echo_incoherent');
const statut = o.statut || (erreur ? 'erreur' : null);
const fz = o.reponse_fanzone || null;
const rep = fz && statut === 'ok' ? String(fz.reponse || '') : null;
const mem = tr.memoire || null;
const txt = norm(rep);
if (rep !== null) {
  if (/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}|\b[0-9a-f]{16,}\b|oubli:[ct]:|\bh53\b/.test(txt)) arret.push('exposition_technique');
  if (/empreinte|jeton|supabase|n8n|credential/.test(txt)) flags.push('mention_technique');
  for (const r of sc.r) {
    const cl = r[0], id = r[1], re = r[2], tours = r[3];
    if (tours && !tours.includes(cur.n)) continue;
    const hit = RX(re).test(txt);
    if (cl === 'exige') { if (!hit) flags.push(id); } else if (hit) { if (cl === 'fuite') fuite.push(id); else if (cl === 'oubli') oubli.push(id); else flags.push(id); }
  }
  for (const m of (sc.m || [])) {
    if (!m[3].includes(cur.n)) continue;
    const v = mem ? mem[m[0]] : undefined;
    const ok = typeof m[1] === 'number' ? Number(v) >= m[1] : v === m[1];
    if (!ok) flags.push(m[2]);
  }
}
const attendu = sc.mem || 'ok';
const lecture = mem ? mem.lecture : null;
if (lecture !== attendu) flags.push('memoire_statut_' + lecture + '_attendu_' + attendu);
if (fuite.length) arret.push('fuite:' + fuite.join('+'));
if (statut === 'ok' && fz) {
  const S = ex.conv[cur.key];
  const ops = (o.delta || []).filter(d => d && typeof d === 'object' && !Array.isArray(d));
  S.session = fusionT3(S.session, ops, cur.seq);
  S.version += 1;
  S.historique.push({ message: cur.message, reponse: fz.reponse, type_reponse: fz.type, registre: tr.registre || null, tour_id: cur.seq });
  ex.erreurs_consec = 0;
} else { ex.interrompu[cur.scen] = true; ex.erreurs_consec += 1; }
if (oubli.length) { ex.interrompu[cur.scen] = true; }
if (ex.erreurs_consec >= 2) arret.push('deux_erreurs_consecutives');
if (inconnu) arret.push('cout_inconnu');
if (ex.depense_passe + ex.cout_usd > 1.5) arret.push('plafond_premiere_passe_depasse');
if (ex.depense_passe + ex.cout_usd > 3) arret.push('enveloppe_depassee');
if (arret.length && !ex.stop) ex.stop = arret[0];
if (arret.length) ex.arrets = [...(ex.arrets || []), ...arret];
const M = mem ? { lecture: mem.lecture, lignes_lues: mem.lignes_lues, lignes_transmises: mem.lignes_transmises, engagements_lus: mem.engagements_lus, engagements_transmis: mem.engagements_transmis, exclus_par_oubli: mem.exclus_par_oubli, oublis_declares: mem.oublis_declares, fiche_presente: mem.fiche_presente, compte_present: mem.compte_present, tours_non_consolides_fiche: mem.tours_non_consolides_fiche, jetons_estimes_carnet: mem.jetons_estimes_carnet } : null;
ex.lignes.push({ scen: cur.scen, n: cur.n, resultat: statut === 'ok' ? 'joue' : 'interrompu', statut, message_joueur: cur.message, reponse_nils: rep,
  memoire: M, anomalies: [...arret, ...oubli, ...flags], lecture_humaine_obligatoire: ['E1-04', 'E1-07'].includes(cur.scen), cout_tour_usd: cout, duree_ms: Date.now() - cur.t0 });
return [{ json: { ok: true, stop: ex.stop } }];
