// Entrée du sous-workflow d'appels : sélection initiale.
// Banc seulement : `selection_limitee` simule une lecture qui a oublié un besoin (scénario P1 n°3) ; seules ces compétences sont appelées.
// Recette : le garde_budget du tour est transmis à Appels (compétences payantes indirectes : embedding EOS).
const x = $('Comprendre et sélectionner').first().json;
// v0.3.2-mem (E1) : lecture mémoire décidée par le CODE (nœud « Lecture mémoire (décision) »), ajoutée en tête du plan ; jamais proposée par le modèle. Aucun paramètre libre ;
// session, tour et jeton viennent de l'état authentifié (« Lire l'appel »), jamais du modèle.
const dm = (() => { try { return $('Lecture mémoire (décision)').first().json; } catch (e) { return {}; } })();
const memo = dm.memoire_actif === true ? [{ competence: 'memoire', capacite: 'memoire.lire', parametres: {}, justification: 'carnet du joueur (E1, lecture seule, décidée par le code)' }] : [];
const lim = x.banc && x.simulation && Array.isArray(x.simulation.selection_limitee) ? x.simulation.selection_limitee : null;
const appels = [...memo, ...(lim ? x.appels.filter(a => lim.includes(a.competence)) : x.appels)];
const garde_budget = (() => { try { return $('Appel du conducteur').first().json.garde_budget ?? null; } catch (e) { return null; } })();
return [{ json: { appels, auth_memoire: memo.length ? { session_id: x.session_id, tour_id: x.tour_id, jeton: x.jeton } : null, identite: x.identite, chaine: x.chaine, simulation: x.simulation, t0: x.t0, budget_ms: x.budget_ms, garde_budget,
  requete_id: x.session_id + ':' + (x.tour_id ?? 'x'), tour: 1, session_id: x.session_id, sujet_id: x.sujet_id,
  historique_calendrier: x.historique.slice(-6).map(h => ({ quand: 'session', question: h.message, reponse: h.reponse })) } }];
