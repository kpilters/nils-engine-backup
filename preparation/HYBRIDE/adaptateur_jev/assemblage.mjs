// NILS — HYB-S1 B.1, B.3 : chargement des composants depuis la copie temporaire hors dépôt, contrôles d'identité, assemblage des deux lectures.
// Le décodeur de JEV n'est NI recopié NI réécrit : ses fonctions sont REÇUES en paramètre ({ REVISION, decoderFlash, decoderFocus }) ; aucune autre n'est appelée.
// Lecture de fichiers seulement ; aucune écriture, aucun réseau, aucune empreinte.
import fs from 'node:fs';
import path from 'node:path';
import { lireSection } from './requete.mjs';

export const MODELE = 'jev-1.14.0';
export const REVISION = 'ff-v0-2026-11-26';
export const GARDES = { ecriture_autorisee: false, fait_officiel: false, contraignant: false, facultatif: true };
export const FICHIERS_CONTRATS = { flash: 'contrat_flash.json', intention: 'contrat_focus_intention.json', information: 'contrat_focus_information.json', conversation: 'contrat_focus_conversation.json' };
export const FICHIER_PARAMETRES = 'parametres_composition.json';
// Les noms des fichiers de données ne figurent pas au dépôt : decodage.mjs les reçoit de ses paramètres et les passe à chargerComposants.
export const FICHIERS_ADMIS = ['qualif_flash_focus.mjs', 'oracle_qualification.mjs', 'test_ff.mjs', 'invariants.mjs',
  ...Object.values(FICHIERS_CONTRATS), FICHIER_PARAMETRES, 'parametres_decodage.json', 'requete.mjs', 'assemblage.mjs', 'table.mjs', 'p0.mjs', 'decodage.mjs', 'LISEZMOI'];

// Cas d'arrêt de B.3 : jamais rattrapés, aucune bascule.
export class Arret extends Error { constructor(code, detail) { super('ARRÊT ' + code + (detail ? ' : ' + detail : '')); this.name = 'Arret'; this.code = code; } }

const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);

// Dossier des composants : paramètre obligatoire. Absent, dans un dépôt, ou lien qui y mène : refus. Aucun repli.
// Retourne le chemin demandé, résolu sans être réécrit : les lectures restent dans le périmètre ouvert à l'exécution.
// Sous le modèle de permissions de Node, seuls les emplacements ouverts en lecture sont sondés (la question est posée avant tout accès).
export function verifierDossier(chemin) {
  if (typeof chemin !== 'string' || !chemin.trim()) throw new Arret('dossier', 'paramètre obligatoire');
  const demande = path.resolve(chemin);
  let reel;
  try { reel = fs.realpathSync.native(demande); } catch (e) { throw new Arret('dossier', 'chemin absent ou illisible'); }
  if (!fs.statSync(demande).isDirectory()) throw new Arret('dossier', 'pas un dossier');
  const sondable = f => !process.permission || process.permission.has('fs.read', f);
  // un dépôt est reconnu à son entrée « .git » (dossier, ou fichier d'un arbre de travail), sur le chemin demandé comme sur le chemin réel
  for (const depart of [demande, reel]) for (let d = depart; ; d = path.dirname(d)) {
    const marque = path.join(d, '.git');
    if (sondable(marque) && fs.existsSync(marque)) throw new Arret('dossier', 'dans un dépôt, ou lien qui y mène');
    if (path.dirname(d) === d) break;
  }
  return demande;
}

export function chargerComposants(chemin, autresAdmis = []) {
  const dossier = verifierDossier(chemin);
  const entrees = fs.readdirSync(dossier, { withFileTypes: true });
  const ignores = entrees.filter(e => !e.isFile() || !(FICHIERS_ADMIS.includes(e.name) || autresAdmis.includes(e.name))).map(e => e.name).sort();
  const lire = (nom, code) => {
    const f = path.join(dossier, nom);
    try { if (!fs.lstatSync(f).isFile()) throw new Error('pas un fichier'); const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (!estObjet(o)) throw new Error('non objet'); return o; }
    catch (e) { throw new Arret(code, nom + ' illisible'); }   // le message de l'analyseur n'est pas repris : il citerait le contenu
  };
  const contrats = Object.fromEntries(Object.entries(FICHIERS_CONTRATS).map(([k, nom]) => [k, lire(nom, 'contrat')]));
  const parametres = entrees.some(e => e.name === FICHIER_PARAMETRES) ? lire(FICHIER_PARAMETRES, 'parametres') : null;
  return { dossier, contrats, parametres, ignores };
}

// Types et valeurs des champs d'un contrat. La forme (fermée) est celle de requete.mjs, lireSection ; tout écart : arrêt nommant le contrat, sans adaptation.
export function enumerations(contrat, nom) {
  const lu = lireSection(contrat);
  if (lu.ecart) throw new Arret('contrat', (FICHIERS_CONTRATS[nom] || 'sans nom') + ' : ' + lu.ecart);
  return Object.fromEntries(Object.entries(lu.section).map(([champ, d]) => [champ, d.type === 'noul' ? { type: 'noul', valeurs: null } : { type: 'choice', valeurs: Object.keys(d.criteria) }]));
}

// Avant tout cas : révision du décodeur, révision et modèle des quatre contrats. Retourne les énumérations par contrat.
export function verifierIdentite(decodeur, contrats) {
  if (!decodeur || decodeur.REVISION !== REVISION) throw new Arret('revision', 'décodeur');
  const r = {};
  for (const k of Object.keys(FICHIERS_CONTRATS)) {
    const c = contrats[k];
    if (!c || c.revision !== REVISION) throw new Arret('revision', 'contrat ' + k);
    if (c.modele !== MODELE) throw new Arret('modele', 'contrat ' + k);
    r[k] = enumerations(c, k);
  }
  return r;
}

// Une branche : exportée pour decodage.mjs, qui lit aussi la famille que assembler refuse (HYB-03 §3).
export function branche(appel, decoder, enums, comptes, nom) {
  if (appel === null || appel === undefined) return { statut: 'absent', champs: null, model: null, motif: 'aucun_appel' };
  const indisponible = motif => { comptes.erreurs++; return { statut: 'indisponible', champs: null, model: null, motif }; };
  const brute = appel.brute;
  if (appel.erreur) return indisponible('erreur');
  if (!estObjet(brute) || !estObjet(brute.answers)) return indisponible('answers_absent');
  let sortie;
  try { sortie = decoder(JSON.parse(JSON.stringify(brute))); } catch (e) { return indisponible('exception_du_decodeur'); }
  if (!estObjet(sortie)) return indisponible('sortie_du_decodeur');
  if (sortie.statut !== 'ok') return indisponible('decodeur_indisponible');
  if (brute.model !== MODELE) throw new Arret('modele', typeof brute.model === 'string' ? 'différent sur la réponse ' + nom : 'absent de la réponse ' + nom);
  const gardes = estObjet(sortie.gardes) ? sortie.gardes : sortie;
  if (Object.entries(GARDES).some(([k, v]) => gardes[k] !== v)) throw new Arret('gardes', 'différentes des constantes (' + nom + ')');
  const lus = sortie[nom];
  if (!estObjet(lus)) return indisponible('sortie_du_decodeur');
  const champs = JSON.parse(JSON.stringify(lus));
  for (const [k, v] of Object.entries(champs)) {
    if (k === 'famille') continue;
    const e = enums[k];
    if (!e || !estObjet(v)) continue;
    if (e.type === 'choice' && typeof v.choix === 'string' && !e.valeurs.includes(v.choix)) { delete champs[k]; comptes.hors_enumeration.push(nom + '.' + k); }
  }
  // aucun champ hors du contrat du questionnaire appelé
  for (const k of Object.keys(champs)) if (k !== 'famille' && !enums[k]) { delete champs[k]; comptes.hors_contrat.push(nom + '.' + k); }
  if (!Object.keys(champs).some(k => k !== 'famille')) comptes.ok_sans_champ.push(nom);
  return { statut: 'ok', champs, model: brute.model, motif: null };
}

// appels : { flash: { brute } | { erreur } | null, focus: { famille, brute } | { famille, erreur } | null }
// decodeur : { decoderFlash, decoderFocus } ; enums : retour de verifierIdentite.
export function assembler(appels, decodeur, enums) {
  const a = appels || {};
  const comptes = { erreurs: 0, ok_sans_champ: [], hors_enumeration: [], hors_contrat: [] };
  const famille = a.focus ? a.focus.famille : null;
  if (a.focus && famille !== 'intention' && famille !== 'information') throw new Arret('focus', 'famille hors de HYB-03 §3');
  const f = branche(a.flash, r => decodeur.decoderFlash(r), enums.flash, comptes, 'flash');
  const g = branche(a.focus, r => decodeur.decoderFocus(famille, r), famille ? enums[famille] : {}, comptes, 'focus');
  const statut = f.statut === 'absent' && g.statut === 'absent' ? 'absent' : f.statut === 'ok' || g.statut === 'ok' ? 'ok' : 'indisponible';
  return Object.assign({ statut, flash: f.champs, focus: g.champs ? Object.assign({}, g.champs, { famille }) : null, model: statut === 'ok' ? MODELE : null, revision: REVISION }, GARDES,
    { appels: { flash: { statut: f.statut, model: f.model, motif: f.motif }, focus: { statut: g.statut, famille, model: g.model, motif: g.motif } }, comptes });
}
