# QUAL-GR-Q1V : Q1, suite anti-recopie à 35/36, contrôle complémentaire E15, conversation version 1

04/12/2026. QUALYS, mission GR-Q1-QUAL, mandant ZEUS. Mandat : `GR-Q1_decisions.md` §5.2, parties A et B (SHA-256 `BCFE13A8…FE95E7`) ; arbitrages D-386 (D-1 voie (a), D-2 GC-12 non inclus). Local : aucun n8n, aucune base, aucun réseau, aucun modèle, aucun commit. Notation : [V] vérifié ici, [D] déclaré par une pièce, [I] inféré, [NV] non vérifié. **Indépendance fonctionnelle seulement** : même compte Windows et même machine que DEVOS. Ce document ne reproduit ni attendu figé ni message de conversation.

## 0. Verdicts

| Objet | Verdict |
|---|---|
| `controle_admission_e15.js` (`7E433C85EDE2D76B62E027A1DF1335D6359ED30FFE8B8541422B7DD3B458C8B3`) | **ACCEPTÉ** : attendus (3) et (4) du §5.2 remplis ; référence recalculée indépendamment |
| Suite `run_tests_recopie.js` (`95E3168C…AE5D05B0`) | **Publiée 35/36, pas verte** : un seul échec, le cas périmé par l'admission E15 ; cause prouvée sur copie (36/36 sans les lignes 27 et 28) |
| **Q1** (`GR-06` §6 : fixtures) | **ACCEPTÉ, Q1 vert** : 25/26 face à l'attendu figé, écart QF-05 publié (D-272) ; cas de remplacement QF-05R 1/1 conforme (D-279), empreintes contrôlées |
| O-1 | **Non déclenché par QUALYS** : je ne lis pas « Q1 vert » comme exigeant la suite entière verte (la suite n'est pas une fixture de Q1). SECURITY reste libre de sa lecture |
| `CAMP-GRA-CONV-E01` version 1 | **Figée** ; simulation de l'outil conforme (code 0, avec et sans S-A). Non lancée : GO de Kris et préalables de fenêtre requis |
| [NV] de `QUAL-GR-Q3` §4 (report des opérations de `delta`) | **Levé au niveau du code, sur données inventées** (§4) ; non éprouvé en exécution n8n |

## 1. Intégrité

Empreintes relevées au début et revérifiées à la fin, toutes identiques [V] : candidat contrôle `7E433C85…C8B3` ; mandat `BCFE13A8…95E7` ; `CODES_ADMIS_E15.txt` `7BF91F51…C949` ; `CODES_E15_PROPOSES.txt` `3C0500AE…3062` ; suite `95E3168C…05B0` ; candidat `cbc6e6b7…fab5` ; fichier de « modifier » `477A9FAE…1D8D` ; preuves suivies `PREUVES_TESTS_RECOPIE.json` `CFCC7DEC…511B` et `.txt` `3B507911…7A3D` ; QF-05R fixtures `E8EFE6D0…BAF64` et résultats `21CE3DCC…13576` ; Q1 résultats `01FDFD9F…FC7C` ; conversation v0 `F7F630CA…0930` ; GR-Q2 figé `5612BBCD…5932`.
`git status --porcelain` : identique avant et après les essais [V] ; le seul changement du dépôt est ce fichier. Aucune restauration nécessaire. `git diff --exit-code main -- preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` : 0 [V].

## 2. Partie A : suite et contrôle

Copie à l'octet (Copy-Item) des 20 fichiers listés sous `<tmp>\arbre\`, empreintes égales une à une [V]. La suite n'a été lancée que sur la copie.

| N° | Essai | Attendu §5.2 | Obtenu |
|---|---|---|---|
| (1) | suite, copie intacte | 35/36, seul échec « CODES_E15_PROPOSES.txt : cinq empreintes déjà admises… » | **35/36**, ce seul échec, sortie 1 [V] |
| (2) | suite, liste admise de la copie sans ses lignes 27 et 28 (diff vérifié : ces deux lignes seulement) | 36/36 | **36/36**, sortie 0 [V] ; copie rétablie ensuite (`7BF91F51…`) |
| (3) | contrôle sur le dépôt | conforme ; diff à 0 | **CONFORME 5/5**, sortie 0 ; diff 0 [V] |
| (4a) | ligne 28 retirée | échec | A-4 KO (0 occurrence), sortie 1 [V] |
| (4b) | ligne 28 doublée | échec | A-4 KO (2 occurrences), sortie 1 [V] |
| (4c) | ligne étrangère sous l'étiquette `rc` | échec | A-5 KO, sortie 1 [V] |
| (4d) | étiquette de « Préparer la rédaction » (ligne 23) changée | échec | A-3 KO, sortie 1 [V] |
| (4e) | empreinte modifiée (un caractère) dans la proposition | échec | A-2 et A-3 KO, sortie 1 [V] |

Cas QUALYS en plus du mandat, tous conformes à mon attente [V] : témoin positif sur copies passées en argument (5/5, sortie 0) ; sixième ligne sous l'étiquette de base (A-4 KO) ; ligne mal formée, un seul espace (A-3 à A-5 KO) ; liste admise absente (A-3 à A-5 KO) ; deux lignes de la proposition interverties (A-2 KO).
Chaque mutation est un fichier écrit par moi, comparé ligne à ligne à l'original : une seule différence voulue, LF, sans BOM [V].

**Référence indépendante** (`ref.js`, sans le code DEVOS) sur le dépôt : candidat `cbc6e6b7…fab5` ; six nœuds dont le `jsCode` contient `require(` ; la proposition leur est égale dans l'ordre ; les cinq autres lignes sont admises sous `v0.4.2-r:0da0d185…` ; la sixième une seule fois, sous `v0.4.2-r-rc:cbc6e6b7…` ; aucune autre ligne sous cette étiquette [V].

**Non exécutés** : mutation de A-1 (le chemin du candidat est fixé par le script ; il aurait fallu copier le contrôle hors de la liste) ; liste en CRLF (non produite). A-1 est vérifié en positif par la référence indépendante.

## 3. Q1

- `GR-06` §6 définit Q1 par les fixtures [V, ligne 113] ; B-e exige « Q1 vert » [V, ligne 159].
- Pièces : `…\Q1\GR-Q1_resultats.json` : 26 cas, 25 verts, QF-05 en écart [V lecture] ; `…\Q1R\GR-Q1R_resultats.json` : QF-05R, 1 cas, 1 vert, contrôles de fixtures conformes [V lecture]. Les deux portent le module `8d4e5fab…` et l'export gelé `792622d8…`, égaux aux fichiers copiés du dépôt [V]. Fixtures non rejouées ici (non demandé).
- Verdict : **Q1 vert** au sens du §1.4, l'écart QF-05 restant publié. La suite anti-recopie est publiée à côté : « 35/36, un cas périmé par l'admission E15, remplacé par le contrôle complémentaire qualifié ».

## 4. Partie B : conversation, version 1

Écrits dans `C:\NILS\campagnes\_qualys\GR-Q\Q1V\` (réservé QUALYS) :
- **Règle datée** `GR-Q1V_regle_GC03_2026-12-04.md` (`E98FB84B013C444E42CB36EC3834E138A226E21B9D21CDD7E96F751B9BE300BE`), écrite à 00:45 le 04/12/2026, avant tout tour (aucun tour joué) [V]. Elle reprend D-386 D-1 et renvoie à la condition figée de GR-Q2, sans la changer.
- **Campagne v1** `CAMP-GRA-CONV-E01.json` (`EBBE07AC709CE42E6D711B0C3A1F097D0CAD2FE2A65FCDCF3E3A2447030B2B3C`). Par rapport à la v0, seuls changent `version`, `description`, `candidat_attendu`, et le bloc des décisions (règle citée avec son empreinte ; GC-12 non exécuté) [V, `verif_v1.js`]. Scénarios égaux à la v0 ; onze messages égaux mot pour mot à GR-Q2 §2 ; GC-03b et GC-12 absents [V].
- Valeurs du conducteur, relues sur le fichier `477a9fae…` : version `nils.conducteur@0.4.2-r-cand` et `nils.v04.drapeaux@5` dans « v0.4 Validation et restitution » [V] ; profil `redaction` à cinq drapeaux (`garde.js` l. 9) [V] ; observé au tour B (`V2-TOUR-B_rapport` l. 65) [D]. Limite reprise de GR-Q1-D §4 : ce libellé ne distingue pas le candidat `rc` de sa base.
- Simulation `outils\campagne.ps1 -SimulationSeule -GoRef GO_CAMP_GRA_CONV_E01` : fichier entier 11 tours, 0,121 à 0,297 USD, avertissement « estimation haute au-dessus de l'enveloppe (moins de 20 %) », code 0 ; `-Scenarios S-A` : 3 tours, 0,033 à 0,081 USD, code 0 [V].

**Report des opérations de `delta`** (levée du [NV] de `QUAL-GR-Q3` §4) :
- « Sortie » du fichier `477a9fae…` est identique à celle de l'export gelé (`fef96fb9…`) [V]. Opérations qu'il émet : `question`, `conseil`, `fait`, `repondre` (littérales), plus celles du modèle filtrées par sa liste fermée (`fait`, `corriger`, `preference`, `decision`, `question`, `repondre`, `conseil`), plus `ops_code` de l'amont (`preference`, `sujet`, `fermer_sujet`, `decision` relevées) [V lecture].
- La fusion T3 de « Mesurer » traite les neuf opérations `fait`, `corriger`, `preference`, `decision`, `question`, `conseil`, `repondre`, `fermer_sujet`, `sujet` : aucune opération émise n'est hors liste [V].
- Exécution sur données inventées (`sim_report.js`) : tour 1, la question du graphe (`eos_diagnostic`) entre dans `session_apres.questions` ; tour 2, l'exercice (`eos_exercice_putting`) entre dans `faits` et la question reçoit sa réponse (`repondre`) [V].
- Limites : nœuds intermédiaires (« v0.4 Validation et restitution », « C5 ombre ») non rejoués ici, couverts par RC-08 et le test « C5 » de la suite (verts sur la copie) ; un tour R3 retire question et exercice (perte de parcours, GR-Q2 §3.4) ; aucune exécution n8n [NV].

## 5. Écarts et signalements

- Aucun écart sur le candidat. Aucun attendu ajusté.
- Défaut du test livré (déjà classé par GR-Q1-D §1.1) : le cas l. 351 à 356 de la suite reste périmé ; non modifié.
- `campagne.ps1` en liste fixe envoie toujours GC-03a : traité par la règle datée ; GC-03b et GC-12 non éprouvés (G-1 non constaté).

## 6. Commandes (Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`)

`<tmp>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qualys_gr_q1v`.
```
node.exe <tmp>\arbre\engine\conducteur\V04_2R_RC\tests\run_tests_recopie.js          (1), puis (2) après réduction de la liste de la copie
node.exe R\engine\conducteur\V04_2R_RC\tests\controle_admission_e15.js [<liste admise> [<proposition>]]   (3), (4), cas QUALYS ; mutations dans <tmp>\mut\
node.exe <tmp>\scripts\ref.js ref <candidat> <proposition> <liste admise>  ;  ref.js diff <original> <variante>
node.exe <tmp>\scripts\sortie_ops.js <477a9fae> <mesurer.js> lignes  ;  sim_report.js <477a9fae> <mesurer.js> <export gelé>
node.exe <tmp>\scripts\verif_v1.js <v1> <v0> <GR-Q2 figé>
outils\campagne.ps1 -Campagne C:\NILS\campagnes\_qualys\GR-Q\Q1V\CAMP-GRA-CONV-E01.json -GoRef GO_CAMP_GRA_CONV_E01 -SimulationSeule [-Scenarios S-A]
```
Scripts : `ref.js` `C6B98333…CFF43` ; `sortie_ops.js` `56277DFC…B217` ; `noeud_lignes.js` `5492D8E3…AE36` ; `sim_report.js` `284C6B87…AB70` ; `verif_v1.js` `21D669F0…3232` (révision 2 : la première version lisait mal la ligne GC-03a du tableau, erreur de mon script, corrigée avant verdict).

## 7. Non exécuté

n8n, base, réseau, modèle ; `campagne.ps1` hors simulation ; les fonctions réseau de `campagne_commun.ps1` ; le rejeu des fixtures Q1 et QF-05R ; les mutations A-1 et CRLF ; « v0.4 Validation » et « C5 » dans la chaîne de report ; le tarif réel et le cumul de `ENV-QUALYS`.

## 8. Prochaine action proposée

1. ZEUS consigne Q1 vert, la suite publiée 35/36 et l'acceptation du contrôle complémentaire ; SECURITY rend son avis sur B-e (et dit s'il lit O-1 autrement).
2. Lancement de `CAMP-GRA-CONV-E01` v1 : GO de Kris, préalables de fenêtre (table campagne → enveloppe, liste ouverte, échéance) et relevé du cumul `ENV-QUALYS` avant S-A (`QUAL-GR-Q3` C3).
