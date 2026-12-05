// NILS ENGINE — P4.0 : Overlays modulaires canoniques du Lot 1 (P5-3 + P1 + P2 + P3)
// Permet de régénérer à l'identique (preuve nœud par nœud) les 3 workflows publiés post-Lot 1
// depuis les sources du dépôt, sans aucune modification fonctionnelle ni publication n8n.

export function applyLot1OverlayRac(wf) {
  const out = JSON.parse(JSON.stringify(wf));
  const byName = () => Object.fromEntries(out.nodes.map(n => [n.name, n]));
  const C = out.connections;

  // 1. P5-3 : Timeout LLM strict 25 000 ms (Rédaction + Reprise)
  for (const nm of ['Rédaction NILS (OpenAI)', 'Reprise (OpenAI)']) {
    const n = byName()[nm];
    if (!n) throw new Error('Node absent: ' + nm);
    n.parameters.options = { ...(n.parameters.options || {}), timeout: 25000 };
  }

  // 2. P5-3 : Garde calendrier parasite + Enrichir MNÉMO (avec fallback memoire_tour P1b)
  out.nodes.push({
    name: 'Garde calendrier parasite',
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: [240, -120],
    notes: "Évite les faux positifs Calendrier sur 'ce week-end' dans une question purement technique/entraînement (ex. P53-04). Préserve JEV et toutes les vraies demandes calendrier.",
    parameters: {
      jsCode: [
        'const items = $input.all();',
        'const x = items[0] && items[0].json;',
        "if (!x || !Array.isArray(x.appels) || !x.appels.some(a => a && a.competence === 'calendrier')) return items;",
        "const norm = ' ' + String(x.message || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';",
        'const VRAI_CAL = / (compet\\w*|tournois?|grands? prix|gp|epreuves?|calendriers?|coupes?|trophees?|open|ou jouer|ou puis je jouer|trouve moi|inscri\\w*|y a t il|qu est ce qu il y a|prochaine partie|quand (est|c est) (ma|le|la)) /;',
        'if (!VRAI_CAL.test(norm) && / (ce )?week end /.test(norm)) {',
        "  const appels = x.appels.filter(a => !(a && a.competence === 'calendrier'));",
        "  const lc = x.lecture_code ? { ...x.lecture_code, demande_simple: false, registre: appels.length ? x.lecture_code.registre : 'conseil' } : x.lecture_code;",
        '  return [{ json: { ...x, appels, lecture_code: lc } }];',
        '}',
        'return items;'
      ].join('\n')
    }
  });

  out.nodes.push({
    name: 'Enrichir MNÉMO',
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: [960, 120],
    notes: "Expose clairement la synthèse individuelle MNÉMO (connaissance_individuelle_mnemo) au modèle de rédaction uniquement lorsqu'elle est présente dans session.faits. 0 impact en Mode A ou joueurs réels.",
    parameters: {
      jsCode: [
        'const items = $input.all();',
        'const b = items[0] && items[0].json;',
        'const baseOut = b && !b.memoire_tour ? { ...b, memoire_tour: { actif: false } } : b;',
        'if (!baseOut || !baseOut.requete_anthropic || !Array.isArray(baseOut.requete_anthropic.messages) || !baseOut.requete_anthropic.messages[0]) return [{ json: baseOut }];',
        'let faits = [];',
        "try { faits = ($('Comprendre et sélectionner').first().json.session || {}).faits || []; } catch (e) { faits = []; }",
        "const mf = faits.find(f => f && f.cle === 'connaissance_individuelle_mnemo' && typeof f.valeur === 'string' && f.valeur.trim());",
        'if (!mf) return [{ json: baseOut }];',
        'const bloc = [',
        "  'CONNAISSANCE INDIVIDUELLE DU JOUEUR (MNÉMO — synthèse fiable préparée en amont) :',",
        '  mf.valeur.trim(),',
        "  '',",
        "  'Consignes d’usage de cette connaissance :',",
        "  '- Mobilise ces repères naturellement quand ils éclairent la question, le ressenti ou la séance du joueur.',",
        "  '- Si le joueur exprime un ressenti ou une impression (ex. jeu long, putting, fatigue) que ses tendances mesurées éclairent ou nuancent, croise-les avec tact dès ta réponse (sans contredire brutalement ni poser une question générique quand la connaissance permet déjà d’orienter utilement).',",
        "  '- Respecte strictement ses préférences relationnelles explicites, ses non-engagements (simple évocation ≠ décision) et les évolutions récentes.',",
        "  '- N’invente rien hors de cette synthèse, ne récite jamais un dossier, et n’injecte rien sur une question factuelle neutre.'",
        "].join('\\n');",
        'const req = JSON.parse(JSON.stringify(baseOut.requete_anthropic));',
        "req.messages[0].content = String(req.messages[0].content || '') + '\\n\\n' + bloc;",
        'return [{ json: { ...baseOut, requete_anthropic: req } }];'
      ].join('\n')
    }
  });

  // 3. P1a + P1b : 5 adaptateurs Code -> Set in-process
  const replaceNode = (name, replacement) => {
    const idx = out.nodes.findIndex(n => n.name === name);
    if (idx === -1) throw new Error('Node absent: ' + name);
    out.nodes[idx] = { ...replacement, name };
  };

  replaceNode('Lire la requête', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [-240, 0],
    notes: "Lot 1 / P1 : converti en Edit Fields (in-process ~1 ms au lieu d'un nœud Code Task Runner). Sortie identique.",
    parameters: {
      mode: 'raw',
      jsonOutput: "={{ { message: $('Lire l\\'appel').first().json.message, session_id: $('Lire l\\'appel').first().json.session_id, epreuve: null, cause: null, mode: null, ouverture: null, meta: {}, modele_cle: 'sonnet', modele: 'claude-sonnet-5-5', phrase_erreur: \"Je n'ai pas réussi à te répondre cette fois. Reformule ta question en une ou deux phrases, et on repart.\" } }}",
      includeOtherFields: false,
      options: {}
    }
  });

  replaceNode('Contexte', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [-80, 0],
    notes: 'Lot 1 / P1 : converti en Edit Fields (in-process ~1 ms). Sortie identique.',
    parameters: {
      mode: 'raw',
      jsonOutput: "={{ { historique: $('Lire l\\'appel').first().json.historique, gardes_recus: [], autre_angle: false } }}",
      includeOtherFields: false,
      options: {}
    }
  });

  replaceNode('Lire le diagnostic', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [80, 0],
    notes: 'Lot 1 / P1 : converti en Edit Fields (in-process ~1 ms). Sortie identique.',
    parameters: {
      mode: 'raw',
      jsonOutput: '={ "etape": null, "question_permise": false, "nums_txt": "" }',
      includeOtherFields: false,
      options: {}
    }
  });

  replaceNode('Lecture mémoire (décision)', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [640, 0],
    notes: 'Lot 1 / P1b : converti en Edit Fields in-process (~1 ms au lieu de 200-800 ms Task Runner). Logique E1 identique.',
    parameters: {
      mode: 'manual',
      assignments: {
        assignments: [
          { id: 'm1', name: 'memoire_actif', type: 'boolean', value: "={{ ($('Appel du conducteur').first().json.memoire_e1 === true) && /^s-e1-[a-z0-9_-]{2,90}$/.test(String($json.session_id || '')) && Number.isSafeInteger(Number($json.tour_id)) && Number($json.tour_id) > 0 && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String($json.jeton || '')) }}" },
          { id: 'm2', name: 'memoire_motif', type: 'string', value: "={{ ($('Appel du conducteur').first().json.memoire_e1 !== true) ? 'non_demandee' : (!/^s-e1-[a-z0-9_-]{2,90}$/.test(String($json.session_id || '')) ? 'session_hors_perimetre_e1' : (!(Number.isSafeInteger(Number($json.tour_id)) && Number($json.tour_id) > 0 && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String($json.jeton || ''))) ? 'etat_authentifie_absent' : '')) }}" }
        ]
      },
      includeOtherFields: true,
      options: {}
    }
  });

  replaceNode('Choisir la voie', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [1120, -160],
    notes: 'Lot 1 / P1b : converti en Edit Fields in-process (~1 ms). Logique voie directe/rédaction identique.',
    parameters: {
      mode: 'raw',
      jsonOutput: "={{ (() => { const x = $('Comprendre et sélectionner').first().json; const r = $json.resultats || []; const cal = r.find(z => z.competence === 'calendrier'); const directe = !!(x.lecture_code && x.lecture_code.demande_simple && r.length === 1 && cal && cal.cc2 && ['ok', 'vide'].includes(cal.cc2.statut) && cal.cc2.texte_valide && cal.cc2.texte_valide.texte); return { voie: directe ? 'directe' : 'redaction', resultats: r }; })() }}",
      includeOtherFields: false,
      options: {}
    }
  });

  // 4. P1b : Désactivation passthrough réversible des 3 nœuds inactifs E1/C5
  for (const nm of ['Préparer la rédaction (carnet)', 'Requête OpenAI (rédaction) (mémoire)', 'C5 ombre (mesures)']) {
    byName()[nm].disabled = true;
  }

  // 5. P1b : If in-process Appel calendrier ?
  out.nodes.push({
    name: 'Appel calendrier ?',
    type: 'n8n-nodes-base.if',
    typeVersion: 2.2,
    position: [160, -120],
    notes: 'Lot 1 / P1b : court-circuit in-process (~1 ms) pour ne lancer Garde calendrier parasite que si un appel calendrier existe.',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
        conditions: [{ id: 'c1', leftValue: "={{ Array.isArray($json.appels) && $json.appels.some(a => a && a.competence === 'calendrier') }}", rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }],
        combinator: 'and'
      },
      options: {}
    }
  });

  // 6. P2-B : Fast-path Calendrier (direct) + convergence Appels (initial)
  byName()['Appels (initial)'].name = 'Appels (routeur)';
  C['Appels (routeur)'] = C['Appels (initial)'];
  delete C['Appels (initial)'];
  for (const k of Object.keys(C)) {
    for (const br of (C[k].main || [])) {
      for (const e of (br || [])) if (e.node === 'Appels (initial)') e.node = 'Appels (routeur)';
    }
  }

  out.nodes.push(
    {
      name: 'Calendrier seul ?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2.2,
      position: [760, -280],
      notes: 'Lot 1 / P2-B : si 1 seul appel calendrier sans mémoire E1 ni simulation limitée, appel direct de Calendrier sans passer par le routeur Appels (7 nœuds Code).',
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
          conditions: [{ id: 'cs1', leftValue: "={{ (() => { const x = $('Comprendre et sélectionner').first().json; const dm = $('Lecture mémoire (décision)').first().json || {}; const id = x.identite || {}; const lim = x.banc && x.simulation && Array.isArray(x.simulation.selection_limitee); return Array.isArray(x.appels) && x.appels.length === 1 && x.appels[0] && x.appels[0].competence === 'calendrier' && dm.memoire_actif !== true && !lim && id.data_autorisee === true && typeof id.session_fanzone === 'string' && id.session_fanzone.length > 0; })() }}", rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }],
          combinator: 'and'
        },
        options: {}
      }
    },
    {
      name: 'Préparer CC-1 Calendrier',
      type: 'n8n-nodes-base.set',
      typeVersion: 3.4,
      position: [920, -360],
      notes: "Lot 1 / P2-B : construit l'enveloppe CC-1 Calendrier in-process (~1 ms) pour appel direct.",
      parameters: {
        mode: 'raw',
        jsonOutput: "={{ (() => { const x = $('Comprendre et sélectionner').first().json; const ap = x.appels[0]; const id = x.identite || {}; const gb = (() => { try { return $('Appel du conducteur').first().json.garde_budget ?? null; } catch (e) { return null; } })(); const h = (x.historique || []).slice(-6).map(e => ({ quand: 'session', question: e.message, reponse: e.reponse })); return { v: 1, requete_id: 'cal-' + (x.t0 || Date.now()), session_id: id.session_fanzone, capacite: ap.capacite, but: ap.justification || null, chaine: [...(Array.isArray(x.chaine) ? x.chaine : []), 'conducteur'], profondeur: 1, profondeur_indicative: (x.lecture_code && x.lecture_code.registre) || 'bref', joueur: { fanzone_uuid: id.compte || null, joueur_id: id.joueur_id ?? null }, parametres: { message: (ap.parametres && ap.parametres.message) || x.message }, contexte: { historique_calendrier: h }, budget: { ms: 6000, appels_llm_max: 1 }, garde_budget: gb }; })() }}",
        includeOtherFields: false,
        options: {}
      }
    },
    {
      name: 'Calendrier (direct)',
      type: 'n8n-nodes-base.executeWorkflow',
      typeVersion: 1.1,
      position: [1080, -360],
      notes: 'Lot 1 / P2-B : appel direct de NILS ENGINE — Calendrier (court-circuite le relais Appels sur requête calendrier unique).',
      parameters: {
        workflowId: { __rl: true, value: 'YruyAHdECJrL0ir5', mode: 'id' },
        options: { waitForSubWorkflow: true }
      }
    },
    {
      name: 'Envelopper résultat Calendrier',
      type: 'n8n-nodes-base.set',
      typeVersion: 3.4,
      position: [1240, -360],
      notes: 'Lot 1 / P2-B : enveloppe la sortie CC-2 Calendrier au format attendu par Choisir la voie.',
      parameters: {
        mode: 'raw',
        jsonOutput: "={{ (() => { const x = $('Comprendre et sélectionner').first().json; const ap = x.appels[0]; return { resultats: [{ competence: 'calendrier', capacite: ap.capacite, cc2: $json }] }; })() }}",
        includeOtherFields: false,
        options: {}
      }
    },
    {
      name: 'Appels (initial)',
      type: 'n8n-nodes-base.set',
      typeVersion: 3.4,
      position: [1160, -220],
      notes: "Lot 1 / P2-B : point de convergence in-process (~1 ms) des branches Calendrier (direct) et Appels (routeur), préservant 100 % des références $('Appels (initial)') en aval.",
      parameters: {
        mode: 'manual',
        assignments: { assignments: [] },
        includeOtherFields: true,
        options: {}
      }
    }
  );

  // 7. Rewiring exact des connexions
  C['Comprendre et sélectionner (base)'] = { main: [[{ node: 'Appel calendrier ?', type: 'main', index: 0 }]] };
  C['Appel calendrier ?'] = { main: [[{ node: 'Garde calendrier parasite', type: 'main', index: 0 }], [{ node: 'Comprendre et sélectionner', type: 'main', index: 0 }]] };
  C['Garde calendrier parasite'] = { main: [[{ node: 'Comprendre et sélectionner', type: 'main', index: 0 }]] };
  C['Préparer la rédaction (carnet)'] = { main: [[{ node: 'Enrichir MNÉMO', type: 'main', index: 0 }]] };
  C['Enrichir MNÉMO'] = { main: [[{ node: 'Préparer la rédaction', type: 'main', index: 0 }]] };
  C['Des appels ?'].main[0] = [{ node: 'Calendrier seul ?', type: 'main', index: 0 }];
  C['Calendrier seul ?'] = { main: [[{ node: 'Préparer CC-1 Calendrier', type: 'main', index: 0 }], [{ node: 'Préparer les appels', type: 'main', index: 0 }]] };
  C['Préparer CC-1 Calendrier'] = { main: [[{ node: 'Calendrier (direct)', type: 'main', index: 0 }]] };
  C['Calendrier (direct)'] = { main: [[{ node: 'Envelopper résultat Calendrier', type: 'main', index: 0 }]] };
  C['Envelopper résultat Calendrier'] = { main: [[{ node: 'Appels (initial)', type: 'main', index: 0 }]] };
  C['Appels (routeur)'] = { main: [[{ node: 'Appels (initial)', type: 'main', index: 0 }]] };
  C['Appels (initial)'] = { main: [[{ node: 'Choisir la voie', type: 'main', index: 0 }]] };

  return out;
}

export function applyLot1OverlayCalendrier(wfRef) {
  const out = JSON.parse(JSON.stringify(wfRef));
  const C = out.connections;
  out.nodes.push(
    {
      name: 'Circuit court calendrier',
      type: 'n8n-nodes-base.set',
      typeVersion: 3.4,
      position: [120, -120],
      notes: 'Lot 1 / P2-A : parseur déterministe in-process (~1 ms) pour requêtes simples (département/région + période simple). Repli automatique vers OpenAI sur tout cas complexe ou ambigu.',
      parameters: {
        mode: 'raw',
        jsonOutput: "={{ (() => { const req = $('Lire la requête').first().json || {}; const raw = String(req.message || ''); const n = raw.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/[^a-z0-9'\\s]/g, ' ').replace(/\\s+/g, ' ').trim(); const histo = Array.isArray(req.historique) ? req.historique : []; const COMPLEXE = /\\b(scramble|stableford|stroke|score max|match|greensome|foursome|chapman|pro am|9 trous|18 trous|senior|dame|femme|jeune|grand prix|federal|resultat|depart|passe|passee|passees|janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|entre le|du \\d|mon club|autour de moi|suivante|page|par golf|seulement|uniquement|et en|et dans|aussi)\\b/; const mLieu = n.match(/\\b((?:dans le|dans la|dans les|en)\\s+(?:\\d{2,3}|[a-z][a-z' ]{2,30}))(?=\\s*(?:$|d ici|ce week|week end|cette semaine|ce mois|aujourd|demain|prochain))/); if (histo.length > 0 || COMPLEXE.test(n) || !mLieu) return { _court_circuit: false }; const periode = /\\bce week ?end\\b/.test(n) ? 'ce_week_end' : /\\bweek ?end prochain\\b/.test(n) ? 'week_end_prochain' : /\\baujourd.?hui\\b/.test(n) ? 'aujourdhui' : /\\bcette semaine\\b/.test(n) ? 'cette_semaine' : /\\bsemaine prochaine\\b/.test(n) ? 'semaine_prochaine' : /\\bce mois\\b/.test(n) ? 'ce_mois' : /\\bmois prochain\\b/.test(n) ? 'mois_prochain' : '30_jours'; const args = { perimetre: 'tous', periode, lieu: mLieu[1].trim(), intention: 'lister' }; return { _court_circuit: true, output: [{ type: 'function_call', name: 'chercher_calendrier', arguments: JSON.stringify(args) }], usage: { input_tokens: 0, output_tokens: 0 } }; })() }}",
        includeOtherFields: false,
        options: {}
      }
    },
    {
      name: 'Circuit court ?',
      type: 'n8n-nodes-base.if',
      typeVersion: 2.2,
      position: [280, -120],
      notes: 'Lot 1 / P2-A : true -> Appel calendrier1 direct (0 appel OpenAI) ; false -> Paramètres calendrier1 -> OpenAI.',
      parameters: {
        conditions: {
          options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
          conditions: [{ id: 'cc1', leftValue: '={{ $json._court_circuit === true }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }],
          combinator: 'and'
        },
        options: {}
      }
    }
  );
  C['Mémoire'] = { main: [[{ node: 'Circuit court calendrier', type: 'main', index: 0 }]] };
  C['Circuit court calendrier'] = { main: [[{ node: 'Circuit court ?', type: 'main', index: 0 }]] };
  C['Circuit court ?'] = { main: [[{ node: 'Appel calendrier1', type: 'main', index: 0 }], [{ node: 'Paramètres calendrier1', type: 'main', index: 0 }]] };
  out.settings = { ...(out.settings || {}), callerPolicy: 'workflowsFromAList', callerIds: 'o0MVV1XOixXN3S18,MY2fCy2AQSrpmdli' };
  return out;
}

export function applyLot1OverlayBanc(wfRef) {
  const out = JSON.parse(JSON.stringify(wfRef));
  const C = out.connections;
  const replaceNode = (name, replacement) => {
    const idx = out.nodes.findIndex(n => n.name === name);
    if (idx === -1) throw new Error('Node absent: ' + name);
    out.nodes[idx] = { ...replacement, name };
  };
  out.nodes.push({
    name: 'MNÉMO actif ?',
    type: 'n8n-nodes-base.if',
    typeVersion: 2.2,
    position: [340, 96],
    notes: 'Lot 1 / P3 : évite la requête SQL EOS MNÉMO en Mode A (mnemo_lecture_active=false) ou panne simulée.',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'strict', version: 2 },
        conditions: [{ id: 'ma1', leftValue: '={{ $json.mnemo_lecture_active === true && $json.simuler_panne_mnemo !== true }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }],
        combinator: 'and'
      },
      options: {}
    }
  });
  replaceNode('Injecter MNÉMO', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [640, 96],
    notes: 'Lot 1 / P3 : converti en Edit Fields in-process (~1 ms au lieu de 340 ms Task Runner). Sortie identique.',
    parameters: {
      mode: 'raw',
      jsonOutput: "={{ (() => { const p = $('Préparer tour QUALYS').first().json; const msMnemo = Math.max(0, Date.now() - (p.t_mnemo || Date.now())); const raw = $json || {}; let r = null; try { r = raw && raw.r ? (typeof raw.r === 'string' ? JSON.parse(raw.r) : raw.r) : null; } catch (_) { r = null; } const panne = p.simuler_panne_mnemo === true || (p.mnemo_lecture_active === true && (!r || typeof r !== 'object' || raw.error !== undefined)); const exploitable = p.mnemo_lecture_active === true && !panne && !p.oubli_detecte && r && (r.status === 'ready' || r.status === 'refreshed_after_forgetting') && typeof r.contenu_naturel === 'string' && r.contenu_naturel.trim().length > 0; const appel = JSON.parse(JSON.stringify(p.appel)); if (exploitable) { const fiche = appel.identite && appel.identite.joueur_id; appel.session.faits = Array.isArray(appel.session.faits) ? appel.session.faits : []; appel.session.faits.push({ cle: 'connaissance_individuelle_mnemo', seq: (appel.session.seq || 1) + 1, fiche, source: 'mnemo', valeur: r.contenu_naturel.trim(), tour_id: appel.tour_id }); } const mnemoMeta = { actif: p.mnemo_lecture_active, simuler_panne: p.simuler_panne_mnemo, player_pseudo_id: p.player_pseudo_id, oubli_detecte: p.oubli_detecte, panne_effective: panne && p.mnemo_lecture_active, disponible: exploitable, status: !p.mnemo_lecture_active ? 'disabled' : (panne ? 'indisponible' : (p.oubli_detecte ? 'invalidated_pending_forgetting' : String((r && r.status) || 'empty'))), invalidation_seq: r && Number.isInteger(r.invalidation_seq) ? r.invalidation_seq : 0, updated_at: (r && r.updated_at) || null, duree_ms: p.mnemo_lecture_active ? msMnemo : 0 }; return { ...p, appel, mnemo_meta: mnemoMeta }; })() }}",
      includeOtherFields: false,
      options: {}
    }
  });
  replaceNode('Injecter JEV', {
    type: 'n8n-nodes-base.set',
    typeVersion: 3.4,
    position: [960, 0],
    notes: 'Lot 1 / P3 : converti en Edit Fields in-process (~1 ms au lieu de 580-760 ms Task Runner). Sortie identique.',
    parameters: {
      mode: 'raw',
      jsonOutput: "={{ (() => { const p = $('Injecter MNÉMO').first().json; const jev = $json || null; const qual = jev && jev.qualifie === true ? jev : null; return { ...p.appel, v04: { ...p.appel.v04, qualification: qual } }; })() }}",
      includeOtherFields: false,
      options: {}
    }
  });
  C['Préparer tour QUALYS'] = { main: [[{ node: 'MNÉMO actif ?', type: 'main', index: 0 }]] };
  C['MNÉMO actif ?'] = { main: [[{ node: 'Lire synthèse MNÉMO', type: 'main', index: 0 }], [{ node: 'Injecter MNÉMO', type: 'main', index: 0 }]] };
  return out;
}
