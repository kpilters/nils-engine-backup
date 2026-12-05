// INT-FICHE — Essais de développement, hors ligne, données inventées. La porte est un double écrit d'après la migration 01 (ordre des refus), pas la base.
// Le contenu des nœuds du conducteur n'est ni lu ni affiché.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ENGINE = path.join(__dirname, '..', '..');
const N = require(path.join(ENGINE, 'experimentation', 'banc', 'n8n_local.js')); // coupe le réseau du processus
const M = require(path.join(ENGINE, 'experimentation', 'banc', 'monde_invente.js'));
const B = require('../build/assembler_bancs.js');
const G = require('../build/generer_02d.js');
const E = require('../build/empreintes.js');

const CORR = 'C:\\NILS\\depot_cartes\\core\\consultation\\corrections\\';
const lire = f => fs.readFileSync(f, 'utf8');
const wf = f => JSON.parse(lire(path.join(ENGINE, f)));
const PASSERELLE = 'passerelle/n8n/NILS_Passerelle_consultation_v1_1_nils.json';
const CALENDRIER = 'competences/calendrier/candidat/NILS_ENGINE_Calendrier_passerelle.workflow.json';

function poser(w, noeud, avant, apres) {
  const n = w.nodes.find(x => x.name === noeud);
  assert.ok(n.parameters.jsCode.includes(avant), 'réglage introuvable : ' + noeud);
  n.parameters.jsCode = n.parameters.jsCode.replace(avant, () => apres);
}
// double de la porte : fonction, puis arguments, puis compte, puis identité fournie (ordre de la migration 01)
function porte([compte, fonction, texte]) {
  const args = JSON.parse(texte), non = erreur => [{ r: { ok: false, fonction, erreur } }];
  if (fonction !== 'calendrier') return non('fonction_non_ouverte');
  if (String(compte).toLowerCase() !== M.ID.compte) return non('compte_non_autorise');
  if (['membre', 'p_membre', 'joueur_id', 'compte', 'user_id'].some(k => k in args)) return non('identite_fournie_refusee');
  return [{ r: { ok: true, fonction, mode: 'L', resultat: M.calendrier(args) } }];
}
function jouer(racine, mondes, { liste = true } = {}) {
  const trace = [];
  const services = {
    postgres: ({ params }) => porte(params),
    http: ({ corps }) => M.modeleFiltres(corps),
    sousWorkflow({ workflow, noeud, items }) {
      if (/^Appel \d$/.test(noeud)) { if (!liste) throw new Error('appelant non autorisé (message inventé)'); return N.executer(mondes.passerelle, items, services, trace, 'passerelle'); }
      if (noeud === 'Copie Calendrier') return N.executer(mondes.calendrier, items, services, trace, 'calendrier');
      if (noeud === 'Calendrier (Fanzone)1') return N.executer(mondes.passerelle, items, services, trace, 'passerelle');
      throw new Error('sous-workflow non prévu : ' + workflow + ' / ' + noeud);
    },
  };
  return N.executer(racine, [{}], services, trace, 'racine');
}

const essais = [];
const essai = (nom, f) => essais.push([nom, f]);
const bancs = () => { const t = B.assembler(); return { refus: JSON.parse(t.refus), lancement: JSON.parse(t.lancement) }; };

essai('1. fichiers de banc écrits = assemblage, inactifs, aucune conservation, MCP coupé, aucun identifiant', () => {
  const t = B.assembler();
  for (const [k, f] of Object.entries(B.SORTIES)) {
    assert.equal(lire(f), t[k]);
    const w = JSON.parse(t[k]);
    assert.equal(w.active, false);
    assert.deepEqual([w.settings.saveManualExecutions, w.settings.saveDataSuccessExecution, w.settings.saveDataErrorExecution, w.settings.saveExecutionProgress, w.settings.availableInMCP, w.settings.callerPolicy], [false, 'none', 'none', false, false, 'none']);
    assert.ok(!w.name.startsWith('NILS ENGINE — '));
    assert.ok(w.nodes.every(n => !n.credentials));
    const uuids = t[k].match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) || [];
    assert.ok(uuids.every(u => u === B.COMPTE_INVENTE));
  }
});
essai('2. banc inscrit : trois refus attendus à travers le code de la Passerelle', () => {
  const b = bancs(); poser(b.refus, 'Verdict', 'banc_inscrit: false', 'banc_inscrit: true');
  const r = jouer(b.refus, { passerelle: wf(PASSERELLE) });
  assert.deepEqual(r.slice(0, 3).map(x => [x.obtenu, x.conforme]), [['fonction_non_ouverte', true], ['fonction_non_ouverte', true], ['compte_non_autorise', true]]);
  assert.equal(r[3].conforme, true);
});
essai('3. banc inscrit, porte qui répondrait « ok » : écart', () => {
  const b = bancs(); poser(b.refus, 'Verdict', 'banc_inscrit: false', 'banc_inscrit: true');
  const p = wf(PASSERELLE); poser(p, 'Sortie', 'ok: r.ok === true,', 'ok: true,');
  const r = jouer(b.refus, { passerelle: p });
  assert.equal(r[r.length - 1].conforme, false);
});
essai('4. appelant non listé (refus imité) : conforme ; si la Passerelle répond : écart', () => {
  const a = jouer(bancs().refus, { passerelle: wf(PASSERELLE) }, { liste: false });
  assert.equal(a[3].conforme, true);
  const c = jouer(bancs().refus, { passerelle: wf(PASSERELLE) });
  assert.equal(c[3].conforme, false);
});
essai('5. banc inscrit mais appels en erreur : jamais conforme', () => {
  const b = bancs(); poser(b.refus, 'Verdict', 'banc_inscrit: false', 'banc_inscrit: true');
  assert.equal(jouer(b.refus, { passerelle: wf(PASSERELLE) }, { liste: false })[3].conforme, false);
});
essai('6. lancement du Calendrier : compte non renseigné, aucun appel', () => {
  assert.throws(() => jouer(bancs().lancement, {}), /compte non renseigné/);
});
function mondeCalendrier(ouvert) {
  const l = bancs().lancement, c = wf(CALENDRIER);
  poser(l, 'Appel (CC-1)', "compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", `compte_pilote: '${M.ID.compte}'`);
  poser(c, 'Contrôle serveur', "compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", `compte_pilote: '${M.ID.compte}'`);
  poser(c, 'Contrôle serveur', 'tarif_usd_par_million: { entree: null, sortie: null }', 'tarif_usd_par_million: { entree: 2, sortie: 10 }');
  if (ouvert) poser(c, 'Contrôle serveur', 'identite_imposee_porte: false,', 'identite_imposee_porte: true,');
  return jouer(l, { calendrier: c, passerelle: wf(PASSERELLE) })[0];
}
essai('7. lancement, drapeau ouvert (banc seulement) : champs de contrôle rendus, compte absent', () => {
  const r = mondeCalendrier(true);
  assert.equal(r.statut, 'ok'); assert.equal(r.identite_controle, 'imposee_par_porte'); assert.equal(r.modele_rendu, M.MODELE); assert.equal(r.appels_llm, 1);
  assert.ok(r.tokens_in > 0 && r.tokens_out > 0 && typeof r.texte_servi === 'string');
  assert.ok(!JSON.stringify(r).includes(M.ID.compte));
});
essai('8. lancement, drapeau fermé (livré) : rien n’est servi', () => {
  const r = mondeCalendrier(false);
  assert.equal(r.statut, 'indisponible'); assert.equal(r.texte_servi, null);
});
essai('9. la fiche couvre tous les emplacements des fichiers importés et collés', () => {
  const fiche = lire(path.join(__dirname, '..', 'FICHE_SAISIE_PO.md'));
  const fichiers = E.GROUPES.flatMap(g => g[1]).filter(f => /\.workflow\.json$|_nils\.json$|rac_cand\.json$|noeuds\\.*\.js$/.test(f));
  const tous = new Set(fichiers.flatMap(f => lire(f).match(/A_RENSEIGNER_[A-Za-z0-9_]+/g) || []));
  // AV-IDENTITE §3.4 : l'ancien plancher (14) comptait l'emplacement d'alias et les deux emplacements « tarifs », disparus ; un seul apparaît (porte au conducteur).
  assert.ok(tous.size >= 13, 'emplacements trouvés : ' + tous.size);
  for (const t of ['A_RENSEIGNER_ALIAS_PILOTE', 'A_RENSEIGNER_ID_IDENTIFIANT_TARIFS', 'A_RENSEIGNER_IDENTIFIANT_TARIFS']) assert.ok(!tous.has(t), 'emplacement disparu encore livré : ' + t);
  for (const t of ['A_RENSEIGNER_COMPTE_PILOTE', 'A_RENSEIGNER_ID_IDENTIFIANT_ENGINE', 'A_RENSEIGNER_ID_IDENTIFIANT_PASSERELLE_FANZONE']) assert.ok(tous.has(t), 'emplacement attendu absent : ' + t);
  for (const t of tous) assert.ok(fiche.includes(t), 'absent de la fiche : ' + t);
});
essai('10. aucun uuid ni motif de secret dans la fiche, la méthode et les scripts', () => {
  for (const f of ['FICHE_SAISIE_PO.md', 'APRES_Q1_Q3.md', 'build/generer_02d.js', 'build/empreintes.js']) {
    const t = lire(path.join(__dirname, '..', f));
    assert.ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|sk-[A-Za-z0-9]{12}|eyJ[A-Za-z0-9_-]{20}|postgres(ql)?:\/\//.test(t), f);
  }
});
// INT-COR : le constat E-1 (une seule ligne lue) est levé par mandat ; l'essai affirme la lecture du nom rendu, et la fiche le dit.
essai('11. E-1 corrigé : la lecture des tarifs de l’entrée rend aussi la ligne du nom rendu déclaré ; la fiche porte la requête et le plancher', () => {
  const fiche = lire(path.join(__dirname, '..', 'FICHE_SAISIE_PO.md'));
  for (const f of ['entree_pilote/candidat/NILS_PILOTE_entree_conversation.workflow.json', 'entree_pilote/candidat/NILS_PILOTE_entree_manuelle.workflow.json']) {
    const p = wf(f).nodes.find(n => n.name === 'Lire tarifs (lecture seule)').parameters;
    assert.match(p.query, /from engine\.tarifs_modeles where motif in \('gpt-6\.2-sol', \$1\) order by motif, depuis desc nulls last;$/);
    assert.match(p.options.queryReplacement, /\$json\.reglages\.modele_filtres_rendu/);
  }
  assert.ok(fiche.includes("where motif in ('gpt-6.2-sol', $1)") && fiche.includes('plafond_tour_sous_la_reservation') && fiche.includes('(4000 × TIN + 8000 × S) / 1 000 000'));
});

// ---- génération 02d : CSV inventés ----
const csv = lignes => G.ENTETE.join(',') + '\n' + lignes.map(l => l.map(v => (/[",]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v)).join(',')).join('\n') + '\n';
const L = (f, o = {}) => [f, o.decl || 'false', o.m1 || 'true', 'true', 'true', 'true', o.acl || '(defaut)'];
essai('12. 02d : sélection, accès nommés, retour selon l’ACL relevée', () => {
  const r = G.genererEos(csv([
    L('public.invente_a(text, integer)'),
    L('public.invente_b()', { acl: '{=X/postgres,postgres=X/postgres,authenticated=X/postgres}' }),
    L('public.invente_decl()', { decl: 'true' }),
    L('public.invente_probable(timestamp with time zone, text[])', { m1: 'false' }),
  ]));
  assert.deepEqual([r.classement.traitees.length, r.classement.declencheurs.length, r.classement.a_examiner.length], [2, 1, 1]);
  const [aller, retour] = G.FICHIERS.map(f => r.fichiers[f]);
  assert.ok(aller.includes('revoke execute on function public.invente_a(text, integer) from public;'));
  assert.ok(!aller.includes('invente_decl') && !aller.includes('invente_probable'));
  assert.ok(retour.includes('revoke execute on function public.invente_a(text, integer) from anon, authenticated, service_role;'));
  assert.ok(retour.includes('revoke execute on function public.invente_b() from anon, service_role;'));
});
essai('13. 02d sans objet : aucun fichier', () => {
  assert.equal(G.genererEos(csv([L('public.invente_decl()', { decl: 'true' })])).fichiers, null);
  assert.equal(G.genererEos(G.ENTETE.join(',') + '\n').fichiers, null);
});
essai('14. 02d : formes inattendues refusées', () => {
  for (const t of ['a,b\n1,2\n', csv([L('public.x(); drop table y; --()')]), csv([L('public."Maj"()')]), csv([L('public.a()', { m1: 'oui' })]),
    csv([L('public.a()', { acl: '{postgres=X/postgres}' })]), csv([L('public.a()', { acl: 'n’importe' })]), csv([L('public.a()'), L('public.a()')])]) assert.throws(() => G.genererEos(t), /ARRÊT/);
});
// CSV Q2 FanZone reconstitué depuis le relevé M1 de CORE (rejeu de la règle, pas un relevé de base)
function q2Fanzone() {
  const releve = G.lireCsv(lire(CORR + 'RELEVE_M1_fanzone_definer_public.csv'), ';').slice(1).filter(l => l[3] === '01c');
  const lignes = releve.map(l => {
    const roles = l[1].startsWith('(aucun') ? null : l[1].split(',');
    return L(l[0].replace(/,/g, ', '), { acl: roles ? '{=X/postgres,postgres=X/postgres,' + roles.map(r => r + '=X/postgres').join(',') + '}' : '(defaut)' });
  });
  for (let i = 0; i < 6; i++) lignes.push(L('public.declencheur_invente_' + i + '()', { decl: 'true' }));
  return csv(lignes);
}
const comparer = t => G.comparerFanzone(t, lire(CORR + 'migrations\\20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql'), lire(CORR + 'RELEVE_M1_fanzone_definer_public.csv'));
essai('15. FanZone : relevé reconstitué conforme ; ligne retirée : écart', () => {
  const t = q2Fanzone();
  assert.deepEqual(comparer(t).ecarts, []);
  assert.equal(comparer(t.split('\n').filter(l => !l.includes('supprimer_competition')).join('\n')).conforme, false);
});
essai('16. la règle de retour reproduit les retraits de 01c_RETOUR (CORE)', () => {
  const norme = t => t.split('\n').filter(l => l.startsWith('revoke execute')).map(l => l.replace(/\s*--.*$/, '').replace(/, /g, ',')).sort();
  const nous = norme(G.genererEos(q2Fanzone()).fichiers[G.FICHIERS[1]]);
  const core = norme(lire(CORR + 'migrations\\20261204_01c_fanzone_definer_sans_public_RETOUR.sql'));
  assert.ok(core.length > 0);
  assert.deepEqual(nous, core);
});

let ko = 0;
for (const [nom, f] of essais) { try { f(); console.log('OK   ' + nom); } catch (e) { ko++; console.log('NON  ' + nom + '\n     ' + String(e.message).split('\n').slice(0, 8).join('\n     ')); } }
console.log((essais.length - ko) + '/' + essais.length);
process.exitCode = ko ? 1 : 0;
