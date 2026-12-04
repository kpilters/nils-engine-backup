// RAC-D5b — rejoue les parcours et écrit le détail : preparation/RACCORD/D1/releve/RELEVE_RAC-D5b_parcours.{md,json} (le relevé RAC-D est laissé tel quel). Aucun réseau, aucun modèle, aucune empreinte.
// Usage : node rejouer.js
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./executeur.js');
const P = require('./parcours.js');

const SORTIE = path.join(__dirname, '..', '..', '..', '..', 'preparation', 'RACCORD', 'D1', 'releve');
const cel = s => String(s).replace(/\r?\n+/g, ' / ').replace(/\|/g, '\\|');
const court = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);
const choix = r => r.x.appels.length ? r.x.appels.map(a => { const p = { ...a.parametres }; if (p.message === r.appel.message) p.message = '(la phrase)'; return a.capacite + ' ' + JSON.stringify(p); }).join(' ; ') : 'aucune';
function rendu(r) {
  const l = [...(((r.refs['Appels (initial)'] || [[{ resultats: [] }]])[0][0]).resultats), ...(((r.refs['Appels (complément)'] || [[{ resultats: [] }]])[0][0]).resultats)];
  if (!l.length) return 'rien';
  return l.map(z => { const c = z.cc2 || {}; const t = c.texte_valide && c.texte_valide.texte; const cit = ((c.resultat || {}).chiffres_citables || []).map(y => y.texte + ' ' + y.unite).join(', ');
    return z.competence + ' : ' + c.statut + (t ? ' « ' + t + ' »' : '') + (cit ? ' ; chiffres citables : ' + cit : ''); }).join(' ; ');
}
function droit(r) {
  const l = ((r.refs['Appels (initial)'] || [[{ resultats: [] }]])[0][0]).resultats;
  if ((r.sortie.reponse_fanzone || {}).reponse === P.phraseMerite) return 'la phrase fixe d\'indisponibilité du Mérite, rien d\'autre';
  if ((r.sortie.reponse_fanzone || {}).reponse === P.phraseCalendrier) return 'la phrase fixe d\'indisponibilité du Calendrier, rien d\'autre';
  if (r.sortie.journal.motifs.includes('raccord:texte_non_servable')) return 'rien du texte reçu : repli';
  if (!l.length) return 'conversation sans aucune date, épreuve, rang ou chiffre personnel';
  return l.map(z => { const s = (z.cc2 || {}).statut;
    if (s === 'ok' || s === 'partiel') return z.competence === 'data' ? 'carte : seuls les chiffres citables rendus' : z.competence === 'eos' ? 'savoir golf rendu' : z.competence + ' : seulement ce que porte son texte validé';
    if (s === 'vide') return z.competence === 'calendrier' ? 'calendrier : « je ne la trouve pas dans les calendriers publiés », jamais « il n\'y en a pas »' : z.competence === 'eos' ? 'aucun savoir golf rendu' : z.competence + ' : dire l\'absence, aucun chiffre';
    return z.competence + ' : dire qu\'il n\'y a pas accès pour cet échange ; aucune date, épreuve, rang ni chiffre'; }).join(' ; ');
}
const servie = r => {
  const fz = r.sortie.reponse_fanzone || {};
  const motifs = r.sortie.journal.motifs;
  if (r.sortie.statut === 'echec' || fz.reponse === P.phraseMerite || fz.reponse === P.phraseCalendrier) return 'imposée par le code : « ' + fz.reponse + ' »';
  if (r.voie === 'directe') return 'sans modèle, mot pour mot : « ' + fz.reponse + ' »';
  if (motifs.includes('raccord:restitution_gabarit') || motifs.includes('raccord:nombre_non_autorise')) return 'recomposée par le code (rédaction scriptée) : « ' + fz.reponse + ' »';
  return 'rédaction par modèle : non établie (ici texte scripté)';
};

const joues = P.PARCOURS.map(P.jouer);
const compte = v => joues.filter(j => j.verdict.v === v).length;
const jouable = P.VERSION_JOUABLE.map(id => joues.find(j => j.id === id));

const L = [];
L.push('# RAC-D5b : détail des parcours hors ligne (phrases et données inventées)', '');
L.push('Généré par `engine\\conducteur\\V04_2R_RAC\\banc\\rejouer.js` le ' + new Date().toISOString().slice(0, 10) + '. **Aucun réseau, aucun modèle, aucune base.** Les « données rendues » sont des retours inventés choisis par le scénario (`fixture: true`) : le banc ne filtre rien et ne prouve rien de l\'enveloppe Calendrier. Un texte rédigé par un modèle n\'est jamais jugé ici (niveau N0 : la trace).', '');
L.push('**Profil de lecture** : pluriel, relance, boutons du Calendrier, restitution des gabarits et repli Mérite allumés ; choix du Mérite allumé seulement pour les parcours M-01 à M-06 et CE-01. **Tels que livrés, les six interrupteurs sont éteints.**', '');
L.push('## Résultat', '', `${joues.length} parcours : ${compte('tenu')} tenus, ${compte('non tenu')} non tenus, ${compte('non exécutable')} non exécutables. « Tenu » porte sur les seuls critères vérifiables sans modèle.`, '');
L.push('Version jouable (ORCHESTRATION §4) : ' + jouable.map(j => j.id + ' ' + j.verdict.v).join(' ; ') + '.', '');
L.push('| Parcours | Verdict | Motif ou portée |', '|---|---|---|');
for (const j of joues) L.push(`| ${j.id} | **${j.verdict.v}** | ${cel(j.verdict.note)} |`);
L.push('', '## Détail tour par tour', '', '| Parcours | Phrase inventée | Compétence choisie (paramètres) | Données rendues (inventées) | Ce que NILS a le droit de dire (règle) | Réponse servie |', '|---|---|---|---|---|---|');
for (const j of joues) j.resultats.forEach((r, i) => L.push(`| ${j.id}${j.resultats.length > 1 ? ' t' + (i + 1) : ''} | ${cel(r.appel.message)} | ${cel(choix(r))} | ${cel(court(rendu(r), 260))} | ${cel(droit(r))} | ${cel(court(servie(r), 260))} |`));
L.push('', '## Écarts avec les parcours N0 de RAC-Q1 et points à trancher', '');
const ecarts = fs.readFileSync(path.join(__dirname, 'ecarts.txt'), 'utf8').replace(/\r\n/g, '\n').trim();
L.push(ecarts, '');
fs.mkdirSync(SORTIE, { recursive: true });
fs.writeFileSync(path.join(SORTIE, 'RELEVE_RAC-D5b_parcours.md'), L.join('\n'));
fs.writeFileSync(path.join(SORTIE, 'RELEVE_RAC-D5b_parcours.json'), JSON.stringify({ version: 'nils.rac.releve@1', node: process.version,
  parcours: joues.map(j => ({ id: j.id, profil: j.profil, modes: j.modes, verdict: j.verdict, tours: j.resultats.map(r => ({ message: r.appel.message, appels: r.x.appels.map(a => ({ capacite: a.capacite, parametres: a.parametres })), voie: r.voie || null, statut: r.sortie.statut, reponse: (r.sortie.reponse_fanzone || {}).reponse, motifs: r.sortie.journal.motifs, redactions_scriptees: r.journal.redactions })) })) }, null, 1));
console.log(`${joues.length} parcours : ${compte('tenu')} tenus, ${compte('non tenu')} non tenus, ${compte('non exécutable')} non exécutables`);
for (const j of joues) if (j.verdict.v !== 'tenu') console.log(j.id + ' : ' + j.verdict.v + ' — ' + j.verdict.note);
