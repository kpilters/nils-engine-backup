// Produit le diff EXACT de la consigne de rédaction du candidat v0.4.2-r (bloc de règles de forme, schéma « forme » et « provenance ») — aucun appel, aucune écriture hors de la sortie demandée.
// Usage : node generer_diff_bloc.js <export_gele.json> <sortie.md>
'use strict';
const fs = require('fs'), crypto = require('crypto');
const RD = require('../src/redaction_v04.js');
const gele = JSON.parse(fs.readFileSync(process.argv[2]));
const G = Object.fromEntries(gele.nodes.map(n => [n.name, n]));
const RQ = G['Requête OpenAI (rédaction) (base)'].parameters.jsCode;
const ext = (code, nom) => { const i = code.indexOf('function ' + nom + '('); let k = code.indexOf('{', i), n = 0; for (let j = k; j < code.length; j++) { if (code[j] === '{') n++; else if (code[j] === '}') { n--; if (!n) return code.slice(i, j + 1); } } throw new Error('fonction non fermée ' + nom); };
const strictNode = new Function(ext(RQ, 'isObj') + '\n' + ext(RQ, 'strictNode') + '\nreturn strictNode;')();
const sha = s => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const octets = s => Buffer.byteLength(s, 'utf8');
const tok = n => Math.ceil(n / 3.5);
const sF = JSON.stringify(strictNode(RD.SCHEMA_FORME, true)), sP = JSON.stringify(strictNode(RD.SCHEMA_PROVENANCE, true));
const md = `# Diff exact de la consigne de rédaction — candidat v0.4.2-r (lots R et P)

**Statut : SOUMIS À VALIDATION (K3-2 et K3-3 accordés par Kris, D-103 ; ce document est le diff exact à contrôler).** Aucune exécution payante ne doit l'utiliser avant le rejeu de QUALYS.
Généré par \`build/generer_diff_bloc.js\` à partir de \`src/redaction_v04.js\` et de la fonction \`strictNode\` du nœud gelé « Requête OpenAI (rédaction) (base) ». Le texte du bloc est transcrit à l'identique du CONTRAT ENG-09 v1 §3.2 et §4 (\`src/blocs_v04.js\`, généré par \`build/generer_blocs.js\`).

## 1. Ce qui ne change pas

- D0-v1 (\`${RD.D0_SHA256.slice(0, 8)}…\`), la couche CORE (\`${RD.COUCHE_SHA256.slice(0, 8)}…\`) et le bloc mémoire v2 (\`1f566430…\`) : **inchangés** ; leurs nœuds gelés les vérifient par empreinte.
- Le champ \`system\` de la requête du conducteur, le message utilisateur, le modèle, l'effort (\`medium\`), le plafond de sortie (4 000) et \`store: false\` : inchangés (la garde budgétaire gelée refuse tout autre réglage).
- Drapeaux éteints : la requête est celle de v0.4.2, octet pour octet.

## 2. Ajout n° 1 — dernière partie des instructions (voie R-I, K3-1)

Nœuds v0.4 « Requête OpenAI (rédaction) » et « Requête OpenAI (reprise) », placés après les nœuds gelés renommés « (mémoire) » et avant la garde budgétaire :
\`instructions = D0 + "\\n" + COUCHE [+ "\\n" + BLOC mémoire v2] + "\\n" + BLOC_TOUR\`.

| Combinaison de drapeaux | Texte ajouté | Octets | SHA-256 | Jetons estimés (÷ 3,5) |
|---|---|---|---|---|
| \`redaction_v04\` seul | \`BLOC_TOUR\` (7 règles) | ${octets(RD.BLOC_TOUR)} | \`${RD.BLOC_TOUR_SHA256}\` | ${tok(octets('\n' + RD.BLOC_TOUR))} |
| \`redaction_v04\` + \`savoir_modele_v04\` | \`BLOC_TOUR\` + "\\n" + paragraphe « Savoir général (transitoire) » | ${octets(RD.BLOC_TOUR_SAVOIR)} | \`${RD.BLOC_TOUR_SAVOIR_SHA256}\` | ${tok(octets('\n' + RD.BLOC_TOUR_SAVOIR))} |

Le bloc est **constant** par combinaison de drapeaux (même suffixe quel que soit le tour) : le préfixe des instructions reste stable pour le cache. L'intention n'est pas injectée.

### 2.1 Texte ajouté, \`redaction_v04\` seul

\`\`\`diff
 …(D0 + COUCHE + bloc mémoire v2 s'il est présent)…
+${RD.BLOC_TOUR.split('\n').join('\n+')}
\`\`\`

### 2.2 Texte ajouté en plus, \`savoir_modele_v04\`

\`\`\`diff
+${RD.BLOC_TOUR_SAVOIR.slice(RD.BLOC_TOUR.length + 1).split('\n').join('\n+')}
\`\`\`

## 3. Ajout n° 2 — schéma de l'outil « repondre »

Propriétés **facultatives** (\`required\` inchangé ; la conversion stricte gelée les rend nullables) :
- \`forme\` (\`redaction_v04\`) : \`${JSON.stringify(RD.SCHEMA_FORME)}\` ; converti : \`${sF}\` (${sF.length} caractères).
- \`provenance\` (\`savoir_modele_v04\`) : \`${JSON.stringify(RD.SCHEMA_PROVENANCE)}\` ; converti : \`${sP}\` (${sP.length} caractères).

## 4. Contradictions résiduelles avec D0-v1 et la couche CORE (à ne pas masquer)

Le bloc dit qu'il « précise la forme et la longueur laissées libres plus haut, et prime sur elles ». D0-v1 contient encore « Tu choisis librement la forme et la longueur : réponse directe, conseil conditionnel ou question de clarification » et « Tu peux donner un conseil valable dans les deux cas, ou poser une seule question courte… » ; la couche CORE contient « elle ne contraint ni la forme, ni la longueur, ni la profondeur ». Ces passages ne sont **pas** modifiés (I-3) : leur remplacement est D0-v2 (CONTRAT §3.5, K3-2 : due même si le bloc suffit ; critères de déclenchement §3.5).
`;
fs.writeFileSync(process.argv[3], md);
console.log(JSON.stringify({ sha256_md: sha(md), octets: octets(md), bloc_octets: octets(RD.BLOC_TOUR), bloc_savoir_octets: octets(RD.BLOC_TOUR_SAVOIR) }));
