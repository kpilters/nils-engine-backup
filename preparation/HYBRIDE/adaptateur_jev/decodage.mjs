// NILS — HYB-S1 B.5, revue HYB-S1-REV §5 : décodage des réponses historiques et des lectures de référence, pour l'INTÉGRATION et la NON-RÉGRESSION seulement. Aucune mesure.
// S'exécute SEULEMENT dans la copie temporaire hors dépôt, à côté de qualif_flash_focus.mjs (décodeur importé tel quel) et des quatre contrats.
// Usage : node decodage.mjs <dossier des composants>   (le dossier même d'où ce fichier est exécuté)
// Noms des fichiers de données, chemins des champs et correspondance des familles : parametres_decodage.json, dans ce dossier, jamais dans ce code. Paramètre manquant : refus.
// Sortie : comptes seulement. Ni contenu, ni nom lu dans les données, ni détail par cas, ni taux, ni attendu. Aucune écriture, aucun envoi, aucune empreinte.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as JEV from './qualif_flash_focus.mjs';
import { Arret, MODELE, GARDES, FICHIERS_CONTRATS, verifierDossier, chargerComposants, verifierIdentite, branche } from './assemblage.mjs';
import { verifierNoms } from './table.mjs';

export const FICHIER_DECODAGE = 'parametres_decodage.json';
const FAMILLES = Object.keys(FICHIERS_CONTRATS);

const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const suivre = (o, chemin) => chemin.reduce((v, k) => (estObjet(v) && Object.prototype.hasOwnProperty.call(v, k) ? v[k] : undefined), o);
const canon = v => Array.isArray(v) ? v.map(canon) : estObjet(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const memes = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

function lireJson(dossier, nom, code, quoi) {
  try {
    const f = path.join(dossier, nom);
    if (!fs.lstatSync(f).isFile()) throw new Error('pas un fichier');
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) { throw new Arret(code, quoi + ' illisible'); }   // ni nom lu, ni message de l'analyseur
}

function lireParametres(p) {
  const refus = m => { throw new Arret('parametres', m); };
  const texte = (v, m) => { if (typeof v !== 'string' || !v) refus(m); };
  const chemin = (v, m) => { if (!Array.isArray(v) || !v.every(k => typeof k === 'string' && k)) refus(m); };
  const fichier = (v, m) => { texte(v, m); if (path.basename(v) !== v || v === '.' || v === '..') refus(m + ' : nom simple exigé'); };
  if (!estObjet(p) || !estObjet(p.reponses) || !estObjet(p.fixtures)) refus('sections reponses et fixtures exigées');
  const r = p.reponses, x = p.fixtures;
  fichier(r.fichier, 'reponses.fichier');
  for (const k of ['liste', 'identifiant', 'answers', 'model', 'erreur']) chemin(r[k], 'reponses.' + k);
  if (!estObjet(r.familles) || !Object.keys(r.familles).length || !Object.values(r.familles).every(f => FAMILLES.includes(f))) refus('reponses.familles');
  fichier(x.fichier, 'fixtures.fichier');
  for (const k of ['liste', 'type', 'source', 'lecture']) chemin(x[k], 'fixtures.' + k);
  texte(x.type_de_reference, 'fixtures.type_de_reference');
  if (typeof x.exemption_modele !== 'boolean') refus('fixtures.exemption_modele (booléen, choix de ZEUS)');
  return p;
}

function lireListe(dossier, section, quoi) {
  const l = suivre({ racine: lireJson(dossier, section.fichier, 'donnees', quoi) }, ['racine', ...section.liste]);
  if (!Array.isArray(l) || !l.length) throw new Arret('donnees', quoi + ' : liste absente ou vide');
  return l;
}

const vide = () => ({ elements: 0, ok: 0, indisponible: 0, absent: 0, erreurs: 0, exceptions: 0, champs_nets: 0, champs_non_nets: 0, valeurs_derivees: 0, champs_absents: 0, hors_enumeration: 0, hors_contrat: 0, ok_sans_champ: 0, non_decodes: 0 });

// Une réponse : branche de assemblage.mjs (mêmes contrôles et mêmes arrêts B.3 que l'adaptateur), décodeur tel quel.
function compter(c, famille, appel, enums, decodeur) {
  const nom = famille === 'flash' ? 'flash' : 'focus';
  const appeler = famille === 'flash' ? r => decodeur.decoderFlash(r) : r => decodeur.decoderFocus(famille, r);
  const comptes = { erreurs: 0, ok_sans_champ: [], hors_enumeration: [], hors_contrat: [] };
  const lu = branche(appel, appeler, enums[famille], comptes, nom);
  c.elements++; c[lu.statut]++;
  c.erreurs += comptes.erreurs;
  if (lu.motif === 'exception_du_decodeur') c.exceptions++;
  c.ok_sans_champ += comptes.ok_sans_champ.length;
  c.hors_enumeration += comptes.hors_enumeration.length;
  c.hors_contrat += comptes.hors_contrat.length;
  if (lu.statut !== 'ok') return;
  const champs = Object.entries(lu.champs).filter(([k]) => k !== 'famille');
  for (const [, v] of champs) {
    if (estObjet(v) && 'choix' in v) c[typeof v.choix === 'string' ? 'champs_nets' : 'champs_non_nets']++;
    else if (estObjet(v) && 'v' in v) c[typeof v.v === 'boolean' ? 'champs_nets' : 'champs_non_nets']++;
    else c.valeurs_derivees++;   // valeur que le décodeur rend sous une autre forme
  }
  const retires = comptes.hors_enumeration.concat(comptes.hors_contrat).map(z => z.slice(nom.length + 1));
  const rendus = new Set(champs.map(([k]) => k).concat(retires));
  c.champs_absents += Object.keys(enums[famille]).filter(k => !rendus.has(k)).length;
  c.non_decodes += Object.keys(appel.brute.answers).filter(k => !rendus.has(k)).length;
}

const ligne = (titre, c) => titre + ' : ' + Object.entries(c).map(([k, v]) => k + ' ' + v).join(', ');

// chemin : dossier des composants ; ecrire : reçoit chaque ligne de comptes. Les arrêts sont levés (Arret).
export function executer(chemin, ecrire) {
  let envois = 0;
  globalThis.fetch = () => { envois++; throw new Error('envoi interdit'); };
  const dossier = verifierDossier(chemin);
  if (fs.realpathSync.native(dossier) !== fs.realpathSync.native(path.dirname(fileURLToPath(import.meta.url)))) throw new Arret('dossier', 'différent de celui d\'où le décodeur est importé');
  const p = lireParametres(lireJson(dossier, FICHIER_DECODAGE, 'parametres', FICHIER_DECODAGE));
  const composants = chargerComposants(dossier, [p.reponses.fichier, p.fixtures.fichier]);
  const decodeur = { REVISION: JEV.REVISION, decoderFlash: JEV.decoderFlash, decoderFocus: JEV.decoderFocus };   // aucune autre fonction n'est transmise
  const enums = verifierIdentite(decodeur, composants.contrats);
  verifierNoms(enums);

  ecrire('décodage hors ligne, intégration et non-régression seulement : aucune mesure, aucun taux, aucun attendu');
  ecrire('copies non épinglées, intégrité non vérifiée ; fichiers du dossier ignorés : ' + composants.ignores.length);

  // ---- réponses historiques ----
  const R = p.reponses;
  const parFamille = Object.fromEntries(FAMILLES.map(f => [f, vide()]));
  const sources = new Map();
  const prefixes = Object.keys(R.familles).sort((a, b) => b.length - a.length);
  const reponses = lireListe(dossier, R, 'réponses');
  for (const e of reponses) {
    const id = suivre(e, R.identifiant);
    const prefixe = typeof id === 'string' ? prefixes.find(z => id.startsWith(z)) : undefined;
    if (prefixe === undefined) throw new Arret('donnees', 'réponse sans famille connue');
    if (sources.has(id)) throw new Arret('donnees', 'identifiant de réponse répété');
    const famille = R.familles[prefixe];
    const erreur = suivre(e, R.erreur);
    const brute = { model: suivre(e, R.model), answers: suivre(e, R.answers) };
    const appel = erreur === null || erreur === undefined ? { brute } : { erreur: true };
    compter(parFamille[famille], famille, appel, enums, decodeur);
    sources.set(id, { famille, appel });
  }
  ecrire('réponses lues : ' + reponses.length);
  for (const f of FAMILLES) ecrire(ligne('  ' + f, parFamille[f]));

  // ---- lectures de référence : la lecture enregistrée est comparée au décodage présent de sa réponse source ----
  const X = p.fixtures;
  const comptes = () => ({ lues: 0, identiques: 0, differentes: 0, source_introuvable: 0, source_non_decodable: 0 });
  const refs = comptes(), autres = comptes(), statuts = { ok: 0, indisponible: 0, absent: 0, autre: 0 };
  for (const e of lireListe(dossier, X, 'lectures de référence')) {
    const lecture = suivre(e, X.lecture);
    if (!estObjet(lecture)) throw new Arret('donnees', 'lecture de référence non objet');
    if (Object.entries(GARDES).some(([k, v]) => lecture[k] !== v)) throw new Arret('gardes', 'différentes des constantes (lecture de référence)');
    // B.3 : « model » absent ou différent arrête ; une exemption pour les lectures enregistrées sans « model » est un choix non pris par le code.
    if (lecture.statut === 'ok' && lecture.model !== MODELE && !(X.exemption_modele && lecture.model === undefined)) throw new Arret('modele', (lecture.model === undefined ? 'absent' : 'différent') + ' sur une lecture de référence');
    statuts[['ok', 'indisponible', 'absent'].includes(lecture.statut) ? lecture.statut : 'autre']++;
    const c = suivre(e, X.type) === X.type_de_reference ? refs : autres;
    c.lues++;
    const s = sources.get(suivre(e, X.source));
    if (!s) { c.source_introuvable++; continue; }
    let present = null;
    try {
      if (!s.appel.erreur) { const r = JSON.parse(JSON.stringify(s.appel.brute)); present = s.famille === 'flash' ? decodeur.decoderFlash(r) : decodeur.decoderFocus(s.famille, r); }
    } catch (err) { present = null; }
    if (!present) { c.source_non_decodable++; continue; }
    const enregistree = Object.assign({}, lecture); delete enregistree.model; delete enregistree.revision;
    c[memes(enregistree, present) ? 'identiques' : 'differentes']++;
  }
  ecrire('lectures de référence, statuts enregistrés : ' + Object.entries(statuts).map(([k, v]) => k + ' ' + v).join(', '));
  ecrire(ligne('  du type de référence (identité attendue du décodage)', refs));
  ecrire(ligne('  autres types (injectées : une différence n\'est pas un défaut)', autres));
  ecrire('envois tentés : ' + envois);
  return { conforme: envois === 0 && refs.lues > 0 && refs.identiques === refs.lues };
}

// Lancement direct seulement ; importé (tests), le module ne fait rien.
if (process.argv[1] && path.basename(process.argv[1]) === 'decodage.mjs') {
  try { process.exit(executer(process.argv[2], l => console.log(l)).conforme ? 0 : 1); }
  catch (e) { console.log(e instanceof Arret ? e.message : 'ERREUR inattendue (message retenu)'); process.exit(1); }
}
