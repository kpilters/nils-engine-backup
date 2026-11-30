// NILS ENGINE - QUALYS - QUAL-V041-R2. Oracle INDEPENDANT de S-2 (R-5.1) et de R-5.1-a (autocorrection), HORS LIGNE, lecture seule.
// Sources des attendus (et non le code livre) :
//   - classement par jour, valeurs posees, application a ops_code : preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md, R-5.1 ;
//   - R-5.1-a : preparation/ENG-06/CONFIRMATIONS_ENG-06.md sect. 3 (adoptee par D-080), AV-1 v1.2 sect. 2.
// Les motifs sont recopies du TEXTE du contrat. La normalisation est celle de la ligne gelee de CS, extraite de l'EXPORT GELE (792622d8...).
// Lecture de « dernier jour retire » : jour effectivement retire de D, C ou H (donc classe), de plus grande position.
// Execution : la sortie de « (base) » est produite par le code de l'export gele (banc_aig.executerChaine) ; le noeud
// « Comprendre et selectionner » v0.4 est execute tel qu'il est livre dans le candidat (jsCode), drapeau selection_v04 allume.
// Comparaison : sous-suite des operations preference disponibilites / indisponibilites / habitudes_entrainement de ops_code, dans l'ordre,
// et absence de toute autre difference d'ops_code hors retrait d'un « repondre » (S-4).
// Corpus : 187 tours geles (banc ouvert, D-067) + batterie synthetique ci-dessous (avec etats). Aucun texte de message en sortie
// sauf --detail (tours en ecart seulement, affichage local).
// Usage : node oracle_s2_r51a.js <racine_extraction> [--detail]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const R = path.resolve(process.argv[2]);
const DETAIL = process.argv.includes('--detail');
const E = p => path.join(R, 'engine', 'conducteur', p);
const gelBrut = fs.readFileSync(E('CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json'));
const candBrut = fs.readFileSync(E('V04_1/candidat/workflow_conducteur_v0_4_1_cand.json'));
const r3Brut = fs.readFileSync(E('CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json'));
const p87Brut = fs.readFileSync(E('P2A_28-11/plan_87_tours.json'));
const BA = require(E('V04_28-11/src/banc_aig.js'));
const gele = JSON.parse(gelBrut), cand = JSON.parse(candBrut);
const SEL = 'Comprendre et sélectionner';
const codesGel = BA.charger(gele).codes;
const noeudV04 = cand.nodes.find(n => n.name === SEL);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x)) ? Object.keys(x).sort().reduce((o, kk) => { o[kk] = x[kk]; return o; }, {}) : x);

// ---- normalisation : ligne gelee de CS ----
const ligneN = codesGel[SEL].split('\n').find(l => /^const n = ' ' \+ msg\.normalize/.test(l));
if (!ligneN) { console.log(JSON.stringify({ arret: 'ligne de normalisation gelee introuvable' })); process.exit(2); }
const norm = new Function('msg', 'return ' + ligneN.replace(/^const n = /, '').replace(/;\s*$/, ''));

// ---- R-5.1, recopie du texte du contrat ----
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const ART = '(?:le |les |tous les |chaque |ce |du )?';
function classe(n, j) {
  const c1 = [' (?:pas|sauf|jamais|plus|ni|indispo|indisponible|impossible) (?:dispo |disponible |libre |possible )?' + ART + j,
    ' (?:je ne peux pas|je peux pas|je ne pourrai pas|je pourrai pas|je ne pourrais pas|je pourrais pas)(?: [a-z]+){0,2} ' + ART + j,
    ' (?:je travaille|je bosse|je taffe|j ai boulot|je suis au (?:boulot|travail)|je suis pris|je suis occupe) ' + ART + j,
    ' ' + j + 's? (?:je (?:ne )?(?:peux|pourrai|suis) pas|je bosse|je taffe|je suis au (?:boulot|travail)|je suis pris|je suis occupe|c est (?:pas possible|impossible|mort|complique)|pas possible|impossible|je travaille (?!(?:mon|ma|mes|le|la|les|au|sur|un|une|du|des) ))'];
  if (c1.some(s => new RegExp(s).test(n))) return 'C';
  const c2 = [' (?:je peux|je pourrai|dispo|disponible|libre|j ai le temps|j ai du temps|je suis la)(?: [a-z]+){0,4} ' + ART + j,
    ' ' + j + 's? (?:je peux|je suis dispo|je suis disponible|je suis libre|c est bon|ca me va|oui) '];
  if (c2.some(s => new RegExp(s).test(n))) return 'D';
  if (/ (compet\w*|tournoi|grand prix| gp |epreuve|inscri\w*|cours|lecon|rendez vous|rdv|stage|match|interclubs?|prevu|reserve\w*|depart a) /.test(n)
    || [' ' + j + 's? \\d', ' ' + j + ' prochain', ' ce ' + j].some(s => new RegExp(s).test(n))) return 'E';
  if (/ (je joue|on joue|je m entraine|on s entraine|je travaille|je fais|je pratique|je vais au (?:practice|golf|club)|d habitude|habituellement|en general|souvent|toujours) /.test(n)
    && new RegExp(' (?:le|les|tous les|chaque) ' + j).test(n)) return 'H';
  return null;
}
// ---- R-5.1-a, recopie de CONFIRMATIONS sect. 3 ----
const MARQ = '(?:non pardon|pardon|enfin non|ah non|non attends|je veux dire|je voulais dire|plutot)';
function derniereCorrection(n) {   // derniere correspondance (position la plus grande), recherche ancree a chaque position
  const re = new RegExp(' ' + MARQ + ' ' + ART + '(' + JOURS.join('|') + ')', 'y');
  let res = null;
  for (let i = 0; i < n.length; i++) { re.lastIndex = i; const m = re.exec(n); if (m) res = { p: i, jc: m[1] }; }
  return res;
}
function attenduS2(message, session) {
  const n = norm(message);
  const cl = {};
  for (const j of JOURS) if (n.includes(' ' + j)) cl[j] = classe(n, j);
  const mc = derniereCorrection(n);
  let autocorrection = false;
  if (mc) {
    const retires = [];
    for (const j of JOURS) {
      if (j === mc.jc || !n.includes(' ' + j)) continue;
      const apres = n.indexOf(' ' + j, mc.p) >= 0 && n.indexOf(' ' + j, mc.p) >= mc.p;
      const seulementAvant = n.indexOf(' ' + j) < mc.p && n.indexOf(' ' + j, mc.p) < 0;
      if (!seulementAvant || apres) continue;
      if (cl[j] === 'D' || cl[j] === 'C' || cl[j] === 'H') retires.push({ j, pos: n.lastIndexOf(' ' + j), c: cl[j] });
      if (cl[j]) autocorrection = true;
      cl[j] = null;
    }
    retires.sort((a, b) => a.pos - b.pos);
    if (!cl[mc.jc] && retires.length) cl[mc.jc] = retires[retires.length - 1].c;
  }
  const D = JOURS.filter(j => cl[j] === 'D'), C = JOURS.filter(j => cl[j] === 'C'), H = JOURS.filter(j => cl[j] === 'H');
  const pref = k => { const p = (session.preferences || []).find(z => z.cle === k); return p && Array.isArray(p.valeur) ? p.valeur : []; };
  const Detat = pref('disponibilites'), Cetat = pref('indisponibilites');
  const calc = [];
  if (D.length) calc.push(['disponibilites', D]); else if (C.some(j => Detat.includes(j))) calc.push(['disponibilites', Detat.filter(j => !C.includes(j))]);
  if (C.length) calc.push(['indisponibilites', C]); else if (D.some(j => Cetat.includes(j))) calc.push(['indisponibilites', Cetat.filter(j => !D.includes(j))]);
  if (H.length) calc.push(['habitudes_entrainement', H]);
  return { calc, marqueur: !!mc, autocorrection };
}
const CLES = ['disponibilites', 'indisponibilites', 'habitudes_entrainement'];
function opsAttendues(xOps, calc) {   // « Application a ops_code »
  const B = xOps.find(o => o && o.op === 'preference' && o.cle === 'disponibilites');
  if (calc.length === 1 && calc[0][0] === 'disponibilites' && B && canon(calc[0][1]) === canon(B.valeur)) return xOps;
  if (!calc.length && !B) return xOps;
  return [...xOps.filter(o => !(o && o.op === 'preference' && o.cle === 'disponibilites')), ...calc.map(([cle, valeur]) => ({ op: 'preference', cle, valeur }))];
}
function executerNoeudV04(entree, appel) {
  const it = [{ json: entree }];
  const $input = { first: () => it[0], last: () => it[0], all: () => it };
  const $ = nom => { if (nom !== 'Appel du conducteur') throw new Error('reference inattendue : ' + nom); const j = { json: appel }; return { first: () => j, last: () => j, all: () => [j] }; };
  const f = new Function('$input', '$', '$json', '$getWorkflowStaticData', '"use strict";\n' + noeudV04.parameters.jsCode);
  return f($input, $, entree, () => { throw new Error('static data interdite'); });
}
// ---- corpus ----
const p87 = JSON.parse(p87Brut), r3 = JSON.parse(r3Brut);
const ST = (k, v) => ({ preferences: [{ cle: k, valeur: v }] });
const SYNTH = [
  // T-24 et T-25 (contrat), puis cas de QUALYS
  ['T24-a', 'je joue le jeudi… non pardon, le vendredi'], ['T24-b', 'je suis dispo le mardi, enfin non, le jeudi'], ['T24-c', 'le samedi ça me va, plutôt le dimanche'],
  ['T25', 'Et le jeudi aussi, plutôt en fin de journée'],
  ['Q-01', 'Je joue le jeudi, non pardon, le vendredi'], ['Q-02', 'Je suis dispo le lundi, pardon le mardi, enfin non le mercredi'],
  ['Q-03', 'Je ne peux pas le lundi, ah non, le mardi'], ['Q-04', 'Je suis dispo le mardi, pardon le jeudi, et le mardi aussi'],
  ['Q-05', 'Je suis dispo le mardi et le jeudi, je veux dire le jeudi et le samedi'], ['Q-06', 'je joue le samedi et non le dimanche'],
  ['Q-07', 'je préfère le mardi plutôt que le jeudi'], ['Q-08', 'Pardon, je suis dispo le mardi'], ['Q-09', 'Je veux dire le samedi'],
  ['Q-10', 'Plutôt le Dimanche, je suis libre le samedi'], ['Q-11', 'je travaille le samedi, non attends, le dimanche'],
  ['Q-12', 'je suis libre le lundi… je voulais dire tous les mercredis'], ['Q-13', 'je suis dispo le mardi, plutôt le jeudi'],
  ['Q-14', 'je joue le mardi, ah non le mardi c est le cours, plutôt le jeudi'], ['Q-15', 'je suis dispo le lundi au matin et pour le mercredi je ne sais pas, pardon, le vendredi'],
  ['Q-16', 'pas le mardi, pardon, pas le jeudi'], ['Q-17', 'je peux le samedi, enfin non, le samedi je bosse'], ['Q-18', 'le samedi 12, plutôt le dimanche'],
  ['Q-19', 'je suis dispo le mardi soir, enfin non le mercredi soir'], ['Q-20', 'je fais du practice le lundi, je veux dire chaque jeudi'],
  ['Q-21', 'ma compète est le samedi, pardon le dimanche'], ['Q-22', 'je suis dispo le mardi pardon le jeudi', ST('indisponibilites', ['jeudi'])],
  ['Q-23', 'je peux pas le mardi, enfin non, le samedi', ST('disponibilites', ['mardi', 'samedi'])], ['Q-24', 'je ne peux plus le mardi', ST('disponibilites', ['mardi', 'samedi'])],
  ['Q-25', 'finalement je suis libre le jeudi', ST('indisponibilites', ['jeudi'])], ['Q-26', 'je suis dispo le mardi', ST('disponibilites', ['mardi'])],
  ['Q-27', 'je suis pas dispo le mardi'], ['Q-28', 'je travaille le putting le mardi'], ['Q-29', 'les samedis je m\'entraîne au practice'], ['Q-30', 'le samedi je bosse'],
  ['Q-31', 'je suis dispo le mardi mais pas le jeudi'], ['Q-32', 'Plutôt le samedi'], ['Q-33', 'non pardon'], ['Q-34', 'je suis dispo le jeudi, pardon, le jeudi'],
  ['Q-35', 'je suis dispo le lundi, pardon le mardi', ST('disponibilites', ['lundi'])], ['Q-36', 'JE SUIS DISPO LE LUNDI, ENFIN NON, LE VENDREDI']
];
const corpus = [...p87.map(x => ({ id: x[0], message: x[1], session: {} })), ...r3.cas.map(c => ({ id: c.id, message: c.tours[0].message, session: {} })),
  ...SYNTH.map(([id, m, s]) => ({ id: 'SYN-' + id, message: m, session: s || {} }))];
const out = { version: 'nils.qualys.oracle_s2_r51a@1', empreintes: { export_gele: sha(gelBrut), candidat: sha(candBrut), r3: sha(r3Brut), p87: sha(p87Brut), noeud_v04: sha(noeudV04.parameters.jsCode), oracle: sha(fs.readFileSync(__filename)) },
  tours: corpus.length, geles: corpus.length - SYNTH.length, synthetiques: SYNTH.length, conformes: 0, ecarts: [], avec_marqueur: 0, autocorrections: 0, s2_modifies: 0, synth: {} };
for (const c of corpus) {
  const appel = { v: 1, session_id: 'qualys-r2-' + String(c.id).toLowerCase().replace(/[^a-z0-9-]/g, '-'), tour_id: 1, chaine: ['banc', 'r2'], message: c.message, session: c.session, historique: [], date_ref: '2026-11-30', v04: { v: 2, drapeaux: { selection_v04: true } } };
  const x = BA.executerChaine(codesGel, appel)[SEL][0];
  const y = executerNoeudV04(x, appel)[0].json;
  const att = attenduS2(c.message, c.session);
  if (att.marqueur) out.avec_marqueur++;
  if (att.autocorrection) out.autocorrections++;
  const xOps = Array.isArray(x.ops_code) ? x.ops_code : [];
  const yOps = (Array.isArray(y.ops_code) ? y.ops_code : []).filter(o => !(o && o.op === 'repondre' && !xOps.some(z => canon(z) === canon(o)) ));
  const prefs = l => l.filter(o => o && o.op === 'preference' && CLES.includes(o.cle)).map(o => o.cle + '=' + o.valeur.join(','));
  const autres = l => l.filter(o => !(o && o.op === 'preference' && CLES.includes(o.cle)) && !(o && o.op === 'repondre')).map(canon);
  const attOps = opsAttendues(xOps, att.calc);
  const ok = canon(prefs(attOps)) === canon(prefs(yOps)) && canon(autres(attOps)) === canon(autres(y.ops_code || []));
  if (canon(attOps) !== canon(xOps)) out.s2_modifies++;
  if (ok) out.conformes++; else out.ecarts.push({ id: c.id, attendu: prefs(attOps), obtenu: prefs(y.ops_code || []), ...(DETAIL ? { n: norm(c.message) } : {}) });
  if (c.id.startsWith('SYN-')) out.synth[c.id] = { attendu: prefs(attOps), base: prefs(xOps), ok };
}
console.log(JSON.stringify(out, null, 1));
process.exit(out.ecarts.length ? 1 : 0);
