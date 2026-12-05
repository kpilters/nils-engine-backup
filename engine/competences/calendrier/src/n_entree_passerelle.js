// INT-D5 — Entrée de la Passerelle : { base, compte, fonction, args } construite par le module INT-D1, à clés fixes.
// compte : identité scellée par « Contrôle serveur ». args : filtres recoupés par « Appel calendrier1 », rien d'autre.
//@@MODULE_PASSERELLE@@
const CLES = ['action', 'limite', 'perimetre', 'texte', 'periode', 'du', 'au', 'sens', 'formes', 'mots', 'nb_trous', 'familles', 'reservees', 'ligue',
  'formules', 'categorie_max', 'golf_code', 'club_zone', 'lieu', 'rayon_km', 'decalage', 'par_golf', 'sans_position'];
const g = $('Contrôle serveur').first().json;
const p = ($json.corps_calendrier || {}).p;
const r = PASSERELLE.construireEntree(g.identite, { capacite: g.appel.capacite, parametres: p }, { cles_calendrier: CLES });
return [{ json: { pret: !!r.entree, entree: r.entree, refus: r.refus } }];
