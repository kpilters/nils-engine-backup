const x = $('Comprendre et sélectionner').first().json;
const c = $input.first().json.complement;
// T7 : un tour qui a servi des fixtures personnelles reste un tour « fixtures » (aucune donnée personnelle réelle dans le complément)
const r1 = (() => { try { return $('Appels (initial)').first().json.resultats || []; } catch (e) { return []; } })();
const tourFixture = r1.some(r => r.fixture_personnelle === true);
// Recette : le garde_budget du tour est transmis à Appels (compétences payantes indirectes : embedding EOS).
const garde_budget = (() => { try { return $('Appel du conducteur').first().json.garde_budget ?? null; } catch (e) { return null; } })();
return [{ json: { appels: [c.appel], identite: x.identite, chaine: x.chaine, simulation: x.simulation, t0: x.t0, budget_ms: x.budget_ms, tour_fixture: tourFixture, garde_budget,
  requete_id: x.session_id + ':' + (x.tour_id ?? 'x'), tour: 2, session_id: x.session_id, sujet_id: x.sujet_id,
  historique_calendrier: x.historique.slice(-6).map(h => ({ quand: 'session', question: h.message, reponse: h.reponse })) } }];
