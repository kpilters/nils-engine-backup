// NILS — HYB-S1, S1-8 : tests HORS LIGNE de mesure/entree_cas.js et mesure/sortie_s1.js, sur des cas inventés par DEVOS et des réponses de modèle inventées. Aucune mesure de S1.
// Usage : node tests_mesure.js   (écrit PREUVES_TESTS_MESURE.txt)
'use strict';
const fs = require('fs'), path = require('path');
const S1 = path.join(__dirname, '..');
const H = require('./harnais_multitours.js');
const E = require(path.join(S1, 'mesure', 'entree_cas.js'));
const O = require(path.join(S1, 'mesure', 'sortie_s1.js'));
const CAND = JSON.parse(fs.readFileSync(path.join(S1, 'candidat', 'workflow_conducteur_v0_4_2r_cand.json')));
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const refuse = f => { try { f(); return false; } catch (e) { return /^S1 /.test(e.message); } };
const res = [];
const t = (nom, f) => { try { res.push({ nom, ok: true, detail: f() }); } catch (e) { res.push({ nom, ok: false, detail: String(e && e.message || e).slice(0, 400) }); } };

const TEMOIN = { redaction_v04: true, comprehension_v04: true };
const GARDE = H.appelBanc('x', {}).garde_budget;
const opt = (bras, o) => Object.assign({ bras, passe: 1, drapeaux: TEMOIN, date_ref: '2026-12-01', garde_budget: GARDE }, o || {});
const S = 'CTX_SENTINELLE_';
const CAS = { id: 'syn-01', message: 'Plutôt à droite.', contexte: { echanges_precedents: [{ golfeur: S + 'g1 mes putts courts ne rentrent pas', nils: S + 'n1 de quel côté ?' }],
  question_en_attente: { texte: S + 'question', cle: 'eos_diagnostic', reponses: ['à droite', 'à gauche'], symptome: 'PUT-03', intention: 'sentrainer', secteur: 'putting' }, offre_exercice_en_attente: S + 'offre', piste_en_cours: S + 'piste' } };

t('contexte hors « message » ; historique et session par les structures existantes ; écarts publiés par cas, sans valeur', () => {
  const r = E.convertir(CAS, opt('R'));
  exige(r.appel.message === CAS.message && !r.appel.message.includes(S), 'message');
  exige(r.appel.tour_id === 2 && r.appel.historique.length === 1 && r.appel.historique[0].tour_id === 1 && r.appel.session.questions[0].id === 'q-1' && egal(r.appel.session.questions[0].reponses, [{ reponse: 'à droite' }, { reponse: 'à gauche' }]), 'structures');
  exige(r.ecarts_contexte.includes('offre_exercice_en_attente:sans_structure_d_accueil') && r.ecarts_contexte.includes('piste_en_cours:sans_structure_d_accueil') && !JSON.stringify(r.ecarts_contexte).includes(S), 'écarts ' + r.ecarts_contexte);
  const a = JSON.stringify(r.appel); exige(!a.includes(S + 'offre') && !a.includes(S + 'piste'), 'donnée sans accueil injectée');
  return r.ecarts_contexte.join(' ; ');
});
t('bras : T = drapeaux du témoin ; R = témoin et releve_v04 ; appel de banc, sans identité ni mémoire ; entrée non mutée', () => {
  const avant = JSON.stringify(CAS), a = E.convertir(CAS, opt('T')), b = E.convertir(CAS, opt('R'));
  exige(egal(a.appel.v04.drapeaux, TEMOIN) && egal(b.appel.v04.drapeaux, Object.assign({}, TEMOIN, { releve_v04: true })) && a.appel.chaine[0] === 'banc' && !a.appel.identite && !a.appel.jeton && !a.appel.memoire_e1, 'drapeaux');
  exige(JSON.stringify(CAS) === avant && a.appel.session_id !== b.appel.session_id, 'mutation ou session');
  return 'ok';
});
t('entrée fermée : clé inconnue (cas, contexte, échange, question), témoin incomplet, bras, passe ou date absents → refus du cas', () => {
  const c = { id: 'syn-02', message: 'Bonjour' };
  exige([() => E.convertir(Object.assign({ autre: 1 }, c), opt('T')), () => E.convertir(Object.assign({ contexte: { autre: 1 } }, c), opt('T')), () => E.convertir(Object.assign({ contexte: { echanges_precedents: [{ joueur: 'x' }] } }, c), opt('T')),
    () => E.convertir(Object.assign({ contexte: { question_en_attente: { texte: 'q', autre: 1 } } }, c), opt('T')), () => E.convertir(c, opt('T', { drapeaux: { redaction_v04: true } })), () => E.convertir(c, opt('T', { drapeaux: Object.assign({ releve_v04: false }, TEMOIN) })),
    () => E.convertir(c, opt('X')), () => E.convertir(c, opt('T', { passe: 0 })), () => E.convertir(c, opt('T', { date_ref: null })), () => E.convertir({ id: 'syn-03', message: ' ' }, opt('T'))].every(refuse), 'un cas admis à tort');
  const nu = E.convertir(c, opt('T')); exige(nu.appel.tour_id === 1 && !nu.ecarts_contexte.length && egal(nu.appel.session, {}), 'sans contexte');
  const q = E.convertir(Object.assign({ contexte: { question_en_attente: 'Une question ?' } }, c), opt('T')); exige(q.appel.tour_id === 2 && q.ecarts_contexte.join() === 'question_en_attente:sans_echange_precedent', 'question seule');
  return '10 refus';
});

const RELEVE = { etabli: ['a'], ensemble: null, piste: { etat: 'aucune', texte: null, statut: null }, manque: null, eos: { utile: 'non', attente: null, motif: 'm' }, suite: 'repondre' };
const competences = (entree, phase) => ({ resultats: (entree.appels || (entree.appel ? [entree.appel] : [])).map(a => ({ capacite: a.capacite, competence: a.competence, duree_ms: 1, complement: phase === 'complement', cc2: { statut: 'vide', manques: [] } })) });
const executer = (en, args) => { const file = args.slice(); return H.executer(CAND, en.appel, { modele: (q, n) => H.reponseModele(file.shift(), n), competences }); };

t('chaîne complète hors ligne : appel converti accepté, contexte transmis au modèle par l\'historique et l\'état ; ligne extraite ; hors ligne : jetons, latence, coût « non_mesure »', () => {
  const lignes = ['T', 'R'].map(bras => { const en = E.convertir(CAS, opt(bras));
    const r = executer(en, [H.argumentsRepondre(Object.assign({ delta: [{ op: 'repondre', question_id: 'q-1', valeur_json: '"à droite"' }] }, bras === 'R' ? { releve: RELEVE } : {}))]);
    const corps = r.requetes[0].corps; exige(r.sortie.statut === 'ok' && corps.includes(S + 'g1') && corps.includes(S + 'question') && !corps.includes(S + 'piste') && !corps.includes(S + 'offre'), 'requête ' + r.sortie.statut);
    return O.extraire({ entree: en, sortie: r.sortie, candidat: 'candidat-de-test', origine: 'hors_ligne', cout_usd: 9 }); });
  const [a, b] = lignes;
  exige(a.releve === 'non_mesure' && b.releve.length === 1 && b.releve[0].statut === 'rempli' && b.releve[0].appel === 'premier', 'relevé');
  for (const l of lignes) exige(l.jetons === 'non_mesure' && l.latence === 'non_mesure' && l.cout === 'non_mesure' && l.nombre_appels.modele === 1 && l.question.en_attente_avant.join() === 'q-1' && l.question.reponses_appariees.length >= 1 && l.question.offre_en_session_apres === 'non_mesure' && l.ecarts_contexte.length >= 2 && l.texte_servi.reponse && l.aiguillage && Array.isArray(l.selection.besoins), 'ligne ' + JSON.stringify(l).slice(0, 300));
  return 'appels EOS : ' + JSON.stringify(b.appels_eos);
});
t('appels EOS : capacité, intention et état, au premier appel et au complément', () => {
  const en = E.convertir({ id: 'syn-04', message: 'Donne-moi un exercice, mes putts courts ne rentrent pas.' }, opt('R'));
  const l = O.extraire({ entree: en, sortie: executer(en, [H.argumentsRepondre({ releve: RELEVE })]).sortie, candidat: 'c', origine: 'hors_ligne' });
  exige(l.appels_eos.length === 1 && l.appels_eos[0].capacite === 'eos.consulter' && l.appels_eos[0].intention === 'sentrainer' && l.appels_eos[0].etat === 'vide' && l.appels_eos[0].complement === false, JSON.stringify(l.appels_eos));
  const en2 = E.convertir({ id: 'syn-05', message: 'Je rate beaucoup de putts courts depuis deux semaines et je ne comprends pas.' }, opt('T'));
  const r = executer(en2, [H.argumentsRepondre({ besoin_complementaire: { capacite: 'eos.consulter', parametres: { symptome: 'PUT-03', intention: 'comprendre' }, justification: { type: 'message', extrait: 'putts courts' } } }), H.argumentsRepondre({})]);
  const l2 = O.extraire({ entree: en2, sortie: r.sortie, candidat: 'c', origine: 'hors_ligne' });
  exige(l2.appels_eos.length === 1 && l2.appels_eos[0].intention === 'comprendre' && l2.appels_eos[0].complement === true && l2.nombre_appels.modele === 2, JSON.stringify(l2.appels_eos));
  return 'ok';
});
t('origine « reelle » : jetons et latence repris de la sortie ; coût seulement s\'il est fourni ; sortie absente : tout « non_mesure »', () => {
  const en = E.convertir({ id: 'syn-06', message: 'Bonjour, une question sur mes putts.' }, opt('T'));
  const s = executer(en, [H.argumentsRepondre({})]).sortie;
  const a = O.extraire({ entree: en, sortie: s, candidat: 'c', origine: 'reelle' }), b = O.extraire({ entree: en, sortie: s, candidat: 'c', origine: 'reelle', cout_usd: 0.5 });
  exige(a.jetons.total.in === 100 && a.latence !== 'non_mesure' && a.cout === 'non_mesure' && b.cout.usd === 0.5, 'reelle');
  const v = O.extraire({ entree: en, sortie: null, candidat: 'c', origine: 'reelle', erreur: 'execution_echouee' });
  exige(['drapeaux', 'selection', 'texte_servi', 'releve', 'jetons', 'cout'].every(k => v[k] === 'non_mesure') && v.erreurs.execution === 'execution_echouee', 'absente');
  return 'ok';
});
t('mesure/ : modules purs, sans notation ni réponse de référence', () => {
  for (const f of ['entree_cas.js', 'sortie_s1.js']) { const s = fs.readFileSync(path.join(S1, 'mesure', f), 'utf8'); exige(!/require\(|process\.|fetch\(|Date\.now|new Date/.test(s), f + ' : impur'); exige(!/\b(attendus?\s*[:=]|score\s*[:=]|note\s*[:=]|reussite)\b/i.test(s), f + ' : notation'); }
  return 'ok';
});

const ok = res.filter(r => r.ok).length;
const lignes = ['NILS HYB-S1 — tests hors ligne de mesure (DEVOS) — ' + ok + '/' + res.length + ' OK', ''].concat(res.map(r => (r.ok ? '[OK] ' : '[KO] ') + r.nom + '  — ' + r.detail));
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_MESURE.txt'), lignes.join('\n') + '\n');
console.log(lignes.join('\n'));
process.exit(ok === res.length ? 0 : 1);
