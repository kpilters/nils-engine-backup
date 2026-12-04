// « Préparer » : nom gardé pour que les nœuds copiés de l'agent (Valider, Préparer la reprise, Valider la reprise) lisent la préparation
// EFFECTIVE du tour (celle du complément s'il a eu lieu) et la réponse du modèle qui lui correspond. Aucune logique propre.
// Après un complément, « Préparer la rédaction » et la rédaction ont tourné deux fois : on prend le dernier passage.
// v0.3.0 : la réponse peut venir du nœud Claude ou de l'adaptateur OpenAI (un seul des deux a tourné pour un appel donné).
const passage = (nm, k) => { try { const it = $(nm).first(0, k); return it ? it.json : null; } catch (e) { return null; } };
let prep = passage('Préparer la rédaction', 1), rep = passage('Rédaction NILS (Claude)', 1) || passage('Adapter la réponse OpenAI (rédaction)', 1), t1 = null;
if (prep && rep) t1 = Date.now(); else { prep = passage('Préparer la rédaction', 0); rep = passage('Rédaction NILS (Claude)', 0) || passage('Adapter la réponse OpenAI (rédaction)', 0); }
let r = rep || {};
// Panne injectée (banc seulement) : un chiffre inventé glissé dans la réponse, pour éprouver le contrôle de fidélité et la reprise.
const x = $('Comprendre et sélectionner').first().json;
if (x.banc && x.simulation && x.simulation.redaction_refusee && Array.isArray(r.content)) {
  r = JSON.parse(JSON.stringify(r));
  const o = r.content.find(b => b.type === 'tool_use' && b.name === 'repondre');
  if (o && o.input && o.input.reponse) o.input.reponse += ' Sur ta saison, tu perds 7,3 coups par tour autour des greens.';
}
return [{ json: { ...prep, ...r, t_complement_fin: t1 || null } }];
