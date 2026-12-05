'use strict';
// GR-PROC : les sept comparaisons de la fenetre du banc (SEC-GR-S4 par. 10), lancees par Kris.
// ETAT : ECRIT, NON EXECUTE, NON EPROUVE. A relire par SECURITY avant la fenetre.
// Aucun reseau, aucun sous-processus. Lit des fichiers locaux ; ecrit UN fichier de resultat neuf (res_<n>.json).
// N'affiche et n'ecrit jamais une valeur lue dans l'appelant (donc jamais le chemin du webhook) : noms, comptes, oui/non.
// Aucun message d'erreur de Node n'est affiche : une erreur d'analyse JSON pourrait recopier le contenu du fichier.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DOSSIER = 'C:\\NILS\\apports\\BANC-FEN\\E02';
const DEPOT = path.resolve(__dirname, '..', '..', '..');
const CMP = 'C:\\Users\\KT Server\\AppData\\Local\\Temp\\claude\\688d0b708a67b88f\\0d97b2bc-78c4-4468-b4d5-4541b251941b\\scratchpad\\bancheph\\cmp_wf.js';
const CMP_SHA = '80CBC736EA163C93B7E5F0222D5AA31432A91BA516F47A5D028B1A1B02581DC1';
const R = { f: path.join(DEPOT, 'engine\\conducteur\\V04_2R_RC\\candidat\\emplacement_7DOJzipKe6FNqAPJ_modifier.json'), sha: '477A9FAE98A051829DE886B3885F5AEB8A5380A80917A277D75B9C7877921D8D' };
const B = { f: path.join(DEPOT, 'preparation\\GRAPHRAG\\D3\\candidat_banc_emplacement_modifier.json'), sha: 'C57441B6229279D074BC23DC75A0249064F65095BA87EBE8E3E50F838B9C1B98' };

const EMPLACEMENT = '7DOJzipKe6FNqAPJ';
const CIBLE_REPOS = 'tldnCqO3wxXzB1Nx';
const CAMPAGNE = 'CAMP-GRA-BANC-E01';
const NOEUD_P = 'Paramètres (à renseigner par Kris)';
const CLES_FENETRE = ['conducteur_id', 'campagnes_ouvertes', 'ouvert_jusqu_au', 'campagne_enveloppe'];

const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex').toUpperCase();
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : (v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v));
const egal = (a, b) => canon(a) === canon(b);
const dans = nom => path.join(DOSSIER, nom);

// ---- emplacement : cmp_wf.js inchange (empreinte verifiee), charge dans ce processus
function compare(luF, ref) {
  if (sha(CMP) !== CMP_SHA || sha(ref.f) !== ref.sha) throw new Error('empreinte');
  const argv = process.argv, log = console.log;
  let texte = '';
  process.argv = [argv[0], CMP, luF, ref.f];
  console.log = s => { texte += s; };
  try { require(CMP); } finally { process.argv = argv; console.log = log; }
  return JSON.parse(texte);
}

function emplacement(n, ref, actif) {
  const luF = dans('lu_' + n + '.json');
  const c = compare(luF, ref);
  const controles = {
    etat_actif_attendu: c.active === actif,
    memes_noms_de_noeuds: c.noms_manquants.length === 0 && c.noms_en_trop.length === 0,
    aucun_noeud_different: c.noeuds_differents === 0 && c.noeuds_lus === c.noeuds_reference,
    connexions_egales: c.connexions_egales === true,
    reglages_egaux: c.reglages_egaux === true
  };
  if (n === '10.1-6') controles.version_attendue = c.versionId === 'f77671b6-8068-4d83-965d-992644bb2a3f';
  if (n === '10.1-6' || n === '10.5-3') controles.cinquante_trois_noeuds = c.noeuds_lus === 53;
  if (n === '10.2-1' || n === '10.2-2') controles.neuf_reglages = c.reglages_lus === 9 && c.reglages_reference === 9;
  if (n === '10.2-2') {
    controles.version_active_egale_version_relue = !!c.versionId && c.activeVersionId === c.versionId;
    controles.contenu_actif_egal = c.version_active === null || (c.version_active.egale_au_brouillon === true && c.version_active.versionId === c.versionId);
  }
  const a_juger = c.valeurs_expurgees_non_comparees > 0 || c.avertissement_hors_json > 0;
  return { controles, a_juger, entrees: [luF], comparaison: c };
}

// ---- appelant : aucune valeur lue n'est restituee
function charge(f) {
  const t = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  return { j: JSON.parse(t.slice(a, b + 1)), hors: (t.slice(0, a) + t.slice(b + 1)).trim().length };
}

function parametres(wf) {
  const noeud = wf.nodes.find(x => x.name === NOEUD_P);
  const lignes = noeud.parameters.jsCode.split(/\r?\n/);
  const cles = {};
  lignes.forEach((l, i) => {
    const m = /^\s*([a-z_]+): (.*?),?\s*$/.exec(l);
    if (!m) return;
    if (cles[m[1]]) throw new Error('cle en double');
    cles[m[1]] = { i, v: m[2].replace(/"/g, "'").replace(/\s/g, '') };
  });
  return { lignes, cles, code: noeud.parameters.jsCode };
}

function table(v) {
  if (!/^\{('[A-Z0-9-]+':'ENV-[A-Z]+',?)*\}$/.test(v)) throw new Error('table illisible');
  const t = {};
  for (const m of v.matchAll(/'([A-Z0-9-]+)':'(ENV-[A-Z]+)'/g)) { if (t[m[1]]) throw new Error('campagne en double'); t[m[1]] = m[2]; }
  return t;
}

function auRepos(p) {
  return {
    cible_au_repos: p.cles.conducteur_id.v === "'" + CIBLE_REPOS + "'",
    aucune_campagne_ouverte: p.cles.campagnes_ouvertes.v === '[]',
    echeance_nulle: p.cles.ouvert_jusqu_au.v === 'null',
    campagne_banc_absente_de_la_table: !(CAMPAGNE in table(p.cles.campagne_enveloppe.v))
  };
}

// Noms des noeuds differents (jamais les valeurs). sansCode : le code de "Parametres" est juge a part.
function ecartsNoeuds(a, b, sansCode) {
  const vue = wf => new Map(wf.nodes.map(x => {
    const y = JSON.parse(JSON.stringify(x));
    if (sansCode && y.name === NOEUD_P) delete y.parameters.jsCode;
    return [y.name, y];
  }));
  const A = vue(a), Z = vue(b);
  return [...new Set([...A.keys(), ...Z.keys()])].filter(k => !A.has(k) || !Z.has(k) || !egal(A.get(k), Z.get(k)));
}

const chemins = wf => wf.nodes.filter(x => x.type === 'n8n-nodes-base.webhook').map(x => String(x.parameters.path));
const expurge = wf => JSON.stringify([wf.nodes, wf.connections, wf.settings]).includes('[expurg');

function appelant(n) {
  const trouveF = dans('lu_10.1-7.json');
  const luF = dans('lu_' + n + '.json');
  const L = charge(luF), l = L.j, p = parametres(l);
  const controles = {
    inactif: l.active === false,
    rien_hors_json: L.hors === 0,
    rien_d_expurge: !expurge(l),
    un_seul_webhook: chemins(l).length === 1 && chemins(l)[0].length > 0
  };
  const infos = {};
  const entrees = [luF];
  if (n === '10.1-7') {
    controles.version_attendue = l.versionId === 'de18435f-6735-4ba9-af78-b87b47f966b4';
    Object.assign(controles, auRepos(p));
  } else {
    const t = charge(trouveF).j, pt = parametres(t);
    entrees.push(trouveF);
    controles.nom_egal = l.name === t.name;
    controles.connexions_egales = egal(l.connections, t.connections);
    controles.reglages_egaux = egal(l.settings, t.settings);
    controles.chemin_webhook_inchange = egal(chemins(l), chemins(t));
    const sansCode = n === '10.2-3';
    infos.noeuds_differents = ecartsNoeuds(l, t, sansCode);
    controles.aucun_noeud_different = infos.noeuds_differents.length === 0;
    if (n === '10.5-2') {
      Object.assign(controles, auRepos(p));
    } else {
      const fenF = dans('fenetre_appelant.json');
      const pf = parametres(charge(fenF).j);
      entrees.push(fenF);
      controles.code_lu_egal_au_fichier_de_fenetre = p.code === pf.code;
      const permises = new Set(CLES_FENETRE.map(k => pt.cles[k].i));
      controles.seules_les_lignes_de_fenetre_changent = p.lignes.length === pt.lignes.length && p.lignes.every((x, i) => permises.has(i) || x === pt.lignes[i]) && CLES_FENETRE.every(k => p.cles[k].i === pt.cles[k].i);
      controles.cible_emplacement = p.cles.conducteur_id.v === "'" + EMPLACEMENT + "'";
      controles.seule_campagne_du_banc = p.cles.campagnes_ouvertes.v === "['" + CAMPAGNE + "']";
      const attendu = Object.assign(table(pt.cles.campagne_enveloppe.v), { [CAMPAGNE]: 'ENV-QUALYS' });
      controles.table_egale_plus_la_seule_entree_du_banc = !(CAMPAGNE in table(pt.cles.campagne_enveloppe.v)) && egal(table(p.cles.campagne_enveloppe.v), attendu);
      const e = /^'(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))'$/.exec(p.cles.ouvert_jusqu_au.v);
      const reste = e ? (Date.parse(e[1]) - Date.now()) / 60000 : NaN;
      controles.echeance_future_de_30_minutes_au_plus = reste > 0 && reste <= 30;
      if (e) { infos.echeance = e[1]; infos.minutes_restantes = Math.floor(reste); }
    }
  }
  return { controles, a_juger: false, entrees, infos };
}

const LISTE = {
  '10.1-6': () => emplacement('10.1-6', R, false),
  '10.1-7': () => appelant('10.1-7'),
  '10.2-1': () => emplacement('10.2-1', B, false),
  '10.2-2': () => emplacement('10.2-2', B, true),
  '10.2-3': () => appelant('10.2-3'),
  '10.5-2': () => appelant('10.5-2'),
  '10.5-3': () => emplacement('10.5-3', R, false)
};

function principal() {
  const n = process.argv[2];
  if (!Object.prototype.hasOwnProperty.call(LISTE, n)) { console.log('Numero inconnu. Admis : ' + Object.keys(LISTE).join(' ')); return 1; }
  const sortie = dans('res_' + n + '.json');
  if (fs.existsSync(sortie)) { console.log('ARRET ' + n + ' : un resultat existe deja. Aucun second lancement.'); return 1; }
  let res;
  try {
    const r = LISTE[n]();
    const faux = Object.keys(r.controles).filter(k => r.controles[k] !== true);
    const verdict = faux.length ? 'NON CONFORME' : (r.a_juger ? 'A JUGER' : 'CONFORME');
    res = { intervention: n, verdict, controles_en_echec: faux, controles: r.controles, informations: r.infos, comparaison: r.comparaison, fichiers_lus: r.entrees.map(f => ({ nom: path.basename(f), sha256: sha(f), modifie: fs.statSync(f).mtime.toISOString() })) };
  } catch (x) {
    res = { intervention: n, verdict: 'ERREUR', detail: 'fichier absent, empreinte differente ou contenu illisible (detail volontairement tu)' };
  }
  res.date = new Date().toISOString();
  res.script_sha256 = sha(__filename);
  const texte = JSON.stringify(res, null, 1);
  console.log(texte);
  try { fs.writeFileSync(sortie, texte, { flag: 'wx' }); } catch (x) { console.log('ATTENTION : fichier de resultat non ecrit.'); return 1; }
  console.log('VERDICT ' + n + ' : ' + res.verdict);
  return res.verdict === 'CONFORME' ? 0 : 2;
}

try { process.exitCode = principal(); } catch (x) { console.log('ERREUR : arret sans detail.'); process.exitCode = 1; }
