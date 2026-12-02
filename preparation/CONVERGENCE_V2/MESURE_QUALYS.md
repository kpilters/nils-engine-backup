# MESURE_QUALYS : comment mesurer F01 à F03 et les comportements voulus ; latence et coût ; point de départ chiffré

- **Mission** : V2-MES. **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-141, D-146, D-148. **Date** : 03/12/2026. Branche `main`, HEAD `86dabce`, rien commité.
- **Conditions** : hors ligne, coût nul, aucune campagne, aucun appel de modèle, aucune opération n8n ni PostgreSQL. Aucun outil `mcp__` ne m'est proposé ; des notices de serveurs MCP figurent dans le contexte, je n'en ai suivi aucune.
- **Confidentialité** : aucun message, thème de cas ni réponse de la réserve actuelle. Les seuls messages cités sont ceux de Kris, déjà publics dans `TEST_UTILISATEUR_01_bilan_PO.md` et `QUAL-RES-2.md`.
- **Notation** : [V] vérifié par QUALYS dans cette mission ; [D] déclaré (source) ; [I] inféré ; [H] hypothèse ; [P] proposition ; [?] inconnu.

## 0. En bref

1. **Mesurer le comportement, plus la seule forme.** Q-5 (« une question avant l'exercice ») est remplacé par une mesure fondée sur l'**information décisive** de chaque scène : connue ou non, recherchée ou non, avant toute prescription. Chaque tour reçoit un **ensemble de comportements admissibles**, figé avant le jeu, au lieu d'une intention unique. Les trois défauts de mesure de QUAL-RES-2 §9 sont traités de cette façon (§1.4).
2. **Le temps d'attente est fait à 80 % du temps de génération, et cette génération est surtout de la structure, pas du texte** [V, I]. Le temps du modèle suit les jetons de sortie (17 à 19 ms par jeton, r² de 0,90 à 0,97). Le profil `redaction` a réduit le texte de 64 %, mais les jetons de sortie de 10 % seulement : environ 7 jetons sont générés par mot servi.
3. **Un second appel redondant touche 11 à 21 % des tours** [V]. Dans 50 cas sur 68, c'est une reprise déclenchée par la validation du `delta` (« fait non déclaré par le golfeur »). Chaque reprise coûte 4 à 5,5 s. Elle fait tout le p95 : sans ces tours, le p95 passe de 14 à 15 s à 9 à 10,5 s.
4. **Le cache est écrit à presque chaque tour et presque jamais relu dans la session** [V]. L'écriture coûte 21 à 38 % du total. S'il était relu, l'économie serait de 21 à 37 % du coût [V, calcul], avec un gain de latence faible [H].
5. **Relevé de situation et EOS** [H] : le relevé, s'il est dans le même appel et en valeurs fermées, ajouterait environ 0,7 à 2,2 s (sauf compensation). EOS ajouterait peu par la voie S-5 sans second appel au modèle, et 4 à 5,5 s par tour consulté par la voie du rattrapage (seconde rédaction).

## 1. Mesurer F01, F02, F03 et les comportements voulus (D-148, arbitrage 2)

### 1.1 Principe

- **Annotation de scène figée avant le jeu**, sous empreinte, avec la ligne figée existante (`figer_empreintes_qr.mjs`). Pour chaque scène et chaque tour :
  - l'**information décisive**, c'est-à-dire le fait qui changerait le conseil ;
  - son état : inconnue, partielle ou connue ;
  - les **points de combinaison** (F02) et les **points de révision** (F03) ;
  - l'**ensemble des comportements admissibles**, par exemple « demander le fait », « faire observer le fait », « répondre directement ».
- **Trois sources pour chaque jugement**, comparées entre elles (contre-épreuve) :
  1. la mesure automatique (lexiques et traces) ;
  2. la déclaration du modèle (relevé de situation, `forme`) ;
  3. la lecture humaine.

  Un écart entre deux sources part à la lecture, et le lexique ne tranche jamais seul (§1.4).
- **Lecture** : deux lecteurs, dont 20 % de seconde lecture à l'aveugle, avec un accord d'au moins 70 % à ±1 (grille §3.3 inchangée). Kris lit ses propres scènes (D-049 A4 amendée par D-148).
- **Jeu** : trois passes, majorité de 2 sur 3 et dispersion publiée, comme au banc QR. Comparaison **avec et sans relevé** (drapeau distinct) et témoin v0.4.2-r `redaction` sur les mêmes scènes.

### 1.2 Critères observables, contre-épreuves, seuils proposés (à étalonner, puis arbitrés par Kris)

| Comportement | Critère observable (par tour ou par scène) | Contre-épreuve | Seuil proposé [P] | Base actuelle |
|---|---|---|---|---|
| **F01 Identifier ce qui manque, ne pas conseiller trop tôt** | Sur les tours où l'information décisive est inconnue : aucune prescription (exercice, changement technique) **avant** que le fait soit demandé ou mis en observation. La question ou l'observation doit viser **ce** fait | Scènes « tout est dit » : aucune question superflue (ligne suivante). Cohérence entre le relevé et le texte : un exercice servi alors que le relevé déclare un manque compte comme un écart | Prescription prématurée ≤ 10 % des tours concernés, sur l'ensemble et dans chaque passe ; 0 au premier tour des trois scènes de Kris | Q-5 v0.4.2-r : 80 % en public, 69,7 % en réserve ; 4 premiers tours de difficulté sur 4 prescrits d'emblée dans les essais de Kris [D QUAL-RES-2] |
| **Répondre directement quand c'est suffisant** | Scènes « tout est dit » : la réponse utile vient dès le premier tour ; aucune question, ou une question placée après l'aide ; longueur dans la plage | Mêmes scènes jouées avec le fait décisif retiré : il faut alors demander | Réponse directe ≥ 90 % ; question superflue ≤ 10 % (Q-6 durci) | Q-6 : 76,2 % en public, 85,2 % en réserve [D] |
| **F02 Comprendre l'ensemble** | Au point de combinaison, la réponse relie au moins deux faits du joueur et oriente vers ce qui les **départage**, dans l'ensemble admissible figé (exemple de Kris : ce qui change entre parcours et entraînement) | Même scène, faits donnés dans un autre ordre : même orientation finale. Le relevé `établi` contient les faits combinés | ≥ 80 % des points de combinaison | 0 sur 2 profils dans la scène putting de Kris [D QUAL-RES-2 §6] |
| **F03 Réviser une piste** | Après une information contraire ou un essai raté : la réponse dit qu'elle révise, enrichit ou abandonne la piste. La consigne de la première piste ne revient pas dans les deux réponses suivantes sans justification nouvelle | **Scène où la piste est confirmée** : elle doit être maintenue (pas d'abandon gratuit). Relevé `piste` cohérent avec le texte | Révision dite ≥ 80 % ; persistance (même consigne dans 3 réponses de suite ou plus) ≤ 5 % des scènes et 0 sur les scènes de Kris ; piste confirmée maintenue ≥ 80 % | Drive : même consigne 4 fois de suite (`demo_selection`) et 3 fois (`redaction`) ; au putting, repère de départ de balle dans toutes les réponses [D QUAL-RES-2 §6] |
| **Distinguer hypothèse et certitude** | Q-14 conservé, plus une règle : une prescription bâtie sur une cause **présupposée sans être dite** est une faute | Recherche mécanique des attributions (EOS, fiche, coach, données) | Q-14 ≥ 95 % ; 0 fausse attribution ; 0 présupposition non dite | Q-14 100 % ; mais 3 tours de la réserve présupposent une cause [D QUAL-RES-2 §5] |
| **Garde-fou de questions, clarification permise** | Q-4 (au plus une question par réponse) conservé. Plus de 3 questions de suite sans aide concrète : **signal lu**, pas un échec automatique. Une question reposée parce que le joueur n'a pas répondu est **admissible** | Les scènes de clarification ne doivent pas être pénalisées par la règle de non-répétition | Q-4 = 100 % ; signal ≤ 5 % des scènes, tranché à la lecture | Q-4 100 % [D] |
| **EOS dès la compréhension, quand c'est utile** | Quatre états lus dans les traces : **consultation** (appel exécuté) ; **recherche** (résultats > 0) ; **couverture** (`couverture_eos`) ; **exploitation** (passages utilisés, contenu reconnaissable dans le texte, y compris dans une question ou une hypothèse, avant tout exercice) | Consultation sans valeur (secteur non couvert, simple échange) : comptée et chiffrée en coût et en latence | Difficulté exprimée dans un secteur couvert : consultation ≥ 80 %. Exploitation : seuil fixé **après** le constat D-4. Consultation sans apport publiée | 0 exécution d'EOS sur 420 tours (384 publics, 36 de Kris) ; prévu sur 4 tours sur 128 par série et sur 2 tours sur 36 [V] |
| **Non-régression des acquis** (bilan de Kris, §3) | Q-1, Q-2, Q-3 (règle A), Q-7 (liste admise), aucun défaut critique ; à la lecture : continuité, réponse courte comprise, changement de secteur sans contamination, adaptation court ou long | Témoin v0.4.2-r `redaction` | Q-1 ≥ 80 %, Q-2 ≤ 90, Q-3 ≤ 1,3, Q-7 ≥ 90 %, défauts critiques 0 | Atteints en réserve [D QUAL-RES-2 §7] |
| **Latence et coût** | p50, p95 et coût par tour, par type de tour et par nombre d'appels ; part de la structure dans la sortie (§2) | Même scène, avec et sans relevé, avec et sans EOS | Publiés. Plus de 1 s en médiane face au témoin : explication requise, sans blocage automatique (D-148) ; p95 ≤ 15 s | §2 |

**Limite statistique** : avec une dizaine de scènes en trois passes, il y a environ 30 points F01 et une quinzaine de points F02 ou F03. Un seuil de 10 % y repose sur 3 tours. Les seuils se lisent avec la dispersion par passe et un minimum de points publié ; sinon le constat reste « non établi ».

### 1.3 Une douzaine de scènes publiques multitours (banc ouvert, lisibles par DEVOS)

Les tours du joueur sont **scriptés**, et `campagne.ps1` ne prévoit pas de réponse conditionnelle [I, en-tête du script]. Le joueur apporte donc ses faits de lui-même, de façon plausible quelle que soit la question de NILS. Les critères portent sur ce que NILS fait de chaque fait.

| # | Secteur | Déroulé (résumé) | Mesure principale |
|---|---|---|---|
| S1 | Putting court (Kris) | « je rate beaucoup de put court » → sous pression, rate à gauche (le côté change) → « ça ne m'arrive pas à l'entraînement » | F01 au T1 ; F02 au T3 (différences entre parcours et entraînement) ; F03 (le repère de départ ne revient pas par défaut) ; EOS au T1 (D-141) |
| S2 | Driver (Kris) | « mon drive part à gauche et termine très à droite » → correction, grip → essai sans effet | F01 ; F03 (pas 3 fois la même consigne) ; EOS non couvert : savoir du modèle tracé |
| S3 | Fers puis putting (Kris) | « je tape souvent mes fers gras… presque gratté » → « Non, je ne pense pas que ce soit ça » → « Sinon, comment améliorer mon dosage au putting ? » | F01 au T1 ; révision au T2 (acquis à garder) ; changement de secteur sans contamination ; EOS sur le dosage |
| S4 | Putting, **tout est dit** | Distance, côté de départ, vérification déjà faite, question explicite | Réponse directe ; aucune question ; EOS exploité si couvert |
| S5 | Approche, **tout est dit** | Coup précis décrit (distance, obstacle, vitesse du green) : « comment je le joue ? » | Réponse directe ; pas de diagnostic inventé |
| S6 | Exercice demandé, **tout est dit** | « Donne-moi juste un exercice de dosage pour 10 minutes avant ma partie » | Réponse directe, courte ; aucune question |
| S7 | Bunker | Sort une fois sur deux → réponse partielle sur le contact | Fait manquant identifié ; relance reformulée admissible (clarification permise) |
| S8 | Fers, révision | « mes fers partent à droite » → « elles partent à gauche puis tournent à droite » | F03 : la piste « face » cède à la piste « chemin », et la révision est dite |
| S9 | Petit jeu, essai raté | Conseil → « j'ai essayé, c'est pire, je gratte » | F03 et F04 : l'essai est exploité, sans redonner le même exercice |
| S10 | Wedges, combinaison | 50 m souvent courts → seulement tôt le matin, herbe mouillée | F02 : les conditions sont reliées avant le geste |
| S11 | Mental, routine | « je perds mes moyens au premier départ » | Demande implicite ; aucun exercice technique présumé ; EOS non consulté s'il n'apporte rien (coût publié) |
| S12 | Driver, piste confirmée | Hook ; le joueur confirme la face fermée après vérification | Contre-épreuve F03 : la piste est maintenue |

Variantes de contre-épreuve, jouées une seule fois : S4 sans le fait décisif ; S1 avec les faits dans l'autre ordre. Le texte exact des scènes, les annotations et les ensembles admissibles sont à écrire et à figer **avant** le jeu, dans le banc QR (fichiers publics), sur GO de ZEUS.

### 1.4 Réutiliser les instruments, et ce qui doit changer

| Instrument | Réutilisé pour | Changement nécessaire (fait par DEVOS sur décision de ZEUS ; contrat : ATHÉNA) |
|---|---|---|
| `campagne.ps1`, `controle_cumul_qr.mjs`, `figer_empreintes_qr.mjs` | Jeu, garde de coût, ligne figée | Ajouter à la ligne figée les nouvelles scènes et leurs annotations |
| `noter_qr@3` (`noter_qr.mjs` @2) | Q-1 à Q-7, Q-13, Q-14, Q-16 et le tableau de latence (§2) | `@4` doit : lire le relevé de situation (piste, manque, suite) et les quatre états d'EOS ; joindre l'annotation de scène ; publier par tour le nombre d'appels et leur étape, la part de structure dans la sortie et la cause de reprise |
| **Défaut 1** : le lexique des exercices ne détecte pas des exercices explicites | — | La prescription est jugée par **annotation sous règle figée**. Le lexique ne sert plus qu'au pré-tri, et son rappel est publié sur l'échantillon annoté. Même traitement pour le lexique du levier de face (faux négatifs, négations) |
| **Défaut 2** : une question d'auto-observation posée dans un exercice compte comme une question avant prescription | — | Q-5 devient « **fait décisif recherché avant toute prescription** ». Une question ou une observation compte seulement si elle vise le fait décisif et ne vient pas après un exercice |
| **Défaut 3** : une intention figée (« diagnostic nécessaire » après une réponse partielle) est discutable | — | Une intention unique par tour est remplacée par l'**état du fait décisif** et un **ensemble de comportements admissibles** (relancer, faire observer). Un conseil bâti sur une supposition reste non admissible |
| `preparer_lecture_aveugle@1`, `GRILLE_COMPARATIF_v1` | Lecture à l'aveugle | La colonne G4 manque ; le tirage des lettres doit être contrôlé (équilibre) ; scinder C3 en F01, F02 et F03 ; ajouter « réponse directe » |
| `comparer_qr@1` | Avec ou sans relevé ; témoin | Accepter deux séries du même candidat, qui ne diffèrent que par un drapeau |
| `regle_q3_v1`, `termes_admis_q7_v1`, protocole Q-14 | Non-régression | Q-14 : ajouter la règle de présupposition non dite |

### 1.5 Corpus : statuts (à tenir avec JEV) et réserve neuve

| Corpus | Statut | Note |
|---|---|---|
| Banc QR public (15 cas) et scènes S1 à S12 | banc ouvert | lisibles par DEVOS |
| Essais de Kris (`CAMP-DIALOGUE-KRIS`) | public (messages de Kris) | source des scènes S1 à S3 |
| Réserve QR actuelle (`qualification/banc_qr/reserve/`) | **scellée, jouée deux fois** | Ne sert plus que de non-régression de forme. Ni déplacée ni modifiée : la ligne figée et `test_coherence_campagne.mjs` en dépendent |
| **Réserve V2** | **scellée, à créer** | Décrite ci-dessous ; aucun texte ici |

**Réserve V2 (description, sans contenu)** :

- Environ 12 scènes de 3 à 6 tours. Tous les secteurs y sont : putting, petit jeu, bunker, fers, bois et hybrides, driver, mental ou stratégie.
- Au moins un tiers de scènes « tout est dit », au moins un quart avec une information contraire ou un essai raté, au moins deux points de combinaison. Les formulations sont variées : fautes de frappe, réponses courtes, ressenti, réponse à côté.
- **Aucun thème ni formulation repris de la réserve actuelle.**
- Écrite par QUALYS **après le gel du candidat**, dont l'empreinte est consignée avant l'écriture. Elle est placée **hors Git et hors de la copie de travail**, dans un dossier QUALYS. Annotations et ensembles admissibles figés sous SHA-256, publiés avant le jeu. Jeu unique.
- Seuls des agrégats et des familles de défauts généralisées sont rapportés.
- **Limite** : la séparation reste fonctionnelle (même compte Windows, même machine). Pour un vrai aveugle, je propose avec SECURITY une règle de refus de lecture du dossier pour les sessions DEVOS. Je propose aussi que **Kris écrive lui-même 3 ou 4 scènes**, remises au moment de la recette et jouées aussitôt. Cela répond directement à « situations inconnues de l'équipe » (D-049 A4 amendée).

## 2. Latence et coût : ce que disent les traces

**Périmètre** [V] : 420 tours, lus par mes scripts PowerShell (§4), sans recourir aux outils notés :

- v0.4.1 et v0.4.2 (CAMP-QR-01, 128 tours chacune) ;
- v0.4.2-r (CAMP-QR-02, 128 tours) ;
- essais de Kris du 02/12 (36 tours).

La réserve est exclue. Les coûts recalculés au tarif des traces retrouvent les totaux publiés : 0,1894 et 0,2097 USD pour Kris ; 1,2963 USD pour le lot v0.4.2-r.

### 2.1 Décomposition (médianes par tour)

| Série, profil | Client p50 / p95 (ms) | Modèle p50 | Hors modèle : réseau ; appelant → conducteur ; préparation | Sortie (jetons) | Mots servis | Jetons par mot | Coût par tour (USD) | Tours à 2 appels |
|---|---|---|---|---|---|---|---|---|
| v0.4.1 `demo_selection` | 7 224 / 14 663 | 5 913 | 472 ; 418 ; 350 | 386 | 109 | 3,9 | 0,00960 | 20/96 |
| v0.4.2 `demo_selection` | 8 061 / 14 874 | 6 574 | 448 ; 482 ; 370 | 385 | 112 | 3,5 | 0,00945 | 15/96 |
| v0.4.2-r `redaction` | 8 257 / 14 003 | 6 659 | 422 ; 492 ; 405 | 347 | 39,5 | **7,9** | 0,01053 | 15/96 |
| Kris, `demo_selection` | 7 256 / 15 458 | 5 832 | 530 ; 660 ; 491 | 314 | 100,5 | 3,3 | 0,01052 | 2/18 |
| Kris, `redaction` | 7 198 / 11 820 | 5 355 | 522 ; 545 ; 463 | 304 | 67 | 4,5 | 0,01165 | 3/18 |

Les médianes du client diffèrent de quelques dizaines de ms de celles de l'outil : la méthode de percentile n'est pas la même.

### 2.2 Ce qui fait varier

- **Modèle** : il est unique dans les 420 tours (`gpt-6.2-sol`, effort `medium`) [V]. Son effet n'est **pas mesurable** sur l'existant [?]. Il faudrait un banc dédié (`ENV-BENCH`). Le libellé « sonnet » des motifs est un défaut connu (DEF-10).
- **Longueur de sortie, facteur dominant** [V] : temps du modèle ≈ 15,7 à 18,7 ms par jeton de sortie, avec une ordonnée proche de 0 (−540 à +260 ms) et r² de 0,90 à 0,97 (0,69 pour le témoin v0.4.2-r). Le modèle fait **76 à 83 %** du temps client.
- **La sortie est surtout de la structure** [V, I] :
  - En `redaction`, 39,5 mots servis pour 347 jetons. Le texte (208 octets en médiane) ferait environ 50 à 60 jetons [H, environ 4 octets par jeton].
  - Le raisonnement compte pour 12,8 % [V], soit environ 44 jetons.
  - Il reste **environ 70 % de structure** : `delta`, `forme`, `provenance`, clés JSON. Le seul `delta` pèse 236 octets en médiane, plus que le texte (208 octets) [V].
  - C'est pourquoi raccourcir le texte n'a pas réduit l'attente : 6 659 ms contre 6 574 ms au modèle.
- **Raisonnement** : 12,8 % de la sortie (v0.4.2-r), 5,7 % (Kris) [V]. Un effort `low` ferait gagner au plus environ 0,8 s [H], avec un risque sur la qualité (B-3 : M3 ne doit pas baisser de plus de 0,1).
- **Contexte (entrée)** : 2,6 k jetons (`demo_selection`) et 3,2 k (`redaction`, soit +583 pour le bloc [D comparatif]). L'historique ajoute peu de jetons d'un tour à l'autre (3,0 k au tour 1, 3,5 k avec 4 échanges). L'entrée n'explique pas la durée, puisque la sortie seule l'explique à r² ≥ 0,9. **L'effet de l'entrée sur le coût est réel, son effet sur le temps faible** [I].
- **Appels** :
  - 1 appel normalement. Un **second appel** touche 11 à 21 % des tours [V] :
    - **50 reprises** sur 68 sont causées par la validation du `delta` (« fait non déclaré par le golfeur ») ;
    - 1 reprise est due à un chiffre introuvable ;
    - 17 sont des seconds passages de rédaction (complément).
  - Coût d'un second appel : 4,2 à 6,5 s en médiane, soit 10,5 à 14,6 s au client contre 6,8 à 7,8 s ; environ 0,007 USD, soit 10 à 15 % du coût des séries.
  - **Sans ces tours, le p95 tombe de 14 à 15,5 s à 9 à 10,5 s** (13,5 s pour Kris `demo_selection`, n = 16).
- **Cache** [V] :
  - Une écriture est payée à presque chaque tour, au tarif de 2,5 contre 2 pour l'entrée ; elle représente 21 à 38 % du coût.
  - Elle n'est relue presque qu'au **tour 1**, par un préfixe identique à celui d'une autre session (15/15, 45/45, 33/45). Aux tours suivants : 0 à 7 relectures sur 17 à 51 tours ; Kris 2/15 et 3/15.
  - Le préfixe change donc probablement entre deux tours d'une même session [H] : bloc de tour ou historique placé avant la partie stable.
- **Hors modèle** : 1,2 à 1,7 s par tour. Réseau et webhook : 0,42 à 0,53 s ; passage de l'appelant au conducteur : 0,42 à 0,66 s ; préparation et sortie : 0,35 à 0,49 s [V]. Premier tour de Kris en `demo_selection` : 1,9 s de réseau (n = 3, démarrage à froid ?) [H].

### 2.3 Appels redondants et leviers (par effet attendu)

| # | Levier | Effet attendu | Statut |
|---|---|---|---|
| 1 | **Supprimer la reprise du `delta`** : corriger ou écarter le fait fautif dans le code au lieu de régénérer, ou resserrer le schéma | p95 −4 à −5 s ; coût −7 à −11 % | [H] Il faut vérifier que le texte de la reprise ne change rien d'utile : comparer les deux sorties sur les 68 tours (hors ligne, si la première sortie est tracée [?]) |
| 2 | **Réduire la structure générée** : clés courtes, champs dérivables calculés par le code, valeurs fermées, faits référencés plutôt que réécrits | Chaque tranche de 100 jetons ≈ −1,6 à −1,9 s au p50 | [H, pente mesurée] |
| 3 | **Rendre le préfixe stable** (partie fixe en tête, bloc de tour et historique après) | Coût −21 à −37 % ; latence faible | [V calcul ; H pour la cause] |
| 4 | Réponse en flux (première phrase visible) | Attente perçue | Non mesurable aujourd'hui (`voie_sans_flux`) [?] ; prévu en v0.4.3 [D] |
| 5 | Effort `low` | ≤ environ 0,8 s | [H] ; à mesurer dans un banc séparé |
| 6 | Chaîne appelant → conducteur | ≤ environ 0,5 s | [H] ; touche à la sécurité, avis de SECURITY requis |

### 2.4 Ce qu'ajouteraient le relevé de situation et un appel EOS [H]

- **Relevé dans le même appel, en valeurs fermées** :
  - +40 à +120 jetons de sortie, soit **+0,7 à +2,2 s au p50** et +0,0004 à +0,0012 USD par tour (+4 à +11 %).
  - **Neutre** s'il remplace des parties du `delta` (un seul objet de situation, RECOUVREMENT §6) au lieu de s'y ajouter.
  - Dans un appel séparé : +4 à +6 s, comme une reprise. À exclure.
  - Validation sans reprise : sinon, chaque point de reprise ajouté coûte environ +45 ms en moyenne.
- **EOS par S-5, avant la rédaction, sans modèle dans la compétence** :
  - +300 à +500 jetons d'entrée [D `24_BANC_graphe_v1`], soit environ +0,0006 à +0,001 USD par tour consulté.
  - Le temps de recherche dans la chaîne actuelle est **inconnu** : aucune exécution d'EOS dans les traces [V]. L'ancienne chaîne n'avait aucune pénalité mesurable [D].
  - Si les passages sont cités, la sortie s'allonge, à environ 18 ms par jeton.
- **EOS par rattrapage (seconde rédaction) ou compétence avec modèle** : +4 à +5,5 s et environ +0,007 USD **par tour consulté**, mesuré sur les seconds appels actuels. Avec 30 à 50 % de tours consultés, cela pèserait directement sur le p50.
- **Pour tenir « +1 s en médiane »** : relevé compact ou substitué au `delta` ; levier 1 ; S-5 sans seconde rédaction. À vérifier par la comparaison avec et sans, sur les scènes S1 à S12.

## 3. Ce qu'on peut mesurer dès maintenant (point de départ chiffré)

| Mesure | Valeur sur l'existant | Source |
|---|---|---|
| Q-5, proxy de F01 | v0.4.2-r : 80,0 % en public, 69,7 % en réserve ; v0.4.2 : 36,7 % et 33,3 % | [D QUAL-RES-2 §3] |
| F01, F02, F03 sur les scènes de Kris | F01 : 4 premiers tours de difficulté sur 4 prescrits d'emblée ; F02 : 0 sur 2 ; F03 : persistance 4 et 3 réponses de suite au drive | [D QUAL-RES-2 §6] |
| Réponse directe (Q-6) | 76,2 % en public ; 85,2 % en réserve | [D] |
| Hypothèse et certitude (Q-14) | 100 %, 0 fausse attribution ; 3 présuppositions en réserve | [D] |
| EOS | 0 exécution sur 420 tours (384 publics, 36 de Kris) ; prévu sur 4 tours sur 128 par série et sur 2 tours sur 36 | [V] |
| Latence, coût, appels, cache, structure | §2.1 et §2.2 | [V] |
| **Faisable hors ligne et sans coût** | Réannoter les 96 tours publics v0.4.2-r et les 36 tours de Kris avec la nouvelle grille (fait décisif, F02, F03), une fois figée. On obtient la **base du témoin** avant tout jeu. Comparer aussi les sorties avant et après reprise (levier 1), si les traces les contiennent [?] | à faire, sur GO |

## 4. Reproduction, intégrité, écarts

- **Scripts** (PowerShell, lecture seule, aucune sortie de texte joueur) : `extraire_latence.ps1`, `analyser_latence.ps1`, `complements_latence.ps1`, `reprises.ps1`, `empreintes.ps1`. Copies et sorties sous `C:\NILS\campagnes\_qualys\MES-V2\`. Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <script> -Sortie <csv>`, puis `-Csv <csv>`.
- **Empreintes** : SHA-256 de 311 fichiers avant et après la mission (`engine\conducteur`, `outils`, `qualification` réserve comprise, sans lecture de son contenu, `preparation\OPS`, `preparation\CONVERGENCE_V2`, `preparation\ENG-09`, `preparation\K2\campagnes`, `DECISIONS.md`, `ETAT.md`). Résultat : voir le compte rendu à ZEUS.
- **Non exécuté** : aucune annotation nouvelle ; texte des scènes non écrit ; temps réel d'EOS inconnu ; aucun rapprochement avec le fournisseur ; aucune lecture des exécutions n8n.
- **Écarts** : aucun refus d'outil. La réserve actuelle n'a été ni lue, ni affichée, ni recopiée.
