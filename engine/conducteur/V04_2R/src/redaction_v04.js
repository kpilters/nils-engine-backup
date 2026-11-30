// NILS — conducteur v0.4.2-r-cand — lot R (ENG-09 CONTRAT v1 §3 ; AV-1 v1.3 L-2) : bloc de rédaction, schéma « forme », trace « redaction ». Module pur : ni horloge, ni réseau, ni environnement.
// Voie R-I (K3-1 accordé) : le bloc est la DERNIÈRE partie des instructions de l'appel OpenAI, après D0-v1, la couche CORE et, s'il est présent, le bloc mémoire v2. Ces trois parties ne sont pas modifiées.
// Le bloc est CONSTANT (un texte par combinaison de drapeaux : « redaction_v04 » seul ; avec « savoir_modele_v04 ») : le préfixe reste stable pour le cache.
'use strict';
const { sha256, octets } = require('./sha256_pur.js');
const { REGLES_FORME, PARAGRAPHE_SAVOIR } = require('./blocs_v04.js');
const VERSION_REDACTION = 'nils.v04.redaction@1';
const BLOC_TOUR = REGLES_FORME;
const BLOC_TOUR_SAVOIR = REGLES_FORME + '\n' + PARAGRAPHE_SAVOIR;
// Empreintes constantes du code (étape 1 du contrôle d'intégrité) : le texte ne peut pas changer sans changer ces constantes.
const BLOC_TOUR_SHA256 = '1d608351ef621b5bcdbf8822a7d43c9ded8c173dd2a4df220a2908320d1120f5';
const BLOC_TOUR_SAVOIR_SHA256 = '9a04b40252fe6a767e38bc31ef4cacd1ef539e42a81c8cc2d156a342b2b0d6ba';
// Empreintes de D0-v1 et de la couche CORE (I-3), celles que vérifient les nœuds gelés.
const D0_SHA256 = 'fd850d0d0c9bf86655168040a98283422afa5e0696660a56341035b008c456b3';
const COUCHE_SHA256 = '25cc3092626de485d086a4c096751c941d0062034cdbc10de16e1b772f378035';
const FORMES = ['diagnostic', 'clarification', 'conseil', 'explication', 'analyse', 'echange'];
const PLAGES = { diagnostic: { min: 15, max: 40 }, clarification: { min: 10, max: 30 }, conseil: { min: 40, max: 90 } };   // D-100, références initiales, à étalonner par QUALYS
const FONDS = ['eos', 'savoir_modele', 'mixte', 'sans_objet'];
const STATUTS = ['etabli', 'hypothese', 'general', 'sans_objet'];

const blocPour = avecSavoir => (avecSavoir ? { texte: BLOC_TOUR_SAVOIR, sha256: BLOC_TOUR_SAVOIR_SHA256, avec_savoir: true } : { texte: BLOC_TOUR, sha256: BLOC_TOUR_SHA256, avec_savoir: false });

// ---- schéma de l'outil « repondre » (nœud non gelé « Préparer la rédaction ») ----
const SCHEMA_FORME = { type: 'string', enum: FORMES };
const SCHEMA_PROVENANCE = { type: 'object', additionalProperties: false, required: ['fond', 'statut'], properties: { fond: { type: 'string', enum: FONDS }, statut: { type: 'string', enum: STATUTS } } };
// b : sortie de « Préparer la rédaction (carnet) » (ou déjà étendue). Retourne une copie étendue ; ne mute pas b. « required » n'est pas modifié : propriétés facultatives (nullables après la conversion stricte gelée).
function etendreSchema(b, opts) {
  const o = opts || {};
  const ra = JSON.parse(JSON.stringify(b.requete_anthropic));
  const outil = (ra.tools || []).filter(t => t.name === 'repondre')[0];
  if (!outil) throw new Error('V04 : outil repondre absent — aucun appel lancé');
  const p = outil.input_schema.properties;
  if (o.forme) { if (p.forme) throw new Error('V04 : forme déjà présent — aucun appel lancé'); p.forme = JSON.parse(JSON.stringify(SCHEMA_FORME)); }
  if (o.provenance) { if (p.provenance) throw new Error('V04 : provenance déjà présent — aucun appel lancé'); p.provenance = JSON.parse(JSON.stringify(SCHEMA_PROVENANCE)); }
  return { ...b, requete_anthropic: ra, v04_schema_redaction: { version: VERSION_REDACTION, forme: !!o.forme, provenance: !!o.provenance } };
}

// ---- nœuds R-I « Requête OpenAI (rédaction) » et « (reprise) » ----
// j : sortie du nœud gelé « (mémoire) » (ou « (base) » par lui). Ordre fixé par le contrat §3.1 : (1) bloc, (2) instructions entrantes et D0/CORE, (3) configuration de recette, (4) ajout, (5) empreintes. Tout écart : exception, aucun appel.
function appliquerBloc(j, avecSavoir) {
  const bl = blocPour(avecSavoir);
  if (sha256(bl.texte) !== bl.sha256) throw new Error('INTEGRITE : empreinte du bloc de rédaction non conforme — aucun appel lancé');
  const req = JSON.parse(JSON.stringify(j.requete_openai));
  const emp = j.empreintes || {};
  if (typeof req.instructions !== 'string' || sha256(req.instructions) !== emp.instructions) throw new Error('INTEGRITE : instructions entrantes différentes de leur empreinte — aucun appel lancé');
  if (j.d0_empreinte_verifiee !== true || j.d0_sha256 !== D0_SHA256 || j.couche_core_sha256 !== COUCHE_SHA256) throw new Error('INTEGRITE : empreintes D0 ou couche CORE non confirmées — aucun appel lancé');
  if (req.model !== 'gpt-6.2-sol' || !req.reasoning || req.reasoning.effort !== 'medium' || req.max_output_tokens !== 4000 || req.store !== false) throw new Error('CONFIG : requête différente de la configuration de recette — aucun appel lancé');
  const avant = req.instructions;
  req.instructions = avant + '\n' + bl.texte;
  const corps = JSON.stringify(req);
  const empreintes = Object.assign({}, emp, { instructions_base: emp.instructions_base || emp.instructions, instructions_avant_bloc_tour: emp.instructions, bloc_tour: bl.sha256, instructions: sha256(req.instructions), entree: sha256(JSON.stringify(req.input)), outils: sha256(JSON.stringify(req.tools)), requete_complete: sha256(corps), octets_requete: octets(corps) });
  return Object.assign({}, j, { requete_openai: req, empreintes, bloc_tour: { ajoute: true, sha256: bl.sha256, octets: octets(bl.texte), avec_savoir: bl.avec_savoir } });
}

// ---- trace « redaction » (signaler, ne pas reprendre ; C3-c) ----
const mots = t => String(t || '').split(/\s+/).filter(Boolean).length;   // même règle que QUALYS et que « perf:mots » de « Valider »
const phrases = t => String(t || '').split(/(?<=[.!?…])\s+/).filter(z => z.trim().length).length;
const questions = t => (String(t || '').match(/\?/g) || []).length;
const CONDITIONNEL_SI = /(?:^|[^\p{L}])(?:si|s['’]ils?)(?![\p{L}])/giu;   // indicatif : « si » conjonction ou adverbe, « s'il(s) »
const conditionnelsSi = t => (String(t || '').match(CONDITIONNEL_SI) || []).length;
function tracerRedaction(entree) {
  const e = entree || {};
  const forme = FORMES.includes(e.forme) ? e.forme : null;
  const m = mots(e.texte);
  const plage = forme && PLAGES[forme] ? { min: PLAGES[forme].min, max: PLAGES[forme].max } : null;
  const bloc = e.bloc && typeof e.bloc === 'object' ? e.bloc : null;
  return { version: VERSION_REDACTION, voie: 'instructions', bloc_sha256: bloc ? bloc.sha256 ?? null : null, bloc_octets: bloc ? bloc.octets ?? null : null,
    forme_declaree: forme, mots: m, phrases: phrases(e.texte), questions: questions(e.texte), conditionnels_si: conditionnelsSi(e.texte),
    plage, hors_plage: plage ? (m < plage.min || m > plage.max) : null };
}
module.exports = { VERSION_REDACTION, BLOC_TOUR, BLOC_TOUR_SAVOIR, BLOC_TOUR_SHA256, BLOC_TOUR_SAVOIR_SHA256, D0_SHA256, COUCHE_SHA256, FORMES, PLAGES, FONDS, STATUTS,
  blocPour, etendreSchema, appliquerBloc, tracerRedaction, SCHEMA_FORME, SCHEMA_PROVENANCE, RECOPIES: { mots, phrases, questions, conditionnelsSi } };
