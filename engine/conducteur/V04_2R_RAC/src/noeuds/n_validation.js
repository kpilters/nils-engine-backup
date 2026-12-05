// NILS — conducteur v0.4.2-r-rac (RECETTE, hors ligne, non chargé) : reprend V04_2R_RC/src/noeuds/n_validation.js et ajoute, APRÈS le contrôle de recopie, la garde du « texte_valide » (RAC-A1b §5.3,
// sans constante ni drapeau), la règle restitution_gabarit (RAC-A1d §3, constante, v04.v = 2 sans erreur de drapeau) puis le repli « Mérite indisponible » (RAC-A1b §4, constante merite_repli, mêmes conditions).
// NILS — conducteur v0.4.2-r-cand — « v0.4 Validation et restitution ». S'intercale entre « Mémoire (delta et mesures) » et « C5 ombre (mesures) ».
// ENG-09 étape 1 : traces redaction (lot R), provenance (lot P), latence (lot L), chacune derrière son drapeau, isolée, en lecture seule des nœuds amont par leur nom ; ordre : …, debrief, redaction, provenance, latence, chiffres.
// Sans extension v04 : sortie = entrée. Avec v04.v = 2 : ajoute traces.v04 (drapeaux, aiguillage recalculé, décisions E8, contrôle R-VR).
// AUCUNE écriture durable : les propositions ne sont jamais copiées dans « delta ». Seule exception, de SESSION : une restriction « ne_pas_mentionner »
// non exécutable durablement est respectée dans la session sous la forme déjà connue du conducteur gelé (décision « oubli_session »), si la cible est une référence du carnet servi.
const items = $input.all();
const essai = f => { try { return f(); } catch (e) { return null; } };
const a = essai(() => $('Appel du conducteur').first().json) || {};
const x = essai(() => $('Comprendre et sélectionner').first().json) || {};
// V2-RECOPIE (CONTRAT_RECOPIE.md §1.1) : contrôle de recopie des contenus non restituables, AVANT tout retour et toute autre trace, sans drapeau.
// La suite du nœud travaille sur les sorties corrigées. Sans contenu non restituable reçu : sortie du contrôle = entrée (même objet).
const controles = items.map(it => {
  const v = essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {};
  const brut = v.bloc_outil && v.bloc_outil.input ? v.bloc_outil.input.reponse : null;
  return __req('./recopie_v04.js').controler({ sortie: it.json, reponse_brute: brut,
    resultats_initial: essai(() => $('Appels (initial)').first().json.resultats), resultats_complement: essai(() => $('Appels (complément)').first().json.resultats),
    passages_meta: essai(() => $('Préparer la rédaction').last().json.passages_meta),
    messages_joueur: [x.message, a.message, ...[x.historique, a.historique].flatMap(h => (Array.isArray(h) ? h.map(z => z && z.message) : []))] });
});
const D = __req('./drapeaux.js').lireDrapeaux(a);
// ---- raccordement : garde puis repli Mérite, sur les sorties issues du contrôle de recopie ----
const RAC = __req('./raccord_v04.js');
const resultats = [...(essai(() => $('Appels (initial)').first().json.resultats) || []), ...(essai(() => $('Appels (complément)').first().json.resultats) || [])];
// RAC-D5b (RAC-A1d §3) : restitution_gabarit APRÈS la recopie et la garde (si l'une a replié, la règle ne fait rien), AVANT le repli Mérite.
const raccordes = controles.map(c => {
  const phrase = __req('./recopie_v04.js').PHRASE_REPLI;
  const g = RAC.garder(c.sortie, { resultats, ops_code: x.ops_code, phrase });
  const v2ok = D.v2 && !D.erreurs.length && x.valide !== false;
  const replie = g.change || c.decision === 'repli' || c.decision === 'repli_technique';
  const rg = v2ok && !replie ? RAC.restituer(g.sortie, { message: x.message, L: (x.lecture_code || {}).L, resultats, ops_code: x.ops_code, phrase }, RAC.MODES) : { change: false, sortie: g.sortie };
  const m = v2ok ? RAC.repliMerite(rg.sortie, { message: x.message, resultats, dejaDit: rg.meriteDit === true }, RAC.MODES) : { change: false, sortie: rg.sortie };
  return { change: c.change || g.change || rg.change || m.change, sortie: m.sortie };
});
if (!D.v2) return raccordes.some(c => c.change) ? raccordes.map(c => ({ json: c.sortie })) : items;
const s = raccordes[0].sortie;
const trace = __req('./aiguillage.js').construireTrace(x, a.v04.qualification, { drapeau_qualification: D.d.qualification });
const CO = D.d.comprehension_v04 ? __req('./comprehension_v04.js') : null;
const ANA = CO ? essai(() => { let b = $('Comprendre et sélectionner (base)').first().json; if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json; return CO.comprendre(b).ana; }) : null;
if (CO) Object.assign(trace, __req('./aiguillage.js').completerAvecFil(trace, ANA && ANA.fil));
const resI = CO ? (essai(() => $('Appels (initial)').first().json.resultats) || []) : [];
const RK9 = ANA ? essai(() => CO.etatRK9(ANA, resI)) : null;
const v04 = { version: 'nils.conducteur@0.4.2-r-cand', drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version }, aiguillage: trace,
  index_memoire: D.d.index_memoire ? { disponible: false, motif: 'lecture_avant_selection_non_disponible_v04' } : null,
  drapeaux_sans_effet: ['conseil_decider', 'eos_ouvert'].filter(k => D.d[k]), ecritures_durables: 0 };
// AV-1 : trace de la garde (clé présente seulement si controle_contexte est allumé). « .last() » : passage courant (le nœud peut s'exécuter deux fois, complément).
if (D.d.controle_contexte) v04.controle = essai(() => $('Préparer la rédaction').last().json.v04_controle) ?? null;
// ENG-06 : trace des corrections de sélection (clé présente seulement si selection_v04 est allumé). Recalculée, de façon déterministe, sur la sortie de « (base) » : aucun texte de message, aucun nom de jour, aucune valeur, aucun identifiant de question.
if (D.d.selection_v04) v04.selection = essai(() => { const SV = __req('./selection_v04.js'); return { version: SV.VERSION_SELECTION, corrections: SV.corrigerSelection($('Comprendre et sélectionner (base)').first().json).corrections }; }) ?? null;
let delta = s.delta;
if (D.d.propositions_memoire) {
  const v = essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {};
  const outil = v.bloc_outil && v.bloc_outil.input && typeof v.bloc_outil.input === 'object' ? v.bloc_outil.input : null;
  const mt = essai(() => $('Préparer').first().json.memoire_tour) || {};
  const refs = mt.refs || {};
  const idt = x.identite || {};
  const portee = idt.sceau && idt.sceau.joueur_id ? 'fiche' : 'compte';
  const ctx = { message: x.message || a.message || '', mode: 'reel', portee_du_tour: portee,
    portees: { lecture: [portee], ecriture: idt.data_autorisee ? [portee] : [] },
    engagements: Object.keys(refs).map(r => ({ ref: r, portee, statut: 'actif' })),   // statut non fourni par la lecture v0.3.2 : « actif » par défaut (limite L-5)
    en_attente: [], restrictions: [], autres_titulaires: [] };
  const val = __req('./validation_propositions.js').valider(outil ? outil.propositions_memoire : [], ctx);
  // V2-RECOPIE : texte SERVI seulement (sorties corrigées). Aucun repli sur la réponse brute du modèle, même si le texte servi est vide : elle ne redevient jamais une sortie.
  const texte = (() => { const fz = s.reponse_fanzone || {}; return [fz.texte, fz.message, fz.reponse, ...(Array.isArray(fz.blocs) ? fz.blocs.map(b => b && b.texte) : [])].filter(z => typeof z === 'string').join('\n'); })();
  const rvr = __req('./restitution.js').controler(texte, val.decisions, []);
  // respect en session des restrictions non exécutables durablement
  delta = Array.isArray(s.delta) ? [...s.delta] : [];
  let respectees = 0;
  for (const d of val.decisions) if (d.decision === 'non_executable' && d.respect_session && d.ref && Object.prototype.hasOwnProperty.call(refs, d.ref)) {
    const id = refs[d.ref]; if (delta.some(z => z && z.id === id)) continue;
    const z = { op: 'decision', id, nature: 'refus', cle: 'oubli_session', bloque: [], texte: 'information à ne plus évoquer dans cet échange (demande du joueur)' };
    if (idt.sceau && idt.sceau.joueur_id && idt.data_autorisee) z.fiche = idt.sceau.joueur_id;
    delta.push(z); respectees++;
  }
  v04.propositions = { emises: val.emises, tronquees: val.tronquees, comptes: val.comptes, decisions: val.decisions.map(d => ({ rang_op: d.rang_op, nature: d.nature, decision: d.decision, motif: d.motif, portee: d.portee || null, plafond: d.plafond || null })), version: val.version };
  v04.restitution = rvr; v04.restrictions_respectees_en_session = respectees;
  if (D.d.conserver_texte_synthetique && x.banc === true && idt.compte === 'a5a5a5a5-0000-4000-8000-00000000000a') v04.texte_synthetique = texte.slice(0, 4000);
}
if (CO) v04.comprehension = (() => { try {
  if (!ANA) throw new Error('analyse indisponible');
  const res = [...resI, ...(essai(() => $('Appels (complément)').first().json.resultats) || [])];
  const PV = __req('./provenance_v04.js');
  const op = s.statut === 'ok' ? CO.operationFil(ANA, (s.reponse_fanzone || {}).sujet_compris, x.session, s.tour_id ?? x.tour_id) : null;
  const idt = x.identite || {};
  if (op && idt.sceau && idt.sceau.joueur_id && idt.data_autorisee) op.fiche = idt.sceau.joueur_id;
  if (Array.isArray(delta)) delta = delta.filter(z => !(z && (z.op === 'fait' || z.op === 'corriger') && z.cle === 'fil_technique'));
  if (op) delta = [...(Array.isArray(delta) ? delta : []), op];
  return CO.tracer(ANA, { intention: trace.intention, domaine: trace.domaine, couverture_eos: PV.couvertureDe(PV.lireEos(res), ANA.hors_eos), fil_ecrit: !!op, rk9: RK9, rk7: CO.dejaRepondue(ANA, res) });
} catch (e) { return { version: 'nils.v04.comprehension@3', erreur: 'trace_indisponible' }; } })();
// ENG-05 partie A : trace de la décision « debrief » (clé présente seulement si debrief_v04 est allumé ; avant « chiffres », qui reste la dernière clé). Recalculée, de façon déterministe, sur la sortie de « (base) », corrigée par ENG-06 si selection_v04 est allumé.
// Aucun texte de message, aucune date, aucune valeur, aucun identifiant. Toute exception : { version, erreur: 'debrief_indisponible' } (isolée des autres traces).
if (D.d.debrief_v04) v04.debrief = (() => { try { const DB = __req('./debrief_v04.js'); let b = $('Comprendre et sélectionner (base)').first().json;
  if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json;
  if (D.d.comprehension_v04) b = __req('./comprehension_v04.js').comprendre(b).json;
  return DB.selectionnerDebrief(b, { mode: DB.DEBRIEF_APPEL, auj: DB.aujDepuis(b.t0) }).trace; }
  catch (e) { return { version: 'nils.v04.debrief@1', erreur: 'debrief_indisponible' }; } })();
// ENG-09 lot R : trace de la forme de la réponse (clé présente seulement si redaction_v04 est allumé). Signaler, ne pas reprendre : aucune reprise, aucun effet sur la réponse. Aucun texte de joueur dans la trace (comptes seulement).
// ENG-09 lots R, P, L : les trois traces sont indépendantes ; chacune isole sa propre exception : { version, erreur: 'trace_indisponible' }.
const ctlF = D.d.redaction_v04 || D.d.savoir_modele_v04 ? (essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {}) : {};
const outilF = ctlF.bloc_outil && ctlF.bloc_outil.input && typeof ctlF.bloc_outil.input === 'object' ? ctlF.bloc_outil.input : null;
if (D.d.redaction_v04) v04.redaction = (() => { try { const RD = __req('./redaction_v04.js'); const bt = essai(() => $('Requête OpenAI (rédaction)').last().json.bloc_tour);
  return RD.tracerRedaction({ texte: __req('./chiffres_v04.js').composerTexteServi(s.reponse_fanzone), forme: outilF ? outilF.forme : null, bloc: bt && bt.ajoute === true ? bt : null }); }
  catch (e) { return { version: 'nils.v04.redaction@1', erreur: 'trace_indisponible' }; } })();
// ENG-09 lot P : provenance déclarée par le modèle, couverture EOS et cohérence calculées par le code (clé présente seulement si savoir_modele_v04 est allumé).
if (D.d.savoir_modele_v04) v04.provenance = (() => { try { const PV = __req('./provenance_v04.js');
  return PV.tracerProvenance({ declaree: outilF ? outilF.provenance : null, resultats: [...(essai(() => $('Appels (initial)').first().json.resultats) || []), ...(essai(() => $('Appels (complément)').first().json.resultats) || [])],
    passages_utilises: outilF ? outilF.passages_utilises : [], question_diagnostic: essai(() => $('Préparer la rédaction').last().json.question_eos_permise) === true, secteur_hors_eos: ANA ? ANA.hors_eos : null, retenus: RK9 && RK9.appliquee ? [RK9.rang] : [] }); }
  catch (e) { return { version: 'nils.v04.provenance@2', erreur: 'trace_indisponible' }; } })();
// ENG-09 lot L : latence par appel de modèle. Jetons lus dans l'usage BRUT des nœuds HTTP (« Rédaction NILS (OpenAI) », « Reprise (OpenAI) »), exécution par exécution ; durées déjà mesurées par les nœuds gelés (« Complément ? », « Préparer la reprise »).
if (D.d.mesures_latence_v04) v04.latence = (() => { try { const LT = __req('./latence_v04.js');
  const runs = nom => { const out = []; for (let r = 0; r < 6; r++) { let it = null; try { it = $(nom).all(0, r); } catch (e) { it = null; } if (!it || !it.length) break; out.push(it[0].json); } return out; };
  const prep = runs('Préparer la rédaction'), t1 = essai(() => $('Préparer la reprise').first(0, 0).json.t_reprise_debut), h2 = runs('Reprise (OpenAI)');
  const t0 = Number.isFinite(x.t0) ? x.t0 : null, tdeb = prep.length && Number.isFinite(prep[0].t_redaction_debut) ? prep[0].t_redaction_debut : null;
  return LT.tracerLatence({ http_redaction: runs('Rédaction NILS (OpenAI)'), http_reprise: h2, adapte_redaction: runs('Adapter la réponse OpenAI (rédaction)'), adapte_reprise: runs('Adapter la réponse OpenAI (reprise)'),
    requetes_redaction: runs('Requête OpenAI (rédaction)'), requetes_reprise: runs('Requête OpenAI (reprise)'), complements: runs('Complément ?'), duree_reprise_ms: t1 && h2.length ? Date.now() - t1 : null,
    n_historique: essai(() => $('Contexte').first().json.historique.length), n_passages_eos: prep.length ? (Array.isArray(prep[prep.length - 1].passages_meta) ? prep[prep.length - 1].passages_meta.length : null) : null,
    resultats_initial: essai(() => $('Appels (initial)').first().json.resultats) || [], total_ms: s.journal && Number.isFinite(s.journal.duree_ms) ? s.journal.duree_ms : null, avant_redaction_ms: t0 !== null && tdeb !== null ? Math.max(0, tdeb - t0) : null }); }
  catch (e) { return { version: 'nils.v04.latence@1', erreur: 'trace_indisponible' }; } })();
// ENG-08 (M8) : trace des chiffres citables et de leur source (clé présente seulement si chiffres_v04 est allumé, banc seulement ; TOUJOURS la dernière clé de traces.v04).
// Lecture seule des nœuds amont par leur nom ; aucun appel, aucune écriture ; le texte servi, delta et les décisions de « Valider » ne changent pas. Toute exception : { version, erreur: 'trace_indisponible' }, sans effet sur le reste.
// Les traces d'une même passe (selection, debrief, chiffres) sont indépendantes : chacune isole sa propre exception.
if (D.d.chiffres_v04) v04.chiffres = (() => { try { const CH = __req('./chiffres_v04.js'); const fz = s.reponse_fanzone || {};
  const val = essai(() => $('Valider la reprise').first().json) || essai(() => $('Valider').first().json) || {};
  return CH.tracerChiffres({ resultats_initial: essai(() => $('Appels (initial)').first().json.resultats), resultats_complement: essai(() => $('Appels (complément)').first().json.resultats), preparer: essai(() => $('Préparer').first().json),
    session: x.session, message: essai(() => $('Lire la requête').first().json.message), historique: essai(() => $('Contexte').first().json.historique), texte: CH.composerTexteServi(fz), choix: fz.choix, chiffres_utilises: val.chiffres_utilises }); }
  catch (e) { return { version: 'nils.v04.chiffres@1', erreur: 'trace_indisponible' }; } })();
const motifs = [...(((s.journal || {}).motifs) || [])];
if (v04.restitution && !v04.restitution.conforme) motifs.push('v04:restitution_non_conforme');
if (v04.controle && v04.controle.action === 'carnet_retire') motifs.push('v04:controle_contexte:carnet_retire');
if (v04.debrief && v04.debrief.decision === 'debrief' && v04.debrief.emis === false) motifs.push('v04:debrief:non_emis');
if (v04.redaction && v04.redaction.hors_plage === true) motifs.push('v04:redaction:hors_plage');
if (v04.provenance && v04.provenance.coherence === 'eos_sans_passage') motifs.push('v04:provenance:eos_sans_passage');
if (v04.chiffres && v04.chiffres.comptes && v04.chiffres.comptes.n_non_rattaches > 0) motifs.push('v04:chiffres:non_rattache');
return [{ json: { ...s, delta, journal: { ...s.journal, motifs }, traces: { ...s.traces, v04 } } }];
