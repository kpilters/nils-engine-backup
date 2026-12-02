// NILS — conducteur v0.4.3, lot L2 : harnais multitours HORS LIGNE. Aucun appel de modèle ni de compétence : tout est fixture synthétique.
// Il enchaîne des tours : décision (module L1) → résultat de compétence (fixture) → évaluation AR-1 / AR-3 → delta → fusion T3 → historique.
// Les nœuds ne sont pas exécutés : l'enregistrement de la question posée imite « Sortie » (forme eos_diagnostic). L'intégration réelle (AR-5, AR-12) relève de L4.
'use strict';

// ---- recopie à l'identique de preparation/K2/campagnes/noeuds/mesurer.js l. 9-26 (fusion T3 de référence) ; un test la compare à la source ----
function fusionT3(session, delta) { // fusion T3 minimale de référence (D-072 A-2), identique à celle du banc CONT et de l'appelant de démonstration
  const s = JSON.parse(JSON.stringify(session || {}));
  const L = k => (s[k] = Array.isArray(s[k]) ? s[k] : []);
  const parCle = (k, d) => { const l = L(k); const i = l.findIndex(z => z && z.cle === d.cle); const el = Object.assign({}, d); delete el.op; if (i >= 0) l[i] = Object.assign({}, l[i], el); else l.push(el); };
  const parId = (k, d) => { const l = L(k); const el = Object.assign({}, d); delete el.op; const i = l.findIndex(z => z && z.id === d.id); if (i >= 0) l[i] = el; else l.push(el); };
  for (const d of delta || []) {
    if (!d || typeof d !== 'object') continue;
    if (d.op === 'fait' || d.op === 'corriger') parCle('faits', d);
    else if (d.op === 'preference') parCle('preferences', d);
    else if (d.op === 'decision') parId('decisions', d);
    else if (d.op === 'question') parId('questions', d);
    else if (d.op === 'conseil') parId('conseils', d);
    else if (d.op === 'repondre') { const q = L('questions').find(z => z && z.id === d.question_id); if (q) q.reponse = d.valeur; }
    else if (d.op === 'fermer_sujet') { if (s.sujet && s.sujet.id === d.sujet_id) s.sujet = null; }
    else if (d.op === 'sujet') { s.sujet = { id: d.id, theme: d.theme, libelle: d.libelle, cles: d.cles || [] }; s.dernier_sujet_id = d.id; }
  }
  return s;
}

const copie = v => JSON.parse(JSON.stringify(v));
const ouvertes = s => (Array.isArray(s.questions) ? s.questions : []).filter(q => q && q.cle === 'eos_diagnostic' && (q.reponse === undefined || q.reponse === null));

// P : module approfondir_v04. tours : [{ message, opts, appels, cloture, resultat: <question synthétique rendue par la compétence> | null, messages_fil }]
// Famille technique avec compétence (EOS) seulement : c'est la seule dont l'interface est connue.
function jouer(P, tours, sessionInitiale) {
  let session = copie(sessionInitiale || {});
  const historique = [], journal = [], messages = [];
  tours.forEach((t, i) => {
    const tour_id = i + 1;
    const x = { message: t.message, tour_id, session, historique, lecture_code: { L: { cloture: !!t.cloture } }, appels: copie(t.appels || []), ops_code: [] };
    const d = P.decider(x, t.opts);
    const delta = copie(d.ops);
    let ev = null, decision = d.decision;
    const appel = d.appel;
    if (appel) {
      const posees = appel.parametres.questions_posees || [];
      ev = P.evaluerQuestion({ famille: 'technique', question: t.resultat || null, message: t.message, messages_fil: t.messages_fil || messages, session, ops_tour: d.ops, questions_posees: posees });
      if (d.a_confirmer) decision = P.issueOuverture(ev);
      if (ev.poser) delta.push({ op: 'question', id: t.resultat.id, cle: 'eos_diagnostic', texte: t.resultat.libelle, reponses: copie(t.resultat.reponses), symptome: appel.parametres.symptome || null, intention: appel.parametres.intention || 'sentrainer', posees: copie(posees), causes_precedentes: appel.parametres.causes || null, secteur: 'putting' });
    }
    session = fusionT3(session, delta);
    messages.push(t.message);
    historique.push({ message: t.message, reponse: 'réponse synthétique ' + tour_id, tour_id });
    journal.push({ tour_id, ligne: d.ligne, decision, appel: appel ? copie(appel) : null, posee: !!(ev && ev.poser), motif: ev ? ev.motif : null,
      n_questions: ev ? ev.n_questions : d.n_questions, garde_atteinte: !!(ev && ev.garde_atteinte), troisieme: !!(ev && ev.troisieme_question), ouvertes: ouvertes(session).length });
  });
  return { session, historique, journal };
}

module.exports = { jouer, fusionT3 };
