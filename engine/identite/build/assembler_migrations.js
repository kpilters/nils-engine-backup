// AV-IDENTITE D1 (§2.4) — produit les migrations 1.2 en fichiers NEUFS à partir des fichiers de CORE, lus et jamais modifiés.
// Chaque changement est posé sur une ancre exigée une seule fois ; tout le reste est repris à l'octet (fins de ligne comprises). Aucun SQL exécuté.
// Usage : node assembler_migrations.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const CORE = 'C:\\NILS\\depot_cartes\\core\\consultation\\corrections\\migrations\\';
const SORTIE = path.join(__dirname, '..', 'migrations');
const ENTETE = titre => [
  '-- AV-IDENTITE (D-483, D-485 ; DEVOS) : version 1.2, fichier neuf. NON APPLIQUÉE, NON QUALIFIÉE, jamais essayée sur PostgreSQL.',
  '-- ' + titre,
];

// changement : { ancre, apres } insère « apres » à la suite de l'ancre ; { ancre, par } remplace l'ancre.
const FICHIERS = Object.freeze([
  {
    source: '20261204_01_fanzone_nils_consultation_NON_APPLIQUEE.sql',
    sortie: '20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql',
    changements: [
      { ancre: '-- Retour arrière : 20261204_01b_fanzone_nils_consultation_RETOUR.sql\n',
        apres: ENTETE('Copie de la version 1.1 de CORE ; seul ajout : l\'entrée « identite » du catalogue (mode L). Remplace la version 1.1 ; retour 01b inchangé.').join('\n') + '\n' },
      { ancre: '  when \'lecture_contexte\'   then return public.proto_lecture_contexte(p_compte);\n',
        apres: '  when \'identite\'           then return jsonb_build_object(\'joueur_id\', p_joueur, \'est_moi\', p_joueur is not null);\n' },
      { ancre: '\'dossier_epreuve\',\'lecture_contexte\') then \'L\'', par: '\'dossier_epreuve\',\'lecture_contexte\',\'identite\') then \'L\'' },
    ],
  },
  {
    source: '20261204_03_eos_engine_orchestration_tours_NON_APPLIQUEE.sql',
    sortie: '20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql',
    changements: [
      { ancre: '-- Retour : 20261204_03b_eos_engine_orchestration_tours_RETOUR.sql   (destructif pour les tours et l\'état)\n',
        apres: ENTETE('Copie du fichier 03 de CORE ; seul ajout : la table engine.tarifs_modeles (précontrôle, droits). Remplace 03 ; retour : 03b v1.2.').join('\n') + '\n' },
      { ancre: 'or to_regclass(\'engine.parametres\') is not null', apres: ' or to_regclass(\'engine.tarifs_modeles\') is not null' },
      { ancre: 'insert into engine.parametres (cle, valeur) values (\'purge_jours\', \'30\');\n',
        apres: [
          '',
          '-- Tarifs des modèles lus par l\'entrée (AV-IDENTITE §2.3) : écrits par Kris seul (postgres), lus par ENGINE.',
          'create table engine.tarifs_modeles (',
          '  motif          text not null,',
          '  entree         numeric not null check (entree > 0),',
          '  sortie         numeric not null check (sortie > 0),',
          '  cache_lecture  numeric not null check (cache_lecture >= 0),',
          '  cache_ecriture numeric not null check (cache_ecriture > 0),',
          '  depuis         timestamptz not null default now(),',
          '  primary key (motif, depuis)',
          ');',
          '',
        ].join('\n') },
      { ancre: 'array[\'orch_etat\',\'orch_tours\',\'parametres\']', par: 'array[\'orch_etat\',\'orch_tours\',\'parametres\',\'tarifs_modeles\']' },
      { ancre: '-- la durée de purge se règle par Kris (postgres), pas par ENGINE\n', apres: 'grant select on engine.tarifs_modeles to nils_engine;        -- lecture seule : les tarifs sont saisis par Kris\n' },
    ],
  },
  {
    source: '20261204_03b_eos_engine_orchestration_tours_RETOUR.sql',
    sortie: '20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql',
    changements: [
      { ancre: '-- DESTRUCTIF pour les tours et l\'état d\'orchestration d\'ENGINE. Ne touche ni aux tables de 02, ni à nils_engine.\n',
        apres: ENTETE('Retour de 03 version 1.2 : retire en plus engine.tarifs_modeles (tarifs saisis effacés).').join('\n') + '\n' },
      { ancre: 'drop table if exists engine.orch_tours;\n', apres: 'drop table if exists engine.tarifs_modeles;\n' },
    ],
  },
]);

function transformer(texte, changements, nom) {
  const eol = texte.includes('\r\n') ? '\r\n' : '\n';
  const e = s => s.split('\n').join(eol);
  let t = texte;
  for (const c of changements) {
    const ancre = e(c.ancre);
    if (t.split(ancre).length !== 2) throw new Error('ancre absente ou répétée : ' + nom + ' : ' + c.ancre.slice(0, 60));
    t = t.replace(ancre, () => (c.par !== undefined ? e(c.par) : ancre + e(c.apres)));
  }
  return t;
}
const assembler = () => FICHIERS.map(f => ({ ...f, texte: transformer(fs.readFileSync(CORE + f.source, 'utf8'), f.changements, f.source), chemin: path.join(SORTIE, f.sortie) }));

module.exports = { CORE, SORTIE, FICHIERS, transformer, assembler };

if (require.main === module) {
  fs.mkdirSync(SORTIE, { recursive: true });
  for (const f of assembler()) { fs.writeFileSync(f.chemin, f.texte); console.log('écrit ' + f.chemin); }
}
