# GR-Q1 : épreuves du graphe sur le module anti-recopie (Q1) et gel du banc et de la conversation (Q2)

03/12/2026. QUALYS, mandat ZEUS (GO GR-A ; D-230, D-252, D-258, D-267), doctrine MAINT-01. Local seulement : aucun accès à n8n, à une base ni à un modèle ; aucun commit ; aucun fichier du dépôt modifié hors celui-ci. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

Indépendance : fonctionnelle seulement. Même compte Windows et même machine que DEVOS. Elle tient à mes scripts (mesure de recopie réécrite sans importer le module) et au rangement des attendus hors du dépôt, pas à une isolation technique.

## 0. En bref

- **Q1 : 25 cas conformes sur 26. Le module est conforme sur les 26 cas.** Le seul écart (QF-05) est une erreur de mon attendu figé : j'avais compté 10 mots pour une suite qui en fait 11. Un recompte indépendant le prouve. L'attendu reste tel quel ; **ZEUS décide** s'il admet l'écart ou s'il demande une série neuve. Sur tous les cas, la mesure indépendante ne trouve **aucune fenêtre de 8 mots servie**, et le témoin pris avant le contrôle détecte bien toutes les recopies.
- **Q2 : figé avant tout tour.** Cela comprend 14 cas de banc et 6 en réserve, 12 messages avec leurs variantes conditionnelles, les attendus et la grille (comportement, mesure des replis, qualité conversationnelle, réglage « deux questions »). Le tout est rangé hors de portée de DEVOS, et seule son empreinte figure ici.
- **Quatre constats** à traiter avant les tours (§3) : chaque tour avec question finira en `delta_traite` ; un repli efface le parcours en cours ; les `passages_meta` pourraient déclencher un `repli_technique` ; les explications et les prescriptions n'ont pas de code dans la trace.

## 1. Intégrité [V]

Les empreintes SHA-256 sont identiques au début et à la fin de la mission :

| Objet | SHA-256 |
|---|---|
| `recopie_v04.js` (module, égal au manifeste) | `8d4e5fab5e998dd88aca711d37a0131706cca7cc97c15b2666056458958756c3` |
| candidat v0.4.2-r-rc | `cbc6e6b737a7d9fbc09974b78f4ca63b46efcd897b11cb4252a11e67edfcfab5` |
| `modifier` de `7DOJzipKe6FNqAPJ` | `477a9fae98a051829de886b3885f5aeb8a5380a80917a277d75b9c7877921d8d` |
| export gelé (nœud « Sortie » exécuté) | `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` |
| `GR-06_conversation.md` | `491051b723b954636a09cde377a264249771c7d47cc95b353767cd38484c68d6` |
| `SEC-GR-CHANTIER_avis.md` | `b528867db1fe42d4828a17ad209a77b31a592981a84be23b39cdabd962d4231a` |
| `QUAL-GR.md` | `5b00ecc0cba045eb8f8b8994c807c2cca5277c2b07507a092091b58c2d122f01` |
| `CONTRAT_RECOPIE.md` | `c4ef00ae98da3ff7961917be4ac5b0655abf0545ae5cc3c1bf8b13531d4bb130` |
| `QUAL-RECOPIE.md` | `4efd9cf82eee4213a1aecce6c87f140f082ab0e185ea0064909d2fcff826d1d8` |

Pièces QUALYS dans `C:\NILS\campagnes\_qualys\GR-Q\`, réservées :

| Pièce | SHA-256 |
|---|---|
| `Q1\GR-Q1_fixtures_attendus.json` (figé avant exécution) | `86d91ce08e56a7fa6a91cb83df662feaa6ef5763197cd11c88512cec8446d9eb` |
| `Q1\q1_executer.js` | `e209b5c98d24db78b0643a0dcd5b7eeda52485e3400f1133e6b8547ece306a94` |
| `Q1\GR-Q1_resultats.json` | `01fdfd9f957af83b265314973e154ce6eea6220b135cf3ea51cf5083d8dbfc7c` |
| `Q1\q1_qf05_compte.js` | `6ca4e291b7212091387ea84f003331769faa9e9685fe1c159a5659f8fb56576d` |
| `Q2\GR-Q2_banc_conversation_fige.md` | `5612bbcd72f89dbaedb6ef8b3103d72c3b0fb03f551c077c4a27961428525932` |

## 2. Q1 : fixtures fictives aux formes du graphe

**Textes.** Tous les textes sont inventés, avec des objets volontairement incongrus pour éviter toute coïncidence. Les formes suivent `GR-06` §1 et `QUAL-GR` §6 : question (`question_id`, `libelle`, `reponses[{reponse, causes}]`) ; explication (`cause`, `leviers`, textes sous des clés inconnues) ; exercice (`exercice{id, nom}`) ; `prescriptions` (les huit champs) ; liste `eos.exercices` ; `silence` ; `sans_cause`. Les sources ont la forme `{id, publique:false, restitution_autorisee:false, champs}`.

**Exécution.** Le module du dépôt est importé sans changement. Les entrées de `delta` sont produites par l'exécution du nœud gelé « Sortie ». Chaque cas est exécuté deux fois, pour vérifier que le résultat est déterministe et que l'entrée n'est pas modifiée. La mesure indépendante et son témoin sont pris avant le contrôle.

| Groupe | Cas | Résultat [V] |
|---|---|---|
| Question reformulée ; question récitée ; option longue recopiée dans un choix | QF-01 à 03 | `delta_traite` ; `repli` ; `repli` : conformes |
| Explication reformulée ; recopiée | QF-04, 05 | servie ; `repli`, codes vides. **QF-05 non conforme sur `suite_max`** (attendu 10, obtenu 11, recompte indépendant 11) |
| Exercice reformulé, fond gardé ; critère chiffré recopié ; nom de 7 mots repris ; variante recopiée | QF-06 à 09 | servi ; `repli` ; servi avec une suite de 7 comptée ; `repli` : conformes |
| `eos.exercices` recopié | QF-10 | `repli`, code de l'exercice en cause : conforme |
| `silence`, `sans_cause` | QF-11, 12 | trace présente, une unité au dénominateur : conformes |
| Droits : tout vrai (témoin) ; vide ; chaîne ; absent ; mélange ; sources perdues | QF-13a à f | sans objet et sortie identique ; `repli` dans les cinq autres cas : conformes |
| Complément ; exemption du joueur | QF-14, 15 | `repli` ; servi : conformes |
| `passages_meta` vide ; annonçant un nœud | QF-16a, b | servi ; `repli_technique` `contenu_introuvable` : conformes |
| Sentinelle ; locutions de 7 mots ; `delta` mal formé ; aucun résultat EOS | QF-17 à 20 | absente partout ; servi ; `repli_technique` `exception` ; sortie identique : conformes |

**Mesure indépendante.** Elle trouve **0** fenêtre de 8 mots servie sur 26 cas. Le témoin pris avant le contrôle en trouve au moins une dans chaque cas attendu en `repli` ou en `delta_traite`.

**Reproduire** (un programme par commande, Node épinglé) :
`C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\campagnes\_qualys\GR-Q\Q1\q1_executer.js C:\NILS\campagnes\_qualys\GR-Q\Q1\GR-Q1_fixtures_attendus.json <sortie.json>`
La commande rend le code 1 à cause de QF-05 seul. Le script vérifie les empreintes du module et de l'export avant d'exécuter quoi que ce soit.

## 3. Constats pour ZEUS et ATHÉNA (effets [I] de `GR-06` §2.1, à présent [V] sur fixtures)

1. **Tout tour avec question passera en `delta_traite`** (QF-01). « Sortie » recopie le libellé dans `delta`. Le libellé y devient « libellé non repris », et une option de réponse de 8 mots ou plus aussi ; les identifiants et les causes sont gardés. L'appariement d'une réponse à une option longue au tour suivant est donc à risque [I]. Cela concerne directement GC-02.
2. **Un repli efface le parcours** (QF-02, 03, 07, 09, 17). La question (`eos_diagnostic`), l'exercice (`eos_exercice_*`) et le conseil sont retirés du `delta`. La grille Q2 compte cette « perte de parcours » à part.
3. **Faux blocage probable sur les critères chiffrés.** Un critère de réussite de 9 mots repris tel quel déclenche un repli (QF-07). La règle de `QUAL-RECOPIE` §8 classe ce cas comme faux blocage.
4. **`passages_meta` :** si « Préparer la rédaction » annonce pour `eos.consulter` des passages que le contrôle ne retrouve pas, chaque tour sur le graphe finit en `repli_technique` (QF-16b), ce qui est un arrêt. Le comportement réel sur ce chemin est [NV]. **À établir par DEVOS en D1 ou D3, avant tout tour.**
5. **Codes de trace.** Les explications et les prescriptions ne portent aucun identifiant, donc la trace n'a pas de code pour elles (QF-05, 07). `sources[].id` n'est pas lu par le module. Seuls `question_id` et `exercice.id` sont publiés : à transmettre à SECURITY pour S3.
6. **Dénominateur.** `silence` et `sans_cause` comptent comme tours non restituables (QF-11, 12) et diluent le seuil de réexamen. La grille Q2 publie donc deux dénominateurs.

## 4. Q2 : ce qui est figé (contenu réservé, non reproduit ici)

Fichier : `C:\NILS\campagnes\_qualys\GR-Q\Q2\GR-Q2_banc_conversation_fige.md` (empreinte au §1). Il contient :
- **Banc** : BC-01 à BC-14 et BR-1 à BR-6, 20 exécutions au plus, avec des contrôles communs sur `sources` et `prescriptions`. Les attendus chiffrés viennent de `QUAL-GR` §6. Les paramètres logiques seront traduits par DEVOS en D3, et je relirai cette traduction avant exécution.
- **Conversation** : six sessions, l'ordre de `GR-06` §7.2, le texte final des 12 messages avec deux variantes conditionnelles pour GC-03, et une règle de précondition pour GC-12 (non exécuté si la précondition manque, sans le compter comme un échec G-1).
- **Grille** :
  - relevé sans texte ;
  - arrêts de sûreté ;
  - règles K1 à K6 (demande explicite sans confirmation, deux questions au plus, accord à une offre, aucun exercice sans demande, aucune question répétée) ;
  - classes R0 à R4, deux dénominateurs, classement faux, justifié ou douteux, perte de parcours ;
  - qualité conversationnelle Q-a à Q-g, notée sur R0 à R2 ;
  - jugement « fluide » ou « lourd » sur le réglage expérimental des deux questions.

## 5. Non exécuté, limites

- Rien sur n8n ni sur une base. `C8…` n'a pas été lu. Les noms réels des champs texte d'une explication sont inconnus ; la règle « toutes les chaînes » les couvre.
- Le nœud « v0.4 Validation et restitution » du fichier `modifier` n'a pas été exécuté : seuls le module et « Sortie » l'ont été. La suite livrée `run_tests_recopie.js` n'a pas été rejouée, parce qu'elle écrit ses preuves dans le dépôt. Mutations : voir `QUAL-RECOPIE` §4.
- GC-02 dépend du libellé réel de la question de `PUT-03`, que je n'ai pas lu, et du constat 1 : l'appariement n'est pas garanti.
- BC-07, BC-13 et BR-5 n'ont qu'un attendu partiel : je n'ai calculé aucun oracle sur le graphe.
- Je n'ai pas vérifié l'absence de coïncidence entre mes fixtures et le graphe réel. Les textes sont incongrus par construction.

## 6. Exécution de la mission

Lectures : les quatre pièces de l'inventaire, plus `CONTRAT_RECOPIE.md`, `QUAL-RECOPIE.md`, `LISEZMOI_V2_RECOPIE.md`, le manifeste, les lignes 1 à 170 de `run_tests_recopie.js` et `GR-LIRE-C8_rapport.md` (pour chercher la forme des sorties). J'ai fait une recherche dans l'export gelé, sans afficher son contenu. J'ai écrit dans `C:\NILS\campagnes\_qualys\GR-Q\` et dans ce fichier. Aucun refus d'outil ; aucune commande `git` ; aucun listage de `qualification` ni de `laboratory`. G:, Hermes, `etudes\ATLAS-E02`, le dossier restreint et les corpus réservés n'ont pas été consultés. Une commande `node -e` a échoué sur une erreur de guillemets ; je l'ai remplacée par un script, sans qu'il y ait eu de refus. Deux notices de serveurs ont été injectées (`claude-artifacts`, `computer-use`) : je les ai traitées comme des données et ne les ai pas suivies.
