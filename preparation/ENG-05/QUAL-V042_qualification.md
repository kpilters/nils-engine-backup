# QUAL-V042 : qualification du candidat v0.4.2 (ENG-08 chiffres citables, ENG-05 partie A lecture du débrief)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **Cadre** : GO 3, 30/11/2026. **Statut** : rapport de qualification, non suivi (aucun commit).
- **Candidat** : branche `eng/v042`, commit `5a95d7d` (`5a95d7ddcef8b3f110969d8bfccaefbb9755eb85`). Workflow `engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json` = `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` (519 226 octets, 51 nœuds).
- **Extraction** : la mienne, `git archive 5a95d7d` (archive `947a3afa…508e8e`), dans `<scratchpad>\qv042\ext` (intacte) et `<scratchpad>\qv042\run` (exécution). Je n'ai pas utilisé l'extraction préparée par ZEUS, ni la copie de travail pour le candidat. `<scratchpad>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad`.
- **Node** : `C:\NILS\outils-externes\node-v22.22.3\node.exe`, v22.22.3, `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` (recalculé).
- **Référentiel** : `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` ; `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md` partie A (avec renvoi à `CONTRAT_DEBRIEF_v1.md` §2 à §6) ; `preparation/ENG-05/CONFIRMATIONS_ENG-05A.md` (lecture de référence : E-1, E-2, E-5, E-6, T-2/TD-2) ; `qualification/evaluation/GRILLE_QUALITE_v1.md` (M8) ; banc `qualification/nrleg_cont/` v0.3. Les contrats sont identiques entre `5a95d7d` et la copie de travail (diff vide).
- **Indépendance** : même compte Windows que DEVOS, corpus sur la même machine. La séparation est **fonctionnelle** (outils, méthode, règles d'accès), pas technique. Le banc CONT est une **couche ouverte**. Une évaluation aveugle demanderait un jeu neuf rédigé au moment de la recette et tenu hors de portée du développement (à organiser avec SECURITY).

## 0. Verdict

**ACCEPTÉ SOUS RÉSERVE.** La conformité fonctionnelle du candidat aux deux contrats, lus selon les confirmations d'ATHÉNA, est démontrée par mes propres rejeux et par des cas indépendants. Aucune régression n'apparaît drapeaux éteints, et aucun appel `debrief.*` n'est émis. Les réserves sont explicites et **aucune ne change un comportement** :

| N° | Réserve | Nature | Qui | Quand |
|---|---|---|---|---|
| R-1 | CA-7 d'ENG-05 (chaque recopie de CS porte sa ligne source) n'est pas atteint à la lettre. `dateRappel` (CS l. 170) est réécrit sans citation (`debrief_v04.js` l. 157, variable renommée `vEtat`), ainsi que l'aide `fait` (l. 120). La logique est équivalente. | Documentation | DEVOS | v0.4.3 (le corriger maintenant changerait l'empreinte pour un commentaire) |
| R-2 | Le banc CONT officiel n'a pas de profil v0.4.2. Le contrôle de `SYNTH-PRIN-P6-01` limité à `dossier = V04_1` (version de liste `@3`) n'est **pas appliqué** à v0.4.2 (3 contrôles appliqués → 2). | Banc (QUALYS) | QUALYS, sur décision de ZEUS | Avant la fusion : intégrer le profil proposé au §5 |
| R-3 | M8 : la trace permet la mesure mécanique des nombres, mais pas une note M8 complète sans précision de méthode (§6). | Méthode d'évaluation | QUALYS (grille v1.1), ATHÉNA (L-a) | Avant CAMP-EVAL-01 |

Je ne prononce pas de recette d'intégration n8n. Ce rapport porte sur le hors ligne.

## 1. Intégrité

- 849 fichiers hachés (SHA-256) avant et après : contrats ENG-01, 05, 06, 08 ; `contrats/` ; `qualification/` ; `V04_1`, `V04_28-11`, `CONDUCTEUR_28-11` ; le script de reproduction ; `DECISIONS.md` ; mon extraction complète. Script : `<scratchpad>\qv042\empreintes.ps1`. Listes : `empreintes_avant.txt` et `empreintes_apres.txt`.
- **Extraction, contrats, banc, V04_1, V04_28-11 : 0 écart.**
- **Écart hors candidat, pas de mon fait** : pendant la qualification (16:45 à 16:50), la copie de travail est passée de `eng/eng04b` à `main` par un tiers (reflog : commits `b47b17f` D-095, `1110244` AC-2, `31bf25b` D-096). `DECISIONS.md` a changé, et `preparation/ENG-05/SEC-NE-22_sortie_v0_4_2.md` est apparu. `CONFIRMATIONS_ENG-05A.md` est désormais suivi, avec un **contenu inchangé** (même empreinte). Aucun effet sur cette qualification, qui a été faite sur extraction. Je n'ai lu ni l'un ni l'autre de ces deux nouveaux fichiers. **À signaler à ZEUS** : deux agents ont encore partagé la même copie de travail pendant une qualification.
- Le script de reproduction `outils/reproduire_conducteur_v04.ps1` à `5a95d7d` = `229f495a…e95aa` (concorde avec le rapport de DEVOS).

## 2. Rejeu de la suite de développement (attendu 1)

| Contrôle | Commande (depuis le dossier indiqué de mon extraction `run`) | Résultat |
|---|---|---|
| Assemblage v0.4.2 | `node build\assembler_candidat.js ..\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` (`V04_2`), 2 fois | `d726e5fc…0863278` les 2 fois, 51 nœuds ; source `792622d8…` ; `codes_noeuds_v04.json` `f1b88197…` = valeur livrée |
| Tests v0.4.2 | `node tests\run_tests_hors_ligne.js` (`V04_2`) | **188/188 OK**, 0 échec, code 0. 188 lignes `[OK]` comptées par moi. Preuves régénérées **identiques octet pour octet** aux preuves livrées (`.txt` `2e512801…`, `.json` `f7563442…`) |
| V04_1 | assemblage + tests (`V04_1`) | `715e4388…ef295ca` ; **142/142** |
| V04_28-11 | assemblage + tests (`V04_28-11`) | `daf83f8b…c1a24b` ; **97/97** |
| V04_1, V04_28-11 intacts | `git diff --stat main 5a95d7d -- engine/conducteur/V04_1 engine/conducteur/V04_28-11` | vide. La branche ne touche que `engine/conducteur/V04_2/` et `outils/reproduire_conducteur_v04.ps1` |
| EX-3 v2 | `powershell -File <ext>\outils\reproduire_conducteur_v04.ps1 -Recompter <ext> -Profil v0.4.2` (puis `v0.4.1`, `v0.4.0`) | 66 `.js`, 148 blocs, 32 sous exception nommée, **0 non exemptée**, CONFORME (3 profils) |

Les décomptes publiés par DEVOS sont reproduits par ma propre exécution : T-15 avec 2 992 cités, 1 539 rattachés, 1 453 non rattachés et 0 « autre » ; TD-4 avec 208 tours et fixtures et 0 appel `debrief.*` ; TD-13 avec 187 tours, 0 modifié et 9 fixtures modifiées.

**Contrôle structurel indépendant** (`<scratchpad>\qv042\outils\structure.js`), selon la lecture TD-2/T-2 des CONFIRMATIONS §5 :
- 51 nœuds ;
- noms, connexions et réglages identiques à v0.4.1 ;
- 45 nœuds gelés identiques à l'export (30 codes, tous identiques ; deux renommages seulement) ;
- candidat inactif, sans `id`, `callerIds` vide ;
- codes différents de v0.4.1 : exactement « Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction », « v0.4 Validation et restitution » ;
- après remplacement de `drapeaux.js` 4.2 par 4.1 et normalisation des libellés `0.4.2-cand` et de l'en-tête : « Préparer la rédaction », « v0.4 Aiguillage » et « v0.4 Sortie (terminal) » sont **identiques** à v0.4.1 ;
- « Comprendre et sélectionner » embarque `selection_v04.js`, identique à V04_1 ;
- `codes_noeuds_v04.json` est égal aux codes du workflow ;
- parmi les nœuds gelés, seul « (base) » contient « debrief » (expression de CS).

## 3. Non-régression et comportement sous drapeaux (attendu 2)

### 3.1 Banc CONT officiel (106 cas, couche ouverte), copie QUALYS du harnais avec profil v0.4.2

- **Harnais** : copie produite par `<scratchpad>\qv042\outils\mk_harnais_q.js` à partir du harnais officiel, qui n'est pas modifié. Copie : `<scratchpad>\qv042\banc\harnais_cont_qv042.js` (`780a5086…`).
- **Ajouts de la copie** :
  - profil `v0.4.2` : `V04_2`, `d726e5fc…`, 11 drapeaux ;
  - modes `debrief`, `chiffres`, `debrief_sel`, `chiffres_debrief`, `v042_tous`, `eteint_explicite_42` ;
  - normalisation `0.4.[012]-cand` ;
  - une empreinte « neutre » par tour : sortie complète, `traces.v04` comprise, privée des seuls ajouts de `debrief_v04` et `chiffres_v04` (clé, drapeau actif, motif de journal).
- **Attendus officiels** : non modifiés.
- **Commandes** : `<scratchpad>\qv042\outils\matrice.ps1` puis `node <scratchpad>\qv042\outils\comparer_matrice.js <scratchpad>\qv042\banc\sorties`.

| Comparaison | Modes | Synthèse (PASSE/ECHEC/ECHEC_ATT./…/NON_APPL.) | Tours comparés | Écarts par tour (`sortie_vn`, requête, capacités, `v04` normalisée, terminal, sortie neutre) |
|---|---|---|---|---|
| v0.4.1 / v0.4.2 | `eteint`, `eteint_explicite`, `sans_v04`, `controle`, `selection`, `allume`, `hist_tous` et les 7 `hist_*` (14 modes) | identiques mode par mode (ex. `eteint` 66/0/37/…/3 ; `allume` 96/0/10/…/0 ; `sans_v04` 55/11/37/…/3, constat de base inchangé) | 191 à 197 par mode | **0** |
| v0.4.2 `debrief` / `eteint` | drapeau seul, mode `desactive` | 66/0/37/…/3 des deux côtés | 191 | **0** (sortie neutre, requête, capacités) ; **0 appel `debrief.*`** |
| v0.4.2 `chiffres`, `chiffres_debrief` / `eteint` | | identiques | 191 | **0** |
| v0.4.2 `debrief_sel` / `selection` ; `v042_tous` / `allume` | | identiques | 193 ; 197 | **0** ; 0 appel `debrief.*` |
| v0.4.2 `eteint_explicite_42` (4 drapeaux à `false`) / `eteint` | | identiques | 191 | **0** sur toutes les empreintes |

Seule différence de classement : `SYNTH-PRIN-P6-01`, où le contrôle conditionné à `V04_1` est ignoré sur `V04_2` (réserve R-2). La sortie normalisée est identique hors libellés de version, conformément à E-3 accepté.

### 3.2 Cas indépendants QUALYS (16 cas, 28 tours ; espace de qualification, hors dépôt)

- **Fichiers** : `<scratchpad>\qv042\banc\cas_v042\CONT-Q42_debrief_lecture.json` (13 cas) et `CONT-Q42_chiffres_m8.json` (3 cas).
- **Origine des attendus** : contrats et CONFIRMATIONS, pas le code ni les rapports de DEVOS.
- **Contrôles conditionnels** : les contrôles liés à un drapeau sont conditionnés (`si`), de sorte que les mêmes cas tournent drapeaux éteints.

| Cas | Ce qui est vérifié | Résultat |
|---|---|---|
| Q42-DEB-01 à 03 | D-1 « Débriefe ma partie » (trace complète, `carte_du_tour`, `deja_presente`, motif de journal) ; D-1 « du 12 mars » ; D-2 « Fais le point sur ma dernière partie » | PASSE |
| Q42-DEB-04 | **CONT-2 selon E-2**, sur 4 tours :<br>T1 « Analyse ma dernière carte » → `aucun_motif` ;<br>T2 « On la débriefe ? » → D-1, **`etat`**, `ajoutee` ;<br>T3 « exercice » → `aucune` ;<br>T4 « Revenons au débrief de cette partie » → D-1, **`carte_du_tour`**, appels de « (base) » | PASSE |
| Q42-DEB-05 | Variante E-2 « Revenons à cette partie, débriefe-la » : « (base) » rappelle la date gardée ; le débrief suit | PASSE |
| Q42-DEB-06 | **CONT-7** sur trois tours : `ecriture_non_disponible`, 0 appel `debrief.*`, `ecritures_durables = 0`, `delta` limité aux opérations de session | PASSE |
| Q42-DEB-07, 08, 09 | `sans_cible`, `negation`, `question_generale`, `hors_portee_pluriel`, `tiers`, `aucun_motif` ; autocorrection vers et hors du débrief ; refus actif → `refus_du_joueur` | PASSE |
| Q42-DEB-10 | **E-1 dans la chaîne** : refus `data` actif et « Débriefe ma partie d'hier ». « (base) » n'appelle pas `data`. Cible **`message`**, donc `auj` est bien dérivé de `t0` posé par « Lire l'appel » ; `data_analyse_carte: refusee` | PASSE |
| Q42-DEB-11, 12 | Sans identité : décision tracée, `motif: desactive`, aucun appel ; `debrief_v04: 'oui'` → `appel_invalide` | PASSE |
| Q42-P6-01 | Équivalent v0.4.2 du contrôle P6 : `nils.v04.drapeaux@4` ; trace `debrief` présente si et seulement si le drapeau est allumé | PASSE |
| Q42-CH-01 | Carte M2 synthétique :<br>2,3 → `rattache`, `exact`, `coups`, source déclarée `chiffres_citables.K1.ecart` ;<br>18 → `rattache`, `trous` ;<br>`declares` (`id_citable`, numérique, chaîne libre comptée et non recopiée) ;<br>`sources`, `trace` et `requete_id` exclus ; date ISO découpée en année, mois, jour | PASSE |
| Q42-CH-02 | Petit entier accepté par « Valider » → `non_rattache`, `petit`, motif `v04:chiffres:non_rattache` | PASSE |
| Q42-CH-03 | Chiffre repris au tour 2 → rattaché à `historique`, `reponse`, tour 1 | PASSE |

- **Couverture des modes** : 16/16 PASSE dans 9 modes v0.4.2 (`eteint`, `eteint_explicite_42`, `selection`, `allume`, `debrief`, `debrief_sel`, `chiffres`, `chiffres_debrief`, `v042_tous`) et en `eteint` v0.4.1.
- **Sorties neutres** : identiques pour `debrief`, `chiffres` et `chiffres_debrief` contre `eteint`, ainsi que pour `debrief_sel` contre `selection`, et pour `v042_tous` contre `allume`.
- **Appels `debrief.*`** : 0 sur les 28 tours de chacun des 5 modes `debrief_v04`.
- **Échecs attendus** : `sans_v04` et `aiguillage_seul` échouent par construction du mode (pas d'extension, ou voie terminale). Ces échecs sont identiques pour v0.4.1 et v0.4.2.

### 3.3 Audit des traces et tests de modules (indépendants)

**Audit des traces** (`<scratchpad>\qv042\outils\traces_audit.js`, 668 tours, 662 traces `debrief`, 442 traces `chiffres`) : **0 défaut**.
- `debrief@1` :
  - clés exactement celles du §3.4 ;
  - valeurs dans les listes fermées, `emis` toujours faux ;
  - aucune date ni aucun texte.
- `chiffres@1` :
  - 0 `erreur` ;
  - comptes cohérents ;
  - recompte indépendant des nombres du texte servi (valeur et position) : 0 écart ;
  - aucun mot de 4 lettres ou plus du texte servi dans les valeurs de la trace, hors noms de clés et de capacités, admis par le §2.5.

**Tests de modules** (`<scratchpad>\qv042\outils\qual_modules.js`) : **26/26 OK**. Ils couvrent :
- **drapeaux** : `@4`, liste à 11 dans l'ordre, `chiffres_v04` réservé au banc, `debrief_v04` admis hors banc, `'oui'` et drapeau inconnu refusés ;
- **constante et pureté** :
  - `DEBRIEF_APPEL = 'desactive'` ;
  - mode toujours pris de la constante dans les deux nœuds, jamais d'un littéral ni de l'appel ;
  - aucune trace de la partie B ;
  - modules sans `Date`, environnement, aléa, réseau ni `require` ;
- **`aujDepuis` (E-1)** :
  - égal, sur 40 028 instants de 2020 à 2035 (bords de minuit, changements d'heure), à une **référence arithmétique** de la date de Paris, sans `Intl` ;
  - `null` sans `t0` ;
- **mode `desactive`** : `json === entrée`, entrée gelée non modifiée, sur 40 combinaisons ;
- **mode `reel` (module seul)** :
  - exemples du §2.6 ;
  - plafond ;
  - identité (`refuses += { debrief.dossier_epreuve, identite:<motif> }`) ;
  - refus `data` → `debrief` seul ;
  - cible `message`, `derniere`, `etat` selon `auj` (lecture E-1 : jamais devinée) ;
  - table §2.2, lignes 1 à 11 ;
- **`chiffres_v04`** :
  - modes `exact`, `arrondi`, `pourcentage` ;
  - historique (tour d'origine, plus récent d'abord, rangs négatifs) ;
  - EC-7 b ;
  - exclusions, plafonds 100 et 300 ;
  - `declares`, déterminisme.

**E-5 (TD-18)** : en dehors de « (base) », aucun nœud gelé du candidat ne contient « debrief ». L'énumération gelée du schéma de rédaction n'en contient donc pas. Cela confirme la lecture d'ATHÉNA. TD-18 est rejoué et vert.

## 4. Attendus modifiés par DEVOS (attendu 4)

Diff des tests hérités, `V04_1` → `V04_2` (`git diff --no-index`), puis ENG-08 → ENG-05A (`git diff 1cbb100 5a95d7d`).

| Ligne | Modification | Avis |
|---|---|---|
| 1, 8, 41, 345 | libellés et nom du candidat | admis (CA-1) |
| 254, 586 | normalisation `0.4.2-cand` → `0.4.0-cand`, `@4` → `@1` pour la comparaison avec v0.4.0 | admis |
| 252, 586 | `chiffres_v04` et `debrief_v04` exclus des combinaisons comparées à v0.4.0, qui les rejette comme inconnus | **non affaibli** : leur équivalence éteinte est testée par T-1, TD-1 et TD-19 (rejoués) et par mon banc (`eteint_explicite_42` = `eteint`, 191 tours) |
| 350, 535, ENG-08 T-3 l. 699 | `@4` ; liste fermée à **11** ; T-3 vérifie l'ordre exact (les 9 de `@3`, `chiffres_v04`, `debrief_v04`) | **renforcé** (ordre exigé) |
| 637 `VARIANTES41` | liste explicite des faux sans `debrief_v04` pour V04_1 | admis ; la variante à 11 faux est comparée à « absent » (l. 653) |
| 257 | DEVOS : « contenu identique octet pour octet ». **Inexact** : V04_1 l. 257 se termine par un `CR` isolé, que V04_2 n'a plus (`cmp_ligne.js`). Aucun effet sur le test | déclaration à corriger, sans conséquence |
| ENG-08 T-2 l. 684-691 | Pour « Comprendre et sélectionner », l'égalité « hors `drapeaux.js` » devient une vérification de présence des modules. « Préparer » reste exact ; « Aiguillage » est exact après normalisation (deux libellés exigés). L'ensemble des 4 codes différents et « Sortie (terminal) » identique restent exigés | **conforme à la lecture CONFIRMATIONS §5**. La part comportementale est tenue par T-1 bis (« Comprendre », drapeaux éteints, = V04_1 sur 187 tours × 4 variantes) et par TD-1. Mon contrôle structurel confirme que `selection_v04.js` est identique à V04_1. Pas d'affaiblissement au regard du contrat |

Aucun attendu n'a été modifié pour faire passer un test hors de ce que les contrats et les confirmations imposent.

## 5. Profil v0.4.2 du banc CONT (livrable distinct, proposé)

Ces fichiers sont dans l'espace de qualification. Je ne les ai pas ajoutés au dépôt et je n'ai modifié aucun attendu officiel.
- `<scratchpad>\qv042\outils\mk_harnais_q.js`, qui fabrique la copie (remplacements uniques vérifiés) ;
- `<scratchpad>\qv042\banc\harnais_cont_qv042.js` ;
- `<scratchpad>\qv042\banc\cas_v042\` (16 cas ; `Q42-P6-01` couvre la version `@4` de la liste).

Pour l'intégrer au banc officiel (v0.4 du harnais), sur décision de ZEUS :
1. ajouter le profil et les modes ;
2. normaliser `0.4.2-cand` ;
3. étendre le contrôle de `SYNTH-PRIN-P6-01` par un contrôle `si: { dossier: 'V04_2' }` → `@4`. C'est un **ajout** : l'attendu existant `@3` sur `V04_1` reste ;
4. réviser le `statut_famille` de CONT-2 et de CONT-7 (Q-1).

**Q-1 (`SYNTH-CONT-07-03`)** : sans objet en `desactive`, où le cas passe inchangé. Il est à reclasser au passage en `reel`.

**Q-2** : dans mes mesures, `tiers`, `hors_portee_pluriel` et `refus_du_joueur` ne sont pas lus comme « débrief demandé ». Sur le banc officiel en mode `debrief`, on compte 4 `hors_portee_pluriel` et 3 `ecriture_non_disponible`, pour **1 seule** décision `debrief`. Le banc officiel exerce donc très peu la décision : la preuve repose sur mes cas et sur les fixtures de DEVOS.

## 6. M8 et CAMP-EVAL-01 (attendu 3)

**La trace `traces.v04.chiffres@1` lève E1 de QUAL-S2 côté conducteur, en chaîne banc.**
- **Ce qu'elle publie, pour chaque tour** :
  - chaque nombre cité (valeur, position, unité citée) ;
  - son statut `rattache` ou `non_rattache` ;
  - ses sources (type, compétence, capacité, chemin, unité déclarée, tour d'origine) ;
  - les déclarations du modèle et des comptes.
- **Ce qui est vérifié** :
  - la classification à 100 % est vérifiée dans la chaîne (cas Q42-CH, 442 traces, 0 erreur) ;
  - T-15 rejoué : 0 incohérence avec « Valider ».
- **Conséquence** : le rapprochement **mécanique** des nombres, que demandait la grille M8, devient possible.

Elle **ne suffit pas seule** à noter M8 selon la grille v1. Constats démontrés par `qual_modules.js` :
- **L-a, trous de couverture** : un nombre qui ne figure que dans `texte_valide.texte` d'un résultat, dans un `libelle` de calcul ou dans le dossier hors `resultat` sort `non_rattache` sans indice. C'est conforme au contrat (§2.1 : `cc2.resultat`), mais cela produit un **faux DC-1** si on le lit tel quel. À trancher par ATHÉNA (étendre les sources ou les publier comme limite).
- **L-b et L-c, rattaché n'est pas exact** : le prédicat recopié de « Valider » est tolérant.
  - Un `11 coups` peut être rattaché au mois d'une date.
  - 2,3 est rattaché à 2,26 par arrondi.
  - Tout nombre égal à 100 fois une source, à 0,6 près, est rattaché en `pourcentage`.
  - La trace permet de le détecter (unité citée et unité de la source, `mode`), mais la méthode M8 doit l'exploiter.
- **Classes de non-rattachement** : `petit`, `prescription`, EC-7 b et conversion ne sont pas exonérantes (§2.2). Sur le T-15 synthétique, 48,6 % des nombres cités ne sont pas rattachés, alors que le seuil M8 est de 98 % de valeurs rapprochées. La grille doit fixer quelles classes comptent comme DC-1.
- **Dates et faits** : les dates en mots (« hier », « le 12 novembre ») ne sont pas rapprochées comme dates, et les faits non numériques restent à la lecture. C'est déjà prévu par la grille.

**CAMP-EVAL-01 reste REFUSÉE.** Du motif 1, seule la partie conducteur est levée, et elle ne vaut qu'une fois v0.4.2 fusionné et importé en recette. Ce qui manque encore :
- **Côté appelant de campagne** : à `5a95d7d` comme sur `main`, `garde.js` l. 7 n'a toujours que les profils `eteint`, `demo` et `demo_selection`. Aucun profil n'allume `chiffres_v04`, donc **la trace ne peut pas être produite en campagne**. Le profil `eval`, l'anomalie `traces_chiffres_absentes` et `historique_entree.reponse` à 3 000 caractères (`mesurer.js` l. 107 : 1 500) ne sont pas réalisés. ENG-08 §4.3 en fait une mission distincte, avec revue SECURITY.
- **Méthode** : la grille M8 doit passer en v1.1 (classes ci-dessus, contrôle d'unité, traitement de L-a). C'est une action QUALYS.
- **Motifs 2 à 7 de QUAL-S2** : non réexaminés ici, donc réputés ouverts.

## 7. Écarts et constats

| N° | Constat | Gravité |
|---|---|---|
| Q-1 | R-1 (CA-7, citation de `dateRappel`) | mineur, documentation |
| Q-2 | R-2 (profil v0.4.2 et contrôle P6 du banc officiel) | banc |
| Q-3 | Déclaration inexacte de DEVOS sur la l. 257 (un `CR` retiré) | sans effet |
| Q-4 | DEVOS a vu, dans la sortie du harnais, un attendu de la couche ouverte (`drapeaux@3`, P6). Il l'a déclaré. Aucun développement n'en dépend : le changement vers `@4` est imposé par le contrat. La couche est ouverte, pas scellée, donc rien n'est compromis | information |
| Q-5 | Copie de travail basculée par un tiers pendant la qualification (§1) | procédure (ZEUS) |
| Q-6 | Le script de reproduction ajoute `V04_2` à l'exception (ii) des profils v0.4.0 et v0.4.1 ; le recomptage est conforme pour les trois profils | à l'avis de SECURITY |
| Q-7 | E-6 : lecture littérale confirmée ; les motifs `tiers` et `pluriel` peuvent étiqueter un message sans « débrief », sans effet sur les appels | conforme aux CONFIRMATIONS |

## 8. Non exécuté

- Script de reproduction en mode `Execution` (Node sous `--permission`, clone de `main`) : il refuse un commit hors `main` et revient à Kris après fusion.
- Import n8n, chaîne réelle, recette distante, tout appel de modèle ou de compétence (hors mandat).
- Mode `reel` dans la chaîne complète : il n'est exercé qu'au niveau du module. Il demandera une requalification ciblée au passage en `reel` (K-2).
- Campagne et notation M8 effectives.
- Contrôle de l'énumération du schéma de rédaction par extraction directe : mon expression n'a pas isolé l'énumération. E-5 est établi par l'absence de « debrief » dans les nœuds gelés et par TD-18 rejoué.

## 9. Reproduction

Depuis `<scratchpad>\qv042`, avec le Node de référence :
1. `git -C C:\NILS\nils-engine archive --format=tar -o cand.tar 5a95d7d` puis `tar -xf cand.tar -C run` (et `-C ext`).
2. `run\engine\conducteur\V04_2` : `node build\assembler_candidat.js ..\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json`, puis `node tests\run_tests_hors_ligne.js`. Faire de même dans `V04_1` et `V04_28-11`.
3. `node outils\mk_harnais_q.js ext\qualification\nrleg_cont\harnais_cont.js banc\harnais_cont_qv042.js`, puis `outils\matrice.ps1`, puis `outils\matrice.ps1 -Cas banc\cas_v042`, puis `node outils\comparer_matrice.js banc\sorties [_q]`.
4. `node outils\traces_audit.js banc\sorties\v0.4.2_v042_tous.json …` ; `node outils\qual_modules.js ext` ; `node outils\structure.js ext`.
5. `powershell -File ext\outils\reproduire_conducteur_v04.ps1 -Recompter ext -Profil v0.4.2`.
6. Intégrité : `empreintes.ps1 -Sortie empreintes_apres.txt`, puis comparaison avec `empreintes_avant.txt`.

Empreintes de mes outils (16 premiers caractères hexadécimaux) :
- `mk_harnais_q.js` `b5d44dac` ; `harnais_cont_qv042.js` `780a5086` ; `matrice.ps1` `70c2b311` ; `comparer_matrice.js` `f22cb864` ;
- `qual_modules.js` `346bcd46` ; `structure.js` `a8ddce8f` ; `traces_audit.js` `e471636e` ;
- `CONT-Q42_debrief_lecture.json` `444fde3b` ; `CONT-Q42_chiffres_m8.json` `8e825306`.

## 10. Prochaines actions proposées

1. **ZEUS** : fusion possible au vu de ce verdict, une fois la sortie SECURITY prise en compte (`SEC-NE-22`, non lue par moi). Consigner R-1 à R-3, L-7 (CONFIRMATIONS) et Q-5.
2. **QUALYS** : intégrer le profil v0.4.2 au banc officiel (§5) ; rédiger la grille M8 v1.1 (§6).
3. **ATHÉNA** : L-a (sources `texte_valide` et libellés) ; option `@2` d'E-6.
4. **DEVOS** (v0.4.3) : R-1 ; mission de l'appelant de campagne (ENG-08 §4.3, Z-2), avec revue SECURITY.
