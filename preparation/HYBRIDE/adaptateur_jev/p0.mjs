// NILS — HYB-S1 B.5 : banc P0 de l'adaptateur, lectures INJECTÉES inventées par DEVOS, sans phrase ni cas de JEV. Aucun envoi, aucune écriture, aucune empreinte.
// S'exécute SEULEMENT dans la copie temporaire hors dépôt, à côté de qualif_flash_focus.mjs (décodeur importé tel quel, non modifié) et des quatre contrats.
// Usage : node p0.mjs <dossier des composants>   (le dossier même d'où ce fichier est exécuté ; tout autre, ou un dossier de dépôt, est refusé)
// Sortie : verdicts et comptes seulement ; ni contenu de contrat, ni requête construite. Les attendus ci-dessous découlent de HYB-03 et de QUAL-J v2 §3 bis [déclaré] : un échec peut aussi venir du décodeur.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as JEV from './qualif_flash_focus.mjs';
import { Arret, MODELE, GARDES, chargerComposants, verifierIdentite, assembler } from './assemblage.mjs';
import { COMPOSITIONS, lireCas, choisirFocus, construireRequetes, lireSection } from './requete.mjs';
import { NOMS, verifierNoms, appliquer } from './table.mjs';

let envois = 0;
globalThis.fetch = () => { envois++; throw new Error('envoi interdit'); };

const ici = fs.realpathSync.native(path.dirname(fileURLToPath(import.meta.url)));
const composants = chargerComposants(process.argv[2]);
if (fs.realpathSync.native(composants.dossier) !== ici) throw new Arret('dossier', 'différent de celui d\'où le décodeur est importé');
const decodeur = { REVISION: JEV.REVISION, decoderFlash: JEV.decoderFlash, decoderFocus: JEV.decoderFocus };   // valeurSure n'est pas transmise
const enums = verifierIdentite(decodeur, composants.contrats);
verifierNoms(enums);

const resultats = [];
const exige = (c, m) => { if (!c) throw new Error(m); };
const memes = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const cas = (id, f) => { try { f(); resultats.push([id, true, '']); } catch (e) { resultats.push([id, false, String(e && e.message || e).slice(0, 200)]); } };

// ---- fabriques de lectures inventées ----
const choix = (branche, champ, valeur, p, p2) => {
  const autre = NOMS[branche][champ].find(v => v !== valeur);
  const s = p2 === undefined ? Math.round((1 - p) * 1000) / 1000 : p2;
  return { type: 'choice', probabilities: s > 0 ? { [valeur]: p, [autre]: s } : { [valeur]: p } };
};
const noul = p => ({ type: 'noul', noul: p });
// description : { champ: valeur (nette) | [valeur, p, p2] | nombre (noul) | réponse brute { type } }
const reponses = (branche, d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, typeof v === 'number' ? noul(v) : typeof v === 'string' ? choix(branche, k, v, 0.95) : Array.isArray(v) ? choix(branche, k, v[0], v[1], v[2]) : v]));
const brute = answers => ({ model: MODELE, answers });

let compteur = 0;
// F, G : description des champs ; null : aucun appel ; { erreur } ou { brute } : appel fourni tel quel
function lire(contexte, F, G) {
  const lu = lireCas({ id: 'p0-' + (++compteur), message: 'Message inventé pour le banc.', contexte });
  const famille = choisirFocus(lu).famille;
  const flash = F === null ? null : F.erreur || F.brute ? F : { brute: brute(reponses('flash', F)) };
  const focus = G === null || G === undefined ? null : Object.assign({ famille }, G.erreur || G.brute ? G : { brute: brute(reponses(famille, G)) });
  const lecture = assembler({ flash, focus }, decodeur, enums);
  const r = appliquer(lecture, contexte);
  exige(memes(appliquer(r.conserves, contexte), r), 'T7 : valeur non recalculable depuis les champs conservés');
  exige(Object.entries(GARDES).every(([k, v]) => lecture[k] === v), 'gardes');
  return { lecture, r, famille };
}

const OFFRE = { offre_exercice_en_attente: 'offre inventée' };
const QUESTION = { question_en_attente: 'Question inventée ?' };
const PISTE = { piste_en_cours: 'piste inventée' };

cas('juste', () => { const { r } = lire(OFFRE, { decision: 'accepte', repond_a: 'oui_non' }, { decision: 'accepte' });
  exige(r.intention.ligne === 'K2' && r.attente === 'sentrainer' && r.accompagner && r.offre.categorie === 'acceptee' && r.signaux.rupture_ou_reponse === 'reponse', 'accord sur offre'); });
cas('faux_et_confiant', () => { const { r } = lire(undefined, { porte: ['raconter_trou', 0.99] }, null);
  exige(r.intention.valeur === 'raconter' && r.attente === null, 'la lecture confiante est appliquée telle quelle, sans rattrapage'); });
cas('non_net', () => { const { r, lecture } = lire(undefined, { porte: ['corriger', 0.65, 0.35], demande_directe: 0.5 }, null);
  exige(r.intention.ligne === 'K9' && r.comptes.champs_absents.includes('flash.porte') && r.comptes.champs_absents.includes('flash.demande_directe') && lecture.statut === 'ok', 'non net absent'); });
cas('borne_choix_070', () => { exige(lire(undefined, { porte: ['corriger', 0.70, 0.30] }, null).r.intention.ligne === 'K8', '0,70 net'); exige(lire(undefined, { porte: ['corriger', 0.699, 0.301] }, null).r.intention.ligne === 'K9', '0,699 non net'); });
cas('borne_ecart_025', () => { exige(lire(undefined, { porte: ['corriger', 0.75, 0.50] }, null).r.intention.ligne === 'K8', 'écart 0,25 net'); exige(lire(undefined, { porte: ['corriger', 0.74, 0.50] }, null).r.intention.ligne === 'K9', 'écart 0,24 non net'); });
cas('bornes_noul', () => { for (const [p, att] of [[0.70, 'K7'], [0.69, 'K9']]) exige(lire(undefined, { porte: 'plan', demande_directe: p }, null).r.intention.ligne === att, 'oui ' + p);
  for (const [p, att] of [[0.30, false], [0.31, null], [0.69, null]]) exige(lire(undefined, { demande_directe: p }, null).lecture.flash.demande_directe.v === att, 'non ' + p); });
cas('absent', () => { const { r, lecture } = lire(undefined, null, null); exige(lecture.statut === 'absent' && lecture.model === null && r.intention.ligne === 'K9' && r.rupture_ou_reponse.par_defaut, 'absent'); });
cas('answers_vide', () => { const { lecture } = lire(undefined, {}, null); exige(lecture.statut === 'ok' && lecture.comptes.ok_sans_champ.join() === 'flash', 'ok sans champ compté'); });
cas('probabilities_vide', () => { const { lecture } = lire(undefined, { porte: { type: 'choice', probabilities: {} } }, { decision: 'accepte' });
  exige(lecture.appels.flash.statut === 'indisponible' && lecture.comptes.erreurs === 1 && lecture.appels.focus.statut === 'ok' && lecture.statut === 'ok', 'branche indisponible, l\'autre reste'); });
cas('hors_enumeration', () => { const { lecture, r } = lire(undefined, { parcours: { type: 'choice', probabilities: { valeur_inventee: 0.99 } }, porte: 'corriger' }, null);
  exige(lecture.comptes.hors_enumeration.join() === 'flash.parcours' && !lecture.flash.parcours && r.intention.ligne === 'K8', 'champ absent, compté'); });
cas('erreur', () => { const { lecture } = lire(undefined, { erreur: 'inventee' }, { erreur: 'inventee' }); exige(lecture.statut === 'indisponible' && lecture.comptes.erreurs === 2 && lecture.model === null, 'indisponible'); });
cas('answers_absent', () => { const { lecture } = lire(undefined, { brute: { model: MODELE } }, null); exige(lecture.statut === 'indisponible' && lecture.comptes.erreurs === 1, 'answers absent'); });
cas('flash_seul_en_panne', () => { const { lecture, r } = lire(OFFRE, { erreur: 'inventee' }, { decision: 'accepte' }); exige(lecture.statut === 'ok' && lecture.flash === null && r.offre.categorie === 'acceptee', 'FOCUS reste'); });
cas('focus_seul_en_panne', () => { const { lecture, r } = lire(undefined, { porte: 'corriger' }, { erreur: 'inventee' }); exige(lecture.statut === 'ok' && lecture.focus === null && r.intention.ligne === 'K8', 'FLASH reste'); });
cas('modele_different', () => { for (const model of ['modele-invente', undefined]) { let code = null; try { lire(undefined, { brute: { model, answers: reponses('flash', { porte: 'corriger' }) } }, null); } catch (e) { code = e instanceof Arret ? e.code : 'autre'; } exige(code === 'modele', 'arrêt attendu, aucune bascule'); } });

for (const [famille, contexte, champs] of [['information', PISTE, ['focus.correction', 'focus.invalidation']], ['intention', OFFRE, ['focus.decision', 'focus.refus_portee', 'focus.report']]])
  cas('T1_focus_absent_ou_en_panne_' + famille, () => { for (const G of [null, { erreur: 'inventee' }, { brute: { model: MODELE } }]) { const { r, famille: f } = lire(contexte, { porte: 'corriger' }, G); exige(f === famille && memes(r.comptes.champs_absents.filter(z => z.startsWith('focus.')), champs) && r.intention.ligne === 'K8', 'champs de la famille demandée comptés'); } });

cas('T2_accord_contredit',() => { const { r } = lire(OFFRE, { decision: 'accepte' }, { decision: 'aucune' }); exige(r.comptes.conflits.includes('decision:accord_contre_autre_valeur') && r.attente === null && r.offre.categorie === 'indeterminee', 'signal absent, compté'); });
cas('T2_refus_prime', () => { const { r } = lire(OFFRE, { decision: 'accepte' }, { decision: 'refus' }); exige(!r.comptes.conflits.length && r.signaux.R && r.offre.categorie === 'refusee' && r.exercice_interdit && r.attente === null, 'refus prime'); });
cas('T3_reponse_contre_nouveau', () => { const { r } = lire(QUESTION, { repond_a: 'option_1', fil: 'nouveau' }, null); exige(r.signaux.rupture_ou_reponse === null && r.comptes.conflits.includes('repond_a_contre_fil'), 'contradiction'); });
cas('T3_autre_sujet_contre_reponse', () => { const { r } = lire(QUESTION, { repond_a: 'autre_sujet', fil: 'reponse' }, null); exige(r.signaux.rupture_ou_reponse === null && r.comptes.conflits.includes('repond_a_contre_fil'), 'contradiction'); });
cas('T3_repond_a_prime', () => { exige(lire(QUESTION, { repond_a: 'ne_sait_pas', fil: 'suite' }, null).r.signaux.rupture_ou_reponse === 'reponse', 'prime');
  const { r } = lire(QUESTION, { repond_a: 'sans_objet', fil: 'aparte' }, null); exige(r.signaux.rupture_ou_reponse === null && !r.comptes.conflits.length, 'aparte sans repond_a utile : ni l\'un ni l\'autre'); });
cas('T4_refus_et_report', () => { const { r } = lire(OFFRE, { decision: 'refus' }, { report: 0.95 }); exige(r.offre.categorie === null && r.exercice_interdit && r.comptes.conflits.includes('offre:refus_et_report'), 'catégorie absente'); });
cas('T4_reportee', () => { exige(lire(OFFRE, { decision: 'plus_tard' }, null).r.offre.categorie === 'reportee', 'plus_tard'); exige(lire(OFFRE, {}, { report: 0.9, decision: 'accepte' }).r.offre.categorie === 'reportee', 'report prime sur accord'); });
cas('T4_sans_suite_et_indeterminee', () => { exige(lire(OFFRE, { repond_a: 'autre_sujet' }, null).r.offre.categorie === 'sans_suite', 'rupture'); exige(lire(OFFRE, { repond_a: 'sans_objet', decision: 'aucune' }, null).r.offre.categorie === 'sans_suite', 'sans objet');
  exige(lire(OFFRE, { repond_a: 'oui_non' }, null).r.offre.categorie === 'indeterminee', 'oui_non seul ne dit pas le sens'); });
cas('rupture_apres_question', () => { const { r } = lire(QUESTION, { repond_a: 'autre_sujet', porte: 'corriger' }, null); exige(r.signaux.rupture_ou_reponse === 'rupture' && r.signaux.N && r.intention.ligne === 'K8', 'rupture'); });
cas('R_avec_N', () => { const { r } = lire(undefined, { decision: 'refus', fil: 'nouveau', porte: 'plan', demande_directe: 0.95 }, null); exige(r.signaux.R && r.signaux.N && r.intention.valeur !== 'sentrainer' && r.intention.ligne !== 'K1', 'comprendre au plus'); });
cas('R_sources', () => { for (const [F, G] of [[{ intention: 'refus_cloture' }, null], [{ fil: 'cloture' }, null], [{}, { refus_portee: 'proposition_en_attente' }], [{}, { refus_portee: 'sujet_ou_secteur' }], [{}, { report: 0.9 }]]) { const { r } = lire(undefined, F, G); exige(r.signaux.R && r.intention.ligne === 'K1', JSON.stringify([F, G])); } });
const LIGNES = [['K1', undefined, { decision: 'refus' }, 'autre'], ['K3', QUESTION, { repond_a: 'question_en_attente' }, 'comprendre'], ['K4', undefined, { parcours: 'chiffres' }, 'chiffres'], ['K4', undefined, { porte: 'lire_carte' }, 'chiffres'], ['K4', undefined, { intention: 'demande_chiffres' }, 'chiffres'],
  ['K5', undefined, { theme: 'merite' }, 'autre'], ['K5', undefined, { parcours: 'calendrier' }, 'autre'], ['K6', undefined, { porte: 'partager' }, 'raconter'], ['K6', undefined, { intention: 'raconte' }, 'raconter'], ['K7', undefined, { porte: 'plan', demande_directe: 0.95 }, 'sentrainer'],
  ['K8', undefined, { porte: 'corriger' }, 'comprendre'], ['K8', undefined, { parcours: 'conseil_jeu' }, 'comprendre'], ['K9', undefined, {}, 'autre']];
LIGNES.forEach(([ligne, ctx, F, valeur], i) => cas('ligne_' + ligne + '_' + i, () => { const { r } = lire(ctx, F, null); exige(r.intention.ligne === ligne && r.intention.valeur === valeur, r.intention.ligne + ' ' + r.intention.valeur); }));
cas('ligne_K2', () => { const { r } = lire(OFFRE, { decision: 'travailler' }, null); exige(r.intention.ligne === 'K2' && r.attente === 'sentrainer', 'K2'); });
cas('revision', () => { exige(lire(PISTE, {}, { correction: 'desaccord' }).r.revision, 'correction'); exige(lire(PISTE, {}, { invalidation: 'sans_remplacement' }).r.revision, 'invalidation'); exige(lire(PISTE, { decision: 'refus' }, null).r.revision, 'refus avec piste'); exige(!lire(PISTE, {}, {}).r.revision, 'absent'); });
cas('F1_F3', () => { exige(lire(Object.assign({}, PISTE, OFFRE), {}, {}).famille === 'information', 'F1'); exige(lire(OFFRE, {}, {}).famille === 'intention', 'F2'); exige(lire(QUESTION, {}, {}).famille === 'intention' && lire(undefined, {}, {}).famille === 'intention', 'F3'); });

// ---- constructions, paramètres INVENTÉS (puis, s'ils sont présents, ceux du dossier) ; rien n'est écrit ni affiché ----
const INVENTES = { absences: { echanges_precedents: [], question_en_attente: 'absence_inventee', derniere_reponse_type: 'absence_inventee', en_cours: 'absence_inventee', options_en_attente: 'absence_inventee' }, constantes: { onglet: 'constante_inventee', theme_choisi: 'constante_inventee' } };
const refuse = f => { try { f(); return false; } catch (e) { return /^refus/.test(e.message); } };
for (const composition of COMPOSITIONS) cas('composition_' + composition, () => {
  const entree = { id: 'p0-c', message: 'Message inventé.', contexte: Object.assign({}, QUESTION, OFFRE, PISTE) };
  const q = construireRequetes(entree, composition, INVENTES, composants.contrats);
  for (const corps of [q.flash, q.focus.corps]) { exige(memes(Object.keys(corps), ['model', 'state', 'questions']) && corps.model === MODELE && corps.state.message === entree.message, 'forme du corps'); exige(!JSON.stringify(corps.state).includes('offre inventée') && !JSON.stringify(corps.state).includes('piste inventée'), 'offre ou piste envoyée'); }
  exige(memes(q.flash.questions, lireSection(composants.contrats.flash).section) && memes(q.focus.corps.questions, lireSection(composants.contrats[q.focus.famille]).section), 'questions réécrites');
  exige(refuse(() => construireRequetes(entree, composition, { absences: {}, constantes: {} }, composants.contrats)), 'paramètre manquant admis');
});
cas('refus_de_construction', () => { exige(refuse(() => construireRequetes({ id: 'a', message: 'm' }, undefined, INVENTES, composants.contrats)), 'sans composition'); exige(refuse(() => construireRequetes({ id: 'a', message: 'm', contexte: { autre: 1 } }, 'liste_avis', INVENTES, composants.contrats)), 'clé inconnue'); });
if (composants.parametres) for (const composition of COMPOSITIONS) cas('parametres_du_dossier_' + composition, () => { construireRequetes({ id: 'p0-p', message: 'Message inventé.' }, composition, composants.parametres, composants.contrats); });
cas('aucun_envoi', () => exige(envois === 0, 'fetch appelé'));

const ok = resultats.filter(r => r[1]).length;
console.log('P0 adaptateur JEV hors ligne : ' + ok + '/' + resultats.length + ' conformes ; envois tentés : ' + envois);
console.log('copies non épinglées, intégrité non vérifiée ; lectures inventées, aucune mesure');
console.log('fichiers du dossier ignorés : ' + (composants.ignores.length ? composants.ignores.join(', ') : 'aucun') + ' ; fichier de paramètres : ' + (composants.parametres ? 'présent' : 'absent'));
for (const [id, bon, motif] of resultats) console.log((bon ? '[OK] ' : '[KO] ') + id + (bon ? '' : ' — ' + motif));
process.exit(ok === resultats.length ? 0 : 1);
