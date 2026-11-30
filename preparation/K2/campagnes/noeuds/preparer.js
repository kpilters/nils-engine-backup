// NILS CAMPAGNE — Préparation de l'appel du conducteur : plafond de la campagne (cumul du registre), fenêtre de la garde budgétaire (5 USD au plus par requête), tarifs. Ne lève pas d'erreur sur un plafond atteint : réponse {ok:false, refus}.
const P = $('Paramètres (à renseigner par Kris)').first().json;
const a = $('Garde campagne').first().json.appel;
const refus = (code, detail, extra) => [{ json: { ok: false, reponse: Object.assign({ ok: false, refus: code, detail: detail ? String(detail).slice(0, 120) : undefined }, extra || {}) } }];
const lignes = $('Lire registre').all().map(i => i.json).filter(r => r && r.evenement === 'tour' && r.campagne === a.campagne);
const cumul = lignes.reduce((s, r) => s + (Number(r.cout_usd) || 0), 0);
const plafond = Number(P.plafonds_campagne_usd[a.campagne]);
const reste = plafond - cumul;
const t = $input.all().map(i => i.json).find(r => r && r.motif === 'gpt-6.2-sol');
const n = v => Number(v);
if (!t || !(n(t.entree) > 0) || !(n(t.sortie) > 0) || !(n(t.cache_lecture) >= 0) || !(n(t.cache_ecriture) > 0)) return refus('tarif_illisible', 'tarif gpt-6.2-sol illisible ; aucun appel effectue');
if (!(reste > 0.0001)) return refus('plafond_campagne_atteint', a.campagne, { campagne_registre: { cumul_usd: +cumul.toFixed(6), plafond_usd: plafond } });
const fenetre = Math.min(Math.min(Number(P.fenetre_requete_usd) || 5, 5), reste);
const te = typeof P.tarif_embedding_usd_par_million === 'number' && P.tarif_embedding_usd_par_million > 0 ? P.tarif_embedding_usd_par_million : null;
let dref; try { dref = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { dref = new Date().toISOString().slice(0, 10); }
// Contrat garde_budget du conducteur : restant = fenêtre de la requête (<= 5), plafond_passe <= restant, depense_passe = 0 (une requête = un tour ; le plafond de la campagne est tenu ici, sur le registre).
const gb = { go_ref: a.go_ref, enveloppe_usd: 5, restant_usd: +fenetre.toFixed(6), plafond_passe_usd: +fenetre.toFixed(6), depense_passe_usd: 0,
  tarif: { entree: n(t.entree), sortie: n(t.sortie), cache_lu: n(t.cache_lecture), cache_ecrit: n(t.cache_ecriture) },
  mesure_a: new Date().toISOString(), tarif_embedding_usd_par_million: te };
const entree = { v: 1, session_id: a.session_id, tour_id: a.tour_id, jeton: null, version: 0, client_msg_id: 'camp-' + a.campagne + '-' + a.session_id + '-' + a.tour_id, moteur_cognitif: 'openai', message: a.message,
  session: a.session, historique: a.historique, chaine: ['banc'], budget: { ms: 25000 }, date_ref: dref, garde_budget: gb, c5_ombre: true, contexte_c5: {}, v04: { v: 2, drapeaux: Object.assign({}, a.drapeaux) } };
return [{ json: { ok: true, entree, meta: { campagne: a.campagne, go_ref: a.go_ref, profil: a.profil, drapeaux: a.drapeaux, session_id: a.session_id, tour_id: a.tour_id, message: a.message,
  tarif: gb.tarif, tarif_embedding: te, forfait: Number(P.forfait_competence_llm_usd) > 0 ? Number(P.forfait_competence_llm_usd) : 0.01, cumul_avant: cumul, plafond, fenetre, t0: Date.now() } } }];
