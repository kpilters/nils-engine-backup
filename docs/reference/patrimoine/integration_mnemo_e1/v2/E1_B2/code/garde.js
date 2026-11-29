// NILS - Appelant banc E1 v0.2 (27/11) - Garde. Liste fermee des champs d'entree : go_ref, mode, lot (et conducteur_id optionnel, egal a l'identifiant autorise).
// Aucun plafond, enveloppe, tarif, identite, simulation ni etat : tout est fige dans ce workflow. Refus = arret avant tout appel.
const AUTORISE = 'crSYXfMwpLb9zhEN';
const c = $input.first().json || {};
const refus = m => { throw new Error('E1_REFUSE: ' + m + ' ; aucun appel effectue'); };
const OK = ['go_ref', 'mode', 'lot', 'conducteur_id'];
for (const k of Object.keys(c)) if (!OK.includes(k)) refus('champ d entree non admis : ' + String(k).slice(0, 30));
if (c.conducteur_id !== undefined && c.conducteur_id !== AUTORISE) refus('seul le conducteur ' + AUTORISE + ' est autorise');
if (!/^GO_E1_[A-Za-z0-9-]{3,}$/.test(String(c.go_ref || ''))) refus('go_ref GO_E1_<reference> obligatoire (GO distinct de Kris)');
if (c.mode !== 'reel') refus('mode reel obligatoire avec go_ref');
if (![1, 2, 3, 4].includes(c.lot)) refus('lot attendu : 1, 2, 3 ou 4 (nombre)');
return [{ json: { go_ref: c.go_ref, lot: c.lot, conducteur_autorise: AUTORISE } }];
