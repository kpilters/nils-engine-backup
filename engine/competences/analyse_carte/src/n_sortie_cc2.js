// NILS — Compétence DATA, analyse de carte, copie adaptée (INT-D8) — Sortie (CC-2)
// Le résultat de la fonction est normalisé au contrat nils.m2.carte v1.0.0 par le bloc d'origine, inséré à l'octet par l'assembleur.
// Lecture par la Passerelle ; ses retours sont traduits par le module INT-D1. Le texte d'erreur SQL n'est jamais lu ni recopié.
//@@MODULE_PASSERELLE@@
//@@NORMALISATION_M2@@
const a = $('Lire l\'appel (CC-1)').first().json;
const g = $('Contrôle serveur').first().json;
const base = {
  v: 1, capacite: a.capacite, requete_id: a.requete_id, sujet_id: a.sujet_id,
  resultat: null, sources: [], fiabilite: null, limites: [], manques: [], conclusions_autorisees: [], conclusions_interdites: [],
  suggestions: [], texte_valide: null, couverture: null, explications: [], exemples: [], variantes: [], prescriptions: [], actions: [],
  liberte: 'faits_gardes', fixture: g.config.fixture
};
const identite = g.identite ? { mode: g.identite.mode, verifiee_par: g.identite.verifiee_par, verifiee: true } : null;
const trace = (extra) => ({ chaine: a.chaine, identite, lecture_seule: true, appels_llm: 0, ecritures: 0, ...extra });
const fin = o => [{ json: { ...base, ...o, duree_ms: Date.now() - a.t0 } }];
if (!g.valide) return fin({ statut: g.refus.statut, manques: g.refus.manques, couverture: 'aucune', trace: trace({ etape: g.refus.etape }) });

const lu_le = new Date().toISOString();
const v = PASSERELLE.versCC2($input.first().json, g.entree, { fixture: g.config.fixture, lu_le, restitution_autorisee: g.config.restitution_autorisee, classer: () => ({ statut: 'ok' }) });
const source = extra => ({ type: 'passerelle', nom: g.entree.fonction, base: g.config.fixture ? 'fixture' : 'fanzone_production', lu_le, lecture_seule: true, fixture: g.config.fixture, restitution_autorisee: g.config.restitution_autorisee, ...extra });
const sansCarte = (statut, motif, raccord) => fin({ statut, manques: [motif], limites: [motif], sources: statut === 'refus' ? [] : [source({ disponible: false })],
  couverture: 'aucune', conclusions_interdites: ['toute analyse de carte'], trace: trace({ etape: 'lecture', raccord }) });
// Intercepté AVANT la normalisation : refus, panne, « aucune_fiche_liee », « fonction_non_ouverte » (jamais « aucune carte »).
if (v.motif !== null) return sansCarte(v.cc2.statut, v.motif, v.cc2.trace);
const r = v.cc2.resultat;
if (!r || typeof r !== 'object' || Array.isArray(r)) return sansCarte('indisponible', 'retour_non_reconnu', v.cc2.trace);

const code = (s, defaut) => typeof s === 'string' && /^[a-zA-Z0-9_]{1,60}$/.test(s) ? s : defaut;
const stc = String(r.statut || '').toLowerCase();
const src = [source({ statut_fonction: code(r.statut, null) })];
if (stc === 'erreur') return fin({ statut: 'erreur', manques: [code(r.reason_code, 'lecture_impossible')], conclusions_interdites: r.conclusions_interdites || [], sources: src, trace: trace({ etape: 'lecture', raccord: v.cc2.trace }) });
let mm;
try { mm = m2Carte(r, a.parametres.date); } catch (e) { return sansCarte('erreur', 'normalisation_impossible', v.cc2.trace); }
if (stc !== 'ok') return fin({ statut: 'vide', resultat: mm, sources: src, limites: mm.limites, conclusions_interdites: mm.conclusions_interdites, couverture: 'aucune', manques: ['aucune_carte'], trace: trace({ etape: 'fin', contrat: 'nils.m2.carte@1.0.0', raccord: v.cc2.trace }) });
const partiel = r.fiabilite === 'faible';
return fin({
  statut: partiel ? 'partiel' : 'ok', resultat: mm, sources: src, fiabilite: r.fiabilite, limites: mm.limites,
  conclusions_autorisees: ['Chiffres de resultat.chiffres_citables, tels quels', 'Faits de la carte et verdict K2 avec ses réserves', 'Pistes facultatives (pistes_facultatives), jamais en question obligatoire'],
  conclusions_interdites: mm.conclusions_interdites, suggestions: mm.pistes_facultatives,
  couverture: partiel ? 'partielle' : 'suffisante', trace: trace({ etape: 'fin', contrat: 'nils.m2.carte@1.0.0', raccord: v.cc2.trace })
});
