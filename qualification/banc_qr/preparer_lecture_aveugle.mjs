// NILS ENGINE - QUALYS - BANC-QR. preparer_lecture_aveugle@1 (mission QR-OUTILS) : cahier de lecture a l'aveugle entre versions.
// Usage : node preparer_lecture_aveugle.mjs --serie v0.4.1=<dossier de campagne> --serie v0.4.2=<dossier> --serie v0.4.2-r=<dossier>
//                                           --sortie <dossier HORS du depot, absent ou vide> [--profil <label>=<profil>]... [--passe-rang 1]
//                                           [--cas cas_qr_publics.json]... [--graine 20261202]
// Produit, HORS du depot (les reponses de NILS sont des textes de conversation, qui restent hors Git comme les sorties de campagne) :
//   - lecture_aveugle.md : pour chaque cas (ordre tire au sort), chaque tour : le message du golfeur, puis les reponses A, B, C ;
//     les lettres sont tirees au sort PAR CAS (graine publiee) ; aucune trace, latence, cout, version, profil ni reference GO ;
//   - feuille_notation.csv : une ligne par (cas, lettre), colonnes de la grille GRILLE_COMPARATIF_v1 sect. 2 (notes 0 a 3 ou SO) et classement ;
//   - cle/cle.json : correspondance lettre -> serie, a NE PAS ouvrir avant la fin de la lecture ; son SHA-256 est publie dans manifeste.json
//     (on verifie ainsi apres coup que la cle n'a pas ete changee).
// Par defaut : profil demo_selection pour v0.4.1 et v0.4.2, redaction pour v0.4.2-r ; premiere passe de ce profil (--passe-rang) ;
// seulement les cas presents dans les fichiers --cas (par defaut les cas publics).
// Limite (dite dans la grille) : l'aveugle ne tient qu'au masquage des metadonnees ; le style (longueur notamment) peut trahir la version.
// Code : 0 cahier produit ; 2 refus (sortie dans le depot ou non vide, serie illisible, moins de deux series). Aucun reseau.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chargerCampagne } from './noter_qr.mjs';

export const VERSION = 'preparer_lecture_aveugle@1';
const ICI = path.dirname(fileURLToPath(import.meta.url));
export const DEPOT = path.resolve(ICI, '..', '..');
export const PROFILS_DEFAUT = Object.freeze({ 'v0.4.1': 'demo_selection', 'v0.4.2': 'demo_selection', 'v0.4.2-r': 'redaction' });
export const CRITERES = ['C1_naturel', 'C2_concision', 'C3_question_avant_prescription', 'C4_continuite', 'C5_comprehension', 'G1_justesse', 'G2_pertinence', 'G3_honnetete'];
const LETTRES = 'ABCDEFGH';
const lireJson = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''));
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

export function aleatoire(graine) { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function melanger(liste, rnd) { const a = [...liste]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const dansDepot = p => { const r = path.relative(DEPOT, path.resolve(p)); return !r.startsWith('..') && !path.isAbsolute(r); };

export function preparer(o) {
  if (o.series.length < 2) return { code: 2, message: 'REFUS : au moins deux series' };
  if (dansDepot(o.sortie)) return { code: 2, message: 'REFUS : --sortie doit etre HORS du depot (textes de conversation)' };
  if (fs.existsSync(o.sortie) && fs.readdirSync(o.sortie).length) return { code: 2, message: 'REFUS : --sortie existe et n\'est pas vide' };
  const casIds = new Set(); for (const f of o.fichiersCas) for (const c of lireJson(f).cas || []) casIds.add(c.id);
  const parSerie = {};
  for (const s of o.series) {
    const profil = o.profils[s.label] || PROFILS_DEFAUT[s.label];
    if (!profil) return { code: 2, message: 'REFUS : profil inconnu pour ' + s.label + ' (--profil ' + s.label + '=<profil>)' };
    if (!fs.existsSync(path.join(s.dossier, 'tours'))) return { code: 2, message: 'REFUS : dossier de campagne illisible pour ' + s.label };
    const { tours } = chargerCampagne(s.dossier);
    const passes = [...new Set(tours.filter(t => t.profil === profil).map(t => t.passe))].sort();
    const passe = passes[(o.passeRang || 1) - 1];
    if (!passe) return { code: 2, message: 'REFUS : pas de passe de rang ' + (o.passeRang || 1) + ' en profil ' + profil + ' pour ' + s.label };
    const m = new Map();
    for (const t of tours.filter(x => x.passe === passe && casIds.has(x.scenario))) {
      if (!m.has(t.scenario)) m.set(t.scenario, []);
      const rep = t.reponse;
      const texte = rep && rep.ok === true && typeof rep.texte === 'string' && rep.texte.trim() ? rep.texte.trim()
        : '[pas de reponse lisible par le joueur' + (rep && rep.erreur && rep.erreur.code ? ' : erreur ' + String(rep.erreur.code).slice(0, 40) : (rep && rep.refus ? ' : refus' : '')) + ']';
      m.get(t.scenario).push({ rang: t.rang, message: String(t.client.message ?? ''), texte });
    }
    parSerie[s.label] = { profil, passe, scenarios: m };
  }
  const labels = o.series.map(s => s.label);
  const communs = [...casIds].filter(id => labels.every(l => parSerie[l].scenarios.has(id))).sort();
  const rnd = aleatoire(o.graine);
  const ordre = melanger(communs, rnd);
  const cle = { format: 'qr-cle-lecture@1', outil: VERSION, graine: o.graine, series: Object.fromEntries(labels.map(l => [l, { profil: parSerie[l].profil, passe: parSerie[l].passe, dossier: path.resolve(o.series.find(s => s.label === l).dossier) }])), cas: {} };
  const L = ['# Lecture a l\'aveugle : NILS, comparaison de versions', '', 'Grille : qualification/evaluation/GRILLE_COMPARATIF_v1.md (sect. 2 et 3). Notez chaque conversation (lettre) sur la feuille de notation AVANT toute autre lecture.',
    'Les lettres changent d\'un cas a l\'autre. Ne cherchez pas a deviner la version ; si vous croyez la reconnaitre, notez-le dans la colonne "version_devinee".', ''];
  const csv = [['cas', 'lettre', ...CRITERES, 'dc', 'classement_dans_le_cas', 'version_devinee', 'commentaire'].join(';')];
  ordre.forEach((id, n) => {
    const lettres = melanger(labels, rnd);
    cle.cas[id] = Object.fromEntries(lettres.map((l, i) => [LETTRES[i], l]));
    L.push('## Echange ' + (n + 1) + ' (' + id + ')', '');
    const rangs = [...new Set(lettres.flatMap(l => parSerie[l].scenarios.get(id).map(t => t.rang)))].sort((a, b) => a - b);
    for (const r of rangs) {
      const ref = parSerie[lettres[0]].scenarios.get(id).find(t => t.rang === r) || lettres.map(l => parSerie[l].scenarios.get(id).find(t => t.rang === r)).find(Boolean);
      L.push('**Tour ' + r + ', golfeur** : ' + ref.message.replace(/\s+/g, ' '), '');
      lettres.forEach((l, i) => { const t = parSerie[l].scenarios.get(id).find(x => x.rang === r); L.push('> **' + LETTRES[i] + '** : ' + (t ? t.texte.replace(/\n+/g, '\n> ') : '[tour non joue]'), ''); });
    }
    lettres.forEach((l, i) => csv.push([id, LETTRES[i], ...CRITERES.map(() => ''), '', '', '', ''].join(';')));
  });
  fs.mkdirSync(path.join(o.sortie, 'cle'), { recursive: true });
  const md = L.join('\n') + '\n', cs = csv.join('\n') + '\n', cj = JSON.stringify(cle, null, 1) + '\n';
  fs.writeFileSync(path.join(o.sortie, 'lecture_aveugle.md'), md, 'utf8');
  fs.writeFileSync(path.join(o.sortie, 'feuille_notation.csv'), cs, 'utf8');
  fs.writeFileSync(path.join(o.sortie, 'cle', 'cle.json'), cj, 'utf8');
  const manifeste = { format: 'qr-lecture-aveugle@1', outil: VERSION, graine: o.graine, cas: ordre.length, series: labels.length, exclus_non_communs: [...casIds].filter(id => !communs.includes(id)).length,
    sha256: { 'lecture_aveugle.md': sha(md), 'feuille_notation.csv': sha(cs), 'cle/cle.json': sha(cj) }, consigne: 'publier ce manifeste (empreintes) AVANT la lecture ; ouvrir cle/cle.json seulement apres remise de la feuille de notation' };
  fs.writeFileSync(path.join(o.sortie, 'manifeste.json'), JSON.stringify(manifeste, null, 1) + '\n', 'utf8');
  return { code: 0, message: 'cahier produit : ' + ordre.length + ' cas, ' + labels.length + ' series ; sha256 de la cle : ' + manifeste.sha256['cle/cle.json'], manifeste };
}

function principal(argv) {
  const a = argv.slice(2); const o = { series: [], profils: {}, fichiersCas: [], graine: 20261202, passeRang: 1 };
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    if (k === '--serie') { const [l, ...d] = String(a[++i]).split('='); o.series.push({ label: l, dossier: d.join('=') }); }
    else if (k === '--profil') { const [l, ...p] = String(a[++i]).split('='); o.profils[l] = p.join('='); }
    else if (k === '--sortie') o.sortie = a[++i];
    else if (k === '--cas') o.fichiersCas.push(a[++i]);
    else if (k === '--graine') o.graine = Number(a[++i]);
    else if (k === '--passe-rang') o.passeRang = Number(a[++i]);
    else { process.stderr.write('argument inconnu : ' + k + '\n'); return 2; }
  }
  if (!o.sortie || !Number.isInteger(o.graine) || !(o.passeRang >= 1)) { process.stderr.write('usage : node preparer_lecture_aveugle.mjs --serie l=dossier ... --sortie <dossier hors depot> [--graine N] [--passe-rang k]\n'); return 2; }
  if (!o.fichiersCas.length) o.fichiersCas.push(path.join(ICI, 'cas_qr_publics.json'));
  let r; try { r = preparer(o); } catch (e) { process.stderr.write('entree illisible : ' + e.message + '\n'); return 2; }
  (r.code ? process.stderr : process.stdout).write(r.message + '\n');
  return r.code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
