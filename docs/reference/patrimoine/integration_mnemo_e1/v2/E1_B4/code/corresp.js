// NILS banc E1 v0.4 (B4) : correspondance conversation/scenario, table privee separee
const ctrl = $('Controle registre').first().json;
const corr = $('Rapport').all().map(i => i.json).find(x => x && x.type === 'correspondance_NE_PAS_PARTAGER');
if (!corr || !Array.isArray(corr.correspondance)) throw new Error('SAUVEGARDE_REFUSEE: correspondance absente ; rien n a ete ecrit');
return [{ json: { lot: ctrl.lot, go_ref: ctrl.go_ref, contenu: JSON.stringify(corr), horodatage: new Date().toISOString() } }];
