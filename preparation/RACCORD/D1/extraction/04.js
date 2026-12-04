// Adaptateur : présente l'appel sous la forme que les nœuds copiés de l'agent v1.9.79 (Valider, Préparer la reprise) attendent.
const x = $('Lire l\'appel').first().json;
return [{ json: { message: x.message, session_id: x.session_id, epreuve: null, cause: null, mode: null, ouverture: null, meta: {}, modele_cle: 'sonnet', modele: 'claude-sonnet-5-5',
  phrase_erreur: "Je n'ai pas réussi à te répondre cette fois. Reformule ta question en une ou deux phrases, et on repart." } }];
