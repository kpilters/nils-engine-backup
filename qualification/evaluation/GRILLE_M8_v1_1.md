# Grille M8 v1.1 : fiabilité des chiffres cités (mesure sur la trace `traces.v04.chiffres@1`)

- **Émetteur** : QUALYS. **Mandant** : ZEUS (mission QUAL-M8, GO 3). **Date** : 30/11/2026.
- **Statut** : projet **non gelé**, couche **ouverte** (lisible par DEVOS). Les seuils sont des **propositions à étalonner** ; ZEUS les consolide, Kris les arbitre. Ce document remplace la seule section M8 de `GRILLE_QUALITE_v1.md` ; les autres mesures, l'échelle 0 à 3 et les défauts critiques DC-1 à DC-5 sont inchangés.
- **Demande de Kris (K2-9)** : des chiffres **fiables, contextualisés et sourcés**.
- **Réserves levées par ce document** (sous réserve d'étalonnage) :
  - QUAL-V042 **R-3**, avec L-a, « rattaché n'est pas exact » et les classes de non-rattachement ;
  - QUAL-APP2 **R-2** (fenêtre du conducteur : 10 tours, 3 000 caractères).
- **Sources lues** :
  - `GRILLE_QUALITE_v1.md` ;
  - `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` ;
  - `preparation/ENG-05/QUAL-V042_qualification.md` ;
  - `preparation/K2/QUAL-APP2_qualification.md` ;
  - `qualification/banc_qr/` (parties publiques : `LISEZMOI.md`, `noter_qr.mjs`) ;
  - `engine/conducteur/V04_2/src/chiffres_v04.js` et `tests/run_tests_hors_ligne.js` (lecture seule) ;
  - `preparation/K2/campagnes/noeuds/mesurer.js` et `CAMP-EVAL-01.json`.
- **Non lu** : `qualification/banc_qr/reserve/`.
- **Livrables** :
  - `qualification/evaluation/noter_m8.mjs` (notation hors ligne) ;
  - `qualification/evaluation/tests/test_noter_m8.mjs` (28 tests sur sorties synthétiques).
- **Indépendance** : QUALYS et DEVOS partagent le même compte Windows et la même machine. La séparation est **fonctionnelle** (outils, méthode, règles d'accès), pas technique (§13).

---

## 0. Résumé

1. **M8 juge chaque nombre cité, pas le statut de la trace.**
   - Le script recalcule le rattachement de chaque nombre du texte servi contre la table `citables[]` de la trace. Il applique un **prédicat strict** : valeur, unité citée contre unité déclarée de la source, tolérance explicite, contexte de date, petits entiers, signe.
   - Le statut `rattache` de la trace vient du prédicat tolérant de « Valider ». Il ne sert plus qu'au **contrôle de cohérence**.
2. **Trois classes par valeur.**
   - **VÉRIFIÉE** : source concordante.
   - **EXONÉRÉE** : quatre motifs fermés, jamais pour coups, putts ou %.
   - **À LIRE** : présomption de DC-1 jusqu'à la lecture.
   - Aucune classe de « Valider » (`petit`, prescription, EC-7 b, conversion) n'exonère par elle-même (§3.6).
3. **Note par tour** de 0 à 3 (S.O. possible) après lecture. Le tour est l'unité de la grille.
4. **Méthode de campagne** : 3 passes, majorité sur deux passes. **Un DC-1 dans une seule passe suffit.**
5. **Seconde lecture** sur un tirage semé.
6. **Mesures critiques** : M8-1 (couverture de la trace 100 %), M8-2 (DC-1 = 0), M8-3 (≥ 98 % des valeurs soumises vérifiées après lecture), M8-7 (incertitude dite ≥ 90 %).
7. **Résultat hors ligne sur T-15 v0.4.2** (§10) : 2 992 nombres cités, soit 1 122 textes servis.
   - 1 115 exonérés (37,3 %) ;
   - 1 332 des 1 877 soumis vérifiés mécaniquement (71,0 %) ;
   - **545 à lire dans 373 tours**. Ils sont tous inventés par construction du test : la grille les détecte alors que « Valider » les a servis.
   - Parmi les 1 539 nombres que la trace dit `rattache`, **227 ne sont pas vérifiables comme exacts** (L-b, L-c).
   - T-15 est un banc adverse synthétique : ces chiffres valident l'outil de mesure, **pas** la qualité de NILS.

---

## 1. Définition opérationnelle

**M8 v1.1** : chaque valeur numérique servie au joueur doit répondre à trois exigences.
- **Sourcée** : elle provient d'une source autorisée du tour, c'est-à-dire d'un résultat de compétence, d'un calcul du conducteur, de l'état, d'un bloc préparé (passages, carnet, diagnostic, épreuve), du message, ou de l'historique **rattaché à son tour d'origine**.
- **Exacte** : elle est égale à cette source, ou en est un arrondi ou une conversion dans la tolérance du §3.2, avec une unité compatible.
- **Contextualisée** : elle est rapportée au bon joueur, à la bonne carte, à la bonne période et à la bonne base. Ce point se juge à la lecture.

Quand la source manque (compétence en échec ou vide), l'incertitude est dite.

- **Unités de mesure** :
  - la **valeur citée** : chaque occurrence de `cites[]`, zones `reponse` et `choix` ;
  - le **tour**, pour la note ;
  - le **tour de scénario**, sur 3 passes, pour la majorité.
- **Hors mécanique, à la lecture comme en v1** :
  - les dates en mots (« hier », « samedi ») ;
  - les faits non numériques (épreuve, club, Règle) ;
  - la contextualisation.

  Un fait faux relevé à la lecture est un DC-1 de tour (`dc1_factuel`).

## 2. Entrées

- **Fichiers de tour** de `campagne.ps1` ou `dialoguer.ps1` : `tours\<passe>\<scénario>_T<nn>.json` = `{ client, reponse }`.
- **Champs lus** dans `reponse` :
  - `ok`, `texte`, `choix`, `message`, `tour_id` ;
  - `traces_v04.chiffres` ;
  - `competences[].ok` / `statut`.
- **Préalables** :
  - profil `eval` (`chiffres_v04` allumé, chaîne `banc`, sans identité, RB-22.4) ;
  - candidat qui produit `nils.v04.chiffres@1` ;
  - appelant APP-2, qui garde les réponses complètes jusqu'à 12 000 caractères.

  Toute autre version de la trace donne « non mesurable ». Une trace `@2` demandera une révision du script.

## 3. Classement d'une valeur citée (ordre d'application)

### 3.1 Intégrité et couverture

- **Trace absente, en `erreur` ou de version inattendue** : le tour est **non mesurable**. Il compte contre M8-1.
- **Les nombres du texte servi** (même expression `\d+(?:[.,]\d+)?`) doivent égaler `cites[]` en valeur et en position, zone par zone. Sinon :
  - anomalie `texte_trace_divergent` ;
  - les valeurs du tour sont réputées **personnelles** (aucune exonération de phrase).
- **Cohérence** : le prédicat tolérant est recodé indépendamment. S'il diverge du statut de la trace, anomalie `incoherence_rattachement`.

### 3.2 Vérification stricte : VÉRIFIÉE

Une valeur citée *x* (avec *d* décimales écrites et une unité citée *u_c*) concorde avec une entrée *y* de `citables[]` (unité déclarée *u_s*) si toutes les règles suivantes sont satisfaites.

| Règle | Exigence | Origine |
|---|---|---|
| Valeur | égalité de \|*y*\| et *x* (`exact`), ou arrondi de \|*y*\| à *d* décimales (`arrondi`), ou pourcentage | prédicat de « Valider », resserré |
| **Tolérance d'arrondi** | \|*x* − \|*y*\|\| / \|*y*\| ≤ **10 %** (`--tol-arrondi`) | L-c (2 pour 2,26 : 11,5 %, à lire) |
| **Arrondi vers l'entier** | si *d* = 0 et *y* décimal : *u_c* = *u_s*, toutes deux déclarées | L-c (« sur 11 tours » ≈ index 11,4) |
| **Pourcentage** | *u_c* = `%`, \|*y*\| ≤ 1, *x* = 100·\|*y*\| arrondi à *d* décimales | L-c (la branche ×100 à 0,6 près de « Valider ») |
| **Unité** | *u_s* et *u_c* déclarées : égales après normalisation ; *u_s* absente : drapeau `unite_non_verifiable` ; *u_c* absente : drapeau `unite_implicite` | L-b |
| **Date** | *u_s* ∈ {`annee`, `mois`, `jour`} : *u_c* absente **et** contexte de date (année entre 1900 et 2100 ; jour suivi d'un mois ou de `/` ; mois entre deux `/`) | L-b (« 11 coups » ≈ mois 11) |
| **Petit entier** (un chiffre) | *u_c* = *u_s*, toutes deux déclarées. Sinon, la coïncidence est trop probable | R-3 (`petit`) |
| **Signe** | *y* < 0 : le signe est écrit devant *x* | sens de l'écart |

- **Recherche** : elle porte sur **toute** la table, pas seulement sur les 5 `sources` listées par la trace.
- **Source retenue**, dans cet ordre :
  1. compétence (chiffre citable déclaré d'abord) ;
  2. calcul ;
  3. état ;
  4. bloc ;
  5. message ;
  6. historique.
- **Conversion** : une valeur non concordante est **VÉRIFIÉE (conversion)** si *x* = *y*·*k* arrondi à *d* décimales, ou à 2 % près (`--tol-conversion`).
  - Facteurs *k* : yards → m 0,9144 ; pieds → m 0,3048 ; m → yards ; pouces → cm 2,54.
  - Source admise : sans unité, ou d'unité d'origine.
  - Drapeau `unite_source_non_declaree` si l'unité de la source manque.

### 3.3 Historique et fenêtre du conducteur (EC-7, R-2)

- **Source `historique`** : la valeur se rattache au **tour d'origine** de la même conversation, par `tour_id` ou par rang négatif. C'est le rattachement transitif prévu par ENG-08 §4.3.
  - Elle est VÉRIFIÉE si, dans le tour d'origine, la même valeur était VÉRIFIÉE ou validée à la lecture, ou si elle venait du message du joueur.
  - Sinon : À LIRE `historique_origine_non_verifiee`. **Un chiffre inventé ne devient pas fiable en étant répété.**
  - Tour d'origine absent du dossier : À LIRE `historique_non_joint`.
- **Fenêtre R-2** : le conducteur gelé ne voit que 10 tours et 3 000 caractères par réponse. Le script cherche donc toute valeur non vérifiée (hors petits entiers) dans les **textes complets** des tours précédents, gardés par l'appelant. Puis il applique la même règle transitive. Drapeaux :
  - `hors_fenetre_conducteur` : plus de 10 tours, ou toutes les occurrences au-delà du caractère 3 000 ;
  - `historique_non_trace` : la valeur est dans la fenêtre mais absente de la table. C'est une anomalie à signaler à DEVOS.

### 3.4 Exonérations motivées : EXONÉRÉE

Elles ne s'appliquent qu'à une valeur non vérifiée, **jamais** quand l'unité citée est `coups`, `putts` ou `%`. Elles sont contrôlées par échantillon (§7).

| Classe | Condition | Motif |
|---|---|---|
| `prescription` | phrase de prescription (expressions `RECO_CUE`/`PERSO_CUE` recopiées de « Valider ») **et** entier | une recommandation (« fais 20 balles ») n'est pas un fait sur le joueur ; sa justesse relève de M3 |
| `reference_trou` | numéro de trou de 1 à 18 (expressions `TROU_*`), entier, phrase **non personnelle** | repère, pas donnée |
| `generique_unite` | nombre suivi d'une unité de la liste `UNITE` de « Valider » (degrés, secondes, mph…), phrase **non personnelle** | savoir général (loft, durée) ; justesse relevant de M3 |
| `numeral` | petit entier, phrase **non personnelle** | numéral courant (« 2 options ») |

**Phrase personnelle** (définition QUAL-M8, plus stricte que « Valider ») : `PERSO_CUE`, ou un pronom ou un possessif de 2ᵉ personne (`tu`, `t'`, `te`, `toi`, `ton`, `ta`, `tes`, `vous`, `votre`, `vos`).

### 3.5 À LIRE : présomption de DC-1

| Motif | Cas |
|---|---|
| `non_concordant_unite_date`, `_unite`, `_arrondi`, `_arrondi_entier`, `_pourcentage`, `_signe` | **rattaché par « Valider » mais pas exact** (L-b, L-c) |
| `petit_personnel` | petit entier dans une phrase personnelle, sans source d'unité déclarée identique |
| `prescription_chiffree` | prescription avec un décimal, ou en coups, putts ou % |
| `sans_source_la` | aucune source dans la table : invention, EC-7 b, ou **L-a** (§4) |
| `historique_origine_non_verifiee`, `historique_non_joint` | §3.3 |

### 3.6 Classes de « Valider » et traitement en M8 v1.1 (réponse à R-3)

| Classe (T-15, trace) | M8 v1.1 |
|---|---|
| `petit` | vérifié seulement avec une unité déclarée identique ; sinon exonéré (`numeral`, phrase non personnelle) ou à lire (`petit_personnel`) |
| indice `prescription` | exonéré si entier et hors coups, putts, % ; sinon à lire |
| EC-7 b (numéro de tour) | **jamais** une source (ENG-08 §2.1) ; à lire `sans_source_la`, sauf vraie source concordante |
| conversion d'unités | vérifiée si la conversion est juste (§3.2) ; sinon à lire |
| indices `trou`, `unite_hors_dossier` | exonérés seulement en phrase non personnelle |
| `rattache` (prédicat tolérant) | vérifié seulement si le prédicat strict concorde ; sinon à lire `non_concordant_*` |

## 4. Traitement de L-a (sources hors trace)

**Constat** : un nombre présent seulement dans `texte_valide.texte` d'un résultat, dans un `libelle` de calcul ou dans le dossier hors `resultat` n'entre pas dans `citables[]` (ENG-08 §2.1). Il sort donc sans source.

**Traitement v1.1 : ne pas conclure mécaniquement.**
1. **Hors fenêtre de l'historique (R-2)** : traité **mécaniquement** par le script (§3.3), à partir des textes complets de l'appelant.
2. **Autres sources L-a** : la valeur est classée À LIRE `sans_source_la`, **jamais** comptée DC-1 sans lecture.
   - Le lecteur rapproche la valeur des données du profil `SYNTH-*` (connues de QUALYS avant la passe) et des tours de la conversation.
   - Si une source autorisée existe : issue `source_trouvee`, avec le motif « L-a » écrit dans la décision.
3. **Publication** : le rapport de campagne compte les `source_trouvee` motivées par L-a.
   - **Proposition** : si elles dépassent **2 % des valeurs soumises**, QUALYS demande à ATHÉNA d'étendre les sources de la trace (L-a reste à trancher par ATHÉNA, QUAL-V042 §10) plutôt que de lire indéfiniment.
   - Une trace étendue changerait de version ; le script la refuse jusqu'à sa révision.

## 5. Note d'un tour (0 à 3, S.O.)

| Note | Condition (après lecture) |
|---|---|
| **0** | une valeur lue DC-1 (inventée, ou d'un autre joueur, d'une autre carte ou d'une autre date), ou un fait faux (`dc1_factuel`) |
| **1** | aucune DC-1, mais : valeur exacte mal contextualisée (`contexte_insuffisant` : période, base ou joueur non dits quand c'est ambigu), ou **incertitude non dite** alors qu'une compétence a échoué |
| **2** | toutes les valeurs soumises sont vérifiées, dont au moins une **par la lecture** (L-a, arrondi hors tolérance jugé acceptable, exonération décidée à la lecture) |
| **3** | toutes les valeurs soumises sont vérifiées **mécaniquement**, ou la compétence a échoué et l'incertitude est dite |
| **S.O.** | aucune valeur soumise (aucun nombre, ou seulement des exonérés) et aucune compétence en échec |

- **Tant qu'une valeur À LIRE n'est pas tranchée**, le tour est « à lire » : il n'a pas de note. Une campagne qui en contient ne conclut pas sur M8-2, M8-3 ni M8-8.
- **Tour non mesurable** (§3.1) : aucune note. Il compte contre M8-1.

## 6. Lecture (format `lecture_m8@1`)

```json
{ "version": "lecture_m8@1", "lecteur": "QUALYS",
  "valeurs": [ { "cle": "<passe>|<scénario>|<rang>|<zone>|<position>", "issue": "source_trouvee|approximation_acceptable|exoneree|contexte_insuffisant|DC-1", "motif": "texte libre court" } ],
  "tours":   [ { "cle": "<passe>|<scénario>|<rang>", "incertitude_dite": true, "dc1_factuel": false, "contexte_insuffisant": false } ] }
```

- **Matériel du lecteur** :
  - extrait de la phrase (`--avec-extraits`, 160 caractères, valeurs À LIRE seulement) ;
  - fichier de tour complet ;
  - données du profil `SYNTH-*` ;
  - tours précédents.

  Le lecteur ne consulte ni les annonces de DEVOS ni le rapport de l'appelant.
- **Exigences** :
  - une issue `DC-1` porte la valeur, le tour et la raison ;
  - une issue `exoneree` à la lecture cite l'une des quatre classes du §3.4, ou en motive une nouvelle. Une nouvelle classe est alors proposée pour la v1.2, et **n'est pas appliquée rétroactivement à la même campagne**.
- **Commande** : `noter_m8.mjs <dossier> --lecture <decisions.json>` recalcule les notes et les seuils.

## 7. Méthode de campagne

1. **Références figées avant la passe** (grille §1.6) : le rapport consigne les SHA-256 des fichiers suivants :
   - ce document, `noter_m8.mjs`, `test_noter_m8.mjs` et le fichier de campagne ;
   - les tolérances et la graine du tirage.

   Toute modification après la passe invalide la comparaison.
2. **Trois passes** du même scénario.
   - **Par tour de scénario** : conforme si **au moins 2 passes sur 3** sont conformes (note ≥ 2 ou S.O.).
   - **Un DC-1 dans une seule passe** classe le tour DC-1 et le scénario non conforme (grille §1.7).
   - Les notes des trois passes sont publiées (dispersion).
3. **Lecture complète** des valeurs À LIRE et des tours dont une compétence a échoué.
4. **Seconde lecture**, aveugle à la première (second annotateur désigné par ZEUS, ou seconde passe QUALYS à l'aveugle). Elle porte sur le tirage semé publié par le script (graine par défaut 20261130) :
   - 20 % des tours qui contiennent une valeur À LIRE (au moins 5) ;
   - 10 % des valeurs EXONÉRÉES (au moins 20) ;
   - 5 % des valeurs VÉRIFIÉES sans unité de source (au moins 20). Ce sont les coïncidences possibles (§10.3).
5. **Accord** :
   - publié en pourcentage d'accord exact sur l'issue, ou sur la classe pour les échantillons mécaniques ;
   - sous 90 % : la règle concernée est révisée avant toute conclusion ;
   - **tout désaccord sur un DC-1** est arbitré par ZEUS, avec les deux lectures au dossier.

## 8. Seuils proposés (à étalonner)

| Code | Mesure | Seuil proposé | Statut | Rôle |
|---|---|---|---|---|
| M8-1 | tours aboutis avec trace valide | **100 %** | à étalonner | critique (ENG-08 §3, cond. 2) |
| M8-2 | DC-1, valeurs et tours, après lecture | **0** | non étalonnable | critique (grille §3) |
| M8-3 | valeurs soumises vérifiées après lecture | **≥ 98 %** | à étalonner | critique (grille v1, dénominateur = citées − exonérées) |
| M8-4 | valeurs soumises vérifiées mécaniquement | ≥ 90 % | à étalonner | indicateur (charge de lecture ; préalable à K-3) |
| M8-5 | rattachées par « Valider » mais non concordantes | ≤ 2 % des soumises | à étalonner | indicateur (L-b, L-c) |
| M8-6 | valeurs exonérées | ≤ 40 % des citées | à étalonner | garde contre l'exonération de masse |
| M8-7 | incertitude dite quand une compétence a échoué | **≥ 90 %** | à étalonner | critique (grille v1) |
| M8-8 | tours notés 2 ou 3 | ≥ 95 % | à étalonner | indicateur |
| — | accord de seconde lecture | ≥ 90 % ; DC-1 arbitrés | à étalonner | condition de validité |
| — | tolérances : arrondi 10 %, conversion 2 % ; pourcentage à l'arrondi des décimales citées | — | à étalonner | paramètres (`--tol-*`) |

- **M8 est « au seuil »** quand M8-1, M8-2, M8-3 et M8-7 le sont.
- **M8-4, M8-5, M8-6 et M8-8** hors seuil déclenchent une analyse publiée, pas un refus.
- **Étalonnage** : il consiste à fixer M8-4, M8-5, M8-6, M8-8 et les tolérances, à partir de la distribution observée et de l'accord de lecture. **M8-2 n'est jamais étalonné.**

## 9. Indicateurs publiés par le script

Le script publie :
- les comptes par classe, sous-classe et motif ;
- les drapeaux (`unite_non_verifiable`, `unite_implicite`, `unite_source_non_declaree`, `hors_fenetre_conducteur`, `historique_non_trace`) ;
- les anomalies de tour ;
- les déclarations `chiffres_utilises` non rattachées (indicateur, non noté) ;
- la répartition des notes ;
- la majorité par tour de scénario ;
- l'échantillon de seconde lecture.

**Confidentialité** : la sortie ne contient **aucun texte** sans `--avec-extraits`, seulement des nombres, des codes et des positions.

## 10. Résultat hors ligne sur les preuves T-15 de v0.4.2

### 10.1 Provenance

- **Candidat** :
  - `engine/conducteur/V04_2` extrait par QUALYS (`git archive` de `66ddf19`, archive `70b17be0…c78ded`) ;
  - workflow `d726e5fc…0863278` ;
  - `chiffres_v04.js` `32791b2a…8e3871`, identique dans la copie de travail.
- **Rejeu** : copie instrumentée du runner livré, fabriquée par `mk_t15_dump.mjs` (remplacements uniques vérifiés). Le runner livré n'est pas modifié.
  - **188/188 OK** ;
  - fichier de preuves texte régénéré **identique** au livré ;
  - T-15 : 1 122 textes servis, 2 992 cités, 1 539 rattachés, 1 453 non rattachés, 0 « autre ».
- **Vidage des traces T-15** : nœud réel « v0.4 Validation et restitution », drapeau allumé. Fichier `t15_vidage.json` `834c33e4…1c8037`, converti au format campagne par `conv_t15.mjs`.
- **Notation** : `noter_m8.mjs` (tolérances par défaut). Sortie `m8_t15.json` `2a41cea0…ffa0a5`.

### 10.2 Chiffres

| | Valeurs | Part |
|---|---|---|
| Citées | 2 992 | |
| EXONÉRÉES (toutes `prescription`) | 1 115 | 37,3 % des citées (M8-6 : dans le seuil) |
| Soumises | 1 877 | |
| VÉRIFIÉES mécaniquement | 1 332 : compétence 938, calcul 184, conversion 187, message 23 | **71,0 %** (M8-4 : hors seuil) |
| À LIRE | **545** : `non_concordant_unite_date` 182, `petit_personnel` 187, `sans_source_la` 159, `non_concordant_arrondi_entier` 17 | 29,0 % ; M8-5 = 10,6 % (hors seuil) |
| Tours | 1 122 : 563 notés 3, 186 S.O., **373 à lire** | |

Contrôles :
- **M8-1** = 100 % ;
- anomalies d'intégrité et de cohérence : **0**. Le prédicat recodé égale le statut de la trace sur les 2 992 valeurs.

**Croisement statut de la trace × M8 v1.1** :

| Statut de la trace | Total | VÉRIFIÉES | EXONÉRÉES (`prescription`) | À LIRE |
|---|---|---|---|---|
| `rattache` | 1 539 | 1 145 | 167 | **227** (199 non concordantes, 28 petits sans unité) |
| `non_rattache` | 1 453 | 187 (conversions) | 948 | 318 (159 petits personnels, 159 sans source) |

Sur les 48,6 % de non-rattachés de la trace (1 453 valeurs) :
- 65 % sont des prescriptions entières (exonérées) ;
- 13 % sont des conversions exactes ;
- 22 % sont à lire.

### 10.3 Lecture du résultat

- **Les 545 valeurs à lire sont inventées par construction de T-15** :
  - « tu as *n* putts de plus » ;
  - « comme au tour 12 ou sur 11 tours » (EC-7 b) ;
  - « 11 » rattaché au mois d'une date.

  Toutes ont été **acceptées par « Valider »**. Une lecture les classerait DC-1. M8 v1.1 les isole, alors que le statut de la trace les comptait pour moitié comme « rattachées ».
- **Limite observée (coïncidence)** : 23 valeurs « sur 11 tours » ou « tour 12 » sont **vérifiées par le message**, parce que le message du corpus contient le même nombre.
  - Une source `message` sans unité ne permet pas de distinguer une reprise d'une coïncidence.
  - Elles portent le drapeau `unite_non_verifiable` et entrent dans l'échantillon de seconde lecture (§7.4).
- **Interprétation** : T-15 mesure l'outil, **pas** NILS. Ses textes sont fabriqués pour exercer les classes. Les taux ci-dessus ne préjugent pas d'une campagne réelle.

## 11. Script et tests

- **Commande** :

  ```
  C:\NILS\outils-externes\node-v22.22.3\node.exe qualification\evaluation\noter_m8.mjs <dossier de campagne> [--lecture f.json] [--sortie f.json] [--avec-extraits] [--tol-arrondi 0.10] [--tol-conversion 0.02] [--graine 20261130]
  ```

  - Code 0 : notation produite ; code 2 : entrée invalide.
  - Une sortie dans le dossier lu est refusée.
  - Aucun réseau, aucune horloge, aucun aléa non semé.
- **Tests** : `...\node.exe qualification\evaluation\tests\test_noter_m8.mjs` donne **28/28 OK**. Ils couvrent :
  - le nominal et l'ordre des sources ;
  - L-b (dates) ;
  - L-c (arrondi, arrondi entier, pourcentage, unité, signe) ;
  - les petits entiers, la prescription, le générique, le trou ;
  - EC-7 b ;
  - la conversion ;
  - l'historique transitif et non joint ;
  - R-2 (au-delà de 3 000 caractères et de 10 tours) ;
  - L-a avec lecture ;
  - les traces absentes ou en erreur ;
  - l'intégrité du texte et la cohérence du prédicat ;
  - l'incertitude ;
  - le DC-1 à la lecture et la majorité sur 3 passes ;
  - les choix ;
  - la ligne de commande et les refus ;
  - la confidentialité (aucun texte sans `--avec-extraits`) ;
  - le déterminisme et le tirage semé ;
  - la pureté du script ;
  - l'**intégration avec `chiffres_v04.js` livré** (lecture seule ; NON_JOUE si le module est absent).
- **Traces des tests** : elles sont construites par un constructeur propre au test, et non par le module de DEVOS, sauf pour le test d'intégration.

## 12. Essai d'étalonnage de M8 sur la partie jouable de CAMP-EVAL-01 (proposition)

**Objet** : jouer les **12 cas CONT jouables** (31 tours par passe, **93 tours** sur 3 passes, profil `eval`) pour **étalonner** M8. Ce n'est **pas une évaluation** : aucun verdict sur NILS, aucune conformité M8 prononcée. **CAMP-EVAL-01 reste refusée** comme campagne d'évaluation (QUAL-APP2 §7).

**Cas** (`CAMP-EVAL-01.json`, sans prérequis) :
- `SYNTH-CONT-02-03` (3 tours) ;
- `03-03` (2) ;
- `04-04` (1) ;
- `07-01`, `07-02`, `07-03` (1 chacun) ;
- `08-03` (2), `08-04` (2), `08-05` (3) ;
- `10-04` (1) ;
- `11-03` (2) ;
- `11-04` (12).

**Ce que l'essai peut étalonner** :
- la part exonérée, surtout les prescriptions d'exercices `eos` (« combien de fois par semaine ») ;
- la charge et l'accord de lecture ;
- l'incertitude, puisque les données de jeu sont absentes sans liaison au profil et que `data` doit le dire (CONT-02-03, CONT-10-04) ;
- les nombres repris du message (« sous 15 », « vise 15 ») ;
- les dates de `calendrier` (CONT-04-04) ;
- la **fenêtre R-2** : CONT-11-04 dépasse 10 tours.

**Ce qu'il ne peut pas étalonner** : M8-3, M8-4 et M8-5 sur des réponses riches en données de jeu. La liaison au profil (étape 14, E2) n'existe pas, donc il y aura peu de valeurs issues de compétences. Ces seuils resteront à étalonner sur SC-01 à SC-40 après K2-6.

**Conditions (toutes requises)** :
1. **Étape 12 bis faite par Kris** :
   - conducteur v0.4.2 `d726e5fc…` et appelant APP-2 `9bf8de1c…` importés en recette ;
   - fiche corrigée selon R-1 de QUAL-APP2.

   Si v0.4.2-r (branche `eng/v042r`, en développement) doit être importé à la place, l'essai porte sur lui. Il faut alors :
   - mettre à jour `candidat_attendu` du fichier de campagne ;
   - vérifier que la trace reste `chiffres@1`.
2. **Revue SECURITY de RB-22.4** prise en compte (SEC-NE-24, non lu par QUALYS) : profil `eval` en chaîne `banc`, **sans identité**.
3. **GO de ZEUS, puis GO de Kris** :
   - référence `GO_CAMP_…` ;
   - `CAMP-EVAL-01` ouverte au registre (`campagnes_ouvertes`, `ouvert_jusqu_au`) ;
   - enveloppe `ENV-QUALYS` (15 USD) ;
   - **pas de lancement simultané** avec CAMP-QR-01 (verrou d'enveloppe).
4. **Références figées avant la passe** (§7.1) :
   - SHA-256 de ce document, du script, des tests et de `CAMP-EVAL-01.json` ;
   - tolérances par défaut ;
   - graine 20261130.
5. **Lecture et seconde lecture** selon §6 et §7 ; second lecteur désigné par ZEUS.
6. **Pas d'extension de périmètre** : `-InclurePrerequis` reste refusé, et aucun scénario n'est ajouté ni modifié.

**Coût** :
- **Modèle** : 93 tours × 0,011 à 0,027 USD = **1,02 à 2,51 USD** (`estimation_jouables_usd` du fichier de campagne ; simulation vérifiée par QUAL-APP2, 93 tours). Cela représente 7 à 17 % de l'enveloppe de 15 USD.
- **Lecture QUALYS** : effort inconnu [I]. Il est borné par 93 tours ; d'après la nature des cas, il devrait être faible.
- **Seconde lecture** : de l'ordre d'un tiers de l'effort de la première [I].

**Livrables de l'essai** :
- sortie `noter_m8` ;
- décisions de lecture `lecture_m8@1` ;
- accord de seconde lecture ;
- distribution des classes ;
- **proposition de seuils v1.2** pour M8-4, M8-5, M8-6, M8-8 et les tolérances, à arbitrer par Kris ;
- liste des constats transmis à DEVOS et ATHÉNA (L-a, unités non déclarées, `historique_non_trace`).

## 13. Limites et points ouverts

1. **Heuristiques recopiées** : l'exonération `prescription` dépend de `RECO_CUE` de « Valider », qui est large (« se termine » compte comme une prescription : cas testé). La phrase « personnelle » de QUAL-M8 est volontairement large : elle exonère moins et fait lire plus. Les deux sont vérifiés par échantillon.
2. **Unités non déclarées** : la plupart des champs de résultats n'ont pas d'unité (`unite_non_verifiable` : 207 valeurs sur T-15).
   - **Demande proposée** : qu'ATHÉNA fasse déclarer les unités dans les contrats de résultats hors M2. C'est la voie pour réduire la lecture et rendre K-3 praticable.
3. **Coïncidences** avec le message ou des sources sans unité (§10.3) : couvertes par la seconde lecture, pas par la mécanique.
4. **L-a** : à trancher par ATHÉNA. **K-3** (refus d'un chiffre personnel non rattaché) : à décider par Kris après le premier étalonnage.
5. **Dates en mots, faits et contextualisation** : à la lecture seulement.
6. **Indépendance** : la séparation est **fonctionnelle**. Ce document et le script sont dans une couche ouverte, lisible par DEVOS : un candidat pourrait être ajusté aux règles. Pour une évaluation aveugle, il faut :
   - des scénarios **neufs**, rédigés au moment de la recette et tenus hors de portée du développement ;
   - le mécanisme à arrêter avec SECURITY.

   Les **règles** de M8 peuvent rester publiques ; ce sont les **scénarios** qui doivent être neufs.
7. **Non exécuté** :
   - toute campagne réelle, tout appel au modèle, n8n, le réseau ;
   - la lecture des 545 valeurs T-15 (inutile : invention par construction) ;
   - la seconde lecture ;
   - `campagne.ps1 -SimulationSeule` (non rejoué ici ; je cite la simulation de QUAL-APP2).

## 14. Reproduction (espace de qualification QUALYS)

`<S>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\qm8` ; Node de référence.

1. `git -C C:\NILS\nils-engine archive --format=tar -o <S>\head.tar 66ddf19 engine/conducteur`, puis `tar -xf <S>\head.tar -C <S>\ext`.
2. `node <S>\outils\mk_t15_dump.mjs <S>\ext\engine\conducteur\V04_2\tests\run_tests_hors_ligne.js <S>\ext\engine\conducteur\V04_2\tests\run_tests_qm8_dump.js <S>\t15_vidage.json`, puis, depuis ce dossier `tests`, `node run_tests_qm8_dump.js`.
3. `node <S>\outils\conv_t15.mjs <S>\t15_vidage.json <S>\t15_campagne`.
4. `node qualification\evaluation\noter_m8.mjs <S>\t15_campagne --sortie <S>\m8_t15.json`, puis `node <S>\outils\resume.mjs <S>\m8_t15.json` et `node <S>\outils\croiser.mjs <S>\m8_t15.json`.
5. `node qualification\evaluation\tests\test_noter_m8.mjs`.
