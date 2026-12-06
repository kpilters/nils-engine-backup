// NILS ENGINE — P4.3 Sprint 1 bis (4 corrections minimales génériques)
// Préparation hors ligne uniquement — 0 publication, 0 appel payant, JEV et GUARDIAN gelés.
// 1. Validateur numérique (P43-021, P43-081) :
//    - Valider / Valider la reprise : règle générique simple autorisant les références réglementaires (« règle(s) 4.1 »).
//    - v0.4 Validation et restitution : ne pas écraser une réponse déjà validée par Valider quand aucune carte personnelle n'a été lue.
// 2. Hiérarchie sémantique RAC (P43-051) :
//    - Réutiliser le seuil existant besoin_calendrier < 0.30 dès que theme !== 'competitions' (sans exiger themeConf >= 0.75).
// 3. Fidélité gabarits Calendrier (P43-003, 005, 010, 015, 016, 017) :
//    - Exposer tous les filtres transmis (nb_trous, mots, reservees, categorie_max, rayon_km, texte).
//    - Ajouter une catégorie générique 'autre_contrainte' dans contraintes_non_supportees pour éviter tout abandon silencieux.
//    - Harmoniser « Rien de publié à ce jour pour cette période » sur recherche fédérale vide (P43-016).
// 4. OUBLI-1 (P43-086 à 088) :
//    - Garde oubli delta : si oubli confirmé sans liste explicite de clés, purger toutes les clés de session.preferences et session.faits (hors fiche_active).
//    - Garde calendrier parasite : filtrer aussi session.preferences/faits/conseils/questions avec tour_id <= tour_coupure (défense en profondeur).

export function patchValiderSprint1Bis(jsCode) {
  const anchor = "const inventesGrands = inventes.filter(s => (s.replace(/\\D/g, '').length >= 2 || /[.,]/.test(s)) && !estVolumeEntrainementConseil(s));";
  if (!jsCode.includes(anchor)) throw new Error('Anchor inventesGrands introuvable dans Valider');
  const repl = [
    "// Sprint 1 bis (1) : règle générique simple — autoriser une référence réglementaire explicite (« règle(s) 4.1 », « règle 13.1 ») sans taxonomie codée",
    "const estReferenceRegle = s => {",
    "  const esc = s.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');",
    "  const reOcc = new RegExp('(?<![\\\\d.,])' + esc + '(?![\\\\d]|[.,]\\\\d)', 'g');",
    "  const txt = String(avantConversion || '');",
    "  let m, trouve = false;",
    "  while ((m = reOcc.exec(txt)) !== null) {",
    "    trouve = true;",
    "    const avant = txt.slice(Math.max(0, m.index - 24), m.index);",
    "    if (!/\\br[eè]gles?\\s*(?:n[°o]?\\s*)?$/i.test(avant)) return false;",
    "  }",
    "  return trouve;",
    "};",
    "const inventesGrands = inventes.filter(s => (s.replace(/\\D/g, '').length >= 2 || /[.,]/.test(s)) && !estVolumeEntrainementConseil(s) && !estReferenceRegle(s));"
  ].join('\n');
  return jsCode.replace(anchor, () => repl);
}

export function patchV04ValidationSprint1Bis(jsCode) {
  const anchor = [
    "    // T2 : textes d'abord, puis le reste de la rédaction",
    "    const reste = retirerRecopies(reponse, g.textes);",
    "    if (!tousAutorises(reste, nombresAutorises(message, autres)))",
    "      return rendre({ delta: delta() }, reponseCode(g.texte + '\\n\\n' + PHRASE_NOMBRE, g.choix, g.valide), 'raccord:nombre_non_autorise', meriteDit);"
  ].join('\n');
  if (!jsCode.includes(anchor)) throw new Error('Anchor T2 tousAutorises introuvable dans v0.4 Validation et restitution');
  const repl = [
    "    // T2 : textes d'abord, puis le reste de la rédaction",
    "    // Sprint 1 bis (1, P43-021) : le blocage strict tousAutorises protège les cartes/stats personnelles ; sans carte lue, Valider a déjà contrôlé les chiffres du conseil.",
    "    const reste = retirerRecopies(reponse, g.textes);",
    "    if (autres.some(carteLue) && !tousAutorises(reste, nombresAutorises(message, autres)))",
    "      return rendre({ delta: delta() }, reponseCode(g.texte + '\\n\\n' + PHRASE_NOMBRE, g.choix, g.valide), 'raccord:nombre_non_autorise', meriteDit);"
  ].join('\n');
  return jsCode.replace(anchor, () => repl);
}

export function patchComprendreEtSelectionnerSprint1Bis(jsCode) {
  const anchor = [
    '  if (dem === "aucune" && demConf >= 0.75) {',
    '    toutesInterdites = true;',
    '    motif = "jev:demande_aucune";',
    '  } else if (themeConf >= 0.75) {',
    '    if (theme !== "competitions" && besCal < 0.30) {',
    '      interdites.push("calendrier");',
    '      motif = "jev:calendrier_hors_theme";',
    '    } else if (theme === "competitions" && dem === "factuelle_unique" && demConf >= 0.75) {',
    '      seuleAutorisee = "calendrier";',
    '      motif = "jev:calendrier_factuelle_unique";',
    '    }',
    '  }'
  ].join('\n');
  if (!jsCode.includes(anchor)) throw new Error('Anchor evaluerPolitiqueCompetencesJev introuvable dans Comprendre et sélectionner');
  const repl = [
    '  if (dem === "aucune" && demConf >= 0.75) {',
    '    toutesInterdites = true;',
    '    motif = "jev:demande_aucune";',
    '  } else if (theme && theme !== "competitions" && besCal < 0.30) {',
    '    // Sprint 1 bis (2, P43-051) : réutilisation du seuil existant besoin_calendrier < 0.30 dès que theme !== competitions (sans exiger themeConf >= 0.75)',
    '    interdites.push("calendrier");',
    '    motif = "jev:calendrier_hors_theme";',
    '  } else if (themeConf >= 0.75 && theme === "competitions" && dem === "factuelle_unique" && demConf >= 0.75) {',
    '    seuleAutorisee = "calendrier";',
    '    motif = "jev:calendrier_factuelle_unique";',
    '  }'
  ].join('\n');
  return jsCode.replace(anchor, () => repl);
}

export function patchGardeOubliDeltaSprint1Bis(jsCode) {
  const anchor = "for (const rawCle of (Array.isArray(payload.supprimer) ? payload.supprimer : [])) {";
  if (!jsCode.includes(anchor)) throw new Error('Anchor payload.supprimer introuvable dans Garde oubli delta');
  const repl = [
    "// Sprint 1 bis (4, OUBLI-1) : si oubli confirmé sans liste explicite de clés à supprimer ni mise à jour partielle, purger toutes les préférences et faits de session (hors fiche_active)",
    "const supBrut = Array.isArray(payload.supprimer) ? payload.supprimer : [];",
    "const majBrut = Array.isArray(payload.mettre_a_jour) ? payload.mettre_a_jour : [];",
    "const clesAutoPurge = (!supBrut.length && !majBrut.length) ? [",
    "  ...[...prefKeys],",
    "  ...(Array.isArray(session.faits) ? session.faits : []).map(f => f && f.cle).filter(c => c && c !== 'fiche_active'),",
    "  'preferences', 'sujet', 'conseils_deja_donnes', 'questions'",
    "] : [];",
    "for (const rawCle of [...supBrut, ...clesAutoPurge]) {"
  ].join('\n');
  return jsCode.replace(anchor, () => repl);
}

export function patchGardeCalendrierParasiteSprint1Bis(jsCode) {
  const anchor = [
    "// 1. D-M7 v2 : couper tous les échanges antérieurs à un oubli confirmé",
    "if (Array.isArray(out.historique) && out.historique.length) {",
    "  out.historique = _couperHistoriqueOubli(out.historique, out.session);",
    "}"
  ].join('\n');
  if (!jsCode.includes(anchor)) throw new Error('Anchor D-M7 v2 introuvable dans Garde calendrier parasite');
  const repl = [
    anchor,
    "// Sprint 1 bis (4, OUBLI-1 défense en profondeur) : masquer à la lecture les préférences/faits/conseils/questions antérieurs à tour_coupure",
    "const _coupSess = _lireCoupureOubli(out.session);",
    "if (_coupSess && _coupSess.tour_coupure !== null && out.session && typeof out.session === 'object') {",
    "  const _tc = _coupSess.tour_coupure;",
    "  const _apres = arr => Array.isArray(arr) ? arr.filter(e => !(e && e.tour_id != null && Number(e.tour_id) <= _tc)) : arr;",
    "  out.session = {",
    "    ...out.session,",
    "    preferences: _apres(out.session.preferences),",
    "    faits: Array.isArray(out.session.faits) ? out.session.faits.filter(e => (e && e.cle === 'fiche_active') || !(e && e.tour_id != null && Number(e.tour_id) <= _tc)) : out.session.faits,",
    "    conseils: _apres(out.session.conseils),",
    "    questions: _apres(out.session.questions)",
    "  };",
    "}"
  ].join('\n');
  return jsCode.replace(anchor, () => repl);
}

export function patchCalendrierParametresSprint1Bis(jsCode) {
  const anchor = "contraintes_non_supportees: { type: 'array', items: { type: 'string', enum: ['tarif', 'places_disponibles', 'taille_equipe', 'jour_semaine', 'duree_en_jours', 'niveau_index', 'horaire', 'dotation'] } },";
  if (!jsCode.includes(anchor)) throw new Error('Anchor contraintes_non_supportees introuvable dans Paramètres calendrier1');
  const repl = "contraintes_non_supportees: { type: 'array', items: { type: 'string', enum: ['tarif', 'places_disponibles', 'taille_equipe', 'jour_semaine', 'duree_en_jours', 'niveau_index', 'horaire', 'dotation', 'autre_contrainte'] } },";
  return jsCode
    .replace(anchor, repl)
    .replace("horaire matin/après-midi, dotation)", "horaire matin/après-midi, dotation, ou toute autre contrainte non filtrable -> autre_contrainte)");
}

export function patchCalendrierAppelSprint1Bis(jsCode) {
  const anchor = "['tarif','places_disponibles','taille_equipe','jour_semaine','duree_en_jours','niveau_index','horaire','dotation']";
  if (!jsCode.includes(anchor)) throw new Error('Anchor enum introuvable dans Appel calendrier1');
  return jsCode.replace(anchor, "['tarif','places_disponibles','taille_equipe','jour_semaine','duree_en_jours','niveau_index','horaire','dotation','autre_contrainte']");
}

export function patchCalendrierSortieCC2Sprint1Bis(jsCode) {
  let out = jsCode;
  // 1. Ajouter autre_contrainte dans ENUM_NON_SUP et LIBELLES_NON_SUP
  const enumAnchor = "const ENUM_NON_SUP = ['tarif', 'places_disponibles', 'taille_equipe', 'jour_semaine', 'duree_en_jours', 'niveau_index', 'horaire', 'dotation'];";
  if (!out.includes(enumAnchor)) throw new Error('Anchor ENUM_NON_SUP introuvable dans Sortie (CC-2)');
  out = out.replace(enumAnchor, "const ENUM_NON_SUP = ['tarif', 'places_disponibles', 'taille_equipe', 'jour_semaine', 'duree_en_jours', 'niveau_index', 'horaire', 'dotation', 'autre_contrainte'];");
  out = out.replace("  dotation: 'dotation'\n};", "  dotation: 'dotation',\n  autre_contrainte: 'autre contrainte spécifique'\n};");

  // 2. Exposer tous les filtres réellement transmis (nb_trous, mots, reservees, categorie_max, rayon_km, texte)
  const trAnchor = "  formules: Array.isArray(filtresEff.formules) && filtresEff.formules.length ? filtresEff.formules : null\n};";
  if (!out.includes(trAnchor)) throw new Error('Anchor transmis introuvable dans Sortie (CC-2)');
  out = out.replace(trAnchor, [
    "  formules: Array.isArray(filtresEff.formules) && filtresEff.formules.length ? filtresEff.formules : null,",
    "  nb_trous: filtresEff.nb_trous != null ? Number(filtresEff.nb_trous) : null,",
    "  mots: Array.isArray(filtresEff.mots) && filtresEff.mots.length ? filtresEff.mots : null,",
    "  reservees: typeof filtresEff.reservees === 'string' && filtresEff.reservees ? filtresEff.reservees : null,",
    "  categorie_max: filtresEff.categorie_max != null ? Number(filtresEff.categorie_max) : null,",
    "  rayon_km: filtresEff.rayon_km != null ? Number(filtresEff.rayon_km) : null",
    "};"
  ].join('\n'));

  const ptAnchor = "  if (transmis.formules) partsTrans.push('formule : ' + transmis.formules.join(', '));";
  if (!out.includes(ptAnchor)) throw new Error('Anchor partsTrans introuvable dans Sortie (CC-2)');
  out = out.replace(ptAnchor, [
    ptAnchor,
    "  if (transmis.nb_trous) partsTrans.push(transmis.nb_trous + ' trous');",
    "  if (transmis.mots) partsTrans.push('catégorie : ' + transmis.mots.join(', '));",
    "  if (transmis.reservees) partsTrans.push('réservé : ' + (transmis.reservees === 'F' ? 'dames' : 'messieurs'));",
    "  if (transmis.categorie_max != null) partsTrans.push('catégorie max : ' + transmis.categorie_max);"
  ].join('\n'));

  // 3. Harmoniser le message fédéral vide (P43-016) : « Rien de publié à ce jour pour cette période »
  const videAnchor = "if (texteGabaritEff && estVidePartielOuForme) {\n  texteGabaritEff = texteGabaritEff.replace(/^(ℹ️\\s*)?Pas de\\s+([^.\\n]+)\\./m, '$1Rien de publié à ce jour pour cette période ($2).');\n}";
  if (!out.includes(videAnchor)) throw new Error('Anchor estVidePartielOuForme introuvable dans Sortie (CC-2)');
  out = out.replace(videAnchor, [
    videAnchor,
    "if (texteGabaritEff && !enPanne && aucuneValide && total === 0 && transmis && transmis.periode) {",
    "  texteGabaritEff = texteGabaritEff.replace(/^Je ne trouve rien dans le calendrier pour cette demande\\./m, 'Rien de publié à ce jour pour cette période dans le calendrier.');",
    "}"
  ].join('\n'));

  return out;
}
