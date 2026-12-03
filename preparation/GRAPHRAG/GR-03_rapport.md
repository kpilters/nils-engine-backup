# GR-03 quinquies : `nils_reglages.note` chargée à NULL (E-QG-1, D-243)

POSÉIDON, 03/12/2026, mandat ZEUS. Local, aucun accès à une base, aucun commit. [V] vérifié dans cette mission ; [NE] non exécuté. **Le §Q4 du quater, conservé plus bas, est remplacé par le §Z3.**

## Z1. Résultat

- Refus E-QG-1 de `QUAL-GR.md` traité selon la décision de ZEUS : les trois textes sans source admise sont retirés, `note` est chargée à NULL.
- Contrôles ajoutés : C1 (essai et installation) lève « GR-A C1 : note de reglage non nulle. » ; fidélité, ligne « reglages : notes non nulles » (attendu 0), sans barre oblique inverse.
- Cinq scripts régénérés ; tests rejoués : **182 contrôles (176 + 6), 0 échec, code 0** [V] (régénération identique et contrôle de texte de `lire` compris).
- Aucun PostgreSQL n'a exécuté un script du lot [NE].
- **Toute la série est à requalifier** (QUAL-GR §0) : l'essai, l'installation et la fidélité changent d'empreinte.

## Z2. Différence bornée [V]

Comparaison ligne à ligne avec des copies dont les SHA-256 égalaient ceux du quater et de `QUAL-GR` §1.

| Fichier | Différences |
|---|---|
| `GR_A_essai.sql`, `GR_A_install.sql` | insertion dans `nils_reglages` : 2 lignes remplacées par 1 (`s.cle, s.valeur, null`, jointure des textes supprimée) ; 1 ligne C1 ajoutée |
| `GR_A_fidelite.sql` | 2 lignes ajoutées (contrôle et `union all`) |
| `GR_A_retrait.sql`, `GR_A_fermeture.sql` | aucune (mêmes SHA-256) |
| `generer_GR_A.ps1` | 4 lignes ajoutées (dont 1 commentaire), 2 retirées : `$notes` et ancienne insertion ; C1 ; contrôle de fidélité |
| `tests_statiques_GR_A.ps1` | 8 lignes ajoutées : 6 contrôles (aucun texte dans l'état ; insertion à NULL et refus C1 sur essai et installation ; ligne de fidélité) |
| `GR_A_etat_L1.json` | clé `notes_reglages` et ses trois textes retirés ; virgule de la ligne précédente |

Données JSON embarquées, texte des fonctions et md5 attendus : inchangés (aucune différence hors des lignes ci-dessus).

## Z3. Empreintes (SHA-256, octets) [V]

| Fichier (`preparation\GRAPHRAG\scripts\`) | SHA-256 | Octets |
|---|---|---|
| `GR_A_essai.sql` | `fa12b1f69f23f28060e8a3e6e1ebc2b89cbd7b841a1c4db8f9043ecabbbd6cc3` | 599451 |
| `GR_A_install.sql` | `46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9` | 575012 |
| `GR_A_retrait.sql` (inchangé) | `8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a` | 24593 |
| `GR_A_fidelite.sql` | `52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2` | 11022 |
| `GR_A_fermeture.sql` (proposé, inchangé) | `df0542ab719cb14a14b00582f59f5aa0a4e8853f0c79fd1310882510bbfc428a` | 10223 |
| `generer_GR_A.ps1` | `e428d870b9a95e2966bb0f20eb527df61b0b037865044c4f19179a2fec8df8ff` | 62003 |
| `tests_statiques_GR_A.ps1` | `04ddd0b8cd22f14ac26a7571a5426d076955beeff71564a99665e9c5501ba95c` | 17850 |
| `GR_A_etat_L1.json` | `ccc9181b4103b5b4c7a846eab909a7234966a86326fb87b46e42e747758e94e7` | 2558 |

`L-1_catalogue.md` non modifié. md5 des fonctions non recalculés. Fins de ligne : `.gitattributes` = `* -text` [V, outil Read] ; aucun retour chariot ni BOM dans les huit fichiers ; aucun réglage Git lu.

---

# GR-03 quater : `role_c8` établi et scripts du lot A régénérés (D-241)

POSÉIDON, 03/12/2026, mandat ZEUS. Local, aucun accès à une base, aucun commit. [V] vérifié dans cette mission ; [D] déclaré ; [NE] non exécuté. **Les §1, §4, §6 et la partie « droits de `C8…` » du §3 du ter, conservé plus bas, sont remplacés par cette section.**

## Q1. Résultat

- `role_c8` = `n8n_recette_eos`, `source_role_c8` = « SEC-GR-REVUE §1 ; D-088 ; INTERVENTION_KRIS_04 étape 2 (O-4) » : G0b ouverte.
- Cinq scripts régénérés ; tests rejoués : **176 contrôles, 0 échec** [V] (régénération identique et contrôle de texte de `lire` compris).
- C3 (essai, installation) : refus de toute lecture, table ou colonne, du rôle sur `kg_historique`, `kg_ontologie`, `conseil_secteurs`. Fidélité : un contrôle ajouté sur les mêmes trois tables (attendu 0). Aucun droit accordé sur elles (L-1 §4.1 : aucun droit direct sur `kg_ontologie` ni `conseil_secteurs` [D L-1]).
- Aucun PostgreSQL n'a exécuté un script du lot [NE].

## Q2. `GR_A_fermeture.sql` : PROPOSÉ, séparé

- Repli si `GR_A_retrait` refuse, après dépublication de `C8…`. Geste de Kris, après qualification QUALYS et revue SECURITY.
- Mêmes gardes G0, G0b, G1 ; F1 (huit tables, trois fonctions, trace GR-A) ; **11 retraits au seul `n8n_recette_eos`** (`EXECUTE` sur les trois fonctions de service, `SELECT` sur les huit tables accordées par le lot) ; F2 (droits effectifs fermés) ; F3 (`kg_reglage`, `nils_orch_etat` intactes) ; `commit`.
- Ne supprime ni ligne, ni table, ni fonction, ni politique ; `nils_poseidon_lecture` garde ses droits ; autres droits du rôle partagé non touchés. Le retrait reste applicable ensuite. La fidélité signalera alors des lectures et exécutions manquantes.
- Limites : ni inclus dans l'essai ni éprouvé [NE] ; aucun script de réouverture (les `grant` retirés sont ceux de l'installation, à relire si nécessaire).

## Q3. Différence bornée [V]

Comparaison ligne à ligne avec les versions du ter (copies dont les SHA-256 égalaient ceux du ter), après substitution de `gr_a_role_c8_non_etabli` par `n8n_recette_eos` (essai 38 occurrences, installation 34, retrait 7, fidélité 4 ; 0 restante).

| Fichier | Seules autres différences |
|---|---|
| `GR_A_essai.sql`, `GR_A_install.sql` | en-tête (l.2) ; G0b `if not false` devient `if not true` (l.21) ; C3 : 1 ligne remplacée par une boucle de 3 lignes sur les trois tables |
| `GR_A_retrait.sql` | en-tête (l.2) ; G0b (l.21) |
| `GR_A_fidelite.sql` | en-tête (l.3) ; 2 lignes ajoutées (contrôle et `union all`) |
| `GR_A_fermeture.sql` | nouveau |
| `generer_GR_A.ps1` | 55 lignes ajoutées, 3 retirées : liste des tables non lues, C3, bloc fermeture, contrôle de fidélité, sortie |
| `tests_statiques_GR_A.ps1` | 33 ajoutées, 5 retirées : fermeture dans les boucles, contrôles des trois tables et de la fermeture, variante « rôle non établi » |
| `GR_A_etat_L1.json` | 3 lignes sur 51 : `_lire` (l.2), `role_c8` (l.5), `source_role_c8` (l.6) |

Données embarquées, texte des fonctions et md5 attendus : inchangés (aucune différence hors des lignes ci-dessus).

## Q4. Empreintes (SHA-256, octets) [V]

| Fichier (`preparation\GRAPHRAG\scripts\`) | SHA-256 | Octets |
|---|---|---|
| `GR_A_essai.sql` | `c656ce957659176d91b13dd11d0ac1b098fb3e589a44e4119a2e4b5c240d9a76` | 599731 |
| `GR_A_install.sql` | `8e02f0da9afbca17aacf5fe4c937d67d1b646ab0ce769cbf45ca3c7c9ff23e78` | 575292 |
| `GR_A_retrait.sql` | `8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a` | 24593 |
| `GR_A_fidelite.sql` | `a909e3b9d8f4deda9fc85fab235f1c35d014351843f1c95b921fa5acc5546a1f` | 10863 |
| `GR_A_fermeture.sql` (proposé) | `df0542ab719cb14a14b00582f59f5aa0a4e8853f0c79fd1310882510bbfc428a` | 10223 |
| `generer_GR_A.ps1` | `d2e97c82e5723b44e95ca71fcbe0f24260eea643e8f9992e2dc335e3d027e575` | 61834 |
| `tests_statiques_GR_A.ps1` | `59563cef87c90a22b6c94fbf33489bfe6974dd1ca24acf6dc42aaed46859f5db` | 16752 |
| `GR_A_etat_L1.json` | `49a41c4801ee2f2e38dcf06f59f45afbb3dad7ef1c7afd54aa8c1d0ec0873573` | 2964 |

`L-1_catalogue.md` inchangé. md5 des fonctions non recalculés ; SHA-256 des cinq JSON non calculés (QUALYS, D-236). Fins de ligne : `C:\NILS\nils-engine\.gitattributes` porte `* -text` [V, outil Read] ; aucun fichier de ce nom à la racine de `depot_cartes`, non cherché ailleurs ; aucun réglage Git lu.

## Q5. Reste avant le geste SQL

QUALYS (dont cinq JSON, L-2), avis final de SECURITY sur ces empreintes, fusion ; condition O-5 sur le credential de `C8…` (SEC-GR-REVUE §1) ; B-d, B-e, B-f.

---

# GR-03 ter : intégration de L-1 dans les scripts du lot A (D-230, D-235, D-236, GO GR-A)

POSÉIDON, 03/12/2026, mandat ZEUS. [V] vérifié dans cette mission ; [D] déclaré ; [H] hypothèse ; [NE] non exécuté.

## 1. Résultat

- L-1 est intégrée (`l1_integree=true`), les quatre scripts sont régénérés, **137 contrôles statiques, 0 échec** [V].
- **Scripts non gelables en l'état** : `role_c8` reste vide (B-b non admis par SECURITY à ma connaissance). Essai, installation et retrait s'arrêtent à la nouvelle garde **G0b**.
- **Aucun PostgreSQL n'a exécuté un script du lot** [NE]. Aucune écriture, aucun commit.

## 2. Lecture de recette (une seule, catalogue)

- Motif : L-1 reformulait les définitions de contraintes (la garde compare le texte de `pg_get_constraintdef`) et ne donnait pas l'action à la suppression des clés étrangères référentes.
- `outils\pg_acces.ps1 -Agent POSEIDON -Operation lire -Cible EOS`, 1 appel, réussi, 10 lignes de catalogue [V] : contraintes de `kg_noeud`, `kg_ontologie`, `conseil_secteurs` et clés étrangères qui les visent. Aucune ligne de table, `kg_reglage` non interrogée. Journal du script : non relu.
- Empreintes de l'outil avant l'appel, identiques à celles de L-1 [V] : `pg_acces.ps1` `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` ; `pg_acces_commun.ps1` `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` ; `autorises.json` `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719`.
- Constats : les 7 contraintes de `kg_noeud` et la clé de `kg_ontologie` sont validées ; seule clé étrangère externe : `objectif_cellule_question_noeud_fkey`, sans action à la suppression ni à la mise à jour, non différable. `conseil_secteurs` n'est visée que par `kg_noeud`.

## 3. Intégration et écarts de L-1

Effet sur la structure : ajout de `kg_noeud.embedding` (`extensions.vector(1536)`) et de six colonnes à `kg_ontologie` ; aucune contrainte ni aucun index ajouté à ces deux tables.

| Écart | Traitement dans les scripts | À juger |
|---|---|---|
| E-1 `objectif_cellule` | G2 et R2 : clé étrangère référente exacte et présence du déclencheur `objectif_cellule_controle_t`. Retrait (R1) : arrêt si une ligne a `question_noeud` non nul (existence seule, aucune valeur affichée). Table jamais modifiée, jamais de `CASCADE`. Le déclencheur ne se déclenche pas au retrait | SECURITY : cette lecture d'existence. Si refusée, la retirer : la clé étrangère fait échouer le retrait entier |
| E-2 `s_npe` | installation : `kg_noeud` vide exigé ; retrait : message propre si `SYNTH-NPE-%`, et refus existant sur l'historique | consigne de ZEUS : aucun chargement (D-235). Une seule écriture NPE après installation laisse de l'historique et **bloque le retrait** ; repli : dépublier `C8…`. Fenêtre résiduelle très courte entre l'instantané et le verrou d'`ALTER TABLE` [H]. Propriétaire de `s_npe` non identifié |
| E-6 `extensions` sans `USAGE` | rien d'accordé ; le générateur refuse une fonction de service qui cite `vector` ; test : aucun ordre sur un schéma. `kg_marquer_doublon` rend la main avant `<=>` si `embedding` est nul [V texte] | effet réel en L-2 et au banc [NE] |
| E-7 `SELECT` hérité par `nils_poseidon_ecriture` | déclaré, non retiré. C3 : aucune écriture, aucune politique ouverte à `public` ou à ce rôle. Fidélité : 10 tables en `SELECT` attendues, 0 politique | SECURITY : `REVOKE` ou non |
| E-8 droits par défaut larges | `public`, `anon`, `authenticated` retirés des tables, séquences et fonctions ; `service_role` non modifié | réserve non bloquante de SECURITY |
| E-9 requête santé | branche `inutilise_90j` absente (déjà au bis) | QUALYS : figer |
| Secteurs insérés | trace des seuls codes insérés, en commentaire de `kg_lien` posé dans la transaction ; le retrait ne supprime que ceux-là, et **R1b** refuse une trace hors `putting`, `petit_jeu` | SECURITY : admettre ce moyen |
| E-3, E-4, E-5 | sans effet sur le lot A ; `kg_reglage` non touchée | `GR-02` §3 et §4.1 à actualiser |

Reste ouvert (D-236) : droits de `C8…` sur `kg_ontologie` et `kg_historique` (aujourd'hui non accordés).

## 4. `role_c8` (B-b)

`GR_A_etat_L1.json` : `role_c8` et `source_role_c8` vides ; le générateur écrit un rôle fictif et ferme G0b. Après admission par SECURITY de l'inférence `n8n_recette_eos` (ou geste K-b) : renseigner les deux champs, régénérer, relancer les tests, **nouvelles empreintes**. Le générateur refuse un rôle sans pièce et les rôles interdits.

## 5. `GR_A_fidelite.sql` par `pg_acces.ps1`

- La liste `autorises.json` ne concerne que `executer` (rôle d'écriture). `lire` ne la consulte pas : **aucune entrée à ajouter** [V code].
- La version du bis contenait une barre oblique inverse (`kg\_%`), refusée par `lire` (P9) [V code] ; remplacée par `starts_with`. Le texte régénéré passe la fonction de contrôle de texte de l'outil (`Test-PgTexteSql`, opération `lire`, hors connexion) [V test].
- Passage prévu en L-2, après installation [NE] : `& 'C:\NILS\nils-engine\outils\pg_acces.ps1' -Agent POSEIDON -Operation lire -Cible EOS -Requete ([System.IO.File]::ReadAllText('C:\NILS\nils-engine\preparation\GRAPHRAG\scripts\GR_A_fidelite.sql'))`
- À qualifier : le fichier à son empreinte (QUALYS, SECURITY), à régénérer après `role_c8` (sinon les contrôles du connecteur sont non conformes). Il n'appelle aucune fonction `kg_*` de service ; les cas de comportement de L-2 restent à figer, et l'appel d'une fonction par `lire` à admettre par SECURITY.

## 6. Empreintes (SHA-256, octets)

**Sorties** (`preparation\GRAPHRAG\scripts\`) [V]

| Fichier | SHA-256 | Octets |
|---|---|---|
| `GR_A_essai.sql` | `89874cf19878a93f4c8bccd08eeaa856f839e88a08c6bb3b7c44aef3970af430` | 599976 |
| `GR_A_install.sql` | `d0104ea60f77b5f8e8fde4837bd6c3b108e2b12e40f13e016c33785a86be3d7e` | 575505 |
| `GR_A_retrait.sql` | `8b2a35ffaa95b05cba88d001cbd78d45ac522c7872016eac83da5ca13c8075aa` | 24685 |
| `GR_A_fidelite.sql` | `0cd9abc3494dec5a3c91208f93520fa6c1d5484d06065330ca30c90cfd165d53` | 10580 |

**Entrées et outils du lot** [V]

| Fichier | SHA-256 | Octets |
|---|---|---|
| `scripts\generer_GR_A.ps1` (modifié) | `1574412d65c22ae514f5b5b39a903d88a2f4bc0e9e753f4d2961869bab074360` | 58683 |
| `scripts\tests_statiques_GR_A.ps1` (modifié) | `4561b7c4d9b24d7bac61b1166faacee0c257e1a5631bfe3fc8bdd9ce549d01e1` | 13714 |
| `scripts\GR_A_etat_L1.json` (modifié) | `6e1e7c62fed650a6c62173b267b1509e283adb0d32fead0fcc2d941900cf7054` | 2958 |
| `L-1_catalogue.md` (non modifié) | `34f6a118b8df930eec8499b26b493a02023b9bf444db41398445d038490d1a69` | 16556 |

Sources de `C:\NILS\depot_cartes\graphrag` (cinq JSON, six fichiers de fonctions) : **empreintes non calculées ici**. SHA-256 des JSON déclarés en `GR-02` §4.5, à vérifier par QUALYS (D-236) ; md5 des fonctions repris de la ligne 1 de chaque fichier, non recalculés.

## 7. Hypothèses

- Syntaxe et effet de tous les scripts : seul l'essai de Kris les éprouvera.
- Aucun droit de colonne sur `kg_ontologie` (non dit par L-1) ; la garde refuse s'il en existe.
- Les définitions de contraintes lues sous le rôle de lecture se rendent à l'identique sous `postgres` avec `search_path=public`.
- md5 de définition identiques en 17.12 (sinon comparaison du corps, prévue en C2 ; la fidélité les signalerait non conformes).
- L'éditeur SQL accepte environ 600 Ko.

## 8. Non exécuté

Essai, installation, retrait, fidélité ; L-2 ; lecture de lignes ; relecture du journal de l'outil ; contrôle `git` ; qualification QUALYS et revue SECURITY.

## 9. Écarts de ma mission

- Malgré la consigne, **une recherche de contenu depuis la racine du dépôt** (fichiers `*.md`, motif de numéros de décision, noms de fichiers seulement) : elle a donc pu parcourir `etudes\ATLAS-E02`, interdit ; seuls `DECISIONS.md` et sa copie sous `.worktrees` sont sortis.
- **Une recherche depuis la racine de `C:\NILS\depot_cartes`** (motif `objectif_cellule`, `graphrag` exclu par filtre) et une dans `graphrag\sql_deployes_eos` : aucun résultat, aucun contenu affiché ; je n'ai pas vérifié qu'elles n'ont parcouru ni corpus réservé ni migration bloquée.
- Aucun refus d'outil ni de garde.
