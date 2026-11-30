// NILS — conducteur v0.4.2-cand — « v0.4 Validation et restitution ». S'intercale entre « Mémoire (delta et mesures) » et « C5 ombre (mesures) ».
// Sans extension v04 : sortie = entrée. Avec v04.v = 2 : ajoute traces.v04 (drapeaux, aiguillage recalculé, décisions E8, contrôle R-VR).
// AUCUNE écriture durable : les propositions ne sont jamais copiées dans « delta ». Seule exception, de SESSION : une restriction « ne_pas_mentionner »
// non exécutable durablement est respectée dans la session sous la forme déjà connue du conducteur gelé (décision « oubli_session »), si la cible est une référence du carnet servi.
const items = $input.all();
const essai = f => { try { return f(); } catch (e) { return null; } };
const a = essai(() => $('Appel du conducteur').first().json) || {};
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2) return items;
const s = items[0].json;
const x = essai(() => $('Comprendre et sélectionner').first().json) || {};
const trace = __req('./aiguillage.js').construireTrace(x, a.v04.qualification, { drapeau_qualification: D.d.qualification });
const v04 = { version: 'nils.conducteur@0.4.2-cand', drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version }, aiguillage: trace,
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
  const texte = (() => { const fz = s.reponse_fanzone || {}; return [fz.texte, fz.message, fz.reponse, ...(Array.isArray(fz.blocs) ? fz.blocs.map(b => b && b.texte) : [])].filter(z => typeof z === 'string').join('\n') || (outil && typeof outil.reponse === 'string' ? outil.reponse : ''); })();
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
// ENG-05 partie A : trace de la décision « debrief » (clé présente seulement si debrief_v04 est allumé ; avant « chiffres », qui reste la dernière clé). Recalculée, de façon déterministe, sur la sortie de « (base) », corrigée par ENG-06 si selection_v04 est allumé.
// Aucun texte de message, aucune date, aucune valeur, aucun identifiant. Toute exception : { version, erreur: 'debrief_indisponible' } (isolée des autres traces).
if (D.d.debrief_v04) v04.debrief = (() => { try { const DB = __req('./debrief_v04.js'); let b = $('Comprendre et sélectionner (base)').first().json;
  if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json;
  return DB.selectionnerDebrief(b, { mode: DB.DEBRIEF_APPEL, auj: DB.aujDepuis(b.t0) }).trace; }
  catch (e) { return { version: 'nils.v04.debrief@1', erreur: 'debrief_indisponible' }; } })();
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
if (v04.chiffres && v04.chiffres.comptes && v04.chiffres.comptes.n_non_rattaches > 0) motifs.push('v04:chiffres:non_rattache');
return [{ json: { ...s, delta, journal: { ...s.journal, motifs }, traces: { ...s.traces, v04 } } }];
