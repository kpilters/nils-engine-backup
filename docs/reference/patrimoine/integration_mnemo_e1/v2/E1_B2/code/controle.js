// Controle registre : cumul lu dans le registre du banc (jamais dans l'entree). Un lot ne se rejoue pas ; un lot exige que les precedents soient termines sans arret.
const c = $('Garde banc E1').first().json;
const rows = $input.all().map(i => i.json).filter(r => r && r.evenement);
const refus = m => { throw new Error('REGISTRE_REFUSE: ' + m + ' ; aucun appel effectue'); };
const lot = c.lot;
if (rows.some(r => Number(r.lot) === lot)) refus('lot ' + lot + ' deja demarre ou joue : aucun rejeu sans decision de Kris');
let dep = 0;
for (let k = 1; k < lot; k++) {
  const dem = rows.filter(r => Number(r.lot) === k && r.evenement === 'demarre');
  const fin = rows.filter(r => Number(r.lot) === k && r.evenement === 'termine');
  if (dem.length !== 1 || fin.length !== 1) refus('le lot ' + k + ' doit etre demarre puis termine au registre');
  if (fin[0].arret) refus('le lot ' + k + ' s est termine avec arret "' + fin[0].arret + '" : decision de Kris requise');
  const cout = Number(fin[0].cout_usd);
  if (!(cout >= 0 && cout < 1.5)) refus('cout du lot ' + k + ' invalide au registre');
  dep += cout;
}
if (dep >= 1.5) refus('plafond de premiere passe deja atteint');
return [{ json: { ...c, depense_passe_usd: dep, horodatage: new Date().toISOString() } }];
