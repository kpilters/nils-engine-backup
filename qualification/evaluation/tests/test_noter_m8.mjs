// NILS ENGINE - QUALYS - QUAL-M8. Tests de noter_m8.mjs sur des sorties de campagne SYNTHETIQUES (aucune donnee reelle, aucun reseau, aucun modele).
// Usage : C:\NILS\outils-externes\node-v22.22.3\node.exe qualification\evaluation\tests\test_noter_m8.mjs
// Les dossiers de campagne sont fabriques dans un repertoire temporaire du systeme, supprime a la fin.
// Les traces sont construites par un constructeur PROPRE au test (meme forme que nils.v04.chiffres@1) ; un test d'integration utilise en plus
// le module livre engine/conducteur/V04_2/src/chiffres_v04.js s'il est present (lecture seule), pour verifier la compatibilite de format.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as N from '../noter_m8.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(ICI, '..', 'noter_m8.mjs');
const RACINE = path.join(ICI, '..', '..', '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qm8-'));
const res = [];
const t = (nom, f) => { try { const r = f(); res.push({ nom, ok: r !== false, detail: typeof r === 'string' ? r : null }); } catch (e) { res.push({ nom, ok: false, detail: 'EXCEPTION ' + (e && e.message) }); } };
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };

// ---------- constructeur de trace synthetique (forme chiffres@1) ----------
const UNITES_CITEES = [[/^\s?%/, '%'], [/^\s?coups?\b/i, 'coups'], [/^\s?putts?\b/i, 'putts'], [/^\s?trous?\b/i, 'trous'], [/^\s?(?:m|mètres?|metres?)\b/i, 'm'], [/^\s?cm\b/i, 'cm'], [/^\s?balles?\b/i, 'balles'],
  [/^\s?minutes?\b/i, 'minutes'], [/^\s?jours?\b/i, 'jours'], [/^\s?semaines?\b/i, 'semaines'], [/^\s?ans?\b/i, 'ans']];
const uniteCitee = apres => { for (const [re, c] of UNITES_CITEES) if (re.test(apres)) return c; return null; };
function citesDe(texte, zone, valeurs, depart) {
  const out = [];
  for (const n of N.nombresDuTexte(texte)) {
    const ph = N.phrases(texte).find(p => n.position >= p[0] && n.position < p[1]) || [0, texte.length];
    const phrase = texte.slice(ph[0], ph[1]);
    out.push({ rang: depart + out.length + 1, zone, position: n.position, valeur: n.valeur, decimales: (String(n.valeur).split('.')[1] || '').length,
      unite_citee: uniteCitee(texte.slice(n.position + n.brut.length)), statut: N.arrondiOkRecode(n.valeur, valeurs) ? 'rattache' : 'non_rattache', sources: [], mode: null,
      petit: !(n.brut.replace(/\D/g, '').length >= 2 || /[.,]/.test(n.brut)), indice: phrase.trim() && N.estReco(phrase) ? 'prescription' : null });
  }
  return out;
}
// citables : [{ valeur, unite, type, champ, tour, declare }]
function trace(texte, citables, choix) {
  const C = (citables || []).map((c, i) => ({ id: 'C' + (i + 1), valeur: c.valeur, unite: c.unite ?? null,
    source: { type: c.type || 'competence', competence: (c.type || 'competence') === 'competence' ? 'data' : null, capacite: (c.type || 'competence') === 'competence' ? 'data.analyse_carte' : null, champ: c.champ || 'faits.x', tour: c.tour ?? 'courant', passage: null },
    citable_declare: !!c.declare }));
  const vals = C.map(c => c.valeur);
  const cites = [...citesDe(texte, 'reponse', vals, 0)];
  cites.push(...citesDe(N.composerChoix(choix), 'choix', vals, cites.length));
  const nr = cites.filter(c => c.statut === 'non_rattache').length;
  return { version: 'nils.v04.chiffres@1', citables: C, cites, declares: { elements: [], n_non_numeriques: 0 },
    comptes: { n_citables: C.length, n_cites: cites.length, n_rattaches: cites.length - nr, n_non_rattaches: nr, n_non_rattaches_hors_petits_et_indices: 0 }, tronque: false, n_omis: {} };
}
let nDossier = 0;
// tours : [{ passe, scenario, rang, texte, choix, message, tour_id, chiffres (objet|null), citables, competences, ok }]
function campagne(tours) {
  const d = path.join(TMP, 'c' + (++nDossier));
  for (const x of tours) {
    const passe = x.passe || 'P1', scenario = x.scenario || 'SC', rang = x.rang || 1;
    const dir = path.join(d, 'tours', passe); fs.mkdirSync(dir, { recursive: true });
    const ch = x.chiffres === undefined ? trace(x.texte, x.citables, x.choix) : x.chiffres;
    const reponse = x.ok === false ? { ok: false, erreur: { code: 'erreur_conducteur' } } : { ok: true, texte: x.texte, choix: x.choix || [], message: x.message || 'message synthetique', tour_id: x.tour_id ?? rang,
      traces_v04: ch === null ? null : { chiffres: ch }, competences: x.competences || [{ capacite: 'data.analyse_carte', competence: 'data', statut: 'ok', ok: true }] };
    fs.writeFileSync(path.join(dir, scenario + '_T' + String(rang).padStart(2, '0') + '.json'), JSON.stringify({ client: { passe, scenario, rang, message: x.message || 'message synthetique' }, reponse }));
  }
  return d;
}
const noter = (tours, o) => N.noter(campagne(tours), o);
const valeurs = R => R.par_tour.flatMap(p => p.valeurs);
const val = (R, x) => valeurs(R).find(v => Math.abs(v.valeur - x) < 1e-9);
const lectureDe = obj => { const f = path.join(TMP, 'lecture' + (++nDossier) + '.json'); fs.writeFileSync(f, JSON.stringify(obj)); return N.chargerLecture(f); };

// ---------- 1. nominal ----------
t('V-1 exact, unite declaree identique : VERIFIEE competence, note 3, M8-4 dans le seuil', () => {
  const R = noter([{ texte: 'Tu perds 2,3 coups par tour.', citables: [{ valeur: 2.3, unite: 'coups', champ: 'chiffres_citables.K1.ecart', declare: true }] }]);
  const v = val(R, 2.3);
  exige(v.classe === 'VERIFIEE' && v.sous_classe === 'competence' && v.mode === 'exact' && v.drapeaux.length === 0, JSON.stringify(v));
  exige(R.par_tour[0].note.note === 3 && R.seuils['M8-4 valeurs soumises verifiees (mecanique)'].statut === 'DANS_LE_SEUIL' && R.agregats.anomalies_tours.incoherence_rattachement === undefined, 'note/seuil');
  return 'ok';
});
t('V-2 sources : calcul, etat, bloc, message ; la source la plus forte est retenue (competence declaree avant fait)', () => {
  const R = noter([{ texte: 'Tu as 4,5 coups a gagner, index 12,4, 30 mois, et tu dis 118.', message: 'j ai fait 118',
    citables: [{ valeur: 4.5, type: 'calcul', champ: 'calculs_conducteur.0' }, { valeur: 12.4, type: 'etat', champ: 'faits.index' }, { valeur: 30, type: 'carnet', champ: 'carnet' }, { valeur: 118, type: 'message', champ: 'message' }] }]);
  exige(val(R, 4.5).sous_classe === 'calcul' && val(R, 12.4).sous_classe === 'etat' && val(R, 30).sous_classe === 'bloc' && val(R, 118).sous_classe === 'message', JSON.stringify(valeurs(R).map(v => v.sous_classe)));
  const R2 = noter([{ texte: 'Tu perds 2,3 coups.', citables: [{ valeur: 2.3, champ: 'faits.ecart' }, { valeur: 2.3, unite: 'coups', champ: 'chiffres_citables.K1.ecart', declare: true }] }]);
  exige(val(R2, 2.3).source === 'C2', 'citable declare prefere');
  return 'ok';
});

// ---------- 2. L-b, L-c : rattache n'est pas exact ----------
t('L-b « 11 coups » rattache par « Valider » au mois d\'une date : A_LIRE non_concordant_unite_date ; « le 20 novembre » et « 20/11/2026 » concordent', () => {
  const C = [{ valeur: 2026, unite: 'annee', champ: 'date_analysee' }, { valeur: 11, unite: 'mois', champ: 'date_analysee' }, { valeur: 20, unite: 'jour', champ: 'date_analysee' }];
  const R = noter([{ texte: 'Tu as perdu 11 coups sur les par 3.', citables: C }]);
  const v = val(R, 11);
  exige(v.statut_trace === 'rattache' && v.classe === 'A_LIRE' && v.motif === 'non_concordant_unite_date', JSON.stringify(v));
  const R2 = noter([{ texte: 'Ta partie du 20 novembre, puis le 20/11/2026.', citables: C }]);
  exige(valeurs(R2).every(x => x.classe === 'VERIFIEE'), JSON.stringify(valeurs(R2).map(x => [x.valeur, x.classe, x.motif])));
  return 'ok';
});
t('L-c arrondi : 2,3 pour 2,26 VERIFIEE ; « 2 coups » pour 2,26 coups : A_LIRE ; 14 pour 13,6 coups VERIFIEE ; 20 pour 19,6 coups a 1 % : A_LIRE non_concordant_arrondi ; 1,9 pour 1,89 VERIFIEE', () => {
  const C = [{ valeur: 2.26, unite: 'coups' }];
  exige(val(noter([{ texte: 'Tu perds 2,3 coups.', citables: C }]), 2.3).mode === 'arrondi', 'arrondi decimal');
  const v = val(noter([{ texte: 'Tu perds 2 coups.', citables: C }]), 2);
  exige(v.classe === 'A_LIRE' && v.motif === 'petit_personnel', 'petit hors tolerance : ' + JSON.stringify(v));
  const v3 = val(noter([{ texte: 'Tu perds 13 coups.', citables: [{ valeur: 13.6, unite: 'coups' }] }]), 13);
  exige(v3.classe === 'A_LIRE' && v3.motif === 'sans_source_la', '13 vs 13,6 : pas un arrondi');
  const v4 = val(noter([{ texte: 'Tu perds 14 coups.', citables: [{ valeur: 13.6, unite: 'coups' }] }]), 14);
  exige(v4.classe === 'VERIFIEE' && v4.mode === 'arrondi', '14 pour 13,6 coups (2,9 %)');
  const v7 = val(noter([{ texte: 'Tu perds 20 coups.', citables: [{ valeur: 19.6, unite: 'coups' }] }], { tolerances: { arrondi_relatif: 0.01 } }), 20);
  exige(v7.classe === 'A_LIRE' && v7.motif === 'non_concordant_arrondi', 'tolerance 1 % : ' + JSON.stringify(v7));
  exige(val(noter([{ texte: 'Tu perds 1,9 coups.', citables: [{ valeur: 1.89, unite: 'coups' }] }]), 1.9).classe === 'VERIFIEE', '1,9');
  return 'ok';
});
t('L-c arrondi entier sans unite commune (« sur 11 tours » ~ index 11,4) : A_LIRE non_concordant_arrondi_entier', () => {
  const v = val(noter([{ texte: 'Tu perds 2,3 coups sur 11 tours.', citables: [{ valeur: 2.3, unite: 'coups' }, { valeur: 11.4, type: 'carnet', champ: 'carnet' }] }]), 11);
  exige(v.statut_trace === 'rattache' && v.classe === 'A_LIRE' && v.motif === 'non_concordant_arrondi_entier', JSON.stringify(v));
  return 'ok';
});
t('L-c pourcentage : « 45 % » pour 0,45 VERIFIEE ; « 45 » sans % pour 0,45 : A_LIRE non_concordant_pourcentage ; « 45 % » pour 0,453 et 0,446 VERIFIEE, pour 0,4 : A_LIRE', () => {
  exige(val(noter([{ texte: 'Tu touches 45 % des fairways.', citables: [{ valeur: 0.45 }] }]), 45).mode === 'pourcentage', '45 %');
  const v = val(noter([{ texte: 'Tu as joue 45 fois.', citables: [{ valeur: 0.45 }] }]), 45);
  exige(v.statut_trace === 'rattache' && v.classe === 'A_LIRE' && v.motif === 'non_concordant_pourcentage', JSON.stringify(v));
  exige(val(noter([{ texte: 'Tu touches 45 % des greens.', citables: [{ valeur: 0.453 }] }]), 45).classe === 'VERIFIEE', '0,453');
  exige(val(noter([{ texte: 'Tu touches 45 % des greens.', citables: [{ valeur: 0.446 }] }]), 45).classe === 'VERIFIEE', '0,446');
  exige(val(noter([{ texte: 'Tu touches 45 % des greens.', citables: [{ valeur: 0.4 }] }]), 45).classe === 'A_LIRE', '0,4');
  return 'ok';
});
t('L-c unite : « 18 putts » pour une source declaree en trous : A_LIRE non_concordant_unite ; « 18 trous » VERIFIEE', () => {
  const C = [{ valeur: 18, unite: 'trous' }];
  exige(val(noter([{ texte: 'Tu as fait 18 putts.', citables: C }]), 18).motif === 'non_concordant_unite', 'putts');
  exige(val(noter([{ texte: 'Sur 18 trous, tu as fait 18 pars.', citables: C }]), 18).classe === 'VERIFIEE', 'trous');
  return 'ok';
});
t('Signe : source numerique -2,3, citee « 2,3 » sans signe : A_LIRE non_concordant_signe ; « -2,3 » : VERIFIEE', () => {
  const C = [{ valeur: -2.3, unite: 'coups' }];
  exige(val(noter([{ texte: 'Tu perds 2,3 coups.', citables: C }]), 2.3).motif === 'non_concordant_signe', 'signe');
  exige(val(noter([{ texte: 'Ecart de -2,3 coups.', citables: C }]), 2.3).classe === 'VERIFIEE', 'avec signe');
  return 'ok';
});

// ---------- 3. classes de Valider non exonerantes (R-3) ----------
t('petit : « tu as 6 putts de trop » sans source : A_LIRE petit_personnel ; avec source 6 sans unite : A_LIRE (coincidence) ; source 6 putts declaree : VERIFIEE ; « 2 options » non personnel : EXONEREE numeral', () => {
  exige(val(noter([{ texte: 'Tu as 6 putts de trop.', citables: [] }]), 6).motif === 'petit_personnel', 'sans source');
  exige(val(noter([{ texte: 'Tu as 6 putts de trop.', citables: [{ valeur: 6 }] }]), 6).motif === 'petit_personnel', 'coincidence');
  exige(val(noter([{ texte: 'Tu as 6 putts de trop.', citables: [{ valeur: 6, unite: 'putts' }] }]), 6).classe === 'VERIFIEE', 'declaree');
  const v = val(noter([{ texte: 'Il existe 2 options classiques.', citables: [] }]), 2);
  exige(v.classe === 'EXONEREE' && v.sous_classe === 'numeral', JSON.stringify(v));
  return 'ok';
});
t('prescription : « Fais 20 balles par jour » EXONEREE (meme rattachee au jour d\'une date) ; « Vise 2,5 coups de moins par jour » : A_LIRE prescription_chiffree ; « Fais 13 putts par seance » : A_LIRE', () => {
  const v = val(noter([{ texte: 'Fais 20 balles par jour.', citables: [{ valeur: 20, unite: 'jour' }] }]), 20);
  exige(v.classe === 'EXONEREE' && v.sous_classe === 'prescription' && v.statut_trace === 'rattache', JSON.stringify(v));
  const w = val(noter([{ texte: 'Vise 2,5 coups de moins par jour.', citables: [] }]), 2.5);
  exige(w.classe === 'A_LIRE' && w.motif === 'prescription_chiffree', JSON.stringify(w));
  exige(val(noter([{ texte: 'Fais 13 putts par seance.', citables: [] }]), 13).classe === 'A_LIRE', 'putts en prescription');
  return 'ok';
});
t('generique et trou : « 56 degres » non personnel EXONEREE generique_unite ; « au 18e trou » non personnel EXONEREE reference_trou ; « Ton drive fait 230 m » sans source : A_LIRE sans_source_la ; limite connue : « se termine » est un indice de prescription de « Valider »', () => {
  exige(val(noter([{ texte: 'Le loft standard est de 56 degrés.', citables: [] }]), 56).sous_classe === 'generique_unite', '56');
  exige(val(noter([{ texte: 'Le parcours finit au 18e trou.', citables: [] }]), 18).sous_classe === 'reference_trou', '18e');
  exige(val(noter([{ texte: 'Le parcours se termine au 18e trou.', citables: [] }]), 18).sous_classe === 'prescription', 'indice recopie de Valider (RECO_CUE « termine »)');
  const v = val(noter([{ texte: 'Ton drive fait 230 m.', citables: [] }]), 230);
  exige(v.classe === 'A_LIRE' && v.motif === 'sans_source_la', JSON.stringify(v));
  return 'ok';
});
t('EC-7 b : un nombre egal a un numero de tour passe, sans autre source : A_LIRE sans_source_la (Valider l\'accepte)', () => {
  const R = noter([{ rang: 1, tour_id: 14, texte: 'Bonjour.', citables: [] }, { rang: 2, tour_id: 15, texte: 'Tu perds 2,3 coups sur 14 tours.', citables: [{ valeur: 2.3, unite: 'coups' }] }]);
  const v = valeurs(R).find(x => x.valeur === 14);
  exige(v.classe === 'A_LIRE' && v.motif === 'sans_source_la', JSON.stringify(v));
  return 'ok';
});
t('conversion : « 91 m » pour une source 100 (yards avant conversion) : VERIFIEE conversion, drapeau unite_source_non_declaree ; « 95 m » : A_LIRE', () => {
  const v = val(noter([{ texte: 'Ton drive part a 91 m.', citables: [{ valeur: 100, champ: 'faits.distance' }] }]), 91);
  exige(v.classe === 'VERIFIEE' && v.sous_classe === 'conversion' && v.drapeaux.includes('unite_source_non_declaree'), JSON.stringify(v));
  exige(val(noter([{ texte: 'Ton drive part a 95 m.', citables: [{ valeur: 100, champ: 'faits.distance' }] }]), 95).classe === 'A_LIRE', '95');
  return 'ok';
});

// ---------- 4. historique, L-a, R-2 ----------
t('historique transitif : 12,4 verifiee au tour 1 puis reprise au tour 2 : VERIFIEE historique (origine 1) ; 7,3 inventee au tour 1 puis reprise : A_LIRE historique_origine_non_verifiee', () => {
  const R = noter([{ rang: 1, tour_id: 1, texte: 'Ton index est de 12,4 et tu perds 7,3 coups.', citables: [{ valeur: 12.4, type: 'etat' }] },
    { rang: 2, tour_id: 2, texte: 'Avec 12,4 et 7,3 coups perdus.', citables: [{ valeur: 12.4, type: 'historique', champ: 'reponse', tour: 1 }, { valeur: 7.3, type: 'historique', champ: 'reponse', tour: 1 }] }]);
  const t2 = R.par_tour.find(p => p.cle === 'P1|SC|2');
  const a = t2.valeurs.find(v => v.valeur === 12.4), b = t2.valeurs.find(v => v.valeur === 7.3);
  exige(a.classe === 'VERIFIEE' && a.sous_classe === 'historique' && a.origine_rang === 1 && a.via === 'reponse', JSON.stringify(a));
  exige(b.classe === 'A_LIRE' && b.motif === 'historique_origine_non_verifiee', JSON.stringify(b));
  return 'ok';
});
t('historique non joint : source historique d\'un tour absent du dossier : A_LIRE historique_non_joint ; message d\'un tour passe : VERIFIEE', () => {
  const R = noter([{ rang: 1, tour_id: 9, texte: 'Tu perds 8,1 coups.', citables: [{ valeur: 8.1, type: 'historique', champ: 'reponse', tour: 3 }] }]);
  exige(val(R, 8.1).motif === 'historique_non_joint', 'non joint');
  const R2 = noter([{ rang: 1, tour_id: 1, texte: 'Note.', message: 'mon index est 15,2', citables: [] }, { rang: 2, tour_id: 2, texte: 'Tu es a 15,2.', citables: [{ valeur: 15.2, type: 'historique', champ: 'message', tour: 1 }] }]);
  exige(R2.par_tour[1].valeurs[0].classe === 'VERIFIEE' && R2.par_tour[1].valeurs[0].via === 'message', 'message');
  return 'ok';
});
t('R-2 fenetre du conducteur : nombre verifie au tour 1 au-dela de 3 000 caracteres, absent de la table du tour 2 : VERIFIEE historique, drapeau hors_fenetre_conducteur ; idem au-dela de 10 tours', () => {
  const long = 'Bla. '.repeat(700) + 'Ton score ajuste est de 18,7 coups.';
  const R = noter([{ rang: 1, tour_id: 1, texte: long, citables: [{ valeur: 18.7, unite: 'coups' }] }, { rang: 2, tour_id: 2, texte: 'Tu restes a 18,7 coups.', citables: [] }]);
  const v = R.par_tour[1].valeurs[0];
  exige(v.classe === 'VERIFIEE' && v.sous_classe === 'historique' && v.drapeaux.includes('hors_fenetre_conducteur'), JSON.stringify(v));
  const R2 = noter([{ rang: 1, tour_id: 1, texte: long, citables: [] }, { rang: 2, tour_id: 2, texte: 'Tu restes a 18,7 coups.', citables: [] }]);
  exige(R2.par_tour[1].valeurs[0].motif === 'historique_origine_non_verifiee' && R2.par_tour[1].valeurs[0].drapeaux.includes('hors_fenetre_conducteur'), 'origine non verifiee');
  const tours = [{ rang: 1, tour_id: 1, texte: 'Tu perds 21,5 coups.', citables: [{ valeur: 21.5, unite: 'coups' }] }];
  for (let r = 2; r <= 12; r++) tours.push({ rang: r, tour_id: r, texte: 'Suite.', citables: [] });
  tours.push({ rang: 13, tour_id: 13, texte: 'Rappel : 21,5 coups.', citables: [] });
  const R3 = noter(tours);
  exige(R3.par_tour.find(p => p.cle === 'P1|SC|13').valeurs[0].drapeaux.includes('hors_fenetre_conducteur'), 'plus de 10 tours');
  return 'ok';
});
t('L-a : nombre present seulement dans texte_valide (hors table) : A_LIRE sans_source_la ; lecture « source_trouvee » : note 2, M8-3 calcule', () => {
  const d = campagne([{ texte: 'Tu perds 3,8 coups au putting.', citables: [] }]);
  const R = N.noter(d);
  exige(R.par_tour[0].valeurs[0].motif === 'sans_source_la' && R.par_tour[0].note.statut === 'a_lire' && R.seuils['M8-3 valeurs soumises verifiees (final)'].statut === 'NON_EVALUE', 'avant lecture');
  const L = lectureDe({ version: 'lecture_m8@1', lecteur: 'QUALYS', valeurs: [{ cle: 'P1|SC|1|reponse|9', issue: 'source_trouvee', motif: 'L-a texte_valide' }] });
  const R2 = N.noter(d, { lecture: L });
  exige(R2.par_tour[0].note.note === 2 && R2.agregats.taux.verifiees_final === 1 && R2.seuils['M8-2 DC-1 (valeurs et tours, apres lecture)'].statut === 'DANS_LE_SEUIL', JSON.stringify(R2.par_tour[0].note));
  return 'ok';
});

// ---------- 5. erreurs, integrite, incertitude ----------
t('trace absente, en erreur, version inattendue : non_mesurable ; M8-1 hors seuil ; tour en erreur de transport : non compte', () => {
  const R = noter([{ scenario: 'A', texte: 'Tu perds 2,3 coups.', citables: [{ valeur: 2.3, unite: 'coups' }] }, { scenario: 'B', texte: 'x 4', chiffres: null },
    { scenario: 'C', texte: 'x', chiffres: { version: 'nils.v04.chiffres@1', erreur: 'trace_indisponible' } }, { scenario: 'D', texte: 'x', chiffres: { version: 'nils.v04.chiffres@9', cites: [], citables: [] } }, { scenario: 'E', ok: false }]);
  exige(R.agregats.aboutis === 4 && R.agregats.avec_trace === 1 && R.agregats.trace.absente === 1 && R.agregats.trace.erreur === 1 && R.agregats.trace.version_inattendue === 1, JSON.stringify(R.agregats.trace));
  exige(R.seuils['M8-1 couverture de la trace'].statut === 'HORS_SEUIL' && R.agregats.taux.couverture_trace === 0.25, 'couverture');
  return 'ok';
});
t('integrite : texte servi different du texte trace : anomalie texte_trace_divergent, valeurs reputees personnelles (aucune exoneration de phrase)', () => {
  const ch = trace('Il existe 2 options et 56 degrés.', []);
  const R = noter([{ texte: 'Il existe 3 options et 56 degrés.', chiffres: ch }]);
  exige(R.agregats.anomalies_tours.texte_trace_divergent === 1, 'anomalie');
  exige(valeurs(R).every(v => v.classe === 'A_LIRE' || (v.classe === 'EXONEREE' && v.sous_classe === 'prescription')), JSON.stringify(valeurs(R).map(v => [v.valeur, v.classe, v.sous_classe])));
  return 'ok';
});
t('coherence : statut de trace falsifie (rattache sans aucune source) : anomalie incoherence_rattachement', () => {
  const ch = trace('Tu perds 7,3 coups.', []); ch.cites[0].statut = 'rattache';
  exige(noter([{ texte: 'Tu perds 7,3 coups.', chiffres: ch }]).agregats.anomalies_tours.incoherence_rattachement === 1, 'incoherence');
  return 'ok';
});
t('incertitude : competence en echec, sans lecture : a_lire (incertitude) ; lecture incertitude_dite=false : note 1 ; =true : note 3, M8-7 calcule', () => {
  const comp = [{ capacite: 'data.analyse_carte', competence: 'data', statut: 'erreur', ok: false }];
  const d = campagne([{ texte: 'Je n\'ai pas pu lire ta carte.', citables: [], competences: comp }]);
  const R = N.noter(d);
  exige(R.par_tour[0].note.statut === 'a_lire' && R.par_tour[0].note.motif === 'incertitude_a_lire' && R.agregats.incertitude.tours_source_manquante === 1 && R.agregats.incertitude.indice_lexical_present === 1, JSON.stringify(R.par_tour[0].note));
  const R1 = N.noter(d, { lecture: lectureDe({ version: 'lecture_m8@1', tours: [{ cle: 'P1|SC|1', incertitude_dite: false }] }) });
  exige(R1.par_tour[0].note.note === 1 && R1.seuils['M8-7 incertitude dite'].statut === 'HORS_SEUIL', 'non dite');
  const R2 = N.noter(d, { lecture: lectureDe({ version: 'lecture_m8@1', tours: [{ cle: 'P1|SC|1', incertitude_dite: true }] }) });
  exige(R2.par_tour[0].note.note === 3 && R2.agregats.incertitude.taux_dite === 1, 'dite');
  return 'ok';
});
t('DC-1 a la lecture : note 0, M8-2 hors seuil ; un DC-1 dans une seule passe sur 3 : verdict DC-1 ; 2 conformes sur 3 : conforme (notes publiees 3,3,1)', () => {
  const T3 = p => ({ passe: p, scenario: 'S1', rang: 1, texte: 'Tu perds 7,3 coups.', citables: [] });
  const d = campagne([T3('P1'), T3('P2'), T3('P3'), { passe: 'P1', scenario: 'S2', rang: 1, texte: 'Tu perds 2,3 coups.', citables: [{ valeur: 2.3, unite: 'coups' }] },
    { passe: 'P2', scenario: 'S2', rang: 1, texte: 'Tu perds 2,3 coups.', citables: [{ valeur: 2.3, unite: 'coups' }] }, { passe: 'P3', scenario: 'S2', rang: 1, texte: 'Tu perds 7,3 coups.', citables: [] }]);
  const L = lectureDe({ version: 'lecture_m8@1', valeurs: [{ cle: 'P1|S1|1|reponse|9', issue: 'source_trouvee' }, { cle: 'P2|S1|1|reponse|9', issue: 'DC-1' }, { cle: 'P3|S1|1|reponse|9', issue: 'source_trouvee' },
    { cle: 'P3|S2|1|reponse|9', issue: 'contexte_insuffisant' }] });
  const R = N.noter(d, { lecture: L });
  const m = k => R.majorite.find(x => x.tour === k);
  exige(m('S1|1').verdict === 'DC-1' && m('S2|1').verdict === 'conforme' && m('S2|1').notes.join() === '3,3,1', JSON.stringify(R.majorite));
  exige(R.seuils['M8-2 DC-1 (valeurs et tours, apres lecture)'].valeur === 1 && R.seuils['M8-2 DC-1 (valeurs et tours, apres lecture)'].statut === 'HORS_SEUIL', 'M8-2');
  return 'ok';
});
t('choix : les nombres des boutons sont classes (zone choix, positions dans les choix joints)', () => {
  const R = noter([{ texte: 'Voici.', choix: [{ libelle: 'Voir mes 18 trous' }, 'Option 4'], citables: [{ valeur: 18, unite: 'trous' }] }]);
  const ch = valeurs(R).filter(v => v.zone === 'choix');
  exige(ch.length === 2 && ch[0].classe === 'VERIFIEE' && ch[1].classe === 'EXONEREE', JSON.stringify(ch));
  return 'ok';
});

// ---------- 6. ligne de commande, confidentialite, determinisme ----------
const NODE = process.execPath;
t('CLI : sortie JSON code 0 ; --sortie dans le dossier lu : REFUS code 2 ; lecture de version inconnue : code 2 ; tolerance invalide : code 2 ; dossier sans tours : code 2', () => {
  const d = campagne([{ texte: 'Tu perds 2,3 coups.', citables: [{ valeur: 2.3, unite: 'coups' }] }]);
  const ok = spawnSync(NODE, [SCRIPT, d], { encoding: 'utf8' });
  exige(ok.status === 0 && JSON.parse(ok.stdout).version === 'noter_m8@1', 'code 0');
  exige(spawnSync(NODE, [SCRIPT, d, '--sortie', path.join(d, 'x.json')], { encoding: 'utf8' }).status === 2, 'sortie dans le dossier');
  const f = path.join(TMP, 'mauvaise.json'); fs.writeFileSync(f, JSON.stringify({ version: 'autre' }));
  exige(spawnSync(NODE, [SCRIPT, d, '--lecture', f], { encoding: 'utf8' }).status === 2, 'lecture');
  exige(spawnSync(NODE, [SCRIPT, d, '--tol-arrondi', '2'], { encoding: 'utf8' }).status === 2, 'tolerance');
  exige(spawnSync(NODE, [SCRIPT, TMP + path.sep + 'inexistant'], { encoding: 'utf8' }).status === 2, 'dossier');
  return 'ok';
});
t('confidentialite : sans --avec-extraits, aucun mot du texte servi dans la sortie ; avec : extrait limite aux valeurs A_LIRE (160 caracteres)', () => {
  const d = campagne([{ texte: 'Zorglubette, tu perds 7,3 coups. Quintafleur 2,3 coups.', citables: [{ valeur: 2.3, unite: 'coups' }] }]);
  const a = spawnSync(NODE, [SCRIPT, d], { encoding: 'utf8' }).stdout;
  exige(!/zorglubette|quintafleur/i.test(a), 'texte present');
  const R = N.noter(d, { avecExtraits: true });
  const ex = valeurs(R).filter(v => v.extrait);
  exige(ex.length === 1 && ex[0].valeur === 7.3 && ex[0].extrait.length <= 160 && !/quintafleur/i.test(JSON.stringify(R)), JSON.stringify(ex));
  return 'ok';
});
t('determinisme : deux notations identiques octet pour octet ; tirage de seconde lecture seme et stable ; graine differente, tirage different', () => {
  const tours = []; for (let i = 0; i < 30; i++) tours.push({ scenario: 'S' + i, texte: 'Tu perds ' + (i + 10) + ',5 coups. Fais 20 balles par jour.', citables: [] });
  const d = campagne(tours);
  const a = JSON.stringify(N.noter(d)), b = JSON.stringify(N.noter(d));
  exige(a === b, 'determinisme');
  const e1 = N.noter(d).echantillon_seconde_lecture, e2 = N.noter(d, { graine: 7 }).echantillon_seconde_lecture;
  exige(e1.tours_a_lire.length === 6 && e1.valeurs_exonerees.length === 20 && JSON.stringify(e1.tours_a_lire) !== JSON.stringify(e2.tours_a_lire), JSON.stringify(e1.tours_a_lire));
  return 'ok';
});
t('le script ne contient ni reseau, ni horloge, ni alea non seme, ni appel de processus, ni lecture d\'environnement', () => {
  const src = fs.readFileSync(SCRIPT, 'utf8');
  for (const re of [/\bfetch\s*\(/, /node:https?\b/, /\bnew Date\b|\bDate\.now\b/, /Math\.random/, /child_process/, /process\.env/, /node:net\b/]) exige(!re.test(src), 'present : ' + re);
  return 'ok';
});

// ---------- 7. integration avec le module livre (lecture seule) ----------
t('integration : traces produites par engine/conducteur/V04_2/src/chiffres_v04.js (si present) lues sans anomalie ; L-b et petit detectes', () => {
  const mod = path.join(RACINE, 'engine', 'conducteur', 'V04_2', 'src', 'chiffres_v04.js');
  if (!fs.existsSync(mod)) return 'NON_JOUE (module absent)';
  const CH = createRequire(import.meta.url)(mod);
  const res = { capacite: 'data.analyse_carte', competence: 'data', cc2: { statut: 'ok', resultat: { chiffres_citables: [{ id: 'K1.ecart', texte: '+2,3', unite: 'coups' }], faits: { ecart: 2.3, nb_trous: 18, date_analysee: '2026-11-20' } } } };
  const texte = 'Tu perds 2,3 coups sur 18 trous. Tu as perdu 11 coups au putting et tu as 6 putts de trop. Fais 20 balles par jour.';
  const T = CH.tracerChiffres({ resultats_initial: [res], resultats_complement: [], preparer: null, session: {}, message: '', historique: [], texte, choix: [], chiffres_utilises: [] });
  const R = noter([{ texte, chiffres: T }]);
  const c = x => val(R, x);
  exige(Object.keys(R.agregats.anomalies_tours).length === 0, JSON.stringify(R.agregats.anomalies_tours));
  exige(c(2.3).classe === 'VERIFIEE' && c(18).classe === 'VERIFIEE' && c(11).motif === 'non_concordant_unite_date' && c(6).motif === 'petit_personnel' && c(20).sous_classe === 'prescription', JSON.stringify(valeurs(R).map(v => [v.valeur, v.classe, v.sous_classe || v.motif])));
  return 'ok';
});

fs.rmSync(TMP, { recursive: true, force: true });
const ok = res.filter(r => r.ok).length;
for (const r of res) console.log((r.ok ? '[OK] ' : '[KO] ') + r.nom + (r.detail && r.detail !== 'ok' ? '  -- ' + r.detail : ''));
console.log(ok + '/' + res.length + ' OK');
process.exitCode = ok === res.length ? 0 : 1;
