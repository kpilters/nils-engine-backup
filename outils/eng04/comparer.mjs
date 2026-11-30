// NILS ENGINE - ENG-04b - Comparaison des releves de structure recette / production.
// Contrat : preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md, sections 4.1 a 4.5.
// Hors ligne, deterministe, sans dependance. Node de reference : v22.
// Entrees : quatre CSV au format ENG04-SQL-v1. Seule ecriture : le dossier de sortie designe.
// Aucune valeur de la section 00 n'est reproduite. Aucune valeur n'est reproduite en cas de K-6.
//
// Usage :
//   node comparer.mjs --eos-recette F --eos-production F --fanzone-recette F --fanzone-production F
//                     --sortie DOSSIER --date AAAAMMJJ
// Codes de sortie : 0 comparaison faite ; 2 echec K-1 a K-5 ; 3 K-6 (arret, signaler a ZEUS) ;
//                   64 erreur d'usage.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

export const VERSION_SCRIPT = 'eng04-comparer-v1';
export const FORMAT = 'ENG04-SQL-v1';
export const ENTETE = 'section,cle,valeur,n_lignes_total';
export const SECTION_00 = '00_contexte';
export const SECTION_17 = '17_objets_alpha';
export const LISTE_CONNUS_VERSION = 'ECARTS-CONNUS-v1';

// ---------------------------------------------------------------------------------------
// CSV (RFC 4180 : guillemets doubles, retours a la ligne dans les champs, CRLF ou LF)
// ---------------------------------------------------------------------------------------
export function parseCsv(texte) {
  const records = [];
  let champ = '';
  let record = [];
  let enGuillemets = false;
  let champGuillemete = false;
  let recordGuillemete = false;
  let i = 0;
  const n = texte.length;
  const finChamp = () => { record.push(champ); champ = ''; champGuillemete = false; };
  const finRecord = () => {
    finChamp();
    const vide = record.length === 1 && record[0] === '' && !recordGuillemete;
    if (!vide) records.push(record);
    record = [];
    recordGuillemete = false;
  };
  while (i < n) {
    const c = texte[i];
    if (enGuillemets) {
      if (c === '"') {
        if (texte[i + 1] === '"') { champ += '"'; i += 2; continue; }
        enGuillemets = false; i += 1; continue;
      }
      champ += c; i += 1; continue;
    }
    if (c === '"' && champ === '' && !champGuillemete) { enGuillemets = true; champGuillemete = true; recordGuillemete = true; i += 1; continue; }
    if (c === ',') { finChamp(); i += 1; continue; }
    if (c === '\r') { finRecord(); i += (texte[i + 1] === '\n') ? 2 : 1; continue; }
    if (c === '\n') { finRecord(); i += 1; continue; }
    champ += c; i += 1;
  }
  if (enGuillemets) throw new Error('guillemet non ferme en fin de fichier');
  if (champ !== '' || record.length > 0) finRecord();
  return records;
}

export function echapperCsv(v) {
  const s = String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// ---------------------------------------------------------------------------------------
// Controles K-1 a K-6
// ---------------------------------------------------------------------------------------
const RE_MD5 = /_md5=[0-9a-fA-F]*/g;
const RE_UUID = /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/;
const RE_ADRESSE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/;
const RE_16_CHIFFRES = /[0-9]{16,}/;

function ok(detail = '') { return { ok: true, detail }; }
function ko(detail) { return { ok: false, detail }; }
const NON_EVALUE = { ok: false, detail: 'non evalue (K-1 en echec)', non_evalue: true };

/**
 * Lit et controle un releve. role : 'recette' ou 'production'.
 * Ne renvoie jamais de valeur de donnee dans les messages de controle.
 */
export function lireReleve(chemin, role) {
  const brut = fs.readFileSync(chemin);
  const sha256 = crypto.createHash('sha256').update(brut).digest('hex');
  const k = { K1: NON_EVALUE, K2: NON_EVALUE, K3: NON_EVALUE, K4: NON_EVALUE, K5: NON_EVALUE, K6: NON_EVALUE };
  const sortie = { chemin, role, sha256, octets: brut.length, k, lignes: new Map(), nbLignes: 0, k6: [] };

  let texte;
  try {
    texte = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(brut);
  } catch {
    k.K1 = ko('contenu non UTF-8');
    return sortie;
  }
  if (texte.charCodeAt(0) === 0xfeff) texte = texte.slice(1);

  let records;
  try { records = parseCsv(texte); } catch (e) { k.K1 = ko(e.message); return sortie; }

  // K-1 : en-tete exact ; les lignes non CSV (un seul champ) avant l'en-tete sont ignorees.
  let idxEntete = -1;
  for (let i = 0; i < records.length; i += 1) {
    if (records[i].join(',') === ENTETE && records[i].length === 4) { idxEntete = i; break; }
    if (records[i].length > 1) { k.K1 = ko(`en-tete attendu absent (enregistrement ${i + 1} non conforme)`); return sortie; }
  }
  if (idxEntete < 0) { k.K1 = ko('en-tete attendu absent'); return sortie; }
  const donnees = records.slice(idxEntete + 1);
  for (let i = 0; i < donnees.length; i += 1) {
    if (donnees[i].length !== 4) {
      k.K1 = ko(`ligne de donnees ${i + 1} : ${donnees[i].length} champ(s) au lieu de 4`);
      return sortie;
    }
  }
  k.K1 = ok(`${donnees.length} ligne(s) de donnees`);
  sortie.nbLignes = donnees.length;

  // K-3 : n_lignes_total uniforme et egal au nombre de lignes.
  const totaux = new Set(donnees.map((r) => r[3]));
  if (donnees.length === 0) k.K3 = ko('aucune ligne de donnees');
  else if (totaux.size !== 1) k.K3 = ko('n_lignes_total non uniforme');
  else {
    const t = [...totaux][0];
    if (!/^[0-9]+$/.test(t)) k.K3 = ko('n_lignes_total non numerique');
    else if (Number(t) !== donnees.length) k.K3 = ko(`export tronque ou excedentaire : ${donnees.length} ligne(s) pour ${t} annoncee(s)`);
    else k.K3 = ok(`${donnees.length} = n_lignes_total`);
  }

  // K-5 : unicite (section, cle).
  const vus = new Map();
  let doublons = 0;
  for (const [section, cle, valeur] of donnees) {
    const id = `${section}\u0000${cle}`;
    if (vus.has(id)) doublons += 1; else vus.set(id, valeur);
  }
  k.K5 = doublons === 0 ? ok('unique') : ko(`${doublons} cle(s) en double`);
  sortie.lignes = vus;

  // K-2 et K-4 : lues dans la section 00.
  const ctx = (nom) => vus.get(`${SECTION_00}\u0000${nom}`);
  const fmt = ctx('format_extraction');
  k.K2 = fmt === FORMAT ? ok(FORMAT) : ko(fmt === undefined ? 'format_extraction absent' : 'format_extraction different de ' + FORMAT);
  const marq = ctx('marqueur_recette_present');
  const attendu = role === 'recette' ? 'true' : 'false';
  if (marq === undefined) k.K4 = ko('marqueur_recette_present absent');
  else if (marq === attendu) k.K4 = ok(`marqueur coherent avec le role ${role}`);
  else k.K4 = ko(`marqueur incoherent avec le role ${role} (fichier mal nomme ou mauvais projet)`);

  // K-6 : hors section 00, apres retrait des attributs *_md5. Aucune valeur n'est conservee.
  const compte = { uuid: 0, adresse: 0, chiffres16: 0 };
  const lieux = [];
  donnees.forEach(([section, cle, valeur], i) => {
    if (section === SECTION_00) return;
    const t = `${cle}\u0000${valeur}`.replace(RE_MD5, '_md5=');
    const nat = [];
    if (RE_UUID.test(t)) { compte.uuid += 1; nat.push('uuid'); }
    if (RE_ADRESSE.test(t)) { compte.adresse += 1; nat.push('adresse'); }
    if (RE_16_CHIFFRES.test(t)) { compte.chiffres16 += 1; nat.push('16_chiffres'); }
    if (nat.length) lieux.push({ ligne: i + 1, section, nature: nat.join('+') });
  });
  sortie.k6 = lieux;
  k.K6 = lieux.length === 0
    ? ok('aucun motif')
    : ko(`${lieux.length} ligne(s) concernee(s) (uuid=${compte.uuid}, adresse=${compte.adresse}, 16_chiffres=${compte.chiffres16}) ; valeurs non reproduites`);
  return sortie;
}

export function releveValide(r) { return Object.values(r.k).every((x) => x.ok); }

// ---------------------------------------------------------------------------------------
// Pertinence et ecarts connus (liste fermee, versionnee)
// ---------------------------------------------------------------------------------------
// Objets nommes de l'inventaire I-01 a I-10 (tables, vues, fonctions), repris de la section
// "attendus" du fichier SQL ENG04-SQL-v1 ; les RPC proto_* (I-09) sont couverts par prefixe.
export const NOMS_INVENTAIRE = Object.freeze([
  'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs',
  'public.carnet_joueur', 'public.nils_orch_etat', 'public.nils_orch_tours',
  'public.mnemo_v_tours', 'public.nils_environnement_recette', 'public.conseil_fiches',
  'nils_m.v_joueur_anonymat',
  'public._nils_fiche_active_compte', 'public.carnet_lire_pour_tour', 'public.nils_analyse_carte',
  'analytics.analyse_carte_niveau1', 'public.recette_fiches_lire', 'public.nils_lecture_contexte',
]);
export const PREFIXES_INVENTAIRE = Object.freeze(['public.proto_']);
// Sections qui portent sur un objet (relation, colonne, contrainte, index, declencheur, fonction,
// droits de relation, de colonne et de fonction, politique).
const SECTIONS_OBJET = new Set(['02', '03', '04', '05', '06', '07', '08', '09', '10', '11']);

function numSection(section) { return section.slice(0, 2); }

function vise(cle, nom) {
  if (cle === nom) return true;
  if (!cle.startsWith(nom)) return false;
  const c = cle[nom.length];
  return c === '.' || c === '|' || c === '(';
}

export function pertinence(section, cle) {
  if (section === SECTION_17) return 'pertinente_alpha';
  if (!SECTIONS_OBJET.has(numSection(section))) return 'hors_alpha';
  if (NOMS_INVENTAIRE.some((n) => vise(cle, n))) return 'pertinente_alpha';
  if (PREFIXES_INVENTAIRE.some((p) => cle.startsWith(p))) return 'pertinente_alpha';
  return 'hors_alpha';
}

const RE_ROLES_E1 = /(^|[|>.])(nils_conducteur_lecture|nils_lecture_appel|nils_lecture_proprietaire)([|>]|$)/;
const RE_ANON_AUTH = /\|(anon|authenticated)\|/;

// Chaque entree : reference, projets concernes, effets (recette_seule, production_seule,
// different), test (section, cle, attributs) -> booleen. Les entrees sont tirees de la section 3
// du contrat ; une entree qui ne correspond a aucun ecart releve n'a aucun effet.
export const ECARTS_CONNUS = Object.freeze([
  { ref: 'EC-02', projets: ['FANZONE'], effets: ['production_seule'],
    test: (s, c) => /^pro(\.|\||$)/.test(c) || (numSection(s) === '15' && /\|pro\|/.test(c)) },
  { ref: 'EC-04', projets: ['FANZONE'], effets: ['recette_seule', 'production_seule', 'different'],
    test: (s, c) => ['08', '09', '10', '14', '15'].includes(numSection(s)) && RE_ANON_AUTH.test(c) },
  { ref: 'EC-05', projets: ['EOS', 'FANZONE'], effets: ['recette_seule'],
    test: (s, c) => (s === SECTION_17 ? c === 'relation:public.nils_environnement_recette'
      : SECTIONS_OBJET.has(numSection(s)) && vise(c, 'public.nils_environnement_recette')) },
  { ref: 'EC-06', projets: ['EOS'], effets: ['recette_seule'],
    test: (s, c) => {
      if (s === SECTION_17) return c.startsWith('fonction:public.carnet_lire_pour_tour(') || RE_ROLES_E1.test(c);
      const n = numSection(s);
      if (n === '07' || n === '10') return vise(c, 'public.carnet_lire_pour_tour');
      if (n === '11') return /_lecture_conducteur$/.test(c);
      if (['08', '09', '12', '13', '14', '15'].includes(n)) return RE_ROLES_E1.test(c);
      return false;
    } },
  { ref: 'EC-07', projets: ['EOS', 'FANZONE'], effets: ['different'],
    test: (s, c, attrs) => s === '03_colonnes' && c === 'public.nils_orch_tours.statut'
      && attrs.length > 0 && attrs.every((a) => a === 'defaut_md5' || a === 'non_null') },
  { ref: 'EC-10', projets: ['EOS', 'FANZONE'], effets: ['production_seule'],
    test: (s, c) => (s === SECTION_17 ? c === 'relation:public.conseil_fiches'
      : SECTIONS_OBJET.has(numSection(s)) && vise(c, 'public.conseil_fiches')) },
  { ref: 'EC-10', projets: ['EOS', 'FANZONE'], effets: ['recette_seule'],
    test: (s, c) => (s === SECTION_17 ? c === 'nom_fonction:public.recette_fiches_lire'
      : SECTIONS_OBJET.has(numSection(s)) && vise(c, 'public.recette_fiches_lire')) },
  { ref: 'EC-12', projets: ['EOS', 'FANZONE'], effets: ['production_seule'],
    test: (s, c) => s === '16_extensions' && c === 'pg_cron' },
]);

export function referenceConnue(projet, section, cle, effet, attrs) {
  const refs = [];
  for (const e of ECARTS_CONNUS) {
    if (!e.projets.includes(projet)) continue;
    if (!e.effets.includes(effet)) continue;
    if (e.test(section, cle, attrs) && !refs.includes(e.ref)) refs.push(e.ref);
  }
  return refs.sort().join('+');
}

// ---------------------------------------------------------------------------------------
// Comparaison
// ---------------------------------------------------------------------------------------
export function comparerOctets(a, b) { return Buffer.compare(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8')); }

/** Decoupe 'nom=valeur;nom=valeur' ; un segment sans '=' prolonge le precedent. */
export function attributs(valeur) {
  const m = new Map();
  let dernier = null;
  for (const seg of valeur.split(';')) {
    const i = seg.indexOf('=');
    if (i < 0) {
      if (dernier === null) { dernier = 'valeur'; m.set(dernier, seg); } else m.set(dernier, `${m.get(dernier)};${seg}`);
    } else { dernier = seg.slice(0, i); m.set(dernier, seg.slice(i + 1)); }
  }
  return m;
}

export function attributsDifferents(vr, vp) {
  const a = attributs(vr);
  const b = attributs(vp);
  const noms = [...new Set([...a.keys(), ...b.keys()])];
  const diff = noms.filter((nom) => !a.has(nom) || !b.has(nom) || a.get(nom) !== b.get(nom));
  return diff.sort(comparerOctets);
}

function effet17(resultat, vr, vp) {
  if (resultat !== 'different') return resultat;
  if (vr === 'true' && vp !== 'true') return 'recette_seule';
  if (vp === 'true' && vr !== 'true') return 'production_seule';
  return resultat;
}

export function comparer(projet, recette, production) {
  const ids = new Set([...recette.lignes.keys(), ...production.lignes.keys()]);
  const lignes = [];
  let versionServeur = 'indeterminee';
  for (const id of ids) {
    const [section, cle] = id.split('\u0000');
    const vr = recette.lignes.get(id);
    const vp = production.lignes.get(id);
    if (section === SECTION_00) {
      if (cle === 'version_serveur') versionServeur = (vr !== undefined && vp !== undefined) ? (vr === vp ? 'identique' : 'different') : 'incomplete';
      continue;
    }
    let resultat;
    let attrs = [];
    if (vr === undefined) resultat = 'production_seule';
    else if (vp === undefined) resultat = 'recette_seule';
    else if (vr === vp) resultat = 'identique';
    else { resultat = 'different'; attrs = attributsDifferents(vr, vp); }
    const pert = pertinence(section, cle);
    let ref = '';
    if (resultat !== 'identique') {
      const effet = section === SECTION_17 ? effet17(resultat, vr, vp) : resultat;
      ref = referenceConnue(projet, section, cle, effet, attrs);
      if (ref === '' && pert === 'pertinente_alpha') ref = 'nouveau';
    }
    lignes.push({
      section, cle, resultat,
      attributs_differents: attrs.length ? attrs.join(';') : (resultat === 'different' ? '(forme)' : ''),
      pertinence: pert, reference_connue: ref,
    });
  }
  lignes.sort((x, y) => comparerOctets(x.section, y.section) || comparerOctets(x.cle, y.cle));
  return { projet, lignes, versionServeur };
}

export function classe(l) {
  if (l.resultat === 'identique') return 'identique';
  if (l.pertinence === 'hors_alpha') return 'hors_alpha';
  return l.reference_connue === 'nouveau' ? 'pertinente_nouveau' : 'pertinente_connu';
}

export function csvEcarts(cmp) {
  const out = ['section,cle,resultat,attributs_differents,pertinence,reference_connue'];
  for (const l of cmp.lignes) {
    out.push([l.section, l.cle, l.resultat, l.attributs_differents, l.pertinence, l.reference_connue].map(echapperCsv).join(','));
  }
  return out.join('\n') + '\n';
}

// ---------------------------------------------------------------------------------------
// Criteres C-2 a C-4 (section 17)
// ---------------------------------------------------------------------------------------
export const CRITERES = Object.freeze({
  'C-2': { projet: 'EOS', cles: [
    'relation:supervision.comptes_test', 'colonne:supervision.comptes_test.user_id',
    'relation:public.kg_reglage', 'colonne:public.kg_reglage.id', 'colonne:public.kg_reglage.conducteur_comptes',
    'relation:supervision.ia_tarifs', 'colonne:supervision.ia_tarifs.motif', 'colonne:supervision.ia_tarifs.entree',
    'colonne:supervision.ia_tarifs.sortie', 'colonne:supervision.ia_tarifs.cache_lecture',
    'colonne:supervision.ia_tarifs.cache_ecriture', 'colonne:supervision.ia_tarifs.depuis'] },
  'C-3': { projet: 'FANZONE', cles: ['fonction:public._nils_fiche_active_compte(uuid)'] },
  'C-4': { projet: 'EOS', cles: [
    'fonction:public.carnet_lire_pour_tour(text, bigint, uuid)',
    'role:-.nils_conducteur_lecture', 'role:-.nils_lecture_appel', 'role:-.nils_lecture_proprietaire'] },
});

export function evaluerCritere(id, releveRecette) {
  const def = CRITERES[id];
  const detail = def.cles.map((cle) => {
    const v = releveRecette.lignes.get(`${SECTION_17}\u0000${cle}`);
    return { cle, valeur: v === undefined ? 'absente' : v };
  });
  return { id, projet: def.projet, ok: detail.every((d) => d.valeur === 'true'), detail };
}

// ---------------------------------------------------------------------------------------
// Rapports
// ---------------------------------------------------------------------------------------
const RESULTATS = ['identique', 'recette_seule', 'production_seule', 'different'];
const CLASSES = ['identique', 'hors_alpha', 'pertinente_connu', 'pertinente_nouveau'];

export function texteControles(date, releves) {
  const out = [`ENG-04b - controles K-1 a K-6 - date ${date} - ${VERSION_SCRIPT}`, ''];
  for (const [nom, r] of releves) {
    out.push(`${nom} (role ${r.role}) : sha256=${r.sha256} ; octets=${r.octets} ; lignes_de_donnees=${r.nbLignes}`);
    for (const key of ['K1', 'K2', 'K3', 'K4', 'K5', 'K6']) {
      const x = r.k[key];
      out.push(`  ${key.replace('K', 'K-')} : ${x.non_evalue ? 'NON EVALUE' : x.ok ? 'OK' : 'ECHEC'} - ${x.detail}`);
    }
    for (const l of r.k6) out.push(`  K-6 ligne ${l.ligne} section ${l.section} nature ${l.nature}`);
    out.push('');
  }
  return out.join('\n');
}

export function texteSynthese(date, comparaisons, releves) {
  const L = [];
  const k1k6 = [...releves.values()].every(releveValide);
  L.push(`# Synthese des ecarts recette / production - ENG-04b - ${date}`);
  L.push('');
  L.push(`Script : ${VERSION_SCRIPT}. Liste des ecarts connus : ${LISTE_CONNUS_VERSION}. Format d'entree : ${FORMAT}.`);
  L.push('Aucune valeur de la section 00, aucune empreinte md5, aucun identifiant, aucune adresse.');
  L.push('');
  L.push('## Controles et criteres');
  L.push('');
  L.push(`- C-1 (quatre fichiers passent K-1 a K-6) : ${k1k6 ? 'oui' : 'non'}`);
  const crit = {};
  for (const id of Object.keys(CRITERES)) {
    const rel = releves.get(`${CRITERES[id].projet}_RECETTE`);
    crit[id] = evaluerCritere(id, rel);
    const faux = crit[id].detail.filter((d) => d.valeur !== 'true');
    L.push(`- ${id} (section 17, ${CRITERES[id].projet} recette) : ${crit[id].ok ? 'oui' : 'non'}${faux.length ? ' - non vrai : ' + faux.map((d) => `\`${d.cle}\`=${d.valeur}`).join(', ') : ''}`);
  }
  L.push('');
  for (const cmp of comparaisons) {
    L.push(`## ${cmp.projet}`);
    L.push('');
    L.push(`Version du serveur recette / production (comparaison seule, sans valeur) : ${cmp.versionServeur}.`);
    L.push('');
    L.push('### Comptes par section et par resultat');
    L.push('');
    L.push('| section | identique | recette_seule | production_seule | different | total |');
    L.push('|---|---|---|---|---|---|');
    const sections = [...new Set(cmp.lignes.map((l) => l.section))].sort(comparerOctets);
    const tot = { identique: 0, recette_seule: 0, production_seule: 0, different: 0 };
    for (const s of sections) {
      const c = { identique: 0, recette_seule: 0, production_seule: 0, different: 0 };
      for (const l of cmp.lignes) if (l.section === s) c[l.resultat] += 1;
      RESULTATS.forEach((r) => { tot[r] += c[r]; });
      L.push(`| ${s} | ${RESULTATS.map((r) => c[r]).join(' | ')} | ${RESULTATS.reduce((a, r) => a + c[r], 0)} |`);
    }
    L.push(`| total | ${RESULTATS.map((r) => tot[r]).join(' | ')} | ${RESULTATS.reduce((a, r) => a + tot[r], 0)} |`);
    L.push('');
    L.push('### Comptes par section et par classe');
    L.push('');
    L.push('| section | identique | hors_alpha | pertinente_connu | pertinente_nouveau |');
    L.push('|---|---|---|---|---|');
    const totc = { identique: 0, hors_alpha: 0, pertinente_connu: 0, pertinente_nouveau: 0 };
    for (const s of sections) {
      const c = { identique: 0, hors_alpha: 0, pertinente_connu: 0, pertinente_nouveau: 0 };
      for (const l of cmp.lignes) if (l.section === s) c[classe(l)] += 1;
      CLASSES.forEach((k) => { totc[k] += c[k]; });
      L.push(`| ${s} | ${CLASSES.map((k) => c[k]).join(' | ')} |`);
    }
    L.push(`| total | ${CLASSES.map((k) => totc[k]).join(' | ')} |`);
    L.push('');
    L.push('Classes : `identique` ; `hors_alpha` (ecart hors inventaire) ; `pertinente_connu` (ecart pertinent present dans la liste fermee) ; `pertinente_nouveau` (ecart pertinent absent de la liste).');
    L.push('');
    const pert = cmp.lignes.filter((l) => l.resultat !== 'identique' && l.pertinence === 'pertinente_alpha');
    L.push(`### Ecarts pertinente_alpha : ${pert.length} (dont nouveau : ${pert.filter((l) => l.reference_connue === 'nouveau').length})`);
    L.push('');
    L.push('Les droits (sections 08, 09, 10) sont regroupes par objet et par role ; le compte ci-dessus reste celui des lignes.');
    L.push('');
    if (pert.length === 0) L.push('Aucun.');
    const groupes = new Map();
    const ordre = [];
    for (const l of pert) {
      const sec = numSection(l.section);
      const m = (sec === '08' || sec === '09' || sec === '10') ? /^(.*\|[^|]*)\|([^|]*)$/.exec(l.cle) : null;
      const cle = m ? m[1] : l.cle;
      const id = `${l.section}\u0000${cle}\u0000${l.resultat}\u0000${l.attributs_differents}\u0000${l.reference_connue}`;
      if (!groupes.has(id)) { groupes.set(id, { l, cle, privs: [] }); ordre.push(id); }
      if (m) groupes.get(id).privs.push(m[2]);
    }
    for (const id of ordre) {
      const { l, cle, privs } = groupes.get(id);
      const droit = privs.length ? ` [${privs.join(',')}]` : '';
      L.push(`- \`${l.section}\` \`${cle}\`${droit} : ${l.resultat}${l.attributs_differents ? ' ; attributs : ' + l.attributs_differents : ''} ; reference : ${l.reference_connue}`);
    }
    L.push('');
    const roles = cmp.lignes.filter((l) => l.resultat !== 'identique' && numSection(l.section) === '12' && RE_ROLES_E1.test(l.cle)).length;
    L.push(`Information : ecarts de la section 12 sur les roles E1 (hors_alpha selon le contrat) : ${roles}.`);
    L.push('');
  }
  return { texte: L.join('\n') + '\n', criteres: crit };
}

// ---------------------------------------------------------------------------------------
// Programme
// ---------------------------------------------------------------------------------------
const PROJETS = [
  { nom: 'EOS', rec: 'eos-recette', prod: 'eos-production' },
  { nom: 'FANZONE', rec: 'fanzone-recette', prod: 'fanzone-production' },
];

export function lireArguments(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i += 2) {
    const nom = argv[i];
    if (!/^--[a-z-]+$/.test(nom || '') || argv[i + 1] === undefined) throw new Error(`argument invalide : ${nom}`);
    a[nom.slice(2)] = argv[i + 1];
  }
  for (const requis of ['eos-recette', 'eos-production', 'fanzone-recette', 'fanzone-production', 'sortie', 'date']) {
    if (!a[requis]) throw new Error(`argument manquant : --${requis}`);
  }
  if (!/^[0-9]{8}$/.test(a.date)) throw new Error('--date attendue au format AAAAMMJJ');
  return a;
}

/** Retourne { code, fichiers }. N'ecrit que dans args.sortie. */
export function executer(args) {
  const releves = new Map();
  for (const p of PROJETS) {
    releves.set(`${p.nom}_RECETTE`, lireReleve(args[p.rec], 'recette'));
    releves.set(`${p.nom}_PRODUCTION`, lireReleve(args[p.prod], 'production'));
  }
  fs.mkdirSync(args.sortie, { recursive: true });
  const fichiers = [];
  const ecrire = (nom, contenu) => {
    const f = path.join(args.sortie, nom);
    fs.writeFileSync(f, contenu, { encoding: 'utf8' });
    fichiers.push(f);
  };
  ecrire(`ENG04_CONTROLES_${args.date}.txt`, texteControles(args.date, releves));
  const tous = [...releves.values()];
  if (tous.some((r) => r.k.K6.ok === false && !r.k.K6.non_evalue)) return { code: 3, fichiers, releves };
  if (!tous.every(releveValide)) return { code: 2, fichiers, releves };
  const comparaisons = PROJETS.map((p) => comparer(p.nom, releves.get(`${p.nom}_RECETTE`), releves.get(`${p.nom}_PRODUCTION`)));
  for (const cmp of comparaisons) ecrire(`ENG04_ECARTS_${cmp.projet}_${args.date}.csv`, csvEcarts(cmp));
  const { texte, criteres } = texteSynthese(args.date, comparaisons, releves);
  ecrire(`ENG04_SYNTHESE_${args.date}.md`, texte);
  return { code: 0, fichiers, releves, comparaisons, criteres };
}

function main() {
  let args;
  try { args = lireArguments(process.argv.slice(2)); } catch (e) { process.stderr.write(`usage : ${e.message}\n`); return 64; }
  const r = executer(args);
  if (r.code === 3) process.stderr.write('K-6 : motif de donnee possible, ARRET. Signaler a ZEUS ; ne pas diffuser. Voir le fichier de controles (sans valeur).\n');
  else if (r.code === 2) process.stderr.write('Echec K-1 a K-5 : comparaison non faite. Voir le fichier de controles.\n');
  else process.stdout.write(`Comparaison faite : ${r.fichiers.length} fichier(s) ecrit(s) dans le dossier de sortie.\n`);
  return r.code;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
