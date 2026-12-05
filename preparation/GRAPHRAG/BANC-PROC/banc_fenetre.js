'use strict';
// GR-FAB : fabrique le fichier de fenetre du banc pour l'appelant 4U4zWJNCNq1GNvk3 (SEC-GR-S4 par. 10.2-3 et 6).
// ETAT : A RELIRE PAR SECURITY avant la fenetre. Eprouve sur fichiers inventes seulement.
// Lit lu_10.1-7.json (sortie `lire` du jour), ecrit le fichier NEUF fenetre_appelant.json. Aucun reseau, aucun sous-processus.
// Ne remplace que quatre lignes du noeud "Parametres". N'affiche que "OK <echeance>" ou "REFUS : <motif fixe>" : aucune valeur lue.
// Aucun message d'erreur de Node n'est affiche : une erreur d'analyse JSON pourrait recopier le contenu du fichier.
// Usage : node banc_fenetre.js   (sans argument). L'echeance court des l'ecriture.
const fs = require('fs');
const path = require('path');

const DOSSIER = 'C:\\NILS\\apports\\BANC-FEN\\E02';
const ENTREE = 'lu_10.1-7.json';
const SORTIE = 'fenetre_appelant.json';
const APPELANT = '4U4zWJNCNq1GNvk3';
const EMPLACEMENT = '7DOJzipKe6FNqAPJ';
const CIBLE_REPOS = 'tldnCqO3wxXzB1Nx';
const CAMPAGNE = 'CAMP-GRA-BANC-E01';
const ENVELOPPE = 'ENV-QUALYS';
const NOEUD_P = 'Paramètres (à renseigner par Kris)';
const MINUTES = 30;
const PAIRE = "'[A-Z0-9-]+' *: *'ENV-[A-Z]+'";
const TABLE = new RegExp('^\\{ *(?:' + PAIRE + '(?: *, *' + PAIRE + ')*)? *\\}$');

class Refus extends Error {}
const exiger = (condition, motif) => { if (!condition) throw new Refus(motif); };

// Date ISO 8601 a l'heure locale, avec decalage explicite, a la seconde (arrondi vers le bas).
function iso(d) {
  const dec = -d.getTimezoneOffset();
  const deux = n => String(n).padStart(2, '0');
  return new Date(d.getTime() + dec * 60000).toISOString().slice(0, 19) + (dec < 0 ? '-' : '+') + deux(Math.floor(Math.abs(dec) / 60)) + ':' + deux(Math.abs(dec) % 60);
}

function nouveauCode(code, echeance) {
  const morceaux = code.split(/(\r?\n)/); // les fins de ligne sont conservees telles quelles
  const ligne = cle => {
    const trouvees = [];
    morceaux.forEach((l, i) => {
      const m = /^(\s*)([a-z_]+): (.*?)(,?)(\s*)$/.exec(l);
      if (m && m[2] === cle) trouvees.push({ i, retrait: m[1], v: m[3], virgule: m[4], fin: m[5] });
    });
    exiger(trouvees.length === 1, 'ligne de parametre absente ou en double');
    return trouvees[0];
  };
  const conducteur = ligne('conducteur_id');
  const ouvertes = ligne('campagnes_ouvertes');
  const jusqu = ligne('ouvert_jusqu_au');
  const table = ligne('campagne_enveloppe');
  exiger(conducteur.v === "'" + CIBLE_REPOS + "'" && ouvertes.v === '[]' && jusqu.v === 'null', 'appelant pas au repos');
  exiger(TABLE.test(table.v), 'table des campagnes illisible');
  const noms = [...table.v.matchAll(/'([A-Z0-9-]+)' *:/g)].map(m => m[1]);
  exiger(new Set(noms).size === noms.length, 'table des campagnes illisible');
  exiger(!noms.includes(CAMPAGNE), 'campagne du banc deja dans la table');
  const entree = "'" + CAMPAGNE + "': '" + ENVELOPPE + "'";
  const interieur = table.v.slice(1, -1).trim();
  const poser = (l, cle, v) => { morceaux[l.i] = l.retrait + cle + ': ' + v + l.virgule + l.fin; };
  poser(conducteur, 'conducteur_id', "'" + EMPLACEMENT + "'");
  poser(ouvertes, 'campagnes_ouvertes', "['" + CAMPAGNE + "']");
  poser(jusqu, 'ouvert_jusqu_au', "'" + echeance + "'");
  poser(table, 'campagne_enveloppe', '{ ' + (interieur ? interieur + ', ' : '') + entree + ' }');
  return morceaux.join('');
}

// Rend l'echeance posee. Leve Refus (motif fixe) ou toute autre erreur, dont le detail n'est jamais affiche.
function fabriquer(dossier, maintenant) {
  const entree = path.join(dossier, ENTREE);
  const sortie = path.join(dossier, SORTIE);
  exiger(!fs.existsSync(sortie), 'fichier de fenetre deja present');
  exiger(fs.existsSync(entree), 'sortie lire absente');
  exiger(fs.statSync(entree).mtime.toDateString() === maintenant.toDateString(), 'sortie lire pas du jour');
  const texte = fs.readFileSync(entree, 'utf8').replace(/^\uFEFF/, '').trim();
  exiger(texte.startsWith('{') && texte.endsWith('}'), 'texte hors JSON (avertissement ?)');
  const wf = JSON.parse(texte);
  exiger(wf.id === APPELANT, 'autre workflow');
  exiger(wf.active === false, 'appelant actif');
  exiger(!JSON.stringify([wf.nodes, wf.connections, wf.settings]).includes('[expurg'), 'valeur expurgee');
  const webhooks = wf.nodes.filter(x => x.type === 'n8n-nodes-base.webhook');
  exiger(webhooks.length === 1 && typeof webhooks[0].parameters.path === 'string' && webhooks[0].parameters.path.length > 0, 'webhook inattendu');
  const noeuds = wf.nodes.filter(x => x.name === NOEUD_P);
  exiger(noeuds.length === 1 && typeof noeuds[0].parameters.jsCode === 'string', 'noeud Parametres inattendu');
  const echeance = iso(new Date(maintenant.getTime() + MINUTES * 60000));
  noeuds[0].parameters.jsCode = nouveauCode(noeuds[0].parameters.jsCode, echeance);
  fs.writeFileSync(sortie, JSON.stringify(wf, null, 2), { encoding: 'utf8', flag: 'wx' });
  return echeance;
}

function principal(args, dossier) {
  try {
    exiger(args.length === 0, 'aucun argument admis');
    console.log('OK ' + fabriquer(dossier, new Date()));
    return 0;
  } catch (x) {
    console.log('REFUS : ' + (x instanceof Refus ? x.message : 'lecture, analyse ou ecriture impossible'));
    return 1;
  }
}

if (require.main === module) process.exitCode = principal(process.argv.slice(2), DOSSIER);
else module.exports = { fabriquer, principal, DOSSIER };
