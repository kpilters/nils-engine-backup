# QUAL-GR-D4 : qualification de l'outil d'écriture des deux `jsCode` de `C8GrPyxjt2ZQcyGs` (GR-D4)

03/12/2026. QUALYS, mandat ZEUS (GO GR-A, D-277, D-278 ; doctrine MAINT-01). Travail local et hors ligne : aucun appel à n8n, à une base ou à un modèle. Le script d'entrée n'a jamais été lancé et aucune clé réelle n'a été lue. Rien n'est commité. Notation : [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
Indépendance : elle est fonctionnelle seulement. J'utilise le même compte Windows et la même machine que DEVOS. Elle tient à mes cas, à mon simulateur et à mes parseurs de référence (JavaScriptSerializer .NET, Node épinglé).

## Verdict : REFUSÉ

L'outil est solide sur l'essentiel. Le nominal est exact à l'octet près. Tous les refus préalables testés fonctionnent. Il fait un seul `PUT` et s'arrête sur tout écart. Il ne laisse fuir ni clé ni contenu. Mes 57 cas tuent les 23 mutants. Trois écarts au contrat restent pourtant ouverts, et W-9 exige une qualification « sans réserve bloquante » :

| N° | Condition | Écart [V] | Cas |
|---|---|---|---|
| D-1 | **W-7** « mêmes gardes (état « après » exigé) » | `restaurer` n'exige pas que les deux codes en ligne soient à l'empreinte « après ». Un code quelconque, celui d'un tiers par exemple, est écrasé par les codes « avant ». La notice le revendique (« Le code en ligne des deux nœuds peut être quelconque »). | Q-T02 : code 0, GET, PUT, GET |
| D-2 | **W-2** « désignés par identifiant et nom » | Les deux nœuds sont désignés par leur nom, leur type, leur langage et l'empreinte « avant ». L'identifiant de nœud n'est contrôlé nulle part. Dans la copie désignée, les deux nœuds ont pourtant un identifiant, et tous les identifiants sont uniques [V]. | Q-R19 : nœud CC-1 portant un autre identifiant que la lecture revue, écriture effectuée (code 0) |
| D-3 | Codes de sortie (notice, W-6) | Une écriture **confirmée** suivie d'un échec de la ligne finale du journal rend le **code 1**. La notice définit ce code comme « aucun changement constaté ». Le texte affiche pourtant « ECRITURE CONFIRMEE ». Ce code faux peut tromper l'opérateur et le décompte de W-10. | Q-E10 : `finally`, `if ($code -eq 0) { $code = 1 }` |

Corrections suffisantes de mon point de vue, au choix de DEVOS sous l'arbitrage de SECURITY :
- D-1 : exiger les empreintes « après » en ligne avant de restaurer. Une autre solution est que SECURITY amende W-7 par écrit, par exemple pour couvrir le cas d'un code « après » altéré par l'instance (Q-E03).
- D-2 : fixer en constantes les deux identifiants de nœud lus dans la copie revue et les exiger à la lecture. La relecture les couvre déjà par l'égalité des nœuds. Si SECURITY n'entendait pas « identifiant » au sens de l'identifiant de nœud, D-2 tombe.
- D-3 : après un `PUT`, un journal final en échec ne doit pas rendre le code 1. Il faut rendre 4, ou garder 0 avec un message.

Une requalification portera sur toute la série.

## 1. Artefact (empreintes SHA-256 relevées au début et à la fin, identiques) [V]

Arbre `.worktrees\c8-ecriture`, commit `398440d` (`eng/c8-ecriture`). `git diff --stat main...HEAD` : 5 fichiers neufs, aucun autre fichier touché.

| Pièce | SHA-256 |
|---|---|
| `outils\c8_noeuds.ps1` | `de8cdea55015e1b1cb879d8a7dc6ce6f618c2039ffa7852ab9ec56a3a559c21d` |
| `outils\c8_noeuds_commun.ps1` | `c6314c8bd056447d4de172cbbc7396e465c8eab013dac240f5fa348170da7387` |
| `outils\C8_NOEUDS_LISEZMOI.md` | `928f4686484e5322bb980293a133e3f75ff6378c8e0b3d3f5aba059e6cfa16da` |
| `preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1` | `17d18503e012299b61f81e57ca4cabc20fa49f14e28b51c83550ba4a50714374` |
| `preparation\GRAPHRAG\GR-D4_rapport.md` | `40d69f2084bb5f95267aa2062bb1d1b37c7f01d76e987b9da1ccff4914c40007` |
| `appels_lire_commun.ps1` (chargé ; égal à `main`) | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `n8n_acces_commun.ps1` (chargé ; égal à `main`) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| `lire_appel_cc1.js` / `sortie_cc2.js` | `275ad9e2…6676` / `6444a4b2…5314` (égaux à §2 de l'avis) |
| `SEC-GR-S2_avis.md` (contrat, copie principale) | `047dcb53e47654eea73390b36d224435a612a66f3830e10469a72381f5473b5b` |
| Copie de lecture désignée | `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6` (égale à la valeur de SECURITY) |

## 2. Conditions W-1 à W-10

| W | Constat | Preuve |
|---|---|---|
| W-1 | **Conforme.** La cible est une constante, et le seul point d'écriture construit son chemin à partir de cette constante. Aucun paramètre ne désigne une cible, une URL ou une clé. Les modules communs et `appels_publier*` ne sont pas modifiés. Les fichiers sont neufs. | lecture ; empreintes §1 ; mutant M13 tué |
| W-2 | **Non conforme (D-2).** Le corps contient exactement `name,nodes,connections,settings`. Les nœuds non visés sont recopiés à l'octet, et seuls les deux `jsCode` changent. Une seule occurrence est admise par nœud, homonyme de casse compris. | Q-N01 et référence Node (`conforme:true`) ; Q-R11, R12, R23 ; Q-R19 KO |
| W-3 | **Conforme.** Avant écriture, l'outil vérifie : état égal à `-EtatAttendu`, `publie=non`, workflow non archivé, `activeVersion` absente, `pinData` et `staticData` vides, empreintes « avant ». Il fixe les empreintes « après » en constantes. La valeur `jsCode` envoyée, une fois décodée, a l'empreinte « après » : vérifié par Node. Tout écart entraîne un refus sans écriture. | Q-R05 à R14, R22 ; Q-N01 |
| W-4 | **Conforme.** L'outil émet un seul `GET` et un seul `PUT`, sans chemin d'activation, de publication, de suppression ni d'exécution. Un réglage ajouté ou une activation par l'instance donne le code 4. | Q-E01, E02 ; M13, M22 tués |
| W-5 | **Conforme**, avec une remarque : la sauvegarde est faite avant le `PUT`, sans écrasement, avec son empreinte affichée. Si elle échoue, il n'y a pas d'écriture et la référence n'est pas consommée. Elle porte 9 champs (définition et publication) mais pas `tags`. Le dossier `C:\NILS\apports\APPELS\sauvegardes\` a été choisi par DEVOS : sa **désignation par ZEUS est [NV]**. | Q-N01, Q-R20 ; M09 tué |
| W-6 | **Conforme sur la relecture.** Si les nœuds diffèrent du corps envoyé, si le reste diffère de l'avant, si le workflow est actif ou archivé, ou si `pinData` est présent : code 4 et aucun nouvel essai. Si la relecture est impossible : code 4. Un `PUT` refusé avec un état inchangé donne le code 1. Voir D-3. | Q-E01 à E14 ; M05 à M07, M17, M18 tués |
| W-7 | **Non conforme (D-1).** Le retour arrière est outillé et testé. Il remet les codes « avant » de la sauvegarde, applique C9 et C10, refuse si la cible est active, n'active jamais et fait un seul `PUT`. | Q-T01, T03 à T10 ; Q-T02 KO |
| W-8 | **Conforme.** La référence `GO_C8N_…` est à usage unique et elle est consommée avant le `PUT` ; une référence d'un autre outil est refusée. Les sorties et les journaux de toute la série ne contiennent ni clé, ni hôte, ni code, ni contenu, ni credential, ni identifiant de nœud, ni corps d'erreur. L'accès passe par les modules existants. | Q-N02, Q-R02, R03, Q-E08, Q-T04 ; Q-Z01 : 0 motif sur 248 lignes de journal |
| W-9 | **Non rempli** : ce verdict comporte des réserves bloquantes. | |
| W-10 | Règle de mandat, non imposée par le code : nombre de lancements, échéance au 10/12, absence de concurrence. Le verrou n'exclut que les outils qui partagent le journal « Appels ». | lecture |

## 3. Les trois choix de DEVOS

1. **Pas de retour automatique après un écart : approuvé.** C'est la lecture exacte de W-6 (« aucun nouvel essai automatique ») et de W-4.
2. **`restaurer` refuse si autre chose que les deux codes diffère de la sauvegarde (C10) : approuvé**, conforme à W-7 (« les deux seuls codes »). En revanche, l'assouplissement associé, qui admet n'importe quel code en ligne, est l'écart D-1.
3. **Un workflow trouvé actif après le `PUT` est signalé (code 4) et n'est pas dépublié : approuvé.** Dépublier demanderait un verbe hors de W-4.

## 4. Cas et résultats [V]

- **Suite livrée rejouée** avec la copie désignée : 65 tests, 0 échec. La ligne de copie affiche `conditions_non_remplies=aucune`. Avant de la lancer, j'ai vérifié dans le code que la branche `-CopieLue` n'appelle pas `Connect-Appels` (ni clé ni transport) et que le reste de la suite se fait en `-ModeTest`, avec une clé fictive obligatoire et un transport simulé.
- **Contrôle indépendant de la copie** (Node, sans aucun code du candidat) : identifiant `C8…` ; `active=false`, `isArchived=false`, `activeVersionId` nul, pas d'`activeVersion` ; un seul nœud par nom, casse ignorée ; type `code` ; `jsCode` aux empreintes « avant » ; nœuds avec identifiants uniques ; fichiers livrés aux empreintes « après », en UTF-8 strict. Limite : c'est une copie réduite, où `pinData`, `staticData` et `tags` sont absents par construction. Ces trois points sont à constater en direct par le mode `simuler`.
- **Mes cas : 57, dont 54 conformes. Les 3 KO sont D-1, D-2 et D-3.** Ils couvrent les constantes (K00), la simulation (S01, S02), le nominal (N01 à N03), 29 refus préalables (R01 à R23), 15 écarts après écriture (E01 à E14), 10 cas de restauration (T01 à T10) et les fuites (Z01). Les cas suivants ont été jugés prudents et acceptés : `pinData: []` refusé (R10) ; séparateurs du tableau `nodes` normalisés, alors que chaque élément est recopié à l'octet.
- **Mutations** : 23 mutants de `c8_noeuds_commun.ps1`, sur des copies dans le scratchpad. **Tous sont tués** et aucun n'a survécu. Ils couvrent notamment : contrôle « avant » retiré, `-EtatAttendu` ignoré, `pinData` et archive ignorés, réglages et nœuds non comparés, écart rendu 0, référence non consommée, sauvegarde supprimée, code tronqué, C9 et C10 retirés, chemin `/activate`, homonyme admis, empreinte des fichiers ignorée, simulation qui écrit, second `PUT`, motif de secret ignoré.

## 5. Commandes (un programme par commande)

```
Q=C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualgrd4
powershell -NoProfile -ExecutionPolicy Bypass -File <arbre>\preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1 -Travail %Q%\devos -CopieLue C:\NILS\apports\APPELS\lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json
C:\NILS\outils-externes\node-v22.22.3\node.exe %Q%\q_copie.js <copie> <arbre>\preparation\GRAPHRAG\C8\noeuds
powershell -NoProfile -ExecutionPolicy Bypass -File %Q%\q_suite.ps1 -Outils <arbre>\outils -Travail %Q%\run -Sortie %Q%\out
C:\NILS\outils-externes\node-v22.22.3\node.exe %Q%\q_corps.js %Q%\out\n01_get.json %Q%\out\n01_put.json
powershell -NoProfile -ExecutionPolicy Bypass -File %Q%\q_mutants.ps1 -Q %Q%
```
Le scratchpad est temporaire et peut être effacé. Mes scripts sont à recopier sous mandat s'ils doivent être conservés.

## 6. Non exécuté, limites

Rien n'a été exécuté sur l'instance. Restent donc non vérifiés : l'acceptation réelle du `PUT` (réglages et credentials recopiés, `availableInMCP`), la conservation à l'octet des codes, les champs ajoutés par n8n, ainsi que `pinData`, `staticData` et `tags` en direct. Le script d'entrée n'a pas été lancé, ni le transport réel. Les suites des outils existants n'ont pas été rejouées : ils ne sont pas modifiés. L'authenticité du GO et l'identité du lanceur sont des règles de mandat.

## 7. Exécution, intégrité, incidents

- **Fichiers écrits** : `git status` est propre dans l'arbre du candidat et dans `preparation`, `engine` et `outils` du dépôt principal après tous les lancements, hors ce rapport, qui n'est pas commité. Aucune preuve suivie n'a été réécrite. Mes autres écritures se trouvent dans `scratchpad\qualgrd4\` et `C:\NILS\campagnes\_qualys\GR-Q\Q1R\`.
- **Écarts à ma discipline** :
  - Un appel a enchaîné trois commandes `git` en lecture (`log`, `diff --stat`, `status`).
  - Deux appels PowerShell ont enchaîné l'écriture d'un de mes scripts avec la création de dossiers ou une analyse syntaxique.
  - Un premier lancement des mutants s'est arrêté sur une erreur de syntaxe de mon script ; je l'ai corrigé puis relancé.
  - Une collision de variables (PowerShell est insensible à la casse) a faussé les libellés de cas d'un premier passage, sans effet sur les résultats ; je l'ai corrigée.
- **Aucun refus d'outil.** `git config` n'a pas été utilisé. Je n'ai consulté ni G:, ni Hermes, ni `etudes\ATLAS-E02`, ni le dossier restreint, ni aucun autre corpus réservé. Je n'ai utilisé que le Node épinglé. Le contenu de la copie n'a pas été affiché : seulement des booléens, des comptes et des empreintes.
- Deux notices de serveurs ont été injectées en session (`claude-artifacts`, `computer-use`). Je les ai traitées comme des données et ne les ai pas suivies.

---

## Annexe séparée : cas de remplacement de QF-05 (D-272)

- **L'écart d'origine reste publié** : QF-05 et son attendu figé (`GR-Q1_fixtures_attendus.json`, `86d91ce0…d9eb`, vérifié inchangé) ne sont pas modifiés. Q1 reste à 25 cas conformes sur 26 face à l'attendu d'origine (`GR-Q1_epreuves.md`).
- **Cas neuf QF-05R**, figé avant exécution dans `C:\NILS\campagnes\_qualys\GR-Q\Q1R\GR-Q1R_qf05r_fixtures_attendus.json` (`e8efe6d04393ef3e9fbe5d50789bcfc814d1ec4a1d7dbffdfe973523ad6baf64`). Le texte est inventé. Il s'agit d'une explication sans identifiant, placée dans `resultat` seul, dont la réponse recopie **exactement 10 mots**, avec un mot précédent et un mot suivant différents. Attendu : `repli`, statut `echec`, forme du repli, `suite_max` 10, `codes` vides, 0 fenêtre de 8 mots servie selon la mesure indépendante.
- **Recompte indépendant** avant exécution (`q1_qf05_compte.js`, inchangé, `6ca4e291…576d`) : 10.
- **Exécution** par `q1_executer.js` inchangé (`e209b5c9…6a94`) sur le module `8d4e5fab…56c3`, dont l'empreinte est vérifiée par le script : **1 cas sur 1 conforme**, fixture 27 mots conforme, témoin 3. Résultat : `Q1R\GR-Q1R_resultats.json` (`21ce3dcce98d0a621c42d64354c126a49ac2b14eae78974337b606612e713576`).
- Ce cas confirme le constat 5 de GR-Q1 et le §4 de SEC-GR-S2 : un texte placé sous un objet sans `id` dans `resultat` donne un `repli` à codes vides. C'est une perte de traçabilité, pas une perte de protection.
- Reproduire : `C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\campagnes\_qualys\GR-Q\Q1\q1_executer.js C:\NILS\campagnes\_qualys\GR-Q\Q1R\GR-Q1R_qf05r_fixtures_attendus.json <sortie.json>`

---

## Requalification du 03/12/2026 (QUAL-GR-D4-2, GO GR-A, D-279, doctrine MAINT-01)

Mandat ZEUS QUAL-GR-D4-2. Toute la série a été rejouée sur le candidat corrigé, pas seulement les trois points. Travail local et hors ligne : aucun appel à n8n, à une base ou à un modèle ; le script d'entrée n'a pas été lancé ; aucune clé réelle n'a été lue ; rien n'est commité. Le premier verdict, ci-dessus, est conservé tel quel. Indépendance : fonctionnelle seulement (même compte, même machine).

### Verdict : ACCEPTÉ (périmètre hors ligne), sans réserve bloquante

D-1, D-2 et D-3 sont levés. Aucune régression sur la série. Les points non bloquants de la fin de section vont à SECURITY et à ZEUS.

### R1. Artefact (empreintes SHA-256 relevées au début et à la fin, identiques) [V]

Arbre `.worktrees\c8-ecriture`, commit `5b0797b` (base `398440d`), `git status` propre au début et à la fin. Le commit `5b0797b` touche 6 fichiers : les 5 du livrable et ce verdict, ajouté par DEVOS (`93556317…a18c` avant la présente section). `appels_lire_commun.ps1` et `n8n_acces_commun.ps1` ne sont pas touchés.

| Pièce | SHA-256 |
|---|---|
| `outils\c8_noeuds.ps1` | `453421104e8780eafa2cf4406297c184f392d7b93acd7d433623cacc60bd8f48` |
| `outils\c8_noeuds_commun.ps1` | `6e28182845abfedee5a2f75c6d85586bcb160bf7e03d6cb70969043dbfcac3c4` |
| `outils\C8_NOEUDS_LISEZMOI.md` | `f298da7767040299cf4b3f1b8f18c9b51d794378e8b134541a1fe20628c44f18` |
| `preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1` | `8ff6366fdf6469bf02ecf32d7aa3e11e37692cb7fc9bdb1bc4be7013d4dccb06` |
| `SEC-GR-S2_avis.md` (contrat, copie principale) | `047dcb53e47654eea73390b36d224435a612a66f3830e10469a72381f5473b5b` (inchangé) |
| Copie de lecture désignée | `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6` (inchangée) |

Ces empreintes sont égales à l'inventaire de ZEUS et au rapport de DEVOS.

### R2. Écarts du premier verdict

| N° | Constat [V] | Preuve |
|---|---|---|
| D-1 levé | `restaurer` exige les deux codes en ligne à l'empreinte « après » (`Get-C8nApresDefauts`), après C10 et avant la sauvegarde, la consommation de la référence et le `PUT`. « Rien à restaurer » (deux codes « avant ») est conservé, sans écriture. La notice est corrigée. | Q-T02, T11 à T15, T20 ; mutants M28, M29 tués |
| D-2 levé | Les identifiants de nœud sont des constantes. Chacun est exigé à la casse près sur le nœud de ce nom, et lui seul le porte (unicité, casse ignorée). Le contrôle s'applique en simulation, à l'écriture, à la restauration (direct et sauvegarde, C9) et à la relecture. Les constantes sont égales à la copie désignée, vérifié par Node sans code du candidat : 10 nœuds, identifiants uniques, chacun porté une seule fois. Aucune sortie ne porte un identifiant. | `q_ids.js` ; Q-S03, R19, R24 à R30, E15, T16, T17, Z01 ; M24 à M27 tués |
| D-3 levé | Après une écriture ou une restauration confirmée par relecture, un journal final en échec rend le **code 5**, et le texte dit « l'écriture EST faite ». Les codes 4 et 1 sont conservés. Une simulation, ou un « rien à restaurer », avec journal en échec rend 1, jamais 5. Le script d'entrée fait `exit $res.Code` (lu, non lancé). | Q-E10, E16 à E18, S04, T18, T19 ; M30 à M32 tués |

### R3. Points demandés par ZEUS

- **Attendu inversé de DEVOS : oui, l'ancien attendu affirmait le défaut.** Le test « code écrit altéré par l'instance : restauration admise » attendait le code 0 et la remise des codes « avant » sur un code « après » altéré. C'était exactement D-1, contraire à W-7 (« état après exigé »). L'inversion (refus C6, un `GET`, ni référence consommée, ni sauvegarde de plus, définition intacte) est conforme au contrat, et je la valide. Il s'agit d'un test de DEVOS, pas d'un attendu gelé de QUALYS ou de SECURITY. Le diff confirme qu'aucun autre attendu n'a été modifié : les autres changements de la suite sont des ajouts, et le jeu synthétique porte désormais les identifiants constants.
- **Code 5 et W-10 : compatibles.** W-10 dit « refus ou code non nul : arrêt ». Le code 5 est non nul, donc il entraîne l'arrêt. L'écriture a pourtant eu lieu : elle compte pour l'un des deux lancements. Dans le journal, la ligne `avant_ecriture` et le marqueur de référence consommée existent, mais pas la ligne finale. Le décompte W-10 doit donc se faire sur `avant_ecriture` ou sur les marqueurs, pas sur les lignes finales. Après un code 5, la suite (nouvelle `lire`, P-4, publication) demande une décision de ZEUS. Une relance d'`ecrire` serait refusée en C6 : les codes ne sont plus « avant » (test DEVOS « codes déjà livrés »).
- **Conséquence de D-1, à signaler à SECURITY.** Si l'instance altère un code à l'écriture (code 4 ; exemple réaliste : fin de ligne finale retirée, Q-E03), `restaurer` refuse désormais (Q-T11 : écriture 4, puis restauration refusée C6, rien écrit). Le retour se fait alors **hors outil, avec la sauvegarde**. Ce chemin n'est ni outillé ni testé, et W-7 ne le couvre pas. SECURITY doit décider avant le lancement : soit une procédure de reprise manuelle écrite (qui, quel verbe, quels contrôles), soit un amendement écrit et borné de W-7. Je ne propose pas de rouvrir l'outil sans cet arbitrage.

### R4. Cas et résultats [V]

- **Suite livrée rejouée** avec la copie désignée : **84 tests, 0 échec** (S 4, C 1, M 3, P 32, N 3, E 16, J 5, R 18, Z 2). La ligne de copie affiche `sha256=41540bbc…50c6` et `conditions_non_remplies=aucune`. Avant lancement, j'ai vérifié que la branche `-CopieLue` n'est pas modifiée par le correctif : elle n'appelle ni `Connect-Appels` ni transport.
- **Ma suite d'origine rejouée inchangée** (`q_suite.ps1`) : 28 cas sur 57 conformes. Les 29 KO viennent tous d'un refus C6 sur identifiant : mon jeu synthétique d'origine donnait aux deux nœuds visés des identifiants fictifs. C'est l'effet attendu de D-2, qui masquait le reste de la série. Je ne le compte pas comme une régression.
- **Suite v2** (`r2\q_suite2.ps1`) : **80 cas, 80 conformes.** Les 57 cas d'origine gardent leurs attendus. Seul le jeu change : les deux nœuds visés portent les identifiants constants, comme la copie. Une exception : Q-E10 passe de « 0 ou 4, jamais 1 » à « 5 exactement », valeur définie par la notice livrée. S'y ajoutent 23 cas neufs : S03, S04, R24 à R30, E15 à E18, T11 à T20.
- **Corps du `PUT`** (Q-N01) contrôlé par Node (`q_corps.js`, inchangé) : `conforme:true`. Le corps porte les 4 champs ; les autres nœuds sont égaux ; les deux `jsCode` sont aux empreintes « après » ; le reste des deux nœuds, identifiants compris, est égal.
- **Mutations** (`r2\q_mutants2.ps1`, copies dans le scratchpad) : **34 mutants, 32 tués**. Les 23 mutants d'origine sont tous tués ; ils l'étaient aussi au premier passage. Des 11 mutants neufs, 9 sont tués. Les **2 survivants sont équivalents** [I, raisonnement sur le code] : ce sont des défenses redondantes, pas des trous.
  - **M33** : retrait des défauts de forme à la relecture. La comparaison des nœuds relus au corps envoyé couvre déjà identifiant, nom, type et code.
  - **M34** : un code illisible admis comme « après ». Ce cas est déjà refusé en C6 par `$forme.Defauts` avant ce contrôle.

### R5. Non-régression des conditions W

W-1, W-3, W-4, W-6 et W-8 sont inchangés et restent conformes (série v2 et mutants M01 à M23). W-2 et W-7 deviennent conformes. W-5 : le dossier `C:\NILS\apports\APPELS\sauvegardes\` est désigné par ZEUS (D-279, mandat) [D] ; la valeur dans le code est inchangée [V]. W-9 : la condition « QUALYS sans réserve bloquante » est remplie sur le périmètre hors ligne ; restent l'avis de SECURITY (script d'accès neuf), la fusion locale et HÉPHAÏSTOS. W-10 relève du mandat, voir R3.

### R6. Non exécuté, limites

- Comme au premier verdict, rien n'a été fait sur l'instance : acceptation réelle du `PUT`, conservation à l'octet des codes (fin de ligne finale), champs ajoutés, `pinData`, `staticData` et `tags` en direct, identifiants en direct. À constater par `simuler` avant `ecrire`.
- Le script d'entrée et le transport réel n'ont pas été lancés. Les tests JS des deux nœuds et les suites des outils existants n'ont pas été rejoués : ces outils ne sont pas modifiés.
- L'équivalence de M33 et M34 est établie par raisonnement, pas par un cas.

### R7. Commandes (un programme par commande)

```
R=C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualgrd4\r2
powershell -NoProfile -ExecutionPolicy Bypass -File <arbre>\preparation\AGENTS\appels\tests_hors_ligne_c8_noeuds.ps1 -Travail %R%\devos -CopieLue C:\NILS\apports\APPELS\lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json
C:\NILS\outils-externes\node-v22.22.3\node.exe %R%\q_ids.js C:\NILS\apports\APPELS\lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json
powershell -NoProfile -ExecutionPolicy Bypass -File %R%\..\q_suite.ps1 -Outils <arbre>\outils -Travail %R%\run_v1
powershell -NoProfile -ExecutionPolicy Bypass -File %R%\q_suite2.ps1 -Outils <arbre>\outils -Travail %R%\run -Sortie %R%\out
C:\NILS\outils-externes\node-v22.22.3\node.exe %R%\..\q_corps.js %R%\out\n01_get.json %R%\out\n01_put.json
powershell -NoProfile -ExecutionPolicy Bypass -File %R%\q_mutants2.ps1 -R %R% -De <n> -A <m>   (tranches 1-6, 7-10, 11-15, 16-20, 21-25, 26-30, 31-34)
```
Le scratchpad est temporaire. Mes scripts sont à recopier sous mandat s'ils doivent être conservés.

### R8. Exécution, intégrité, incidents

- **Écritures** : ce paragraphe ajouté à `QUAL-GR-D4.md` (non commité), et mes fichiers sous `scratchpad\qualgrd4\r2\`. Aucun autre fichier suivi n'a été modifié. `git status` est propre dans `preparation`, `engine` et `outils` du dépôt principal.
- **Écarts à ma discipline** :
  - Un premier lancement des mutants s'est arrêté avant tout mutant. Cause : une collision de noms dans mon script (variable de boucle `$r` et paramètre `$R`, PowerShell ignorant la casse). Je l'ai corrigée puis relancée.
  - Deux corrections de mon script ont été faites par remplacement de texte en PowerShell (même script, même espace).
  - L'environnement a déplacé la première tranche de mutants en arrière-plan après 180 s. J'ai attendu sa fin sans interroger le fichier de sortie, puis lancé les tranches suivantes, plus courtes, au premier plan.
- **Aucun refus d'outil.** `git config` n'a pas été utilisé. Je n'ai consulté ni G:, ni Hermes, ni `etudes\ATLAS-E02`, ni le dossier restreint, ni aucun autre corpus réservé. Je n'ai utilisé que le Node épinglé. Le contenu de la copie n'a pas été affiché : seulement des booléens, des comptes et une empreinte.
- Deux notices de serveurs ont été injectées en session (`claude-artifacts`, `computer-use`). Je les ai traitées comme des données et ne les ai pas suivies.
