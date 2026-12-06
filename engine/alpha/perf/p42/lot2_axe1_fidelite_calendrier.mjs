// NILS ENGINE — Post-RUN_003 Lot 2 (Axe 1 : Fidélité métier dans Calendrier, sans modifier la Passerelle)
// Préparation hors ligne uniquement — aucune publication, aucun appel payant.
// Règles MOA :
// - Dans Calendrier (Paramètres calendrier1, Appel calendrier1, Sortie CC-2), sans modifier la Passerelle.
// - Distinguer explicitement « exécuté » (écho Passerelle : périmètre, lieu résolu, fenêtre bloc) et
//   « transmis » (période, familles, formes, formules) ; ne JAMAIS présenter un filtre transmis comme exécuté.
// - Contraintes non supportées : liste fermée de libellés.
// - Recherche fédérale vide : « aucune » n'est légitime QUE si brut.statut === 'aucune' ET _raccord.ok === true ;
//   un échec reste un échec (bloc_non_lu / indisponible).

export const CONTRAINTES_NON_SUPPORTEES_ENUM = Object.freeze([
  'tarif',
  'places_disponibles',
  'taille_equipe',
  'jour_semaine',
  'duree_en_jours',
  'niveau_index',
  'horaire',
  'dotation'
]);

export function patchParametresCalendrierAxe1(jsCode) {
  const instrAnchor = "Si son message complète sa demande précédente";
  if (!jsCode.includes(instrAnchor)) throw new Error('Anchor instructions introuvable dans Paramètres calendrier1');
  const instrAdd =
    "Si le message exprime une contrainte que cet outil ne peut pas filtrer (tarif/green-fee, places disponibles/restantes, taille d'équipe ex. à deux/en duo, jour de la semaine/uniquement le week-end, durée en jours, index/niveau, horaire matin/après-midi, dotation), renseigne-la dans contraintes_non_supportees avec la liste fermée autorisée.\n" +
    instrAnchor;

  const propsAnchor = "rayon_km: { type: 'integer', minimum: 1, maximum: 200 },";
  if (!jsCode.includes(propsAnchor)) throw new Error('Anchor props introuvable dans Paramètres calendrier1');
  const propsAdd = [
    propsAnchor,
    "  contraintes_non_supportees: { type: 'array', items: { type: 'string', enum: ['tarif', 'places_disponibles', 'taille_equipe', 'jour_semaine', 'duree_en_jours', 'niveau_index', 'horaire', 'dotation'] } },"
  ].join('\n');

  return jsCode.replace(instrAnchor, instrAdd).replace(propsAnchor, propsAdd);
}

export function patchAppelCalendrierAxe1(jsCode) {
  const anchor = "filtres_calendrier: p, intention,";
  if (!jsCode.includes(anchor)) throw new Error('Anchor sortie introuvable dans Appel calendrier1');
  const replacement = [
    "filtres_calendrier: p, intention,",
    "  contraintes_non_supportees: Array.isArray(x.contraintes_non_supportees) ? [...new Set(x.contraintes_non_supportees.filter(c => ['tarif','places_disponibles','taille_equipe','jour_semaine','duree_en_jours','niveau_index','horaire','dotation'].includes(c)))] : [],"
  ].join('\n');
  return jsCode.replace(anchor, replacement);
}

export function patchSortieCC2Axe1(jsCode) {
  // 1. Légitimer brut.statut === 'aucune' uniquement si la réponse Passerelle est valide (racc.ok === true)
  const rlAnchor = "const rechercheLue = blocs.length > 0 && blocsNonLus === 0;";
  if (!jsCode.includes(rlAnchor)) throw new Error('Anchor rechercheLue introuvable dans Sortie (CC-2)');
  const rlRepl = [
    "// Post-RUN_003 Lot 2 (Axe 1) : « aucune » n'est légitime que si brut.statut === 'aucune' ET réponse Passerelle valide (racc.ok === true)",
    "const aucuneValide = !enPanne && !!racc && racc.ok === true && !!brut && brut.statut === 'aucune';",
    "const rechercheLue = (blocs.length > 0 && blocsNonLus === 0) || aucuneValide;"
  ].join('\n');

  // 2. Remplacer le bloc Lot A criteresAppliques + affichage gabarit par la version distinguant exécuté vs transmis + liste fermée
  const lotAStart = "// Lot A (Fidélité Calendrier) : construire méta-résumé K3-safe des filtres réellement appliqués et l'afficher dans le gabarit";
  const lotAEnd = "const issu = sansCompte({";
  const iStart = jsCode.indexOf(lotAStart);
  const iEnd = jsCode.indexOf(lotAEnd);
  if (iStart === -1 || iEnd === -1 || iEnd <= iStart) {
    throw new Error('Bloc Lot A introuvable dans Sortie (CC-2)');
  }

  const newBlock = [
    "// Post-RUN_003 Lot 2 (Axe 1) : fidélité métier (exécuté vs transmis + liste fermée contraintes non supportées)",
    "const filtresEff = (appel && appel.filtres_calendrier && typeof appel.filtres_calendrier === 'object') ? appel.filtres_calendrier : {};",
    "const msgNormCal = String((x && x.message) || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();",
    "const ENUM_NON_SUP = ['tarif', 'places_disponibles', 'taille_equipe', 'jour_semaine', 'duree_en_jours', 'niveau_index', 'horaire', 'dotation'];",
    "const LIBELLES_NON_SUP = {",
    "  tarif: 'tarif / green-fee',",
    "  places_disponibles: 'places disponibles',",
    "  taille_equipe: 'taille d\\'équipe',",
    "  jour_semaine: 'jour de la semaine / week-end',",
    "  duree_en_jours: 'durée en jours',",
    "  niveau_index: 'niveau / index',",
    "  horaire: 'horaire',",
    "  dotation: 'dotation'",
    "};",
    "const nonSupSet = new Set(Array.isArray(appel && appel.contraintes_non_supportees) ? appel.contraintes_non_supportees.filter(c => ENUM_NON_SUP.includes(c)) : []);",
    "const msgSansGP = msgNormCal.replace(/\\bgrands?\\s+prix\\b/g, ' ');",
    "if (/\\b(\\d+|deux|trois|quatre|cinq)\\s*jours?\\b/.test(msgNormCal)) nonSupSet.add('duree_en_jours');",
    "if (/(?:\\b(?:green[- ]?fee|tarif|prix|budget|droit\\s+de\\s+jeu)\\b|\\b(?:moins de|inferieur a)\\s+\\d+\\s*(?:€|euros?\\b)|\\b\\d+\\s*(?:€|euros?\\b))/.test(msgSansGP)) nonSupSet.add('tarif');",
    "if (/\\b(places?\\s+(?:disponibles?|restantes?|libres?)|reste(?:nt)?\\s+(?:encore\\s+)?des\\s+places?|pas\\s+complet)\\b/.test(msgNormCal)) nonSupSet.add('places_disponibles');",
    "if (/\\b(a\\s+(?:deux|2|trois|3|quatre|4)|en\\s+duo|par\\s+equipe\\s+de\\s+(?:deux|2|trois|3|quatre|4))\\b/.test(msgNormCal)) nonSupSet.add('taille_equipe');",
    "if (/\\b(?:uniquement|seulement|juste|plutot)\\s+(?:le|les|en)?\\s*(?:week[- ]?ends?|samedis?|dimanches?|lundis?|mardis?|mercredis?|jeudis?|vendredis?|en\\s+semaine)\\b/.test(msgNormCal)) nonSupSet.add('jour_semaine');",
    "const filtresNonAppliques = [...nonSupSet];",
    "const fenetreExec = (blocs.find(b => b && b.fenetre && b.fenetre.du && b.fenetre.au) || {}).fenetre || null;",
    "const perimExec = (!enPanne && brut && typeof brut.perimetre === 'string') ? brut.perimetre : null;",
    "const lieuExec = (!enPanne && brut && estObjet(brut.lieu) && brut.lieu.statut === 'ok') ? String(brut.lieu.libelle || brut.lieu.ligue_libelle || '').trim() || null : null;",
    "const perimEff = String(perimExec || filtresEff.perimetre || (donnees && donnees.perimetre) || 'tous');",
    "const aLieu = !!(lieuExec || filtresEff.lieu || filtresEff.ligue || filtresEff.departement || filtresEff.region);",
    "const chemins = blocs.map(b => b.chemin).filter(Boolean);",
    "const porteeEff = aLieu ? 'zone_geographique' : (chemins.length === 1 && chemins[0] === 'club' ? 'club_par_defaut' : (chemins.includes('federal') ? 'federal' : 'tous'));",
    "const executes = enPanne ? null : {",
    "  perimetre: perimExec,",
    "  lieu: lieuExec,",
    "  fenetre: fenetreExec,",
    "  portee: porteeEff",
    "};",
    "const transmis = enPanne ? null : {",
    "  periode: typeof filtresEff.periode === 'string' && filtresEff.periode ? filtresEff.periode : (filtresEff.du && filtresEff.au ? (filtresEff.du + ' au ' + filtresEff.au) : null),",
    "  familles: Array.isArray(filtresEff.familles) && filtresEff.familles.length ? filtresEff.familles : null,",
    "  formes: Array.isArray(filtresEff.formes) && filtresEff.formes.length ? filtresEff.formes : null,",
    "  formules: Array.isArray(filtresEff.formules) && filtresEff.formules.length ? filtresEff.formules : null",
    "};",
    "const criteresAppliques = enPanne ? null : {",
    "  perimetre: perimEff,",
    "  fenetre: fenetreExec,",
    "  portee: porteeEff,",
    "  nb_resultats: total,",
    "  executes,",
    "  transmis,",
    "  filtres_non_appliques: filtresNonAppliques",
    "};",
    "let texteGabaritEff = !enPanne && rep.reponse ? String(rep.reponse) : null;",
    "if (texteGabaritEff && criteresAppliques) {",
    "  const porteeTxt = criteresAppliques.portee === 'club_par_defaut' ? 'club par défaut' : (criteresAppliques.portee === 'zone_geographique' ? 'zone géographique' : criteresAppliques.portee);",
    "  const partsExec = [];",
    "  if (executes.perimetre) partsExec.push('périmètre ' + executes.perimetre);",
    "  if (executes.lieu) partsExec.push('lieu : ' + executes.lieu);",
    "  if (executes.fenetre) partsExec.push('période ' + executes.fenetre.du + ' au ' + executes.fenetre.au);",
    "  partsExec.push('portée : ' + porteeTxt);",
    "  const partsTrans = [];",
    "  if (!executes.fenetre && transmis.periode) partsTrans.push('période ' + transmis.periode);",
    "  if (transmis.familles) partsTrans.push('type : ' + transmis.familles.join(', '));",
    "  if (transmis.formes) partsTrans.push('forme : ' + transmis.formes.join(', '));",
    "  if (transmis.formules) partsTrans.push('formule : ' + transmis.formules.join(', '));",
    "  let ligneTransp = '\\n\\n[Filtres exécutés : ' + partsExec.join(' · ') + ']';",
    "  if (partsTrans.length) ligneTransp += '\\n[Filtres transmis : ' + partsTrans.join(' · ') + ']';",
    "  if (filtresNonAppliques.length) ligneTransp += '\\n[Non filtré par le calendrier : ' + filtresNonAppliques.map(f => LIBELLES_NON_SUP[f] || f).join(', ') + ']';",
    "  texteGabaritEff = texteGabaritEff.trimEnd() + ligneTransp;",
    "}",
    ""
  ].join('\n');

  return jsCode
    .replace(rlAnchor, rlRepl)
    .replace(jsCode.slice(iStart, iEnd), newBlock);
}
