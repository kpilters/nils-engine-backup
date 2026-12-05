// NILS — INT-V11 : double EN MÉMOIRE de la migration 03 (engine.orch_etat, engine.orch_tours, engine.tour_*, engine.purger). Il imite
// l'effet des corps relus dans le fichier SQL ; il n'exécute AUCUN SQL et n'est pas une preuve du comportement de PostgreSQL
// (verrous, droits, RLS, types). La fusion de session est SIMPLIFIÉE (pas d'audit, d'oublis ni de bornes de taille).
'use strict';
const copie = v => JSON.parse(JSON.stringify(v));
const SESSION_VIDE = { v: 2, seq: 0, audit: [], faits: [], sujet: null, oublis: [], conseils: [], decisions: [], questions: [], preferences: [], sujets_fermes: [], a_purger_mnemo: [], deltas_appliques: [] };

function fusionner(etat, delta, tour) {
  const e = copie(etat);
  if (e.deltas_appliques.includes(tour)) return e;
  for (const op of delta || []) {
    e.seq++;
    const elem = { ...op, tour_id: tour, seq: e.seq }; delete elem.op;
    const remplacer = (champ, cle) => { e[champ] = e[champ].filter(x => x[cle] !== elem[cle]).concat([elem]); };
    if (op.op === 'fait' || op.op === 'corriger') remplacer('faits', 'cle');
    else if (op.op === 'preference') remplacer('preferences', 'cle');
    else if (op.op === 'decision') remplacer('decisions', 'id');
    else if (op.op === 'question') remplacer('questions', 'id');
    else if (op.op === 'conseil') remplacer('conseils', 'id');
    else if (op.op === 'sujet') e.sujet = elem;
    else if (op.op === 'supprimer') for (const champ of ['faits', 'preferences']) e[champ] = e[champ].filter(x => x.cle !== op.cle);
  }
  e.deltas_appliques.push(tour);
  return e;
}

function creerDouble({ horloge = () => Date.now() } = {}) {
  const etats = new Map(); const tours = [];
  const compteurs = { ecritures: 0, jetons: 0, ids: 0 };
  const pannes = {};   // nom -> 'avant' (rien écrit) | 'apres' (écrit, réponse perdue)
  const FINIS = ['termine', 'echec', 'expire', 'perime'];
  const jetonNeuf = () => '00000000-0000-4000-9000-' + String(++compteurs.jetons).padStart(12, '0');
  const tour = (s, id) => tours.find(t => t.session_id === s && t.id === id);
  const liberee = e => Object.assign(e, { tour_en_cours: null, jeton_tour: null, bail_jusqua: null });

  function menage(s, attente) {
    const e = etats.get(s), now = horloge();
    if (e.tour_en_cours !== null && e.bail_jusqua < now) {
      const t = tour(s, e.tour_en_cours);
      if (t && t.jeton === e.jeton_tour && t.statut === 'en_cours') t.statut = 'expire';
      liberee(e);
    }
    for (const t of tours) if (t.session_id === s && ['recu', 'en_attente'].includes(t.statut) && t.attente_depuis < now - attente * 1000) t.statut = 'expire';
  }
  function attribuer(s, id, bail) {
    const e = etats.get(s), file = tours.filter(t => t.session_id === s && ['recu', 'en_attente'].includes(t.statut)).map(t => t.id);
    const t = tour(s, id);
    if (e.tour_en_cours === null && Math.min(...file) === id) {
      const jeton = jetonNeuf();
      Object.assign(e, { tour_en_cours: id, jeton_tour: jeton, bail_jusqua: horloge() + bail * 1000 });
      Object.assign(t, { statut: 'en_cours', jeton, tentatives: t.tentatives + 1 });
      return { resultat: 'reserve', tour_id: id, jeton, version: e.version, session: copie(e.session) };
    }
    if (t.statut === 'recu') t.statut = 'en_attente';
    return { resultat: 'en_attente', tour_id: id, devant: file.filter(x => x < id).length + (e.tour_en_cours === null ? 0 : 1) };
  }

  const fonctions = {
    reserver([s, membre, cle, message, bail, attente]) {
      if (!etats.has(s)) etats.set(s, { session_id: s, membre_id: membre, session: copie(SESSION_VIDE), version: 0, tour_en_cours: null, jeton_tour: null, bail_jusqua: null, maj_le: horloge() });
      menage(s, attente);
      let t = cle === null ? undefined : tours.find(x => x.session_id === s && x.client_msg_id === cle);
      if (t) {
        if (t.statut === 'termine') return { resultat: 'doublon_termine', tour_id: t.id, reponse: t.reponse };
        if (['recu', 'en_attente', 'en_cours'].includes(t.statut)) return { resultat: 'doublon_en_cours', tour_id: t.id, statut: t.statut };
        Object.assign(t, { statut: 'recu', attente_depuis: horloge(), jeton: null });
      } else {
        t = { id: ++compteurs.ids, session_id: s, membre_id: membre, message, client_msg_id: cle, statut: 'recu', jeton: null, tentatives: 0, attente_depuis: horloge(), cree_le: horloge(), reponse: null, fiche_id: null, appels: null, domaine: null, ui_type: null };
        tours.push(t);
      }
      return attribuer(s, t.id, bail);
    },
    tenter([s, id, bail, attente]) {
      if (!etats.has(s)) return { resultat: 'inconnu', tour_id: id };
      menage(s, attente);
      const t = tour(s, id);
      if (!t) return { resultat: 'inconnu', tour_id: id };
      if (t.statut === 'termine') return { resultat: 'doublon_termine', tour_id: id, reponse: t.reponse };
      if (!['recu', 'en_attente'].includes(t.statut)) return { resultat: t.statut, tour_id: id };
      return attribuer(s, id, bail);
    },
    valider([s, id, jeton, delta, reponse, journal]) {
      const ops = JSON.parse(delta), j = JSON.parse(journal);   // tout est lisible avant la première écriture
      const e = etats.get(s), t = tour(s, id);
      if (!e || e.tour_en_cours !== id || e.jeton_tour !== jeton || e.bail_jusqua < horloge()) {
        if (t && t.jeton === jeton && t.statut === 'en_cours') t.statut = 'perime';
        return { resultat: 'perime', tour_id: id };
      }
      Object.assign(t, { statut: 'termine', reponse, appels: j.appels || null, moteur: j.moteur || null, methode: j.methode || null, domaine: j.domaine || t.domaine, ui_type: j.ui_type || t.ui_type, duree_ms: j.duree_ms });
      Object.assign(liberee(e), { session: fusionner(e.session, ops, id), version: e.version + 1, maj_le: horloge() });
      return { resultat: 'valide', tour_id: id, version: e.version };
    },
    liberer([s, id, jeton]) {
      const e = etats.get(s), t = tour(s, id);
      const ok = !!t && t.jeton === jeton && t.statut === 'en_cours';
      if (ok) { t.statut = 'echec'; if (e.tour_en_cours === id && e.jeton_tour === jeton) liberee(e); }
      return { resultat: ok ? 'libere' : 'sans_effet', tour_id: id };
    },
    abandonner([s, id]) {
      const t = tour(s, id), ok = !!t && ['recu', 'en_attente'].includes(t.statut);
      if (ok) t.statut = 'expire';
      return { resultat: ok ? 'abandonne' : 'sans_effet', tour_id: id };
    },
    inscrire_fiche([s, id, membre, fiche]) {
      if (fiche === null) return { resultat: 'refuse', motif: 'fiche_absente' };
      const t = tour(s, id), ok = !!t && t.membre_id === membre && t.fiche_id === null && t.statut === 'en_cours';
      if (ok) t.fiche_id = fiche;
      return { resultat: ok ? 'inscrite' : 'sans_effet', tour_id: id };
    },
    purger([jours]) {
      if (jours < 1) throw new Error('purge refusée');
      const limite = horloge() - jours * 86400000;
      let nt = 0, ne = 0;
      for (let i = tours.length - 1; i >= 0; i--) if (tours[i].cree_le < limite && FINIS.includes(tours[i].statut)) { tours.splice(i, 1); nt++; }
      for (const [s, e] of etats) if (e.maj_le < limite && e.tour_en_cours === null && !tours.some(t => t.session_id === s && !FINIS.includes(t.statut))) { etats.delete(s); ne++; }
      return { jours, tours: nt, etats: ne };
    },
  };
  function lire([s, membre, max]) {
    const finis = tours.filter(t => t.session_id === s && t.membre_id === membre && t.statut === 'termine').slice(-max);
    const appels = tours.filter(t => t.membre_id === membre && Array.isArray(t.appels));
    return [{ version: etats.has(s) ? etats.get(s).version : 0,
      historique: finis.map(t => ({ id: t.id, message: t.message, reponse: t.reponse, domaine: t.domaine, ui_type: t.ui_type })),
      depense_usd: String(appels.flatMap(t => t.appels).reduce((x, a) => x + (a.cout_usd || 0), 0)),
      cout_inconnu: appels.some(t => t.session_id === s && t.appels.some(a => a.cout_inconnu === true)) }];
  }

  function executerSync(r) {
    if (r.nom !== 'lire' && !Object.prototype.hasOwnProperty.call(fonctions, r.nom)) throw new Error('requête inconnue');
    if (pannes[r.nom] === 'avant') throw new Error('panne simulée');
    const lignes = r.nom === 'lire' ? lire(r.params) : [{ r: fonctions[r.nom](r.params) }];
    if (r.nom !== 'lire') compteurs.ecritures++;
    if (pannes[r.nom] === 'apres') throw new Error('panne simulée');
    return copie(lignes);
  }
  const executer = async r => executerSync(r);
  const photo = () => copie({ etats: [...etats.values()], tours });
  return { executer, executerSync, photo, compteurs, pannes };
}

module.exports = { creerDouble };
