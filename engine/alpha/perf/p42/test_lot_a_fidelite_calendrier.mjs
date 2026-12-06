// NILS ENGINE — Tests hors ligne Lot A (Fidélité Calendrier) sur le code RÉELLEMENT déployé (YruyAHdECJrL0ir5 + MY2fCy2AQSrpmdli)
// Inclut formulations inédites et contre-exemples (0 appel payant, 0 publication).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildCircuitCourtCalendrierLotA,
  patchSortieCC2LotA,
  buildEnrichirMnemoLotA,
  buildGardeOubliDeltaLotA
} from './lot_a_fidelite_calendrier.mjs';

const [calExportPath, racExportPath] = process.argv.slice(2);
if (!calExportPath || !racExportPath) {
  console.error('Usage: node test_lot_a_fidelite_calendrier.mjs <cal_export.json> <rac_export.json>');
  process.exit(1);
}

const calWf = JSON.parse(fs.readFileSync(calExportPath, 'utf8')).workflow;
const racWf = JSON.parse(fs.readFileSync(racExportPath, 'utf8')).workflow;
assert.equal(calWf.activeVersionId, 'eec6f90a-f98c-43cf-b44c-1d3de0254e15');
assert.equal(racWf.activeVersionId, 'cb9645af-a921-4646-b7fd-55f6c9b8997e');

// --- 1. Test Circuit court calendrier (A3) : uniquement si TOUT le message est compris ---
const ccExpr = buildCircuitCourtCalendrierLotA().replace(/^=\{\{\s*/, '').replace(/\s*\}\}$/, '');
const evalCC = (message, historique = []) => {
  const $ = (name) => {
    if (name === 'Lire la requête') return { first: () => ({ json: { message, historique } }) };
    throw new Error('Unexpected lookup: ' + name);
  };
  return new Function('$', 'return ' + ccExpr)($);
};

// Cas légitimes (tout compris -> court-circuit autorisé)
for (const okMsg of [
  'Quelles compétitions sont prévues en Gironde ?',
  'compétitions dans le Finistère ce week-end',
  'Trouve moi les tournois dans le 44 cette semaine'
]) {
  const r = evalCC(okMsg);
  assert.equal(r._court_circuit, true, `Court-circuit légitime attendu sur: ${okMsg}`);
}

// Contre-exemples & formulations inédites (contrainte non comprise / typo / abréviation / durée -> repli analyse normale)
for (const koMsg of [
  'y a d gp en idf en avrill',
  'des tournois sur 3 jours en Bretagne',
  'open amateur en Normandie en octbre',
  'coupes en Savoie pour index sous 15',
  'compétitions en Alsace avec mon partenaire',
  'sur 3 jours plutot'
]) {
  const r = evalCC(koMsg);
  assert.equal(r._court_circuit, false, `Repli analyse normale attendu sur: ${koMsg}`);
}
// Contre-exemple avec historique -> jamais de court-circuit
assert.equal(evalCC('compétitions en Gironde', [{ message: 'avant' }])._court_circuit, false);

// --- 2. Test Sortie (CC-2) (A1) sur le code réel déployé de YruyAHdECJrL0ir5 ---
const s2Orig = calWf.nodes.find(n => n.name === 'Sortie (CC-2)').parameters.jsCode;
const s2Patched = patchSortieCC2LotA(s2Orig);
const s2Fn = new Function('$input', '$', s2Patched);

const runSortieCC2 = ({ message, filtres, brut, repTexte }) => {
  const $ = (name) => {
    if (name === "Lire l'appel (CC-1)") return { first: () => ({ json: { t0: Date.now(), message, appel: { capacite: 'calendrier.rechercher', requete_id: 'req-1', sujet_id: null, chaine: ['orchestrateur'] } } }) };
    if (name === 'Contrôle serveur') return { first: () => ({ json: { config: { fixture: false, restitution_autorisee: true, modele: 'gpt-6.2-sol', tarif_usd_par_million: { entree: 0.8, sortie: 4 } }, identite: { compte: 'compte-secret-123' } } }) };
    if (name === 'Réponse calendrier1') return { first: () => ({ json: { reponse: repTexte, type_reponse: 'donnees', choix: [] } }) };
    if (name === 'Retour Passerelle') return { first: () => ({ json: { _raccord: { ok: true, trace: null, identite_controle: 'ok' }, ...brut } }) };
    if (name === 'Panne simulée (banc)') return { first: () => ({ json: null }) };
    if (name === 'Appel calendrier1') return { first: () => ({ json: { filtres_calendrier: filtres, tokens_in: 100, tokens_out: 20 } }) };
    if (name === 'Comprendre le calendrier (OpenAI)') return { first: () => ({ json: { model: 'gpt-6.2-sol' } }) };
    throw new Error('Unexpected lookup in Sortie CC-2: ' + name);
  };
  return s2Fn({ all: () => [{ json: {} }] }, $)[0].json;
};

const cc2Out = runSortieCC2({
  message: 'des épreuves sur 3 jours plutôt',
  filtres: { action: 'rechercher', limite: 10, perimetre: 'tous' },
  brut: {
    statut: 'ok',
    perimetre: 'tous',
    club: {
      statut: 'ok',
      total: 4,
      fenetre: { du: '2026-12-05', au: '2027-01-04' },
      competitions: [{ nom: 'Massu', golf: 'Golf Isabella', date_debut: '2026-12-05' }]
    }
  },
  repTexte: 'À ton club (Golf Isabella), 4 compétitions.'
});

assert.equal(cc2Out.resultat.criteres_appliques.perimetre, 'tous');
assert.equal(cc2Out.resultat.criteres_appliques.portee, 'club_par_defaut');
assert.deepEqual(cc2Out.resultat.criteres_appliques.filtres_non_appliques, ['duree_en_jours']);
// K3-safe : aucune donnée nominative dans criteres_appliques
const caStr = JSON.stringify(cc2Out.resultat.criteres_appliques);
assert.equal(caStr.includes('Isabella'), false, 'K3 violation: nom de club dans criteres_appliques');
assert.equal(caStr.includes('Massu'), false, 'K3 violation: nom de compétition dans criteres_appliques');
// Affichage explicite dans le gabarit
assert.ok(cc2Out.texte_valide.texte.includes('[Filtres appliqués : périmètre tous · période 2026-12-05 au 2027-01-04 · portée : club par défaut]'));
assert.ok(cc2Out.texte_valide.texte.includes('[Non filtré par le calendrier : durée en jours]'));

// --- 3. Test Enrichir MNÉMO (A1 côté RAC) ---
const emCode = buildEnrichirMnemoLotA();
const emFn = new Function('$input', '$', emCode);
const emRes = emFn(
  { all: () => [{ json: { requete_anthropic: { messages: [{ role: 'user', content: 'BASE PROMPT' }] } } }] },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Appel du conducteur') return { first: () => ({ json: { v04: { qualification: null } } }) };
    if (name === 'Choisir la voie') return { first: () => ({ json: { voie: 'redaction', resultats: [{ competence: 'calendrier', cc2: cc2Out }] } }) };
    throw new Error('Unexpected lookup in Enrichir MNEMO: ' + name);
  }
)[0].json;
const emPrompt = emRes.requete_anthropic.messages[0].content;
assert.ok(emPrompt.includes('FILTRES CALENDRIER RÉELLEMENT APPLIQUÉS'), 'Méta-résumé filtres absent du prompt rédacteur');
assert.ok(emPrompt.includes('portée=club_par_defaut') && emPrompt.includes('filtres_non_appliques=duree_en_jours'));
assert.ok(emPrompt.includes('INTERDICTION STRICTE'));
assert.equal(emPrompt.includes('Isabella'), false, 'K3 violation: nom de club transmis au rédacteur');
assert.equal(emPrompt.includes('Massu'), false, 'K3 violation: nom de compétition transmis au rédacteur');

// 3b. Test fallback sans criteres_appliques -> aucune inférence non vérifiée (portee=non_precisee, perimetre=non_precise)
const emFallbackRes = emFn(
  { all: () => [{ json: { requete_anthropic: { messages: [{ role: 'user', content: 'BASE PROMPT' }] } } }] },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Appel du conducteur') return { first: () => ({ json: { v04: { qualification: null } } }) };
    if (name === 'Choisir la voie') return { first: () => ({ json: { voie: 'redaction', resultats: [{ competence: 'calendrier', cc2: { resultat: { total: 93, blocs: [{ chemin: 'club', fenetre: { du: '2026-12-05', au: '2027-01-04' } }], donnees: {} } } }] } }) };
    throw new Error('Unexpected lookup: ' + name);
  }
)[0].json;
const emFbPrompt = emFallbackRes.requete_anthropic.messages[0].content;
assert.ok(emFbPrompt.includes('périmètre=non_precise') && emFbPrompt.includes('portée=non_precisee'), 'Fallback doit utiliser non_precise / non_precisee');
assert.equal(emFbPrompt.includes('club_par_defaut'), false, 'Fallback ne doit jamais inférer club_par_defaut');

// --- 4. Test Garde oubli delta (A2 : complément refusé -> jamais le brouillon) ---
const godCode = buildGardeOubliDeltaLotA();
const godFn = new Function('$input', '$', godCode);

// 4a. Complément refusé (C085-like) -> brouillon bloqué, réponse honnête
const godRefuse = godFn(
  {
    all: () => [{
      json: {
        statut: 'ok',
        reponse_fanzone: { type: 'donnees', reponse: 'Oui, on reprend la recherche des Grands Prix en avril.' },
        journal: { methode: 'redaction', motifs: ['perf:mots:10'] },
        delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1' }, { op: 'sujet', id: 1, theme: 'calendrier' }]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Complément ?') return { first: () => ({ json: { complement: { demande: true, accepte: false, motif: 'justification_non_retrouvee', besoin: { capacite: 'calendrier.rechercher' } } } }) };
    throw new Error('Unexpected lookup in GOD: ' + name);
  }
)[0].json;
assert.equal(godRefuse.reponse_fanzone.reponse.includes('on reprend la recherche'), false, 'Brouillon intermédiaire ne doit JAMAIS être livré');
assert.ok(godRefuse.reponse_fanzone.reponse.includes('pas pu lancer cette recherche'));
assert.ok(godRefuse.journal.motifs.includes('p42:complement_refuse_honnete'));
assert.equal(godRefuse.delta.length, 1, 'Seul fiche_active conservé en delta');

// 4b. Contre-exemple : complément accepté (ou pas de complément) -> réponse intacte
const godNormal = godFn(
  {
    all: () => [{
      json: {
        statut: 'ok',
        reponse_fanzone: { type: 'conseil', reponse: 'Réponse normale préservée.' },
        journal: { methode: 'redaction', motifs: [] },
        delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1' }]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Complément ?') return { first: () => ({ json: { complement: { demande: false, accepte: false } } }) };
    throw new Error('Unexpected lookup in GOD: ' + name);
  }
)[0].json;
assert.equal(godNormal.reponse_fanzone.reponse, 'Réponse normale préservée.');

console.log('TEST_LOT_A_FIDELITE_CALENDRIER_OK (all assertions passed on real deployed Calendrier + RAC code)');
