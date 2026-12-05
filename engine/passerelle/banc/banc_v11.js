// NILS — INT-V11 : banc hors ligne des nœuds « Contrôler » et « Sortie » de NOTRE Passerelle v1.1 (copies : banc/copie_v11/).
// La base n'existe pas ici : double qui rend des retours INVENTÉS. « Aiguiller » et « Refus » sont imités, non copiés.
// Le banc INT-D2 (banc_passerelle.js, copies v1) reste tel quel, pour mémoire.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const lire = nom => fs.readFileSync(path.join(__dirname, 'copie_v11', nom), 'utf8').replace(/\r\n/g, '\n');
const compiler = nom => new Function('$input', '$', lire(nom));
const noeudControler = compiler('controler.js');
const noeudSortie = compiler('sortie.js');
const entreeN8n = json => ({ first: () => ({ json }) });
const via = v => JSON.parse(JSON.stringify(v));

function controler(entree) {
  return noeudControler(entreeN8n(via(entree)), () => { throw new Error('aucun nœud référencé par Contrôler'); })[0].json;
}
function sortie(controle, brut) {
  return noeudSortie(entreeN8n(brut), nom => { if (nom !== 'Contrôler') throw new Error('nœud inconnu'); return entreeN8n(controle); })[0].json;
}
const refusDouble = c => ({ ok: false, base: c.base || null, fonction: c.fonction || null, mode: null, resultat: null, erreur: c.erreur, message: null, duree_ms: 0 });

// base : (controle) -> élément brut du nœud Postgres (inventé). Rendu : { sortie, appels }.
function executer(entree, base) {
  const c = controler(entree);
  if (c.erreur !== undefined) return { sortie: refusDouble(c), appels: 0 };
  return { sortie: sortie(c, base(c)), appels: 1 };
}

module.exports = { lire, controler, sortie, executer };
