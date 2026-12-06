// Lot Saisons (P4.3) — Calendrier -> Appel calendrier1 uniquement (rollback noté : 6f69aaf1)
// Mois pleins : printemps 01/03-31/05, été 01/06-31/08, automne 01/09-30/11, hiver 01/12-fin février (28/29).
// Règles : prochaine occurrence / saison en cours (d'aujourd'hui à la fin) / année explicite / "dernier/passé" ignoré /
// participe "été" seul ignoré / retrait du morceau de saison collé au lieu (S1B-003).

function replaceExact(src, target, repl, label) {
  if (!src.includes(target)) {
    throw new Error(`[lot_saisons_p43] Cible introuvable dans ${label}: ${target.slice(0, 120)}`);
  }
  return src.replace(target, () => repl);
}

export function patchCalendrierSaisons(wf) {
  const out = structuredClone(wf);
  const appel = out.nodes.find(n => n.name === 'Appel calendrier1');
  if (!appel) throw new Error('Nœud "Appel calendrier1" introuvable');

  const target = `const intention = ['lister', 'inscription', 'departs', 'resultats'].includes(x.intention) ? x.intention : 'lister';
const p = { action: 'rechercher', limite: 10 };   // INT-D5 : le membre est imposé par la porte, jamais posé ici   // v1.9.83 : 10 par page (la réponse en montre 5 sur la vue d'entrée)
for (const [k, v] of Object.entries(filtres)) if (v !== null && !(Array.isArray(v) && !v.length)) p[k] = v;
if (zoneClub) p.club_zone = 'region';   // v1.9.29
if (lieu) { p.lieu = lieu; if (rayon) p.rayon_km = rayon; }
if (decalage) p.decalage = decalage;
if (parGolf) p.par_golf = true;
if (sansPosition) p.sans_position = true;
if (posOk) { p.position_recue = true; if (rayon) p.rayon_km = rayon; }   // v1.9.33 ; ligue '' : la base ne prend pas celle du club, le lieu décide
return [{ json: {
  corps_calendrier: { p },   // INT-D5 : ni identité, ni fiche, ni position
  filtres_calendrier: p, intention,
  contraintes_non_supportees: Array.isArray(x.contraintes_non_supportees) ? [...new Set(x.contraintes_non_supportees.filter(c => ['tarif','places_disponibles','taille_equipe','jour_semaine','duree_en_jours','niveau_index','horaire','dotation','autre_contrainte'].includes(c)))] : [],`;

  const repl = `// Lot Saisons (P4.3) : résolution déterministe en mois pleins + nettoyage du morceau de saison collé au lieu (S1B-003)
let saisonResolue = false;
const msgSansCtx = msg.split('\\n(contexte')[0];
const mSaison = msgSansCtx.match(/\\b(?:ce|cet|en|au|l'|l\\s)\\s*(printemps|ete|automne|hiver)(?:\\s+(20\\d{2}|dernier|derniere|passe|passee|prochain|prochaine))?\\b|\\b(printemps|ete|automne|hiver)\\s+(20\\d{2}|dernier|derniere|passe|passee|prochain|prochaine)\\b/);
if (mSaison) {
  const sNom = mSaison[1] || mSaison[3];
  const sQual = mSaison[2] || mSaison[4] || '';
  const estPasse = /^(?:dernier|derniere|passe|passee)$/.test(sQual);
  const dejaPeriode = (filtres.du && filtres.au) || (filtres.periode && filtres.periode !== '30_jours');
  if (!estPasse && !dejaPeriode) {
    const refParis = (() => {
      if (DATE.test(String(req.date_ref || ''))) return String(req.date_ref);
      const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    })();
    const [ry, rm] = refParis.split('-').map(Number);
    const finFev = y => String(new Date(Date.UTC(y, 2, 0)).getUTCDate()).padStart(2, '0');
    const bornes = (s, y) => {
      if (s === 'printemps') return { du: y + '-03-01', au: y + '-05-31' };
      if (s === 'ete') return { du: y + '-06-01', au: y + '-08-31' };
      if (s === 'automne') return { du: y + '-09-01', au: y + '-11-30' };
      return { du: y + '-12-01', au: (y + 1) + '-02-' + finFev(y + 1) };
    };
    let fen = null;
    if (/^20\\d{2}$/.test(sQual)) {
      const yr = Number(sQual);
      if (sNom === 'hiver') {
        const hPrev = bornes('hiver', yr - 1);
        fen = (refParis <= hPrev.au && refParis >= (yr - 1) + '-12-01') ? hPrev : bornes('hiver', yr);
      } else {
        fen = bornes(sNom, yr);
      }
      if (fen.du <= refParis && refParis <= fen.au) fen = { du: refParis, au: fen.au };
    } else if (/^prochain/.test(sQual)) {
      let y0 = (sNom === 'hiver' && rm <= 2) ? ry - 1 : ry;
      fen = bornes(sNom, y0);
      if (fen.du <= refParis) fen = bornes(sNom, y0 + 1);
    } else {
      let y0 = (sNom === 'hiver' && rm <= 2) ? ry - 1 : ry;
      fen = bornes(sNom, y0);
      if (refParis > fen.au) fen = bornes(sNom, y0 + 1);
      else if (refParis >= fen.du && refParis <= fen.au) fen = { du: refParis, au: fen.au };
    }
    if (fen && fen.du && fen.au) {
      filtres.du = fen.du;
      filtres.au = fen.au;
      filtres.periode = null;
      saisonResolue = true;
    }
  }
}
if (lieu) {
  const lieuPropre = lieu.replace(/\\s+(?:(?:ce|cet|en|au|l'|l\\s)\\s*(?:printemps|[eé]t[eé]|automne|hiver)|(?:printemps|[eé]t[eé]|automne|hiver)\\s+(?:20\\d{2}|prochain[e]?|derni[eè]r[e]?|pass[eé][e]?))(?:\\s+(?:20\\d{2}|prochain[e]?|derni[eè]r[e]?|pass[eé][e]?))?(?=$|[\\s.,;?!])/gi, '').trim();
  lieu = lieuPropre || null;
}
const intention = ['lister', 'inscription', 'departs', 'resultats'].includes(x.intention) ? x.intention : 'lister';
const p = { action: 'rechercher', limite: 10 };   // INT-D5 : le membre est imposé par la porte, jamais posé ici   // v1.9.83 : 10 par page (la réponse en montre 5 sur la vue d'entrée)
for (const [k, v] of Object.entries(filtres)) if (v !== null && !(Array.isArray(v) && !v.length)) p[k] = v;
if (zoneClub) p.club_zone = 'region';   // v1.9.29
if (lieu) { p.lieu = lieu; if (rayon) p.rayon_km = rayon; }
if (decalage) p.decalage = decalage;
if (parGolf) p.par_golf = true;
if (sansPosition) p.sans_position = true;
if (posOk) { p.position_recue = true; if (rayon) p.rayon_km = rayon; }   // v1.9.33 ; ligue '' : la base ne prend pas celle du club, le lieu décide
const cnsBrut = Array.isArray(x.contraintes_non_supportees) ? [...new Set(x.contraintes_non_supportees.filter(c => ['tarif','places_disponibles','taille_equipe','jour_semaine','duree_en_jours','niveau_index','horaire','dotation','autre_contrainte'].includes(c)))] : [];
const cnsEff = saisonResolue ? cnsBrut.filter(c => c !== 'autre_contrainte') : cnsBrut;
return [{ json: {
  corps_calendrier: { p },   // INT-D5 : ni identité, ni fiche, ni position
  filtres_calendrier: p, intention,
  contraintes_non_supportees: cnsEff,`;

  appel.parameters.jsCode = replaceExact(appel.parameters.jsCode, target, repl, 'Appel calendrier1');
  return out;
}
