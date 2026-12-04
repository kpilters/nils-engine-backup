// ---- modules v0.4 intégrés (sources : V04_1/src, empreintes dans MANIFESTE) ----
const __mods = {};
const __req = n => { if (!(n in __mods)) throw new Error("V04 : module absent " + n); return __mods[n]; };
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — drapeaux (contrat v0.4 §2). Module pur, sans dépendance.
// Le champ d'extension « v04 » de l'appel porte { v: 2, drapeaux, qualification }. Absent, ou v04.v ≠ 2 : contrat v0.3.2 strict, aucun drapeau lu.
// L'enveloppe reste v = 1 : le nœud gelé « Lire l'appel » refuse v ≠ 1 et son code doit rester identique (V-0). Écart E-1 au contrat v0.4 §2, à arbitrer.
// AV-1 / ENG-02 : 8e drapeau « controle_contexte » (faux par défaut, non réservé au banc) : garde v0.4 sur le carnet servi.
// ENG-06 : 9e drapeau « selection_v04 » (faux par défaut, non réservé au banc) : corrections de sélection S-1 à S-4 (R-SEL-1, R-5.1), nœud « Comprendre et sélectionner ».
// ENG-08 : 10e drapeau « chiffres_v04 » (faux par défaut, RÉSERVÉ AU BANC) : trace traces.v04.chiffres (chiffres citables et leur source, M8), nœud « v0.4 Validation et restitution ».
// ENG-05 partie A (K-1 accordé, D-089) : 11e drapeau « debrief_v04 » (faux par défaut, NON réservé au banc) : sélection de « debrief » sur une demande explicite de débrief d'une partie ; mode fixé dans le code (DEBRIEF_APPEL, livré « desactive »).
// ENG-09 (AV-1 v1.3, L-1, D-103 K3 accordé) : VERSION_DRAPEAUX @5, liste fermée de 16 (les 11 de @4 puis, dans l'ordre de L-1, les cinq nouveaux).
//   ÉTAPE 1 (lots L, R, P) : « redaction_v04 » (R, non réservé au banc), « savoir_modele_v04 » (P, non réservé au banc, EXIGE redaction_v04), « mesures_latence_v04 » (L, non réservé au banc).
//   ÉTAPE 2 (lots C, B), noms réservés dans la liste fermée mais NON LIVRÉS à l'étape 1 : « comprehension_v04 » (C), « effort_bas_banc » (B, RÉSERVÉ AU BANC). Allumés, ils sont refusés (drapeau_non_livre) : aucun comportement deviné, aucun drapeau muet.
// Liste FERMÉE : un drapeau inconnu en v = 2 est une erreur d'appel (aucun comportement deviné).
'use strict';
const VERSION_DRAPEAUX = 'nils.v04.drapeaux@5';
const DRAPEAUX = ['qualification', 'index_memoire', 'propositions_memoire', 'conseil_decider', 'eos_ouvert', 'conserver_texte_synthetique', 'aiguillage_seul', 'controle_contexte', 'selection_v04', 'chiffres_v04', 'debrief_v04',
  'redaction_v04', 'savoir_modele_v04', 'comprehension_v04', 'mesures_latence_v04', 'effort_bas_banc'];
// Drapeaux réservés au banc (chaine[0] === 'banc') : refusés hors banc.
const BANC_SEUL = ['aiguillage_seul', 'conserver_texte_synthetique', 'chiffres_v04', 'effort_bas_banc'];
// Drapeaux nommés par le contrat mais dont le comportement est livré à l'étape 2 : allumés, l'appel est refusé.
const NON_LIVRES = ['comprehension_v04', 'effort_bas_banc'];
// Prérequis : drapeau → drapeau exigé (AV-1 v1.3, L-1).
const PREREQUIS = { savoir_modele_v04: 'redaction_v04' };

function lireDrapeaux(appel) {
  const a = appel || {};
  const ext = a.v04 && typeof a.v04 === 'object' && !Array.isArray(a.v04) ? a.v04 : null;
  const v2 = !!ext && ext.v === 2;
  const d = {}; DRAPEAUX.forEach(k => { d[k] = false; });
  const erreurs = [];
  if (!v2) return { v2: false, d, actifs: [], erreurs, version: VERSION_DRAPEAUX };
  const src = ext.drapeaux === undefined ? {} : ext.drapeaux;
  if (src === null || typeof src !== 'object' || Array.isArray(src)) erreurs.push('drapeaux_non_objet');
  else for (const [k, val] of Object.entries(src)) {
    if (!DRAPEAUX.includes(k)) { erreurs.push('drapeau_inconnu:' + String(k).slice(0, 40)); continue; }
    if (typeof val !== 'boolean') { erreurs.push('drapeau_non_booleen:' + k); continue; }
    d[k] = val;
  }
  const banc = Array.isArray(a.chaine) && a.chaine[0] === 'banc';
  for (const k of BANC_SEUL) if (d[k] && !banc) { erreurs.push('drapeau_banc_seul:' + k); d[k] = false; }
  for (const k of NON_LIVRES) if (d[k]) { erreurs.push('drapeau_non_livre:' + k); d[k] = false; }
  for (const [k, pre] of Object.entries(PREREQUIS)) if (d[k] && !d[pre]) { erreurs.push('drapeau_sans_prerequis:' + k); d[k] = false; }
  return { v2: true, d, actifs: DRAPEAUX.filter(k => d[k]), erreurs, version: VERSION_DRAPEAUX };
}
module.exports = { lireDrapeaux, DRAPEAUX, BANC_SEUL, NON_LIVRES, PREREQUIS, VERSION_DRAPEAUX };

__mods["./drapeaux.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — SHA-256 en JavaScript pur (UTF-8). Ne dépend ni de « crypto » ni de Buffer (refusés par certains exécuteurs n8n).
// Recopie de la fonction sha256 des nœuds gelés « Requête OpenAI (rédaction) (base) » et « (mémoire) » ; recoupée avec crypto dans les tests hors ligne.
'use strict';
function sha256(msg) {
  var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var s = unescape(encodeURIComponent(String(msg))), b = [], i, j;
  for (i = 0; i < s.length; i++) b.push(s.charCodeAt(i));
  var bitLen = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
  var hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
  b.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255, (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  for (var off = 0; off < b.length; off += 64) {
    var w = new Array(64);
    for (i = 0; i < 16; i++) w[i] = ((b[off + 4 * i] << 24) | (b[off + 4 * i + 1] << 16) | (b[off + 4 * i + 2] << 8) | b[off + 4 * i + 3]) | 0;
    for (i = 16; i < 64; i++) { var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (i = 0; i < 64; i++) {
      var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K[i] + w[i]) | 0;
      var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  var out = ''; for (j = 0; j < 8; j++) out += ('00000000' + (H[j] >>> 0).toString(16)).slice(-8);
  return out;
}
// Longueur UTF-8 en octets, sans Buffer (même méthode que les nœuds gelés).
function octets(s) { return unescape(encodeURIComponent(String(s))).length; }
module.exports = { sha256, octets };

__mods["./sha256_pur.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
// NILS — conducteur v0.4.2-r-cand — texte des deux blocs de rédaction (ENG-09, CONTRAT v1 §3.2 et §4 ; K3-2 et K3-3 accordés, D-103). Texte transcrit à l'identique du contrat (fences), jamais retapé.
// Constantes seulement. Le bloc est CONSTANT : un seul texte par combinaison de drapeaux (cache stable, C4-c) ; l'intention n'est jamais injectée dans les instructions.
'use strict';
const REGLES_FORME = "Forme de la réponse (règles NILS ENGINE, transitoires). Elles précisent la forme et la longueur laissées libres plus haut, et priment sur elles. Une demande explicite du joueur (« détaille », « fais court ») prime sur elles.\n1. Une idée directrice par réponse. Pas deux pistes conditionnelles : si une information manque et change vraiment le conseil, pose la question qui tranche ; sinon, donne la piste la plus probable.\n2. Longueur selon ce que fait la réponse :\n- question de diagnostic : 15 à 40 mots, une seule question ;\n- clarification (reformuler, préciser) : 10 à 30 mots ;\n- conseil technique simple : 40 à 90 mots ;\n- explication demandée : la longueur qu'exige la demande, toujours sur une idée ;\n- analyse de ses données ou de sa progression : la longueur que justifie ce que tu lui apprends ;\n- simple échange : court et naturel.\n3. Une seule question par réponse, à la fin. Quand un diagnostic est nécessaire, la question vient avant toute prescription : ni exercice ni correction avant sa réponse. Quand ce que tu sais suffit (son message, la conversation), réponds directement, sans question. Ne repose jamais une question à laquelle il a déjà répondu. Une réponse courte se lit comme la réponse à ta dernière question.\n4. Quand l'erreur ou la trajectoire est établie, nomme d'abord le levier principal qui la corrige, en une phrase concrète, puis au plus un repère ou un test.\n5. Mots simples : pas de jargon de coach ni d'anglicisme quand un mot français courant existe. Un terme technique seulement s'il sert, expliqué en quelques mots.\n6. Si une question de diagnostic EOS est fournie, c'est elle que tu poses. Si des passages EOS correspondent, appuie ton conseil sur eux.\n7. Dans « forme », indique ce que fait ta réponse : diagnostic, clarification, conseil, explication, analyse ou echange.";
const PARAGRAPHE_SAVOIR = "Savoir général (transitoire). Quand les ressources EOS ne couvrent pas le sujet, tu peux t'appuyer sur ton savoir golfique général pour nommer le levier principal. Distingue toujours, avec des mots simples, ce que le joueur a dit ou constaté (établi), ta cause probable (« probablement », « le plus souvent ») et ce qui est vrai en général. Ne présente jamais une hypothèse comme un diagnostic établi. N'attribue jamais à NILS, à une fiche ou à un coach un contenu qui ne t'a pas été fourni. Dans « provenance », indique d'où vient le fond de ta réponse et le statut de ce que tu affirmes sur son jeu.";
module.exports = { REGLES_FORME, PARAGRAPHE_SAVOIR };

__mods["./blocs_v04.js"] = module.exports; })();
(function () { const module = { exports: {} }; const require = __req;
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

__mods["./redaction_v04.js"] = module.exports; })();
// ---- fin des modules ----
// NILS — conducteur v0.4.2-r-cand (RECETTE, inactif) — « Requête OpenAI (rédaction) » (ENG-09 lot R, voie R-I, K3-1 accordé). Prend le nom du nœud gelé v0.3.2-mem, renommé « Requête OpenAI (rédaction) (mémoire) » (code, identifiant et paramètres identiques).
// S'intercale APRÈS le nœud « (mémoire) » : ajoute le bloc de règles de forme (BLOC_TOUR) comme DERNIÈRE partie des instructions, après D0-v1, la couche CORE et, s'il est présent, le bloc mémoire v2 (inchangés, vérifiés par leurs empreintes).
// Les nœuds en aval (« Garde budget », « Sortie », « Mémoire (delta et mesures) ») lisent ce nœud par son nom : ils voient la requête RÉELLEMENT envoyée (I-4).
// Sans extension v04, ou sans « redaction_v04 » (ou drapeaux en erreur) : entrée rendue SANS AUCUNE modification (même objet) : sortie identique à v0.4.2 (V-0).
// Drapeau allumé, dans cet ordre : empreinte du bloc, instructions entrantes et D0/CORE, configuration de recette, ajout, empreintes recalculées. Tout écart : exception (INTEGRITE ou CONFIG), AUCUN appel lancé.
const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
const D = __req('./drapeaux.js').lireDrapeaux(a);
if (!D.v2 || D.erreurs.length || D.d.redaction_v04 !== true) return items;
return [{ json: __req('./redaction_v04.js').appliquerBloc(items[0].json, D.d.savoir_modele_v04 === true) }];
