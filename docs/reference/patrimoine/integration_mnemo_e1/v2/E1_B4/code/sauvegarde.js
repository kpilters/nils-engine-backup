// NILS banc E1 v0.4 (B4) : sauvegarde ciblee des rapports expurges ; en cas de champ interdit, seul le motif est conserve (aucun contenu)
const ctrl = $('Controle registre').first().json;
const items = $input.all().map(i => i.json);
const tech = items.find(x => x && x.type === 'resultats_techniques');
const conv = items.find(x => x && x.type === 'conversations_pour_lecture_humaine');
const h = new Date().toISOString();
const CLES_INTERDITES = ['jeton', 'jeton_tour', 'session_id', 'session', 'tour_id', 'prompt', 'carnet', 'journal', 'traces', 'historique', 'reponse_brute', 'conversation_brute', 'correspondance', 'delta', 'sortie_conducteur', 'statut_brut'];
const MOTIFS = [[/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, 'identifiant de type UUID'], [/\b[0-9a-f]{16,}\b/i, 'empreinte ou jeton hexadecimal'], [/s-e1-/i, 'identifiant de session'], [/SYNTH-E1/i, 'identifiant de membre synthetique'], [/oubli:[ct]:/i, 'cle de memoire'], [/e1e10000/i, 'constante de jeton du banc'], [/\btour_id\b|\bsession_id\b/, 'nom de champ interdit en valeur'], [/Conversation L\d+-\d+\s*=\s*E1-/, 'correspondance']];
const cleInterdite = (v) => {
  if (Array.isArray(v)) { for (const x of v) { const r = cleInterdite(x); if (r) return r; } return null; }
  if (v && typeof v === 'object') { for (const k of Object.keys(v)) { if (CLES_INTERDITES.includes(k)) return 'champ interdit : ' + k; const r = cleInterdite(v[k]); if (r) return r; } }
  return null;
};
let motif = null;
if (!tech || !conv) motif = 'rapport technique ou conversations absent';
if (!motif) motif = cleInterdite(tech) || cleInterdite(conv);
if (!motif) for (const [nom, obj] of [['technique', tech], ['conversations', conv]]) {
  const s = JSON.stringify(obj);
  for (const [re, lib] of MOTIFS) if (!motif && re.test(s)) motif = nom + ' contient ' + lib;
}
if (!motif && conv.conversations.some(x => /E1-\d\d/.test(x.conversation))) motif = 'etiquette de conversation reliee a un scenario';
if (motif) return [{ json: { lot: ctrl.lot, go_ref: ctrl.go_ref, type: 'refus', contenu: JSON.stringify({ motif, contenu_conserve: false }), horodatage: h } }];
const env = o => JSON.stringify({ ...o, go_ref: ctrl.go_ref, rejeu_de: ctrl.rejeu_de || null });
return [
  { json: { lot: ctrl.lot, go_ref: ctrl.go_ref, type: 'technique', contenu: env(tech), horodatage: h } },
  { json: { lot: ctrl.lot, go_ref: ctrl.go_ref, type: 'conversations', contenu: env(conv), horodatage: h } }
];
