// T5 (banc) : copie de « Préparer la reprise » de l agent v1.9.79 (15c8cb5e-39c4-4e0f-95b5-fbd93e963abd, empreinte 90d902d5), sans changement.
// v1.9.79 : la consigne ajustée par « Norme (consigne) » (à défaut, celle de « Préparer »)
const prev = (() => { try { return $('Norme (consigne)').first().json.requete_anthropic; } catch (e) { return $('Préparer').first().json.requete_anthropic; } })();
const v = $json;
const consigne = `Ta réponse a été refusée par le contrôle de NILS :\n- ${v.bloquants.join('\n- ')}\nRéécris-la avec l'outil « repondre », en corrigeant ces points, avec les mêmes informations.`;
const messages = v.bloc_outil
  ? [...prev.messages, { role: 'assistant', content: (v.contenu_assistant && v.contenu_assistant.length) ? v.contenu_assistant : [v.bloc_outil] },
     { role: 'user', content: [{ type: 'tool_result', tool_use_id: v.bloc_outil.id, content: consigne, is_error: true }] }]
  : [...prev.messages, { role: 'assistant', content: String(v.reponse_brute || '(vide)') }, { role: 'user', content: consigne }];
return [{ json: { requete_anthropic: { ...prev, messages }, t_reprise_debut: Date.now() } }];   // T7 : durée de la reprise (journal)
