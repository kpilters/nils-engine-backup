# QUAL-GR-D3 W-02 : avis sur l'échec W-02 et sur les points de DEVOS (GR-D3-W02)

03/12/2026. QUALYS, mission GR-D3-W02, mandant ZEUS. Local, lecture seule du lot ; aucun test rejoué, aucun accès n8n, base, réseau ou modèle ; aucun commit. **Ce n'est pas la requalification.** Indépendance fonctionnelle seulement (même compte, même machine que DEVOS). Aucun attendu figé n'est reproduit ici.

Pièces lues (SHA-256 relevés ici) :
- `D3\releve_banc.js` : `F177CC22…3D52`, égal à l'empreinte déclarée ;
- `D3\tests\run_tests_d3.js` : `3DCFDE52…82E20` ;
- `D3\candidat_banc_emplacement_modifier.json` : `3CD275F9…008CF` ;
- `D3\NOTICE_D3.md` : `3CA5D5C9…D3702` ;
- `QUAL-GR-D3_statut.md` : `7AF4E664…9EEB6`.

Constats sur pièce : le candidat contient une seule occurrence de `pilote` (casse ignorée). Il ne contient aucune suite de 64 caractères hexadécimaux. Le repère `// ---- fin de releve_banc.js ----` y figure une seule fois.

## 1. W-02 : voie (a) acceptée, sous la forme suivante

W-02 vise ceci : le candidat n'embarque ni BC-10 ni aucune valeur de membre pilote. La voie (b) est refusée : écrire le mot de façon discontinue ferait passer l'assertion sans rien prouver.

Sous la voie (a), W-02 garde son contrôle actuel des enveloppes : elles doivent être égales à `cas_banc.json` et BC-10 doit être absent. Le reste du contrôle se fait en deux parties.

1. **Hors de la copie du relevé**, le contrôle est durci. Le candidat est d'abord réduit comme en C-11. Dans ce qui reste, on ne doit trouver `pilote` dans aucune casse, ni aucune suite de 64 caractères hexadécimaux.
2. **Dans la copie du relevé**, on vérifie trois choses :
   - la copie est égale à `releve_banc.js` (déjà exigé par W-03 et C-11) ;
   - le mot n'y apparaît que dans le nom `JETON_PILOTE` et sur une seule ligne, sa déclaration, dont le texte est fixé exactement ;
   - aucun jeton de membre littéral n'y figure.

Texte exact à substituer à la ligne `assert.ok(!JSON.stringify(CAND).includes('pilote'));` de W-02 :

```js
  const c = copie(CAND), p = noeud(c, 'Rendre le releve').parameters, REP = '// ---- fin de releve_banc.js ----';
  assert.strictEqual(p.jsCode.split(REP).length, 2, 'repere unique');
  const i = p.jsCode.indexOf(REP), rel = p.jsCode.slice(0, i);
  assert.strictEqual(rel, fs.readFileSync(path.join(D3, 'releve_banc.js'), 'utf8').replace(/\r\n/g, '\n'));
  const lignes = rel.split('\n').filter(l => /pilote/i.test(l.replace(/\bJETON_PILOTE\b/g, '')));
  assert.deepStrictEqual(lignes, ['const JETON_PILOTE = /(^|[^A-Za-z0-9])pilote-[a-z0-9]/i;']);
  assert.ok(!/pilote-[a-z0-9]/i.test(rel) && !/[0-9a-f]{64}/i.test(rel));
  p.jsCode = p.jsCode.slice(i);
  const reste = JSON.stringify(c);
  assert.ok(!/pilote/i.test(reste) && !/[0-9a-f]{64}/i.test(reste));
```

Le titre de W-02 devient : `W-02 enveloppes embarquees egales a cas_banc.json ; ni BC-10 ni membre pilote hors du motif de detection`.

La modification d'un test livré par DEVOS doit être consignée dans la NOTICE comme décidée par ZEUS sur cet avis.

## 2. Casse des jetons : à corriger avant la requalification

Ce n'est pas une limite admissible, pour deux raisons.

- `ID` admet une valeur de la forme `XX-PILOTE-YY`. Un jeton pilote en majuscules dans un champ de forme identifiant est donc **rendu en clair**, alors que `membre` vaut `absent`. Or `absent` est l'état qui remplit C-d (statut b) : c'est une fausse conformité, doublée d'une fuite de valeur.
- Un `BANC-…` en majuscules hors d'une clé « membre » donne aujourd'hui `absent`. Sous une clé « membre », le même jeton donne `autre` (cas `banc_en_majuscules` de C-09). C'est incohérent.

Le principe est celui de É-1 corrigé : la recherche se fait sans distinction de casse.

Texte exact dans `releve_banc.js`, et donc dans sa copie du candidat :

- remplacer la ligne `JETON_PILOTE` par :
  ```js
  const JETON_PILOTE = /(^|[^A-Za-z0-9])pilote-[a-z0-9]/i;
  ```
- remplacer la ligne `JETON_BANC` par :
  ```js
  const JETONS_BANC = s => [...s.matchAll(/(?:^|[^A-Za-z0-9])(banc-[a-z0-9])/gi)].map(m => m[1]);
  ```
- dans `classeMembre`, remplacer la fonction `chaine` par :
  ```js
  const chaine = s => { if (HEXA_64.test(s) || JETON_PILOTE.test(s)) autre = true; for (const j of JETONS_BANC(s)) { if (j === j.toLowerCase()) banc = true; else autre = true; } };
  ```
- après `classeMembre`, ajouter :
  ```js
  // aucune valeur rendue ne porte un jeton de membre, quelle que soit sa casse
  const ident = v => (typeof v === 'string' && (JETON_PILOTE.test(v) || JETONS_BANC(v).length) ? 'non_conforme' : forme(v, ID));
  ```
- remplacer chaque `forme(…, ID)` de `releverQuestion` et de `relever` par `ident(…)`. Il y en a sept : `question_id`, `causes` des options, `cause`, `exercice.id`, `liste[].id`, `prescriptions[].id` et `sources[].id`. `FORMES_PRESCRIPTION.id` reste inchangé : c'est un booléen d'observation, pas un rendu.

Tests à ajouter par DEVOS dans un cas neuf `REL C-09 bis`, avec des données inventées. Le cas place en majuscules un jeton pilote, puis un jeton `banc-`, dans chacun des sept champs de forme identifiant, et aussi dans `trace.erreur`. Attendu pour chaque essai :
- `membre` vaut `autre` ;
- le champ rendu vaut `non_conforme` ;
- le relevé sérialisé, mis en minuscules, ne contient ni `pilote` ni `banc-`, hors de la valeur `banc` de `membre` lui-même.

Un jeton `banc-` en minuscules sous une clé hors « membre » doit continuer de donner `banc` (C-08 inchangé). Les cas existants C-01 à C-11 restent verts sans modification. La NOTICE (§3.1 et la limite « préfixe en minuscules seulement » du §3.2) doit être mise à jour.

## 3. Points 1 et 2 de DEVOS : admis

- **`liberte` et `source` absents, listés dans `valeurs_hors_forme`** : admis. C'est le mandat lui-même (`GR-D3-LEC` §1.2 : nul ou absent admis « sauf `liberte` et `source` »). L'observation est lisible sans ambiguïté, puisque `cles` montre l'absence. Le relevé n'en tire aucun jugement : la règle est celle du fichier figé, selon K-LEC.
- **`membre` rendu quand `retour` vaut `non_conforme`** : admis et voulu. C'est une classe fermée, pas une valeur, et c'est l'attendu de C-09 (`retour_non_conforme`, `retour_en_tableau`). Le cacher ferait perdre une preuve.

## Ouvert

- Décision de ZEUS sur la voie (a) dans la forme du §1.
- Corrections du §2 par DEVOS.
- Requalification de tout le lot, sur le candidat corrigé et toute la série.
- K-LEC (Kris) et l'avis de SECURITY restent ouverts, comme dans `QUAL-GR-D3_statut.md`.
