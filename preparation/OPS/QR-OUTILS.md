# QR-OUTILS : outils du comparatif v0.4.1 → v0.4.2 → v0.4.2-r et procédure de jeu

- **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3, mandats D-114 à D-116. **Date** : 02/12/2026. Branche `main`, HEAD `b45998a`. Rien n'est commité.
- **Objet** : préparer le comparatif pour que les campagnes partent dès l'acceptation de C-24.3 par Kris et l'import. Trois volets : combler les trois manques de QUAL-ACCES-C4 §4.3, préparer la lecture humaine et la restitution, écrire la procédure de jeu.
- **Coût** : nul. Aucune campagne, aucun appel au modèle, aucune opération n8n ni PostgreSQL. Seules ont tourné des simulations `-SimulationSeule` et des tests hors ligne.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé. Le contexte de la session contient des notices de serveurs MCP, comme l'a relevé O-E4-1. Je n'en ai utilisé aucun.
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré (source) ; [NV] non vérifié.

## 0. Statut

**Prêt, sous dépendances.** Les outils, la ligne figée, la grille, le gabarit et la procédure sont livrés. 22 tests nouveaux et 50 tests existants passent. Les cinq simulations sont conformes.

Les campagnes attendent cinq conditions extérieures à QUALYS (§5) :

- la réponse de Kris sur C-24.3 ;
- l'étape 12 bis, puis l'étape 12 ter ;
- le commit des livrables par ZEUS ;
- un cumul déclaré pour le premier lancement.

## 1. Livrables

| Fichier | Rôle | SHA-256 |
|---|---|---|
| `qualification/banc_qr/noter_qr_v3.mjs` | `noter_qr@3` : identification de la série (manque 1) | `ce3f5961…` |
| `qualification/banc_qr/comparer_qr.mjs` | `comparer_qr@1` : comparateur à trois séries par profil (manque 2) | `0a4520d5…` |
| `qualification/banc_qr/figer_empreintes_qr.mjs` | gel et vérification des empreintes (manque 3) | `828decb0…` |
| `qualification/banc_qr/references/empreintes_comparatif_v1.json` | **ligne figée avant la première passe** : 26 fichiers | `fda99cc719127f840fe588b07fd9230eba764fb3a1d99aab3286fcc286a17e50` |
| `qualification/banc_qr/controle_cumul_qr.mjs` | contrôle du cumul avant lancement, arrêt à 12 USD | `4be25eb2…` |
| `qualification/banc_qr/preparer_lecture_aveugle.mjs` | cahier de lecture à l'aveugle, écrit hors dépôt | `c394e20b…` |
| `qualification/banc_qr/tests/test_outils_comparatif.mjs` | 22 tests hors ligne, sur données synthétiques | `3a85a09e…` |
| `qualification/evaluation/GRILLE_COMPARATIF_v1.md` | grille de lecture humaine et méthode à l'aveugle (figée dans la ligne) | `9328d4ba…` |
| `qualification/evaluation/GABARIT_RESTITUTION_KRIS_v1.md` | gabarit de restitution à Kris, une à deux pages | (non figé : il sera rempli) |
| `qualification/banc_qr/LISEZMOI.md` | section « Outils du comparatif » ajoutée en fin de fichier ; rien d'existant n'est modifié | modifié |
| `preparation/OPS/QR-OUTILS.md` | ce document | — |

`noter_qr.mjs` (@2, `4bf49121…`) et ses 34 tests ne sont **pas modifiés**. `noter_qr@3` est un module additif qui l'appelle tel quel.

## 2. Les trois manques comblés

### 2.1 Sorties de notation portant `go_ref`, profil et version des traces (`noter_qr@3`)

- La sortie `@2` est reprise à l'identique. Un test le vérifie par égalité profonde, hors clés ajoutées.
- Clés ajoutées :
  - `version_base` ;
  - dans `rapprochement_synthese` : `go_ref` (synthèse, plan, tours), campagne, `versions_traces_v04`, `serie_homogene`, `serie_complete` ;
  - `identification_serie` : profil de chaque passe, versions de candidat et de drapeaux par profil, `lecture.versions.conducteur` (à titre informatif, DEF-10), complétude, homogénéité et motifs ;
  - `empreintes_entrees` : SHA-256 des modules et des fichiers de cas et d'intentions réellement lus.
- **Homogène** signifie : un seul `go_ref`, identique dans les tours, `synthese.json` et `plan.json` ; une seule campagne ; une seule version dans `traces_v04.version` (le champ que contrôle `campagne.ps1`) ; un profil par passe. Avec `--attendu-version` et `--attendu-go-ref`, la série doit aussi correspondre aux valeurs attendues.
- **Code de sortie** : 0 si la série est homogène ; 3 si elle ne l'est pas (la sortie est produite quand même, avec ses motifs) ; 2 si l'entrée est invalide. `--avec-extraits` est refusé : la sortie reste sans texte.
- **Contrôle sur données réelles** [V] : sur le dialogue v0.4.1 de référence (`CAMP-DIALOGUE-KRIS\20261130-164010`) :
  - série homogène, `go_ref` `GO_CAMP_DLG01`, version `nils.conducteur@0.4.1-cand`, drapeaux `@3` `controle_contexte,selection_v04` ;
  - Q-1 = 0,2 et Q-2 = 114, identiques à la référence ;
  - incomplète (`synthese_absente`), ce qui est attendu pour un dialogue.

### 2.2 Comparateur à trois séries par profil (`comparer_qr@1`)

- **Colonnes principales** : `v0.4.1:demo_selection`, `v0.4.2:demo_selection`, `v0.4.2-r:redaction`.
- **Colonnes témoins**, publiées à côté : `eteint` de v0.4.1 et de v0.4.2, `demo_selection` de v0.4.2-r.
- **Paires complémentaires** :
  - effet du profil `redaction` à candidat égal ;
  - effet du candidat à profil égal.
- **32 mesures**, toutes calculées sur le texte servi ou les traces :
  - Q-1 à Q-7, Q-13 et Q-16 ;
  - longueurs ;
  - latences p50 et p95 ;
  - coûts par tour et par conversation ;
  - QR-07 et QR-08 ;
  - corps vides et DC-5 ;
  - contrôles des cas.
- Les contrôles des cas sont jugés **à la majorité des passes** (deux sur trois). Une passe unique est signalée « (1 passe) ».
- Une mesure **indisponible pour une version vaut « n.d. »** : elle n'est jamais comptée comme un échec ni comme une dégradation. C'est le cas de Q-13 et de Q-16 sur v0.4.1 et v0.4.2.
- Pour chaque écart : sa valeur, sa tendance selon le sens de la mesure, et l'indication « au-delà de la dispersion » quand les plages par passe des deux colonnes sont disjointes (Q-1, Q-4, mots, latence).
- **Refus (code 2)** dans les cas suivants :
  - une entrée n'est pas `@3` ;
  - une série n'est pas homogène ;
  - un `go_ref` est partagé entre séries ;
  - la version des traces ne correspond pas au libellé ;
  - cas, intentions, plages ou empreintes d'entrée diffèrent entre séries ;
  - une empreinte diffère de la ligne figée, ou celle-ci est absente ;
  - une colonne principale manque ;
  - des extraits de texte sont présents.
- **Sorties** : JSON et Markdown, **sans aucun texte de réponse** (vérifié par test). Elles peuvent donc entrer dans le dépôt.

### 2.3 Empreintes figées avant la première passe

- La ligne `empreintes_comparatif_v1.json` [V] a été figée le 02/12/2026 à 19:01 UTC. Au moment du gel, `C:\NILS\campagnes` ne contenait aucune sortie `CAMP-QR-*` : seulement `CAMP-DIALOGUE-KRIS`, `CAMP-INT-01`, `n8n_travail` et `_enveloppes`. Le script refuse de geler dans le cas contraire, et refuse aussi de réécrire une ligne existante.
- 26 fichiers, 0 absent :
  - **outils** (9) : notation @2 et @3, comparateur, cumul, gel, cahier aveugle, trois suites de tests ;
  - **références** (4) : cas publics `c937dd88…`, intentions `15ec6901…`, base v0.4.1 `16478baf…`, grille `9328d4ba…` ;
  - **campagnes** (3) : `CAMP-QR-01-V041` `7ca321cc…`, `CAMP-QR-01` `cd24819a…`, `CAMP-QR-02` `ddbe97f2…` ;
  - **réserve** (4) : empreintes seules, égales à celles du LISEZMOI ;
  - **candidats** (3) : `715e4388…`, `d726e5fc…`, `0da0d185…` ;
  - **chaîne** (3) : appelant `132ea866…`, `campagne.ps1` `65395530…`, `campagne_commun.ps1` `69261bd1…`.
- **Usage** :
  - `--verifier` avant chaque lancement et avant chaque notation ;
  - le comparateur et le contrôle du cumul s'y rapportent aussi (`--gel`) ;
  - tout écart arrête la procédure. Une correction d'outil avant la première passe donne une ligne `v2` (nouveau fichier), jamais une réécriture.

## 3. Lecture humaine et restitution

- **Grille** (`GRILLE_COMPARATIF_v1.md`) :
  - neuf critères notés de 0 à 3 ou SO :
    - conversation : naturel, concision selon l'intention, question avant prescription, continuité, compréhension ;
    - golf : justesse, pertinence, appui EOS, honnêteté sur ce qui n'est pas su ;
  - défauts critiques DC-1, DC-4 et DC-5 ;
  - classement des versions dans chaque cas ; correspondance avec les mesures automatiques ;
  - interprétation proposée : un écart de 0,5 point et 60 % de préférence, à étalonner.
- **Méthode à l'aveugle** :
  - une passe par version, la première du profil principal (règle fixée avant toute réponse) ;
  - cahier sans métadonnées, lettres tirées au sort par cas avec une graine consignée ; clé séparée, dont l'empreinte est publiée avant la lecture ;
  - QUALYS ne lit que le code de sortie de la notation avant d'avoir remis sa feuille ;
  - G3 (appui EOS) est noté hors aveugle, à partir des traces ; SO si la trace manque ;
  - un second lecteur désigné par ZEUS lit 20 % des cas ; l'accord est publié.
  - **Limites dites** : l'aveugle n'est que partiel, car le style, la longueur surtout, peut trahir la version ; la colonne `version_devinee` mesure cette fuite. La séparation est fonctionnelle : même machine, même compte. Les cas publics sont connus de DEVOS.
- **Gabarit** (`GABARIT_RESTITUTION_KRIS_v1.md`) :
  - une à deux pages en langage de golfeur : résultats en 12 lignes « ce que vit le golfeur », améliorations, reculs, effet sur l'expérience, limites, décisions proposées ;
  - trois échanges côte à côte, désignés **avant** toute lecture et pris dans les cas publics seulement : `QR-03-A` T1, `QR-02-A` T1-T2, `CONT-P3-b` T2 ;
  - extraits de 60 mots au plus ; « non mesurable sur cette version » plutôt que 0.

## 4. Procédure de jeu (courte)

### 4.1 Ordre et références GO

Je propose de **commencer par v0.4.2** et non par v0.4.1, contrairement à QUAL-ACCES-C4 §5. Raisons :

- 12 bis laisse l'appelant APP-3 sur v0.4.2 : la première campagne se joue donc sans changer `conducteur_id`, et elle valide la chaîne installée ;
- l'ordre complet ne demande ensuite que trois changements de conducteur ;
- D-115 et Q-4 restent respectés : le public des trois versions passe d'abord, la réserve ensuite.

L'ordre v0.4.1 → v0.4.2 → v0.4.2-r reste possible au même coût, avec un changement de conducteur de plus.

| Ordre | Fichier | Version (`conducteur_id` réglé par HÉPHAÏSTOS) | `-GoRef` du lancement | `-GoRef` de simulation | Tours | Estimation USD |
|---|---|---|---|---|---|---|
| 1 | `preparation\K2\campagnes\CAMP-QR-01.json` | v0.4.2 | `GO_CAMP_QR01V042_A` | `GO_CAMP_SIM_QR01V042` | 128 | 1,408 à 3,456 |
| 2 | `preparation\K2\campagnes\CAMP-QR-01-V041.json` | v0.4.1 recréé | `GO_CAMP_QR01V041_A` | `GO_CAMP_SIM_QR01V041` | 128 | 1,408 à 3,456 |
| 3 | `preparation\K2\campagnes\CAMP-QR-02.json` | v0.4.2-r (12 ter) | `GO_CAMP_QR02V042R_A` | `GO_CAMP_SIM_QR02V042R` | 128 | 1,408 à 3,456 |
| 4 | `qualification\banc_qr\reserve\CAMP-QR-02R.json` | v0.4.2-r | `GO_CAMP_QR02RV042R_A` | `GO_CAMP_SIM_QR02RV042R` | 63 | 0,693 à 1,701 |
| 5 | `qualification\banc_qr\reserve\CAMP-QR-01R.json` | v0.4.2 | `GO_CAMP_QR01RV042_A` | `GO_CAMP_SIM_QR01RV042` | 63 | 0,693 à 1,701 |

- Les lots 1 et 2 portent le même nom de campagne, `CAMP-QR-01`, et écrivent sous le même dossier. **Seuls la référence GO et la version des traces les distinguent.** `noter_qr@3 --attendu-go-ref --attendu-version` le vérifie.
- **Une référence GO ne sert qu'une fois.** Une relance après un arrêt prend le suffixe suivant (`_B`, `_C`) avec l'accord de ZEUS. La référence de la fenêtre est celle du lancement : une campagne par fenêtre (N-6).
- Les lots 4 et 5 ne sont pas jouables en l'état : `CAMP-QR-02R` et `CAMP-QR-01R` ne figurent pas dans `campagne_enveloppe` (garde : `campagne_sans_enveloppe`). Leur ajout relève de DEVOS, sur décision de ZEUS. La réserve sur v0.4.1 n'est pas préparée (§6).

### 4.2 Cycle d'une campagne

Variables : `$n = 'C:\NILS\outils-externes\node-v22.22.3\node.exe'`, `$gel = 'qualification\banc_qr\references\empreintes_comparatif_v1.json'`, répertoire `C:\NILS\nils-engine`.

| Pas | Qui | Commande ou geste | Attendu, sinon arrêt |
|---|---|---|---|
| 1 | QUALYS | `& $n qualification\banc_qr\figer_empreintes_qr.mjs --verifier $gel` | `IDENTIQUE : 26 fichiers`, code 0 |
| 2 | QUALYS | `git rev-parse HEAD main` ; `git status --porcelain -- engine/conducteur preparation/K2/campagnes outils qualification/banc_qr qualification/evaluation` | même commit ; rien de modifié (Q-1 : candidat et campagne sur `main`) |
| 3 | QUALYS | `powershell -NoProfile -ExecutionPolicy Bypass -File outils\campagne.ps1 -Campagne <fichier> -GoRef <GO de simulation> -SimulationSeule` | code 0 ; tours et estimation du §4.1 ; passes et profils attendus |
| 4 | QUALYS | `& $n qualification\banc_qr\controle_cumul_qr.mjs --campagne <fichier> --gel $gel` ; au **premier** lancement seulement : `--cumul-declare <x> --source-cumul "<ZEUS, date, origine>"` | `LANCEMENT_POSSIBLE`, code 0 |
| 5 | HÉPHAÏSTOS | fenêtre selon `PROCEDURE_AGENTS.md` (« Ouvrir une fenêtre ») : `conducteur_id` sur la version visée, `campagnes_ouvertes: ['<campagne>']`, `ouvert_jusqu_au` à quelques heures ; cycle N-5 (`depublier`, `modifier`, relecture du pas 4.9, `publier`) ; compte rendu à ZEUS, puis à QUALYS : version réglée, échéance | refus du script : arrêt (N-7) |
| 6 | QUALYS | `powershell -NoProfile -ExecutionPolicy Bypass -File outils\campagne.ps1 -Campagne <fichier> -GoRef <GO du lancement>` | code 0 ; `arret : aucun` ; aucune alerte à 80 % |
| 7 | QUALYS | `& $n qualification\banc_qr\noter_qr_v3.mjs <dossier de sortie> --attendu-version <v0.4.1\|v0.4.2\|v0.4.2-r> --attendu-go-ref <GO> --sortie C:\NILS\campagnes\_qualys\<GO>.json` (dossier `_qualys` à créer au premier usage, ignoré par le contrôle du cumul et par le gel ; avec la réserve : ajouter `--cas` et `--intentions` réservés) | code 0, ligne `serie HOMOGENE ; complete`. **Ne lire que cette ligne** jusqu'à la remise de la feuille de lecture (grille §3.1) |
| 8 | HÉPHAÏSTOS | fermeture : `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, `modifier`, `depublier` | appelant inactif |
| 9 | QUALYS | compte rendu à ZEUS : GO, version, tours, coût, `cumul_registre_usd`, arrêt, alerte | — |

**Après le premier lancement**, contrôle a posteriori du cumul déclaré : `cumul_registre_usd − cout_total_usd` de sa synthèse doit égaler le cumul déclaré, à 0,001 USD près. Sinon, le registre portait déjà des dépenses : arrêt et retour à ZEUS.

### 4.3 Budget et arrêt à 12 USD (Q-3)

- **Le contrôle** : cumul retenu + estimation haute ≤ 12 USD.
  - Le cumul retenu est le maximum de trois valeurs : le cumul du registre lu dans les synthèses `ENV-QUALYS`, la somme de leurs coûts, et le cumul déclaré.
  - L'estimation haute est le nombre de tours × le maximum de deux valeurs : 0,027 USD et 1,2 × le coût moyen par tour observé.
  - Le coût observé ne peut que relever l'estimation, jamais la baisser sous le forfait.
- **Arrêts** : alerte à 80 % présente dans une synthèse ; synthèse `en_cours` ou `interrompu` ; fichier de campagne différent de la ligne figée ; cumul inconnu.
- En cas de dépassement, l'outil donne `tours_max_sous_le_seuil`. Borner par `-MaxTours` rend le comparatif incomplet : cela demande l'accord écrit de ZEUS.
- **Projection au forfait haut, cumul initial nul** [V, outil] :

  | Après le lot | Cumul |
  |---|---|
  | 1 | 3,456 |
  | 2 | 6,912 |
  | 3 | 10,368 |
  | 4 (si le forfait haut se réalisait) | 12,069, au-delà de 12 : `ARRET`, 60 tours au plus |

  Au coût observé sur DLG01 (0,010 USD par tour [D QUAL-DLG01]), les trois publiques coûteraient environ 3,9 USD, et la réserve passerait.
- M8 (`CAMP-EVAL-01`, 1,023 à 2,511 USD) ne se joue que s'il reste son estimation haute (D-115).

### 4.4 Arrêts communs

Tout code non nul, tout refus, toute série non homogène, toute alerte, tout écart d'empreinte arrête la procédure. On ne relance pas sous la même référence, et on revient à ZEUS. Une campagne `ENV-QUALYS` à la fois.

### 4.5 Après les trois publiques

1. Consigner la graine.
2. Générer le cahier hors dépôt : `& $n qualification\banc_qr\preparer_lecture_aveugle.mjs --serie v0.4.1=<dossier> --serie v0.4.2=<dossier> --serie v0.4.2-r=<dossier> --sortie C:\NILS\campagnes\_qualys\lecture_<date> --graine <graine>`. Publier `manifeste.json`.
3. Lire, remettre la feuille, ouvrir la clé.
4. Lancer le comparatif : `& $n qualification\banc_qr\comparer_qr.mjs --serie v0.4.1=<notation> --serie v0.4.2=<notation> --serie v0.4.2-r=<notation> --gel $gel --sortie <f.json> --md <f.md>`.
5. Remplir le gabarit.

La réserve peut se jouer pendant la lecture.

## 5. Dépendances restantes

1. **Kris** : C-24.3 (OPS-02 §B.4). 12 bis et 12 ter, le test (a) et les campagnes l'attendent.
2. **HÉPHAÏSTOS** : 12 bis (v0.4.1 recréé compris), puis 12 ter. La fiche exige pour 12 ter que v0.4.2-r soit « qualifiée par QUALYS » ; QUAL-V042R-E1 est **acceptée sous réserve** et n'est pas la qualification finale (RV-2). **ZEUS doit confirmer que cela suffit pour 12 ter.**
3. **ZEUS** :
   - commiter les livrables de QR-OUTILS sur `main` **avant la première passe**, puis faire rejouer `--verifier` (identique attendu) ;
   - fournir le cumul `ENV-QUALYS` à déclarer au premier lancement, avec sa source ;
   - désigner le second lecteur.
4. **DEVOS, sur décision de ZEUS** : `CAMP-QR-01R` et `CAMP-QR-02R` dans `campagne_enveloppe` (lots 4 et 5).
5. **Q-4** : RB-22.3, RB-22.4 et C-24.4 restent dues [D OPS-02].

## 6. Écarts, observations, non fait

- **Ordre proposé** : il diffère de QUAL-ACCES-C4 §5 (§4.1). ZEUS choisit.
- **Réserve sur v0.4.1** (lot 6 de QUAL-ACCES-C4) : pas de fichier créé. Elle aurait le même nom `CAMP-QR-01R`, absent de `campagne_enveloppe`, et elle se joue seulement s'il reste du budget. À créer dans la réserve si ZEUS la retient.
- **Verrou périmé** : `C:\NILS\campagnes\_enveloppes\ENV-KRIS.lock` date du 30/11 16:37. Sans effet : `campagne.ps1` l'ouvre en `OpenOrCreate`. Le contrôle du cumul ne signale le verrou que pour l'enveloppe de la campagne.
- **Corrections sur mes propres fichiers en cours de mission** :
  - un nom de fichier en collision dans mon test (`gel.json`), corrigé par substitution ;
  - une phrase de la grille, alignée sur l'outil (échantillon du second lecteur).
  - Les deux corrections sont antérieures au gel.
- **Non exécuté** : aucune campagne ; aucune opération n8n ni PostgreSQL ; aucun `-MaxTours 1` ; pas de lecture du registre réel (cumul `ENV-QUALYS` [NV]) ; pas de lecture humaine (aucune réponse n'existe).
- **Réserve** : `test_coherence_campagne.mjs` a lu la réserve (16/16), et les simulations des lots 4 et 5 aussi. Aucun message n'a été affiché ni recopié. Aucun document suivi n'en contient.

## 7. Preuves

- **Tests** [V, Node épinglé] :

  | Suite | Résultat | Code |
  |---|---|---|
  | `test_outils_comparatif.mjs` | **22/22** | 0 |
  | `test_noter_qr.mjs` | 34/34, dont la référence v0.4.1 réelle | 0 |
  | `test_coherence_campagne.mjs` | 16/16, dont 7 sur la réserve | 0 |

- **Simulations** [V] : code 0 pour les cinq campagnes du §4.1 ; 128, 128, 128, 63 et 63 tours ; passes et profils conformes.
- **Contrôle du cumul sur la racine réelle** [V] :
  - sans déclaration : `ARRET` (`cumul_inconnu`), comportement attendu ;
  - avec un cumul déclaré à 0 : `LANCEMENT_POSSIBLE` pour les lots 1 à 4 pris isolément ;
  - empreintes de campagne trouvées dans la ligne figée.
- **Intégrité** [V] : SHA-256 de 55 fichiers relevés avant et après la mission (qualification, fichiers de campagne, `campagne.ps1`, `DECISIONS.md`). 54 sont identiques ; seul diffère `qualification/banc_qr/LISEZMOI.md`, modifié volontairement (ajout en fin de fichier), et les fichiers créés au §1. HEAD est inchangé et rien n'est commité. `git status` montre aussi `BACKLOG.md` modifié et `preparation/OPS/PG-REPRISE.md` créé : ce ne sont pas des fichiers de QUALYS (mission parallèle), je n'y ai pas touché.

## 8. Prochaine action proposée

ZEUS commite les livrables. À la réponse de Kris sur C-24.3, HÉPHAÏSTOS exécute 12 bis. QUALYS déroule ensuite le §4.2 pour le lot 1 avec le cumul déclaré par ZEUS.
