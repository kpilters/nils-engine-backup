// INT-D7 — Réponse de engine.tour_reserver : réservé, en file (abandonné : un message à la fois par ce panneau), doublon, ou refus.
//@@MODULE_ETAT@@
const p = $('Paramètres pilote').first().json;
const r = ETAT.interpreterReservation($input.all().map(i => i.json));
const sortie = o => [{ json: { reserve: false, abandonner: false, fiche: false, ...o } }];
const fin = (motif, texte) => ({ motif, texte: texte || ETAT.MESSAGES.non_traite });
if (r.etape === 'reserve') {
  const f = p.fiche ? ETAT.preparerInscriptionFiche(p.contexte, r.tour_id, p.fiche) : null;
  return sortie({ reserve: true, reservation: r, fiche: !!(f && f.requete), requete: f ? f.requete : null });
}
if (r.etape === 'en_attente') return sortie({ abandonner: true, requete: ETAT.preparerAbandon(p.contexte, r.tour_id).requete, fin: fin('occupe', ETAT.MESSAGES.occupe) });
if (r.etape === 'doublon_en_cours') return sortie({ fin: fin('doublon_en_cours', ETAT.MESSAGES.doublon_en_cours) });
if (r.etape === 'doublon_termine') return sortie({ fin: fin('doublon_termine', r.reponse) });
return sortie({ fin: fin('reservation_impossible') });
