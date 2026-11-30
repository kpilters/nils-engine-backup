// NILS — conducteur v0.4.0-cand — « Préparer la rédaction » (nœud v0.4 portant le nom d'origine ; le nœud gelé est renommé « Préparer la rédaction (carnet) », code identique).
// Les nœuds en aval (Requête OpenAI, Adapter, Préparer, Valider, Sortie, Mémoire…) lisent ce nœud par son nom : sans drapeau, ils lisent donc exactement la sortie gelée.
// Drapeau propositions_memoire éteint (ou extension v04 absente) : sortie = entrée, octet pour octet.
// Allumé : ajoute au schéma de « repondre » la propriété facultative propositions_memoire et la section de consigne (diff : DIFF_CONSIGNE_REDACTION_v0_4.md).
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || !D.d.propositions_memoire) return items;
return [{ json: __req('./schema_propositions.js').etendre(items[0].json) }];
