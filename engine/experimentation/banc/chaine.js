// INT-X1 — la chaîne réelle assemblée : entrée pilote -> conducteur candidat -> « Appels » (dérivé) -> copie Calendrier -> Passerelle v1.1,
// état sur le double de la migration 03. Les fichiers livrés sont lus tels quels ; les réglages de banc sont posés EN MÉMOIRE seulement.
// Le contenu des nœuds du conducteur n'est ni affiché ni écrit.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const N = require('./n8n_local.js');
const M = require('./monde_invente.js');
const ENGINE = path.join(__dirname, '..', '..');
const ETAT = require(path.join(ENGINE, 'passerelle', 'etat', 'adaptateur_etat.js'));
const { creerDouble } = require(path.join(ENGINE, 'passerelle', 'etat', 'double_engine.js'));
const AVI = require(path.join(ENGINE, 'conducteur', 'V04_2R_RAC', 'src', 'avenant_identite.js'));
const ENTREE = require(path.join(ENGINE, 'entree_pilote', 'build', 'assembler_entree.js'));
// AV-IDENTITE : seules requêtes admises hors état et Passerelle. Tout autre texte (dont toute lecture de recette) : le banc refuse.
const exiger = (sql, attendu, noeud) => { if (sql !== attendu) throw new Error('lecture non prévue : ' + noeud); };

const FICHIERS = Object.freeze({
  entree: 'entree_pilote/candidat/NILS_PILOTE_entree_conversation.workflow.json',
  conducteur: 'conducteur/V04_2R_RAC/candidat/workflow_conducteur_v0_4_2r_rac_cand.json',
  appels: 'appels/patch/NILS_Appels_INT-D3.workflow.json',
  calendrier: 'competences/calendrier/candidat/NILS_ENGINE_Calendrier_passerelle.workflow.json',
  passerelle: 'passerelle/n8n/NILS_Passerelle_consultation_v1_1_nils.json',
});
const charger = () => Object.fromEntries(Object.entries(FICHIERS).map(([k, f]) => [k, JSON.parse(fs.readFileSync(path.join(ENGINE, f), 'utf8'))]));

function poser(w, noeud, avant, apres) {
  const n = w.nodes.find(x => x.name === noeud);
  if (!n || !n.parameters.jsCode.includes(avant)) throw new Error('réglage introuvable : ' + noeud + ' / ' + avant);
  n.parameters.jsCode = n.parameters.jsCode.replace(avant, () => apres);
}

// reglages : { fiche, identite_imposee_porte, enveloppe, plafond }
function preparer(reglages) {
  const r = { fiche: null, identite_imposee_porte: true, enveloppe: 3, plafond: 1, ...(reglages || {}) };
  const W = charger();
  poser(W.entree, 'Paramètres pilote', "compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", `compte_pilote: '${M.ID.compte}'`);
  poser(W.entree, 'Paramètres pilote', "go_ref: 'A_RENSEIGNER_GO'", "go_ref: 'GO_BANC_INT_X1'");
  poser(W.entree, 'Paramètres pilote', 'enveloppe_usd: null,', `enveloppe_usd: ${r.enveloppe},`);
  poser(W.entree, 'Paramètres pilote', 'plafond_tour_usd: null,', `plafond_tour_usd: ${r.plafond},`);
  if (r.fiche) poser(W.entree, 'Paramètres pilote', 'fiche_pilote: null,', `fiche_pilote: '${r.fiche}',`);
  poser(W.appels, 'Préparer les appels', "const ID_COPIE_CALENDRIER = 'A_RENSEIGNER_ID_COPIE_CALENDRIER';", `const ID_COPIE_CALENDRIER = '${M.ID.copie_calendrier}';`);
  poser(W.appels, 'Préparer les appels', "const MODELE_FILTRES = 'A_RENSEIGNER_MODELE_OPENAI';", `const MODELE_FILTRES = '${M.MODELE}';`);
  poser(W.calendrier, 'Contrôle serveur', "compte_pilote: 'A_RENSEIGNER_COMPTE_PILOTE'", `compte_pilote: '${M.ID.compte}'`);
  poser(W.calendrier, 'Contrôle serveur', 'tarif_usd_par_million: { entree: null, sortie: null }', 'tarif_usd_par_million: { entree: 2, sortie: 10 }');
  if (r.identite_imposee_porte) poser(W.calendrier, 'Contrôle serveur', 'identite_imposee_porte: false,', 'identite_imposee_porte: true,');   // DANS LE BANC SEULEMENT
  return { W, reglages: r };
}

function creerBanc(reglages, options) {
  const o = options || {};
  const { W, reglages: r } = preparer(reglages);
  const base = creerDouble();
  // monde : engine.parametres, nils_consultation.comptes_alpha, fiche liée au profil ; « sceau » (lignes brutes) ou « panne_sceau » remplacent la porte
  const monde = { parametres: { conducteur_comptes: [M.ID.compte] }, comptes_alpha: [M.ID.compte], fiche_liee: M.ID.fiche, ...(o.monde || {}) };
  const banc = { W, base, monde, tours: [], sql: [] };

  function tour(message, conversation) {
    const trace = [], modeles = [], lectures = [];
    const services = {
      postgres({ workflow, noeud, sql, params }) {
        banc.sql.push({ workflow, noeud, sql });
        if (workflow === 'entree') {
          if (noeud === ENTREE.NOEUD_TARIFS) { exiger(sql, ENTREE.REQUETE_TARIFS, noeud); return o.tarifs || [M.TARIF_LU]; }
          const nom = Object.keys(ETAT.REQUETES).find(k => ETAT.REQUETES[k] === sql);
          return base.executerSync({ nom, params });
        }
        if (workflow === 'conducteur' && noeud === AVI.COMPTES) { exiger(sql, AVI.AVENANT[noeud].query, noeud); return M.listePilote(monde); }
        if (workflow === 'conducteur' && noeud === AVI.SCEAU) {
          exiger(sql, AVI.AVENANT[noeud].query, noeud);
          if (monde.panne_sceau) throw new Error('panne de la porte inventee');
          return monde.sceau !== undefined ? [{ fiche: monde.sceau }] : M.sceau(params, monde);
        }
        if (workflow === 'passerelle' && noeud === 'Consulter FanZone') { lectures.push({ compte: params[0], fonction: params[1], args: JSON.parse(params[2]) }); if (o.panneBase) throw new Error('panne de base inventee'); return M.porte(params); }
        throw new Error('lecture non prévue : ' + workflow + ' / ' + noeud);
      },
      http({ workflow, noeud, corps }) {
        const f = workflow === 'calendrier' ? M.modeleFiltres : workflow === 'conducteur' ? M.modeleRedaction : null;
        if (!f) throw new Error('appel HTTP non prévu : ' + workflow + ' / ' + noeud);
        const rep = (o.modele || ((w, q) => f(q)))(workflow, corps);
        modeles.push({ role: workflow === 'calendrier' ? 'lecture des filtres' : (noeud.startsWith('Reprise') ? 'reprise' : 'rédaction'), modele: corps.model, requete: corps, reponse: rep });
        return rep;
      },
      sousWorkflow({ workflow, noeud, cible, items }) {
        let nom = null;
        if (workflow === 'entree' && noeud === 'Conducteur') nom = 'conducteur';
        else if (workflow === 'conducteur' && /^Appels \(/.test(noeud)) nom = 'appels';   // cible du fichier : identifiant de l'export gelé (voir relevé)
        else if (workflow === 'appels' && noeud === 'Compétence' && cible === M.ID.copie_calendrier) nom = 'calendrier';
        else if (workflow === 'calendrier' && noeud === 'Calendrier (Fanzone)1') nom = 'passerelle';
        if (!nom) throw new Error('sous-workflow non prévu : ' + workflow + ' / ' + noeud);
        return N.executer(W[nom], items, services, trace, nom);
      },
    };
    let sortie = null, panne = null;
    try { sortie = N.executer(W.entree, [{ sessionId: conversation || 'banc-int-x1', chatInput: message }], services, trace, 'entree')[0]; }
    catch (e) { panne = e.noeud + ' : ' + String(e.message).split('\n')[0]; }
    const dernier = (wf, noeud) => { const l = trace.filter(t => t.workflow === wf && t.noeud === noeud && t.sortie); return l.length ? l[l.length - 1].sortie[0] : null; };
    const t = { message, sortie, panne, trace, modeles, lectures, dernier, erreurs: trace.filter(x => x.erreur), photo: base.photo() };
    banc.tours.push(t);
    return t;
  }
  banc.tour = tour;
  return banc;
}

module.exports = { FICHIERS, charger, preparer, creerBanc, ENGINE, ETAT };
