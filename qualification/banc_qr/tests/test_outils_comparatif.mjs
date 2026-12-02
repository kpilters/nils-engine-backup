// NILS ENGINE - QUALYS - BANC-QR. Tests hors ligne des outils du comparatif (mission QR-OUTILS) :
//   noter_qr_v3.mjs (identification de serie), comparer_qr.mjs (trois series par profil), controle_cumul_qr.mjs (arret a 12 USD),
//   figer_empreintes_qr.mjs (ligne figee avant la premiere passe), preparer_lecture_aveugle.mjs (cahier a l'aveugle).
// Donnees : campagnes SYNTHETIQUES ecrites dans un dossier temporaire du systeme (hors depot, supprime a la fin). Aucun reseau, aucun appel au modele.
// Valeurs attendues etablies a la main a partir de la construction des donnees (nombre de mots, questions, passes), pas en rejouant l'outil.
// Usage : C:\NILS\outils-externes\node-v22.22.3\node.exe qualification\banc_qr\tests\test_outils_comparatif.mjs ; code 0 si tout passe, 1 sinon.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as Q2 from '../noter_qr.mjs';
import * as Q3 from '../noter_qr_v3.mjs';
import * as C from '../comparer_qr.mjs';
import * as K from '../controle_cumul_qr.mjs';
import * as F from '../figer_empreintes_qr.mjs';
import * as A from '../preparer_lecture_aveugle.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const F_CAS = path.join(RACINE, 'cas_qr_publics.json');
const F_INT = path.join(RACINE, 'references', 'intentions_qr_publiques.json');
const DEFS = Q2.chargerDefinitions([F_CAS]);
const INT = Q2.chargerIntentions([F_INT]);
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
let ok = 0, ko = 0;
function t(nom, f) { try { f(); ok++; console.log('OK   ' + nom); } catch (e) { ko++; console.log('KO   ' + nom + ' : ' + (e && e.message)); } }

// ---------- generateur de series synthetiques ----------
// texte de n mots exactement ; "mot" remplace le premier mot (marqueur de serie) ; question : les trois derniers mots "Gauche ou droite?"
function texteN(n, o = {}) {
  const corps = []; if (o.mot) corps.push(o.mot); if (o.exercice) corps.push('exercice');
  const k = o.question ? n - 3 : n; while (corps.length < k) corps.push('balle');
  return corps.join(' ') + (o.question ? '. Gauche ou droite?' : '.');
}
function reponse(texte, version, actifs, o = {}) {
  const j = { entree: 1000, sortie: 100, cache_lecture: o.rang >= 2 ? 300 : 0, cache_ecriture: 0 };
  const r = { ok: true, texte, type_tour: 'sans_competence', registre: 'conseil', complement: { demande: false }, aiguillage: { domaine: 'technique' },
    traces_v04: { version, aiguillage: { domaine: 'technique' }, drapeaux: { version: o.drapeaux || 'nils.v04.drapeaux@4', actifs } },
    lecture: { versions: { conducteur: version } },
    journal: { motifs: ['perf:modele:m', 'perf:mots:' + Q2.compterMots(texte)], appels: [{ modele: 'm', jetons: j, empreintes_prompt: { octets_requete: 9000 } }] },
    latence_ms: { appelant: 900, conducteur: 800, redaction: 700 },
    cout: { total_usd: 0.003, inconnu_n: 0, mesure_complete: true, tarif_utilise: { entree: 2, sortie: 10, cache_lu: 0, cache_ecrit: 2.5 } } };
  if (o.provenance) r.traces_v04.provenance = { version: 'nils.v04.provenance@1', declaree: { fond: 'eos', statut: 'etabli' }, couverture_eos: 'couvert', eos: { resultats: 1, passages_utilises: 1 }, coherence: 'ok' };
  return r;
}
const SCEN = { 'QR-02-A': 2, 'QR-03-A': 2, 'QR-05-A': 1, 'QR-V06-PUTT-COURT': 1 }; // 6 tours par passe ; diagnostic necessaire : QR-02-A T1, QR-03-A T1-T2, QR-05-A T1, V06 T1 ; conseil : QR-02-A T2
// spec : { campagne, go, version, drapeaux, passes: [[id, profil, actifs]], texte(passe, profil, scen, rang) -> string|null, ms(profil), provenance(profil), synthese: {...} }
function ecrireSerie(dossier, s) {
  let n = 0, cout = 0;
  for (const [passe, profil, actifs] of s.passes) for (const [scen, nt] of Object.entries(SCEN)) for (let r = 1; r <= nt; r++) {
    const f = path.join(dossier, 'tours', passe, scen + '_T' + String(r).padStart(2, '0') + '.json');
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const tx = s.texte(passe, profil, scen, r);
    const goRef = s.goParTour ? s.goParTour(passe) : s.go;
    const client = { campagne: s.campagne, enveloppe: 'ENV-QUALYS', go_ref: goRef, passe, scenario: scen, rang: r, profil, message: 'message ' + scen + ' ' + r, http: 200, ok: tx !== null, latence_client_ms: s.ms(profil) };
    const rep = tx === null ? null : reponse(tx, s.versionParTour ? s.versionParTour(passe) : s.version, actifs, { rang: r, drapeaux: s.drapeaux, provenance: s.provenance && s.provenance(profil) });
    fs.writeFileSync(f, JSON.stringify(rep ? { client, reponse: rep } : { client, reponse: null, transport: '' }));
    n++; if (rep) cout += 0.003;
  }
  fs.writeFileSync(path.join(dossier, 'synthese.json'), '\uFEFF' + JSON.stringify(Object.assign({ campagne: s.campagne, enveloppe: 'ENV-QUALYS', go_ref: s.go, debut: s.debut || '20261203-100000', arret: null, tours_joues: n, cout_total_usd: Math.round(cout * 1e6) / 1e6, cumul_registre_usd: s.cumul ?? null, alerte_enveloppe: null }, s.synthese || {})));
  fs.writeFileSync(path.join(dossier, 'plan.json'), JSON.stringify({ campagne: s.campagne, enveloppe: 'ENV-QUALYS', go_ref: s.planGo || s.go }));
  return n;
}
const DEMO = ['controle_contexte', 'selection_v04'], RED = ['controle_contexte', 'selection_v04', 'redaction_v04', 'savoir_modele_v04', 'mesures_latence_v04'];
const S041 = { campagne: 'CAMP-QR-01', go: 'GO_CAMP_QR01V041_A', version: 'nils.conducteur@0.4.1-cand', drapeaux: 'nils.v04.drapeaux@3', cumul: 1.2,
  passes: [['P1', 'demo_selection', DEMO], ['P2', 'demo_selection', DEMO], ['P3', 'demo_selection', DEMO], ['E1-eteint', 'eteint', []]],
  texte: (p, pr, s, r) => (p === 'P2' && s === 'QR-05-A' ? null : texteN(100, { question: true, exercice: true, mot: 'alpha' })), ms: () => 10000 };
const S042 = { campagne: 'CAMP-QR-01', go: 'GO_CAMP_QR01V042_A', version: 'nils.conducteur@0.4.2-cand', drapeaux: 'nils.v04.drapeaux@4', cumul: 2.4, debut: '20261203-120000',
  passes: S041.passes.map(x => [...x]), texte: (p, pr, s, r) => (s === 'QR-02-A' && r === 2 ? texteN(60, { mot: 'beta' }) : texteN(60, { question: true, mot: 'beta' })), ms: () => 8000 };
const S042R = { campagne: 'CAMP-QR-02', go: 'GO_CAMP_QR02V042R_A', version: 'nils.conducteur@0.4.2-r-cand', drapeaux: 'nils.v04.drapeaux@5', cumul: 3.6, debut: '20261203-140000',
  passes: [['R1', 'redaction', RED], ['R2', 'redaction', RED], ['R3', 'redaction', RED], ['T1-demo_selection', 'demo_selection', DEMO]],
  texte: (p, pr, s, r) => {
    if (s === 'QR-02-A' && r === 2) return texteN(60, { mot: 'gamma' });
    if (p === 'R3' && s === 'QR-03-A' && r === 1) return texteN(50, { question: true, exercice: true, mot: 'gamma' });
    return texteN(pr === 'redaction' ? 25 : 70, { question: true, mot: 'gamma' });
  }, ms: pr => (pr === 'redaction' ? 5000 : 7000), provenance: pr => pr === 'redaction' };

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qr-outils-test-'));
try {
  const D1 = path.join(TMP, 'campagnes', 'CAMP-QR-01', '20261203-100000'), D2 = path.join(TMP, 'campagnes', 'CAMP-QR-01', '20261203-120000'), D3 = path.join(TMP, 'campagnes', 'CAMP-QR-02', '20261203-140000');
  const N1 = ecrireSerie(D1, S041), N2 = ecrireSerie(D2, S042), N3 = ecrireSerie(D3, S042R);
  const opt = { intentions: INT, fichiersCas: [F_CAS], fichiersIntentions: [F_INT] };
  const R1 = Q3.noter3(D1, DEFS, opt), R2 = Q3.noter3(D2, DEFS, opt), R3 = Q3.noter3(D3, DEFS, opt);

  // ---------- noter_qr@3 ----------
  t('noter@3 : version, version_base, serie homogene et complete, go_ref et version des traces portes (manque 1)', () => {
    assert.equal(N1, 24); assert.equal(R1.version, 'noter_qr@3'); assert.equal(R1.version_base, 'noter_qr@2');
    const id = R1.identification_serie;
    assert.equal(id.homogene, true, id.motifs.join(',')); assert.equal(id.complete, true); assert.equal(id.go_ref.unique, 'GO_CAMP_QR01V041_A');
    assert.equal(id.versions_traces.unique, 'nils.conducteur@0.4.1-cand'); assert.equal(id.dossier_campagne, 'CAMP-QR-01');
    assert.deepEqual(id.passes_profil, { 'E1-eteint': 'eteint', P1: 'demo_selection', P2: 'demo_selection', P3: 'demo_selection' });
    assert.deepEqual(id.drapeaux_par_profil.eteint, { versions: { 'nils.v04.drapeaux@3': 6 }, actifs: { '(aucun)': 6 } });
    assert.equal(R1.rapprochement_synthese.go_ref_synthese, 'GO_CAMP_QR01V041_A'); assert.deepEqual(R1.rapprochement_synthese.versions_traces_v04, ['nils.conducteur@0.4.1-cand']);
    assert.equal(R1.rapprochement_synthese.serie_homogene, true);
  });
  t('noter@3 : sortie @2 reprise a l\'identique hors cles ajoutees (non-regression)', () => {
    const base = Q2.noter(D3, DEFS, { intentions: INT });
    const x = structuredClone(R3); delete x.version_base; delete x.identification_serie; delete x.empreintes_entrees; x.version = base.version;
    for (const k of ['go_ref_synthese', 'go_ref_plan', 'go_ref_tours', 'campagne_synthese', 'versions_traces_v04', 'serie_homogene', 'serie_complete']) delete x.rapprochement_synthese[k];
    assert.deepEqual(x, base);
  });
  t('noter@3 : empreintes des entrees = SHA-256 des fichiers lus', () => {
    assert.equal(R1.empreintes_entrees['noter_qr.mjs'], sha(path.join(RACINE, 'noter_qr.mjs')));
    assert.equal(R1.empreintes_entrees['noter_qr_v3.mjs'], sha(path.join(RACINE, 'noter_qr_v3.mjs')));
    assert.equal(R1.empreintes_entrees.cas['cas_qr_publics.json'], sha(F_CAS)); assert.equal(R1.empreintes_entrees.intentions['intentions_qr_publiques.json'], sha(F_INT));
  });
  t('noter@3 : series non homogenes detectees (deux GO, deux versions, synthese et plan divergents, version et GO attendus)', () => {
    const DX = path.join(TMP, 'x1'); ecrireSerie(DX, Object.assign({}, S041, { goParTour: p => (p === 'P3' ? 'GO_CAMP_AUTRE_B' : S041.go), versionParTour: p => (p === 'P2' ? 'nils.conducteur@0.4.2-cand' : S041.version), planGo: 'GO_CAMP_PLAN_C' }));
    const id = Q3.identifierSerie(DX, { attenduVersion: 'v0.4.1' });
    assert.equal(id.homogene, false); assert.ok(id.motifs.includes('go_ref_multiples')); assert.ok(id.motifs.includes('versions_traces_multiples')); assert.ok(id.motifs.includes('version_traces_inattendue'));
    const DY = path.join(TMP, 'x2'); ecrireSerie(DY, Object.assign({}, S041, { planGo: 'GO_CAMP_PLAN_C', synthese: { go_ref: 'GO_CAMP_SYN_D' } }));
    const iy = Q3.identifierSerie(DY, { attenduVersion: 'v0.4.2', attenduGoRef: 'GO_CAMP_QR01V041_A' });
    assert.deepEqual(iy.motifs.sort(), ['go_ref_plan_different', 'go_ref_synthese_differente', 'version_traces_inattendue']);
    assert.ok(Q3.identifierSerie(DY, { attenduGoRef: 'GO_CAMP_X_Z' }).motifs.includes('go_ref_inattendu'));
  });
  t('noter@3 : campagne arretee = incomplete mais homogene ; aucun tour = non homogene', () => {
    const DZ = path.join(TMP, 'x3'); ecrireSerie(DZ, Object.assign({}, S041, { synthese: { arret: 'refus:plafond_enveloppe_atteint', tours_joues: 30 } }));
    const id = Q3.identifierSerie(DZ, {}); assert.equal(id.homogene, true); assert.equal(id.complete, false);
    assert.deepEqual(id.motifs_incomplet, ['arret:refus:plafond_enveloppe_atteint', 'tours_lus_differents_de_tours_joues']);
    const DV = path.join(TMP, 'x4'); fs.mkdirSync(path.join(DV, 'tours'), { recursive: true }); assert.ok(Q3.identifierSerie(DV, {}).motifs.includes('aucun_tour'));
  });
  t('noter@3 ligne de commande : 0 homogene, 3 non homogene (sortie produite), 2 sortie dans le dossier lu, 2 --avec-extraits', () => {
    const S = path.join(RACINE, 'noter_qr_v3.mjs'), o = path.join(TMP, 'n1.json');
    const a = spawnSync(process.execPath, [S, D1, '--attendu-version', 'v0.4.1', '--sortie', o], { encoding: 'utf8' }); assert.equal(a.status, 0, a.stderr);
    assert.equal(JSON.parse(fs.readFileSync(o, 'utf8')).identification_serie.attendu.version, 'nils.conducteur@0.4.1-cand');
    const b = spawnSync(process.execPath, [S, D1, '--attendu-version', 'v0.4.2', '--sortie', path.join(TMP, 'n2.json')], { encoding: 'utf8' }); assert.equal(b.status, 3); assert.ok(fs.existsSync(path.join(TMP, 'n2.json')));
    assert.equal(spawnSync(process.execPath, [S, D1, '--sortie', path.join(D1, 'x.json')], { encoding: 'utf8' }).status, 2); assert.ok(!fs.existsSync(path.join(D1, 'x.json')));
    assert.equal(spawnSync(process.execPath, [S, D1, '--avec-extraits'], { encoding: 'utf8' }).status, 2);
  });

  // ---------- comparer_qr@1 ----------
  const GEL = { format: 'qr-empreintes-comparatif@1', fichiers: [
    { chemin: 'qualification/banc_qr/noter_qr.mjs', sha256: sha(path.join(RACINE, 'noter_qr.mjs')) }, { chemin: 'qualification/banc_qr/noter_qr_v3.mjs', sha256: sha(path.join(RACINE, 'noter_qr_v3.mjs')) },
    { chemin: 'qualification/banc_qr/comparer_qr.mjs', sha256: sha(path.join(RACINE, 'comparer_qr.mjs')) }, { chemin: 'qualification/banc_qr/cas_qr_publics.json', sha256: sha(F_CAS) },
    { chemin: 'qualification/banc_qr/references/intentions_qr_publiques.json', sha256: sha(F_INT) }] };
  const SER = [{ label: 'v0.4.1', res: R1 }, { label: 'v0.4.2', res: R2 }, { label: 'v0.4.2-r', res: R3 }];
  const CP = C.comparer(SER, { gel: GEL });
  const M = id => CP.mesures.find(m => m.id === id);
  const E = (id, a, b) => M(id).ecarts.find(e => e.a === a && e.b === b);
  t('comparateur : produit ; colonnes principales par profil et colonnes temoins', () => {
    assert.equal(CP.statut, 'PRODUIT', JSON.stringify(CP.refus)); assert.deepEqual(CP.colonnes_principales, ['v0.4.1:demo_selection', 'v0.4.2:demo_selection', 'v0.4.2-r:redaction']);
    assert.deepEqual(CP.colonnes_temoins.sort(), ['v0.4.1:eteint', 'v0.4.2-r:demo_selection', 'v0.4.2:eteint']);
    assert.deepEqual(CP.colonnes['v0.4.2-r:redaction'].passes, ['R1', 'R2', 'R3']);
  });
  t('comparateur : Q-1 (0 ; 1/6 ; 17/18), Q-5 (0 ; 1 ; 14/15), mots, latence ; tendances et dispersion', () => {
    assert.deepEqual([M('q1_taux').valeurs['v0.4.1:demo_selection'], M('q1_taux').valeurs['v0.4.2:demo_selection'], M('q1_taux').valeurs['v0.4.2-r:redaction']], [0, 0.167, 0.944]);
    assert.deepEqual(CP.colonnes['v0.4.2-r:redaction'].par_passe.q1_taux, [1, 1, 0.833]);
    assert.deepEqual([M('q5_taux').valeurs['v0.4.1:demo_selection'], M('q5_taux').valeurs['v0.4.2:demo_selection'], M('q5_taux').valeurs['v0.4.2-r:redaction']], [0, 1, 0.933]);
    assert.equal(E('q1_taux', 'v0.4.1:demo_selection', 'v0.4.2:demo_selection').tendance, 'amelioration');
    assert.equal(E('q1_taux', 'v0.4.1:demo_selection', 'v0.4.2:demo_selection').au_dela_dispersion, true);
    assert.equal(E('q5_taux', 'v0.4.2:demo_selection', 'v0.4.2-r:redaction').tendance, 'degradation');
    assert.deepEqual([M('mots_mediane').valeurs['v0.4.1:demo_selection'], M('mots_mediane').valeurs['v0.4.2-r:redaction']], [100, 25]);
    assert.equal(E('mots_mediane', 'v0.4.1:demo_selection', 'v0.4.2-r:redaction').tendance, 'info');
    assert.deepEqual([M('latence_client_p50').valeurs['v0.4.1:demo_selection'], M('latence_client_p50').valeurs['v0.4.2-r:redaction'], M('latence_client_p50').valeurs['v0.4.2-r:demo_selection']], [10000, 5000, 7000]);
    assert.equal(E('latence_client_p50', 'v0.4.2:demo_selection', 'v0.4.2-r:redaction').au_dela_dispersion, true);
  });
  t('comparateur : mesure absente d\'une version = n.d., jamais une degradation (Q-13)', () => {
    assert.equal(M('q13_taux').valeurs['v0.4.2-r:redaction'], 1); assert.equal(M('q13_taux').valeurs['v0.4.2:demo_selection'], null);
    assert.equal(E('q13_taux', 'v0.4.2:demo_selection', 'v0.4.2-r:redaction').tendance, 'n.d.'); assert.equal(M('q13_taux').disponible_sur_toutes_les_colonnes_principales, false);
    const b = CP.bilan['v0.4.2:demo_selection -> v0.4.2-r:redaction']; assert.ok(b.non_disponibles >= 2);
  });
  t('comparateur : controles des cas a la majorite des passes (2 sur 3), passe unique signalee ; DC-5', () => {
    const l = CP.controles_des_cas.find(x => x.controle === 'QR-03-A Q03-c2');
    assert.equal(l['v0.4.2-r:redaction'], 'PASSE'); assert.equal(l['v0.4.1:demo_selection'], 'ECHEC'); assert.equal(l['v0.4.2-r:demo_selection'], 'PASSE (1 passe)');
    assert.deepEqual(C.majorite(['PASSE', 'ECHEC', 'NON_APPLICABLE']).resultat, 'PARTAGE'); assert.equal(C.majorite(['NON_APPLICABLE', 'NON_APPLICABLE', 'PASSE']).resultat, 'NON_APPLICABLE');
    assert.equal(M('tours_sans_corps').valeurs['v0.4.1:demo_selection'], 1); assert.equal(M('cas_non_conformes_dc5').valeurs['v0.4.1:demo_selection'], 1);
    assert.equal(M('tours_sans_corps').valeurs['v0.4.1:eteint'], 0);
  });
  t('comparateur : paires complementaires (profil a candidat egal, candidat a profil egal)', () => {
    assert.equal(E('latence_client_p50', 'v0.4.2-r:demo_selection', 'v0.4.2-r:redaction').valeur, -2000);
    assert.equal(E('latence_client_p50', 'v0.4.2:demo_selection', 'v0.4.2-r:demo_selection').valeur, -1000);
  });
  t('comparateur : refus (entree @2, non homogene, GO partage, version, intentions, extraits, gel absent ou different, colonne absente)', () => {
    const r = (series, o = { gel: GEL }) => C.comparer(series, o).refus || [];
    assert.ok(r([{ label: 'v0.4.1', res: Q2.noter(D1, DEFS, { intentions: INT }) }, SER[1]]).some(x => x.startsWith('entree_pas_noter_qr@3')));
    const h = structuredClone(R2); h.identification_serie.homogene = false; h.identification_serie.motifs = ['go_ref_multiples'];
    assert.ok(r([SER[0], { label: 'v0.4.2', res: h }, SER[2]]).includes('serie_non_homogene:v0.4.2:go_ref_multiples'));
    const g = structuredClone(R2); g.identification_serie.go_ref.unique = 'GO_CAMP_QR01V041_A'; assert.ok(r([SER[0], { label: 'v0.4.2', res: g }, SER[2]]).includes('go_ref_partage_entre_series'));
    assert.ok(r([{ label: 'v0.4.2', res: R1 }, SER[2]]).some(x => x.startsWith('version_traces_inattendue:v0.4.2')));
    const i = structuredClone(R2); i.criteres_qr.intentions_version = 'autre@1'; assert.ok(r([SER[0], { label: 'v0.4.2', res: i }, SER[2]]).includes('intentions_differents_entre_series'));
    const x = structuredClone(R2); x.par_tour[0].premiere_question = 'q'; assert.ok(r([SER[0], { label: 'v0.4.2', res: x }, SER[2]]).includes('extraits_de_texte_presents:v0.4.2'));
    assert.ok(r(SER, {}).some(z => z.startsWith('ligne_figee_absente')));
    const gel2 = structuredClone(GEL); gel2.fichiers[3].sha256 = '0'.repeat(64); assert.ok(r(SER, { gel: gel2 }).includes('empreinte_differente_de_la_ligne_figee:cas_qr_publics.json'));
    const gel3 = structuredClone(GEL); gel3.fichiers.splice(2, 1); assert.ok(r(SER, { gel: gel3 }).includes('entree_non_figee:comparer_qr.mjs'));
    assert.ok(r(SER, { gel: GEL, colonnes: ['v0.4.1:demo_selection', 'v0.4.2-r:inexistant'] }).includes('colonne_principale_absente:v0.4.2-r:inexistant'));
    const s = C.comparer(SER, { sansControleEmpreintes: true }); assert.equal(s.statut, 'PRODUIT'); assert.ok(s.avertissements.some(a => a.startsWith('controle_des_empreintes_desactive')));
  });
  t('comparateur : restitution markdown et JSON sans texte de reponse ; ligne de commande (0 produit, 2 refus)', () => {
    const md = C.versMarkdown(CP); const js = JSON.stringify(CP);
    for (const w of ['balle', 'alpha', 'gamma', 'Gauche ou droite']) { assert.ok(!md.includes(w), 'md ' + w); assert.ok(!js.includes(w), 'json ' + w); }
    assert.ok(md.includes('| Q-1 Longueur dans la plage de l\'intention | >= 0,8 | 0 | 0,167 | 0,944 |'));
    const f = n => path.join(TMP, n); for (const [n, r] of [['c1.json', R1], ['c2.json', R2], ['c3.json', R3]]) fs.writeFileSync(f(n), JSON.stringify(r)); fs.writeFileSync(f('gel.json'), JSON.stringify(GEL));
    const S = path.join(RACINE, 'comparer_qr.mjs');
    const a = spawnSync(process.execPath, [S, '--serie', 'v0.4.1=' + f('c1.json'), '--serie', 'v0.4.2=' + f('c2.json'), '--serie', 'v0.4.2-r=' + f('c3.json'), '--gel', f('gel.json'), '--sortie', f('cmp.json'), '--md', f('cmp.md')], { encoding: 'utf8' });
    assert.equal(a.status, 0, a.stderr); assert.equal(JSON.parse(fs.readFileSync(f('cmp.json'), 'utf8')).statut, 'PRODUIT'); assert.ok(fs.readFileSync(f('cmp.md'), 'utf8').startsWith('# Comparatif QR'));
    const b = spawnSync(process.execPath, [S, '--serie', 'v0.4.1=' + f('c1.json'), '--serie', 'v0.4.2=' + f('c2.json'), '--serie', 'v0.4.2-r=' + f('c3.json')], { encoding: 'utf8' });
    assert.equal(b.status, 2);
  });

  // ---------- controle_cumul_qr@1 ----------
  const CAMP = JSON.parse(fs.readFileSync(path.join(RACINE, '..', '..', 'preparation', 'K2', 'campagnes', 'CAMP-QR-02.json'), 'utf8'));
  const RAC = path.join(TMP, 'campagnes');
  t('cumul : decompte des tours identique a campagne.ps1 (128 ; passes R1-R3 = 96 ; MaxTours)', () => {
    assert.deepEqual([K.compterTours(CAMP).tours, K.compterTours(CAMP).estimation_script_usd], [128, [1.408, 3.456]]);
    assert.equal(K.compterTours(CAMP, ['R1', 'R2', 'R3']).tours, 96); assert.equal(K.compterTours(CAMP, null, 40).tours, 40);
  });
  t('cumul : sans synthese ni cumul declare = ARRET (cumul inconnu) ; cumul declare sans source = ARRET ; declare 0 avec source = LANCEMENT_POSSIBLE', () => {
    const vide = path.join(TMP, 'vide'); fs.mkdirSync(vide);
    assert.ok(K.controler({ campagne: CAMP, racine: vide }).arrets.some(a => a.startsWith('cumul_inconnu')));
    assert.ok(K.controler({ campagne: CAMP, racine: vide, cumulDeclare: 0 }).arrets.includes('cumul_declare_sans_source'));
    const r = K.controler({ campagne: CAMP, racine: vide, cumulDeclare: 0, sourceCumul: 'test' });
    assert.equal(r.verdict, 'LANCEMENT_POSSIBLE'); assert.equal(r.estimation_haute_usd, 3.456); assert.equal(r.tours_max_sous_le_seuil, 444);
  });
  t('cumul : syntheses lues (registre max 3,6 ; somme ; cout observe x 1,2 sous le forfait) ; seuil 12', () => {
    const r = K.controler({ campagne: CAMP, racine: RAC });
    assert.equal(r.cumul.syntheses_lues, 3); assert.equal(r.cumul.registre_max_usd, 3.6); assert.equal(r.cumul.retenu_usd, 3.6);
    assert.equal(r.cout_haut_par_tour_usd, 0.027); assert.equal(r.verdict, 'LANCEMENT_POSSIBLE'); assert.equal(r.cumul_apres_estimation_haute_usd, 7.056);
    const r2 = K.controler({ campagne: CAMP, racine: RAC, cumulDeclare: 9, sourceCumul: 'test' });
    assert.equal(r2.verdict, 'ARRET'); assert.ok(r2.arrets.some(a => a.startsWith('depassement_du_seuil'))); assert.equal(r2.tours_max_sous_le_seuil, 111);
  });
  t('cumul : cout observe au-dessus du forfait (x 1,2) ; alerte 80 % ; synthese en_cours ; verrou signale ; empreinte de campagne', () => {
    const R = path.join(TMP, 'rac2'); const d = path.join(R, 'CAMP-QR-01', 'a'); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'synthese.json'), JSON.stringify({ campagne: 'CAMP-QR-01', enveloppe: 'ENV-QUALYS', go_ref: 'GO_CAMP_A_1', arret: null, tours_joues: 100, cout_total_usd: 4, cumul_registre_usd: 4, alerte_enveloppe: null }));
    const a = K.controler({ campagne: CAMP, racine: R }); assert.equal(a.cout_haut_par_tour_usd, 0.048); assert.equal(a.estimation_haute_usd, 6.144); assert.equal(a.verdict, 'LANCEMENT_POSSIBLE');
    const e = path.join(R, 'CAMP-QR-02', 'b'); fs.mkdirSync(e, { recursive: true });
    fs.writeFileSync(path.join(e, 'synthese.json'), JSON.stringify({ campagne: 'CAMP-QR-02', enveloppe: 'ENV-QUALYS', arret: 'en_cours', tours_joues: 1, cout_total_usd: 0.01, cumul_registre_usd: 4.01, alerte_enveloppe: { seuil_pct: 80 } }));
    fs.mkdirSync(path.join(R, '_enveloppes')); fs.writeFileSync(path.join(R, '_enveloppes', 'ENV-QUALYS.lock'), '');
    const b = K.controler({ campagne: CAMP, racine: R });
    assert.equal(b.verdict, 'ARRET'); assert.ok(b.arrets.some(x => x.startsWith('alerte_80_atteinte'))); assert.ok(b.arrets.some(x => x.startsWith('synthese_en_cours_ou_interrompue')));
    assert.ok(b.notes.some(x => x.includes('verrou')));
    const fc = path.join(RACINE, '..', '..', 'preparation', 'K2', 'campagnes', 'CAMP-QR-02.json');
    assert.ok(K.controler({ campagne: CAMP, fichierCampagne: fc, racine: RAC, gel: { fichiers: [{ chemin: 'x/CAMP-QR-02.json', sha256: '0'.repeat(64) }] } }).arrets.some(x => x.startsWith('empreinte_campagne_differente')));
    assert.equal(K.controler({ campagne: CAMP, fichierCampagne: fc, racine: RAC, gel: { fichiers: [{ chemin: 'x/CAMP-QR-02.json', sha256: sha(fc) }] } }).verdict, 'LANCEMENT_POSSIBLE');
  });
  t('cumul : ligne de commande (0 possible, 2 arret, 2 entree invalide)', () => {
    const S = path.join(RACINE, 'controle_cumul_qr.mjs'), fc = path.join(RACINE, '..', '..', 'preparation', 'K2', 'campagnes', 'CAMP-QR-02.json');
    assert.equal(spawnSync(process.execPath, [S, '--campagne', fc, '--racine', RAC], { encoding: 'utf8' }).status, 0);
    assert.equal(spawnSync(process.execPath, [S, '--campagne', fc, '--racine', RAC, '--seuil', '5'], { encoding: 'utf8' }).status, 2);
    assert.equal(spawnSync(process.execPath, [S, '--campagne', fc, '--racine', RAC, '--seuil', 'abc'], { encoding: 'utf8' }).status, 2);
  });

  // ---------- figer_empreintes_qr@1 ----------
  t('gel : liste couvrant outils, cas, intentions, campagnes, reserve, candidats et chaine ; noms de fichiers uniques', () => {
    const g = new Set(F.LISTE.map(x => x[0])); assert.deepEqual([...g].sort(), ['campagnes', 'candidats', 'chaine', 'outils', 'references', 'reserve']);
    const n = F.LISTE.map(x => path.posix.basename(x[1])); assert.equal(new Set(n).size, n.length);
  });
  t('gel : figer puis verifier (identique) ; refus de reecriture ; ecart detecte ; refus si une passe CAMP-QR-* existe', () => {
    const out = path.join(TMP, 'gel_fige.json'); const vide = path.join(TMP, 'sorties_vides'); fs.mkdirSync(vide);
    const a = F.figer({ sortie: out, depot: F.DEPOT_DEFAUT, sortiesCampagnes: vide }); assert.equal(a.code, 0, a.message);
    const g = JSON.parse(fs.readFileSync(out, 'utf8')); assert.equal(g.format, F.FORMAT); assert.equal(g.avant_premiere_passe.sorties_camp_qr_avec_synthese, 0);
    const e = g.fichiers.find(x => x.chemin === 'qualification/banc_qr/cas_qr_publics.json'); assert.equal(e.sha256, sha(F_CAS));
    assert.equal(F.verifier({ fichier: out, depot: F.DEPOT_DEFAUT }).code, 0);
    assert.equal(F.figer({ sortie: out, depot: F.DEPOT_DEFAUT }).code, 2);
    const g2 = structuredClone(g); g2.fichiers[0].sha256 = '0'.repeat(64); const out2 = path.join(TMP, 'gel2.json'); fs.writeFileSync(out2, JSON.stringify(g2));
    const v = F.verifier({ fichier: out2, depot: F.DEPOT_DEFAUT }); assert.equal(v.code, 2); assert.deepEqual(v.ecarts.map(x => x.motif), ['empreinte_differente']);
    assert.equal(F.figer({ sortie: path.join(TMP, 'gel3.json'), depot: F.DEPOT_DEFAUT, sortiesCampagnes: RAC }).code, 2);
    assert.ok(!fs.existsSync(path.join(TMP, 'gel3.json')));
  });

  // ---------- preparer_lecture_aveugle@1 ----------
  const OPT_A = s => ({ series: [{ label: 'v0.4.1', dossier: D1 }, { label: 'v0.4.2', dossier: D2 }, { label: 'v0.4.2-r', dossier: D3 }], profils: {}, fichiersCas: [F_CAS], graine: 7, passeRang: 1, sortie: s });
  t('aveugle : cahier produit hors depot ; lettres conformes a la cle ; aucune metadonnee de version', () => {
    const s = path.join(TMP, 'lecture1'); const r = A.preparer(OPT_A(s)); assert.equal(r.code, 0, r.message);
    const md = fs.readFileSync(path.join(s, 'lecture_aveugle.md'), 'utf8'); const cle = JSON.parse(fs.readFileSync(path.join(s, 'cle', 'cle.json'), 'utf8'));
    assert.equal(Object.keys(cle.cas).length, 4); assert.deepEqual(cle.series['v0.4.2-r'], { profil: 'redaction', passe: 'R1', dossier: path.resolve(D3) });
    const marque = { 'v0.4.1': 'alpha', 'v0.4.2': 'beta', 'v0.4.2-r': 'gamma' };
    for (const [id, lettres] of Object.entries(cle.cas)) {
      const bloc = md.split('## Echange ').find(b => b.includes('(' + id + ')'));
      for (const [lettre, serie] of Object.entries(lettres)) {
        const lignes = bloc.split('\n').filter(l => l.startsWith('> **' + lettre + '** : '));
        assert.ok(lignes.length >= 1); for (const l of lignes) assert.ok(l.includes(marque[serie]) || l.includes('[pas de reponse'), id + ' ' + lettre);
      }
    }
    for (const w of ['nils.conducteur', 'GO_CAMP', 'redaction', 'demo_selection', 'v0.4', 'latence', 'cout']) assert.ok(!md.includes(w), w);
    const man = JSON.parse(fs.readFileSync(path.join(s, 'manifeste.json'), 'utf8')); assert.equal(man.sha256['cle/cle.json'], sha(path.join(s, 'cle', 'cle.json')));
    const csv = fs.readFileSync(path.join(s, 'feuille_notation.csv'), 'utf8').trim().split('\n'); assert.equal(csv.length, 1 + 4 * 3); assert.ok(csv[0].startsWith('cas;lettre;C1_naturel'));
  });
  t('aveugle : meme graine = meme cle ; refus dans le depot, refus d\'un dossier non vide ; filtre des cas', () => {
    const s2 = path.join(TMP, 'lecture2'); A.preparer(OPT_A(s2));
    assert.equal(fs.readFileSync(path.join(TMP, 'lecture1', 'cle', 'cle.json'), 'utf8').replace(/lecture1/g, ''), fs.readFileSync(path.join(s2, 'cle', 'cle.json'), 'utf8').replace(/lecture2/g, ''));
    const dedans = path.join(A.DEPOT, 'qualification', 'banc_qr', 'lecture_interdite_test');
    assert.equal(A.preparer(OPT_A(dedans)).code, 2); assert.ok(!fs.existsSync(dedans));
    assert.equal(A.preparer(OPT_A(s2)).code, 2);
    const fc = path.join(TMP, 'cas1.json'); fs.writeFileSync(fc, JSON.stringify({ cas: [{ id: 'QR-03-A' }] }));
    const s3 = path.join(TMP, 'lecture3'); const o = OPT_A(s3); o.fichiersCas = [fc]; assert.equal(A.preparer(o).code, 0);
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(s3, 'cle', 'cle.json'), 'utf8')).cas), ['QR-03-A']);
    const o4 = OPT_A(path.join(TMP, 'lecture4')); o4.series[0].label = 'autre'; assert.equal(A.preparer(o4).code, 2);
  });
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }

console.log('');
console.log('Resultat : ' + ok + ' OK, ' + ko + ' KO');
process.exitCode = ko ? 1 : 0;
