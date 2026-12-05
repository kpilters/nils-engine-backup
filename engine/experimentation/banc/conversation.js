// INT-X1 — joue la conversation de bout en bout et écrit le relevé lisible (releve/RELEVE_CONVERSATION.md).
// Aucun réseau, modèle, base ni n8n. Données inventées, réponses de modèles SCRIPTÉES, tarifs inventés.
// Usage : node conversation.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const C = require('./chaine.js');
const M = require('./monde_invente.js');

const SORTIE = path.join(__dirname, '..', 'releve', 'RELEVE_CONVERSATION.md');
const REGLAGES = { fiche: M.ID.fiche };

const court = t => String(t).replace(/\((mailto|tel):[^)]*\)/g, '($1:…)');
const usd = n => n.toFixed(4).replace('.', ',') + ' $';
const DU_TEXTE_VALIDE = /mailto:|tel:|https?:\/\/|golf-invente|0100000000|\+33100000000|Zephyrine|Lunaisons|Valmorin|Brumes|Helianthe|Orvalis|Ajoncs/i;
const T = { entree: Number(M.TARIF_LU.entree), sortie: Number(M.TARIF_LU.sortie) };
const coutModele = m => { const u = m.reponse.usage || {}; return ((u.input_tokens || 0) * T.entree + (u.output_tokens || 0) * T.sortie) / 1e6; };

function decrire(t, n) {
  const x = t.dernier('conducteur', 'Comprendre et sélectionner');
  const res = t.dernier('appels', 'Résultats');
  const appeles = res && t.trace.some(z => z.workflow === 'appels') ? res.resultats : [];
  const s = t.dernier('conducteur', 'Sortie');
  const L = ['### Tour ' + n + ' — « ' + t.message + ' »', ''];
  const comp = appeles.map(r => r.capacite + ' : **' + r.cc2.statut + '**' + (r.motif ? ' (' + r.motif + ')' : r.cc2.manques && r.cc2.manques.length ? ' (' + r.cc2.manques.join(', ') + ')' : ''));
  L.push('- **Compétence** : ' + (comp.length ? comp.join(' ; ') : 'aucune') + (x && x.lecture_code.theme ? ' — thème lu par le conducteur : ' + x.lecture_code.theme : ''));
  if (t.lectures.length) {
    const cal = t.dernier('calendrier', 'Sortie (CC-2)');
    L.push('- **Données** : lecture par la Passerelle, arguments `' + JSON.stringify(t.lectures[0].args) + '`'
      + (cal && cal.resultat ? ' ; rendu (inventé) : ' + Object.values(cal.resultat.donnees).filter(b => b && (b.epreuves || b.competitions)).flatMap(b => (b.epreuves || b.competitions).map(e => e.nom)).join(', ') : ' ; rien de servi'));
  } else L.push('- **Données** : aucune lecture');
  const filtres = t.modeles.find(m => m.role === 'lecture des filtres');
  if (filtres) { const u = filtres.requete.input[0].content; const avant = u.includes('Ses messages précédents') ? u.slice(0, u.lastIndexOf('Son message')).split('\n').filter(l => l.startsWith('- ')).map(l => '« ' + l.slice(2) + ' »').join(', ') : 'aucun';
    L.push('- **Messages précédents partis au modèle des filtres** : ' + avant); }
  const voie = t.panne || (t.sortie.nils.motif === 'erreur_conducteur') ? 'tour arrêté' : s && s.journal.methode === 'calendrier_direct' ? 'directe (gabarit du Calendrier, sans rédaction)' : 'rédaction [modèle SCRIPTÉ]';
  L.push('- **Voie** : ' + voie);
  const garde = t.erreurs.find(e => /GARDE_BUDGET/.test(e.erreur));
  if (garde) L.push('- **Arrêt** : `' + garde.erreur + '`');
  L.push('- **Réponse au joueur**' + (t.sortie.nils.applique ? '' : ' (tour non appliqué : ' + t.sortie.nils.motif + ')') + ' :', '');
  L.push(...court(t.sortie.output).split('\n').map(l => '  > ' + l), '');
  const reel = t.modeles.reduce((a, m) => a + coutModele(m), 0);
  const dern = t.photo.tours[t.photo.tours.length - 1];
  const marque = dern && Array.isArray(dern.appels) ? dern.appels.find(a => a.type === 'cout') : null;
  const connu = marque ? dern.appels.reduce((a, z) => a + (z.cout_usd || 0), 0) : 0;
  const redige = t.modeles.filter(m => m.role !== 'lecture des filtres');
  if (redige.length) L.push('- **Texte validé du Calendrier dans les requêtes de rédaction** (contacts, liens, noms inventés) : ' + (redige.some(m => DU_TEXTE_VALIDE.test(JSON.stringify(m.requete))) ? '**PRÉSENT**' : 'absent'));
  if (t.modeles.length) L.push('- **Compte ou fiche dans les requêtes aux modèles** : ' + (t.modeles.some(m => [M.ID.compte, M.ID.fiche].some(v => JSON.stringify(m.requete).toLowerCase().includes(v))) ? '**PRÉSENT**' : 'absents'));
  L.push('- **Coût simulé** : ' + (t.modeles.length ? t.modeles.map(m => m.role + ' ' + usd(coutModele(m))).join(' + ') + ' = ' + usd(reel) : 'aucun appel de modèle')
    + ' ; **compté par l\'entrée** : ' + (marque ? (marque.cout_inconnu ? 'coût inconnu' : usd(connu)) : 'rien (tour ' + (dern ? dern.statut : '?') + ')'));
  if (marque) L.push('- **Ventilation conservée** : ' + (dern.appels.filter(a => a.type !== 'cout').map(a => a.type + ' `' + a.capacite + '` ' + (a.cout_usd === undefined ? 'inconnu' : usd(a.cout_usd))).join(' ; ') || 'aucune entrée'));
  L.push('');
  return { L, reel, compte: marque && !marque.cout_inconnu ? connu : 0 };
}

function jouer(titre, intro, banc, messages) {
  const L = ['## ' + titre, '', intro, ''];
  let reel = 0, compte = 0;
  messages.forEach((m, i) => { const d = decrire(banc.tour(m), i + 1); L.push(...d.L); reel += d.reel; compte += d.compte; });
  L.push('Total simulé de cette conversation : **' + usd(reel) + '** de modèles ; **' + usd(compte) + '** comptés dans l\'état.', '');
  return L;
}

function releve() {
  const L = ['# Première conversation : relevé joué hors ligne (INT-X1, rejoué après AV-DEV puis AV-IDENTITE)', '',
    '**Ce que c\'est** : la chaîne réelle assemblée (entrée pilote, conducteur candidat, « Appels » nouvelle version, copie Calendrier, Passerelle v1.1) exécutée sur un poste, sans réseau, sans modèle, sans base, sans n8n.',
    '**Ce qui est inventé** : le compte, la fiche, la liste pilote, la porte (imitée, aucun SQL exécuté), les compétitions, les golfs, les tarifs (2 $ en entrée, 10 $ en sortie par million). **Les réponses des modèles sont SCRIPTÉES** : aucune qualité de réponse n\'est jugée. L\'état est un double en mémoire de la migration 03. **Aucune lecture de recette** : le banc refuse tout autre texte de requête que ceux de la cible (AV-IDENTITE).',
    '**Réglage posé dans le banc seulement** : drapeau « identité imposée par la porte » ouvert. La fiche inventée du pilote est renseignée dans l\'entrée.', ''];
  L.push(...jouer('Conversation A : ce qui passe', 'Même session de conversation, sept messages à la suite.', C.creerBanc(REGLAGES),
    ['Quelle est ma prochaine compétition ?', 'Quelles compétitions dans le 33 en mai ?', 'et dans le 92 ?', 'D\'accord, je vois', 'Mes prochaines compétitions ?', 'Où j\'en suis au Mérite ?', 'Comment jouer par vent de face ?']));
  L.push(...jouer('Conversation B : tours mêlant Calendrier et rédaction', 'Après l\'avenant, l\'appel de modèle du Calendrier est compté et le tour passe en rédaction ; le texte validé est restitué au joueur et n\'est pas transmis au modèle de rédaction.', C.creerBanc(REGLAGES),
    ['Quelle est ma prochaine compétition, et analyse ma dernière carte.', 'Quelle est ma prochaine compétition ?', 'Comment jouer par vent de face ?', 'Quelles compétitions dans mon club ce week-end et comment m\'y préparer ?']));
  L.push(...jouer('Conversation C : Calendrier non servi (drapeau fermé)', 'Drapeau « identité imposée » fermé, comme livré : la phrase fixe est dite.', C.creerBanc({ ...REGLAGES, identite_imposee_porte: false }),
    ['Quelle est ma prochaine compétition ?']));
  L.push(...jouer('Conversation E : le fournisseur rend un autre nom de modèle (inventé)', 'Nom non inscrit aux tarifs : sur un tour avec rédaction, la garde arrête après le paiement de la lecture des filtres.', C.creerBanc(REGLAGES, { modele: (w, q) => (w === 'calendrier' ? { ...M.modeleFiltres(q), model: q.model + '-2026-11-01' } : M.modeleRedaction(q)) }),
    ['Quelle est ma prochaine compétition, et analyse ma dernière carte.']));
  L.push(...jouer('Conversation D : sans fiche saisie dans l\'entrée (réglage livré)', 'Le conducteur n\'autorise aucune donnée ; une rédaction est payée pour le dire.', C.creerBanc({}),
    ['Quelle est ma prochaine compétition ?']));
  return L.join('\n') + '\n';
}

module.exports = { releve, SORTIE };
if (require.main === module) {
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.writeFileSync(SORTIE, releve());
  console.log('écrit', SORTIE);
}
