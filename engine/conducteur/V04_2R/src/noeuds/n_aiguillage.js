// NILS — conducteur v0.4.2-r-cand (RECETTE, inactif) — « v0.4 Aiguillage » (ENG-05 partie A, écart E-3 d'ENG-08 : les deux libellés de version du mode terminal portent la version du candidat, ici 0.4.2-r-cand, comme « v0.4 Validation et restitution »). S'intercale entre « Comprendre et sélectionner » et « v0.4 Aiguillage seul ? ».
// Sans extension v04 (ou v04.v ≠ 2) : rend ses entrées SANS AUCUNE modification (équivalence V-0).
// Avec v04.v = 2 : ne modifie toujours rien, SAUF deux cas terminaux tracés : drapeaux invalides (appel refusé) ou mode « aiguillage_seul » (banc).
// En voie normale, la trace d'aiguillage n'est PAS injectée dans le flux (les appels de compétences restent identiques) : elle est recalculée,
// de façon déterministe, par « v0.4 Validation et restitution » et rendue dans traces.v04.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2) return items;
if (!D.erreurs.length && !D.d.aiguillage_seul) return items;
const x = items[0].json;
const trace = __req('./aiguillage.js').construireTrace(x, a.v04.qualification, { drapeau_qualification: D.d.qualification });
// ENG-09 lot C : « aiguillage@2 » (comprehension_v04 allumé), fil recalculé sur la sortie de « (base) » corrigée par ENG-06. Toute exception : trace « @1 » inchangée.
if (D.d.comprehension_v04 && !D.erreurs.length) { try { let b = $('Comprendre et sélectionner (base)').first().json; if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json; const ana = __req('./comprehension_v04.js').comprendre(b).ana; Object.assign(trace, __req('./aiguillage.js').completerAvecFil(trace, ana && ana.fil)); } catch (e) { /* comprehension_indisponible */ } }
return [{ json: { v04_terminal: true, v: 1, session_id: x.session_id ?? a.session_id ?? null, tour_id: x.tour_id ?? a.tour_id ?? null, jeton: x.jeton ?? null, version: x.version ?? null,
  statut: D.erreurs.length ? 'appel_invalide' : 'aiguillage_seul', erreurs: D.erreurs.map(e => 'v04:' + e), delta: [],
  journal: { moteur: 'conducteur', methode: D.erreurs.length ? 'refus_drapeaux' : 'aiguillage_seul', motifs: D.erreurs.map(e => 'v04:' + e), versions: { conducteur: 'nils.conducteur@0.4.2-r-cand' } },
  traces: { v04: { version: 'nils.conducteur@0.4.2-r-cand', drapeaux: { actifs: D.actifs, erreurs: D.erreurs, version: D.version }, aiguillage: D.erreurs.length ? null : trace,
    appels_competences: 0, appel_redaction: 0, ecritures_durables: 0 } } } }];
