// Tests de matrice hors ligne — Lot Budget (Chat Alpha informatif vs Bancs stricts)
// Exécutés sur le code réel extrait de Chat f596b86f, RAC 39e1bbf5, Banc 1P0PhmPrmG4oVqoM (0 appel payant, 0 publication).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  patchChatParametresPilote,
  patchChatPreparerReservation,
  patchChatConstruireAppel,
  patchChatPreparerCloture,
  patchChatRepondre,
  patchRacGardeBudget,
  patchBancPreparerTourQualys
} from './lot_budget_chat_alpha.mjs';

const B = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/.system_generated/steps';
const chatWf = JSON.parse(fs.readFileSync(`${B}/3442/output.txt`, 'utf8')).workflow;
const racWf = JSON.parse(fs.readFileSync(`${B}/3355/output.txt`, 'utf8')).workflow;
const bancWf = JSON.parse(fs.readFileSync(`${B}/3363/output.txt`, 'utf8')).workflow;

const byName = wf => Object.fromEntries(wf.nodes.map(n => [n.name, n]));
const cMap = byName(chatWf), rMap = byName(racWf), bMap = byName(bancWf);

const chatPP = patchChatParametresPilote(cMap['Paramètres pilote'].parameters.jsCode);
const chatRes = patchChatPreparerReservation(cMap['Préparer la réservation'].parameters.jsCode);
const chatApp = patchChatConstruireAppel(cMap["Construire l'appel"].parameters.jsCode);
const chatClo = patchChatPreparerCloture(cMap['Préparer la clôture'].parameters.jsCode);
const chatRep = patchChatRepondre(cMap['Répondre'].parameters.jsCode);
const racGBRed = patchRacGardeBudget(rMap['Garde budget (rédaction)'].parameters.jsCode);
const racGBRep = patchRacGardeBudget(rMap['Garde budget (reprise)'].parameters.jsCode);
const bancPrep = patchBancPreparerTourQualys(bMap['Préparer tour QUALYS'].parameters.jsCode);

// Syntaxe JS
for (const code of [chatPP, chatRes, chatApp, chatClo, chatRep, racGBRed, racGBRep, bancPrep]) {
  new Function('$input', '$', code);
}

// Vérifier qu'aucun chiffre de plafond cumulé (5 ou 7) n'est codé en dur dans RAC Garde budget
assert.ok(!/env\s*>\s*5/.test(racGBRed) && !/env\s*>\s*5/.test(racGBRep), 'RAC ne doit plus contenir env > 5');

function runRacGB(code, gardeBudget, reqLen = 4000) {
  const reqObj = { model: 'gpt-6.2-sol', reasoning: { effort: 'medium' }, max_output_tokens: 4000, store: false, pad: 'x'.repeat(reqLen) };
  const $ = name => ({
    first: () => ({ json: name === 'Appel du conducteur' ? { garde_budget: gardeBudget } : { resultats: [] } }),
    last: () => ({ json: { requete_openai: reqObj } }),
    all: () => []
  });
  const fn = new Function('$input', '$', code);
  return fn({ first: () => ({ json: {} }) }, $)[0].json;
}

function gb(overrides = {}) {
  return {
    go_ref: 'ALPHA-PERMANENT',
    profil: 'chat_alpha',
    mode_cumul: 'informatif',
    enveloppe_usd: 7,
    restant_usd: 6.5,
    plafond_passe_usd: 0.25,
    depense_passe_usd: 0,
    tarif: { entree: 2, sortie: 10, cache_lu: 0.1, cache_ecrit: 2 },
    mesure_a: new Date().toISOString(),
    ...overrides
  };
}

function runChatReservation({ mode_cumul = 'informatif', profil_budget = 'chat_alpha', enveloppe_usd = 7, depense_usd = 0, cout_inconnu = false }) {
  const pp = {
    contexte: { membre: 'pilote-9f520f78', session_id: 'chat-test-0001' },
    message: 'Bonjour NILS',
    reglages: { profil_budget, mode_cumul, enveloppe_usd, plafond_tour_usd: 0.25, historique_reponses: false }
  };
  const lectureRow = { version: 1, historique: [], depense_usd, cout_inconnu };
  const $ = name => ({ first: () => ({ json: name === 'Paramètres pilote' ? pp : {} }) });
  const fn = new Function('$input', '$', chatRes);
  return fn({ all: () => [{ json: lectureRow }] }, $)[0].json;
}

let pass = 0;

// 1. RAC : mode informatif + chat_alpha + cumul dépassé (restant=0) -> PASSE (non bloquant) avec cumul_depasse=true
{
  const out = runRacGB(racGBRed, gb({ profil: 'chat_alpha', mode_cumul: 'informatif', enveloppe_usd: 7, restant_usd: 0 }));
  assert.equal(out.garde_budget_resultat.ok, true);
  assert.equal(out.garde_budget_resultat.mode_cumul, 'informatif');
  assert.equal(out.garde_budget_resultat.cumul_depasse, true);
  pass++;
}

// 2. RAC : mode informatif + chat_alpha + dépassement PAR TOUR (plafond_passe_usd=0.02) -> BLOQUÉ !
{
  assert.throws(
    () => runRacGB(racGBRed, gb({ profil: 'chat_alpha', mode_cumul: 'informatif', plafond_passe_usd: 0.02 })),
    /plafond de la passe/,
    'Protection par tour doit rester bloquante en mode informatif'
  );
  pass++;
}

// 3. RAC : mode informatif REFUSÉ pour un autre profil (banc_qualys, banc_nic, absent)
{
  assert.throws(() => runRacGB(racGBRed, gb({ profil: 'banc_qualys', mode_cumul: 'informatif' })), /mode informatif refusé hors profil chat_alpha/);
  assert.throws(() => runRacGB(racGBRed, gb({ profil: 'banc_nic', mode_cumul: 'informatif' })), /mode informatif refusé hors profil chat_alpha/);
  assert.throws(() => runRacGB(racGBRed, gb({ profil: '', mode_cumul: 'informatif' })), /mode informatif refusé hors profil chat_alpha/);
  pass++;
}

// 4. RAC : mode_cumul absent ou illisible -> passe en STRICT (bloque si restant=0, autorise enveloppe=7 si restant ok)
{
  assert.throws(() => runRacGB(racGBRed, gb({ mode_cumul: undefined, restant_usd: 0 })), /supérieur au restant/);
  assert.throws(() => runRacGB(racGBRed, gb({ mode_cumul: 'invalide_xyz', restant_usd: 0 })), /supérieur au restant/);
  const ok7 = runRacGB(racGBRed, gb({ profil: 'banc_qualys', mode_cumul: undefined, enveloppe_usd: 7, restant_usd: 7 }));
  assert.equal(ok7.garde_budget_resultat.mode_cumul, 'strict');
  assert.equal(ok7.garde_budget_resultat.ok, true);
  pass++;
}

// 5. RAC (reprise) : mêmes garanties sur Garde budget (reprise)
{
  const okRep = runRacGB(racGBRep, gb({ profil: 'chat_alpha', mode_cumul: 'informatif', restant_usd: 0 }));
  assert.equal(okRep.garde_budget_resultat.mode_cumul, 'informatif');
  assert.throws(() => runRacGB(racGBRep, gb({ profil: 'banc_nic', mode_cumul: 'informatif' })), /mode informatif refusé/);
  assert.throws(() => runRacGB(racGBRep, gb({ profil: 'chat_alpha', mode_cumul: 'informatif', plafond_passe_usd: 0.01 })), /plafond de la passe/);
  pass++;
}

// 6. Chat Alpha : seuils informatifs 80 % (5.60/7), 100 % (7.00/7), 150 % (10.50/7) -> jamais bloquant, palier exact
{
  const r0 = runChatReservation({ depense_usd: 2.0 });
  assert.equal(r0.pret, true); assert.equal(r0.alerte_budget, null);
  const r80 = runChatReservation({ depense_usd: 5.60 });
  assert.equal(r80.pret, true); assert.equal(r80.alerte_budget.palier, '80%');
  const r100 = runChatReservation({ depense_usd: 7.05 });
  assert.equal(r100.pret, true); assert.equal(r100.alerte_budget.palier, '100%'); assert.equal(r100.plafond_usd, 0.25);
  const r150 = runChatReservation({ depense_usd: 10.60 });
  assert.equal(r150.pret, true); assert.equal(r150.alerte_budget.palier, '150%'); assert.equal(r150.plafond_usd, 0.25);
  pass++;
}

// 7. Chat Alpha : cout_inconnu -> alerte non bloquante en chat_alpha informatif, BLOQUANTE en strict
{
  const rIncChat = runChatReservation({ depense_usd: 1.0, cout_inconnu: true, mode_cumul: 'informatif', profil_budget: 'chat_alpha' });
  assert.equal(rIncChat.pret, true);
  assert.equal(rIncChat.alerte_budget.cout_inconnu, true);
  const rIncStrict = runChatReservation({ depense_usd: 1.0, cout_inconnu: true, mode_cumul: 'strict', profil_budget: 'banc_qualys' });
  assert.equal(rIncStrict.pret, false);
  assert.equal(rIncStrict.fin.motif, 'cout_inconnu');
  pass++;
}

// 8. Chat : mode strict bloque toujours quand restant <= 0.05
{
  const rBlk = runChatReservation({ depense_usd: 6.96, enveloppe_usd: 7, mode_cumul: 'strict', profil_budget: 'banc_qualys' });
  assert.equal(rBlk.pret, false);
  assert.equal(rBlk.fin.motif, 'enveloppe_epuisee');
  pass++;
}

// 9. Banc QUALYS : plafond strict relevé à 7 $ par défaut et lu depuis le lanceur
{
  const runBanc = body => new Function('$input', '$', bancPrep)({ first: () => ({ json: { body } }) }, () => ({}))[0].json.appel.garde_budget;
  const gDef = runBanc({ message: 'test' });
  assert.equal(gDef.mode_cumul, 'strict');
  assert.equal(gDef.profil, 'banc_qualys');
  assert.equal(gDef.enveloppe_usd, 7);
  assert.equal(gDef.restant_usd, 7);
  const gCustom = runBanc({ message: 'test', profil_budget: 'banc_nic', enveloppe_usd: 7, restant_usd: 5.5, plafond_passe_usd: 0.20 });
  assert.equal(gCustom.mode_cumul, 'strict');
  assert.equal(gCustom.profil, 'banc_nic');
  assert.equal(gCustom.restant_usd, 5.5);
  assert.equal(gCustom.plafond_passe_usd, 0.20);
  pass++;
}

console.log(`TEST_LOT_BUDGET_MATRIX_ALL_PASS: ${pass}/9 matrix groups OK`);
