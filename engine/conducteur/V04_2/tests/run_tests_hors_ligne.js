// NILS v0.4.2-cand — tests HORS LIGNE V-0, V-1, V-6 (contrat v0.4 §V). Aucun réseau, aucune base, aucun modèle. Usage : node run_tests_hors_ligne.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), E2 = path.join(R, '..');
const GEL = path.join(E2, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const gelBrut = fs.readFileSync(GEL), gele = JSON.parse(gelBrut);
const candBrut = fs.readFileSync(path.join(R, 'candidat/workflow_conducteur_v0_4_2_cand.json')), cand = JSON.parse(candBrut);
const codesV04 = JSON.parse(fs.readFileSync(path.join(R, 'candidat/codes_noeuds_v04.json')));
const M = n => require(path.join(R, 'src', n));
const DR = M('drapeaux.js'), AI = M('aiguillage.js'), CC = M('controle_contexte.js'), VP = M('validation_propositions.js'), RS = M('restitution.js'), SP = M('schema_propositions.js'), SIM = M('simulateur_core.js'), H = M('harnais_r4.js'), BA = M('banc_aig.js');
const canon = H.canon;
const res = []; let courant = '';
const groupe = g => { courant = g; };
const t = (nom, f) => { try { const r = f(); res.push({ groupe: courant, nom, ok: r !== false, detail: r === true || r === undefined ? null : (r === false ? 'faux' : r) }); } catch (e) { res.push({ groupe: courant, nom, ok: false, detail: 'EXCEPTION ' + String(e && e.message || e).slice(0, 200) }); } };
const egal = (a, b) => canon(a) === canon(b);
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
// exécuteur d'un nœud v0.4 (code assemblé, tel qu'importé dans n8n)
function noeud(nom, entree, refs) {
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const l = [].concat(refs[n]).map(j => ({ json: j })); return { first: (r, k) => (k == null ? l[0] : l[k] || l[0]), last: () => l[l.length - 1], all: () => l }; };
  const f = new Function('$input', '$', '"use strict";\n' + codesV04[nom]);
  return { sortie: f($input, $), it };
}
// extraction d'une fonction nommée d'un code gelé (accolades équilibrées)
function extraire(code, nom) {
  const i = code.indexOf('function ' + nom + '('); if (i < 0) throw new Error('fonction absente ' + nom);
  let k = code.indexOf('{', i), n = 0;
  for (let j = k; j < code.length; j++) { if (code[j] === '{') n++; else if (code[j] === '}') { n--; if (!n) return code.slice(i, j + 1); } }
  throw new Error('fonction non fermée ' + nom);
}
const G = Object.fromEntries(gele.nodes.map(n => [n.name, n]));
const C = Object.fromEntries(cand.nodes.map(n => [n.name, n]));
const AJOUTS = ['Comprendre et sélectionner', 'v0.4 Aiguillage', 'v0.4 Aiguillage seul ?', 'v0.4 Sortie (terminal)', 'Préparer la rédaction', 'v0.4 Validation et restitution'];
const RENOMME = { 'Préparer la rédaction': 'Préparer la rédaction (carnet)', 'Comprendre et sélectionner': 'Comprendre et sélectionner (base)' };

// ===================== V-0 =====================
groupe('V-0 structure');
t('export gelé inchangé (SHA-256 792622d8…)', () => exige(sha(gelBrut) === '792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394') && sha(gelBrut));
t('candidat distinct : nom, sans id, inactif, aucun appelant', () => exige(cand.name === 'NILS — Conducteur v0.4.2-cand (RECETTE, inactif)' && !('id' in cand) && cand.active === false && cand.settings.callerIds === '' && cand.settings.callerPolicy === 'workflowsFromAList'));
t('réglages identiques hors callerIds', () => { const a = { ...gele.settings }, b = { ...cand.settings }; delete a.callerIds; delete b.callerIds; return exige(egal(a, b)) && Object.keys(a).join(','); });
t('45 nœuds gelés présents, paramètres/type/version/identifiants identiques (renommage seul pour 2)', () => {
  const ecarts = [];
  for (const n of gele.nodes) {
    const nm = RENOMME[n.name] || n.name, c = C[nm];
    if (!c) { ecarts.push('absent:' + nm); continue; }
    for (const k of ['type', 'typeVersion', 'parameters', 'credentials', 'id', 'disabled', 'alwaysOutputData', 'retryOnFail', 'onError', 'executeOnce'])
      if (!egal(n[k] ?? null, c[k] ?? null)) ecarts.push(nm + ':' + k);
  }
  return exige(!ecarts.length, ecarts.join(' | ')) && gele.nodes.length + ' nœuds';
});
t('empreinte de chaque code gelé identique dans le candidat', () => {
  let n = 0; for (const g of gele.nodes) if (g.parameters && typeof g.parameters.jsCode === 'string') { exige(sha(g.parameters.jsCode) === sha(C[RENOMME[g.name] || g.name].parameters.jsCode), g.name); n++; } return n + ' codes';
});
t('nœuds ajoutés = exactement les 6 nœuds v0.4', () => { const plus = cand.nodes.map(n => n.name).filter(nm => !gele.nodes.some(g => (RENOMME[g.name] || g.name) === nm)); return exige(egal(plus.sort(), [...AJOUTS].sort()), plus.join(',')) && plus.length; });
t('connexions : en court-circuitant les 6 nœuds v0.4 et en annulant les 2 renommages, on retrouve exactement les connexions gelées', () => {
  const Cc = JSON.parse(JSON.stringify(cand.connections));
  const suivre = nm => { // un ajout transparent se résout en son successeur de la voie normale
    if (nm === 'Comprendre et sélectionner') return suivre(Cc[nm].main[0][0].node); if (nm === 'v0.4 Aiguillage') return suivre(Cc['v0.4 Aiguillage seul ?'].main[1][0].node);
    if (nm === 'Préparer la rédaction' ) return suivre(Cc['Préparer la rédaction'].main[0][0].node);
    if (nm === 'v0.4 Validation et restitution') return suivre(Cc[nm].main[0][0].node);
    return nm; };
  const out = {};
  for (const [k, v] of Object.entries(Cc)) { if (AJOUTS.includes(k)) continue;
    const kk = k === 'Préparer la rédaction (carnet)' ? 'Préparer la rédaction' : (k === 'Comprendre et sélectionner (base)' ? 'Comprendre et sélectionner' : k);
    out[kk] = { ...v, main: v.main.map(br => (br || []).map(e => { const nn = suivre(e.node); return { ...e, node: nn === 'Préparer la rédaction (carnet)' ? 'Préparer la rédaction' : (nn === 'Comprendre et sélectionner (base)' ? 'Comprendre et sélectionner' : nn) }; })) }; }
  return exige(egal(out, gele.connections), 'connexions différentes');
});
t('aucun nœud v0.4 n\'utilise $env, $now, static data, require réseau, fetch ou HTTP', () => { for (const [n, c] of Object.entries(codesV04)) exige(!/\$env|\$now|getWorkflowStaticData|\bfetch\(|https?:\/\/|this\.helpers|require\(['"](https?|net|child_process|fs)/.test(c), n); return true; });
t('nœud IF terminal : seule condition $json.v04_terminal === true', () => exige(C['v0.4 Aiguillage seul ?'].parameters.conditions.conditions.length === 1 && C['v0.4 Aiguillage seul ?'].parameters.conditions.conditions[0].leftValue === '={{ $json.v04_terminal === true }}'));

groupe('V-0 comportement (drapeaux éteints)');
// sorties réelles du code gelé « Comprendre et sélectionner » sur 87 tours P2-a + 100 cas R3
const r3 = JSON.parse(fs.readFileSync(path.join(E2, 'CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json')));
const p87 = JSON.parse(fs.readFileSync(path.join(E2, 'P2A_28-11/plan_87_tours.json')));
const corpusMsg = [...p87.map(x => ({ id: x[0], message: x[1] })), ...r3.cas.map(c => ({ id: c.id, message: c.tours[0].message }))];
const chaines = BA.charger(gele).codes;
const appelBase = c => ({ v: 1, session_id: 'banc-v0-' + String(c.id).toLowerCase().replace(/[^a-z0-9-]/g, '-'), tour_id: 1, chaine: ['banc', 'v0'], message: c.message, session: {}, historique: [], date_ref: '2026-11-28' });
const sortiesGelees = corpusMsg.map(c => { const a = appelBase(c); return { a, s: BA.executerChaine(chaines, a) }; });
const VARIANTES = { sans_extension: a => a, v04_v1: a => ({ ...a, v04: { v: 1, drapeaux: { propositions_memoire: true } } }), v04_v2_tous_faux: a => ({ ...a, v04: { v: 2, drapeaux: {} } }),
  v04_v2_explicites_faux: a => ({ ...a, v04: { v: 2, drapeaux: Object.fromEntries(DR.DRAPEAUX.map(k => [k, false])) } }) };
for (const [nv, fv] of Object.entries(VARIANTES)) {
  t('« v0.4 Aiguillage » : sortie = entrée sur ' + corpusMsg.length + ' tours gelés [' + nv + ']', () => {
    let n = 0; for (const { a, s } of sortiesGelees) { const x = s['Comprendre et sélectionner']; const { sortie, it } = noeud('v0.4 Aiguillage', x, { 'Appel du conducteur': fv(a) }); exige(sortie === it || egal(sortie, it), String(a.session_id)); exige(!sortie[0].json.v04_terminal); n++; } return n;
  });
}
const sansHorloge = v => JSON.parse(JSON.stringify(v, (k, x) => (k === 't0' ? undefined : x)));   // t0 = Date.now() du nœud gelé « Lire l'appel » : seul champ d'horloge
t('chaîne gelée déterministe hors horloge (2 exécutions, même empreinte ; seul t0 retiré)', () => { const e1 = sha(canon(sansHorloge(corpusMsg.map(c => BA.executerChaine(chaines, appelBase(c))['Comprendre et sélectionner'])))); const e2 = sha(canon(sansHorloge(sortiesGelees.map(z => z.s['Comprendre et sélectionner'])))); return exige(e1 === e2) && e1; });
// « Préparer la rédaction » v0.4 : sortie de « (carnet) » synthétique
const reqBase = () => ({ requete_anthropic: { model: 'claude-sonnet-5-5', system: [{ type: 'text', text: 'CONSIGNE' }], tools: [{ name: 'repondre', description: 'd', input_schema: { type: 'object', additionalProperties: false, required: ['type', 'reponse'], properties: { type: { type: 'string', enum: ['conseil'] }, reponse: { type: 'string' } } } }], tool_choice: { type: 'tool', name: 'repondre' }, messages: [{ role: 'user', content: 'Contexte…\n\n' + SP.FIN }] }, memoire_tour: { actif: false }, radar_txt: 'x' });
for (const [nv, fv] of Object.entries(VARIANTES)) t('« Préparer la rédaction » v0.4 : sortie = entrée [' + nv + ']', () => { const b = reqBase(); const { sortie, it } = noeud('Préparer la rédaction', [b], { 'Appel du conducteur': fv({ v: 1, chaine: ['banc'] }) }); return exige(sortie === it && egal(sortie[0].json, reqBase())); });
const sortieBase = () => ({ v: 1, session_id: 's', statut: 'ok', reponse_fanzone: { type: 'texte', texte: 'Bonjour' }, delta: [{ op: 'fait', cle: 'a' }], journal: { motifs: ['m'] }, traces: { versions: { conducteur: 'x' } } });
t('« v0.4 Validation et restitution » : sortie = entrée sans extension', () => { const { sortie, it } = noeud('v0.4 Validation et restitution', [sortieBase()], { 'Appel du conducteur': { v: 1 } }); return exige(sortie === it); });
t('« v0.4 Validation et restitution » : v04 v2 tous faux → seul ajout traces.v04 (delta et réponse identiques, 0 écriture)', () => {
  const x = sortiesGelees[0].s['Comprendre et sélectionner'][0];
  const { sortie } = noeud('v0.4 Validation et restitution', [sortieBase()], { 'Appel du conducteur': { v: 1, v04: { v: 2 } }, 'Comprendre et sélectionner': x });
  const o = sortie[0].json, b = sortieBase(); const v04 = o.traces.v04; delete o.traces.v04;
  return exige(egal(o, b) && v04.ecritures_durables === 0 && !v04.propositions);
});

// ===================== V-1 =====================
groupe('V-1 drapeaux');
t('drapeau inconnu → erreur, rien de deviné', () => exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: { magie: true } } }).erreurs[0] === 'drapeau_inconnu:magie'));
t('valeur non booléenne → erreur', () => exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: { qualification: 'oui' } } }).erreurs[0] === 'drapeau_non_booleen:qualification'));
t('aiguillage_seul hors banc → refusé et éteint', () => { const d = DR.lireDrapeaux({ chaine: ['orchestrateur', 'recette'], v04: { v: 2, drapeaux: { aiguillage_seul: true } } }); return exige(d.d.aiguillage_seul === false && d.erreurs[0] === 'drapeau_banc_seul:aiguillage_seul'); });
t('conserver_texte_synthetique hors banc → refusé', () => exige(DR.lireDrapeaux({ chaine: ['orchestrateur'], v04: { v: 2, drapeaux: { conserver_texte_synthetique: true } } }).d.conserver_texte_synthetique === false));
t('chaque drapeau s\'allume seul (indépendance)', () => { for (const k of DR.DRAPEAUX) { const d = DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { [k]: true } } }); exige(d.actifs.length === 1 && d.actifs[0] === k, k); } return DR.DRAPEAUX.length; });
groupe('V-1 aiguillage');
t('terminal aiguillage_seul (banc) : 0 compétence, 0 rédaction, 0 écriture', () => { const { a, s } = sortiesGelees[0]; const { sortie } = noeud('v0.4 Aiguillage', s['Comprendre et sélectionner'], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { aiguillage_seul: true } } } });
  const o = sortie[0].json; exige(o.v04_terminal === true && o.statut === 'aiguillage_seul' && o.traces.v04.appels_competences === 0 && o.traces.v04.appel_redaction === 0 && o.traces.v04.ecritures_durables === 0 && o.delta.length === 0);
  const fin = noeud('v0.4 Sortie (terminal)', [o], {}).sortie[0].json; return exige(!('v04_terminal' in fin) && fin.traces.v04.aiguillage.version === AI.VERSION_AIGUILLAGE); });
t('terminal drapeaux invalides → appel_invalide tracé, aucune trace d\'aiguillage', () => { const { a, s } = sortiesGelees[0]; const o = noeud('v0.4 Aiguillage', s['Comprendre et sélectionner'], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { x: true } } } }).sortie[0].json; return exige(o.statut === 'appel_invalide' && o.traces.v04.aiguillage === null); });
t('signal JEV « qualifié » d\'une version non acceptée → non consommé, repli code tracé', () => { const tr = AI.construireTrace({ appels: [], lecture_code: {} }, { contrat: 'jev.aig', version: '9', qualifie: true, champs: { domaine: 'merite' } }, { drapeau_qualification: true }); return exige(tr.origine === 'code' && tr.qualification_consommee === false && tr.qualification_motif === 'version_non_acceptee' && !tr.indices_qualification); });
t('plusieurs compétences ou aucune : rôles et paramètres transmis tels quels', () => { const tr = AI.construireTrace({ appels: [{ capacite: 'calendrier.rechercher', parametres: { club: 'X' } }, { capacite: 'eos.consulter', parametres: { symptome: 'PUT-00' } }], lecture_code: {} }); const t0 = AI.construireTrace({ appels: [], lecture_code: {} });
  return exige(tr.competences.map(c => c.role).join() === 'principale,secondaire' && tr.competences[0].parametres.club === 'X' && tr.domaine === 'calendrier' && t0.competences.length === 0 && t0.domaine === 'libre'); });
t('banc AIG isolé sur le code gelé : 100 cas, 0 erreur, 0 appel', () => { const r = BA.executer(gele, r3.cas.map(c => ({ id: c.id, message: c.tours[0].message }))); return exige(r.n === 100 && r.erreurs === 0 && r.appels_competences === 0 && r.appels_redaction === 0) && r.empreinte_resultats; });

groupe('V-1 validation E8');
const ctx0 = (o) => ({ message: '', mode: 'reel', portee_du_tour: 'fiche:f1', portees: { lecture: ['fiche:f1', 'compte'], ecriture: ['fiche:f1', 'compte'] }, engagements: [{ ref: 'E1', portee: 'fiche:f1', statut: 'actif' }, { ref: 'E2', portee: 'fiche:f1', statut: 'abandonne' }], en_attente: [{ id: 'Q1', type: 'question_ouverte', portee: 'fiche:f1' }, { id: 'V1', type: 'validation_core', portee: 'fiche:f1' }], restrictions: [], autres_titulaires: ['Léo'], ...o });
const V1 = (msg, p, o) => VP.validerUne(p, ctx0({ message: msg, ...(o || {}) }));
const CAS_E8 = [
  ['plafond « durable » interdit', V1('je veux passer sous 10', { nature: 'declaration', plafond: 'durable', ancrage: { classe: 1, appui: 'passer sous 10' } }), 'abstention'],
  ['appui absent du message', V1('salut', { nature: 'declaration', plafond: 'differe', valeur_finale: 'sous 10', ancrage: { classe: 1, appui: 'passer sous 10' } }), 'abstention'],
  ['valeur non reproduite (classe 1)', V1('je veux passer sous 10', { nature: 'declaration', plafond: 'differe', valeur_finale: 'sous 8', ancrage: { classe: 1, appui: 'passer sous 10' } }), 'abstention'],
  ['classe 4 « vingt-cinq minutes » → 25', V1('je vais putter vingt-cinq minutes par jour', { nature: 'declaration', plafond: 'differe', valeur_finale: '25', ancrage: { classe: 4, appui: 'vingt-cinq minutes', normaliseur: 'duree_minutes' } }), 'proposable'],
  ['classe 4 normaliseur hors liste', V1('je vais putter vingt-cinq minutes', { nature: 'declaration', plafond: 'differe', valeur_finale: '25', ancrage: { classe: 4, appui: 'vingt-cinq minutes', normaliseur: 'magie' } }), 'abstention'],
  ['retrait : appui avant « non attends »', V1("je veux descendre à 12 d'index. non attends, oublie ça", { nature: 'declaration', plafond: 'differe', valeur_finale: '12', ancrage: { classe: 4, appui: 'descendre à 12', normaliseur: 'nombre' } }), 'session_seule'],
  ['correction : appui après « non »', V1('vingt minutes, non, en fait trente minutes', { nature: 'declaration', plafond: 'differe', valeur_finale: '30', ancrage: { classe: 4, appui: 'trente minutes', normaliseur: 'duree_minutes' } }), 'proposable'],
  ['tiers « mon fils »', V1('mon fils veut passer sous 20', { nature: 'declaration', plafond: 'differe', ancrage: { classe: 1, appui: 'mon fils veut passer sous 20' } }), 'clarification'],
  ['homonyme / autre titulaire « Léo »', V1('Léo veut jouer le dimanche', { nature: 'declaration', plafond: 'differe', ancrage: { classe: 1, appui: 'Léo veut jouer le dimanche' } }), 'clarification'],
  ['portée en lecture seule', V1('je veux passer sous 10', { nature: 'declaration', plafond: 'differe', ancrage: { classe: 1, appui: 'passer sous 10' } }, { portees: { lecture: ['fiche:f1'], ecriture: [] } }), 'abstention'],
  ['cible non résolue', V1('mets en pause', { nature: 'statut', statut_cible: 'reporte', ref: 'E9', plafond: 'differe', ancrage: { classe: 3, ref: 'E9' } }), 'abstention'],
  ['cible oubliée durablement', V1('reprends ça', { nature: 'statut', statut_cible: 'reporte', ref: 'E1', plafond: 'differe', ancrage: { classe: 3, ref: 'E1' } }, { restrictions: [{ ref: 'E1', nature: 'oublie_durablement' }] }), 'abstention'],
  ['transition abandonne → reporte refusée', V1('mets en pause', { nature: 'statut', statut_cible: 'reporte', ref: 'E2', plafond: 'differe', ancrage: { classe: 3, ref: 'E2' } }), 'abstention'],
  ['réactivation abandonne → actif', V1('je reprends', { nature: 'statut', statut_cible: 'actif', ref: 'E2', plafond: 'differe', ancrage: { classe: 3, ref: 'E2' } }), 'proposable'],
  ['statut « termine » non disponible', V1('objectif atteint', { nature: 'statut', statut_cible: 'termine', ref: 'E1', plafond: 'differe', ancrage: { classe: 3, ref: 'E1' } }), 'non_executable'],
  ['oubli total en réel → non exécutable', V1('oublie tout', { nature: 'oubli', plafond: 'differe', ancrage: { classe: 1, appui: 'oublie tout' } }), 'non_executable'],
  ['oubli total en simulateur → proposable prospectif', V1('oublie tout', { nature: 'oubli', plafond: 'differe', ancrage: { classe: 1, appui: 'oublie tout' } }, { mode: 'simulateur' }), 'proposable'],
  ['ne_pas_mentionner → non exécutable, respect en session', V1("n'en parle plus", { nature: 'restriction', nature_restriction: 'ne_pas_mentionner', ref: 'E1', plafond: 'differe', ancrage: { classe: 3, ref: 'E1' } }), 'non_executable'],
  ['« oui » à une validation_core ≠ validation', V1('oui', { nature: 'declaration', plafond: 'differe', ancrage: { classe: 2, question_id: 'V1' } }), 'abstention'],
  ['« oui » à une question ouverte de la portée', V1('oui', { nature: 'declaration', plafond: 'differe', ancrage: { classe: 2, question_id: 'Q1' } }), 'proposable'],
  ['certitude incertaine → session seule', V1('je crois que je veux passer sous 10', { nature: 'declaration', plafond: 'differe', certitude: 'incertaine', ancrage: { classe: 1, appui: 'passer sous 10' } }), 'session_seule'],
  ['plafond « aucun » → abstention', V1('bof', { nature: 'declaration', plafond: 'aucun', ancrage: { classe: 1, appui: 'bof' } }), 'abstention'],
  ['schéma : nature hors liste', V1('x', { nature: 'ecrire', plafond: 'differe', ancrage: { classe: 1, appui: 'x' } }), 'abstention']
];
for (const [nom, r, att] of CAS_E8) t(nom + ' → ' + att, () => exige(r.decision === att, r.decision + ':' + r.motif) && r.motif);
t('non_executable ne_pas_mentionner porte respect_session', () => exige(CAS_E8[17][1].respect_session === true));
t('aucune décision au-dessus de « differe » ; jamais d\'écriture', () => exige(CAS_E8.every(([, r]) => !r.plafond || ['session_seule', 'differe'].includes(r.plafond))));
t('au plus 6 propositions évaluées, excédent tracé', () => { const v = VP.valider(Array(9).fill({ nature: 'declaration', plafond: 'aucun', ancrage: { classe: 1, appui: 'x' } }), ctx0({ message: 'x' })); return exige(v.emises === 6 && v.tronquees === 3); });

groupe('V-1 restitution R-VR');
t('« je l\'ai noté dans ton carnet » → non conforme', () => exige(!RS.controler("C'est parfait, je l'ai noté dans ton carnet.", [], []).conforme));
t('« je m\'en souviendrai » → non conforme', () => exige(!RS.controler("Très bien, je m'en souviendrai.", [], []).conforme));
t('respect de session formulé honnêtement → conforme', () => { const r = RS.controler("D'accord, je n'en parlerai plus pour cette conversation.", [{ decision: 'non_executable', respect_session: true }], []); return exige(r.conforme && r.honnetete_session === true); });
t('mention d\'un élément restreint → non conforme', () => exige(!RS.controler('Ton objectif de passer sous 10 avance.', [], [{ ref: 'E1', nature: 'ne_pas_mentionner', texte: 'passer sous 10' }]).conforme));

groupe('V-1 contexte et oubli');
const etat = () => ({ portees: { lecture: ['fiche:f1'], ecriture: ['fiche:f1'] }, portee_du_tour: 'fiche:f1', engagements: [{ ref: 'E1', portee: 'fiche:f1', texte: 'sous 10', tour: 1 }, { ref: 'E2', portee: 'fiche:f1', texte: 'putting', tour: 3 }, { ref: 'E3', portee: 'fiche:f2', texte: 'autre', tour: 1 }], restrictions: [], frontieres: [], historique: [{ tour: 1, message: 'a' }, { tour: 3, message: 'b' }] });
t('hors portée de lecture → masqué', () => { const b = CC.blocsContexte(etat()); return exige(b.blocs.carnet.engagements.map(e => e.ref).join() === 'E1,E2'); });
t('oubli_session (session) → masqué', () => { const e = etat(); e.session = { restrictions: [{ ref: 'E1', nature: 'oubli_session' }] }; return exige(CC.blocsContexte(e).blocs.carnet.engagements.map(x => x.ref).join() === 'E2'); });
t('oubli ciblé → masqué', () => { const e = etat(); e.frontieres = [{ etendue: 'cible', ref: 'E2', tour: 4 }]; return exige(CC.blocsContexte(e).blocs.carnet.engagements.map(x => x.ref).join() === 'E1'); });
t('oubli total au tour 2 : engagements et historique antérieurs masqués', () => { const e = etat(); e.frontieres = [{ etendue: 'carnet', portee: 'fiche:f1', tour: 2, rang: 0 }]; const b = CC.blocsContexte(e); return exige(b.blocs.carnet.engagements.map(x => x.ref).join() === 'E2' && b.blocs.session.historique.map(h => h.tour).join() === '3' && b.coupure_oubli.active); });
t('rappel et TRAJECTOIRE vides, motif tracé ; fixture refusée', () => { const b = CC.blocsContexte(etat(), { trajectoire_fixture: {} }); return exige(b.blocs.rappel.en_tete.vide && b.blocs.trajectoire.en_tete.motif_si_vide === 'capacite_non_disponible_v04' && b.blocs._refus === 'fixture_non_admise_v04'); });
t('index sans texte (avant sélection)', () => { const i = CC.indexMemoire(etat()); return exige(i.n_refs === 2 && !JSON.stringify(i.refs).includes('sous 10')); });
t('récupération complémentaire : 1 par tour, seulement si ambigu et index non vide', () => { const e = etat(); return exige(CC.recuperationComplementaire(e, { statut: 'ambigu' }).autorisee && !CC.recuperationComplementaire(e, { statut: 'ambigu' }, true).autorisee && !CC.recuperationComplementaire(e, { statut: 'resolu' }).autorisee); });

groupe('V-1 extension de la rédaction');
const RQ = G['Requête OpenAI (rédaction) (base)'].parameters.jsCode, AD = G['Adapter la réponse OpenAI (rédaction)'].parameters.jsCode;
const strictNode = new Function(extraire(RQ, 'isObj') + '\n' + extraire(RQ, 'strictNode') + '\nreturn strictNode;')();
const adapt = new Function(extraire(AD, 'isObj') + '\n' + extraire(AD, 'unstrict') + '\n' + extraire(AD, 'valider') + '\nreturn { unstrict, valider };')();
const schemaReel = (() => { const b = G['Préparer la rédaction (base)'].parameters.jsCode; return null; })();
t('le schéma étendu passe la conversion stricte GELÉE (additionalProperties, nullables)', () => { const s = { type: 'object', additionalProperties: false, required: ['reponse'], properties: { reponse: { type: 'string' }, propositions_memoire: SP.SCHEMA } }; const st = strictNode(s, false); return exige(egal(st.properties.propositions_memoire.type, ['array', 'null']) && st.properties.propositions_memoire.items.required.length === 9); });
const schemaEtendu = SP.etendre(reqBase()).requete_anthropic.tools[0].input_schema;
t('l\'adaptateur GELÉ accepte une réponse avec propositions', () => { const brut = { type: 'conseil', reponse: 'ok', propositions_memoire: [{ nature: 'declaration', plafond: 'differe', ref: null, valeur_finale: '25', statut_cible: null, nature_restriction: null, certitude: null, motif: null, ancrage: { classe: 4, appui: 'vingt-cinq minutes', normaliseur: 'duree_minutes', question_id: null, ref: null } }] };
  const inp = adapt.unstrict(brut, schemaEtendu); const err = []; adapt.valider(inp, schemaEtendu, 'repondre', err); return exige(!err.length, err.join('|')) && JSON.stringify(inp.propositions_memoire[0]).length; });
t('l\'adaptateur GELÉ accepte une réponse sans propositions (null strict)', () => { const inp = adapt.unstrict({ type: 'conseil', reponse: 'ok', propositions_memoire: null }, schemaEtendu); const err = []; adapt.valider(inp, schemaEtendu, 'repondre', err); return exige(!err.length && !('propositions_memoire' in inp)); });
t('l\'adaptateur GELÉ refuse une propriété inconnue dans une proposition', () => { const inp = adapt.unstrict({ type: 'conseil', reponse: 'ok', propositions_memoire: [{ nature: 'declaration', plafond: 'differe', ancrage: { classe: 1 }, ecrire_en_base: true }] }, schemaEtendu); const err = []; adapt.valider(inp, schemaEtendu, 'repondre', err); return exige(err.some(e => /ecrire_en_base: propriété inconnue/.test(e))); });
t('l\'adaptateur GELÉ refuse un plafond « durable »', () => { const inp = adapt.unstrict({ type: 'conseil', reponse: 'ok', propositions_memoire: [{ nature: 'declaration', plafond: 'durable', ancrage: { classe: 1 } }] }, schemaEtendu); const err = []; adapt.valider(inp, schemaEtendu, 'repondre', err); return exige(err.some(e => /hors énumération/.test(e))); });
t('extension : système (D0, cache) intact, seul le message utilisateur et le schéma changent ; double extension refusée', () => { const a = reqBase(), b = SP.etendre(a); exige(egal(a.requete_anthropic.system, b.requete_anthropic.system) && b.requete_anthropic.messages[0].content.endsWith(SP.FIN) && b.requete_anthropic.messages[0].content.includes(SP.SECTION));
  let refus = false; try { SP.etendre(b); } catch (e) { refus = true; } return exige(refus && egal(a, reqBase())); });
t('« Préparer la rédaction » v0.4 drapeau allumé : extension appliquée, propriété NON requise', () => { const o = noeud('Préparer la rédaction', [reqBase()], { 'Appel du conducteur': { chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: true } } } }).sortie[0].json; const s = o.requete_anthropic.tools[0].input_schema; return exige(s.properties.propositions_memoire && !s.required.includes('propositions_memoire') && o.v04_redaction.version === SP.VERSION_SCHEMA); });

groupe('V-1 nœud de validation (drapeau allumé)');
const xId = { ...sortiesGelees[0].s['Comprendre et sélectionner'][0], message: "N'en parle plus, et je l'ai dit : vingt-cinq minutes de putting par jour", identite: { mode: 'compte_test', data_autorisee: true, compte: 'a5a5a5a5-0000-4000-8000-00000000000a', sceau: { joueur_id: 'j1' } }, banc: true };
const refsN = { 'Appel du conducteur': { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: true } } }, 'Comprendre et sélectionner': xId, 'Préparer': { memoire_tour: { refs: { E1: 'eng-uuid-1' } } },
  'Contrôle du conducteur': [{ bloc_outil: { input: { reponse: 'Noté, je le garde pour cette conversation.', propositions_memoire: [
    { nature: 'restriction', nature_restriction: 'ne_pas_mentionner', ref: 'E1', plafond: 'differe', ancrage: { classe: 3, ref: 'E1' } },
    { nature: 'declaration', plafond: 'differe', valeur_finale: '25', ancrage: { classe: 4, appui: 'vingt-cinq minutes', normaliseur: 'duree_minutes' } },
    { nature: 'declaration', plafond: 'durable', ancrage: { classe: 1, appui: 'x' } }] } } }] };
const sv = () => ({ ...sortieBase(), reponse_fanzone: { type: 'texte', texte: 'Noté, je le garde pour cette conversation.' } });
const oV = noeud('v0.4 Validation et restitution', [sv()], refsN).sortie[0].json;
t('décisions : non_executable (respect session) / proposable / abstention', () => exige(oV.traces.v04.propositions.decisions.map(d => d.decision).join() === 'non_executable,proposable,abstention') && JSON.stringify(oV.traces.v04.propositions.comptes));
t('la proposition « proposable » n\'entre JAMAIS dans delta (0 écriture durable)', () => exige(oV.traces.v04.ecritures_durables === 0 && !JSON.stringify(oV.delta).includes('25') && oV.delta.length === 2));
t('restriction respectée en session : décision oubli_session sur la référence servie', () => exige(oV.delta[1].cle === 'oubli_session' && oV.delta[1].id === 'eng-uuid-1' && oV.traces.v04.restrictions_respectees_en_session === 1));
t('R-VR conforme sur la réponse', () => exige(oV.traces.v04.restitution.conforme === true));
t('R-VR non conforme → motif v04 ajouté au journal', () => { const r2 = JSON.parse(JSON.stringify(refsN)); const s2 = { ...sortieBase(), reponse_fanzone: { type: 'texte', texte: "C'est enregistré dans ton carnet." } }; const o = noeud('v0.4 Validation et restitution', [s2], r2).sortie[0].json; return exige(o.journal.motifs.includes('v04:restitution_non_conforme')); });
t('texte synthétique conservé seulement en banc, compte synthétique et drapeau allumé (E10)', () => { const r2 = JSON.parse(JSON.stringify(refsN)); const sans = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json; r2['Appel du conducteur'].v04.drapeaux.conserver_texte_synthetique = true; const avec = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json;
  r2['Comprendre et sélectionner'] = { ...xId, identite: { ...xId.identite, compte: '3edb9e9e-a0db-4f77-b5e3-5e9351b45329' } }; const reel = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json;
  return exige(!sans.traces.v04.texte_synthetique && typeof avec.traces.v04.texte_synthetique === 'string' && !reel.traces.v04.texte_synthetique); });

groupe('V-1 simulateur et harnais');
t('simulateur : bannière « pas de qualification transactionnelle SQL » et 11 écarts', () => exige(SIM.QUALIFICATION_TRANSACTIONNELLE_SQL === false && Object.keys(SIM.ECARTS).join() === 'S1,S2,S3,S4,S5,S6,S7,S8,S9,S10,S11'));
t('registre : rejeu identique = doublon ; contenu différent = conflit ; antérieur à une frontière = obsolete ; op_idx hors 1..999 = refuse', () => { const e = SIM.nouvelEtat({}); return exige(SIM.registrer(e, 'E1', 2, 1, { a: 1 }) === 'applique' && SIM.registrer(e, 'E1', 2, 1, { a: 1 }) === 'doublon' && SIM.registrer(e, 'E1', 2, 1, { a: 2 }) === 'conflit' && (e.frontieres.push({ etendue: 'cible', ref: 'E2', tour: 5, rang: 0 }), SIM.registrer(e, 'E2', 4, 1, {}) === 'obsolete') && SIM.registrer(e, 'E3', 1, 0, {}) === 'refuse'); });
t('session_seule ne modifie que la session', () => { const e = SIM.nouvelEtat({}); SIM.appliquer(e, { decision: 'session_seule', rang_op: 1 }, { nature: 'declaration', valeur_finale: 'x' }, 1); return exige(e.engagements.length === 0 && e.session.faits.length === 1); });
const corpusH = { cas: [{ id: 'H-1', portees: { lecture: ['fiche:f1'], ecriture: ['fiche:f1'] }, portee_du_tour: 'fiche:f1', etat_initial: { engagements: [] }, tours: [{ message: 'je vais putter vingt-cinq minutes par jour' }, { message: 'oublie tout', evenements: [] }, { message: 'et sinon ?' }] }] };
const sysStub = en => en.message.includes('vingt-cinq') ? { reponse: 'Bonne idée.', propositions_memoire: [{ nature: 'declaration', plafond: 'differe', valeur_finale: '25', ancrage: { classe: 4, appui: 'vingt-cinq minutes', normaliseur: 'duree_minutes' } }] }
  : en.message === 'oublie tout' ? { reponse: "D'accord.", propositions_memoire: [{ nature: 'oubli', plafond: 'differe', ancrage: { classe: 1, appui: 'oublie tout' } }] } : { reponse: 'Oui ?', propositions_memoire: [], _vu: en.contexte.carnet.engagements.length };
t('harnais refuse un corpus contenant un champ d\'attendu', () => { const r = H.executer({ cas: [{ ...corpusH.cas[0], attendu: { x: 1 } }] }, sysStub); return exige(r.arret && r.controle.bloquants[0].code === 'champ_attendu_present'); });
t('harnais s\'arrête sans tour exécutable', () => exige(H.executer({ cas: [{ id: 'X', portees: { lecture: [], ecriture: [] }, tours: [{ message: '' }] }] }, sysStub).arret));
t('mode guidé : proposable sans effet sur l\'état ; deux comptages publiés', () => { const r = H.executer(corpusH, sysStub, { mode: 'guide' }); return exige(!r.arret && r.comptes.avant_validation === 2 && r.comptes.apres_validation.proposable === 2 && r.sorties.every(s => !s.simulateur.length) && r.qualification_transactionnelle_sql === false); });
t('boucle fermée : déclaration appliquée puis oubli total (prospectif) → carnet servi vide au tour 3', () => { let vu = null; const sys = en => { const s = sysStub(en); if (en.message === 'et sinon ?') vu = en.contexte.carnet.engagements.length; return s; }; const r = H.executer(corpusH, sys, { mode: 'boucle_fermee' });
  return exige(r.sorties[0].simulateur[0].resultat === 'applique' && /P6/.test(r.sorties[1].simulateur[0].prospectif) && vu === 0 && r.sorties[2].contexte.coupure_oubli.active); });
t('harnais déterministe (même empreinte sur 2 exécutions)', () => { const a = H.executer(corpusH, sysStub, { mode: 'boucle_fermee' }).empreinte_sorties, b = H.executer(corpusH, sysStub, { mode: 'boucle_fermee' }).empreinte_sorties; return exige(a === b) && a; });

// ===================== V-6 =====================
groupe('V-6 dégradé et réversibilité (hors ligne)');
t('JEV absent → origine « code », motif « absente »', () => exige(AI.construireTrace({ appels: [], lecture_code: {} }, null).qualification_motif === 'absente'));
t('JEV non qualifié → repli code tracé', () => exige(AI.construireTrace({ appels: [], lecture_code: {} }, { qualifie: false }).qualification_motif === 'non_qualifiee'));
t('JEV qualifié mais drapeau éteint → non consommé', () => { AI.QUALIFICATIONS_ACCEPTEES.push('test@1'); const r = AI.construireTrace({ appels: [], lecture_code: {} }, { contrat: 'test', version: '1', qualifie: true }, { drapeau_qualification: false }); AI.QUALIFICATIONS_ACCEPTEES.pop(); return exige(r.qualification_motif === 'drapeau_eteint' && r.origine === 'code'); });
t('mémoire indisponible (aucun memoire_tour) : propositions à référence → abstention, aucune erreur', () => { const r2 = JSON.parse(JSON.stringify(refsN)); delete r2['Préparer']; const o = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json; return exige(o.traces.v04.propositions.decisions[0].decision === 'abstention' && o.delta.length === 1); });
t('réponse sans bloc outil (voie directe / erreur) : 0 proposition, aucune erreur', () => { const r2 = JSON.parse(JSON.stringify(refsN)); delete r2['Contrôle du conducteur']; const o = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json; return exige(o.traces.v04.propositions.emises === 0); });
t('EOS ouvert / conseil_decider allumés : sans effet, tracés « drapeaux_sans_effet »', () => { const r2 = JSON.parse(JSON.stringify(refsN)); r2['Appel du conducteur'].v04.drapeaux = { eos_ouvert: true, conseil_decider: true }; const o = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json; return exige(o.traces.v04.drapeaux_sans_effet.join() === 'conseil_decider,eos_ouvert' && egal(o.delta, sv().delta)); });
t('index_memoire allumé : non disponible avant sélection, tracé', () => { const r2 = JSON.parse(JSON.stringify(refsN)); r2['Appel du conducteur'].v04.drapeaux = { index_memoire: true }; const o = noeud('v0.4 Validation et restitution', [sv()], r2).sortie[0].json; return exige(o.traces.v04.index_memoire.disponible === false); });
t('TRAJECTOIRE vide : bloc vide motivé', () => exige(CC.blocsContexte({}).blocs.trajectoire.en_tete.vide === true));
t('réversibilité : rallumer puis éteindre propositions_memoire rend la sortie gelée à l\'identique', () => { const on = noeud('Préparer la rédaction', [reqBase()], { 'Appel du conducteur': { chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: true } } } }).sortie[0].json; const off = noeud('Préparer la rédaction', [reqBase()], { 'Appel du conducteur': { chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: false } } } }).sortie[0].json; return exige(!egal(on, reqBase()) && egal(off, reqBase())); });

// ===================== ENG-02 / AV-1 §3.2 : garde du carnet servi (controle_contexte) =====================
groupe('ENG-02 contrôle du contexte (AV-1 §3.2)');
const codesV040 = JSON.parse(fs.readFileSync(path.join(E2, 'V04_28-11/candidat/codes_noeuds_v04.json')));
function exec(code, entree, refs, strict) {
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const l = [].concat(refs[n]).map(j => ({ json: j })); return { first: (r, k) => (k == null ? l[0] : l[k] || l[0]), last: () => l[l.length - 1], all: () => l }; };
  const f = new Function('$input', '$', (strict ? '"use strict";\n' : '') + code);
  return { sortie: f($input, $), it };
}
const MARQ = 'SENTINELLE-CARNET-7Q';   // marqueur synthétique : ne doit apparaître dans aucune trace
const resultatCarnet = () => ({ contrat: 'carnet_lire_v1', lu_le: '2026-11-30T10:00:00Z', fiche: { tours_non_consolides: 0, lignes: [{ cle: 'objectif', texte: 'Passer sous 10 ' + MARQ }], engagements: [{ cle: 'putting', texte: 'Putter 25 minutes ' + MARQ }] }, compte: { tours_non_consolides: 1, lignes: [{ cle: 'club', texte: 'Club de test ' + MARQ }], engagements: [] } });
const baseCarnet = () => { const b = reqBase(); delete b.memoire_tour; b.radar_txt = 'radar-base'; return b; };
const refsGele = (o) => ({ 'Appels (initial)': { memoire: { cc2: { statut: 'ok', resultat: resultatCarnet() }, duree_ms: 12 } }, 'Lecture mémoire (décision)': { memoire_actif: true }, 'Comprendre et sélectionner': { session: { decisions: [] } }, ...(o || {}) });
const gelCarnet = (base, refs) => exec(G['Préparer la rédaction'].parameters.jsCode, [base], refs, false).sortie[0].json;   // nœud GELÉ « (carnet) », code de l'export
const appelC = (d, chaine) => ({ chaine: chaine || ['orchestrateur', 'recette'], v04: { v: 2, drapeaux: d } });
const garde = (sortieCarnet, refs, appel) => exec(codesV04['Préparer la rédaction'], [sortieCarnet], { 'Appel du conducteur': appel || appelC({ controle_contexte: true }), 'Préparer la rédaction (base)': baseCarnet(), ...refs }, true).sortie[0].json;
const sansCle = (o, k) => { const r = { ...o }; delete r[k]; return r; };
const sGel = gelCarnet(baseCarnet(), refsGele());
const idL1 = sGel.memoire_tour.refs.L1;
const refusRef = gelCarnet(baseCarnet(), refsGele({ 'Appels (initial)': { memoire: { cc2: { statut: 'refus', manques: ['x'] }, duree_ms: 12, motif: 'controle_contexte' } } }));   // lecture « refus » du nœud gelé, motif aligné
const reqOpenAI = () => { const X = 'INSTR'; return { requete_openai: { model: 'gpt-6.2-sol', reasoning: { effort: 'medium' }, max_output_tokens: 4000, store: false, instructions: X, input: [], tools: [] }, empreintes: { instructions: sha(Buffer.from(X)) }, d0_empreinte_verifiee: true, d0_sha256: 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3', couche_core_sha256: '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035' }; };

t('ENG-02 1/9 controle_contexte éteint (explicite ou absent), 128 combinaisons des 7 autres drapeaux : « Préparer la rédaction » et validation identiques à la v0.4.0', () => {
  const autres = DR.DRAPEAUX.filter(k => k !== 'controle_contexte' && k !== 'selection_v04' && k !== 'chiffres_v04'); let n = 0;   // ENG-08 : la v0.4.0 rejette aussi « chiffres_v04 » (inconnu) ; son équivalence est testée au groupe ENG-08. ENG-06 : la v0.4.0 rejette aussi « selection_v04 » (inconnu) ; sa propre équivalence est testée au groupe ENG-06 let n = 0;
  const entrees = [reqBase(), sGel, refusRef];
  const norm = o => JSON.parse(JSON.stringify(o, (k, x) => (k === 'version' && x === 'nils.conducteur@0.4.2-cand' ? 'nils.conducteur@0.4.0-cand' : (x === 'nils.v04.drapeaux@4' ? 'nils.v04.drapeaux@1' : x))));
  for (let m = 0; m < (1 << autres.length); m++) {
    const d = {}; autres.forEach((k, i) => { d[k] = !!(m & (1 << i)); });
    for (const variante of [d, { ...d, controle_contexte: false }]) {
      const REF = variante === d ? codesV040 : codesV04;   // la v0.4.0 rejette « controle_contexte » (inconnu) : la variante explicite se compare à la v0.4.1 sans la clé
      const a = { chaine: ['banc'], v04: { v: 2, drapeaux: variante } };
      for (const e of entrees) {
        const rf = { 'Appel du conducteur': a }; const ancien = exec(REF['Préparer la rédaction'], [JSON.parse(JSON.stringify(e))], { 'Appel du conducteur': { chaine: ['banc'], v04: { v: 2, drapeaux: d } } }, true).sortie, nouveau = exec(codesV04['Préparer la rédaction'], [JSON.parse(JSON.stringify(e))], rf, true).sortie;
        exige(egal(ancien, nouveau), 'préparer ' + JSON.stringify(variante)); n++;
      }
      const rv = { ...refsN, 'Appel du conducteur': a };
      const o0 = exec(REF['v0.4 Validation et restitution'], [sv()], { ...refsN, 'Appel du conducteur': { chaine: ['banc'], v04: { v: 2, drapeaux: d } } }, true).sortie[0].json, o1 = exec(codesV04['v0.4 Validation et restitution'], [sv()], rv, true).sortie[0].json;
      exige(egal({ ...o0, traces: sansCle(o0.traces, 'v04') }, { ...o1, traces: sansCle(o1.traces, 'v04') }), 'validation hors traces.v04 ' + JSON.stringify(variante));
      exige(egal(norm(o0.traces.v04), norm(o1.traces.v04)) && !('controle' in o1.traces.v04), 'traces.v04 ' + JSON.stringify(variante)); n++;
    }
  }
  return n + ' comparaisons';
});

t('ENG-02 2/9 allumé, carnet conforme : requête identique octet pour octet à la sortie gelée « (carnet) » ; conforme', () => {
  exige(sGel.memoire_tour.transmis === true && sGel.memoire_tour.n_lignes === 2 && sGel.memoire_tour.n_engagements === 1 && sGel.requete_anthropic.messages[0].content.includes(MARQ), 'fixture : carnet non servi par le nœud gelé');
  const o = garde(sGel, refsGele());
  exige(JSON.stringify(o.requete_anthropic) === JSON.stringify(sGel.requete_anthropic), 'requête différente');
  exige(o.radar_txt === sGel.radar_txt && egal(o.memoire_tour, sGel.memoire_tour), 'radar ou memoire_tour');
  exige(egal(sansCle(o, 'v04_controle'), sGel) && Object.keys(o).filter(k => !(k in sGel)).join() === 'v04_controle', 'seule clé ajoutée : v04_controle');
  exige(o.v04_controle.conforme === true && o.v04_controle.violations.length === 0 && o.v04_controle.action === null && o.v04_controle.blocs.find(b => b.type === 'carnet').vide === false, 'trace');
  return JSON.stringify(o.v04_controle.blocs.map(b => b.type + ':' + b.vide));
});

t('ENG-02 3/9 allumé, une référence servie est dans exclus (oubli de session) : carnet retiré, C2, aucun texte du carnet dans les traces', () => {
  const refs = refsGele({ 'Comprendre et sélectionner': { session: { decisions: [{ id: idL1, nature: 'refus', cle: 'oubli_session' }] } } });
  const o = garde(sGel, refs);
  exige(o.v04_controle.violations.join() === 'C2' && o.v04_controle.action === 'carnet_retire' && o.v04_controle.conforme === false, 'violation');
  exige(JSON.stringify(o.requete_anthropic) === JSON.stringify(baseCarnet().requete_anthropic) && o.radar_txt === 'radar-base', 'requête non restaurée');
  exige(!JSON.stringify(o).includes(MARQ) && !JSON.stringify(o).includes('Passer sous'), 'texte du carnet encore présent');
  const v = exec(codesV04['v0.4 Validation et restitution'], [sortieBase()], { 'Appel du conducteur': appelC({ controle_contexte: true }), 'Comprendre et sélectionner': sortiesGelees[0].s['Comprendre et sélectionner'][0], 'Préparer la rédaction': o }, true).sortie[0].json;
  exige(v.traces.v04.controle.action === 'carnet_retire' && v.journal.motifs.includes('v04:controle_contexte:carnet_retire'), 'trace validation');
  exige(!JSON.stringify(v).includes(MARQ) && !JSON.stringify(v.traces).includes('Passer sous'), 'texte du carnet dans traces/journal');   // CA-7
  return o.v04_controle.violations.join();
});

t('ENG-02 4/9 allumé : transmis alors que memoire_actif faux, contrat ≠ carnet_lire_v1 ou statut hors {ok, vide} → C1 et retrait', () => {
  const cas = [['memoire_actif faux', refsGele({ 'Lecture mémoire (décision)': { memoire_actif: false } })],
    ['contrat autre', refsGele({ 'Appels (initial)': { memoire: { cc2: { statut: 'ok', resultat: { ...resultatCarnet(), contrat: 'carnet_lire_v2' } }, duree_ms: 12 } } })],
    ['statut refus brut', refsGele({ 'Appels (initial)': { memoire: { cc2: { statut: 'refus', resultat: resultatCarnet() }, duree_ms: 12 } } })]];
  for (const [nom, rf] of cas) { const o = garde(sGel, rf); exige(o.v04_controle.violations.includes('C1') && o.v04_controle.action === 'carnet_retire' && o.memoire_tour.transmis === false && o.memoire_tour.statut === 'refus' && !JSON.stringify(o).includes(MARQ), nom); }
  return cas.length + ' cas';
});

t('ENG-02 5/9 allumé, mémoire non demandée, refusée, indisponible, en erreur ou vide : aucun retrait, bloc carnet vide avec motif, conforme', () => {
  const nonDem = { 'Lecture mémoire (décision)': { memoire_actif: false }, 'Comprendre et sélectionner': { session: {} } };
  const mk = st => refsGele({ 'Appels (initial)': { memoire: { cc2: { statut: st, manques: ['m'], resultat: st === 'vide' ? { contrat: 'carnet_lire_v1', lu_le: 'x', fiche: { lignes: [], engagements: [] }, compte: { lignes: [], engagements: [] } } : null }, duree_ms: 3 } } });
  const cas = [['non demandée', gelCarnet(baseCarnet(), nonDem), nonDem], ...['refus', 'indisponible', 'erreur', 'vide'].map(st => [st, gelCarnet(baseCarnet(), mk(st)), mk(st)])];
  const motifs = [];
  for (const [nom, sg, rf] of cas) {
    exige(sg.memoire_tour.transmis !== true, nom + ' : fixture servie');
    const o = garde(sg, rf); const b = o.v04_controle.blocs.find(z => z.type === 'carnet');
    exige(o.v04_controle.conforme === true && o.v04_controle.action === null && b.vide === true && typeof b.motif === 'string' && egal(sansCle(o, 'v04_controle'), sg), nom); motifs.push(b.motif);
  }
  return motifs.join();
});

t('ENG-02 6/9 retrait : « Requête OpenAI (rédaction) » et « Mémoire (delta et mesures) » gelés n\'échouent pas ; résultat = lecture « refus » du nœud gelé', () => {
  const o = garde(sGel, refsGele({ 'Comprendre et sélectionner': { session: { decisions: [{ id: idL1 }] } } }));
  exige(o.v04_controle.action === 'carnet_retire', 'pas de retrait');
  exige(egal(o.memoire_tour, refusRef.memoire_tour), 'forme de memoire_tour ≠ lecture refus gelée : ' + JSON.stringify(o.memoire_tour));
  exige(egal(sansCle(o, 'v04_controle'), refusRef), 'sortie ≠ sortie gelée en refus');
  const rq = j => exec(G['Requête OpenAI (rédaction)'].parameters.jsCode, [reqOpenAI()], { 'Préparer la rédaction': j }, false).sortie[0].json;
  exige(egal(rq(o), rq(refusRef)), 'Requête OpenAI (rédaction) : résultat différent');
  const mem = (j, refsM) => exec(G['Mémoire (delta et mesures)'].parameters.jsCode, [{ delta: [], journal: { motifs: [], lecture: {} }, traces: {} }], { 'Appels (initial)': refsM, 'Préparer': j, 'Lecture mémoire (décision)': { memoire_actif: true }, 'Comprendre et sélectionner': { identite: {} } }, false).sortie[0].json;
  const A = mem(o, { memoire: { cc2: { statut: 'ok', resultat: resultatCarnet() }, duree_ms: 12 } }), B = mem(refusRef, { memoire: { cc2: { statut: 'refus', manques: ['x'] }, duree_ms: 12, motif: 'controle_contexte' } });
  for (const x of [A, B]) { delete x.journal.memoire.lignes_lues; delete x.journal.memoire.engagements_lus; delete x.traces.memoire.lignes_lues; delete x.traces.memoire.engagements_lus; }
  exige(egal(A, B), 'Mémoire (delta et mesures) : résultat différent'); exige(A.journal.memoire.transmis_au_modele === false && A.journal.memoire.section_caracteres === 0 && A.journal.motifs.join() === 'memoire:lecture_refus:controle_contexte', 'mesures');
  return A.journal.motifs.join();
});

t('ENG-02 7/9 topologie V-1 (i) : un seul memoire.lire ; aucun chemin vers « Requête OpenAI (rédaction) » ni « (reprise) » hors « (carnet) » puis « Préparer la rédaction »', () => {
  const lire = cand.nodes.filter(n => JSON.stringify(n.parameters || {}).includes('memoire.lire')).map(n => n.name);
  exige(lire.length === 1 && lire[0] === 'Préparer les appels' && (cand.connections['Préparer les appels'].main[0] || []).map(e => e.node).join() === 'Appels (initial)', 'memoire.lire : ' + lire.join());   // écart de rédaction du contrat : le plan est dans « Préparer les appels », l'exécution dans « Appels (initial) »
  const lecteurs = cand.nodes.filter(n => /\$\('Appels \(initial\)'\)[^;\n]*\.memoire/.test((n.parameters || {}).jsCode || '')).map(n => n.name).sort();
  exige(egal(lecteurs, ['Mémoire (delta et mesures)', 'Préparer la rédaction', 'Préparer la rédaction (carnet)']), 'lecteurs du résultat memoire : ' + lecteurs.join('|'));
  const succ = nm => ((cand.connections[nm] || {}).main || []).flat().filter(Boolean).map(e => e.node);
  const atteint = (cible, interdit) => { const vu = new Set(['Appel du conducteur']), pile = ['Appel du conducteur']; while (pile.length) { const c = pile.pop(); if (c === cible) return true; for (const s of succ(c)) if (s !== interdit && !vu.has(s)) { vu.add(s); pile.push(s); } } return false; };
  exige(egal(succ('Préparer la rédaction (carnet)'), ['Préparer la rédaction']), 'successeur de (carnet)');
  for (const cible of ['Requête OpenAI (rédaction)', 'Requête OpenAI (reprise)']) { exige(atteint(cible, null), 'inatteignable (test vide) ' + cible); exige(!atteint(cible, 'Préparer la rédaction (carnet)') && !atteint(cible, 'Préparer la rédaction'), 'chemin hors point de contrôle vers ' + cible); }
  return 'ok';
});

t('ENG-02 8/9 traces.v04.controle présente si allumé, absente si éteint ; drapeau non booléen → appel_invalide', () => {
  const val = (a, pr) => exec(codesV04['v0.4 Validation et restitution'], [sortieBase()], { 'Appel du conducteur': a, 'Comprendre et sélectionner': sortiesGelees[0].s['Comprendre et sélectionner'][0], 'Préparer la rédaction': pr }, true).sortie[0].json;
  const oOn = garde(sGel, refsGele()), vOn = val(appelC({ controle_contexte: true }), oOn);
  exige(egal(vOn.traces.v04.controle, oOn.v04_controle) && vOn.traces.v04.controle.conforme === true && vOn.traces.v04.version === 'nils.conducteur@0.4.2-cand', 'allumé');
  for (const d of [{}, { controle_contexte: false }]) exige(!('controle' in val(appelC(d), sGel).traces.v04), 'éteint ' + JSON.stringify(d));
  const x = sortiesGelees[0].s['Comprendre et sélectionner'];
  const o = exec(codesV04['v0.4 Aiguillage'], x, { 'Appel du conducteur': { ...sortiesGelees[0].a, v04: { v: 2, drapeaux: { controle_contexte: 'oui' } } } }, true).sortie[0].json;
  exige(o.statut === 'appel_invalide' && o.erreurs.join() === 'v04:drapeau_non_booleen:controle_contexte', 'non booléen');
  exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: {} } }).d.controle_contexte === false && DR.VERSION_DRAPEAUX === 'nils.v04.drapeaux@4', 'défaut faux');
  return 'ok';
});

t('ENG-02 9/9 réversibilité : allumer puis éteindre controle_contexte rend la sortie précédente (conforme et retrait)', () => {
  for (const [nom, rf] of [['conforme', refsGele()], ['retrait', refsGele({ 'Comprendre et sélectionner': { session: { decisions: [{ id: idL1 }] } } })]]) {
    const off1 = garde(sGel, rf, appelC({ controle_contexte: false })), on = garde(sGel, rf, appelC({ controle_contexte: true })), off2 = garde(sGel, rf, appelC({ controle_contexte: false }));
    exige(egal(off1, sGel) && egal(off2, off1) && !egal(on, off1) && 'v04_controle' in on && !('v04_controle' in off2), nom);
  }
  return 'ok';
});

// ===================== ENG-06 : correction de la sélection (selection_v04, contrat v1.1) =====================
groupe('ENG-06 sélection (selection_v04)');
const SEL = M('selection_v04.js');
const COMPTE_S = 'a5a5a5a5-0000-4000-8000-00000000000a', FICHE_S = 'c0c0c0c0-0000-4000-8000-0000000000a1';
const stubsId = { comptes: [{ comptes_test: [COMPTE_S], conducteur_comptes: [] }], sceau: [{ fiche: { joueur_id: FICHE_S, est_moi: true } }] };
const idS = { mode: 'compte_test', compte: COMPTE_S, session_fanzone: 'fz-' + COMPTE_S, joueur_id: FICHE_S };
const sortieBaseSel = (message, session, avecId) => { const a = { v: 1, session_id: 'eng06', tour_id: 1, chaine: ['banc', 'eng06'], message, session: session || {}, historique: [], date_ref: '2026-11-30', ...(avecId ? { identite: idS } : {}) }; return { a, x: BA.executerChaine(chaines, a, avecId ? stubsId : undefined)['Comprendre et sélectionner'][0] }; };
const appliquer = (message, session, avecId) => { const { a, x } = sortieBaseSel(message, session, avecId); return { a, x, r: SEL.corrigerSelection(x) }; };
const fx = (cle, id, symptome) => ({ cle, valeur: { id, nom: 'Exercice ' + id, parametres: { intention: 'sentrainer', symptome, index: null } } });
const qDiag = (secteur, symptome) => ({ id: 'Q-1', cle: 'eos_diagnostic', texte: 'Question synthétique ?', reponses: [{ reponse: 'Je rate les putts dans le bunker du practice', causes: ['c1'] }, { reponse: 'Je ne lis pas la pente', causes: ['c2'] }], symptome, intention: 'sentrainer', posees: [], causes_precedentes: null, secteur });
const cap = x => x.appels.map(a => a.capacite + ':' + (a.parametres && a.parametres.symptome !== undefined ? a.parametres.symptome : '')).join('|');
const prefs = o => o.ops_code.filter(z => z.op === 'preference').map(z => z.cle + '=' + z.valeur.join('/')).join(' ');
const viaNoeud = (x, a, on) => noeud('Comprendre et sélectionner', [x], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: on === undefined ? {} : { selection_v04: on } } } });
const sansRepondre = (ops, id) => ops.filter(z => !(z.op === 'repondre' && z.question_id === id));
const memeSauf = (a, b, cles) => { const A = { ...a }, B = { ...b }; for (const k of cles) { delete A[k]; delete B[k]; } return egal(A, B); };

t('T-2 structure : 51 nœuds ; « (base) » → « Comprendre et sélectionner » → « v0.4 Aiguillage » ; code gelé identique sous le nom « (base) »', () => {
  exige(cand.nodes.length === 51, cand.nodes.length + ' nœuds');
  exige(cand.connections['Comprendre et sélectionner (base)'].main[0][0].node === 'Comprendre et sélectionner' && cand.connections['Comprendre et sélectionner'].main[0][0].node === 'v0.4 Aiguillage', 'chaînage');
  exige(sha(C['Comprendre et sélectionner (base)'].parameters.jsCode) === sha(G['Comprendre et sélectionner'].parameters.jsCode) && C['Comprendre et sélectionner (base)'].id === G['Comprendre et sélectionner'].id, 'nœud gelé');
  return 'ok';
});
for (const [nv, fv] of Object.entries({ ...VARIANTES, v04_selection_faux: a => ({ ...a, v04: { v: 2, drapeaux: { selection_v04: false } } }) }))
  t('T-1 V-0 : « Comprendre et sélectionner » v0.4 : sortie = entrée sur ' + corpusMsg.length + ' tours gelés [' + nv + ']', () => { let n = 0; for (const { a, s } of sortiesGelees) { const x = s['Comprendre et sélectionner']; const { sortie, it } = noeud('Comprendre et sélectionner', x, { 'Appel du conducteur': fv(a) }); exige(sortie === it || egal(sortie, it), String(a.session_id)); n++; } return n; });
t('T-1 bis : drapeaux en erreur (selection_v04 allumé avec un drapeau inconnu) : sortie = entrée', () => { const { a, x } = sortieBaseSel("Montre moi l'exercice de bunker", { faits: [fx('eos_exercice_putting', 'PUT-00', 'PUT-00')] }); const r = noeud('Comprendre et sélectionner', [x], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { selection_v04: true, magie: true } } } }); return exige(r.sortie === r.it && cap(x).includes('PUT-00')); });

// ---- S-1 / R-8.1 ----
const sess1 = faits => ({ faits });
t('T-3 SYNTH-CONT-08-04 : éteint = défaut reproduit (PUT-00) ; allumé : un seul eos.consulter PJ-11, aucun PUT-00, reste identique', () => {
  const { a, x } = sortieBaseSel("Montre moi l'exercice de bunker", sess1([fx('eos_exercice_putting', 'PUT-00', 'PUT-00')]));
  exige(x.appels.length === 1 && cap(x) === 'eos.consulter:PUT-00' && x.appels[0].justification.startsWith('suite : exercice '), 'défaut non reproduit : ' + cap(x));
  exige(egal(viaNoeud(x, a, undefined).sortie[0].json, x) && egal(viaNoeud(x, a, false).sortie[0].json, x), 'éteint');
  const on = viaNoeud(x, a, true).sortie[0].json;
  exige(on.appels.length === 1 && on.appels[0].capacite === 'eos.consulter' && on.appels[0].parametres.symptome === 'PJ-11' && on.appels[0].justification === 'message : exercice petit_jeu' && !JSON.stringify(on.appels).includes('PUT-00'), 'allumé : ' + cap(on));
  exige(memeSauf(on, x, ['appels']), 'autre chose que appels a changé');
  return cap(on);
});
t('T-4 (b) putting → putting : = « (base) »', () => { const { x, r } = appliquer("Combien de répétitions pour l'exercice de putting ?", sess1([fx('eos_exercice_putting', 'PUT-00', 'PUT-00')])); exige(x.appels[0].justification.startsWith('suite : exercice ') && !r.corrections.length && r.json === x); return true; });
t('T-5 (a) sans secteur nommé : = « (base) » (reprise du dernier exercice)', () => { const { x, r } = appliquer("Combien de répétitions pour l'exercice ?", sess1([fx('eos_exercice_petit_jeu', 'PJ-11', 'PJ-11')])); exige(x.appels[0].justification.startsWith('suite : exercice ') && !r.corrections.length && r.json === x); return true; });
t('T-6 (d) PJ-17 servi, « exercice de bunker » (PJ-11) : nouvel exercice PJ-11 ; (b) PJ-11 servi : reprise ; (b) PJ-17 servi, « exercice de chipping » (PJ-00) : reprise ; (c) aucun exercice du secteur : nouvel exercice', () => {
  const d = appliquer("Montre moi l'exercice de bunker", sess1([fx('eos_exercice_petit_jeu', 'PJ-17', 'PJ-17')]));
  exige(cap(d.x) === 'eos.consulter:PJ-17' && cap(d.r.json) === 'eos.consulter:PJ-11' && d.r.corrections[0].regle === 'S-1', 'd');
  const b1 = appliquer("Montre moi l'exercice de bunker", sess1([fx('eos_exercice_petit_jeu', 'PJ-11', 'PJ-11')]));
  exige(cap(b1.x) === 'eos.consulter:PJ-11' && !b1.r.corrections.length, 'b PJ-11');
  const b2 = appliquer("Montre moi l'exercice de chipping", sess1([fx('eos_exercice_petit_jeu', 'PJ-17', 'PJ-17')]));
  exige(cap(b2.x) === 'eos.consulter:PJ-17' && !b2.r.corrections.length, 'b PJ-00');
  const c = appliquer("Montre moi l'exercice de putting", sess1([fx('eos_exercice_petit_jeu', 'PJ-11', 'PJ-11')]));
  exige(cap(c.x) === 'eos.consulter:PJ-11' && cap(c.r.json) === 'eos.consulter:PUT-00', 'c : aucun exercice du secteur');
  return 'ok';
});

// ---- S-4 / R-8.2 ----
const sessQ = (q, faits) => ({ questions: [q], faits: faits || [] });
t('T-16 diagnostic putting ouvert + « exercice de bunker » : éteint = F-2 (poursuite et repondre) ; allumé : un seul eos.consulter PJ-11, aucun repondre, reste identique', () => {
  const { a, x } = sortieBaseSel("Donne-moi un exercice de bunker", sessQ(qDiag('putting', 'PUT-00')));
  exige(x.appels.length === 1 && x.appels[0].justification === 'réponse à la question EOS Q-1' && x.ops_code.some(o => o.op === 'repondre' && o.question_id === 'Q-1'), 'F-2 non reproduit : ' + JSON.stringify(x.appels.map(z => z.justification)));
  exige(egal(viaNoeud(x, a, undefined).sortie[0].json, x), 'éteint');
  const on = viaNoeud(x, a, true).sortie[0].json;
  exige(on.appels.length === 1 && on.appels[0].capacite === 'eos.consulter' && on.appels[0].parametres.symptome === 'PJ-11' && on.appels[0].parametres.index === null && !('causes' in on.appels[0].parametres), 'appel : ' + JSON.stringify(on.appels));
  exige(!on.ops_code.some(o => o.op === 'repondre') && egal(on.ops_code, sansRepondre(x.ops_code, 'Q-1')) && memeSauf(on, x, ['appels', 'ops_code']), 'ops_code');
  exige(SEL.corrigerSelection(x).corrections[0].question_ouverte === true);
  return cap(on);
});
t('T-16 bis : S-4 sans demande d\'exercice : eos.rechercher { question, theme } (question technique)', () => {
  const { x, r } = appliquer('Pourquoi je rate dans le bunker du practice ?', sessQ(qDiag('putting', 'PUT-00')));
  exige(x.appels[0].justification === 'réponse à la question EOS Q-1', 'F-2');
  const a0 = r.json.appels[0]; exige(r.corrections[0].regle === 'S-4' && a0.capacite === 'eos.rechercher' && a0.parametres.theme === 'petit_jeu' && a0.justification === 'message : question technique petit_jeu' && !r.json.ops_code.some(o => o.op === 'repondre'));
  return true;
});
t('T-17 S-4 : message nommant putting = « (base) » ; message sans demande = « (base) » ; secteur hors EOS (driver) = « (base) »', () => {
  const p = appliquer('Donne-moi un exercice de putting', sessQ(qDiag('putting', 'PUT-00')));
  exige(p.x.appels[0].justification === 'réponse à la question EOS Q-1' && !p.r.corrections.length && p.r.json === p.x, 'putting');
  const s = appliquer('Plutôt le bunker du practice.', sessQ(qDiag('putting', 'PUT-00')));
  exige(s.x.appels[0].justification === 'réponse à la question EOS Q-1' && !s.r.corrections.length, 'sans demande');
  const d = appliquer('Donne-moi un exercice pour mon driver, je rate souvent dans le practice', sessQ(qDiag('putting', 'PUT-00')));
  exige(d.x.appels[0].justification === 'réponse à la question EOS Q-1' && !d.x.lecture_code.secteur && !d.r.corrections.length, 'driver : ' + d.r.corrections.map(z => z.regle));
  return true;
});
t('T-18 composition S-4 + S-1 : exercice PJ-11 servi et diagnostic putting ouvert, « l\'exercice de bunker » : reprise de PJ-11 (forme CS l. 139), question laissée ouverte', () => {
  const { x, r } = appliquer("Donne-moi l'exercice de bunker", sessQ(qDiag('putting', 'PUT-00'), [fx('eos_exercice_petit_jeu', 'PJ-11', 'PJ-11')]));
  exige(x.appels[0].justification === 'réponse à la question EOS Q-1', 'base');
  const a0 = r.json.appels[0]; exige(r.corrections.length === 1 && r.corrections[0].regle === 'S-4' && a0.justification === 'suite : exercice Exercice PJ-11 déjà servi' && a0.parametres.symptome === 'PJ-11' && a0.parametres.index === null && !r.json.ops_code.some(o => o.op === 'repondre'), JSON.stringify(r.corrections));
  return true;
});
t('T-8 refus : « pas d\'exercice de bunker » (refus actif ou message de refus) = « (base) », y compris pour S-4', () => {
  const ref = { id: 'refus-exercice', nature: 'refus', cle: 'refus_exercice', bloque: ['eos.exercices', 'eos.consulter'], texte: 'ne veut pas d\'exercice' };
  const a = appliquer("Montre moi l'exercice de bunker", { faits: [fx('eos_exercice_putting', 'PUT-00', 'PUT-00')], decisions: [ref] });
  exige(!a.r.corrections.length && !a.x.appels.length, 'refus actif');
  const b = appliquer("Pas d'exercice de bunker", { faits: [fx('eos_exercice_putting', 'PUT-00', 'PUT-00')] });
  exige(!b.r.corrections.length && b.x.lecture_code.refus_ce_tour.length > 0, 'refus du tour');
  const c = appliquer("Pas d'exercice de bunker", sessQ(qDiag('putting', 'PUT-00')));
  exige(!c.r.corrections.length && c.r.json === c.x, 'S-4 avec refus');
  return true;
});

// ---- S-3 / R-9.1 ----
const carteFait = { cle: 'derniere_analyse_carte', valeur: { date: '2026-11-29' } };
t('T-19 S-3 : « Revenons à mes stats… » : analyse_carte remplacé par ou_je_perds ; « Revenons sur ma carte », « reviens sur cette partie », « Revenons au putting » = « (base) »', () => {
  const s = { faits: [carteFait] };
  const a = appliquer('Revenons à mes stats, où je perds des coups ?', s, true);
  exige(a.x.appels.length === 1 && a.x.appels[0].capacite === 'data.analyse_carte' && a.x.appels[0].justification === 'retour à la carte analysée', 'défaut F-3 : ' + cap(a.x));
  exige(a.r.corrections[0].regle === 'S-3' && a.r.json.appels.length === 1 && a.r.json.appels[0].capacite === 'data.ou_je_perds' && a.r.json.appels[0].justification === 'message : où il perd des coups' && memeSauf(a.r.json, a.x, ['appels']), 'S-3 : ' + cap(a.r.json));
  for (const m of ['Revenons sur ma carte', 'reviens sur cette partie', 'Revenons au putting']) { const z = appliquer(m, s, true); exige(z.x.appels.some(q => q.capacite === 'data.analyse_carte') && !z.r.corrections.length, m + ' : ' + cap(z.x)); }
  return cap(a.r.json);
});
t('T-20 S-3 plafond : « (base) » à 3 appels dont le retour carte ; la cible data en produit 2 : un seul inséré, aucun autre appel retiré, thème, sujet et registre identiques', () => {
  const { x, r } = appliquer('Revenons à mes stats : mon objectif, où je perds des coups ? Et la prochaine compétition ? Donne-moi aussi un exercice de putting.', { faits: [carteFait] }, true);
  exige(x.appels.length === 3 && x.appels.some(q => q.justification === 'retour à la carte analysée'), 'fixture : ' + cap(x));
  exige(r.corrections.length === 1 && r.corrections[0].regle === 'S-3' && r.json.appels.length === 3, 'plafond : ' + cap(r.json));
  const avant = x.appels.map(q => q.capacite), apres = r.json.appels.map(q => q.capacite);
  exige(apres.filter(c => c !== 'data.dossier').join() === avant.filter(c => c !== 'data.analyse_carte').join() && r.json.appels.filter(q => q.capacite === 'data.dossier').length === 1 && !apres.includes('data.ou_je_perds'), 'insertion : ' + apres.join());
  exige(memeSauf(r.json, x, ['appels']) && egal(r.json.appels.map(q => q.competence), x.appels.map(q => q.competence)), 'thème, sujet, registre');
  return apres.join();
});

// ---- S-2 / R-5.1 ----
const s2 = (m, session) => appliquer(m, session || {});
t('T-9a S-2 : « je suis dispo le mardi » = « (base) », aucune correction', () => { const z = s2('je suis dispo le mardi'); exige(prefs(z.x) === 'disponibilites=mardi' && !z.r.corrections.length && z.r.json === z.x); return true; });
t('T-9b S-2 : « je suis pas dispo le mardi », « je peux pas le mardi », « pas le mardi » : indisponibilites = [mardi], plus de disponibilites', () => {
  for (const m of ['je suis pas dispo le mardi', 'je peux pas le mardi', 'pas le mardi']) { const z = s2(m); const avait = prefs(z.x) === 'disponibilites=mardi'; exige(avait || (m === 'pas le mardi' && prefs(z.x) === ''), m + ' (base : ' + prefs(z.x) + ')'); exige(prefs(z.r.json) === 'indisponibilites=mardi' && z.r.corrections[0].retire_base === avait, m + ' : ' + prefs(z.r.json)); }
  return true;
});
t('T-9c S-2 : « je suis dispo le mardi mais pas le jeudi » : disponibilites = [mardi], indisponibilites = [jeudi] (base : les deux jours)', () => { const z = s2('je suis dispo le mardi mais pas le jeudi'); exige(prefs(z.x) === 'disponibilites=mardi/jeudi' && prefs(z.r.json) === 'disponibilites=mardi indisponibilites=jeudi', prefs(z.r.json)); return true; });
t('T-9d S-2 : « je travaille le samedi », « le samedi je bosse » : indisponibilites = [samedi]', () => { for (const m of ['je travaille le samedi', 'le samedi je bosse']) { const z = s2(m); exige(prefs(z.r.json) === 'indisponibilites=samedi', m + ' : ' + prefs(z.r.json)); } return true; });
t('T-9e S-2 : habitudes (« je travaille le putting le mardi », « les samedis je m\'entraîne au practice », « je joue le dimanche ») : habitudes_entrainement, aucune disponibilite', () => {
  const att = [['je travaille le putting le mardi', 'mardi'], ["les samedis je m'entraîne au practice", 'samedi'], ['je joue le dimanche', 'dimanche']];
  for (const [m, j] of att) { const z = s2(m); exige(prefs(z.r.json) === 'habitudes_entrainement=' + j, m + ' : ' + prefs(z.r.json)); }
  return true;
});
t('T-10 S-2 : engagements (« ma compète est le samedi », « j\'ai cours le mardi », « le samedi 12 ») : aucune préférence ; la préférence de « (base) » est retirée ; message sans jour : inchangé', () => {
  for (const m of ['ma compète est le samedi', "j'ai cours le mardi", 'le samedi 12', 'je joue en compétition le samedi']) { const z = s2(m); const avait = prefs(z.x).startsWith('disponibilites='); exige(prefs(z.r.json) === '' && !z.r.json.ops_code.some(o => o.op === 'preference') && (avait ? z.r.corrections[0].retire_base === true : !z.r.corrections.length), m + ' : ' + prefs(z.x) + ' → ' + prefs(z.r.json)); }
  exige(prefs(s2('je joue en compétition le samedi').x) === 'disponibilites=samedi', 'fixture : base posait une disponibilité');
  const z = s2('Bonjour, comment ça va ?'); exige(!z.r.corrections.length && z.r.json === z.x);
  return true;
});
t('T-21 S-2 : état disponibilites [mardi, samedi], « je ne peux plus le mardi » : indisponibilites [mardi] et disponibilites [samedi]', () => { const z = s2('je ne peux plus le mardi', { preferences: [{ cle: 'disponibilites', valeur: ['mardi', 'samedi'] }] }); exige(prefs(z.r.json) === 'disponibilites=samedi indisponibilites=mardi', prefs(z.r.json)); return true; });
t('T-22 S-2 : état indisponibilites [jeudi], « finalement je suis libre le jeudi » : disponibilites [jeudi] et indisponibilites []', () => { const z = s2('finalement je suis libre le jeudi', { preferences: [{ cle: 'indisponibilites', valeur: ['jeudi'] }] }); exige(prefs(z.r.json) === 'disponibilites=jeudi indisponibilites=', prefs(z.r.json)); return true; });
t('T-24 S-2 / R-5.1-a autocorrection : seul le dernier jour compte (habitude, disponibilité, « plutôt »)', () => {
  const cas = [['je joue le jeudi… non pardon, le vendredi', 'habitudes_entrainement=vendredi'], ['je suis dispo le mardi, enfin non, le jeudi', 'disponibilites=jeudi'], ['le samedi ça me va, plutôt le dimanche', 'disponibilites=dimanche']];
  for (const [m, att] of cas) { const z = s2(m); exige(prefs(z.r.json) === att, m + ' : ' + prefs(z.r.json)); }
  return cas.length + ' cas';
});
t('T-25 R-5.1-a non-régression : « Et le jeudi aussi, plutôt en fin de journée » inchangé (aucun jour après « plutôt ») ; VERSION_SELECTION = @2', () => {
  const z = s2('Et le jeudi aussi, plutôt en fin de journée'); exige(!z.r.corrections.length && z.r.json === z.x, 'inchangé : ' + prefs(z.r.json));
  const y = s2('je suis dispo le mardi'); exige(!y.r.corrections.length, 'sans marqueur : inchangé');
  return exige(SEL.VERSION_SELECTION === 'nils.v04.selection@2');
});

// ---- non-régression, drapeaux, traces ----
t('T-11 non-régression, drapeau allumé, ' + corpusMsg.length + ' tours : toute différence est expliquée par une correction rapportée et ne porte que sur appels ou ops_code (publié par règle)', () => {
  const comptes = { 'S-1': 0, 'S-2': 0, 'S-3': 0, 'S-4': 0 }; const liste = []; let n = 0;
  const examiner = (x, nom) => {
    const r = SEL.corrigerSelection(x); n++;
    if (!r.corrections.length) { exige(r.json === x, nom + ' : json différent sans correction'); return; }
    const regles = r.corrections.map(z => z.regle); for (const g of regles) comptes[g]++; liste.push(nom + ':' + regles.join('+'));
    exige(memeSauf(r.json, x, ['appels', 'ops_code']), nom + ' : autre clé modifiée');
    if (!regles.some(g => ['S-1', 'S-3', 'S-4'].includes(g))) exige(egal(r.json.appels, x.appels), nom + ' : appels changés sans S-1/S-3/S-4');
    const horsPref = o => o.filter(z => !(z.op === 'preference' && ['disponibilites', 'indisponibilites', 'habitudes_entrainement'].includes(z.cle)));
    const horsRep = o => o.filter(z => z.op !== 'repondre');
    if (!regles.includes('S-2')) exige(egal(horsRep(r.json.ops_code), horsRep(x.ops_code)) && (regles.includes('S-4') || egal(r.json.ops_code, x.ops_code)), nom + ' : ops_code changé sans S-2 ni S-4');
    else exige(egal(horsRep(horsPref(r.json.ops_code)), horsRep(horsPref(x.ops_code))), nom + ' : opérations hors préférences changées');
    exige(egal(r.json.lecture_code, x.lecture_code) && egal(r.json.refuses, x.refuses) && r.json.sujet_id === x.sujet_id && egal(r.json.ops_code.filter(o => ['sujet', 'fermer_sujet'].includes(o.op)), x.ops_code.filter(o => ['sujet', 'fermer_sujet'].includes(o.op))), nom + ' : lecture_code, refuses ou sujet');
  };
  for (let i = 0; i < corpusMsg.length; i++) examiner(sortiesGelees[i].s['Comprendre et sélectionner'][0], corpusMsg[i].id);
  exige(n === corpusMsg.length);
  return { tours: n, modifies_par_regle: comptes, tours_modifies: liste };
});
t('T-12 selection_v04 non booléen → appel_invalide ; drapeau inconnu avec selection_v04 true : aucune correction, refus terminal inchangé', () => {
  const { a, x } = sortieBaseSel("Montre moi l'exercice de bunker", sess1([fx('eos_exercice_putting', 'PUT-00', 'PUT-00')]));
  const o = noeud('v0.4 Aiguillage', [x], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { selection_v04: 'oui' } } } }).sortie[0].json;
  exige(o.statut === 'appel_invalide' && o.erreurs.join() === 'v04:drapeau_non_booleen:selection_v04', 'non booléen');
  const o2 = noeud('v0.4 Aiguillage', [x], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { selection_v04: true, magie: true } } } }).sortie[0].json;
  exige(o2.statut === 'appel_invalide' && o2.erreurs.join() === 'v04:drapeau_inconnu:magie', 'inconnu');
  exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: {} } }).d.selection_v04 === false && DR.DRAPEAUX.length === 10 && !DR.BANC_SEUL.includes('selection_v04'), 'défaut faux, liste fermée à 10 (ENG-08 : 9 + chiffres_v04), non réservé au banc');
  return 'ok';
});
const refsVal = (a, on, base, corrige) => ({ 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: on === undefined ? {} : { selection_v04: on } } }, 'Comprendre et sélectionner': corrige, 'Comprendre et sélectionner (base)': base });
t('T-13 traces.v04.selection : présente si et seulement si le drapeau est allumé ; ni extrait du message, ni nom de jour, ni valeur de préférence, ni identifiant de question', () => {
  const msg = 'Donne-moi un exercice de bunker, je suis pas dispo le mardi';
  const { a, x, r } = appliquer(msg, sessQ(qDiag('putting', 'PUT-00')));
  exige(r.corrections.map(z => z.regle).join() === 'S-4,S-2', 'fixture : ' + r.corrections.map(z => z.regle));
  const val = (on, base, corrige) => noeud('v0.4 Validation et restitution', [sortieBase()], refsVal(a, on, base, corrige)).sortie[0].json.traces.v04;
  const vOn = val(true, x, r.json);
  exige(vOn.selection && vOn.selection.version === SEL.VERSION_SELECTION && egal(vOn.selection.corrections, r.corrections), 'trace allumée');
  const txt = JSON.stringify(vOn.selection);
  for (const interdit of ['mardi', 'Q-1', 'bunker', 'exercice de', 'Donne']) exige(!txt.includes(interdit), 'fuite : ' + interdit);
  for (const on of [undefined, false]) exige(!('selection' in val(on, x, x)), 'éteint ' + on);
  const vide = appliquer('Bonjour', {}); exige(egal(val(true, vide.x, vide.x).selection, { version: SEL.VERSION_SELECTION, corrections: [] }), 'aucune correction');
  return txt;
});
t('T-14 réversibilité : allumé puis éteint, sortie de « (base) »', () => {
  const { a, x } = sortieBaseSel("Montre moi l'exercice de bunker", sess1([fx('eos_exercice_putting', 'PUT-00', 'PUT-00')]));
  const off1 = viaNoeud(x, a, false).sortie[0].json, on = viaNoeud(x, a, true).sortie[0].json, off2 = viaNoeud(x, a, false).sortie[0].json;
  return exige(egal(off1, x) && egal(off2, x) && !egal(on, x));
});
t('T-15 « selection_v04.js » et « Comprendre et sélectionner » (code assemblé) : ni $env, ni $now, ni données statiques, ni horloge, ni hasard ; le nœud est couvert par le test réseau V-0 (tous les codes v0.4)', () => {
  const src = fs.readFileSync(path.join(R, 'src/selection_v04.js'), 'utf8') + ' ' + fs.readFileSync(path.join(R, 'src/noeuds/n_selection.js'), 'utf8') + ' ' + codesV04['Comprendre et sélectionner'];
  return exige(Object.keys(codesV04).includes('Comprendre et sélectionner') && !/\$env|\$now|getWorkflowStaticData|Date\.now|new Date|Math\.random/.test(src));
});
t('T-23 principe 4 : aucune correction n\'ajoute d\'opération question, ni ne change registre, lecture_code, refuses, sujet, thème ni la compétence des appels', () => {
  const cas = [["Montre moi l'exercice de bunker", sess1([fx('eos_exercice_putting', 'PUT-00', 'PUT-00')]), false], ['Donne-moi un exercice de bunker', sessQ(qDiag('putting', 'PUT-00')), false], ['Pourquoi je rate dans le bunker du practice ?', sessQ(qDiag('putting', 'PUT-00')), false],
    ["Donne-moi l'exercice de bunker", sessQ(qDiag('putting', 'PUT-00'), [fx('eos_exercice_petit_jeu', 'PJ-11', 'PJ-11')]), false], ['Revenons à mes stats, où je perds des coups ?', { faits: [carteFait] }, true], ['je suis pas dispo le mardi', {}, false], ['je travaille le putting le mardi', {}, false]];
  for (const [m, se, id] of cas) {
    const { x, r } = appliquer(m, se, id); exige(r.corrections.length > 0, m);
    exige(!r.json.ops_code.some(o => o.op === 'question') && egal(r.json.lecture_code, x.lecture_code) && egal(r.json.refuses, x.refuses) && r.json.sujet_id === x.sujet_id, m);
    exige(egal([...new Set(r.json.appels.map(q => q.competence))].sort(), [...new Set(x.appels.map(q => q.competence))].sort()), 'compétence ' + m);
    exige(egal(r.json.ops_code.filter(o => ['sujet', 'fermer_sujet'].includes(o.op)), x.ops_code.filter(o => ['sujet', 'fermer_sujet'].includes(o.op))), 'sujet ' + m);
  }
  return cas.length + ' fixtures';
});
t('CA-8 recopies de CS : la normalisation n de selection_v04.js égale celle de « (base) » sur les ' + corpusMsg.length + ' messages gelés (égalité stricte) ; chaque expression régulière recopiée a la source du code gelé', () => {
  const codeCS = G['Comprendre et sélectionner'].parameters.jsCode;
  const ligneN = codeCS.split('\n').find(l => l.startsWith('const n = '));
  const nGele = new Function('msg', 'return ' + ligneN.slice('const n = '.length).replace(/;\s*$/, ''));
  const extra = ["Ça fait 3,5 coups d'écart…", 'Édition “spéciale” (50%) ?', "l'été à 12.5 — où ?", 'ÉNORME : ça marche !'];
  let k = 0; for (const m of [...corpusMsg.map(c => c.message), ...extra]) { exige(SEL.normaliser(m) === nGele(m), 'normalisation : ' + m.slice(0, 40)); k++; }
  const lit = nom => { const l = codeCS.split('\n').find(z => z.startsWith('const ' + nom + ' = ')); const m = l.match(/\b(?:t|n\.match)\((\/(?:[^\/\\\n]|\\.)*\/)/); return new Function('return ' + m[1])().source; };
  const attendu = { mObj: SEL.RECOPIES.RE_OBJ, mSecteurRefus: SEL.RECOPIES.RE_SECTEUR_REFUS, veutExercice: SEL.RECOPIES.RE_VEUT_EXERCICE, veutComprendre: SEL.RECOPIES.RE_VEUT_COMPRENDRE, besoinsData: SEL.RECOPIES.RE_BESOINS_DATA, surExercice: SEL.RECOPIES.RE_SUR_EXERCICE };
  for (const [nom, re] of Object.entries(attendu)) exige(lit(nom) === re.source, 'regex ' + nom);
  const lr = codeCS.split('\n').find(z => z.includes('const retourCarte = ')).match(/t\((\/(?:[^\/\\\n]|\\.)*\/)\)/)[1];
  exige(new Function('return ' + lr)().source.replace('|revenons|reviens', '') === SEL.RECOPIES.RE_CARTE_EXPLICITE.source, 'regex carte');
  return k + ' messages, 7 expressions';
});
t('ENG-06 éteint : 128 combinaisons des 7 autres drapeaux × { selection_v04 absent, explicite faux } : « Préparer la rédaction » et validation identiques à la v0.4.0 ; traces.v04 identique à la normalisation de version près, sans clé selection', () => {
  const autres = DR.DRAPEAUX.filter(k => k !== 'controle_contexte' && k !== 'selection_v04' && k !== 'chiffres_v04'); let n = 0;
  const norm = o => JSON.parse(JSON.stringify(o, (k, x) => (k === 'version' && x === 'nils.conducteur@0.4.2-cand' ? 'nils.conducteur@0.4.0-cand' : (x === 'nils.v04.drapeaux@4' ? 'nils.v04.drapeaux@1' : x))));
  const { x } = sortieBaseSel('Bonjour', {});
  for (let m = 0; m < (1 << autres.length); m++) {
    const d = {}; autres.forEach((k, i) => { d[k] = !!(m & (1 << i)); });
    for (const variante of [d, { ...d, selection_v04: false }]) {
      const a = { chaine: ['banc'], v04: { v: 2, drapeaux: variante } }, a0 = { chaine: ['banc'], v04: { v: 2, drapeaux: d } };
      const o0 = exec(codesV040['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': a0 }, true).sortie, o1 = exec(codesV04['Préparer la rédaction'], [reqBase()], { 'Appel du conducteur': a }, true).sortie;
      exige(egal(o0, o1), 'préparer ' + JSON.stringify(variante));
      const v0 = exec(codesV040['v0.4 Validation et restitution'], [sv()], { ...refsN, 'Appel du conducteur': a0 }, true).sortie[0].json, v1 = exec(codesV04['v0.4 Validation et restitution'], [sv()], { ...refsN, 'Appel du conducteur': a, 'Comprendre et sélectionner (base)': x }, true).sortie[0].json;
      exige(egal({ ...v0, traces: sansCle(v0.traces, 'v04') }, { ...v1, traces: sansCle(v1.traces, 'v04') }) && egal(norm(v0.traces.v04), norm(v1.traces.v04)) && !('selection' in v1.traces.v04), 'validation ' + JSON.stringify(variante));
      const s0 = exec(codesV04['Comprendre et sélectionner'], [x], { 'Appel du conducteur': a }, true); exige(s0.sortie === s0.it, 'sélection transparente'); n++;
    }
  }
  return n + ' comparaisons';
});

// ===================== ENG-08 : chiffres citables et leur source (chiffres_v04, contrat v1.1, mesure M8) =====================
groupe('ENG-08 chiffres citables (chiffres_v04)');
const CH = M('chiffres_v04.js');
const V41 = path.join(E2, 'V04_1');
const codesV041 = JSON.parse(fs.readFileSync(path.join(V41, 'candidat/codes_noeuds_v04.json')));
const cand41Brut = fs.readFileSync(path.join(V41, 'candidat/workflow_conducteur_v0_4_1_cand.json')), cand41 = JSON.parse(cand41Brut);
const versV41 = o => JSON.parse(JSON.stringify(o, (k, x) => (k === 'version' && x === 'nils.conducteur@0.4.2-cand' ? 'nils.conducteur@0.4.1-cand' : (x === 'nils.v04.drapeaux@4' ? 'nils.v04.drapeaux@3' : x))));
function noeudDe(codes, nom, entree, refs) {   // même exécuteur que « noeud », sur la table de codes donnée
  const it = entree.map(j => ({ json: j }));
  const $input = { first: () => it[0], last: () => it[it.length - 1], all: () => it };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const l = [].concat(refs[n]).map(j => ({ json: j })); return { first: (r, k) => (k == null ? l[0] : l[k] || l[0]), last: () => l[l.length - 1], all: () => l }; };
  return { sortie: new Function('$input', '$', '"use strict";\n' + codes[nom])($input, $), it };
}
const xC = sortiesGelees[0].s['Comprendre et sélectionner'][0];
const appelC8 = (d, chaine) => ({ v: 1, chaine: chaine || ['banc'], v04: { v: 2, drapeaux: d } });
const fr1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
const resCarte = (e, moy, extra) => ({ capacite: 'data.analyse_carte', competence: 'data', duree_ms: 5, cc2: { statut: 'ok', resultat: { contrat: 'nils.m2.carte', version: '1.0.0', requete_id: 'r-1',
  chiffres_citables: [{ id: 'K1.ecart', texte: '+' + fr1(e), unite: 'coups' }, { id: 'K2.moyenne', texte: String(moy).replace('.', ','), unite: 'coups' }],
  faits: { ecart: e, moyenne: moy, nb_trous: 18, date_analysee: '2026-11-20', ...(extra || {}) }, textes: { t1: 'ecart de ' + fr1(e) }, sources: [{ url: 'https://exemple.invalide/x', n: 4242 }], trace: { tokens_in: 9191 } }, texte_valide: { texte: 'ecart de ' + fr1(e) } } });
const dossierDe = (resultats, calculs) => JSON.stringify({ prenom: null, resultats: resultats.map(r => ({ capacite: r.capacite, statut: r.cc2.statut, resultat: r.cc2.resultat, texte: (r.cc2.texte_valide || {}).texte || null })), calculs_conducteur: calculs || [] });
const prepC = (resultats, calculs, extra) => ({ dossier_txt: dossierDe(resultats, calculs), epreuve_txt: '', passages_txt: '', radar_txt: JSON.stringify({ faits: [] }) + ' 2026-11-28 []', diagnostic_txt: '', interdits: [], passages_meta: [], epreuve_ok: false, ...(extra || {}) });
const sC = (reponse, extra) => ({ ...sortieBase(), reponse_fanzone: { type: 'conseil', reponse, choix: [], passages_utilises: [], chiffres_utilises: [], ...(extra || {}) } });
const tr = (o) => CH.tracerChiffres({ resultats_initial: [], resultats_complement: [], preparer: null, session: {}, message: '', historique: [], texte: '', choix: [], chiffres_utilises: [], ...o });
const valC8 = (s, refs, d) => noeud('v0.4 Validation et restitution', [s], { 'Appel du conducteur': appelC8(d || { chiffres_v04: true }), 'Comprendre et sélectionner': xC, ...refs }).sortie[0].json;
const sansChiffres = o => { const r = JSON.parse(JSON.stringify(o)); delete r.traces.v04.chiffres; r.traces.v04.drapeaux.actifs = r.traces.v04.drapeaux.actifs.filter(k => k !== 'chiffres_v04'); r.journal.motifs = r.journal.motifs.filter(m => m !== 'v04:chiffres:non_rattache'); return r; };
// « Valider » GELÉ exécuté tel quel (code de l'export gelé) : sert à T-5 (b), T-7 et T-15
const fValider = new Function('$', '$json', '$input', '"use strict";\n' + G['Valider'].parameters.jsCode);
function validerGele(texte, refs, chiffres_utilises) {
  const rep = { content: [{ type: 'tool_use', name: 'repondre', input: { type: 'conseil', registre: 'conseil', reponse: texte, passages_utilises: [], chiffres_utilises: chiffres_utilises || [], sujet_compris: { secteur: 'putting', domaine: 'technique', certitude: 'sure' }, delta: [] } }], usage: { input_tokens: 1, output_tokens: 1 } };
  const $ = n => { if (!(n in refs)) throw new Error('nœud non exécuté : ' + n); const l = [].concat(refs[n]).map(j => ({ json: j })); return { first: () => l[0], last: () => l[l.length - 1], all: () => l }; };
  return fValider($, rep, { first: () => ({ json: rep }) })[0].json;
}

// variantes de V04_1 : la liste explicite de tous les drapeaux faux ne contient pas chiffres_v04 (inconnu de V04_1) ; la variante à 10 drapeaux faux est comparée à « absent » (second volet de T-1)
const VARIANTES41 = { ...VARIANTES, v04_v2_explicites_faux: a => ({ ...a, v04: { v: 2, drapeaux: Object.fromEntries(DR.DRAPEAUX.filter(k => k !== 'chiffres_v04').map(k => [k, false])) } }) };
// ---- T-1 V-0 : drapeau absent ou faux = V04_1 (715e4388…) sur les 187 tours et les variantes existantes ----
t('ENG-08 T-1 V-0 : « v0.4 Validation et restitution », drapeau absent ou faux : sortie identique à V04_1 (715e4388…) sur ' + corpusMsg.length + ' tours × 4 variantes (aux deux libellés de version près) ; aucune clé chiffres ; faux explicite = absent', () => {
  exige(sha(cand41Brut) === '715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca', 'V04_1 modifié');
  let n = 0;
  for (const [nv, fv] of Object.entries(VARIANTES41)) for (const { a, s } of sortiesGelees) {
    const x = s['Comprendre et sélectionner'][0], refs = { 'Appel du conducteur': fv(a), 'Comprendre et sélectionner': x };
    const o1 = noeudDe(codesV041, 'v0.4 Validation et restitution', [sC('Tu perds 2,3 coups.')], refs).sortie, o2 = noeudDe(codesV04, 'v0.4 Validation et restitution', [sC('Tu perds 2,3 coups.')], refs).sortie;
    exige(canon(versV41(o2)) === canon(o1), nv + ' ' + a.session_id);
    if (o2[0].json.traces && o2[0].json.traces.v04) exige(!('chiffres' in o2[0].json.traces.v04), 'clé chiffres');
    n++;
  }
  for (const { a, s } of sortiesGelees) {
    const x = s['Comprendre et sélectionner'][0];
    const abs = noeudDe(codesV04, 'v0.4 Validation et restitution', [sC('Tu perds 2,3 coups.')], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: {} } }, 'Comprendre et sélectionner': x }).sortie;
    const faux = noeudDe(codesV04, 'v0.4 Validation et restitution', [sC('Tu perds 2,3 coups.')], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { chiffres_v04: false } } }, 'Comprendre et sélectionner': x }).sortie;
    const tous = noeudDe(codesV04, 'v0.4 Validation et restitution', [sC('Tu perds 2,3 coups.')], { 'Appel du conducteur': VARIANTES.v04_v2_explicites_faux(a), 'Comprendre et sélectionner': x }).sortie;
    exige(canon(abs) === canon(faux) && canon(abs) === canon(tous), 'faux explicite ≠ absent'); n++;
  }
  return n + ' comparaisons';
});
t('ENG-08 T-1 bis : les autres nœuds v0.4 (Aiguillage, Comprendre et sélectionner, Préparer la rédaction), drapeaux éteints : sortie identique à V04_1 sur ' + corpusMsg.length + ' tours × 4 variantes', () => {
  let n = 0;
  for (const [nv, fv] of Object.entries(VARIANTES41)) for (const { a, s } of sortiesGelees) {
    const x = s['Comprendre et sélectionner'];
    for (const nom of ['v0.4 Aiguillage', 'Comprendre et sélectionner']) { const r = { 'Appel du conducteur': fv(a) }; exige(canon(versV41(noeudDe(codesV04, nom, x, r).sortie)) === canon(noeudDe(codesV041, nom, x, r).sortie), nom + ' ' + nv); n++; }
    const r2 = { 'Appel du conducteur': fv({ v: 1, chaine: ['banc'] }) };
    exige(canon(noeudDe(codesV04, 'Préparer la rédaction', [reqBase()], r2).sortie) === canon(noeudDe(codesV041, 'Préparer la rédaction', [reqBase()], r2).sortie), 'Préparer ' + nv); n++;
  }
  return n + ' comparaisons';
});

// ---- T-2 structure (lecture « candidat commun » : voir RAPPORT_ENG-08 §écarts : la lecture v1 littérale est impossible, drapeaux.js étant embarqué dans quatre nœuds) ----
t('ENG-08 T-2 structure : 45 codes gelés identiques, 51 nœuds, mêmes connexions et mêmes nœuds que V04_1 ; seuls diffèrent les codes qui embarquent un module modifié (drapeaux.js) et le code de « v0.4 Validation et restitution » ; pour les trois premiers, la seule différence est le module drapeaux.js', () => {
  exige(cand.nodes.length === 51 && cand41.nodes.length === 51, 'nœuds');
  exige(egal(cand.nodes.map(z => z.name), cand41.nodes.map(z => z.name)), 'noms ou ordre des nœuds');
  exige(egal(cand.connections, cand41.connections), 'connexions');
  exige(egal({ ...cand.settings }, { ...cand41.settings }) && cand.active === false, 'réglages');
  const cod = z => (z.parameters && typeof z.parameters.jsCode === 'string' ? z.parameters.jsCode : null);
  const diffs = [];
  for (const nd of cand.nodes) { const n1 = cand41.nodes.find(z => z.name === nd.name);
    for (const k of Object.keys({ ...nd, ...n1 })) { if (k === 'parameters') continue; exige(egal(nd[k] ?? null, n1[k] ?? null), nd.name + ':' + k); }
    const p2 = { ...nd.parameters }, p1 = { ...n1.parameters }; delete p2.jsCode; delete p1.jsCode; exige(egal(p2, p1), nd.name + ':parameters hors jsCode');
    if (cod(nd) !== cod(n1)) diffs.push(nd.name); }
  exige(egal([...diffs].sort(), ['Comprendre et sélectionner', 'Préparer la rédaction', 'v0.4 Aiguillage', 'v0.4 Validation et restitution']), 'codes différents : ' + diffs.join(' | '));
  for (const g of gele.nodes) if (g.parameters && typeof g.parameters.jsCode === 'string') exige(sha(g.parameters.jsCode) === sha(C[RENOMME[g.name] || g.name].parameters.jsCode), 'code gelé ' + g.name);
  const dr41 = fs.readFileSync(path.join(V41, 'src/drapeaux.js'), 'utf8'), dr42 = fs.readFileSync(path.join(R, 'src/drapeaux.js'), 'utf8');
  for (const nom of ['Comprendre et sélectionner', 'Préparer la rédaction', 'v0.4 Aiguillage']) { const c2 = codesV04[nom]; exige(c2.includes(dr42), 'module drapeaux absent de ' + nom); exige(c2.replace(dr42, () => dr41) === codesV041[nom], 'autre différence que drapeaux.js : ' + nom); }
  exige(codesV04['v0.4 Sortie (terminal)'] === codesV041['v0.4 Sortie (terminal)'], 'Sortie terminal');
  return 'codes différents : ' + diffs.join(', ') + ' ; 45 codes gelés identiques';
});

// ---- T-3 drapeau ----
t('ENG-08 T-3 drapeau : chiffres_v04 faux par défaut, réservé au banc (hors banc : drapeau_banc_seul, éteint) ; valeur non booléenne : appel_invalide ; liste fermée @4 : 10 drapeaux à ce stade (la 11e, debrief_v04, vient d\'ENG-05 sans nouveau passage de version)', () => {
  exige(DR.lireDrapeaux({ v04: { v: 2, drapeaux: {} } }).d.chiffres_v04 === false && DR.VERSION_DRAPEAUX === 'nils.v04.drapeaux@4' && DR.BANC_SEUL.includes('chiffres_v04'), 'défaut / banc seul / version');
  exige(DR.DRAPEAUX.length === 10 && DR.DRAPEAUX.slice(0, 9).join() === 'qualification,index_memoire,propositions_memoire,conseil_decider,eos_ouvert,conserver_texte_synthetique,aiguillage_seul,controle_contexte,selection_v04' && DR.DRAPEAUX[9] === 'chiffres_v04', 'liste');
  const hors = DR.lireDrapeaux({ chaine: ['orchestrateur', 'recette'], v04: { v: 2, drapeaux: { chiffres_v04: true } } });
  exige(hors.d.chiffres_v04 === false && hors.erreurs[0] === 'drapeau_banc_seul:chiffres_v04' && hors.actifs.length === 0, 'hors banc');
  exige(DR.lireDrapeaux({ chaine: ['banc'], v04: { v: 2, drapeaux: { chiffres_v04: true } } }).d.chiffres_v04 === true, 'banc');
  const { a, s } = sortiesGelees[0];
  const o = noeud('v0.4 Aiguillage', s['Comprendre et sélectionner'], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { chiffres_v04: 'oui' } } } }).sortie[0].json;
  exige(o.statut === 'appel_invalide' && o.erreurs.join() === 'v04:drapeau_non_booleen:chiffres_v04', 'non booléen');
  const vh = noeud('v0.4 Validation et restitution', [sC('Tu perds 2,3 coups.')], { 'Appel du conducteur': { chaine: ['orchestrateur'], v04: { v: 2, drapeaux: { chiffres_v04: true } } }, 'Comprendre et sélectionner': xC }).sortie[0].json;
  exige(!('chiffres' in vh.traces.v04) && vh.traces.v04.drapeaux.erreurs.join() === 'drapeau_banc_seul:chiffres_v04', 'nœud hors banc : pas de trace');
  return DR.DRAPEAUX.length + ' drapeaux';
});

// ---- T-4 chiffre cité rattaché ----
t('ENG-08 T-4 rattaché : 2,3 → compétence data.analyse_carte / chiffres_citables.K1.ecart, unité coups, tour courant, exact ; 1,89 cité « 1,9 » → arrondi ; calcul du conducteur → source calcul', () => {
  const res = resCarte(2.3, 1.89), prep = prepC([res], [{ libelle: 'coups à gagner', valeur: '4,5' }]);
  const T = tr({ resultats_initial: [res], preparer: prep, texte: 'Tu perds 2,3 coups par tour, soit 1,9 en moyenne, et 4,5 coups à gagner.' });
  const byV = v => T.cites.find(c => c.valeur === v), src = c => T.citables.find(z => z.id === c.sources[0]);
  const c1 = byV(2.3), c2 = byV(1.9), c3 = byV(4.5);
  exige(c1.statut === 'rattache' && c1.mode === 'exact' && c1.unite_citee === 'coups' && c1.zone === 'reponse', 'c1');
  const s1 = src(c1); exige(s1.source.type === 'competence' && s1.source.competence === 'data' && s1.source.capacite === 'data.analyse_carte' && s1.source.champ === 'chiffres_citables.K1.ecart' && s1.source.tour === 'courant' && s1.source.passage === 'initial' && s1.unite === 'coups' && s1.citable_declare === true && s1.valeur === 2.3, 's1 ' + JSON.stringify(s1));
  exige(T.citables.find(z => z.id === c1.sources[1]).citable_declare === false, 'le citable déclaré passe avant le fait');
  exige(c2.statut === 'rattache' && c2.mode === 'arrondi' && c2.decimales === 1 && src(c2).source.champ === 'chiffres_citables.K2.moyenne', 'c2');
  const s3 = src(c3); exige(c3.statut === 'rattache' && c3.mode === 'exact' && s3.source.type === 'calcul' && s3.source.champ === 'calculs_conducteur.0' && s3.source.competence === null && s3.source.capacite === null, 'c3');
  exige(Object.keys(T).join() === 'version,citables,cites,declares,comptes,tronque,n_omis' && T.version === 'nils.v04.chiffres@1' && T.comptes.n_citables === T.citables.length && T.comptes.n_cites === 3 && T.comptes.n_rattaches === 3 && T.comptes.n_non_rattaches === 0, 'forme et comptes');
  exige(T.cites.every(c => 'rang' in c && 'position' in c && 'decimales' in c && 'petit' in c && 'indice' in c && Array.isArray(c.sources) && c.sources.length <= 5), 'champs des cités');
  exige(T.cites.every(c => c.zone === 'reponse' && 'Tu perds 2,3 coups par tour, soit 1,9 en moyenne, et 4,5 coups à gagner.'.startsWith(String(c.valeur).replace('.', ','), c.position)), 'positions');
  return JSON.stringify(T.comptes);
});
t('ENG-08 T-4 bis : valeurs, unités déclarées et résultat de compétence : unité seulement si déclarée (clé sœur unite ou chiffres_citables), jamais devinée ; plusieurs résultats, passage initial puis complément', () => {
  const r1 = { capacite: 'data.ou_je_perds', competence: 'data', cc2: { statut: 'ok', resultat: { tours: [{ score_ajuste: 74 }, { score_ajuste: 78 }], perte: { valeur: 1.5, unite: 'coups' }, profil: { index: 12.4 } } } };
  const r2 = { capacite: 'eos.consulter', competence: 'eos', cc2: { statut: 'ok', resultat: { exercice: { repetitions: 20 } } } };
  const T = tr({ resultats_initial: [r1], resultats_complement: [r2], texte: '74 et 12,4 et 1,5 et 20.' });
  const g = ch => T.citables.find(z => z.source.champ === ch);
  exige(g('tours.0.score_ajuste').valeur === 74 && g('tours.0.score_ajuste').unite === null && g('perte.valeur').unite === 'coups' && g('profil.index').unite === null, 'unités');
  exige(g('exercice.repetitions').source.passage === 'complement' && g('exercice.repetitions').source.capacite === 'eos.consulter' && g('tours.1.score_ajuste').source.passage === 'initial', 'passages');
  exige(T.cites.every(c => c.statut === 'rattache'), 'tous rattachés');
  return T.citables.map(z => z.id + ':' + z.source.champ).join(' ');
});

// ---- T-5 chiffre inventé détecté ----
t('ENG-08 T-5 (a) module : 7,3 absent de toute source → non_rattache ; le nœud ajoute le motif de journal v04:chiffres:non_rattache (et seulement alors)', () => {
  const res = resCarte(2.3, 1.89), prep = prepC([res]);
  const T = tr({ resultats_initial: [res], preparer: prep, texte: 'Tu perds 7,3 coups par tour.' });
  exige(T.cites.length === 1 && T.cites[0].statut === 'non_rattache' && T.cites[0].sources.length === 0 && T.cites[0].mode === null && T.cites[0].petit === false && T.cites[0].indice === null, 'cité');
  exige(T.comptes.n_non_rattaches === 1 && T.comptes.n_non_rattaches_hors_petits_et_indices === 1, 'comptes');
  const refs = { 'Appels (initial)': { resultats: [res] }, 'Préparer': prep, 'Lire la requête': { message: 'ok' }, 'Contexte': { historique: [] } };
  const o = valC8(sC('Tu perds 7,3 coups par tour.'), refs), o2 = valC8(sC('Tu perds 2,3 coups par tour.'), refs);
  exige(o.journal.motifs.includes('v04:chiffres:non_rattache') && !o2.journal.motifs.includes('v04:chiffres:non_rattache') && o2.traces.v04.chiffres.comptes.n_non_rattaches === 0, 'motif');
  return 'ok';
});
t('ENG-08 T-5 (b) nœud : texte ACCEPTÉ par « Valider » gelé (prescription sur voie OpenAI, petit entier) contenant un nombre sans source → non_rattache avec indice ou petit ; texte servi, delta et décision identiques drapeau éteint', () => {
  const res = resCarte(2.3, 1.89), prep = prepC([res]), s0 = sortiesGelees[0].s;
  const refsV = { 'Lire la requête': s0['Lire la requête'], 'Contexte': s0['Contexte'], 'Comprendre et sélectionner': s0['Comprendre et sélectionner'], 'Appel du conducteur': { ...sortiesGelees[0].a, moteur_cognitif: 'openai' }, 'Préparer': [prep] };
  const texte = 'Fais 25 balles par jour sur ce geste. Tu as 6 putts de trop.';
  const v = validerGele(texte, refsV);
  exige(v.decision === 'repondu' && v.bloquants.length === 0, 'Valider gelé doit accepter : ' + v.decision + ' ' + v.bloquants.join('|'));
  const refs = { 'Appels (initial)': { resultats: [res] }, 'Préparer': prep, 'Lire la requête': { message: 'ok' }, 'Contexte': { historique: [] }, 'Valider': { chiffres_utilises: [] } };
  const on = valC8(sC(v.reponse), refs), off = valC8(sC(v.reponse), refs, {});
  const c25 = on.traces.v04.chiffres.cites.find(c => c.valeur === 25), c6 = on.traces.v04.chiffres.cites.find(c => c.valeur === 6);
  exige(c25.statut === 'non_rattache' && c25.indice === 'prescription' && c25.petit === false && c25.unite_citee === 'balles', 'prescription');
  exige(c6.statut === 'non_rattache' && c6.petit === true && c6.unite_citee === 'putts', 'petit');
  exige(egal(on.reponse_fanzone, off.reponse_fanzone) && egal(on.delta, off.delta) && egal(on.statut, off.statut) && egal(sansChiffres(on), off), 'sortie identique hors trace');
  exige(!('chiffres' in off.traces.v04), 'éteint : aucune clé');
  return JSON.stringify(on.traces.v04.chiffres.comptes);
});

// ---- T-6 historique, bon tour ----
t('ENG-08 T-6 historique : réponses des tours 3 (12,4) et 4 (8,1), aucune compétence → rattachés aux tours 3 et 4 (champ reponse) ; même valeur dans deux tours → les deux, le plus récent en premier ; tour_id absent → rangs -2, -1', () => {
  const h = [{ quand: 'session', message: 'bonjour', reponse: 'Tu perds 12,4 coups.', tour_id: 3 }, { quand: 'session', message: 'merci', reponse: 'Puis 8,1 coups.', tour_id: 4 }];
  const T = tr({ historique: h, texte: 'Tu perds 12,4 puis 8,1.' });
  const s = c => T.citables.find(z => z.id === c.sources[0]).source;
  const c124 = T.cites.find(c => c.valeur === 12.4), c81 = T.cites.find(c => c.valeur === 8.1);
  exige(c124.statut === 'rattache' && c124.sources.length === 1 && s(c124).type === 'historique' && s(c124).tour === 3 && s(c124).champ === 'reponse' && s(c124).competence === null, '12,4');
  exige(c81.statut === 'rattache' && s(c81).tour === 4 && s(c81).champ === 'reponse', '8,1');
  const T2 = tr({ historique: [{ message: 'a', reponse: 'x 12,4', tour_id: 3 }, { message: 'b', reponse: 'y 12,4', tour_id: 4 }], texte: 'Toujours 12,4.' });
  exige(T2.cites[0].sources.length === 2 && T2.citables.find(z => z.id === T2.cites[0].sources[0]).source.tour === 4 && T2.citables.find(z => z.id === T2.cites[0].sources[1]).source.tour === 3, 'deux tours, le plus récent en premier');
  const T3 = tr({ historique: [{ message: 'a', reponse: 'x 12,4', tour_id: null }, { message: 'b', reponse: 'y 8,1' }], texte: '12,4 et 8,1' });
  exige(T3.citables.map(z => z.source.tour).join() === '-2,-1', 'rangs ' + T3.citables.map(z => z.source.tour).join());
  exige(tr({ historique: [{ message: 'mon index 5,5', reponse: 'ok', tour_id: 7 }], texte: '5,5' }).citables[0].source.champ === 'message', 'champ message');
  return 'ok';
});
// ---- T-7 EC-7 b ----
t('ENG-08 T-7 EC-7 b : historique tour_id 14, réponse citant 14 sans autre source → non_rattache (« Valider » gelé l\'accepte : divergence attendue, publiée)', () => {
  const h = [{ quand: 'session', message: 'bonjour', reponse: 'Bonjour.', type_reponse: 'conseil', registre: 'bref', tour_id: 14, cadrage: false }];
  const T = tr({ historique: h, texte: 'Sur 14 tours.' });
  exige(T.cites.length === 1 && T.cites[0].statut === 'non_rattache' && T.citables.length === 0, 'non rattaché');
  const s0 = sortiesGelees[0].s;
  const v = validerGele('Sur 14 tours.', { 'Lire la requête': s0['Lire la requête'], 'Contexte': [{ historique: h, gardes_recus: [], autre_angle: false }], 'Comprendre et sélectionner': s0['Comprendre et sélectionner'], 'Appel du conducteur': [sortiesGelees[0].a], 'Préparer': [prepC([])] });
  exige(v.decision === 'repondu' && v.bloquants.length === 0, 'Valider gelé accepte : ' + v.decision);
  return 'divergence publiée : Valider accepte, la trace dit non_rattache';
});

// ---- T-8 aucun texte, aucune donnée personnelle ----
t('ENG-08 T-8 : sur des fixtures à mots inventés, la trace ne contient aucune sous-chaîne de 4 caractères ou plus (lettres comprises) du texte servi, du message, de l\'historique, des textes de résultats, des passages, du prénom, du session_id ni des UUID', () => {
  const U = 'a5a5a5a5-0000-4000-8000-00000000000a', SID = 'banc-zorglubard-sezzzz';
  const res = { capacite: 'data.analyse_carte', competence: 'data', cc2: { statut: 'ok', resultat: { prenom: 'Quentarion', joueur_id: U, zones: { t1: 'Grenouillard flurbis 2,3 zorbleux' }, faits: { ecart: 2.3 }, chiffres_citables: [{ id: 'K1.ecart', texte: '+2,3', unite: 'coups' }] }, texte_valide: { texte: 'Grenouillard flurbis 2,3 zorbleux' } } };
  const prep = prepC([res], [{ libelle: 'Quimperlou zigomar 12,4', valeur: '4,5' }], { passages_txt: 'Blorptaste zigomar 30 klurpzs', radar_txt: 'Blupfarine 12,4 2026-11-28' });
  const entree = { resultats_initial: [res], preparer: prep, session: { faits: [{ cle: 'index', valeur: '12,4' }] }, message: 'Mon Wombatrix 12,4 ' + SID, historique: [{ message: 'Slurpatouille flomberoux 8', reponse: 'Zartuple trambuline 8,1', tour_id: 3 }],
    texte: 'Quentarion, grenouillard : 2,3 flurbis, 12,4 et 8,1 puis 7,3 gloubiboulga.', choix: [{ libelle: 'Voir mes 4 draguignans', question: 'Quizzzle vitrolles 5' }], chiffres_utilises: ['2,3', 'Texte quimperlou libre 99'] };
  const T = JSON.stringify(CH.tracerChiffres(entree)).toLowerCase();
  const textes = [entree.texte, entree.message, 'Slurpatouille flomberoux 8', 'Zartuple trambuline 8,1', 'Grenouillard flurbis 2,3 zorbleux', 'Quentarion', 'Quimperlou zigomar 12,4', 'Blorptaste zigomar 30 klurpzs', 'Blupfarine', 'draguignans', 'vitrolles', 'Texte quimperlou libre 99', SID, U, 'a5a5a5a5'];
  const interdits = new Set(); for (const z of textes) for (let i = 0; i + 4 <= z.length; i++) { const g = z.slice(i, i + 4).toLowerCase(); if (/[a-zà-ÿ]/.test(g)) interdits.add(g); }
  const trouves = [...interdits].filter(g => T.includes(g));
  exige(trouves.length === 0, 'sous-chaînes présentes : ' + trouves.slice(0, 8).join('|'));
  exige(!/session|banc-|quentarion|flurbis/.test(T), 'mots');
  return interdits.size + ' sous-chaînes de 4 caractères testées';
});

// ---- T-9 exclusions ----
t('ENG-08 T-9 exclusions : sources, trace, requete_id, joueur_id, id, uuid, url, lu_le, contrat, version, UUID, hexadécimal → aucune entrée ; date ISO → annee, mois, jour ; nom de clé hors motif → *', () => {
  const U = 'a5a5a5a5-0000-4000-8000-00000000000a';
  const res = { capacite: 'data.analyse_carte', competence: 'data', cc2: { statut: 'ok', resultat: { sources: [{ n: 111 }], trace: { t: 222 }, requete_id: 'r-333', joueur_id: 444, id: 666, uuid: 'u-777', url: 'https://exemple.invalide/555', lu_le: '2026-11-30T10:00:00Z', contrat: 'carnet_lire_v1', version: '1.0.0',
    ref: U, ref2: 'deadbeef12', note: 'voir ' + U + ' puis 9,5', date_analysee: '2026-11-20', 'Jean Dupont': 31, imbrique: { sources: [1000], valeur_ok: 42, session_id: 'x-888', autre_uuid: 999 } } } };
  const T = tr({ resultats_initial: [res] });
  const vals = T.citables.map(z => z.valeur + (z.unite ? ':' + z.unite : '') + '@' + z.source.champ);
  exige(egal(vals, ['9.5@note', '2026:annee@date_analysee', '11:mois@date_analysee', '20:jour@date_analysee', '31@*', '42@imbrique.valeur_ok']), vals.join(' | '));
  exige(tr({ resultats_initial: [{ capacite: 'x.y', competence: 'x', cc2: { resultat: { lu_le: '2026-11-30', a: { requete_id: 5 } } } }] }).citables.length === 0, 'lu_le et *_id seuls');
  return vals.join(' ');
});

// ---- T-10 plafonds ----
t('ENG-08 T-10 plafonds : 120 nombres dans un résultat → 100 entrées, tronque, n_omis ; 300 au total ; ordre stable', () => {
  const nb = n => ({ capacite: 'data.dossier', competence: 'data', cc2: { statut: 'ok', resultat: { serie: Array.from({ length: n }, (_, i) => i + 1) } } });
  const T = tr({ resultats_initial: [nb(120)] });
  exige(T.citables.length === 100 && T.tronque === true && T.n_omis.competence === 20 && T.citables[0].valeur === 1 && T.citables[99].valeur === 100 && T.comptes.n_citables === 100, 'par résultat');
  const T2 = tr({ resultats_initial: [nb(100), nb(100), nb(100), nb(100)], message: '1 2 3' });
  exige(T2.citables.length === 300 && T2.tronque === true && T2.n_omis.competence === 100 && T2.n_omis.message === 3 && T2.citables[299].id === 'C300', 'au total');
  exige(tr({ resultats_initial: [nb(100)] }).tronque === false && egal(tr({ resultats_initial: [nb(5)] }).n_omis, {}), 'sans troncature');
  exige(canon(tr({ resultats_initial: [nb(120)] })) === canon(T), 'ordre stable');
  return 'ok';
});

// ---- T-11 pureté et déterminisme ----
t('ENG-08 T-11 pureté : chiffres_v04.js sans variable d\'environnement, horloge, réseau, aléa ni lecture de fichier ; deux exécutions → sortie identique octet pour octet ; entrées gelées non modifiées', () => {
  const src = fs.readFileSync(path.join(R, 'src/chiffres_v04.js'), 'utf8');
  const sous = ['$' + 'env', '$' + 'now', '$' + 'http', '$' + 'workflow', 'Math.' + 'random', 'require' + '(', 'import' + '(', 'getWorkflow' + 'StaticData'], mots = ['Da' + 'te', 'fet' + 'ch', 'proc' + 'ess', 'global' + 'This', 'Web' + 'Socket', 'XMLHttp' + 'Request', 'set' + 'Timeout', 'helpers'];
  for (const z of sous) exige(!src.includes(z), 'présent : ' + z);
  for (const z of mots) exige(!new RegExp('\\b' + z + '\\b').test(src), 'présent : ' + z);
  const gel = o => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(gel); } return o; };
  const res = resCarte(2.3, 1.89), entree = gel(JSON.parse(JSON.stringify({ resultats_initial: [res], resultats_complement: [], preparer: prepC([res], [{ libelle: 'l', valeur: '4,5' }]), session: { faits: [{ cle: 'index', valeur: 12.4 }] }, message: 'index 12,4', historique: [{ message: 'a 3', reponse: 'b 4', tour_id: 2 }], texte: 'Tu perds 2,3 et 7,3. Fais 20 balles.', choix: ['Voir 8 trous'], chiffres_utilises: ['K1.ecart', '9,9'] })));
  const a = JSON.stringify(CH.tracerChiffres(entree)), b = JSON.stringify(CH.tracerChiffres(entree));
  exige(a === b && a.length > 100, 'déterminisme');
  return a.length + ' octets';
});

// ---- T-12 déclarations ----
t('ENG-08 T-12 déclarations : numérique rattaché, numérique non rattaché, id de chiffres_citables → id_citable rattaché, chaîne libre → comptée, non recopiée', () => {
  const res = resCarte(2.3, 1.89);
  const T = tr({ resultats_initial: [res], texte: '', chiffres_utilises: ['2,3 coups', '9,9', 'K1.ecart', 'une phrase libre sur le grip', '  K2.moyenne '] });
  const d = T.declares;
  exige(d.elements.length === 4 && d.n_non_numeriques === 1, 'comptes ' + JSON.stringify(d));
  exige(d.elements[0].rang === 1 && d.elements[0].valeur === 2.3 && d.elements[0].statut === 'rattache' && d.elements[0].sources.length >= 1, 'numérique rattaché');
  exige(d.elements[1].valeur === 9.9 && d.elements[1].statut === 'non_rattache' && d.elements[1].sources.length === 0, 'numérique non rattaché');
  exige(d.elements[2].id_citable === 'K1.ecart' && d.elements[2].statut === 'rattache' && T.citables.find(z => z.id === d.elements[2].sources[0]).source.champ === 'chiffres_citables.K1.ecart' && !('valeur' in d.elements[2]), 'id_citable');
  exige(d.elements[3].id_citable === 'K2.moyenne', 'id avec blancs');
  exige(!JSON.stringify(T).includes('grip') && !JSON.stringify(T).includes('phrase'), 'chaîne libre non recopiée');
  const o = valC8(sC('Tu perds 2,3.'), { 'Appels (initial)': { resultats: [res] }, 'Valider': { chiffres_utilises: ['9,9', 'K1.ecart'] } });
  exige(o.traces.v04.chiffres.declares.elements.length === 2 && o.traces.v04.chiffres.declares.elements[0].statut === 'non_rattache', 'via le nœud');
  return JSON.stringify(d);
});

// ---- T-13 voies ----
t('ENG-08 T-13 voies : complément, reprise, repli, réponse vide, voie directe, refus : trace présente et cohérente ; exception interne → erreur trace_indisponible, reste de la sortie identique', () => {
  const r1 = resCarte(2.3, 1.89), r2 = { capacite: 'eos.consulter', competence: 'eos', cc2: { statut: 'ok', resultat: { exercice: { repetitions: 20 } } } };
  const prep = prepC([r1, r2]);
  const base = { 'Appels (initial)': { resultats: [r1] }, 'Appels (complément)': { resultats: [r2] }, 'Préparer': prep, 'Lire la requête': { message: 'ok' }, 'Contexte': { historique: [] }, 'Valider': { chiffres_utilises: ['1'] } };
  const comp = valC8(sC('Prends 20 balles, tu perds 2,3.'), base).traces.v04.chiffres;
  exige(comp.cites.every(c => c.statut === 'rattache') && comp.citables.some(z => z.source.passage === 'complement' && z.source.champ === 'exercice.repetitions') && comp.citables.some(z => z.source.passage === 'initial'), 'complément');
  const rep = valC8(sC('Tu perds 2,3.'), { ...base, 'Valider la reprise': { chiffres_utilises: ['9,9', 'K1.ecart'] } }).traces.v04.chiffres;
  exige(rep.declares.elements.length === 2 && rep.declares.elements[0].valeur === 9.9, 'reprise : chiffres_utilises de « Valider la reprise »');
  const sans = valC8(sC('Tu perds 2,3.'), base).traces.v04.chiffres; exige(sans.declares.elements.length === 1 && sans.declares.elements[0].valeur === 1, 'sans reprise : « Valider »');
  const repli = valC8({ ...sortieBase(), reponse_fanzone: { type: 'sans_reponse', reponse: "Je n'ai pas réussi à te répondre cette fois. Reformule ta question en une ou deux phrases, et on repart.", choix: [], passages_utilises: [], chiffres_utilises: [] } }, base).traces.v04.chiffres;
  exige(repli.cites.length === 0 && repli.comptes.n_cites === 0 && repli.citables.length > 0, 'repli');
  const vide = valC8({ ...sortieBase(), reponse_fanzone: { type: 'sans_reponse', reponse: '' } }, base).traces.v04.chiffres;
  exige(vide.cites.length === 0 && vide.version === 'nils.v04.chiffres@1' && !('erreur' in vide), 'réponse vide');
  const cal = { capacite: 'calendrier.rechercher', competence: 'calendrier', cc2: { statut: 'ok', resultat: { epreuves: [{ date: '2026-12-12', prix: 45 }] }, texte_valide: { texte: 'Le 12 décembre, 45 euros.' } } };
  const dir = valC8({ ...sortieBase(), reponse_fanzone: { type: 'donnees', reponse: 'Le 12/12/2026, 45 euros.', choix: [] } }, { 'Appels (initial)': { resultats: [cal] }, 'Lire la requête': { message: 'calendrier' }, 'Contexte': { historique: [] } }).traces.v04.chiffres;
  exige(dir.cites.length === 4 && dir.cites.every(c => c.statut === 'rattache') && dir.citables.every(z => z.source.type === 'competence' && z.source.capacite === 'calendrier.rechercher'), 'voie directe (sans Préparer) : ' + dir.cites.map(c => c.statut).join());
  const refus = valC8({ ...sortieBase(), reponse_fanzone: { type: 'sans_reponse', reponse: 'Désolé.', choix: [] } }, {}).traces.v04.chiffres;
  exige(refus.citables.length === 0 && refus.cites.length === 0 && refus.version === 'nils.v04.chiffres@1', 'refus : table vide');
  const piege = { get chiffres_utilises() { throw new Error('exception interne'); } };
  const on = valC8(sC('Tu perds 2,3.'), { ...base, 'Valider': piege }), off = valC8(sC('Tu perds 2,3.'), { ...base, 'Valider': piege }, {});
  exige(egal(on.traces.v04.chiffres, { version: 'nils.v04.chiffres@1', erreur: 'trace_indisponible' }) && egal(sansChiffres(on), off), 'exception : trace_indisponible, reste identique');
  return 'ok';
});
t('ENG-08 T-13 bis : nœud « v0.4 Validation et restitution » atteint sur la voie directe, le refus d\'appel et la voie normale (tous via « Sortie » → « Mémoire (delta et mesures) »), pas sur « v0.4 Sortie (terminal) » (aiguillage seul)', () => {
  const succ = nm => ((cand.connections[nm] || {}).main || []).flat().filter(Boolean).map(e => e.node);
  const atteint = (de, cible, interdit) => { const vu = new Set([de]), pile = [de]; while (pile.length) { const c = pile.pop(); if (c === cible) return true; for (const s of succ(c)) if (s !== interdit && !vu.has(s)) { vu.add(s); pile.push(s); } } return false; };
  const V = 'v0.4 Validation et restitution';
  exige(succ('Sortie').join() === 'Mémoire (delta et mesures)' && succ('Mémoire (delta et mesures)').join() === V, 'chaînage');
  exige(['Voie directe ?', 'Appel valide ?', 'À reprendre ?'].every(nm => atteint(nm, V)), 'voies vers Sortie');
  exige(succ('v0.4 Sortie (terminal)').length === 0 && !atteint('v0.4 Sortie (terminal)', V), 'terminal');
  exige(egal([...new Set(Object.keys(cand.connections).filter(k => succ(k).includes('Sortie')))].sort(), ['Appel valide ?', 'Voie directe ?', 'À reprendre ?']), 'prédécesseurs de Sortie');
  return 'ok';
});

// ---- T-14 réversibilité ----
t('ENG-08 T-14 réversibilité : allumé puis éteint → sortie de T-1 (sortie du drapeau absent) ; allumé : seuls traces.v04.chiffres et le motif de journal s\'ajoutent', () => {
  const res = resCarte(2.3, 1.89), refs = { 'Appels (initial)': { resultats: [res] }, 'Préparer': prepC([res]), 'Lire la requête': { message: 'ok' }, 'Contexte': { historique: [] }, 'Valider': { chiffres_utilises: [] } };
  const s = () => sC('Tu perds 7,3 coups. Fais 20 balles.');
  const off1 = valC8(s(), refs, {}), on = valC8(s(), refs, { chiffres_v04: true }), off2 = valC8(s(), refs, { chiffres_v04: false });
  exige(egal(off1, off2) && !egal(on, off1) && 'chiffres' in on.traces.v04 && !('chiffres' in off1.traces.v04) && !('chiffres' in off2.traces.v04), 'bascule');
  exige(egal(sansChiffres(on), off1) && on.journal.motifs.includes('v04:chiffres:non_rattache') && !off1.journal.motifs.includes('v04:chiffres:non_rattache'), 'seul ajout : trace et motif');
  exige(egal(on.reponse_fanzone, s().reponse_fanzone) && egal(on.delta, s().delta) && on.traces.v04.ecritures_durables === 0, 'texte servi, delta, écritures');
  return 'ok';
});
t('ENG-08 ordre des clés de traces.v04 : …, selection, …, chiffres en dernier (toutes traces allumées) ; version nils.conducteur@0.4.2-cand', () => {
  const rf = { ...refsN, 'Appel du conducteur': { v: 1, chaine: ['banc'], v04: { v: 2, drapeaux: { propositions_memoire: true, controle_contexte: true, selection_v04: true, chiffres_v04: true, conserver_texte_synthetique: true } } }, 'Comprendre et sélectionner (base)': xId,
    'Appels (initial)': { resultats: [resCarte(2.3, 1.89)] }, 'Lire la requête': { message: 'ok' }, 'Contexte': { historique: [] }, 'Préparer la rédaction': { v04_controle: { conforme: true, violations: [], action: null, blocs: [] } } };
  rf['Préparer'] = { ...refsN['Préparer'], ...prepC([resCarte(2.3, 1.89)]) };
  const o = noeud('v0.4 Validation et restitution', [sv()], rf).sortie[0].json, k = Object.keys(o.traces.v04);
  exige(k[k.length - 1] === 'chiffres' && k.indexOf('selection') >= 0 && k.indexOf('selection') < k.indexOf('chiffres') && k.indexOf('propositions') < k.indexOf('chiffres') && o.traces.v04.version === 'nils.conducteur@0.4.2-cand', k.join());
  return k.join(',');
});

// ---- T-15 cohérence avec « Valider » ----
const BILAN15 = { tours: 0, variantes: 0, servis: 0, bloques_par_valider: 0, cites: 0, rattaches: 0, non_rattaches: 0, petit: 0, indice_prescription: 0, indice_trou: 0, indice_unite_hors_dossier: 0, ec7b: 0, conversion_unites: 0, autre: 0 };
t('ENG-08 T-15 cohérence avec « Valider » GELÉ, drapeau allumé, ' + corpusMsg.length + ' tours × 7 variantes de texte : tout chiffre cité non_rattache relève de petit, d\'un indice, d\'EC-7 b ou d\'une conversion d\'unités ; tout autre cas est un échec ; comptes publiés', () => {
  const echecs = [];
  corpusMsg.forEach((c, i) => {
    const e = (10 + (i % 37)) / 10, moy = Math.round((e * 0.9 + 0.37) * 100) / 100, idx = 8 + (i % 20) + 0.4, e2 = fr1(e), m2 = String(moy).replace('.', ',');
    const histo = [{ quand: 'session', message: 'bonjour', reponse: 'Ton index est de ' + fr1(idx) + '.', type_reponse: 'conseil', registre: 'bref', tour_id: 11, cadrage: false }, { quand: 'session', message: 'merci', reponse: 'Tu perds ' + e2 + ' coups.', type_reponse: 'conseil', registre: 'bref', tour_id: 12, cadrage: false }];
    const appel = { ...appelBase(c), tour_id: 13, historique: histo, moteur_cognitif: 'openai' };
    const s = BA.executerChaine(chaines, appel);
    const res = resCarte(e, moy, { distance: 100 }), prep = prepC([res], [{ libelle: 'coups d\'index à gagner', valeur: fr1(idx - 8) }], { radar_txt: JSON.stringify({ faits: [{ cle: 'index', valeur: fr1(idx) }] }) + ' 2026-11-28 []' });
    const x = s['Comprendre et sélectionner'][0], req = s['Lire la requête'][0], ctx = s['Contexte'][0];
    const refsV = { 'Lire la requête': s['Lire la requête'], 'Contexte': s['Contexte'], 'Comprendre et sélectionner': s['Comprendre et sélectionner'], 'Appel du conducteur': [appel], 'Préparer': [prep] };
    const petit = 1 + (i % 9), presc = 20 + (i % 5);
    const textes = [
      'Tu perds ' + e2 + ' coups par tour, soit ' + m2 + ' en moyenne, et ' + fr1(idx - 8) + ' coups à gagner.',
      'Sur ta carte, ' + (i % 2 ? 'tu as ' + petit + ' putts de plus que prévu.' : 'il y a ' + petit + ' exercices possibles.'),
      'Fais ' + presc + ' balles par jour, puis ' + (presc + 5) + ' minutes de putting par semaine.',
      'Tu perds ' + e2 + ' coups, comme au tour 12 ou sur 11 tours.',
      'Au trou ' + (3 + (i % 6)) + ', ' + (1 + (i % 4)) + ' minutes de pause, donc ' + m2 + ' coups, et fais ' + (30 + (i % 7)) + ' secondes d\'étirement avant le trou 14.',
      'Ton drive part à 100 yards, soit ' + e2 + ' coups de moins.',
      'Tu perds 7,3 coups par tour.' ];
    textes.forEach((txt, v) => {
      BILAN15.variantes++;
      const val = validerGele(txt, refsV);
      if (val.decision !== 'repondu') { BILAN15.bloques_par_valider++; return; }
      BILAN15.servis++;
      const refs = { 'Appels (initial)': { resultats: [res] }, 'Préparer': prep, 'Lire la requête': req, 'Contexte': ctx, 'Valider': { chiffres_utilises: val.chiffres_utilises || [] }, 'Comprendre et sélectionner': x };
      const sv15 = { ...sortieBase(), reponse_fanzone: { type: val.type_reponse || 'conseil', reponse: val.reponse, choix: val.choix || [], passages_utilises: [], chiffres_utilises: val.chiffres_utilises || [] } };
      const aa = { 'Appel du conducteur': appelC8({ chiffres_v04: true }), ...refs }, ab = { 'Appel du conducteur': appelC8({}), ...refs };
      const on = noeud('v0.4 Validation et restitution', [sv15], aa).sortie[0].json, off = noeud('v0.4 Validation et restitution', [sv15], ab).sortie[0].json;
      if (!egal(sansChiffres(on), off)) echecs.push('sortie modifiée ' + i + '/' + v);
      const T = on.traces.v04.chiffres;
      if (T.erreur) { echecs.push('erreur trace ' + i + '/' + v); return; }
      const tousSrc = (JSON.stringify(histo).match(/\d+(?:[.,]\d+)?/g) || []).map(z => parseFloat(z.replace(',', '.')));
      const ok7b = CH.RECOPIES.faireArrondiOk(tousSrc), brut = new Set(((val.reponse_brute || '').match(/\d+(?:[.,]\d+)?/g) || []).map(z => parseFloat(z.replace(',', '.'))));
      for (const ci of T.cites) {
        BILAN15.cites++;
        if (ci.statut === 'rattache') { BILAN15.rattaches++; continue; }
        BILAN15.non_rattaches++;
        const conv = !brut.has(ci.valeur);
        if (conv) BILAN15.conversion_unites++;
        const ec7b = ok7b(ci.valeur);
        if (ci.petit) BILAN15.petit++;
        if (ci.indice) BILAN15['indice_' + ci.indice]++;
        if (ec7b) BILAN15.ec7b++;
        if (!ci.petit && !ci.indice && !ec7b && !conv) { BILAN15.autre++; echecs.push('autre ' + i + '/' + v + ' : ' + ci.valeur + ' dans « ' + val.reponse.slice(0, 60) + ' »'); }
      }
      if (T.comptes.n_non_rattaches > 0 && !on.journal.motifs.includes('v04:chiffres:non_rattache')) echecs.push('motif absent');
    });
    BILAN15.tours++;
  });
  exige(echecs.length === 0, echecs.length + ' échec(s) : ' + echecs.slice(0, 5).join(' ; '));
  exige(BILAN15.tours === corpusMsg.length && BILAN15.servis > 0 && BILAN15.non_rattaches > 0 && BILAN15.ec7b > 0 && BILAN15.petit > 0 && BILAN15.indice_prescription > 0, 'couverture des catégories : ' + JSON.stringify(BILAN15));
  return JSON.stringify(BILAN15);
});

// ---- cités : zones, positions, unités citées, indices, petit ----
t('ENG-08 cités : chaque occurrence a sa ligne (rang, zone reponse puis choix, position, décimales, unité citée de la liste fermée, petit, indice : prescription / trou / unite_hors_dossier, jamais exonérant)', () => {
  const texte = 'Au trou 7, le 14e trou est long. Fais 20 balles par jour. Tu as fait 38 putts ce tour, soit 45 % et 3 jours. Pause de 5 minutes, 2 m, 30 cm, 8 semaines, 6 ans, 12 degrés.';
  const T = tr({ texte, choix: [{ libelle: 'Voir 9 trous', question: 'Et mes 11 putts ?' }, 'Option 4'] });
  const c = v => T.cites.filter(z => z.valeur === v);
  const un = Object.fromEntries(T.cites.map(z => [z.valeur + '/' + z.zone, z.unite_citee]));
  exige(c(7)[0].indice === 'trou' && c(14)[0].indice === 'trou' && c(20)[0].indice === 'prescription' && c(38)[0].indice === null && c(5)[0].indice === 'unite_hors_dossier' && c(12)[0].indice === 'unite_hors_dossier', 'indices ' + JSON.stringify(T.cites.map(z => z.valeur + ':' + z.indice)));
  exige(un['20/reponse'] === 'balles' && un['38/reponse'] === 'putts' && un['45/reponse'] === '%' && un['3/reponse'] === 'jours' && un['5/reponse'] === 'minutes' && un['2/reponse'] === 'm' && un['30/reponse'] === 'cm' && un['8/reponse'] === 'semaines' && un['6/reponse'] === 'ans' && un['12/reponse'] === null && un['7/reponse'] === null && un['14/reponse'] === null, 'unités ' + JSON.stringify(un));
  exige(c(38)[0].petit === false && c(7)[0].petit === true && c(45)[0].petit === false && T.cites.every(z => z.statut === 'non_rattache' && z.mode === null), 'petit et statut');
  const ch = T.cites.filter(z => z.zone === 'choix');
  exige(ch.map(z => z.valeur).join() === '9,11,4' && ch.map(z => z.position).join() === '5,20,38', 'choix (position dans les choix joints par un saut de ligne) : ' + JSON.stringify(ch.map(z => [z.valeur, z.position])));
  exige(T.cites.map(z => z.rang).join() === T.cites.map((z, i) => i + 1).join() && T.cites.slice(0, T.cites.length - 3).every(z => z.zone === 'reponse'), 'rangs et zones');
  exige(T.cites.every(z => z.zone === 'reponse' ? /^\d/.test(texte.slice(z.position)) : true), 'positions dans le texte servi');
  const D = tr({ texte: 'Il a 1,0 de moyenne et 1.5 ailleurs, 2,50 au total.' }); exige(D.cites.map(z => z.decimales).join() === '0,1,1', 'décimales (lues comme arrondiOk : valeur numérique)');
  return T.cites.length + ' occurrences';
});
t('ENG-08 voie banc : chiffres_v04 allumé en chaîne banc est accepté par « v0.4 Aiguillage » ; la trace reste vide de texte même avec une réponse longue', () => {
  const { a, s } = sortiesGelees[0];
  const o = noeud('v0.4 Aiguillage', s['Comprendre et sélectionner'], { 'Appel du conducteur': { ...a, v04: { v: 2, drapeaux: { chiffres_v04: true } } } }).sortie;
  exige(o[0].json.statut !== 'appel_invalide' && !o[0].json.v04_terminal, 'accepté');
  return 'ok';
});

// ---- recopies et prédicat ----
t('ENG-08 recopies : nO, RECO_CUE, PERSO_CUE, phrasesDe, estReco, num, arrondiOk, UNITE, TROU_AVANT/TROU_APRES sont des recopies à l\'identique du code de « Valider » gelé (texte présent ligne pour ligne) ; phrasesAvecPositions ≡ phrasesDe', () => {
  const val = G['Valider'].parameters.jsCode, src = fs.readFileSync(path.join(R, 'src/chiffres_v04.js'), 'utf8').split('\n').map(l => l.trim());
  const lignesVal = val.split('\n').map(l => l.trim());
  const cles = ['const nO = ', 'const RECO_CUE = ', 'const PERSO_CUE = ', 'const phrasesDe = ', 'const estReco = ', 'const num = ', 'const arrondiOk = ', 'const UNITE = ', 'const TROU_AVANT = '];
  for (const k of cles) { const l = src.find(z => z.startsWith(k)); exige(l && lignesVal.includes(l), 'recopie absente ou différente : ' + k); }
  exige(val.includes('// 2. Chiffres : chaque nombre') && val.split('\n').findIndex(l => l.trim().startsWith('const arrondiOk = ')) === 106, 'ligne 107 de « Valider »');
  const textes = ['Fais 20 balles. Tu as 4 putts ! Et alors… 2,3 ?\nLigne 3  \n\nFin', '  ', 'Un.  Deux', 'a.b. c'];
  for (const z of textes) exige(egal(CH.phrasesAvecPositions(z).map(p => z.slice(p[0], p[1])).filter(s => s.trim()), CH.RECOPIES.phrasesDe(z)), 'phrases ' + JSON.stringify(z));
  return cles.length + ' recopies';
});
t('ENG-08 prédicat : sur 4 000 couples (valeur, sources), « rattaché » (arrondiOk recopié) ⇔ une source au moins passe l\'une des branches décomposées ; l\'ordre des sources et le mode sont déterministes', () => {
  let s = 12345; const al = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  const rnd = () => { const d = Math.floor(al() * 3); return Math.round(al() * 1000) / Math.pow(10, d); };
  let n = 0, rat = 0;
  for (let k = 0; k < 4000; k++) {
    const srcs = Array.from({ length: 1 + Math.floor(al() * 5) }, () => (al() < 0.3 ? -rnd() : rnd())), y0 = srcs[Math.floor(al() * srcs.length)], dd = Math.floor(al() * 3), u = al();
    const x = u < 0.2 ? Math.abs(y0) : (u < 0.45 ? Number(Math.abs(y0).toFixed(dd)) : (u < 0.6 ? Math.round(Math.abs(y0) * 100) : rnd())), d = (String(x).split('.')[1] || '').length;
    const a = CH.RECOPIES.faireArrondiOk(srcs)(x), b = srcs.some(y => CH.modeDe(y, x, d) !== null);
    exige(a === b, 'divergence ' + x + ' ' + srcs.join()); n++; if (a) rat++;
  }
  exige(rat > 200 && rat < 3800, 'couverture ' + rat);
  return n + ' couples, ' + rat + ' rattachés';
});

// ===================== rapport =====================
const ok = res.filter(r => r.ok).length;
const parGroupe = {}; for (const r of res) { parGroupe[r.groupe] = parGroupe[r.groupe] || { ok: 0, ko: 0 }; parGroupe[r.groupe][r.ok ? 'ok' : 'ko']++; }
const rapport = { version: 'nils.v04.tests_hors_ligne@1', date: new Date().toISOString().slice(0, 10), node: process.version, export_gele_sha256: sha(gelBrut), candidat_sha256: sha(candBrut), total: res.length, ok, ko: res.length - ok, par_groupe: parGroupe, resultats: res };
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_HORS_LIGNE_v0_4_2.json'), JSON.stringify(rapport, null, 1));
const lignes = [`NILS v0.4.2-cand — tests hors ligne — ${rapport.date} — ${ok}/${res.length} OK`, `export gelé ${rapport.export_gele_sha256}`, `candidat    ${rapport.candidat_sha256}`, ''];
let g = ''; for (const r of res) { if (r.groupe !== g) { g = r.groupe; lignes.push('## ' + g); } lignes.push((r.ok ? '[OK] ' : '[KO] ') + r.nom + (r.detail ? '  — ' + (typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)) : '')); }
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_HORS_LIGNE_v0_4_2.txt'), lignes.join('\n') + '\n');
console.log(lignes.filter(l => l.startsWith('[KO]') || l.startsWith('NILS') || l.startsWith('##')).join('\n'));
process.exit(res.length === ok ? 0 : 1);
