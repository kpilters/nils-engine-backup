// NILS banc E1 v0.4 (B4)
const AUTORISE = 'crSYXfMwpLb9zhEN';
const c = $input.first().json || {};
const refus = m => { throw new Error('E1_REFUSE: ' + m + ' ; aucun appel effectue'); };
const OK = ['go_ref', 'mode', 'lot', 'conducteur_id', 'rejeu_de'];
const FORMAT = /^GO_E1_[A-Za-z0-9_-]{3,}$/;
for (const k of Object.keys(c)) if (!OK.includes(k)) refus('champ d entree non admis : ' + String(k).slice(0, 30));
if (c.conducteur_id !== undefined && c.conducteur_id !== AUTORISE) refus('seul le conducteur ' + AUTORISE + ' est autorise');
if (!FORMAT.test(String(c.go_ref || ''))) refus('go_ref GO_E1_<reference> obligatoire (GO distinct de Kris)');
if (c.mode !== 'reel') refus('mode reel obligatoire avec go_ref');
if (![1, 2, 3, 4].includes(c.lot)) refus('lot attendu : 1, 2, 3 ou 4 (nombre)');
if (c.rejeu_de !== undefined) {
  if (!FORMAT.test(String(c.rejeu_de))) refus('rejeu_de : go_ref d origine du lot, au meme format');
  if (c.rejeu_de === c.go_ref) refus('un rejeu exige un go_ref distinct de celui du lot d origine');
}
return [{ json: { go_ref: c.go_ref, lot: c.lot, rejeu_de: c.rejeu_de === undefined ? null : c.rejeu_de, conducteur_autorise: AUTORISE } }];
