# HYB-KJ1-REEX : réexamen de K-J1 avant tout appel payant

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-267, D-284, D-285). **Statut** : proposé. Aucune exécution, aucun appel. `HYB-03` v2 et `QUAL-J_cas.md` v2 **restent gelés** : ce document propose, ne modifie rien.
- **Marques** : [V] lu dans cette mission ; [D] déclaré ; [I] inféré ; [H] proposition. Pièces et limites de lecture : `HYB-ASSIM_patrimoine.md`.

## 0. Conclusion

1. Les 80 réponses et les fixtures E2-0 **ne répondent à aucun critère de `QUAL-J`** et **ne retirent aucun des 324 appels de tirage** : aucun cas de `QUAL-J` n'a été envoyé, le FLASH complet n'apparaît dans aucune réponse, aucun message n'a reçu à la fois FLASH et un FOCUS [V pour les deux derniers ; `QUAL-J_cas.md` §0 pour le premier].
2. Elles retirent en revanche du travail et du risque : format réel de réponse, noms de champs, matériau de mise au point de l'adaptateur, ordres de grandeur de jetons.
3. La réduction proposée porte sur l'**engagement** : une tranche hors ligne à coût nul, puis une première autorisation payante plafonnée à un tiers, la suite sur décision.
4. **Sans S1, aucun apport ne peut être établi.** Recommandation : aucun appel payant avant que S1 soit autorisé et daté. **Ouvert** (Kris).

## 1. Ce qui s'obtient à coût nul

Limite commune : **corpus consommé ou banc ouvert. Fixtures, intégration, non-régression ; jamais une mesure, un taux de qualité ou une qualification.** Le recouvrement avec les exemples des consignes (`HYB-ASSIM` C-2) renforce cette limite.

### 1.1 Déjà acquis par la seule lecture

| Question de préparation | Réponse | Marque | Limite |
|---|---|---|---|
| Forme réelle d'une réponse | `model` ; `answers` par champ (choix avec probabilités, ou oui/non probabilisé) ; `usage` avec jetons ; conforme à ce que le décodeur lit | [V] | relevée le 26/11, par le chemin n8n de JEV |
| Modèle effectif lisible | oui, `jev-1.14.0` sur les réponses vues et les en-têtes ciblés | [V] | disponibilité actuelle [?] |
| Format de requête (J-b, P-3) | adresse, `model`, `state`, `questions` ; seuils jamais envoyés | [D `04` §1-2] | ni code ni requête témoin |
| Noms de la table (T6) | tous les champs et valeurs employés existent dans les contrats de la passation | [V] | à refaire sur copies épinglées |
| Jetons par appel | FLASH réduit environ 2 800 ; Intention 1 720 à 1 780 ; Information 2 040 à 2 090 ; total des 80 : 161 415 | [V] | **FLASH complet inconnu** |
| Latence, erreurs | p50 309 ms, p95 493 ms, max 573 ms ; 0 erreur sur 80 | [V résumé du fichier] | un passage, FLASH réduit, aller-retour n8n |

### 1.2 Obtenable avec une exécution hors ligne (GO distinct, §4)

| Travail | Matériau | Question à laquelle il répond | Ne répond pas à |
|---|---|---|---|
| Tests et invariants sur la copie épinglée | `test_ff.mjs`, `invariants.mjs`, 80 réponses | notre copie du décodeur se comporte-t-elle comme décrit | qualité de Jev |
| Décodage des 80 réponses | 80 réponses | l'adaptateur lit-il une réponse réelle ; combien de champs non nets (description) | taux sur `QUAL-J` |
| Signaux partiels de la table | `decision` (40 réponses), `report` et `refus_portee` (20), `repond_a` et `fil` (20), `correction` et `invalidation` (20) | le code des signaux « refus ou report », « réponse », « révision » est-il juste | `attente` : `porte`, `parcours`, `theme`, `intention` jamais rendus, donc K4 à K9 incalculables [V] |
| Banc P0 de l'adaptateur | 32 fixtures E2-0 (14 réelles, 18 adverses) | faux et confiant, non net, indisponible, lecture vide : rien d'écrit, rien de perdu | FLASH (aucune fixture) ; leurs attendus visent un oracle mémoire, non nos critères |

**À écrire pour P0, absent des deux matériaux** [V] : lectures FLASH complètes injectées ; bornes 0,70, 0,30, 0,25 ; `probabilities` vide ; valeur hors énumération ; erreur ; conflit FLASH contre FOCUS (T2 à T4) ; rupture après une question. Lectures inventées, 0 USD.

**À ne pas rejouer** : `banc_e2_0.mjs` (écrase les fixtures, dépendances non désignées, déjà déclaré vert le 03/12) ; C5, M3, R3, q1.x ; tout réglage de seuil.

### 1.3 Critères de `QUAL-J`

| Critère | Avec le matériau ancien |
|---|---|
| CJ-1a à 1d | non : champs du socle absents, autres cas |
| CJ-1e, CJ-5, G1 | non : texte servi, graphe, intention complète |
| CJ-2a | non : sur les 5 réponses données après une question, aucune rupture ; `repond_a` net dans 3 sur 5 [V] |
| CJ-3a, 3b | non : illustrations Information seulement, sur d'autres situations |
| CJ-4 | non : un passage, pas de stabilité, pas de FLASH complet |

### 1.4 Risques visibles dans les réponses anciennes (à publier, sans toucher à la table)

| Constat [V, cas consommés] | Effet possible [I] |
|---|---|
| Un `report` net à tort sur une intention vague (IT-11) | signal « refus ou report » déclenché à tort : accompagnement ou exercice écarté |
| Une clôture non nette sur `fil` et `decision` (FL-04) | clôture manquée |
| La règle de révision n'inclut pas la correction d'un chiffre de NILS, lue nettement (IN-08) | un fait contraire chiffré pourrait ne pas compter comme révision |
| Après une question, `repond_a` non net à deux reprises ; `fil` supplée (FL-09, FL-20) | poids réel de `fil`, réécrit et presque non mesuré |

Changer la table ou la règle demande une **nouvelle version avant le premier tirage**. Je ne la recommande pas sur la foi de cas consommés.

## 2. Ce qui exige encore un appel

| Question | Pourquoi |
|---|---|
| Modèle accepté aujourd'hui, format de notre requête, jetons et latence du FLASH complet | jamais constaté ; incident transitoire du 26/11 |
| Lectures sur les 54 cas (S2), base de S3 et de CJ-1 à CJ-3 | cas neufs |
| Stabilité et part non nette (CJ-4) | 3 tirages |
| Intentions combinées pour G1 | dérivées de S2, et S1 |

**Sans objet** : l'essai réel avec un nom de modèle invalide suggéré par JEV (`06` §1). L'indisponibilité se couvre en P0 à 0 USD ; une erreur de modèle provoquée heurterait les arrêts de `SEC-JEV-CHANTIER`. Aucun appel Conversation.

## 3. K-J1 réduit proposé [H]

| Tranche | Contenu | Requêtes | USD | Porte de sortie |
|---|---|---|---|---|
| **K-J1-0** | §1.2 et P0 complété | 0 | 0 | P0 conforme, qualifié, revu |
| **K-J1-A** | constat (1 prévu, 3 au plus), puis tirage 1 : 54 FLASH, 46 Intention, 8 Information | 109 prévues ; **plafond 115** | estimation 0,02 à 0,03 [I] ; **plafond 0,04, arrêt à 0,035** | modèle, format, coût, erreurs conformes ; **aucune notation entre A et B** |
| **K-J1-B** | tirages 2 et 3 : 108 FLASH, 92 Intention, 16 Information | 216 prévues | cumul estimé 0,05 à 0,07 [I] | plafond cumulé inchangé : **350 requêtes, 0,10 USD, arrêt à 0,08** |

- **Estimation** [I] : FLASH complet supposé entre 6 000 et 8 000 jetons (borne haute proche des 7 600 du contrat de production [D]), à 0,042 USD par million [D]. Au constat, projeter sur 162 FLASH ; si la projection dépasse 0,08, arrêt et retour devant Kris.
- **Règles gelées** : le découpage ne change ni cas, ni table, ni règle de FOCUS, ni critère : les 3 tirages restent exigés. Si B n'est pas tiré, le verdict d'apport reste « non mesuré ». Le lanceur doit tenir un compteur cumulé ; le plafond par tranche est à faire accepter par SECURITY.

**Réductions plus fortes, non recommandées** (elles imposent une `QUAL-J` v3 avant tirage) :

| Option | Gain | Perte |
|---|---|---|
| Un seul tirage | 216 requêtes | stabilité et seuil d'apport tel que figé |
| FOCUS sur J2 et J3 seulement | 102 requêtes, moins de 0,01 USD [I] | `report` et portée du refus sur J1 et E ; le coût est dans FLASH |
| Arrêt pour futilité après le tirage 1 (si S3 ne gagne rien, aucun apport ne peut plus être établi) | jusqu'à 216 requêtes | suppose S1 disponible, une notation intermédiaire et un libellé de verdict à définir |

### Préalables mis à jour

| N° | État | Reste à faire | Qui |
|---|---|---|---|
| J-a copies et empreintes | ouvert | copie épinglée (D-284 n'en autorise aucune : GO) ; choisir la source, passation ou `JEV_etape1_ff_v0`, identité à constater | Kris, SECURITY |
| J-b format, modèle, coût | **en grande partie levé** sur pièce (§1.1) | requête témoin ou code (à demander à JEV) ; solde | Kris, SECURITY |
| **Nouveau : composition de `state`** | **bloquant** | la convention JEV ajoute `onglet`, `theme_choisi`, `derniere_reponse_type`, `en_cours`, `options_en_attente` ; l'avis gelé n'autorise que message, échanges, question. Option 1 : liste actuelle, écart publié. Option 2 : ajouter les constantes `onglet` et `theme_choisi`, et les mentions « aucun » **seulement** pour les cas sans échange antérieur, sans rien inventer ailleurs. **Recommandation : option 2**, avec avis SECURITY et nouvelle version de `HYB-03` et `QUAL-J_cas.md` avant tirage. **Ouvert** | Kris ; SECURITY, QUALYS |
| J-c table et règle | figées (`QUAL-J` v2) | contrôle T6 sur copies | QUALYS |
| J-d lanceur, adaptateur, P0 | ouvert | écrire, qualifier, revoir | DEVOS, QUALYS, SECURITY |
| J-e Node hors Hermes | ouvert, **requis dès K-J1-0** | désignation | Kris |
| J-f constat | ouvert | dans K-J1-A | Kris |
| Exemples des consignes | ouvert | vérifier qu'aucun message de `QUAL-J` n'en reprend (`HYB-ASSIM` C-2) | QUALYS |
| Ratification de la table par JEV | absente de la passation | transmettre §6 de la demande ; sinon publier « lecture d'ATHÉNA » | Kris, ZEUS |
| Script de recalcul (T7), seconde annotation | ouverts | avant tirage ; avant publication | QUALYS, ZEUS |

## 4. GO nécessaires

| GO | Contenu | Remarque |
|---|---|---|
| **GO-0, exécution hors ligne** (nouveau) | copie par Kris des contrats, décodeur, tests, 80 cas et réponses, fixtures vers un répertoire isolé hors dépôt ; exécution sans réseau ni clé par un Node indépendant | requis : D-284 interdit exécution et copie ; `SEC-JEV-CHANTIER` §2 exclut du chantier les 80 cas, résultats et passation. Nouvel avis SECURITY |
| **GO K-J1-A** | tranche A, lanceur exécuté par Kris avec sa clé | remplace à ce stade la phrase unique de `SEC-JEV-CHANTIER` §2 : nouvelle formulation par SECURITY |
| **GO K-J1-B** | tranche B | sur constats techniques de A |
| **GO S1** | candidat relevé et campagne | hors K-J1 ; 1,6 à 3,5 USD [H, cité par `HYB-PAT` §9.2] |
| **G1** | `kg_consulter` en recette, 40 exécutions au plus | échéance 10/12 ; ne conclut rien sans S1 |

Phrase proposée pour GO-0, à faire mettre en forme par SECURITY : « J'autorise l'exécution hors ligne, sans réseau ni clé, du décodeur JEV, de ses tests et de l'adaptateur sur les 80 réponses et les fixtures E2-0, à partir de copies que je place dans un répertoire isolé hors dépôt, sans valeur de mesure, sans appel payant ni production. »

## 5. Place de S1

- S1 (ENGINE avec relevé) est la **référence** du seuil d'apport ; S3 et G1 en dépendent. Le candidat relevé **n'est pas construit** [D `QUAL-J_cas.md` §5, `SEC-JEV-CHANTIER`].
- Sans S1, les tirages ne donnent que S2, lu contre S0 : utile pour CJ-4 et les erreurs de lecture, **sans verdict d'apport**. Ce serait surtout requalifier JEV, ce que Kris écarte.
- Ordre recommandé : GO-0 et P0 ; arbitrage de `state` ; GO S1 et date ; K-J1-A ; K-J1-B ; S3 ; G1 si encore dans l'échéance. Au 03/12, **G1 au 10/12 est à risque** tant que S1 n'est pas construit [I].

## 6. Arbitrages ouverts

| Sujet | Recommandation | Autorité |
|---|---|---|
| GO-0 | accorder après avis SECURITY | Kris |
| Composition de `state` | option 2 | Kris, après SECURITY et QUALYS |
| Découpage A puis B | adopter | Kris |
| Aucun appel avant S1 autorisé et daté (`QUAL-J` §5 permet S2 avant) | adopter | Kris |
| GO et budget de S1 | à présenter avec K-J1-A | ZEUS, Kris |
| Tirer sans ratification JEV | possible en le publiant ; préalable de D-265 [D `HYB-PAT`] | ZEUS, Kris |
| G1 face à l'échéance | décider au vu de la date de S1 | Kris |
