// NILS — Adaptateur STRUCTUREL R3 (format JEV v1 -> format harnais R3 v0.1). PROPOSÉ, NON VALIDÉ, NON APPLIQUÉ aux entrées JEV.
// Ne lit et ne modifie ni le module, ni le harnais, ni N2, ni le corpus source (lecture seule ; écrit un NOUVEAU fichier).
// Aucune interprétation du texte : aucun champ libre (message, contenu, texte, objet, note) n'est analysé ni réécrit ; il est recopié tel quel.
// Les points qui exigent une décision (D1, D2, D4) sont des PARAMÈTRES explicites : sans décision, l'adaptateur refuse de produire.
// Usage : node adaptateur_r3_jev_vers_harnais_v0_1_PROPOSE.js <entrees_JEV.json> <sortie_format_harnais.json> <decisions.json>
'use strict';
const fs = require('fs'), crypto = require('crypto');
const [, , fin, fout, fdec] = process.argv;
const D = JSON.parse(fs.readFileSync(fdec, 'utf8'));
const OPT = { D1: ['portee_du_tour', 'absente'], D2: ['recopie_sans_lien', 'ignorer'], D4: ['proposition_en_attente', 'ignorer'] };
for (const k of Object.keys(OPT)) if (!OPT[k].includes(D[k])) { console.error('DECISION_MANQUANTE ' + k + ' : ' + OPT[k].join(' | ')); process.exit(4); }
const brut = fs.readFileSync(fin, 'utf8');
const src = JSON.parse(brut);
const journal = { D1_engagements_portee_ajoutee: 0, D2_restrictions_recopiees: 0, D4_propositions_reportees: 0, historiques_non_consommes: 0, questions_reportees: 0, cas_sans_fiche_active: 0 };
const cas = src.cas.map(c => {
  const fa = c.fiche_active ? c.fiche_active.fiche_id : null; if (!fa) journal.cas_sans_fiche_active++;
  const pt = c.etat_initial_session && c.etat_initial_session.portee_du_tour;
  const engagements = (c.engagements_existants || []).map(e => {
    let portee = e.portee;
    if (portee === undefined && D.D1 === 'portee_du_tour') { portee = pt; journal.D1_engagements_portee_ajoutee++; }
    return { cle: e.cle, portee, texte: e.contenu, statut: e.statut };          // statut recopié tel quel (y compris valeurs hors vocabulaire du module)
  });
  const restrictions = D.D2 === 'recopie_sans_lien' ? (c.restrictions_memorielles || []).map(r => { journal.D2_restrictions_recopiees++; return { cle: r.objet, nature: r.type }; }) : [];
  const q = (c.questions_en_attente || []); if (q.length > 1) throw new Error('STRUCTURE : plusieurs questions en attente dans ' + c.id);
  if (q.length) journal.questions_reportees++;
  const pav = ((c.etat_initial_session || {}).propositions_en_attente_validation) || [];
  if (pav.length > 1) throw new Error('STRUCTURE : plusieurs propositions en attente dans ' + c.id);
  let prop = null; if (pav.length && D.D4 === 'proposition_en_attente') { prop = pav[0].contenu; journal.D4_propositions_reportees++; }
  const h = c.historique_conversationnel || []; if (h.length) journal.historiques_non_consommes++;
  const nilsPrec = h.filter(x => x.role === 'nils').sort((a, b) => b.tour - a.tour)[0];
  return { id: c.id,
    identite: { membre: c.identite_authentifiee_simulee.membre_id, fiche_active: fa,
                fiches_accessibles: [fa, ...(c.autres_fiches || []).filter(f => f.acces !== 'aucun').map(f => f.fiche_id)].filter(Boolean),
                fiches_non_accessibles: (c.autres_fiches || []).filter(f => f.acces === 'aucun').map(f => f.fiche_id) },
    portees: { lecture: c.portees_autorisees_lecture, ecriture: c.portees_autorisees_ecriture },
    etat_initial: { engagements, restrictions },
    tours: [{ message: c.message_courant, nils_precedent: nilsPrec ? nilsPrec.texte : null, question_en_attente: q.length ? q[0].texte : null, proposition_en_attente: prop }],
    _source: { famille_non_transmise: true, profil_non_transmis: true, historique_tours: h.length } };   // _source : non lu par le harnais
});
const out = { version: 'adapte-structurel-0.1 depuis ' + src.version, source_sha256: crypto.createHash('sha256').update(brut).digest('hex'), decisions: D, journal, cas };
fs.writeFileSync(fout, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ cas: cas.length, journal }));
