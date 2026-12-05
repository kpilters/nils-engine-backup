// NILS — V2-RECOPIE : contrôle complémentaire de l'admission E15 (GR-Q1-DEV). Hors ligne, LECTURE SEULE : aucune écriture, aucun réseau.
// Usage : node controle_admission_e15.js [liste_admise [proposition]]   (défaut : fichiers du dépôt) — sortie 0 si tout est conforme, 1 sinon.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), DEPOT = path.join(R, '..', '..', '..');
const CANDIDAT = path.join(R, 'candidat', 'workflow_conducteur_v0_4_2r_rc_cand.json');
const ADMIS = process.argv[2] !== undefined ? process.argv[2] : path.join(DEPOT, 'preparation', 'K2', 'n8n_acces', 'CODES_ADMIS_E15.txt');
const PROPOSITION = process.argv[3] !== undefined ? process.argv[3] : path.join(R, 'CODES_E15_PROPOSES.txt');

const SHA_CANDIDAT = 'cbc6e6b737a7d9fbc09974b78f4ca63b46efcd897b11cb4252a11e67edfcfab5';
const ETIQUETTE_BASE = 'v0.4.2-r:0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0';
const ETIQUETTE_RC = 'v0.4.2-r-rc:' + SHA_CANDIDAT;
const NOEUD = 'v0.4 Validation et restitution';

const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const exige = (c, m) => { if (!c) throw new Error(m); };

// lignes hors « # » et vides : trois champs séparés par deux espaces ; LF ou CRLF
function lire(fichier) {
  const lignes = [];
  fs.readFileSync(fichier, 'utf8').split(/\r?\n/).forEach((z, i) => {
    if (z === '' || z.startsWith('#')) return;
    const c = z.split('  ');
    exige(c.length === 3 && c.every(x => x !== '' && x === x.trim()), 'ligne ' + (i + 1) + ' mal formée : ' + fichier);
    lignes.push({ empreinte: c[0], nom: c[1], etiquette: c[2], texte: z });
  });
  return lignes;
}

let echecs = 0;
function controle(id, f) {
  try { const detail = f(); console.log('[OK] ' + id + (detail ? '  — ' + detail : '')); }
  catch (e) { echecs++; console.log('[KO] ' + id + '  — ' + String(e && e.message || e)); }
}
// un fichier absent ou mal formé fait échouer chaque contrôle qui en dépend
const differe = f => { let r; return () => { if (r === undefined) r = f(); return r; }; };
const candidat = differe(() => fs.readFileSync(CANDIDAT));
const admis = differe(() => lire(ADMIS));
const proposition = differe(() => lire(PROPOSITION));
const repartition = () => {
  const p = proposition(), sixieme = p.filter(l => l.nom === NOEUD), autres = p.filter(l => l.nom !== NOEUD);
  exige(p.length === 6 && sixieme.length === 1 && autres.length === 5, 'proposition : ' + p.length + ' lignes, dont ' + sixieme.length + ' « ' + NOEUD + ' »');
  return { sixieme: sixieme[0], autres };
};
const memeNoeud = (a, b) => a.empreinte === b.empreinte && a.nom === b.nom;

controle('A-1 empreinte du candidat', () => { const s = sha(candidat()); exige(s === SHA_CANDIDAT, 'empreinte lue : ' + s); return s; });

controle('A-2 proposition : six lignes égales, dans l\'ordre, aux nœuds à require( du candidat', () => {
  const brut = candidat(), etiquette = 'v0.4.2-r-rc:' + sha(brut);
  const attendues = JSON.parse(brut.toString('utf8')).nodes.filter(n => /\brequire\s*\(/i.test(JSON.stringify(n.parameters))).map(n => {
    exige(typeof n.parameters.jsCode === 'string', 'require( hors d\'un jsCode : ' + n.name);
    return sha(Buffer.from(n.parameters.jsCode, 'utf8')) + '  ' + n.name + '  ' + etiquette;
  });
  const lues = proposition().map(l => l.texte);
  exige(attendues.length === 6 && lues.length === 6, 'attendues : ' + attendues.length + ', lues : ' + lues.length);
  const ecarts = attendues.map((a, i) => a === lues[i] ? null : i + 1).filter(i => i !== null);
  exige(ecarts.length === 0, 'écart aux rangs ' + ecarts.join(', '));
  return lues.length + ' lignes';
});

controle('A-3 cinq autres lignes admises sous v0.4.2-r:0da0d185…', () => {
  const { autres } = repartition(), a = admis();
  const manquantes = autres.filter(p => !a.some(l => memeNoeud(l, p) && l.etiquette === ETIQUETTE_BASE));
  exige(manquantes.length === 0, 'non admises : ' + manquantes.map(l => l.nom).join(' | '));
  return autres.length + ' lignes';
});

controle('A-4 sixième ligne admise exactement une fois, sous v0.4.2-r-rc:cbc6e6b7…', () => {
  const { sixieme } = repartition(), trouvees = admis().filter(l => memeNoeud(l, sixieme));
  exige(trouvees.length === 1, 'occurrences (empreinte et nom) : ' + trouvees.length);
  exige(trouvees[0].etiquette === ETIQUETTE_RC, 'étiquette lue : ' + trouvees[0].etiquette);
  return '1 occurrence';
});

controle('A-5 aucune autre ligne admise sous v0.4.2-r-rc:cbc6e6b7…', () => {
  const { sixieme } = repartition(), etrangeres = admis().filter(l => l.etiquette === ETIQUETTE_RC && !memeNoeud(l, sixieme));
  exige(etrangeres.length === 0, 'lignes étrangères : ' + etrangeres.map(l => l.nom).join(' | '));
});

console.log('liste admise : ' + ADMIS);
console.log('proposition  : ' + PROPOSITION);
console.log(echecs ? 'NON CONFORME — ' + echecs + ' contrôle(s) en échec sur 5' : 'CONFORME — 5/5');
process.exitCode = echecs ? 1 : 0;
