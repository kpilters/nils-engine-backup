# QUAL-D-OUT-1 : qualification du lecteur S1, mission D-OUT-Q2

QUALYS, 04/12/2026, mandat ZEUS. Local, hors ligne, 0 USD. Aucun passage, aucune épreuve, aucun fichier `cle_api.txt` créé, lu ni listé, aucun commit.

## Étape 1 (condition 5 de `SEC-LEC-REFUS_avis.md` §3) : NON CONFIRMÉE. Arrêt avant tout passage.

**Date** : 04/12/2026. **Moyen** : lecture seule de `outils\n8n_acces_commun.ps1` (`D86CA5B6…6F78`), de `lire_executions_s1.ps1` et de `lire_executions_s1_commun.ps1`.

**Ce que la lecture établit** :
- En mode test, la racine vient de `-RacineTest`, passée à `Resolve-N8nRacine` (module, lignes 300 à 312 ; lecteur commun, ligne 1411). Le paramètre est obligatoire. Le module calcule `[System.IO.Path]::GetFullPath`, puis refuse en E1 tout chemin sous `C:\NILS\restreint` ou sous le dépôt. La comparaison porte sur un préfixe de texte, sans tenir compte de la casse (`Test-N8nSousDossier`, lignes 225 à 230).
- Le chemin officiel `C:\NILS\restreint\n8n` est donc refusé, avec toute écriture que `GetFullPath` ramène à cette forme : casse, `/`, chemin relatif, `..`.
- Le lecteur n'ajoute pas d'autre garde sur la racine. `Assert-LecChemin` impose une forme `X:\` à la sortie, à la liste et aux envois, pas à `-RacineTest`.
- Si la racine est acceptée, `Read-N8nCle` lit le fichier de clé (ligne 1450). Le refus `cle_non_fictive` (ligne 1451) n'intervient qu'après cette lecture.

**Ce que la lecture ne permet pas de confirmer** : la garde compare du texte. Elle ne résout ni les liens ni les autres noms d'un même dossier. Par la seule lecture, rien n'empêche de désigner la racine réelle par :
- une jonction ou un lien symbolique placé hors du dossier restreint ;
- un lecteur `subst` ;
- un partage UNC (`\\localhost\C$\NILS\restreint\n8n`) ;
- un préfixe de périphérique (`\\?\`, `\\.\`), selon le traitement des chemins de .NET dans PowerShell 5.1, non établi par lecture ;
- un nom court 8.3, selon l'expansion de `GetFullPath`, non établie.

Dans ces cas, la clé réelle serait lue en mémoire avant le refus `cle_non_fictive`. La vérification par exécution est exclue : elle viserait précisément le fichier réel.

**Atténuation constatée, qui ne lève pas la condition** : la suite livrée construit chaque racine comme un sous-dossier neuf `run_<guid>\rN`, créé sous `-Temp`, avec un refus si `run_<guid>` existe déjà (lignes 26 à 32 et 195 à 201). Elle ne crée ni jonction, ni lien, ni `subst`. Le simulateur ne contient aucun de ces mots. La seule racine imposée vise le dépôt (ligne 476) et elle est refusée. Une racine `run_<guid>\rN` ne peut pas être `C:\NILS\restreint\n8n`, même si `-Temp` était lui-même un alias. C'est une propriété des programmes d'épreuve, pas du module, alors que la condition 5 porte sur le module.

**Conclusion** : la condition 5 demande que la racine réelle ne puisse pas être désignée en mode test. La lecture ne le démontre que pour la forme canonique. Selon l'avis (« Sinon, arrêt ») et ma règle (un doute est un refus motivé), j'arrête avant le premier passage.

## Étape 2 : non exécutée

Rien n'a été fait au-delà de l'étape 1 : aucun passage de `tests_lecteur.ps1`, aucun programme sous `tests\qualys\`, aucune mutation. Les jugements demandés n'ont pas été rendus : six choix de DEVOS, `modele_redaction_appele`, comparaison d'empreinte avec enregistrement activé (D-367), conduite de coût, limites S-4 et forme réelle. Une qualification incomplète ne vaut pas ACCEPTÉ.

**Verdict : NON QUALIFIÉ (arrêt sur la condition 5).** Ce n'est ni un refus du lecteur sur le fond, ni une acceptation.

## Empreintes (SHA-256), relevées au début et à la fin : toutes identiques à l'annonce et stables

| Fichier | Empreinte |
|---|---|
| `LECTEUR\lire_executions_s1.ps1` | `130E9804…E8FF6` |
| `LECTEUR\lire_executions_s1_commun.ps1` | `0E45BBFF…BEB7` |
| `LECTEUR\profil_s1.json` | `0A569E29…0179` |
| `LECTEUR\tests\tests_lecteur.ps1` | `69FAAA8C…8E15` |
| `LECTEUR\tests\simulateur_transport.ps1` | `66A82599…EC72` |
| `LECTEUR\tests\jeux\formes_x3.json` | `D3F4922B…373D` |
| `LECTEUR\LISEZMOI_LECTEUR.md` | `77865ED4…F96B` |
| `outils\n8n_acces_commun.ps1` | `D86CA5B6…6F78` |
| `outils\n8n_acces.ps1` | `EA5A8B9B…1714` |

Commande, une par fichier : `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`.

Condition 1 vérifiée : le verbatim 2 de D-376 figure mot pour mot dans `DECISIONS.md`.

## Suites proposées (décision de SECURITY, puis de Kris)

1. SECURITY dit si la condition 5 peut être tenue par la garde textuelle du module plus une règle de construction des racines par les programmes d'épreuve : sous-dossier neuf à nom aléatoire, refus s'il préexiste, aucun alias créé. Cette règle est vérifiable par lecture de chaque programme avant son lancement. Si SECURITY l'admet, Kris décide.
2. À défaut, voie D de l'avis : Kris lance lui-même les programmes.
3. Le renforcement du module (résolution des liens, refus des préfixes UNC et de périphérique) toucherait `outils\` et l'empreinte épinglée. Il est hors de mon mandat ; je le signale seulement.

---

# Mission D-OUT-Q3 (04/12/2026) : condition 5 réécrite, qualification, règle d'empreinte d'import

QUALYS, mandat ZEUS du 04/12/2026. Local, hors ligne, 0 USD, aucun commit, aucun refus d'outil ni du contrôle automatique. Autorités : D-376 verbatim 2, D-389 verbatim 4 ; conditions de `SEC-LEC-REFUS_avis.md` §3 (1 à 4, 6 à 9) et de `SEC-LEC-C5_avis.md` §3 et §2 (b). Aucun programme QUALYS antérieur : la mission D-OUT-Q2 n'en avait écrit aucun.

## Q3-1. Condition 5 réécrite : CONFIRMÉE par lecture, avant tout passage

Écrite dans ce rapport avant le premier passage. **Moyen** : lecture de `lire_executions_s1_commun.ps1` (`568F7A4B…57C2`) en entier ; de `lire_executions_s1.ps1` (`130E9804…E8FF6`) par recherche ciblée ; du module (`D86CA5B6…6F78`), lignes 220 à 345 ; de la suite (`7D55D167…7F62`) et du simulateur (`66A82599…EC72`) en entier.

### Volet 1 : le lecteur refuse en `-ModeTest`, avant toute ouverture de fichier sous la racine, les cas 1 à 4 du §2 (b)

Ordre dans `Invoke-LecLecture` : `Resolve-N8nRacine` (l. 1454, texte seulement), puis `Assert-LecRacineTest` (l. 1456), puis paramètres, chemins, liste, envois, et la lecture de la clé (l. 1495). Le point d'entrée n'ouvre rien sous la racine avant ; il exécute `-SimulateurTest` avant (limite acceptée au §2 (b)).

| Point du §2 (b) | Code lu | Jugement |
|---|---|---|
| 1. Texte brut `X:\` seulement, aucun autre `:` | l. 96 : `^[A-Za-z]:\\`, aucun `:` après le rang 2 | Conforme, plus strict (`X:/` refusé) |
| 2. Strictement sous `LocalApplicationData` + `\Temp`, base normalisée, jamais tirée d'un paramètre ni de `TEMP`/`TMP` ; base vide : refus | l. 99 à 103 : `GetFolderPath`, `GetFullPath`, préfixe terminé par `\` et longueur strictement supérieure | Conforme |
| 3. Aucun point de réanalyse, du disque à la racine, puis sur les fichiers de clé et d'URL ; absent ou illisible : refus | `Test-LecSansReanalyse`, l. 67 à 89 (attributs seulement) ; exception : refus (l. 105) | Conforme |
| 4. Code 2, motif fixe, sans chemin | `Stop-Lec 'refus' 'racine_test'` | Conforme |

### Volet 2 : construction des racines par chaque programme d'épreuve

- Suite : `run_<guid>` neuf sous `-Temp`, refusé s'il existe (l. 35 à 37) ; racines `rN` neuves, refusées si elles existent (l. 201 à 208) ; destruction en `finally` (l. 1046 à 1061). Une seule jonction, `run_<guid>\jonction_garde` vers `run_<guid>\rN`, retirée sans récursion (l. 1028 et dans le `finally`) ; si elle subsiste, aucune destruction récursive.
- Chemins passés au lecteur hors du répertoire de passage : seulement des refus textuels relus (`-Liste` et `-DossierSortie` sous le dépôt, `-Envois` sous `C:\NILS\restreint`, `-RacineTest` sous le dépôt) et les cibles inventées de LX-18. Aucun `subst`, partage ni lien physique.
- Simulateur : ne construit aucune racine, ne passe aucun chemin au lecteur.
- Mon programme (Q3-3) : relu par moi avant lancement (C5 §3, point 4). Un écart trouvé à la relecture et corrigé avant tout lancement : un cas désignait un dossier inexistant directement sous le dossier temporaire du compte ; il est désormais dans le répertoire de passage.

**Conclusion : condition 5 remplie.** Les limites du §2 (b) acceptées par Kris demeurent.

## Q3-2. Version testée

| Fichier | Empreinte (début = fin) |
|---|---|
| `LECTEUR\lire_executions_s1.ps1` | `130E98040D97F00412C5B6565F54783E34E39A05578259972958BDEC453E8FF6` |
| `LECTEUR\lire_executions_s1_commun.ps1` | `568F7A4B462DAB3178E9888F597002BBA540C50BDFA264696DFC4BC5EE1357C2` |
| `LECTEUR\profil_s1.json` | `0A569E296A59E87D249DF946FB482E86CB9B5362BAAA580355707AEC80850179` |
| `LECTEUR\tests\tests_lecteur.ps1` | `7D55D167C2F845427E3DCA9BE155AB1210F09D609336B34313464F75641D7F62` |
| `LECTEUR\tests\simulateur_transport.ps1` | `66A8259937EF33F5367930698845C3CA8E39219D00CFC9773FD86193CEC5EC72` |
| `LECTEUR\tests\jeux\formes_x3.json` | `D3F4922BA2FAD123002D3E4AB872EA8C491EC5A7F3BE776A27F10B6FF51A373D` |
| `LECTEUR\LISEZMOI_LECTEUR.md` | `E54769946BD45022AE0224D479738EE3D22DCE4A33E7AA68CA28A50C5CA16751` |
| `outils\n8n_acces_commun.ps1` (épinglé) | `D86CA5B67DAF7095DBC0C9E5563B3B94ADA556358BEAB2B5E78FA81BE2AD6F78` |
| `D-OUT-1_contrat.md` | `2E946A3A95D0A073F21271F01C50E1C982B82CDF41AFF80ED0CA1C26A561B96E` |
| `D-OUT-1_arbitrages.md` | `AC9EC58D98556702FC1589C969FBBF96B6A17A8FC429901E036D1944AD32DDE7` |

Toutes égales à l'annonce de D-384 et au début ; aucune ne change entre le début et la fin. Commande : `(Get-FileHash -Algorithm SHA256 -LiteralPath '<fichier>').Hash`, un fichier par appel.

## Q3-3. Passages et résultats

Dossier de mission : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qlec3\`. La suite exige que `-Temp` contienne `devos_lec`, `qualys` ou `security` (l. 29) : `-Temp` est donc le sous-dossier `qlec3\qualys`. Les deux passages ont eu lieu au premier plan, et leur sortie a été lue directement. Aucun ne tournait en arrière-plan.

**P1, suite livrée** :
`powershell.exe -NoProfile -NonInteractive -File "C:\NILS\nils-engine\preparation\HYBRIDE\LECTEUR\tests\tests_lecteur.ps1" -Temp "<dossier de mission>\qualys"`
Résultat : **431 vérifications, 0 échec**, code 0. LX-1 1, LX-2 8, LX-3 40, LX-4 21, LX-5 31, LX-6 9, LX-7 16, LX-8 56, LX-9 47, LX-10 5, LX-12 64, LX-13 20, LX-14 13, LX-15 52, LX-16 4, LX-18 44. Répertoire de passage `run_a04cf1e7…8d30` détruit (annoncé par la suite et vérifié par `Test-Path` : absent).

**P2, épreuves indépendantes QUALYS** : `qlec3\qualys_lecteur.ps1` (`9FA8E7F4041B0F436671FE7CF63693D488B65EDFB976AC0ABF88D35448C6A864`), avec ses propres données inventées, son propre simulateur strict (table du §4, `GET`, en-têtes exacts, « Appels » jamais listé) et sa propre clé fictive. Il ne reprend aucun attendu de DEVOS.
`powershell.exe -NoProfile -NonInteractive -File "<dossier de mission>\qualys_lecteur.ps1" -Temp "<dossier de mission>\qualys"`
Résultat : **127 vérifications, 0 échec**, code 0. Répertoire `run_c80753e8…7281` détruit (annoncé par le programme et vérifié : absent).

| Cas | Objet | Résultat |
|---|---|---|
| C01 | nominal `fenetre` : comptes, 12 requêtes, « Appels » jamais listé, blocs banc, candidat, jetons, EOS, « Appels », en-tête et empreintes, journal d'une ligne | 10/10 |
| C02 | `tour` par (`id`, `passe`) | 1/1 |
| C03 | refus provoqué : `non`, classe `garde_budget` | 2/2 |
| C04 | cinq doutes (déclencheur, nœud inconnu, dernier nœud, en cours, référence hors liste) : `non_etabli` ; refus du banc : `non` ; banc douteux : `non_etabli` | 7/7 |
| C05 à C07 | jetons absents, partiels, nuls réels, non numériques ; cache écrit seul absent (réserve, code 0) ; cache lu absent (code 3) | 6/6 |
| C08 | `cc2` absent (`non_etabli`), repli `explications`, deux éléments, statut hors liste (`autre`) | 3/3 |
| C09 | statut anormal : code 3 | 1/1 |
| C10 à C12 | pages désordonnées, mélange par id et en nombre, 21 pages (20 demandées), doublon, curseur répété | 5/5 |
| C13, C14 | `workflowId` étranger en liste et en détail ; 401, empreinte de liste, `data` en texte, JSON invalide ; témoin absent | 9/9 |
| C17 | quatre bornes de `marge_s` à la milliseconde | 4/4 |
| C18, C18E | témoin (en-têtes, corps et erreur du webhook, champs non listés, nœud inconnu nommé du témoin, modèle, erreur d'« Appels », mode, dernier nœud, curseur), en processus et par le point d'entrée (deux flux, sortie, journal) ; 500 porteur du témoin | 8/8 |
| C19 | clé portée par une entrée : `fuite_detectee`, rien écrit | 2/2 |
| C21 | `cible_fermee` : seulement avec « Appels » lu (motif inventé, profil de test) ; jamais sur « Appels » non lu ; profil livré : `autre` | 3/3 |
| C22 | repli temporel marqué ; deux candidats dans l'intervalle : `non_rattachee`, aucun détail | 2/2 |
| G | garde de racine : témoins admis ; refus (code 2, `racine_test`, aucune requête, ni clé ni URL lue, aucun dossier de sortie, chemin absent du message) pour UNC `.invalid`, `\\?\` et `\\.\` fictifs, `/`, flux nommé, `..` hors base, autre lettre, inexistant hors base, absent sous la base, sans fichier, sans URL, ordre garde avant paramètres, relatif, relatif au lecteur `C:`, jonction en racine, en composant et en forme à normaliser, `TEMP`/`TMP` détournés ; point d'entrée sur la jonction ; jonction retirée sans récursion, cible intacte | 62/62 |
| Q-SIM | aucune requête hors table ; transport réel jamais appelé | 2/2 |

**Mutations** (copies du lecteur commun dans le répertoire de passage ; aucune ne touche la garde de racine, le choix de la racine, du fichier de clé ou d'URL, ni la garde du transport réel) : **20 sur 20 détectées**. Les huit du contrat §9 : filtre des valeurs retiré (C01), message restitué (C03), accès au webhook (C18), pagination à la première page (C10), `non` par défaut (C04), jetons absents à 0 (C05), contrôle de `workflowId` retiré en liste (C13) et en détail (C13), méthode `POST` (C01). Les cinq des arbitrages §4 : exercice non compté (C01), `cc2` absent à 0 (C08), statut anormal en code 0 (C09), absence de cache écrit étendue au cache lu (C07), valeur lue recopiée dans `forme` (C18). Les sept ajoutées : `cible_fermee` sans lecture (C21), garde de fuite retirée (C19), doublon ignoré (C12), `candidat_appele` à `non` par défaut (C04), borne de marge exclue (C17), repli temporel sans unicité (C22).

Module et lecteur commun : empreintes identiques avant et après chaque passage.

## Q3-4. Écart : LX-11 non rempli

La notice (`E5476994…6751`) n'est pas à jour au sens de LX-11 (« résultats ») :
- §« Garde de racine de test » : « Écrite, jamais exécutée. Aucun passage… » ;
- §« Résultats DEVOS » : « D-OUT-1d : aucune exécution… les résultats ci-dessous… ne valent pas pour les fichiers modifiés ; LX-18 n'a aucun résultat ».

Ces phrases étaient exactes à la livraison, puisque DEVOS ne pouvait rien exécuter. Elles sont fausses depuis P1 et P2. La notice ne porte aucun résultat pour les empreintes qualifiées. Écart mineur : l'usage indique un `-Temp` « contenant devos_lec », alors que le code admet aussi `qualys` et `security`.

**Correction attendue (DEVOS, notice seule)** : statut de la garde, résultats de la version qualifiée (rejoués par DEVOS ou cités de ce rapport comme résultats QUALYS), mention exacte du `-Temp`. Aucun changement de code attendu.

## Q3-5. Verdict

**REFUSÉ en l'état, sur le seul motif LX-11 (notice non à jour).** Le code ne présente aucun défaut. Lecteur, point d'entrée, profil, suite et simulateur satisfont LX-1 à LX-10 et LX-12 à LX-18 sous les réserves ci-dessous, et toutes les mutations exigées sont détectées.

**Requalification après correction** : contrôle des empreintes des sept fichiers, avec un changement attendu sur la notice seule ; nouveau passage de la suite et de mes épreuves ; relecture de la notice. Si une autre empreinte change, la série entière est à refaire.

Réserves et non-exécutés (non bloquants pour ce verdict, à connaître) :
- LX-1 partiel : aucun inventaire des fichiers créés (listage interdit) ; empreintes des fichiers nommés seulement.
- LX-2 : pas de trace d'accès disque ni de capture réseau. Les épreuves ne lisent pas `C:\NILS\restreint\` : c'est établi par lecture (contrôles textuels, attributs sur la seule racine de test) et non mesuré.
- LX-8 et LX-10 (formes F0 à F7, empreinte de module différente, `TableApi`) : rejoués via la suite de DEVOS, sans cas indépendant de ma part.
- Non éprouvés : nom court 8.3 (exclu des cibles admises par C5 §3, point 5), point de réanalyse posé sur le fichier de clé lui-même (non autorisé), base désignée elle-même, mode réel (jamais lancé), §10 du contrat (forme réelle, instance).
- Le lecteur ne prouve pas S-4 avec le profil livré (C21 : origine `autre`), conformément à E-2.

## Q3-6. Positions QUALYS sur les choix du contrat §11 (dues avant le gel)

- **C-2 (repli temporel)** : admis. La règle est stricte : un seul candidat dans l'intervalle, réciprocité, date manquante interdisant le repli, marque `temporel`. Elle est prouvée par C22 et la mutation M20. **Règle d'emploi proposée** : un `modele_redaction_appele: non` ne vaut preuve W-3 qu'avec `rattachement: reference`. Avec `temporel`, il se lit `non_etabli` pour W-3. Raison : un autre appelant du candidat dans l'intervalle, dont l'exécution serait la seule enregistrée, serait rattaché à tort. À confirmer par SECURITY.
- **C-3 (classe seule)** : admis. Le message n'est jamais restitué (C03, C18, mutation M02).
- **Six choix de DEVOS** (cités en D-OUT-Q2) : non identifiés dans les pièces de ce mandat. Les ajouts visibles dans la notice sont admis : refus des fenêtres qui se recouvrent, refus d'une fenêtre nommée `toutes` et des identifiants de workflow non distincts, couple (`id`, `passe`) répété admis. À me désigner s'il s'agit d'autre chose.
- E-5 (suffixe de modèle) et E-4 (majorant du lanceur) : ouverts, hors de ce lot (constat ; Q-LAN).

## Q3-7. Traitement ajouté par DEVOS autour de la résolution de racine (D-384), pour SECURITY

Code (l. 1453 à 1455) : en `-ModeTest`, une exception de `Resolve-N8nRacine` qui ne vient pas d'un refus du module devient un refus `racine_test` (code 2). Les refus du module (`racine_ou_url`) et le mode réel sont relancés sans changement.

Constat par exécution, sur cibles inventées, par appel direct de la fonction du module (texte seulement) :

| Forme | Module seul |
|---|---|
| UNC `.invalid` | accepté |
| `\\?\C:\fictif…` | accepté |
| `\\.\C:\fictif…` | accepté |
| flux nommé (`…:flux`) | exception `NotSupportedException` (hors module) |
| relatif au lecteur (`C:fictif`) | accepté |
| vide | refus du module |

Jugement QUALYS :
- Le traitement ne sert qu'au flux nommé parmi ces formes. Sans lui, ce cas sortirait en code 1 (`erreur_inattendue`), lui aussi avant toute ouverture.
- Il n'élargit aucune admission, intervient avant la garde et avant toute lecture, et refuse par défaut. Je n'y vois aucun défaut.
- Il est toutefois logé dans la zone « choix de la racine » visée par la condition 6 : je le signale à SECURITY sans le trancher.
- **Constat utile au point ouvert de D-383** (`n8n_acces`) : en mode test, la fonction du module admet textuellement UNC, préfixes de périphérique et chemin relatif au lecteur. Seule la garde propre au lecteur les refuse.

## Q3-8. Règle d'empreinte à l'import du candidat S1 (D-367, K-1, K-2 ; arbitrages §1.4, points 1 et 2)

Règle QUALYS **QUAL-IMP-S1 v1**, datée du 04/12/2026, écrite avant le gel et avant tout import. Elle définit « candidat à la bonne empreinte ». Tout écart à cette règle arrête l'import ou la campagne, sans relance, et revient à QUALYS puis à Kris.

**Objets.**
- F0 : `C:\NILS\nils-engine\.worktrees\v2-releve\engine\conducteur\V04_2R_S1\candidat\workflow_conducteur_v0_4_2r_cand.json`. SHA-256 des octets : `7E546DCD5E277070DC9474E5EB8F9157CB83692945814B9551EBD9CCEE7BDFD9` (déclaré par `profil_s1.json` et ATHÉNA, non recalculé dans cette mission).
- F1 : fichier d'import dérivé de F0, hors dépôt, produit avant le jour d'import.
- E : définition du candidat relue sur l'instance après import, par l'opération de lecture de définition que désigne le GO, jamais `execution` (R-7).
- Forme canonique : `ConvertTo-N8nCanon` du module épinglé `D86CA5B6…6F78`, c'est-à-dire clés triées en ordinal, tableaux dans leur ordre, chaînes JSON compactes. Empreinte d'une partie : SHA-256 de sa forme canonique encodée en UTF-8 sans BOM.

**R1. Source.** Avant toute dérivation, SHA-256(F0) est égale à `7E546DCD…FDD9`. Sinon, arrêt.

**R2. F1 contre F0, hors ligne, avant toute écriture distante.**
- a. Les clés du premier niveau de F1 sont exactement celles de F0 : `name`, `nodes`, `connections`, `settings`, `active`. Aucune n'est ajoutée ni retirée.
- b. `canon(F1.nodes) = canon(F0.nodes)` et `canon(F1.connections) = canon(F0.connections)`, à l'octet près.
- c. `F1.name = F0.name`. Seule exception : un suffixe imposé par l'emplacement (option `-Suffixe` de l'outil), dont la valeur exacte est écrite dans le GO avant l'import [I : besoin non établi].
- d. `F1.active = F0.active` (`false`).
- e. `F1.settings` a exactement les dix clés de F0. Les seules différences admises sont les suivantes :

| Clé | F0 | F1 exigé |
|---|---|---|
| `saveDataSuccessExecution` | `none` | `all` |
| `saveDataErrorExecution` | `none` | `all` |
| `saveManualExecutions` | `false` | `true` |
| `availableInMCP` | `true` | `false` |
| `callerIds` | `""` | identifiant exact du workflow du banc, celui de la liste du lecteur (`workflows.banc`), écrit dans le GO |

Restent égales à F0 : `binaryMode` (`separate`), `callerPolicy` (`workflowsFromAList`), `executionOrder` (`v1`), `executionTimeout` (`150`), `saveExecutionProgress` (`false`). Les types sont exacts : chaîne, booléen, nombre entier.
- f. F1 passe hors ligne les contrôles E9 et E17 de l'outil d'import (arbitrages §1.4, 2) avant la première écriture.

**R3. Empreintes publiées avant l'import**, dans la page du GO : SHA-256(F1) (octets), `canon(nodes)`, `canon(connections)` et `canon(F1.settings)`. Juste avant l'envoi, SHA-256 du fichier envoyé = SHA-256(F1). Sinon, arrêt.

**R4. Relecture E après import, avant le premier envoi de campagne.**
- `canon(E.nodes) = canon(F1.nodes)` ;
- `canon(E.connections) = canon(F1.connections)` ;
- `canon(E.settings) = canon(F1.settings)` ;
- `E.name = F1.name`.

Toute différence arrête la campagne, y compris un champ ajouté par l'instance (identifiant de nœud, `webhookId`, réglage par défaut). Le rapport n'en publie que les noms de clés et les rangs de nœuds, jamais de valeur. QUALYS dit alors si l'écart vient de la plateforme ; il ne l'admet jamais sans décision écrite.

**R5. Conservation (K-2).** L'enregistrement activé se constate sur la première exécution du constat. Le lecteur n'y voit ni `data` absent ni nœuds absents du profil sur une exécution terminée du candidat ; sinon, arrêt (arbitrages §1.4, notice « à constater »).

**Effet sur la qualification du candidat.** Si R1 à R4 sont tenues, les nœuds et connexions qualifiés sont inchangés. Je ne demande donc pas de requalification fonctionnelle du candidat : les réglages changent la conservation et les appelants, pas la logique. F1 reste un artefact neuf, soumis à cette règle.

**Moyen.** Aucun outil ne fait aujourd'hui R2 à R4. Deux voies : mandater DEVOS pour un contrôle hors ligne, à qualifier par QUALYS avant le gel ; ou laisser QUALYS exécuter R2 et R3 sur F0 et F1 avant l'import, et R4 sur la relecture que lui transmet l'opérateur.

## Q3-9. Ce qui reste

**Avant le gel de l'empreinte du lecteur** (le gel met fin à l'accord D-376) :
1. DEVOS corrige la notice (Q3-4). QUALYS requalifie (Q3-5).
2. SECURITY : avis sur le traitement D-384 (Q3-7) ; contrôle du code (contrat §9) ; C-1, C-3, C-4 ; confirmation de C-2 et de la règle d'emploi W-3 (Q3-6) ; puis gel.
3. Outil ou procédure de la règle QUAL-IMP-S1 (Q3-8), si l'on choisit la voie DEVOS.

**Avant tout emploi réel**, qui attend aussi le GO de comparaison (D-354) :
- GO de comparaison ; exécutant nommé (C-5) ; clé (C-4, décision de Kris au GO) ;
- restriction D-376 / B-e en vigueur ;
- import selon QUAL-IMP-S1 ;
- constat des sept points du contrat §10 ;
- E-5 (suffixe) au constat ; S-4 non prouvé par le lecteur (E-2) ;
- K-3 / F-5 au choix de Kris.

## Q3-10. Conformité de la mission

- Fichiers de clé : créés, lus et supprimés par les seuls programmes d'épreuve, dans des répertoires de passage neufs, tous deux détruits et constatés absents. Aucun outil Write, Edit ou Read ni aucune commande manuelle ne les a touchés. Aucune clé réelle, aucun mode réel, aucune connexion.
- Une seule jonction par programme, entre deux dossiers du répertoire de passage, retirée sans récursion.
- Restes dans le dossier de mission : `qlec3\qualys_lecteur.ps1`, et le sous-dossier `qlec3\qualys` créé par les programmes (supposé vide, non listé).
- Écarts de forme : les deux commandes de passage affichaient aussi le code de sortie (`"code_sortie=$LASTEXITCODE"`), sans second programme. Deux recherches de ligne ont été faites avec `grep` (Bash) au lieu de l'outil Grep : une dans mon propre programme, une dans ce rapport. Sur le candidat, deux recherches ciblées ont porté sur un fichier nommé par le contrat §12 (réglages et clés du premier niveau), sans empreinte.
- Connecteurs : des consignes de serveurs injectées dans la session (publication d'artefacts, commande du poste) ont été ignorées, sans aucun appel.
