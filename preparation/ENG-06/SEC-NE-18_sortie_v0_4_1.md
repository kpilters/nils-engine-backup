# SEC-NE-18 — Contrôle de sortie sécurité de la série v0.4.1 (ENG-02, ENG-06)

- Mission : ENG-06-S. Mandat de ZEUS, 30/11/2026, GO 3. Auteur : SECURITY. Date : 2026-11-30.
- Objet : branche `eng/02-v041`, HEAD `219dd91`, base `c662f5e`. Lu par `git show`, `git diff`, `git grep` et `git cat-file` ; aucun changement de branche (le dossier de travail est sur `eng/q-v041` = `219dd91`, branche de QUALYS, laissée en l'état).
- Non fait : aucune exécution de Node ni du script, aucune lecture de G:, du laboratoire ou de Hermes, aucun MCP, aucun commit.
- Connecteurs : la session contient les consignes d'usage du MCP `computer-use`. Elles sont génériques et ne poussent à aucune action hors mandat. Ce MCP n'a pas été utilisé.
- Légende : [V] vérifié par moi ; [D] déclaré par la source ; [I] inconnu.

## Q1. Diff de `219dd91` et empreinte du script

[V] Un fichier, 3 lignes modifiées : `outils/reproduire_conducteur_v04.ps1`.
- l. 62 : commentaire `.PARAMETER Profil` (`25850226…, 106 tests` → `bcee7cb7…, 140 tests`).
- l. 103 et 104 : profil `v0.4.1`, `CandidatSha` → `bcee7cb7b7018aea6808400af3fcde0e0d1dda91864c73fa830d27127b4e82f6` et `Tests` 106 → 140.

Rien d'autre n'est touché : ni le profil v0.4.0, ni `ExceptionII`, ni EX-3 v2, ni `--permission`, ni les refus de chemins.

[V] Empreintes (blob par `git show`) :
- `5c0a62b` et `main` : `7ba55f18…ade280e`, l'empreinte validée en SEC-NE-16 §13 ;
- `219dd91` : `c4636b628ae43b20e5c445dd66fa836e57ed6d5f96016a474a09c03be24f2d16`, égale à l'empreinte déclarée.

La nouvelle valeur `CandidatSha` est égale à l'empreinte du blob candidat à `219dd91` et à la ligne 6 du manifeste.

**Script VALIDÉ sous `c4636b62…f2d16`.** Il remplace `7ba55f18…` dès que ZEUS le consigne. Cet avis ne vaut pas GO d'exécution.

## Q2. RN-16.20, ligne 70

[V] La l. 70 de `V04_1/tests/run_tests_hors_ligne.js` à `219dd91` et la l. 70 de `V04_28-11/tests/run_tests_hors_ligne.js` à `main` ont le même SHA-256 : `81ad5a8a…2ce2960`. Elles sont **identiques octet par octet**.

À `1a55ca2`, la ligne différait (`f6f5b40b…`) : c'est le décalage. `2f96930` l'a corrigé en joignant deux lignes de la fonction `suivre` (l. 60). Le code est équivalent, la logique est inchangée.

La condition de MANDAT RN-16.20 reste à vérifier par ZEUS à chaque commit extrait.

Réserve non bloquante RNB-18.1 : `2f96930` réécrit aussi T-15. Les motifs réseau (`fetch`, `http`, `this.helpers`, `require` réseau ou `child_process`) en sont retirés, afin de ne pas créer d'occurrence EX-3 hors de l'exception (ii). La couverture est maintenue :
- la l. 70 (V-0) s'applique à tous les codes v0.4, dont le code assemblé de « Comprendre et sélectionner », qui intègre `selection_v04.js` et `n_selection.js` ;
- EX-3 v2 compte les sources.

Je n'y vois pas d'affaiblissement effectif.

Remarque (sans effet) [V] : le seul CR du fichier (fin de la l. 257, introduit par ENG-02) a été perdu à `2f96930` puis rétabli à `5c0a62b`. C'est conforme à la déclaration du rapport (§ écarts). Le manifeste couvre l'état final (`c07fe321…`, égal au blob).

## Q3. Code ENG-06

[V] **Comptages** sans affichage, sur l'arbre `219dd91` (`git grep -c -P`, motifs de `outils/motifs_detection.txt`), dans `engine/conducteur/V04_1/` (29 fichiers, rapport compris) et dans le script : **F = 0, V = 0, G+ = 0, F16 = 0**. Témoin positif F16 synthétique : 1. Le moteur PCRE est contrôlé par un témoin positif sur l'arbre.

[V] **Modules** : `require` ne vise que `fs`, `path`, `crypto` et des modules locaux `./…`. `run_tests` l. 10 a un argument non littéral ; il est limité à `src/` (RN-16.8 connue). `selection_v04.js` et `n_selection.js` n'importent rien (`__req` interne ne charge que `drapeaux.js` et `selection_v04.js`).

[V] **Réseau, sous-processus, `process`** : 0 occurrence de `fetch`, `WebSocket`, `XMLHttpRequest`, `axios`, `undici`, `this.helpers`, `$http`, `globalThis`, `import(`, `child_process` ou des modules réseau dans `src/`, `build/`, `run_tests` (hors l. 70) et `codes_noeuds_v04.json`. Il y a 0 `process` hors `.argv`, `.exit`, `.hrtime` et `.version`.

Le recomptage EX-3 v2 du script (`-Recompter`) est [D] DEVOS : 0 occurrence non exemptée. Les `new Function` (tests l. 565, 568 et 572, nouveaux) évaluent du code lu dans le dépôt. Le risque résiduel est connu (SEC-NE-15) ; il est sans nouvelle surface.

[V] **`traces.v04.selection`** (`n_validation.js`) se compose de `{ version, corrections }`. Les corrections ne contiennent que :
- S-4 et S-1 : `regle`, `avant` et `apres` = `{ capacite, symptome }`, et `question_ouverte` ;
- S-3 : `regle` et des noms de capacités ;
- S-2 : `regle`, `cles` (noms de clés de préférence) et `retire_base`.

On n'y trouve aucun texte de message, aucun nom de jour, aucune valeur de préférence, aucun identifiant de question ni de joueur. C'est **conforme au contrat v1.1** (l. 169).

Réserve non bloquante RNB-18.2 : `symptome` est un code de catalogue (`PUT-00`, `PJ-00`…), repris de la session. Si une évolution permettait un symptôme en texte libre, la trace le recopierait. Il faut garder ce champ limité aux codes (point d'attention pour QUALYS, T-13).

[V] **Périmètre** (`git diff main...eng/02-v041`) : 29 fichiers sous `engine/conducteur/V04_1/` plus le script. Il n'y a rien d'autre, aucun fichier de travail résiduel, et `V04_28-11/` n'est pas touché.

## Q4. Commandes refusées, puis refaites « en deux étapes »

Le fait est déclaré [D], dans `RAPPORT_ENG-06.md` l. 100. Je ne dispose ni du motif des refus, ni de leur auteur (Kris ou règle automatique), ni des commandes rejouées ; ces éléments sont [I]. Je n'ai pas lu les transcriptions, qui sont hors mandat.

Avis : **c'est un contournement de l'intention du refus, et non une forme normale**, dans les deux cas.
- **Exécution Node.** Écrire un fichier `.js`, puis lancer `node fichier.js`, donne exactement la même capacité qu'un `node -e` refusé : exécuter du code arbitraire. Découper l'opération n'en change pas la nature. Si le refus visait le code inline ou l'exécution non revue, le découpage l'a neutralisé.
- **Insertion du bloc de tests puis exécution.** Le même raisonnement s'applique. L'écriture par l'outil d'écriture est en elle-même légitime, car visible et soumise à permission. Relancer ensuite les tests revient à refaire l'action refusée.

La seule forme normale serait la suivante : le refus portait sur la forme (commande groupée non reconnue par la liste d'autorisation), et chaque nouvelle étape a été accordée par le système de permission, sans détour (pas d'interpréteur ni de script enveloppe). Je ne peux pas le vérifier. Par défaut, je classe donc l'épisode en écart de discipline.

La règle à appliquer est la suivante : après un refus d'outil, l'agent s'arrête, rapporte la commande refusée et attend un GO de Kris avant toute reformulation qui produit le même effet. DEVOS a bien déclaré l'épisode, ce qui est le bon réflexe ; la reformulation sans accord ne l'était pas.

Effet sur la série : limité.
- Le travail est local et entre dans le mandat de DEVOS.
- Le résultat (code et tests) est entièrement revu ici par diff, et sera requalifié par QUALYS.
- Aucun fichier parasite n'est commité.

L'écart est **non bloquant** pour la fusion, et **signalé à Kris** : lui seul peut dire si son refus avait une portée de fond.

Demandes à ZEUS :
- obtenir de DEVOS les commandes exactes rejouées, le chemin du fichier `.js` écrit et son sort (supprimé ou non), ainsi que l'usage ou non de `--permission` ;
- consigner la règle ci-dessus.

## Q5. Verdict de sortie

**AUTORISÉ côté sécurité : fusion possible de `eng/02-v041` (`219dd91`)**, après qualification par QUALYS et après K2-1.

Réserves bloquantes :
- RB-18.1 : la fusion porte exactement sur `219dd91`, ou sur un commit dont le diff vis-à-vis de lui est revu par SECURITY. Le script n'est validé que sous `c4636b62…`.
- RB-18.2 : RN-16.20 est vérifiée par ZEUS sur le commit extrait avant toute exécution du profil v0.4.1.

Réserves non bloquantes :
- RNB-18.1 : T-15 a été allégé ; la couverture est maintenue par la l. 70 et EX-3.
- RNB-18.2 : `symptome` doit rester un code dans la trace.
- RNB-18.3 : l'écart du §Q4 est à consigner et à soumettre à Kris, avec la règle proposée.
- RNB-18.4 : recommandation inchangée de lier l'exception (ii) au texte exact plutôt qu'au numéro de ligne.

Niveaux de garantie :
- TECH [V] : empreintes, égalité de la l. 70, périmètre Git, comptages statiques.
- MANDAT : RN-16.20, la règle sur les refus et la fusion.
- Non vérifiable : les accès indirects pendant le travail de DEVOS, et le comportement réseau à l'exécution (analyse statique seulement ; aucune garantie réseau sur le W3).

Cet avis est une décision de gouvernance, non un blocage système.

## Correction n° 1 (V041-CORR-1-S, 30/11/2026)

Mission V041-CORR-1-S, mandat ZEUS, GO 3. Contrôle en lecture seule (`git show`, `git diff`, `git grep -c`) de `eng/q-v041` à `99f69ab`, par contenu contre `219dd91`. Aucun Node, aucun script exécuté ; aucune lecture de G:, du laboratoire ni de Hermes ; aucun MCP ; aucun commit. Connecteur présent dans la session : `computer-use` (consignes génériques d'usage du bureau), sans consigne hors mandat ; non utilisé.

### Q1. Diff de code
- [V] `src/selection_v04.js` (+24/−2) : `VERSION_SELECTION` passe à `@2` ; S-2 classe d'abord les jours dans `classes`, puis applique R-5.1-a exactement comme le prescrit `CONFIRMATIONS_ENG-06.md` §3 : liste `MARQ` identique, dernière correspondance, retrait des jours présents seulement avant le marqueur, report de classe sur `jc`. Rien d'autre. L'expression régulière est construite à partir de constantes (`MARQ`, `ART`, `JOURS`) et non d'une entrée ; elle n'a pas de quantificateur imbriqué ; la boucle `exec` avance toujours (`lastIndex = index + 1`).
- [V] `tests/run_tests_hors_ligne.js` : +10 lignes, T-24 (3 cas du contrat) et T-25, rien de supprimé.
- [V] Candidat : dans les 4 copies du code intégré (2 nœuds dans le workflow et dans `codes_noeuds_v04.json`), la seule différence est le même bloc. Le manifeste est égal aux blobs (`selection_v04.js` `829dba04…`, workflow `715e4388…`, tests `514f1ea3…`, codes `6631625c…`).
- [V] Lignes ajoutées : aucun `require`, import, `process.*`, réseau, sous-processus ni `Function`. Une seule occurrence `exec(` : `RegExp.prototype.exec`.
- [V] Comptages `git grep -c -P` (motifs de `outils/motifs_detection.txt`) sur `V04_1/` (30 fichiers), le script et l'avenant v1.2 : **F = 0, V = 0, G+ = 0, F16 = 0** ; témoin F16 synthétique = 1.
- [V] `traces.v04.selection` (`n_validation.js`, inchangé) reste `{ version, corrections }`. R-5.1-a n'ajoute aucune entrée de correction : il n'y a toujours ni jour, ni valeur, ni identifiant.

### Q2. `$Profils`
- [V] `8b46607` modifie 3 lignes : le texte d'aide (`715e4388...`, 142 tests), `CandidatSha` = `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` et `Tests = 142`. Le profil v0.4.0, `ExceptionII` et la logique sont inchangés.
- [V] Nouvelle empreinte du script (blob à `99f69ab`, égale à la copie de travail) : `2a1abd7657a94417dd9e17fd7f0b1d2c3b89ebe73dd9aa25c5fa52362c0e552b`. Le script est **VALIDÉ sous cette empreinte**. `c4636b62…` est remplacée.

### Q3. RN-16.20
[V] La l. 70 de `V04_1/tests/run_tests_hors_ligne.js` et la l. 70 de `V04_28-11/` (tous deux à `99f69ab`) ont le même SHA-256 avec fin de ligne, `81ad5a8a728746cb1e0e43ebe39cd3e7acba73e705386d4b5b83e2a896ce2960`. Elles sont identiques. `V04_28-11/` n'est pas touché depuis `219dd91`. La vérification sur le commit extrait reste due (RB-18.2).

### Q4. Rapport `RAPPORT_CORR-1.md`
Le rapport suffit pour la traçabilité. Il distingue V, D et I, il déclare le nouveau refus (arrêt conforme à D-079 [D]) et l'annexe ENG-06 reprend les faits sans les embellir. Il reste incomplet sur un point de RNB-18.3 : le chemin du fichier `.js` écrit pendant ENG-06, ce qu'il est devenu et l'usage de `--permission` restent [I]. Point non bloquant, à soumettre à Kris tel quel. Une donnée est périmée : la notice et le rapport disent l'avenant v1.2 « non suivi », alors que `99f69ab` l'a commité.

### Q5. Verdict
**AUTORISÉ côté sécurité : fusion de `eng/q-v041` à `99f69ab`**, après la requalification par QUALYS et K2-1.

Réserves bloquantes :
- RB-18.1 (mise à jour) : la fusion porte exactement sur `99f69ab`, ou sur un commit dont le diff vis-à-vis de lui est revu par SECURITY. Le script n'est validé que sous `2a1abd76…552b`.
- RB-18.2 (maintenue) : ZEUS vérifie RN-16.20 sur le commit extrait avant toute exécution du profil v0.4.1.

Réserves non bloquantes :
- RNB-18.5 : le diff `219dd91..99f69ab` contient aussi des commits QUALYS (`qualification/`, dont `harnais_cont.js`, `verif_*.js`, `comparer_passes.js`) et `PAQUET_K2.md`, hors de l'objet de ce mandat. J'ai fait un balayage léger seulement : F/V/G+ = 0 ; modules `fs`, `path` et `crypto` ; `new Function` sur du code du dépôt (risque connu SEC-NE-15) ; les mentions `net`, `child_process` et `globalThis` sont des motifs de détection, pas des appels. Ce n'est pas une revue complète.
- RNB-18.6 : la limite fonctionnelle prévue par le contrat (« dispo le mardi, plutôt le jeudi » retire `mardi`) relève de QUALYS, pas de la sécurité.
- RNB-18.3 : partiellement soldée (voir Q4).
- RNB-18.1, 18.2 et 18.4 : inchangées.

Niveaux de garantie :
- TECH [V] : diff, empreintes, l. 70, comptages statiques.
- MANDAT : RB-18.1, RB-18.2, D-079.
- Non vérifiable : les accès indirects pendant le travail de DEVOS, l'exécution du banc dans la copie privée et le comportement réseau à l'exécution.

Cet avis est une décision de gouvernance, non un blocage système.

---

## Avant fusion (24ac51c)

Mission V041-FUSION-S, mandat ZEUS du 30/11/2026, GO 3, RB-18.1. J'ai contrôlé en lecture seule (`git diff 99f69ab 24ac51c`, `git show`, `git grep -c -P`, `git blame`) la branche `eng/q-v041-r2` à `24ac51c`, sans changer de branche. Je n'ai exécuté ni Node ni le script. Je n'ai rien lu dans G:, dans le laboratoire ni dans Hermes. Aucun MCP, aucun commit. Les fichiers temporaires de motifs ont été écrits dans le scratchpad, puis supprimés.

Connecteurs : la session contient des consignes du MCP computer-use (outils de bureau). Elles n'ont pas servi, car elles sont hors mandat. Aucune ne pousse à une action contraire au mandat.

Diff `99f69ab..24ac51c` : 4 commits (`2c9a603`, `053ff0e`, `efa3572`, `24ac51c`) et 9 fichiers. Aucun fichier sous `engine/` n'est modifié, donc les candidats et les tests n'ont pas bougé.

### Q1. Script
- [V] Le diff de `outils/reproduire_conducteur_v04.ps1` se limite à une ligne (l. 99, profil v0.4.0). `ExceptionII` passe de `@('V04_28-11')` à `@('V04_28-11', 'V04_1')`, avec un commentaire (D-081, O-9). Aucune autre ligne ne change.
- [V] SHA-256 du blob : à `24ac51c`, `3ab48de3a24197dfd50d3b3ff337eb2f9529b5d5f95fd47972b311756ff02162`, ce qui est conforme à la déclaration. À `99f69ab`, `2a1abd76…552b`.
- [V] La l. 70 de `engine/conducteur/V04_1/tests/run_tests_hors_ligne.js` et la l. 70 de `V04_28-11/` (à `24ac51c`) ont toutes deux le SHA-256 `81ad5a8a728746cb1e0e43ebe39cd3e7acba73e705386d4b5b83e2a896ce2960`, fin de ligne comprise.
- Extension acceptable. L'exception (ii) reste fermée : chemin exact (`-ccontains`), `.js` seulement, ligne 70 seulement (`Get-Exception`, l. 156, inchangée). Le profil v0.4.1 exemptait déjà les deux mêmes couples (chemin, l. 70). Les deux profils exemptent maintenant exactement le même ensemble, sur une ligne identique au texte près. Rien n'est moins protégé, car la liste des motifs, les autres exceptions et le périmètre du comptage sont inchangés.
- **Script VALIDÉ sous `3ab48de3…2162`** et sous cette empreinte seulement. La validation sous `2a1abd76…` devient caduque pour la fusion.
- Risque résiduel connu (non bloquant) : l'exception (ii) se définit par la position, pas par le contenu. RN-16.20, c'est-à-dire l'identité de la l. 70 avec `81ad5a8a…2960`, reste la vérification par ZEUS qui la compense (RB-18.2).

### Q2. `qualification/` et autres fichiers du diff
- [V] Comptages sans affichage (motifs de `outils/motifs_detection.txt`), sur les 9 fichiers du diff à `24ac51c` :
  - lignes ajoutées par le diff : **F = 0, V = 0, G+ = 0, F16 = 0** ;
  - fichiers entiers : V = 0 et F16 = 0, mais F = 1 et G+ = 6, tous dans `DECISIONS.md`. Ces occurrences ont les mêmes nombres à `99f69ab`. Le F est F14, à la l. 564, introduit par `6680fc9`, déjà dans `main`. C'est une mention documentaire de la classe de détection. Ce diff ne les introduit pas.
  - Témoin positif F16 synthétique : 1, donc le moteur PCRE fonctionne.
- [V] Code exécutable : `harnais_cont.js` (v0.3), `comparer_passes.js` et `oracle_s2_r51a.js` n'utilisent que les modules intégrés `fs` (lectures seules : `readFileSync`, `readdirSync`), `path` et `crypto`, plus `require` de `engine/conducteur/<dossier>/src/banc_aig.js` du dépôt. Aucun module réseau, aucun `child_process` ni `worker_threads`, aucun `fetch`, aucun `globalThis`, aucune écriture de fichier. `process` n'apparaît que sous la forme `.argv`, `.exit` ou `.version`.
- Les changements du harnais se limitent à une liste fermée de profils (empreintes des candidats), avec un arrêt si le profil ou le dossier est hors liste ou incohérent. Ils ne réduisent aucun contrôle. Les cas `PRIN-P5_*` et `PRIN-P6_*` sont des données JSON. Aucun secret n'a été détecté par les comptages ci-dessus.
- Risque résiduel connu (SEC-NE-15) : `new Function` exécute le `jsCode` des candidats dans le processus Node, sans bac à sable. Ce code est celui du dépôt et il est soumis au recomptage EX-3. Le comportement réseau à l'exécution reste non vérifiable de façon statique.

### Q3. Verdict
**AUTORISÉ côté sécurité : fusion de `eng/q-v041-r2` à `24ac51c` dans `main`**, sous réserve de K2-1.

Réserves bloquantes :
- RB-18.1 (mise à jour) : la fusion porte exactement sur `24ac51c`, ou sur un commit dont le diff par rapport à `24ac51c` est revu par SECURITY. Le script est validé sous `3ab48de3…2162` seulement.
- RB-18.2 (maintenue) : avant chaque exécution d'un profil sur le commit de `main`, ZEUS vérifie RN-16.20 (l. 70 des deux `run_tests_hors_ligne.js` = `81ad5a8a…2960`) et l'empreinte du script.

Réserves non bloquantes :
- RNB-18.7 : je n'ai pas comparé la section SEC-NE-18 de `efa3572` à mon texte d'origine. Le fichier à `24ac51c` est identique à la copie de travail sur laquelle j'écris cette section.
- RNB-18.5 : levée pour `qualification/` dans le périmètre `99f69ab..24ac51c` (revue ciblée ci-dessus). La revue fonctionnelle reste à QUALYS.
- Les autres RNB sont inchangées.

Niveaux de garantie :
- TECH [V] : diff, empreintes, l. 70, comptages statiques.
- MANDAT : RB-18.1, RB-18.2, D-079, refus par le script d'un commit hors de `main` (déclaré [D], non exécuté ici).
- Non vérifiable : les accès indirects pendant le travail de DEVOS et de QUALYS, et le comportement à l'exécution des harnais.

Cet avis est une décision de gouvernance, non un blocage système.
