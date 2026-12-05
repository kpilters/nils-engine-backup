// INT-D7 — Tarif lu par le nœud repris de l'appelant de démonstration. Tarif absent ou illisible : aucun appel, rien de réservé.
//@@MODULE_ETAT@@
const p = $('Paramètres pilote').first().json;
const t = $input.all().map(i => i.json).find(r => r && r.motif === 'gpt-6.2-sol');
const n = v => (v === null || v === undefined || v === '' ? NaN : Number(v));
if (!t || !(n(t.entree) > 0) || !(n(t.sortie) > 0) || !(n(t.cache_lecture) >= 0) || !(n(t.cache_ecriture) > 0)) {
  return [{ json: { pret: false, fin: { motif: 'tarif_absent', texte: ETAT.MESSAGES.non_traite } } }];
}
const tarif = { entree: n(t.entree), sortie: n(t.sortie), cache_lu: n(t.cache_lecture), cache_ecrit: n(t.cache_ecriture) };
// INT-COR : plancher CERTAIN de la réservation « pire cas » de la garde gelée avant une rédaction (appel prévu + reprise possible) :
// (2 x N x TIN + SORTIE x TIN + 2 x SORTIE x tarif de sortie) / 1e6, TIN = max(entrée, cache écrit), SORTIE = 4000 (imposé par la garde).
// N (taille estimée de la requête, > 0) et le coût de la lecture des filtres ne sont pas connus ici : plancher pris à N = 0, sans les filtres.
// Au plancher ou en dessous, aucune rédaction ne peut passer : refus avant toute réservation et tout appel payant. Au-dessus : NON garanti.
const SORTIE_GARDE = 4000;
const plancher = (SORTIE_GARDE * Math.max(tarif.entree, tarif.cache_ecrit) + 2 * SORTIE_GARDE * tarif.sortie) / 1e6;
if (!(p.reglages.plafond_tour_usd > plancher)) {
  return [{ json: { pret: false, fin: { motif: 'plafond_tour_sous_la_reservation', texte: ETAT.MESSAGES.non_traite } } }];
}
// INT-X1 (INT-D3) : tarif des appels de modèle indirects, indexé par l'identifiant exact du modèle. Absent ou illisible : rien n'est ajouté,
// et « Appels » refuse l'appel du Calendrier (tarif_indirect_absent) avant toute dépense. Aucun tarif n'est supposé.
// AV-GARDES O-B : le nom exact rendu par le fournisseur, s'il est déclaré, est tarifé par SA ligne ; aucune correspondance par préfixe, aucun tarif recopié.
const tarifs_indirects = {};
for (const nom of [p.reglages.modele_filtres, p.reglages.modele_filtres_rendu].filter(v => typeof v === 'string' && v !== '')) {
  const ti = $input.all().map(i => i.json).find(r => r && r.motif === nom);
  if (ti && n(ti.entree) > 0 && n(ti.sortie) > 0) tarifs_indirects[nom] = { entree: n(ti.entree), sortie: n(ti.sortie) };
}
return [{ json: { pret: true, tarif, tarifs_indirects, requete: ETAT.preparerLecture(p.contexte).requete } }];
