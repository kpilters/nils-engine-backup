// NILS ENGINE — Lot A (Fidélité & Honnêteté Calendrier) — Préparation hors ligne uniquement
// (A1) Afficher les filtres réellement appliqués + transmettre méta-résumé K3-safe au rédacteur avec interdiction d'attribution non démontrée
// (A2) Complément refusé : dire que la recherche n'a pas été faite, ne jamais livrer le brouillon intermédiaire (0 modif historique/contexte)
// (A3) Circuit court calendrier : uniquement si TOUT le message est compris, sinon analyse normale (Comprendre le calendrier OpenAI)
import { buildEnrichirMnemoP42_DM1, buildGardeOubliDeltaP42_DM1 } from './overlays_p42.mjs';

export function buildCircuitCourtCalendrierLotA() {
  return "={{ (() => { const req = $('Lire la requête').first().json || {}; const raw = String(req.message || ''); const n = raw.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[^a-z0-9'\\s]/g, ' ').replace(/\\s+/g, ' ').trim(); const histo = Array.isArray(req.historique) ? req.historique : []; if (!n || histo.length > 0) return { _court_circuit: false }; const COMPLEXE = /\\b(gp|grand prix|trophee|coupe|open|classic|championnat|federal|federale|federaux|interclub|interclubs|division|scramble|stableford|stroke|score max|match|greensome|foursome|chapman|pro am|trou|trous|jour|jours|senior|seniors|dame|dames|femme|femmes|jeune|jeunes|index|niveau|categorie|resultat|resultats|depart|departs|passe|passee|passees|janv\\w*|fev\\w*|mars|avr\\w*|mai|juin|juil\\w*|aout|sept\\w*|oct\\w*|nov\\w*|dec\\w*|entre le|du \\d|mon club|autour de moi|suivante|suivantes|page|par golf|seulement|uniquement|plutot|aussi|et)\\b/; if (COMPLEXE.test(n)) return { _court_circuit: false }; const mLieu = n.match(/\\b((?:dans le|dans la|dans les|en)\\s+(?:\\d{2,3}|(?!en\\b|dans\\b|sur\\b|pour\\b|du\\b|au\\b)[a-z][a-z']+(?:\\s+(?!en\\b|dans\\b|sur\\b|pour\\b|du\\b|au\\b|ce\\b|cette\\b|aujourd|demain|week|semaine|mois|d\\b)[a-z][a-z']+){0,2}))(?=\\s*(?:$|d ici|ce week|week end|cette semaine|semaine prochaine|ce mois|mois prochain|aujourd|demain))/); if (!mLieu) return { _court_circuit: false }; let perPhrase = ''; const periode = /\\bce week ?end\\b/.test(n) ? (perPhrase = 'ce week end', 'ce_week_end') : /\\bweek ?end prochain\\b/.test(n) ? (perPhrase = 'week end prochain', 'week_end_prochain') : /\\baujourd'?hui\\b/.test(n) ? (perPhrase = 'aujourd hui', 'aujourdhui') : /\\bcette semaine\\b/.test(n) ? (perPhrase = 'cette semaine', 'cette_semaine') : /\\bsemaine prochaine\\b/.test(n) ? (perPhrase = 'semaine prochaine', 'semaine_prochaine') : /\\bce mois\\b/.test(n) ? (perPhrase = 'ce mois', 'ce_mois') : /\\bmois prochain\\b/.test(n) ? (perPhrase = 'mois prochain', 'mois_prochain') : '30_jours'; const sansLieu = (perPhrase ? n.replace(mLieu[1], ' ').replace(perPhrase, ' ') : n.replace(mLieu[1], ' ')); const CADRE = new Set(['y','a','t','il','est','ce','qu','quelles','quels','quelle','quel','sont','donne','moi','trouve','cherche','liste','voir','les','des','la','le','l','de','d','un','une','prochaines','prochains','prochaine','prochain','competitions','competition','tournois','tournoi','epreuves','epreuve','prevues','prevus','prevue','prevu','ouvertes','ouverts','disponibles','venir','au','du','golf','bonjour','salut','stp','merci','ici','dans']); const reste = sansLieu.split(/\\s+/).filter(w => w && !CADRE.has(w)); if (reste.length > 0) return { _court_circuit: false }; const args = { perimetre: 'tous', periode, lieu: mLieu[1].trim(), intention: 'lister' }; return { _court_circuit: true, output: [{ type: 'function_call', name: 'chercher_calendrier', arguments: JSON.stringify(args) }], usage: { input_tokens: 0, output_tokens: 0 } }; })() }}";
}

export function patchSortieCC2LotA(jsCode) {
  const anchor = "const issu = sansCompte({";
  if (!jsCode.includes(anchor)) throw new Error('Anchor Sortie (CC-2) introuvable');
  const block = [
    "// Lot A (Fidélité Calendrier) : construire méta-résumé K3-safe des filtres réellement appliqués et l'afficher dans le gabarit",
    "const filtresEff = (appel && appel.filtres_calendrier && typeof appel.filtres_calendrier === 'object') ? appel.filtres_calendrier : {};",
    "const msgNormCal = String((x && x.message) || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();",
    "const filtresNonAppliques = [];",
    "if (/\\b(\\d+|deux|trois|quatre|cinq)\\s*jours?\\b/.test(msgNormCal)) filtresNonAppliques.push('duree_en_jours');",
    "const fenetreEff = (blocs.find(b => b && b.fenetre && b.fenetre.du && b.fenetre.au) || {}).fenetre || null;",
    "const perimEff = String(filtresEff.perimetre || (donnees && donnees.perimetre) || 'tous');",
    "const aLieu = !!(filtresEff.lieu || filtresEff.ligue || filtresEff.departement || filtresEff.region);",
    "const chemins = blocs.map(b => b.chemin).filter(Boolean);",
    "const porteeEff = aLieu ? 'zone_geographique' : (chemins.length === 1 && chemins[0] === 'club' ? 'club_par_defaut' : (chemins.includes('federal') ? 'federal' : 'tous'));",
    "const criteresAppliques = enPanne ? null : {",
    "  perimetre: perimEff,",
    "  fenetre: fenetreEff,",
    "  portee: porteeEff,",
    "  nb_resultats: total,",
    "  filtres_non_appliques: filtresNonAppliques",
    "};",
    "let texteGabaritEff = !enPanne && rep.reponse ? String(rep.reponse) : null;",
    "if (texteGabaritEff && criteresAppliques) {",
    "  const partsFiltres = ['périmètre ' + criteresAppliques.perimetre];",
    "  if (criteresAppliques.fenetre) partsFiltres.push('période ' + criteresAppliques.fenetre.du + ' au ' + criteresAppliques.fenetre.au);",
    "  partsFiltres.push('portée : ' + (criteresAppliques.portee === 'club_par_defaut' ? 'club par défaut' : (criteresAppliques.portee === 'zone_geographique' ? 'zone géographique' : criteresAppliques.portee)));",
    "  let ligneTransp = '\\n\\n[Filtres appliqués : ' + partsFiltres.join(' · ') + ']';",
    "  if (filtresNonAppliques.length) ligneTransp += '\\n[Non filtré par le calendrier : ' + filtresNonAppliques.map(f => f === 'duree_en_jours' ? 'durée en jours' : f).join(', ') + ']';",
    "  texteGabaritEff = texteGabaritEff.trimEnd() + ligneTransp;",
    "}",
    anchor
  ].join('\n');

  let out = jsCode.replace(anchor, block);
  out = out.replace(
    "resultat: enPanne ? null : { total, blocs: blocs.map(b => ({ chemin: b.chemin, total: b.total, n: b.n, fenetre: b.fenetre, statut: b.statut })), donnees },",
    "resultat: enPanne ? null : { total, criteres_appliques: criteresAppliques, blocs: blocs.map(b => ({ chemin: b.chemin, total: b.total, n: b.n, fenetre: b.fenetre, statut: b.statut })), donnees },"
  );
  out = out.replace(
    "texte_valide: !enPanne && rep.reponse ? { texte: rep.reponse, garder: true, origine: 'agent v1.9.79 : Réponse calendrier1', type_reponse: rep.type_reponse || null, choix: rep.choix || [] } : null });",
    "texte_valide: texteGabaritEff ? { texte: texteGabaritEff, garder: true, origine: 'agent v1.9.79 : Réponse calendrier1', type_reponse: rep.type_reponse || null, choix: rep.choix || [] } : null });"
  );
  return out;
}

export function buildEnrichirMnemoLotA() {
  const base = buildEnrichirMnemoP42_DM1();
  const anchor = 'req.messages[0].content = content;';
  const metaCalBlock = [
    '// 6. Lot A (Fidélité Calendrier) : transmettre au rédacteur les filtres réellement appliqués (K3-safe, 0 donnée nominative) avec interdiction d’attribution non démontrée',
    'try {',
    "  const cv = $('Choisir la voie').first().json || {};",
    "  const calRes = Array.isArray(cv.resultats) ? cv.resultats.find(r => r && r.competence === 'calendrier' && r.cc2 && r.cc2.resultat) : null;",
    '  if (calRes) {',
    '    const rCal = calRes.cc2.resultat;',
    '    const ca = rCal.criteres_appliques || {',
    "      perimetre: (rCal.donnees && rCal.donnees.perimetre) || 'tous',",
    '      fenetre: (Array.isArray(rCal.blocs) && rCal.blocs[0] && rCal.blocs[0].fenetre) || null,',
    "      portee: (Array.isArray(rCal.blocs) && rCal.blocs.length === 1 && rCal.blocs[0].chemin === 'club') ? 'club_par_defaut' : 'tous',",
    '      nb_resultats: rCal.total ?? null,',
    '      filtres_non_appliques: []',
    '    };',
    '    const fenTxt = ca.fenetre && ca.fenetre.du && ca.fenetre.au ? (ca.fenetre.du + " au " + ca.fenetre.au) : "non précisée";',
    '    const nonAppTxt = Array.isArray(ca.filtres_non_appliques) && ca.filtres_non_appliques.length ? ca.filtres_non_appliques.join(", ") : "aucun";',
    "    content = content + '\\n\\nFILTRES CALENDRIER RÉELLEMENT APPLIQUÉS (méta-résumé K3 sans donnée nominative) : périmètre=' + ca.perimetre + ', période=' + fenTxt + ', portée=' + ca.portee + ', résultats=' + String(ca.nb_resultats ?? '?') + ', filtres_non_appliques=' + nonAppTxt + '. INTERDICTION STRICTE : n’attribue jamais aux résultats affichés un critère (type d’épreuve, lieu, période, durée en jours) qui ne figure pas dans les filtres réellement appliqués ci-dessus. Si une contrainte du joueur n’a pas été appliquée, signale-le explicitement.';",
    '  }',
    '} catch (e) {}',
    anchor
  ].join('\n');
  return base.replace(anchor, metaCalBlock);
}

export function buildGardeOubliDeltaLotA() {
  const base = buildGardeOubliDeltaP42_DM1();
  const anchor = 'const delta = Array.isArray(resEff.delta) ? resEff.delta : [];';
  const compRefuseBlock = [
    '// 0 bis. Lot A (Fidélité Calendrier) : si un complément a été refusé par Complément ?, ne jamais livrer le brouillon intermédiaire',
    'try {',
    "  const compNode = $('Complément ?').first().json || {};",
    '  const comp = compNode.complement || null;',
    '  if (comp && comp.demande === true && comp.accepte === false) {',
    "    const cap = String((comp.besoin && comp.besoin.capacite) || '');",
    "    const msgHonnete = cap.startsWith('calendrier') ? 'Je n’ai pas pu lancer cette recherche dans le calendrier pour le moment. Tu peux me préciser le lieu, la période ou le type de compétition souhaité ?' : 'Je n’ai pas pu effectuer cette recherche pour le moment. Tu peux me préciser ta demande ?';",
    '    const prevMotifs = (resEff.journal && Array.isArray(resEff.journal.motifs)) ? resEff.journal.motifs : [];',
    '    const curDelta = Array.isArray(resEff.delta) ? resEff.delta : [];',
    "    const keepFiche = curDelta.find(d => d && d.op === 'fait' && d.cle === 'fiche_active') || null;",
    '    return [{ json: {',
    '      ...resEff,',
    "      reponse_fanzone: { ...(resEff.reponse_fanzone || {}), type: 'question', reponse: msgHonnete },",
    "      journal: { ...(resEff.journal || {}), ui_type: 'question', motifs: [...prevMotifs, 'p42:complement_refuse_honnete'] },",
    '      delta: keepFiche ? [keepFiche] : []',
    '    } }];',
    '  }',
    '} catch (e) {}',
    anchor
  ].join('\n');
  return base.replace(anchor, compRefuseBlock);
}
