// NILS ENGINE — P4.2 / D-M7 v2 : Mécanisme d'oubli fondé sur la compréhension d'intention (Option A, 0 modif JEV)
// - Zéro liste de tournures regex pour qualifier l'oubli (l'intention est comprise par le modèle de rédaction).
// - Coupure complète de l'historique antérieur à un oubli confirmé (historique + DERNIERS ÉCHANGES).
// - Purge universelle de toute clé via { op: 'supprimer', cle } (natif engine.session_fusionner)
//   + retrait chirurgical conservant les autres valeurs sur les clés multi-valeurs.
// - Confirmation obligatoire sur demande large/totale ou ambiguë (oubli_doute -> 0 suppression, 0 écriture).
// - Fallback sans rien annoncer comme oublié en cas d'échec de rédaction.

export const PHRASE_REPLI_NEUTRE =
  'Je n’ai pas réussi à traiter cette demande pour le moment, rien n’a été modifié. Tu peux me la reformuler simplement.';

/**
 * Extrait la coupure d'oubli active depuis session.decisions (dernier marqueur oubli_session).
 */
export function lireCoupureOubli(session) {
  const decs = Array.isArray(session && session.decisions) ? session.decisions : [];
  let maxTour = null;
  let maxNb = 0;
  for (const d of decs) {
    if (!d || typeof d !== 'object') continue;
    if (d.cle === 'oubli_session' || (typeof d.id === 'string' && d.id.startsWith('oubli:c:'))) {
      if (d.tour_coupure != null && Number.isFinite(Number(d.tour_coupure))) {
        const t = Number(d.tour_coupure);
        if (maxTour === null || t > maxTour) maxTour = t;
      }
      if (d.nb_echanges_coupes != null && Number.isFinite(Number(d.nb_echanges_coupes))) {
        const nb = Number(d.nb_echanges_coupes);
        if (nb > maxNb) maxNb = nb;
      }
    }
  }
  return maxTour !== null || maxNb > 0 ? { tour_coupure: maxTour, nb_echanges_coupes: maxNb } : null;
}

/**
 * Coupe tous les échanges antérieurs ou égaux à la dernière demande d'oubli confirmée.
 * - Si les entrées d'historique portent tour_id (Chat réel engine.orch_tours), filtre h.tour_id > tour_coupure.
 * - Sinon (Banc synthétique), coupe les nb_echanges_coupes premiers échanges.
 */
export function couperHistoriqueApresOubli(historique, session) {
  if (!Array.isArray(historique) || !historique.length) return [];
  const coupure = lireCoupureOubli(session);
  if (!coupure) return historique;
  const avecTourId = historique.some(h => h && h.tour_id != null);
  if (avecTourId && coupure.tour_coupure !== null) {
    return historique.filter(h => h && h.tour_id != null && Number(h.tour_id) > coupure.tour_coupure);
  }
  if (coupure.nb_echanges_coupes > 0) {
    return historique.slice(coupure.nb_echanges_coupes);
  }
  return [];
}

/**
 * Défense en profondeur sur le prompt (DERNIERS ÉCHANGES) :
 * si une coupure d'oubli est active, remplace le bloc DERNIERS ÉCHANGES par les seuls échanges post-oubli.
 */
export function appliquerCoupurePrompt(content, historiqueBrut, session) {
  const txt = String(content || '');
  const coupure = lireCoupureOubli(session);
  if (!coupure || !txt) return txt;
  const apres = couperHistoriqueApresOubli(historiqueBrut, session);
  const blocRemplacement = apres.length
    ? 'DERNIERS ÉCHANGES :\n' + apres.slice(-8).map(h => `Golfeur : ${h.message}\nNILS : ${h.reponse || ''}`).join('\n\n')
    : 'DERNIERS ÉCHANGES : aucun (historique antérieur écarté après oubli)';
  return txt.replace(/DERNIERS ÉCHANGES :[\s\S]*?(?=\n\nRÉSULTATS DES COMPÉTENCES DE CE TOUR :)/, blocRemplacement);
}

/**
 * Applique la décision d'oubli comprise par le modèle (oubli_doute / oubli_session) sur l'enveloppe finale de sortie.
 * - Échec rédaction (statut !== 'ok') : ne rien annoncer comme oublié, aucune écriture, pas de citation du message.
 * - oubli_doute : confirmation obligatoire, aucune suppression ni écriture (hors fiche_active).
 * - oubli_session : purge universelle via { op: 'supprimer', cle } + mises à jour partielles chirurgicales
 *   + décision de coupure historique + suppression de toute écriture personnelle parasite (ops_code inclus).
 */
export function appliquerGardeOubliSortie(res, cs) {
  if (!res || typeof res !== 'object') return res;
  const delta = Array.isArray(res.delta) ? res.delta : [];
  const fiche = (delta.find(d => d && d.fiche) || {}).fiche || null;
  const ficheOp = delta.find(d => d && d.op === 'fait' && d.cle === 'fiche_active') || null;

  // Ajustement #4 : si la rédaction échoue, ne rien annoncer comme oublié et ne pas citer le message
  if (res.statut !== 'ok') {
    const fz = res.reponse_fanzone ? { ...res.reponse_fanzone } : { type: 'sans_reponse', reponse: PHRASE_REPLI_NEUTRE };
    if (typeof fz.reponse === 'string' && /«/.test(fz.reponse)) {
      fz.reponse = PHRASE_REPLI_NEUTRE;
    }
    return { ...res, reponse_fanzone: fz, delta: ficheOp ? [ficheOp] : [] };
  }

  const decDoute = delta.find(d => d && d.op === 'decision' && d.cle === 'oubli_doute');
  const decConfirme = delta.find(d => d && d.op === 'decision' && d.cle === 'oubli_session');

  // Ajustement #3 : doute ou demande large/totale -> confirmation obligatoire, 0 suppression, 0 écriture
  if (decDoute && !decConfirme) {
    return { ...res, delta: ficheOp ? [ficheOp] : [] };
  }

  // Aucune intention d'oubli -> 100 % inchangé (phrases de jeu négatives préservées)
  if (!decConfirme) return res;

  // Oubli confirmé : purge universelle + retrait partiel + coupure historique + 0 écriture parasite
  const outDelta = [];
  if (ficheOp) outDelta.push(ficheOp);

  const payload = decConfirme.valeur && typeof decConfirme.valeur === 'object' ? decConfirme.valeur : {};
  const session = (cs && cs.session) || {};
  const prefKeys = new Set((Array.isArray(session.preferences) ? session.preferences : []).map(p => p && p.cle).filter(Boolean));

  // 1. Suppressions entières via op: 'supprimer' (natif engine.session_fusionner)
  const aSupprimer = Array.isArray(payload.supprimer) ? payload.supprimer : [];
  const clesSupprimees = new Set();
  for (const rawCle of aSupprimer) {
    const cle = String(rawCle || '').trim();
    if (!cle || cle === 'fiche_active' || !/^[a-z0-9_]{2,40}$/.test(cle) || clesSupprimees.has(cle)) continue;
    clesSupprimees.add(cle);
    const op = { op: 'supprimer', cle };
    if (fiche) op.fiche = fiche;
    outDelta.push(op);
  }

  // 2. Mises à jour partielles chirurgicales (clé multi-valeurs : conserver les autres valeurs)
  const maj = Array.isArray(payload.mettre_a_jour) ? payload.mettre_a_jour : [];
  for (const m of maj) {
    if (!m || typeof m !== 'object') continue;
    const cle = String(m.cle || '').trim();
    if (!cle || cle === 'fiche_active' || !/^[a-z0-9_]{2,40}$/.test(cle) || clesSupprimees.has(cle)) continue;
    const opType = prefKeys.has(cle) ? 'preference' : 'fait';
    const op = { op: opType, cle, valeur: m.valeur };
    if (fiche) op.fiche = fiche;
    outDelta.push(op);
  }

  // 3. Marqueur de coupure complète de l'historique antérieur (Ajustement #1)
  const nbCoupes = (Array.isArray(cs && cs.historique) ? cs.historique.length : 0) + 1;
  const coupureOp = {
    op: 'decision',
    id: 'oubli:c:' + String(res.tour_id ?? Date.now()),
    cle: 'oubli_session',
    tour_coupure: res.tour_id ?? null,
    nb_echanges_coupes: nbCoupes,
    texte: 'information écartée pour cet échange'
  };
  if (fiche) coupureOp.fiche = fiche;
  outDelta.push(coupureOp);

  return { ...res, delta: outDelta };
}
