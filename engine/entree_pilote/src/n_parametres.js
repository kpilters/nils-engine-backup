// INT-D7 — Paramètres pilote : constantes serveur, identité, session conversationnelle et message, avant toute lecture.
// L'identité vient des SEULES constantes ci-dessous : jamais du message, de la session de conversation ni d'un modèle.
// AV-IDENTITE (D-483) : le compte et la fiche du Product Owner, saisis par lui seul. L'authentification est la session n8n (entrée jamais publiée).
const CONFIG = {
  compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE',   // uuid du compte du Product Owner (le même que dans la copie Calendrier)
  fiche_pilote: null,                            // uuid de la fiche rendue par la porte « identite » ; null : aucune fiche inscrite, et le conducteur n'autorise AUCUNE donnée (INT-X1)
  modele_filtres: 'gpt-6.2-sol',                 // INT-X1 : modèle de lecture des filtres (« modele » de la copie Calendrier) ; son tarif est lu avec les autres
  modele_filtres_rendu: null,                    // AV-GARDES O-B (D-468) : nom EXACT rendu par le fournisseur s'il diffère ; sa ligne de tarif doit exister. null : aucun
  go_ref: 'A_RENSEIGNER_GO',                     // référence du GO de Kris, reprise dans la garde de budget
  enveloppe_usd: null,                           // dépense totale admise sur les tours conservés ; null : refus
  plafond_tour_usd: null,                        // plafond d'un tour ; null : refus
  budget_ms: 45000,                              // CC-1/CC-2 §3 : 1 à 45 000
  drapeaux: {},                                  // v04 : { v: 2, drapeaux: {} }
  historique_reponses: false,                    // K3 : réponses vidées dans l'historique transmis au conducteur
};
//@@MODULE_ETAT@@
const e = $input.first().json || {};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const non = (motif, texte) => [{ json: { pret: false, fin: { motif, texte: texte || ETAT.MESSAGES.non_traite } } }];
const compte = String(CONFIG.compte_pilote).toLowerCase();
if (!UUID.test(compte)) return non('identite:compte_pilote_non_renseigne');
const fiche = CONFIG.fiche_pilote === null ? null : String(CONFIG.fiche_pilote).toLowerCase();
if (fiche !== null && !UUID.test(fiche)) return non('identite:fiche_invalide');
if (!/^[A-Za-z0-9_.-]{3,80}$/.test(String(CONFIG.go_ref)) || String(CONFIG.go_ref).startsWith('A_RENSEIGNER')) return non('go_non_renseigne');
const positif = n => typeof n === 'number' && Number.isFinite(n) && n > 0;
if (!positif(CONFIG.enveloppe_usd) || !positif(CONFIG.plafond_tour_usd) || CONFIG.plafond_tour_usd > CONFIG.enveloppe_usd) return non('enveloppe_non_renseignee');
// INT-X1 : la garde budgétaire gelée du conducteur refuse toute rédaction au-delà de 5 $ d'enveloppe ; refus ici, avant toute dépense.
if (CONFIG.enveloppe_usd > 5) return non('enveloppe_superieure_a_la_garde');
if (!Number.isInteger(CONFIG.budget_ms) || CONFIG.budget_ms < 1 || CONFIG.budget_ms > 45000) return non('budget_invalide');
const message = typeof e.chatInput === 'string' ? e.chatInput.trim() : '';
if (message === '' || message.length > 3000) return non('message_invalide', 'Message vide ou trop long (3000 caractères au plus).');
const conv = typeof e.sessionId === 'string' ? e.sessionId.replace(/[^A-Za-z0-9._-]/g, '') : '';
if (conv.length < 4) return non('session_conversation_absente');
// membre : forme dérivée par le conducteur en contexte pilote (PROFILS_TEST_RECETTE R-4).
const membre = 'pilote-' + compte.slice(0, 8);
const identite = { mode: 'compte_pilote', compte, session_fanzone: 'fz-' + compte, joueur_id: fiche, membre_eos: membre, verifiee_par: 'entree_pilote:session_n8n+constante_serveur' };
const contexte = { membre, session_id: ('eng-' + conv).slice(0, 80), masques: fiche ? [compte, fiche] : [compte], ...(fiche ? { fiche } : {}) };
const sonde = ETAT.preparerLecture(contexte);
if (sonde.refus) return non(sonde.refus);
return [{ json: { pret: true, message, contexte, identite, fiche,
  reglages: { go_ref: CONFIG.go_ref, enveloppe_usd: CONFIG.enveloppe_usd, plafond_tour_usd: CONFIG.plafond_tour_usd, budget_ms: CONFIG.budget_ms,
    drapeaux: CONFIG.drapeaux, historique_reponses: CONFIG.historique_reponses === true, modele_filtres: CONFIG.modele_filtres,
    modele_filtres_rendu: CONFIG.modele_filtres_rendu } } }];
