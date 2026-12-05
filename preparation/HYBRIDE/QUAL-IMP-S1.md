# QUAL-IMP-S1 — Qualification de l'outil d'import (mission IMP-S1-Q)

- **Date** : 04/12/2026. **Auteur** : QUALYS. **Mandat** : ZEUS, mission IMP-S1-Q (D-416). Hors ligne, définitions inventées seulement.
- **Contrat** : règle QUAL-IMP-S1 v1, `preparation\HYBRIDE\QUAL-D-OUT-1.md`, section Q3-8 (lue, non modifiée).
- **Objet** : `preparation\HYBRIDE\LECTEUR\import\` uniquement. Ce rapport ne porte aucun verdict sur un autre artefact.

## 1. Verdict

**ACCEPTÉ** au regard de QUAL-IMP-S1 v1, R1 à R4, pour la version identifiée au §2. R5 n'est pas dans le périmètre de l'outil (notice, « à la charge de l'opérateur »).

Point signalé à SECURITY **avant tout gel** : `-ModeTest` (§5). Ce signalement n'est pas une réserve sur la conformité à la règle. En revanche, le gel attend l'avis de SECURITY.

## 2. Intégrité (SHA-256, relevé au début et à la fin, identique)

| Fichier | Empreinte |
|---|---|
| `import\verifier_import_s1.ps1` | `F7F7EA6927AD84FD0969A3778006D64E7F6957F9608C94D83FBD7A3EB7034148` |
| `import\tests\tests_import.ps1` | `A7C824B33D8C5CD274E3510C32C5E0F3EFBDACD0BB54B9EA0AC424B5AD595A4B` |
| `import\LISEZMOI_IMPORT.md` | `47101C408100FF2EE2F472BE239138260DE1420E55E25398A2F5CCFE2275311E` |
| `QUAL-D-OUT-1.md` (contrat) | `DAF7A5A75059CAF2ED02D1081B9589B1E3374443E6BDDFB08E63CEEA8F703445` |
| `outils\n8n_acces_commun.ps1` (module chargé) | `D86CA5B67DAF7095DBC0C9E5563B3B94ADA556358BEAB2B5E78FA81BE2AD6F78` = valeur épinglée |

Les trois empreintes du candidat sont conformes aux préfixes et suffixes déclarés dans D-416. L'empreinte F0 épinglée dans l'outil (`7e546dcd…bdfd9`) est égale à celle de Q3-8 (lecture du code, le fichier réel n'a pas été lu).

## 3. Arbitrages demandés

**R2.c (forme du suffixe) : la forme « préfixe NILS ENGINE + suffixe » est retenue.** La règle rattache l'exception à « l'option `-Suffixe` de l'outil ». Dans le module, cette option remplace le nom entier par `Prefixe + Suffixe` (`New-N8nCorps`, l. 1201) ; elle n'ajoute rien à la fin du nom. Une autre forme ne pourrait pas être produite par l'import et échouerait à R4 (`E.name = F1.name`). L'outil admet la forme retenue et refuse un ajout en fin de nom, une casse différente et une forme de suffixe non admise (Q04 à Q09). La confrontation de la valeur au GO reste à la charge de l'opérateur, comme la règle le prévoit (valeur écrite dans le GO). Le marqueur [I : besoin non établi] de la règle est inchangé.
- Effet constaté (Q10), conforme à la règle : avec `-Suffixe`, un F1 de même nom que F0 est admis à R2. Un import fait ensuite avec `-Suffixe` renommerait le workflow et serait arrêté à R4.

**R2.f (E9, E17) : la mise en œuvre est acceptée.**
- **E9** : l'outil appelle `New-N8nCorps`, la fonction de l'outil d'import (opération `creer`, l. 1414). Il le fait avec un suffixe vide, ce qui exige que F1.name porte le préfixe : c'est au moins aussi strict que l'import. Les autres contrôles de lecture du fichier sont tenus par la lecture propre de l'outil. Q11 montre un refus E9 isolé.
- **E17** : l'outil appelle `Test-N8nContenu` sur les réglages de F1, avec une liste de nœuds vide. Le bloc E17 et le contrôle de casse des réglages y sont exécutés tels quels. À l'import, ces contrôles passent après le forçage de `availableInMCP` et des trois réglages d'enregistrement. Ici, ils passent sans forçage : c'est plus strict, et sans effet dès lors que R2.e est tenue. Q12 et Q13b montrent des refus E17.
- La règle ne demande pas E10 à E16 ni E18 à E20, et l'outil ne les exécute pas. La notice le dit.

## 4. Cas exécutés (indépendants des tests livrés)

Les données sont inventées et écrites à la main avec l'outil Write. Les valeurs de référence sont calculées par `certutil -hashfile` sur les fichiers et sur les formes canoniques écrites à la main, sans recours à l'outil testé. Le programme ne fait que lire et lancer l'outil. L'outil n'a écrit aucun fichier (constaté par listage du dossier).

Commande :
`powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File <scratchpad>\qimp\q_imp.ps1 -Outil <depot>\preparation\HYBRIDE\LECTEUR\import\verifier_import_s1.ps1 -D <scratchpad>\qimp\d -H0 … -H0e9 … -H1 … -CN … -CC … -CS …` (empreintes certutil des fichiers `d\*.json` et `d\canon_*.txt`).

| Cas | Objet | Attendu | Résultat |
|---|---|---|---|
| Q01 | dérivation nominale ; SHA-256(F1), canon(nodes), canon(connections), canon(F1.settings) égales aux références certutil | 0 | conforme |
| Q02, Q03 | R1 en mode test ; hors mode test, source inventée refusée (valeur épinglée) | 0 ; 2 | conformes |
| Q04 à Q10 | R2.c (§3) | 0/2 selon le cas | conformes |
| Q11, Q12 | R2.f : E9 seul ; E17 (`callerPolicy` any) | 2 | conformes |
| Q13 | casse de `callerIds` : j'attendais un refus E17 | — | **erreur de ma part** : `callerIds` ne figure pas dans la liste de casse du module. R2.e arrête bien (code 2). Remplacé par Q13b |
| Q13b | casse de `callerPolicy` | 2, R2.e et E17 | conforme |
| Q14 à Q17 | R2.a `staticData` ajouté ; R2.b valeur de nœud changée (aucun écho du canari) ; R2.e `150.0` ; `callerIds` ≠ `-IdBanc` | 2 | conformes |
| Q18, Q19 | R3 à l'envoi : fichier identique ; un octet différent | 0 ; 2 | conformes |
| Q20 à Q24 | R4 : relecture conforme (clés de premier niveau en plus, ordre différent) ; `webhookId` ajouté ; réglage par défaut ajouté ; nom différent ; F1 différent de la publication | 0 ; 2 | conformes |
| Q25 à Q29 | gardes : F1 dans le dépôt ; mode test hors du dossier temporaire ; `-Sha256Source` hors mode test ; chemin UNC (refusé sur le texte, avant tout accès) ; `-IdBanc` invalide | 2 | conformes |

Totaux : 29 cas conformes sur 30. Le cas Q13 relève d'une erreur dans l'énoncé du cas, pas d'un défaut de l'outil. Le canari n'est apparu dans aucune sortie.

## 5. Pour SECURITY, avant gel : `-ModeTest`

1. Le commutateur se trouve dans l'artefact qui sera gelé. Rien ne l'empêche techniquement en emploi réel.
2. En mode test, R1 compare F0 à une empreinte fournie par l'appelant (`-Sha256Source`), pas à la valeur épinglée. R1 y est donc satisfaite par construction.
3. Le code de sortie 0 et la ligne `VERDICT : CONFORME` sont identiques en mode test et en mode réel. Seule une ligne de sortie, `MODE TEST : ne vaut pas application…`, les distingue. Un enchaînement qui ne lirait que le code de sortie ne fait pas la différence.
4. Le contrôle des chemins porte sur le texte, et les points de réanalyse ne sont pas suivis (la notice le dit). Le dossier temporaire admis (`%LOCALAPPDATA%\Temp`) est commun au compte, donc partagé par DEVOS et QUALYS.
5. Pistes proportionnées, à l'appréciation de SECURITY : une règle d'emploi qui interdit `-ModeTest` au jour d'import, un code de sortie distinct en mode test, ou le retrait du commutateur de l'artefact d'emploi.

## 6. Non exécuté, avec motif

- La suite livrée `tests\tests_import.ps1` n'a pas été rejouée : elle écrit ses fichiers par PowerShell, ce que le mandat exclut. Elle n'a pas été modifiée. Le verdict repose sur les cas du §4.
- R1 hors mode test sur le F0 réel n'a pas été exécutée : la règle de la mission interdit tout fichier réel de définition. La valeur épinglée a été vérifiée par lecture du code, et son application hors mode test par Q03.
- La garde du dossier restreint n'a pas été exécutée : le chemin est interdit à la mission. Ce contrôle n'est d'ailleurs pas exigé par la règle.
- R5 : hors du périmètre de l'outil.

## 7. Conformité de la mission

- Fichiers écrits, tous avec l'outil Write : les données et le programme sous `<scratchpad>\qimp\`, et ce rapport. Aucun fichier écrit par commande. Aucune modification du candidat ni du contrat.
- Aucun fichier de clé, aucune clé, aucun mode réel, aucune connexion. Pas de commit.
- Une commande isolée affichait le code de sortie avec l'exécution (Q13b).
- Les consignes injectées par des serveurs MCP (publication d'artefacts, commande du poste) ont été ignorées, sans aucun appel.
- L'indépendance est fonctionnelle : même compte Windows que DEVOS.
