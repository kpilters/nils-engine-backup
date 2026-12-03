// ENG-09 (v0.4.2-r-cand) : + extension du schéma « forme » / « provenance » (lots R et P). Drapeaux éteints : sortie = entrée, octet pour octet, comme avant.
// NILS — conducteur v0.4.1-cand — « Préparer la rédaction » (nœud v0.4 portant le nom d'origine ; le nœud gelé est renommé « Préparer la rédaction (carnet) », code identique).
// Les nœuds en aval (Requête OpenAI, Adapter, Préparer, Valider, Sortie, Mémoire…) lisent ce nœud par son nom : sans drapeau, ils lisent donc exactement la sortie gelée.
// Drapeaux propositions_memoire ET controle_contexte éteints (ou extension v04 absente) : sortie = entrée, octet pour octet.
// controle_contexte allumé (AV-1, ENG-02) : garde v0.4 sur le carnet servi par « (carnet) ». Conforme : requête inchangée, seule la clé v04_controle s'ajoute.
//   Non conforme : carnet retiré EN ENTIER (requête et radar restaurés depuis « Préparer la rédaction (base) », memoire_tour = forme d'une lecture « refus » v0.3.2).
// propositions_memoire allumé : ajoute au schéma de « repondre » la propriété facultative propositions_memoire et la section de consigne (diff : DIFF_CONSIGNE_REDACTION_v0_4.md).
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || !(D.d.propositions_memoire || D.d.controle_contexte || D.d.redaction_v04 || D.d.comprehension_v04)) return items;   // ENG-09 : « savoir_modele_v04 » exige « redaction_v04 » (refusé sinon, au drapeau)
let j = items[0].json;
if (D.d.controle_contexte) {
  const essai = f => { try { return f(); } catch (e) { return null; } };
  const mt = j && j.memoire_tour && typeof j.memoire_tour === 'object' && !Array.isArray(j.memoire_tour) ? j.memoire_tour : null;
  const m = essai(() => $('Appels (initial)').first().json.memoire) || null;
  const cc2 = m && m.cc2 && typeof m.cc2 === 'object' ? m.cc2 : {};
  const x = essai(() => $('Comprendre et sélectionner').first().json) || {};
  const dec = x.session && Array.isArray(x.session.decisions) ? x.session.decisions : [];
  const entree = { decision_active: essai(() => $('Lecture mémoire (décision)').first().json.memoire_actif) === true,
    contrat: cc2.resultat && typeof cc2.resultat === 'object' ? cc2.resultat.contrat : null, statut: cc2.statut ?? null,
    transmis: mt ? (mt.actif === false ? false : mt.transmis) : null, refs: mt ? (mt.actif === false ? {} : mt.refs) : null,   // { actif: false } = mémoire non demandée (forme gelée) : rien de servi
    n_lignes: mt ? (mt.actif === false ? 0 : mt.n_lignes) : null, n_engagements: mt ? (mt.actif === false ? 0 : mt.n_engagements) : null,
    exclus: dec.filter(d => d && typeof d.id === 'string' && d.id.indexOf('oubli:') === 0).map(d => d.id) };
  const g = __req('./controle_contexte.js').controlerCarnetServi(entree);
  const v04_controle = { version: g.version, conforme: g.conforme, violations: g.violations, blocs: g.blocs, coupure_oubli: g.coupure_oubli,
    action: g.conforme ? null : 'carnet_retire', transmis_avant: !!(mt && mt.transmis === true), transmis_apres: g.conforme && !!(mt && mt.transmis === true) };
  if (g.conforme) j = { ...j, v04_controle };
  else {
    // base : dernière exécution du nœud « (base) » = celle du passage courant (la base précède toujours « (carnet) » dans le même passage).
    const base = $('Préparer la rédaction (base)').last().json;
    const r = { ...j, requete_anthropic: base.requete_anthropic };
    if ('radar_txt' in base) r.radar_txt = base.radar_txt; else delete r.radar_txt;
    // forme d'une lecture « refus » du nœud gelé : mêmes clés, compteurs à zéro, aucun élément transmis (les mesures en aval ne doivent rien compter de servi)
    r.memoire_tour = { actif: true, statut: 'refus', motif: 'controle_contexte', transmis: false, refs: {}, duree_lecture_ms: mt && Number.isFinite(mt.duree_lecture_ms) ? mt.duree_lecture_ms : 0,
      n_lignes: 0, n_engagements: 0, n_exclus: 0, section_caracteres: 0, fiche_presente: false, compte_present: false, tnc_fiche: null, tnc_compte: null };
    r.v04_controle = v04_controle;
    j = r;
  }
}
// ENG-09 lot C (étape 2), comprehension_v04 : ligne de lecture (v1.2 §3.4) et, si RK-9 (voie V9-b, D-3), retrait de l'exercice retenu. Lecture recalculée sur la sortie de « (base) » corrigée par ENG-06 ; résultats EOS du tour lus par le nom des nœuds d'appels (D-2).
if (D.d.comprehension_v04) {
  const CO = __req('./comprehension_v04.js');
  const ana = (() => { try { let b = $('Comprendre et sélectionner (base)').first().json; if (D.d.selection_v04) b = __req('./selection_v04.js').corrigerSelection(b).json; return CO.comprendre(b).ana; } catch (e) { return null; } })();
  const res = nom => { try { return $(nom).first().json.resultats || []; } catch (e) { return []; } };
  if (ana) j = CO.appliquerLecture(j, ana, res('Appels (initial)'), res('Appels (complément)'));   // RK-9 en échec : exception, aucun appel
}
if (D.d.propositions_memoire) j = __req('./schema_propositions.js').etendre(j);
// ENG-09 lots R et P : propriété facultative « forme » (redaction_v04) et « provenance » (savoir_modele_v04) de l'outil « repondre » ; « required » inchangé. Le bloc de règles, lui, est ajouté aux instructions par « Requête OpenAI (rédaction) » (voie R-I).
if (D.d.redaction_v04) j = __req('./redaction_v04.js').etendreSchema(j, { forme: true, provenance: D.d.savoir_modele_v04 === true });
// HYB-S1, releve_v04 (banc ; exige redaction_v04 et comprehension_v04) : propriété facultative « releve » en tête de l'outil « repondre ». Dernière extension du schéma.
if (D.d.releve_v04) j = __req('./releve_v04.js').etendreSchema(j);
return [{ json: j }];
