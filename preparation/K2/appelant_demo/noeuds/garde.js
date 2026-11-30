// NILS DEMO — Garde du lancement (appelant de démonstration du candidat v0.4.1, dérivé de V-0). Aucun appel sans GO distinct de Kris.
const c = $input.first().json || {};
const refus = m => { throw new Error('DEMO_REFUSE : ' + m + ' ; aucun appel effectue'); };
const OK = ['go_ref', 'mode', 'plafond_usd', 'profil', 'selection_v04_confirme', 'conducteur_id', 'table_registre_id', 'table_rapports_id'];
for (const k of Object.keys(c)) if (!OK.includes(k)) refus('champ non admis : ' + String(k).slice(0, 30));
if (!/^GO_DEMO_[A-Za-z0-9_-]{3,}$/.test(String(c.go_ref || ''))) refus('go_ref GO_DEMO_<reference> obligatoire (GO distinct de Kris)');
if (c.mode !== 'reel') refus('mode reel obligatoire');
if (typeof c.plafond_usd !== 'number' || !(c.plafond_usd > 0) || c.plafond_usd > 3) refus('plafond_usd attendu dans ]0 ; 3]');
if (!['eteint', 'demo', 'demo_selection'].includes(c.profil)) refus('profil attendu : eteint, demo ou demo_selection');
if (typeof c.selection_v04_confirme !== 'boolean') refus('selection_v04_confirme : booleen attendu');
if (c.profil === 'demo_selection' && c.selection_v04_confirme !== true) refus('profil demo_selection : selection_v04_confirme: true exige (candidat ENG-06 livre et importe)');
if (c.profil !== 'demo_selection' && c.selection_v04_confirme === true) refus('selection_v04_confirme: true seulement avec le profil demo_selection');
const ID = /^[A-Za-z0-9]{10,40}$/;
for (const k of ['conducteur_id', 'table_registre_id', 'table_rapports_id']) if (!ID.test(String(c[k] || ''))) refus(k + ' : identifiant n8n attendu (valeur a remplacer)');
if (c.conducteur_id === 'crSYXfMwpLb9zhEN') refus('conducteur_id : le conducteur gele ne se vise pas depuis la demonstration');
const P2A_TABLES = ['7WP50lh2hvfuxOkn', 's1ba4ai3F5zZY1Fc'];
if (P2A_TABLES.includes(c.table_registre_id) || P2A_TABLES.includes(c.table_rapports_id)) refus('tables de P2-a interdites : registre et rapports de la demonstration distincts');
if (c.table_registre_id === c.table_rapports_id) refus('registre et rapports : deux tables distinctes attendues');
return [{ json: { go_ref: c.go_ref, plafond_usd: c.plafond_usd, profil: c.profil, conducteur: c.conducteur_id, registre: c.table_registre_id, rapports: c.table_rapports_id } }];
