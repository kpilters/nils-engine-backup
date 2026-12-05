// Sortie au contrat CC-2 (v0.2). La mise en forme de « Réponse calendrier1 » est gardée telle quelle (texte_valide, garder: true).
// v0.2 : panne de nils_calendrier → statut « indisponible », sans texte ; « manques » renseignés (lieu non reconnu, club non relié…).
// INT-D5 : lecture par la Passerelle ; sources de production nommées avec « restitution_autorisee » explicite ; modèle réel tracé ; 0 écriture.
const x = $('Lire l\'appel (CC-1)').first().json;
const g = $('Contrôle serveur').first().json;
let rep = {}; try { rep = $('Réponse calendrier1').first().json || {}; } catch (e) {}
let retour = null; try { retour = $('Retour Passerelle').first().json; } catch (e) {}
let panneBanc = null; try { panneBanc = $('Panne simulée (banc)').first().json; } catch (e) {}
let appel = null; try { appel = $('Appel calendrier1').first().json; } catch (e) {}
let reponseModele = null; try { reponseModele = $('Comprendre le calendrier (OpenAI)').first().json; } catch (e) {}
let racc = null, brut = null;
if (retour && retour._raccord) { const { _raccord, ...donnees } = retour; racc = _raccord; if (racc.ok === true) brut = donnees; }
if (panneBanc) { brut = null; racc = { ok: false, statut: 'indisponible', motif: 'calendrier_indisponible', trace: {}, identite_controle: null, source: null }; }
const enPanne = !brut;
const motif = enPanne ? String((racc && racc.motif) || 'calendrier_indisponible') : null;
const refus = enPanne && !!racc && racc.statut === 'refus';
const statuts = new Set();
const estObjet = o => !!o && typeof o === 'object' && !Array.isArray(o);
const visiter = o => { if (typeof o.statut === 'string') statuts.add(o.statut); for (const v of Object.values(o)) if (estObjet(v)) visiter(v); };
if (!enPanne) visiter(brut);
// K3 (D-450, INT-C1 §6) : liste d'admission. Seules les clés nommées sortent, en valeurs simples ; tout le reste est retiré.
const simple = v => v === null || ['string', 'number', 'boolean'].includes(typeof v);
const admettre = (o, cles) => Object.fromEntries(cles.filter(k => o[k] !== undefined && (simple(o[k]) || (Array.isArray(o[k]) && o[k].every(simple)))).map(k => [k, o[k]]));
const FORMES_BLOC = [
  { liste: 'epreuves', cles: ['statut', 'total', 'couverture_jusqu_au', 'hors_couverture'], ligne: ['nom', 'date_debut', 'date_fin', 'etat', 'famille', 'age', 'genre', 'golf', 'ville', 'ligue'] },
  { liste: 'competitions', cles: ['statut', 'total'], ligne: ['nom', 'date_debut', 'date_fin', 'golf', 'lieu', 'forme_jeu', 'formule_jeu', 'nb_trous', 'nb_tours', 'departs_statut'], couverture: true },
];
const reduireBloc = o => {
  const f = FORMES_BLOC.find(x => Array.isArray(o[x.liste]));
  if (!f) return admettre(o, ['statut']);
  const r = admettre(o, f.cles);
  if (estObjet(o.fenetre)) r.fenetre = admettre(o.fenetre, ['du', 'au']);
  if (f.couverture && estObjet(o.couverture)) r.couverture = admettre(o.couverture, ['fenetre_partielle', 'publication_partielle_apres', 'calendrier_jusqu_au', 'hors_couverture', 'dernier_import']);
  r[f.liste] = o[f.liste].filter(estObjet).map(l => admettre(l, f.ligne));
  return r;
};
// Blocs de résultat aux formes établies (INT-C1 §1) : « federal », « federal_ailleurs », « club » ; à défaut, la racine.
const blocs = [];
let donnees = null, blocsNonLus = 0;
if (!enPanne) {
  const noms = ['federal', 'federal_ailleurs', 'club'].filter(k => estObjet(brut[k]));
  donnees = noms.length ? admettre(brut, ['statut', 'perimetre']) : { ...admettre(brut, ['perimetre']), ...reduireBloc(brut) };
  for (const k of noms) donnees[k] = reduireBloc(brut[k]);
  for (const chemin of noms.length ? noms : ['']) {
    const b = chemin ? donnees[chemin] : donnees;
    const liste = b.epreuves || b.competitions;
    if (!liste) { blocsNonLus++; continue; }
    // Bloc fédéral : couverture portée à plat (« couverture_jusqu_au », « hors_couverture »).
    const couverture = b.epreuves ? { calendrier_jusqu_au: b.couverture_jusqu_au, hors_couverture: b.hors_couverture } : (b.couverture || null);
    blocs.push({ chemin, total: Number(b.total ?? liste.length), n: liste.length, couverture, fenetre: b.fenetre || null, statut: b.statut || null });
  }
}
const total = blocs.reduce((s, b) => s + (Number.isFinite(b.total) ? b.total : b.n), 0);
// « Aucune trouvée » ne se dit que si chaque bloc présent a rendu sa liste.
const rechercheLue = blocs.length > 0 && blocsNonLus === 0;
const limites = [], interdites = [], manques = [];
for (const b of blocs) { const c = b.couverture || {};
  if (c.fenetre_partielle) limites.push('Fenêtre partielle' + (c.publication_partielle_apres ? ' : publication partielle après le ' + c.publication_partielle_apres : '') + (b.chemin ? ' (' + b.chemin + ')' : ''));
  if (c.calendrier_jusqu_au) limites.push('Calendrier connu jusqu au ' + c.calendrier_jusqu_au + (b.chemin ? ' (' + b.chemin + ')' : ''));
  if (c.hors_couverture) { limites.push('Demande hors de la couverture du calendrier' + (b.chemin ? ' (' + b.chemin + ')' : '')); manques.push('hors_couverture'); }
  if (c.dernier_import) limites.push('Dernier import : ' + c.dernier_import); }
const flags = Array.isArray(rep.flags) ? rep.flags : [];
const ctx = (brut && brut.contexte) || {};
if (statuts.has('lieu_club_inconnu') || flags.includes('calendrier:sans_club') || ctx.club_connu === false) manques.push('club_non_relie');
if ([...statuts].some(s => /^lieu_inconnu|lieu_non_reconnu|lieu_ambigu/.test(s))) manques.push('lieu_non_reconnu');
if (statuts.has('ligue_inconnue') || flags.includes('calendrier:ligue_inconnue')) manques.push('ligue_non_reconnue');
if (appel && appel.comprehension_ok === false || flags.includes('calendrier:comprehension_absente')) { manques.push('comprehension_absente'); limites.push('Demande non comprise par le modèle : filtres tirés des seules règles du message'); }
if (enPanne) { limites.push(motif); if (!refus) manques.push('calendrier_indisponible'); }
if (!enPanne && !rechercheLue) manques.push('bloc_non_lu');
if (total === 0 && !enPanne) interdites.push(rechercheLue ? 'Il n y a aucune compétition (seulement : aucune trouvée dans les calendriers publiés)'
  : 'Toute affirmation sur la présence ou l absence de compétitions, y compris « aucune trouvée » (résultat de recherche non lu)');
if (blocs.some(b => (b.couverture || {}).fenetre_partielle)) interdites.push('La liste est complète au-delà de la date de publication partielle');
if (enPanne) interdites.push('Toute affirmation sur le calendrier (source indisponible)');
const ok = rep.decision === 'repondu';
const statut = enPanne ? (refus ? 'refus' : 'indisponible') : (!ok ? 'erreur' : (total === 0 ? 'vide' : 'ok'));
const fiab = statut === 'ok' ? (blocs.some(b => (b.couverture || {}).fenetre_partielle) ? 'moyenne' : 'forte') : 'faible';
const maintenant = new Date().toISOString();
const fixture = g.config.fixture;
const restitution = g.config.restitution_autorisee;
const appelsModele = appel && !panneBanc ? 1 : 0;
const modele = appelsModele ? String((reponseModele && reponseModele.model) || g.config.modele) : null;
const tarif = g.config.tarif_usd_par_million;
const tokensIn = appel ? Number(appel.tokens_in) || 0 : 0, tokensOut = appel ? Number(appel.tokens_out) || 0 : 0;
const sources = [];
if (!refus) sources.push(!enPanne ? { ...racc.source, disponible: true }
  : { type: 'passerelle', nom: 'calendrier', base: fixture ? 'fixture' : 'fanzone_production', lu_le: maintenant, lecture_seule: true, fixture, restitution_autorisee: restitution, disponible: false });
if (appelsModele) sources.push({ type: 'llm', nom: 'Comprendre le calendrier (OpenAI)', base: 'openai', role: 'lecture des filtres', lu_le: maintenant, lecture_seule: true, fixture, restitution_autorisee: restitution });
// « resultat » : réduit (K3) ; ni filtres, ni membre, ni donnée brute. La nature du contrôle d'identité est dans trace.identite_controle.
// « texte_valide » est le gabarit rendu au joueur (contacts compris) : il ne doit partir vers aucun modèle (INT-C1 §6).
// AV-IDENTITE §3.2 : le compte ne sort jamais. Tout ce qui est tiré de la base ou du gabarit est repassé : le compte y est remplacé.
const reel = g.identite && typeof g.identite.compte === 'string' ? g.identite.compte : null;
const sansCompte = v => reel === null || v === null || v === undefined ? v : JSON.parse(JSON.stringify(v).replace(new RegExp(reel, 'gi'), '[identifiant]'));
const issu = sansCompte({
  resultat: enPanne ? null : { total, blocs: blocs.map(b => ({ chemin: b.chemin, total: b.total, n: b.n, fenetre: b.fenetre, statut: b.statut })), donnees },
  limites, flags, statuts: [...statuts],
  texte_valide: !enPanne && rep.reponse ? { texte: rep.reponse, garder: true, origine: 'agent v1.9.79 : Réponse calendrier1', type_reponse: rep.type_reponse || null, choix: rep.choix || [] } : null });
// AV-IDENTITE §3.3 (O-7) : aucun membre n'est rendu à l'appelant ; l'identité est imposée côté serveur (compte constant, porte).
return [{ json: { v: 1, capacite: x.appel.capacite, requete_id: x.appel.requete_id, sujet_id: x.appel.sujet_id, statut,
  resultat: issu.resultat,
  sources,
  fiabilite: fiab, limites: issu.limites, manques: [...new Set(manques)], conclusions_autorisees: total > 0 ? ['Épreuves trouvées dans les calendriers publiés : ' + total] : [], conclusions_interdites: interdites,
  suggestions: [], texte_valide: issu.texte_valide,
  couverture: enPanne ? 'aucune' : (total > 0 ? 'suffisante' : 'partielle'), explications: [], exemples: [], variantes: [], prescriptions: [], actions: [],
  trace: { chaine: [...x.appel.chaine, 'competence.calendrier'], flags: issu.flags, statuts_source: issu.statuts, erreur: motif,
    raccord: (racc && racc.trace) || null, identite_controle: (racc && racc.identite_controle) || null,
    modele, tarif_usd_par_million: appelsModele ? tarif : null,
    cout_estime_usd: appelsModele ? (tokensIn * tarif.entree + tokensOut * tarif.sortie) / 1e6 : 0,
    tokens_in: tokensIn, tokens_out: tokensOut, appels_llm: appelsModele, ecritures: 0 },
  fixture,
  duree_ms: Date.now() - x.t0 } }];
