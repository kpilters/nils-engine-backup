// NILS — HYB-S1, revue d'architecture §3 (D-304) : ÉCHO du relevé dans les requêtes au modèle. Hors ligne, cas synthétiques ; aucun modèle, base, compétence ni réseau.
// Déclaration éprouvée ici : la requête de REPRISE renvoie au modèle sa sortie précédente (arguments de l'outil, relevé compris), à ce seul emplacement ;
// la requête de COMPLÉMENT ne porte aucun écho, la première requête non plus.
// Usage : node tests_echo.js   (écrit PREUVES_TESTS_ECHO.txt, sans date)
'use strict';
const fs = require('fs'), path = require('path');
const S1 = path.join(__dirname, '..'), E2 = path.join(S1, '..');
const H = require('./harnais_multitours.js');
const DRB = require(path.join(E2, 'V04_2R', 'src', 'drapeaux.js'));
const CAND = JSON.parse(fs.readFileSync(path.join(S1, 'candidat', 'workflow_conducteur_v0_4_2r_cand.json')));
const exige = (c, m) => { if (!c) throw new Error(m || 'condition fausse'); return true; };

const TEMOIN_R = { redaction_v04: true, comprehension_v04: true, releve_v04: true };
const TOUS_R = Object.assign(Object.fromEntries(DRB.DRAPEAUX.filter(k => k !== 'aiguillage_seul').map(k => [k, true])), { releve_v04: true });
const A = H.argumentsRepondre;
const SIMPLE = 'Je rate beaucoup de putts courts depuis deux semaines et je ne comprends pas.';
const COMPLEMENT = { besoin_complementaire: { capacite: 'eos.consulter', parametres: { symptome: 'PUT-03', intention: 'comprendre' }, justification: { type: 'message', extrait: 'putts courts' } } };
const REFUSEE = { reponse: 'Je te rappellerai la semaine prochaine pour tes putts.' };
const competences = (entree, phase) => ({ resultats: (entree.appels || (entree.appel ? [entree.appel] : [])).map(a => ({ capacite: a.capacite, competence: a.competence, duree_ms: 1, complement: phase === 'complement', cc2: { statut: 'vide', manques: [] } })) });
// une sentinelle distincte par réponse de modèle, dans chaque champ texte du relevé ; forme conforme et forme refusée
const conforme = s => ({ etabli: [s + 'etabli'], ensemble: s + 'ensemble', piste: { etat: 'premiere', texte: s + 'piste', statut: 'hypothese' }, manque: { information: s + 'information', changerait: s + 'changerait' }, eos: { utile: 'oui', attente: 'comprendre', motif: s + 'motif' }, suite: 'demander' });
const FORMES = { conforme, texte_libre: s => s + 'libre' };
const S = i => 'SENT' + 'ABC'[i] + '_';
// scénario : réponses du modèle dans l'ordre ; etapes attendues des requêtes ; pour une reprise, rang de la réponse renvoyée (la précédente)
const SCENARIOS = {
  premier: { reponses: [{}], etapes: ['redaction'], echo: [null] },
  complement: { reponses: [COMPLEMENT, {}], etapes: ['redaction', 'redaction'], echo: [null, null] },
  reprise: { reponses: [REFUSEE, {}], etapes: ['redaction', 'reprise'], echo: [null, 0] },
  complement_et_reprise: { reponses: [COMPLEMENT, REFUSEE, {}], etapes: ['redaction', 'redaction', 'reprise'], echo: [null, null, 1] }
};
function emplacements(v, p, out) {
  if (typeof v === 'string') { if (/SENT[ABC]_/.test(v)) out.push(p); } else if (v && typeof v === 'object') for (const k of Object.keys(v)) { if (/SENT[ABC]_/.test(k)) out.push(p + '.<clé>'); emplacements(v[k], p + '.' + k, out); }
  return out;
}

const res = [];
const t = (nom, f) => { try { res.push({ nom, ok: true, detail: f() }); } catch (e) { res.push({ nom, ok: false, detail: String(e && e.message || e).slice(0, 400) }); } };

for (const [nom, sc] of Object.entries(SCENARIOS)) t('écho, scénario « ' + nom + ' » : sentinelle au seul emplacement de l\'écho de reprise ; premier appel et complément sans écho', () => {
  let n = 0;
  for (const d of [TEMOIN_R, TOUS_R]) for (const [nf, forme] of Object.entries(FORMES)) {
    const modele = sc.reponses.map((o, i) => A(Object.assign({ releve: forme(S(i)) }, o)));
    const r = H.jouer(CAND, H.appelBanc('banc-s1-echo', d), [{ message: SIMPLE, modele, competences }]).journal[0];
    exige(r.requetes.map(q => q.etape).join() === sc.etapes.join(), nf + ' : étapes ' + r.requetes.map(q => q.etape));
    r.requetes.forEach((q, j) => {
      const o = JSON.parse(q.corps), ou = emplacements(o, '', []), source = sc.echo[j];
      if (source === null) { exige(!ou.length && !o.input.some(z => z.type === 'function_call'), nf + ' : requête ' + j + ' porte un écho ou la sentinelle : ' + ou); }
      else {
        const rangs = o.input.map((z, k) => (z.type === 'function_call' ? k : -1)).filter(k => k >= 0);
        exige(rangs.length === 1 && ou.join() === '.input.' + rangs[0] + '.arguments', nf + ' : emplacements ' + ou);
        const args = o.input[rangs[0]].arguments;
        exige(args.includes(S(source)) && sc.reponses.every((_, i) => i === source || !args.includes(S(i))), nf + ' : l\'écho n\'est pas celui de la sortie précédente');
        exige(JSON.stringify(JSON.parse(args).releve) === JSON.stringify(forme(S(source))), nf + ' : relevé renvoyé différent de celui reçu');
      }
      n++;
    });
  }
  return n + ' requêtes examinées';
});

const ok = res.filter(r => r.ok).length;
const lignes = ['NILS HYB-S1 — tests hors ligne de l\'écho du relevé (DEVOS) — ' + ok + '/' + res.length + ' OK', ''].concat(res.map(r => (r.ok ? '[OK] ' : '[KO] ') + r.nom + '  — ' + r.detail));
fs.writeFileSync(path.join(__dirname, 'PREUVES_TESTS_ECHO.txt'), lignes.join('\n') + '\n');
console.log(lignes.join('\n'));
process.exit(ok === res.length ? 0 : 1);
