// NILS ENGINE — Lot B (Validateur C020) — Préparation hors ligne uniquement
// Tolère UNIQUEMENT les durées et volumes d'entraînement (minutes, secondes, balles, répétitions, séries, séances)
// dans un conseil (type === 'conseil') sans attribution personnelle au joueur.
// PAS les mètres, PAS le savoir général. Les chiffres personnels restent 100 % bloquants.

const ANCHOR_VALIDER = "const inventesGrands = inventes.filter(s => s.replace(/\\D/g, '').length >= 2 || /[.,]/.test(s));";

export function patchValiderLotB(jsCode) {
  if (!jsCode.includes(ANCHOR_VALIDER)) {
    throw new Error('Anchor inventesGrands introuvable dans Valider');
  }
  const replacement = [
    "// Lot B (C020) : tolérer uniquement durées/volumes d'entraînement (minutes, secondes, balles, répétitions, séries, séances) en conseil sans attribution personnelle",
    "const estVolumeEntrainementConseil = s => {",
    "  if (type !== 'conseil') return false;",
    "  const esc = s.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');",
    "  const reOcc = new RegExp('(?<![\\\\d.,])' + esc + '(?![\\\\d.,])', 'g');",
    "  const reUniteVol = /^\\s*(?:minutes?|min\\b|secondes?|sec\\b|balles?|r[ée]p[ée]titions?|s[ée]ries?|s[ée]ances?)/i;",
    "  const reAttribPerso = /\\b(tu\\s+(?:as|fais|joues|passes|tapes|mets)|t['’]as|ton|ta|tes|votre|vos|moyenne|record|index|score|cartes?|parties?|derni[eè]res?|derniers?|saison)\\b/i;",
    "  const txt = String(avantConversion || '');",
    "  let m, trouve = false;",
    "  while ((m = reOcc.exec(txt)) !== null) {",
    "    trouve = true;",
    "    const apres = txt.slice(m.index + m[0].length, m.index + m[0].length + 24);",
    "    if (!reUniteVol.test(apres)) return false;",
    "    const debPhrase = Math.max(txt.lastIndexOf('.', m.index), txt.lastIndexOf('!', m.index), txt.lastIndexOf('?', m.index), txt.lastIndexOf('\\n', m.index)) + 1;",
    "    const avant = txt.slice(Math.max(debPhrase, m.index - 60), m.index);",
    "    if (reAttribPerso.test(avant)) return false;",
    "  }",
    "  return trouve;",
    "};",
    "const inventesGrands = inventes.filter(s => (s.replace(/\\D/g, '').length >= 2 || /[.,]/.test(s)) && !estVolumeEntrainementConseil(s));"
  ].join('\n');
  return jsCode.replace(ANCHOR_VALIDER, () => replacement);
}
