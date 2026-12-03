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
