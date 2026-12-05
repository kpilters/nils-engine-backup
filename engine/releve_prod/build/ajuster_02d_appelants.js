// REL-AN (D-489) : part des fichiers 02d bruts du générateur et ajoute les accès nommés des appelants de la partie 1
// (EOS_APPELANTS.csv) qui ne tiennent pas leur droit de la propriété ni d'un rôle superviseur : lab_dev, lab_eval_rw.
// Hors ligne. N'écrit que deux fichiers neufs sous engine\releve_prod\ (échec s'ils existent).
//   node ajuster_02d_appelants.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const g = require('../../mise_en_service/build/generer_02d.js');

const CSV_APPELANTS = 'C:\\NILS\\depot_cartes\\releve\\EOS_APPELANTS.csv';
const RACINE = path.resolve(__dirname, '..');
const AJOUTS = ['lab_dev', 'lab_eval_rw'];
const sha256 = t => crypto.createHash('sha256').update(t).digest('hex');
const arret = m => { throw new Error('ARRÊT : ' + m); };

const csv = fs.readFileSync(CSV_APPELANTS, 'utf8');
const appelants = g.lireCsv(csv);
if (appelants[0].join(',') !== 'rolname,requetes,appels') arret('en-tête des appelants');
const roles = appelants.slice(1).map(l => l[0]).sort();
// Tout rôle inattendu arrête : il doit être jugé à la main.
if (roles.join() !== [...AJOUTS, 'postgres', 'supabase_admin'].sort().join()) arret('liste des appelants inattendue : ' + roles.join());

function remplacer(texte, ancre, nouveau, fois, ou) {
  const n = texte.split(ancre).length - 1;
  if (n !== fois) arret('ancre ' + ou + ' : ' + n + ' au lieu de ' + fois);
  return texte.split(ancre).join(nouveau);
}
const NOTE = `-- AJUSTÉ (REL-AN, D-489) par engine\\releve_prod\\build\\ajuster_02d_appelants.js : accès nommés supplémentaires à
-- ${AJOUTS.join(', ')} (EOS_APPELANTS.csv, SHA-256 ${sha256(csv)}).
-- Ils tenaient leur droit d'exécuter de PUBLIC. Que ces deux rôles appellent CES fonctions n'est PAS établi par le relevé.
`;

const brut = g.FICHIERS.map(f => fs.readFileSync(path.join(RACINE, 'genere_brut', f), 'utf8'));
const N = brut[0].match(/-- Fonctions : (\d+) traitées/);
if (!N) arret('nombre de fonctions introuvable');
const n = Number(N[1]);

let aller = remplacer(brut[0], '-- JAMAIS ESSAYÉ SUR UNE BASE.', NOTE + '-- JAMAIS ESSAYÉ SUR UNE BASE.', 1, 'en-tête aller');
aller = remplacer(aller, ' to anon, authenticated, service_role;', ' to anon, authenticated, service_role, ' + AJOUTS.join(', ') + ';', n, 'accès nommés');
const DERNIER = `       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE') then n := n + 1; end if;`;
aller = remplacer(aller, DERNIER, `       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE')
${AJOUTS.map((r, i) => `       or not has_function_privilege('${r}', to_regprocedure(s), 'EXECUTE')${i === AJOUTS.length - 1 ? ' then n := n + 1; end if;' : ''}`).join('\n')}`, 1, 'contrôle');

let retour = remplacer(brut[1], '-- JAMAIS ESSAYÉ SUR UNE BASE.', NOTE + '-- JAMAIS ESSAYÉ SUR UNE BASE.', 1, 'en-tête retour');
retour = remplacer(retour, ' from anon, authenticated, service_role;   -- non nommé avant 02d', ' from anon, authenticated, service_role, ' + AJOUTS.join(', ') + ';   -- non nommé avant 02d', n, 'retraits du retour');

[aller, retour].forEach((t, i) => {
  const f = path.join(RACINE, g.FICHIERS[i]);
  fs.writeFileSync(f, t, { flag: 'wx' });
  console.log('écrit ' + f + '\n  sha256 ' + sha256(t));
});
