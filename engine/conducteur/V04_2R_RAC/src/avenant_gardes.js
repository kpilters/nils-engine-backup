// AV-GARDES (D-466, preparation/SOURCES/AV-GARDES.md §1 et §2) : avenant aux deux gardes de budget gelées du conducteur.
// Un appel de modèle fait par une compétence est compté à son tarif déclaré et ses jetons mesurés ; sinon arrêt, au message gelé.
// Module PUR : transforme le code d'une garde à l'assemblage. L'export gelé n'est pas modifié et rien n'en est recopié ici hors la
// condition de la branche (citée par l'avenant) : l'instruction d'arrêt d'origine est REPRISE telle quelle depuis le code reçu.
'use strict';
const NOEUDS = Object.freeze(['Garde budget (rédaction)', 'Garde budget (reprise)']);
const CONDITION = '    } else if (Number(r.appels_llm || 0) > 0 || (r.modele && !emb)) {\n';
const FERMETURE = '\n    }\n  });\n});\n';
const ARRET = /^ +stop\('appel de modèle indirect non tarifé \(' [^\n]*\);$/;

// corps de remplacement ; « @@ARRET@@ » reçoit l'instruction d'arrêt d'origine
const CORPS = [
  "      // AV-GARDES (D-466) : appel de modèle d'une compétence compté au tarif déclaré (garde_budget.tarifs_indirects, clé exacte) et aux jetons mesurés ; toute condition non remplie : arrêt inchangé.",
  "      var avT = g.tarifs_indirects, avJ = r.jetons;",
  "      var avPos = function (v) { return typeof v === 'number' && isFinite(v) && v > 0; };",
  "      var avSans = function (v) { return v === undefined || v === null || v === 0; };",
  "      var avP = avT && typeof avT === 'object' && !Array.isArray(avT) && typeof r.modele === 'string' && r.modele !== '' && Object.prototype.hasOwnProperty.call(avT, r.modele) ? avT[r.modele] : null;",
  "      if (r.appels_llm === 1 && r.modele_source === 'competence' && avP && typeof avP === 'object' && avPos(avP.entree) && avPos(avP.sortie)",
  "        && r.jetons_mesures === true && avJ && typeof avJ === 'object' && avPos(avJ.entree) && avPos(avJ.sortie) && avSans(avJ.cache_lecture) && avSans(avJ.cache_ecriture)) {",
  "        indirect += (avJ.entree * avP.entree + avJ.sortie * avP.sortie) / 1e6;",
  "      } else {",
  "        @@ARRET@@",
  "      }",
].join('\n');

// code d'une garde gelée -> { code, ancien, neuf }. Ancre absente, répétée ou corps inattendu : exception, rien n'est transformé.
function appliquer(code) {
  const parts = typeof code === 'string' ? code.split(CONDITION) : [];
  if (parts.length !== 2) throw new Error('avenant gardes : ancre absente ou présente plus d\'une fois');
  const i = parts[1].indexOf(FERMETURE);
  const ancien = i < 0 ? null : parts[1].slice(0, i);
  if (ancien === null || !ARRET.test(ancien)) throw new Error('avenant gardes : corps de branche inattendu');
  const neuf = CORPS.replace('@@ARRET@@', () => ancien.trim());
  return { code: parts[0] + CONDITION + neuf + parts[1].slice(i), ancien, neuf };
}

module.exports = { NOEUDS, CONDITION, appliquer };
