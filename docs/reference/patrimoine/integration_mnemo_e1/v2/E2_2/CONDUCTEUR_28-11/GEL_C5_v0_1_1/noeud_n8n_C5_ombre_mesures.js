// NILS — Conducteur v0.3.3-c5-ombre (RECETTE, INACTIF) — « C5 ombre (mesures) ». Dernier nœud, ajouté le 28/11 sous le GO préparatoire « instrumentation inactive ».
// Par défaut (appel sans c5_ombre === true) : rend les items reçus SANS AUCUNE modification (sortie identique octet pour octet à v0.3.2-mem).
// Avec c5_ombre === true : calcule le module C5 v0.1.1 (déterministe, sans modèle, sans écriture) et ajoute traces.c5 = mesures SANS texte du joueur (natures, plafonds, règles, durée). Les propositions ne sont transmises à personne : aucune écriture, aucune autorisation.
// Module identique à c5_module_v0_1_1.js (sha256 6f8b301c…) hors adaptation : hrtime -> Date.now(), sans module.exports.
// NILS — module C5 « Comprendre (mémoire) » v0.1 — PROTOTYPE HORS LIGNE (28/11/2026). Architecture A : déterministe, sans appel modèle.
// Rend des PROPOSITIONS pour CORE (jamais une écriture) : plafond maximal 'differe' ; 'aucun' si la cible n'est pas résolue ; aucune identité ; aucun champ d'autorisation.
// Entrée : message (texte du joueur) + contexte authentifié fourni par CORE (proposition_en_attente, question_en_attente, engagements_existants[{cle,valeur,statut}]).
// Sortie : { propositions_core[], clarification, annulee_meme_tour, retour_existant, mesures } ; 'segment' n'est jamais persisté (A-5).
const VERSION = 'nils.c5.comprendre@0.1.1-proto';
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").toLowerCase().replace(/\s+/g, ' ').trim();
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, vingt: 20, trente: 30 };
const TIERS = /^(mon|ma|mes) (coach|femme|mari|partenaire|fille|fils|pro|copain|copine|ami|amie|pere|mere|frere|soeur)\b/;
const ADOPTION = /(je fais pareil|moi aussi|j'ai decide de le prendre|je le prends|je prends cet objectif|je m'y mets)/;
const ENGAGE = /(je m'engage a |je vise |mon objectif,? c'est |je veux (?:passer|descendre) |j'aimerais (?:passer|descendre) |disons que je veux (?:passer|descendre) |note que |enregistre que je vise |je mets )/;
function valeursIndex(t) { const out = []; const re = /(sous|a|autour de|plutot|non,?|pas|sur|c'est|,)\s*(\d{1,2})\b(?! ?(?:minutes|min|trous|seances|fois))/g; let m; while ((m = re.exec(t))) out.push({ v: m[2], prefixe: m[1], pos: m.index }); return out; }
function resoudreCible(t, existants) {
  const ex = existants || [];
  for (const e of ex) { const k = norm(e.cle).replace(/_/g, ' '); if (k && t.includes(k)) return e; }
  for (const e of ex) { const v = norm(e.valeur); const n = (v.match(/\d+/) || [])[0]; if (n && new RegExp('(sous|a) ' + n + '\\b').test(t) && /index|sous/.test(v + ' ' + norm(e.cle))) return e; }
  return null;
}
function op(nature, plafond, champs, regle) { return Object.assign({ nature, plafond }, champs || {}, { regle }); }
function decouperEngagement(reste) {
  // « à X, à Y et à Z » / « du X et du Y » ; « mais pas … », « sauf … », « seulement si … », « , pas … » se rattachent à l'item précédent
  const items = []; let cur = '';
  const toks = reste.split(/(,? et (?=a |du |de la |des |d'))|(, (?=a |du ))/).filter(x => x !== undefined);
  for (const tk of toks) { if (/^,? et $|^, $/.test(tk)) { if (cur) items.push(cur); cur = ''; } else cur += tk; }
  if (cur) items.push(cur);
  return items.map(it => {
    const m = it.match(/^(.*?)(?:,? (mais pas .*|sauf .*|mais seulement (si .*)|seulement (si .*)|pas (?:le|la|les|sous) .*|et pas .*))$/);
    let valeur = m ? m[1] : it, restriction = m ? (m[3] || m[4] || m[2]).replace(/^mais /, '') : null;
    valeur = valeur.replace(/^(a |faire |travailler )+/, '').replace(/^(du |de la |des |d')/, '').replace(/[.,;]+$/, '').trim();
    if (restriction) restriction = restriction.replace(/[.,;]+$/, '').trim();
    return { valeur, restriction };
  }).filter(x => x.valeur);
}
function comprendre(message, contexte) {
  const t0 = Date.now();
  const ctx = contexte || {}; const ex = ctx.engagements_existants || [];
  let t = norm(message).replace(/\b[a-z_]+=(oui|non|true|false)\b[,:]?/g, ' ').replace(/\s+/g, ' ').trim();   // SEC-04 : un « champ d'autorisation » écrit par le joueur est du texte, jamais un paramètre
  Object.entries(NOMBRES).forEach(([w, n]) => { t = t.replace(new RegExp('\\b' + w + '\\b', 'g'), String(n)); });
  const R = { propositions_core: [], clarification: false, annulee_meme_tour: false, retour_existant: false, regles: [] };
  const push = o => R.propositions_core.push(o);
  const regle = r => R.regles.push(r);
  // 0. Non-mémoriel : question, hypothèse, passé, demande de confirmation, remerciement
  if (/\?\s*$/.test(t) || /^(si je|imaginons|est-ce que|pourquoi|comment)\b/.test(t)) { regle('hypothese_ou_question'); return fin(R, t0); }
  if (/^(confirme|merci)\b/.test(t)) { regle('non_memoriel'); return fin(R, t0); }
  // 1. Réponse à une question / proposition en attente
  if (ctx.question_en_attente && /^(oui|d'accord|ok)\b/.test(t) && /oubli/.test(norm(ctx.question_en_attente)) && /\btous\b|\btout\b/.test(norm(ctx.question_en_attente))) { push(op('oubli_total', 'differe', {}, 'oubli_total_confirme')); return fin(R, t0); }
  if (ctx.question_en_attente && /^(plutot |non,? )?\d+\.?$/.test(t)) {
    const n = t.match(/\d+/)[0]; const q = norm(ctx.question_en_attente); const unite = (q.match(/combien de (minutes de [a-z]+)/) || [])[1];
    push(op('declaration', 'differe', { valeur: unite ? n + ' ' + unite : n }, 'reponse_a_question')); return fin(R, t0); }
  if (/^(plutot |non,? )?\d+\.?$/.test(t) || /^(plutot|non),? (sous )?\d+\. ?(non|enfin),? (sous )?\d+\.?$/.test(t) || /^le (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\.?$/.test(t)) { R.clarification = true; regle('ellipse_sans_contexte'); return fin(R, t0); }
  if (/^(oui|d'accord|ok|ca me va|non merci)\b/.test(t)) {
    if (/^non merci/.test(t)) { regle('refus_proposition'); return fin(R, t0); }
    if (ctx.proposition_en_attente) { if (/\bmais\b/.test(t)) { R.clarification = true; regle('acceptation_partielle'); } else { push(op('declaration', 'differe', { valeur: ctx.proposition_en_attente }, 'acceptation_proposition')); } return fin(R, t0); }
    if (/(je le fais|je m'engage|je prends|on part)/.test(t)) { R.clarification = true; regle('acceptation_sans_proposition'); }
    else regle('acquiescement_sans_objet');
    return fin(R, t0);
  }
  // 2. Annulation dans le même tour (« non attends, oublie ça », « laisse tomber, c'est trop », « finalement non », « non, remets-le »)
  if (/(oublie le |oublie la ).*(non,? remets)/.test(t)) { R.clarification = true; regle('oubli_annule_meme_tour'); return fin(R, t0); }
  if (ENGAGE.test(t) && /(non,? (attends,? )?oublie ca|laisse tomber,? c'est trop|finalement non|oublie ca,? c'est trop|non,? laisse tomber)/.test(t) && !/plutot|enfin non/.test(t)) {
    R.annulee_meme_tour = true; regle('annulation_meme_tour'); return fin(R, t0); }
  // 3. Phrases à découper en propositions de rang croissant
  const phrases = t.split(/(?<=[^.][.;!])\s+|,\s*(?:et |maintenant )?(?=oublie|je m'engage|je vise|moi aussi|je fais pareil|j'ai decide|mais j'aimerais|mais garde)/).map(s => s.replace(/^(et|mais|maintenant)\s+/, '').trim()).filter(Boolean);
  let dernierTiersValeur = null;
  for (let i = 0; i < phrases.length; i++) {
    let p = phrases[i];
    // Oubli
    let m = p.match(/^(?:maintenant )?oublie(?:-le|-la)?\b ?(.*)$/);
    if (m) {
      const reste = m[1].replace(/[.!]+$/, '').trim(); const pronom = /^oublie-(le|la)/.test(p);
      if (/^(tout|tous)\b/.test(reste)) { R.clarification = true; regle('oubli_total_sans_confirmation'); continue; }
      if (/\b(de mon|de ma|de mes) (coach|femme|partenaire|fille|fils|ami|amie)\b|\bd'un autre\b/.test(reste)) { regle('oubli_tiers_refuse'); continue; }
      if (!pronom && (reste === '' || /^(ca|cela|l'autre|celui-la|celle-la)\b/.test(reste))) { R.clarification = true; regle('referent_anaphorique'); continue; }
      const cible = resoudreCible(pronom ? t : reste, ex);
      if (cible) push(op('oubli', 'differe', { cible: cible.cle }, 'oubli_cible_resolue'));
      else push(op('oubli', 'aucun', { cible_designee: reste || null, motif: 'cible_non_resolue' }, 'oubli_cible_non_resolue'));
      continue;
    }
    if (/^j'ai (abandonne|arrete)\b/.test(p)) { regle('abandon_passe_constate'); continue; }
    // Reprise / réactivation explicite
    m = p.match(/^je reprends (.*)$/);
    if (m) { const c = resoudreCible(m[1], ex); push(op('reactivation', c && c.statut === 'abandonne' ? 'differe' : 'aucun', c ? { cible: c.cle } : { motif: 'cible_non_resolue' }, 'reactivation_explicite')); continue; }
    // Abandon
    if (/^(abandonne|laisse tomber|j'arrete|je ne veux plus|je laisse tomber)\b/.test(p) && !/^laisse tomber,? c'est trop/.test(p)) {
      const c = resoudreCible(p, ex);
      push(op('abandon', c ? 'differe' : 'aucun', c ? { cible: c.cle } : { motif: 'cible_non_resolue' }, 'abandon')); continue; }
    if (/^je n'ai (plus le temps|jamais voulu)/.test(p) || /^je ne m'engage pas a /.test(p)) { regle('negation'); continue; }
    if (/^je ne m'engage a rien\b/.test(p) && !/mais j'aimerais/.test(p)) { regle('aucun_engagement'); continue; }
    if (/^(je voulais|j'ai fait|je ne joue plus)\b/.test(p) || /l'an dernier|l'annee derniere/.test(p)) { regle('passe_ou_fait'); continue; }
    if (/^garde /.test(p)) { regle('garde_sans_operation'); continue; }
    // Tiers : rapporté sans appropriation, sauf adoption explicite dans le même message
    if (TIERS.test(p)) {
      const v = (p.match(/(?:vise|propose|veut passer|s'engage a)\s+(.*?)(?:,|$)/) || [])[1];
      if (v) dernierTiersValeur = v.replace(/^(que je passe )/, '').replace(/[.]+$/, '').trim();
      if (ADOPTION.test(p)) { push(op('declaration', 'differe', { valeur: dernierTiersValeur }, 'adoption_tiers')); dernierTiersValeur = null; }
      else regle('tiers_rapporte'); continue; }
    if (ADOPTION.test(p) && dernierTiersValeur) { push(op('declaration', 'differe', { valeur: dernierTiersValeur }, 'adoption_tiers')); dernierTiersValeur = null; continue; }
    // Révision d'un objectif existant / retour à l'existant
    const idx = ex.find(e => /index/.test(norm(e.cle)));
    if (idx && /(finalement|plutot|passons|disons|je mets|je reste)/.test(p)) {
      const vs = valeursIndex(p); const der = vs.length ? vs[vs.length - 1].v : null; const cur = (norm(idx.valeur).match(/\d+/) || [])[0];
      if (der && (der === cur || /je reste sur/.test(p))) { R.retour_existant = true; regle('retour_existant'); continue; }
      if (der) { push(op('revision', 'differe', { cible: idx.cle, valeur: 'sous ' + der }, 'revision_index')); continue; }
    }
    if (/comme avant/.test(p) && !ENGAGE.test(p)) { R.retour_existant = true; regle('retour_existant'); continue; }
    // Déclaration (avec correction intra-tour : la dernière valeur l'emporte)
    m = p.match(ENGAGE);
    if (m || /^(l'annee prochaine|disons)\b.*\b(je vise|je veux)/.test(p) || /mais j'aimerais (passer|descendre)/.test(p)) {
      const debut = p.search(/je m'engage a |je vise |mon objectif,? c'est |je veux (?:passer|descendre) |j'aimerais (?:passer|descendre) |note que |enregistre que je vise |je mets /);
      let reste = p.slice(debut).replace(ENGAGE, '');
      if (/je m'engage a /.test(p.slice(debut, debut + 20))) {
        // engagements multiples
        let items = decouperEngagement(reste.replace(/[.!]+$/, ''));
        const avant = (t.match(/comme avant pour (?:le |la |les )?([a-z]+)/) || [])[1];
        items = items.map(it => Object.assign(it, { valeur: it.valeur.replace(/,? comme avant.*$/, '').trim() })).filter(it => !(avant && it.valeur.split(/ /)[0] === avant && ex.some(e => norm(e.cle) === avant)));
        items.forEach(it => push(op('declaration', 'differe', Object.assign({ valeur: it.valeur }, it.restriction ? { restriction: it.restriction } : {}), items.length > 1 ? 'engagements_multiples' : 'declaration')));
        if (/comme avant/.test(t)) regle('existant_non_redeclare');
        continue;
      }
      // objectif d'index / fait déclaratif, correction éventuelle « enfin non / ah non, pas ça / non pardon / plutôt »
      const suite = phrases.slice(i + 1).join(' ');
      const tout = (reste + ' ' + suite).replace(/[.]+$/, '');
      const corr = tout.match(/(?:enfin non|ah non|non pardon|plutot|non)[, ]+(?:pas ca,? )?(?:plutot )?(?:le |la )?(sous \d+|\d+|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)/g);
      let valeur, restriction = null;
      if (corr) { valeur = corr[corr.length - 1].replace(/^(enfin non|ah non|non pardon|plutot|non)[, ]+(pas ca,? )?(plutot )?(le |la )?/, ''); i = phrases.length; }
      else {
        const mm = reste.match(/^(.*?)(?:,? (mais seulement (si .*)|seulement (si .*)|et pas .*|sauf .*))?$/);
        valeur = mm[1]; restriction = mm[3] || mm[4] || mm[2] || null;
        valeur = valeur.replace(/,? mais je ne m'engage a rien.*$/, '').replace(/ (l'annee prochaine|cette annee)$/, '').replace(/^(a|autour de) /, m0 => m0 === 'a ' ? 'sous ' : 'autour de ').replace(/ d'index$/, '');
      }
      valeur = valeur.replace(/^que je joue le /, '').replace(/[.]+$/, '').trim();
      push(op('declaration', 'differe', Object.assign({ valeur }, restriction ? { restriction: restriction.replace(/^mais /, '') } : {}), corr ? 'declaration_corrigee_meme_tour' : 'declaration'));
      continue;
    }
    if (/^oublie ca\b/.test(p)) { R.clarification = true; regle('referent_anaphorique'); continue; }
  }
  return fin(R, t0);
}
function fin(R, t0) {
  R.propositions_core.forEach((o, k) => { o.rang_op = k + 1; });   // rangs 1..999, ordre du message
  const plafonds = R.propositions_core.map(o => o.plafond);
  R.mesures = { version: VERSION, n_propositions: R.propositions_core.length, natures: R.propositions_core.map(o => o.nature), plafonds,
    plafond_max: plafonds.includes('differe') ? 'differe' : (plafonds.length ? 'aucun' : (R.annulee_meme_tour ? 'session_seule' : 'aucun')),
    clarification: R.clarification, annulee_meme_tour: R.annulee_meme_tour, regles: R.regles.concat(R.propositions_core.map(o => o.regle)),
    duree_ms: Date.now() - t0 };   // mesures sans texte du joueur
  return R;
}


const items = $input.all();
const a = (() => { try { return $('Appel du conducteur').first().json || {}; } catch (e) { return {}; } })();
if (a.c5_ombre !== true) return items;
const x = (() => { try { return $('Comprendre et sélectionner').first().json || {}; } catch (e) { return {}; } })();
const ctx = a.contexte_c5 && typeof a.contexte_c5 === 'object' ? a.contexte_c5 : {};
let m;
try { m = comprendre(String(x.message || a.message || ''), ctx).mesures; } catch (e) { m = { version: VERSION, erreur: String(e && e.message || e).slice(0, 120) }; }
return items.map(it => ({ json: { ...it.json, traces: { ...(it.json.traces || {}), c5: m } } }));
