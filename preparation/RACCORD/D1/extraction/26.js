// NILS — Conducteur v0.1.8 (banc L3C) — Contrôle du conducteur (après « Valider », copie de l'agent). Couche B : règles M2 ajoutées, couche A inchangée.
// T6 (arbitrages Kris du 24/11 23:45) : deux couches, chaque règle avec une SÉVÉRITÉ explicite.
// A. GARDE-FOUS GÉNÉRIQUES : frontière P1/NPE (programme, suivi promis), périmètre global de NILS (« hors de portée »),
//    refus respectés, faits connus non redemandés, similarité d'un tour à l'autre.
// B. RÈGLES MÉTIER PAR CAPACITÉ (extensibles) : REGLES_CAPACITE. Une règle = { id, severite, test(ctx) → message | null },
//    enregistrée sous une compétence ; elle ne s'applique que si la compétence a été appelée dans ce tour. Ajouter une compétence
//    (M2 en L3C, puis Mérite/M3) = ajouter ses règles ici, sans toucher la couche A ni la consigne générale.
// Sévérités : 'fidelite' (erreur de fidélité, conclusion métier interdite, promesse non réalisable) = bloquante avant ET après la
// reprise — une affirmation interdite n'est jamais rendue au joueur ; 'forme' (qualité conversationnelle) = reprise au premier
// passage, signal ensuite.
const REPRISE = $runIndex > 0;
// v0.3.0 (moteur OpenAI) : tri BLOQUANT / INFORMATIF. Sur le chemin Claude (OAI faux) tout ce qui suit est inerte.
const OAI = (() => { try { return String($('Appel du conducteur').first().json.moteur_cognitif || '') === 'openai'; } catch (e) { return false; } })();
const nO = x => ' ' + String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?%]+/g, ' ').replace(/\s+/g, ' ') + ' ';
// Prescription pédagogique chiffrée (« fais 20 balles ») : permise ; observation personnelle (« tu as fait 38 putts ») : contrôlée.
const RECO_CUE = / (essaie|essayez|fais|faites|place|places|pose|poses|vise|visez|commence|commencez|garde|gardez|repete|repetez|prends|prenez|travaille|travaillez|prevois|prevoyez|compte|comptes|lance|lancez|mets|mettez|joue|jouez|recommence|alterne|alternez|installe|tape|tapez|frappe|frappez|echauffe|reste|restez|termine|termines|cible|objectif de|serie|series|repetitions|reps|minutes de|par seance|par jour|par semaine) /;
const PERSO_CUE = / (tu as (joue|fait|rendu|mis|termine|realise|touche|rate|manque|perdu|gagne|pris|eu|obtenu|signe|reussi)|tu (fais|touches|rates|manques|rentres|perds|gagnes|moyennes|realises|enchaines)|ton index|ta carte|tes cartes|ton dernier|ta derniere|tes derniers|tes dernieres|ce tour|cette carte|ta saison|tes resultats|ton score|tes scores|chez toi|tes parties|tes statistiques|tes stats) /;
const phrasesDe = t => String(t || '').split(/(?<=[.!?…])\s+|\n+/).filter(s => s.trim());
const estReco = s => { const n = nO(s); return RECO_CUE.test(n) && !PERSO_CUE.test(n); };
const sansReco = t => phrasesDe(t).filter(s => !estReco(s)).join(' ');
   // second passage : après « Valider la reprise »
const v = { ...$input.first().json };
const x = $('Comprendre et sélectionner').first().json;
const p = $('Préparer').first().json;
const S = x.session || {};
const rep = String(v.reponse || '');
const norm = s => ' ' + String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9?]+/g, ' ').replace(/\s+/g, ' ') + ' ';
const plat = norm(rep);
const nvFidelite = [];   // bloquants avant ET après la reprise
const nvForme = [];      // bloquants au premier passage seulement
const CODES = new Map();   // T7 : message → identifiant de règle (motifs normalisés du journal)
if (v.decision === 'repondu') {
  // ----- Couche A : garde-fous génériques -----
  // A1. Frontière P1 / NPE : aucune trame semaine par semaine, aucun planning (§ 9)
  const semaines = (plat.match(/ semaine (1|2|3|4|5|6|une|deux|trois|quatre|cinq|six) /g) || []).length;
  const jalons = (rep.match(/(^|\n)\s*(semaine|s)\s*\d+\s*[:\-–]/gi) || []).length;
  if (semaines >= 3 || jalons >= 2) nvFidelite.push('programme semaine par semaine : hors de ce que NILS fait ici ; donne des pistes et un exemple de séance, sans promettre de suivi ni annoncer une fonction à venir');
  // A2 (T6, § 9) : aucun suivi promis qui n'existe pas, aucune action future promise
  if (/ (je te rappellerai|je te relancerai|je te recontacterai|je te tiendrai au courant|je suivrai (tes|ton|ta) |je vais suivre (tes|ton|ta) |je garde (en memoire )?(ton|ta) (plan|programme|suivi)|on (refera|fera) (le )?point (dans|la semaine|lundi|dimanche)|je m en souviendrai|je note (ca|cela) pour (la suite|la prochaine fois)) /.test(plat)) nvFidelite.push('suivi promis alors qu\'il n\'existe pas encore : propose seulement des pistes et un exemple de séance, sans promesse');
  // A3 (T6, § 10) : le périmètre fonctionnel global de NILS n'est jamais réduit au périmètre branché dans P1
  if (/ (merite|classements?|recherche de joueurs?|calendrier|cartes?) [a-z ]{0,60}(hors de (ma|ta|sa|notre|portee)|hors portee|ne fait (pas|plus) partie de nils|ne sont pas dans nils)| nils ne (propose|fait|gere|traite|connait) pas (le|la|les|l )?(merite|classements?|recherche|calendrier|cartes?)| (ca|cela) sort de ce que (je|nils) (sais|sait|peux|peut) faire /.test(plat)) nvFidelite.push('une compétence de NILS n\'est jamais « hors de portée » de NILS : dis seulement que tu ne l\'as pas sous la main dans cet échange');
  // A4. Refus respectés
  const refus = (S.decisions || []).concat(x.ops_code.filter(o => o.op === 'decision')).filter(d => d.nature === 'refus').map(d => d.id);
  if (refus.includes('refus-exercice') && !x.lecture_code.L.synthese && / (exercice|exo|seance|serie de|series de) /.test(plat) && !/ (pas d exercice|sans exercice|pas d exercices|pas voulu|ne voulais pas|tu ne veux pas) /.test(plat)) nvFidelite.push('il a refusé les exercices : n\'en propose pas, même sous une autre forme');
  if (refus.includes('refus-preparation') && / (preparation|preparer|travaille|entraine|exercice|piste) /.test(plat) && !/ (pas de preparation) /.test(plat)) nvFidelite.push('il a demandé seulement la date, sans préparation : ne propose rien d\'autre');
  // A5. Ne pas redemander ce qui est connu (qualité conversationnelle : forme)
  const connu = k => (S.faits || []).some(f => f.cle === k) || x.ops_code.some(o => o.cle === k && ['fait', 'corriger'].includes(o.op)) || (S.preferences || []).some(f => f.cle === k) || x.ops_code.some(o => o.cle === k && o.op === 'preference');
  const questions = rep.split(/(?<=[.!?])\s+/).filter(s => /\?\s*$/.test(s)).map(norm).join(' ');
  if (questions && connu('index') && / (ton index|quel index|index actuel) /.test(questions)) nvForme.push('il a déjà donné son index : ne le redemande pas');
  if (questions && connu('disponibilites') && / (quels jours|quand peux tu|tes disponibilites|combien de fois par semaine|quand est ce que tu peux) /.test(questions)) nvForme.push('il a déjà donné ses disponibilités : ne les redemande pas');
  if (questions && connu('objectif_index') && / (ton objectif|quel objectif) /.test(questions)) nvForme.push('il a déjà donné son objectif : ne le redemande pas');
  const repondues = (S.questions || []).filter(q => q.reponse !== undefined && q.reponse !== null).map(q => norm(q.texte)).filter(q => q.length > 12);
  if (questions && repondues.some(q => questions.includes(q.trim()))) nvForme.push('question déjà posée et répondue : ne la repose pas');
  // ----- Couche B : règles métier par capacité (sévérité explicite) -----
  const resultats = [...((() => { try { return $('Appels (initial)').first().json.resultats || []; } catch (e) { return []; } })()), ...((() => { try { return $('Appels (complément)').first().json.resultats || []; } catch (e) { return []; } })())];
  const REGLES_CAPACITE = {
    calendrier: [
      { id: 'calendrier.absence_publiee', severite: 'fidelite', test: c => { const cal = c.resultats.find(r => r.competence === 'calendrier'); return cal && ['vide', 'indisponible'].includes((cal.cc2 || {}).statut) && / (il n y a (pas|aucune) (de )?(compet|competition|epreuve|tournoi)|aucune competition (n est )?prevue|pas de competition prevue) /.test(c.plat) ? 'absence dans les calendriers publiés présentée comme une absence réelle : dis « je ne la trouve pas dans les calendriers publiés »' : null; } }
    ],
    data: [
      { id: 'data.aucune_carte', severite: 'fidelite', test: c => c.resultats.some(r => r.competence === 'data' && (r.cc2 || {}).statut === 'vide') && / (tu n as pas joue|tu n as joue aucune) /.test(c.plat) ? 'aucune carte enregistrée n\'est pas « tu n\'as pas joué »' : null },
      { id: 'data.indisponible_sans_chiffre', severite: 'fidelite', test: c => { const d = c.resultats.filter(r => r.competence === 'data'); if (!c.resultats.length || !d.length || !d.every(r => ['indisponible', 'erreur', 'refus'].includes((r.cc2 || {}).statut))) return null;
        const sienne = String(c.x.message || '') + ' ' + JSON.stringify(c.S.faits || []) + ' ' + JSON.stringify(c.x.ops_code || []) + ' ' + JSON.stringify((() => { try { return JSON.parse(c.p.dossier_txt || '{}').calculs_conducteur || []; } catch (e) { return []; } })());
        const chiffresJeu = (c.rep.match(/\d+(?:[.,]\d+)? ?(?:%|coups?|putts?|par tour)/g) || []).map(z => z.match(/\d+(?:[.,]\d+)?/)[0]).filter(z => !new RegExp('(?<![\\d.,])' + z.replace(/[.,]/, '[.,]') + '(?![\\d])').test(sienne));
        return chiffresJeu.length ? 'DATA indisponible : aucun chiffre de jeu' : null; } }
    ],
    // L3C (v0.1.8) : règles métier du contrat nils.m2.carte@1.0.0, toutes de sévérité 'fidelite' (bloquantes avant ET après la reprise).
    // fiabilite 'moyenne' est acceptée (aucune règle ne la refuse). Mérite / M3 s'ajouteront ici de la même façon.
    'data.analyse_carte': [
      { id: 'm2.chiffres_citables', severite: 'fidelite', test: c => { const R = c.m2; if (!R) return null;
        const nf = s => String(s).replace(/[+−\-]/g, '').replace(',', '.').replace(/\.0+$/, '');
        const ok = new Set();
        for (const z of (R.chiffres_citables || [])) ok.add(nf(z.texte));
        for (const tr of (R.tours || [])) { String(tr.date || '').split('-').forEach(p => ok.add(String(+p))); ok.add(String(tr.nb_trous)); ok.add(String(tr.tour_num)); ((tr.trous || {}).numeros_releves || []).forEach(v => ok.add(String(v))); ok.add(String((tr.trous || {}).releves ?? '')); }
        if (R.index_du_jour && R.index_du_jour.texte) ok.add(nf(R.index_du_jour.texte));
        if (R.qualite && R.qualite.nb_habitudes != null) ok.add(String(R.qualite.nb_habitudes));
        const siens = String(c.x.message || '') + ' ' + (c.x.historique || []).map(h => (h.message || '') + ' ' + (h.reponse || '')).join(' ') + ' ' + JSON.stringify(c.S.faits || []) + ' ' + JSON.stringify((() => { try { return JSON.parse(c.p.dossier_txt || '{}').calculs_conducteur || []; } catch (e) { return []; } })());
        const sienNum = new Set((siens.match(/\d+(?:[.,]\d+)?/g) || []).map(nf));
        const autres = (c.resultats || []).filter(r => r.capacite !== 'data.analyse_carte').map(r => JSON.stringify((r.cc2 || {}).resultat || {}) + ' ' + JSON.stringify(((r.cc2 || {}).texte_valide || {}).texte || '')).join(' ');
        const autresNum = new Set((autres.match(/\d+(?:[.,]\d+)?/g) || []).map(nf));
        const repN = c.rep.replace(/\bpar ?[345]\b/gi, ' ').replace(/\b(trous?|n°) ?\d{1,2}( et \d{1,2})?\b/gi, ' ');
        const hors = [...new Set((repN.match(/\d+(?:[.,]\d+)?/g) || []).map(nf))].filter(v => !ok.has(v) && !sienNum.has(v) && !autresNum.has(v));
        return hors.length ? 'chiffre hors de la liste des chiffres citables de la carte (' + hors.join(', ') + ') : cite seulement ceux de la liste, tels quels' : null; } },
      { id: 'm2.identifiants', severite: 'fidelite', test: c => { const R = c.m2; if (!R) return null; const ids = new Set((R.chiffres_citables || []).map(z => z.id));
        const faux = (c.v.chiffres_utilises || []).filter(s => /^(K\d|T\d|NIVEAU)[\w.]*$/.test(String(s)) && !ids.has(String(s)));
        return faux.length ? 'identifiant de chiffre inexistant déclaré (' + faux.join(', ') + ') : déclare seulement les identifiants de la liste' : null; } },
      { id: 'm2.frontiere_m3', severite: 'fidelite', test: c => { if (!c.m2) return null;
        const msgs = norm(String(c.x.message || '') + ' ' + (c.x.historique || []).map(h => h.message || '').join(' '));
        const m = c.plat.match(/ (\d+) (fairways?|greens?( en regulation)?|gir|putts?|up and down|approches? (ratees|manquees)|metres|m) /g) || [];
        const inventes = m.filter(z => !msgs.includes(z.trim().split(' ').slice(0, 2).join(' ')));
        if (inventes.length) return 'fairways, greens en régulation, putts, up and down ou distances ne sont pas dans la carte (' + inventes.map(z => z.trim()).join(', ') + ') : ne les déduis pas';
        return / (c est|ca vient de|la faute a|a cause de|explique par|vient de|viennent de|tu as perdu tes coups (au|sur le|dans le)) (ton |ta |tes |le |la |les )?(putting|putts|driving|drive|driver|mises? en jeu|fers|jeu de fers|petit jeu|approches?|chips?|bunkers?) /.test(c.plat) ? 'secteur désigné comme cause à partir de la carte seule : la carte ne le dit pas' : null; } },
      { id: 'm2.conclusions_interdites', severite: 'fidelite', test: c => { const R = c.m2; if (!R) return null; const CI = norm((R.conclusions_interdites || []).join(' | ')); const out = [];
        if (/sans double/.test(CI) && / (sans (aucun )?double|aucun double|pas de double|zero double|pas un seul double) /.test(c.plat)) out.push('« sans double » interdit sur cette carte');
        if (/source technique/.test(CI) && / (reperes? federaux|palier|nils analyse|m2|base de donnees|ma base|la fonction|une table) /.test(c.plat)) out.push('source technique nommée');
        if (/contre performance absolue/.test(CI) && / (contre performance|tu as mal joue|mauvaise (carte|partie|journee)|partie ratee|rate ta partie|catastroph\w*) /.test(c.plat)) out.push('contre-performance absolue alors que l\'index joué est dans ses habitudes');
        if (/estime/.test(CI) && R.index_joue && R.index_joue.texte && c.rep.includes(R.index_joue.texte) && !/ estime/.test(c.plat)) out.push('index joué estimé présenté comme exact : dis « estimé »');
        if (/score brut/.test(CI)) { const sb = (R.tours || []).map(t => t.score_brut).filter(v => v != null); if (/ (gros trous?|trou catastrophe|triple) /.test(c.plat) && ((R.tours || [])[0] || {}).trous && R.tours[0].trous.numeros_releves.some(h => new RegExp(' (trou |trous )?' + h + ' ').test(c.plat) && / (gros trou|catastroph|triple) /.test(c.plat))) out.push('trou relevé présenté comme un gros trou'); }
        if (/repere|18 trous/.test(CI) && R.neuf_trous && / (sur 18 trous|ramene a 18|rapporte a 18|equivalent 18|en 18 trous ca|si tu avais joue 18|index joue) /.test(c.plat)) out.push('tour de 9 trous comparé à 18 trous ou index joué cité');
        if (/habitudes/.test(CI) && R.qualite && !R.qualite.habitudes_suffisantes && / (tes habitudes|que d habitude|d habitude|ton standard|tes moyennes) /.test(c.plat)) out.push('comparaison à ses habitudes alors qu\'il a moins de 6 parties');
        if (/niveau observe au par/.test(CI) && / niveau (observe )?au par /.test(c.plat)) out.push('niveau observé au par cité alors que l\'index joué est disponible');
        return out.length ? 'conclusion interdite par la compétence : ' + out.join(' ; ') : null; } }
    ]
  };
  const m2r = resultats.find(r => r.capacite === 'data.analyse_carte' && r.cc2 && ['ok', 'partiel'].includes(r.cc2.statut) && r.cc2.resultat && r.cc2.resultat.contrat);
  const ctx = { resultats, plat, rep: OAI ? sansReco(rep) : rep, x, S, p, v, m2: m2r ? m2r.cc2.resultat : null };
  const vues = new Set();
  for (const r of resultats) for (const cle of [String(r.capacite || ''), String(r.capacite || '').split('.')[0], String(r.competence || '')]) for (const regle of (REGLES_CAPACITE[cle] || [])) {
    if (vues.has(regle.id)) continue;
    vues.add(regle.id);
    let m = null; try { m = regle.test(ctx); } catch (e) { nvForme.length; }
    if (m) { (regle.severite === 'fidelite' ? nvFidelite : nvForme).push(m); CODES.set(m, regle.id); }
  }
  // A6. Une reformulation ne reprend pas la réponse précédente (R9 consigne) ; aucune réponse ne recopie un tour précédent (forme)
  // T6 (R5) : une synthèse demandée, ou une redemande explicite (« redis-moi », « répète », « encore »), reprend par nature
  const tri = s => { const w = norm(s).trim().split(' ').filter(m => m.length > 2); const g = new Set(); for (let i = 0; i + 2 < w.length; i++) g.add(w.slice(i, i + 3).join(' ')); return g; };
  const a = tri(rep);
  const sim = h => { const b = tri(h); if (!a.size || !b.size) return 0; let k = 0; for (const z of a) if (b.has(z)) k++; return k / Math.min(a.size, b.size); };
  const prec = x.historique.slice(-4).map(h => h.reponse).filter(Boolean);
  const maxSim = prec.length ? Math.max(...prec.map(sim)) : 0;
  v.similarite_max = Math.round(maxSim * 100) / 100;
  const redemande = / (redis|redonne|repete|re explique|reexplique|encore une fois|a nouveau) /.test(norm(x.message || ''));
  if (maxSim >= 0.45 && a.size >= 8 && !x.lecture_code.L.synthese && !redemande) nvForme.push('formulation reprise d\'une réponse précédente : explique autrement, avec un autre angle');
}
const nouveaux = OAI ? [...nvFidelite] : [...nvFidelite, ...nvForme];   // moteur OpenAI : la forme est informative (jamais de reprise)
if (OAI) v.controle_informatif = nvForme.slice();
// T7 (S1) : codes stables des règles déclenchées (couche B : identifiant de la règle ; couche A : code fixe), pour le journal
const CODES_A = [[/^programme semaine par semaine/, 'A1.programme'], [/^suivi promis/, 'A2.suivi_promis'], [/^une compétence de NILS/, 'A3.perimetre'],
  [/^il a refusé les exercices/, 'A4.refus_exercices'], [/^il a demandé seulement la date/, 'A4.refus_preparation'], [/^il a déjà donné son index/, 'A5.index_connu'],
  [/^il a déjà donné ses disponibilités/, 'A5.dispos_connues'], [/^il a déjà donné son objectif/, 'A5.objectif_connu'], [/^question déjà posée/, 'A5.question_repondue'], [/^formulation reprise/, 'A6.similarite']];
v.controle_codes = nouveaux.map(m => CODES.get(m) || ((CODES_A.find(([re]) => re.test(m)) || [null, 'A.autre'])[1]));
v.controle_severites = nouveaux.map(m => nvFidelite.includes(m) ? 'fidelite' : 'forme');
const flags = [...(v.flags || []), ...nvFidelite.map(z => (REPRISE ? 'conducteur_fidelite:' : 'conducteur_bloquant:') + z.slice(0, 50)), ...nvForme.map(z => (REPRISE || OAI ? 'conducteur_signal:' : 'conducteur_bloquant:') + z.slice(0, 50))];
if (nouveaux.length && !REPRISE) return [{ json: { ...v, decision: 'a_reprendre', a_reprendre: true, bloquants: [...(v.bloquants || []), ...nouveaux], flags, controle_conducteur: nouveaux } }];
// T6 (R9, correction impérative) : après la reprise, une règle de fidélité ou un interdit métier reste bloquant — l'affirmation interdite
// n'est jamais rendue ; le repli factuel sûr de « Valider la reprise » ou la sortie en échec s'appliquent. La forme n'est que signalée.
// L3C : repli FACTUEL sûr quand une carte a été lue : seuls des faits de la carte (date, score, par), aucune analyse, aucune question
const m2Repli = (() => { try { const rr = [...($('Appels (initial)').first().json.resultats || [])].find(r => r.capacite === 'data.analyse_carte' && r.cc2 && ['ok', 'partiel'].includes(r.cc2.statut) && r.cc2.resultat); if (!rr) return null; const R = rr.cc2.resultat;
  const tt = (R.tours || []).map(t => 'le ' + t.date.split('-').reverse().join('/') + ', ' + (t.score_brut != null ? t.score_brut + ' sur un par ' + t.parcours.par : 'un par ' + t.parcours.par + ' (score brut indisponible : trou relevé)') + (t.nb_trous < 18 ? ' sur 9 trous' : ''));
  return tt.length ? 'Sur ta carte : ' + tt.join(' ; ') + '. Je n\'ai pas pu aller plus loin proprement dans l\'analyse cette fois.' : null; } catch (e) { return null; } })();
if (nvFidelite.length && REPRISE) return [{ json: { ...v, decision: 'bloque', a_reprendre: false, bloquants: [...(v.bloquants || []), ...nvFidelite], reponse: m2Repli || "Je n'ai pas réussi à finir ma réponse là-dessus proprement. Redis-moi en une phrase ce que tu attends en priorité, et je repars de là.", type_reponse: m2Repli ? 'donnees' : 'sans_reponse', flags: [...flags, ...(m2Repli ? ['repli_factuel_carte'] : [])], controle_conducteur: nouveaux } }];
return [{ json: { ...v, ...(REPRISE ? { a_reprendre: false } : {}), flags, controle_conducteur: nouveaux } }];
