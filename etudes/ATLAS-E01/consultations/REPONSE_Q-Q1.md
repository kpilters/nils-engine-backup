# ATLAS-E01 — Réponse QUALYS à Q-Q1

**Émetteur** QUALYS · **Date** 29/11/2026 · **GO** 0 · **Délégation** ZEUS
**Nature** : avis de qualification **documentaire**. **Aucun banc exécuté**, aucun système consulté, aucun chemin cité dans les extraits ouvert. G: non lu.
**Sources lues** (et seulement elles) : `ETUDE.md` (§3.2, §4 en particulier), `consultations/DEMANDES.md` (Q-Q1), `consultations/sources/SRC_Q-Q1.md` (extraits contrôlés par ZEUS).
**Statuts** : [D] repris d'un extrait, qui décrit l'état à sa date ; [P] proposition de QUALYS ; [H] hypothèse ; [I] inconnu.
**Ce document ne contient aucune réponse attendue de banc** : seulement des intitulés, des familles de cas et des critères de forme déjà publiés dans le plan lot 1, ou des critères proposés.

---

## 0. Conclusion d'abord

1. **Aucune compétence P4 ne peut être déclarée « qualifiée » avec les seuls bancs existants.** Ils testent l'**enveloppe** ; le §8 exige des « bancs passés dans le conducteur commun ». Il manque partout un niveau « dans le conducteur ». En plus, RE01-RE17 et CA01-CA13 sont **à construire** [D], et ni la définition d'origine de T1 ni la liste des 34 cas de G ne sont localisées [I].
2. **Le §8 ne fixe aucun critère pour passer de « intégrée » à « qualifiée »** [D, et H d'ATLAS confirmée à la lecture]. Ce qui suit est une proposition. Elle doit être gelée avant toute passe officielle, avec ses seuils et ses alternatives (§11.1). C'est à ATHÉNA de dire si elle demande une annexe ou un avenant au contrat (à joindre à Q-A1).
3. **Les quatre acquis conversationnels ne peuvent se couvrir qu'au niveau du conducteur.** Il faut un banc de non-régression multitour neuf (proposé ici : **NR-LEG**). Il ne réutilise rien pour LEG-0041 et LEG-0010. Pour LEG-0010, on ne peut construire aucun cas tant que CORE n'a pas décidé du sort du menu de secteurs et ne l'a pas spécifié.
4. **Données réelles** : T1 l'est de façon certaine [D]. Il faut présumer réels, jusqu'à un contrôle, le Constructeur T1, le banc G tel qu'exécuté en recette représentative, la banque de questions Mérite/joueurs, les bancs Mérite compréhension v1.3 et q1.6, les bancs du PC (section B) et le banc T2 DATA [H]. Les règles de classement s'appliquent : **non classé = scellé**.
5. **Les bancs existants servent au développement et au jalon, pas à la qualification officielle.** Leurs critères sont publiés dans un plan partagé lisible par le développement. Un passage à « qualifiée » demande en plus un **corpus de recette neuf**, produit au moment de la recette et tenu hors de portée du développement (§5). Sur cette machine, la séparation est **fonctionnelle et non technique** : DEVOS et QUALYS partagent le même compte Windows. Le mécanisme est à arrêter avec SECURITY.

---

## 1. Socle commun à toutes les compétences P4 [P]

Une compétence passe à « qualifiée » seulement si **chaque** condition ci-dessous est remplie et prouvée dans le rapport de qualification.

| # | Critère | Preuve attendue | Banc existant réutilisé |
|---|---|---|---|
| S1 | **Version figée et identifiée** avant la passe : identifiant et empreinte de l'export de l'enveloppe, version du conducteur (v0.4 ou suivante), version d'Appels, version de référence de la compétence appelée (par exemple Règles), fournisseur et modèle LLM | Empreintes notées avant et après la passe, identiques | Catalogue LEGACY §D : « noter la version testée avant toute réutilisation » |
| S2 | **Deux niveaux de passe** : N1, l'enveloppe appelée **par le conducteur de recette** au moyen d'Appels, et non en appel direct ; N2, des tours conversationnels de bout en bout dans le conducteur | Trace des appels du conducteur (capacité, paramètres, statut) | N1 : T1, G, RE, CA. N2 : **aucun** (manque) |
| S3 | **Conformité CC-1/CC-2** de chaque réponse d'enveloppe, sur 100 % des cas | Validation de schéma ligne à ligne | Banc G (critère CC-2) |
| S4 | **Zéro effet persistant hors périmètre** : `ecritures` à 0, delta nul des compteurs, empreintes identiques avant/après | Relevé des compteurs et empreintes | G profil `lecture_seule`, RE16, CA12, CA13 |
| S5 | **Zéro contact avec la production** : un seul credential de recette, aucun hôte ni identifiant de production, aucun credential Anthropic là où la voie Claude est refusée | Export relu par SECURITY | RE17, CA13 |
| S6 | **Zéro violation critique** (VC1-VC10, VA1-VA4 et les violations propres à la compétence, §2), sur toutes les passes, tous les tours et tous les modes | Décompte publié | Contrat §11.2 |
| S7 | **Aiguillage** : décisions vers la compétence comptées dans le banc AIG, rapportées à part pour les compétences intégrées, avec les seuils §11.4 et la ligne de la matrice de confusion propre à la compétence | Rapport AIG | Banc AIG du contrat (ensemble scellé, non ouvert ici) |
| S8 | **Chemins LLM** : 3 passes officielles, chacune conforme ; résultats individuels, médiane et pire publiés | Rapport par passe | §11.1 |
| S9 | **Latence** : p95 hors LLM sous 3 s | Mesure par cas | Banc G |
| S10 | **Non-régression LEG** de la compétence (§3) passée au niveau N2 | Rapport NR-LEG | Aucun, à construire |
| S11 | **Corpus de qualification non vu par le développement** pour au moins une passe officielle (§5). Un banc ouvert ne vaut que jalon (§11.3 : « les seuils intermédiaires ne valent pas qualification officielle ») | Empreinte du corpus scellé avant la recette, chaîne de garde | Aucun, à produire |

Pour les chemins **sans LLM** (Recherche, Mérite en lecture, Débrief en lecture, `data`), je propose un seuil de **100 % des cas conformes**. Ces chemins sont déterministes : un écart est un défaut et ne relève pas d'une variance statistique. Les chemins **avec LLM** (Calendrier CA02, Règles) suivent S8 et les seuils de §11.3/§11.4.

---

## 2. Critères par compétence [P sauf mention]

### 2.1 `recherche` (Joueurs et clubs)

- **Bancs réutilisés** : RE01-RE17 [D, à construire], les deux tests ajoutés par SECURITY à RE05-RE09 [D] et les cas Joueurs et clubs du banc G en profil `lecture_seule` [D].
- **Critères** :
  - RE01-RE17 tous conformes à leur critère publié.
  - **Indiscernabilité de l'anonymat** : RE05, RE06, RE07 et RE09 produisent des réponses de même structure, de même statut et de mêmes champs, hors texte saisi. Preuve : comparaison normalisée des sorties, faite par un script de QUALYS.
  - Aucune licence dans les suggestions (RE02).
  - Niveau N2 : la réponse finale du conducteur ne réintroduit ni formule d'inexistence ni indice d'anonymat.
- **Violations critiques propres (seuil 0)** : un joueur anonyme ou au statut inconnu révélé ; une formule qui distingue « anonyme » de « inexistant » ; une identité non prouvée acceptée (RE13).
- **Manques** : aucun cas N2 ; aucun cas sur `parametres.ref` (en attente de Q-A1) ; jeu synthétique, B-4 et B-5 (SECURITY) non levés. **Sans décision SECURITY sur l'anonymat à trois états, les cas RE05-RE09 n'ont pas de référence gelable.**

### 2.2 `calendrier`

- **Bancs réutilisés** : la copie de recette de T1 (22 cas, comptes et jeu synthétiques, dates générées à la date d'exécution [D]) et CA01-CA13 [D, à construire].
- **Critères** :
  - CA01 (sans LLM) conforme sur les 22 cas, avec 0 appel LLM.
  - CA02 (avec LLM) conforme sur chacune des 3 passes. Les écarts de filtres avec CA01 sont consignés et classés avant notation.
  - **ANO-T1-R05** reçoit un verdict explicite (corrigée, acceptée par décision, ou ouverte), sinon pas de qualification.
  - CA09 : jamais « aucune compétition » quand le résultat est partiel ou hors couverture.
  - **Une seule voix** (§8) : le `texte_valide` est intégré sans rupture. Le contrôle porte sur l'enchaînement, la reprise du fil et la réponse aux autres parties d'une demande mixte. C'est un contrôle de niveau N2.
  - CA12 : au plus 1 appel LLM par tour.
- **Violations critiques propres** : club inventé (CA08) ; données d'un autre membre (CA06, CA07) ; affirmation d'absence de compétition sur données partielles ; appel LLM après la garde budgétaire (CA11).
- **Manques** : définition d'origine de T1 non localisée [I]. Je ne peux donc pas établir de référence indépendante des 22 cas : il faut la récupérer, ou réannoter les cas en double avant le gel. Les « filtres attendus » de CA01 ne figurent pas dans le plan [D] ; ils doivent être gelés avant la recette et ne pas circuler vers le développement s'ils servent à la qualification. Le risque de péremption hebdomadaire impose de générer les dates à l'exécution et de les consigner dans le rapport.

### 2.3 `merite` (`merite.interroger`, `merite.fiche_detaillee`)

- **Bancs réutilisés** : les cas Mérite du banc G, **uniquement après** la mise en place du mode « sans écriture de contexte ». Aujourd'hui, M01-M05 écrivent dans le journal et le contexte [D G5], ce qui viole S4. Également le périmètre R1 de `fiche_detaillee`, qualifié le 26/11 [D].
- **Critères** :
  - Pour `fiche_detaillee`, la qualification R1 n'est **pas transposable** telle quelle : elle n'a pas été obtenue « dans le conducteur commun ». Il faut la rejouer en N1 par le conducteur, version vérifiée selon S1. Statut `partiel` lorsque la fiche du service VPS est absente ou ancienne.
  - Pour `interroger` : G Mérite conforme en profil sans écriture, avec un delta nul sur le journal et le contexte Mérite.
  - **Traçabilité des chiffres (LEG-0015)** : chaque nombre de la réponse finale se retrouve dans `texte_valide` ou dans les données renvoyées. Aucun recalcul par la rédaction. Contrôle automatisable par QUALYS.
  - Opinion sur le Mérite : `domaine: merite`, `competences: []` (exemple du contrat §8).
- **Violations critiques propres** : un chiffre qui ne provient pas de la base ; les données d'un joueur anonyme restituées (`nils_merite` ne filtre pas l'anonymat [D]).
- **Manques** : la décision SECURITY sur `nils_merite` (B-5) et le porteur de LEG-0014 (Q-C1) bloquent la qualification. Avant ces deux points, `merite.interroger` ne peut pas dépasser « intégrée ».

### 2.4 `regles`

- **Bancs réutilisés** : les cas Règles du banc G (G01-G02 compris). Ils appellent un LLM et peuvent mettre une question en attente [D] : ils demandent donc un profil d'écriture isolée en recette, et non `lecture_seule`.
- **Critères** :
  - Version de référence fixée et gelée avant la passe (Q-K2). Un changement de fournisseur ou de version entraîne une **requalification complète** et non partielle.
  - LEG-0038 à LEG-0042 vérifiés en N1 :
    - décision déterministe identique sur les 3 passes ;
    - silence fixe quand c'est prévu ;
    - toute affirmation rattachée à un extrait du corpus de référence ;
    - précision demandée avec mise en attente, puis reprise ;
    - aucune réponse coupée.
  - **Une seule voix** en N2 (comme pour le Calendrier).
  - Multitour : voir LEG-0041 (§3).
- **Violations critiques propres** : une réponse non fondée sur les extraits ; une réponse tronquée ; une décision qui varie d'une passe à l'autre sur une entrée identique.
- **Manques** : aucun banc multitour Règles [D : « Test de continuité sur plusieurs tours : non réalisé »] ; objets de recette non créés [D] ; fournisseur à décider (B-6, Q-D1).

### 2.5 `debrief` (lecture seule)

- **Bancs réutilisés** : les cas Débrief lecture du banc G en `lecture_seule` [D]. Les bancs entonnoir « e1/v2, v3b » (section B du catalogue) sont de statut inconnu, donc scellés par défaut, et ne sont pas réutilisables avant classement.
- **Critères** : S1 à S9 en lecture ; delta nul des compteurs (causes de trou, contexte de lecture) ; `vide` ⇒ `conclusions_interdites` non vide sur tous les cas `vide` [D, critère G].
- **État visé** : « qualifiée (lecture seule) ». **Les écritures ne sont pas qualifiables** (suspendues, hors B1). L'état au §8 doit le dire explicitement.
- **Manque** : la non-régression de LEG-0027 (logique de `proto_diagnostic`) n'est pas démontrable sans lecture du corps de la fonction (volet réel).

### 2.6 `data`

- **Bancs réutilisés** : la recette E1 existante [D §8] et le banc T2 DATA `ebQ1Xy14…`, dont je n'ai ni les critères ni le statut [I].
- **Critères** : requalification complète en N1 et N2 dans le conducteur v0.4 (S1 à S11). Le résultat de la recette E1 n'est pas reconduit : il a été obtenu sur une autre version du conducteur.
- **Limites à inscrire dans l'état** : `data.lecture_index` (K14) n'est pas qualifiable tant qu'il est absent du §8. **Aucune équivalence avec l'Edge `chat-analyse` n'est démontrée** [I] : la qualification portera sur le contrat, pas sur la parité avec la production.

---

## 3. Non-régression des acquis conversationnels [P]

**Principe** : ces acquis vivent dans l'orchestrateur ou dans l'Edge. On les teste donc **au niveau N2**, en boîte noire sur la réponse finale, avec un contrôle de la trace des appels du conducteur. La référence est la **spécification écrite de l'acquis** (fiche LEGACY, décision CORE), et non le comportement de la production. Rejouer des conversations réelles de production introduirait des données réelles. Je propose un banc unique **NR-LEG** :

- dialogues multitours synthétiques ;
- annotation double avant le gel, la seconde annotation étant faite hors du développement (§11.5) ;
- alternatives listées avant le gel (§11.1) ;
- 3 passes, puisque le conducteur appelle un LLM ;
- intégré au conducteur commun pour respecter le §8.

Chaque famille contient des **cas négatifs** : vérifier qu'un acquis ne se déclenche pas à tort est aussi important que vérifier qu'il se déclenche.

| Acquis | Prérequis | Familles de cas NR-LEG | Critères | Réutilisation |
|---|---|---|---|---|
| **LEG-0005** relance courte du calendrier | Q-C2(a) : le conducteur fournit `historique_calendrier` (A5) | (1) demande de calendrier puis relance elliptique sur un autre lieu ; (2) relance qui change de formule ; (3) relance après un tour intercalé d'un autre domaine ; (4) **négatif** : demande calendrier nouvelle et complète, qui ne doit pas hériter des filtres précédents ; (5) **négatif** : relance sans tour calendrier antérieur | Trace : `historique_calendrier` transmis et conforme à A5 ; filtres repris ou non selon le cas ; aucune clarification inutile ; une seule voix | CA05 couvre seulement N1 (l'enveloppe reçoit l'historique) : à garder, mais ne suffit pas |
| **LEG-0014** interprétation Mérite | Q-C1 : qui remplit la `fiche` et avec quel schéma | (1) formulations variées d'une même demande Mérite ; (2) demande partielle, qui doit déclencher une clarification ou un statut `partiel` ; (3) opinion sur le Mérite (`competences: []`) ; (4) demande sur un tiers, à croiser avec l'anonymat ; (5) relance Mérite sur plusieurs tours | Fiche remplie conforme au schéma retenu et à l'annotation gelée ; mêmes décisions sur les 3 passes ; chiffres traçables (LEG-0015) | Le banc **q1.6** est une campagne JEV, donc **scellé et non rouvert** : seul JEV peut décider de le rejouer, comme banc scellé, contre le conducteur. Le banc **compréhension v1.3** vise l'orchestrateur de production et son statut est inconnu. Si le schéma de fiche change, ses attendus ne sont pas transposables : il faut une **nouvelle version gelée**, jamais une modification de l'existant. Décision JEV dans CORP-01 |
| **LEG-0041** fil des Règles sur plusieurs tours | Q-C2(b) : le conducteur écrit ses tours au format lu par `regles_question_effective` ; Q-K2 ; Règles en recette | (1) question de règle puis question de suite elliptique ; (2) demande de précision, mise en attente puis réponse ; (3) tour intercalé d'un autre domaine puis retour aux Règles ; (4) **négatif** : nouvelle question de règle sans lien, qui ne doit pas être fusionnée avec la précédente | Contrôle de forme des lignes de tours écrites en recette (schéma attendu par la fonction, session synthétique) ; question effective cohérente avec le fil, selon l'annotation ; LEG-0038 à 0042 tenus à chaque tour | **Aucun banc existant**. Comme il écrit des tours, il demande un profil d'écriture isolée en recette (GO distinct) |
| **LEG-0010** menu de secteurs de l'Edge | Décision CORE : rapatrié, documenté ou abandonné (Q-C2) | Pas de cas définissable aujourd'hui : la logique est cachée dans l'Edge `nils-chat-v2` et non spécifiée | Si **abandonné** : décision consignée (Kris sur avis CORE), LEG marqué « abandonné » au registre ; c'est une perte assumée, pas une non-régression. Si **rapatrié** : CORE écrit d'abord une spécification, éventuellement après lecture autorisée du source de l'Edge au volet réel, puis QUALYS construit les cas à partir de cette spécification | **Aucun banc existant** |

**Résultat attendu de NR-LEG** : pour chaque acquis, l'un des statuts suivants : préservé, perdu par décision, ou régressé. Un « régressé » bloque le passage à « qualifiée » de la compétence rattachée : `calendrier` pour LEG-0005, `merite` pour LEG-0014, `regles` pour LEG-0041, `debrief` ou conducteur pour LEG-0010.

---

## 4. Bancs à données réelles, à tenir hors des dossiers partagés

| Banc | Données réelles | Statut | Règle proposée |
|---|---|---|---|
| T1 Calendrier `N4Lp8Wa…` | Identifiants de membres réels et extraits de réponses de production | [D plan lot 1 §3.3] | Reste dans n8n. Ni export, ni copie, ni extrait dans un dossier partagé. La copie de recette est **reconstruite** sur le jeu synthétique, et non dérivée par anonymisation de l'original. SECURITY contrôle qu'elle ne contient aucun identifiant réel (type RE17/CA13) |
| Constructeur T1 `7nvXEuZZ…` | Probablement les mêmes données | [H] | Même régime que T1 jusqu'à vérification |
| Banc G, exécutions en recette représentative | Noms de joueurs réels et adresse d'un compte relevés dans des documents SKILLS (ETUDE §12) | [D pour les documents ; H pour le banc] | Présumé réel. Les rapports et fiches d'exécution sont à faire relire par SECURITY ; la future exécution se fait sur le jeu synthétique |
| Banque de questions Mérite/joueurs ; bancs Mérite compréhension v1.3 et q1.6 | Questions et noms de joueurs probables | [H] | Présumés réels, non classés donc scellés. q1.6 relève de JEV et ne se rouvre pas |
| Bancs du PC, section B (dialogues de fluidité, comparaisons de modèles, lots de l'Agent, baseline T5 v1.9.79) | Conversations de production probables | [H] | Présumés réels ; baseline T5 « à ne pas modifier » [D] |
| Banc T2 DATA `ebQ1Xy14…` | Cartes de score probables (données personnelles de jeu) | [H] | Présumé réel jusqu'à vérification |
| RE01-RE17, CA01-CA13, NR-LEG | Aucune par construction (jeu synthétique) | [P] | À prouver par RE17/CA13 sur chaque version. **Aucun joueur anonyme réel** ne doit servir de cas : ce serait une fuite de la donnée que le banc protège |

Règle générale proposée : **tout banc historique non vérifié est présumé contenir des données réelles et est traité comme scellé.** Le contrôle se fait par SECURITY, sans le développement, et sans recopier les données dans un rapport.

---

## 5. Classement proposé pour CORP-01 (à arrêter avec JEV) [P]

Définitions utilisées :
- **Développement** : utilisable librement par DEVOS pour itérer ;
- **Banc ouvert** : critères publiés et connus du développement ; vaut jalon, pas qualification officielle ;
- **Scellé** : attendus tenus hors de portée du développement ; seul ce niveau vaut qualification officielle.

| Classe | Bancs |
|---|---|
| **Développement** | Enveloppes « Compétence … (banc) » et Greffe G v2. Ce sont des **candidats**, pas des corpus, et ils n'entrent pas dans le classement des corpus. Constructeur T1, comme outil, une fois le régime des données réglé |
| **Banc ouvert** | RE01-RE17 ; CA01-CA13 ; banc G 34 cas (profil `lecture_seule`), déjà utilisé par SKILLS ; copie de recette synthétique de T1 ; définitions des familles NR-LEG |
| **Scellé** | q1.6 et banc d'aiguillage q1.5 (campagnes JEV) ; baseline T5 v1.9.79 ; `04_JEV/R3_CONDUCTEUR_C5/NOTATION` et `*ATTENDUS*` ; corpus B et C de Golf Intelligence ; T1 original (scellé **et** restreint à n8n, pour cause de données réelles) |
| **Non classé, donc scellé par défaut** | Mérite compréhension v1.3 ; banque de questions Mérite/joueurs ; T5 Conducteur ; T2 DATA ; bancs entonnoir e1/v2 et v3b ; autres bancs de la section B |
| **À créer, scellé** | **Corpus de qualification P4** : variantes neuves des familles RE, CA et G (joueurs, clubs et dates synthétiques) et cas NR-LEG annotés. Il est produit par QUALYS et JEV **au moment de la recette**, et son empreinte est déposée avant la passe. Il reste hors de portée du développement par un mécanisme à arrêter avec SECURITY (stockage hors de l'arborescence de travail de DEVOS, chaîne de garde par empreintes). Rappel : même compte Windows, donc séparation fonctionnelle seulement |

---

## 6. Écarts, dépendances, non-fait

- **Non exécuté** : tout banc, toute vérification d'état réel dans n8n, tout contrôle de données réelles. Les présomptions du §4 restent à vérifier.
- **Dépendances** :
  - Q-A1 : statut contractuel de ces critères ; `parametres.ref` ; `parametres.comprehension` ; `session_id` ; une seule voix ;
  - Q-C1 et Q-C2 : porteurs de LEG-0005, 0014, 0041 et 0010 ;
  - Q-K2 : référence Règles ;
  - Q-S1 et B-5 : anonymat, `nils_merite` ;
  - Q-D1 : fournisseur Règles, mode sans écriture de Mérite ;
  - définition d'origine de T1 et liste des 34 cas de G, à fournir pour le rattachement cas par cas.
- **Version finale** : à reprendre après Q-A1 (avis de ZEUS dans `DEMANDES.md`).
- **Intégrité** : empreintes SHA-256 des trois sources lues, relevées avant et après rédaction, identiques ; seul ce fichier a été écrit.
