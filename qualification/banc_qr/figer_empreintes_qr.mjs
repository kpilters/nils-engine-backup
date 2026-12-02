// NILS ENGINE - QUALYS - BANC-QR. figer_empreintes_qr@1 (mission QR-OUTILS) : ligne de reference des empreintes du comparatif QR.
// Usage : node figer_empreintes_qr.mjs --figer <fichier de sortie> [--depot <racine du depot>] [--sorties-campagnes C:\NILS\campagnes] [--mission ID]
//         node figer_empreintes_qr.mjs --verifier <fichier fige> [--depot <racine du depot>]
// --figer : calcule le SHA-256 de chaque fichier de la liste ci-dessous et ecrit la ligne figee. REFUSE si le fichier de sortie existe deja
//           (une ligne figee ne se reecrit pas : nouvelle version = nouveau fichier) ou si une sortie de campagne CAMP-QR-* contenant une
//           synthese existe deja sous --sorties-campagnes (le gel doit preceder la premiere passe). Un fichier "reserve" absent est consigne absent.
// --verifier : recalcule et compare ; code 0 si tout est identique, 2 sinon (liste des ecarts par groupe). A faire avant chaque lancement et
//              avant chaque notation (procedure QR-OUTILS sect. 3).
// Le fichier fige ne contient que des chemins relatifs et des empreintes : aucun message, aucun texte de cas.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const VERSION = 'figer_empreintes_qr@1';
export const FORMAT = 'qr-empreintes-comparatif@1';
const ICI = path.dirname(fileURLToPath(import.meta.url));
export const DEPOT_DEFAUT = path.resolve(ICI, '..', '..');

// groupe : outils (notation et comparaison), references (cas, intentions, base v0.4.1, grille de lecture), campagnes (publiques),
// reserve (empreintes seules ; fichiers hors Git), candidats (fichiers des trois conducteurs), chaine (appelant et lanceur de campagne).
export const LISTE = [
  ['outils', 'qualification/banc_qr/noter_qr.mjs'], ['outils', 'qualification/banc_qr/noter_qr_v3.mjs'], ['outils', 'qualification/banc_qr/comparer_qr.mjs'],
  ['outils', 'qualification/banc_qr/controle_cumul_qr.mjs'], ['outils', 'qualification/banc_qr/preparer_lecture_aveugle.mjs'], ['outils', 'qualification/banc_qr/figer_empreintes_qr.mjs'],
  ['outils', 'qualification/banc_qr/tests/test_noter_qr.mjs'], ['outils', 'qualification/banc_qr/tests/test_coherence_campagne.mjs'], ['outils', 'qualification/banc_qr/tests/test_outils_comparatif.mjs'],
  ['references', 'qualification/banc_qr/cas_qr_publics.json'], ['references', 'qualification/banc_qr/references/intentions_qr_publiques.json'],
  ['references', 'qualification/banc_qr/references/base_v041_dlg01.json'], ['references', 'qualification/evaluation/GRILLE_COMPARATIF_v1.md'],
  ['campagnes', 'preparation/K2/campagnes/CAMP-QR-01-V041.json'], ['campagnes', 'preparation/K2/campagnes/CAMP-QR-01.json'], ['campagnes', 'preparation/K2/campagnes/CAMP-QR-02.json'],
  ['reserve', 'qualification/banc_qr/reserve/cas_qr_reserve.json'], ['reserve', 'qualification/banc_qr/reserve/intentions_qr_reserve.json'],
  ['reserve', 'qualification/banc_qr/reserve/CAMP-QR-01R.json'], ['reserve', 'qualification/banc_qr/reserve/CAMP-QR-02R.json'],
  ['candidats', 'engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json'], ['candidats', 'engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json'],
  ['candidats', 'engine/conducteur/V04_2R/candidat/workflow_conducteur_v0_4_2r_cand.json'],
  ['chaine', 'preparation/K2/campagnes/workflow_appelant_campagne.json'], ['chaine', 'outils/campagne.ps1'], ['chaine', 'outils/campagne_commun.ps1']
];
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

export function calculer(depot) {
  const fichiers = [], absents = [];
  for (const [groupe, chemin] of LISTE) {
    const f = path.join(depot, ...chemin.split('/'));
    if (!fs.existsSync(f)) { absents.push({ groupe, chemin }); continue; }
    fichiers.push({ groupe, chemin, sha256: sha(f), octets: fs.statSync(f).size });
  }
  return { fichiers, absents };
}

export function sortiesQrExistantes(racine) {
  if (!racine || !fs.existsSync(racine)) return [];
  const out = [];
  for (const c of fs.readdirSync(racine, { withFileTypes: true })) {
    if (!c.isDirectory() || !/^CAMP-QR-/.test(c.name)) continue;
    for (const s of fs.readdirSync(path.join(racine, c.name), { withFileTypes: true })) if (s.isDirectory() && fs.existsSync(path.join(racine, c.name, s.name, 'synthese.json'))) out.push(c.name + '/' + s.name);
  }
  return out;
}

export function figer(o) {
  if (fs.existsSync(o.sortie)) return { code: 2, message: 'REFUS : ' + o.sortie + ' existe deja ; une ligne figee ne se reecrit pas (nouvelle version = nouveau fichier).' };
  const deja = sortiesQrExistantes(o.sortiesCampagnes);
  if (deja.length) return { code: 2, message: 'REFUS : des passes CAMP-QR-* existent deja (' + deja.join(', ') + ') : le gel doit preceder la premiere passe.' };
  const { fichiers, absents } = calculer(o.depot);
  const bloquants = absents.filter(a => a.groupe !== 'reserve');
  if (bloquants.length) return { code: 2, message: 'REFUS : fichiers absents : ' + bloquants.map(a => a.chemin).join(', ') };
  const doc = { format: FORMAT, outil: VERSION, mission: o.mission || 'QR-OUTILS', emetteur: 'QUALYS', date_utc: new Date().toISOString(),
    avant_premiere_passe: { racine_sorties: o.sortiesCampagnes || null, sorties_camp_qr_avec_synthese: deja.length, constat: o.sortiesCampagnes ? 'aucune sortie CAMP-QR-* avec synthese sous la racine au moment du gel' : 'racine des sorties non controlee' },
    note: 'empreintes SHA-256 des fichiers dont depend le comparatif v0.4.1 -> v0.4.2 -> v0.4.2-r ; toute difference avant une passe ou une notation arrete la procedure (QR-OUTILS) ; les fichiers reserve ne sont cites que par leur empreinte',
    fichiers, absents };
  fs.writeFileSync(o.sortie, JSON.stringify(doc, null, 1) + '\n', 'utf8');
  return { code: 0, message: 'fige : ' + fichiers.length + ' fichiers, ' + absents.length + ' absent(s) ; sha256 de la ligne : ' + sha(o.sortie) };
}

export function verifier(o) {
  const gel = JSON.parse(fs.readFileSync(o.fichier, 'utf8').replace(/^\uFEFF/, ''));
  if (gel.format !== FORMAT) return { code: 2, ecarts: [{ chemin: o.fichier, motif: 'format_inconnu' }] };
  const ecarts = [];
  for (const e of gel.fichiers || []) {
    const f = path.join(o.depot, ...e.chemin.split('/'));
    if (!fs.existsSync(f)) ecarts.push({ groupe: e.groupe, chemin: e.chemin, motif: 'absent' });
    else if (sha(f) !== e.sha256) ecarts.push({ groupe: e.groupe, chemin: e.chemin, motif: 'empreinte_differente' });
  }
  for (const a of gel.absents || []) if (fs.existsSync(path.join(o.depot, ...a.chemin.split('/')))) ecarts.push({ groupe: a.groupe, chemin: a.chemin, motif: 'apparu_depuis_le_gel' });
  return { code: ecarts.length ? 2 : 0, controles: (gel.fichiers || []).length, ecarts };
}

function principal(argv) {
  const a = argv.slice(2); const o = { depot: DEPOT_DEFAUT }; let mode = null;
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    if (k === '--figer') { mode = 'figer'; o.sortie = path.resolve(a[++i]); }
    else if (k === '--verifier') { mode = 'verifier'; o.fichier = path.resolve(a[++i]); }
    else if (k === '--depot') o.depot = path.resolve(a[++i]);
    else if (k === '--sorties-campagnes') o.sortiesCampagnes = a[++i];
    else if (k === '--mission') o.mission = a[++i];
    else { process.stderr.write('argument inconnu : ' + k + '\n'); return 2; }
  }
  if (mode === 'figer') { const r = figer(o); process.stdout.write(r.message + '\n'); return r.code; }
  if (mode === 'verifier') {
    if (!fs.existsSync(o.fichier)) { process.stderr.write('fichier fige absent\n'); return 2; }
    const r = verifier(o);
    process.stdout.write((r.code ? 'ECARTS : ' + r.ecarts.map(e => e.groupe + ' ' + e.chemin + ' ' + e.motif).join(' ; ') : 'IDENTIQUE : ' + r.controles + ' fichiers') + '\n');
    return r.code;
  }
  process.stderr.write('usage : node figer_empreintes_qr.mjs --figer <sortie> [--sorties-campagnes <racine>] | --verifier <fichier fige>\n');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.exitCode = principal(process.argv);
