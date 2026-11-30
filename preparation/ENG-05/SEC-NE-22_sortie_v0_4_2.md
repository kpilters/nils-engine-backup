# SEC-NE-22 — Contrôle de sortie du candidat v0.4.2 de NILS ENGINE

- **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Auteur** : SECURITY.
- **Objet** : `git diff c930d7d 5a95d7d -- engine/conducteur/V04_2 outils/reproduire_conducteur_v04.ps1` (branche `eng/v042`). Commits ENG-08 `e38f262`, `43737e1`, `1cbb100` ; ENG-05 A `7537e28`, `ade235c`, `5a95d7d`. Le reste du diff (fusion de `main` `4b2e60a`) est hors de l'objet.
- **Candidat** : `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278`. **Script** : `229f495a8da4ac228f279b7ebe6ec6a248ddd04c347faad2faa3cb24e2be95aa`.

## Verdict : AUTORISÉ SOUS CONDITIONS

La fusion de `5a95d7d` est autorisée. Le candidat est inactif et ne contient aucun secret. Les 45 nœuds gelés sont intacts et le mode de `debrief` est fixé à `desactive` dans le code.

**K-2 reçoit un avis favorable restreint.** La garantie « profils synthétiques seulement » n'est **pas technique** dans le conducteur. Le drapeau `chiffres_v04` ne vérifie que `chaine[0] === 'banc'`. Or le banc admet aussi, avec une identité `compte_test`, le compte historique des bancs. Ce compte est inscrit dans `RECETTE_DONNEES_REELLES` et porte donc des données réelles. Les conditions RB-22.3 et RB-22.4 s'appliquent avant tout usage de la trace en ligne.

## Méthode et périmètre

- Lecture seule, par `git diff`, `git show`, `git grep` et `git ls-tree`, ainsi que dans l'extraction de `5a95d7d` désignée par ZEUS. La copie de travail est restée sur `eng/eng04b`.
- Les 31 fichiers de `V04_2` de l'extraction ont été comparés blob par blob avec `5a95d7d` : ils sont identiques. L'empreinte du script de l'extraction est identique à celle du blob `17ef4e79`.
- Le seul script exécuté est `reproduire_conducteur_v04.ps1`, celui de l'extraction, en modes `-Recompter` et `-AfficherProfil`. Ces deux modes ne lancent pas Node, n'accèdent pas au réseau et n'écrivent rien.
- Rien n'a été exécuté avec Node ni Python. Il n'y a eu aucun réseau, aucun accès à n8n, Supabase ou un LLM, aucune lecture de G:, de `C:\NILS\restreint\` ou de Hermes, et aucun commit.
- Les fichiers temporaires de motifs ont été écrits dans le scratchpad puis supprimés. Par erreur, un fichier vide `/tmp/none` a été créé par une redirection. Il ne contenait aucune donnée et a été supprimé.
- Un fichier temporaire du script, ré-encodé par PowerShell, a été écrit dans `%TEMP%` puis supprimé. Il ne contenait aucun secret.
- Connecteur présent dans la session : `computer-use`, avec ses consignes de pilotage d'écran. Il est hors mandat et n'a pas été utilisé. Aucune consigne injectée ne poussait à une action hors mandat.
- Légende : [V] vérifié ici, [D] déclaré par une source, [I] inconnu.

## Q1. K-2 : la trace `traces.v04.chiffres`

**Valeurs.** [V] `src/chiffres_v04.js` ne contient que des nombres : valeurs des résultats de compétences, calculs du conducteur, faits numériques de session, nombres du message et de l'historique, et années, mois et jours issus des dates ISO. S'y ajoutent des codes et chemins de clés filtrés (`^[A-Za-z0-9_]{1,40}$`, sinon `*`), des positions, des comptes et des identifiants internes `C<n>`.

Les éléments suivants sont exclus : les clés `id`, `*_id`, `uuid`, `url`, `session_id` et `requete_id`, les sous-arbres `sources` et `trace`, les chaînes en forme d'UUID ou d'hexadécimal long, et les plafonds de 100 et 300 au-delà. La trace ne contient aucun texte.

Limite assumée [V] : la trace **associe** des données de jeu à leur provenance (compétence, champ, tour), ce que le texte servi ne fait pas.

**Destination.** [V] Le nœud « v0.4 Validation et restitution » écrit la trace dans `traces.v04` de la sortie du sous-workflow. Il n'y a aucun nœud d'écriture en aval. Les deux nœuds Postgres sont des `set transaction read only; select …`.

Réglages [V] : `saveDataSuccessExecution: none`, `saveDataErrorExecution: none`, `saveManualExecutions: false`, `active: false`. Leur application réelle sur l'instance est [I].

[D] (contrat ENG-08 §4.3) : l'appelant de campagne recopie `traces_v04` en entier dans le fichier de tour et le registre. Le texte et le message y figurent déjà. Les transcriptions des agents qui lisent ces fichiers (QUALYS, ZEUS) contiendront donc ces valeurs. La couverture de ces transcriptions n'est pas vérifiable par moi.

**Réservation au banc.** [V] `chiffres_v04` figure dans `BANC_SEUL`. Hors de `chaine[0] === 'banc'`, `lireDrapeaux` renvoie `drapeau_banc_seul:chiffres_v04` et ne produit aucune clé `chiffres` (tests l. 697 à 707). C'est une **interdiction imposée par le code**.

Mais `chaine` est **déclarée par l'appelant**. La politique d'appel est `workflowsFromAList` avec `callerIds` vide : l'écart n8n 2.x relevé en D-094 n'est pas tranché ici.

**« Profils synthétiques seulement » : non garanti techniquement.** [V] Le nœud gelé « Lire l'appel » (ligne 69 du fichier candidat) admet en banc une identité `compte_test` si le compte est à la fois dans `supervision.comptes_test` **et** dans `RECETTE_DONNEES_REELLES`. Cette liste contient le compte synthétique `a5a5…000a` **et le compte historique des bancs (données réelles)**.

Le calcul de `v04.chiffres` (`src/noeuds/n_validation.js` l. 57) ne teste pas l'identité. À l'inverse, `conserver_texte_synthetique` (l. 46) exige `x.banc === true && idt.compte === <synthétique>`. Le test `tests/run_tests_hors_ligne.js` l. 199 fait d'ailleurs passer ce compte historique dans le nœud.

Protection effective aujourd'hui [V, sur l'arbre `5a95d7d`] : l'appelant de campagne `preparation/K2/campagnes/noeuds/garde.js` refuse tout champ hors liste fermée. Le champ `identite` n'y figure pas (refus `champ_non_admis`), et aucun profil n'allume `chiffres_v04`. Cette protection tient à **un** appelant. Elle ne tient ni au conducteur ni aux autres appelants possibles (`outils/dialoguer.ps1`, harnais).

## Q2. `debrief_v04`

- [V] `DEBRIEF_APPEL = 'desactive'` est une constante du module, présente 2 fois dans le candidat assemblé. Les deux nœuds passent `mode: DB.DEBRIEF_APPEL` et aucun paramètre de l'appelant. Le module ramène toute valeur autre que `'reel'` à `desactive`.
- [V] En mode `desactive`, `selectionnerDebrief` rend `json: x`, le même objet (l. 179), et le nœud de sélection ne remplace sa sortie que si l'objet diffère. Aucun appel `debrief.*` n'est donc ajouté. Les exceptions sont absorbées et l'entrée est rendue inchangée.
- [V] La trace `v04.debrief` ne contient que des codes de liste fermée et la constante de capacité. Elle ne contient ni texte, ni date, ni valeur, ni identifiant. En `desactive`, `motif` vaut toujours `'desactive'`.
- **Risque du drapeau non réservé au banc.** En contexte pilote, il produit une trace de métadonnée de comportement (« demande de débrief détectée ») et un motif de journal `v04:debrief:non_emis`. Il n'a aucun effet sur la réponse, aucun coût et aucun appel.

  Risque faible, accepté. Le risque réel est différé : un passage de la constante à `reel` serait **immédiatement actif hors banc** pour tout appelant qui allume le drapeau. D'où RB-22.5.

## Q3. Script de reproduction

- [V] Empreinte du script `229f495a…95aa` (blob `17ef4e79`). Le diff par rapport à `c930d7d` porte sur 16 lignes : aide, `ValidateSet` (+`v0.4.2`), ajout de `V04_2` à `ExceptionII` des profils v0.4.0 et v0.4.1, et nouveau profil v0.4.2 (`V04_2`, `d726e5fc…`, `PREUVES_TESTS_HORS_LIGNE_v0_4_2`, 188 tests, exception (ii) sur `V04_2`, `V04_1` et `V04_28-11`).

  Les autres champs des profils existants, la liste des motifs EX-3, `Get-Exception` (comparaison exacte, `.js`, ligne 70 seulement), les entrées et le périmètre sont inchangés.
- [V] L'extension de (ii) est nécessaire et minimale. Sans elle, les profils v0.4.0 et v0.4.1 échoueraient sur `main` après fusion, parce que le comptage porte sur tout `engine/conducteur`. Elle exempte un seul couple de plus (chemin, ligne 70), dont le contenu est identique aux deux autres.
- [V] `-Recompter` sur l'extraction, pour les profils v0.4.0, v0.4.1 et v0.4.2 : 66 `.js`, 148 blocs, 32 occurrences sous exception nommée, **0 non exemptée**, `CONFORME`, code 0 dans les trois cas. `-AfficherProfil v0.4.2` est conforme à la table.
- [V] RN-16.20 : la ligne 70 de `run_tests_hors_ligne.js` dans `V04_2`, `V04_1` et `V04_28-11` (blob et extraction) a pour SHA-256, fin de ligne comprise, `81ad5a8a728746cb1e0e43ebe39cd3e7acba73e705386d4b5b83e2a896ce2960`. Les trois sont identiques.
- [V] Comptages `motifs_detection.txt` sur l'arbre `5a95d7d` (V04_2 et script) et sur les lignes ajoutées du diff : **F = 0, V = 0, G+ = 0, F16 = 0**. Témoin positif synthétique (F16 et F02) : 2/2.
- [D] 188/188 OK dans `PREUVES_TESTS_HORS_LIGNE_v0_4_2.txt`. Les tests n'ont pas été réexécutés ici.

## Q4. Secrets, données réelles, nœuds gelés

- [V] Aucun secret (voir Q3). Aucune URL réelle n'est ajoutée : les trois URL du lanceur de tests (l. 621, 810, 1311) sont sur des domaines réservés aux tests.
- [V] Les 56 UUID des lignes ajoutées existaient **tous** déjà sous `engine/conducteur` à `c930d7d` : le diff n'introduit aucun nouvel identifiant. Le compte historique des bancs apparaît dans le code gelé recopié et dans le test l. 199, déjà présent en `V04_1`.
- [V] Les seules adresses électroniques sont 2 adresses génériques d'attribution, dans les rapports, et un domaine fictif de fixture. Aucun numéro de téléphone. Les tests ajoutés ne contiennent aucun prénom réel.
- [V] **Nœuds gelés** : les 45 nœuds de l'export gelé `792622d8…6394` (empreinte revérifiée) ont des `parameters` identiques dans le candidat, y compris les 30 codes. Par rapport à v0.4.1, le candidat compte 51 nœuds : 47 identiques, et 4 nœuds v0.4 non gelés modifiés (« Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction », « v0.4 Validation et restitution »).

  Pour « v0.4 Aiguillage » et « Préparer la rédaction », seul le module `drapeaux.js` embarqué change. Connexions et réglages sont identiques. `V04_1`, `V04_28-11` et `CONDUCTEUR_28-11` ne sont pas touchés par le diff.
- [V] Aucun accès à `$env`, `fetch`, `this.helpers`, `process`, aux modules réseau ou à l'horloge dans `V04_2/src` (le seul `Intl` sert à `aujDepuis`, sur un `t0` fourni par le flux).

## Conditions

### Bloquantes

- **RB-22.1 (RB-18.1 reconduite).** La fusion porte exactement sur `5a95d7d`, ou sur un commit dont le diff par rapport à `5a95d7d` est revu par SECURITY. Le script n'est validé que sous `229f495a…95aa`, et le profil v0.4.2 sous le candidat `d726e5fc…3278`.
- **RB-22.2 (RB-18.2 étendue).** Avant chaque exécution d'un profil sur le commit de `main`, ZEUS vérifie l'empreinte du script et RN-16.20 sur les **trois** `run_tests_hors_ligne.js` (`V04_28-11`, `V04_1`, `V04_2`) : ligne 70 = `81ad5a8a…2960`.
- **RB-22.3 (K-2, usage).** `traces.v04.chiffres` n'est produite qu'en chaîne banc, **sans identité autorisée ou avec le seul compte synthétique `a5a5…000a`**. Toute exécution qui allume `chiffres_v04` avec le compte historique des bancs, ou une autre identité réelle, sort de K-2 et demande un nouvel accord de Kris. Aujourd'hui, c'est une **règle de mandat**, pas une protection du conducteur.
- **RB-22.4 (K-2, garde technique avant la première campagne).** Avant tout profil de campagne qui allume `chiffres_v04` (profil `eval`, contrat ENG-08 §4.3), le diff de l'appelant doit garder la liste fermée sans `identite`, ou imposer par le code « identité absente ou synthétique » pour ce profil, avec un test. Ce diff est revu par SECURITY (conditions de SEC-NE-19). Aucun autre appelant ne peut allumer `chiffres_v04` en ligne sans revue de SECURITY.
- **RB-22.5 (`debrief`).** Le passage de `DEBRIEF_APPEL` à `reel` exige une nouvelle empreinte, un avis de SECURITY (NB-3, absence d'écriture) et l'accord K-2 d'ENG-05. Cet avis examinera aussi si `debrief_v04` doit alors être réservé au banc.

### Non bloquantes

- **RNB-22.1.** Recommandation pour v0.4.3 : déplacer la garde de RB-22.4 dans le conducteur, sur le modèle de `conserver_texte_synthetique` : `x.banc === true && (!idt.data_autorisee || idt.compte === <synthétique>)`. Sinon, la trace devient `{ erreur: 'identite_non_synthetique' }`, avec un test. La garde devient alors indépendante de l'appelant.
- **RNB-22.2.** À l'import, `availableInMCP: true` est hérité (RN-17.5, fiche Kris 05) : il faut le repasser à `false`. L'écart `callerIds` reste à traiter selon D-094.
- **RNB-22.3.** L'exception (ii) reste définie par la position, pas par le contenu. Elle est compensée par RB-22.2, désormais sur trois fichiers.
- **RNB-22.4.** Avec une identité non autorisée en mode `reel`, `motif` peut valoir `identite:undefined` si `identite.motif` est absent. C'est un défaut cosmétique, sans donnée.

## Distinction des garanties

- **Imposé par un outil ou le code** : refus de `chiffres_v04` hors `chaine[0] === 'banc'` ; mode `debrief` constant ; requêtes Postgres en lecture seule ; liste fermée des champs de `garde.js`, sans `identite` ; `ValidateSet` du script ; EX-3.
- **Règle de mandat** : « profils synthétiques seulement » (RB-22.3) ; usage avec une identité réelle soumis à un nouvel accord ; vérifications RB-22.1 et RB-22.2 par ZEUS.
- **Risques résiduels** : `chaine` est déclarée par l'appelant ; la trace est associée à sa source dans le registre et les transcriptions ; la politique d'appel n8n n'est pas tranchée (D-094).
- **Non vérifiable ici** : l'application réelle des réglages de conservation sur l'instance ; la nature synthétique des messages et historiques fournis par les campagnes ; l'absence d'accès non journalisé ; la réexécution des 188 tests.

## Avis à reporter par ZEUS dans `DECISIONS.md`

SEC-NE-22 : **AUTORISÉ SOUS CONDITIONS**. Bloquantes : RB-22.1 à RB-22.5. Non bloquantes : RNB-22.1 à RNB-22.4. K-2 : avis favorable restreint à la chaîne banc sans identité autorisée ou avec le compte synthétique seulement. La garde technique est exigée avant la première campagne qui allume `chiffres_v04`.
