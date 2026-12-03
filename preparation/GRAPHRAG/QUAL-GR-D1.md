# QUAL-GR-D1 : qualification des deux nœuds `C8…` livrés par DEVOS (GR-D1)

03/12/2026. QUALYS, mandat ZEUS (GO GR-A, D-230, D-270 ; doctrine MAINT-01). Local, hors ligne : aucun n8n, aucune base, aucun modèle, aucun commit. Node épinglé `C:\NILS\outils-externes\node-v22.22.3\node.exe` seul.
Notation : [V] vérifié ici par exécution ou lecture ; [D] déclaré par une source ; [I] inféré ; [NV] non vérifié.

## Verdict : ACCEPTÉ (périmètre hors ligne du code des deux nœuds)

Les deux codes livrés sont conformes au contrat minimal de `GR-06` §1 sur tous les points éprouvés, ne corrigent que des écarts établis (O-4), restent compatibles avec `recopie_v04.js` inchangé, et ne portent ni identifiant de credential, ni hôte, ni contenu réel. Ce verdict ne vaut ni recette, ni banc D3, ni autorisation d'écrire dans `C8…` : aucun outil validé du dépôt ne permet cette écriture (§6).

## 1. Artefact qualifié (empreintes SHA-256 relevées au début et à la fin, identiques)

| Pièce | SHA-256 |
|---|---|
| `C8\noeuds\lire_appel_cc1.js` | `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` |
| `C8\noeuds\sortie_cc2.js` | `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314` |
| `C8\tests\run_tests_c8.js` | `a42317153967dbd60ee961eb9ba8f1b162bdcd4b7e307ff8da9872c9badd7709` |
| `C8\GR-D1_rapport.md` | `f284cf4470c4b9df8b11b13d7794e771883d15e36cead6d9b842dfff89351ef5` |
| `GR-06_conversation.md` (contrat) | `491051b723b954636a09cde377a264249771c7d47cc95b353767cd38484c68d6` |
| `CONVERGENCE_V2\CONTRAT_RECOPIE.md` | `c4ef00ae98da3ff7961917be4ac5b0655abf0545ae5cc3c1bf8b13531d4bb130` |
| `CONVERGENCE_V2\EOS-P0_lecture.md` | `12ffab18d0677de872c2c2bcab20294707f00ec528c8a7b72550912c0104ab11` |
| `recopie_v04.js` (module aval, inchangé ; égal à `GR-06` §0) | `8d4e5fab5e998dd88aca711d37a0131706cca7cc97c15b2666056458958756c3` |
| copie de lecture `C8GrPyxjt2ZQcyGs.json` (égale à `GR-06` §6) | `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8dab1e97ada1550c6` |

Code « avant » extrait de la copie par mon script [V] : CC-1 `dfd8259d…8448`, CC-2 `048ee8c4…57be`, égaux aux valeurs du rapport DEVOS. Différence relue ligne à ligne (`git diff --no-index`) : CC-1, une seule ligne de paramètres (G-5) et un commentaire ; CC-2, sources du graphe, prescriptions sans fiche, retrait de `actions` et `variantes`, `manques` en code. `eos.rechercher`, refus et pannes : code inchangé.

## 2. Cas et résultats

### 2.1 Rejeu des tests livrés (non repris des annonces)

- Avec la copie : **23 réussis, 0 échec** [V]. Sans la copie : 19 réussis, 4 non exécutés [V]. Égal à l'annonce.

### 2.2 Cas QUALYS indépendants : **40 réussis, 0 échec** [V]

Données inventées ; chaque texte du graphe porte une sentinelle unique de 10 mots. Formes de résultat tirées de `kg_consulter` dans `scripts\GR_A_install.sql` (lecture de la fonction seule).

| Thème | Cas | Résultat |
|---|---|---|
| Formes de `sources` | Q-S01 à S06 : question (une entrée), exercice (cause puis exercice), explication, rien à proposer, renvoi, `eos.exercices` (une entrée par exercice, ordre gardé) ; exactement quatre clés ; `publique` et `restitution_autorisee` à `false` booléen ; `id` code court sans espace ; `champs` noms `[a-z_]` ; non vide dès qu'un contenu est rendu ; aucune clé héritée (`nom`, `base`, `type`, `url`, `lu_le`) | conformes |
| Fermeture par défaut | Q-F01 à F03 : tout rendu `eos.*` non restituable pour le module ; témoin : droits forcés à `true`, restituable (le cas discrimine) ; `sources` perdues par l'appelant (absente, nulle, vide) : fermé | conformes |
| Module anti-recopie inchangé | Q-R01 à R04 : 8 mots repris de chaque texte (question, réponse proposée, cause, règle, nom d'exercice, consigne, variante, secteur, critère d'une liste) : repli, trace sans texte, codes au format court ; 7 mots : servi, `suites_6_7` compté ; reformulation : servie ; question recopiée dans `delta` `eos_diagnostic` : libellé fixe, identifiant gardé ; `passages_meta` issus des explications : retrouvés | conformes |
| `causes` vides (G-5) | Q-G01 à G05 : `[]` donne `'{}'` (tableau vide PostgreSQL après `nullif`, `::text[]`), appel valide ; absent, nul, `''` : NULL ; avec questions posées, lieu, index, matériel : autres paramètres intacts ; non vides, invalides, objet, nombre : inchangés ; sortie `sans_cause` : vide, aucun exercice, aucune source | conformes ; l'effet en base (`sans_cause` sur tableau vide) est lu dans la fonction gelée l. 19799 [V lecture], non exécuté |
| Texte hors conteneurs | Q-T01 à T03 : aucune sentinelle hors `resultat`, `explications`, `prescriptions`, pour toutes les actions, avec et sans fiche, et pour `eos.exercices` ; `actions` et `variantes` toujours vides | conformes |
| Motifs en clair | Q-M01, M02 : trois motifs `silence` de la fonction et le motif `sans_cause` : `manques` = code de l'action ; tous les `manques` (toutes sorties, pannes, refus) au format `[a-z_]` | conformes |
| Prescription sans fiche | Q-P01 à P05 : fiche nulle, absente, `{}`, consigne vide ou nulle : `partiel`, aucune prescription, `fiche_exercice_absente`, couverture `aucune`, sources gardées ; prescriptions non vides si et seulement si exercice avec fiche ; fiche partielle : champs absents nuls ; fiche complète : valeurs reprises sans réécriture ; `eos.exercices` sans aucune fiche : `partiel` ; liste vide : `vide` | conformes |
| Pannes | Q-E01 à E05 : délai, fonction absente, ECONNREFUSED, ENOTFOUND, 503, 429 : `indisponible` ; droit refusé, erreur inconnue, erreur en chaîne seule, message au premier niveau : `erreur` ou `indisponible` ; résultat absent ou nul : `erreur` ; aucun contenu, aucune source ; simulations seulement en banc | conformes ; voir constat C-1 |
| Refus et silence | Q-V01 à V03 : intention hors liste, symptôme mal formé, membre `pilote-…`, version, capacité : refus classé, aucune lecture ; `raconter`, `chiffres`, `autre`, symptôme inconnu : `silence` rendu vide, aucun contenu hors `resultat` | conformes |
| Non-régression contre la copie | Q-N01 à N04 : CC-1 identique sur 40 enveloppes sauf `causes: []` ; CC-2 identique pour `eos.rechercher`, refus, pannes ; `resultat`, `explications`, fiabilité, limites, conclusions et prescriptions (fiche complète) identiques ; défauts de la copie reproduits (sources sans droit ni `id`, question dans `actions`, prescription fabriquée sans fiche en `ok`, motif en clair) | conformes |

### 2.3 Sensibilité des cas QUALYS : 10 mutants des codes livrés, **10 tués** [V]

Droit à `true` (11 échecs) ; `publique` en chaîne (6) ; G-5 annulé (3) ; motif en clair (4) ; prescription fabriquée sans fiche (1) ; `nom` ajouté aux sources (7) ; question replacée dans `actions` (2) ; `ok` au lieu de `partiel` (2) ; cause sans entrée (4) ; source ajoutée sur `silence` (4).

### 2.4 Attendus et fichiers livrés

- Aucun attendu affaibli [V] : `git status` ne montre aucun fichier suivi modifié sous `engine`, `preparation\GRAPHRAG`, `preparation\CONVERGENCE_V2`, `preparation\K2`, `outils` ; les quatre livrables sont neufs. La seule tolérance des tests livrés (C-04 : liste vide rendue nulle dans les prescriptions) est un changement voulu, conforme à « champ vide omis ou nul ».
- Aucun identifiant de credential, aucun hôte, aucun contenu réel [V] : 0 des 7 valeurs sensibles relevées dans la copie (identifiants et noms de credentials, URL, hôtes, identifiants de webhook et de version) n'apparaît dans les quatre fichiers ; motifs génériques (URL, IP, courriel, JWT, `sk-`, `sbp_`, mot de passe) : aucun ; signalements écartés : un nom de fonction de 16 lettres (test) et les empreintes SHA-256 du rapport ; aucune suite de 6 mots commune avec les 2 646 valeurs de données de `GR_A_install.sql`.

## 3. Constats (non bloquants, explicites)

- **C-1, pour SECURITY (S2)** : sur panne, `trace.erreur` reprend 160 caractères du message de lecture (code inchangé, déjà signalé par DEVOS). Ce n'est pas un texte du graphe dans les cas éprouvés ; une erreur de conversion d'un attribut du graphe dans la fonction (par exemple un booléen ou un entier mal formé) pourrait en citer une valeur courte [I]. À trancher par SECURITY, hors écart O-4 de ce lot.
- **C-2** : `partiel` (exercice sans fiche) n'est pas mémorisé par le conducteur, qui exige `ok` [V lecture du candidat v0.4.2-r-rc] ; effet sur le parcours et la rédaction [NV]. Conforme au contrat (« erreur ou `partiel` »).
- **C-3** : `id` des sources non contrôlé au format court par CC-2 ; il vient des identifiants de nœuds de la fonction [I]. Hors forme, la trace de recopie l'écarte déjà.
- **C-4, défaut de test hors lot, pour ZEUS et ATHÉNA** : la suite gelée `run_tests_recopie.js` donne aujourd'hui 35/36 (preuve commitée : 36/36). Le cas en échec porte sur `CODES_E15_PROPOSES.txt` face à `CODES_ADMIS_E15.txt` lu sur `main`, pas sur le module (inchangé, cas RC verts). Non corrigé.

## 4. Outil d'écriture des deux nœuds dans `C8…` (lecture des outils seulement, aucun lancement)

**Aucun outil validé du dépôt ne le permet** [V lecture] :
- `appels_publier.ps1` (cible `C8…` admise) : le `PUT` recopie nom, nœuds et connexions **à l'octet de la lecture en direct** ; seuls des réglages changent (`New-PubliCorps`, `appels_publier_commun.ps1` l. 151 à 156 ; relecture l. 400). Aucun moyen d'y porter un code neuf.
- `n8n_acces.ps1 modifier` : périmètre limité aux workflows nommés `NILS ENGINE — …` et tagués `nils-engine` ; le nom de `C8…` n'a pas ce préfixe [V copie]. Refus attendu.
- `appels_lire`, `appels_ajouter_appelants` (cible fixée `Qsg…`), `campagne`, `pg_acces`, `reproduire_conducteur_v04` : sans objet.

Il faut un lot outil à qualifier (`GR-06` §1, O-4 ; D4) : écriture des seuls deux `jsCode`, empreintes « avant » contrôlées sur l'instance (`dfd8259d…`, `048ee8c4…`), sauvegarde dans un dossier désigné par ZEUS, relecture.

## 5. Non exécuté

n8n, base, SQL (`'{}'::text[]` et `sans_cause` réels), forme réelle des erreurs n8n, « Appels » (transmission de `sources`), banc D3, modèle, tours, suites du conducteur (hors `run_tests_recopie.js`). Indépendance : fonctionnelle (même compte Windows que DEVOS), pas technique.

## 6. Commandes (reproductibles)

```
N=C:\NILS\outils-externes\node-v22.22.3\node.exe
%N% preparation\GRAPHRAG\C8\tests\run_tests_c8.js C:\NILS\apports\APPELS\lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json
%N% <QUAL>\q_extract.js <copie> <QUAL>                       (empreintes « avant », extraction des deux jsCode)
git diff --no-index <QUAL>\avant_sortie.js preparation\GRAPHRAG\C8\noeuds\sortie_cc2.js
%N% <QUAL>\q_tests.js <lire> <sortie> engine\conducteur\V04_2R_RC\src\recopie_v04.js <QUAL>\avant_lire.js <QUAL>\avant_sortie.js
%N% <QUAL>\q_mutants.js <lire> <sortie> <QUAL>\mut   puis q_tests.js sur chaque mutant
%N% <QUAL>\q_fuites.js <copie> preparation\GRAPHRAG\scripts\GR_A_install.sql <4 livrables>
%N% <QUAL>\q_perimetre.js <copie>
```
`<QUAL>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\QUAL-GR-D1` (dossier temporaire de session, effaçable ; scripts à recopier sous mandat s'ils doivent être conservés).

## 7. Exécution et incidents (QUALYS)

- **Écriture accidentelle, réparée** : le lancement de `run_tests_recopie.js` a réécrit ses deux fichiers de preuve suivis (`engine\conducteur\V04_2R_RC\tests\PREUVES_TESTS_RECOPIE.json` et `.txt`). Rétablis par `git restore` à leur état commité ; `git status` propre ensuite [V]. Aucun autre fichier du dépôt écrit, hors ce rapport.
- **Dossier temporaire partagé** : dix mutants écrits d'abord dans un sous-dossier `mut` existant d'une autre mission (aucun fichier écrasé), puis déplacés dans `<QUAL>` ; ma boucle a aussi chargé par erreur deux scripts étrangers de ce dossier comme code de nœud dans mon banc : ils ont échoué à l'exécution, aucun effet constaté, contenu non ouvert. Une erreur de variables (PowerShell insensible à la casse) a faussé un premier passage des mutants ; le passage corrigé est celui du §2.3.
- Une recherche dans `GR_A_install.sql` a affiché une ligne de contenu réel d'exercice ; non reproduite ici.
- Aucun refus d'outil. `git config` non utilisé. G:, Hermes, `etudes\ATLAS-E02`, dossier restreint, corpus réservés, autres copies : non consultés. Fichiers de GR-Q1 non touchés.
