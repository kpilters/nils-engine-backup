// NILS — HYB-S1 L3 : tests unitaires de DEVOS exécutables SANS aucun composant JEV : constructions, table, assemblage et refus de dossier.
// Le décodeur y est remplacé par un BOUCHON à sorties écrites d'avance (aucune logique de décodage) ; les « contrats » sont fabriqués ici à partir des seuls noms de HYB-03.
// Ils n'établissent rien sur le décodeur ni sur les contrats réels : c'est l'objet de P0 sur copie (L4). Ce fichier ne fait pas partie des fichiers à copier dans le dossier d'exécution.
// Usage : node tests_unitaires.mjs <dossier temporaire existant, hors dépôt>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Arret, MODELE, REVISION, GARDES, FICHIERS_CONTRATS, verifierDossier, chargerComposants, enumerations, verifierIdentite, assembler } from './assemblage.mjs';
import { COMPOSITIONS, lireCas, choisirFocus, composerEtat, construireRequetes } from './requete.mjs';
import { NOMS, verifierNoms, appliquer } from './table.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const temp = process.argv[2];
const res = [];
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); };
const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const t = (nom, f) => { try { f(); res.push([nom, true, '']); } catch (e) { res.push([nom, false, String(e && e.message || e).slice(0, 300)]); } };
const arret = (f, code) => { try { f(); return false; } catch (e) { return e instanceof Arret && (!code || e.code === code); } };
const refus = f => { try { f(); return false; } catch (e) { return /^refus/.test(e.message); } };

// contrats INVENTÉS à la forme constatée (requete.mjs, lireSection) ; consignes et définitions de remplissage
const champ = v => (v ? { type: 'choice', instructions: 'consigne inventée', criteria: Object.fromEntries(v.map(z => [z, 'définition inventée'])) } : { type: 'noul', instructions: 'consigne inventée' });
const contrat = champs => ({ version: 'invente-v0', revision: REVISION, modele: MODELE, note: 'note inventée', variantes: { fr: Object.fromEntries(Object.entries(champs).map(([k, v]) => [k, champ(v)])) }, seuils: { invente: 1 } });
const CONTRATS = () => ({ flash: contrat(NOMS.flash), intention: contrat(NOMS.intention), information: contrat(NOMS.information), conversation: contrat({ dependance: null }) });
const DEC = { REVISION };
const ENUMS = verifierIdentite(DEC, CONTRATS());

// ---- constructions ----
const PARAMS = { absences: { echanges_precedents: [], question_en_attente: 'absence_inventee', derniere_reponse_type: 'a1', en_cours: 'a2', options_en_attente: 'a3' }, constantes: { onglet: 'c1', theme_choisi: 'c2' } };
// « eos_diagnostic » est un vocabulaire d'ENGINE, non de JEV : clé de session.questions lue par le conducteur (V04_2R/src/comprehension_v04.js, filtres des questions ouvertes,
// entré au dépôt avec ENG-09 étape 2) et seule « cle » admise par mesure/entree_cas.js. Ici : texte synthétique dont on vérifie qu'il n'est jamais envoyé.
const CAS = { id: 'u-1', message: 'Message inventé.', contexte: { echanges_precedents: [{ golfeur: 'g', nils: 'n' }], question_en_attente: { texte: 'Question inventée ?', cle: 'eos_diagnostic', reponses: ['x'] }, offre_exercice_en_attente: 'OFFRE_S', piste_en_cours: 'PISTE_S' } };
t('requête : corps { model, state, questions } ; section transmise sans réécriture, sans seuils ; offre et piste jamais envoyées ; contexte hors message', () => {
  const c = CONTRATS(), q = construireRequetes(CAS, 'liste_avis', PARAMS, c);
  exige(memes(Object.keys(q.flash), ['model', 'state', 'questions']) && q.flash.model === MODELE && memes(q.flash.questions, c.flash.variantes.fr) && memes(q.focus.corps.questions, c.information.variantes.fr) && q.focus.famille === 'information' && q.focus.ligne === 'F1', 'corps');
  exige(memes(Object.keys(q.flash.state), ['message', 'echanges_precedents', 'question_en_attente']) && q.flash.state.message === CAS.message && q.flash.state.question_en_attente === 'Question inventée ?' && memes(q.flash.state.echanges_precedents, [{ golfeur: 'g', nils: 'n' }]), 'état');
  const s = JSON.stringify(q); exige(!s.includes('OFFRE_S') && !s.includes('PISTE_S') && !s.includes('eos_diagnostic') && !s.includes('seuils'), 'champ hors B.2');
});
t('composition : liste_avis et convention_constantes ; mentions d\'absence des autres clés pour les seuls cas sans échange antérieur', () => {
  const avec = composerEtat(lireCas(CAS), 'convention_constantes', PARAMS), sans = composerEtat(lireCas({ id: 'u-2', message: 'm' }), 'convention_constantes', PARAMS), liste = composerEtat(lireCas({ id: 'u-2', message: 'm' }), 'liste_avis', PARAMS);
  exige(memes(Object.keys(avec), ['message', 'echanges_precedents', 'question_en_attente', 'onglet', 'theme_choisi']), 'avec échange');
  exige(memes(Object.keys(sans), ['message', 'echanges_precedents', 'question_en_attente', 'onglet', 'theme_choisi', 'derniere_reponse_type', 'en_cours', 'options_en_attente']) && sans.question_en_attente === 'absence_inventee', 'sans échange');
  exige(memes(Object.keys(liste), ['message', 'echanges_precedents', 'question_en_attente']), 'liste');
});
t('refus : sans composition, composition inconnue, paramètre manquant (chacun), clé inconnue (cas, contexte, échange, question)', () => {
  const lu = lireCas({ id: 'u-3', message: 'm' });
  exige(refus(() => composerEtat(lu, undefined, PARAMS)) && refus(() => composerEtat(lu, 'autre', PARAMS)) && refus(() => construireRequetes(CAS, null, PARAMS, CONTRATS())), 'composition');
  for (const c of COMPOSITIONS) { const requis = { absences: c === 'liste_avis' ? ['echanges_precedents', 'question_en_attente'] : Object.keys(PARAMS.absences), constantes: c === 'liste_avis' ? [] : Object.keys(PARAMS.constantes) };
    for (const [g, ks] of Object.entries(requis)) for (const k of ks) { const p = JSON.parse(JSON.stringify(PARAMS)); delete p[g][k]; exige(refus(() => composerEtat(lu, c, p)), c + ' ' + g + '.' + k); } }
  const c = { id: 'u', message: 'm' };
  exige([Object.assign({ attendu: 1 }, c), Object.assign({ contexte: { autre: 1 } }, c), Object.assign({ contexte: { echanges_precedents: [{ autre: 'x' }] } }, c), Object.assign({ contexte: { question_en_attente: { texte: 'q', autre: 1 } } }, c)].every(z => refus(() => lireCas(z))), 'clés inconnues');
});
t('FOCUS : F1 piste, F2 offre, F3 le reste', () => {
  const f = c => choisirFocus(lireCas({ id: 'u', message: 'm', contexte: c }));
  exige(memes([f({ piste_en_cours: 'p', offre_exercice_en_attente: 'o' }), f({ offre_exercice_en_attente: true }), f({ question_en_attente: 'q' }), f(undefined)].map(z => z.ligne + ':' + z.famille), ['F1:information', 'F2:intention', 'F3:intention', 'F3:intention']));
});

// ---- table (lectures décodées inventées) ----
const dec = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'boolean' || v === null ? { p: 0.5, v } : { choix: v }]));
const L = (F, G, famille) => ({ flash: F ? dec(F) : null, focus: G ? Object.assign(dec(G), { famille: famille || 'intention' }) : null, appels: { flash: { statut: F ? 'ok' : 'absent' }, focus: { statut: G ? 'ok' : 'absent' } } });
const O = { offre_exercice_en_attente: 'o' }, Q = { question_en_attente: 'q' }, P = { piste_en_cours: 'p' };
t('table : lignes K1 à K9 et ordre « première ligne vraie »', () => {
  const cas = [[L({ decision: 'refus' }), {}, 'K1', 'autre'], [L({ decision: 'accepte' }), O, 'K2', 'sentrainer'], [L({ repond_a: 'oui_non' }), Q, 'K3', 'comprendre'], [L({ porte: 'analyser' }), {}, 'K4', 'chiffres'], [L({ parcours: 'chiffres', theme: 'merite' }), {}, 'K4', 'chiffres'],
    [L({ theme: 'hors_golf', porte: 'corriger' }), {}, 'K5', 'autre'], [L({ parcours: 'trou' }), {}, 'K6', 'raconter'], [L({ porte: 'debrief' }), {}, 'K6', 'raconter'], [L({ porte: 'corriger', parcours: 'emotion' }), {}, 'K8', 'comprendre'], [L({ porte: 'plan', demande_directe: true }), {}, 'K7', 'sentrainer'], [L({ porte: 'plan' }), {}, 'K9', 'autre'], [L({ parcours: 'conseil_jeu' }), {}, 'K8', 'comprendre'], [L(null, null), {}, 'K9', 'autre'], [L({ repond_a: 'oui_non' }), O, 'K9', 'autre']];
  cas.forEach(([l, c, ligne, v], i) => { const r = appliquer(l, c); exige(r.intention.ligne === ligne && r.intention.valeur === v && r.attente === (v === 'comprendre' || v === 'sentrainer' ? v : null) && r.accompagner === (r.attente !== null), 'cas ' + i + ' : ' + r.intention.ligne + ' ' + r.intention.valeur); });
});
t('table : T1 à T5, offre, rupture, N, révision ; « candidat » jamais lu', () => {
  const l = L({ porte: null }); l.flash.porte = { choix: null, candidat: 'corriger' }; exige(appliquer(l, {}).intention.ligne === 'K9', 'candidat');
  const panne = L({ porte: 'corriger' }); panne.appels.flash.statut = 'indisponible'; exige(appliquer(panne, {}).intention.ligne === 'K9', 'T1 : appel indisponible');
  const a = appliquer(L({ decision: 'accepte' }, { decision: 'aucune' }), O); exige(a.comptes.conflits.length === 1 && a.offre.categorie === 'indeterminee', 'T2');
  exige(appliquer(L({ decision: 'accepte' }, { decision: 'travailler' }), O).offre.categorie === 'acceptee', 'deux accords');
  const b = appliquer(L({ decision: 'accepte' }, { decision: 'plus_tard' }), O); exige(!b.comptes.conflits.length && b.offre.categorie === 'reportee' && b.signaux.R && b.exercice_interdit, 'report prime');
  exige(appliquer(L({ repond_a: 'option_2', fil: 'nouveau' }), Q).signaux.rupture_ou_reponse === null && appliquer(L({ repond_a: 'autre_sujet', fil: 'reponse' }), Q).signaux.rupture_ou_reponse === null, 'T3 contradictions');
  exige(appliquer(L({ repond_a: 'autre_sujet', fil: 'suite' }), Q).signaux.rupture_ou_reponse === 'rupture' && appliquer(L({ fil: 'nouveau' }), Q).signaux.rupture_ou_reponse === 'rupture' && appliquer(L({ repond_a: 'sans_objet', fil: 'reponse' }), Q).signaux.rupture_ou_reponse === 'reponse', 'T3');
  const s = appliquer(L({ fil: 'aparte' }), {}); exige(s.signaux.rupture_ou_reponse === null && s.rupture_ou_reponse.valeur === 'reponse' && s.rupture_ou_reponse.par_defaut && s.conserves.flash.fil.choix === 'aparte', 'aparte publié tel quel');
  const c = appliquer(L({ decision: 'refus' }, { report: true }), O); exige(c.offre.categorie === null && c.exercice_interdit, 'T4 refus et report');
  exige(appliquer(L({ decision: 'refus' }), O).offre.categorie === 'refusee' && appliquer(L({ fil: 'nouveau' }), O).offre.categorie === 'sans_suite' && appliquer(L({ repond_a: 'sans_objet', decision: 'aucune' }), O).offre.categorie === 'sans_suite' && appliquer(L({ repond_a: 'sans_objet' }), O).offre.categorie === 'indeterminee' && appliquer(L({ decision: 'refus' }), {}).offre === null, 'T4');
  const n = appliquer(L({ decision: 'refus', fil: 'nouveau', porte: 'corriger' }), {}); exige(n.signaux.N && n.intention.ligne === 'K8' && n.attente === 'comprendre', 'R avec N');
  exige(appliquer(L({ fil: 'nouveau', demande_directe: true }), {}).signaux.N && !appliquer(L({ fil: 'suite', demande_directe: true }), {}).signaux.N, 'N');
  exige(appliquer(L({}, { correction: 'de_lui_meme' }, 'information'), P).revision && appliquer(L({}, { invalidation: 'sans_remplacement' }, 'information'), P).revision && appliquer(L({ decision: 'refus' }), P).revision && !appliquer(L({ decision: 'refus' }), {}).revision, 'révision');
  const r = appliquer(L({ porte: 'corriger' }, { decision: 'aucune' }), Q); exige(memes(appliquer(r.conserves, Q), r), 'T7 : recalcul depuis les champs conservés');
});

// ---- assemblage (décodeur bouchon à sorties écrites d'avance) ----
const sortie = (nom, champs, o) => Object.assign({ statut: 'ok', flash: null, focus: null, signaux: [] }, GARDES, { [nom]: champs }, o || {});
let appelsAutres = 0;
const bouchon = { REVISION, decoderFlash: r => { if (r.answers.exception) throw new TypeError('bouchon'); return sortie('flash', r.answers.canned || {}, r.answers.o); }, decoderFocus: (f, r) => { if (r.answers.exception) throw new TypeError('bouchon'); return sortie('focus', Object.assign({ famille: f }, r.answers.canned || {}), r.answers.o); }, valeurSure: () => { appelsAutres++; } };
const br = (answers, model) => ({ brute: { model: model === undefined ? MODELE : model, answers } });
const foc = (answers, o) => Object.assign({ famille: 'intention' }, o || br(answers));
t('assemblage : statuts (absent, ok, indisponible), erreurs comptées, branches indépendantes, ok sans champ, hors énumération et hors contrat', () => {
  const go = (flash, focus) => assembler({ flash, focus }, bouchon, ENUMS);
  const a = go(null, null); exige(a.statut === 'absent' && a.model === null && a.revision === REVISION && Object.entries(GARDES).every(([k, v]) => a[k] === v), 'absent');
  const b = go({ erreur: 'x' }, foc({ canned: { decision: { choix: 'accepte' } } })); exige(b.statut === 'ok' && b.flash === null && b.appels.flash.statut === 'indisponible' && b.comptes.erreurs === 1 && b.focus.famille === 'intention' && b.appels.focus.model === MODELE, 'flash en panne');
  const c = go(br({ exception: true }), foc(null, { erreur: 'x' })); exige(c.statut === 'indisponible' && c.comptes.erreurs === 2 && c.appels.flash.motif === 'exception_du_decodeur', 'exception');
  exige(go({ brute: { model: MODELE } }, null).appels.flash.motif === 'answers_absent' && go(br({ o: { statut: 'indisponible' } }), null).statut === 'indisponible', 'answers absent');
  const d = go(br({ canned: {} }), foc({})); exige(d.statut === 'ok' && d.comptes.ok_sans_champ.join() === 'flash,focus', 'ok sans champ');
  const e = go(br({ canned: { porte: { choix: 'valeur_inventee' }, parcours: { choix: null }, champ_invente: { v: true } } }), null); exige(!e.flash.porte && e.flash.parcours && !e.flash.champ_invente && e.comptes.hors_enumeration.join() === 'flash.porte' && e.comptes.hors_contrat.join() === 'flash.champ_invente', 'filtrage');
  exige(appelsAutres === 0, 'autre fonction du décodeur appelée');
});
t('assemblage : arrêts (modèle absent ou différent, gardes différentes, famille hors §3) ; gardes admises à plat ou groupées', () => {
  for (const m of ['autre', null, '']) exige(arret(() => assembler({ flash: br({}, m), focus: null }, bouchon, ENUMS), 'modele'), 'modèle ' + m);
  exige(arret(() => assembler({ flash: br({ o: { ecriture_autorisee: true } }), focus: null }, bouchon, ENUMS), 'gardes') && arret(() => assembler({ flash: br({ o: { facultatif: null } }), focus: null }, bouchon, ENUMS), 'gardes'), 'gardes');
  exige(!arret(() => assembler({ flash: br({ o: { gardes: GARDES } }), focus: null }, bouchon, ENUMS)), 'gardes groupées');
  exige(arret(() => assembler({ flash: null, focus: { famille: 'conversation', erreur: 'x' } }, bouchon, ENUMS), 'focus'), 'famille');
});
t('identité et T6 : révision du décodeur, révision ou modèle d\'un contrat, forme non reconnue, nom de la table absent → arrêt', () => {
  exige(arret(() => verifierIdentite({ REVISION: 'autre' }, CONTRATS()), 'revision'), 'décodeur');
  for (const k of Object.keys(FICHIERS_CONTRATS)) { const a = CONTRATS(); a[k].revision = 'x'; const b = CONTRATS(); b[k].modele = 'x'; exige(arret(() => verifierIdentite(DEC, a), 'revision') && arret(() => verifierIdentite(DEC, b), 'modele'), k); }
  exige(verifierNoms(ENUMS), 'témoin');
  const sans = CONTRATS(); delete sans.flash.variantes.fr.porte; const val = CONTRATS(); val.intention.variantes.fr.refus_portee = champ(['proposition_en_attente']);
  exige(arret(() => verifierNoms(verifierIdentite(DEC, sans)), 'T6') && arret(() => verifierNoms(verifierIdentite(DEC, val)), 'T6'), 'T6');
});

// ---- forme des contrats : constatée et fermée ----
t('forme des contrats : « variantes.fr » admise ; tout écart → arrêt « contrat » qui nomme le fichier, sans citer son contenu ; construction de requête refusée de même', () => {
  const base = () => contrat({ a: ['v', 'w'], b: null });
  exige(memes(enumerations(base(), 'flash'), { a: { type: 'choice', valeurs: ['v', 'w'] }, b: { type: 'noul', valeurs: null } }), 'témoin');
  const f = c => c.variantes.fr;
  const ECARTS = [
    ['section à la racine sous « questions »', c => { c.questions = f(c); delete c.variantes; }], ['« questions » en plus', c => { c.questions = f(c); }], ['clé de premier niveau en plus', c => { c.autre = 1; }],
    ...['version', 'revision', 'modele', 'note', 'variantes', 'seuils'].map(k => ['sans ' + k, c => { delete c[k]; }]), ['seuils non objet', c => { c.seuils = 1; }],
    ['autre variante en plus', c => { c.variantes.en = f(c); }], ['autre variante seule', c => { c.variantes = { en: f(c) }; }], ['section vide', c => { c.variantes.fr = {}; }], ['section en liste', c => { c.variantes.fr = Object.values(f(c)); }],
    ['type inconnu', c => { f(c).a.type = 'autre'; }], ['définition non objet', c => { f(c).a = 'x'; }], ['clé en plus dans une définition', c => { f(c).a.autre = 1; }], ['sans instructions', c => { delete f(c).b.instructions; }],
    ['choix sans criteria', c => { delete f(c).a.criteria; }], ['valeurs sous « options »', c => { f(c).a.options = Object.keys(f(c).a.criteria); delete f(c).a.criteria; }], ['criteria en liste', c => { f(c).a.criteria = ['v']; }], ['criteria vide', c => { f(c).a.criteria = {}; }],
    ['définition de valeur non texte', c => { f(c).a.criteria.v = 1; }], ['noul avec criteria', c => { f(c).b.criteria = { v: 'x' }; }]];
  for (const [nom, alterer] of ECARTS) {
    const c = base(); alterer(c);
    let m = null; try { enumerations(c, 'flash'); } catch (e) { if (e instanceof Arret && e.code === 'contrat') m = e.message; }
    exige(m !== null && m.includes(FICHIERS_CONTRATS.flash) && !m.includes('inventée'), nom + ' : ' + m);
  }
  for (const k of Object.keys(FICHIERS_CONTRATS)) { const c = CONTRATS(); c[k].variantes.autre = {}; let m = ''; try { verifierIdentite(DEC, c); } catch (e) { m = e.message; } exige(m.startsWith('ARRÊT contrat : ' + FICHIERS_CONTRATS[k] + ' : '), k + ' : ' + m); }
  for (const k of ['flash', 'information']) { const c = CONTRATS(); delete c[k].variantes; let m = ''; try { construireRequetes(CAS, 'liste_avis', PARAMS, c); } catch (e) { m = e.message; } exige(m.startsWith('refus : contrat ' + k + ' : '), k + ' : ' + m); }
});
t('table, T1 : FOCUS absent, en erreur ou indisponible : champs de la famille demandée absents ET comptés (F1 Information ; F2, F3 Intention) ; aucune valeur notée ne change', () => {
  const FAMILLES = [['information', Object.assign({}, P, O), ['focus.correction', 'focus.invalidation']], ['intention', O, ['focus.decision', 'focus.refus_portee', 'focus.report']], ['intention', Q, ['focus.decision', 'focus.refus_portee', 'focus.report']], ['intention', {}, ['focus.decision', 'focus.refus_portee', 'focus.report']]];
  const sansComptes = r => { const o = Object.assign({}, r); delete o.comptes; delete o.conserves; return o; };
  for (const [famille, ctx, champs] of FAMILLES) {
    exige(choisirFocus(lireCas({ id: 'u', message: 'm', contexte: ctx })).famille === famille, 'famille demandée');
    const temoin = appliquer(L({ porte: 'corriger' }, {}, famille), ctx);
    for (const [etat, appel] of [['absent', null], ['en erreur', { famille, erreur: 'x' }], ['indisponible', { famille, brute: { model: MODELE } }]]) {
      const lecture = assembler({ flash: br({ canned: { porte: { choix: 'corriger' } } }), focus: appel }, bouchon, ENUMS), r = appliquer(lecture, ctx);
      exige(lecture.appels.focus.statut === (etat === 'absent' ? 'absent' : 'indisponible'), etat);
      exige(memes(r.comptes.champs_absents.filter(z => z.startsWith('focus.')), champs), famille + ' ' + etat + ' : ' + r.comptes.champs_absents.filter(z => z.startsWith('focus.')));
      exige(memes(sansComptes(r), sansComptes(temoin)), famille + ' ' + etat + ' : valeur modifiée');
      exige(memes(appliquer(r.conserves, ctx), r), 'T7');
    }
    exige(memes(temoin.comptes.champs_absents.filter(z => z.startsWith('focus.')), champs), 'FOCUS ok sans champ : même comptage');
  }
});

// ---- dossier des composants (J-4) : faux dépôt et lien fabriqués dans le dossier temporaire ----
t('dossier : absent, non fourni, dans un dépôt, lien qui y mène → refus ; fichier inattendu ignoré et signalé ; contrat illisible → arrêt', () => {
  exige(typeof temp === 'string', 'dossier temporaire à fournir');
  const base = fs.mkdtempSync(path.join(verifierDossier(temp), 'u-'));
  const bon = path.join(base, 'composants'), depot = path.join(base, 'faux_depot'), dedans = path.join(depot, 'sous'), lien = path.join(base, 'lien');
  fs.mkdirSync(bon); fs.mkdirSync(path.join(depot, '.git'), { recursive: true }); fs.mkdirSync(dedans);
  const c = CONTRATS(); for (const [k, n] of Object.entries(FICHIERS_CONTRATS)) fs.writeFileSync(path.join(bon, n), JSON.stringify(c[k]));
  fs.writeFileSync(path.join(bon, 'inattendu.txt'), 'x');
  exige(arret(() => verifierDossier(undefined), 'dossier') && arret(() => verifierDossier(path.join(base, 'absent')), 'dossier') && arret(() => verifierDossier(dedans), 'dossier') && arret(() => verifierDossier(depot), 'dossier') && arret(() => verifierDossier(ICI), 'dossier'), 'refus');
  fs.symlinkSync(dedans, lien, 'junction');
  try { exige(arret(() => verifierDossier(lien), 'dossier'), 'lien'); } finally { fs.unlinkSync(lien); }
  const r = chargerComposants(bon); exige(r.ignores.join() === 'inattendu.txt' && r.parametres === null && memes(r.contrats.flash, c.flash), 'chargement');
  fs.writeFileSync(path.join(bon, FICHIERS_CONTRATS.conversation), '{');
  exige(arret(() => chargerComposants(bon), 'contrat'), 'illisible');
});

// ---- décodage des réponses historiques (B.5) : le fichier decodage.mjs lui-même, copié dans un dossier temporaire avec un décodeur BOUCHON, des contrats et des données INVENTÉS ----
const BOUCHON_DECODEUR = [
  "export const REVISION = '" + REVISION + "';",
  'const G = ' + JSON.stringify(GARDES) + ';',
  "const rendre = (nom, famille, r) => { if (r.answers.exception) throw new TypeError('CONTENU_S'); const champs = Object.assign({}, r.answers); return Object.assign({ statut: 'ok', flash: null, focus: null }, { [nom]: famille ? Object.assign({ famille }, champs) : champs }, G); };",
  "export const decoderFlash = r => rendre('flash', null, r);",
  "export const decoderFocus = (f, r) => rendre('focus', f, r);"
].join('\n');
const DONNEES = () => {
  const el = (ref, answers, o) => Object.assign({ ref, corps: { version_lue: MODELE, lu: answers }, panne: null }, o || {});
  const net = { choix: 'corriger' }, flou = { choix: null };
  const reponses = [el('AA-1', { porte: net, decision: flou, demande_directe: { v: true }, CHAMP_S: { choix: 'x' } }), el('AA-2', { porte: { choix: 'VALEUR_S' } }), el('BB-1', { decision: { choix: 'accepte' }, derive_S: 'texte' }),
    el('CC-1', { correction: { choix: 'desaccord' } }), el('DD-1', { dependance: { v: null } }), el('DD-2', { exception: true }), el('BB-2', {}, { panne: 'CONTENU_S' })];
  const lecture = (champs, o) => Object.assign({ statut: 'ok', flash: null, focus: Object.assign({ famille: 'intention' }, champs) }, GARDES, o || {});
  const fixtures = [{ genre: 'REF_S', origine: 'BB-1', vu: lecture({ derive_S: 'texte', decision: { choix: 'accepte' } }) }, { genre: 'INJ_S', origine: 'BB-1', vu: lecture({ decision: { choix: 'refus' } }) },
    { genre: 'INJ_S', origine: 'ZZ-9', vu: lecture({}, { statut: 'indisponible', focus: null }) }, { genre: 'INJ_S', origine: 'DD-2', vu: lecture({}) }];
  return { reponses: { bloc: reponses }, fixtures };
};
const PARAMS_DECODAGE = () => ({ reponses: { fichier: 'donnees_r.json', liste: ['bloc'], identifiant: ['ref'], answers: ['corps', 'lu'], model: ['corps', 'version_lue'], erreur: ['panne'], familles: { AA: 'flash', BB: 'intention', CC: 'information', DD: 'conversation' } },
  fixtures: { fichier: 'donnees_f.json', liste: [], type: ['genre'], source: ['origine'], lecture: ['vu'], type_de_reference: 'REF_S', exemption_modele: true } });

async function essaiDecodage() {
  exige(typeof temp === 'string', 'dossier temporaire à fournir');
  const d = fs.mkdtempSync(path.join(verifierDossier(temp), 'd-'));
  for (const f of ['requete.mjs', 'assemblage.mjs', 'table.mjs', 'decodage.mjs']) fs.copyFileSync(path.join(ICI, f), path.join(d, f));
  fs.writeFileSync(path.join(d, 'qualif_flash_focus.mjs'), BOUCHON_DECODEUR);
  const c = CONTRATS();
  for (const [k, n] of Object.entries(FICHIERS_CONTRATS)) fs.writeFileSync(path.join(d, n), JSON.stringify(c[k]));
  const mod = await import(pathToFileURL(path.join(d, 'decodage.mjs')).href);
  const A = await import(pathToFileURL(path.join(d, 'assemblage.mjs')).href);   // la copie : ses propres classes d'arrêt
  const poser = (params, donnees) => { fs.writeFileSync(path.join(d, 'parametres_decodage.json'), JSON.stringify(params)); fs.writeFileSync(path.join(d, 'donnees_r.json'), JSON.stringify(donnees.reponses)); fs.writeFileSync(path.join(d, 'donnees_f.json'), JSON.stringify(donnees.fixtures)); };
  const jouer = (params, donnees) => { poser(params, donnees); const lignes = []; let code = null, r = null; try { r = mod.executer(d, l => lignes.push(l)); } catch (e) { code = e instanceof A.Arret ? e.code : 'autre'; } return { lignes, code, r, texte: lignes.join('\n') }; };
  const compte = (texte, debut, k) => Number(new RegExp('^ *' + debut + '[^\\n]*? : (?:[^\\n]*, )?' + k + ' (\\d+)', 'm').exec(texte)[1]);

  const a = jouer(PARAMS_DECODAGE(), DONNEES());
  exige(a.code === null && a.r.conforme === true, 'témoin : ' + a.code);
  exige(a.texte.includes('réponses lues : 7') && a.texte.includes('ignorés : 0') && a.texte.includes('envois tentés : 0'), 'en-tête');
  const att = { flash: { elements: 2, ok: 2, champs_nets: 2, champs_non_nets: 1, hors_enumeration: 1, hors_contrat: 1, non_decodes: 0 }, intention: { elements: 2, ok: 1, indisponible: 1, erreurs: 1, champs_nets: 1, hors_contrat: 1, champs_absents: 2 },
    information: { elements: 1, ok: 1, champs_nets: 1, champs_absents: 1 }, conversation: { elements: 2, ok: 1, indisponible: 1, exceptions: 1, erreurs: 1, champs_non_nets: 1 } };
  for (const [f, ks] of Object.entries(att)) for (const [k, v] of Object.entries(ks)) exige(compte(a.texte, f, k) === v, f + '.' + k + ' = ' + compte(a.texte, f, k) + ', attendu ' + v);
  exige(compte(a.texte, 'du type de référence', 'identiques') === 1 && compte(a.texte, 'autres types', 'differentes') === 1 && compte(a.texte, 'autres types', 'source_introuvable') === 1 && compte(a.texte, 'autres types', 'source_non_decodable') === 1, 'lectures de référence');
  exige(!/_S|AA-|BB-|DD-|corriger|accepte|donnees_/.test(a.texte), 'un nom ou une valeur des données sort');

  const sans = PARAMS_DECODAGE(); sans.fixtures.exemption_modele = false;
  const b = jouer(sans, DONNEES()); exige(b.code === 'modele' && b.texte.includes('réponses lues : 7') && !b.texte.includes('lectures de référence, statuts'), 'lecture sans model, sans exemption : arrêt après les comptes des réponses');
  for (const model of [undefined, 'autre']) { const x = DONNEES(); x.reponses.bloc[0].corps.version_lue = model; const r = jouer(PARAMS_DECODAGE(), x); exige(r.code === 'modele' && !r.texte.includes('réponses lues'), 'réponse : model ' + model); }
  const m = DONNEES(); m.fixtures[0].vu.model = 'autre'; exige(jouer(PARAMS_DECODAGE(), m).code === 'modele', 'lecture : model différent malgré l\'exemption');
  const g = DONNEES(); g.fixtures[1].vu.facultatif = false; exige(jouer(PARAMS_DECODAGE(), g).code === 'gardes', 'gardes d\'une lecture');
  const diff = DONNEES(); diff.fixtures[0].vu.focus.decision.choix = 'refus'; exige(jouer(PARAMS_DECODAGE(), diff).r.conforme === false, 'lecture de référence différente : non conforme');
  const inconnu = DONNEES(); inconnu.reponses.bloc[0].ref = 'XX-1'; exige(jouer(PARAMS_DECODAGE(), inconnu).code === 'donnees', 'famille inconnue');
  let n = 0;
  for (const s of ['reponses', 'fixtures']) for (const k of Object.keys(PARAMS_DECODAGE()[s])) { const p = PARAMS_DECODAGE(); delete p[s][k]; exige(jouer(p, DONNEES()).code === 'parametres', 'paramètre manquant admis : ' + s + '.' + k); n++; }
  const hors = PARAMS_DECODAGE(); hors.reponses.fichier = '..\\x.json'; exige(jouer(hors, DONNEES()).code === 'parametres', 'fichier hors du dossier');
  poser(PARAMS_DECODAGE(), DONNEES()); fs.writeFileSync(path.join(d, 'donnees_r.json'), '{"CONTENU_S"'); let msg = ''; try { mod.executer(d, () => {}); } catch (e) { msg = e.message; } exige(msg.startsWith('ARRÊT donnees') && !msg.includes('CONTENU_S') && !msg.includes('donnees_r'), 'données illisibles : ' + msg);
  let code = null; try { mod.executer(temp, () => {}); } catch (e) { code = e.code; } exige(code === 'dossier', 'autre dossier que celui du script');
  exige(n === 14, 'paramètres éprouvés : ' + n);
}
const NOM_DECODAGE = 'décodage (B.5) sur données inventées : comptes par famille, lectures de référence, arrêts B.3, refus de paramètres, aucun nom ni valeur en sortie';
try { await essaiDecodage(); res.push([NOM_DECODAGE, true, '']); } catch (e) { res.push([NOM_DECODAGE, false, String(e && e.message || e).slice(0, 300)]); }

// ---- contrôle statique des fichiers à exécuter (SEC-JEV-HL §4) ----
t('imports limités à node:fs, node:path, node:url, node:assert et aux fichiers locaux ; termes interdits absents ; aucune écriture', () => {
  const admis = /^(node:(fs|path|url|assert|assert\/strict)|\.\/(requete|assemblage|table|qualif_flash_focus)\.mjs)$/;
  const interdits = ['fetch(', 'WebSocket', 'child_process', 'worker_threads', 'process.env', 'eval(', 'new Function', 'import(', 'crypto', 'createHash', 'G:', 'NILS SHARED', 'writeFile', 'appendFile', 'mkdir', 'rmSync', 'unlink', 'valeurSure('];
  for (const f of ['requete.mjs', 'assemblage.mjs', 'table.mjs', 'p0.mjs', 'decodage.mjs']) {
    const s = fs.readFileSync(path.join(ICI, f), 'utf8');
    for (const m of s.matchAll(/^\s*import\s[^'"]*['"]([^'"]+)['"]/gm)) exige(admis.test(m[1]), f + ' importe ' + m[1]);
    for (const x of interdits) exige(!s.includes(x), f + ' contient ' + x);
  }
  exige(!/qualif_flash_focus\.mjs['"]/.test(fs.readFileSync(path.join(ICI, 'assemblage.mjs'), 'utf8').split('\n').filter(l => l.startsWith('import')).join()), 'assemblage importe le décodeur');
});

const ok = res.filter(r => r[1]).length;
console.log('adaptateur JEV, tests unitaires sans composant JEV : ' + ok + '/' + res.length);
for (const [n, b, d] of res) console.log((b ? '[OK] ' : '[KO] ') + n + (b ? '' : ' — ' + d));
process.exit(ok === res.length ? 0 : 1);
