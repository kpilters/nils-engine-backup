// NILS ENGINE — P4.2 : Overlays modulaires incrémentaux (1 changement à la fois) au-dessus du Lot 1
// D-M7 v2 : Option A (compréhension d'intention par le rédacteur, 0 modif JEV, coupure historique complète,
// purge universelle via op:'supprimer' + retrait chirurgical multi-valeurs, confirmation obligatoire sur doute/total).
import { applyLot1OverlayRac } from '../lot1/overlays_lot1.mjs';

const HELPER_COUPURE_INLINE = [
  "// P4.2 / D-M7 v2 : coupure complète d'historique après oubli confirmé (sans liste de tournures regex)",
  'const _lireCoupureOubli = session => {',
  '  const decs = Array.isArray(session && session.decisions) ? session.decisions : [];',
  '  let maxTour = null, maxNb = 0;',
  '  for (const d of decs) {',
  "    if (!d || typeof d !== 'object') continue;",
  "    if (d.cle === 'oubli_session' || (typeof d.id === 'string' && d.id.startsWith('oubli:c:'))) {",
  '      if (d.tour_coupure != null && Number.isFinite(Number(d.tour_coupure))) { const t = Number(d.tour_coupure); if (maxTour === null || t > maxTour) maxTour = t; }',
  '      if (d.nb_echanges_coupes != null && Number.isFinite(Number(d.nb_echanges_coupes))) { const nb = Number(d.nb_echanges_coupes); if (nb > maxNb) maxNb = nb; }',
  '    }',
  '  }',
  '  return (maxTour !== null || maxNb > 0) ? { tour_coupure: maxTour, nb_echanges_coupes: maxNb } : null;',
  '};',
  'const _couperHistoriqueOubli = (hist, session) => {',
  '  if (!Array.isArray(hist) || !hist.length) return [];',
  '  const c = _lireCoupureOubli(session);',
  '  if (!c) return hist;',
  '  if (hist.some(h => h && h.tour_id != null) && c.tour_coupure !== null) {',
  '    return hist.filter(h => h && h.tour_id != null && Number(h.tour_id) > c.tour_coupure);',
  '  }',
  '  return c.nb_echanges_coupes > 0 ? hist.slice(c.nb_echanges_coupes) : [];',
  '};'
].join('\n');

export function buildGardePostSelectionP42_DM7v2() {
  return [
    HELPER_COUPURE_INLINE,
    'const items = $input.all();',
    'const x = items[0] && items[0].json;',
    'if (!x) return items;',
    'let out = { ...x };',
    '// 1. D-M7 v2 : couper tous les échanges antérieurs à un oubli confirmé',
    'if (Array.isArray(out.historique) && out.historique.length) {',
    '  out.historique = _couperHistoriqueOubli(out.historique, out.session);',
    '}',
    '// 2. D-M7 v2 : empêcher un court-circuit calendrier_direct si un verbe explicite d’effacement est présent (laisse le rédacteur juger l’intention)',
    "const norm = ' ' + String(out.message || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';",
    'if (/ (oublie[zr]?|efface[zr]?|supprime[zr]?) /.test(norm) && out.lecture_code && out.lecture_code.demande_simple) {',
    '  out.lecture_code = { ...out.lecture_code, demande_simple: false };',
    '}',
    '// 3. P5-3 (existant) : garde calendrier parasite sur "ce week-end" sans demande calendrier',
    "if (!Array.isArray(out.appels) || !out.appels.some(a => a && a.competence === 'calendrier')) return [{ json: out }];",
    'const VRAI_CAL = / (compet\\w*|tournois?|grands? prix|gp|epreuves?|calendriers?|coupes?|trophees?|open|ou jouer|ou puis je jouer|trouve moi|inscri\\w*|y a t il|qu est ce qu il y a|prochaine partie|quand (est|c est) (ma|le|la)) /;',
    'if (!VRAI_CAL.test(norm) && / (ce )?week end /.test(norm)) {',
    "  const appels = out.appels.filter(a => !(a && a.competence === 'calendrier'));",
    "  const lc = out.lecture_code ? { ...out.lecture_code, demande_simple: false, registre: appels.length ? out.lecture_code.registre : 'conseil' } : out.lecture_code;",
    '  return [{ json: { ...out, appels, lecture_code: lc } }];',
    '}',
    'return [{ json: out }];'
  ].join('\n');
}

export function buildEnrichirMnemoP42_DM7v2() {
  return [
    HELPER_COUPURE_INLINE,
    'const items = $input.all();',
    'const b = items[0] && items[0].json;',
    'const baseOut = b && !b.memoire_tour ? { ...b, memoire_tour: { actif: false } } : b;',
    'if (!baseOut || !baseOut.requete_anthropic || !Array.isArray(baseOut.requete_anthropic.messages) || !baseOut.requete_anthropic.messages[0]) return [{ json: baseOut }];',
    'let cs = {};',
    "try { cs = $('Comprendre et sélectionner').first().json || {}; } catch (e) { cs = {}; }",
    'const req = JSON.parse(JSON.stringify(baseOut.requete_anthropic));',
    'let content = String(req.messages[0].content || "");',
    '// 1. D-M7 v2 : après un oubli confirmé, ne plus transmettre au modèle les échanges antérieurs (DERNIERS ÉCHANGES)',
    'const coupure = _lireCoupureOubli(cs.session);',
    'if (coupure) {',
    '  const apres = _couperHistoriqueOubli(cs.historique || [], cs.session);',
    "  const blocHisto = apres.length ? 'DERNIERS ÉCHANGES :\\n' + apres.slice(-8).map(h => 'Golfeur : ' + h.message + '\\nNILS : ' + (h.reponse || '')).join('\\n\\n') : 'DERNIERS ÉCHANGES : aucun (historique antérieur écarté après oubli)';",
    '  content = content.replace(/DERNIERS ÉCHANGES :[\\s\\S]*?(?=\\n\\nRÉSULTATS DES COMPÉTENCES DE CE TOUR :)/, blocHisto);',
    '}',
    '// 2. D-M7 v2 : consigne d’intention d’oubli (zéro regex, confirmation obligatoire sur doute/large/total, purge chirurgicale)',
    'const blocOubli = [',
    "  'GESTION DES DEMANDES D’OUBLI (compréhension d’intention) :',",
    "  '- Ne confonds jamais une phrase de jeu négative (ex. « je ne garde pas la tête fixe », « je ne tiens pas mon club », « je ne prends pas de bois », « j’ai oublié mon wedge ») avec une demande d’oubli : traite-la comme une question de golf normale.',",
    "  '- Si la demande d’oubli est ambiguë OU large/totale (« oublie tout ce que tu sais sur moi »), demande d’abord confirmation avant toute suppression et ajoute dans delta UNIQUEMENT { \"op\": \"decision\", \"nature\": \"refus\", \"cle\": \"oubli_doute\", \"texte\": \"confirmation demandée\" }.',",
    "  '- Si le joueur demande clairement d’oublier/effacer une ou plusieurs informations précises : ne ré-enregistre rien de ce qu’il demande d’oublier, réponds sobrement (sans répéter les détails oubliés) et ajoute dans delta UNIQUEMENT { \"op\": \"decision\", \"nature\": \"refus\", \"cle\": \"oubli_session\", \"valeur\": { \"supprimer\": [<clés entières à supprimer de ÉTAT DE LA CONVERSATION hors fiche_active>], \"mettre_a_jour\": [{ \"cle\": \"<cle>\", \"valeur\": <valeur restante sans l’élément oublié> }] }, \"texte\": \"information écartée pour cet échange\" }. Quand une clé contient plusieurs informations, utilise mettre_a_jour pour ne retirer que celle visée et conserver les autres.'",
    "].join('\\n');",
    "content = content + '\\n\\n' + blocOubli;",
    '// 3. P5-3 (existant) : injecter la synthèse individuelle MNÉMO si présente',
    'const faits = (cs.session && Array.isArray(cs.session.faits)) ? cs.session.faits : [];',
    "const mf = faits.find(f => f && f.cle === 'connaissance_individuelle_mnemo' && typeof f.valeur === 'string' && f.valeur.trim());",
    'if (mf) {',
    '  const bloc = [',
    "    'CONNAISSANCE INDIVIDUELLE DU JOUEUR (MNÉMO — synthèse fiable préparée en amont) :',",
    '    mf.valeur.trim(),',
    "    '',",
    "    'Consignes d’usage de cette connaissance :',",
    "    '- Mobilise ces repères naturellement quand ils éclairent la question, le ressenti ou la séance du joueur.',",
    "    '- Si le joueur exprime un ressenti ou une impression (ex. jeu long, putting, fatigue) que ses tendances mesurées éclairent ou nuancent, croise-les avec tact dès ta réponse (sans contredire brutalement ni poser une question générique quand la connaissance permet déjà d’orienter utilement).',",
    "    '- Respecte strictement ses préférences relationnelles explicites, ses non-engagements (simple évocation ≠ décision) et les évolutions récentes.',",
    "    '- N’invente rien hors de cette synthèse, ne récite jamais un dossier, et n’injecte rien sur une question factuelle neutre.'",
    "  ].join('\\n');",
    "  content = content + '\\n\\n' + bloc;",
    '}',
    'req.messages[0].content = content;',
    'return [{ json: { ...baseOut, requete_anthropic: req } }];'
  ].join('\n');
}

export function buildGardeOubliDeltaP42_DM7v2() {
  return [
    "// P4.2 / D-M7 v2 : applique l'intention d'oubli comprise par le rédacteur (purge universelle, retrait partiel, doute, coupure historique, repli neutre)",
    "const PHRASE_REPLI = 'Je n’ai pas réussi à traiter cette demande pour le moment, rien n’a été modifié. Tu peux me la reformuler simplement.';",
    'const items = $input.all();',
    'const res = items[0] && items[0].json;',
    'if (!res || typeof res !== "object") return items;',
    'let cs = {};',
    "try { cs = $('Comprendre et sélectionner').first().json || {}; } catch (e) { cs = {}; }",
    'const delta = Array.isArray(res.delta) ? res.delta : [];',
    'const fiche = (delta.find(d => d && d.fiche) || {}).fiche || null;',
    "const ficheOp = delta.find(d => d && d.op === 'fait' && d.cle === 'fiche_active') || null;",
    '// 1. Échec rédaction : ne rien annoncer comme oublié, aucune écriture, pas de citation du message',
    "if (res.statut !== 'ok') {",
    "  const fz = res.reponse_fanzone ? { ...res.reponse_fanzone } : { type: 'sans_reponse', reponse: PHRASE_REPLI };",
    "  if (typeof fz.reponse === 'string' && /«/.test(fz.reponse)) fz.reponse = PHRASE_REPLI;",
    '  return [{ json: { ...res, reponse_fanzone: fz, delta: ficheOp ? [ficheOp] : [] } }];',
    '}',
    "const decDoute = delta.find(d => d && d.op === 'decision' && d.cle === 'oubli_doute');",
    "const decConfirme = delta.find(d => d && d.op === 'decision' && d.cle === 'oubli_session');",
    '// 2. Doute ou demande large/totale : confirmation obligatoire, 0 suppression, 0 écriture',
    'if (decDoute && !decConfirme) {',
    '  return [{ json: { ...res, delta: ficheOp ? [ficheOp] : [] } }];',
    '}',
    '// 3. Aucune intention d’oubli -> strictement inchangé',
    'if (!decConfirme) return items;',
    '// 4. Oubli confirmé : purge universelle (op: supprimer) + retrait partiel + coupure historique + 0 écriture parasite',
    'const outDelta = [];',
    'if (ficheOp) outDelta.push(ficheOp);',
    "const payload = (decConfirme.valeur && typeof decConfirme.valeur === 'object') ? decConfirme.valeur : {};",
    'const session = (cs && cs.session) || {};',
    'const prefKeys = new Set((Array.isArray(session.preferences) ? session.preferences : []).map(p => p && p.cle).filter(Boolean));',
    'const clesSupprimees = new Set();',
    'for (const rawCle of (Array.isArray(payload.supprimer) ? payload.supprimer : [])) {',
    "  const cle = String(rawCle || '').trim();",
    "  if (!cle || cle === 'fiche_active' || !/^[a-z0-9_]{2,40}$/.test(cle) || clesSupprimees.has(cle)) continue;",
    '  clesSupprimees.add(cle);',
    "  const op = { op: 'supprimer', cle };",
    '  if (fiche) op.fiche = fiche;',
    '  outDelta.push(op);',
    '}',
    'for (const m of (Array.isArray(payload.mettre_a_jour) ? payload.mettre_a_jour : [])) {',
    "  if (!m || typeof m !== 'object') continue;",
    "  const cle = String(m.cle || '').trim();",
    "  if (!cle || cle === 'fiche_active' || !/^[a-z0-9_]{2,40}$/.test(cle) || clesSupprimees.has(cle)) continue;",
    "  const op = { op: prefKeys.has(cle) ? 'preference' : 'fait', cle, valeur: m.valeur };",
    '  if (fiche) op.fiche = fiche;',
    '  outDelta.push(op);',
    '}',
    'const nbCoupes = (Array.isArray(cs.historique) ? cs.historique.length : 0) + 1;',
    'const coupureOp = {',
    "  op: 'decision',",
    "  id: 'oubli:c:' + String(res.tour_id ?? Date.now()),",
    "  cle: 'oubli_session',",
    '  tour_coupure: res.tour_id ?? null,',
    '  nb_echanges_coupes: nbCoupes,',
    "  texte: 'information écartée pour cet échange'",
    '};',
    'if (fiche) coupureOp.fiche = fiche;',
    'outDelta.push(coupureOp);',
    'return [{ json: { ...res, delta: outDelta } }];'
  ].join('\n');
}

export function buildChoisirLaVoieP42_DM2() {
  return "={{ (() => { const a = $('Appel du conducteur').first().json || {}; const qual = (a.v04 && a.v04.qualification) || a.qualification || null; const r = $json.resultats || []; const DECL = { calendrier: { themes: ['competitions'], besoin: 'besoin_calendrier', sBesoin: 0.70, sConfTheme: 0.75, sConfDem: 0.75, sDemConc: 0.20, sBasc: 0.25 } }; const evalCC = () => { if (r.length !== 1) return { ok: false, motif: 'multi_ou_zero_competence' }; const u = r[0]; const d = u && u.competence ? DECL[u.competence] : null; if (!d) return { ok: false, motif: 'competence_sans_circuit_court' }; const c = u.cc2 || {}; if (!['ok', 'vide'].includes(c.statut) || !(c.texte_valide && c.texte_valide.texte)) return { ok: false, motif: 'resultat_inexploitable' }; const ans = qual && qual.ok && qual.answers ? qual.answers : null; if (!ans || !ans.theme || !ans.demande) return { ok: false, motif: !ans ? 'sans_jev_redaction' : 'sans_answers_demande_redaction' }; const dp = ans.demande.probabilities || {}; if (ans.demande.choice !== 'factuelle_unique') return { ok: false, motif: 'demande_non_factuelle_unique:' + ans.demande.choice }; if (Number(ans.demande.confidence ?? 0) < d.sConfDem) return { ok: false, motif: 'confiance_demande_insuffisante' }; if (Number(dp.multiples || 0) >= d.sDemConc || Number(dp.conseil_ou_jugement || 0) >= d.sDemConc) return { ok: false, motif: 'doute_demande_concurrente' }; if (!d.themes.includes(ans.theme.choice)) return { ok: false, motif: 'theme_hors_declaration:' + ans.theme.choice }; if (Number(ans.theme.confidence ?? 0) < d.sConfTheme) return { ok: false, motif: 'confiance_theme_insuffisante' }; if (d.besoin && Number((ans[d.besoin] && ans[d.besoin].noul) ?? 0) < d.sBesoin) return { ok: false, motif: 'signal_besoin_insuffisant' }; const bp = (ans.bascule && ans.bascule.probabilities) || {}; if (Number(bp.besoin || 0) >= d.sBasc || Number(bp.competence || 0) >= d.sBasc) return { ok: false, motif: 'bascule_besoin_detectee' }; return { ok: true, motif: 'satisfaction_integrale:' + u.competence }; }; const dec = evalCC(); return { voie: dec.ok ? 'directe' : 'redaction', circuit_court_motif: dec.motif, resultats: r }; })() }}";
}

export function buildGardeOubliDeltaP42_DM2() {
  const base = buildGardeOubliDeltaP42_DM7v2();
  const anchor = 'const delta = Array.isArray(res.delta) ? res.delta : [];';
  const compositeBlock = [
    '// 0. P4.2 / D-M2 : préserver la réponse composite unique rédigée (empêcher l’écrasement par raccord:restitution_gabarit quand voie=redaction)',
    'let resEff = res;',
    'try {',
    "  const cv = $('Choisir la voie').first().json || {};",
    "  const motifs = (resEff.journal && Array.isArray(resEff.journal.motifs)) ? resEff.journal.motifs : [];",
    "  if (cv.voie === 'redaction' && motifs.includes('raccord:restitution_gabarit')) {",
    "    let v2 = null, v1 = null;",
    "    try { v2 = $('Contrôle du conducteur').first(0, 1).json; } catch (e) {}",
    "    try { v1 = $('Contrôle du conducteur').first(0, 0).json; } catch (e) {}",
    '    const v = (v2 && v2.reponse) ? v2 : v1;',
    "    if (v && v.decision === 'repondu' && typeof v.reponse === 'string' && v.reponse.trim()) {",
    "      const gabarit = (resEff.reponse_fanzone && typeof resEff.reponse_fanzone.reponse === 'string') ? resEff.reponse_fanzone.reponse.trim() : '';",
    "      const composite = gabarit ? (gabarit + '\\n\\n---\\n\\n' + v.reponse.trim()) : v.reponse.trim();",
    '      resEff = {',
    '        ...resEff,',
    '        reponse_fanzone: { ...(resEff.reponse_fanzone || {}), reponse: composite },',
    "        journal: { ...(resEff.journal || {}), motifs: [...motifs, 'p42:composite_preservee'] }",
    '      };',
    '    }',
    '  }',
    '} catch (e) {}',
    'const delta = Array.isArray(resEff.delta) ? resEff.delta : [];'
  ].join('\n');
  return base
    .replace(anchor, compositeBlock)
    .replaceAll('res.statut', 'resEff.statut')
    .replaceAll('res.reponse_fanzone', 'resEff.reponse_fanzone')
    .replaceAll('res.tour_id', 'resEff.tour_id')
    .replaceAll('...res,', '...resEff,')
    .replace('if (!decConfirme) return items;', 'if (!decConfirme) return [{ json: resEff }];');
}

export function buildEnrichirMnemoP42_DM2() {
  const base = buildEnrichirMnemoP42_DM7v2();
  const anchor = 'req.messages[0].content = content;';
  const compositeAndK3Block = [
    '// 4. P4.2 / D-M2 : en rédaction composite avec Calendrier, ne transmettre aucune donnée Calendrier au modèle (K3) et lui indiquer que la liste validée est affichée juste au-dessus',
    'try {',
    "  const cv = $('Choisir la voie').first().json || {};",
    "  const calOk = Array.isArray(cv.resultats) && cv.resultats.some(r => r && r.competence === 'calendrier' && r.cc2 && ['ok', 'vide'].includes(r.cc2.statut) && r.cc2.texte_valide && r.cc2.texte_valide.texte);",
    "  if (cv.voie === 'redaction' && calOk) {",
    "    content = content.replace(/texte validé du calendrier[\\s\\S]*?(?=\\n\\n[A-ZÉÈÊ]|$)/, 'calendrier : la liste officielle validée est affichée automatiquement juste au-dessus de ta réponse (données non transmises par protection K3).');",
    "    content = content + '\\n\\nCONSIGNE RÉPONSE COMPOSITE : la liste officielle du Calendrier est déjà affichée automatiquement juste au-dessus de ta réponse. Ne dis jamais que tu n’as pas de date ni de compétition et ne renvoie pas vers un site externe pour le calendrier : réponds directement et de façon fluide à l’autre volet de la demande du joueur (conseils, repères mentaux, préparation, etc.).';",
    '  }',
    '} catch (e) {}',
    "content = content + '\\n\\nRECOMMANDATION PERSONNALISÉE : si le joueur demande de choisir ou de recommander une option (ex. une compétition parmi une liste) sans que tu disposes des données autorisées suffisantes pour trancher, dis-le honnêtement et demande-lui ses critères (date, distance, format, niveau, envie).';",
    "content = content.replace(/\\[[^\\]]*\\]\\(mailto:[^)]+\\)/gi, '').replace(/\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b/g, '[contact club]').replace(/(?:\\+33|0033|0)\\s?[1-9](?:[\\s.-]?\\d{2}){4}\\b/g, '[téléphone club]');",
    anchor
  ].join('\n');
  return base.replace(anchor, compositeAndK3Block);
}

export function buildGardePostSelectionP42_DM1() {
  return [
    HELPER_COUPURE_INLINE,
    'const items = $input.all();',
    'const x = items[0] && items[0].json;',
    'if (!x) return items;',
    'let out = { ...x };',
    '// 1. D-M7 v2 : couper tous les échanges antérieurs à un oubli confirmé',
    'if (Array.isArray(out.historique) && out.historique.length) {',
    '  out.historique = _couperHistoriqueOubli(out.historique, out.session);',
    '}',
    '// 2. D-M7 v2 : empêcher un court-circuit calendrier_direct si un verbe explicite d’effacement est présent',
    "const norm = ' ' + String(out.message || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';",
    'if (/ (oublie[zr]?|efface[zr]?|supprime[zr]?) /.test(norm) && out.lecture_code && out.lecture_code.demande_simple) {',
    '  out.lecture_code = { ...out.lecture_code, demande_simple: false };',
    '}',
    '// 3. P4.2 / D-M1 : hiérarchie sémantique JEV (seuil provisoire 0.75) + filet lexical secondaire',
    'let a = {};',
    "try { a = $('Appel du conducteur').first().json || {}; } catch (e) { a = {}; }",
    'const qual = (a.v04 && a.v04.qualification) || a.qualification || null;',
    'const ans = qual && qual.ok && qual.answers ? qual.answers : null;',
    'if (ans && ans.theme && Number(ans.theme.confidence ?? 0) >= 0.75) {',
    '  const theme = ans.theme.choice;',
    '  const besCal = Number((ans.besoin_calendrier && ans.besoin_calendrier.noul) ?? 0);',
    '  const dem = ans.demande || null;',
    '  let appels = Array.isArray(out.appels) ? [...out.appels] : [];',
    '  let mod = false;',
    "  if (theme !== 'competitions' && besCal < 0.30 && appels.some(ap => ap && ap.competence === 'calendrier')) {",
    "    appels = appels.filter(ap => !(ap && ap.competence === 'calendrier'));",
    '    mod = true;',
    '  }',
    "  if (theme === 'competitions' && dem && dem.choice === 'factuelle_unique' && Number(dem.confidence ?? 0) >= 0.75 && appels.some(ap => ap && ap.competence === 'calendrier') && appels.length > 1) {",
    "    appels = appels.filter(ap => ap && ap.competence === 'calendrier');",
    '    mod = true;',
    '  }',
    '  if (mod) {',
    "    const lc = out.lecture_code ? { ...out.lecture_code, demande_simple: (appels.length === 1 && appels[0].competence === 'calendrier'), registre: appels.length ? out.lecture_code.registre : 'conseil' } : out.lecture_code;",
    '    return [{ json: { ...out, appels, lecture_code: lc } }];',
    '  }',
    '  return [{ json: out }];',
    '}',
    '// 4. Repli lexical secondaire (JEV absent ou confiance < 0.75) : P5-3 garde "ce week-end" conservé',
    "if (!Array.isArray(out.appels) || !out.appels.some(ap => ap && ap.competence === 'calendrier')) return [{ json: out }];",
    'const VRAI_CAL = / (compet\\w*|tournois?|grands? prix|gp|epreuves?|calendriers?|coupes?|trophees?|open|ou jouer|ou puis je jouer|trouve moi|inscri\\w*|y a t il|qu est ce qu il y a|prochaine partie|quand (est|c est) (ma|le|la)) /;',
    'if (!VRAI_CAL.test(norm) && / (ce )?week end /.test(norm)) {',
    "  const appels = out.appels.filter(ap => !(ap && ap.competence === 'calendrier'));",
    "  const lc = out.lecture_code ? { ...out.lecture_code, demande_simple: false, registre: appels.length ? out.lecture_code.registre : 'conseil' } : out.lecture_code;",
    '  return [{ json: { ...out, appels, lecture_code: lc } }];',
    '}',
    'return [{ json: out }];'
  ].join('\n');
}

export function buildEnrichirMnemoP42_DM1() {
  const base = buildEnrichirMnemoP42_DM2();
  const anchor = 'req.messages[0].content = content;';
  const clarifBlock = [
    '// 5. P4.2 / D-M1 : parachute conversationnel de clarification (Niveau 3) en cas d’incertitude persistante JEV',
    'try {',
    "  const a = $('Appel du conducteur').first().json || {};",
    '  const qual = (a.v04 && a.v04.qualification) || a.qualification || null;',
    '  const ans = qual && qual.ok && qual.answers ? qual.answers : null;',
    "  const estMultiNet = !!(ans && ans.demande && ans.demande.choice === 'multiples' && Number(ans.demande.confidence ?? 0) >= 0.75);",
    '  const incertain = !!(ans && ans.theme && !estMultiNet && (',
    '    Number(ans.theme.confidence ?? 0) < 0.75 ||',
    '    (ans.demande && Number(ans.demande.confidence ?? 0) < 0.75) ||',
    "    (ans.demande && ans.demande.choice === 'aucune')",
    '  ));',
    '  if (incertain) {',
    "    content = content + '\\n\\nPARACHUTE DE CLARIFICATION (Niveau 3 — incertitude sémantique) : la demande du joueur comporte une ambiguïté ou reste ouverte. Si elle est trop vague pour répondre avec pertinence sans deviner, pose UNE question de clarification courte et ciblée (2 à 3 pistes concrètes, ex. secteur de jeu, contexte ou objectif) au lieu de donner un conseil générique. Si le contexte des échanges précédents suffit déjà à comprendre clairement ce qu’il attend, réponds directement sans question inutile.';",
    '  }',
    '} catch (e) {}',
    anchor
  ].join('\n');
  return base.replace(anchor, clarifBlock);
}

export function buildGardeOubliDeltaP42_DM1() {
  const base = buildGardeOubliDeltaP42_DM7v2();
  const anchor = 'const delta = Array.isArray(res.delta) ? res.delta : [];';
  const compositeBlock = [
    '// 0. P4.2 / D-M2 + fix redaction_complement : préserver la réponse rédigée (empêcher l’écrasement par raccord:restitution_gabarit en redaction ET redaction_complement)',
    'let resEff = res;',
    'try {',
    "  const motifs = (resEff.journal && Array.isArray(resEff.journal.motifs)) ? resEff.journal.motifs : [];",
    "  const methode = (resEff.journal && resEff.journal.methode) || '';",
    "  if (motifs.includes('raccord:restitution_gabarit') && methode !== 'calendrier_direct') {",
    '    let v2 = null, v1 = null;',
    "    try { v2 = $('Contrôle du conducteur').first(0, 1).json; } catch (e) {}",
    "    try { v1 = $('Contrôle du conducteur').first(0, 0).json; } catch (e) {}",
    '    const v = (v2 && v2.reponse) ? v2 : v1;',
    "    if (v && v.decision === 'repondu' && typeof v.reponse === 'string' && v.reponse.trim()) {",
    "      const gabaritRaw = (resEff.reponse_fanzone && typeof resEff.reponse_fanzone.reponse === 'string') ? resEff.reponse_fanzone.reponse.trim() : '';",
    "      const gabarit = gabaritRaw.replace(/\\n*Une autre recherche \\? Dis-moi une date, une r[eé]gion ou un golf\\.?\\s*$/i, '').trim();",
    "      const composite = gabarit ? (gabarit + '\\n\\n---\\n\\n' + v.reponse.trim()) : v.reponse.trim();",
    '      resEff = {',
    '        ...resEff,',
    '        reponse_fanzone: { ...(resEff.reponse_fanzone || {}), reponse: composite },',
    "        journal: { ...(resEff.journal || {}), motifs: [...motifs, 'p42:composite_preservee'] }",
    '      };',
    '    }',
    '  }',
    '} catch (e) {}',
    'const delta = Array.isArray(resEff.delta) ? resEff.delta : [];'
  ].join('\n');
  return base
    .replace(anchor, compositeBlock)
    .replaceAll('res.statut', 'resEff.statut')
    .replaceAll('res.reponse_fanzone', 'resEff.reponse_fanzone')
    .replaceAll('res.tour_id', 'resEff.tour_id')
    .replaceAll('...res,', '...resEff,')
    .replace('if (!decConfirme) return items;', 'if (!decConfirme) return [{ json: resEff }];');
}

export function buildHierarchieSemantiqueSnippetP42_DM1() {
  return [
    '// P4.2 / D-M1 : hiérarchie sémantique post-sélection (seuil provisoire 0.75) + filet lexical secondaire',
    'try {',
    '  const qual = (a.v04 && a.v04.qualification) || a.qualification || null;',
    '  const ans = qual && qual.ok && qual.answers ? qual.answers : null;',
    '  if (ans && ans.theme && Number(ans.theme.confidence ?? 0) >= 0.75 && sortie && sortie[0] && sortie[0].json) {',
    '    const cur = sortie[0].json;',
    '    const theme = ans.theme.choice;',
    '    const besCal = Number((ans.besoin_calendrier && ans.besoin_calendrier.noul) ?? 0);',
    '    const dem = ans.demande || null;',
    '    let appels = Array.isArray(cur.appels) ? [...cur.appels] : [];',
    '    let mod = false;',
    "    if (theme !== 'competitions' && besCal < 0.30 && appels.some(ap => ap && ap.competence === 'calendrier')) {",
    "      appels = appels.filter(ap => !(ap && ap.competence === 'calendrier'));",
    '      mod = true;',
    '    }',
    "    if (theme === 'competitions' && dem && dem.choice === 'factuelle_unique' && Number(dem.confidence ?? 0) >= 0.75 && appels.some(ap => ap && ap.competence === 'calendrier') && appels.length > 1) {",
    "      appels = appels.filter(ap => ap && ap.competence === 'calendrier');",
    '      mod = true;',
    '    }',
    '    if (mod) {',
    "      const lc = cur.lecture_code ? { ...cur.lecture_code, demande_simple: (appels.length === 1 && appels[0].competence === 'calendrier'), registre: appels.length ? cur.lecture_code.registre : 'conseil' } : cur.lecture_code;",
    '      sortie = [{ json: { ...cur, appels, lecture_code: lc } }];',
    '    }',
    '  }',
    '} catch (e) {}'
  ].join('\n');
}

export function patchComprendreEtSelectionnerP42_DM1(jsCode) {
  let out = String(jsCode || '');
  // 1. Compatibilité ascendante jev_q17_alpha + jev_q18_alpha dans selectionnerJev
  out = out.replace(
    "if (qualification.contrat !== 'jev_q17_alpha' || qualification.version !== '1.14.0') return { json: x, applique: false };",
    "if (!((qualification.contrat === 'jev_q17_alpha' || qualification.contrat === 'jev_q18_alpha') && qualification.version === '1.14.0')) return { json: x, applique: false };"
  );
  // 2. Insérer la hiérarchie sémantique D-M1 juste avant le return sortie final
  const idx = out.lastIndexOf('return sortie;');
  if (idx === -1) throw new Error('Anchor return sortie; introuvable dans Comprendre et sélectionner');
  return out.slice(0, idx) + buildHierarchieSemantiqueSnippetP42_DM1() + '\nreturn sortie;' + out.slice(idx + 'return sortie;'.length);
}

export function applyP42OverlayRac_DM7v2(wfBase) {
  const wf = applyLot1OverlayRac(wfBase);
  const byName = Object.fromEntries(wf.nodes.map(n => [n.name, n]));
  byName['Garde calendrier parasite'].parameters.jsCode = buildGardePostSelectionP42_DM7v2();
  byName['Enrichir MNÉMO'].parameters.jsCode = buildEnrichirMnemoP42_DM7v2();
  wf.nodes.push({
    name: 'Garde oubli delta',
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: [2640, 0],
    notes: "P4.2 / D-M7 v2 : applique l'intention d'oubli comprise par le rédacteur (purge universelle op:supprimer, retrait partiel, doute/confirmation, coupure historique, repli neutre).",
    parameters: { jsCode: buildGardeOubliDeltaP42_DM7v2() }
  });
  wf.connections['C5 ombre (mesures)'] = { main: [[{ node: 'Garde oubli delta', type: 'main', index: 0 }]] };
  return wf;
}

export function applyP42OverlayRac_DM2(wfBase) {
  const wf = applyP42OverlayRac_DM7v2(wfBase);
  const byName = Object.fromEntries(wf.nodes.map(n => [n.name, n]));
  byName['Choisir la voie'].parameters.jsonOutput = buildChoisirLaVoieP42_DM2();
  byName['Enrichir MNÉMO'].parameters.jsCode = buildEnrichirMnemoP42_DM2();
  byName['Garde oubli delta'].parameters.jsCode = buildGardeOubliDeltaP42_DM2();
  return wf;
}

export function applyP42OverlayRac_DM1(wfBase) {
  const wf = applyP42OverlayRac_DM2(wfBase);
  const byName = Object.fromEntries(wf.nodes.map(n => [n.name, n]));
  byName['Garde calendrier parasite'].parameters.jsCode = buildGardePostSelectionP42_DM1();
  byName['Enrichir MNÉMO'].parameters.jsCode = buildEnrichirMnemoP42_DM1();
  byName['Garde oubli delta'].parameters.jsCode = buildGardeOubliDeltaP42_DM1();
  // Faire passer les deux branches d'Appel calendrier ? par Garde calendrier parasite (100 % des tours)
  if (wf.connections['Appel calendrier ?'] && Array.isArray(wf.connections['Appel calendrier ?'].main)) {
    wf.connections['Appel calendrier ?'].main[1] = [{ node: 'Garde calendrier parasite', type: 'main', index: 0 }];
  }
  return wf;
}
