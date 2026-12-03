// NILS — conducteur v0.4.2-r-cand (RECETTE, inactif) — « Requête OpenAI (@@ETAPE@@) » (ENG-09 lot R, voie R-I, K3-1 accordé). Prend le nom du nœud gelé v0.3.2-mem, renommé « Requête OpenAI (@@ETAPE@@) (mémoire) » (code, identifiant et paramètres identiques).
// S'intercale APRÈS le nœud « (mémoire) » : ajoute le bloc de règles de forme (BLOC_TOUR) comme DERNIÈRE partie des instructions, après D0-v1, la couche CORE et, s'il est présent, le bloc mémoire v2 (inchangés, vérifiés par leurs empreintes).
// Les nœuds en aval (« Garde budget », « Sortie », « Mémoire (delta et mesures) ») lisent ce nœud par son nom : ils voient la requête RÉELLEMENT envoyée (I-4).
// Sans extension v04, ou sans « redaction_v04 » (ou drapeaux en erreur) : entrée rendue SANS AUCUNE modification (même objet) : sortie identique à v0.4.2 (V-0).
// Drapeau allumé, dans cet ordre : empreinte du bloc, instructions entrantes et D0/CORE, configuration de recette, ajout, empreintes recalculées. Tout écart : exception (INTEGRITE ou CONFIG), AUCUN appel lancé.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length || D.d.redaction_v04 !== true) return items;
const r = __req('./redaction_v04.js').appliquerBloc(items[0].json, D.d.savoir_modele_v04 === true);
// HYB-S1, releve_v04 : paragraphe constant à la suite du bloc de tour et schéma strict de « releve » dans l'outil converti. Éteint : sortie du bloc de tour inchangée.
return [{ json: D.d.releve_v04 === true ? __req('./releve_v04.js').appliquerRequete(r) : r }];
