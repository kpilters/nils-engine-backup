// Adaptateur : « Contexte » de l'agent. L'historique vient de l'appelant (état de session T3 + derniers échanges), pas d'une lecture en base.
const x = $('Lire l\'appel').first().json;
return [{ json: { historique: x.historique, gardes_recus: [], autre_angle: false } }];
