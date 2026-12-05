// INT-D8 — Contrôle serveur : réglages de la copie, identité scellée, capacité raccordée et entrée de la Passerelle, AVANT toute lecture.
// Le compte vient de la constante serveur ci-dessous. La session de l'appel doit la confirmer ; elle n'en est jamais la source.
// Échec : valide = false, avec un refus prêt pour « Sortie (CC-2) » ; aucune valeur reçue n'y est recopiée.
const CONFIG = {
  compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE',          // uuid du compte du Product Owner ; saisi par lui à l'écran (I-ID ouvert)
  restitution_autorisee: false,                         // true seulement sur décision du Product Owner après avis SECURITY
  fixture: false,                                       // true en banc sur retours inventés seulement
};
//@@MODULE_PASSERELLE@@
const x = $input.first().json;
const a = $('Appel de compétence').first().json || {};
const config = { restitution_autorisee: CONFIG.restitution_autorisee === true, fixture: CONFIG.fixture === true };
const rendre = (refus, identite, entree) => [{ json: { ...x, valide: refus === null, refus, identite, entree, config } }];
const non = (statut, manques, etape, identite = null) => rendre({ statut, manques, etape }, identite, null);

if (x.valide !== true) return non('refus', Array.isArray(x.motifs) && x.motifs.length ? x.motifs : ['contrat'], 'contrat');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const compte = String(CONFIG.compte_pilote).toLowerCase();
const membre = (a.joueur || {}).fanzone_uuid;
let motif = null;
if (!UUID.test(compte)) motif = 'identite:compte_pilote_non_renseigne';
else if (!x.user_id) motif = 'identite:session_absente';
else if (x.session_fiche) motif = 'identite:fiche_non_admise';
else if (x.user_id !== compte) motif = 'identite:session_discordante';
else if (membre && String(membre).toLowerCase() !== compte) motif = 'identite:membre_discordant';
if (motif) return non('refus', [motif], 'identite');
const identite = { mode: 'compte_pilote', data_autorisee: true, verifiee_par: 'enveloppe:compte_pilote_constant+session', compte };

if (x.capacite !== 'data.analyse_carte') return non('indisponible', ['capacite_non_raccordee'], 'raccord', identite);
if (x.simulation) return non('refus', ['simulation_non_admise'], 'contrat', identite);

// Paramètres reçus : { date? } ; « message » n'est jamais transmis (module INT-D1). Date vide ou nulle : dernière carte.
let p = a.parametres === undefined || a.parametres === null ? {} : a.parametres;
if (typeof p === 'object' && !Array.isArray(p) && (p.date === '' || p.date === null)) { const { date, ...reste } = p; p = reste; }
const r = PASSERELLE.construireEntree(identite, { capacite: x.capacite, parametres: p });
if (!r.entree) return non(r.refus.statut, [r.refus.motif], 'contrat', identite);
return rendre(null, identite, r.entree);
