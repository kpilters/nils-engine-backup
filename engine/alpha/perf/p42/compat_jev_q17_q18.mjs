// NILS ENGINE — GO 2 MOA : Mise en conformité minimale des 4 nœuds RAC v0.4 avec jev_q17_alpha@1.14.0 + jev_q18_alpha@1.14.0
// Périmètre strict : gardes de compatibilité + trace justification dynamique uniquement.
// Zéro modification des règles lexicales, seuils, overlays P4.2, rédaction, orchestration ou JEV.
import crypto from 'node:crypto';

export const TARGET_NODES_V04 = [
  'Comprendre et sélectionner',
  'v0.4 Aiguillage',
  'Préparer la rédaction',
  'v0.4 Validation et restitution'
];

const OLD_LIST = "const QUALIFICATIONS_ACCEPTEES = ['jev_q17_alpha@1.14.0'];";
const NEW_LIST = "const QUALIFICATIONS_ACCEPTEES = ['jev_q17_alpha@1.14.0', 'jev_q18_alpha@1.14.0'];";

const OLD_GUARD = "if (qualification.contrat !== 'jev_q17_alpha' || qualification.version !== '1.14.0') return { json: x, applique: false };";
const NEW_GUARD = "if (!['jev_q17_alpha', 'jev_q18_alpha'].includes(qualification.contrat) || qualification.version !== '1.14.0') return { json: x, applique: false };";

const OLD_JUSTIF = "const justification = 'jev : jev_q17_alpha@1.14.0 (besoin_calendrier=' + noul.toFixed(2) + (estSuite ? ', suite' : '') + ')';";
const NEW_JUSTIF = "const justification = 'jev : ' + qualification.contrat + '@' + qualification.version + ' (besoin_calendrier=' + noul.toFixed(2) + (estSuite ? ', suite' : '') + ')';";

function sha256(s) {
  return crypto.createHash('sha256').update(String(s || ''), 'utf8').digest('hex');
}

export function patchCodeCompatJev(code) {
  let out = String(code || '');
  let countList = 0;
  let countGuard = 0;
  let countJustif = 0;
  if (out.includes(OLD_LIST)) {
    countList = out.split(OLD_LIST).length - 1;
    out = out.replaceAll(OLD_LIST, NEW_LIST);
  }
  if (out.includes(OLD_GUARD)) {
    countGuard = out.split(OLD_GUARD).length - 1;
    out = out.replaceAll(OLD_GUARD, NEW_GUARD);
  }
  if (out.includes(OLD_JUSTIF)) {
    countJustif = out.split(OLD_JUSTIF).length - 1;
    out = out.replaceAll(OLD_JUSTIF, NEW_JUSTIF);
  }
  return { code: out, countList, countGuard, countJustif };
}

export function patchNoeudsCompatJevQ17Q18(wfInput) {
  const wf = JSON.parse(JSON.stringify(wfInput.workflow || wfInput));
  const report = [];
  for (const n of wf.nodes) {
    if (!TARGET_NODES_V04.includes(n.name)) continue;
    const before = n.parameters.jsCode;
    const res = patchCodeCompatJev(before);
    if (res.countList + res.countGuard === 0) {
      throw new Error(`Aucun motif Q17 trouvé dans le nœud cible: ${n.name}`);
    }
    n.parameters.jsCode = res.code;
    report.push({
      node: n.name,
      countList: res.countList,
      countGuard: res.countGuard,
      countJustif: res.countJustif,
      sha256_before: sha256(before).slice(0, 16),
      sha256_after: sha256(res.code).slice(0, 16)
    });
  }
  if (report.length !== TARGET_NODES_V04.length) {
    throw new Error(`Attendu ${TARGET_NODES_V04.length} nœuds patchés, obtenu ${report.length}`);
  }
  return { workflow: wf, report };
}
