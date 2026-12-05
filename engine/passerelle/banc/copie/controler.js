// Contrôle de l'entrée de la Passerelle (aucune donnée métier ici : la base décide de tout).
const e = $input.first().json;
const base = String(e.base || '').toLowerCase();
const fonction = String(e.fonction || '');
const identite = String(e.compte || '');
let args = e.args;
if (typeof args === 'string') { try { args = JSON.parse(args || '{}'); } catch (err) { args = null; } }
if (args === undefined || args === null) args = {};
const erreur = (code) => [{ json: { erreur: code, base, fonction } }];
if (!['fanzone', 'eos'].includes(base)) return erreur('base_inconnue');
if (!/^[a-z_]{3,40}$/.test(fonction)) return erreur('fonction_invalide');
if (typeof args !== 'object' || Array.isArray(args)) return erreur('arguments_invalides');
const texte = JSON.stringify(args);
if (texte.length > 8000) return erreur('arguments_trop_longs');
if (base === 'fanzone' && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identite)) return erreur('compte_invalide');
if (base === 'eos' && !/^[A-Za-z0-9_.@:-]{1,80}$/.test(identite)) return erreur('membre_invalide');
return [{ json: { base, fonction, identite, args: texte, t0: Date.now() } }];
