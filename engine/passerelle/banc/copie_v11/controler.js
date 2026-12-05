// Contrôle de l'entrée de la Passerelle (aucune donnée métier ici : la base décide de tout).
const e = $input.first().json;
// NILS (M10) : base, fonction et compte ne sont admis qu'en texte ; un tableau, un nombre ou un objet n'est jamais converti.
const texteSeul = v => typeof v === 'string' ? v : '';
const base = texteSeul(e.base).toLowerCase();
const fonction = texteSeul(e.fonction);
const identite = texteSeul(e.compte);
// NILS (M10) : arguments absents, nuls, vides ou illisibles : refus, jamais remplacés par {} (« {} » explicite reste admis).
let args = e.args;
if (typeof args === 'string') { try { args = JSON.parse(args); } catch (err) { args = null; } }
const erreur = (code) => [{ json: { erreur: code, base, fonction } }];
if (!['fanzone', 'eos'].includes(base)) return erreur('base_inconnue');
if (!/^[a-z][a-z0-9_]{2,39}$/.test(fonction)) return erreur('fonction_invalide');   // v1.1 (M9) : chiffres admis (tour1_tour2)
if (args === null || typeof args !== 'object' || Array.isArray(args)) return erreur('arguments_invalides');
// v1.1 : le vecteur « emb » de conseil_contenus (1 536 nombres, ~20 à 35 000 caractères) est contrôlé à part ;
// tous les autres arguments restent plafonnés à 8 000 caractères.
let emb = null;
if (base === 'eos' && fonction === 'conseil_contenus' && args.emb !== undefined && args.emb !== null) {
  const v = typeof args.emb === 'string' ? (() => { try { return JSON.parse(args.emb); } catch (err) { return null; } })() : args.emb;
  if (!Array.isArray(v) || v.length < 8 || v.length > 4096 || !v.every(x => typeof x === 'number' && Number.isFinite(x))) return erreur('emb_invalide');
  emb = v;
}
const reste = Object.assign({}, args); if (emb) delete reste.emb;   // emb n'échappe au plafond que pour conseil_contenus, et validé
if (JSON.stringify(reste).length > 8000) return erreur('arguments_trop_longs');
if (emb) args = Object.assign(reste, { emb: '[' + emb.join(',') + ']' });   // format texte accepté par ::vector
const texte = JSON.stringify(args);
if (base === 'fanzone' && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identite)) return erreur('compte_invalide');
if (base === 'eos' && !/^[A-Za-z0-9_.@:-]{1,80}$/.test(identite)) return erreur('membre_invalide');
return [{ json: { base, fonction, identite, args: texte, t0: Date.now() } }];
