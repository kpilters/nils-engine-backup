// Complément étayé (A § 6.1 et 6.3) : la rédaction peut signaler UNE capacité manquante ; le code vérifie qu'elle est
// pertinente (au catalogue, pas déjà appelée), étayée (l'extrait cité se retrouve vraiment dans le message, l'état ou un résultat),
// compatible (aucun refus, identité DATA prouvée) et dans le budget. Sinon elle est rejetée et journalisée.
const p = $('Préparer la rédaction').first(0, $runIndex).json;   // même passage que la rédaction lue
const x = $('Comprendre et sélectionner').first().json;
const rep = $input.first().json || {};
const t_fin = Date.now();
const outil = (Array.isArray(rep.content) ? rep.content : []).find(b => b.type === 'tool_use' && b.name === 'repondre');
const b = outil && outil.input ? outil.input.besoin_complementaire : null;
const norm = s => ' ' + String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9,.%]+/g, ' ').trim() + ' ';
let decision = { demande: !!b, accepte: false, motif: null, besoin: b || null };
if (b && p.complement_possible) {
  const cap = String(b.capacite || '');
  const comp = cap.split('.')[0];
  const deja = (() => { try { return ($('Appels (initial)').first().json.resultats || []).map(r => r.capacite); } catch (e) { return []; } })();   // réellement appelées
  const refus = [...x.lecture_code.refus_actifs, ...x.lecture_code.refus_ce_tour];
  const sess = x.session || {};
  const bloque = (sess.decisions || []).concat(x.ops_code.filter(o => o.op === 'decision')).filter(d => d.nature === 'refus').some(d => (d.bloque || []).some(z => z === comp || z === cap));
  const j = b.justification || {};
  const ext = norm(j.extrait).trim();
  const sources = { message: norm(x.message), etat: norm(JSON.stringify(sess)), resultat: norm(p.dossier_txt + ' ' + p.passages_txt) };
  // v0.1.3 : un extrait de RÉSULTAT est souvent reformulé (JSON → phrase : « 1,6 coup perdu » pour coups_perdus_par_tour: 1.6). Il est étayé si
  // chacun de ses nombres figure dans les résultats (1,6 = 1.6) et si au moins deux tiers de ses mots porteurs s'y retrouvent (racines de 5 lettres).
  // Message et état : citation exacte, comme avant.
  const nums = z => (String(z).match(/\d+(?:[.,]\d+)?/g) || []).map(v => v.replace(',', '.'));
  const racines = z => [...new Set(norm(z).split(/[^a-z]+/).filter(w => w.length >= 5).map(w => w.slice(0, 5)))];
  const etayeResultat = () => { const src = sources.resultat.replace(/(\d),(\d)/g, '$1.$2'); const ns = nums(j.extrait); const rs = racines(j.extrait);
    return ns.every(v => src.includes(v)) && (rs.length === 0 ? ns.length > 0 : rs.filter(r => src.includes(r)).length >= Math.ceil(rs.length * 2 / 3)); };
  const etaye = ext.length >= 4 && ((sources[j.type] || '').includes(ext) || (j.type === 'resultat' && etayeResultat()));
  const SYM = /^(PUT-(0\d|1[0-7])|PJ-(0\d|1\d|2[0-2]))$/;
  const params = { ...(b.parametres || {}) };
  // la rédaction donne parfois le libellé du symptôme au lieu de son code : on le retrouve dans le catalogue fourni, sinon rejet
  const CATALOGUE = { 'PUT-00': 'putting en general', 'PUT-03': 'putts courts', 'PUT-04': 'putts en montee courts', 'PUT-05': 'putts en descente', 'PUT-08': 'putts de 3-5 m', 'PUT-10': 'trois putts apres un green en regulation', 'PUT-15': 'trop de trois putts', 'PUT-16': 'lecture des greens', 'PUT-17': 'dosage des longs putts',
    'PJ-00': 'petit jeu en general', 'PJ-01': 'sockets', 'PJ-02': 'deux chips pour atteindre le green', 'PJ-05': 'balle souvent courte', 'PJ-06': 'approches en descente', 'PJ-09': 'sorties de bunker courtes', 'PJ-11': 'rester dans le bunker', 'PJ-13': 'rough epais', 'PJ-14': 'lies serres', 'PJ-15': 'reussi au practice', 'PJ-17': 'chips grattes ou topes', 'PJ-18': 'dosage des chips', 'PJ-19': 'choix du coup autour du green', 'PJ-20': 'petit jeu sous pression', 'PJ-21': 'pitchs grattes ou topes', 'PJ-22': 'distance des pitchs' };
  if (params.symptome && !SYM.test(String(params.symptome))) { const lib = norm(params.symptome).trim(); const trouve = Object.entries(CATALOGUE).find(([k, v]) => lib.includes(v) || v.includes(lib)); if (trouve) params.symptome = trouve[0]; }
  // v0.1.3 : libellé décrit avec d'autres mots (« approches de 50 à 100 m ») : quelques mots-clés sûrs vers un code du catalogue, sinon rejet
  const MOTS = [[/ (pitch|pitchs|wedge|approches? (de )?50|50 a 100|levees?) /, 'PJ-22'], [/ (trois putts|3 putts) /, 'PUT-15'], [/ (longs? putts?|dosage .*putt) /, 'PUT-17'], [/ (putts? courts?|un metre|1 m) /, 'PUT-03'], [/ (lecture|lire) .*green/, 'PUT-16'], [/ (bunker|sable) /, 'PJ-11'], [/ (chips?|chipping) .*(gratt|top)/, 'PJ-17'], [/ (dose|dosage) .*chips?| chips? .*(dose|dosage|distance)/, 'PJ-18']];
  if (params.symptome && !SYM.test(String(params.symptome))) { const lib = norm(params.symptome); const m = MOTS.find(([re]) => re.test(lib)); if (m) params.symptome = m[1]; }
  decision.motif = deja.includes(cap) ? 'deja_appelee'
    : bloque ? 'contraire_a_un_refus'
    : comp === 'data' && !x.identite.data_autorisee ? 'identite_non_prouvee'
    : !etaye ? 'justification_non_retrouvee'
    : cap === 'eos.consulter' && !SYM.test(String(params.symptome || '')) ? 'symptome_hors_catalogue'
    : cap === 'eos.rechercher' && !String(params.question || '').trim() ? 'question_absente'
    : (Date.now() - x.t0) > x.budget_ms - 9000 ? 'budget' : null;
  decision.accepte = decision.motif === null;
  if (decision.accepte) {
    const pr = cap === 'eos.consulter' ? { intention: params.intention === 'comprendre' ? 'comprendre' : 'sentrainer', symptome: params.symptome, index: null }
      : cap === 'eos.rechercher' ? { question: String(params.question).slice(0, 600) }
      : cap === 'calendrier.rechercher' ? { message: String(params.message || x.message).slice(0, 600) } : {};
    decision.appel = { competence: comp, capacite: cap, parametres: pr, justification: (j.type || '') + ' : ' + String(j.extrait).slice(0, 160), complement: true };
  }
} else if (b) decision.motif = 'complement_non_ouvert';
return [{ json: { complement: decision, t_redaction_fin: t_fin, redaction_ms: t_fin - p.t_redaction_debut } }];
