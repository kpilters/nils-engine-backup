// NILS — Conducteur v0.3.2-mem (RECETTE E1) — Mémoire (delta et mesures). S'intercale après « Sortie » (inchangée, v0.3.1).
// 1. Oubli de session : les références L…/E… que le modèle déclare dans « oubli_session » sont traduites PAR LE CODE en décisions de nature « refus » (id « oubli:… », sans aucun texte du carnet).
//    Au tour suivant, « Préparer la rédaction » retire ces informations avant toute transmission au modèle, à chaque lecture, tant que la session dure.
// 2. Mesures agrégées et non sensibles (comptes, tailles, jetons estimés) dans le journal et les traces ; motifs normalisés des lectures refusées ou indisponibles. Aucun texte du carnet, aucun jeton.
// 3. Versions : la Sortie d'origine déclare v0.3.1 ; les versions de cette copie sont rendues ici.
const s = $input.first().json;
const essai = f => { try { return f(); } catch (e) { return null; } };
const m = essai(() => $('Appels (initial)').first().json.memoire) || null;
const mt = essai(() => $('Préparer').first().json.memoire_tour) || null;
const voulu = essai(() => $('Lecture mémoire (décision)').first().json.memoire_actif) === true;
const VERSIONS = { conducteur: 'nils.conducteur@0.3.2-mem', appels: 'nils.conducteur.appels@0.1.13-mem', memoire: 'nils.memoire.lecture@0.1', bloc_memoire_sha256: '1f5664302bf7727a6abc2faa9ba401001686d6f182e31adc14051924124ae785' };
if (!m && !voulu) return [{ json: { ...s, journal: { ...s.journal, lecture: { ...(s.journal || {}).lecture, versions: { ...(((s.journal || {}).lecture || {}).versions || {}), ...VERSIONS } } }, traces: { ...s.traces, versions: { ...((s.traces || {}).versions || {}), ...VERSIONS } } } }];
const x = $('Comprendre et sélectionner').first().json;
const c = m ? (m.cc2 || {}) : {};
const statut = mt ? mt.statut : (['ok', 'vide', 'refus', 'indisponible', 'erreur'].includes(c.statut) ? c.statut : 'erreur');
const motif = mt ? mt.motif : (m && m.motif ? String(m.motif).split(':')[0].slice(0, 40) : null);
const r = (c.resultat && typeof c.resultat === 'object') ? c.resultat : null;
const nl = a => Array.isArray(a) ? a.length : 0;
const brutL = r ? nl((r.fiche || {}).lignes) + nl((r.compte || {}).lignes) : 0, brutE = r ? nl((r.fiche || {}).engagements) + nl((r.compte || {}).engagements) : 0;
const v = essai(() => $('Contrôle du conducteur').first(0, 1).json) || essai(() => $('Contrôle du conducteur').first(0, 0).json) || {};
const outil = v.bloc_outil && v.bloc_outil.input && typeof v.bloc_outil.input === 'object' ? v.bloc_outil.input : null;
const refs = mt && mt.refs ? mt.refs : {};
const valides = l => [...new Set((Array.isArray(l) ? l : []).filter(z => typeof z === 'string' && Object.prototype.hasOwnProperty.call(refs, z)))];
const oublis = outil ? valides(outil.oubli_session) : [];
const utilises = outil ? valides(outil.carnet_utilise) : [];
const delta = Array.isArray(s.delta) ? [...s.delta] : [];
const sceau = (x.identite || {}).data_autorisee ? ((x.identite || {}).sceau || null) : null;
const ids = [...new Set(oublis.map(z => refs[z]))].slice(0, 8);
for (const id of ids) { if (delta.some(d => d && d.id === id)) continue; const d = { op: 'decision', id, nature: 'refus', cle: 'oubli_session', bloque: [], texte: 'information écartée pour cet échange (oubli demandé)' }; if (sceau && sceau.joueur_id) d.fiche = sceau.joueur_id; delta.push(d); }
const octets = essai(() => $('Requête OpenAI (rédaction)').first(0, 0).json.empreintes.octets_requete) || null;
const sc = mt ? mt.section_caracteres : 0;
const tokens = Math.ceil(sc / 3.5);
const mesures = { lecture: statut, motif, duree_lecture_ms: mt ? mt.duree_lecture_ms : (m ? Number(m.duree_ms) || 0 : 0), transmis_au_modele: !!(mt && mt.transmis),
  fiche_presente: mt ? mt.fiche_presente : false, compte_present: mt ? mt.compte_present : false, lignes_lues: brutL, engagements_lus: brutE,
  lignes_transmises: mt ? mt.n_lignes : 0, engagements_transmis: mt ? mt.n_engagements : 0, exclus_par_oubli: mt ? mt.n_exclus : 0,
  section_caracteres: sc, jetons_estimes_carnet: tokens, part_du_contexte: octets && sc ? Math.round(sc / octets * 1000) / 1000 : null, alerte_info_1500_jetons: tokens >= 1500,
  references_utilisees: utilises.length, oublis_declares: ids.length, tours_non_consolides_fiche: mt ? mt.tnc_fiche : null, tours_non_consolides_compte: mt ? mt.tnc_compte : null };
const motifs = [];
if (!['ok', 'vide'].includes(statut)) motifs.push('memoire:lecture_' + statut + (motif ? ':' + motif : ''));
if (mesures.alerte_info_1500_jetons) motifs.push('memoire:alerte_info_carnet_1500_jetons');
if (ids.length) motifs.push('memoire:oubli_session:' + ids.length);
return [{ json: { ...s, delta, journal: { ...s.journal, motifs: [...((s.journal || {}).motifs || []), ...motifs], memoire: mesures, lecture: { ...(s.journal || {}).lecture, versions: { ...((((s.journal || {}).lecture) || {}).versions || {}), ...VERSIONS } } },
  traces: { ...s.traces, memoire: mesures, versions: { ...((s.traces || {}).versions || {}), ...VERSIONS } } } }];
