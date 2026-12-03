// NILS — HYB-APPEL P1 : compteur et arrêts de campagne (contrat §2.1 « compteur », « identifiant » ; §2.3) et ordre du retour arrière (§3).
// Tenus par L'OPÉRATEUR : le banc n'a aucun nœud d'écriture, il ne peut donc retenir ni les couples joués, ni les tours, ni le coût (§4).
// Module PUR : l'état est un objet JSON rendu à chaque fonction ; sa conservation (hors dépôt) revient à l'opérateur. L'envoi est une fonction fournie.
'use strict';
const G = require('./garde_banc_s1.js');

const copie = v => JSON.parse(JSON.stringify(v));
const arrondi = v => Math.round(v * 1e6) / 1e6;
const cle = r => String(r.id).toLowerCase() + '|' + r.passe;
const NATURES_REFUS = ['outil', 'fournisseur', 'garde', 'instance'];
const CODE = /^[a-z0-9][a-z0-9_:-]{2,60}$/i;

const etatInitial = () => ({ campagne: G.CAMPAGNE, tours_emis: 0, cout_usd: 0, erreurs_consecutives: 0, serie: [], arret: null, couples: {}, refus_banc: [] });

// Avant tout envoi.
function autoriser(etat, requete) {
  if (etat.arret) return { ok: false, refus: 'campagne_arretee', motif: etat.arret };
  if (!requete || requete.campagne !== etat.campagne) return { ok: false, refus: 'campagne_differente' };
  if (etat.tours_emis >= G.PLAFOND_TOURS) return { ok: false, refus: 'compteur_tours' };
  if (etat.cout_usd >= G.ARRET_USD) return { ok: false, refus: 'compteur_cout' };
  const c = etat.couples[cle(requete)];
  if (c && c !== 'echec_technique') return { ok: false, refus: 'couple_deja_joue', motif: c };
  return { ok: true };
}

// Le tour est compté AVANT l'envoi : un envoi interrompu reste compté et le couple reste pris.
function emettre(etat, requete) {
  const a = autoriser(etat, requete);
  if (!a.ok) throw new Error('S1 opérateur : envoi non autorisé (' + a.refus + ')');
  const e = copie(etat);
  e.tours_emis += 1;
  e.couples[cle(requete)] = 'en_cours';
  return e;
}

// garde_budget à joindre à l'appel au moment de l'envoi (le conducteur refuse une lecture de plus de 15 minutes).
function budget(etat, o) {
  const restant = arrondi(G.ARRET_USD - etat.cout_usd);   // compté sur l'arrêt, jamais sur l'enveloppe
  if (!(restant > 0)) throw new Error('S1 opérateur : plafond de coût atteint');
  const g = { go_ref: o.go_ref, enveloppe_usd: G.ENVELOPPE_USD,restant_usd: restant, plafond_passe_usd: restant, depense_passe_usd: 0, tarif: copie(o.tarif), mesure_a: o.mesure_a };
  if (o.tarif_embedding_usd_par_million !== undefined) g.tarif_embedding_usd_par_million = o.tarif_embedding_usd_par_million;
  return g;
}

// resultat : { reponse: réponse du banc ou nul (délai, illisible), cout_usd: coût relevé, refus_externe?: 'outil' | 'fournisseur' | 'garde' | 'instance' }
function inscrire(etat, requete, resultat) {
  const k = cle(requete);
  if (etat.couples[k] !== 'en_cours') throw new Error('S1 opérateur : aucun envoi en cours pour ce couple');
  const e = copie(etat), x = resultat || {}, r = x.reponse && typeof x.reponse === 'object' ? x.reponse : null;
  const refusExterne = NATURES_REFUS.includes(x.refus_externe) ? x.refus_externe : x.refus_externe ? 'instance' : null;
  // Refus du banc : aucun appel au candidat ; compté à part, ni tour, ni coût.
  if (!refusExterne && r && r.ok === false && typeof r.refus === 'string') {
    e.tours_emis -= 1; delete e.couples[k];
    e.refus_banc.push({ id: requete.id, passe: requete.passe, refus: r.refus });
    return { etat: e, issue: 'refus_banc', erreur: r.refus };
  }
  let issue = 'reussi', erreur = null;
  const s = r && r.ok === true ? r.sortie : null;
  if (refusExterne) { issue = 'refus'; erreur = 'refus_' + refusExterne; }
  else if (r && r.erreur === 'garde_budget_refus') { issue = 'refus'; erreur = r.erreur; }
  else if (s && (s.statut === 'refus' || s.statut === 'appel_invalide')) { issue = 'refus'; erreur = 'candidat_refus'; }
  else if (!r || r.ok !== true) { issue = 'echec'; erreur = 'delai_ou_reponse_illisible'; }
  else if (r.erreur || !s) { issue = 'echec'; erreur = r.erreur || 'reponse_illisible'; }
  else if (s.statut !== 'ok') { issue = 'echec'; erreur = 'candidat_statut_' + String(s.statut).slice(0, 30); }
  // Relevé absent ou illisible, appariement « non_mesure » : résultat valide, non rejoué.
  if (issue === 'reussi') { e.couples[k] = 'joue'; e.erreurs_consecutives = 0; e.serie = []; }
  else {
    e.couples[k] = issue === 'refus' ? 'refus' : 'echec';
    e.erreurs_consecutives += 1; e.serie.push(k);
  }
  const coutConnu = typeof x.cout_usd === 'number' && Number.isFinite(x.cout_usd) && x.cout_usd >= 0;
  if (coutConnu) e.cout_usd = arrondi(e.cout_usd + x.cout_usd);
  if (issue === 'refus') e.arret = erreur;
  else if (!coutConnu) e.arret = 'cout_inconnu';
  else if (e.erreurs_consecutives >= 2) e.arret = 'deux_erreurs_consecutives';
  else if (e.cout_usd >= G.ARRET_USD) e.arret = 'plafond_cout';
  return { etat: e, issue, erreur };
}

// Échec technique DE NOTRE FAIT, nommé après correction et requalification : la seule voie de reprise d'un couple. Un refus n'est jamais repris.
function qualifierEchec(etat, requete, nom) {
  const k = cle(requete);
  if (etat.couples[k] !== 'echec') throw new Error('S1 opérateur : seul un échec peut être nommé technique');
  if (!CODE.test(String(nom || ''))) throw new Error('S1 opérateur : nom de l\'échec technique obligatoire');
  const e = copie(etat);
  e.couples[k] = 'echec_technique';
  e.echecs_nommes = (e.echecs_nommes || []).concat([{ id: requete.id, passe: requete.passe, nom }]);
  if (e.arret === 'deux_erreurs_consecutives' && e.serie.every(c => e.couples[c] === 'echec_technique')) { e.arret = null; e.erreurs_consecutives = 0; e.serie = []; }
  return e;
}

// Une requête, un envoi, jamais de relance. envoyer(requete, etat) → { reponse, cout_usd, refus_externe? } ; une exception vaut échec à coût inconnu.
async function conduire(etat, requetes, envoyer) {
  let e = copie(etat);
  const lignes = [];
  for (const q of requetes) {
    const a = autoriser(e, q);
    if (!a.ok) {
      lignes.push({ id: q.id, passe: q.passe, issue: 'non_emis', erreur: a.refus });
      if (a.refus !== 'couple_deja_joue') break;
      continue;
    }
    e = emettre(e, q);
    let res;
    try { res = await envoyer(q, copie(e)); } catch (x) { res = { reponse: null }; }
    const i = inscrire(e, q, res);
    e = i.etat;
    lignes.push({ id: q.id, passe: q.passe, issue: i.issue, erreur: i.erreur, resultat: res });
    if (e.arret) break;
  }
  return { etat: e, lignes };
}

// Retour arrière (§3) : l'ordre est fermé. Un journal est conforme s'il en est un début exact ; complet s'il va au bout.
const ETAPES_RETOUR = ['sauvegarde_faite', 'banc_depublie', 'banc_desactive', 'aucune_execution_en_cours', 'conducteur_restaure', 'reglage_appelants_restaure', 'relu_et_liste'];
function verifierRetour(journal) {
  if (!Array.isArray(journal)) return { conforme: false, complet: false, ecart: 'journal_non_liste' };
  const i = journal.findIndex((x, n) => x !== ETAPES_RETOUR[n]);
  if (i >= 0) return { conforme: false, complet: false, ecart: 'rang_' + (i + 1) + '_attendu_' + (ETAPES_RETOUR[i] || 'rien') };
  return { conforme: true, complet: journal.length === ETAPES_RETOUR.length, suivante: ETAPES_RETOUR[journal.length] || null };
}

module.exports = { etatInitial, autoriser, emettre, budget, inscrire, qualifierEchec, conduire, verifierRetour, ETAPES_RETOUR, NATURES_REFUS };
