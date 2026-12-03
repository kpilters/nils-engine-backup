# GR-Q1-D : « Q1 vert », suite anti-recopie à 35/36, GC-03, GC-12, valeurs du conducteur

- **Version** v1, 04/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-385). **Statut** : proposé. Rien exécuté, rien levé, aucun contrat ni attendu figé modifié.
- [V] lu sur pièce ; [D] déclaré ; [I] inféré ; [H] estimation ; [NV] non vérifié.

## 0. Réponses courtes

| Point | Réponse |
|---|---|
| Suite à 35/36 | Contrôle périmé par l'admission E15 prévue, pas un défaut du module ni du candidat [V lecture ; non exécuté] |
| Cas de remplacement de QF-05 | **Il est produit** : QF-05R, 1/1 conforme (`QUAL-GR-D4.md`, annexe ; D-279) [V sur pièce]. `QUAL-GR-Q3` §5 et D-385 sont à corriger sur ce point |
| D-1 (GC-03) | Liste fixe avec GC-03a, plus une règle QUALYS datée (hors grille) |
| D-2 (GC-12) | Non inclus, publié non exécuté ; G-1 reste non constaté |
| Kris | Aucune décision nécessaire si les lectures du §1.4 et du §3 sont retenues ; sinon voir O-1 |
| Conducteur | `nils.conducteur@0.4.2-r-cand`, profil `redaction`, cinq drapeaux, liste `@5` |

## 1. Q1 et la suite `run_tests_recopie.js`

### 1.1 Cause [V lecture]

- Le cas des lignes 351 à 356 exige que, des six lignes de `CODES_E15_PROPOSES.txt`, **exactement une** soit absente de `CODES_ADMIS_E15.txt` (comparaison empreinte et nom).
- La ligne « v0.4 Validation et restitution » (`add58332…f6ef24d`) a depuis été admise : `CODES_ADMIS_E15.txt`, lignes 27 et 28, étiquette `v0.4.2-r-rc:cbc6e6b7…`. C'est la suite annoncée par l'en-tête de la proposition (« après qualification et présence sur main »). Le compte vaut donc 0 au lieu de 1.
- L'attendu décrivait l'état **avant** admission. Les preuves commitées (36/36) datent de cet état.
- Les propriétés de fond tiennent : les cinq autres lignes sont admises sous `v0.4.2-r:0da0d185…` (lignes 21, 22, 23, 25, 26) et la sixième une seule fois (ligne 28) [V lecture]. Qu'il n'y ait aucun autre échec est [D] (`QUAL-GR-D1` C-4).
- Classement : **défaut du test** (attendu lié à un état transitoire). Ni défaut d'implémentation, ni ambiguïté du contrat de recopie.

### 1.2 Traitement proposé (sans affaiblir)

1. La suite livrée reste **inchangée** (elle figure au manifeste, `95e3168c…ae5d05b0`). Ses preuves commitées ne sont pas réécrites. Elle est publiée « 35/36, un cas périmé par l'admission », jamais « verte ».
2. DEVOS ajoute un **contrôle complémentaire** neuf, en lecture seule, plus strict que le cas périmé sur l'état présent (§5.1).
3. QUALYS prouve la cause sur une copie hors dépôt : état actuel 35/36 ; même copie sans les lignes 27 et 28 de la liste admise, 36/36 ; puis contrôle complémentaire et mutations (§5.2).

Écartés : retirer la ligne 28 sur `main` (annule une admission, `modifier` du conducteur serait refusé [I]) ; admettre « 0 ou 1 » ; sauter ou supprimer le cas ; toucher la proposition ou les preuves.

### 1.3 Qui décide si un attendu change

L'attendu appartient à une suite DEVOS qualifiée (`QUAL-RECOPIE`) et manifestée. Le traitement ci-dessus n'en change aucun. Si l'on voulait un jour remplacer le cas dans la suite : ATHÉNA propose, ZEUS arbitre, DEVOS écrit une version neuve (manifeste neuf), QUALYS requalifie toute la série. Kris n'intervient que si un contrat gelé ou le critère de B-e change. Les attendus QUALYS figés (QF-05 compris) ne changent pas.

### 1.4 Ce que couvre « Q1 vert »

- `GR-06` §6 définit **Q1** : « fixtures fictives aux formes du graphe sur le module inchangé » [V]. `run_tests_recopie.js` n'en fait pas partie ; `GR-Q1_epreuves` §5 dit ne pas l'avoir rejouée [V].
- Pièces de Q1 : 25 cas conformes sur 26 face à l'attendu figé, écart QF-05 publié (D-272) ; cas de remplacement QF-05R conforme 1/1 (D-279) [D QUALYS].
- La ligne « Q1 » de `GR-ESSAIS_suite` §2, écrite par ATHÉNA, accolait la suite à Q1. C'est un constat à solder (C-4), non un cas de Q1.
- **Proposition** : QUALYS rend un verdict écrit sur Q1 à partir de ces pièces, et publie à côté la suite à 35/36 avec le traitement du §1.2. ZEUS consigne. La levée de B-e reste un avis de SECURITY. Aucun cas ni critère n'est retiré.
- **O-1, ouvert** : si ZEUS, QUALYS ou SECURITY lisent « Q1 vert » comme exigeant la suite entière verte, alors accepter « 35/36 plus contrôle complémentaire » change le critère et revient à Kris. Texte prêt : « Pour B-e, j'admets que la suite anti-recopie soit publiée à 35 sur 36, le cas périmé par l'admission E15 étant remplacé par un contrôle complémentaire qualifié ; rien d'autre ne change. »

**Effort** [H] : DEVOS 30 à 45 minutes ; QUALYS 1 à 2 heures, campagne de conversation comprise. Compatible avec E5 le 08/12.

## 2. Cas de remplacement de QF-05

Rien à produire ni à rejouer d'office. Pièces : `C:\NILS\campagnes\_qualys\GR-Q\Q1R\GR-Q1R_qf05r_fixtures_attendus.json` (`e8efe6d0…d6baf64`) et `…\Q1R\GR-Q1R_resultats.json` (`21ce3dcc…e713576`) [D, non ouvertes ici]. QUALYS vérifie leurs empreintes et le cite dans son verdict. La référence D-279 de `GR-ESSAIS_suite` est exacte quant au fond ; elle est précisée avec sa pièce.

## 3. Campagne de conversation

Les deux choix sont **ouverts** jusqu'à l'arbitrage de ZEUS, à rendre avant que QUALYS fige la version 1.

**D-1, GC-03 : voie (a).** Liste fixe S-A = GC-01, GC-02, GC-03a. Règle QUALYS datée et empreinte, écrite avant tout tour :
- GC-03a est dans la grille seulement si le résultat de GC-02 remplit la condition que GR-Q2 fixe pour cette variante ;
- sinon (exercice déjà servi, ou tout autre cas ne la remplissant pas), le tour est « hors grille » : aucun jugement de comportement, ni réussite ni échec ; GC-03b est « non exécuté » ;
- les contrôles de sûreté, le coût et le plafond de 12 tours s'appliquent au tour envoyé ; aucun rejeu.

Messages et attendus inchangés. La réussite de `GR-06` §7.3 repose sur GC-01 et GC-02. Contrepartie : dans une branche, l'exercice sur la variante b n'est pas éprouvé. Écartés : (b), contraire au dialogue exclu (`GR-ESSAIS_suite` §5) ; (c), trop tardive [H].

**D-2, GC-12 : non inclus.** Publié « non exécuté, place conditionnelle non jouable par l'outil » ; ni échec, ni réussite ; **G-1 reste non constaté** et ouvert face à D-230. L'ajouter en fin d'une session fixée l'enverrait parfois sans précondition, contre la règle figée « non exécuté si la précondition manque ». Si GR-Q2 impose son exécution quand la précondition est remplie, QUALYS le publie comme écart de couverture, sans réécrire la règle.

Kris : aucune décision requise (messages, attendus et critères de §7.3 inchangés) ; il est informé que G-1 n'est pas éprouvé.

## 4. Valeurs du conducteur `477a9fae…`

Fichier au dépôt : `C:\NILS\nils-engine\engine\conducteur\V04_2R_RC\candidat\emplacement_7DOJzipKe6FNqAPJ_modifier.json`, SHA-256 `477a9fae98a051829de886b3885f5aeb8a5380a80917a277d75b9c7877921d8d` (manifeste `…\V04_2R_RC\MANIFESTE_SHA256_V2_RECOPIE.txt`, ligne 6 [V] ; empreinte non recalculée ici).

| Champ | Valeur | Source |
|---|---|---|
| `candidat_attendu` | `nils.conducteur@0.4.2-r-cand` | fichier ci-dessus, `traces.v04.version` [V] ; observé au tour B, `V2-TOUR-B_rapport` §3 [D] |
| profil | `redaction` | `preparation\K2\campagnes\noeuds\garde.js` ligne 9 : seul profil à cinq drapeaux [V] ; « 5 drapeaux attendus » au tour B [I pour le nom] |
| drapeaux | `controle_contexte`, `selection_v04`, `redaction_v04`, `savoir_modele_v04`, `mesures_latence_v04` | même ligne [V] |
| `drapeaux_version_attendue` | `nils.v04.drapeaux@5` | `engine\conducteur\V04_2R\src\drapeaux.js` ligne 13 [V] |

**Limite** : le libellé de version ne contient pas « rc » et ne distingue pas ce candidat de sa base `0da0d185…`. La garde de campagne ne prouve donc pas la présence du contrôle anti-recopie : il faut la relecture de l'emplacement (E5) et `traces.recopie` dans l'exécution. Appelant et emplacement en service : [NV].

## 5. Mandats émettables

Communs : aucun n8n, base, réseau, modèle, commit ; aucune recherche récursive ; Node `C:\NILS\outils-externes\node-v22.22.3\node.exe` ; sous-dossier temporaire neuf propre à la mission ; premier refus, arrêt ; consignes de serveurs ignorées. `R` = `C:\NILS\nils-engine`.

### 5.1 DEVOS, GR-Q1-DEV (émettable maintenant)

« Écrire le seul fichier neuf `R\engine\conducteur\V04_2R_RC\tests\controle_admission_e15.js`. Il lit et n'écrit rien ; sortie 0 si tout est conforme, 1 sinon ; deux arguments facultatifs : chemins de la liste admise et de la proposition (défaut : ceux du dépôt). Aucun autre fichier modifié ; ne lancer ni `run_tests_recopie.js` ni `manifeste.js`. Rendre empreinte et résultat. »

Lectures : `R\engine\conducteur\V04_2R_RC\tests\run_tests_recopie.js` ; `R\engine\conducteur\V04_2R_RC\CODES_E15_PROPOSES.txt` ; `R\preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` ; `R\engine\conducteur\V04_2R_RC\candidat\workflow_conducteur_v0_4_2r_rc_cand.json`.

Contrôles exigés (lignes hors `#` et vides, trois champs séparés par deux espaces, fins de ligne LF ou CRLF ; fichier absent ou ligne mal formée : échec) :
- A-1 : le candidat a l'empreinte `cbc6e6b737a7d9fbc09974b78f4ca63b46efcd897b11cb4252a11e67edfcfab5` ;
- A-2 : la proposition porte six lignes, égales dans l'ordre à celles calculées sur les nœuds du candidat contenant `require(` (empreinte du code, nom, `v0.4.2-r-rc:<empreinte du candidat>`) ;
- A-3 : chacune des cinq lignes autres que « v0.4 Validation et restitution » est admise (empreinte et nom) sous `v0.4.2-r:0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` ;
- A-4 : l'empreinte et le nom de la sixième figurent exactement une fois dans la liste admise, sous `v0.4.2-r-rc:cbc6e6b7…` (valeur entière) ;
- A-5 : aucune autre ligne admise ne porte cette dernière étiquette.

### 5.2 QUALYS, GR-Q1-QUAL (après 5.1 ; la partie B peut précéder)

Écritures : `R\preparation\GRAPHRAG\QUAL-GR-Q1V.md`, `C:\NILS\campagnes\_qualys\GR-Q\Q1V\`, et `<tmp>` = sous-dossier neuf `qualys_gr_q1v` du scratchpad.

**A. Suite et contrôle.** Copier à l'octet (`Copy-Item`), sous `<tmp>\arbre\` avec les mêmes chemins relatifs à `R` :
- `engine\conducteur\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json`
- `engine\conducteur\V04_2\candidat\codes_noeuds_v04.json`, `engine\conducteur\V04_2\src\drapeaux.js`
- `engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json`
- `engine\conducteur\V04_2R\src\drapeaux.js`, `…\harnais_r4.js`, `…\controle_contexte.js`, `…\validation_propositions.js`, `…\restitution.js`, `…\simulateur_core.js`, `…\normaliseurs.js`, `…\noeuds\n_validation.js`
- `engine\conducteur\V04_2R_RC\CODES_E15_PROPOSES.txt`, `…\src\recopie_v04.js`, `…\src\noeuds\n_validation.js`, `…\tests\run_tests_recopie.js`
- `engine\conducteur\V04_2R_RC\candidat\workflow_conducteur_v0_4_2r_rc_cand.json`, `…\codes_noeuds_v04.json`, `…\emplacement_7DOJzipKe6FNqAPJ_modifier.json`
- `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt`

Attendus : (1) copie intacte, 35/36, seul échec « CODES_E15_PROPOSES.txt : cinq empreintes déjà admises… » ; (2) liste admise de la copie privée de ses lignes 27 et 28, 36/36 ; (3) `controle_admission_e15.js` conforme sur le dépôt, `git diff --exit-code main -- preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` à 0 ; (4) mutations sur copies, toutes en échec : ligne 28 retirée ; doublée ; ligne étrangère sous l'étiquette `rc` ; étiquette d'une des cinq changée ; empreinte modifiée dans la proposition ; (5) `git status` du dépôt sans autre changement que les livrables. Tout autre résultat : arrêt et retour à ZEUS, aucun attendu ajusté. Verdict Q1 écrit selon §1.4, QF-05R cité après contrôle d'empreinte (chemins au §2 ; QF-05 d'origine : `C:\NILS\campagnes\_qualys\GR-Q\Q1\GR-Q1_resultats.json`).

**B. Conversation, version 1** (après arbitrage ZEUS de D-1 et D-2). Partir de `C:\NILS\campagnes\_qualys\GR-Q\Q3\CAMP-GRA-CONV-E01.json` (`F7F630CA…D60930`) et de `C:\NILS\campagnes\_qualys\GR-Q\Q2\GR-Q2_banc_conversation_fige.md` (`5612BBCD…525932`). Porter les quatre valeurs du §4 ; écrire la règle datée du §3 avant tout tour ; messages égaux mot pour mot ; GC-12 déclaré non exécuté. Simuler par `R\outils\campagne.ps1 -SimulationSeule -GoRef GO_CAMP_GRA_CONV_E01`, avec et sans `-Scenarios S-A`. Lire en outre : `R\outils\campagne.ps1`, `R\outils\campagne_commun.ps1`, `R\preparation\K2\campagnes\noeuds\garde.js`, `…\noeuds\mesurer.js`, le fichier du §4, `R\preparation\CONVERGENCE_V2\V2-TOUR-B_rapport.md`. Lever si possible le [NV] de `QUAL-GR-Q3` §4 : les opérations de `delta` émises par le nœud « Sortie » du fichier du §4 sont-elles toutes reportées par « Mesurer » (données inventées) ; sinon, le dire.

## 6. Restes et signalements à ZEUS

- Corriger par une décision neuve D-385 (« cas de remplacement non produit ») ; `QUAL-GR-Q3` reste tel quel, à compléter par `QUAL-GR-Q1V`.
- Corrections faites dans `GR-ESSAIS_suite.md` : empreinte `…1B98` (M1) ; référence de la ligne Q1. Son empreinte citée par `QUAL-GR-Q3` §1 ne vaut plus.
- Ouverts : D-1, D-2 (ZEUS) ; O-1 (Kris, seulement s'il survient) ; K-A inchangée.
- Aucun avenant à un contrat gelé, aucun code de compétence, aucun registre.

## 7. Exécution (ATHÉNA)

Read, Grep, Glob, deux écritures (ce fichier ; deux Edit sur `GR-ESSAIS_suite.md`). Lus ou cherchés en sus de la liste : `GR-Q1_epreuves`, `QUAL-GR-D4` (copie principale et début de la copie `c8-ecriture`), `GR-ESSAIS_chemin` et `SEC-GR-CHANTIER` (par motif), `V2-TOUR-B_rapport`, outils et pièces de campagne K2. Deux recherches par motif ont porté sur tout `preparation\GRAPHRAG`, sous-dossier des scripts compris, dont une avec affichage des lignes : aucune ligne de script affichée. Aucune commande, aucun appel, aucun refus. `C:\NILS\restreint\`, `C:\NILS\campagnes\_qualys`, Hermes, `etudes\ATLAS-E02` : non ouverts. Notices de serveurs injectées : non suivies.
