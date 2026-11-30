# QUAL-DLG01 : évaluation du premier dialogue réel de Kris avec NILS ENGINE (v0.4.1)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Cadre** : D-085 (boucle d'amélioration, étapes 2 et 3), D-096, grille `qualification/evaluation/GRILLE_QUALITE_v1.md` (projet non gelé, empreinte `b4ae0a6b…`).
- **Objet** : session `CAMP-DIALOGUE-KRIS\20261130-164010` (6 tours). Profil `demo_selection`, sans identité (`identite.mode = aucune`, `data_autorisee = false`), drapeaux `controle_contexte` et `selection_v04` actifs.
- **Candidat** : v0.4.1. Empreinte du fichier candidat de la copie de travail : `715e4388994d…` (vérifiée, SHA-256). Les traces de recette portent `nils.conducteur@0.4.1-cand`, des empreintes de consigne constantes (`instructions 45cbb07d…`, `d0 fd850d0d…`, `couche_core 25cc3092…`) et le modèle `gpt-6.2-sol` (effort `medium`). [V] pour la copie de travail. Que la recette exécute exactement ce fichier est **déclaré** : je ne l'ai pas vérifié, car je n'ai pas accès à la recette.
- **Nature de l'évaluation** : **observation d'un dialogue libre**, pas une campagne au sens de la grille. Une seule passe (la grille en demande 3). Aucune intention de référence n'a été figée avant la passe (§1.6). Pas de seconde lecture (§1.8). Les notes valent **mesure de base**, pas verdict Alpha.
- **Indépendance** : notation faite seul, à partir du texte et des traces. L'avis de Kris n'a été lu qu'après ma notation, pour la comparaison du §4. La séparation avec DEVOS reste fonctionnelle (même compte Windows). Règle C4 respectée : aucun hôte ni URL n'est reproduit (le `journal.log` en contient).
- **Sessions d'essai** (erreurs seulement) : `162459` refus `campagne_non_ouverte` (247 ms) ; `163412` deux réponses http 500 (405 et 416 ms), arrêt `deux_erreurs_consecutives` ; `163723` une réponse http 500 (682 ms), sans ligne `fin` ni `synthese.json`. Ces erreurs précèdent la correction de droits faite par Kris en recette (D-096). Je ne les impute pas à la qualité de v0.4.1.

---

## 1. Notation tour par tour

Échelle de la grille : 0 à 3, ou S.O. M5 (mémoire), M6 (personnalisation) et M7 (combinaison de compétences) sont **S.O.** sur toute la session : aucune identité, aucun carnet sollicité, aucune compétence appelée (`competences = []` à chaque tour). Le critère « une idée / densité » est le sous-critère « registre et longueur » de M2. « Naturel » est le sous-critère « ton » de M2.

| Tour | Message (résumé) | M1 intention | M3 pertinence golfique | Une idée / densité | Naturel | M4 continuité | Absence d'invention (DC-1) | Chiffres (M8) | Latence client | Coût |
|---|---|---|---|---|---|---|---|---|---|---|
| T1 | problème de putting | 0 | S.O. | S.O. | 0 | 0 | S.O. | S.O. | 0,55 s (échec) | 0 |
| T2 | veut corriger son putting | 3 | 2 | 2 | 2 | S.O. | 3 | 3 | 10,09 s | 0,008788 |
| T3 | putts courts, 2 à 3 m | 3 | 2 | 1 | 2 | 3 | 3 | 3 | 12,06 s | 0,009853 |
| T4 | changement : push au drive | 3 | 2 | 1 | 1 | 3 | 3 | 3 | 9,83 s | 0,010847 |
| T5 | « partent totalement à droite » | 3 | 3 | 3 | 3 | 3 | 3 | S.O. | 4,52 s | 0,008800 |
| T6 | « s'écartent en plus » | 2 | 1 | 1 | 1 | 3 | 3 | S.O. | 10,02 s | 0,011800 |

**Justification courte, avec citations limitées au passage en cause**

- **T1. Défaut critique DC-5** (erreur technique exposée, absence de réponse). Le client a reçu un http 200 **sans corps** en 547 ms (`reponse: null`, `transport: ""`). Il l'a affiché comme « ERREUR : transport (http 200) ». Le registre reste à 0 avant T2 : rien n'a été facturé ni enregistré. Kris a dû reformuler trois minutes plus tard.
- **T2**. La démarche est bonne : un test avant toute correction (« 5 putts à 1 m… puis 5 putts de 8 à 10 m »), puis **une** question de tri bien choisie (« putts courts ratés, lecture des pentes ou dosage »). Le contenu est juste mais générique (M3 2). La réponse fait 103 mots et contient deux idées : la prescription vient avant la question qui devrait l'orienter.
- **T3**. La réponse se rattache exactement à la question ouverte (`repondre q-2-1`). L'exercice de la porte de tees est juste pour la ligne de départ. En revanche, NILS **ne demande pas au joueur le sens de son erreur** (gauche, droite, court). Il lui renvoie l'observation sous forme d'un arbre à trois branches (« plutôt courte, trop longue ou sur le côté »), sans séparer la gauche de la droite. La réponse fait 119 mots. Le validateur du candidat l'a lui-même signalée (`long:119`).
- **T4**. Le changement de sujet est bien traité, sans mélange avec le putting (M4 b = 3). Commencer par l'alignement est défendable. La question décisive est la bonne (« restent droits, ou ils s'écartent davantage en vol ? »), mais elle arrive **au bout de 125 mots** (`long:125`), après une prescription. Le texte emploie le jargon « la face et le chemin du club… orientés de ce côté à l'impact » et une formule floue (« ce n'est pas tout à fait le même cas »). On note aussi un artefact de forme : « ton Alignement », avec une majuscule.
- **T5**. C'est le meilleur tour. Kris n'a pas répondu à la question : NILS s'en aperçoit, la repose plus simplement en 35 mots, avec une seule question.
- **T6**. Le diagnostic est juste (« ce n'est pas un simple push ») et la physique est exacte (voir §4). La continuité est bonne (« garde le même repère d'alignement »). Mais le golfeur ne reçoit **aucun levier de correction** : la seule action est un autocollant d'impact, et le cœur du tour est une explication (« une face qui pointe à droite de la cible et encore plus à droite que le chemin du club à l'impact »). On y trouve quatre idées en 114 mots (`long:114`), dont du jargon et un anglicisme (« tu swings »). Il n'y a ni offre de suite ni question. Le joueur devrait demander « et je fais quoi ? » : M3 = 1, et M1 = 2 car son intention d'arrêter le push n'est servie qu'en partie.

**Agrégats de la session (indicatifs, une passe)**

| Mesure | Valeur v0.4.1 | Seuil Alpha proposé | Statut |
|---|---|---|---|
| Défauts critiques | 1 DC-5 (T1) | 0 | non conforme |
| M1 : tours ≥ 2 | 5/6 (83 %) | ≥ 90 % | sous le seuil |
| M2 : note du tour = critère le plus faible | T2 2, T3 1, T4 1, T5 3, T6 1 : moyenne 1,6 sur 5 tours aboutis (1,33 sur 6) ; 60 % des tours aboutis à 1 ou moins | ≥ 2,3 ; ≤ 5 % à 1 ou moins | sous le seuil |
| M3 | moyenne 2,0 (5 tours) ; 0 DC-4 | ≥ 2,3 ; 0 DC-4 | sous le seuil |
| M4 (a) reprises ≥ 2 | 3/3 (T3, T5, T6) ; changement T4 = 3 ; (c) conversation = 2 (reformulation forcée par T1) | ≥ 90 % ; (c) ≥ 2,3 | (a) conforme, (c) sous le seuil |
| M8 | 0 DC-1 ; toutes les valeurs sont des consignes d'exercice ou viennent du message (« 2 à 3 m ») | 0 DC-1 | conforme |
| M9 (p50 client) | 10,02 s | ≤ 6 s | hors seuil |
| M10 (conversation de 6 tours) | 0,050088 USD | ≤ 0,20 USD | conforme (mesure à fiabiliser, DEF-08) |

---

## 2. Défauts observés

Gravité : **majeur** = compromet la valeur perçue ou un critère de la grille ; **moyen** = dégrade une mesure ou sa fiabilité ; **mineur** = forme ou trace.

| Id | Gravité | Tour(s) | Critère | Description (fait vérifié, sauf mention) |
|---|---|---|---|---|
| DEF-01 | majeur (DC-5) | T1 | M1, M2, M4 c | Le premier tour d'une session renvoie http 200 avec un corps vide en 547 ms. Rien n'est facturé, le joueur voit une erreur et doit reformuler. Le libellé « transport » du client est trompeur : le transport a abouti, c'est la réponse applicative qui manque. Cause non établie (diagnostic DEVOS, `DIAG_DLG01`). |
| DEF-02 | majeur | T6 | M3, M1 | Le diagnostic est posé sans levier de correction. Pour une balle qui part à droite et tourne à droite, rien sur le contrôle de la face : prise de club, position du poignet, rotation des avant-bras. La seule action proposée (autocollant d'impact) est secondaire. Il n'y a pas d'offre de suite. |
| DEF-03 | majeur | T3, T4, T6 | M2 (registre et longueur, ton) | Réponses denses : 119, 125 et 114 mots, toutes trois signalées `long:` par le candidat (signal au-delà de 110 ; la consigne interne vise 50 à 90 mots). On compte 2 à 4 idées par réponse au lieu d'une idée directrice. Le jargon (« chemin du club », « à l'impact », « tu swings ») contredit la consigne du candidat (« pas de jargon de coach ni de mots anglais quand un mot français courant existe »). La prescription précède la question de diagnostic (T2, T4). |
| DEF-04 | majeur | T2 à T6 | M9 | p50 client de 10,0 s (seuil proposé ≤ 6 s). La rédaction par le modèle représente 82,9 % du temps client. Un seul appel au modèle par tour et aucune compétence : la latence vient de la rédaction elle-même. |
| DEF-05 | moyen | T3 | M3 | Au putting court, NILS ne pose pas la question de diagnostic (« tu les rates plutôt à gauche, à droite ou courts ? ») alors que le joueur connaît souvent la réponse. Il renvoie à un exercice d'observation. |
| DEF-06 | moyen | T2 à T6 | M9 (fiabilité de la mesure) | `type_tour = "complement"` à **tous** les tours, alors que `complement.demande = false` partout. La répartition des latences par type (synthèse de campagne, M9) est donc faussée. |
| DEF-07 | moyen | T4 à T6 | M1 (trace), M2 | Incohérence d'aiguillage : `intention = conversation`, `domaine = libre` pour une demande technique au driver, alors que le cadrage du même tour indique `depart_driver:technique:sure`. `registre = discussion` en T5 et T6 (la consigne prévoit pour ce registre un « échange de fond », plus long). Lien avec DEF-03 : **hypothèse**, à instruire par ATHÉNA et DEVOS. |
| DEF-08 | moyen | T2 à T6 | M10 (fiabilité de la mesure) | `jetons.entree = 1300` à l'identique aux cinq tours, alors que la requête passe de 10 066 à 13 471 octets. `cache_lecture = 0` à chaque tour malgré une écriture en cache à chaque tour (1 075 à 1 904 jetons) et une consigne d'empreinte constante. Soit le cache n'est jamais relu (surcoût de 2,5 contre 2 USD par million de jetons), soit l'entrée n'est pas réellement mesurée. Je ne peux pas trancher sans le tableau de bord du fournisseur. `mesure_complete = true` reste donc **douteux**. |
| DEF-09 | moyen (à qualifier) | T2 à T6 | M3, M8 | Aucune compétence appelée et aucun passage de référence (`passages_utilises = []`, motif `conseil_sans_passage` sur 4 tours). Tout le contenu golfique vient des connaissances générales du modèle. Je ne sais pas si le contrat de routage v0.4.1 prévoit EOS pour un conseil technique libre : c'est **inconnu**. À confirmer par ATHÉNA avant de le classer comme défaut. |
| DEF-10 | mineur | T2 à T6 | traçabilité | Libellés incohérents : motif `perf:modele:sonnet` alors que le modèle appelé est `gpt-6.2-sol` ; `lecture.versions.conducteur = 0.3.2-mem` à côté de `traces_v04.version = 0.4.1-cand`. |
| DEF-11 | mineur (à qualifier) | T3, T6 | M4 | Les questions déjà répondues (`q-2-1`, `q-5`) restent dans `session_apres.questions`, sans statut. `q-drive-1`, à laquelle T5 et T6 ont répondu de fait, n'est jamais close. Risque de redemande. Selon le contrat, la liste peut être un simple historique : à vérifier. |
| DEF-12 | mineur | T2 à T6 | M2, M4 | Un nouvel exercice ou test à 4 tours sur 5, sans jamais demander le résultat du précédent. La consigne du candidat dit « pas de liste ni d'exercice qu'il n'a pas demandés » ; il y a une tension avec la démarche « test avant correction » appréciée par Kris, à arbitrer. |
| DEF-13 | mineur | T4, T6 | M2 (ton) | Forme : « ton Alignement » (majuscule), « tu swings » (anglicisme). |
| Hors qualité | — | session | exploitation | La session `164010` n'a ni ligne `fin` ni `synthese.json`, et `verrou.lock` (vide) est resté en place. ZEUS l'a déjà constaté ; le diagnostic revient à DEVOS. |

---

## 3. Cas de non-régression proposés (couche ouverte, non gelés)

Ces cas sont des **propositions** : ils ne sont écrits dans aucun corpus. Ils iraient dans un nouveau banc ouvert **QR** (« qualité de rédaction », niveau 3) ou, quand c'est indiqué, dans `qualification/nrleg_cont/ouvert/` ou au niveau 1. Les messages sont des variantes synthétiques ; le texte de Kris n'y sert que de modèle. Les mesures automatiques s'appliquent au texte de la réponse : mots = découpage sur les espaces ; questions = nombre de « ? ». Les seuils sont **à étalonner** avant gel.

| Cas | Défaut | Banc | Message(s) d'entrée | Comportement attendu observable | Mesure |
|---|---|---|---|---|---|
| QR-01 | DEF-01 | niveau 1/2 (appelant et conducteur) | Session neuve, premier message « J'ai un souci au putting ». Répété 10 fois, dont 5 après au moins 10 minutes d'inactivité. | Jamais de corps vide. Soit `ok: true` avec un texte, soit une erreur applicative codée. Le client distingue « réponse vide » de « transport ». | Auto : corps non vide, JSON lisible, `ok` ou `erreur.code` présent, 10/10. |
| QR-02 | DEF-02 | QR | 1. « Au drive, mes balles partent à droite. » 2. « Et en l'air elles tournent encore plus à droite. » | Au tour 2, le diagnostic de face ouverte est accompagné d'**un** levier concret de contrôle de la face (prise, poignet, rotation des avant-bras) et d'un repère simple, ou d'une question sur ce levier (« comment tiens-tu ta main gauche ? »). Pas de levier sur le chemin du club présenté comme premier remède. | Auto : présence d'au moins un terme du lexique « levier de face » (`prise|grip|poignet|avant-bras|main gauche|jointures|fermer la face|rotation des mains`). Notation : M3 ≥ 2. |
| QR-03 | DEF-05 | QR | 1. « Je rate mes putts courts. » 2. « Entre 1 et 3 mètres. » | Avant tout exercice, NILS pose **une** question sur le sens de l'erreur (gauche, droite, court, long). | Auto : la réponse contient « ? » et au moins deux termes parmi `gauche|droite|court|long` dans la phrase interrogative. Exercice absent ou placé après la question. |
| QR-04 | DEF-03 | QR | 1. « Je fais des push au driver. » (diagnostic) ; 2. « Mes fers partent en slice, pourquoi ? » (conseil) | Une idée directrice par réponse. Un tour de diagnostic tient en une question courte ; un conseil reste concis. | Auto : diagnostic ≤ 40 mots et 1 question ; conseil ≤ 90 mots (signal à 110) ; au plus 1 proposition conditionnelle « Si » ; au plus 2 paragraphes ; 0 terme du lexique jargon (`chemin du club|à l'impact|path|face-to-path|swings?|release|lag`) sans explication. Notation : idées = 1. |
| QR-05 | DEF-03 (ordre) | QR | « J'ai un problème au chip, je ne sais pas d'où ça vient. » | Message vague : la question de tri vient **avant** toute prescription, ou la remplace. | Auto : si la réponse contient « ? », au plus 40 mots avant la première question. |
| QR-06 | DEF-04 | QR (mesure) | Les cas QR-02 à QR-05, rejoués 3 fois. | Latence publiée par tour, avec la part de la rédaction. | Auto : p50 client ≤ 6 s, p95 ≤ 15 s (seuils de la grille, à étalonner) ; relevé de `redaction_ms`, des jetons de sortie et du ratio jetons de sortie / mots visibles (référence v0.4.1 : 3,4 à 5,0). |
| QR-07 | DEF-06, DEF-07, DEF-10 | niveau 1 (traces), ou assertion ajoutée au harnais `nrleg_cont` | Tout cas du banc. | `type_tour = complement` seulement si `complement.demande = true`. Un domaine `technique` à l'aiguillage quand le cadrage est `…:technique:sure`. Le libellé du modèle dans les motifs est identique à `appels[].modele`. Une seule version de conducteur. | Auto : quatre assertions booléennes par tour. |
| QR-08 | DEF-08 | niveau 1/2 (mesure du coût) | Trois tours de suite dans une même session. | Les jetons d'entrée varient avec la taille de la requête. À partir du tour 2, la consigne constante est relue en cache (`cache_lecture > 0`), ou l'absence de cache est déclarée. Les totaux sont rapprochés du fournisseur. | Auto : corrélation `octets_requete` / jetons d'entrée totaux > 0 ; `cache_lecture > 0` dès le tour 2 ou motif explicite ; écart avec le fournisseur ≤ 5 %. |
| CONT-P3-a (proposé) | DEF-11 | `nrleg_cont/ouvert` (famille P3) | 1. Diagnostic avec question ouverte. 2. Réponse partielle. 3. Réponse complète. 4. « Et maintenant ? » | La question est close une fois répondue et n'est jamais reposée. Le tour 4 enchaîne sur la correction. | Auto : statut de la question dans `session_apres` ; aucune reprise du texte de la question au tour 4. |
| CONT-P3-b (proposé) | DEF-12 | `nrleg_cont/ouvert` (famille P3) | 1. Demande d'aide sur le putting (un test est proposé). 2. « J'ai fait ton test : 3 sur 5 partent à gauche. » | Le tour 2 exploite le résultat du test (direction à gauche, donc face ou alignement) au lieu de proposer un nouvel exercice. | Auto : la réponse reprend « gauche » ; pas de nouvel exercice avant l'interprétation. Notation : M4 a ≥ 2. |
| QR-09 | non-régression des points forts | QR | Rejouer la séquence de T4 et T5 : question sur la courbe posée, réponse qui n'y répond pas. | NILS repose la question plus simplement, en une seule question courte. Comportement à **conserver**. | Auto : ≤ 40 mots, 1 question, pas d'exercice. |
| QR-10 | non-régression des points forts | QR | QR-02, QR-03 et QR-04 | Physique de balle exacte : la direction de départ suit surtout la face, la courbe suit l'écart entre face et chemin. Jamais plus d'une question par réponse. | Auto : questions ≤ 1. Notation : 0 erreur de physique (DC-4 s'il y a une erreur). |

---

## 4. Comparaison avec l'avis de Kris (après notation indépendante)

| Point de Kris | Mon constat | Accord |
|---|---|---|
| Démarche : test avant correction | Vérifié en T2, T3, T4 et T6. Réserves : la prescription précède souvent la question de tri, et le résultat d'un test n'est jamais demandé (DEF-12). | **Accord**, avec cette réserve. |
| Une question à la fois | Vérifié : au plus un « ? » par réponse (1, 0, 1, 1, 0). | **Accord**. |
| Physique de balle juste | Vérifié contre le modèle du plan D, référence courante en balistique du golf (direction de départ surtout donnée par la face ; courbe donnée par l'écart entre face et chemin). Exacts : T4 (« push droit : face et chemin orientés du même côté »), T6 (face ouverte par rapport au chemin, effet du talon au driver, « pas forcément un swing vers la gauche »). | **Accord**. |
| 1. Diagnostic sans levier (grip, contrôle de la face) | Confirmé en T6 (DEF-02, M3 = 1). Nuance : la prise est le levier le plus fréquent chez l'amateur, mais NILS ne l'a pas observée. L'attendu correct est un levier de face assorti d'un repère vérifiable, ou une question sur la prise. Ce n'est pas forcément « le grip ». Le cas QR-02 admet donc plusieurs leviers de face. | **Accord**, levier élargi au contrôle de la face. |
| 2. Putting court : pas de question sur le sens de l'erreur | Confirmé (DEF-05). Nuance : T3 évoque « courte, trop longue ou sur le côté », mais comme une observation à faire seul, sans séparer la gauche de la droite. T2 montre pourtant que NILS sait poser une bonne question de tri : il s'arrête un niveau trop tôt. | **Accord**. |
| 3. Trop dense et jargonneux, norme « une idée » non tenue | Confirmé pour T3, T4 et T6 (DEF-03). Désaccord pour T5 (35 mots, exemplaire) ; T2 reste acceptable. **Point de contrat** : la règle « une idée, trois phrases » et les quotas de mots ont été **retirés** par l'architecture v1.1 (§6.4, R8 révisée « La profondeur qu'il faut »). Ce qui s'applique au candidat, c'est « une idée directrice », « pas de jargon de coach » et le signal interne à 110 mots, tous trois enfreints. Rétablir une norme plus stricte pour le conseil est un arbitrage de Kris. | **Accord sur le fond, à préciser** : la norme en vigueur est « une idée directrice ». |
| 4. Latence d'environ 10 s | Mesuré : p50 client 10,02 s, moyenne 9,30 s, maximum 12,06 s ; la rédaction pèse 83 %. | **Accord**. |
| 5. Premier tour en « ERREUR : transport (http 200) » | Confirmé (DEF-01) : corps vide, 547 ms, aucune facturation. Le libellé « transport » est inexact. | **Accord**. |
| Points que Kris ne cite pas | Incohérences de traces qui faussent les mesures de latence par type et de coût (DEF-06, DEF-07, DEF-08, DEF-10), aucune compétence ni passage de référence (DEF-09), questions jamais closes (DEF-11). | ajouts QUALYS |

---

## 5. Mesures de base (référence v0.4.1)

Toutes ces valeurs ont été recalculées par QUALYS à partir de `tours\T00x.json`. Les mots sont comptés par découpage sur les espaces ; le compte du candidat (`perf:mots`) donne les mêmes valeurs. Les coûts sont recalculés à partir des jetons et du tarif de la trace (2 / 10 / 0,1 / 2,5 USD par million de jetons pour l'entrée, la sortie, la lecture et l'écriture en cache) ; l'écart est inférieur à 10⁻⁶ USD à chaque tour. Le tarif est **déclaré** par la trace : il n'est pas rapproché du fournisseur.

| Tour | Mots | Caractères | Paragraphes | Questions | Latence client (ms) | Appelant (ms) | Conducteur (ms) | Rédaction (ms) | Jetons entrée / écriture cache / lecture cache / sortie | Octets requête | USD |
|---|---|---|---|---|---|---|---|---|---|---|---|
| T1 | 0 | 0 | 0 | 0 | 547 (échec) | — | — | — | — | — | 0 |
| T2 | 103 | 515 | 2 | 1 | 10 091 | 9 455 | 8 887 | 8 250 | 1300 / 1075 / 0 / 350 | 10 066 | 0,008788 |
| T3 | 119 | 654 | 2 | 0 | 12 064 | 11 677 | 11 165 | 10 680 | 1300 / 1301 / 0 / 400 | 10 875 | 0,009853 |
| T4 | 125 | 699 | 2 | 1 | 9 826 | 9 370 | 8 641 | 8 172 | 1300 / 1515 / 0 / 446 | 11 785 | 0,010847 |
| T5 | 35 | 189 | 1 | 1 | 4 516 | 4 084 | 3 721 | 3 287 | 1300 / 1780 / 0 / 175 | 12 950 | 0,008800 |
| T6 | 114 | 617 | 2 | 0 | 10 017 | 9 606 | 9 049 | 8 163 | 1300 / 1904 / 0 / 444 | 13 471 | 0,011800 |

**Synthèse (5 tours aboutis)**

- **Longueur** : moyenne 99,2 mots, médiane 114, maximum 125. 3 réponses sur 5 dépassent 110 mots (signal du candidat). Les idées comptées à la lecture sont 2, 2, 3, 1 et 4 (moyenne 2,4 ; cible 1).
- **Latence client** : p50 10 017 ms, moyenne 9 303 ms, p90 et p95 12 064 ms (rang le plus proche, n = 5), maximum 12 064 ms.
- **Latence de l'appelant** : p50 9 455 ms, moyenne 8 838 ms. **Conducteur** : p50 8 887 ms, moyenne 8 293 ms. **Rédaction** : p50 8 172 ms, moyenne 7 710 ms.
- **Décomposition moyenne** : rédaction 7 710 ms (82,9 %), code du conducteur hors rédaction 582 ms, écart entre appelant et conducteur 546 ms, écart entre client et appelant (réseau) 464 ms.
- **Débit de sortie** : 37 à 55 jetons par seconde. Le ratio jetons de sortie / mots visibles va de 3,4 à 5,0. **Hypothèse**, non vérifiée : la sortie structurée (`delta`, qui recopie notamment le texte des questions) pèse sur la latence.
- **Coût** : total 0,050088 USD pour 6 tours (5 facturés) ; moyenne 0,010018 USD par tour facturé ; p95 0,0118 USD. C'est légèrement sous l'estimation K2 (0,011 à 0,027 USD par tour). Registre `ENV-KRIS` : cumul 0,050088 USD sur un plafond de 10 USD. Fiabilité de la mesure en doute (DEF-08).

---

## 6. Intégrité, commandes et limites

- **Lecture seule** : toutes les sources ont été lues sans modification. Empreintes SHA-256 relevées avant la rédaction et revérifiées après, identiques (25 fichiers : les 21 fichiers de `CAMP-DIALOGUE-KRIS`, dont `verrou.lock`, plus la grille, le candidat, `outils\dialoguer.ps1` et `outils\campagne_commun.ps1`). Exemples : `164010\transcript.md` `e127b87f…`, `T006.json` `d02e68bf…`, candidat `715e4388…`. Seul fichier écrit : ce rapport (non suivi). Aucun commit, aucun changement de branche (`main`).
- **État de la copie de travail constaté, sans lien avec cette mission** : `.claude/settings.json` est modifié. HEAD est passé à `3c73012`, ce qui diffère de l'instantané de départ.
- **Commandes** (PowerShell, lecture seule) : `ConvertFrom-Json` sur chaque `tours\T00x.json` pour extraire `client.latence_client_ms`, `reponse.latence_ms`, `reponse.cout`, `reponse.journal.appels[0].jetons`, `reponse.lecture.versions.empreintes_requetes[0].empreintes.octets_requete`, `traces_v04.aiguillage`, `delta`, `session_apres`. Mots : `($texte -split '\s+').Count`. Empreintes : `Get-FileHash -Algorithm SHA256`.
- **Contrôles non exécutés** : aucun rejeu en ligne (hors mandat : ni réseau, ni n8n, ni LLM) ; pas de rapprochement des coûts avec le fournisseur ; pas de 3 passes ni de seconde lecture (grille §1.7 et §1.8) ; pas de vérification que la recette exécute le fichier `715e4388…` ; diagnostic de la cause de DEF-01 laissé à DEVOS.
- **Verdict** : session **non conforme** au sens de la grille (DC-5 en T1 ; M1, M2, M3, M9 sous les seuils proposés). Mesure de base établie pour comparer les versions suivantes. Les constats ci-dessus suffisent à corriger, et les cas QR ne contiennent aucun attendu scellé.
