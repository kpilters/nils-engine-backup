// NILS DEMO — Appel du conducteur (un tour d'une conversation). Aucune identité de données, aucune mémoire (memoire_e1 absent), C5 en ombre. Champ v04 selon le profil. Session et historique de la conversation portés d'un tour au suivant. Garde budgétaire du conducteur : avant CHAQUE appel modèle.
const ex = $getWorkflowStaticData('global').demo;
const it = $input.first().json;
if (ex.stop) return [{ json: { skip: true, k: it.k, id: it.id, conv: it.conv, motif: 'arret:' + ex.stop } }];
// Contrat garde_budget du conducteur gelé : restant = restant de l'enveloppe AU DÉBUT de la passe (fixe), plafond_passe <= restant, depense_passe = coût réel déjà engagé dans CETTE passe.
const gb = { go_ref: ex.go_ref, enveloppe_usd: 3, restant_usd: ex.restant, plafond_passe_usd: ex.plafond, depense_passe_usd: ex.cout, tarif: ex.tarif, mesure_a: new Date().toISOString(), tarif_embedding_usd_par_million: null };
const sid = String(it.conv).toLowerCase().replace(/[^a-z0-9_-]/g, '-');
const cv = ex.conv[it.conv] = ex.conv[it.conv] || { session: {}, historique: [] };
const tid = cv.historique.length + 1;
// date_ref : date du jour à Paris (EC-4 : le conducteur résout « hier » sur l'horloge du serveur ; aucun message du plan n'emploie de date relative)
let dref; try { dref = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { dref = new Date().toISOString().slice(0, 10); }
ex.cur = { k: it.k, id: it.id, conv: it.conv, rang: it.rang, tid, message: it.message, t0: Date.now() };
return [{ json: { v: 1, session_id: sid, tour_id: tid, jeton: null, version: 0, client_msg_id: 'demo-' + it.k, moteur_cognitif: 'openai', message: it.message, session: cv.session, historique: cv.historique, chaine: ['banc'],
  budget: { ms: 25000 }, date_ref: dref, garde_budget: gb, c5_ombre: true, contexte_c5: {}, v04: { v: 2, drapeaux: Object.assign({}, ex.drapeaux) } } }];
