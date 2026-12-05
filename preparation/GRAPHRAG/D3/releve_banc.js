// GR-D3 : releve SANS TEXTE d'un retour CC-2 de C8 (banc sans modele). Fonction pure, sans dependance : peut etre recopiee dans un noeud de code.
// Ne rend que des vocabulaires fermes, des codes d'identifiant, des noms de champs, des comptes, des types et des booleens.
// Toute valeur hors forme devient 'non_conforme'. Option A (D-273) : options de reponse de 8 mots ou plus, par question rendue.
'use strict';
const SEUIL = 8;
// copie de recopie_v04.js (§2.2) ; egalite controlee par les tests
const mots = s => String(s).normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu, '').toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').split(/[^a-z0-9]+/).filter(Boolean);

const CAPACITES = ['eos.consulter', 'eos.exercices'];
const STATUTS = ['ok', 'partiel', 'vide', 'refus', 'indisponible', 'erreur'];
const ACTIONS = ['silence', 'sans_cause', 'question', 'explication', 'exercice', 'rien_a_proposer', 'renvoi_secteur'];
const MANQUES = ['version', 'capacite_inconnue', 'membre_invalide', 'liste_invalide', 'identifiant_invalide', 'nombre_invalide', 'lieu_invalide', 'cause_invalide', 'intention_invalide', 'symptome_invalide', 'question_invalide',
  'lecture_impossible', 'resultat_absent', 'silence', 'sans_cause', 'fiche_exercice_absente', 'aucun_exercice_pour_cette_cause'];
const CHAMPS_PRESCRIPTION = ['nom', 'consigne', 'dispositif', 'critere_reussite', 'variante_facile', 'variante_difficile', 'lieu', 'duree_min'];
const ID = /^[A-Z]{1,3}(-[A-Z0-9]{2,12}){1,3}$/;
const LEVIER = /^LV(_[A-Z0-9]{1,12}){1,4}$/;
const NOM_CHAMP = /^[a-z_]{1,30}$/;
const BANC = /^B[CR]-[0-9]{1,2}$/;

const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liste = v => (Array.isArray(v) ? v : []);
const parmi = (v, l) => (v === null || v === undefined ? null : (l.includes(v) ? v : 'non_conforme'));
const forme = (v, re) => (v === null || v === undefined ? null : (typeof v === 'string' && re.test(v) ? v : 'non_conforme'));
const entier = v => (v === null || v === undefined ? null : (Number.isInteger(v) ? v : 'non_conforme'));
const booleen = v => (v === null || v === undefined ? null : (typeof v === 'boolean' ? v : 'non_conforme'));
// BC-14 : classe fermee de l'erreur de lecture. 'simulation' = la fonction absente de la simulation « indisponible » de C8 est nommee ; tout le reste est 'autre'. Aucun texte rendu.
const classeErreur = e => (e === null || e === undefined ? null : (typeof e === 'string' && e.includes('nils_banc_fonction_absente') ? 'simulation' : 'autre'));
const commenceParBanc = c => Array.isArray(c) && c[0] === 'banc';
const plein = v => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length);
const typeDe = v => (v === null ? 'nul' : Array.isArray(v) ? 'tableau' : typeof v === 'undefined' ? 'absent' : typeof v);
const drapeau = v => ({ type: typeDe(v), valeur: typeof v === 'boolean' ? v : null });

// GR-D3-REL (E-1) : classe fermee du membre, cherchee dans tout le retour (valeurs et noms de cles). Aucune valeur rendue. Priorite : autre, banc, absent.
const CLE_MEMBRE = /membre/i;
const MEMBRE_BANC = /^banc-[a-z0-9-]{1,40}$/;
const HEXA_64 = /[0-9a-f]{64}/i;   // 64 caracteres ou plus
const JETON_PILOTE = /(^|[^A-Za-z0-9])pilote-[a-z0-9]/i;
const JETONS_BANC = s => [...s.matchAll(/(?:^|[^A-Za-z0-9])(banc-[a-z0-9])/gi)].map(m => m[1]);
function classeMembre(retour) {
  let autre = false, banc = false;
  const chaine = s => { if (HEXA_64.test(s) || JETON_PILOTE.test(s)) autre = true; for (const j of JETONS_BANC(s)) { if (j === j.toLowerCase()) banc = true; else autre = true; } };
  const voir = v => {
    if (typeof v === 'string') chaine(v);
    else if (Array.isArray(v)) v.forEach(voir);
    else if (estObjet(v)) for (const [k, x] of Object.entries(v)) {
      chaine(k);
      if (CLE_MEMBRE.test(k) && x !== null && x !== undefined) { if (typeof x === 'string' && MEMBRE_BANC.test(x)) banc = true; else autre = true; }
      voir(x);
    }
  };
  voir(retour);
  return autre ? 'autre' : (banc ? 'banc' : 'absent');
}
// aucune valeur rendue ne porte un jeton de membre, quelle que soit sa casse
const ident = v => (typeof v === 'string' && (JETON_PILOTE.test(v) || JETONS_BANC(v).length) ? 'non_conforme' : forme(v, ID));

// GR-D3-REL (E-2) : observations par prescription (GR-D3-LEC §1.2). Liste fermee de seize noms ; un nom hors liste est compte, jamais rendu.
// Ce sont des observations : le releve ne juge pas un cas.
const HISTORIQUES = ['acquis (2 derniers résultats réussis)', 'réussi une fois, à confirmer', 'en cours, critère pas encore atteint', 'déjà offert, pas de résultat', 'jamais essayé'];
const estChaine = v => typeof v === 'string';
const dans = l => v => l.includes(v);
const listeDans = l => v => Array.isArray(v) && v.every(x => l.includes(x));
const materielListe = listeDans(['tees', 'club', 'miroir', 'metronome', 'plusieurs_balles', 'marqueur_face']);
const FORMES_PRESCRIPTION = {
  nom: estChaine, consigne: estChaine, dispositif: estChaine, critere_reussite: estChaine, variante_facile: estChaine, variante_difficile: estChaine,
  lieu: listeDans(['green', 'practice', 'maison', 'parcours']),
  duree_min: v => Number.isInteger(v),
  id: v => estChaine(v) && ID.test(v),
  rang: v => Number.isInteger(v),
  variante_choisie: dans(['facile', 'standard', 'difficile']),
  historique: dans(HISTORIQUES),
  materiel: v => estChaine(v) || materielListe(v),
  niveau: listeDans(['debutant', 'intermediaire', 'confirme']),
  liberte: v => v === 'fond_garde',
  source: v => v === 'kg_exercice',
};
const CLES_PRESCRIPTION = Object.keys(FORMES_PRESCRIPTION);
const CONSTANTES = ['liberte', 'source'];   // seules pour lesquelles absent ou nul sort de la forme
function observerPrescription(p) {
  if (!estObjet(p)) return { element: 'non_conforme', cles: [], cles_hors_liste: 0, valeurs_hors_forme: [] };
  const presentes = Object.keys(p);
  const horsForme = k => {
    const v = presentes.includes(k) ? p[k] : undefined;
    if ((v === null || v === undefined) && !CONSTANTES.includes(k)) return false;
    return !FORMES_PRESCRIPTION[k](v);
  };
  const cles = presentes.filter(k => CLES_PRESCRIPTION.includes(k)).sort();
  return { element: 'objet', cles, cles_hors_liste: presentes.length - cles.length, valeurs_hors_forme: CLES_PRESCRIPTION.filter(horsForme).sort() };
}

function releverQuestion(r) {
  const options = liste(r.reponses).map(o => (estObjet(o) ? o : {}));
  const longue = o => typeof o.reponse === 'string' && mots(o.reponse).length >= SEUIL;
  return {
    question_id: ident(r.question_id),
    questions_restantes: entier(r.questions_restantes),
    libelle_8_mots_ou_plus: typeof r.libelle === 'string' && mots(r.libelle).length >= SEUIL,
    options: options.length,
    options_sans_texte: options.filter(o => typeof o.reponse !== 'string' || o.reponse === '').length,
    options_8_mots_ou_plus: options.filter(longue).length,
    options_8_mots_ou_plus_dans_les_six_premieres: options.slice(0, 6).filter(longue).length,   // « Sortie » garde les six premieres
    options_8_mots_ou_plus_avec_cause: options.filter(o => longue(o) && liste(o.causes).length > 0).length,
    causes_par_option: options.map(o => ({ longue: longue(o), causes: liste(o.causes).map(c => ident(c)) })),
  };
}

// chaines hors des trois conteneurs portant une suite de SEUIL mots d'un conteneur (les suites plus courtes ne sont pas detectees)
function fuites(c) {
  const chaines = (v, f) => { if (typeof v === 'string') f(v); else if (Array.isArray(v)) v.forEach(z => chaines(z, f)); else if (estObjet(v)) Object.values(v).forEach(z => chaines(z, f)); };
  const fen = new Set();
  chaines([c.resultat, c.explications, c.prescriptions], s => { const t = mots(s); for (let i = 0; i + SEUIL <= t.length; i++) fen.add(t.slice(i, i + SEUIL).join(' ')); });
  let n = 0;
  chaines([c.sources, c.manques, c.trace, c.actions, c.variantes, c.suggestions, c.exemples, c.texte_valide], s => { const t = mots(s); for (let i = 0; i + SEUIL <= t.length; i++) if (fen.has(t.slice(i, i + SEUIL).join(' '))) { n++; break; } });
  return n;
}

function relever(cas, cc2) {
  const tete = { cas: forme(cas, BANC) };
  if (!estObjet(cc2)) return { ...tete, retour: 'non_conforme', type: typeDe(cc2), membre: classeMembre(cc2) };
  const r = estObjet(cc2.resultat) ? cc2.resultat : null;
  const rangs = Array.isArray(cc2.resultat) ? cc2.resultat : null;
  const ex = r && estObjet(r.exercice) ? r.exercice : null;
  const trace = estObjet(cc2.trace) ? cc2.trace : {};
  const sources = liste(cc2.sources);
  return {
    ...tete,
    retour: 'lu',
    capacite: parmi(cc2.capacite, CAPACITES),
    statut: parmi(cc2.statut, STATUTS),
    action: r ? parmi(r.action, ACTIONS) : null,
    manques: liste(cc2.manques).map(m => parmi(m, MANQUES)),
    couverture: parmi(cc2.couverture, ['suffisante', 'aucune']),
    trace: { etape: parmi(trace.etape, ['contrat', 'lecture', 'fin']), lecture_seule: booleen(trace.lecture_seule), appels_llm: entier(trace.appels_llm), ecritures: entier(trace.ecritures), erreur_presente: plein(trace.erreur), erreur_classe: classeErreur(trace.erreur), chaine_commence_par_banc: commenceParBanc(trace.chaine) },
    resultat: { type: typeDe(cc2.resultat), cles: r ? Object.keys(r).map(k => forme(k, NOM_CHAMP)).sort() : null },
    question: r && r.action === 'question' ? releverQuestion(r) : null,
    cause: r ? ident(r.cause) : null,
    etat_cause: r ? parmi(r.etat_cause, ['possible', 'renforcee']) : null,
    hypothese_prudente: r ? booleen(r.hypothese_prudente) : null,
    exercice: ex ? { id: ident(ex.id),variante: parmi(ex.variante, ['facile', 'standard', 'difficile']) } : null,
    autres_candidats: r ? entier(r.autres_candidats) : null,
    leviers: r && Array.isArray(r.leviers) ? r.leviers.map(l => forme(l, LEVIER)) : null,
    exercice_disponible: r ? booleen(r.exercice_disponible) : null,
    liste: rangs ? rangs.map(x => ({ id: ident((x || {}).exercice_id),rang: entier((x || {}).rang) })) : null,
    membre: classeMembre(cc2),
    prescriptions_type: typeDe(cc2.prescriptions),
    prescriptions: liste(cc2.prescriptions).map(p => ({ id: ident((p || {}).id),champs_remplis: CHAMPS_PRESCRIPTION.filter(k => plein((p || {})[k])), ...observerPrescription(p) })),
    sources: sources.map(z => {
      const s = estObjet(z) ? z : {};
      return { id: ident(s.id),publique: drapeau(s.publique), restitution_autorisee: drapeau(s.restitution_autorisee), cles: Object.keys(s).map(k => forme(k, NOM_CHAMP)).sort(), champs: Array.isArray(s.champs) ? s.champs.map(c => forme(c, NOM_CHAMP)) : null };
    }),
    comptes: { sources: sources.length, prescriptions: liste(cc2.prescriptions).length, explications: liste(cc2.explications).length, actions: liste(cc2.actions).length, variantes: liste(cc2.variantes).length, exemples: liste(cc2.exemples).length },
    chaines_hors_conteneurs_avec_suite_de_8: fuites(cc2),
  };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { relever, mots, SEUIL, CHAMPS_PRESCRIPTION };
