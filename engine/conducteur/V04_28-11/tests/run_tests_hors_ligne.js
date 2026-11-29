// NILS v0.4.0-cand — tests HORS LIGNE V-0, V-1, V-6 (contrat v0.4 §V). Aucun réseau, aucune base, aucun modèle. Usage : node run_tests_hors_ligne.js
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), E2 = path.join(R, '..');
const GEL = path.join(E2, 'CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const gelBrut = fs.readFileSync(GEL), gele = JSON.parse(gelBrut);
const candBrut = fs.readFileSync(path.join(R, 'candidat/workflow_conducteur_v0_4_0_cand.json')), cand = JSON.parse(candBrut);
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
const AJOUTS = ['v0.4 Aiguillage', 'v0.4 Aiguillage seul ?', 'v0.4 Sortie (terminal)', 'Préparer la rédaction', 'v0.4 Validation et restitution'];
const RENOMME = { 'Préparer la rédaction': 'Préparer la rédaction (carnet)' };

// ===================== V-0 =====================
groupe('V-0 structure');
t('export gelé inchangé (SHA-256 792622d8…)', () => exige(sha(gelBrut) === '792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394') && sha(gelBrut));
t('candidat distinct : nom, sans id, inactif, aucun appelant', () => exige(cand.name === 'NILS — Conducteur v0.4.0-cand (RECETTE, inactif)' && !('id' in cand) && cand.active === false && cand.settings.callerIds === '' && cand.settings.callerPolicy === 'workflowsFromAList'));
t('réglages identiques hors callerIds', () => { const a = { ...gele.settings }, b = { ...cand.settings }; delete a.callerIds; delete b.callerIds; return exige(egal(a, b)) && Object.keys(a).join(','); });
t('45 nœuds gelés présents, paramètres/type/version/identifiants identiques (renommage seul pour 1)', () => {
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
t('nœuds ajoutés = exactement les 5 nœuds v0.4', () => { const plus = cand.nodes.map(n => n.name).filter(nm => !gele.nodes.some(g => (RENOMME[g.name] || g.name) === nm)); return exige(egal(plus.sort(), [...AJOUTS].sort()), plus.join(',')) && plus.length; });
t('connexions : en court-circuitant les 5 nœuds v0.4 et en annulant le renommage, on retrouve exactement les connexions gelées', () => {
  const Cc = JSON.parse(JSON.stringify(cand.connections));
  const suivre = nm => { // un ajout transparent se résout en son successeur de la voie normale
    if (nm === 'v0.4 Aiguillage') return suivre(Cc['v0.4 Aiguillage seul ?'].main[1][0].node);
    if (nm === 'Préparer la rédaction' ) return suivre(Cc['Préparer la rédaction'].main[0][0].node);
    if (nm === 'v0.4 Validation et restitution') return suivre(Cc[nm].main[0][0].node);
    return nm; };
  const out = {};
  for (const [k, v] of Object.entries(Cc)) { if (AJOUTS.includes(k)) continue;
    const kk = k === 'Préparer la rédaction (carnet)' ? 'Préparer la rédaction' : k;
    out[kk] = { ...v, main: v.main.map(br => (br || []).map(e => { const nn = suivre(e.node); return { ...e, node: nn === 'Préparer la rédaction (carnet)' ? 'Préparer la rédaction' : nn }; })) }; }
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

// ===================== rapport =====================
const ok = res.filter(r => r.ok).length;
const parGroupe = {}; for (const r of res) { parGroupe[r.groupe] = parGroupe[r.groupe] || { ok: 0, ko: 0 }; parGroupe[r.groupe][r.ok ? 'ok' : 'ko']++; }
const rapport = { version: 'nils.v04.tests_hors_ligne@1', date: new Date().toISOString().slice(0, 10), node: process.version, export_gele_sha256: sha(gelBrut), candidat_sha256: sha(candBrut), total: res.length, ok, ko: res.length - ok, par_groupe: parGroupe, resultats: res };
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_HORS_LIGNE_v0_4.json'), JSON.stringify(rapport, null, 1));
const lignes = [`NILS v0.4.0-cand — tests hors ligne — ${rapport.date} — ${ok}/${res.length} OK`, `export gelé ${rapport.export_gele_sha256}`, `candidat    ${rapport.candidat_sha256}`, ''];
let g = ''; for (const r of res) { if (r.groupe !== g) { g = r.groupe; lignes.push('## ' + g); } lignes.push((r.ok ? '[OK] ' : '[KO] ') + r.nom + (r.detail ? '  — ' + (typeof r.detail === 'string' ? r.detail : JSON.stringify(r.detail)) : '')); }
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_HORS_LIGNE_v0_4.txt'), lignes.join('\n') + '\n');
console.log(lignes.filter(l => l.startsWith('[KO]') || l.startsWith('NILS') || l.startsWith('##')).join('\n'));
process.exit(res.length === ok ? 0 : 1);
