// NILS CAMPAGNE — Garde de la requête. Un tour par requête. Ne lève jamais d'erreur : un refus est une réponse {ok:false, refus}. Aucun appel n'est lancé avant cette garde.
const req = $('Webhook campagne').first().json || {};
const b = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : null;
const P = $('Paramètres (à renseigner par Kris)').first().json;
const refus = (code, detail) => [{ json: { ok: false, reponse: { ok: false, refus: code, detail: detail ? String(detail).slice(0, 120) : undefined } } }];
// Profils de drapeaux (liste fermée côté recette : le script n'envoie jamais de drapeau, seulement un nom de profil).
// APP-2 : profil « eval » (chaîne banc) = demo_selection + chiffres_v04 (drapeau réservé au banc, trace traces.v04.chiffres, ENG-08 §4.3). RB-22.4 (SEC-NE-22) : tout profil qui allume chiffres_v04 est joué SANS identité (voir plus bas et « Préparer l'appel »).
// APP-3 (K3-8, D-103) : profil « redaction » (v0.4.2-r, drapeaux@5) = demo_selection + redaction_v04, savoir_modele_v04 (exige redaction_v04), mesures_latence_v04 ; aucun n'est réservé au banc (drapeaux.js : BANC_SEUL) ; SANS identité (la liste fermée des champs la refuse) ; chiffres_v04 reste exclusif du profil eval.
const PROFILS = { eteint: {}, demo: { controle_contexte: true }, demo_selection: { controle_contexte: true, selection_v04: true }, eval: { controle_contexte: true, selection_v04: true, chiffres_v04: true }, redaction: { controle_contexte: true, selection_v04: true, redaction_v04: true, savoir_modele_v04: true, mesures_latence_v04: true } };
// APP-4 (E0-D1, contrat étape 0 §B.3 et §D) : profils de convergence, table fermée distincte, admis sur les seules campagnes CAMP-CONV-*. Témoin = redaction + comprehension_v04 ; relevé = témoin + releve_v04 (réservé au banc : la chaîne de l'appelant est toujours « banc ») ; memoire, memoire_v2_a1, memoire_v2_a2 = redaction (dont controle_contexte), un profil par session synthétique lue (SYNTH-E1 ; carnet V2, D-200). La réservation du tour (session, tour, jeton) n'est PAS ici : table fermée de « Préparer l'appel » (E0-S1 B-1).
const PROFILS_CONV = { conv_temoin: Object.assign({}, PROFILS.redaction, { comprehension_v04: true }), conv_releve: Object.assign({}, PROFILS.redaction, { comprehension_v04: true, releve_v04: true }), memoire_v2_a1: Object.assign({}, PROFILS.redaction), memoire_v2_a2: Object.assign({}, PROFILS.redaction), memoire: Object.assign({}, PROFILS.redaction) };
const PROFILS_MEMOIRE = ['memoire', 'memoire_v2_a1', 'memoire_v2_a2'];
// APP-4 (E0-S1 B-4) : toute campagne CAMP-CONV-* est rattachée à ENV-BENCH par le code ; Paramètres ne peut pas la rattacher ailleurs.
const PREFIXE_CONV = /^CAMP-CONV-/, ENV_CONV = 'ENV-BENCH';
// RB-22.4 : champs qui porteraient une identité (ou une mémoire de joueur) vers le conducteur. Aucun n'est admis pour un profil qui allume chiffres_v04 ; la liste fermée des champs (OK, plus bas) les refuse déjà pour tous les profils.
const IDENTITE = ['identite', 'compte', 'compte_test', 'data_autorisee', 'sceau', 'joueur_id', 'memoire_e1'];
const ID = /^[A-Za-z0-9]{10,40}$/;
const obj = v => v && typeof v === 'object' && !Array.isArray(v);
if (!ID.test(String(P.conducteur_id || '')) || !ID.test(String(P.table_registre_id || '')) || P.conducteur_id === 'crSYXfMwpLb9zhEN') return refus('installation_incomplete', 'parametres a renseigner');
if (!obj(P.enveloppes_usd) || !obj(P.campagne_enveloppe) || !Array.isArray(P.campagnes_ouvertes)) return refus('installation_incomplete', 'enveloppes, table campagne ou liste ouverte');
// SEC-NE-20 E2 : échéance du canal, contrôlée AVANT la lecture du corps, du registre et de tout appel. Aucune erreur levée : une réponse {ok:false, refus}.
const ECH = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
const echeance = typeof P.ouvert_jusqu_au === 'string' && ECH.test(P.ouvert_jusqu_au.trim()) ? Date.parse(P.ouvert_jusqu_au.trim()) : NaN;
if (!Number.isFinite(echeance)) return refus('canal_sans_echeance', 'ouvert_jusqu_au absent, illisible ou sans decalage horaire');
const maintenant = Date.now();
if (maintenant >= echeance) return refus('canal_expire', 'echeance depassee');
if (echeance - maintenant > 7 * 24 * 3600 * 1000) return refus('echeance_trop_lointaine', 'plus de 7 jours');
if (!b) return refus('corps_invalide', 'objet JSON attendu');
// RB-22.4 : pour un profil qui allume chiffres_v04, toute clé d'identité est refusée avec un code propre, AVANT la liste fermée : « identité absente » est imposée par le code (et non synthétique : la garde est plus stricte que RB-22.3).
const profilDemande = typeof b.profil === 'string' && Object.prototype.hasOwnProperty.call(PROFILS, b.profil) ? PROFILS[b.profil] : null;
if (profilDemande && profilDemande.chiffres_v04 === true) { const k = IDENTITE.find(x => Object.prototype.hasOwnProperty.call(b, x)); if (k) return refus('identite_interdite_profil_chiffres', k); }
const OK = ['campagne', 'enveloppe', 'go_ref', 'profil', 'session_id', 'tour_id', 'message', 'session', 'historique'];
for (const k of Object.keys(b)) if (!OK.includes(k)) return refus('champ_non_admis', k.slice(0, 30));
if (typeof b.campagne !== 'string' || !/^CAMP-[A-Z0-9-]{2,40}$/.test(b.campagne)) return refus('campagne_invalide');
const conv = PREFIXE_CONV.test(b.campagne);
const inscrite = Object.prototype.hasOwnProperty.call(P.campagne_enveloppe, b.campagne);
if (conv && inscrite && P.campagne_enveloppe[b.campagne] !== ENV_CONV) return refus('campagne_conv_hors_env_bench', b.campagne);
if (!conv && !inscrite) return refus('campagne_sans_enveloppe', b.campagne);
const env = conv ? ENV_CONV : P.campagne_enveloppe[b.campagne];
if (typeof env !== 'string' || !Object.prototype.hasOwnProperty.call(P.enveloppes_usd, env) || !(Number(P.enveloppes_usd[env]) > 0)) return refus('enveloppe_sans_plafond', String(env));
if (typeof b.enveloppe !== 'string' || b.enveloppe !== env) return refus('enveloppe_incoherente', 'la requete ne porte pas l\'enveloppe de la campagne');
if (!P.campagnes_ouvertes.includes(b.campagne)) return refus('campagne_non_ouverte', b.campagne);
if (typeof b.go_ref !== 'string' || !/^GO_CAMP_[A-Za-z0-9_-]{3,40}$/.test(b.go_ref)) return refus('go_ref_invalide', 'GO_CAMP_<reference> attendu');
const table = typeof b.profil !== 'string' ? null : Object.prototype.hasOwnProperty.call(PROFILS, b.profil) ? PROFILS : Object.prototype.hasOwnProperty.call(PROFILS_CONV, b.profil) ? PROFILS_CONV : null;
if (!table) return refus('profil_inconnu');
if (table === PROFILS_CONV && !conv) return refus('profil_reserve_campagne_conv', b.profil);
// E0-S1 B-5 : aucun profil ne réunit la mémoire avec chiffres_v04 ou releve_v04.
if (PROFILS_MEMOIRE.includes(b.profil) && (table[b.profil].chiffres_v04 || table[b.profil].releve_v04)) return refus('profil_memoire_incompatible');
if (typeof b.session_id !== 'string' || !/^[A-Za-z0-9_-]{3,60}$/.test(b.session_id)) return refus('session_id_invalide');
if (!Number.isInteger(b.tour_id) || b.tour_id < 1 || b.tour_id > 200) return refus('tour_id_invalide');
if (typeof b.message !== 'string' || !b.message.trim() || b.message.length > 2000) return refus('message_invalide');
if (!b.session || typeof b.session !== 'object' || Array.isArray(b.session)) return refus('session_invalide');
if (!Array.isArray(b.historique) || b.historique.length > 60) return refus('historique_invalide');
if (JSON.stringify(b).length > 300000) return refus('requete_trop_grande');
return [{ json: { ok: true, appel: { campagne: b.campagne, enveloppe: env, go_ref: b.go_ref, profil: b.profil, drapeaux: Object.assign({}, table[b.profil]), session_id: b.session_id, tour_id: b.tour_id, message: b.message, session: b.session, historique: b.historique } } }];
