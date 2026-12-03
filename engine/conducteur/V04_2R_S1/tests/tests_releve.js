// NILS — HYB-S1 : tests HORS LIGNE de DEVOS pour le drapeau releve_v04 (S1-2 à S1-7). Cas synthétiques inventés ; aucun modèle, base, compétence ni réseau. Aucune mesure de S1.
// Usage : node tests_releve.js   (écrit PREUVES_TESTS_RELEVE.txt, sans date : une ré-exécution à code égal ne le change pas)
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const S1 = path.join(__dirname, '..'), E2 = path.join(S1, '..');
const H = require('./harnais_multitours.js');
const RL = require(path.join(S1, 'src', 'releve_v04.js'));
const DR = require(path.join(S1, 'src', 'drapeaux.js'));
const DRB = require(path.join(E2, 'V04_2R', 'src', 'drapeaux.js'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const brutBase = fs.readFileSync(path.join(E2, 'V04_2R', 'candidat', 'workflow_conducteur_v0_4_2r_cand.json'));
const brutS1 = fs.readFileSync(path.join(S1, 'candidat', 'workflow_conducteur_v0_4_2r_cand.json'));
const BASE = JSON.parse(brutBase), CAND = JSON.parse(brutS1);
const copie = v => JSON.parse(JSON.stringify(v));
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// Les deux seules différences admises à drapeaux égaux (HYB-S1 §A.3) : version de la liste des drapeaux et identité du candidat (nom du workflow, repris dans les versions du journal).
const version = v => JSON.parse(JSON.stringify(v).split('nils.v04.drapeaux@6').join('nils.v04.drapeaux@5').split('v0.4.2-r-s1-cand (RECETTE').join('v0.4.2-r-cand (RECETTE'));

// ---- profils de drapeaux ----
const TEMOIN = { redaction_v04: true, comprehension_v04: true };
const R = Object.assign({}, TEMOIN, { releve_v04: true });
const TOUS = Object.fromEntries(DRB.DRAPEAUX.filter(k => k !== 'aiguillage_seul').map(k => [k, true]));
const PROFILS = { aucun: {}, redaction: { redaction_v04: true }, temoin: TEMOIN, tous_sauf_terminal: TOUS };

// ---- scénarios synthétiques (tous types de tour) ----
const A = H.argumentsRepondre;
const EXERCICE = 'Donne-moi un exercice, mes putts courts ne rentrent pas.';
const SIMPLE = 'Je rate beaucoup de putts courts depuis deux semaines et je ne comprends pas.';
const questionEos = (entree, phase) => ({ resultats: (entree.appels || (entree.appel ? [entree.appel] : [])).map(a => ({ capacite: a.capacite, competence: a.competence, duree_ms: 1, complement: phase === 'complement',
  cc2: a.competence === 'eos' ? { statut: 'ok', resultat: { action: 'question', question_id: 'Q-SYN-1', libelle: 'Question synthétique de banc ?', reponses: [{ reponse: 'un' }, { reponse: 'deux' }] } } : { statut: 'vide', manques: [] } })) });
const calendrier = entree => ({ resultats: (entree.appels || []).map(a => ({ capacite: a.capacite, competence: a.competence, duree_ms: 1, cc2: { statut: 'ok', texte_valide: { texte: 'Texte synthétique du calendrier.' }, resultat: { total: 1 } } })) });
const COMPLEMENT = { besoin_complementaire: { capacite: 'eos.consulter', parametres: { symptome: 'PUT-03', intention: 'comprendre' }, justification: { type: 'message', extrait: 'putts courts' } } };
const REFUSEE = { reponse: 'Je te rappellerai la semaine prochaine pour tes putts.' };
// ajout : champs fusionnés dans chaque réponse du modèle (ex. { releve })
const SCENARIOS = {
  premier: ajout => [{ message: SIMPLE, modele: [A(ajout)] }],
  competence: ajout => [{ message: EXERCICE, modele: [A(ajout)], competences: questionEos }],
  complement: ajout => [{ message: SIMPLE, modele: [A(Object.assign({}, COMPLEMENT, ajout)), A(ajout)], competences: questionEos }],
  reprise: ajout => [{ message: SIMPLE, modele: [A(Object.assign({}, REFUSEE, ajout)), A(ajout)] }],
  complement_et_reprise: ajout => [{ message: SIMPLE, modele: [A(Object.assign({}, COMPLEMENT, ajout)), A(Object.assign({}, REFUSEE, ajout)), A(ajout)], competences: questionEos }],
  calendrier_direct: () => [{ message: 'Quelle est la date de la prochaine compétition ?', modele: [], competences: calendrier }],
  erreur_modele: () => [{ message: SIMPLE, modele: [{ brut: { error: { message: 'panne synthétique' } } }, { brut: { error: { message: 'panne synthétique' } } }] }],   // la base reprend une fois après une erreur
  fil: ajout => [{ message: EXERCICE, modele: [A(Object.assign({ type: 'question', reponse: 'Question synthétique de banc ?' }, ajout))], competences: questionEos },
    { message: 'un', modele: [A(ajout)], competences: questionEos },
    { message: 'Merci, à bientôt.', modele: [A(Object.assign({ type: 'sans_reponse', registre: 'bref', reponse: 'Avec plaisir.' }, ajout))] }]
};
const jouer = (cand, drapeaux, scenario, ajout, chaine) => H.jouer(cand, H.appelBanc('banc-s1-test', drapeaux, chaine), SCENARIOS[scenario](ajout));

const RELEVE = () => ({ etabli: ['fait synthétique'], ensemble: null, piste: { etat: 'premiere', texte: 'piste synthétique', statut: 'hypothese' }, manque: { information: 'information synthétique', changerait: 'effet synthétique' }, eos: { utile: 'oui', attente: 'comprendre', motif: 'motif synthétique' }, suite: 'demander' });

function chemins(a, b, p, out) {
  if (egal(a, b)) return out;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { out.push(p); return out; }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) chemins(a[k], b[k], p ? p + '.' + k : k, out);
  return out;
}
// Écarts admis entre T et R sur la sortie : la trace neuve, la liste des drapeaux actifs et les empreintes des requêtes envoyées (elles changent avec le paragraphe et le schéma).
const ADMIS_T_R = /^traces\.v04\.releve$|^traces\.v04\.drapeaux\.actifs(\.|$)|\.empreintes_requetes\.\d+\.empreintes\.|\.empreintes_prompt\./;
const servi = s => ({ statut: s.statut, reponse_fanzone: s.reponse_fanzone, delta: s.delta, motifs: s.journal && s.journal.motifs, besoins: s.traces && s.traces.besoins, refuses: s.traces && s.traces.refuses, complement: s.traces && s.traces.complement, aiguillage: s.traces && s.traces.v04 && s.traces.v04.aiguillage });
const releveDe = r => r.sortie.traces.v04.releve;

// ---- contrôles portant sur un candidat (rejoués par les mutations) ----
const CONTROLES = [];
const k = (id, nom, f) => CONTROLES.push({ id, nom, f });

// S1-2, liste FERMÉE de ce qui diffère entre la base (appel SANS la clé releve_v04, inconnue d'elle) et le candidat, drapeaux par ailleurs égaux :
//   1. « version » : la chaîne de version de la liste des drapeaux, @5 → @6 (A.3) ;
//   2. « identite » : le nom du workflow (A.3, identité du candidat) ;
//   3. « echo », seulement si l'appelant ÉCRIT releve_v04:false : le déclencheur « Appel du conducteur » rend l'appel reçu, cette clé comprise. La base refuse un appel qui la porte (liste fermée, A.2) :
//      la comparaison oppose donc deux appels qui ne diffèrent que par elle.
// Tout autre écart, à tout autre emplacement, est un échec. Aucune clé n'est retirée ailleurs qu'à l'emplacement 3, et aucune quand la clé est absente de l'appel.
const ECHO = /^Appel du conducteur\/\d+\/\d+\/v04\/drapeaux\/releve_v04$/;
// écarts feuille à feuille, chemins en segments (des noms de nœuds contiennent des points)
function ecarts(a, b, p, out) {
  if (egal(a, b)) return out;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { out.push({ p, a, b }); return out; }
  for (const c of new Set([...Object.keys(a), ...Object.keys(b)])) ecarts(a[c], b[c], p.concat(c), out);
  return out;
}
function comparerEteint(x, y, faux, ou, compte) {
  for (const zone of ['passages', 'sortie', 'session', 'historique', 'appelsCompetences']) {
    if (x[zone] === undefined && y[zone] === undefined) continue;
    const a = x[zone], b = y[zone], attendu = copie(b);
    for (const { p, a: va, b: vb } of ecarts(a, b, [], [])) {
      if (typeof va === 'string' && typeof vb === 'string' && version(vb) === va) { compte[vb.includes('nils.v04.drapeaux@6') ? 'version' : 'identite']++; continue; }
      exige(faux && zone === 'passages' && ECHO.test(p.join('/')) && va === undefined && vb === false, 'écart hors liste, ' + zone + ' ' + ou + ' : ' + p.join(' / '));
      delete attendu['Appel du conducteur'][p[1]][p[2]].v04.drapeaux.releve_v04; compte.echo++;
    }
    // égalité à l'octet (ordre des clés compris), une fois les seuls écarts listés ramenés à la base
    exige(egal(a, version(attendu)), 'différence à l\'octet, ' + zone + ' ' + ou);
    if (!faux) exige(!JSON.stringify(b).includes('releve_v04'), '« releve_v04 » présent alors que la clé est absente de l\'appel, ' + zone + ' ' + ou);
  }
  exige(egal(x.requetes, y.requetes), 'requête différente ' + ou);
  exige(egal(x.trajet, y.trajet), 'trajet différent ' + ou);
}
k('S1-2', 'releve_v04 absent ou écrit faux : à drapeaux égaux, requêtes au modèle et trajet identiques à l\'octet à la base ; sorties des nœuds, sortie, session, historique et appels de compétence identiques aux seuls écarts listés (version de liste, identité du candidat ; clé écrite par l\'appelant rendue par le déclencheur)', cand => {
  let tours = 0, requetes = 0, terminaux = 0, ecrits = 0; const types = new Set(), compte = { version: 0, identite: 0, echo: 0 };
  for (const [np, p] of Object.entries(PROFILS)) for (const sc of Object.keys(SCENARIOS)) for (const explicite of [false, true]) {
    const b = jouer(BASE, p, sc, {}), s = jouer(cand, explicite ? Object.assign({}, p, { releve_v04: false }) : p, sc, {});
    exige(b.journal.length === s.journal.length, np + '/' + sc);
    b.journal.forEach((x, i) => {
      const y = s.journal[i], avant = compte.echo;
      comparerEteint(x, y, explicite, np + '/' + sc + '/tour ' + (i + 1) + (explicite ? '/faux explicite' : ''), compte);
      exige(compte.echo - avant === (explicite ? 1 : 0), 'écho du déclencheur attendu ' + (explicite ? 'une fois' : 'jamais'));
      if (explicite) ecrits++;
      tours++; requetes += x.requetes.length; x.requetes.forEach(r => types.add(r.etape));
      if (x.passages['Appels (complément)']) types.add('complement'); if (x.trajet.includes('Voie directe ?') && !x.requetes.length) types.add('directe');
    });
  }
  exige(['redaction', 'reprise', 'complement', 'directe'].every(t => types.has(t)), 'type de tour non couvert : ' + [...types]);
  // terminal aiguillage_seul, mêmes deux variantes
  const appel = d => Object.assign({ v: 1, tour_id: 1, message: SIMPLE }, H.appelBanc('banc-s1-test', d));
  const t = { aiguillage_seul: true }, tf = { aiguillage_seul: true, releve_v04: false };
  for (const explicite of [false, true]) {
    const avant = compte.echo;
    comparerEteint(H.executer(BASE, appel(t), {}), H.executer(cand, appel(explicite ? tf : t), {}), explicite, 'terminal' + (explicite ? '/faux explicite' : ''), compte);
    exige(compte.echo - avant === (explicite ? 1 : 0), 'écho au terminal');
    terminaux++; if (explicite) ecrits++;
  }
  // écart de comportement déclaré : la même clé écrite faux est refusée par la base (drapeau inconnu), acceptée par le candidat (liste fermée @6)
  const refus = H.executer(BASE, appel(tf), {}).sortie;
  exige(refus.statut === 'appel_invalide' && refus.erreurs.join() === 'v04:drapeau_inconnu:releve_v04', 'refus de la base : ' + JSON.stringify(refus.erreurs));
  exige(H.executer(cand, appel(tf), {}).sortie.statut === 'aiguillage_seul', 'candidat : clé écrite faux refusée');
  exige(compte.echo === ecrits && compte.version > 0 && compte.identite > 0, 'comptes : ' + JSON.stringify(compte));
  return tours + ' tours et ' + terminaux + ' terminaux comparés, ' + requetes + ' requêtes identiques à l\'octet ; écarts, liste fermée : version de liste ' + compte.version + ', identité du candidat ' + compte.identite + ', clé écrite par l\'appelant rendue par le déclencheur ' + compte.echo + ' (variantes « faux explicite » seules) ; clé absente : aucun « releve_v04 » ; base avec la clé écrite faux : refus';
});

k('S1-3', 'refus par le code : hors banc, sans chacun des deux prérequis, drapeau inconnu ; aucun appel au modèle ni à une compétence', cand => {
  const cas = [['hors banc', R, ['orchestrateur', 'recette'], 'v04:drapeau_banc_seul:releve_v04'], ['sans comprehension_v04', { redaction_v04: true, releve_v04: true }, null, 'v04:drapeau_sans_prerequis:releve_v04'],
    ['sans redaction_v04', { comprehension_v04: true, releve_v04: true }, null, 'v04:drapeau_sans_prerequis:releve_v04'], ['seul', { releve_v04: true }, null, 'v04:drapeau_sans_prerequis:releve_v04'],
    ['inconnu', Object.assign({}, TEMOIN, { releve_v05: true }), null, 'v04:drapeau_inconnu:releve_v05'], ['non booléen', Object.assign({}, TEMOIN, { releve_v04: 'oui' }), null, 'v04:drapeau_non_booleen:releve_v04']];
  for (const [nom, d, chaine, attendu] of cas) {
    const r = H.executer(cand, Object.assign({ v: 1, tour_id: 1, message: EXERCICE }, H.appelBanc('banc-s1-test', d, chaine)), {});
    exige(r.sortie.statut === 'appel_invalide' && r.sortie.erreurs.join() === attendu && !r.requetes.length && !r.appelsCompetences.length && !JSON.stringify(r.sortie).includes('releve@'), nom + ' : ' + JSON.stringify(r.sortie.erreurs));
  }
  return cas.length + ' refus';
});

k('S1-4', 'allumé : seuls les trois ajouts (propriété en tête, paragraphe à la suite du bloc de tour, trace) sur premier appel, complément et reprise', cand => {
  let n = 0;
  for (const sc of ['premier', 'competence', 'complement', 'reprise', 'complement_et_reprise', 'fil']) {
    const t = jouer(cand, TEMOIN, sc, {}), r = jouer(cand, R, sc, {});
    t.journal.forEach((x, i) => {
      const y = r.journal[i]; exige(x.requetes.length === y.requetes.length, 'nombre de requêtes ' + sc);
      x.requetes.forEach((q, j) => {
        const a = JSON.parse(q.corps), b = JSON.parse(y.requetes[j].corps);
        exige(b.instructions === a.instructions + '\n' + RL.PARAGRAPHE, 'paragraphe ' + sc);
        exige(a.instructions.endsWith(require(path.join(S1, 'src', 'redaction_v04.js')).BLOC_TOUR), 'bloc de tour avant le paragraphe');
        const p = b.tools[0].parameters;
        exige(Object.keys(p.properties)[0] === 'releve' && p.required[0] === 'releve' && Object.keys(p.properties).indexOf('releve') < Object.keys(p.properties).indexOf('reponse'), 'releve en tête');
        exige(egal(p.properties.releve, RL.schemaStrict()), 'schéma du relevé');
        delete p.properties.releve; p.required = p.required.filter(z => z !== 'releve'); b.instructions = a.instructions;
        exige(JSON.stringify(a) === JSON.stringify(b), 'autre différence dans la requête ' + sc + ' ' + j); n++;
      });
      // schéma lu par l'adaptateur gelé : une seule propriété de plus, facultative
      (x.passages['Préparer la rédaction'] || []).forEach((it, j) => {
        const a = it[0].requete_anthropic, b = copie(y.passages['Préparer la rédaction'][j][0].requete_anthropic), s = b.tools[0].input_schema;
        exige(Object.keys(s.properties)[0] === 'releve' && !s.required.includes('releve'), 'releve facultatif'); delete s.properties.releve; exige(egal(a, b), 'requete_anthropic ' + sc);
      });
      exige(egal(x.trajet, y.trajet), 'trajet');
    });
  }
  return n + ' requêtes comparées';
});

k('S1-4 bis', 'le schéma envoyé est la conversion stricte GELÉE du schéma A.4 écrit ici d\'après le contrat ; aucun autre champ', cand => {
  const s = (v) => Object.assign({ type: 'string' }, v ? { enum: v } : {});
  const o = (properties, required) => ({ type: 'object', additionalProperties: false, required, properties });
  const A4 = o({ etabli: { type: 'array', items: s() }, ensemble: s(), piste: o({ etat: s(['aucune', 'premiere', 'maintenue', 'enrichie', 'revisee', 'abandonnee']), texte: s(), statut: s(['hypothese', 'etabli']) }, ['etat']),
    manque: o({ information: s(), changerait: s() }, ['information', 'changerait']), eos: o({ utile: s(['oui', 'non']), attente: s(['comprendre', 'sentrainer']), motif: s() }, ['utile', 'motif']), suite: s(['repondre', 'conseiller', 'faire_observer', 'demander']) }, ['etabli', 'piste', 'eos', 'suite']);
  const code = cand.nodes.find(n => n.name === 'Requête OpenAI (rédaction) (base)').parameters.jsCode;
  const extraire = nom => { const i = code.indexOf('function ' + nom + '('); let n = 0; for (let j = code.indexOf('{', i); j < code.length; j++) { if (code[j] === '{') n++; else if (code[j] === '}' && !--n) return code.slice(i, j + 1); } throw new Error(nom); };
  const strictNode = new Function(extraire('isObj') + '\n' + extraire('strictNode') + '\nreturn strictNode;')();
  const r = jouer(cand, R, 'premier', { releve: RELEVE() }).journal[0];
  const envoye = JSON.parse(r.requetes[0].corps).tools[0].parameters.properties.releve;
  exige(egal(envoye, strictNode(A4, true)), 'schéma envoyé ≠ conversion gelée de A.4');
  return 'identique';
});

k('S1-5', 'sentinelle dans chaque champ du relevé : présente dans traces.v04.releve seulement (sortie, delta, session, historique, journal, appels de compétence, requêtes des tours suivants)', cand => {
  const S = 'SENTINELLE_S1_';
  const sent = { etabli: [S + 'etabli0', S + 'etabli1'], ensemble: S + 'ensemble', piste: { etat: 'revisee', texte: S + 'piste', statut: 'hypothese' }, manque: { information: S + 'information', changerait: S + 'changerait' }, eos: { utile: 'oui', attente: 'comprendre', motif: S + 'motif' }, suite: 'demander', [S + 'cle_inconnue']: S + 'valeur_inconnue' };
  const faux = { etabli: S + 'pas_liste', ensemble: [S + 'liste'], piste: { etat: S + 'etat', texte: 5, statut: S + 'statut' }, manque: S + 'manque', eos: { utile: S + 'utile', attente: S + 'attente', motif: { x: S + 'motif' } }, suite: S + 'suite' };
  let n = 0;
  for (const d of [R, Object.assign({}, TOUS, { releve_v04: true })]) for (const [forme, releve] of [['conforme', sent], ['refusé', faux]]) for (const sc of ['premier', 'competence', 'complement', 'reprise', 'complement_et_reprise', 'fil']) {
    const r = jouer(cand, d, sc, { releve });
    r.journal.forEach((x, i) => {
      const sortie = copie(x.sortie), tr = sortie.traces.v04.releve; delete sortie.traces.v04.releve;
      exige(!JSON.stringify(sortie).includes(S), 'fuite hors trace ' + sc + ' ' + forme + ' : ' + chemins(sortie, JSON.parse(JSON.stringify(sortie).split(S).join('')), '', []).slice(0, 3));
      exige(!JSON.stringify([x.session, x.historique, x.appelsCompetences]).includes(S), 'fuite session, historique ou compétence ' + sc);
      x.requetes.filter(q => q.etape !== 'reprise').forEach(q => exige(!q.corps.includes(S), 'fuite dans une requête de rédaction ' + sc + ' tour ' + (i + 1)));
      exige(tr.appels.length === x.requetes.length && tr.appels.length > 0, 'une entrée par appel');
      const txt = JSON.stringify(tr);
      if (forme === 'conforme') exige(['etabli0', 'etabli1', 'ensemble', 'piste', 'information', 'changerait', 'motif'].every(z => txt.includes(S + z)) && !txt.includes(S + 'cle_inconnue') && !txt.includes(S + 'valeur_inconnue'), 'trace conforme');
      else exige(!txt.includes(S), 'valeur refusée recopiée dans la trace');
      n++;
    });
  }
  return n + ' tours';
});

const CAS_S16 = [
  ['absent', {}, z => z.statut === 'absent' && z.valeurs === null],
  ['nul', { releve: null }, z => z.statut === 'absent'],
  ['chaîne', { releve: 'texte libre' }, z => z.statut === 'illisible' && z.motif === 'forme'],
  ['liste', { releve: [1, 2] }, z => z.statut === 'illisible'],
  ['objet vide', { releve: {} }, z => z.statut === 'illisible' && z.incoherences.includes('champ_manquant:etabli') && z.incoherences.includes('champ_manquant:suite')],
  ['hors énumération', { releve: Object.assign(RELEVE(), { suite: 'autre' }) }, z => z.statut === 'illisible' && z.incoherences.join() === 'champ_illisible:suite' && z.valeurs.suite === null],
  ['champ inconnu', { releve: Object.assign(RELEVE(), { confiance: 1 }) }, z => z.statut === 'rempli' && z.incoherences.join() === 'champ_inconnu:releve' && !('confiance' in z.valeurs)],
  ['6 faits', { releve: Object.assign(RELEVE(), { etabli: ['a', 'b', 'c', 'd', 'e', 'f'] }) }, z => z.statut === 'rempli' && z.incoherences.join() === 'etabli_plus_de_5' && z.valeurs.etabli.length === 6 && z.n_etabli === 6 && !z.coupes.length],
  ['12 faits', { releve: Object.assign(RELEVE(), { etabli: Array(12).fill('a') }) }, z => z.valeurs.etabli.length === 10 && z.n_etabli === 12 && z.coupes.join() === 'etabli'],
  ['utile non avec attente', { releve: Object.assign(RELEVE(), { eos: { utile: 'non', attente: 'comprendre', motif: 'm' } }) }, z => z.statut === 'rempli' && z.incoherences.join() === 'eos_utile_attente_discordants'],
  ['utile oui sans attente', { releve: Object.assign(RELEVE(), { eos: { utile: 'oui', attente: null, motif: 'm' } }) }, z => z.incoherences.join() === 'eos_utile_attente_discordants'],
  ['piste aucune avec texte', { releve: Object.assign(RELEVE(), { piste: { etat: 'aucune', texte: 't', statut: null } }) }, z => z.incoherences.join() === 'piste_etat_texte_discordants'],
  ['piste maintenue sans texte', { releve: Object.assign(RELEVE(), { piste: { etat: 'maintenue', texte: null, statut: null } }) }, z => z.incoherences.join() === 'piste_etat_texte_discordants'],
  ['texte trop long', { releve: Object.assign(RELEVE(), { ensemble: 'é'.repeat(400) }) }, z => z.statut === 'rempli' && z.valeurs.ensemble.length === 300 && z.coupes.join() === 'ensemble']
];
k('S1-6', 'relevé absent, illisible, incohérent ou trop long : réponse, delta, décisions et session identiques au témoin ; statut tracé', cand => {
  let n = 0;
  for (const sc of ['premier', 'complement', 'reprise']) {
    const t = jouer(cand, TEMOIN, sc, {});
    for (const [nom, ajout, verif] of CAS_S16) {
      const r = jouer(cand, R, sc, ajout);
      t.journal.forEach((x, i) => {
        const y = r.journal[i];
        exige(egal(servi(x.sortie), servi(y.sortie)) && egal(x.session, y.session) && egal(x.historique, y.historique), sc + ' / ' + nom + ' : réponse différente');
        const hors = chemins(x.sortie, y.sortie, '', []).filter(p => !ADMIS_T_R.test(p));
        exige(!hors.length, sc + ' / ' + nom + ' : ' + hors.slice(0, 5));
        releveDe(y).appels.forEach(z => exige(verif(z), sc + ' / ' + nom + ' : ' + JSON.stringify(z).slice(0, 300)));
        n++;
      });
    }
  }
  // sortie entière illisible : comportement de la base inchangé, relevé tracé « illisible »
  const brut = { brut: { id: 'x', model: 'gpt-6.2-sol', status: 'completed', output: [{ type: 'function_call', name: 'repondre', call_id: 'c', arguments: '{' }], usage: { input_tokens: 1, output_tokens: 1 } } };
  const t = H.jouer(cand, H.appelBanc('banc-s1-test', TEMOIN), [{ message: SIMPLE, modele: [brut, brut] }]), r = H.jouer(cand, H.appelBanc('banc-s1-test', R), [{ message: SIMPLE, modele: [brut, brut] }]);
  exige(egal(servi(t.journal[0].sortie), servi(r.journal[0].sortie)) && releveDe(r.journal[0]).appels.map(z => z.appel + ':' + z.statut).join() === 'premier:illisible,reprise:illisible', 'JSON invalide');
  const e = jouer(cand, R, 'erreur_modele', {}); exige(releveDe(e.journal[0]).appels.length === 2 && releveDe(e.journal[0]).appels.every(z => z.statut === 'absent' && z.motif === 'appel_en_erreur:erreur_api'), 'erreur d\'API');
  return n + ' tours + JSON invalide + erreur d\'API';
});

k('S1-7', 'à réponse de modèle égale : mêmes appels (modèle et compétences) que le témoin ; qualification_consommee = false ; aucune écriture durable ; trace par appel dans l\'ordre', cand => {
  const ordre = { premier: 'premier', competence: 'premier', complement: 'premier,complement', reprise: 'premier,reprise', complement_et_reprise: 'premier,complement,reprise', calendrier_direct: '', fil: 'premier' };
  for (const [sc, att] of Object.entries(ordre)) {
    const t = jouer(cand, TEMOIN, sc, {}), r = jouer(cand, R, sc, { releve: RELEVE() });
    t.journal.forEach((x, i) => {
      const y = r.journal[i], v = y.sortie.traces.v04;
      exige(x.requetes.length === y.requetes.length && egal(x.appelsCompetences, y.appelsCompetences), 'appels ' + sc);
      exige(v.aiguillage.qualification_consommee === false && v.ecritures_durables === 0 && egal(x.sortie.delta, y.sortie.delta) && egal(x.session, y.session) && egal(servi(x.sortie), servi(y.sortie)), 'décisions ' + sc);
      const hors = chemins(x.sortie, y.sortie, '', []).filter(p => !ADMIS_T_R.test(p)); exige(!hors.length, sc + ' : ' + hors.slice(0, 5));
      exige(v.releve.version === RL.VERSION_RELEVE && v.releve.paragraphe_sha256 === RL.PARAGRAPHE_SHA256 && v.releve.appels.map(z => z.appel).join() === att, 'ordre ' + sc + ' : ' + v.releve.appels.map(z => z.appel));
      v.releve.appels.forEach(z => exige(z.statut === 'rempli' && !z.incoherences.length && egal(z.valeurs, RELEVE()), 'valeurs ' + sc));
      exige(!('releve' in x.sortie.traces.v04), 'témoin sans trace');
    });
  }
  const chiffres = jouer(cand, Object.assign({}, TOUS, { releve_v04: true }), 'premier', {}).journal[0].sortie.traces.v04;
  exige(Object.keys(chiffres).pop() === 'chiffres' && 'releve' in chiffres, 'chiffres reste la dernière clé');
  return Object.keys(ordre).length + ' scénarios';
});

k('S1-structure', 'candidat : mêmes nœuds, connexions et réglages que la base ; nom distinct, inactif, sans appelant ; nœuds gelés identiques à l\'octet', cand => {
  exige(cand.name === 'NILS — Conducteur v0.4.2-r-s1-cand (RECETTE, inactif)' && cand.name !== BASE.name && cand.active === false && cand.settings.callerIds === '' && !('id' in cand), 'identité');
  exige(egal(cand.connections, BASE.connections) && egal(cand.settings, BASE.settings) && cand.nodes.length === BASE.nodes.length, 'topologie');
  const changes = [];
  BASE.nodes.forEach((n, i) => {
    const c = cand.nodes[i], a = copie(n), b = copie(c); const x = a.parameters.jsCode, y = b.parameters.jsCode; delete a.parameters.jsCode; delete b.parameters.jsCode;
    exige(egal(a, b), 'paramètres de ' + n.name); if (x !== y) changes.push(n.name);
  });
  const admis = ['Comprendre et sélectionner', 'v0.4 Aiguillage', 'Préparer la rédaction', 'v0.4 Validation et restitution', 'Requête OpenAI (rédaction)', 'Requête OpenAI (reprise)', 'v0.4 Effort (banc) (rédaction)', 'v0.4 Effort (banc) (reprise)'];
  exige(egal(changes.slice().sort(), admis.slice().sort()), 'codes changés : ' + changes.join(' | '));
  return changes.length + ' codes de nœuds v0.4 changés ; 47 nœuds identiques';
});

// ---- contrôles des modules et des sources ----
const MODULES = [];
const m = (id, nom, f) => MODULES.push({ id, nom, f });
m('base', 'candidat de la base : empreinte citée au contrat', () => exige(sha(brutBase) === '4ec00b871a04a27e7968b2a207d57c073fea34c3ae3ad6b65287e79585f5873c', sha(brutBase)) && '4ec00b87…');
m('liste', 'liste fermée @6 : les 16 de @5 inchangés dans l\'ordre, puis releve_v04, réservé au banc, deux prérequis', () => {
  exige(DR.VERSION_DRAPEAUX === 'nils.v04.drapeaux@6' && DR.DRAPEAUX.length === 17 && egal(DR.DRAPEAUX.slice(0, 16), DRB.DRAPEAUX) && DR.DRAPEAUX[16] === 'releve_v04', 'liste');
  exige(egal(DR.BANC_SEUL, DRB.BANC_SEUL.concat('releve_v04')) && egal(DR.PREREQUIS.releve_v04, ['redaction_v04', 'comprehension_v04']) && DR.PREREQUIS.savoir_modele_v04 === 'redaction_v04', 'banc, prérequis');
  return 'ok';
});
m('liste égale', 'hors releve_v04 : lecture des drapeaux identique à la base sur les 65 536 combinaisons × 2 chaînes (version près)', () => {
  let n = 0;
  for (let i = 0; i < (1 << DRB.DRAPEAUX.length); i++) { const d = {}; DRB.DRAPEAUX.forEach((z, j) => { d[z] = !!(i & (1 << j)); });
    for (const ch of ['banc', 'orchestrateur']) { const a = { chaine: [ch], v04: { v: 2, drapeaux: d } }, x = DRB.lireDrapeaux(a), y = DR.lireDrapeaux(a); delete y.d.releve_v04; x.version = y.version = null; exige(egal(x, y), 'combinaison ' + i); n++; } }
  return n + ' comparaisons';
});
m('paragraphe', 'paragraphe constant : empreinte épinglée', () => exige(sha(Buffer.from(RL.PARAGRAPHE, 'utf8')) === RL.PARAGRAPHE_SHA256) && RL.PARAGRAPHE_SHA256);
m('pur', 'releve_v04.js : module pur (ni horloge, ni réseau, ni environnement, ni fichier)', () => exige(!/Date\.now|new Date|process\.|fetch\(|require\(['"](fs|https?|net|child_process|crypto)['"]\)|\$env/.test(fs.readFileSync(path.join(S1, 'src', 'releve_v04.js'), 'utf8'))) && 'ok');
m('refus', 'insertion fermée : double extension, paragraphe sans bloc de tour, instructions altérées, propriété absente de l\'outil converti → exception', () => {
  const refuse = f => { try { f(); return false; } catch (e) { return true; } };
  const b = { requete_anthropic: { tools: [{ name: 'repondre', input_schema: { properties: { reponse: {} }, required: [] } }] } };
  const un = RL.etendreSchema(b); exige(refuse(() => RL.etendreSchema(un)) && !b.requete_anthropic.tools[0].input_schema.properties.releve, 'schéma');
  const j = { bloc_tour: { ajoute: true }, requete_openai: { instructions: 'I', tools: [{ name: 'repondre', parameters: { properties: { releve: {}, reponse: {} } } }] }, empreintes: { instructions: sha('I') } };
  exige(!refuse(() => RL.appliquerRequete(j)) && j.requete_openai.instructions === 'I', 'témoin');
  exige(refuse(() => RL.appliquerRequete(Object.assign({}, j, { bloc_tour: null }))) && refuse(() => RL.appliquerRequete(Object.assign({}, j, { empreintes: { instructions: 'x' } }))) && refuse(() => RL.appliquerRequete(Object.assign({}, j, { requete_openai: { instructions: 'I', tools: [{ name: 'repondre', parameters: { properties: { reponse: {} } } }] } }))), 'refus');
  return 'ok';
});
m('fusion', 'harnais : fusion T3 identique à sa source (preparation/K2/campagnes/noeuds/mesurer.js)', () => {
  const src = fs.readFileSync(path.join(E2, '..', '..', 'preparation', 'K2', 'campagnes', 'noeuds', 'mesurer.js'), 'utf8').split(/\r?\n/);
  const i = src.findIndex(l => l.startsWith('function fusionT3')), f = src.slice(i, src.indexOf('}', i) < 0 ? undefined : src.findIndex((l, n) => n > i && l === '}') + 1).join('\n');
  exige(H.fusionT3.toString().replace(/\r/g, '') === f, 'écart');
  return 'identique';
});

function passer(liste, arg) { return liste.map(c => { try { return { id: c.id, nom: c.nom, ok: true, detail: c.f(arg) }; } catch (e) { return { id: c.id, nom: c.nom, ok: false, detail: String(e && e.message || e).slice(0, 400) }; } }); }
module.exports = { CONTROLES, MODULES, passer, CAND };

if (require.main === module) {
  const res = passer(MODULES).concat(passer(CONTROLES, CAND));
  const ok = res.filter(r => r.ok).length;
  const lignes = ['NILS HYB-S1 — tests hors ligne du relevé (DEVOS) — ' + ok + '/' + res.length + ' OK', 'candidat base ' + sha(brutBase), 'candidat S1   ' + sha(brutS1), ''].concat(res.map(r => (r.ok ? '[OK] ' : '[KO] ') + r.id + ' — ' + r.nom + '  — ' + r.detail));
  fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_RELEVE.txt'), lignes.join('\n') + '\n');
  console.log(lignes.join('\n'));
  process.exit(ok === res.length ? 0 : 1);
}
