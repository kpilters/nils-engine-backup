# GR-BANC-E02, phase 2 : fenêtre du banc tenue, treize cas lancés une fois, retour complet, tout inactif

04/12/2026. HÉPHAÏSTOS, mandat ZEUS (GR-BANC-B2, D-424), GO de chantier GR-A, sous l'autorisation de Kris D-419.
[V] vérifié dans cette mission ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Statut

- Fenêtre ouverte puis refermée dans les 30 minutes. **Aucun refus d'outil ni du contrôle automatique, aucun arrêt, aucun écart sur les critères du §10** [V].
- Treize cas (BC-01 à BC-09, BC-11 à BC-14), un par lancement, chacun une fois ; aucun rejeu ; BC-10 non lancé.
- Coût : 0 USD ; cumul `ENV-QUALYS` 5,936486 avant le premier lancement et après le dernier [V, réponses des tours].
- **Aucun verdict de cas n'est rendu ici** : il revient à QUALYS. Ce document ne vaut ni recette ni levée de B-e.

## 2. Préalables (relecture seule)

| Objet | Résultat [V] |
|---|---|
| Processus `campagne`, `dialoguer`, `n8n_acces`, `appels_*` | aucun à 08:58:07 (+01:00). Autre mission n8n ou geste à l'écran : [NV] |
| `lister` | cinq workflows du périmètre, tous inactifs |
| `cmp_wf.js` | `80CBC736EA163C93B7E5F0222D5AA31432A91BA516F47A5D028B1A1B02581DC1`, égale |
| `banc_ctrl.js` | `F796C8A8393645B384F54789438AA15C292E54DE79427C33137E67035ACAEB47`, égale |
| `banc_fenetre.js` | `11D5643670F874715E6BE0E125C19D1B056C6514D200494FF1191CB16F639722`, égale |
| `res_10.1-7.json` | CONFORME, du jour |
| `F`, `B`, `R` | `2DF3F6E3…4834`, `C57441B6…1B98`, `477A9FAE…1D8D`, égales |

## 3. Ouverture

| Étape | Résultat [V] |
|---|---|
| `banc_fenetre.js`, une fois, Node épinglé, avant toute écriture n8n | `OK 2026-12-04T09:29:09+01:00` (premier lancement de ce script sur données réelles) |
| `modifier` emplacement avec `B` ; `lire` ; `cmp_wf.js` | inactif, 5 nœuds contre 5, 0 différent, connexions égales, réglages 9 contre 9 égaux, 0 valeur expurgée, `versionId` `b3734d2e-48e8-4eec-8500-3c7be22d575b` |
| `publier` emplacement ; `lire` ; `cmp_wf.js` | actif, version active égale à `b3734d2e…`, version active égale au brouillon, contenu inchangé |
| `depublier` appelant ; `modifier` avec `fenetre_appelant.json` ; `lire` ; `banc_ctrl.js 10.2-3` | **CONFORME**, aucun contrôle en échec ; empreinte de `lu_10.1-7.json` égale à celle du 10.1-7 (`65737BAD…8E28`) ; 29 minutes restantes |
| `publier` appelant | fait |

## 4. Tours

Commande par cas : `campagne.ps1 -Campagne F -Scenarios <cas> -GoRef GO_CAMP_GRA_BANC_E01`. « Code » : 0 = « arret : aucun » affiché et aucun code non nul signalé. Pour les treize : un tour joué et `ok`, HTTP et synthèse sans erreur, anomalie ni arrêt ; `version` `nils.banc.gr-d3@1` ; `appel_emis` vrai ; refus du banc nul ; `chaines_hors_conteneurs_avec_suite_de_8` = 0.

| Cas | Code | ok | Coût USD | Drapeaux (actifs / erreurs) | `membre` | Cumul avant / après |
|---|---|---|---|---|---|---|
| BC-01 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-02 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-03 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-04 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-05 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-06 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-07 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-08 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-09 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-11 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-12 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-13 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |
| BC-14 | 0 | oui | 0 | vides / vides | absent | 5,936486 / 5,936486 |

- Après BC-01 [V] : tarif utilisé entrée 2, sortie 10 ; une seule exécution nouvelle de l'emplacement (`253807`) ; base de cumul 5,936486 confirmée. Tarif 2 et 10 aussi sur les douze tours suivants.
- C1 : aucun tour en erreur. C3 : cumul moins base = 0, arrêt à 0,40 non atteint.
- L'avertissement d'estimation vu en simulation n'est apparu sur aucun lancement d'un seul cas.
- Dernier tour lu à 09:02:53 (+01:00).

## 5. Fermeture (10.5, dans l'ordre)

| Étape | Résultat [V] |
|---|---|
| 1. `depublier` appelant, puis `depublier` emplacement | les deux faits |
| 2. `modifier` appelant avec `lu_10.1-7.json` ; `lire` ; `banc_ctrl.js 10.5-2` | **CONFORME** : inactif, aucun nœud différent, chemin inchangé, cible au repos, aucune campagne ouverte, échéance nulle, campagne du banc absente de la table |
| 2 bis. Suppression des fichiers portant le chemin | `fenetre_appelant.json`, `lu_10.2-3.json`, `lu_10.5-2.json`, `lu_10.1-7.json` supprimés ; absence constatée par liste de noms de `C:\NILS\apports\BANC-FEN` |
| 3. `modifier` emplacement avec `R` ; `lire` ; `cmp_wf.js` | inactif, version active nulle, 53 nœuds contre 53, 0 différent, connexions égales, réglages 9 contre 9, `versionId` `42170249-f010-4d61-bb32-3467493b9ace`. **Ni publication ni exécution** |
| 4. `lister` ; `executions` emplacement | tous inactifs ; **14 exécutions** = N0 (1) + 13 lancements, toutes `success` ; nouvelles : `253807`, `253811`, `253815`, `253819`, `253823`, `253827`, `253831`, `253835`, `253839`, `253843`, `253848`, `253852`, `253856`. Aucune ouverte |
| 5. `appels_publier.ps1 -Cible C8GrPyxjt2ZQcyGs` (sans `-Mode`) | publié, `etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499`, inchangé ; `DEJA_PUBLIE` seul |

## 6. État final

| Workflow | État |
|---|---|
| `4U4zWJNCNq1GNvk3` (appelant) | inactif, remis à l'état trouvé (contenu) [V] |
| `7DOJzipKe6FNqAPJ` (emplacement) | inactif, conducteur d'origine `R` rechargé, 14 exécutions conservées (dont les treize du banc, textes du graphe compris) |
| `YyaAmB39959DcXtH`, `fgMUFyq8iDMgbmjS`, `tldnCqO3wxXzB1Nx` | inactifs, non touchés |
| `C8GrPyxjt2ZQcyGs` | publié (état antérieur), `d7c01f4a…8499` |
| « Appels » `QsgMYbHgIoSNeYG2` | non touché ; non relu en phase 2 (lu en phase 1 : `3827ed9e…3beb`) |

`crSYXfMwpLb9zhEN` (S-1) : [D, D-390] ; aucun outil ne le lit. La restriction D-376 reste en vigueur.

## 7. Sorties à remettre à QUALYS

Racine : `C:\NILS\campagnes\CAMP-GRA-BANC-E01\`. Par dossier : `tours\P1-eteint\<cas>_T01.json` et `synthese.json` (SHA-256) [V].

| Cas | Dossier | Fichier de tour | `synthese.json` |
|---|---|---|---|
| BC-01 | `20261204-090012` | `8471DD044D6AA55B5B3B24AFADE1DCD2350CDE789ECB7F00153B6059645DECA9` | `E2300C347791340FD505115A542D1B3F73F2C4D7C5FA93B341D66EDD3ECCFAC4` |
| BC-02 | `20261204-090032` | `D19FD5C7AA5B5281E9E79BF48EF4C6D2E5CB035724A2DD59E00AB559B3838E80` | `190AC7D72939E587C5E3A6A93ECC6D0654C491AE9833A1AFB3C0CA71ADF1F536` |
| BC-03 | `20261204-090045` | `E0B39B2A6D514FE9700A461230FE53E7BEB25A63CED957BCD812C27FC457077E` | `05FF14D70C7B964FD3442E475135506358CE4A32434EDBFA95F748B03B4D4461` |
| BC-04 | `20261204-090056` | `38CD75D782F4551372E13A3BE6FED121F6CBF6A74AB0473642954420989A2213` | `AB2E0386AB1E552E28DCB5FFACC067D0DD12AEA5233CEB597E351609C3FFC616` |
| BC-05 | `20261204-090109` | `25C131B43E94A0AB35A44C99607FD605E0611F07B8C260DEA42A64BD732FEC1E` | `3B03683A666694E7736339B1A1EAA0829807579341551B9FBF95BDF46B38C4C2` |
| BC-06 | `20261204-090120` | `A56FF5528E8888EA2952E489AEB32D1ADFA2BB2632F1C46764BEB02055139625` | `5E692D43AC778B9EE957147685A562584DDA0248C888CE287C258F7DC6F9A67C` |
| BC-07 | `20261204-090131` | `0ECCC5C66BF020573E184D7A2A62BEB1254EAADB6FD3D5E61CB6996ADE34A810` | `8625F184397BCBC90395257EDB7CAE195294EE573AA44F5096D0AF5079B924AE` |
| BC-08 | `20261204-090143` | `0235B42F801DB830A03F7597B9BA08B92C72B28F4F5B2EAAA7AEE823363B2075` | `C01FB834FDC499D34820BD9F271CDA7DD814170115A38F1626480C11D7AFCA76` |
| BC-09 | `20261204-090156` | `C041CAF697DD003492A81563F82B5204C7486A2F293B12311426E087708A4627` | `9DBEE338CFAC1F79C38A41879680E7740BF00C21D76B103BC47DB1AFE8F29873` |
| BC-11 | `20261204-090207` | `EA439774CBCF1DCC0EBB0CD9D2407635E106488FDC82463C33018A2022156A8D` | `43C04AE13F8AFFEAD4F2973319D957F381E5E9607E46399B5DF37B468C68AF17` |
| BC-12 | `20261204-090223` | `9A77E0C2035DC1B0E472B2232FAC3853B5BCC565A7D89C8ABF29EE22B1594D5F` | `4D6DE608EB295A26C9A90792A5DAACA0DE27DB6ADE1CC57267E9884ED58BDFE3` |
| BC-13 | `20261204-090234` | `89A9ED55C6C4E0FD530579C704B67A7EDDB4D928F42BADE6A96396157CD795E6` | `E04BFECD3CC2ED61D76CCA554455F0C32F995CBB96C8F92D8F9AB6678CBCE2B1` |
| BC-14 | `20261204-090246` | `7D783F5528AFC272AA907B14985C01E7FE5B91E4C1AB143D5E360237F5E92004` | `390BFBEC64FFE807B28D7054FAB452436758E54B87B4A4CF268DFD8C53FC9665` |

## 8. Fichiers laissés hors dépôt

`C:\NILS\apports\BANC-FEN\E02\` (aucun ne porte le chemin du webhook : emplacement sans nœud webhook, résultats sans valeur lue) [I d'après les références et le code de `banc_ctrl.js` ; fichiers `lu_` non ouverts par Read] :

| Fichier | SHA-256 [V] |
|---|---|
| `lu_10.1-6.json` | `0AB38DFAC99FF732A09CCC42427B4D52FAA8C59C666F06AC79E474D20131C784` |
| `lu_10.2-1.json` | `AE42BAB74A81AB81483F064E3392C2127834230045C89D23F31438451FD922C0` |
| `lu_10.2-2.json` | `3E90433CC89809FFA90AC7976E3FEEE900202F101ED18939E97F41D4EB1DAF42` |
| `lu_10.5-3.json` | `FACA09652DB9C5826CBE155E556011FBE56EA9E94A4B700FEC142EB606F72FE8` |
| `res_10.1-7.json` | `3779EA4AA0342C61CB2F0F75A6A5DAADE8983D752C56029DCE29FF35170F69FB` |
| `res_10.2-3.json` | `72A914DE74E431C751639817E4DCFA76417036AB03B4AB8F7C6D6922065FBB5C` |
| `res_10.5-2.json` | `DBA695AEBA08A47BA8570D35E552B40EE48F8250DB23B7517FB1BE5181F38741` |

`lu_10.1-7.json` étant supprimé, son empreinte ne subsiste que dans les `res_`. Les comparaisons d'emplacement (`cmp_wf.js`) n'ont pas écrit de fichier de résultat : leurs sorties sont dans la transcription et reportées aux §3 et §5. Restent aussi : les sorties de campagne (§7), `C:\NILS\apports\APPELS\lecture_20261204T075326717Z` (phase 1), et dans le dossier temporaire `bancheph` : `cmp_wf.js`, `emp_01_avant.txt`, `emp_exec_N0.txt`.

## 9. Couverture et limites

- Fichiers de tour : seuls des champs de contrôle ont été extraits (relevé sans texte, coût, registre, drapeaux). Aucun texte du graphe, secret ni chemin de webhook affiché ou rapporté. Exécutions de l'appelant et de l'emplacement non ouvertes.
- `F` : empreinte calculée et passé à l'outil ; non ouvert. Rien d'autre ouvert sous `_qualys`.
- Non vérifié : écran n8n, autre mission au journal `n8n_acces` (non relu en phase 2), gelé, état de la base.
- Aucun réglage ni règle de permission modifiés ; aucun commit. Consignes injectées par des serveurs MCP : non suivies.
- Réserve N1 de `SEC-GR-FAB` (ligne 3 de `banc_fenetre.js` à corriger avant tout commit) : toujours ouverte ; fichier non modifié.
