// NILS ENGINE — P4.2 : Overlays modulaires incrémentaux (1 changement à la fois) au-dessus du Lot 1
// Chaque étape P4.2 est pure, versionnée dans le dépôt, réversible et vérifiable hors ligne.
import { applyLot1OverlayRac } from '../lot1/overlays_lot1.mjs';

const HELPER_OUBLI_INLINE = [
  "// P4.2 / D-M7 : détection générique d'oubli + purge session/historique/delta (indépendant de MNÉMO)",
  "const _JOURS_OUBLI = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];",
  "const _normOubli = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();",
  "const _estDemandeOubli = msg => {",
  "  const n = ' ' + _normOubli(msg) + ' ';",
  "  if (!n.trim()) return false;",
  "  if (/ (j ai oublie|j oublie|tu as oublie|sans oublier|ne pas oublier|n oublie pas|n oubliez pas) /.test(n)) {",
  "    if (!/ (efface[zr]?|supprime[zr]?|retire[zr]? de ta memoire|ne retiens plus|ne garde plus|ne mentionne plus|ne tiens plus compte) /.test(n)) return false;",
  "  }",
  "  return / (oublie(?:z)?(?: que| ca| cela| tout| ce| le| la| les| mon| ma| mes| nos| notre| cette)?|peux tu oublier|pourrais tu oublier|merci d oublier|je veux que tu oublies|je voudrais que tu oublies|stp oublie|efface(?:z)?(?: que| ca| cela| tout| ce| le| la| les| mon| ma| mes| de ta memoire)?|supprime(?:z)?(?: que| ca| cela| tout| ce| le| la| les| mon| ma| mes| de ta memoire)?|retire(?:z)? (?:de ta memoire|de mes preferences|de ton suivi|ce que j)|ne (?:retiens?|garde(?:z)?|tiens?|tenez|mentionne(?:z)?|parle(?:z)?|rappelle(?:z)?|prends?|prenez) (?:plus|pas) (?:compte|en compte|que|de|du|de la|des|mon|ma|mes|ce|ca|cela)|ne (?:retiens?|garde(?:z)?) (?:plus|pas)) /.test(n);",
  "};"
].join('\n');

export function buildGardePostSelectionP42_DM7() {
  return [
    HELPER_OUBLI_INLINE,
    'const items = $input.all();',
    'const x = items[0] && items[0].json;',
    'if (!x) return items;',
    'let out = { ...x };',
    '// 1. D-M7 : expurger tout tour d’oubli précédent dans l’historique transmis',
    'if (Array.isArray(out.historique) && out.historique.some(h => h && _estDemandeOubli(h.message))) {',
    "  out.historique = out.historique.map(h => (h && _estDemandeOubli(h.message)) ? { ...h, message: '[demande d’oubli traitée]', reponse: h.reponse ? 'D’accord, c’est noté.' : '' } : h);",
    '}',
    '// 2. D-M7 : sur un tour d’oubli, aucune écriture personnelle ni appel compétence parasite',
    'if (_estDemandeOubli(out.message)) {',
    '  out.demande_oubli = true;',
    "  out.appels = [];",
    "  out.ops_code = Array.isArray(out.ops_code) ? out.ops_code.filter(o => o && ((o.op === 'fait' && o.cle === 'fiche_active') || (o.op === 'decision' && o.cle === 'oubli_session'))) : [];",
    "  if (out.lecture_code) out.lecture_code = { ...out.lecture_code, demande_simple: false, registre: 'bref' };",
    '  return [{ json: out }];',
    '}',
    '// 3. P5-3 (existant) : garde calendrier parasite sur "ce week-end" sans demande calendrier',
    "if (!Array.isArray(out.appels) || !out.appels.some(a => a && a.competence === 'calendrier')) return [{ json: out }];",
    "const norm = ' ' + _normOubli(out.message) + ' ';",
    'const VRAI_CAL = / (compet\\w*|tournois?|grands? prix|gp|epreuves?|calendriers?|coupes?|trophees?|open|ou jouer|ou puis je jouer|trouve moi|inscri\\w*|y a t il|qu est ce qu il y a|prochaine partie|quand (est|c est) (ma|le|la)) /;',
    'if (!VRAI_CAL.test(norm) && / (ce )?week end /.test(norm)) {',
    "  const appels = out.appels.filter(a => !(a && a.competence === 'calendrier'));",
    "  const lc = out.lecture_code ? { ...out.lecture_code, demande_simple: false, registre: appels.length ? out.lecture_code.registre : 'conseil' } : out.lecture_code;",
    '  return [{ json: { ...out, appels, lecture_code: lc } }];',
    '}',
    'return [{ json: out }];'
  ].join('\n');
}

export function buildEnrichirMnemoP42_DM7() {
  return [
    HELPER_OUBLI_INLINE,
    'const items = $input.all();',
    'const b = items[0] && items[0].json;',
    'const baseOut = b && !b.memoire_tour ? { ...b, memoire_tour: { actif: false } } : b;',
    'if (!baseOut || !baseOut.requete_anthropic || !Array.isArray(baseOut.requete_anthropic.messages) || !baseOut.requete_anthropic.messages[0]) return [{ json: baseOut }];',
    'let cs = {};',
    "try { cs = $('Comprendre et sélectionner').first().json || {}; } catch (e) { cs = {}; }",
    'const estOubliCourant = _estDemandeOubli(cs.message);',
    'const req = JSON.parse(JSON.stringify(baseOut.requete_anthropic));',
    '// D-M7 : défense en profondeur sur DERNIERS ÉCHANGES (expurger tout tour d’oubli précédent dans le prompt)',
    "req.messages[0].content = String(req.messages[0].content || '').split('\\n').map(line => {",
    "  const m = line.match(/^(\\s*Golfeur\\s*:\\s*)(.+)$/);",
    "  return (m && _estDemandeOubli(m[2])) ? (m[1] + '[demande d’oubli traitée]') : line;",
    "}).join('\\n');",
    '// Si le tour courant est une demande d’oubli, ne pas réinjecter de synthèse MNÉMO',
    'if (estOubliCourant) return [{ json: { ...baseOut, requete_anthropic: req } }];',
    'const faits = (cs.session && Array.isArray(cs.session.faits)) ? cs.session.faits : [];',
    "const mf = faits.find(f => f && f.cle === 'connaissance_individuelle_mnemo' && typeof f.valeur === 'string' && f.valeur.trim());",
    'if (!mf) return [{ json: { ...baseOut, requete_anthropic: req } }];',
    'const bloc = [',
    "  'CONNAISSANCE INDIVIDUELLE DU JOUEUR (MNÉMO — synthèse fiable préparée en amont) :',",
    '  mf.valeur.trim(),',
    "  '',",
    "  'Consignes d’usage de cette connaissance :',",
    "  '- Mobilise ces repères naturellement quand ils éclairent la question, le ressenti ou la séance du joueur.',",
    "  '- Si le joueur exprime un ressenti ou une impression (ex. jeu long, putting, fatigue) que ses tendances mesurées éclairent ou nuancent, croise-les avec tact dès ta réponse (sans contredire brutalement ni poser une question générique quand la connaissance permet déjà d’orienter utilement).',",
    "  '- Respecte strictement ses préférences relationnelles explicites, ses non-engagements (simple évocation ≠ décision) et les évolutions récentes.',",
    "  '- N’invente rien hors de cette synthèse, ne récite jamais un dossier, et n’injecte rien sur une question factuelle neutre.'",
    "].join('\\n');",
    "req.messages[0].content = String(req.messages[0].content || '') + '\\n\\n' + bloc;",
    'return [{ json: { ...baseOut, requete_anthropic: req } }];'
  ].join('\n');
}

export function buildGardeOubliDeltaP42_DM7() {
  return [
    HELPER_OUBLI_INLINE,
    'const items = $input.all();',
    'const res = items[0] && items[0].json;',
    'if (!res || !Array.isArray(res.delta)) return items;',
    'let cs = {};',
    "try { cs = $('Comprendre et sélectionner').first().json || {}; } catch (e) { cs = {}; }",
    'if (!_estDemandeOubli(cs.message)) return items;',
    "const nMsg = ' ' + _normOubli(cs.message) + ' ';",
    "const joursCibles = _JOURS_OUBLI.filter(j => nMsg.includes(' ' + j + ' '));",
    'const prefsSession = Array.isArray((cs.session || {}).preferences) ? cs.session.preferences : [];',
    'const purges = [];',
    'for (const p of prefsSession) {',
    "  if (!p || !['disponibilites', 'indisponibilites', 'habitudes_entrainement'].includes(p.cle)) continue;",
    '  const vals = Array.isArray(p.valeur) ? p.valeur : [];',
    '  const rest = vals.filter(v => !joursCibles.includes(_normOubli(v)));',
    "  if (rest.length !== vals.length) purges.push({ op: 'preference', cle: p.cle, valeur: rest });",
    '}',
    "const gardes = res.delta.filter(d => d && ((d.op === 'fait' && d.cle === 'fiche_active') || (d.op === 'decision' && d.cle === 'oubli_session')));",
    'const fiche = (gardes.find(g => g.fiche) || {}).fiche || null;',
    'for (const p of purges) { if (fiche) p.fiche = fiche; }',
    'return [{ json: { ...res, delta: [...gardes, ...purges] } }];'
  ].join('\n');
}

export function applyP42OverlayRac_DM7(wfBase) {
  const wf = applyLot1OverlayRac(wfBase);
  const byName = Object.fromEntries(wf.nodes.map(n => [n.name, n]));
  byName['Garde calendrier parasite'].parameters.jsCode = buildGardePostSelectionP42_DM7();
  byName['Enrichir MNÉMO'].parameters.jsCode = buildEnrichirMnemoP42_DM7();
  wf.nodes.push({
    name: 'Garde oubli delta',
    type: 'n8n-nodes-base.code',
    typeVersion: 2,
    position: [2640, 0],
    notes: "P4.2 / D-M7 : empêche toute persistance dans delta (session/préférences/sujets/conseils) lors d'une demande d'oubli et purge les préférences session ciblées.",
    parameters: { jsCode: buildGardeOubliDeltaP42_DM7() }
  });
  wf.connections['C5 ombre (mesures)'] = { main: [[{ node: 'Garde oubli delta', type: 'main', index: 0 }]] };
  return wf;
}
