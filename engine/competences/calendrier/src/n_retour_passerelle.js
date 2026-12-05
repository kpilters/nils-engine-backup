// INT-D5 — Retour de la Passerelle (module INT-D1) : contrôle d'identité après lecture (D-3), traduction des retours (D-4).
// Servi : le « resultat » de la base est rendu à « Réponse calendrier1 » sous sa forme d'origine. Sinon : aucune donnée.
// Le champ « message » de la Passerelle (texte d'erreur SQL) n'est jamais lu ni recopié.
//@@MODULE_PASSERELLE@@
const g = $('Contrôle serveur').first().json;
const e = $('Entrée Passerelle').first().json;
const contexte = { fixture: g.config.fixture, lu_le: new Date().toISOString(), restitution_autorisee: g.config.restitution_autorisee, identite_imposee_porte: g.config.identite_imposee_porte, classer: () => ({ statut: 'ok' }) };
const v = e.pret ? PASSERELLE.versCC2($input.first().json, e.entree, contexte) : PASSERELLE.refusVersCC2(e.refus, contexte);
const r = v.cc2.resultat;
const servi = v.motif === null && v.cc2.statut === 'ok' && !!r && typeof r === 'object' && !Array.isArray(r);
return [{ json: { ...(servi ? r : {}), _raccord: {
  ok: servi,
  statut: servi ? 'ok' : (v.cc2.statut === 'refus' ? 'refus' : 'indisponible'),
  motif: servi ? null : (v.motif || 'retour_sans_resultat'),
  trace: v.cc2.trace,
  identite_controle: v.identite_controle || null,
  source: servi ? v.cc2.sources[0] : null,
} } }];
