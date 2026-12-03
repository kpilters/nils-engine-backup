// NILS — conducteur v0.4.2-r-cand (RECETTE, inactif) — « v0.4 Effort (banc) (@@ETAPE@@) » (ENG-09 lot B, voie G1, K3-6). S'intercale APRÈS « Garde budget (@@ETAPE@@) » (gelé) et AVANT l'appel HTTP, qui envoie « $json.requete_openai ».
// Sans extension v04, drapeaux en erreur, « effort_bas_banc » éteint ou chaîne hors banc : entrée rendue SANS AUCUNE modification (même objet).
// Drapeau allumé au banc : requête exactement conforme à celle de la garde, sinon exception CONFIG (AUCUN appel lancé) ; seul « reasoning.effort » passe à « low ».
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length || D.d.effort_bas_banc !== true || !(Array.isArray(a.chaine) && a.chaine[0] === 'banc')) return items;
return [{ json: __req('./effort_v04.js').appliquerEffort(items[0].json) }];
