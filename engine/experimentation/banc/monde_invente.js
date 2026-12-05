// INT-X1 — tout ce qui n'est pas la chaîne : identifiants, tarifs, base (porte et schéma engine) et modèles. TOUT EST INVENTÉ OU SCRIPTÉ.
// AV-IDENTITE : plus de compte synthétique ni de lecture de recette ; un compte et une fiche inventés jouent ceux du pilote.
// La base imite la forme établie par INT-C1 §1 (aucun membre rendu) et les refus de la porte (INT-C1 P4). Aucun modèle n'est appelé.
'use strict';

const ID = Object.freeze({
  compte: '0000abcd-0000-4000-8000-0000000c0de1',   // inventé : joue le compte du pilote (entrée, copie, liste engine, comptes_alpha)
  fiche: '00000000-0000-4000-8000-00000000f1c4',    // inventé : joue la fiche liée à ce compte
  copie_calendrier: 'BancCopieCalendrier01',
});
// tarifs inventés, USD par million de jetons
const TARIF_LU = Object.freeze({ motif: 'gpt-6.2-sol', entree: '2', sortie: '10', cache_lecture: '0.2', cache_ecriture: '2.5' });
const MODELE = 'gpt-6.2-sol';
const SENTINELLES = Object.freeze(['contact@golf-invente.example', '0100000000', 'https://golf-invente.example']);

const pad = n => String(n).padStart(2, '0');
const aujourdhui = () => new Date(new Date().toISOString().slice(0, 10) + 'T12:00:00Z');
const iso = d => d.toISOString().slice(0, 10);
const plus = n => iso(new Date(aujourdhui().getTime() + n * 864e5));
const mois = m => { const a = aujourdhui(); const an = m > a.getUTCMonth() + 1 ? a.getUTCFullYear() : a.getUTCFullYear() + 1; return { an, m, du: `${an}-${pad(m)}-01`, au: iso(new Date(Date.UTC(an, m, 0))) }; };

const DEPARTEMENTS = {
  33: { nom: 'Gironde', ligue: 'NAQ', golfs: ['Golf des Brumes', 'Golf d\'Helianthe'], epreuves: ['Grand Prix des Brumes', 'Coupe Helianthe'] },
  92: { nom: 'Hauts-de-Seine', ligue: 'IDF', golfs: ['Golf d\'Orvalis', 'Golf des Ajoncs'], epreuves: ['Challenge Orvalis', 'Coupe des Ajoncs'] },
};
const MON_CLUB = 'Golf de Valmorin';

// la base : lit les seuls arguments reçus de la Passerelle
function calendrier(args) {
  const m = String(args.periode || '').match(/^mois:(\d{1,2})$/);
  const f = m ? mois(Number(m[1])) : null;
  const fenetre = f ? { du: f.du, au: f.au } : { du: plus(0), au: plus(30) };
  const jour = k => f ? `${f.an}-${pad(f.m)}-${pad(5 + 7 * k)}` : plus(5 + 7 * k);
  const dep = (String(args.lieu || '').match(/\b(\d{2})\b/) || [])[1];
  const D = DEPARTEMENTS[dep];
  const golfs = D ? D.golfs : [MON_CLUB, MON_CLUB];
  const noms = D ? D.epreuves : ['Trophee Zephyrine', 'Coupe des Lunaisons'];
  const federal = { statut: 'ok', total: 1, categorie_filtre: null, fenetre, couverture_jusqu_au: plus(400), hors_couverture: false, filtres: {},
    epreuves: [{ nom: noms[0], date_debut: jour(0), date_fin: jour(0), etat: 'a_venir', famille: 'grand_prix', genre: null, golf: golfs[0], ville: 'Ville inventee', ligue: D ? D.ligue : 'NAQ', url_fiche: SENTINELLES[2] }] };
  const club = { statut: 'ok', total: 1, filtres: {}, fenetre, couverture: { calendrier_jusqu_au: plus(400) },
    ...(D ? {} : { golf: { nom: MON_CLUB, est_mon_club: true, email: SENTINELLES[0], telephone: SENTINELLES[1], site: SENTINELLES[2] } }),
    competitions: [{ nom: noms[1], date_debut: jour(1), date_fin: jour(1), golf: golfs[1], lieu: 'Ville inventee', forme_jeu: 'simple', formule_jeu: 'stableford', nb_trous: 18, est_mon_club: !D, email: SENTINELLES[0], tel: '+33100000000' }] };
  if (!args.perimetre) return federal;
  const r = { statut: 'ok', perimetre: args.perimetre, contexte: { club_connu: true, a_une_fiche: true, club: MON_CLUB, ligue: 'NAQ' } };
  if (args.lieu) r.lieu = D ? { statut: 'ok', type: 'departements', deps: [dep], libelle: `dans le ${dep} (${D.nom})`, saisi: args.lieu } : { statut: 'ok', type: 'departements', libelle: args.lieu, saisi: args.lieu };
  if (args.perimetre !== 'club') r.federal = federal;
  if (args.perimetre !== 'federal') r.club = club;
  return r;
}

// la porte : un seul compte actif, aucune identité dans les arguments
function porte([compte, fonction, argsTexte]) {
  const args = JSON.parse(argsTexte);
  const non = erreur => [{ r: { ok: false, fonction, erreur } }];
  if (String(compte).toLowerCase() !== ID.compte) return non('compte_non_autorise');
  if ('membre' in args || 'fiche' in args) return non('identite_fournie_refusee');
  if (fonction !== 'calendrier') return non('fonction_non_ouverte');
  return [{ r: { ok: true, fonction, mode: 'L', resultat: calendrier(args) } }];
}

// Double des deux requêtes d'identité du conducteur (AV-IDENTITE §2.1 et §2.2) : le SQL n'est pas exécuté, son effet est imité.
// monde : { parametres, comptes_alpha, fiche_liee }.
function listePilote(monde) {
  const v = monde.parametres.conducteur_comptes;
  if (v !== undefined && !Array.isArray(v)) throw new Error('cannot extract elements from a scalar (panne imitee)');
  return [{ comptes_test: [], conducteur_comptes: (v || []).map(x => String(x).toLowerCase()) }];
}
// la porte, entrée « identite » (migration 01 v1.2) : compte de comptes_alpha seulement ; rend la fiche propre liée au profil
function porteIdentite(compte, monde) {
  if (compte === null || !monde.comptes_alpha.includes(String(compte).toLowerCase())) return { ok: false, fonction: 'identite', erreur: 'compte_non_autorise' };
  return { ok: true, fonction: 'identite', mode: 'L', resultat: { joueur_id: monde.fiche_liee, est_moi: monde.fiche_liee !== null } };
}
function sceau([compte], monde) {
  const r = porteIdentite(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(compte)) ? compte : null, monde);
  return [{ fiche: r.ok === true && r.resultat.joueur_id !== null ? r.resultat : null }];
}

// SCRIPT du modèle de lecture des filtres. Il n'hérite d'une demande précédente que si la requête la lui transmet.
function modeleFiltres(requete) {
  const user = requete.input[0].content;
  const message = (user.match(/Son message : ([\s\S]*)$/) || [])[1] || '';
  const avant = user.includes('Ses messages précédents') ? user.slice(0, user.lastIndexOf('Son message : ')) : '';
  const lire = t => { const o = {};
    const d = t.match(/dans le (\d{2})/); if (d) o.lieu = 'dans le ' + d[1];
    if (/\ben mai\b/i.test(t)) o.periode = 'mois:5';
    return o; };
  const suite = /^\s*et\b/i.test(message);
  const args = { perimetre: 'tous', intention: 'lister', ...(suite ? lire(avant) : {}), ...lire(message) };
  return { model: requete.model, output: [{ type: 'function_call', name: 'chercher_calendrier', arguments: JSON.stringify(args) }], usage: { input_tokens: 2600, output_tokens: 90 } };
}

// SCRIPT du modèle de rédaction : une phrase fixe, conforme au contrat de l'outil « repondre ». Aucune qualité de réponse n'est jugée.
const REPONSE_REDIGEE = 'D\'accord. Dis-moi ce que tu veux regarder ensuite.';
function modeleRedaction(requete) {
  const args = { type: 'donnees', registre: 'bref', reponse: REPONSE_REDIGEE, passages_utilises: [], chiffres_utilises: [], sujet_compris: { secteur: 'aucun', domaine: 'autre', certitude: 'sure' }, delta: [], choix: [] };
  return { id: 'resp_banc', status: 'completed', model: requete.model, output: [{ type: 'function_call', call_id: 'call_banc', name: 'repondre', arguments: JSON.stringify(args) }], usage: { input_tokens: 9000, output_tokens: 250 } };
}

module.exports = { ID, TARIF_LU, MODELE, SENTINELLES, MON_CLUB, calendrier, porte, porteIdentite, listePilote, sceau, modeleFiltres, modeleRedaction, REPONSE_REDIGEE, plus };
