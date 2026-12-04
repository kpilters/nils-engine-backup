// NILS — Conducteur v0.1.9 (banc T7) — Sortie : réponse au contrat FanZone (outil « repondre » de l'agent) + delta T3 + journal + traces.
// T7 (S1) : journal enrichi pour la supervision (jetons par étape et modèle réellement utilisé, cache, latences détaillées, versions,
// reprises/replis/fidélité en motifs normalisés, identité minimisée) ; plus aucun tarif dans le code : le coût se calcule en base (ia_tarifs).
// Le conducteur N'ÉCRIT RIEN : il rend un delta ; l'orchestrateur (au banc : le banc) le valide par nils_tour_valider (T3).
const x = $('Comprendre et sélectionner').first().json;
const t_fin = Date.now();
const essai = f => { try { return f(); } catch (e) { return null; } };
const voie = essai(() => $('Choisir la voie').first().json.voie) || 'redaction';
const res1 = essai(() => $('Appels (initial)').first().json.resultats) || [];
const res2 = essai(() => $('Appels (complément)').first().json.resultats) || [];
const compl = essai(() => $('Complément ?').first(0, 0).json) || null;
const v1 = essai(() => $('Contrôle du conducteur').first(0, 0).json);
const v2 = essai(() => $('Contrôle du conducteur').first(0, 1).json);
const prep = essai(() => $('Préparer').first().json);
// T7 (S1) : une entrée par étape LLM du conducteur, avec le modèle RENDU PAR L'API (champ model de la réponse) et les quatre types de jetons
// facturables (entrée, lecture de cache, écriture de cache, sortie ; écriture de cache détaillée 5 min / 1 h quand l'API la donne).
const jet = u => u ? { entree: u.input_tokens ?? null, cache_lecture: u.cache_read_input_tokens ?? null, cache_ecriture: u.cache_creation_input_tokens ?? null,
  cache_ecriture_5m: (u.cache_creation || {}).ephemeral_5m_input_tokens ?? null, cache_ecriture_1h: (u.cache_creation || {}).ephemeral_1h_input_tokens ?? null, sortie: u.output_tokens ?? null } : null;
const etapes = [];
for (const k of [0, 1]) { const r = essai(() => $('Rédaction NILS (Claude)').first(0, k).json) || essai(() => $('Adapter la réponse OpenAI (rédaction)').first(0, k).json); if (!r || !r.usage) continue;
  const cpt = essai(() => $('Complément ?').first(0, k).json) || {};
  etapes.push({ type: 'etape', etape: k === 0 ? 'redaction' : 'redaction_complement', modele: r.model || null, modele_source: r.model ? 'api' : 'absent', mesure: true, jetons: jet(r.usage), duree_ms: cpt.redaction_ms ?? null, empreintes_prompt: essai(() => $('Requête OpenAI (rédaction)').first(0, k).json.empreintes) || null }); }
{ const r = essai(() => $('Reprise (Claude)').first(0, 0).json) || essai(() => $('Adapter la réponse OpenAI (reprise)').first(0, 0).json); if (r && r.usage) { const t1 = essai(() => $('Préparer la reprise').first(0, 0).json.t_reprise_debut);
  etapes.push({ type: 'etape', etape: 'reprise', modele: r.model || null, modele_source: r.model ? 'api' : 'absent', mesure: true, jetons: jet(r.usage), duree_ms: t1 ? Date.now() - t1 : null, empreintes_prompt: essai(() => $('Requête OpenAI (reprise)').first(0, 0).json.empreintes) || null }); } }
// Empreintes de TOUTES les requêtes construites (même si l'appel a échoué) : prompt complet réellement transmis à GPT, par appel.
const empreintesRequetes = [0, 1, 2].map(k => essai(() => { const j = $('Requête OpenAI (rédaction)').first(0, k).json; return { etape: k === 0 ? 'redaction' : 'redaction_' + k, empreintes: j.empreintes, config: j.config }; })).concat([essai(() => { const j = $('Requête OpenAI (reprise)').first(0, 0).json; return { etape: 'reprise', empreintes: j.empreintes, config: j.config }; })]).filter(Boolean);
const tok = etapes.reduce((s, e) => ({ in: s.in + (e.jetons.entree || 0), cache_lu: s.cache_lu + (e.jetons.cache_lecture || 0), cache_ecrit: s.cache_ecrit + (e.jetons.cache_ecriture || 0), out: s.out + (e.jetons.sortie || 0) }), { in: 0, cache_lu: 0, cache_ecrit: 0, out: 0 });
// une entrée par appel de compétence (jetons et modèle rendus par la compétence ; « declare » quand la compétence ne transmet pas son modèle)
const tiers = [...res1, ...res2].map(r => ({ type: 'competence', capacite: r.capacite, competence: r.competence || null, fixture: !!(r.cc2 || {}).fixture, statut: (r.cc2 || {}).statut, duree_ms: r.duree_ms, motif: r.motif || null, complement: !!r.complement,
  identite: r.identite_controle || null, modele: r.modele || null, modele_source: r.modele_source || null, mesure: r.jetons_mesures === true, jetons: r.jetons || null, appels_llm: r.appels_llm ?? null,
  haiku_in: (((r.cc2 || {}).trace) || {}).tokens_in || 0, haiku_out: (((r.cc2 || {}).trace) || {}).tokens_out || 0 }));
let fz, statut = 'ok', bloquants = [], flags = [], controle = [], outil = null;
if (!x.valide) {
  statut = 'refus';
  fz = { type: 'sans_reponse', reponse: "Je n'ai pas réussi à te répondre cette fois. Reformule ta question en une ou deux phrases, et on repart.", choix: [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [] };
} else if (voie === 'directe') {
  const cal = res1.find(r => r.competence === 'calendrier').cc2;
  fz = { type: 'donnees', reponse: cal.texte_valide.texte, choix: cal.texte_valide.choix || [], passages_utilises: [], chiffres_utilises: [], sujet_compris: null, sujets: [] };
} else {
  const v = v2 || v1 || {};
  outil = v.bloc_outil && v.bloc_outil.input ? v.bloc_outil.input : null;
  statut = v.decision === 'repondu' ? 'ok' : 'echec';
  bloquants = v.bloquants || []; flags = v.flags || []; controle = [...((v1 || {}).controle_conducteur || []), ...((v2 || {}).controle_conducteur || [])];
  fz = { type: v.type_reponse || (outil && outil.type) || 'sans_reponse', reponse: v.reponse, choix: v.choix || [], passages_utilises: v.passages_utilises || [], chiffres_utilises: v.chiffres_utilises || [], sujet_compris: v.sujet_compris || null, sujets: v.sujets || [] };
}
// Delta : opérations sûres du code + opérations de la rédaction (nettoyées). Jamais d'élément non objet (T3 lève une erreur sur un scalaire).
const OPS = ['fait', 'corriger', 'preference', 'decision', 'question', 'repondre', 'conseil'];
const court = (s, n) => String(s ?? '').slice(0, n);
const valeur = v => (v === null || ['string', 'number', 'boolean'].includes(typeof v)) ? (typeof v === 'string' ? court(v, 300) : v) : (Array.isArray(v) ? v.slice(0, 10).map(z => typeof z === 'string' ? court(z, 80) : z) : JSON.parse(court(JSON.stringify(v), 400).replace(/…$/, '') || 'null'));
const delta = [...x.ops_code];
const dejaCode = (o) => delta.some(d => d.op === o.op && d.cle && d.cle === o.cle);
const modele = statut === 'ok' && outil && Array.isArray(outil.delta) ? outil.delta : [];
for (const o of modele) {
  if (!o || typeof o !== 'object' || !OPS.includes(o.op)) continue;
  const c = { op: o.op };
  if (o.cle !== undefined) { if (!/^[a-z_]{2,40}$/.test(String(o.cle))) continue; c.cle = String(o.cle); }
  if (o.valeur !== undefined) { try { c.valeur = valeur(o.valeur); } catch (e) { continue; } }
  if (o.id !== undefined) c.id = court(o.id, 60);
  if (o.texte !== undefined) c.texte = court(o.texte, 300);
  if (o.question_id !== undefined) c.question_id = court(o.question_id, 60);
  if (o.nature !== undefined) c.nature = o.nature === 'refus' ? 'refus' : 'decision';
  if (['fait', 'corriger', 'preference'].includes(c.op) && (!c.cle || dejaCode(c) || (c.cle === 'index' && delta.some(d => d.cle === 'index')))) continue;
  if (c.op === 'decision' && c.nature === 'refus' && delta.some(d => d.op === 'decision' && d.nature === 'refus')) continue;
  if (['decision', 'question', 'conseil'].includes(c.op) && !c.id) c.id = c.op[0] + '-' + (x.tour_id ?? 'x') + '-' + delta.length;
  if (x.sujet_id != null && ['question', 'conseil'].includes(c.op)) c.sujet_id = x.sujet_id;
  delta.push(c);
}
// une question finale est gardée comme question ouverte (pour ne pas la reposer) ; un conseil donné est gardé (pour ne pas le redonner)
if (statut === 'ok' && /\?\s*$/.test(fz.reponse || '') && !delta.some(d => d.op === 'question')) delta.push({ op: 'question', id: 'q-' + (x.tour_id ?? 'x'), texte: court((fz.reponse.match(/[^.!?\n]*\?\s*$/) || [''])[0].trim(), 200), sujet_id: x.sujet_id ?? undefined });
if (statut === 'ok' && fz.type === 'conseil' && !delta.some(d => d.op === 'conseil')) delta.push({ op: 'conseil', id: 'c-' + (x.tour_id ?? 'x'), texte: court(fz.reponse.split(/(?<=[.!?])\s+/)[0], 200), sujet_id: x.sujet_id ?? undefined });
// Une question de diagnostic EOS (kg_consulter) est gardée avec ses réponses possibles et le parcours (symptôme, causes, questions posées) :
// au tour suivant, la réponse du golfeur fait avancer LE MÊME parcours. v0.1.2 (D3) : elle remplace la question que la rédaction aurait
// notée sous le même identifiant (sinon le parcours était perdu). Un exercice servi est gardé comme fait (eos_exercice_<secteur>).
const secteurDe = code => /^PUT/.test(String(code || '')) ? 'putting' : (/^PJ/.test(String(code || '')) ? 'petit_jeu' : 'autre');
const appelsTour = [...x.appels, ...(compl && compl.complement && compl.complement.appel ? [compl.complement.appel] : [])].filter(a => a.capacite === 'eos.consulter');   // v0.1.4 : l'appel du complément est dans complement.appel
const S0 = x.session || {};
for (const r of [...res1, ...res2]) {
  const c = r.cc2 || {}, q = c.resultat || {};
  if (statut !== 'ok' || r.capacite !== 'eos.consulter' || c.statut !== 'ok') continue;
  const pr = ((r.complement ? appelsTour.find(a => a.complement) : appelsTour.find(a => !a.complement)) || appelsTour[0] || { parametres: {} }).parametres || {};
  if (q.action === 'question' && q.question_id && /\?/.test(fz.reponse || '')) {   // v0.1.4 : la question peut ne pas être la dernière phrase
    for (let i = delta.length - 1; i >= 0; i--) if (delta[i].op === 'question' && (delta[i].id === q.question_id || delta[i].id === 'q-' + (x.tour_id ?? 'x'))) delta.splice(i, 1);
    delta.push({ op: 'question', id: q.question_id, cle: 'eos_diagnostic', texte: court(q.libelle, 200), reponses: (q.reponses || []).slice(0, 6), symptome: pr.symptome || null, intention: pr.intention || 'sentrainer', posees: pr.questions_posees || [], causes_precedentes: pr.causes || null, secteur: secteurDe(pr.symptome) });
  } else if (q.action === 'exercice' && q.exercice && q.exercice.id) {
    const sect = secteurDe(pr.symptome);
    delta.push({ op: 'fait', cle: 'eos_exercice_' + sect, valeur: { id: q.exercice.id, nom: court(q.exercice.nom, 80), cause: q.cause || null, prudente: !!q.hypothese_prudente, parametres: { intention: pr.intention || 'sentrainer', symptome: pr.symptome || null, causes: pr.causes || null, questions_posees: pr.questions_posees || [] } } });
    for (const oq of (Array.isArray(S0.questions) ? S0.questions : [])) if (oq && oq.cle === 'eos_diagnostic' && (oq.reponse === undefined || oq.reponse === null) && (oq.secteur || secteurDe(oq.symptome)) === sect && !delta.some(d => d.op === 'repondre' && d.question_id === oq.id)) delta.push({ op: 'repondre', question_id: oq.id, valeur: 'exercice servi : ' + court(q.exercice.nom, 60) });
  }
}
// v0.1.3 (M2) : une carte analysée est gardée (sa date), pour qu'un « revenons à ma carte » rappelle la même analyse
// L3C : contrat nils.m2.carte — date = date_analysee ; ok ou partiel (fiabilité faible) gardés ; jamais de chiffre dans l'état (la carte se relit)
for (const r of [...res1, ...res2]) { const c = r.cc2 || {}; if (statut === 'ok' && r.capacite === 'data.analyse_carte' && ['ok', 'partiel'].includes(c.statut) && c.resultat) delta.push({ op: 'fait', cle: 'derniere_analyse_carte', valeur: { date: c.resultat.date_analysee || ((c.resultat.carte || {}).date) || null, fixture: !!c.fixture } }); }
for (const d of delta) if (d.sujet_id === undefined) delete d.sujet_id;
// T7 (étanchéité) : chaque élément d'état écrit pour une identité autorisée porte sa fiche ; la fiche active est gardée,
// pour qu'un état ou un historique ne soit jamais réutilisé avec une autre fiche (contrôlé par « Lire l'appel »).
const sceau = (x.identite || {}).data_autorisee ? (x.identite.sceau || null) : null;
if (sceau && sceau.joueur_id) { for (const d of delta) d.fiche = sceau.joueur_id; delta.push({ op: 'fait', cle: 'fiche_active', valeur: sceau.joueur_id, source: 'conducteur', fiche: sceau.joueur_id }); }
const duree = t_fin - x.t0;
const compl2 = essai(() => $('Complément ?').first(0, 1).json);
const redaction_ms = (compl ? compl.redaction_ms : 0) + (compl2 ? compl2.redaction_ms : 0);
// T7 (S1) : versions du conducteur, des enveloppes et des contrats ; identité minimisée (aucun identifiant de compte ni de joueur au journal) ;
// motifs normalisés (reprise, repli, fidélité, complément, identité, étanchéité) lisibles par la supervision.
const VERSIONS = { conducteur: 'nils.conducteur@0.3.1', moteur: (() => { try { return String($('Appel du conducteur').first().json.moteur_cognitif || 'anthropic'); } catch (e) { return 'anthropic'; } })(), workflow: (() => { try { return { id: $workflow.id, nom: $workflow.name }; } catch (e) { return null; } })(),
  appels: 'nils.conducteur.appels@0.1.12', contrats: ['cc1@1', 'cc2@1', 'nils.m2.carte@1.0.0', 'appel_conducteur@0'], consigne: 'consigne_conducteur@v1', d0_sha256: 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3', couche_core_sha256: '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035', config_gpt: { modele: 'gpt-6.2-sol', effort: 'medium', max_output_tokens: 4000 }, empreintes_requetes: empreintesRequetes };
const idt = x.identite || {};
const identiteMin = { contexte: idt.contexte || x.contexte || null, mode: idt.mode || null, data_autorisee: !!idt.data_autorisee, motif: idt.motif || null, sceau: !!idt.sceau, est_moi: idt.sceau ? !!idt.sceau.est_moi : null };
const ctlCodes = [...(essai(() => $('Contrôle du conducteur').first(0, 0).json.controle_codes) || []).map(c => ({ c, p: 1 })), ...(essai(() => $('Contrôle du conducteur').first(0, 1).json.controle_codes) || []).map(c => ({ c, p: 2 }))];
const ctlSev = [...(essai(() => $('Contrôle du conducteur').first(0, 0).json.controle_severites) || []), ...(essai(() => $('Contrôle du conducteur').first(0, 1).json.controle_severites) || [])];
const motifsNorm = [];
if (v2) motifsNorm.push('reprise:' + (ctlCodes.filter(z => z.p === 1).map(z => z.c).join('+') || 'valider'));
ctlCodes.forEach((z, i) => { if (ctlSev[i] === 'fidelite') motifsNorm.push('fidelite:' + z.c + (z.p === 2 ? ':apres_reprise' : '')); else motifsNorm.push('forme:' + z.c + (z.p === 2 ? ':apres_reprise' : '')); });
if (flags.includes('repli_factuel_carte')) motifsNorm.push('repli:factuel_carte');
if (statut === 'echec' && !flags.includes('repli_factuel_carte')) motifsNorm.push('repli:sans_reponse');
if (statut === 'refus') motifsNorm.push('refus:' + ((x.erreurs || [])[0] || 'appel_invalide'));
for (const r of [...res1, ...res2]) { if (r.complement) motifsNorm.push('complement:' + r.capacite); if (r.identite_controle === 'incoherente') motifsNorm.push('identite:incoherente:' + r.capacite); if (r.motif === 'melange_fixture_reel') motifsNorm.push('etancheite:melange_fixture_reel:' + r.capacite); }
if (!idt.data_autorisee && idt.motif && idt.mode !== 'aucune') motifsNorm.push('identite:' + idt.motif);
for (const e of (x.etancheite || [])) motifsNorm.push('etancheite:' + e);
return [{ json: {
  v: 1, session_id: x.session_id, tour_id: x.tour_id, jeton: x.jeton, version: x.version, statut,
  reponse_fanzone: fz,
  delta,
  journal: { moteur: 'conducteur', methode: voie === 'directe' ? 'calendrier_direct' : (res2.length ? 'redaction_complement' : 'redaction'), domaine: x.lecture_code.theme,
    motifs: [...flags, ...bloquants.map(b => 'bloquant:' + String(b).slice(0, 60)), ...motifsNorm],
    ui_type: fz.type, duree_ms: duree, lecture: { ...x.lecture_code, versions: VERSIONS, identite: identiteMin, etancheite: x.etancheite || [], redaction_ms, registre: outil ? outil.registre : (voie === 'directe' ? 'bref' : null) },
    plan: x.appels.map(a => a.capacite), appels: [...tiers, ...etapes] },
  traces: { registre_suggere: x.lecture_code.registre, registre: outil ? outil.registre : (voie === 'directe' ? 'bref' : null), besoins: x.appels.map(a => ({ capacite: a.capacite, justification: a.justification })), refuses: x.refuses,
    complement: compl ? compl.complement : null, appels: tiers, redaction_ms, reprise: !!v2, controle_conducteur: controle, bloquants,
    tokens: tok, etapes, duree_ms: duree, versions: VERSIONS, similarite_max: (v2 || v1 || {}).similarite_max ?? null, identite: { mode: x.identite.mode, data_autorisee: x.identite.data_autorisee, motif: x.identite.motif } }
} }];
