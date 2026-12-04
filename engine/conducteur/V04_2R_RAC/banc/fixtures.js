// RAC-D — retours CC-2 INVENTÉS (fixture: true), d'après QUAL-RAC-Q1 §2. Aucun nom réel, aucune donnée réelle, aucun texte du graphe.
// La forme de « resultat » du Mérite est PROVISOIRE (inconnue : RAC-L1, RAC-M1). Le banc ne filtre rien : il rend la fixture désignée par le scénario.
'use strict';
const jour = n => new Date(Date.parse(new Date().toISOString().slice(0, 10) + 'T12:00:00Z') + n * 864e5);
const iso = n => jour(n).toISOString().slice(0, 10);
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const enClair = n => { const d = jour(n); return d.getUTCDate() + ' ' + MOIS[d.getUTCMonth()]; };

const sources = (o) => [{ type: 'fixture', nom: 'source inventée du banc', base: 'banc', lu_le: iso(0), lecture_seule: true, restitution_autorisee: true, ...(o || {}) }];
const cc2 = (statut, o) => ({ statut, fiabilite: 'forte', couverture: 'complete', sources: sources(), limites: [], manques: [], conclusions_autorisees: [], conclusions_interdites: [], trace: { modele: null, tokens_in: 0, tokens_out: 0, duree_ms: 5, ecritures: 0 }, fixture: true, ...(o || {}) });
const calendrier = (texte, total, o) => ({ cc2: cc2('ok', { resultat: { total, filtres: { membre: 'banc-r01' } }, texte_valide: { texte, choix: [] }, ...(o || {}) }) });

const CAL = {
  prochaine: () => calendrier(`Ta prochaine compétition publiée est le Trophée Zéphyrine, au Golf de Valmorin, le ${enClair(9)}.`, 1),
  r01: () => calendrier(`Tes compétitions publiées : Trophée Zéphyrine le ${enClair(9)}, Coupe des Lunaisons le ${enClair(23)}, Grand Prix des Ajoncs-Fictifs le ${enClair(40)}.`, 3),
  dept33: () => calendrier('Dans le 33 : Open des Brumes-Basses et Coupe Sénior Hélianthe.', 2),
  dept92: () => calendrier('Dans le 92 : Challenge Orvalis.', 1),
  vide: () => ({ cc2: cc2('vide', { resultat: { total: 0, filtres: { membre: 'banc-r01' } }, texte_valide: { texte: 'Je ne trouve aucune épreuve correspondante dans les calendriers publiés.', choix: [] } }) }),
  indisponible: () => ({ cc2: { statut: 'indisponible', fixture: true }, motif: 'cible_nulle' }),
  erreur: () => ({ cc2: { statut: 'erreur', fixture: true }, motif: 'panne_simulee' }),
  refus: () => ({ cc2: { statut: 'refus', fixture: true, limites: ['identite_non_prouvee'] }, motif: 'identite_non_prouvee' }),
  // forme du motif telle que lue par « Sortie » ; le contrôle lui-même est dans « Appels », dont la définition n'est pas disponible
  identiteIncoherente: () => ({ cc2: { statut: 'refus', fixture: true }, identite_controle: 'incoherente', motif: 'identite:incoherente' }),
  melange: () => ({ cc2: { statut: 'refus', fixture: true }, motif: 'melange_fixture_reel' })
};

const carte = (o) => ({ cc2: cc2((o || {}).statut || 'ok', { resultat: {
  contrat: { nom: 'nils.m2.carte', version: '1.0.0' }, date_analysee: iso(-6), fiabilite: 'forte', perimetre: 'club',
  tours: [{ tour_num: 1, date: iso(-6), nb_trous: 18, score_brut: 91, parcours: { par: 72 }, trous: { numeros_releves: [] } }],
  qualite: { habitudes_suffisantes: true, nb_habitudes: 8 }, chiffres_citables: [{ id: 'K1', texte: '+4,2', unite: 'points d\'index' }],
  cles: { K4: { disponibilite: 'disponible', faits: { sentinelle_hors_citables: 37, sans_double_autorise: false } } }, conclusions_interdites: ['sans double'] } }) });
const DATA = {
  carte, vide: () => ({ cc2: cc2('vide', { resultat: null }) }), indisponible: () => ({ cc2: { statut: 'indisponible', fixture: true }, motif: 'objets_absents' }),
  neuf: () => ({ cc2: cc2('ok', { resultat: { contrat: { nom: 'nils.m2.carte', version: '1.0.0' }, date_analysee: iso(-20), fiabilite: 'moyenne', neuf_trous: true, tours: [{ tour_num: 1, date: iso(-20), nb_trous: 9, score_brut: 47, parcours: { par: 36 }, trous: { numeros_releves: [] } }], index_joue: { disponibilite: 'missing_9_holes_reference' }, chiffres_citables: [] } }) }),
  autre: () => ({ cc2: cc2('ok', { resultat: { note: 'résultat inventé de banc' } }) })
};
const MERITE = {
  situation: () => ({ cc2: cc2('ok', { resultat: { provisoire: true }, texte_valide: { texte: 'Au Mérite, tu es au rang 412 avec 117,5 points.', choix: [] } }) }),
  vide: () => ({ cc2: cc2('vide', { resultat: { provisoire: true }, texte_valide: { texte: 'Je ne trouve pas de situation au Mérite pour toi.', choix: [] } }) }),
  indisponible: () => ({ cc2: { statut: 'indisponible', fixture: true }, motif: 'cible_nulle' })
};
// EOS : connaissance remplacée par un résultat vide (aucun texte de source)
const EOS = () => ({ cc2: cc2('vide', { resultat: { passages: [] } }) });

// « Appels » du banc : o = { calendrier, data, merite } (fonctions). Cible non fournie : « indisponible » (cible nulle).
const appels = o => (ap) => {
  const p = o || {};
  if (ap.competence === 'calendrier') return (p.calendrier || (ap.capacite === 'calendrier.prochaines_epreuves' ? CAL.prochaine : CAL.dept33))(ap);
  if (ap.competence === 'data') return (p.data || (ap.capacite === 'data.analyse_carte' ? DATA.carte : DATA.autre))(ap);
  if (ap.competence === 'merite') return (p.merite || MERITE.indisponible)(ap);
  if (ap.competence === 'eos') return (p.eos || EOS)(ap);
  return { cc2: { statut: 'indisponible', fixture: true }, motif: 'cible_nulle' };
};

module.exports = { CAL, DATA, MERITE, EOS, appels, cc2, sources, calendrier, iso, enClair };
