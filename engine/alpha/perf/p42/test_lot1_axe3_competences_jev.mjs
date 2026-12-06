// Tests hors ligne — Post-RUN_003 Lot 1 (Axe 3 : Sollicitation des compétences JEV)
// Exécutés sur le code réel extrait de RAC 0e529d14 (aucun appel payant, aucune publication).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { patchComprendreEtSelectionnerAxe3, patchComplementAxe3 } from './lot1_axe3_competences_jev.mjs';

const RAC_EXPORT = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/.system_generated/steps/3084/output.txt';
const racWf = JSON.parse(fs.readFileSync(RAC_EXPORT, 'utf8')).workflow;
const byName = Object.fromEntries(racWf.nodes.map(n => [n.name, n]));

const csCode = patchComprendreEtSelectionnerAxe3(byName['Comprendre et sélectionner'].parameters.jsCode);
const compCode = patchComplementAxe3(byName['Complément ?'].parameters.jsCode);
const gardeOubliCode = byName['Garde oubli delta'].parameters.jsCode;

// Vérification syntaxe JS
new Function('$input', '$', csCode);
new Function('$input', '$', '$runIndex', compCode);
new Function('$input', '$', gardeOubliCode);

function runCS(xInput, qualif) {
  const appelCond = {
    v04: {
      v: 2,
      drapeaux: { qualification: true, selection_v04: true, comprehension_v04: true, redaction_v04: true },
      qualification: qualif
    }
  };
  const $input = { all: () => [{ json: xInput }], first: () => ({ json: xInput }) };
  const $ = name => ({ first: () => ({ json: name === 'Appel du conducteur' ? appelCond : {} }) });
  const fn = new Function('$input', '$', csCode);
  return fn($input, $)[0].json;
}

function runComplement(csOut, besoinComp) {
  const prepRed = { complement_possible: true, dossier_txt: '', passages_txt: '', t_redaction_debut: Date.now() - 100 };
  const rep = { content: [{ type: 'tool_use', name: 'repondre', input: { besoin_complementaire: besoinComp } }] };
  const $input = { first: () => ({ json: rep }) };
  const $ = name => ({
    first: () => ({
      json: name === 'Préparer la rédaction' ? prepRed
        : name === 'Comprendre et sélectionner' ? csOut
        : name === 'Appels (initial)' ? { resultats: [] } : {}
    })
  });
  const fn = new Function('$input', '$', '$runIndex', compCode);
  return fn($input, $, 0)[0].json;
}

function runGardeOubli(resEff, compOut) {
  const $input = { all: () => [{ json: resEff }], first: () => ({ json: resEff }) };
  const $ = name => ({ first: () => ({ json: name === 'Complément ?' ? compOut : {} }) });
  const fn = new Function('$input', '$', gardeOubliCode);
  return fn($input, $)[0].json;
}

function baseX(message, appels = []) {
  return {
    valide: true,
    t0: Date.now(),
    budget_ms: 45000,
    message,
    historique: [],
    session: { v: 2, decisions: [], faits: [], sujet: null },
    identite: { mode: 'compte_pilote', data_autorisee: true, sceau: { est_moi: true } },
    appels,
    refuses: [],
    ops_code: [],
    lecture_code: { L: {}, registre: 'bref', demande_simple: false, theme: 'general', refus_actifs: [], refus_ce_tour: [] }
  };
}

function q(theme, tc, dem, dc, cal, fil = 'nouveau', fc = 1) {
  return {
    qualifie: true, ok: true, contrat: 'jev_q18_alpha', version: '1.14.0',
    answers: {
      theme: { choice: theme, confidence: tc },
      demande: { choice: dem, confidence: dc },
      besoin_calendrier: { noul: cal },
      fil: { choice: fil, confidence: fc }
    }
  };
}

let pass = 0;

// 1. V2-049 : pluriel_calendrier ("quelles épreuves") bloqué après raccord_v04.selectionner, data conservé
{
  const x = baseX(
    'Explique-moi quelles épreuves rapportent le plus de points au Mérite national et quels indicateurs simples suivre sur mes cartes pour mesurer mes progrès.',
    [{ competence: 'data', capacite: 'data.ou_je_perds', parametres: {}, justification: 'message : où il perd des coups' }]
  );
  const out = runCS(x, q('merite', 1.0, 'multiples', 0.95, 0.04));
  assert.deepEqual(out.appels.map(a => a.competence), ['data'], 'V2-049: calendrier parasite doit être retiré, data conservé');
  assert.equal(out.jev_politique_competences.motif, 'jev:calendrier_hors_theme');
  pass++;
}

// 2. V2-041 : Complément ? refuse calendrier.rechercher via x.jev_politique_competences + Garde oubli delta bloque toute promesse
{
  const x = baseX('Vérifie mon rang au Mérite mid-amateur et explique-moi comment planifier ma saison pour gratter des points.');
  const csOut = runCS(x, q('merite', 0.98, 'multiples', 0.99, 0.20));
  assert.deepEqual(csOut.appels, [], 'V2-041: 0 appel initial');
  const compOut = runComplement(csOut, {
    capacite: 'calendrier.rechercher',
    parametres: { message: 'Compétitions Mérite mid-amateur 2027' },
    justification: { type: 'message', extrait: 'explique-moi comment planifier ma saison pour gratter des points' }
  });
  assert.equal(compOut.complement.accepte, false, 'V2-041: complément calendrier doit être refusé');
  assert.equal(compOut.complement.motif, 'refuse_par_jev');
  const finalOut = runGardeOubli({ reponse_fanzone: { type: 'conseil', reponse: 'Je vais chercher les compétitions dans le calendrier.' }, journal: { motifs: [] }, delta: [] }, compOut);
  assert.ok(finalOut.journal.motifs.includes('p42:complement_refuse_honnete'), 'V2-041: brouillon promesse remplacé par réponse honnête');
  assert.ok(!/Je vais chercher/.test(finalOut.reponse_fanzone.reponse));
  pass++;
}

// 3. V2-096 : hors_golf / demande=aucune -> data.analyse_carte retiré
{
  const x = baseX(
    "J'ai oublié ma carte de transport dans le vestiaire du golf tout à l'heure.",
    [{ competence: 'data', capacite: 'data.analyse_carte', parametres: {}, justification: 'message : carte' }]
  );
  const out = runCS(x, q('hors_golf', 0.74, 'aucune', 0.83, 0.02));
  assert.deepEqual(out.appels, [], 'V2-096: appel data parasite doit être supprimé');
  assert.equal(out.jev_politique_competences.toutes_interdites, true);
  pass++;
}

// 4. Non-régression V2-095 (jeu, "règle d'or") et V2-099 (humeur, "je mérite un café") : aucune compétence active ajoutée ni cassée
{
  const o95 = runCS(baseX("Quelle est la règle d'or pour bien doser ses approches roulées ?"), q('jeu', 0.94, 'conseil_ou_jugement', 0.91, 0.02));
  assert.deepEqual(o95.appels, [], 'V2-095: 0 compétence');
  const o99 = runCS(baseX('Honnêtement, après trois heures de practice sous la grêle, je mérite bien un café chaud.'), q('humeur', 0.77, 'aucune', 0.91, 0.02));
  assert.deepEqual(o99.appels, [], 'V2-099: 0 compétence');
  pass++;
}

// 5. Formulation inédite : demande légitime plurielle calendrier ("Quels tournois amateurs ont lieu en Bretagne en juin ?") -> calendrier conservé
{
  const oLeg = runCS(baseX('Quels tournois amateurs ont lieu en Bretagne en juin ?'), q('competitions', 0.97, 'factuelle_unique', 0.95, 0.94));
  assert.deepEqual(oLeg.appels.map(a => a.competence), ['calendrier'], 'Inédit légitime: calendrier autorisé');
  pass++;
}

// 6. Contre-exemple inédit : question hybride calendrier + conseil ("Quels tournois en juillet en Savoie et comment gérer la chaleur ?")
{
  const xHyb = baseX('Quels tournois en juillet en Savoie et comment gérer la chaleur ?');
  const oHyb = runCS(xHyb, q('competitions', 0.88, 'multiples', 0.92, 0.89));
  assert.deepEqual(oHyb.appels.map(a => a.competence), ['calendrier'], 'Hybride légitime: calendrier autorisé');
  pass++;
}

// 7. Contre-exemple inédit : complément légitime autorisé quand JEV ne l'interdit pas (ex. eos.consulter sur thème jeu)
{
  const xJeu = baseX('Je gratte mes chips autour du green depuis trois semaines.');
  const csJeu = runCS(xJeu, q('jeu', 0.96, 'conseil_ou_jugement', 0.93, 0.01));
  const compOk = runComplement(csJeu, {
    capacite: 'eos.consulter',
    parametres: { symptome: 'PJ-17', intention: 'sentrainer' },
    justification: { type: 'message', extrait: 'Je gratte mes chips autour du green' }
  });
  assert.equal(compOk.complement.accepte, true, 'Complément EOS légitime doit rester accepté');
  pass++;
}

// 8. Contre-exemple MOA : message mixte humeur + demande réelle ("ras-le-bol de mes putts, montre-moi mes stats") -> data DOIT rester appelé
{
  const xMixte = baseX(
    'Ras-le-bol de mes putts, montre-moi mes stats.',
    [{ competence: 'data', capacite: 'data.ou_je_perds', parametres: {}, justification: 'message : stats' }]
  );
  const out = runCS(xMixte, q('humeur', 0.82, 'factuelle_unique', 0.88, 0.02));
  assert.deepEqual(out.appels.map(a => a.competence), ['data'], 'Mixte humeur + demande réelle: data doit rester appelé');
  assert.equal(out.jev_politique_competences.toutes_interdites, false);
  assert.deepEqual(out.jev_politique_competences.competences_interdites, ['calendrier']);
  pass++;
}

// 9. Parachute conservé : sans JEV (qualification=null), pluriel_calendrier fonctionne toujours
{
  const xSansJev = baseX('Quelles compétitions en octobre ?');
  const out = runCS(xSansJev, null);
  assert.deepEqual(out.appels.map(a => a.competence), ['calendrier'], 'Parachute sans JEV conservé');
  pass++;
}

console.log(`TEST_LOT1_AXE3_ALL_PASS: ${pass}/9 assertions OK`);
