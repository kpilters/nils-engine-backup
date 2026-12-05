// Sortie normalisée : { ok, base, fonction, mode, resultat, erreur, message, duree_ms }
const c = $('Contrôler').first().json;
const brut = $input.first().json;
let r = brut.r !== undefined ? brut.r : brut;
if (typeof r === 'string') { try { r = JSON.parse(r); } catch (err) { r = { ok: false, erreur: 'reponse_illisible' }; } }
if (brut.error || brut.message && !brut.r) r = { ok: false, erreur: 'base_indisponible', message: String(brut.error || brut.message).slice(0, 300) };
// NILS (M10) : « r » nul, « null » en texte ou non objet : retour normalisé, jamais une exception.
if (r === null || typeof r !== 'object' || Array.isArray(r)) r = { ok: false, erreur: 'reponse_illisible' };
return [{ json: {
  ok: r.ok === true, base: c.base, fonction: c.fonction, mode: r.mode || null,
  resultat: r.ok === true ? r.resultat : null,
  erreur: r.ok === true ? null : (r.erreur || 'inconnue'), message: r.message || null,
  duree_ms: Date.now() - (c.t0 || Date.now())
} }];
