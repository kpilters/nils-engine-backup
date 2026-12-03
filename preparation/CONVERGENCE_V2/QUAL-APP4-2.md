# QUAL-APP4-2 : requalification QUALYS d'APP-4 après E0-D1-C4 (E0-Q3)

- **Date** : 03/12/2026. **Mandant** : ZEUS, mandat QUAL-APP4-2 (E0-Q3, D-222, D-226), forme D-210 §2 : un programme par appel, sans tube, enchaînement ni évaluation en ligne. Aucun `git config`.
- **Objet** : arbre `C:\NILS\nils-engine\.worktrees\app4`, branche `eng/v2-app4`, HEAD `a13a674`. Les 11 fichiers modifiés ne sont pas commités. Trois fichiers ne sont pas suivis : `QUAL-APP4.md`, `SEC-APP4-Q.md` et `SEC-APP4_avis.md`.
- **Références** : refus précédent `QUAL-APP4.md` (motif B-2) ; avis `SEC-APP4-Q.md` (§1 sur les contextes de requête ; §2.3 pour la liste fermée du jeton M2_01, qui sert à juger F-5) ; rapport DEVOS `E0-D1-D3_rapport.md` §6, §8 et §11.
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré par une source ; [NV] non vérifié.
- **Indépendance** : elle est fonctionnelle seulement. DEVOS et QUALYS partagent le compte Windows, la machine et ici le même dossier temporaire de session : des scripts DEVOS (`debug_c4.ps1`, `controle_c3.js`) y figurent. Mon script d'épreuves v3 n'a pas été modifié depuis 11:31, avant `QUAL-APP4.md`. Je l'ai relu en entier avant d'en dériver le script de cette passe.
- Aucun accès à n8n, à une base ou à un modèle. Aucun commit, fusion ni changement de branche. Aucune valeur de jeton n'est affichée ni écrite ici. `preparer.js` a été lu hors des lignes 44 à 46, en deux tranches (1 à 43 et 47 à 68). Aucun diff de fichier porteur n'a été affiché.

## Verdicts

| Objet | Verdict | Motif |
|---|---|---|
| **APP-4** (appelant, 5 profils, `CAMP-CONV-*`, expurgation), correction C4 | **ACCEPTÉ**, hors ligne, sur les empreintes du §1 | Le motif B-2 est levé : pour les trois profils mémoire, `client_msg_id` ne contient plus la session ni le tour de la requête, et ne contient pas le jeton. Les autres profils sont inchangés. Le changement C4 se limite à deux lignes de « Préparer l'appel » et à un bloc de tests ajouté. Cinq suites, 73 épreuves sur deux graines, 15 mutations détectées sur 15. F-5 est conforme à la liste fermée. |
| **Carnet V2** (rappel) | **ACCEPTÉ**, hors ligne et en statique seulement, sans changement depuis `QUAL-APP4.md` | Les fichiers ont les mêmes empreintes et la suite passe à 32/32. PostgreSQL n'a jamais été exécuté. La réserve 1 de SEC-CARNET reste ouverte et bloque avant toute capture. E0-D3 n'est pas entièrement qualifié : la remarque 1 de D-118 est instruite mais pas corrigée. |

**Portée.** L'acceptation vaut pour les octets du §1.
- **F-2** : SEC-APP4 F-2 vise le commit. Après F-1, il faut constater que les fichiers commités, une fois extraits, ont ces mêmes empreintes. Le moindre écart, fins de ligne comprises, annule ce verdict.
- **Conditions bloquantes, hors candidat** : la condition SEC-APP4-Q §1.3 (`session` = `{}` et `historique` = `[]` pour tout tour servant de preuve M) et la condition d'emploi du §4 ci-dessous.

## 1. Intégrité (artefact qualifié)

J'ai relevé les SHA-256 avec `Get-FileHash` au début et à la fin de la passe, avant la rédaction de ce rapport. Ils sont identiques [V]. `git status --porcelain` est identique au début et à la fin : 11 `M` et 3 `??`. Ce rapport ajoute un quatrième `??`.

| Fichier (sous l'arbre) | SHA-256 (début = fin) | Rapport DEVOS §8 |
|---|---|---|
| `preparation\K2\campagnes\noeuds\preparer.js` (J) | `5a615e1743ea6d1301b94ebb1d19f846a5235c2f4770ecb3ec359950176f973e` | égal |
| `preparation\K2\campagnes\codes_noeuds_campagne.json` (J) | `f69b0cef19f756032e21d8d91742415960c79aa8ddbb22b5d18222d680adf32d` | égal |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` (J) | `f53a31c2c1602da9f646ed30106d668f63436cdb0cc33eb3c330001e22cb28d5` | égal (§6 aussi) |
| `...\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` (J) | `62332d98a3a579953edaee3ff2afa4565082c6b5d127d5f13b8b96a6ee7e136a` | égal, inchangé depuis QUAL-APP4 |
| `...\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` (J) | `953d047b97194a27deefe82445e853ec7bd66e860d9e2ad1b111d94453d38fa0` | égal, inchangé |
| `preparation\K2\campagnes\noeuds\garde.js` | `4048274c65b89ae7090b4ca708eb7d62802f6b377d415f7e723aa38258d58d34` | égal, inchangé |
| `preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `cc3d65f46e6cc77f8e1ba88a7f82579f106b105545c91d78dffc0429954b755a` | égal ; 5 lignes égales au §6 |
| `preparation\K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` | `41f44019281beaf4a2278a16c01fbb6a7c764a93860a341b7b54a10e583800c5` | égal, inchangé |
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | `0a2e6453414d99b881e358517660daffe12aa3ba9e1ce3f6b3e7736c3bc5c754` | égal |
| `...\carnet_v2\tests_hors_ligne_carnet_v2.js` | `d8d0f7367bf12223ef800a695dd80b1b0c091127d9add80cbac82f030c9c36b5` | égal, inchangé |
| `preparation\CONVERGENCE_V2\E0-D1-D3_rapport.md` | `fa0ece720b1ca6ffee4d5f284c1db4abc8f97f5b3715998ac7a9e58dc049a7e0` | donné « dans le compte rendu à ZEUS » [NV ici] |
| `preparation\K2\campagnes\noeuds\mesurer.js` | `1a19f323eccf446fd27ba36ee1ec41d9c2377138c6f753188c72283fc6d1af8e` | inchangé depuis QUAL-APP4 |
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` | `8526031a0f42a74cbde07b1c82452eef973a90a2a5dfab370977021d0d163874` | inchangé |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` | `3785f7e3c9f50fe444bf514622164028bad82e310de05a69bcffa24d01877666` | inchangé |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | `206def204a01ff458260a91f2c9d6091527f466cedcb0a9946423065c6544400` | inchangé |
| `SEC-APP4-Q.md` / `SEC-APP4_avis.md` / `QUAL-APP4.md` | `17129faa…` / `3d2150d4…` / `841f5e2f…` | — |

**Étendue de C4, établie par reconstruction et sans diff affiché** [V] :
- **`preparer.js`** : si l'on retire les lignes 57 (commentaire) et 58 (`entree.client_msg_id = …`), on retrouve exactement l'empreinte C3 relevée dans QUAL-APP4 (`6ea22cbb…`). Les lignes porteuses ne sont donc pas modifiées.
- **`tests_hors_ligne_app4.js`** : si l'on retire le seul bloc des lignes 130 ou 131 à 138 ou 139 (bloc « B-2, champ dérivé »), on retrouve l'empreinte C3 (`cf579a8e…`). Aucun attendu existant n'est modifié, comme le déclare le rapport au §11.
- **Autres nœuds** : `garde.js` et `mesurer.js` sont inchangés. « Paramètres » et « Entrée » sont égaux à APP-3. La structure du workflow hors code est égale à APP-3.

## 2. Les cinq suites livrées (rejouées)

| Suite | Résultat [V] |
|---|---|
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | 99 OK, 0 échec (95 + 4 ajoutés par C4) |
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` | 344 OK, 0 échec |
| `preparation\CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` | 32 OK, 0 échec |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` | 11 OK, 0 échec |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | 1366/1366 |

Commandes, un programme par appel :
- `C:\NILS\outils-externes\node-v22.22.3\node.exe <chemin complet du .js>`
- `& '<chemin complet du .ps1>'`

Les suites lancent elles-mêmes des sous-processus : `git show`, PowerShell et un serveur simulé sur 127.0.0.1.

## 3. Épreuves QUALYS

**Scripts** (dossier temporaire de la session) :
- `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\epreuves_app4_q2.js`, dérivé de `epreuves_app4_v3.js`, conservé intact ;
- `...\scratchpad\q2_reconstruire_tests.js`, pour la reconstruction du §1.

**Commande** : `node.exe <epreuves_app4_q2.js> C:\NILS\nils-engine\.worktrees\app4 <graine> <N>`.

**Résultats** [V] : 73 OK, 0 échec avec la graine 20261203 et N = 30 000, et 73 OK, 0 échec avec la graine 7 et N = 60 000.

**Valeurs de référence** : elles sont établies hors du code testé.
- La formule de l'entrée est `camp-<campagne>-<session>-<tour>`, celle d'APP-3 (`git show 63209ac`).
- Les valeurs sont celles de la table pour les profils mémoire : session nommée du contrat (`s-e1-a-f1`, `s-e1-v2-a-f1`, `s-e1-v2-a-f2`) et tour vérifié contre les sources SQL (Q1). Ce sont celles de la requête pour les autres profils.

| Bloc | Contenu | Résultat |
|---|---|---|
| Q0 | Référence APP-3, égalité des trois formes du code, empreintes par nœud, structure, registre ; reconstruction C3 de `preparer.js` | 7/7 |
| Q1 | Drapeaux des 5 profils ; trois jetons distincts ; table = M2_01 (l. 45 et 61) et V2 (l. 17 et 18) ; constantes synthétiques | 14/14 |
| **Q1-B2** (motif) | Pour chaque profil mémoire et 6 requêtes, dont des canaris, `s-e1-b-f1`, `s-e1-inconnue`, `s-e1-v2-b-f1` et les tours 1 à 200 : `client_msg_id` = campagne + session et tour **de la table** ; ni la session ni le tour de la requête dans aucun champ de l'entrée ; jeton absent du champ, avec et sans tirets. Les 7 profils sans mémoire (5 anciens et 2 CONV) gardent `client_msg_id`, la session et le tour de la requête. | 13/13 |
| Q2 | Balayage de 983 fichiers, valeurs non affichées. Voir le §5 (F-5). | 2/2 |
| Q3 | Requêtes aléatoires, 30 000 puis 60 000, avec 3 invariants ajoutés : `client_msg_id` mémoire = table, sans jeton, session de la requête absente ; `client_msg_id` des autres profils = requête. S'y ajoutent I1 à I6, B-2 (4 515 et 9 049 champs externes refusés), B-3 (identité à APP-3), B-4 et B-5. Tours mémoire : 907 et 1 837. | 2/2 par passage |
| Q4 | Expurgation sur les trois profils mémoire, comme dans QUAL-APP4 ; Mesurer est identique à APP-3 hors mémoire. Ajout : le registre d'un tour mémoire porte la session et le tour de la requête, sans `client_msg_id`. | 20/20 |
| Q5 | 15 mutations, avec le critère suivant : le témoin n'est pas signalé **et** le mutant l'est. Les 10 de QUAL-APP4, plus 5 sur C4 : recalcul retiré (retour à C3) ; session de la requête dans le champ ; tour de la requête dans le champ ; jeton ajouté au champ ; recalcul étendu à tous les profils. | 15/15 détectées |

Limites d'expurgation inchangées (B-6, déclarées) : les formes transformées et les préfixes de 30 caractères ou moins ne sont pas reconnus.

## 4. Conséquence de C4 : même `client_msg_id` par profil mémoire et par campagne

**Constat** [V Q1-B2] : tous les tours d'un même profil mémoire dans une même campagne portent le même `client_msg_id`. Le champ change avec la campagne. DEVOS le déclare au §11.

**Jugement** : non bloquant pour APP-4 dans son périmètre, le banc ; c'est une condition d'emploi.
- **Rien de neuf pour l'identité du tour** : la réservation est statique, donc `session_id` et `tour_id` de l'entrée étaient déjà constants avant C4 (QUAL-APP4 §5.2).
- **Conducteur** [V recherche] : dans les candidats v0.4.2-r et v0.4.2-r-RC, le champ figure deux fois, toutes deux à la ligne 69, sous la forme `client_msg_id: a.client_msg_id || null` (recopie). Aucun autre accès par ce nom. L'appelant l'envoie en chaîne `banc`, directement au conducteur, sans passer par la réception de l'orchestrateur. Le registre ne le conserve pas [V Q4].
- **Contrat** [V lecture] : `CONTRAT_ORDRE_CONVERSATIONNEL_ET_INTEGRITE_ECRITURES_v1.md`, l. 13, définit `client_msg_id` comme « unique par session (index partiel) ; sert à l'idempotence de la réception ». La valeur constante n'est donc pas une identité de message.
- **Condition d'emploi** (à consigner par ZEUS ; SECURITY peut la reprendre) : les profils mémoire d'APP-4 ne doivent jamais passer par une voie qui applique l'idempotence de réception sur `client_msg_id` (orchestrateur, `nils_orch_tours`). Sinon, chaque tour après le premier serait traité comme un doublon. Ce champ ne doit pas non plus servir à distinguer des tours dans l'analyse : il faut utiliser le registre, qui porte la session et le tour de la requête.
- [NV] Usage en aval de l'objet validé du conducteur, par exemple une propagation par copie d'objet ou une journalisation, et version réellement importée sur l'instance.
- [NV, antérieur à C4, hors motif] Effet d'un `tour_id` constant sur l'idempotence par tour de l'état de session (`deltas_appliques`) au cours de tours mémoire successifs. C'est à examiner avant d'en tirer une preuve M multi-tours.

## 5. F-5 : jetons de fixture contre la liste fermée (SEC-APP4-Q §2.3)

Le constat est [V] : balayage de 983 fichiers, formes avec et sans tirets, insensible à la casse, comptage par ligne, valeurs non affichées.
- **Liste §2.3** : 7 fichiers de patrimoine. Le nombre de lignes porteuses est conforme pour chacun (2, 2, 2, 2, 9, 9, 3), les 7 empreintes sont égales à celles de l'avis, et aucun jeton V2 n'y figure.
- **Lot** :
  - `preparer.js` : M2_01 à la l. 46, V2 aux l. 44 et 45 ;
  - `codes_noeuds_campagne.json` : l. 4 ;
  - `workflow_appelant_campagne.json` : l. 131 ;
  - deux scripts `V2_CARNET_01_application_*` : V2 aux l. 17 et 18, sans M2_01.
- **Aucun autre emplacement**, et aucun mélange entre M2_01 et V2.
- **Limite** : le constat porte sur l'arbre de la branche avant commit. F-5 se constate de nouveau sur `main` après fusion. Le balayage exclut `.git`, `.claude`, `etudes`, `qualification`, `node_modules` et les segments `reserve`, `scelle` et `restreint` (corpus présumés scellés).

## 6. Non exécuté, limites, écarts

- **Non exécuté** : SQL en PostgreSQL ; import ou publication n8n ; webhook réel ; appel de modèle ; lecture mémorielle réelle ; tests des conducteurs ; `-SimulationSeule` sur `CAMP-CONV-*` ; mutation des suites livrées (la détection de C4 est éprouvée par mes mutations Q5 ; l'échec des 3 tests neufs sur C3 est [D] DEVOS §11).
- **Lectures** :
  - **rapports et avis** : `QUAL-APP4.md`, `SEC-APP4-Q.md`, `E0-D1-D3_rapport.md` ;
  - **`preparer.js`** hors l. 44 à 46 ;
  - **fichiers non porteurs** : extraits `client_msg_id` de `tests_hors_ligne_app4.js`, lignes `tour_id` et `session_id` de `garde.js`, `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` ;
  - **recherches** sur `client_msg_id` dans les contrats et les candidats conducteurs, avec la seule ligne 69 tronquée ; l. 1 à 40 du contrat d'ordre conversationnel ;
  - **en-tête** de `SEC-APP4_avis.md` sur F-1 à F-6.
- Les valeurs de jeton ont transité dans la mémoire de mes scripts, jamais en sortie.
- **Écarts de méthode** :
  - deux exécutions préalables de mon script ont échoué à cause de l'épreuve, pas du candidat : session canari `x` trop courte, refusée par la garde (session de 3 caractères au moins), puis tours hors des bornes 1 à 200. J'ai corrigé le script et le rapport n'utilise que les passages complets ;
  - une copie `epreuves_app4_v4.js`, identique à v3, a été créée puis n'a pas servi.
- **Aucun refus d'outil.** J'ai fait trois remplacements de texte dans mon propre script par PowerShell (`[IO.File]`), sans toucher au candidat.
- **Notices injectées** (`claude-artifacts`, `computer-use`) : hors mandat, non suivies. Aucun outil `mcp__` appelé. Aucun accès à G:, Hermes, `etudes\ATLAS-E02`, un dossier restreint ou un corpus réservé.
- **Écritures** : ce rapport, ainsi que `epreuves_app4_q2.js`, `q2_reconstruire_tests.js` et `epreuves_app4_v4.js` dans le dossier temporaire de la session.

## 7. Suite proposée

1. **DEVOS** : commit F-1 par fichiers nommés (rapport §8).
2. **QUALYS ou SECURITY** : constater les empreintes du §1 sur le commit (F-2), puis rejouer les suites sur le résultat de fusion (F-4) et refaire le constat F-5 sur `main`.
3. **ZEUS** : consigner la condition d'emploi du §4 et celle de SEC-APP4-Q §1.3.
4. **Hors verdict** : remarque 1 de D-118 (E0-D3) ; réserve 1 de SEC-CARNET avant toute capture ; commentaire périmé de `V2_CARNET_03` ; point NV `deltas_appliques` avant toute preuve M multi-tours.
