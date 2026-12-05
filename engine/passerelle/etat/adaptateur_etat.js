// NILS — INT-V11 : état conversationnel UNIQUE sur la migration 03 de CORE (non appliquée) : tables engine.orch_etat et engine.orch_tours,
// fonctions engine.tour_reserver, tour_tenter, tour_valider, tour_liberer, tour_abandonner, tour_inscrire_fiche (réponses inchangées).
// Remplace le repli INT-D4 : engine.etat, engine.sessions, engine.journal et engine.traces ne sont ni lus ni écrits ici.
// Module CommonJS sans dépendance ni réseau. Les fonctions « preparer* » et « interpreter* » sont pures ; la base est exécutée par l'appelant.
'use strict';
const VERSION_ETAT = 'nils.passerelle.etat@2-tours';
const BAIL_S = 75;                 // valeurs par défaut de la migration 03
const ATTENTE_MAX_S = 90;
const HISTORIQUE_MAX = 6;
const RETENTION_MAX_JOURS = 30;    // K4

// Requêtes paramétrées. Jamais exécutées sur une base à ce jour. « lire » ne fait que lire ; toute écriture passe par les fonctions de 03.
const REQUETES = Object.freeze({
  lire: `select coalesce((select version from engine.orch_etat where session_id = $1), 0) as version,
  coalesce((select jsonb_agg(to_jsonb(h) order by h.id) from (
    select id, message, reponse, domaine, ui_type from engine.orch_tours
     where session_id = $1 and membre_id = $2 and statut = 'termine' order by id desc limit $3::int) h), '[]'::jsonb) as historique,
  coalesce((select sum((a->>'cout_usd')::numeric) from engine.orch_tours t
     cross join lateral jsonb_array_elements(case when jsonb_typeof(t.appels) = 'array' then t.appels else '[]'::jsonb end) a
     where t.membre_id = $2), 0) as depense_usd,
  exists (select 1 from engine.orch_tours t where t.session_id = $1 and t.membre_id = $2 and t.appels @> '[{"cout_inconnu": true}]'::jsonb) as cout_inconnu`,
  reserver: 'select engine.tour_reserver($1, $2, $3, $4, $5::int, $6::int) as r',
  tenter: 'select engine.tour_tenter($1, $2::bigint, $3::int, $4::int) as r',
  valider: 'select engine.tour_valider($1, $2::bigint, $3::uuid, $4::jsonb, $5, $6::jsonb) as r',
  liberer: 'select engine.tour_liberer($1, $2::bigint, $3::uuid) as r',
  abandonner: 'select engine.tour_abandonner($1, $2::bigint) as r',
  inscrire_fiche: 'select engine.tour_inscrire_fiche($1, $2::bigint, $3, $4) as r',
  purger: 'select engine.purger($1::int) as r',
});

const MESSAGES = Object.freeze({
  occupe: 'Un message précédent est encore en cours de traitement : celui-ci n’a pas été traité.',
  doublon_en_cours: 'Ce message est déjà en cours de traitement.',
  tour_perime: 'Ce tour a expiré ou a été remplacé : cette réponse n’a pas été enregistrée.',
  ecriture_incertaine: 'L’enregistrement de cette réponse n’a pas pu être confirmé.',
  non_enregistre: 'Cette réponse n’a pas été enregistrée.',
  non_traite: 'Ce message n’a pas pu être traité.',
});

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const copie = v => JSON.parse(JSON.stringify(v));
const RE_MEMBRE = /^[A-Za-z0-9_.@:-]{1,80}$/;   // même forme que la Passerelle pour un membre EOS
const RE_SESSION = /^[A-Za-z0-9._:-]{8,80}$/;
const RE_CLE = /^[A-Za-z0-9._:-]{1,100}$/;
const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RE_UUID_G = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const RE_CODE = /^[A-Za-z0-9_.:@-]{1,60}$/;

const requete = (nom, params) => ({ requete: { nom, sql: REQUETES[nom], params }, refus: null });
const refus = motif => ({ requete: null, refus: motif });

// contexte : { membre, session_id, masques? } ; « membre » est une constante serveur, jamais tirée du message ni d'un modèle.
// « masques » : autres valeurs d'identité (l'alias) à ne jamais écrire dans un texte conservé.
function defautContexte(c) {
  if (!isObj(c) || typeof c.membre !== 'string' || !RE_MEMBRE.test(c.membre)) return 'membre_invalide';
  if (typeof c.session_id !== 'string' || !RE_SESSION.test(c.session_id)) return 'session_invalide';
  // Session conversationnelle distincte de la session d'identité (INT-CONV §6, CC-1/CC-2 §3).
  const identites = [c.membre, ...(Array.isArray(c.masques) ? c.masques : [])].filter(v => typeof v === 'string' && v !== '');
  if (/^fz-/i.test(c.session_id) || identites.some(v => c.session_id.toLowerCase().includes(v.toLowerCase()))) return 'session_porte_identite';
  return null;
}

const echapper = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function sansIdentite(texte, contexte) {
  let t = texte;
  for (const v of [...(Array.isArray(contexte.masques) ? contexte.masques : []), contexte.membre]) {
    if (typeof v === 'string' && v !== '') t = t.replace(new RegExp(echapper(v), 'gi'), '[identifiant]');
  }
  return t;
}
// K3 : textes conservés (message, réponse) sans identité ni identifiant.
const texteConserve = (v, contexte) => sansIdentite(v, contexte).replace(RE_UUID_G, '[identifiant]');
// INT-X1 : delta sans identité, SAUF les deux emplacements où le conducteur écrit la fiche scellée et la relit au tour suivant (étanchéité) :
// « fiche » d'un élément et « valeur » du fait « fiche_active ». Gardés seulement s'ils valent la constante serveur contexte.fiche ;
// masqués, l'état entier était écarté au tour suivant (« etancheite:etat_autre_fiche »). Partout ailleurs la fiche reste masquée.
function deltaSansIdentite(delta, contexte) {
  const masque = JSON.parse(sansIdentite(JSON.stringify(delta), contexte));
  const fiche = typeof contexte.fiche === 'string' && RE_UUID.test(contexte.fiche) ? contexte.fiche.toLowerCase() : null;
  const estLaFiche = v => fiche !== null && typeof v === 'string' && v.toLowerCase() === fiche;
  delta.forEach((op, i) => {
    if (estLaFiche(op.fiche)) masque[i].fiche = fiche;
    if (op.op === 'fait' && op.cle === 'fiche_active' && estLaFiche(op.valeur)) masque[i].valeur = fiche;
  });
  return masque;
}

// Clé d'idempotence : même message pour la même version d'état = même tour. Après validation la version change.
function cleMessage(version, message) {
  const h = graine => { let x = graine >>> 0; for (let i = 0; i < message.length; i++) { x ^= message.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16).padStart(8, '0'); };
  return 'v' + version + '-' + message.length + '-' + h(2166136261) + h(3735928559);
}

const lignesUtiles = lignes => Array.isArray(lignes) ? lignes.filter(x => isObj(x) && Object.keys(x).length) : null;
function json(v) { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch (e) { return undefined; } }
// Rendu d'une fonction de 03 : une ligne { r: jsonb }. Toute autre forme (erreur de nœud comprise) : null.
function retourFonction(lignes) {
  const l = lignesUtiles(lignes);
  if (!l || l.length !== 1 || l[0].error !== undefined) return null;
  const r = json(l[0].r);
  return isObj(r) && typeof r.resultat === 'string' ? r : null;
}
const entier = v => Number.isInteger(v) && v >= 0;
const tourId = v => Number.isInteger(v) && v > 0;

function preparerLecture(contexte) {
  const d = defautContexte(contexte);
  return d ? refus(d) : requete('lire', [contexte.session_id, contexte.membre, HISTORIQUE_MAX]);
}
function interpreterLecture(lignes) {
  const non = { ok: false, motif: 'lecture_impossible', lecture: null };
  const l = lignesUtiles(lignes);
  if (!l || l.length !== 1 || l[0].error !== undefined) return non;
  const version = Number(l[0].version), depense = Number(l[0].depense_usd), historique = json(l[0].historique);
  if (l[0].version === null || l[0].version === undefined || !entier(version) || !Array.isArray(historique) || !historique.every(isObj)
    || l[0].depense_usd === null || l[0].depense_usd === undefined || !Number.isFinite(depense) || depense < 0 || typeof l[0].cout_inconnu !== 'boolean') return non;
  return { ok: true, motif: null, lecture: { version, historique: copie(historique), depense_usd: depense, cout_inconnu: l[0].cout_inconnu } };
}
// Historique au format du conducteur (CC-1/CC-2 §3). Réponses VIDÉES sauf ouverture explicite (K3 : un texte validé peut porter des contacts).
function historiqueConducteur(rangs, avecReponses) {
  return (Array.isArray(rangs) ? rangs : []).filter(isObj).slice(-HISTORIQUE_MAX).map(h => ({
    message: String(h.message || ''), reponse: avecReponses === true ? String(h.reponse || '').slice(0, 1500) : '',
    type_reponse: h.ui_type || null, registre: h.domaine || null, tour_id: Number(h.id) || null }));
}

function preparerReservation(contexte, demande) {
  const d = defautContexte(contexte);
  if (d) return refus(d);
  if (!isObj(demande) || typeof demande.message !== 'string' || demande.message.trim() === '' || demande.message.length > 3000) return refus('message_invalide');
  if (typeof demande.client_msg_id !== 'string' || !RE_CLE.test(demande.client_msg_id)) return refus('client_msg_id_invalide');
  return requete('reserver', [contexte.session_id, contexte.membre, demande.client_msg_id, texteConserve(demande.message, contexte), BAIL_S, ATTENTE_MAX_S]);
}
// Vaut pour tour_reserver et tour_tenter.
function interpreterReservation(lignes) {
  const r = retourFonction(lignes);
  const illisible = { etape: 'illisible' };
  if (!r) return illisible;
  switch (r.resultat) {
    case 'reserve':
      if (!tourId(r.tour_id) || typeof r.jeton !== 'string' || !RE_UUID.test(r.jeton) || !entier(r.version) || !isObj(r.session)) return illisible;
      return { etape: 'reserve', tour_id: r.tour_id, jeton: r.jeton, version: r.version, session: copie(r.session) };
    case 'en_attente': return tourId(r.tour_id) ? { etape: 'en_attente', tour_id: r.tour_id, devant: r.devant } : illisible;
    case 'doublon_termine': return { etape: 'doublon_termine', tour_id: r.tour_id, reponse: typeof r.reponse === 'string' ? r.reponse : null };
    case 'doublon_en_cours': return { etape: 'doublon_en_cours', tour_id: r.tour_id };
    default: return { etape: 'sans_suite', resultat: RE_CODE.test(r.resultat) ? r.resultat : 'inconnu' };
  }
}

function surTour(nom, contexte, tour_id, suite) {
  const d = defautContexte(contexte);
  if (d) return refus(d);
  if (!tourId(tour_id)) return refus('tour_invalide');
  return requete(nom, [contexte.session_id, tour_id, ...(suite || [])]);
}
const preparerTentative = (contexte, tour_id) => surTour('tenter', contexte, tour_id, [BAIL_S, ATTENTE_MAX_S]);
const preparerAbandon = (contexte, tour_id) => surTour('abandonner', contexte, tour_id);
function preparerLiberation(contexte, reservation) {
  if (!isObj(reservation) || typeof reservation.jeton !== 'string' || !RE_UUID.test(reservation.jeton)) return refus('reservation_absente');
  return surTour('liberer', contexte, reservation.tour_id, [reservation.jeton]);
}
// fiche : fiche scellée côté serveur (constante), jamais tirée du message.
function preparerInscriptionFiche(contexte, tour_id, fiche) {
  const d = defautContexte(contexte);
  if (d) return refus(d);
  if (!tourId(tour_id)) return refus('tour_invalide');
  if (typeof fiche !== 'string' || !RE_UUID.test(fiche)) return refus('fiche_invalide');
  return requete('inscrire_fiche', [contexte.session_id, tour_id, contexte.membre, fiche.toLowerCase()]);
}

// Journal du tour (tour_valider, p_journal) : codes courts et mesures seulement. Ni « lecture », ni « plan », ni texte, ni identité.
function journalReduit(j) {
  const o = isObj(j) ? j : {};
  const code = v => typeof v === 'string' && RE_CODE.test(v) && !RE_UUID.test(v) ? v : undefined;
  const r = {};
  for (const k of ['methode', 'domaine', 'ui_type', 'moteur']) if (code(o[k])) r[k] = o[k];
  if (entier(o.duree_ms) && o.duree_ms < 2147483647) r.duree_ms = o.duree_ms;
  if (Array.isArray(o.appels)) r.appels = o.appels.filter(isObj).slice(0, 40).map(a => {
    const x = {};
    for (const k of ['type', 'capacite', 'statut']) if (code(a[k])) x[k] = a[k];
    for (const k of ['duree_ms', 'appels_llm', 'cout_usd']) if (typeof a[k] === 'number' && Number.isFinite(a[k]) && a[k] >= 0) x[k] = a[k];
    if (a.cout_inconnu === true) x.cout_inconnu = true;
    return x;
  });
  return r;
}
// resultat : { delta, reponse, journal? }. Le delta est validé et fusionné par la base (engine.session_fusionner).
function preparerValidation(contexte, reservation, resultat) {
  const d = defautContexte(contexte);
  if (d) return refus(d);
  if (!isObj(reservation) || !tourId(reservation.tour_id) || typeof reservation.jeton !== 'string' || !RE_UUID.test(reservation.jeton)) return refus('reservation_absente');
  if (!isObj(resultat) || typeof resultat.reponse !== 'string') return refus('resultat_invalide');
  const delta = resultat.delta === undefined || resultat.delta === null ? [] : resultat.delta;
  if (!Array.isArray(delta) || !delta.every(op => isObj(op) && typeof op.op === 'string')) return refus('delta_invalide');
  let texte;
  try { texte = JSON.stringify(deltaSansIdentite(delta, contexte)); } catch (e) { return refus('delta_invalide'); }
  return requete('valider', [contexte.session_id, reservation.tour_id, reservation.jeton, texte, texteConserve(resultat.reponse, contexte), JSON.stringify(journalReduit(resultat.journal))]);
}

const nonApplique = (motif, message) => ({ applique: false, version: null, motif, message_joueur: message || MESSAGES.non_enregistre, rejouer: false });
function interpreterValidation(lignes, reservation) {
  const r = retourFonction(lignes);
  if (!r || !isObj(reservation) || r.tour_id !== reservation.tour_id) return nonApplique('ecriture_incertaine', MESSAGES.ecriture_incertaine);
  if (r.resultat === 'perime') return nonApplique('tour_perime', MESSAGES.tour_perime);
  if (r.resultat !== 'valide' || !entier(r.version)) return nonApplique('ecriture_incertaine', MESSAGES.ecriture_incertaine);
  return { applique: true, version: r.version, motif: null, message_joueur: null, rejouer: false };
}
// « libere », « abandonne », « inscrite », « sans_effet », « refuse » ; null si la réponse est illisible.
function interpreterGeste(lignes) { const r = retourFonction(lignes); return r ? r.resultat : null; }

function preparerPurge(jours = RETENTION_MAX_JOURS) {
  if (!Number.isInteger(jours) || jours < 1 || jours > RETENTION_MAX_JOURS) return refus('duree_hors_limite');
  return requete('purger', [jours]);
}

// Un tour complet. depot.executer(requete) -> lignes. appeler({ tour_id, jeton, version, session, historique, message }) -> resultat
// ({ delta, reponse, journal }) : reçoit une copie, jamais le dépôt. Un seul appel : ni rejeu de l'appel, ni rejeu d'une écriture.
async function traiterTour({ depot, contexte, message, appeler, attendre, essais = 1, fiche, avecReponses }) {
  const sans = (motif, texte, extra) => ({ ...nonApplique(motif, texte || MESSAGES.non_traite), appele: false, resultat: null, ...(extra || {}) });
  const jouer = async r => { if (r.refus) return null; try { return await depot.executer(r.requete); } catch (e) { return null; } };
  const p = preparerLecture(contexte);
  if (p.refus) return sans(p.refus);
  const l = interpreterLecture(await jouer(p));
  if (!l.ok) return sans(l.motif);
  if (typeof message !== 'string') return sans('message_invalide');
  const res = preparerReservation(contexte, { message, client_msg_id: cleMessage(l.lecture.version, message) });
  if (res.refus) return sans(res.refus);
  let r = interpreterReservation(await jouer(res));
  for (let i = 0; r.etape === 'en_attente' && i < essais; i++) {
    if (attendre) await attendre();
    r = interpreterReservation(await jouer(preparerTentative(contexte, r.tour_id)));
  }
  if (r.etape === 'en_attente') { await jouer(preparerAbandon(contexte, r.tour_id)); return sans('occupe', MESSAGES.occupe); }
  if (r.etape === 'doublon_en_cours') return sans('doublon_en_cours', MESSAGES.doublon_en_cours);
  if (r.etape === 'doublon_termine') return sans('doublon_termine', null, { message_joueur: null, reponse_anterieure: r.reponse });
  if (r.etape !== 'reserve') return sans('reservation_impossible');
  const liberer = async () => interpreterGeste(await jouer(preparerLiberation(contexte, r)));
  if (fiche !== undefined && fiche !== null) {
    const f = preparerInscriptionFiche(contexte, r.tour_id, fiche);
    const g = f.refus ? null : interpreterGeste(await jouer(f));
    if (g !== 'inscrite' && g !== 'sans_effet') return sans('fiche_non_inscrite', null, { liberation: await liberer() });
  }
  let resultat;
  try {
    resultat = await appeler({ tour_id: r.tour_id, jeton: r.jeton, version: r.version, session: copie(r.session), historique: historiqueConducteur(l.lecture.historique, avecReponses), message });
  } catch (e) { return { ...sans('appel_en_echec'), appele: true, liberation: await liberer() }; }
  const v = preparerValidation(contexte, r, resultat);
  if (v.refus) return { ...sans(v.refus), appele: true, resultat, liberation: await liberer() };
  // Écriture non confirmée : ni rejeu ni libération (l'état est inconnu) ; le bail expire de lui-même.
  return { ...interpreterValidation(await jouer(v), r), appele: true, resultat };
}

module.exports = { VERSION_ETAT, BAIL_S, ATTENTE_MAX_S, HISTORIQUE_MAX, RETENTION_MAX_JOURS, REQUETES, MESSAGES, cleMessage, texteConserve,
  preparerLecture, interpreterLecture, historiqueConducteur, preparerReservation, interpreterReservation, preparerTentative, preparerAbandon, preparerLiberation,
  preparerInscriptionFiche, journalReduit, preparerValidation, interpreterValidation, interpreterGeste, preparerPurge, traiterTour };
