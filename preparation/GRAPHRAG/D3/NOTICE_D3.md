# GR-D3 : banc sans modèle sur le graphe, traduction corrigée, chemin établi hors ligne, candidat de banc (GO GR-A ; D-230, D-273, D-323, D-329)

03/12/2026. DEVOS, mandats GR-D3 puis GR-D3-COR (ZEUS). Local, hors ligne ; aucun appel n8n, base ou modèle ; aucun commit. [V] lu ou exécuté ici ; [D] déclaré par une pièce ; [I] inféré ; [NV] non vérifié.

**Statut : préparé et testé en développement, non qualifié, non chargé, non exécutable sans les préalables du §4.**

**GR-D3-REL (relevé seul, É-1 et É-2 de `QUAL-GR-D3`)** : mandat `..\GR-D3_lecture_BC04.md` §2, corrigé par `..\QUAL-GR-D3_statut.md`.

**GR-D3-REL2** (DEVOS, mandat ZEUS) : décision de ZEUS sur l'avis `..\QUAL-GR-D3_W02.md` (voie (a) sur W-02, casse des jetons). Tests de développement : 48 réussis, 0 échec. **Requalification de tout le lot à faire (QUALYS).**

## Note du 04/12/2026 (DEVOS, mandat GR-D3-NOT, ZEUS) : état à jour

Cette note prévaut sur les mentions antérieures qui s'en écartent, laissées telles quelles pour l'historique : « Statut : … non qualifié » et « Requalification … à faire » (ci-dessus), K-LEC « ouvert » (§3.1), et au §6 les manques que la présente note solde. Aucun code modifié, rien exécuté sur le banc ; constats repris des pièces citées [D].

- **K-LEC n'est plus ouvert : seize clés de prescription admises** (Kris, `DECISIONS` D-367), à l'identique de `..\GR-D3_lecture_BC04.md` §1.2, avec les conditions du §1.3 (BC-04, BC-12, BC-13) ; toute autre clé reste un échec.
- **Contrôle C-b : option A** (Kris, D-376). Texte consigné : « A. Liste avec détail (comportement actuel) » ; « A : C-b est sans objet pour ces deux cas seulement. Le détail, s'il est présent, est jugé par K-LEC. Tout le reste est inchangé. » Les deux cas sont BC-12 et BC-13.
- **Banc accepté hors ligne par QUALYS** : `..\QUAL-GR-D3c.md` (SHA-256 `6A9AE3D5140665FF4C37112D835EAEE8CACDF6604C9B6F17350A988B7591B1FB`). Ce verdict n'autorise aucune exécution en ligne. Il porte sur la notice `88A6A25B…27CE`, c'est-à-dire avant la présente note.
- **Limites publiées** (même pièce, §4 et §5) :
  - `banc-gr-Q` hors d'une clé « membre » donne `banc` (non bloquant) ;
  - BC-14 dépend de la forme réelle de l'erreur n8n [NV] : en `{error:"chaîne"}` ou si le nom de fonction est tronqué au-delà de 160 caractères, la simulation n'est pas établie ;
  - `valeurs_hors_forme` ne signale pas un `id` porteur d'un jeton de membre (sans effet sur le jugement : `id` rendu `non_conforme`, `membre` à `autre`) ;
  - É-3 : une suite hors conteneur de moins de 8 mots n'est pas détectée ;
  - clés imbriquées de `resultat` et clés de `explications` non observées ;
  - BC-10 : aucun accord de QUALYS, le cas reste non exécutable ; sans lui, le banc ne peut pas être « conforme sur BC-01 à BC-14 ».
- **Préalable P-0 caduc.**
- **`C8…` publié en recette** (D-378, publication confirmée et relue [D]). Comportement à l'exécution, état d'« Appels » et de ses appelants : non vérifiés.
- **Restriction D-376 en vigueur** depuis la publication : tant que B-e n'est pas levée, aucun conducteur admis par « Appels » n'est exécuté, publié ou utilisé, par Kris compris, sauf avis écrit.

## 1. Fichiers (sous `preparation\GRAPHRAG\D3\`)

| Fichier | Rôle | GR-D3-COR |
|---|---|---|
| `cas_banc.json` | BC-01 à BC-14 en enveloppes CC-1 de `C8…` ; aucun attendu | modifié |
| `releve_banc.js` | relevé sans texte d'un retour CC-2 ; fonction pure | modifié |
| `candidat_banc_emplacement_modifier.json` | workflow de banc seul, inactif, pour l'emplacement `7DOJzipKe6FNqAPJ` | neuf |
| `tests\run_tests_d3.js` | tests de développement, données inventées | modifié |
| `NOTICE_D3.md` | cette notice | modifié |
| `comptage_options_sources.js`, `comptage_options_resultat.json` | comptage d'option A | inchangés, non relancé sur les sources |

## 2. Traduction (à relire par QUALYS)

Commun : `v` 1 ; `chaine` `["banc"]` ; `sujet_id` nul ; `requete_id` `gr-d3-BC-nn` ; membre `banc-gr-q` ; `lieu`, `index`, `materiel` non transmis. Un appel par exécution, 20 au plus.

| Cas | Capacité | `intention` | `symptome` ou `cause` | `causes` | `questions_posees` | Repère |
|---|---|---|---|---|---|---|
| BC-01 | consulter | `raconter` | `PUT-00` | absent | absent | B01 |
| BC-02 | consulter | `sentrainer` | `PUT-00` | absent | absent | B04 |
| BC-03 | consulter | `sentrainer` | `PJ-00` | absent | absent | B05 |
| BC-04 | consulter | `sentrainer` | `PUT-00` | `[C-PUT-PENTE]` | `[Q-PUT-OU]` | B06 |
| BC-05 | consulter | `comprendre` | `PUT-00` | `[C-PUT-PENTE]` | `[Q-PUT-OU]` | B09 |
| BC-06 | consulter | `sentrainer` | `PUT-00` | `[]` | `[Q-PUT-OU]` | B02 |
| BC-07 | consulter | `sentrainer` | `PUT-00` | nul | `[Q-PUT-OU]` | pas de cas L-2 |
| BC-08 | consulter | `sentrainer` | `ZZ-INCONNU` | absent | absent | B14 |
| BC-09 | consulter | `inconnue` | `PUT-00` | absent | absent | refus par `C8…`, avant la base |
| BC-10 | consulter | `sentrainer` | `PUT-00` | absent | absent | membre `pilote-zz-fictif` ; **NON EXÉCUTABLE EN LIGNE (en attente d'accords)** |
| BC-11 | consulter | `sentrainer` | `put 00;` | absent | absent | valeur inventée |
| BC-12 | exercices | sans objet | `C-PUT-PENTE` | sans objet | sans objet | B16 |
| BC-13 | exercices | sans objet | `C-PJ-COUP` | sans objet | sans objet | cause de B08 |
| BC-14 | consulter | `sentrainer` | `PUT-00` | absent | absent | `simulation: indisponible` |

**BR-1 à BR-6 : non traduits** (définition réservée à QUALYS, non ouverte).

BC-10 reste au fichier ; le candidat ne l'embarque pas et le refuse sans appel (`cas_non_executable_en_ligne`). Son exécution demande les accords écrits de QUALYS et SECURITY et un candidat neuf.

## 3. Relevé sans texte

`relever(cas, cc2)` rend les mêmes classes qu'avant, plus, dans `trace` : `chaine_commence_par_banc` (booléen) et `erreur_classe` (`null`, `simulation` ou `autre`). `simulation` seulement si le message d'erreur nomme `nils_banc_fonction_absente` ; la forme réelle du message rendu par n8n est [NV] : sinon la classe tombe à `autre` et BC-14 n'est pas prouvé.

### 3.1 Champs ajoutés par GR-D3-REL (aucun champ antérieur retiré ni redéfini)

Ce sont des **observations**. Le relevé ne juge aucun cas : la règle de jugement des prescriptions (BC-04) et du contrôle du membre appartient à QUALYS (fichier figé cité par `QUAL-GR-D3_statut`, non ouvert ici) et dépend de l'arbitrage K-LEC, ouvert.

| Champ | Contenu |
|---|---|
| `membre` | `autre`, `banc` ou `absent` (priorité dans cet ordre), jamais la valeur. Parcours de tout le retour, trace comprise, valeurs et noms de clés ; présent aussi quand `retour` vaut `non_conforme`. `autre` : clé dont le nom contient `membre` (sans distinction de casse) portant une valeur non nulle qui n'est pas exactement `^banc-[a-z0-9-]{1,40}$` ; ou chaîne (valeur ou nom de clé) portant une suite de 64 caractères hexadécimaux ou plus, un jeton de membre pilote (les deux sans distinction de casse), ou un jeton `banc-…` dont le préfixe ou le premier caractère suivant porte une majuscule. `banc` : sinon, clé « membre » de cette forme ou jeton `banc-…` en minuscules |
| champs de forme identifiant | `question.question_id`, `question.causes_par_option[].causes[]`, `cause`, `exercice.id`, `liste[].id`, `prescriptions[].id`, `sources[].id` : une valeur portant un jeton de membre pilote ou `banc-`, quelle que soit sa casse, sort `non_conforme` (GR-D3-REL2) |
| `prescriptions_type` | `tableau`, `object`, `string`, `number`, `boolean`, `nul` ou `absent` |
| `prescriptions[].element` | `objet` ou `non_conforme` |
| `prescriptions[].cles` | noms présents appartenant à la liste fermée de seize (`GR-D3-LEC` §1.2), triés |
| `prescriptions[].cles_hors_liste` | nombre de clés hors liste ; leurs noms ne sont jamais rendus |
| `prescriptions[].valeurs_hors_forme` | noms de la liste dont la valeur sort de la forme du §1.2, triés. Nul ou absent n'y figure que pour `liberte` et `source` (un nom absent peut donc y figurer sans figurer dans `cles`) |

Pour un élément `non_conforme` : `cles` et `valeurs_hors_forme` vides, `cles_hors_liste` à 0. `champs_remplis` est inchangé ; `id` n'a changé que par la règle des jetons ci-dessus. `valeurs_hors_forme` juge toujours `id` sur sa seule forme : un `id` rendu `non_conforme` pour un jeton peut ne pas y figurer.

### 3.2 Limites

Noms de champs admis sur leur forme ; suite hors conteneur de moins de 8 mots non détectée (É-3) ; les codes de motif propres à « Appels » (`competence_indisponible`, `cc2_invalide`, `delai_depasse`…) sortent `non_conforme`.

- Noms de clés **imbriqués** de `resultat` et clés de `explications` non observés ; noms de premier niveau de `resultat` et de `sources` rendus sur leur seule forme (un mot unique sortirait). Ni le module de recopie ni le relevé ne comparent les noms de clés des contenus.
- `membre` ne reconnaît qu'une clé « membre » ou les jetons `banc-`, membre pilote et 64 hexadécimaux. La casse d'un jeton `banc-` n'est examinée que sur le préfixe et le premier caractère suivant (motif de l'avis) : hors clé « membre », un jeton dont seule la suite porte une majuscule donne `banc`. `absent` ne prouve pas quel membre a servi : cette preuve vient des enveloppes et, en ligne, de l'exécution [NV].
- `materiel` en chaîne est admis quel que soit son texte (texte du graphe possible) ; il reste dans un conteneur comparé.
- Les formes du §1.2 viennent des définitions du dépôt ; leur égalité avec la base installée est [NV].

**Option A** (comptage antérieur sur les sources, [V] au mandat GR-D3, non rejoué) : 34 questions, 81 options, 3 options de 8 mots ou plus dans `Q-PJ-PENTE` et `Q-PJ-SABLE-VOL` ; aucune question de putting. **Le comptage indépendant de QUALYS n'a pas été fait** (action refusée) : ces comptes restent une mesure de DEVOS seul.

## 4. Chemin établi hors ligne

Références : appelant `preparation\K2\campagnes\workflow_appelant_campagne.json` (`132ea866…`, noté A) ; copie d'« Appels » `b84cd50c…33d9` (noté P ; une seule ligne de JSON, les numéros sont ceux du code du nœud) ; `outils\n8n_acces_commun.ps1` (N) ; `outils\campagne_commun.ps1` (O). La version en service de chacun est [NV].

### 4.1 Les cinq faits

| Fait | Constat [V sur pièce] | Où |
|---|---|---|
| 1. Cible de l'appelant = emplacement | **Vrai seulement pendant une fenêtre** : la cible est le paramètre `conducteur_id`, livré inexploitable. Au repos : `tldnCqO3wxXzB1Nx` [D `V2-TOUR-B` §2, `GR-ESS` §3]. Passage sur `7DOJ…` par `modifier` des paramètres, puis remise en état | A l. 30, l. 193 |
| 2. Un champ porte une chaîne courte jusqu'à la cible | Vrai : `message`, recopié sans changement ; `chaine` `["banc"]` | A l. 45, l. 131, l. 176 |
| 3. Un déclenchement, un appel | Vrai : une requête par tour, un item, appel en mode `once`, aucun `retryOnFail` | A l. 176, l. 187 à 211 ; O l. 255 à 268 |
| 4. Réponse sans réécriture bloquante | Vrai **si le banc rend la forme d'un conducteur** : « Mesurer » ne garde que des champs nommés ; `traces.v04` passe tel quel. Le relevé y est placé (`banc_d3`) | A l. 217, l. 268 |
| 5. Ni conservation ni recopie nouvelle | Vrai pour l'appelant (il ne voit que `BC-nn` et le relevé ; ligne de registre sans texte) et pour « Appels » (conservation coupée dans P). **Réserve : l'emplacement conserve ses exécutions, donc le CC-2 complet avec les textes du graphe**, et l'outil interdit de le couper | A l. 217, l. 444 à 451 ; N l. 1174 à 1179 |

La réserve du fait 5 corrige la version précédente de cette notice (« conservation de l'emplacement à couper ») : `modifier` et `publier` exigent `saveDataSuccessExecution` et `saveDataErrorExecution` à `all`. C'est la conservation déjà signalée pour les exécutions parentes (`SEC-GR-CHANTIER` §1) ; elle est à admettre ou non par SECURITY avant la fenêtre.

### 4.2 Transmission par « Appels » (P)

| Objet | Constat [V code, éprouvé hors ligne] | Nœud, ligne |
|---|---|---|
| `chaine[0] = banc` | **arrive à `C8…`** : `[...c.chaine, 'conducteur']` | « Préparer les appels » 15, 17 |
| `simulation` | transmise seulement sous la forme `{ "eos": "indisponible" }` en entrée ; `C8…` la reçoit en chaîne. Le candidat fait la conversion | « Préparer les appels » 23 |
| `parametres.causes: []`, `null`, absent ; valeurs mal formées | recopiés sans changement | « Préparer les appels » 37 |
| membre | `identite.membre_eos` ; vide, il serait remplacé par `banc-conducteur` | « Préparer les appels » 37 |
| `requete_id` | suffixé `:1` | « Préparer les appels » |
| `cc2.sources` en retour | `cc2` rendu entier s'il est conforme, sous `resultats[0].cc2` | « Lire la réponse » 69 à 73 ; « Résultats » 5 |

**Écart sur la copie** : sa liste d'appelants ne contient que `crSYXfMwpLb9zhEN`. L'admission de l'emplacement est postérieure [D D-181 ; cohérent avec `V2-TOUR-B` §3] : à relire sur un `lire` neuf avant la fenêtre.

### 4.3 Outil de campagne

La réponse d'un banc est acceptée aux conditions suivantes [V : `Get-Verification`, `Get-Cout`, `Test-CoutNonMesure` exécutés sur réponses inventées ; `campagne.ps1` lui-même non exécuté] : fichier de campagne avec `candidat_attendu` = `nils.banc.gr-d3@1`, profil `eteint`, `drapeaux_attendus_par_profil.eteint` = `[]`, sans `drapeaux_version_attendue` (O l. 313 à 330) ; coût rendu par « Mesurer » nul et connu (O l. 332 à 351) ; un scénario par cas, `message` = `BC-nn`, `prerequis` = `[]` (`campagne.ps1` l. 74, 75) ; pour 14 tours, `enveloppe_usd` d'au moins 0,315, sinon refus d'estimation (`campagne.ps1` l. 80 à 83) ; campagne présente dans la table de l'appelant et ouverte (A l. 30, 45). L'acceptation porte sur le transport : un cas refusé par le banc ou par `C8…` reste `ok` pour l'outil ; le verdict se lit dans `traces_v04.banc_d3`.

Si le banc échoue en erreur, « Mesurer » inscrit au registre un coût **estimé** (trois étapes aux bornes), sans dépense réelle (A l. 217).

### 4.4 Gardes de `n8n_acces` (lecture statique ; outil non exécuté)

| Garde | Candidat | N |
|---|---|---|
| E9, E11, E20 | nom au préfixe, types admis, noms uniques, ni `pinData` ni `staticData` | l. 1001 à 1033, 1120 à 1147, 1192 à 1218 |
| E10, E13, E14, E16, E19 | aucun credential, HTTP, table ni webhook | l. 1013, 1050 à 1089, 1189 |
| E12 | cible littérale `QsgMYbHgIoSNeYG2`, hors préfixe : admise seulement par la liste de cibles de la politique, **non lue** (dossier restreint) ; un `modifier` avec cette cible a réussi [D `V2-CHARGE` §3] | l. 1037 à 1049 |
| E15 | aucun fragment ni motif interdit : **aucune ligne à ajouter aux codes admis** | l. 921 à 940 |
| E17, E18 | réglages égaux à ceux de l'emplacement ; pas de nœud de paramètres | l. 1161 à 1187 |
| appelant (fenêtre) | seuls les paramètres changent : structure E19 égale à la référence ; cible conforme E8 | l. 723 à 752, 890 à 917, 1042 à 1045 |

## 5. Candidat de banc

`Appel du banc` → `Preparer le cas` → `Cas admis ?` → `Appels (banc)` → `Rendre le releve` (le refus saute l'appel). Seul `message` = `BC-01` à `BC-14` est admis, BC-10 excepté ; enveloppes embarquées ; au plus un appel à « Appels » ; aucun modèle, aucun credential ; `onError: continueRegularOutput` sur l'appel. Sortie : `{v, statut: ok|refus, traces.v04 {version, drapeaux vides, banc_d3 {cas, appel_emis, refus, resultats, releve}}, journal.appels: [], delta: []}`. Le relevé est une copie exacte de `releve_banc.js` (test W-03) : toute correction de l'un impose l'autre.

Chargement (non fait) : `modifier` de `7DOJzipKe6FNqAPJ` avec ce fichier, sans `-Suffixe` ; il remplace le conducteur chargé, à restaurer ensuite par `emplacement_7DOJzipKe6FNqAPJ_modifier.json` relu.

## 6. Ce qui manque pour exécuter

| Manque | Qui |
|---|---|
| Graphe installé : fidélité et L-2 conformes (état [NV] ici) | POSÉIDON, QUALYS |
| Publication de `C8…` (P-6, O-5) | SECURITY, HÉPHAÏSTOS |
| Qualification de ce lot ; fichier de campagne du banc ; attendus et BR | QUALYS |
| Avis banc (S4) : candidat, fenêtre et `modifier` de l'appelant, conservation dans l'emplacement, BC-10, BC-14, relevé | SECURITY |
| `lire` neufs : « Appels » (appelant admis), appelant, emplacement | HÉPHAÏSTOS |

**P-0 est caduc depuis D-266** [D `GR-ESS` §3] : la référence APP-3 `132ea866…` est rétablie.

## 7. Tests et reproduction

### 7.0 GR-D3-REL2

Node 22.22.3 : **48 réussis, 0 échec** [V] (les 47 cas précédents et le cas neuf `REL C-09 bis`).

- **Modification d'un test livré, décidée par ZEUS sur l'avis QUALYS `..\QUAL-GR-D3_W02.md` §1, voie (a)** : dans W-02, l'assertion « le texte du candidat ne contient pas `pilote` » est remplacée par le code exact de l'avis, et le titre par le sien. Le contrôle des enveloppes (égales à `cas_banc.json`, BC-10 absent) ne change pas. La voie (b) est refusée par l'avis.
- Casse des jetons (avis §2) : `JETON_PILOTE` insensible à la casse ; `JETONS_BANC` à la place de `JETON_BANC` ; fonction `ident()` sur les sept rendus de forme identifiant ; même changement dans la copie du candidat. `FORMES_PRESCRIPTION.id` inchangé.
- `REL C-09 bis` : jetons inventés `XX-PILOTE-YY` puis `XX-BANC-YY` dans les sept champs et dans `trace.erreur`. Aucun champ ne rend la valeur de `trace.erreur` : pour cet essai, seuls `membre` et l'absence de jeton dans le relevé sont contrôlés.
- C-01 à C-11 : non modifiés.
- Non rejoué : le script de comptage sur les sources (le cas de test `C-01 comptage` de la suite n'appelle que sa fonction, sur un graphe inventé).

### 7.1 GR-D3-REL (antérieur ; échec et contestation soldés par le §7.0)

Node 22.22.3 : **46 réussis, 1 échec** [V] (47 cas : 34 antérieurs, dont 33 réussis ; 13 neufs `REL C-01` à `REL C-11`, tous réussis). C-11 et C-12 ne sont **pas remplis** : W-02 échoue.

**Échec W-02, contestation à arbitrer (ZEUS).** W-02 exige que le texte entier du candidat ne contienne pas la chaîne `pilote`. Le mandat exige que le relevé, recopié à l'identique dans le candidat (C-11, W-03), détecte le jeton `pilote-…` (É-1, C-09). La seule occurrence dans le candidat est le motif de détection `JETON_PILOTE` ; les enveloppes embarquées restent égales à `cas_banc.json` et ne portent aucun membre pilote. DEVOS n'a ni modifié l'assertion ni découpé le mot pour qu'elle ne le voie pas. Voies possibles, à décider hors DEVOS : (a) restreindre W-02 aux enveloppes et nœuds hors copie du relevé ; (b) autoriser expressément une écriture du motif sans le mot contigu, W-02 inchangé.

Un premier passage des cas neufs a aussi échoué sur C-07 : la variante d'un caractère produite par le test était identique à la chaîne d'origine (lettre accentuée absente) ; générateur de variante corrigé dans ce cas neuf, attendu inchangé.

C-11, hors W-02 : seule la copie du relevé change dans le candidat (comparaison à la version `1AE26B01…`, reprise dans la suite par l'empreinte de la version réduite).

### 7.2 GR-D3-COR (antérieur)

Node 22.22.3 : **34 réussis, 0 échec** [V]. Un premier passage a donné 30 réussis, 4 échecs : une rangée inventée de BC-13 n'avait pas la forme de liste attendue pour `eos.exercices` (donnée d'un test neuf, corrigée). Attendus modifiés dans les tests existants : ceux que le mandat change (membre `banc-gr-q`, `questions_posees` de BC-06).

La chaîne appelant → banc → « Appels » → « Lire l'appel » et « Sortie » de `C8…` → retour → « Mesurer » est jouée en exécutant le code des nœuds lus sur pièce, avec rangées, tarifs et paramètres inventés. Le test lit la copie d'« Appels » à son chemin hors dépôt.

```
C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\preparation\GRAPHRAG\D3\tests\run_tests_d3.js
```

Non exécutés : n8n, base, SQL, nœud postgres de `C8…`, politique d'appel, nœud « Cas admis ? » (évalué par n8n seul), délais, `n8n_acces.ps1`, `campagne.ps1`, suites du conducteur. Ces tests ne valent pas recette.
