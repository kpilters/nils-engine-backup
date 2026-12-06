// NILS ENGINE — Contrôles pré-publication Lots A + B (100 % hors ligne, 0 publication, 0 appel payant)
// 1. Sauvegarde des versions actives fraîches Calendrier (eec6f90a) et RAC (cb9645af)
// 2. Vérification diffs, connexions, réglages, paramètres et identifiants des deux candidats
// 3. Preuve de non-régression complète de Garde oubli delta sur ses 5 responsabilités
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildCircuitCourtCalendrierLotA,
  patchSortieCC2LotA,
  buildGardeOubliDeltaLotA
} from './lot_a_fidelite_calendrier.mjs';

const [calStepPath, racStepPath, racCandPath, backupDir] = process.argv.slice(2);
if (!calStepPath || !racStepPath || !racCandPath || !backupDir) {
  console.error('Usage: node prep_pub_lots_a_b.mjs <cal_step.json> <rac_step.json> <rac_cand.json> <backup_dir>');
  process.exit(1);
}

const sha = s => crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex');

const calOrig = JSON.parse(fs.readFileSync(calStepPath, 'utf8')).workflow;
const racOrig = JSON.parse(fs.readFileSync(racStepPath, 'utf8')).workflow;
const racCand = JSON.parse(fs.readFileSync(racCandPath, 'utf8'));

assert.equal(calOrig.activeVersionId, 'eec6f90a-f98c-43cf-b44c-1d3de0254e15', 'Calendrier actif inattendu');
assert.equal(calOrig.activeVersion.sameAsDraft, true, 'Calendrier brouillon doit correspondre a la version active');
assert.equal(racOrig.activeVersionId, 'cb9645af-a921-4646-b7fd-55f6c9b8997e', 'RAC actif inattendu');
assert.equal(racOrig.activeVersion.sameAsDraft, true, 'RAC brouillon doit correspondre a la version active');

// 1. Sauvegardes locales des versions actives
fs.mkdirSync(backupDir, { recursive: true });
const calBackupPath = path.join(backupDir, 'calendrier_eec6f90a_backup.json');
const racBackupPath = path.join(backupDir, 'rac_cb9645af_backup.json');
const calBackupTxt = JSON.stringify({ id: calOrig.id, name: calOrig.name, activeVersionId: calOrig.activeVersionId, nodes: calOrig.nodes, connections: calOrig.connections, settings: calOrig.settings });
const racBackupTxt = JSON.stringify({ id: racOrig.id, name: racOrig.name, activeVersionId: racOrig.activeVersionId, nodes: racOrig.nodes, connections: racOrig.connections, settings: racOrig.settings });
fs.writeFileSync(calBackupPath, calBackupTxt, 'utf8');
fs.writeFileSync(racBackupPath, racBackupTxt, 'utf8');
console.log('BACKUP_CAL:', calBackupPath, 'sha256:', sha(calBackupTxt).slice(0, 16), 'bytes:', calBackupTxt.length);
console.log('BACKUP_RAC:', racBackupPath, 'sha256:', sha(racBackupTxt).slice(0, 16), 'bytes:', racBackupTxt.length);

// 2. Construire et vérifier le candidat Calendrier (Lot A)
const calCand = JSON.parse(JSON.stringify({ name: calOrig.name, nodes: calOrig.nodes, connections: calOrig.connections, settings: calOrig.settings || {} }));
const calCandByName = Object.fromEntries(calCand.nodes.map(n => [n.name, n]));
calCandByName['Circuit court calendrier'].parameters.jsonOutput = buildCircuitCourtCalendrierLotA();
calCandByName['Sortie (CC-2)'].parameters.jsCode = patchSortieCC2LotA(calCandByName['Sortie (CC-2)'].parameters.jsCode);
new Function('$input', '$', calCandByName['Sortie (CC-2)'].parameters.jsCode);

const calOrigByName = Object.fromEntries(calOrig.nodes.map(n => [n.name, n]));
const calChanged = [];
for (const n of calCand.nodes) {
  const o = calOrigByName[n.name];
  assert.ok(o, 'Noeud Calendrier inconnu: ' + n.name);
  if (JSON.stringify(n) !== JSON.stringify(o)) calChanged.push(n.name);
}
assert.deepEqual(calChanged.sort(), ['Circuit court calendrier', 'Sortie (CC-2)'].sort());
assert.equal(JSON.stringify(calCand.connections), JSON.stringify(calOrig.connections));
assert.equal(JSON.stringify(calCand.settings), JSON.stringify(calOrig.settings));
const calCredsOrig = calOrig.nodes.filter(n => n.credentials).map(n => [n.name, n.credentials]);
const calCredsCand = calCand.nodes.filter(n => n.credentials).map(n => [n.name, n.credentials]);
assert.deepEqual(calCredsCand, calCredsOrig);
const calCandPath = path.join(backupDir, 'calendrier_lot_a_candidat.json');
fs.writeFileSync(calCandPath, JSON.stringify(calCand), 'utf8');
console.log('CAND_CAL_OK:', calCand.nodes.length, 'nodes | changed:', calChanged, '| creds:', calCredsCand.map(x => x[0]));

// 3. Vérifier le candidat RAC (Lots A + B) contre l'export frais cb9645af
const racOrigByName = Object.fromEntries(racOrig.nodes.map(n => [n.name, n]));
const racChanged = [];
for (const n of racCand.nodes) {
  const o = racOrigByName[n.name];
  assert.ok(o, 'Noeud RAC inconnu: ' + n.name);
  if (JSON.stringify(n) !== JSON.stringify(o)) racChanged.push(n.name);
}
assert.equal(racCand.nodes.length, 62);
assert.deepEqual(racChanged.sort(), ['Enrichir MNÉMO', 'Garde oubli delta', 'Valider', 'Valider la reprise'].sort());
assert.equal(JSON.stringify(racCand.connections), JSON.stringify(racOrig.connections));
assert.equal(JSON.stringify(racCand.settings), JSON.stringify(racOrig.settings));
const racCredsOrig = racOrig.nodes.filter(n => n.credentials).map(n => [n.name, n.credentials]);
const racCredsCand = racCand.nodes.filter(n => n.credentials).map(n => [n.name, n.credentials]);
assert.deepEqual(racCredsCand, racCredsOrig);
console.log('CAND_RAC_OK:', racCand.nodes.length, 'nodes | changed:', racChanged, '| creds:', racCredsCand.map(x => x[0]));

// 4. Preuve de non-régression complète de Garde oubli delta (5 responsabilités)
const godFn = new Function('$input', '$', buildGardeOubliDeltaLotA());

// 4.1 Oubli confirmé (purge + retrait partiel + coupure historique) — Complément ? non exécuté (throw)
const rOubli = godFn(
  {
    all: () => [{
      json: {
        statut: 'ok',
        tour_id: 4,
        reponse_fanzone: { type: 'conseil', reponse: 'C’est oublié.' },
        journal: { methode: 'redaction', motifs: [] },
        delta: [
          { op: 'fait', cle: 'fiche_active', valeur: 'f1', fiche: 'f1' },
          { op: 'preference', cle: 'jour_prefere', valeur: 'dimanche', fiche: 'f1' },
          { op: 'decision', nature: 'refus', cle: 'oubli_session', valeur: { supprimer: ['jour_prefere'], mettre_a_jour: [{ cle: 'dispos', valeur: 'samedi' }] }, fiche: 'f1' }
        ]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: { preferences: [{ cle: 'dispos' }] }, historique: [{ tour_id: 1 }, { tour_id: 2 }] } }) };
    if (name === 'Complément ?') throw new Error('Node Complément ? has not been executed');
    throw new Error('Unexpected: ' + name);
  }
)[0].json;
assert.equal(rOubli.delta.some(d => d.op === 'supprimer' && d.cle === 'jour_prefere'), true);
assert.equal(rOubli.delta.some(d => d.op === 'preference' && d.cle === 'dispos' && d.valeur === 'samedi'), true);
assert.equal(rOubli.delta.some(d => d.op === 'decision' && d.cle === 'oubli_session' && d.tour_coupure === 4 && d.nb_echanges_coupes === 3), true);
assert.equal(rOubli.delta.some(d => d.op === 'preference' && d.cle === 'jour_prefere'), false, 'Aucune ré-écriture parasite');

// 4.2 Oubli doute/large -> 0 suppression, 0 écriture
const rDoute = godFn(
  {
    all: () => [{
      json: {
        statut: 'ok',
        reponse_fanzone: { type: 'question', reponse: 'Tu veux que j’efface tout ?' },
        journal: { methode: 'redaction', motifs: [] },
        delta: [
          { op: 'fait', cle: 'fiche_active', valeur: 'f1' },
          { op: 'decision', nature: 'refus', cle: 'oubli_doute', texte: 'confirmation demandée' }
        ]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Complément ?') return { first: () => ({ json: { complement: { demande: false, accepte: false } } }) };
    throw new Error('Unexpected: ' + name);
  }
)[0].json;
assert.equal(rDoute.delta.length, 1);
assert.equal(rDoute.delta[0].cle, 'fiche_active');

// 4.3 Échec rédaction -> phrase neutre sans citation
const rEchec = godFn(
  {
    all: () => [{
      json: {
        statut: 'erreur',
        reponse_fanzone: { type: 'sans_reponse', reponse: 'Impossible de traiter « oublie dimanche ».' },
        journal: { methode: 'redaction', motifs: [] },
        delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1' }, { op: 'preference', cle: 'x', valeur: 'y' }]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Complément ?') return { first: () => ({ json: { complement: { demande: false, accepte: false } } }) };
    throw new Error('Unexpected: ' + name);
  }
)[0].json;
assert.equal(rEchec.reponse_fanzone.reponse.includes('«'), false);
assert.equal(rEchec.delta.length, 1);

// 4.4 Préservation composite (gabarit + --- + réponse rédigée) en redaction_complement
const rComp = godFn(
  {
    all: () => [{
      json: {
        statut: 'ok',
        reponse_fanzone: { type: 'donnees', reponse: 'Liste des compétitions.\n\nUne autre recherche ? Dis-moi une date, une région ou un golf.' },
        journal: { methode: 'redaction_complement', motifs: ['raccord:restitution_gabarit'] },
        delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1' }]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Complément ?') return { first: () => ({ json: { complement: { demande: true, accepte: true } } }) };
    if (name === 'Contrôle du conducteur') return { first: (i, runIdx) => ({ json: runIdx === 1 ? { decision: 'repondu', reponse: 'Voici tes repères de stress.' } : null }) };
    throw new Error('Unexpected: ' + name);
  }
)[0].json;
assert.ok(rComp.reponse_fanzone.reponse.includes('Liste des compétitions.\n\n---\n\nVoici tes repères de stress.'));
assert.ok(rComp.journal.motifs.includes('p42:composite_preservee'));

// 4.5 Complément refusé -> brouillon bloqué, message honnête
const rCompRef = godFn(
  {
    all: () => [{
      json: {
        statut: 'ok',
        reponse_fanzone: { type: 'donnees', reponse: 'Oui, on reprend la recherche des Grands Prix en avril.' },
        journal: { methode: 'redaction', motifs: [] },
        delta: [{ op: 'fait', cle: 'fiche_active', valeur: 'f1' }]
      }
    }]
  },
  (name) => {
    if (name === 'Comprendre et sélectionner') return { first: () => ({ json: { session: {}, historique: [] } }) };
    if (name === 'Complément ?') return { first: () => ({ json: { complement: { demande: true, accepte: false, besoin: { capacite: 'calendrier.rechercher' } } } }) };
    throw new Error('Unexpected: ' + name);
  }
)[0].json;
assert.equal(rCompRef.reponse_fanzone.reponse.includes('on reprend la recherche'), false);
assert.ok(rCompRef.journal.motifs.includes('p42:complement_refuse_honnete'));

console.log('PREP_PUB_LOTS_A_B_ALL_OK (backups, diffs, creds, connections & 5/5 Garde oubli delta responsibilities verified)');
