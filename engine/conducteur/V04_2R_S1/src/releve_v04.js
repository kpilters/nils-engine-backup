// NILS — conducteur v0.4.2-r-s1-cand — relevé de situation (HYB-S1 §A.3, §A.4 ; D-291, D-293). Drapeau « releve_v04 », banc seulement. Module pur : ni horloge, ni réseau, ni environnement.
// Trois ajouts, et trois seulement, drapeau allumé : (1) propriété facultative « releve » en tête de l'outil « repondre » ; (2) paragraphe constant à la suite du bloc de tour ; (3) trace traces.v04.releve.
// Deux points d'insertion pour la propriété :
//   - « Préparer la rédaction » pose en tête du schéma lu par l'adaptateur GELÉ une propriété SANS contrainte : un relevé absent, illisible ou incohérent ne fait donc jamais refuser la réponse ;
//   - « Requête OpenAI (…) » (après la conversion stricte GELÉE) remplace cette propriété, dans la requête envoyée, par le schéma strict de A.4.
// Le code signale les incohérences, il ne reprend rien. Le texte du relevé ne sort que dans la trace.
'use strict';
const { sha256, octets } = require('./sha256_pur.js');
const VERSION_RELEVE = 'nils.v04.releve@1';
// ETAPE0 §D.3, mot pour mot (arbitrage O-2).
const PARAGRAPHE = "Avant d'écrire, remplis le relevé. Rassemble tout ce que le joueur a établi dans cet échange et dis ce que cela donne ensemble. Distingue ce qu'il a dit de ce que tu supposes ; une hypothèse se dit comme une hypothèse. Demande-toi quelle information manquante changerait ton conseil : s'il n'y en a pas, réponds directement. S'il y en a une, demande-la ou propose de l'observer avant de prescrire. Un fait contraire ou un essai raté oblige à réexaminer la piste, et à le dire. Quand le savoir golfique disponible peut t'aider à comprendre la difficulté, demande-le avec l'intention de comprendre, sans en faire d'emblée un exercice ; ne le demande pas sans utilité. Deux ou trois questions sur un même souci suffisent d'ordinaire ; ce n'est pas une limite absolue. Ne redemande pas ce qui a reçu réponse. Une clarification nécessaire reste toujours possible.";
const PARAGRAPHE_SHA256 = '5782828fd59f691a6ffdd6bcdf2498809ee8032bba1e5108d8e5c56a24e15241';

const ETATS = ['aucune', 'premiere', 'maintenue', 'enrichie', 'revisee', 'abandonnee'];
const ETATS_AVEC_TEXTE = ['premiere', 'maintenue', 'enrichie', 'revisee'];
const STATUTS_PISTE = ['hypothese', 'etabli'];
const UTILES = ['oui', 'non'];
const ATTENTES = ['comprendre', 'sentrainer'];
const SUITES = ['repondre', 'conseiller', 'faire_observer', 'demander'];
const CHAMPS = ['etabli', 'ensemble', 'piste', 'manque', 'eos', 'suite'];
const MAX_FAITS = 5, MAX_FAITS_TRACE = 10, MAX_TEXTE = 300;
const APPELS = ['premier', 'complement', 'reprise'];

// ---- schéma ----
const objet = (properties, nullable) => ({ type: nullable ? ['object', 'null'] : 'object', properties, required: Object.keys(properties), additionalProperties: false });
const texte = () => ({ type: 'string' });
const texteOuNul = () => ({ type: ['string', 'null'] });
const choix = v => ({ type: 'string', enum: v.slice() });
const choixOuNul = v => ({ type: ['string', 'null'], enum: v.concat([null]) });
// Forme stricte (celle que produit la conversion gelée) ; « releve » lui-même est facultatif, donc nul admis. Aucun autre champ (AJ-1). Le plafond de 5 faits n'est pas dans le schéma : le code le signale.
const schemaStrict = () => objet({
  etabli: { type: 'array', items: texte() },
  ensemble: texteOuNul(),
  piste: objet({ etat: choix(ETATS), texte: texteOuNul(), statut: choixOuNul(STATUTS_PISTE) }),
  manque: objet({ information: texte(), changerait: texte() }, true),
  eos: objet({ utile: choix(UTILES), attente: choixOuNul(ATTENTES), motif: texte() }),
  suite: choix(SUITES)
}, true);
// Propriété posée dans le schéma lu par l'adaptateur gelé : aucune contrainte.
const placeInitiale = () => ({});

// b : sortie de « Préparer la rédaction » (carnet, éventuellement déjà étendue). Retourne une copie ; ne mute pas b. « required » n'est pas modifié.
function etendreSchema(b) {
  const ra = JSON.parse(JSON.stringify(b.requete_anthropic));
  const outil = (ra.tools || []).filter(t => t.name === 'repondre')[0];
  if (!outil) throw new Error('V04 : outil repondre absent — aucun appel lancé');
  const p = outil.input_schema.properties;
  if (p.releve) throw new Error('V04 : releve déjà présent — aucun appel lancé');
  outil.input_schema.properties = Object.assign({ releve: placeInitiale() }, p);   // en tête : « releve » précède « reponse » dans le schéma converti
  return { ...b, requete_anthropic: ra, v04_schema_releve: { version: VERSION_RELEVE } };
}

// j : sortie de « Requête OpenAI (…) » APRÈS l'ajout du bloc de tour. Tout écart : exception, aucun appel.
function appliquerRequete(j) {
  if (sha256(PARAGRAPHE) !== PARAGRAPHE_SHA256) throw new Error('INTEGRITE : empreinte du paragraphe du relevé non conforme — aucun appel lancé');
  if (!j.bloc_tour || j.bloc_tour.ajoute !== true) throw new Error('INTEGRITE : bloc de tour absent avant le paragraphe du relevé — aucun appel lancé');
  const req = JSON.parse(JSON.stringify(j.requete_openai));
  const emp = j.empreintes || {};
  if (typeof req.instructions !== 'string' || sha256(req.instructions) !== emp.instructions) throw new Error('INTEGRITE : instructions entrantes différentes de leur empreinte — aucun appel lancé');
  const outil = (req.tools || []).filter(t => t.name === 'repondre')[0];
  const p = outil && outil.parameters && outil.parameters.properties;
  if (!p || Object.keys(p)[0] !== 'releve' || p.releve.properties !== undefined) throw new Error('INTEGRITE : propriété releve attendue en tête de l\'outil converti — aucun appel lancé');
  p.releve = schemaStrict();
  const avant = req.instructions;
  req.instructions = avant + '\n' + PARAGRAPHE;
  const corps = JSON.stringify(req);
  const empreintes = Object.assign({}, emp, { instructions_avant_releve: emp.instructions, paragraphe_releve: PARAGRAPHE_SHA256, instructions: sha256(req.instructions), outils: sha256(JSON.stringify(req.tools)), requete_complete: sha256(corps), octets_requete: octets(corps) });
  return Object.assign({}, j, { requete_openai: req, empreintes, paragraphe_releve: { ajoute: true, sha256: PARAGRAPHE_SHA256, octets: octets(PARAGRAPHE) } });
}

// ---- extraction ----
const estObjet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
// Lecture d'un relevé brut. Retourne { statut, motif, valeurs, n_etabli, incoherences, coupes }. Aucun nom de champ inconnu ni valeur refusée n'est recopié.
function lire(brut) {
  const incoherences = [], coupes = [];
  const vide = (statut, motif) => ({ statut, motif, valeurs: null, n_etabli: null, incoherences, coupes });
  if (brut === undefined || brut === null) return vide('absent', null);
  if (!estObjet(brut)) return vide('illisible', 'forme');
  let illisible = false;
  const signale = (code, chemin) => { incoherences.push(code + ':' + chemin); illisible = true; };
  const borne = (s, chemin) => { const t = Array.from(s); if (t.length <= MAX_TEXTE) return s; coupes.push(chemin); return t.slice(0, MAX_TEXTE).join(''); };
  const inconnus = (o, admis, chemin) => { if (Object.keys(o).some(k => !admis.includes(k))) incoherences.push('champ_inconnu:' + chemin); };
  const texteRequis = (v, chemin) => { if (typeof v === 'string') return borne(v, chemin); signale(v === undefined || v === null ? 'champ_manquant' : 'champ_illisible', chemin); return null; };
  const texteLibre = (v, chemin) => { if (v === undefined || v === null) return null; if (typeof v === 'string') return borne(v, chemin); signale('champ_illisible', chemin); return null; };
  const requis = (v, admis, chemin) => { if (admis.includes(v)) return v; signale(v === undefined || v === null ? 'champ_manquant' : 'champ_illisible', chemin); return null; };
  const libre = (v, admis, chemin) => { if (v === undefined || v === null) return null; if (admis.includes(v)) return v; signale('champ_illisible', chemin); return undefined; };
  inconnus(brut, CHAMPS, 'releve');
  const v = { etabli: null, ensemble: null, piste: null, manque: null, eos: null, suite: null };
  let nEtabli = null;
  if (Array.isArray(brut.etabli)) {
    nEtabli = brut.etabli.length;
    if (nEtabli > MAX_FAITS) incoherences.push('etabli_plus_de_5');
    if (nEtabli > MAX_FAITS_TRACE) coupes.push('etabli');
    v.etabli = [];
    brut.etabli.slice(0, MAX_FAITS_TRACE).forEach((f, i) => { if (typeof f === 'string') v.etabli.push(borne(f, 'etabli.' + i)); else signale('champ_illisible', 'etabli.' + i); });
  } else signale(brut.etabli === undefined || brut.etabli === null ? 'champ_manquant' : 'champ_illisible', 'etabli');
  v.ensemble = texteLibre(brut.ensemble, 'ensemble');
  if (estObjet(brut.piste)) {
    const o = brut.piste; inconnus(o, ['etat', 'texte', 'statut'], 'piste');
    v.piste = { etat: requis(o.etat, ETATS, 'piste.etat'), texte: texteLibre(o.texte, 'piste.texte'), statut: libre(o.statut, STATUTS_PISTE, 'piste.statut') ?? null };
    const aTexte = typeof o.texte === 'string' && o.texte.trim() !== '';
    if ((v.piste.etat === 'aucune' && aTexte) || (ETATS_AVEC_TEXTE.includes(v.piste.etat) && !aTexte)) incoherences.push('piste_etat_texte_discordants');
  } else signale(brut.piste === undefined || brut.piste === null ? 'champ_manquant' : 'champ_illisible', 'piste');
  if (brut.manque !== undefined && brut.manque !== null) {
    if (estObjet(brut.manque)) { const o = brut.manque; inconnus(o, ['information', 'changerait'], 'manque'); v.manque = { information: texteRequis(o.information, 'manque.information'), changerait: texteRequis(o.changerait, 'manque.changerait') }; }
    else signale('champ_illisible', 'manque');
  }
  if (estObjet(brut.eos)) {
    const o = brut.eos; inconnus(o, ['utile', 'attente', 'motif'], 'eos');
    const utile = requis(o.utile, UTILES, 'eos.utile'), attente = libre(o.attente, ATTENTES, 'eos.attente');
    v.eos = { utile, attente: attente ?? null, motif: texteRequis(o.motif, 'eos.motif') };
    if (attente !== undefined && ((utile === 'oui' && attente === null) || (utile === 'non' && attente !== null))) incoherences.push('eos_utile_attente_discordants');
  } else signale(brut.eos === undefined || brut.eos === null ? 'champ_manquant' : 'champ_illisible', 'eos');
  v.suite = requis(brut.suite, SUITES, 'suite');
  return { statut: illisible ? 'illisible' : 'rempli', motif: illisible ? 'champs' : null, valeurs: v, n_etabli: nEtabli, incoherences, coupes };
}

// Codes d'erreur de l'adaptateur gelé pour lesquels le modèle a répondu sans que sa sortie soit lisible.
const ERREURS_ILLISIBLES = ['json_invalide', 'valeur_json_invalide', 'contrat_non_respecte', 'appels_multiples', 'outil_inattendu'];
// reponse : sortie de l'adaptateur gelé pour un appel.
function lireReponse(reponse) {
  const r = reponse || {};
  if (r.error) { const code = String(r.error.code || 'inconnu'); return { statut: ERREURS_ILLISIBLES.includes(code) ? 'illisible' : 'absent', motif: 'appel_en_erreur:' + code.slice(0, 40), valeurs: null, n_etabli: null, incoherences: [], coupes: [] }; }
  const outil = (Array.isArray(r.content) ? r.content : []).find(z => z && z.type === 'tool_use' && z.name === 'repondre');
  if (!outil || !estObjet(outil.input)) return { statut: 'absent', motif: 'sans_outil', valeurs: null, n_etabli: null, incoherences: [], coupes: [] };
  return lire(outil.input.releve);
}

// appels : [{ appel: 'premier' | 'complement' | 'reprise', reponse }] dans l'ordre ; un appel qui n'a pas eu lieu n'y figure pas.
function tracer(appels) {
  return { version: VERSION_RELEVE, paragraphe_sha256: PARAGRAPHE_SHA256, appels: (appels || []).map(z => Object.assign({ appel: z.appel }, lireReponse(z.reponse))) };
}

module.exports = { VERSION_RELEVE, PARAGRAPHE, PARAGRAPHE_SHA256, APPELS, ETATS, STATUTS_PISTE, UTILES, ATTENTES, SUITES, CHAMPS, MAX_FAITS, MAX_FAITS_TRACE, MAX_TEXTE,
  schemaStrict, placeInitiale, etendreSchema, appliquerRequete, lire, lireReponse, tracer };
