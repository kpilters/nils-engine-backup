# HYB-ASSIM : assimilation du patrimoine JEV en vue de la convergence avec ENGINE

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-267, D-268, D-274, D-280, D-284, D-285). **Statut** : proposé. Lecture seule, aucune exécution, aucun appel, aucune empreinte calculée. Aucun contrat gelé modifié.
- **Pièces lues** : passation JEV v1.0 (`G:\Mon Drive\NILS SHARED\12_JEV_PASSATION_FACTORY\v1_0\`), 18 pièces et manifeste ; `cas_mini_ff.json`, fichier des 80 réponses (`04_JEV\JEV_C5\`), `fixtures_lectures_e2_0.json`, `banc_e2_0.mjs` (`04_JEV\JEV_E2_0\`) ; avis `SEC-JEV-PASS-3` ; `HYB-PAT`, `HYB-03` v2, `QUAL-J_cas.md` v2, `SEC-JEV-CHANTIER`, `DEMANDE_PASSATION_JEV.md`.
- **Limite de lecture** : le fichier des 80 réponses tient sur une ligne et la lecture a été tronquée. Lus directement : les 20 FLASH, les 20 Conversation, Information 01 à 04. Pour Information 05 à 20 et Intention : extraits ciblés (`decision`, `objectif`, `report`, `refus_portee`, `correction`, `invalidation`, modèle, jetons).
- **Marques** : **[V]** vérifié, lu sur pièce dans cette mission ; **[V ant.]** lu par ATHÉNA dans une mission antérieure ; **[D]** déclaré par la pièce (JEV sauf mention) ; **[I]** inféré ; **[?]** inconnu.
- L'intégrité de la passation et des quatre fichiers de réemploi **n'est pas vérifiée** (manifeste non recalculé).

## 0. Réponse

**Oui, le patrimoine est suffisant pour la convergence avec ENGINE, sauf les manques ci-dessous.** « Suffisant » veut dire : la cible (FLASH et FOCUS `ff-v0-2026-11-26`, `jev-1.14.0`), ses contrats, son décodeur, ses règles, ses résultats agrégés et des matériaux d'intégration à coût nul sont en notre possession. Cela ne veut pas dire que la valeur de JEV dans ENGINE est établie, ni que le patrimoine historique est complet.

| N° | Manque | Marque | Ce que cela bloque |
|---|---|---|---|
| M-1 | Code qui construit la requête, ou requête témoin | [V absence] ; format décrit [D] | vérification sur pièce du format avant le constat (J-b, en partie) |
| M-2 | Toute exécution connue du FLASH complet : le socle de 8 champs n'a pas été envoyé à la mini-vérification (§3) | [V] pour les 80 réponses ; [D] « socle non remesuré » | tout chiffre sur `theme`, `secteur`, `intention`, `parcours`, `porte`, `portee`, `emotion`, `radar` en `ff-v0` ; coût et latence réels |
| M-3 | Réponse à nos règles de mesure : ratification de la table, A-1, A-3 à A-5, F-5, F-9 | [V absence] | publication de S2 « comme lecture de JEV » (`QUAL-J` §5) |
| M-4 | Contrats q1.7 c6 et c7, rapports détaillés q1.x, apport étape par étape de c2 à c7 | [V absence] | contrôle indépendant de la trajectoire. Ne bloque pas la convergence |
| M-5 | Rapport E2-0, spécification `sujet_de_l_enonce` (non construite [D]), contrat C5, schéma, émetteurs, M3 détaillé | cités [D], non transmis | câblage de la mémoire (hors K-J1) |
| M-6 | R4/AIG : vocabulaires confirmés et corpus de développement (cités) ; corpus scellé **non généré** | [D] | qualification R4/AIG, requise avant toute version acceptée dans ENGINE |
| M-7 | Conservation des messages chez le fournisseur ; solde actuel | [?] | solde : K-J1 ; conservation : toute donnée réelle |
| M-8 | Empreintes recalculées ; copies épinglées au dépôt (non autorisées par D-284) | [V `SEC-JEV-PASS-3`] | épinglage (J-a) avant tout code ou tirage |
| M-9 | Relecture humaine d'au moins 40 cas (exigence de Kris [D]) ; recette A/B/C jamais faite | [D] | toute qualification de production |
| M-10 | Taux réel de dépassement du délai en production ; écart de latence non résolu | [D] | budget de latence d'un tour |

**Depuis `HYB-PAT`**, sont désormais reçus : le texte du contrat de production, la description du format de requête, les tests et invariants du décodeur, l'oracle, le banc et les fixtures E2-0, les 80 cas et réponses, les résultats agrégés et la liste des travaux restants.

## 1. Trajectoire q1.6, q1.7, FLASH et FOCUS

### 1.1 Dernier état exact de q1.6 et q1.7

| Objet | État | Marque |
|---|---|---|
| Contrat de production | q1.6 : 19 champs par variante (`fr`, `en`), plus `fil` et `parcours` de q1.5, soit 21 envoyés ; variante `fr` ; `jev-1.14.0` | [V] extraction textuelle ; sa fidélité à la production et la relecture du 03/12 sont [D] |
| Exploitation | mode `decide` ; journal étiqueté « q1.5 » à tort ; porte Mérite dès 0,60, décision Mérite désactivée ; délai 2,5 s sans relance, repli Haiku et code ; aucune alerte sur panne | [D] ; repli « relu, jamais rejoué » |
| Seuils de production | thème 0,85 (écart 0,30) ; intention 0,65 ; porte 0,70 (0,25) ; portée 0,70 (0,30) ; émotion 0,60 (0,20) ; `fil` 0,60 (0,20) ; `parcours` 0,65 (0,25) ; oui/non 0,80 et 0,20 | [V] |
| Banc Mérite q1.6 | jamais rendu | [D] |
| q1.7 | dernier état c7 (48 champs), **non qualifié pour activation** ; c6 gelé (48 champs), base des tests d'interface de CORE du 25/11 ; c2 à c5 obsolètes ; pas de c8 ; voie abandonnée | [D] |

### 1.2 Différences fonctionnelles et techniques

| Dimension | q1.6 en production | q1.7 c7 | FLASH et FOCUS `ff-v0` |
|---|---|---|---|
| Forme | un appel, 21 champs [V] | un appel, 48 champs [D] | FLASH 14 champs à chaque tour ; un FOCUS de 5 champs au plus [V] |
| Ajouts | socle | 15 besoins, registre, extraction de valeur, fait déclaré, décisions, réponses [D] | repris de c7 : `demande_directe`, `repond_a`, `decision`, `suggestion_produit` ; neuf : `plusieurs_demandes` ; écartés : besoins, registre, valeur, fait déclaré [D] |
| Socle | référence | non comparé [?] | `theme`, `secteur`, `intention`, `porte`, `portee`, `emotion`, `radar`, `parcours` : texte identique à la comparaison visuelle [V, non octet à octet] ; `fil` **modifié** (nom de la question en attente, deux critères reformulés) [V] |
| Retirés du socle | | | 12 champs de q1.6 [V] |
| Seuils | par champ [V] | [?] | fixes : choix 0,70 et écart 0,25 ; oui/non 0,70 et 0,30 ; valeur 0,85 [V] |
| Décodeur | base q1.4 plus `fil` et `parcours` [D] | deux erreurs dangereuses (valeur fausse, statut inversé) [D] | `qualif_flash_focus.mjs` : gardes constantes, « non net » = pas de choix [V] |
| Valeurs | choisies par Jev, extraites par le code [V note du contrat] | extraction par Jev, 2 sur 9 [D] | aucune valeur de Jev ; `valeurSure` extrait du message ou rend nul [V] |
| Jetons en entrée | environ 7 600 [D] | [?] | environ 2 800 pour le FLASH **réduit** (6 champs), 1 440 à 1 500 Conversation, 2 040 à 2 090 Information, 1 720 à 1 780 Intention [V] ; FLASH complet [?] |
| Latence | p50 environ 2,1 s, 24 à 30 % au-delà de 2,5 s (laboratoire, q1.6 et c5) [D] | c5, même mesure [D] | p50 309 ms, p95 493 ms sur 80 appels mêlés à FLASH réduit [V résumé du fichier] ; non transposable au FLASH complet [I] |

### 1.3 Dernières campagnes (agrégats [D], aucune rejouée)

| Date | Campagne | Résultat | Verdict |
|---|---|---|---|
| 28/10 au 11/11 | q1 à q1.5 | thème 98 %, secteur 93 % (q1.3) ; `fil` 93 %, `parcours` 98 % (q1.5) | en production ou en ombre |
| 20/11 | q1.6 | banc jamais rendu | en production |
| 25/11 | c3, c4 | nouveaux champs 89,6 % pour 90 % ; un critère éliminatoire | c4 non retenu |
| 25/11 | c5 (65 cas) | 89 %, deux critères éliminatoires | non qualifié |
| 25/11 | c6 (90 cas) | 86 % ; décisions 13/13, corrections 12/12 ; besoins multiples faibles | non qualifié |
| 25/11 | c7, externe (60 cas) | besoins 80 % ; registre 72 % ; décisions 6/6 ; valeur 2/9 | non qualifié, fin de voie |
| 26/11 | mini-vérification FF (80 cas, un passage) | 124 justes, 15 non nets, 8 faux sur 147 ; Intention 96 %, Information 82 %, Conversation 77 %, FLASH réduit 88 % ; 80 réponses valides ; 0 violation d'invariant | « qualifiable pour la recette A/B/C », pas pour la production |
| 27/11 | E2-0, hors ligne | 45 scénarios sans écart | comportement d'un oracle de banc |
| 28/11 | C5 et C5-M3 | 56 scénarios, 15 mutants ; 217 lectures : 0 fausse autorisation sur 106, **10 faux candidats durables sur 38** | conditionnel, insuffisant pour L6 |
| 28/11 | R3 v1.1, sans JEV | 39 réussis, 56 partiels, 5 critiques | non conforme ; ne mesure pas JEV |

Rejeux hors ligne du 03/12 (18 tests, 56 scénarios, 45 scénarios) : [D], non refaits ici.

### 1.4 Corrections apportées et régressions éliminées

| Défaut | Correction | Preuve de non-régression | Non couvert |
|---|---|---|---|
| Critères de thème et de secteur imprécis ; club nommé mal classé | q1.2, q1.3 (critère et verrou de code) [V note] | bancs q1 [D] | texte du thème modifié depuis (Mérite, q1.6) |
| Chiffres lus par le modèle | q1.4 : extraction par le code [V note] | banc des portes [D] | |
| Fil de conversation et parcours | q1.5 [D] | 205 cas [D] | `fil` réécrit en `ff-v0` |
| c7 : valeur fausse, statut inversé | `ff-v0` : plus de valeur par Jev ; `valeurSure` nul au moindre doute | deux tests nommés dans `test_ff.mjs` [V lus, non exécutés] | lecture **fausse et confiante** (tiers lu « nouvelle ») : filtre CORE indispensable [V banc] |
| Signe, tiret, nombre mal formé ou multiple | `valeurSure` | tests [V lus] | |
| Nombre de demandes nul ou « zéro » par défaut | clé absente et indicateur de lisibilité | tests [V lus] | Jev peut lire « zéro » avec netteté sur deux demandes [V réponse réelle] |
| Hypothèse prise pour un fait | consignes de `declaration` | c6, c7, FF : 0 cas [D] | effectifs modestes |
| Besoins multiples (15 oui/non) faibles | remplacés par un seul champ | 20/20 [D] | relation et référence faibles |
| Écriture sur Jev seul | gardes du décodeur [V] ; deux signaux (C5) [D] | 80 réponses, 106 émissions, 45 scénarios [D] | annulation, restriction, engagements multiples (R-C1 à R-C8 à câbler) |

**Aucun registre consolidé de non-régression par défaut n'est transmis** [V absence]. On ne peut pas affirmer qu'une régression est éliminée au-delà des lignes ci-dessus.

### 1.5 Points restant à résoudre pour « finaliser q1.7 »

**q1.7 n'est plus à finaliser** : voie abandonnée par Kris le 27/11 [D]. La rouvrir demanderait un nouvel arbitrage de Kris ; effort et coût [?].

| Défaut ouvert à c7 [D] | Sort dans `ff-v0` |
|---|---|
| Registre 72 % pour 85 % | hors périmètre JEV |
| Besoins confirmés 80 % | réduit à `plusieurs_demandes` et à la relation |
| Valeur 2/9 ; fait déclaré, rappel 42 % | abandonnés |
| `demande_directe` 15/19 (barre 90 %) | **reste ouvert** : 10/13 |
| Corrections non lues sur certaines formulations ; confiance fausse sans contexte | **restent ouverts** |

Travaux restants de la cible [D `07`] : intégration, appel, journal, ombre, consommateurs, règles C5, recette A/B/C, activation sur GO, alerte d'indisponibilité, latence de production, `sujet_de_l_enonce`, mise à jour des documents CORE.

### 1.6 Relations entre q1.7, FLASH, FOCUS, R4, AIG et l'architecture hybride

- **Filiation** [D] : le diagnostic de 76 échecs après c7 est à l'origine de l'hybride. FLASH = socle q1.6 et q1.5 lu en production, plus cinq champs ; FOCUS = trois questionnaires fixes. `ff-v0` remplace q1.7 comme cible. q1.6 reste en production, inchangé, jusqu'à une bascule non décidée.
- **R4** : JEV ne produit aucune opération mémorielle, seulement des signaux. Sans signal : réactivation, objectif atteint, étendue de l'oubli ; nature d'une restriction partielle [D].
- **AIG** : intentions et domaines sont des vocabulaires d'ENGINE ; FLASH ne les émet pas ; aucun indice dédié pour `joueurs_clubs`, `materiel`, et indirect pour `memoire` [D]. Aucun code ni vocabulaire nouveau n'est proposé ici.
- **Qualifications** : aucune qualification R4 ni AIG exécutée ; développement exposé ; scellé non généré [D, concordant avec `HYB-PAT` §2].
- **Graphe** : la passation ne dit rien de `kg_intention` ni de notre correspondance vers `kg_consulter` [V absence].

### 1.7 Réutilisable immédiatement

| Composant (passation, `composants_reutilisables\`, sauf mention) | Réemploi | Restriction |
|---|---|---|
| Quatre contrats `ff-v0` | tels quels ; noms de champs et de valeurs de la table `HYB-03` §2 **tous présents** à la lecture [V] | contrôle à refaire sur copies épinglées (T6) |
| `qualif_flash_focus.mjs` | tel quel, aucune réécriture ; aucun import [V] | ne construit pas la requête, ne sort ni modèle ni révision [V] |
| `test_ff.mjs` (18 tests [V compte]), `invariants.mjs` | contrôle d'une copie | exécution : GO |
| Contrat de production | référence de comparaison | identifiants internes : ne pas publier |
| `oracle_qualification.mjs` | écrire des attendus sur la règle des deux signaux | non-production ; motifs de substitution, pas le lexique de CORE [V] |
| 80 réponses et cas | format réel, fixtures d'intégration, non-régression | **consommés**, jamais une mesure |
| Fixtures E2-0 | 32 lectures décodées, toutes FOCUS Information ou Intention : 14 étiquetées réelles, 18 adverses (injectées, absentes, ou message ou contexte modifié) [V] | les 13 autres scénarios des « 45 » sont fabriqués par le banc, pas dans le fichier [V] |
| `banc_e2_0.mjs` | méthode | écrit deux fichiers dont les fixtures ; importe des modules non désignés ; ne pas exécuter [V] |
| Règles | lecture facultative ; non net = absent ; modèle contrôlé ; arrêt sans bascule ; 2 appels au plus | reprises par `HYB-03` |

## 2. Architecture hybride

- **Principe** [D] : JEV qualifie, le code extrait, CORE arbitre. FLASH en entrée de tour ; CORE lit le message original ; au plus un FOCUS choisi par CORE ; indisponibilité sans effet sur le dialogue ; aucune écriture ni clarification automatique.
- **Réglage de l'ombre proposé par JEV** [D] : lecture reçue et tracée, liste des versions acceptées vide, activation seulement après recette A/B/C favorable.
- **État d'ENGINE** : la passation décrit le conducteur v0.4 du 28/11. Dans `V04_2R`, la liste est vide et le signal n'a aucun consommateur ; la forme lue (`contrat`, `version`, `qualifie`, `champs`) diffère de la forme décrite par JEV (`statut`, `flash`, `focus`, `model`, `revision`) [V ant. `HYB-03` §8]. « Prêt à recevoir » veut dire : emplacement prévu, adaptateur et consommateur à écrire.
- **A ≡ B** : sans consommateur, une recette sur la conversation ne mesure rien [D, concordant].

## 3. Constats propres à cette lecture

| N° | Constat | Marque | Portée |
|---|---|---|---|
| C-1 | Les 20 réponses FLASH ne portent que 6 champs (`fil` et 5 ajouts). Le fichier de cas porte 45 attendus FLASH, dont 5 sur des champs du socle sans réponse : 40 notés. Un seul attendu porte sur `fil`, et la lecture n'est pas nette | [V] | « FLASH 88 % » ne mesure ni le socle ni, en pratique, `fil` |
| C-2 | **De nombreux messages des 80 cas reprennent, en entier ou par segments, des exemples écrits dans les consignes des contrats** : au moins 9 des 20 cas Intention (02, 08, 09, 10, 11, 12, 13, 14, 20), au moins 8 des 20 Information (02, 03, 04, 05, 07, 08, 11, 13), et au moins CV-07 | [V] comparaison visuelle, non outillée ; effet sur les scores [I] | Intention 96 % et corrections 9/9 sont probablement optimistes. Ne pas les citer comme généralisation. QUALYS à saisir |
| C-3 | « Ne pas requalifier le socle » s'appuie sur des chiffres obtenus sur un autre texte de `theme` (avant Mérite), un autre texte de `fil` et d'autres seuils | [V] textes et seuils ; [D] chiffres | acquis comme historique ; **non acquis** pour le FLASH `ff-v0` |
| C-4 | `03` §1 dit les champs écartés sans consommateur dans l'orchestrateur ; `03` §4.1 y fait agir `ressenti_seul` | [V] contradiction interne | à faire lever par JEV ou CORE avant que FLASH remplace q1.6 |
| C-5 | Le statut `absent` figure au format convenu ; le décodeur ne le produit pas, ni `model`, ni `revision` | [V] | assemblage à écrire côté appelant |
| C-6 | La convention d'entrée (`04` §2, `03` §3) comporte `onglet`, `theme_choisi`, `derniere_reponse_type`, `en_cours` ; `SEC-JEV-CHANTIER` §2 et `HYB-03` §4 n'envoient que message, échanges et question | [V] écart | à arbitrer avant tout appel (`HYB-KJ1-REEX` §3) |
| C-7 | L'estimation de `06` (54 cas, moins de 0,01 USD) suppose un FLASH réduit, un passage et 25 % de FOCUS | [V] calcul ; [I] | ne vaut pas pour K-J1 |

## 4. Recommandation pour ENGINE [proposition, ne vaut pas décision : Kris arbitre]

**Intégrer, en recette et en ombre, la combinaison : FLASH `flash-v0` complet, les trois FOCUS, révision `ff-v0-2026-11-26`, modèle épinglé `jev-1.14.0`, décodeur JEV tel quel, adaptateur neuf côté ENGINE.** Pour la première mesure (`QUAL-J` v2) : FLASH plus Intention ou Information ; Conversation disponible, non éprouvé par elle.

| Motif | Preuve |
|---|---|
| Seule voie non abandonnée, et référence arbitrée par Kris le 03/12 | [V `QUAL-J_cas.md` §0] |
| Gardes par construction, valeurs jamais fournies par le modèle | [V décodeur] |
| Contrats courts et modulaires, un FOCUS seulement au besoin | [V] ; gain de latence du FLASH complet [?] |
| Une seule compréhension décisionnelle (ENGINE) ; aucun doublon d'aiguillage ni de mémoire | [D], conforme à la répartition arrêtée |

| Écarté | Raison |
|---|---|
| q1.6 dans ENGINE | 21 champs dont 12 hors cible ; décodeur sans les gardes `ff-v0` ; latence de laboratoire élevée. Reste en production, inchangé |
| q1.7 c6 ou c7 | non qualifiés, abandonnés ; erreurs dangereuses du décodeur c7 |
| FLASH seul | perd correction, invalidation, report et portée du refus fins |
| Nouveaux champs ou c8, seuils réglés sur les 80 cas | interdits par les décisions en vigueur [D] |

**Conditions avant toute activation** : FLASH complet constaté (modèle, jetons, latence) ; modèle contrôlé à chaque réponse ; adaptateur et journal revus par SECURITY ; alerte d'indisponibilité ; filtre des tiers et règles C5 chez CORE ; consommateurs écrits ; recette A/B/C avec notation humaine ; qualification R4/AIG ; GO de Kris. **Risques** : erreurs confiantes sur demandes multiples ; Conversation faible sur l'elliptique ; disparition transitoire du modèle ; scores historiques optimistes (C-2) ; Mérite non mesuré.

**Acquis à ne pas requalifier** : répartition des rôles ; gardes et tests du décodeur (sur copie identique) ; format de réponse réel ; campagnes q1.x et FF comme historique. **Pas acquis** : valeur pour le golfeur, qualité du FLASH complet, tenue des règles dans ENGINE.

## 5. Dates et contradictions

| Sujet | État |
|---|---|
| 25/11 : c7 non qualifié, « fin de la voie q1.7 » ; 26/11 : « développements autonomes clos » ; 27/11 : abandon, candidats archivés, « q1.7 » se lit `ff-v0` | **tranché sur le plan de la lecture** [I] : trois actes successifs (verdict, clôture des développements, abandon de la référence), tous [D JEV]. Pièces de décision de Kris des 26 et 27/11 non lues |
| 30/11 : c6 cité comme référence de tests, c7 comme dernier état | **tranché en partie** [I] : compatible avec un statut historique (`01` §E). Que c6 serve encore aux tests de CORE après le 27/11 : **non tranché** |
| Mention « q1.7 = c2 » et « prompt q1.7 » chez CORE | déclarées obsolètes ; correction non faite à la passation [D] |
| Latence 2,1 s (25/11) contre 0,3 s (26/11) | **non tranché** |
| `ressenti_seul` (C-4), composition de l'entrée (C-6) | **non tranchés** |

## 6. Couverture de `DEMANDE_PASSATION_JEV.md`

La passation ne se présente pas comme une réponse à la demande, et dit ne pas avoir le plan de K-J1 [V `06`].

| Question | Couverture | Reste |
|---|---|---|
| H-1 | couverte | relecture de production [D] |
| H-2 | partielle | consignes q1.7, ruptures, c2 à c7 pas à pas |
| H-3 | largement, en agrégé | coût, latence, modèle par campagne |
| H-4 | partielle | registre de non-régression |
| H-5 | partielle | effort, coût ; sans objet si l'abandon tient |
| H-6 | largement | `kg_intention` |
| H-7, H-8 | couvertes | |
| Dates (H-1) | partielle | §5 |
| Passation q1.7 sans secret | non fournie sous ce nom ; équivalence [?] | |
| P-3 | couverte [D] | code ou requête témoin ; valeurs admises de l'entrée |
| P-4 | couverte [D] | |
| P-5 | partielle | conservation, solde actuel, cause de l'incident |
| P-6 | partielle : assemblage à câbler dans ENGINE | |
| P-7 | partielle : socle non remesuré | jetons du FLASH complet |
| A-1 | non couverte | |
| A-2 | partielle (`repond_a` avec `decision`) | |
| A-3, A-4, A-5 | non couvertes | |
| A-6 | partielle : ni offre ni piste dans l'entrée décrite | |
| A-7 | partielle : règle indicative selon le contenu, après FLASH ; la nôtre choisit sur le contexte seul | avis sur F1 à F3 |
| F-1, F-5 | non couvertes | |
| F-2, F-7 | couvertes | |
| F-8 | partielle | |
| F-9 | non couverte, et voir C-2 | |

## 7. Missions suivantes proposées

QUALYS : C-2 (reprise des exemples, y compris dans `QUAL-J`) avant tout tirage. ZEUS, par Kris : M-1, M-3, C-4, F-9 à JEV. SECURITY : C-6. K-J1 : `HYB-KJ1-REEX.md`.

## Écarts d'exécution

Aucun refus d'autorisation. Lecture tronquée du fichier des réponses (limite de taille), complétée par recherche ciblée dans ce seul fichier ; une première recherche a rendu des lignes omises pour longueur. Non ouverts : `QUAL-J_cas.json`, `PASSATION_JEV_Q17.md`, tout autre fichier de `04_JEV`, `_qualys`, dossier restreint, Hermes, `etudes\ATLAS-E02`, `mnemo-lab`, `MNEMO_CONVERGENCE`, production.
