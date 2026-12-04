// Demande simple de calendrier (une intention, un besoin, registre bref) : la mise en forme validée du calendrier est servie telle quelle,
// sans rédaction Sonnet (A § 6.3 bis ; ≈ 4 s au lieu de ≈ 12 s). Toute autre demande passe par la rédaction.
const x = $('Comprendre et sélectionner').first().json;
const r = ($input.first().json.resultats || []);
const cal = r.find(z => z.competence === 'calendrier');
const directe = x.lecture_code.demande_simple && r.length === 1 && cal && ['ok', 'vide'].includes(cal.cc2.statut) && cal.cc2.texte_valide && cal.cc2.texte_valide.texte;
return [{ json: { voie: directe ? 'directe' : 'redaction', resultats: r } }];
