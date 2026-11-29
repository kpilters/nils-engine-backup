// NILS banc E1 v0.4 (B4)
const c = $('Garde banc E1').first().json;
const rows = $input.all().map(i => i.json).filter(r => r && r.evenement);
const refus = m => { throw new Error('REGISTRE_REFUSE: ' + m + ' ; aucun appel effectue'); };
const lot = c.lot;
const rejeu = c.rejeu_de || null;
const ev = (k, e) => rows.filter(r => Number(r.lot) === k && r.evenement === e);
if (rejeu && rows.some(r => r.go_ref === c.go_ref)) refus('go_ref de rejeu deja utilise au registre : une reference distincte est obligatoire');
if (!rejeu && rows.some(r => Number(r.lot) === lot)) refus('lot ' + lot + ' deja demarre ou joue : aucun rejeu sans decision de Kris');
let dep = 0;
for (let k = 1; k < lot; k++) {
  const dem = ev(k, 'demarre'), fin = ev(k, 'termine'), rdem = ev(k, 'rejeu_demarre'), rfin = ev(k, 'rejeu_termine');
  if (dem.length !== 1 || fin.length !== 1) refus('le lot ' + k + ' doit etre demarre puis termine au registre');
  if (rdem.length > 1 || rfin.length > 1 || rdem.length !== rfin.length) refus('le lot ' + k + ' a un rejeu non termine ou multiple : decision de Kris requise');
  const arretEff = rfin.length ? rfin[0].arret : fin[0].arret;
  if (arretEff) refus('le lot ' + k + ' s est termine avec arret "' + arretEff + '" : decision de Kris requise');
  const cout = Number(fin[0].cout_usd) + (rfin.length ? Number(rfin[0].cout_usd) : 0);
  if (!(cout >= 0 && cout < 1.5)) refus('cout du lot ' + k + ' invalide au registre');
  dep += cout;
}
if (rejeu) {
  const dem = ev(lot, 'demarre'), fin = ev(lot, 'termine');
  if (dem.length !== 1 || fin.length !== 1) refus('rejeu impossible : le lot ' + lot + ' doit etre demarre puis termine exactement une fois');
  if (dem[0].go_ref !== rejeu || fin[0].go_ref !== rejeu) refus('rejeu_de ne correspond pas au go_ref du lot d origine au registre');
  if (rows.some(r => Number(r.lot) === lot && (r.evenement === 'rejeu_demarre' || r.evenement === 'rejeu_termine'))) refus('le lot ' + lot + ' a deja eu un rejeu : un seul rejeu, sur decision de Kris');
  if (rows.some(r => Number(r.lot) > lot)) refus('rejeu impossible : un lot posterieur est deja enregistre');
  const coutInit = Number(fin[0].cout_usd);
  if (!(coutInit >= 0 && coutInit < 1.5)) refus('cout du lot d origine invalide au registre');
  dep += coutInit;
}
if (dep >= 1.5) refus('plafond de premiere passe deja atteint');
return [{ json: { ...c, depense_passe_usd: dep, evenement_demarrage: rejeu ? 'rejeu_demarre' : 'demarre', evenement_fin: rejeu ? 'rejeu_termine' : 'termine', horodatage: new Date().toISOString() } }];
