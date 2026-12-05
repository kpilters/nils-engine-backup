// INT-D7 — État lu (version, historique, dépense) : garde de budget, puis réservation du tour (engine.tour_reserver).
//@@MODULE_ETAT@@
const p = $('Paramètres pilote').first().json;
const non = (motif, texte) => [{ json: { pret: false, fin: { motif, texte: texte || ETAT.MESSAGES.non_traite } } }];
const l = ETAT.interpreterLecture($input.all().map(i => i.json));
if (!l.ok) return non(l.motif);
if (l.lecture.cout_inconnu) return non('cout_inconnu', 'Le coût d’un tour précédent n’est pas connu : cette conversation est arrêtée.');
const restant = p.reglages.enveloppe_usd - l.lecture.depense_usd;
if (!(restant > 0.05)) return non('enveloppe_epuisee', 'L’enveloppe de dépense est épuisée.');
const client_msg_id = ETAT.cleMessage(l.lecture.version, p.message);
const r = ETAT.preparerReservation(p.contexte, { message: p.message, client_msg_id });
if (r.refus) return non(r.refus);
return [{ json: { pret: true, client_msg_id, restant_usd: restant, plafond_usd: Math.min(p.reglages.plafond_tour_usd, restant),
  historique: ETAT.historiqueConducteur(l.lecture.historique, p.reglages.historique_reponses), requete: r.requete } }];
