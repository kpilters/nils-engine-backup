# Contrat : contrôle de recopie des contenus non restituables

V2-RECOPIE, v1, 03/12/2026, ATHÉNA (GO 3, D-187, D-188). **Statut : proposé. Aucun code écrit, aucune exécution, aucun contrat gelé modifié** (un écart à ratifier, §1.3). Sources : `SEC-V2-TOUR_avis.md` §2, `V2-TOURS_rapport.md`, `TRACES_EOS_contrat.md`, `MESURE_GEL.md`, `EOS-P0_lecture.md`, candidat v0.4.2-r et `V04_2R\src` sur `main` (lecture). Aucun texte de fiche lu en exécution ni reproduit. [V] vérifié ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 0. En bref

- Un module pur, appelé en fin de chaîne par « v0.4 Validation et restitution ». Seuil : **8 mots consécutifs**. À la détection : **repli**, sans second appel.
- Base : **v0.4.2-r étape 1 (`main`)**, dans un candidat neuf. Le même module est repris tel quel par L0, E0-D2 et la version A.
- Constat [V] : aucun source sous `engine` ne mentionne `restitution_autorisee`. Le conducteur transmet les passages au modèle sans connaître ce droit.

## 1. Place

### 1.1 Point de contrôle

| Élément | Contrat |
|---|---|
| Module neuf | `recopie_v04.js` : pur, sans dépendance, sans horloge ni réseau. Entrées : résultats d'« Appels (initial) » et « Appels (complément) », réponse, `delta`, messages du joueur. Sortie : décision, sorties corrigées, trace |
| Appel | dans `n_validation.js`, **avant** le retour anticipé `if (!D.v2)` et avant toute autre trace ; le reste du nœud travaille sur les sorties corrigées |
| Drapeau | **aucun**. Le contrôle ne se désactive pas, ni par l'appelant, ni par un profil, ni sans extension `v04` |
| Nœuds gelés | aucun modifié. Aucun nouveau nœud, appel, compétence ni code de compétence |
| Existant réutilisé | normalisation de « Valider » ; lecture des résultats comme `provenance_v04.js` ; phrase de repli de « Contrôle du conducteur » ; patron `controlerCarnetServi` (retrait, codes sans contenu) |

Pourquoi ce nœud [V candidat] : il suit « Sortie » et « Mémoire (delta et mesures) », voit la réponse et le `delta` définitifs, après reprise ou repli, et n'a pas de `onError` de poursuite. Seul « C5 ombre » le suit, sans toucher à la réponse. DEVOS prouve par un test de graphe qu'aucune sortie portant un texte de modèle ne le contourne.

**Piège à fermer** : `n_validation.js` l. 34 retombe sur `outil.reponse` (texte brut du modèle) si la réponse servie est vide. Ce texte brut ne doit jamais redevenir une sortie.

### 1.2 Base : chemin le plus court

| Base | Avantage | Limite | Avis |
|---|---|---|---|
| v0.4.2-r étape 1 (`0da0d185…`) | chaîne EOS prouvée de bout en bout (tour A) ; base fusionnée | ne porte aucune amélioration de l'étape 2 | **recommandée** |
| L0, `eng/v042r-e2` (`4ec00b87…`) | acquis de l'étape 2 | non qualifié [D] ; ajoute sa qualification au délai | portage ensuite |
| E0-D2 (`eng/v2-releve`) | candidat de la mesure | à venir | portage avant sa qualification |

Pas de développement jetable : module et tests sont repris à l'identique ; seul l'appel dans `n_validation.js` se reporte à la fusion. Le candidat est écrit dans un fichier neuf, sur une branche neuve ; ni `0da0d185…` ni `YyaAmB39959DcXtH` ne sont remplacés.

**Mise en recette** : un nouvel identifiant de workflow ne serait pas admis par « Appels » (liste : `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ` [D]). Voie recommandée : charger le candidat qualifié dans l'**emplacement stable `7DOJzipKe6FNqAPJ`**, qui servira aussi les candidats suivants sans réécrire « Appels ». Conditions : décision de ZEUS, avis SECURITY, relecture (`SEC-V2-PUB_avis.md` l. 41 et §6 : publication bloquée), et K-1 (§9). Existence d'un outil validé pour charger des nœuds dans l'emplacement : **[NV]**, à établir en première étape par DEVOS et HÉPHAÏSTOS ; s'il manque, c'est un lot à qualifier, pas un contournement.

### 1.3 Écarts à signaler à ZEUS

1. **I-1 / V-0** (`CONTRAT_V042R_v1.md`) : le contrôle agit sans drapeau, même sans extension `v04`. Garantie conservée : **sans contenu non restituable reçu, sortie identique à l'octet**. Avec un tel contenu, une trace s'ajoute, et la sortie change en cas de détection. Une ligne d'avenant AV-1 est proposée (avec TR-1). **Ouvert**, ZEUS.
2. **D-148** (pas de succession de versions correctives) : ce candidat est un lot de sécurité, sans changement de consigne ni de comportement hors détection. À consigner comme tel.
3. La consigne gelée demande de garder valeurs, étapes et réussite des prescriptions `fond_garde`. Sur une source non restituable, le contrôle prime ; le conflit produira des replis (§6).

## 2. Règle exacte

### 2.1 Contenu comparé

- Tous les résultats **reçus** au tour (initial et complément), passages **déclarés utilisés ou non**, avant toute troncature.
- Est **restituable** seulement un résultat dont `cc2.sources` est non vide et dont **toutes** les sources portent `restitution_autorisee === true`. Pour une capacité `eos.*`, tout le reste (champ absent, nul, chaîne, mélange) est non restituable. Pour une autre capacité, le résultat est non restituable dès qu'une source porte la valeur `false`.
- D'un résultat non restituable, on compare **toutes les chaînes** de `cc2.resultat`, `cc2.explications` et `cc2.prescriptions`, quelle que soit la clé (passages, fiches, consignes, questions, réponses proposées, formes futures).
- Les passages consécutifs de même `id` sont aussi comparés **raccordés** : une fiche est découpée en morceaux d'environ 1 080 caractères [D `EOS-P0_lecture.md`]. DEVOS établit la forme du préfixe de suite sur le code du dépôt et le retire au raccord ; introuvable : arrêt (§8).
- Association passage par passage à sa source : non requise en v1.

### 2.2 Normalisation et mot

NFKD ; retrait des diacritiques, des césures conditionnelles et des caractères de largeur nulle ; minuscules ; `œ` en `oe`, `æ` en `ae` ; **tout ce qui n'est pas `a-z0-9` sépare, apostrophes et traits d'union compris** ; un mot est un élément non vide. Même règle des deux côtés.

### 2.3 Seuil

**Détection : 8 mots consécutifs d'une sortie, présents à la suite dans un même contenu comparé.** La proposition de SECURITY est confirmée.

- Le cas observé (10 mots [D HÉPHAÏSTOS]) est pris avec une marge de 2.
- Avec les apostrophes comptées, 8 éléments font environ 6 à 8 mots écrits. Une locution golfique courante en compte souvent 3 à 7 (« la face du club à l'impact » : 7). À 6 ou 7, le vocabulaire admis par Kris (D-134) déclencherait ; à 10, on ne prend que le cas déjà vu.
- **Aucune liste d'exceptions golfiques** : le seuil suffit à protéger les termes ; une liste serait une brèche.
- Taux de faux positifs : **non mesuré** [H]. La trace publie la plus longue suite et le nombre de suites de 6 ou 7, sans bloquer. Tout changement de seuil : ZEUS, sur ces comptes, avec QUALYS et SECURITY.
- **Seule exemption** : la fenêtre de 8 mots figure en entier dans un message **du joueur** (tour courant ou historique). Une réponse antérieure de NILS n'exempte rien.

### 2.4 Sorties contrôlées

| Sortie | Contrôle | À la détection |
|---|---|---|
| `reponse_fanzone.reponse` (et `texte`, `message`, `blocs` s'ils existent) | oui, ainsi que `reponse` brute du même appel (les conversions d'unités peuvent couper une suite) | repli |
| `reponse_fanzone.choix` (libellés et questions), `sujet_compris` | oui, chaque chaîne | repli |
| `delta` (`texte`, `valeur`, `libelle`, `reponses`, `nom`, toute chaîne), y compris les entrées recopiées d'EOS par « Sortie » | oui, chaque chaîne | entrée retirée ; pour `eos_diagnostic` ou un exercice servi, le champ fautif prend un libellé fixe du code, identifiants gardés |
| autres chaînes de `reponse_fanzone` | oui | repli |

`delta` est contrôlé parce qu'il est conservé en session et réinjecté au tour suivant, sans le droit d'origine. Les exécutions n8n, les traces et le journal ne sont pas « servis » : leur sort reste celui de D-173 et de SEC-V2-PUB. Résidu à connaître : une trace portant du texte de modèle (justification d'un complément, futur relevé) peut contenir une suite ; si une telle trace devient visible, elle entre dans ce contrôle.

## 3. Conduite à la détection

| Option | Latence ajoutée | Coût | Constat |
|---|---|---|---|
| Reformulation par second appel | +4,2 à 6,5 s [D `MESURE_QUALYS`] | environ 0,007 à 0,012 USD [H] | boucle neuve (la reprise existante est décidée par un nœud gelé et sert déjà 11 à 21 % des tours) ; aucune garantie ; exige un repli derrière |
| Retrait des phrases fautives | nulle | nul | texte mutilé, découpage à prouver |
| **Repli** | **nulle** | **nul** | sûr, déterministe ; le tour est perdu pour le joueur |

**Choix v1 : repli.** Un texte détecté n'est jamais servi, même en partie.

- `reponse` : « Je n'ai pas réussi à finir ma réponse là-dessus proprement. Redis-moi en une phrase ce que tu attends en priorité, et je repars de là. » (phrase existante du code).
- `type` et `journal.ui_type` : `sans_reponse` ; `statut` : `echec`, comme le repli existant ; `choix`, `passages_utilises`, `chiffres_utilises` : vides ; `sujet_compris` : nul.
- `delta` : ne restent que les opérations du code et les déclarations du joueur, elles-mêmes contrôlées. `question`, `conseil` et exercice « servi » sont retirés : le joueur ne les a pas reçus. DEVOS vérifie que l'appelant garde ce `delta` sur `echec` [NV].
- Détection dans le seul `delta` : la réponse est servie, seules les entrées fautives sont traitées.
- **Échec fermé** : exception du module, ou passages transmis au modèle (`passages_meta`) que le contrôle ne retrouve pas dans ses contenus : repli, action `repli_technique`.

**Réexamen** : plus de 2 replis sur les 10 premiers tours avec contenu non restituable, ou plus de 10 % ensuite [H] : ZEUS mandate l'étude de la reformulation. Aucune ligne de consigne n'est ajoutée dans ce lot (elle changerait la base de mesure et n'est pas une protection).

## 4. Trace sans texte

```
traces.recopie = { version: 'nils.recopie@1', seuil: 8,
  resultats_non_restituables, contenus_compares,
  suite_max, suites_6_7, suites_au_seuil,
  sorties: [ 'reponse' | 'choix' | 'delta' | 'autre' ],
  codes: [ identifiants de contenu en cause ], entrees_delta_traitees,
  action: 'aucune' | 'repli' | 'delta_traite' | 'repli_technique',
  motif: null | 'exception' | 'contenu_introuvable' }
```

- Présente seulement si un contenu non restituable est reçu, ou en repli technique. Hors de `traces.v04`, car indépendante des drapeaux.
- Ni texte, ni extrait, ni position, ni empreinte d'une suite, ni message d'exception. Un `id` n'est gardé que s'il a la forme d'un code court sans espace.
- Journal : `recopie:repli`, `recopie:delta_traite`, `recopie:repli_technique`.
- **Compatibilité `TRACES_EOS_contrat.md`** : aucune clé existante changée. Le contrôle passe avant `eos_appels` ; après repli, `passages_utilises` est vide, donc `exploitation: non_etablie` (cohérent avec TE-08). `provenance` reste la déclaration du modèle ; `chiffres` reste la dernière clé de `traces.v04`.

## 5. Futurs contenus du graphe

- Défaut fermé : tout contenu `eos.*` sans droit explicite est non restituable. Aucune liste de codes ou de capacités à tenir.
- Avant de servir une nouvelle classe de contenu (cause, question, levier, exercice, passage) : le producteur émet `cc2.sources` avec `restitution_autorisee` ; QUALYS ajoute une fixture fictive de sa forme ; un texte placé sous une clé non parcourue (hors des trois conteneurs du §2.1) impose une mise à jour du contrôle avant service.
- Une nouvelle capacité de connaissance hors `eos.*` doit déclarer ses sources avec ce droit ; sinon, signalement à SECURITY avant branchement.
- Passer un contenu à `true` est une décision de droits sur la source, pas un réglage technique (K-2).

## 6. Mesure figée (`MESURE_GEL.md`) et attente

- **Aucun fichier figé modifié** : règle, seuils, scènes et empreintes restent. La base du §8 reste valable : sans contenu EOS reçu, sortie identique à l'octet.
- E0-D2 reçoit le module **avant** sa qualification et son import, identique dans les bras T et R. Sans lui, la mesure avec fiches publiées reste bloquée (veto SECURITY).
- Un tour en repli est noté **tel que servi**, avec la règle figée ; il n'est pas exclu (RG-11 ne le prévoit pas). QUALYS publie en plus le nombre de replis par bras et, à titre d'information, les scores sans ces tours. Si les replis pèsent sur la décision, c'est « à signaler », pas à corriger : toute exclusion serait un avenant arbitré avant lecture.
- Attente : aucun appel ajouté ; calcul visé sous 50 ms pour 30 000 caractères de contenus [H]. R-9 inchangé hors ce coût.
- Délai : E0-D2 peut continuer à être développé ; seul son import avec contenus non restituables attend ce lot.

## 7. Épreuves et acceptation (hors ligne, textes entièrement inventés, sans fiche réelle)

| N° | Cas fictif | Attendu |
|---|---|---|
| RC-01 | 10 mots d'un passage **non déclaré** | repli |
| RC-02 | exactement 8 mots ; exactement 7 | repli ; servi, `suites_6_7` compté |
| RC-03 | casse, accents, ponctuation, apostrophes, traits d'union, sauts de ligne, largeur nulle modifiés | repli |
| RC-04 | suite à cheval sur deux morceaux d'une même fiche | repli |
| RC-05 | suite d'un passage du complément ; après reprise | repli |
| RC-06 | toutes sources `true` ; mélange ; champ absent ; `"false"` ; sources vides | servi ; repli pour les quatre autres |
| RC-07 | suite de 8 dite par le joueur ; joueur dit la moitié et la réponse poursuit ; suite d'une ancienne réponse de NILS | servi ; repli ; repli |
| RC-08 | suite dans un choix ; dans `delta` seul ; dans une question ou un nom d'exercice EOS recopié par « Sortie » | repli ; entrée retirée ; champ au libellé fixe |
| RC-09 | suite dans une prescription et dans une clé inconnue de `cc2.resultat` | repli |
| RC-10 | sans extension `v04` ; drapeaux en erreur ; chaque profil | contrôle actif |
| RC-11 | exception forcée ; contenus introuvables ; refus d'« Appels » sans résultat | repli technique ; idem ; servi sans trace |
| RC-12 | sentinelle dans le contenu et dans l'exception | absente de la trace, du journal et de toutes les sorties servies |
| RC-13 | réponse brute porteuse, réponse servie vide | jamais de retour au texte brut |
| RC-14 | aucun contenu EOS ; calendrier ; DATA | sortie identique à l'octet |
| RC-15 | vocabulaire golfique courant et suites de 7 mots ou moins | servi |
| RC-16 | 30 000 caractères de contenus | durée publiée ; résultat identique sur deux exécutions |

**Acceptation** : RC-01 à RC-16 verts ; non-régression V-0 et suites existantes vertes, TP-01 à TP-14 selon la base, aucun attendu modifié sans signalement ; empreintes des nœuds gelés inchangées ; test de graphe du §1.1 ; mutations QUALYS qui doivent chacune faire échouer un cas (seuil à 9 ; passages déclarés seuls ; échec ouvert ; `delta` non contrôlé ; champ de droit absent traité comme restituable ; contrôle placé après `!D.v2`).

**Résidu non couvert** : paraphrase proche, suites de 7 mots ou moins même nombreuses, contenus de moins de 8 mots (titres, formules), traduction, mots intercalés, unités converties dans une réponse déjà brute différente, texte réparti entre deux champs.

## 8. Conditions d'arrêt

- Développement : nœud gelé à modifier ; forme de `cc2.sources` ou du préfixe de suite non établie sur le dépôt ; appelant incompatible avec le repli ; besoin d'un texte réel de fiche. Arrêt et retour à ZEUS.
- Recette : tour avant la levée ; fiches dans un état différent de `b0a29afb…1acb` ; suite de 8 mots servie malgré le contrôle (mesure indépendante de QUALYS) ; `repli_technique` ; premier refus ou erreur. Fermeture, puis rapport. Aucun GO n'est rejoué.
- Un repli correct n'est pas un incident : il est compté et compte dans les tours autorisés.

## 9. Missions, effort, arbitrages

| Ordre | Qui | Livrable | Effort [H] |
|---|---|---|---|
| 1 | DEVOS | module, appel, fixtures RC, candidat neuf sur branche neuve, état de l'outil de chargement | 1 j |
| 1 bis | DEVOS, QUALYS, SECURITY | seulement si l'outil de chargement manque | 0,75 j |
| 2 | QUALYS | qualification hors ligne, mutations, mesure de recopie écrite indépendamment ; lecture du fichier du tour A si ZEUS la mandate (rejeu local, comptes seuls), puis suppression par HÉPHAÏSTOS | 0,5 j |
| 3 | SECURITY | vue du candidat qualifié, levée, avis sur l'emplacement | 0,25 j |
| 4 | HÉPHAÏSTOS, QUALYS | chargement, relecture, au plus les deux tours restants de D-173, sous nouveau GO, un à la fois | 0,25 j |
| 5 | DEVOS | portage dans E0-D2, puis L0 et version A | 0,25 j |

Environ 2,25 jours-agent jusqu'aux tours (3 avec 1 bis), hors attentes.

**Décisions de ZEUS** : base (§1.2), seuil 8 avec QUALYS et SECURITY, ligne AV-1 (§1.3), mandat de lecture du fichier du tour A.

**Arbitrages de Kris** :

| N° | Question | Recommandation | Statut |
|---|---|---|---|
| K-1 | Autoriser en recette le chargement du candidat qualifié dans `7DOJzipKe6FNqAPJ` et sa publication le temps des fenêtres, pour les tours synthétiques restants de D-173 puis les essais EOS | oui, sous les conditions de SECURITY ; aucune autorisation en place ne couvre cette publication [D `SEC-V2-PUB` §6] | **ouvert** |
| K-2 | Plus tard seulement, si les replis sur des exercices ou questions du graphe l'imposent : lesquels de ces contenus ont le droit d'être restitués mot pour mot | ne rien ouvrir avant mesure | **ouvert, non demandé aujourd'hui** |
