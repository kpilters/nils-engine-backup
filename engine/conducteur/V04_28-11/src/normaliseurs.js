// NILS — conducteur v0.4.0-cand — normaliseurs de classe 4 (contrat v0.4 §E8.2 ; O-4 : liste à soumettre).
// Liste FERMÉE et versionnée. Un normaliseur extrait d'un appui les valeurs canoniques qu'il sait reproduire ;
// la valeur finale proposée doit appartenir à cet ensemble (ou être une sous-chaîne littérale de l'appui, classe 1).
'use strict';
const VERSION_NORMALISEURS = 'nils.v04.normaliseurs@1';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
const UNITES = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
const DIZAINES = { vingt: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };

// « vingt-cinq », « trente et un », « dix-huit », « soixante-dix » (jusqu'à 99, hors 80-99 complexes : quatre-vingt[s] géré)
function nombresEcrits(texte) {
  const mots = norm(texte).replace(/-/g, ' ').split(' ');
  const out = new Set();
  for (let i = 0; i < mots.length; i++) {
    let v = null, j = i;
    if (mots[i] === 'quatre' && /^vingts?$/.test(mots[i + 1] || '')) { v = 80; j = i + 1; }
    else if (DIZAINES[mots[i]] != null) v = DIZAINES[mots[i]];
    else if (mots[i] === 'dix' && ['sept', 'huit', 'neuf'].includes(mots[i + 1])) { v = 10 + UNITES[mots[i + 1]]; j = i + 1; }
    else if (UNITES[mots[i]] != null) v = UNITES[mots[i]];
    if (v == null) continue;
    if (v >= 20) {
      let k = j + 1; if (mots[k] === 'et') k++;
      const s = mots[k];
      if (s === 'dix' && ['sept', 'huit', 'neuf'].includes(mots[k + 1])) { v += 10 + UNITES[mots[k + 1]]; j = k + 1; }
      else if (s && UNITES[s] != null && UNITES[s] < 17 && UNITES[s] > 0) { v += UNITES[s]; j = k; }
    }
    out.add(v);
    i = j;            // les mots consommés ne produisent pas de valeur partielle (« vingt-cinq » ne donne pas aussi 5)
  }
  return out;
}
function nombresChiffres(texte) {
  const out = new Set();
  for (const m of String(texte || '').matchAll(/(\d+)(?:[.,](\d+))?/g)) out.add(Number(m[2] != null ? m[1] + '.' + m[2] : m[1]));
  return out;
}
const N = {
  nombre: t => new Set([...nombresEcrits(t), ...nombresChiffres(t)].map(String)),
  duree_minutes: t => {
    const out = new Set(); const n = norm(t).replace(/-/g, ' ');
    for (const m of n.matchAll(/(\d+)\s*h\s*(\d+)?/g)) out.add(String(Number(m[1]) * 60 + Number(m[2] || 0)));
    for (const m of n.matchAll(/(\d+)\s*(?:min|minutes?|mn)\b/g)) out.add(String(Number(m[1])));
    for (const m of n.matchAll(/([a-z ]+?)\s*minutes?\b/g)) { const w = m[1].trim().split(' '); const vs = [...nombresEcrits(w.slice(-3).join(' '))]; if (vs.length) out.add(String(Math.max(...vs))); }
    if (/\b(une|1) heure\b/.test(n)) out.add('60');
    if (/\bune demi heure\b/.test(n)) out.add('30');
    return out;
  },
  jour: t => { const n = norm(t); return new Set(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'].filter(j => new RegExp('\\b' + j + 's?\\b').test(n))); },
  frequence: t => {
    const out = new Set(); const n = norm(t);
    for (const m of n.matchAll(/(\S+)\s+fois\s+par\s+(jour|semaine|mois)/g)) {
      const c = [...nombresEcrits(m[1]), ...nombresChiffres(m[1])][0];
      if (c != null) out.add(c + '/' + m[2]);
    }
    for (const m of n.matchAll(/\b(chaque|tous les|toutes les)\s+(jour|jours|semaine|semaines|mois)\b/g)) out.add('1/' + m[2].replace(/s$/, ''));
    if (/\bpar jour\b/.test(n) && !out.size) out.add('1/jour');
    return out;
  },
  index: t => { const out = new Set(); const n = norm(t);
    for (const m of n.matchAll(/(?:sous|moins de|en dessous de|a)\s+(\d+(?:[.,]\d+)?)/g)) out.add('sous ' + m[1].replace(',', '.'));
    for (const m of n.matchAll(/(?:sous|moins de)\s+([a-z -]+)/g)) for (const v of nombresEcrits(m[1].split(' ').slice(0, 3).join(' '))) out.add('sous ' + v);
    return out; }
};
const LISTE = Object.keys(N);
// La valeur finale est-elle reproductible depuis l'appui par ce normaliseur ?
function reproduit(appui, valeur, normaliseur) {
  if (!LISTE.includes(normaliseur)) return { ok: false, motif: 'normaliseur_inconnu' };
  const canon = norm(String(valeur)).replace(',', '.');
  const vals = [...N[normaliseur](appui)].map(v => norm(v).replace(',', '.'));
  return vals.includes(canon) ? { ok: true } : { ok: false, motif: 'valeur_non_reproduite', valeurs_reproductibles: vals.slice(0, 8) };
}
module.exports = { reproduit, LISTE_NORMALISEURS: LISTE, normaliser: norm, VERSION_NORMALISEURS, _N: N };
