// Tests hors ligne — P4.3 Sprint 1 bis (Points 1, 2, 3, 4 + non-régression)
// Exécutés sur le code réel extrait des versions actives (Calendrier fbf8f572, RAC 58cdc5b3).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  patchValiderSprint1Bis,
  patchV04ValidationSprint1Bis,
  patchComprendreEtSelectionnerSprint1Bis,
  patchGardeOubliDeltaSprint1Bis,
  patchGardeCalendrierParasiteSprint1Bis,
  patchCalendrierParametresSprint1Bis,
  patchCalendrierAppelSprint1Bis,
  patchCalendrierSortieCC2Sprint1Bis
} from './lot_sprint1_bis_p43.mjs';

const B = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/.system_generated/steps';
const calWf = JSON.parse(fs.readFileSync(`${B}/3526/output.txt`, 'utf8')).workflow;
const racWf = JSON.parse(fs.readFileSync(`${B}/3527/output.txt`, 'utf8')).workflow;
const byName = wf => Object.fromEntries(wf.nodes.map(n => [n.name, n]));
const cMap = byName(calWf), rMap = byName(racWf);

const valCode = patchValiderSprint1Bis(rMap['Valider'].parameters.jsCode);
const valRepCode = patchValiderSprint1Bis(rMap['Valider la reprise'].parameters.jsCode);
const v04ValCode = patchV04ValidationSprint1Bis(rMap['v0.4 Validation et restitution'].parameters.jsCode);
const csCode = patchComprendreEtSelectionnerSprint1Bis(rMap['Comprendre et sélectionner'].parameters.jsCode);
const gardeOubliCode = patchGardeOubliDeltaSprint1Bis(rMap['Garde oubli delta'].parameters.jsCode);
const gardeCalCode = patchGardeCalendrierParasiteSprint1Bis(rMap['Garde calendrier parasite'].parameters.jsCode);
const calParam = patchCalendrierParametresSprint1Bis(cMap['Paramètres calendrier1'].parameters.jsCode);
const calAppel = patchCalendrierAppelSprint1Bis(cMap['Appel calendrier1'].parameters.jsCode);
const calSortie = patchCalendrierSortieCC2Sprint1Bis(cMap['Sortie (CC-2)'].parameters.jsCode);

// Syntaxe JS sur tous les nœuds patchés
new Function('$json', '$', valCode);
new Function('$json', '$', valRepCode);
new Function('$input', '$', v04ValCode);
new Function('$input', '$', csCode);
new Function('$input', '$', gardeOubliCode);
new Function('$input', '$', gardeCalCode);
new Function('$', calParam);
new Function('$', '$input', calAppel);
new Function('$', '$input', calSortie);

let pass = 0;

// === 1. POINT 1 : Validateur numérique (P43-081 règle 4.1 + P43-021 composite sans carte) ===
function runValider(reponseTxt, type = 'regle', msg = 'Combien de clubs dans le sac ?') {
  const prep = { dossier_txt: '', epreuve_txt: '', passages_txt: '', radar_txt: '', diagnostic_txt: '', modele_moteur: 'openai', noms_publies: [] };
  const req = { message: msg, identite: { mode: 'compte_pilote', data_autorisee: true }, lecture_code: { L: {} }, appels: [] };
  const jsonIn = { content: [{ type: 'tool_use', name: 'repondre', input: { type, reponse: reponseTxt, delta: [], passages_utilises: [], chiffres_utilises: [] } }] };
  const $ = n => ({
    first: () => ({ json: n === 'Préparer la rédaction' ? prep : n === 'Comprendre et sélectionner' ? req : n === 'Contexte' ? { historique: [] } : {} }),
    all: () => []
  });
  return new Function('$json', '$', valCode)(jsonIn, $)[0].json;
}

// 1a. P43-081 : référence réglementaire "règle 4.1" autorisée (ne déclenche plus de reprise ni d'échec)
{
  const r = runValider('Tu peux avoir quatorze clubs au maximum dans ton sac selon la règle 4.1.');
  assert.ok(!r.bloquants.some(b => /4\.1/.test(b)), 'règle 4.1 doit être autorisée');
  pass++;
}

// 1b. Contre-exemple Point 1 : chiffre personnel inventé (ex. "ton index de 14.2") RESTE BLOQUÉ !
{
  const r = runValider('Avec ton index de 14.2 et ta moyenne de 84, joue prudent.', 'conseil', 'Comment jouer ce par 4 ?');
  assert.ok(r.bloquants.some(b => /14\.2/.test(b) && /84/.test(b)), 'Chiffres personnels inventés doivent rester bloqués');
  pass++;
}

// 1c. P43-021 : v0.4 Validation et restitution ne remplace plus un conseil validé par PHRASE_NOMBRE quand aucune carte personnelle n'est lue
{
  assert.ok(v04ValCode.includes('autres.some(carteLue) && !tousAutorises(reste'), 'Garde tousAutorises réservé aux tours avec carte personnelle lue');
  pass++;
}

// === 2. POINT 2 : Hiérarchie sémantique RAC (P43-051 Grand Prix F1 + non-régression) ===
function runCS(message, qualif, appelsInit = []) {
  const x = {
    valide: true, t0: Date.now(), budget_ms: 45000, message, historique: [],
    session: { v: 2, decisions: [], faits: [], sujet: null },
    identite: { mode: 'compte_pilote', data_autorisee: true, sceau: { est_moi: true } },
    appels: appelsInit, refuses: [], ops_code: [],
    lecture_code: { L: {}, registre: 'bref', demande_simple: false, theme: 'general', refus_actifs: [], refus_ce_tour: [] }
  };
  const appelCond = { v04: { v: 2, drapeaux: { qualification: true, selection_v04: true, comprehension_v04: true, redaction_v04: true }, qualification: qualif } };
  return new Function('$input', '$', csCode)({ all: () => [{ json: x }], first: () => ({ json: x }) }, n => ({ first: () => ({ json: n === 'Appel du conducteur' ? appelCond : {} }) }))[0].json;
}

// 2a. P43-051 : Grand Prix de Formule 1 de Monaco avec theme=hors_golf (conf=0.62 < 0.75!) et besCal=0.03 -> calendrier BLOQUÉ !
{
  const q51 = {
    qualifie: true, ok: true, contrat: 'jev_q18_alpha', version: '1.14.0',
    answers: { theme: { choice: 'hors_golf', confidence: 0.62 }, demande: { choice: 'factuelle_unique', confidence: 0.90 }, besoin_calendrier: { noul: 0.03 }, fil: { choice: 'nouveau', confidence: 1 } }
  };
  const out = runCS('À quelle heure démarre le Grand Prix de Formule 1 de Monaco dimanche ?', q51, [{ competence: 'calendrier', capacite: 'calendrier.rechercher', parametres: { message: 'GP F1' } }]);
  assert.deepEqual(out.appels, [], 'P43-051: calendrier doit être bloqué même si themeConf < 0.75');
  pass++;
}

// 2b. Non-régression : vraie demande Calendrier composite (theme=jeu, besCal=0.85) -> calendrier CONSERVÉ !
{
  const qComp = {
    qualifie: true, ok: true, contrat: 'jev_q18_alpha', version: '1.14.0',
    answers: { theme: { choice: 'jeu', confidence: 0.65 }, demande: { choice: 'multiples', confidence: 0.95 }, besoin_calendrier: { noul: 0.85 }, fil: { choice: 'nouveau', confidence: 1 } }
  };
  const out = runCS('Trouve-moi des compétitions près de Dijon en juin et un exercice de putting.', qComp);
  assert.ok(out.appels.some(a => a.competence === 'calendrier'), 'Composite calendrier légitime (besCal=0.85) doit rester autorisé');
  pass++;
}

// === 3. POINT 3 : Fidélité gabarits Calendrier (nb_trous/mots/reservees, autre_contrainte, fédéral vide) ===
{
  const runCal = ({ filtres, cns = [], brut, rep = 'Je ne trouve rien dans le calendrier pour cette demande.' }) => {
    const nodes = {
      "Lire l'appel (CC-1)": { message: 'Test', appel: { capacite: 'calendrier.rechercher', requete_id: 'r1', sujet_id: null, chaine: ['orchestrateur', 'conducteur'] } },
      'Contrôle serveur': { config: { fixture: false, restitution_autorisee: true, modele: 'gpt-6.2-sol', tarif_usd_par_million: { entree: 2, sortie: 10 } }, identite: { compte: 'c1' } },
      'Réponse calendrier1': { decision: 'repondu', reponse: rep, flags: [], type_reponse: 'donnees', choix: [] },
      'Retour Passerelle': { _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} }, ...brut },
      'Panne simulée (banc)': null,
      'Appel calendrier1': { filtres_calendrier: filtres, contraintes_non_supportees: cns, comprehension_ok: true, tokens_in: 1000, tokens_out: 50 },
      'Comprendre le calendrier (OpenAI)': { model: 'gpt-6.2-sol' }
    };
    return new Function('$', '$input', calSortie)(n => ({ first: () => ({ json: nodes[n] }) }), { first: () => ({ json: {} }) })[0].json;
  };
  // 3a. P43-016 fédéral vide + autre_contrainte + nb_trous/mots transmis
  const oFed = runCal({
    filtres: { perimetre: 'federal', periode: 'mois:7', familles: ['grand_prix'], nb_trous: 18, mots: ['seniors'], reservees: 'F', categorie_max: 5 },
    cns: ['duree_en_jours', 'autre_contrainte'],
    brut: { perimetre: 'federal', statut: 'aucune', lieu: { statut: 'ok', ligue_libelle: 'Nouvelle-Aquitaine' } }
  });
  assert.ok(oFed.texte_valide.texte.includes('Rien de publié à ce jour pour cette période'), 'Fédéral vide doit dire Rien de publié à ce jour');
  assert.ok(oFed.texte_valide.texte.includes('18 trous') && oFed.texte_valide.texte.includes('catégorie : seniors') && oFed.texte_valide.texte.includes('réservé : dames'));
  assert.ok(oFed.texte_valide.texte.includes('autre contrainte spécifique'));
  pass++;
}

// === 4. POINT 4 : OUBLI-1 (P43-086 -> P43-087 -> P43-088) ===
// 4a. Garde oubli delta : si oubli_session confirmé sans payload.supprimer, purge automatiquement habitudes_entrainement + preferences !
{
  const csPrev = {
    historique: [{ tour_id: 1, message: 'Je m entraine le jeudi' }],
    session: { preferences: [{ op: 'preference', cle: 'habitudes_entrainement', valeur: ['jeudi'], tour_id: 1 }], faits: [{ cle: 'fiche_active', valeur: 'f1' }] }
  };
  const resIn = {
    statut: 'ok', tour_id: 2,
    reponse_fanzone: { type: 'confirmation', reponse: 'D’accord, je ne retiendrai pas cette information.' },
    journal: { methode: 'redaction', motifs: [] },
    delta: [
      { op: 'fait', cle: 'fiche_active', valeur: 'f1', fiche: 'f1' },
      { op: 'decision', id: 'oubli:c:2', cle: 'oubli_session', texte: 'oubli demandé', fiche: 'f1' }
    ]
  };
  const out = new Function('$input', '$', gardeOubliCode)({ all: () => [{ json: resIn }], first: () => ({ json: resIn }) }, n => ({ first: () => ({ json: n === 'Comprendre et sélectionner' ? csPrev : {} }) }))[0].json;
  const supCles = out.delta.filter(d => d.op === 'supprimer').map(d => d.cle);
  assert.ok(supCles.includes('habitudes_entrainement'), 'OUBLI-1: habitudes_entrainement doit être supprimée dans delta');
  assert.ok(supCles.includes('preferences'), 'OUBLI-1: preferences doit être purgée dans delta');
  pass++;
}

// 4b. Défense en profondeur (Garde calendrier parasite) : même si habitudes_entrainement (tour_id=1) restait en session, tour_coupure=2 la filtre avant Préparer la rédaction !
{
  const xIn = {
    message: 'Propose-moi une organisation hebdomadaire pour progresser au putting.',
    historique: [{ tour_id: 1, message: 'Jeudi à l aube' }, { tour_id: 2, message: 'Oublie ça' }],
    session: {
      preferences: [{ op: 'preference', cle: 'habitudes_entrainement', valeur: ['jeudi'], tour_id: 1 }],
      faits: [{ cle: 'fiche_active', valeur: 'f1', tour_id: 1 }, { cle: 'club_prefere', valeur: 'Biarritz', tour_id: 1 }],
      decisions: [{ id: 'oubli:c:2', cle: 'oubli_session', tour_coupure: 2, nb_echanges_coupes: 2 }]
    },
    appels: [], lecture_code: {}
  };
  const out = new Function('$input', '$', gardeCalCode)({ all: () => [{ json: xIn }], first: () => ({ json: xIn }) }, () => ({ first: () => ({ json: {} }) }))[0].json;
  assert.deepEqual(out.historique, [], 'Historique <= tour_coupure=2 doit être vide');
  assert.deepEqual(out.session.preferences, [], 'preferences <= tour_coupure=2 doivent être masquées avant rédaction');
  assert.deepEqual(out.session.faits.map(f => f.cle), ['fiche_active'], 'seule fiche_active doit rester dans faits');
  pass++;
}

console.log(`TEST_SPRINT1_BIS_ALL_PASS: ${pass}/8 groups OK`);
