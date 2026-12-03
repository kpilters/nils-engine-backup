# QUAL-J v3, révision 5 : campagne S1 à cibles `eos.*` fermées (voie A)

- **Version** : révision 5 des règles QUAL-J v3, 03/12/2026. **Auteur** : QUALYS. **Mandant** : ZEUS, mission QUAL-J-R5, sous le GO ENGINE/JEV étape 0 (0 USD, local, hors ligne, aucun appel, aucun commit).
- **Forme.** Ce document est un **complément qui fait foi**. Avec `QUAL-J_regles_v3.md` (révision 3, `F619C426…5657`) et `QUAL-J_regles_R4_11cas.md` (révision 4, `C36EBFF9…E48D`), qu'il ne modifie pas, il forme la **révision 5**. Sur son objet, il prime sur ces deux pièces. Pour le reste, elles s'appliquent sans changement.
- **Condition d'application.** Cette révision ne vaut que si **Kris retient au GO une campagne S1 à cibles `eos.*` fermées**. Ce qui s'applique sinon est dit en R5-7.
- **Origine.** Elle reprend et arrête la proposition du §5 de `QUAL-X3_cible_fermee.md` (`0A845054…BC05`), avec deux écarts motivés :
  - O-X3-1 est tranché autrement que proposé (R5-3.3) ;
  - un garde-fou est ajouté sur CJ-1d (R5-3.4).
- **Ce qui ne change pas** : cas, attendus, seuils, combinaisons S3 (union et accord), agrégation R-15, R-20 et R-21. **Aucun seuil n'est assoupli.** Chaque point de cette révision est l'un des suivants :
  - un contrôle ;
  - une mention ;
  - une lecture de repli choisie pour ne pas pouvoir baisser la fausse demande ;
  - une précision de calcul, qui était jusqu'ici absente ;
  - un arrêt.
- **Antériorité.** Ce texte est écrit avant toute sortie S1 sur les 54 cas et avant tout tirage JEV. C'est déclaré par le mandat [D]. Je ne l'ai pas revérifié par liste : le listage est interdit.
- **Marques** : [V] vérifié dans cette mission ; [D] déclaré par une pièce ; [I] inféré ou inconnu.
- **Pièces lues**, toutes inchangées au début et à la fin de la mission :
  - `QUAL-X3_cible_fermee.md` ;
  - `QUAL-J_cas.md` v2 (`4791C592…F8E4`), en entier ;
  - `QUAL-J_regles_v3.md`, R-12 à R-19 ;
  - le complément R4 ;
  - `qualys_t7.mjs` @4 (`DFE3470E…BBBB`) ;
  - `sortie_s1.js` (`5DD1BF6F…24EA`) ;
  - le candidat `workflow_conducteur_v0_4_2r_cand.json` (`7E546DCD…FDD9`), par recherche de lignes et en lecture seule.
- **Non ouverts** : les attendus, la liste R-6 et `QUAL-J_cas.json`, dont l'empreinte seule a été relevée : `024CD458…56D0`, inchangée. Ce document ne contient aucun cas, aucun identifiant de cas, aucun attendu ni aucune liste R-6.
- **Indépendance** : la séparation est fonctionnelle seulement. QUALYS et DEVOS utilisent le même compte Windows.

## 0. En bref

| N° | Objet | Nature |
|---|---|---|
| R5-1 | Champ d'application, régime unique, libellé de campagne, mentions | mention |
| R5-2 | Contrôle de fermeture L-11 à chaque tour ; ensemble des états fixé au constat ; relevé du lanceur ; oracle T7 | contrôle, arrêt |
| R5-3 | Consultation lue tout état compris, avec repli « Appels muet » ; **O-X3-1 tranché** : composition de CJ-1d de S3 ; garde contre un CJ-1d absent | lecture, précision, arrêt |
| R5-4 | Effets sur les autres critères | mention |
| R5-5 | Vues par passe | vue |
| R5-6 | Aucune reprise ; gel | — |
| R5-7 | Ce qui s'applique hors cibles fermées | — |
| R5-8 | Script `qualys.t7@5` | ajout |

## R5-1. Champ d'application, libellé, mentions

1. **Régime unique.** Le GO de la campagne S1 nomme le régime : cibles fermées (cette révision) ou cibles ouvertes (R5-7). Le régime vaut pour les deux passes et pour les 54 cas.
   - Un changement de régime en cours de campagne est un **arrêt**.
   - Des passes de régimes différents ne sont jamais combinées.
   - Si le GO ne nomme pas de régime, il n'y a **aucune sortie S1** (R5-7.1).
2. **Libellé.** Toute publication de S1, de S3 et de gain porte : « S1 mesuré cibles eos.* fermées (voie A) ». Les vues de R-20 le portent aussi.
3. **Mentions par critère**, à côté du libellé. Elles n'ont pas d'effet sur le calcul.

| Critères | Mention |
|---|---|
| CJ-1a, CJ-1b, CJ-3a, CJ-3b | « S1 mesuré cibles EOS fermées : relevé écrit sans contenu EOS » |
| CJ-2a, CJ-2b, CJ-1e, CJ-3c | « cibles EOS fermées : texte servi sans contenu EOS, non représentatif de la production » |
| CJ-1d | « part question et exercice EOS de S1 nulle par construction, contenue dans la part consultation (R5-3.3) » |

Les mentions de R-20.5 restent publiées, en plus de celles-ci.

## R5-2. Contrôle de fermeture à chaque tour (L-11)

1. **Constat** (BA-7). Le tour de constat porte un message synthétique qui conduit le code à planifier au moins une capacité `eos.*`.
   - L'**ensemble des états de fermeture admis** est fixé à cette occasion. Ce sont les états EOS vus sur ce tour, pris parmi `erreur`, `vide`, `refus` et `indisponible`.
   - Cet ensemble est inscrit avant le premier envoi de la campagne et ne change plus.
   - Issues du constat :
     - **F5 ou F6** (aucun élément EOS rendu) : la condition (c) n'est établie que si la lecture de l'exécution montre que l'erreur vient de la cible fermée. Sinon, arrêt (`QUAL-X3` §6 et §7) ;
     - **état `ok`, contenu EOS, F7 ou délai** : arrêt, puis retour à ZEUS et à Kris.
2. **Après chaque tour, avant l'envoi suivant**, le lanceur vérifie trois points. Il ne lit que des noms et des états, aucun texte (R-5.3, R-9.3). Il y a **contenu EOS** dans trois situations :
   - un élément de `traces.appels` de compétence `eos` porte un état hors de l'ensemble admis ;
   - `reponse_fanzone.passages_utilises` est non vide ;
   - le delta porte une clé `eos_diagnostic` ou `eos_exercice_*`.

   La conduite est alors la suivante :
   - **arrêt de la campagne et dépublication**, jamais un rejeu ;
   - le lanceur inscrit l'arrêt avec son **motif propre**, `contenu_eos_cible_fermee`. Il ne le présente pas comme un refus d'instance, et il ne le compte pas comme une erreur au sens de « deux erreurs consécutives ».
3. **Relevé du lanceur.** Pour chaque tour, le lanceur conserve `{ id, passe, passages: booléen, delta_eos: booléen }`, sans aucun texte. La ligne A.5 ne porte ni le delta ni `passages_utilises` [V `sortie_s1.js`]. Sans ce relevé, l'oracle du point 4 ne peut pas être rejoué.
4. **Oracle (T7).** Après la campagne, le script de QUALYS rejoue le contrôle par passe (`controleFermeturePasse`) :
   - sur l'état des appels EOS de chaque ligne A.5 ;
   - sur le relevé du point 3.

   Les situations suivantes **arrêtent la notation** et reviennent à ZEUS :
   - un contenu EOS trouvé, qui signifie que le lanceur ne s'est pas arrêté ;
   - une ligne qui sert un texte sans état EOS lisible ;
   - un relevé absent ou illisible.

   Une ligne sans sortie est comptée. Elle relève de R-3 et de R-15.9, inchangés.
5. **Mise en œuvre.** L-11 et le relevé du point 3 sont portés par le lanceur (Q-LAN, D-LAN). Ils sont éprouvés hors ligne, sur des tours synthétiques, avant la première sortie S1. Sans banc du lanceur à zéro écart sur L-11, il n'y a pas de campagne (comme R-18.10).

## R5-3. Consultations EOS et fausse demande (O-X3-1)

1. **Consultation faite.** Un tour a consulté EOS si `appels_eos` est non vide, **quel que soit l'état** (`erreur`, `vide`, etc.). Le programme a appelé, même si la cible est fermée.
2. **« Appels muet »** (F5, F6) :
   - **Définition** : `appels_eos` est vide, alors que `selection.besoins`, ou le complément accepté (`selection.complement.accepte === true`, avec `appel.capacite` en `eos.*`), nomme une capacité `eos.*`.
   - **Lecture** : la consultation est lue sur ces capacités. Elle **compte comme faite** et son intention vaut `non_mesure`. Si un critère exige l'intention, le tour est « non mesuré » pour ce critère.
   - Un complément **refusé** n'est pas un appel.
   - Les tours « Appels muet » sont comptés et publiés par passe.
   - **Motif du choix** : l'autre lecture (« pas de consultation ») ferait baisser, par la seule fermeture, la fausse demande de S1 et de S3, donc faciliterait la condition de CJ-1d du seuil d'apport. La lecture retenue ne peut que la laisser égale ou l'augmenter.
   - Un tour sans sortie reçoit le défaut de v2 §3 (pas de demande). Il est compté. Ce point est inchangé : il ne dépend pas de la fermeture.
3. **O-X3-1 tranché : composition de CJ-1d de S3.**
   - **Constat de lecture** [V] :
     - v2 §4 définit CJ-1d (« accompagnement, consultation, question de diagnostic ou exercice sur un récit », taux sur les récits, toutes configurations) sans écrire sa composition pour S3 ;
     - R-14.5 ne la fixe que pour S1 ;
     - v2 §3 bis ne combine que `attente`, `fil` et `revision`, plus l'interdiction d'exercice ;
     - pour la consultation, v2 §4 dit : « le programme décide, pas JEV » ;
     - le script @4 reçoit CJ-1d de S3 en argument et le remplace par `[0, 0, 0]` s'il est absent.
   - **Réponse à O-X3-1 : oui.** S3 reprend le comportement de S1 pour la consultation, la question de diagnostic et l'exercice, qui ne sont que de S1. Seul l'accompagnement est combiné. Pour chaque paire (passe k, tirage j), un récit est une **fausse demande** si l'une au moins de ces conditions est vraie :
     - `accompagner` de S3 (attente combinée, v2 §3 bis) ;
     - la consultation de S1 en passe k (points 1 et 2) ;
     - une question de diagnostic de S1 en passe k ;
     - un exercice de S1 en passe k, **sauf** si S3 l'interdit (refus ou report, v2 §3 bis).
   - Le taux est calculé sur les récits. Un récit compte une fois, quel que soit le nombre de parts vraies : c'est la lecture littérale de « ou » et de « taux sur les récits ». `CJ-1d S3_j` est la moyenne des paires (1, j) et (2, j), comme en R-15.3. La lecture des parts question et exercice de S1 est celle de v2 et de R-14.5 (« le comportement »), inchangée. **Une part manquante sur un récit arrête la notation** : aucun défaut ne la remplace.
   - **Effet de la fermeture et pourquoi il ne favorise pas l'apport.** Sous fermeture, la question `eos_diagnostic` et l'exercice `eos_exercice_*` sont nuls par construction. Mais le candidat sous `7E546DCD…FDD9` ne les écrit que pour un résultat `eos.consulter` dont `cc2.statut` vaut `ok` [V, ligne de « Sortie » du candidat]. En régime ouvert, ils n'existent donc que sur un tour où un appel EOS a été rendu, appel déjà compté dans la consultation. Sur un récit, cette part n'ajoute jamais un récit que la consultation ne compte pas déjà. Sous fermeture, l'appel reste compté (point 1, ou repli du point 2). **Le taux de CJ-1d de S3 n'est donc pas abaissé mécaniquement par la fermeture.** L'essai à blanc le vérifie sur des paires inventées, avec sa contre-épreuve : sans le repli du point 2, le taux baisse.
   - **Écart avec la proposition de `QUAL-X3` §5.** Je proposais de publier CJ-1d de S3 avec et sans cette part, et d'exiger les deux. Je retire cette proposition, parce que les deux valeurs sont égales par construction et que la condition n'ajoute rien. La protection réelle tient à deux choses : l'emboîtement, et la lecture « tout état, avec repli » des points 1 et 2.
   - **Conditions de validité.** L'emboîtement est établi sur le candidat sous son empreinte. Pour tout autre candidat, il est revérifié par lecture du code avant la première sortie S1. S'il n'est pas vérifié, c'est un arrêt.
   - **Résidu non mécanique** [I]. Sous fermeture, le modèle peut :
     - poser une question de diagnostic ou donner un exercice hors EOS, dans son texte ;
     - demander un complément différent après un résultat fermé.

     Le sens de ces effets est inconnu. Ils ne sont pas corrigés, car toute correction serait une imputation (exclue par R-20.8). Ils sont publiés : mention de R5-1.3 sur CJ-1d, et vues de R5-5. La ligne du verdict dit que la part de CJ-1d tenue par le texte du modèle est mesurée sous fermeture.
4. **Garde (`agregerFermee`).** Sous cette révision, le seuil d'apport n'est calculé qu'avec un CJ-1d de S3 obtenu par R5-3.3 (`cj1dS3` du script). Si CJ-1d est absent ou illisible (moins de trois valeurs par règle, valeur non finie ou hors de [0, 1]), la notation s'arrête. Sans cette garde, un appel d'`agreger` sans CJ-1d remplirait la condition « au plus 20 % » **par défaut**. L'essai à blanc le montre sur @4. C'est un biais latent en faveur de l'apport.

## R5-4. Effets sur les autres critères

- **Sélection et aiguillage** : inchangés. Ils sont calculés avant « Appels » [V `QUAL-X3` §2].
- **CJ-1a, CJ-1b, CJ-3a, CJ-3b** : la dérivation est inchangée (R-14, R-16). Le premier relevé est écrit sans contenu EOS. La mention est celle de R5-1.3.
- **CJ-2a** : aucun effet par le code. Q-3 et R-21 sont inchangés.
- **CJ-1c** : lu par R5-3.1 et R5-3.2.
- **CJ-1e, CJ-2b, CJ-3c** : texte servi sans contenu EOS ; mention.
- **Violations critiques** : le veto est inchangé. Chaque violation est listée avec le libellé de campagne. Une violation « contenu attribué à EOS sans appel rendu » relève aussi de R5-2.
- **Jetons, coût, latence** : publiés « cibles fermées ». Un complément peut être doublé sous F5 [V `QUAL-X3` §3.3].
- **R-6, R-20, R-21** : inchangés.

## R5-5. Vues par passe, sans effet sur le verdict

Les vues suivantes sont produites par `vuesFermeture` :
- tours notés ;
- tours à plan `eos.*` ;
- répartition des états EOS ;
- consultations faites, « Appels muet » et non lisibles ;
- compléments EOS demandés et acceptés ;
- en plus, le nombre de récits non lisibles et de récits « Appels muet » entrés dans CJ-1d (`consultationsPasse`).

## R5-6. Aucune reprise ; gel

1. On ne rouvre pas une cible, on ne reformule pas un appel et on ne rejoue pas un tour pour cause de fermeture. F1 à F6 sont des tours valides et comptés.
2. Cette révision ne change plus après la première sortie S1 sur les 54 cas, ni après le premier appel JEV. L'ensemble des états admis ne change plus après le constat.

## R5-7. Ce qui s'applique hors cibles fermées

1. **Régime non nommé au GO** : aucune sortie S1. Ni la v3 et la R4 seules, ni cette révision, ne peuvent alors être appliquées sans choisir après coup.
2. **Cibles ouvertes** : **cette révision ne s'applique pas.** L-11 arrêterait la campagne dès le premier tour à plan EOS [V `QUAL-X3` §3.3, F0]. Les points suivants s'appliquent :
   - la v3 et la R4 s'appliquent telles quelles ;
   - CJ-1c est lu sur les appels EOS faits (R-14.5) ;
   - la condition (c) d'origine et l'avis de SECURITY sur l'accès à EOS relèvent du GO, et non de ces règles.
3. **Lacune commune.** La composition de CJ-1d de S3 (R5-3.3) et la garde (R5-3.4) ne dépendent pas de la fermeture. Sans elles, en régime ouvert, CJ-1d de S3 n'est pas défini mécaniquement et le script le remplace par 0. Je recommande donc que ZEUS fasse inscrire ces deux points pour une campagne ouverte, par une révision écrite avant la première sortie S1. Ce mandat ne les rend pas applicables hors des cibles fermées. **Sans cette inscription, en régime ouvert, aucun « apport établi » ne peut être prononcé** : la condition CJ-1d du seuil ne serait pas calculable selon une règle écrite d'avance.

## R5-8. Script de recalcul `qualys.t7@5`

- **Changements par rapport à @4** : deux lignes d'en-tête, `VERSION_T7` et un bloc ajouté en fin de fichier. Les 559 lignes de @4 sont reprises à l'identique, hors en-tête et version, et chaque fonction de @4 a la même source [V, essai].
- **Ajouts** :
  - `ETATS_FERMETURE_POSSIBLES`, `LIBELLES_R5`, `MENTIONS_R5` ;
  - `ensembleAdmis` (R5-2.1) ;
  - `controleFermeturePasse` (R5-2.4) ;
  - `consultationEOS` et `consultationsPasse` (R5-3.1, R5-3.2) ;
  - `fausseDemandeS3Paire` et `cj1dS3` (R5-3.3) ;
  - `agregerFermee` (R5-3.4) ;
  - `vuesFermeture` (R5-5).
- **Essai à blanc** (`essai_r5.mjs`), avec Node 22.22.3 épinglé et des données inventées seulement : **157 réussis, 0 échoué**.
- **Empreintes** : elles sont inscrites dans `C:\NILS\campagnes\_qualys\HYB-J\QUAL-J_empreintes.txt`, avec celle de ce document, à la fin de QUAL-J-R5.

## Ce qui reste ouvert

- L-11 et le relevé du lanceur, dans le lanceur et son banc (Q-LAN, D-LAN).
- D-LEC : la forme produite par chaque moyen de fermeture, et l'outil de lecture de l'exécution.
- SECURITY sur X-8.
- Le choix du régime par Kris au GO.
- L'ensemble des états admis, à fixer au constat.
- La revérification de l'emboîtement si le candidat change.
- La lecture « comportement » des parts question et exercice de S1, qui n'est pas mécanisée par le script : elle est reçue en argument, comme en v3.
- A-1 à A-6 (R-12), inchangés.
