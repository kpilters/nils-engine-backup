// NILS — HYB-S1 B.1, B.3 : chargement des composants depuis la copie temporaire hors dépôt, contrôles d'identité, assemblage des deux lectures.
// Le décodeur de JEV n'est NI recopié NI réécrit : ses fonctions sont REÇUES en paramètre ({ REVISION, decoderFlash, decoderFocus }) ; aucune autre n'est appelée.
// Lecture de fichiers seulement ; aucune écriture, aucun réseau, aucune empreinte.
import fs from 'node:fs';
import path from 'node:path';

export const MODELE = 'jev-1.14.0';
export const REVISION = 'ff-v0-2026-11-26';
export const GARDES = { ecriture_autorisee: false, fait_officiel: false, contraignant: false, facultatif: true };
export const FICHIERS_CONTRATS = { flash: 'contrat_flash.json', intention: 'contrat_focus_intention.json', information: 'contrat_focus_information.json', conversation: 'contrat_focus_conversation.json' };
export const FICHIER_PARAMETRES = 'parametres_composition.json';
export const FICHIERS_ADMIS = ['qualif_flash_focus.mjs', 'oracle_qualification.mjs', 'test_ff.mjs', 'invariants.mjs', 'banc_e2_0.mjs', 'fixtures_lectures_e2_0.json', 'cas_mini_ff.json', 'resultats_246644.json',
  ...Object.values(FICHIERS_CONTRATS), FICHIER_PARAMETRES, 'requete.mjs', 'assemblage.mjs', 'table.mjs', 'p0.mjs', 'LISEZMOI'];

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

export function chargerComposants(chemin) {
  const dossier = verifierDossier(chemin);
  const entrees = fs.readdirSync(dossier, { withFileTypes: true });
  const ignores = entrees.filter(e => !e.isFile() || !FICHIERS_ADMIS.includes(e.name)).map(e => e.name).sort();
  const lire = (nom, code) => {
    const f = path.join(dossier, nom);
    try { if (!fs.lstatSync(f).isFile()) throw new Error('pas un fichier'); const o = JSON.parse(fs.readFileSync(f, 'utf8')); if (!estObjet(o)) throw new Error('non objet'); return o; }
    catch (e) { throw new Arret(code, nom + ' illisible'); }   // le message de l'analyseur n'est pas repris : il citerait le contenu
  };
  const contrats = Object.fromEntries(Object.entries(FICHIERS_CONTRATS).map(([k, nom]) => [k, lire(nom, 'contrat')]));
  const parametres = entrees.some(e => e.name === FICHIER_PARAMETRES) ? lire(FICHIER_PARAMETRES, 'parametres') : null;
  return { dossier, contrats, parametres, ignores };
}

// FORME SUPPOSÉE de la section « questions » d'un contrat (non constatée : les contrats ne sont pas lus par DEVOS avant l'exécution sur copie) :
//   objet { <champ>: définition } ou liste [ { champ | id | name, … } ] ; définition.type = 'choice' | 'noul' ;
//   valeurs d'un choix sous « options », « choices », « criteria », « values » ou « valeurs » : liste de textes (ou d'objets { value | id | name | valeur }) ou objet dont les clés sont les valeurs.
// Toute forme non reconnue : arrêt « contrat illisible », sans adaptation silencieuse.
export function enumerations(contrat) {
  const q = contrat && contrat.questions;
  const paires = Array.isArray(q) ? q.map(d => [d && (d.champ ?? d.id ?? d.name), d]) : estObjet(q) ? Object.entries(q) : [];
  if (!paires.length) throw new Arret('contrat', 'section « questions » non reconnue');
  const r = {};
  for (const [champ, d] of paires) {
    if (typeof champ !== 'string' || !estObjet(d) || (d.type !== 'choice' && d.type !== 'noul')) throw new Arret('contrat', 'définition de champ non reconnue');
    if (d.type === 'noul') { r[champ] = { type: 'noul', valeurs: null }; continue; }
    const v = d.options ?? d.choices ?? d.criteria ?? d.values ?? d.valeurs;
    const valeurs = Array.isArray(v) ? v.map(z => (typeof z === 'string' ? z : z && (z.value ?? z.id ?? z.name ?? z.valeur))) : estObjet(v) ? Object.keys(v) : [];
    if (!valeurs.length || valeurs.some(z => typeof z !== 'string')) throw new Arret('contrat', 'énumération non reconnue');
    r[champ] = { type: 'choice', valeurs };
  }
  return r;
}

// Avant tout cas : révision du décodeur, révision et modèle des quatre contrats. Retourne les énumérations par contrat.
export function verifierIdentite(decodeur, contrats) {
  if (!decodeur || decodeur.REVISION !== REVISION) throw new Arret('revision', 'décodeur');
  const r = {};
  for (const k of Object.keys(FICHIERS_CONTRATS)) {
    const c = contrats[k];
    if (!c || c.revision !== REVISION) throw new Arret('revision', 'contrat ' + k);
    if (c.modele !== MODELE) throw new Arret('modele', 'contrat ' + k);
    r[k] = enumerations(c);
  }
  return r;
}

function branche(appel, decoder, enums, comptes, nom) {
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
