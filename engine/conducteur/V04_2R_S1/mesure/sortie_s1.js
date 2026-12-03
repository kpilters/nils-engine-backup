// NILS — HYB-S1 §A.5 : extraction d'un enregistrement par cas et par passe depuis la sortie du conducteur. Module pur.
// Aucune notation, aucune correspondance vers des valeurs notées, aucune réponse de référence. Ce qui n'a pas été obtenu vaut « non_mesure », jamais une valeur simulée.
// extraire({ entree: sortie de entree_cas.convertir, sortie: sortie du conducteur (ou nul), candidat: texte, origine: 'reelle' | 'hors_ligne', cout_usd?: nombre relevé, erreur?: code })
// Hors ligne, jetons, latence et coût sont « non_mesure » quoi que contienne la sortie : un résultat local n'est pas une mesure de S1.
'use strict';
const VERSION_SORTIE = 'nils.s1.sortie@1';
const NM = 'non_mesure';
const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const ou = v => (v === undefined || v === null ? NM : v);
const sansReponse = q => q && (q.reponse === undefined || q.reponse === null);

function extraire(e) {
  const x = e || {};
  const en = x.entree;
  if (!estObjet(en) || !estObjet(en.appel)) throw new Error('S1 sortie : entrée convertie obligatoire');
  if (x.origine !== 'reelle' && x.origine !== 'hors_ligne') throw new Error('S1 sortie : origine obligatoire');
  if (typeof x.candidat !== 'string' || !x.candidat) throw new Error('S1 sortie : candidat obligatoire');
  const base = { version: VERSION_SORTIE, id: en.id, passe: en.passe, bras: en.bras, candidat: x.candidat, origine: x.origine, ecarts_contexte: en.ecarts_contexte };
  const s = estObjet(x.sortie) ? x.sortie : null;
  if (!s) return Object.assign(base, { drapeaux: NM, selection: NM, aiguillage: NM, texte_servi: NM, releve: NM, question: NM, appels_eos: NM, nombre_appels: NM, jetons: NM, latence: NM, cout: NM, erreurs: { statut: NM, execution: x.erreur || 'sortie_absente' } });
  const t = s.traces || {}, v = t.v04 || {}, fz = s.reponse_fanzone || null, delta = Array.isArray(s.delta) ? s.delta : null;
  const avant = ((en.appel.session || {}).questions || []).filter(sansReponse);
  const question = !delta ? NM : (() => {
    const reponses = delta.filter(d => d && d.op === 'repondre');
    const apres = avant.filter(q => !reponses.some(d => d.question_id === q.id) && !delta.some(d => d && d.op === 'question' && d.id === q.id)).map(q => ({ id: q.id, texte: q.texte, cle: q.cle || null }))
      .concat(delta.filter(d => d && d.op === 'question' && !reponses.some(r => r.question_id === d.id)).map(d => ({ id: d.id, texte: d.texte || null, cle: d.cle || null })));
    return { en_attente_avant: avant.map(q => q.id), reponses_appariees: reponses.filter(d => avant.some(q => q.id === d.question_id)).map(d => ({ question_id: d.question_id, valeur: d.valeur === undefined ? null : d.valeur })),
      questions_ouvertes_apres: apres, offre_en_session_apres: NM };   // la base n'a aucune structure d'offre en session
  })();
  const complement = t.complement && t.complement.appel ? t.complement.appel : null;
  const competences = (v.aiguillage && Array.isArray(v.aiguillage.competences)) ? v.aiguillage.competences : [];
  const intention = a => { const p = a.complement ? (complement && complement.capacite === a.capacite ? complement.parametres : null) : (competences.find(c => c.capacite === a.capacite) || {}).parametres; return ou(p && p.intention); };
  const requetes = t.versions && Array.isArray(t.versions.empreintes_requetes) ? t.versions.empreintes_requetes : null;
  const reel = x.origine === 'reelle';
  return Object.assign(base, {
    drapeaux: ou(v.drapeaux && v.drapeaux.actifs),
    selection: Array.isArray(t.besoins) ? { besoins: t.besoins, refuses: ou(t.refuses), complement: t.complement || null } : NM,
    aiguillage: ou(v.aiguillage),
    texte_servi: fz && typeof fz.reponse === 'string' ? { reponse: fz.reponse, choix: fz.choix || [] } : NM,
    releve: v.releve && Array.isArray(v.releve.appels) ? v.releve.appels : NM,
    question,
    appels_eos: Array.isArray(t.appels) ? t.appels.filter(a => a.competence === 'eos').map(a => ({ capacite: a.capacite, intention: intention(a), etat: ou(a.statut), complement: !!a.complement })) : NM,
    nombre_appels: { modele: requetes ? requetes.length : NM, competences: Array.isArray(t.appels) ? t.appels.length : NM },
    jetons: reel && Array.isArray(t.etapes) && t.etapes.length ? { total: t.tokens, par_etape: t.etapes.map(z => ({ etape: z.etape, jetons: z.jetons })) } : NM,
    latence: reel && Number.isFinite(t.duree_ms) ? { total_ms: t.duree_ms, par_etape: (t.etapes || []).map(z => ({ etape: z.etape, duree_ms: ou(z.duree_ms) })), trace: ou(v.latence) } : NM,
    cout: reel && Number.isFinite(x.cout_usd) ? { usd: x.cout_usd } : NM,
    erreurs: { statut: ou(s.statut), execution: x.erreur || null, appel_invalide: s.statut === 'appel_invalide' ? ou(s.erreurs) : null, bloquants: ou(t.bloquants), motifs: ou(s.journal && s.journal.motifs) }
  });
}

module.exports = { VERSION_SORTIE, NON_MESURE: NM, extraire };
