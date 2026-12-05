// NILS — INT-D1 (preparation/SOURCES/SRC-INT_integration.md §1.2, D-1 à D-5) : raccord entre une enveloppe et la Passerelle de consultation de CORE.
// Module PUR, CommonJS, sans dépendance, sans réseau. Ne modifie jamais ses entrées. AUCUN nœud ne l'appelle encore.
// « identite » est l'objet scellé par le SERVEUR : le compte n'est lu nulle part ailleurs (ni message, ni paramètres, ni modèle, ni session_id).
// Le module ne peut pas authentifier : il fait confiance à l'objet que le code serveur lui remet (B4, entrée authentifiée : à construire).
'use strict';
const VERSION_RACCORD = 'nils.passerelle.raccord@2';

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const copie = v => JSON.parse(JSON.stringify(v));
const a = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const RE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Catalogue v1.1 (migrations corrigées de CORE, 04/12/2026, non appliquées) : fonctions ouvertes par la porte et leur mode.
// « requete » n'y est plus (M2). Ces noms sont des entrées de la Passerelle, pas des codes de capacités.
const CATALOGUE = Object.freeze({
  fanzone: Object.freeze({
    L: Object.freeze(['calendrier', 'analyse_carte', 'referentiels', 'mes_fiches', 'merite_contexte', 'index_joue', 'index_par_mois', 'index_par_type', 'classements',
      'points_merite', 'mes_tournois', 'mes_tournois_bilan', 'evolution', 'evolution_parties', 'forme_moment', 'analyse_epreuve', 'aller_retour_tournoi',
      'gros_trous', 'cout_gros_trous', 'tour1_tour2', 'ou_je_perds', 'repere_index', 'referentiel_carte_score', 'dossier_epreuve', 'lecture_contexte']),
    A: Object.freeze(['merite', 'dossier', 'carte_tour', 'records', 'repartition_scores', 'zone_score', 'lecture_index', 'trajet_index', 'dossier_joueur']),
  }),
});
const ouverte = f => CATALOGUE.fanzone.L.includes(f) || CATALOGUE.fanzone.A.includes(f);

// Clés d'identité refusées à TOUTE profondeur des paramètres (D-2 ; SRC-REV A.2 : la porte ne filtre que le premier niveau).
const CLES_IDENTITE = new Set(['membre', 'membre_id', 'membre_eos', 'joueur', 'joueur_id', 'user_id', 'compte', 'fiche', 'contexte', 'identite', 'session_id', 'session_fanzone', 'sujet_id', 'fanzone_uuid']);
const cleIdentite = k => { const c = String(k).toLowerCase(); return CLES_IDENTITE.has(c) || c.startsWith('p_'); };
function porteIdentite(v, profondeur = 0) {
  if (profondeur > 20) throw new Error('profondeur');
  if (Array.isArray(v)) return v.some(z => porteIdentite(z, profondeur + 1));
  if (!isObj(v)) return false;
  return Object.keys(v).some(k => cleIdentite(k) || porteIdentite(v[k], profondeur + 1));
}

// ---- formes des valeurs (clés connues par le catalogue FanZone du paquet CORE) ----
const dateReelle = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const nombre = v => typeof v === 'number' && Number.isFinite(v);
const FORMES = {
  date: dateReelle, debut: dateReelle, fin: dateReelle,
  saisons: v => Array.isArray(v) && v.every(n => Number.isInteger(n) && n >= 2000 && n <= 2100),
  portee: v => typeof v === 'string' && /^[a-z0-9_]{1,30}$/.test(v),
  index_vise: nombre, index_declare: nombre, index_depart: nombre
};

// ---- capacités (CC-1) vers entrées du catalogue (SRC-INT §1.1). Les noms du catalogue ne sont pas des codes de capacités. ----
// « calendrier » et « dossier » : liste des arguments non établie ici ; elle vient de config.cles_calendrier / config.cles_dossier (constantes de code), vide par défaut.
function route(demande, config) {
  const c = demande.capacite;
  if (typeof c !== 'string') return null;
  if (/^calendrier\.[a-z0-9_]{1,60}$/.test(c)) return { fonction: 'calendrier', cles: config.cles_calendrier || [] };
  switch (c) {
    case 'data.analyse_carte': return { fonction: 'analyse_carte', cles: ['date'] };
    case 'data.ou_je_perds': return { fonction: 'ou_je_perds', cles: ['saisons'] };
    case 'data.repartition_scores': return { fonction: 'repartition_scores', cles: ['debut', 'fin', 'portee'] };
    case 'data.dossier': return { fonction: 'dossier', cles: config.cles_dossier || [] };
    case 'data.lecture_index':
      return demande.fonction === 'trajet_index'
        ? { fonction: 'trajet_index', cles: ['index_vise', 'index_depart'] }
        : { fonction: 'lecture_index', cles: ['debut', 'fin', 'portee', 'index_vise', 'index_declare'] };
    case 'merite.interroger': return { fonction: 'merite', merite: true };
    default: return null;
  }
}

const non = (statut, motif) => ({ entree: null, refus: { statut, motif } });

// identite : objet scellé par le serveur (CC-1/CC-2 §3). demande : { capacite, parametres, fonction? } ; « demande.fonction » n'est lu que pour data.lecture_index.
// « parametres.message » (texte du joueur) n'est jamais transmis. config : constantes de code { cles_calendrier?, cles_dossier?, fiche_merite_soi? }.
// Rendu : { entree: { base, compte, fonction, args }, refus: null } ou { entree: null, refus: { statut, motif } }. Refus : AUCUNE entrée.
function construireEntree(identite, demande, config = {}) {
  try {
    if (!isObj(identite) || identite.mode !== 'compte_pilote' || identite.data_autorisee !== true
      || typeof identite.verifiee_par !== 'string' || identite.verifiee_par.trim() === ''
      || typeof identite.compte !== 'string' || !RE_UUID.test(identite.compte)) return non('refus', 'identite_non_prouvee');
    if (!isObj(demande)) return non('refus', 'demande_invalide');
    const p = demande.parametres === undefined ? {} : demande.parametres;
    if (!isObj(p)) return non('refus', 'parametre_invalide');
    const { message, ...params } = p;
    if (porteIdentite(params)) return non('refus', 'identite_fournie_refusee');
    const r = route(demande, config);
    if (!r || !ouverte(r.fonction)) return non('indisponible', 'capacite_sans_entree');
    let args;
    if (r.merite) {
      // RAC-A1c §4 : exactement { sujet: 'soi', nature: 'situation' } ; la fiche est une constante de code, non établie à ce jour (F4 absent).
      if (Object.keys(params).sort().join(',') !== 'nature,sujet' || params.sujet !== 'soi' || params.nature !== 'situation') return non('refus', 'parametre_hors_liste');
      const f = config.fiche_merite_soi;
      if (!isObj(f) || porteIdentite(f)) return non('indisponible', 'fiche_merite_non_etablie');
      args = { fiche: copie(f) };
    } else {
      const presentes = Object.keys(params).filter(k => params[k] !== undefined && params[k] !== null);
      if (presentes.some(k => !r.cles.includes(k))) return non('refus', 'parametre_hors_liste');
      args = {};
      for (const k of r.cles) {
        if (!presentes.includes(k)) continue;
        if (a(FORMES, k) && !FORMES[k](params[k])) return non('refus', 'parametre_invalide');
        args[k] = copie(params[k]);
      }
    }
    return { entree: { base: 'fanzone', compte: identite.compte, fonction: r.fonction, args }, refus: null };
  } catch (e) { return non('refus', 'construction_impossible'); }
}

// ---- retour de la Passerelle vers CC-2 (SRC-INT §1.2, tableau) ----
const REFUS_IDENTITE = new Set(['compte_non_autorise', 'identite_fournie_refusee', 'compte_invalide', 'membre_invalide']);
const defautRaccord = c => ['fonction_non_ouverte', 'base_inconnue', 'fonction_invalide', 'arguments_invalides', 'arguments_trop_longs', 'emb_invalide'].includes(c);
const codeSql = c => /^(?=.*\d)[0-9A-Z]{5}$/.test(c);
const STATUTS_FERMES = new Set(['aucune_fiche_liee', 'fonction_non_ouverte']);
const STATUTS_DONNEES = new Set(['ok', 'partiel', 'vide']);
const BASES = { fanzone: 'fanzone_production', eos: 'eos_production' };
const textes = v => Array.isArray(v) ? v.filter(z => typeof z === 'string') : [];

function sansDonnees(statut, motif, contexte, trace, extra) {
  return { cc2: { statut, resultat: null, sources: [], fiabilite: null, couverture: 'aucune', limites: [motif], conclusions_autorisees: [], conclusions_interdites: [],
    trace: { raccord: VERSION_RACCORD, ...(trace || {}) }, fixture: !!(isObj(contexte) && contexte.fixture === true) }, motif, ...(extra || {}) };
}
const identiteRefusee = (motif, contexte, trace, extra) => sansDonnees('refus', motif, contexte, trace, { essai_autorise: false, ...(extra || {}) });

// Retour CC-2 d'un refus de « construireEntree » (aucun appel n'a eu lieu).
function refusVersCC2(refus, contexte) {
  const r = isObj(refus) ? refus : { statut: 'refus', motif: 'construction_impossible' };
  return sansDonnees(r.statut === 'indisponible' ? 'indisponible' : 'refus', String(r.motif), contexte, {});
}

// Membres rendus par la base aux emplacements connus : resultat.membre, resultat.filtres.membre, resultat.kg.membre (forme réelle inconnue).
function membresRendus(r) {
  if (!isObj(r)) return [];
  return [r, r.filtres, r.kg].filter(o => isObj(o) && a(o, 'membre')).map(o => o.membre);
}
const memeCompte = (rendu, entree) => typeof rendu === 'string' && (entree.base === 'fanzone' ? rendu.toLowerCase() === entree.compte.toLowerCase() : rendu === entree.compte);
const vide = r => r === '' || (Array.isArray(r) && r.length === 0) || (isObj(r) && Object.keys(r).length === 0);

// sortie : retour de la Passerelle. entree : celle rendue par « construireEntree » (le compte comparé est celui ENVOYÉ).
// contexte : { fixture: booléen, lu_le: 'AAAA-MM-JJ…', restitution_autorisee: booléen, classer(resultat) -> { statut: 'ok'|'partiel'|'vide', fiabilite?, couverture?, limites?, conclusions_autorisees?, conclusions_interdites? },
//   identite_imposee_porte?: constante serveur, fermée par défaut (INT-C1 §3 ; D-458 : accordée à titre révisable, quatre conditions, sous l'avis unique) ; base fanzone, fonction calendrier seulement }.
// Le champ « message » de la Passerelle (texte d'erreur SQL) n'est jamais lu.
function versCC2(sortie, entree, contexte) {
  try {
    if (!isObj(entree) || !BASES[entree.base] || typeof entree.compte !== 'string' || entree.compte === '' || typeof entree.fonction !== 'string'
      || !isObj(contexte) || typeof contexte.fixture !== 'boolean' || !/^\d{4}-\d{2}-\d{2}/.test(String(contexte.lu_le))) return sansDonnees('indisponible', 'raccord_incomplet', contexte, { defaut_raccord: true });
    const calendrier = entree.fonction === 'calendrier';
    const trace = { base: entree.base, fonction: entree.fonction };
    if (!isObj(sortie)) return sansDonnees('indisponible', calendrier ? 'calendrier_indisponible' : 'retour_non_reconnu', contexte, { ...trace, code: 'retour_illisible' });
    if (sortie.mode === 'L' || sortie.mode === 'A') trace.mode = sortie.mode;
    if (nombre(sortie.duree_ms)) trace.duree_ms = sortie.duree_ms;
    if (sortie.fixture === true && contexte.fixture !== true) return sansDonnees('refus', 'melange_fixture_reel', contexte, trace);

    if (sortie.ok !== true) {
      const c = typeof sortie.erreur === 'string' ? sortie.erreur : '';
      if (REFUS_IDENTITE.has(c)) return identiteRefusee(c, contexte, { ...trace, code: c });
      if (defautRaccord(c)) return sansDonnees('indisponible', c, contexte, { ...trace, code: c, defaut_raccord: true });
      const panne = c === 'base_indisponible' || codeSql(c);
      const code = panne || c === 'inconnue' || c === 'reponse_illisible' ? c : 'code_inconnu';
      return sansDonnees('indisponible', calendrier ? 'calendrier_indisponible' : (panne ? 'base_indisponible' : 'retour_non_reconnu'), contexte, { ...trace, code });
    }

    if (sortie.base !== entree.base || sortie.fonction !== entree.fonction) return sansDonnees('indisponible', 'retour_incoherent', contexte, { ...trace, defaut_raccord: true });
    const r = sortie.resultat;
    const membres = membresRendus(r);
    if (!membres.every(m => memeCompte(m, entree))) return identiteRefusee('identite:incoherente', contexte, trace, { identite_controle: 'incoherente' });
    if (isObj(r) && STATUTS_FERMES.has(r.statut)) return sansDonnees('indisponible', r.statut, contexte, trace);
    if (r === undefined || r === null) return sansDonnees('indisponible', 'retour_sans_resultat', contexte, trace);

    let k, imposee = false;
    if (vide(r)) k = { statut: 'vide' };
    else {
      // Calendrier : sans membre rendu, le contrôle de fiche (D-3) est impossible ; rien n'est servi,
      // sauf drapeau serveur ouvert (INT-C1 §4.1) : identité imposée par la porte, ce qui n'est PAS une preuve par le retour.
      if (calendrier && membres.length === 0) {
        const perimetre = isObj(entree.args) ? entree.args.perimetre : undefined;
        // « resultat.contexte » avec un périmètre : témoin qu'un membre a été reçu par la base, pas lequel.
        imposee = entree.base === 'fanzone' && contexte.identite_imposee_porte === true && sortie.mode === 'L' && isObj(r)
          && (!(typeof perimetre === 'string' && perimetre !== '') || isObj(r.contexte));
        if (!imposee) return sansDonnees('indisponible', 'identite_non_controlee', contexte, trace, { identite_controle: 'impossible' });
      }
      k = typeof contexte.classer === 'function' ? contexte.classer(copie(r)) : null;
      if (!isObj(k) || !STATUTS_DONNEES.has(k.statut)) return sansDonnees('indisponible', 'classement_absent', contexte, { ...trace, defaut_raccord: true });
    }
    const source = { type: 'passerelle', nom: entree.fonction, base: contexte.fixture ? 'fixture' : BASES[entree.base], lu_le: String(contexte.lu_le),
      lecture_seule: true, fixture: contexte.fixture, restitution_autorisee: contexte.restitution_autorisee === true };
    return { cc2: {
      statut: k.statut, resultat: copie(r), sources: [source],
      fiabilite: ['forte', 'moyenne', 'faible'].includes(k.fiabilite) ? k.fiabilite : null,
      couverture: ['suffisante', 'partielle', 'aucune'].includes(k.couverture) ? k.couverture : 'aucune',
      limites: textes(k.limites), conclusions_autorisees: textes(k.conclusions_autorisees), conclusions_interdites: textes(k.conclusions_interdites),
      trace: { raccord: VERSION_RACCORD, ...trace }, fixture: contexte.fixture
    }, motif: null, ...(membres.length ? { identite_controle: 'coherente' } : imposee ? { identite_controle: 'imposee_par_porte' } : {}) };
  } catch (e) { return sansDonnees('indisponible', 'raccord_exception', contexte, { defaut_raccord: true }); }
}

module.exports = { VERSION_RACCORD, CATALOGUE, construireEntree, versCC2, refusVersCC2 };
