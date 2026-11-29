// NILS — conducteur v0.4.0-cand — extension FACULTATIVE de l'appel de rédaction existant (contrat v0.4 §E7 ; GO 11:34 point D).
// Ajoute au schéma de l'outil « repondre » une propriété NON requise « propositions_memoire » et une courte section de consigne
// dans le message utilisateur, juste avant la phrase finale. D0, la couche CORE et le bloc mémoire v2 ne sont pas modifiés.
// N'est appliquée que si le drapeau propositions_memoire est allumé. AUCUNE exécution payante avant validation du diff (DIFF_CONSIGNE_REDACTION_v0_4.md).
'use strict';
const { NATURES } = require('./validation_propositions.js');
const { LISTE_NORMALISEURS } = require('./normaliseurs.js');
const VERSION_SCHEMA = 'nils.v04.propositions_memoire@1';
const SCHEMA = {
  type: 'array', maxItems: 6,
  items: { type: 'object', additionalProperties: false, required: ['nature', 'plafond', 'ancrage'], properties: {
    nature: { type: 'string', enum: NATURES },
    plafond: { type: 'string', enum: ['aucun', 'session_seule', 'differe'] },
    ref: { type: 'string' },
    valeur_finale: { type: 'string' },
    statut_cible: { type: 'string', enum: ['actif', 'reporte', 'abandonne', 'termine'] },
    nature_restriction: { type: 'string', enum: ['oubli_session', 'ne_pas_mentionner', 'oublie_durablement', 'ne_pas_retenir'] },
    certitude: { type: 'string', enum: ['nette', 'incertaine'] },
    motif: { type: 'string' },
    ancrage: { type: 'object', additionalProperties: false, required: ['classe'], properties: {
      classe: { type: 'integer', enum: [1, 2, 3, 4] },
      appui: { type: 'string' },
      normaliseur: { type: 'string', enum: LISTE_NORMALISEURS },
      question_id: { type: 'string' },
      ref: { type: 'string' } } } } }
};
const SECTION = [
  'Propositions de mémoire (facultatif) :',
  "- Le plus souvent, laisse « propositions_memoire » vide. N'y mets quelque chose que si le joueur, dans ce message, déclare, corrige, met en pause, abandonne ou reprend un objectif, une préférence ou un fait durable sur son jeu, ou s'il demande d'oublier ou de ne plus évoquer quelque chose.",
  "- Chaque proposition cite dans « ancrage.appui » les mots exacts du joueur sur lesquels elle repose (classe 1), ou la question à laquelle il répond (classe 2, « question_id »), ou la référence du carnet visée (classe 3), ou un appui accompagné d'un « normaliseur » quand tu convertis ses mots en valeur (classe 4 : « vingt-cinq minutes » devient 25).",
  "- Si le joueur hésite, se reprend ou parle de quelqu'un d'autre, mets « plafond » à « session_seule » ou « aucun ».",
  "- Ce champ est une proposition : rien n'est enregistré par ta réponse. N'écris jamais dans « reponse » que tu as noté, enregistré ou retenu quoi que ce soit pour les prochaines fois. Si le joueur demande d'oublier, tiens-en compte dans cette conversation.",
  "- Ne pose pas de question uniquement pour remplir ce champ."
].join('\n');
const FIN = "Réponds uniquement avec l'outil « repondre ».";
// b : sortie de « Préparer la rédaction (carnet) » (json complet). Retourne une copie étendue ; ne mute pas b.
function etendre(b) {
  const ra = JSON.parse(JSON.stringify(b.requete_anthropic));
  const outil = (ra.tools || []).filter(t => t.name === 'repondre')[0];
  if (!outil) throw new Error('V04 : outil repondre absent — aucun appel lancé');
  if (outil.input_schema.properties.propositions_memoire) throw new Error('V04 : propositions_memoire déjà présent — aucun appel lancé');
  outil.input_schema.properties.propositions_memoire = JSON.parse(JSON.stringify(SCHEMA));
  const u = ra.messages[0];
  if (typeof u.content !== 'string') throw new Error('V04 : message utilisateur de forme inattendue — aucun appel lancé');
  u.content = u.content.endsWith(FIN) ? u.content.slice(0, u.content.length - FIN.length) + SECTION + '\n\n' + FIN : u.content + '\n\n' + SECTION;
  return { ...b, requete_anthropic: ra, v04_redaction: { version: VERSION_SCHEMA, section_caracteres: SECTION.length } };
}
module.exports = { etendre, SCHEMA, SECTION, FIN, VERSION_SCHEMA };
