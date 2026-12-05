// INT-D5 / INT-V11 — Contrôle serveur : réglages de l'enveloppe et identité scellée, AVANT tout appel de modèle et toute lecture.
// AV-IDENTITE §3.2 (D-483) : un seul compte, constante serveur. La session de l'appel doit être exactement « fz-<compte> » ;
// la Passerelle reçoit la constante, jamais une valeur tirée de l'appel. Échec : valide = false (« Refus (CC-2) »), sans aucune valeur recopiée.
const CONFIG = {
  compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE',          // uuid du compte du Product Owner ; saisi par lui seul, à l'écran
  modele: 'gpt-6.2-sol',                                // D-458 : modèle expérimental pour la lecture des filtres
  tarif_usd_par_million: { entree: null, sortie: null },// M-g : tarif connu avant l'appel, sinon refus
  max_sortie: 400,
  restitution_autorisee: true,                          // D-458 : restitution de son propre calendrier, à titre révisable
  fixture: false,                                       // true en banc sur retours inventés seulement
  identite_imposee_porte: false,                        // INT-C1 §3 (D-458) : true seulement sous l'avis unique, conditions P1 à P4 tenues (notice)
};
//@@MODULE_PASSERELLE@@
const x = $input.first().json;
const a = $('Appel de compétence').first().json || {};
const erreurs = Array.isArray(x.erreurs) ? [...x.erreurs] : [];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const compte = String(CONFIG.compte_pilote).toLowerCase();
let identite = null;
if (!UUID.test(compte)) erreurs.push('identite:compte_pilote_non_renseigne');
else {
  const s = typeof a.session_id === 'string' ? a.session_id : '';
  const m = s.match(/^fz-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(__.*)?$/i);
  const membre = (a.joueur || {}).fanzone_uuid;
  if (!s) erreurs.push('identite:session_absente');
  else if (!m) erreurs.push('identite:session_invalide');
  else if (m[2] !== undefined) erreurs.push('identite:fiche_non_admise');
  else if (m[1].toLowerCase() !== compte) erreurs.push('identite:session_discordante');
  else if (membre && String(membre).toLowerCase() !== compte) erreurs.push('identite:membre_discordant');
  else identite = { mode: 'compte_pilote', data_autorisee: true, verifiee_par: 'enveloppe:compte_pilote_constant+session', compte };
}
// parametres : { message } seul. « position » est ignorée (jamais transmise). Tout autre champ : refus (module INT-D1).
const p = a.parametres === undefined || a.parametres === null ? {} : a.parametres;
if (typeof p !== 'object' || Array.isArray(p)) erreurs.push('parametre_invalide');
else if (identite) {
  const { position, ...reste } = p;
  const r = PASSERELLE.construireEntree(identite, { capacite: (x.appel || {}).capacite, parametres: reste }, { cles_calendrier: [] });
  if (!r.entree) erreurs.push(r.refus.motif);
}
if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{1,80}$/.test(String(CONFIG.modele)) || String(CONFIG.modele).startsWith('A_RENSEIGNER')) erreurs.push('modele_non_renseigne');
const t = CONFIG.tarif_usd_par_million || {};
if (![t.entree, t.sortie].every(n => typeof n === 'number' && Number.isFinite(n) && n > 0)) erreurs.push('tarif_modele_inconnu');
const valide = x.valide === true && erreurs.length === 0 && identite !== null;
return [{ json: { ...x, valide, erreurs, identite: valide ? identite : null,
  config: { modele: CONFIG.modele, tarif_usd_par_million: t, max_sortie: CONFIG.max_sortie, restitution_autorisee: CONFIG.restitution_autorisee === true, fixture: CONFIG.fixture === true, identite_imposee_porte: CONFIG.identite_imposee_porte === true } } }];
