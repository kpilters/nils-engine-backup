// INT-FICHE — Liste des fichiers de la mise en service avec leurs empreintes SHA-256. Lecture seule, sauf EMPREINTES.txt.
//   node empreintes.js          écrit ..\EMPREINTES.txt
//   node empreintes.js --verif  compare les fichiers présents à EMPREINTES.txt (arrêt au premier écart de la procédure)
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const E = 'C:\\NILS\\nils-engine\\engine\\';
const C = 'C:\\NILS\\depot_cartes\\core\\consultation\\corrections\\migrations\\';
const I = E + 'identite\\migrations\\';   // AV-IDENTITE : versions 1.2, fichiers neufs ; les corrections de CORE restent intactes
const GROUPES = [
  ['Migrations (éditeur SQL), dans l’ordre', [
    C + '20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql',
    I + '20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql',
    C + '20261204_02_eos_engine_NON_APPLIQUEE.sql',
    C + '20261204_02a_eos_nils_consultation_NON_APPLIQUEE.sql',
    I + '20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql']],
  ['Retours (seulement en cas d’écart)', [
    C + '20261204_01b_fanzone_nils_consultation_RETOUR.sql',
    C + '20261204_01c_fanzone_definer_sans_public_RETOUR.sql',
    C + '20261204_02b_eos_nils_consultation_RETOUR.sql',
    I + '20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql']],
  ['Workflows à importer dans n8n, dans l’ordre', [
    E + 'passerelle\\n8n\\NILS_Passerelle_consultation_v1_1_nils.json',
    E + 'competences\\calendrier\\candidat\\NILS_ENGINE_Calendrier_passerelle.workflow.json',
    E + 'conducteur\\V04_2R_RAC\\candidat\\workflow_conducteur_v0_4_2r_rac_cand.json',
    E + 'entree_pilote\\candidat\\NILS_PILOTE_entree_conversation.workflow.json',
    E + 'mise_en_service\\banc\\NILS_PILOTE_banc_refus.workflow.json',
    E + 'mise_en_service\\banc\\NILS_PILOTE_lancement_calendrier.workflow.json']],
  ['Repli seulement (si le panneau de conversation ne convient pas)', [
    E + 'entree_pilote\\candidat\\NILS_PILOTE_entree_manuelle.workflow.json']],
  ['« Appels » : codes à COLLER (aucun import) et contrôle', [
    E + 'appels\\noeuds\\preparer_les_appels.js',
    E + 'appels\\noeuds\\cible_memoire_e1.js',
    E + 'appels\\build\\verifier_saisie.js',
    E + 'appels\\build\\assembler_appels.js',
    E + 'appels\\FICHE_SAISIE.md']],
  ['Fiche', [E + 'mise_en_service\\FICHE_SAISIE_PO.md']],
];
const SORTIE = path.join(__dirname, '..', 'EMPREINTES.txt');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

function texte() {
  return GROUPES.map(([titre, l]) => '# ' + titre + '\n' + l.map(f => sha(f) + '  ' + f).join('\n')).join('\n\n') + '\n';
}
module.exports = { GROUPES, SORTIE, texte };

if (require.main === module) {
  if (process.argv[2] === '--verif') {
    const attendu = fs.readFileSync(SORTIE, 'utf8').split('\n').filter(l => /^[0-9a-f]{64}  /.test(l));
    let ko = 0;
    for (const l of attendu) { const f = l.slice(66); const ok = fs.existsSync(f) && sha(f) === l.slice(0, 64); if (!ok) ko++; console.log((ok ? 'OK   ' : 'NON  ') + f); }
    console.log(ko ? ko + ' écart(s) : ARRÊT' : attendu.length + ' fichiers conformes à EMPREINTES.txt');
    process.exitCode = ko ? 1 : 0;
  } else { fs.writeFileSync(SORTIE, texte()); console.log('écrit ' + SORTIE); }
}
