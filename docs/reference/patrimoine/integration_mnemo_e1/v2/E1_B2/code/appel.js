// Appel : construit l'appel du conducteur pour UN tour, a partir d'une liste fermee de champs (E-2). Ni identite, ni simulation, ni auth_memoire.
// Le cumul du budget est calcule ici (registre + cout reel de ce lot), jamais lu dans l'entree.
const ex = $getWorkflowStaticData('global').exec;
const it = $input.first().json;
if (ex.stop) return [{ json: { skip: true, scen: it.scen, n: it.n, motif: 'arret:' + ex.stop } }];
if (ex.interrompu[it.scen]) return [{ json: { skip: true, scen: it.scen, n: it.n, motif: 'conversation_interrompue' } }];
const sj = ex.SJ[it.sess];
const key = it.scen + '|' + it.sess;
const S = ex.conv[key] || (ex.conv[key] = { session: {}, historique: [], version: 0 });
ex.seq += 1;
const jeton = 'e1e10000-0000-4000-8000-0000000000' + sj[1];
if (ex.premier_jeton_ok === null) ex.premier_jeton_ok = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(jeton);
const dep = ex.depense_passe + ex.cout_usd;
const gb = { go_ref: ex.go_ref, enveloppe_usd: 3, restant_usd: Math.max(0, 3 - dep), plafond_passe_usd: 1.5, depense_passe_usd: dep,
  tarif: { entree: 2.0, sortie: 10.0, cache_lu: 0.1, cache_ecrit: 2.5 }, mesure_a: new Date().toISOString(), tarif_embedding_usd_par_million: null };
const appel = { v: 1, session_id: 's-e1-' + it.sess, tour_id: sj[0], jeton, version: S.version, client_msg_id: 'm' + ex.seq, moteur_cognitif: 'openai', memoire_e1: true,
  message: it.msg, session: S.session, historique: S.historique.slice(-8), chaine: ['banc'], budget: { ms: 25000 }, date_ref: '2026-11-27', garde_budget: gb };
ex.cur = { scen: it.scen, n: it.n, sess: it.sess, key, session_id: appel.session_id, tour_id: sj[0], jeton, message: it.msg, seq: ex.seq, version_envoyee: S.version, depense_transmise: dep, t0: Date.now() };
return [{ json: appel }];
