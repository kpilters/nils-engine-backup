// NILS CAMPAGNE — Préparation de l'appel du conducteur : plafond de l'enveloppe (cumul du registre, toutes campagnes de l'enveloppe), contrôle du coût prévisionnel du tour à venir (cumul + estimation prudente <= plafond, sinon refus sans coût), alerte à 80 %, fenêtre de la garde budgétaire (5 USD au plus par requête), tarifs (toute la table, lecture seule). Ne lève pas d'erreur sur un plafond atteint : réponse {ok:false, refus}.
const P = $('Paramètres (à renseigner par Kris)').first().json;
const a = $('Garde campagne').first().json.appel;
const refus = (code, detail, extra) => [{ json: { ok: false, reponse: Object.assign({ ok: false, refus: code, detail: detail ? String(detail).slice(0, 120) : undefined }, extra || {}) } }];
const lignes = $('Lire registre').all().map(i => i.json).filter(r => r && r.evenement === 'tour' && r.enveloppe === a.enveloppe);
const cumul = lignes.reduce((s, r) => s + (Number(r.cout_usd) || 0), 0);
const plafond = Number(P.enveloppes_usd[a.enveloppe]);
const reste = plafond - cumul;
const n = v => Number(v);
// Table des tarifs : une ligne par modèle (motif), la plus récente (depuis) ; lignes illisibles ignorées.
const tarifs = {};
for (const r of $input.all().map(i => i.json)) {
  if (!r || typeof r.motif !== 'string' || !r.motif) continue;
  if (!(n(r.entree) > 0) || !(n(r.sortie) > 0) || !(n(r.cache_lecture) >= 0) || !(n(r.cache_ecriture) >= 0)) continue;
  const dep = r.depuis == null ? '' : String(r.depuis);
  if (tarifs[r.motif] && tarifs[r.motif].depuis >= dep) continue;
  tarifs[r.motif] = { entree: n(r.entree), sortie: n(r.sortie), cache_lu: n(r.cache_lecture), cache_ecrit: n(r.cache_ecriture), depuis: dep };
}
const t = tarifs['gpt-6.2-sol'];
if (!t || !(n(t.cache_ecrit) > 0)) return refus('tarif_illisible', 'tarif gpt-6.2-sol illisible ; aucun appel effectue');
const bp = P.bornes_jetons && typeof P.bornes_jetons === 'object' ? P.bornes_jetons : {};
const bornes = { entree: n(bp.entree) > 0 ? n(bp.entree) : 40000, sortie: n(bp.sortie) > 0 ? n(bp.sortie) : 4000 };
// D-085 (a) : alerte à 80 % du plafond de l'enveloppe, sur le cumul de toutes ses campagnes. Non bloquante : l'appel continue jusqu'au plafond.
const alerte80 = c => (+c.toFixed(6) >= +(0.8 * plafond).toFixed(6) ? { seuil_pct: 80, enveloppe: a.enveloppe, cumul_usd: +c.toFixed(6), plafond_usd: plafond, pourcentage: +(100 * c / plafond).toFixed(1), seuil_usd: +(0.8 * plafond).toFixed(6) } : null);
// D-085 (b) : coût prévisionnel du tour à venir = 3 étapes payantes au maximum (le maximum que Mesurer inscrit pour un tour : rédaction, reprise, erreur) x bornes de jetons (entrée, sortie) x tarif de référence de la table. Aucun forfait : un tarif manquant a déjà été refusé plus haut (tarif_illisible).
const ETAPES_PREVISIONNELLES = 3;
const previsionnel = +(ETAPES_PREVISIONNELLES * (bornes.entree * t.entree + bornes.sortie * t.sortie) / 1e6).toFixed(6);
const reg0 = { enveloppe: a.enveloppe, cumul_usd: +cumul.toFixed(6), plafond_usd: plafond, cout_previsionnel_usd: previsionnel };
if (!(reste > 0.0001)) return refus('plafond_enveloppe_atteint', a.enveloppe, { campagne_registre: reg0, alerte_enveloppe: alerte80(cumul) });
if (cumul + previsionnel > plafond) return refus('cout_previsionnel_depasse', a.enveloppe + ' : cumul + tour prevu > plafond', { campagne_registre: reg0, alerte_enveloppe: alerte80(cumul) });
const fenetre = Math.min(Math.min(Number(P.fenetre_requete_usd) || 5, 5), reste);
const te = typeof P.tarif_embedding_usd_par_million === 'number' && P.tarif_embedding_usd_par_million > 0 ? P.tarif_embedding_usd_par_million : null;
let dref; try { dref = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { dref = new Date().toISOString().slice(0, 10); }
// Contrat garde_budget du conducteur : restant = fenêtre de la requête (<= 5), plafond_passe <= restant, depense_passe = 0 (une requête = un tour ; le plafond de l'enveloppe est tenu ici, sur le registre).
const gb = { go_ref: a.go_ref, enveloppe_usd: 5, restant_usd: +fenetre.toFixed(6), plafond_passe_usd: +fenetre.toFixed(6), depense_passe_usd: 0,
  tarif: { entree: t.entree, sortie: t.sortie, cache_lu: t.cache_lu, cache_ecrit: t.cache_ecrit },
  mesure_a: new Date().toISOString(), tarif_embedding_usd_par_million: te };
const entree = { v: 1, session_id: a.session_id, tour_id: a.tour_id, jeton: null, version: 0, client_msg_id: 'camp-' + a.campagne + '-' + a.session_id + '-' + a.tour_id, moteur_cognitif: 'openai', message: a.message,
  session: a.session, historique: a.historique, chaine: ['banc'], budget: { ms: 25000 }, date_ref: dref, garde_budget: gb, c5_ombre: true, contexte_c5: {}, v04: { v: 2, drapeaux: Object.assign({}, a.drapeaux) } };
// RB-22.4 (SEC-NE-22), seconde barrière : si le profil allume chiffres_v04, l'appel du conducteur est en chaîne banc et ne porte aucune identité ni mémoire de joueur, même si la garde avait laissé passer un champ.
if (a.drapeaux && a.drapeaux.chiffres_v04 === true) {
  const IDENTITE = ['identite', 'compte', 'compte_test', 'data_autorisee', 'sceau', 'joueur_id', 'memoire_e1'];
  const k = IDENTITE.find(x => Object.prototype.hasOwnProperty.call(entree, x) || Object.prototype.hasOwnProperty.call(a, x));
  if (k || !Array.isArray(entree.chaine) || entree.chaine[0] !== 'banc') return refus('identite_interdite_profil_chiffres', k || 'chaine');
}
return [{ json: { ok: true, entree, meta: { campagne: a.campagne, enveloppe: a.enveloppe, go_ref: a.go_ref, profil: a.profil, drapeaux: a.drapeaux, session_id: a.session_id, tour_id: a.tour_id, message: a.message,
  tarif: gb.tarif, tarifs, tarif_embedding: te, bornes, cumul_avant: cumul, plafond, fenetre, previsionnel, t0: Date.now() } } }];
