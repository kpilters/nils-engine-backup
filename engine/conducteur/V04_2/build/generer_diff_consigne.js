// Produit le diff EXACT de la consigne de rédaction (drapeau propositions_memoire) — aucun appel.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SP = require('../src/schema_propositions.js');
const gele = JSON.parse(fs.readFileSync(process.argv[2]));
const G = Object.fromEntries(gele.nodes.map(n => [n.name, n]));
const RQ = G['Requête OpenAI (rédaction) (base)'].parameters.jsCode;
const ext = (code, nom) => { const i = code.indexOf('function ' + nom + '('); let k = code.indexOf('{', i), n = 0; for (let j = k; ; j++) { if (code[j] === '{') n++; else if (code[j] === '}' && !--n) return code.slice(i, j + 1); } };
const strictNode = new Function(ext(RQ, 'isObj') + ext(RQ, 'strictNode') + 'return strictNode;')();
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const schemaAnthropic = JSON.stringify(SP.SCHEMA, null, 2);
const schemaOpenAI = JSON.stringify(strictNode(SP.SCHEMA, true), null, 2);
const compactA = JSON.stringify(SP.SCHEMA), compactO = JSON.stringify(strictNode(SP.SCHEMA, true));
const tok = n => Math.ceil(n / 3.5);
const out = { section_sha256: sha(SP.SECTION), section_caracteres: SP.SECTION.length, schema_anthropic_sha256: sha(compactA), schema_openai_sha256: sha(compactO), schema_openai_caracteres: compactO.length,
  jetons_entree_estimes_par_appel: tok(SP.SECTION.length + 2) + tok(compactO.length), cout_entree_estime_usd_par_appel_sans_cache: +( (tok(SP.SECTION.length + 2) + tok(compactO.length)) * 2.0 / 1e6).toFixed(6) };
const md = `# Diff exact de la consigne de rédaction — drapeau \`propositions_memoire\` (v0.4.0-cand)

**Statut : SOUMIS À VALIDATION. Aucune exécution payante ne doit l'utiliser avant validation explicite (GO 11:34, point D).**
Généré par \`build/generer_diff_consigne.js\` à partir de \`src/schema_propositions.js\` et de la fonction \`strictNode\` du nœud gelé « Requête OpenAI (rédaction) (base) ».

## 1. Ce qui ne change pas

- D0 (\`fd850d0d…\`), la couche CORE (\`25cc3092…\`) et le bloc mémoire v2 (\`1f566430…\`) : **inchangés**. Les nœuds gelés qui les vérifient par empreinte sont inchangés.
- Le champ \`system\` de la requête : inchangé (test V-1 « système intact »).
- Aucune propriété requise n'est ajoutée : un modèle qui laisse le champ vide (\`null\` en strict) produit une réponse valide.
- Drapeau éteint : la requête est celle du conducteur gelé, octet pour octet (tests V-0).

## 2. Ajout n° 1 — message utilisateur

Point d'insertion : juste avant la phrase finale « ${SP.FIN} », après le bloc carnet quand il existe (même mécanisme que « Préparer la rédaction (carnet) »).
Si le message ne se termine pas par cette phrase, la section est ajoutée à la fin, après une ligne vide.

\`\`\`diff
 …(contenu existant, y compris la section carnet si présente)…
+${SP.SECTION.split('\n').join('\n+')}
+
 ${SP.FIN}
\`\`\`

- ${SP.SECTION.length} caractères ; SHA-256 \`${out.section_sha256}\`.

## 3. Ajout n° 2 — schéma de l'outil « repondre »

Propriété **facultative** \`propositions_memoire\` ajoutée à \`input_schema.properties\` (\`required\` inchangé).

### 3.1 Forme conducteur (Anthropic)

\`\`\`json
${schemaAnthropic}
\`\`\`

SHA-256 (compact) \`${out.schema_anthropic_sha256}\`.

### 3.2 Forme réellement envoyée à OpenAI (conversion stricte GELÉE)

\`\`\`json
${schemaOpenAI}
\`\`\`

SHA-256 (compact) \`${out.schema_openai_sha256}\` ; ${compactO.length} caractères.

## 4. Coût indicatif (non mesuré)

- Entrée supplémentaire estimée : **≈ ${out.jetons_entree_estimes_par_appel} jetons par appel de rédaction** (estimation caractères / 3,5 — à confirmer par mesure P2-a).
- Au tarif d'entrée gpt-6.2-sol (2,00 USD/M), sans cache : ≈ ${out.cout_entree_estime_usd_par_appel_sans_cache} USD par appel.
- Le schéma des outils fait partie du préfixe : le **premier** appel après allumage peut perdre le cache de préfixe ; les suivants le retrouvent. Effet à mesurer, pas à supposer.
- Jetons de sortie : dépendent du taux de propositions émises ; la consigne demande de laisser le champ vide le plus souvent.

## 5. Points à valider

1. Le texte de la section (§2), notamment la phrase interdisant d'annoncer un enregistrement (R-VR).
2. La liste des normaliseurs exposée au modèle : \`${require('../src/normaliseurs.js').LISTE_NORMALISEURS.join('`, `')}\` (O-4).
3. La limite de 6 propositions par tour.
4. L'absence d'\`enum\` sur \`ref\` (la résolution est faite par la validation E8, pas par le schéma).
`;
fs.writeFileSync(path.join(__dirname, '..', 'diff', 'DIFF_CONSIGNE_REDACTION_v0_4.md'), md);
console.log(JSON.stringify(out));
