// Tests hors ligne — Sprint 1 / P4.3 (Budget simplifié informatif partout + 3 verrous a/b/c)
// Exécutés sur le code réel extrait des versions actives (Calendrier 070abf8b, RAC 39e1bbf5, Chat f596b86f, Banc c389b86b).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  patchChatParametresPilote,
  patchChatPreparerReservation,
  patchChatPreparerCloture,
  patchChatRepondre,
  patchRacGardeBudget,
  patchBancPreparerTourQualys
} from './lot_budget_chat_alpha.mjs';
import {
  patchComprendreEtSelectionnerSprint1,
  patchEnrichirMnemoSprint1,
  patchSortieCC2Sprint1
} from './lot_sprint1_p43.mjs';

const B = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/.system_generated/steps';
const calWf = JSON.parse(fs.readFileSync(`${B}/3354/output.txt`, 'utf8')).workflow;
const racWf = JSON.parse(fs.readFileSync(`${B}/3355/output.txt`, 'utf8')).workflow;
const chatWf = JSON.parse(fs.readFileSync(`${B}/3442/output.txt`, 'utf8')).workflow;
const bancWf = JSON.parse(fs.readFileSync(`${B}/3363/output.txt`, 'utf8')).workflow;
const byName = wf => Object.fromEntries(wf.nodes.map(n => [n.name, n]));

const calSortie = patchSortieCC2Sprint1(byName(calWf)['Sortie (CC-2)'].parameters.jsCode);
const racCS = patchComprendreEtSelectionnerSprint1(byName(racWf)['Comprendre et sélectionner'].parameters.jsCode);
const racEnrich = patchEnrichirMnemoSprint1(byName(racWf)['Enrichir MNÉMO'].parameters.jsCode);
const racGBRed = patchRacGardeBudget(byName(racWf)['Garde budget (rédaction)'].parameters.jsCode);
const racGBRep = patchRacGardeBudget(byName(racWf)['Garde budget (reprise)'].parameters.jsCode);
const chatPP = patchChatParametresPilote(byName(chatWf)['Paramètres pilote'].parameters.jsCode);
const chatRes = patchChatPreparerReservation(byName(chatWf)['Préparer la réservation'].parameters.jsCode);
const chatClo = patchChatPreparerCloture(byName(chatWf)['Préparer la clôture'].parameters.jsCode);
const chatRep = patchChatRepondre(byName(chatWf)['Répondre'].parameters.jsCode);
const bancPrep = patchBancPreparerTourQualys(byName(bancWf)['Préparer tour QUALYS'].parameters.jsCode);

for (const code of [calSortie, racCS, racEnrich, racGBRed, racGBRep, chatPP, chatRes, chatClo, chatRep, bancPrep]) {
  new Function('$input', '$', code);
}

let pass = 0;

// === PARTIE 1 : BUDGET SIMPLIFIÉ (cumul informatif partout, protections par tour bloquantes) ===

function runRacGB(code, gardeBudget) {
  const reqObj = { model: 'gpt-6.2-sol', reasoning: { effort: 'medium' }, max_output_tokens: 4000, store: false, pad: 'x'.repeat(3000) };
  const $ = name => ({
    first: () => ({ json: name === 'Appel du conducteur' ? { garde_budget: gardeBudget } : { resultats: [] } }),
    last: () => ({ json: { requete_openai: reqObj } }),
    all: () => []
  });
  return new Function('$input', '$', code)({ first: () => ({ json: {} }) }, $)[0].json;
}

const baseGb = (ov = {}) => ({
  go_ref: 'ALPHA-PERMANENT', enveloppe_usd: 10, restant_usd: 0, plafond_passe_usd: 0.25, depense_passe_usd: 0,
  tarif: { entree: 2, sortie: 10, cache_lu: 0.1, cache_ecrit: 2 }, mesure_a: new Date().toISOString(), ...ov
});

// 1. RAC : aucun chiffre de plafond cumulé en dur ; cumul dépassé (restant=0, enveloppe=10 ou 50) NE BLOQUE PAS (rédaction & reprise)
{
  assert.ok(!/env\s*>\s*5/.test(racGBRed) && !/mode_cumul/.test(racGBRed) && !/chat_alpha/.test(racGBRed));
  const o1 = runRacGB(racGBRed, baseGb({ enveloppe_usd: 10, restant_usd: 0 }));
  assert.equal(o1.garde_budget_resultat.ok, true);
  assert.equal(o1.garde_budget_resultat.cumul_indicatif_depasse, true);
  const o2 = runRacGB(racGBRep, baseGb({ enveloppe_usd: 25, restant_usd: 0 }));
  assert.equal(o2.garde_budget_resultat.ok, true);
  pass++;
}

// 2. RAC : dépassement PAR TOUR (bug / consommation anormale) RESTE STRICTEMENT BLOQUANT
{
  assert.throws(() => runRacGB(racGBRed, baseGb({ plafond_passe_usd: 0.02 })), /plafond de la passe/);
  assert.throws(() => runRacGB(racGBRep, baseGb({ plafond_passe_usd: 0.01 })), /plafond de la passe/);
  pass++;
}

// 3. Chat : paliers 80 % (8.00/10), 100 % (10.00/10), 150 % (15.00/10) + cout_inconnu -> jamais bloquant, alertes exactes
{
  const runRes = (dep, inc = false) => {
    const pp = { contexte: { membre: 'pilote-9f520f78', session_id: 'chat-test-0001' }, message: 'Bonjour', reglages: { enveloppe_usd: 10, plafond_tour_usd: 0.25, historique_reponses: false } };
    return new Function('$input', '$', chatRes)({ all: () => [{ json: { version: 1, historique: [], depense_usd: dep, cout_inconnu: inc } }] }, n => ({ first: () => ({ json: n === 'Paramètres pilote' ? pp : {} }) }))[0].json;
  };
  assert.equal(runRes(3).alerte_budget, null);
  assert.equal(runRes(8.0).alerte_budget.palier, '80%');
  assert.equal(runRes(10.0).alerte_budget.palier, '100%');
  assert.equal(runRes(15.0).alerte_budget.palier, '150%');
  assert.equal(runRes(1.0, true).pret, true);
  assert.equal(runRes(1.0, true).alerte_budget.cout_inconnu, true);
  pass++;
}

// 4. Banc QUALYS : enveloppe indicative par défaut 10 $ et surchargeable par lanceur
{
  const runBanc = body => new Function('$input', '$', bancPrep)({ first: () => ({ json: { body } }) }, () => ({}))[0].json.appel.garde_budget;
  assert.equal(runBanc({ message: 'test' }).enveloppe_usd, 10);
  assert.equal(runBanc({ message: 'test', enveloppe_usd: 15, plafond_passe_usd: 0.20 }).enveloppe_usd, 15);
  pass++;
}

// === PARTIE 2 : SPRINT 1 / P4.3 (a, b, c) ===

function runCS(xInput, qualif) {
  const appelCond = { v04: { v: 2, drapeaux: { qualification: true, selection_v04: true, comprehension_v04: true, redaction_v04: true }, qualification: qualif } };
  return new Function('$input', '$', racCS)({ all: () => [{ json: xInput }], first: () => ({ json: xInput }) }, n => ({ first: () => ({ json: n === 'Appel du conducteur' ? appelCond : {} }) }))[0].json;
}

const qCal = (fil = 'nouveau', fc = 0.40) => ({
  qualifie: true, ok: true, contrat: 'jev_q18_alpha', version: '1.14.0',
  answers: { theme: { choice: 'competitions', confidence: 0.98 }, demande: { choice: 'factuelle_unique', confidence: 0.90 }, besoin_calendrier: { noul: 0.92 }, fil: { choice: fil, confidence: fc } }
});

// 5. Sprint 1 (a) : reprise explicite APRÈS OUBLI -> 0 appel Calendrier, clarification referent_absent_apres_reprise
{
  const x = {
    valide: true, t0: Date.now(), budget_ms: 45000,
    message: "Revenons aux compétitions de tout à l'heure, uniquement les week-ends si possible.",
    historique: [
      { tour_id: 1, message: 'Quelles compétitions en Vendée en septembre ?' },
      { tour_id: 2, message: 'Oublie tout.' }
    ],
    session: { v: 2, decisions: [{ id: 'oubli:c:2', cle: 'oubli_session', tour_coupure: 2, nb_echanges_coupes: 2 }], faits: [], sujet: null },
    identite: { mode: 'compte_pilote', data_autorisee: true, sceau: { est_moi: true } },
    appels: [], refuses: [], ops_code: [],
    lecture_code: { L: {}, registre: 'bref', demande_simple: false, theme: 'general', refus_actifs: [], refus_ce_tour: [] }
  };
  const out = runCS(x, qCal('suite', 0.50));
  assert.deepEqual(out.appels, [], 'Après oubli, une reprise sans référent ne doit PAS lancer Calendrier par défaut');
  assert.equal(out.clarification_referent?.motif, 'referent_absent_apres_reprise');
  assert.equal(out.lecture_code.demande_simple, false);
  pass++;
}

// 6. Contre-exemple Sprint 1 (a) : demande autonome sans marqueur anaphorique après oubli ("Quelles compétitions prochainement ?") -> Calendrier normal
{
  const x = {
    valide: true, t0: Date.now(), budget_ms: 45000,
    message: 'Quelles compétitions sont prévues prochainement ?',
    historique: [{ tour_id: 1, message: 'Quelles compétitions en Vendée en septembre ?' }],
    session: { v: 2, decisions: [{ id: 'oubli:c:1', cle: 'oubli_session', tour_coupure: 1, nb_echanges_coupes: 1 }], faits: [], sujet: null },
    identite: { mode: 'compte_pilote', data_autorisee: true, sceau: { est_moi: true } },
    appels: [], refuses: [], ops_code: [],
    lecture_code: { L: {}, registre: 'bref', demande_simple: false, theme: 'general', refus_actifs: [], refus_ce_tour: [] }
  };
  const out = runCS(x, qCal('nouveau', 0.90));
  assert.deepEqual(out.appels.map(a => a.competence), ['calendrier'], 'Demande autonome doit appeler Calendrier normalement');
  assert.equal(out.clarification_referent, undefined);
  pass++;
}

// 7. Sprint 1 (b) : Enrichir MNÉMO interdit la promesse de filtre non supporté sur referents_multiples ET referent_absent_apres_reprise
{
  assert.ok(racEnrich.includes('ne promets JAMAIS de l\\\'appliquer'));
  assert.ok(racEnrich.includes('REPRISE SANS RÉFÉRENT DISPONIBLE'));
  pass++;
}

// 8. Sprint 1 (c) : Sortie (CC-2) transforme "Pas de ..." en "Rien de publié à ce jour pour cette période (...)" si fenetre_partielle ou filtre formes
{
  const runCal = ({ fenetrePartielle, formes, rep }) => {
    const nodes = {
      "Lire l'appel (CC-1)": { message: 'Scramble en Occitanie en mai', appel: { capacite: 'calendrier.rechercher', requete_id: 'r1', sujet_id: null, chaine: ['orchestrateur', 'conducteur'] } },
      'Contrôle serveur': { config: { fixture: false, restitution_autorisee: true, modele: 'gpt-6.2-sol', tarif_usd_par_million: { entree: 2, sortie: 10 } }, identite: { compte: 'c1' } },
      'Réponse calendrier1': { decision: 'repondu', reponse: rep, flags: [], type_reponse: 'donnees', choix: [] },
      'Retour Passerelle': {
        _raccord: { ok: true, statut: 'ok', source: { type: 'passerelle', nom: 'calendrier' }, trace: {} },
        perimetre: 'club', statut: 'ok', lieu: { statut: 'ok', libelle: 'Occitanie' },
        club: { statut: 'ok', total: 0, fenetre: { du: '2027-05-01', au: '2027-05-31' }, couverture: { fenetre_partielle: fenetrePartielle }, competitions: [] }
      },
      'Panne simulée (banc)': null,
      'Appel calendrier1': { filtres_calendrier: { perimetre: 'club', formes }, contraintes_non_supportees: [], comprehension_ok: true, tokens_in: 1000, tokens_out: 50 },
      'Comprendre le calendrier (OpenAI)': { model: 'gpt-6.2-sol' }
    };
    return new Function('$', '$input', calSortie)(n => ({ first: () => ({ json: nodes[n] }) }), { first: () => ({ json: {} }) })[0].json;
  };
  const oForme = runCal({ fenetrePartielle: true, formes: ['scramble'], rep: 'ℹ️ Pas de scramble en Occitanie en mai.\n\nUne autre recherche ?' });
  assert.ok(oForme.texte_valide.texte.startsWith('ℹ️ Rien de publié à ce jour pour cette période (scramble en Occitanie en mai).'), 'Doit reformuler en rien de publié');
  const oProche = runCal({ fenetrePartielle: false, formes: undefined, rep: 'ℹ️ Pas de compétition cette semaine.' });
  assert.ok(oProche.texte_valide.texte.startsWith('ℹ️ Pas de compétition cette semaine.'), 'Période proche sans filtre forme reste inchangée');
  pass++;
}

console.log(`TEST_SPRINT1_P43_ALL_PASS: ${pass}/8 groups OK`);
