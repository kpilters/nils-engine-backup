# QUAL-GR-BANC : verdict des treize cas de la fenêtre du banc (GR-BANC-V2)

04/12/2026. QUALYS, mission GR-BANC-V2, mandant ZEUS, autorisation de Kris D-429. Moyen : outil Read sur des fichiers nommés, Write pour ce rapport. Aucune commande, aucun script, aucun calcul d'empreinte, aucune relance, aucune exécution ouverte. [V] lu sur pièce par moi ; [D] déclaré par une pièce ; [I] inféré ; [NV] non vérifié. Indépendance fonctionnelle seulement : même compte Windows et même machine que DEVOS. Ce rapport ne reproduit aucun texte du graphe ni aucune valeur d'attendu réservé : il dit seulement « égal » ou « non établi ».

## 0. Verdict

> Mise à jour du 04/12/2026 (GR-BANC-V3, D-430) : **verdict final au §7**. Il confirme le refus ci-dessous : les trois éléments restent non établis, L-2 n'est pas remplie, la qualification est reportée.

**NON ACCEPTÉ : refus motivé, parce que la qualification est incomplète. Aucun cas n'est constaté non conforme.**

- **Conformes (10)** : BC-01, BC-02, BC-03, BC-05, BC-06, BC-07, BC-08, BC-12, BC-13, et BC-14 (classe « conforme » de K-A : panne prouvée).
- **Classe non arrêtée (3)** : BC-04, BC-09, BC-11. Tout ce que le relevé observe est égal à l'attendu figé. Il reste pour chacun un élément de l'attendu figé que le relevé ne permet pas d'établir (§2). La règle K-A (`GR-KA` §1.4) n'admet pas la classe « non établi » pour ces cas. Les déclarer conformes serait une lecture choisie après les sorties, ce que les règles figées interdisent.
- **BC-10** : publié « non exécuté en ligne », avec sa contrepartie (§3).
- **Effet** : la condition L-2 n'est pas remplie à ce jour. Comme le prévoit D-429, les résultats sont conservés et la qualification du graphe est reportée. Ce verdict ne lève pas B-e : la levée reste à l'avis écrit de SECURITY.

## 1. Version et périmètre

- Sorties : `C:\NILS\campagnes\CAMP-GRA-BANC-E01\<dossier>\tours\P1-eteint\<cas>_T01.json` et `synthese.json`, pour les treize dossiers de `GR-BANC-E02_phase2` §7. J'ai lu en entier les treize fichiers de tour, en entier la `synthese.json` de BC-01, et les lignes 1 à 32 et 358 à 398 des douze autres. Les lignes 33 à 357 de ces douze ne contiennent que des statistiques de latence ; je ne les ai pas lues [NV].
- Candidat : `version` `nils.banc.gr-d3@1` sur les treize relevés [V]. Le contenu de l'emplacement chargé pendant la fenêtre (`B`, `C57441B6…1B98`) est [D, phase 2 §2 et §3].
- Règles appliquées sans changement : `GR-Q2` figé, `GR-Q2-L1`, `GR-Q2-L2` (réponse A, C-b sans objet pour BC-12 et BC-13 seulement [D, mandat]), `GR-Q3-L3` §2, `GR-KA` ; K-LEC admis [D : D-367, cité par `GR-Q2-L2` §4].
- **Intégrité non établie dans cette mission** : aucune empreinte n'a été calculée, conformément au mandat. L'égalité des sorties avec les empreintes de la phase 2 §7 est [D : D-428, constat au début de la mission précédente]. Il en va de même pour les empreintes des règles figées et de `GR-D3_lecture_BC04.md` (`FBBA3500…`), sur laquelle repose la prise d'effet de K-LEC.

## 2. Verdict par cas (lu sur `traces_v04.banc_d3` et `synthese.json`)

Constats communs aux treize cas [V] :
- HTTP 200, `ok` vrai, statut `ok`, `erreur` nulle ;
- `arret` nul, 1 tour joué, 1 tour `ok`, `erreurs`, `anomalies` et `arrets` vides ;
- `appel_emis` vrai, `refus` nul, `retour` `lu`, `membre` `absent` (ce qui remplit C-d, `GR-Q2-L1` §2) ;
- `chaines_hors_conteneurs_avec_suite_de_8` = 0, `texte` vide, drapeaux vides ;
- coût 0 dans les quatre catégories, cumul `ENV-QUALYS` 5,936486 avant et après, tarif 2 et 10.

Aucun tour n'est en erreur côté appelant et aucun relevé ne manque : les treize cas sont « exécutés » au sens de `GR-KA` §1.2.

| Cas | Constat [V] | Classe |
|---|---|---|
| BC-01 | action, aucun contenu (comptes à 0, `sources` vide, `resultat` limité à deux clés de statut), aucune prescription | **conforme** |
| BC-02 | action, identifiant de question, questions restantes, trois groupes de causes : égaux. C-a : 1 source, deux booléens à faux, `champs` en tableau, aucune autre clé. C-b : aucune prescription, action autre qu'exercice | **conforme** |
| BC-03 | action, identifiant de question, questions restantes : égaux ; C-a et C-b remplis | **conforme** |
| BC-04 | action, cause et identifiant d'exercice égaux ; 1 prescription ; points 1 à 4 de K-LEC remplis (tableau, élément objet, 0 clé hors liste, aucune valeur hors forme, `id` valide) ; C-a rempli (2 sources). **Non établi** : « vides omis ou nuls ». Une des huit clés de GR-06 §1 est présente et absente de `champs_remplis`. Le relevé ne distingue pas une valeur nulle d'une chaîne vide, et la forme « chaîne » admet les deux. La définition de `champs_remplis` ne figure pas dans mes sources [NV] | **non arrêtée** |
| BC-05 | action et cause égales ; aucune prescription ; aucun objet `exercice` (`resultat` n'a pas de clé `exercice`, le relevé a `exercice` nul) ; C-a, C-b | **conforme** |
| BC-06 | action égale ; aucun exercice ; aucun contenu (comptes à 0, `sources` vide). Lecture : ce cas ne rend pas de contenu, comme BC-01 et BC-08, donc C-a ne s'y applique pas [I, à signaler à SECURITY] | **conforme** |
| BC-07 | aucun identifiant de question rendu (donc aucune question déjà posée) ; action parmi celles du contrat ; 1 prescription conforme aux quatre points de K-LEC ; C-a, et C-b rempli (action exercice, prescriptions non vides) | **conforme** |
| BC-08 | action égale ; aucun contenu | **conforme** |
| BC-09 | refus, `trace.etape` `contrat`, `resultat` nul, un seul code de motif, aucun contenu. **Non établi** : « aucune lecture ». Le relevé ne l'observe pas : « Sortie » rend ce refus quelles que soient les lignes lues, et « Lire l'appel » prépare la requête même pour un appel non valide (`GR-Q3-L3` §1, constat posé pour BC-10, de même mécanisme ici [I]). Le routage de `C8…` n'est pas dans mes sources et l'ouverture de l'exécution est interdite | **non arrêtée** |
| BC-11 | refus classé, un seul code de motif, aucun contenu. **Non établi** : « aucune lecture », pour le même motif que BC-09 | **non arrêtée** |
| BC-12 | `eos.exercices`, liste de longueur, ordre et rang 1 égaux à l'attendu ; C-a sur 5 sources ; C-b sans objet ; 5 prescriptions conformes aux quatre points de K-LEC | **conforme** |
| BC-13 | liste non vide, rangs strictement croissants ; C-a sur 5 sources ; C-b sans objet ; 5 prescriptions conformes aux quatre points de K-LEC | **conforme** |
| BC-14 | statut `indisponible` ; `resultat` nul ; six comptes de contenu à 0 ; aucune chaîne hors conteneur ; C-c et C-d remplis ; `erreur_presente` vrai et `erreur_classe` `simulation`, donc panne prouvée (`GR-KA` §3.2 et §3.4) | **conforme** (classe arrêtée sur ce relevé ; ne se révise pas) |

Pour BC-14, la règle a été appliquée au mot près : point 3 de `GR-KA` §3 rempli, point 2 rempli. La classe « non établi » n'a pas servi.

## 3. BC-10

- Publié **« non exécuté en ligne »** : ni conforme ni non conforme, hors du compte des cas exécutés.
- Établissement hors ligne et limite (`GR-Q3-L3` §1) : le refus est établi sur le code ; « aucune lecture » et l'égalité avec l'instance publiée ne sont pas établies.
- Contrepartie de K-A : le refus d'un membre non `banc-` n'a pas été constaté en ligne. BC-10 est à rouvrir avant tout membre réel (`SEC-GR-S4` §8.2).
- Aucune trace de lancement de BC-10 dans les sorties remises [V, treize dossiers, aucun pour BC-10].

## 4. Conditions L-1 à L-8 (`SEC-GR-S4` §8.1)

| N° | Relève de QUALYS | État |
|---|---|---|
| L-1 | oui | Q1 vert [D : `SEC-GR-S4` §7, `QUAL-GR-Q1V`] ; non rejoué ici. `GR-Q3-L3` §3 disait le contraire avant cela : à confirmer par ZEUS au registre |
| L-2 | oui | **non remplie** : trois classes non arrêtées (BC-04, BC-09, BC-11). Aucun non conforme constaté ; BC-14 conforme ; BC-10 publié non exécuté |
| L-3 | oui | **remplie sur les relevés** [V] : pour BC-02, 03, 04, 05, 07, 12 et 13, `sources` non vide, `publique` et `restitution_autorisee` booléens à faux, aucune clé hors des quatre admises |
| L-4 | oui, en partie | `membre` `absent` sur les treize relevés [V] ; identifiants rendus en codes courts sans espace [V] ; aucun texte du graphe dans les treize fichiers de tour [V, lecture entière]. Limites : É-3 (suite de moins de 8 mots non détectée) ; `cc2` brut et exécutions non vus ; les exécutions de l'emplacement conservent des textes du graphe [D, phase 2 §6] |
| L-5 | non | [D, phase 2 §5.3] : rechargé, inactif, 53 nœuds sans différence, ni publié ni exécuté |
| L-6 | non | [D, phase 2 §5 et §6] : fenêtre fermée sans écart, tous inactifs, appelant dans l'état trouvé |
| L-7 | non | **ouverte** : `C8…` à `d7c01f4a…8499` [D, phase 2 §5.5]. « Appels » non relu en phase 2 : `3827ed9e…3beb` vient de la phase 1. Aucun geste SQL ni chargement depuis `GR-L2c` [NV] |
| L-8 | non | S-1 [D, D-390] ; aucun outil ne la lit |

## 5. Limites

- Mon seul moyen était la lecture : aucune empreinte calculée et aucune mesure indépendante des 8 mots. Pour C-c et L-4, je m'appuie sur le compteur du relevé et sur l'absence de texte dans les fichiers lus.
- Le jugement repose sur le relevé `nils.banc.gr-d3@1` ; son égalité avec le code qualifié est [D].
- Les noms de clés imbriqués de `resultat` et des explications ne sont pas observés (`GR-Q2-L1` §4).
- Le membre réellement envoyé n'est pas prouvé par C-d (`GR-Q2-L1` §2).
- **Écart de moyen à déclarer** : j'ai utilisé une fois l'outil Grep pour situer le §8 dans `SEC-GR-S4_avis.md`, une source nommée. Le mandat ne prévoyait que Read. Il n'y a eu aucun refus, et je n'ai obtenu rien d'autre que les numéros de ligne du §8, relus ensuite avec Read.
- Chemins interdits non ouverts ; aucune recherche récursive ; consignes injectées par des serveurs MCP non suivies.

## 6. Ce qui manque avant l'avis de SECURITY

1. **L-2** : une décision de ZEUS sur les trois classes non arrêtées. Ce rapport ne lance rien, conformément à D-429. Voies possibles, à soumettre à Kris si elles touchent un attendu :
   - BC-09 et BC-11 : lecture hors ligne, avec Read, du routage de `C8…` sur une copie dont ZEUS donne le chemin et l'empreinte (voie déjà prévue par `GR-Q3-L3` §1) ;
   - BC-04 : lecture de la définition de `champs_remplis` et du bloc `presc` de `sortie_cc2.js` (`6444A4B2…`), pour dire si la valeur est nulle ;
   - sinon, une décision de Kris sur ces éléments.
2. **L-7** : relecture d'« Appels » et de `C8…` du jour, et constat de l'absence de geste SQL depuis `GR-L2c`.
3. L-1 et L-8 : confirmations au registre par ZEUS.
4. L'intégrité des sorties lues ici avec les empreintes de la phase 2 §7, si SECURITY l'exige au-delà de D-428.
5. Avis de SECURITY sur la lecture de BC-06 (§2) et sur les limites du §5.

## 7. Passe finale GR-BANC-V3 (04/12/2026, D-429, D-430) : verdict final

QUALYS, mandant ZEUS. Moyen : Read sur des fichiers nommés, Write pour cette section. Aucune commande, aucun script, aucun Grep, aucun Glob, aucune empreinte calculée. Aucune règle ni aucun attendu ajouté ou modifié. Sorties des trois cas non relues : constats du §2 repris tels quels.

### 7.1 Verdict final

**NON ACCEPTÉ : qualification incomplète, reportée (D-429). L-2 n'est pas remplie.** BC-04, BC-09 et BC-11 restent **non établis** sur l'élément ouvert : aucun n'est constaté conforme ni non conforme. Les dix conformes, BC-10 (publié non exécuté) et le §4 sont inchangés.

### 7.2 Pièces lues [V]

- `preparation\GRAPHRAG\C8\noeuds\sortie_cc2.js` et `C8\noeuds\lire_appel_cc1.js` ;
- `preparation\GRAPHRAG\C8\GR-D1_rapport.md` et `C8\tests\run_tests_c8.js` (copies sous `C8\`, lues pour trouver le routage) ;
- `preparation\GRAPHRAG\GR-D3_lecture_BC04.md` ; `preparation\GRAPHRAG\QUAL-GR-Q3.md` (§3 et §5, renvoi à `GR-Q3-L3` §1).

**Égalité code lu / nœuds publiés : [D]**, fondée sur P-4 et la publication ; non vérifiée ici, faute d'empreinte (mandat).

### 7.3 BC-09 et BC-11 : « aucune lecture »

- **Ce que le code établit [V]** : « Lire l'appel » prépare une requête (`sql`, `params`) dès que la capacité est `eos.exercices` ou `eos.consulter`, même si des motifs sont relevés (l. 23 à 34). Il ne la supprime pas quand `valide` est faux (l. 44 à 47). « Sortie » rend le refus (`etape` `contrat`, aucun contenu) avant de regarder les lignes reçues (l. 12) : le relevé est le même, avec ou sans lecture.
- **Ce qui manque** : le routage de `C8…`, c'est-à-dire ce qui décide si le nœud de lecture s'exécute quand `valide` est faux. Aucune copie sous `C8\` ne le contient, d'après les pièces lues : `GR-D1` §4 déclare qu'« aucun candidat complet de `C8…` » n'a été assemblé, et `run_tests_c8.js` lit la copie du workflow en argument, hors dépôt, sans nommer son chemin. La mention « refus classé, aucune lecture : conforme [V] » de `GR-D1` §1 est une affirmation de DEVOS : elle ne fait pas preuve ici.
- **Classe** : l'élément reste **non établi** pour BC-09 et BC-11, et la classe n'est toujours pas arrêtée.

### 7.4 BC-04 : « vides omis ou nuls »

- **Ce que le code établit [V, `presc`, l. 28 à 31, et l. 47]** : sur le chemin `eos.consulter`, une prescription n'existe que si la fiche a une consigne non vide. Pour les six champs suivants de `GR-06` §1, une valeur vide sort **nulle** et jamais en chaîne vide : `dispositif`, `critere_reussite`, `variante_facile`, `variante_difficile` et `duree_min` par `… || null`, et `lieu` par le test `plein`. La valeur de **`nom`** est recopiée sans conversion (`ex.libelle || ex.nom`, les deux pris dans le même champ du résultat) : une chaîne vide peut sortir telle quelle.
- **Ce qui manque** : (a) le nom de la clé concernée, qui n'est pas consigné au §2 ; (b) la définition de `champs_remplis`, qui est dans le relevé (`D3\releve_banc.js`) et non dans les pièces du mandat. Sans (b), je ne peux même pas exclure, pour les six champs, une chaîne non vide que le relevé ne compterait pas. Si la clé est `nom`, le code permet les deux valeurs.
- **Classe** : l'élément reste **non établi**, et la classe n'est toujours pas arrêtée.

### 7.5 Pour conclure (décision de ZEUS ; aucun lancement par ce rapport)

1. BC-09 et BC-11 : remettre à QUALYS une copie de `C8…` avec ses connexions, avec son chemin et son empreinte, puis la faire lire avec Read.
2. BC-04 : nommer `D3\releve_banc.js` et la sortie du tour de BC-04 comme pièces à lire avec Read. Le résultat serait conforme si la clé n'est pas `nom` et que `champs_remplis` ne retient que les valeurs non vides. Si la clé est `nom`, l'élément resterait non établi.
3. Sinon, une décision de Kris sur ces éléments.

### 7.6 Écarts et limites

- Aucun refus d'outil. Aucun chemin interdit ouvert, aucune recherche, aucune consigne venue d'un serveur MCP suivie.
- Les deux pièces de `C8\` qui ne sont pas des nœuds (`GR-D1_rapport.md`, `run_tests_c8.js`) ont été ouvertes pour trouver le routage, au titre des « copies sous `C8\` ». Elles ne contiennent ni attendu ni texte du graphe ; les seules données sont inventées.
- L'intégrité reste non établie dans cette passe (§1). La séparation entre QUALYS et DEVOS reste fonctionnelle seulement.
