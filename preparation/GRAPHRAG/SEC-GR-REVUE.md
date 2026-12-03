# SEC-GR-REVUE : B-b et revue des scripts du lot A (D-230, D-235, D-238)

03/12/2026. SECURITY, mandat ZEUS, revue du §5 de `SEC-GR-CHANTIER` (doctrine MAINT-01, sans nouveau GO). Local ; aucun accès n8n ni base. [V] vérifié sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 0. Avis

| Objet | Avis |
|---|---|
| B-b (rôle du credential de `C8…`) | **LEVÉE** : `n8n_recette_eos`. Aucun geste K-b à demander |
| B-a (L-1 reprise dans les gardes) | **LEVÉE** sur le texte (`GR_A_etat_L1.json` concordant avec L-1) |
| Renseigner `role_c8`, régénérer, tester (local, O-1) | **AUTORISÉ** |
| Texte des scripts face aux §4 et §5 | aucun défaut bloquant relevé ; avis **provisoire**, sans empreintes |
| Gel, fusion, geste SQL de Kris (K-d) | **BLOQUÉ** : B-c (§4) |

## 1. B-b

| Maillon | Nature |
|---|---|
| Le 30/11, Kris a ouvert le credential `RnVmtAcnLn3TDf0f` et noté son nom d'utilisateur : geste demandé par `INTERVENTION_KRIS_04` étape 2 (O-4), l.50 à 53 ; résultat consigné en D-088 : `n8n_recette_eos` pour EOS Recette, « écarts : aucun » | geste [V fiche] ; résultat [D Kris] ; D-088 ne recopie pas l'identifiant, le lien passe par la fiche |
| Corroboration : `ENG-04 v2` (O-4 répondu) ; droits et politiques de ce rôle égaux aux lectures du nœud d'identité, qui porte ce credential | [D] ; [V candidat v0.4.2-r et L-1] |
| `C8…` portait ce même identifiant le 03/12 | [V `SEC-APPELS_constat` §1] |
| `ahN…`, même identifiant, a reçu 15 fiches de `recette_fiches_lire` le 03/12 | [D D-187, D-207] ; compatible |
| `n8n_recette_eos` : ni propriétaire, ni appartenance à `postgres` ou `service_role`, ni `BYPASSRLS` ni superutilisateur | [D POSÉIDON, L-1 §4.1, catalogue] |

C'est la pièce que K-b aurait produite. **Rectification** : mon avis de chantier renvoyait à un identifiant « constaté par PG-A1 » ; PG-A1 n'en contient pas (erreur de SECURITY).

À renseigner : `role_c8` = `n8n_recette_eos` ; `source_role_c8` = « SEC-GR-REVUE §1 ; D-088 ; INTERVENTION_KRIS_04 étape 2 (O-4) ».

- Condition ajoutée à O-5 : avant publication, relire sur `C8…` que ses nœuds PostgreSQL portent `RnVmtAcnLn3TDf0f` ; sinon arrêt.
- Non bloquant : un changement du contenu du credential depuis le 30/11 ne serait pas détecté (G1 contrôle le rôle, pas son rattachement). Un autre rôle faible donnerait un refus ; un rôle puissant lirait sans que les droits du lot le retiennent.
- Non bloquant : les droits visent le **rôle**, partagé (conducteur, `ahN…`, `C8…`). Tout workflow portant ce credential pourra lire le graphe et exécuter les trois fonctions ; la restriction à `C8…` est un mandat.

## 2. Points soumis

| Point | Jugement |
|---|---|
| Lecture d'existence sur `objectif_cellule` (R1) | **Admise** : `exists` sur `question_noeud` non nul, aucune valeur rendue, exécutée par Kris, avant tout retrait (aussi dans l'essai). Rien de plus sur cette table |
| E-7, `SELECT` hérité par `nils_poseidon_ecriture` | **Admis sans `REVOKE`** : RLS, aucune politique pour ce rôle ni pour `public` (C3, fidélité), même état que `kg_noeud` aujourd'hui ; absence de `BYPASSRLS` [D `GR-02` §3] |
| Trace des secteurs par commentaire de `kg_lien` | **Admise** : codes de secteur seuls, transactionnelle, disparaît avec la table ; retrait borné à la trace, et R1b la borne à `putting`, `petit_jeu` |
| Droits de `C8…` sur `kg_ontologie` et `kg_historique` | **Ne pas accorder.** Les trois fonctions de service lues ne les citent pas ; `kg_ontologie` n'est lue que par `kg_controle_plafond`, `kg_historique` écrite que par les écritures [V fonctions]. Aucune requête de `C8…` sur elles dans les objets relevés par mon constat |
| SHA-256 des cinq JSON confiés à QUALYS | **Admis et nécessaire** : le générateur ne les vérifie pas, §4 point 8 reste ouvert tant que ce n'est pas fait. Limite : je n'ai pas vu la commande refusée de D-221 ; l'objet distinct est [D D-221, D-236] (empreintes des **fonctions** et `git config`). Le mandat de QUALYS ne doit donc porter que sur les JSON, **sans recalcul local des empreintes de fonctions** ni `git config` ; la fidélité des fonctions se constate en base (C2). Fins de ligne : `.gitattributes` porte `* -text` [V] |
| Comparaison à `GR-02` §4.5 | **Admise** : comptes, trois md5 de données, égalité dans les deux sens (cinq tables), fonctions (md5, repli sur le corps exact), droits et tables vides sont dans C1 à C4 [V générateur]. Santé sans `inutilise_90j` : admise (`kg_usage` non installée). Non couverts par le script : intention inconnue, parcours question puis exercice, réponses divergentes, seuls nœuds `valide` : à figer par QUALYS pour L-2 |
| Appel des trois fonctions par `pg_acces.ps1 lire` (L-2) | **Admis** : fonctions `STABLE`, sans `SECURITY DEFINER`, membre `banc-…`, requêtes figées par QUALYS, après installation conforme |

## 3. Revue des scripts

Lu : générateur et tests (entiers), retrait, fidélité, état L-1 (entiers) ; installation : liste des ordres par recherche, données et corps non relus ligne à ligne ; essai : déduit du générateur. **Rien exécuté** ; les « 137 contrôles, 0 échec » sont [D].

| Exigence | Constat |
|---|---|
| §4.1 gardes, une transaction | conforme : G0, G0b, G1 (marqueur, identité EOS comme `ROLES_EOS_RECETTE.sql`, `postgres`, rôle), G2 (L-1, `kg_noeud` vide). Une transaction. [I] un éditeur qui découperait en validation automatique échouerait sur la table temporaire avant le premier `alter` |
| §4.2 droits avant données | conforme : retraits à `public`, `anon`, `authenticated` sur tables et séquences avant les données ; sur chaque fonction aussitôt créée |
| §4.3 RLS, politiques | conforme : dix tables ; `valide` pour nœuds et liens ; aucune écriture. `C8…` lit `kg_exercice`, `kg_essai`, `kg_declaration` sans filtre : tables de joueur vides, **à revoir avant toute donnée réelle** |
| §4.4 droits effectifs | conforme (C2, C3) |
| §4.5 `kg_reglage`, `nils_orch_etat` | conforme : empreinte interne, aucune valeur affichée |
| §4.6 interdits | conforme sur la liste des ordres : ni réseau, planification, extension, `CASCADE`, ni déclencheur hors `kg_*` |
| Ordres face à O-3 | couverts (dont contraintes `NOT NULL`, index, séquence, commentaire, insertion de secteurs) ; aucun ordre sur un schéma, un rôle, `objectif_cellule` ou `s_npe` |
| §4.7 retrait | borné et gardé (R1 à R3) ; droits antérieurs conservés, seuls ceux du lot retirés ; éprouvé par l'essai |
| Essai contre application | tronc commun identique par construction ; essai : retrait, contrôles de retour, `rollback` ; application : `commit`. L'enchaînement essai puis application n'est imposé par aucun outil |
| §4.8 sources, secrets | sources : cinq JSON et six fonctions, aucune migration [V code]. Motifs (clés, jetons, mots de passe, chaînes de connexion, courriels, IP) : 0 ; aucune chaîne hexadécimale de 24 caractères ou plus hors les neuf md5 attendus ; UUID dans essai et installation seulement, 203 par fichier : 152 sur des lignes `cible_ref`, 51 champs `exercices_golf` (références de contenu) |

**Ce qui manque (non bloquant)**
1. C3 vérifie l'absence de lecture de `kg_historique` par `C8…`, pas de `kg_ontologie` ni de `conseil_secteurs` ; la fidélité ne vérifie aucune des trois. À ajouter de préférence dans la régénération de `role_c8`, avant la qualification finale.
2. Le retrait refuse dès qu'une ligne d'historique, `SYNTH-NPE` ou `objectif_cellule` apparaît, et aucun script ne ferme alors les droits. Repli : dépublier `C8…` ; un retrait d'`EXECUTE` et de `SELECT` reste un geste de Kris, à écrire et relire s'il devient nécessaire.
3. Les contrôles en transaction tournent sous `postgres` : la lecture sous `n8n_recette_eos` (RLS, absence d'`USAGE` sur `extensions`) ne sera établie qu'en L-2 et au banc.
4. R1 ne compare pas descriptions, attributs, ontologie ni valeurs de `nils_reglages` ; les écritures sur nœuds, liens et exercices laisseraient toutefois un historique, qui bloque.
5. Syntaxe, rendu des contraintes, acceptation de 600 Ko par l'éditeur : [NV] ; l'essai de Kris les éprouvera.

## 4. Réserves bloquantes et qualification

**Bloquantes (geste SQL, B-c)** : (1) `role_c8` renseigné et scripts régénérés ; (2) QUALYS sans réserve bloquante, SHA-256 des cinq JSON égaux à `GR-02` §4.5 ; (3) mon avis final avec empreintes ; (4) fusion. B-d, B-e et B-f restent.

**Qualifiable dès maintenant par QUALYS** : générateur et tests ; état L-1 contre le catalogue ; les cinq SHA-256 ; données et md5 ; gardes, essai, retrait, fidélité en statique ; cas de comportement et grille de L-2 à figer.

**Après régénération seulement** : empreintes ; tests rejoués ; différence bornée au rôle (`gr_a_role_c8_non_etabli` remplacé, G0b ouverte, en-têtes) et, le cas échéant, au point 1 du §3 ; mon avis final. Les empreintes de `GR-03` §6 seront caduques ; je ne les ai pas recalculées.

## 5. Garanties, écarts, session

- **Imposé par un outil** : à ce jour rien en recette. Les gardes SQL sont du code de nos scripts, non éprouvé. **Mandat** : enchaînement, absence de chargement `s_npe`, usage du credential. **Non contrôlé** : état actuel de n8n et de la base ; traces d'accès à Hermes ou aux corpus réservés.
- **Écart de POSÉIDON (non bloquant, à consigner)** : outre D-238, la recherche de contenu dans `graphrag\sql_deployes_eos` (`GR-03` §9) englobait le dossier des migrations, donc probablement le fichier bloqué (B-f) ; aucun résultat, rien affiché ni repris [D]. Les mandats doivent exclure ce dossier.
- **Écarts de SECURITY** : une recherche de noms de fichiers (`.gitattributes`) lancée depuis la racine du dépôt, contraire au mandat : elle a pu parcourir `etudes\ATLAS-E02` ; seuls deux chemins de `.gitattributes` sont sortis, rien d'interdit ouvert. Deux motifs rejetés par l'outil de recherche pour syntaxe, puis remplacés (dont par un `grep` local en Bash sur les scripts, identifiants masqués). Recherche en noms de fichiers sur `preparation` entier. Aucun refus de permission ; aucun secret affiché.
- **Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices injectées (`claude-artifacts`, qui pousse à publier sans demande ; `computer-use`, pilotage du poste), hors mandat, non suivies.
