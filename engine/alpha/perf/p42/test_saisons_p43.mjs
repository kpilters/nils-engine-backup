import assert from 'node:assert/strict';
import fs from 'node:fs';
import { patchCalendrierSaisons } from './lot_saisons_p43.mjs';

const SCRATCH = 'C:/Users/KT Server/.gemini/antigravity/brain/b86604aa-0db7-428e-b7f4-50086d7c262f/scratch/sprint1_bis_compl';
const calBase = JSON.parse(fs.readFileSync(`${SCRATCH}/calendrier_sprint1_bis_compl.json`, 'utf8'));
const cal = patchCalendrierSaisons(calBase);
const appelCode = cal.nodes.find(n => n.name === 'Appel calendrier1').parameters.jsCode;

function runAppel({ message, date_ref = '2026-12-06', llmArgs = {} }) {
  const $ = name => ({ first: () => ({ json: name === 'Lire la requête' ? { message, date_ref, fanzone_uuid: 'u1', position: null } : {} }) });
  const $json = {
    output: [{ type: 'function_call', name: 'chercher_calendrier', arguments: JSON.stringify(llmArgs) }],
    usage: { input_tokens: 100, output_tokens: 20 }
  };
  return new Function('$', '$json', appelCode)($, $json)[0].json;
}

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('PASS:', name);
}

// 1. S1B-003 : "cet été" + lieu collé ("Finistère cet été") -> 2027-06-01..2027-08-31 + lieu nettoyé + 0 autre_contrainte
test('1. S1B-003 : Finistère cet été -> du=2027-06-01, au=2027-08-31, lieu nettoyé, 0 autre_contrainte', () => {
  const res = runAppel({
    message: 'Trouve-moi des compétitions en greensome dans le Finistère cet été.',
    date_ref: '2026-12-06',
    llmArgs: { perimetre: 'tous', lieu: 'dans le Finistère cet été', formes: ['greensome'], contraintes_non_supportees: ['autre_contrainte'] }
  });
  assert.equal(res.corps_calendrier.p.du, '2027-06-01');
  assert.equal(res.corps_calendrier.p.au, '2027-08-31');
  assert.equal(res.corps_calendrier.p.periode, undefined);
  assert.equal(res.corps_calendrier.p.lieu, 'dans le Finistère');
  assert.deepEqual(res.contraintes_non_supportees, []);
});

// 2. S1B-004 : "ce printemps" et "cet automne" (mois pleins)
test('2. S1B-004 : ce printemps (01/03-31/05) et cet automne (01/09-30/11)', () => {
  const p = runAppel({ message: 'Les compétitions en Bretagne ce printemps', date_ref: '2026-12-06', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne' } });
  assert.equal(p.corps_calendrier.p.du, '2027-03-01');
  assert.equal(p.corps_calendrier.p.au, '2027-05-31');

  const a = runAppel({ message: 'Les compétitions en Bretagne cet automne', date_ref: '2026-12-06', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne' } });
  assert.equal(a.corps_calendrier.p.du, '2027-09-01');
  assert.equal(a.corps_calendrier.p.au, '2027-11-30');
});

// 3. S1B-005 : Saison en cours ("cet hiver" le 2026-12-06) -> d'aujourd'hui à fin février (et année bissextile 2028)
test('3. S1B-005 : Saison en cours ("cet hiver" le 2026-12-06 -> 2026-12-06..2027-02-28 ; bissextile 2028 -> 29/02)', () => {
  const h = runAppel({ message: 'Quelles compétitions en Bretagne cet hiver ?', date_ref: '2026-12-06', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne' } });
  assert.equal(h.corps_calendrier.p.du, '2026-12-06');
  assert.equal(h.corps_calendrier.p.au, '2027-02-28');

  const hBis = runAppel({ message: 'Quelles compétitions en Bretagne cet hiver ?', date_ref: '2028-01-15', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne' } });
  assert.equal(hBis.corps_calendrier.p.du, '2028-01-15');
  assert.equal(hBis.corps_calendrier.p.au, '2028-02-29');

  const eteEnCours = runAppel({ message: 'Les compétitions en Bretagne cet été', date_ref: '2027-07-10', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne' } });
  assert.equal(eteEnCours.corps_calendrier.p.du, '2027-07-10');
  assert.equal(eteEnCours.corps_calendrier.p.au, '2027-08-31');
});

// 4. Garde-fou : participe passé "été" ("a-t-il été...") ne déclenche rien
test('4. Garde-fou : participe "été" ("a-t-il été publié") ne déclenche aucune saison', () => {
  const res = runAppel({
    message: 'Est-ce que le calendrier du club a été publié ?',
    date_ref: '2026-12-06',
    llmArgs: { perimetre: 'club', periode: '30_jours' }
  });
  assert.equal(res.corps_calendrier.p.du, undefined);
  assert.equal(res.corps_calendrier.p.au, undefined);
  assert.ok(!res.corps_calendrier.p.periode || res.corps_calendrier.p.periode === '30_jours');
});

// 5. Garde-fou : "l'été dernier" ne devient PAS l'été prochain
test('5. Garde-fou : "l\'été dernier" ne devient pas l\'été prochain (fenêtre par défaut conservée)', () => {
  const res = runAppel({
    message: 'Quelles compétitions en Bretagne l\'été dernier ?',
    date_ref: '2026-12-06',
    llmArgs: { perimetre: 'tous', lieu: 'en Bretagne', periode: '30_jours' }
  });
  assert.equal(res.corps_calendrier.p.du, undefined);
  assert.equal(res.corps_calendrier.p.au, undefined);
  assert.ok(!res.corps_calendrier.p.periode || res.corps_calendrier.p.periode === '30_jours');
});

// 6. Garde-fou : année explicite ("été 2028") respectée
test('6. Garde-fou : année explicite ("été 2028") respectée', () => {
  const res = runAppel({
    message: 'Quelles compétitions en Bretagne été 2028 ?',
    date_ref: '2026-12-06',
    llmArgs: { perimetre: 'tous', lieu: 'en Bretagne' }
  });
  assert.equal(res.corps_calendrier.p.du, '2028-06-01');
  assert.equal(res.corps_calendrier.p.au, '2028-08-31');
});

// 7. Non-régression : "ce week-end", "en mai", "juin", dates explicites intouchés
test('7. Non-régression : ce week-end, en mai, dates explicites intouchés', () => {
  const we = runAppel({ message: 'Compétitions en Bretagne ce week-end', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne', periode: 'ce_week_end' } });
  assert.equal(we.corps_calendrier.p.periode, 'ce_week_end');
  assert.equal(we.corps_calendrier.p.du, undefined);

  const mai = runAppel({ message: 'Compétitions en Bretagne en mai', llmArgs: { perimetre: 'tous', lieu: 'en Bretagne', periode: 'mois:5' } });
  assert.equal(mai.corps_calendrier.p.periode, 'mois:5');
  assert.equal(mai.corps_calendrier.p.du, undefined);

  const expl = runAppel({ message: 'Compétitions du 10 au 15 juillet', llmArgs: { perimetre: 'tous', du: '2027-07-10', au: '2027-07-15' } });
  assert.equal(expl.corps_calendrier.p.du, '2027-07-10');
  assert.equal(expl.corps_calendrier.p.au, '2027-07-15');
});

console.log(`\nTOUS LES TESTS LOT SAISONS PASSES : ${passed}/7`);
