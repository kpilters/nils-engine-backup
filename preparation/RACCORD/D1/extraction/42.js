// NILS — Conducteur v0.3.2-mem (RECETTE E1) — Lecture mémoire (décision). Décision du CODE, jamais du modèle ni du message du joueur.
// La lecture n'est active que si l'appelant l'a demandée (memoire_e1 = true), que la session est de périmètre E1 (s-e1-*) et que le tour et le jeton authentifiés sont présents.
// Aucun paramètre de sécurité ou d'identité ne vient du modèle : session, tour et jeton sont lus plus tard dans « Lire l'appel » (état authentifié de l'orchestrateur).
const x = $input.first().json;
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const sid = String(x.session_id || '');
const tour = Number(x.tour_id);
const jeton = typeof x.jeton === 'string' ? x.jeton : '';
const demande = a.memoire_e1 === true;
const perimetre = /^s-e1-[a-z0-9_-]{2,90}$/.test(sid);
const etat = Number.isSafeInteger(tour) && tour > 0 && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(jeton);
const actif = demande && perimetre && etat;
return [{ json: { ...x, memoire_actif: actif, memoire_motif: actif ? null : (!demande ? 'non_demandee' : (!perimetre ? 'session_hors_perimetre_e1' : 'etat_authentifie_absent')) } }];
