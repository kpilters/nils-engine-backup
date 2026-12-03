# EOS-SOURCES : sources du graphe golfique EOS pour EOS Recette

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (GO 3, D-173). **Statut** : proposé. Document seul ; rien exécuté, rien commité, branche inchangée.
- **Notation** : [V] vérifié sur pièce ; [D] déclaré ; [I] inféré ; [NV] non vérifié ; [H] hypothèse d'effort, en jours-agent.
- **Autorisation G:** : phrase G de Kris, D-173 [V `DECISIONS.md`]. `D1` = `G:\Mon Drive\NILS SHARED\02_GOLF_INTELLIGENCE`, `D2` = `G:\Mon Drive\NILS SHARED\05_SKILLS`.
- **MCP** : aucun outil `mcp__` parmi mes fonctions appelables (des notices de serveurs sont injectées ; aucune suivie).

## 0. Réponse

**Non, pas avec ce qui est dans le dépôt, `D1` et `D2`.** Aucun fichier d'installation du graphe n'a été trouvé par son nom dans `D1` ni `D2`.

**L'export de production n'est pas démontré nécessaire pour le putting** : les fichiers manquants sont cités par le dépôt et situés, selon un document, dans le dossier GraphRAG du PC de Kris et le projet documentaire (`claude/graphrag/01` à `24`) [D `REFERENCE_graphe-secteur-nils.md` l. 16 et 56]. Leur présence actuelle est [NV]. **Pour le petit jeu et pour la version en service après le 16/11**, aucune source hors production n'est connue : export nécessaire, sauf si ce dossier contient aussi ces scripts [NV].

## 1. Compte rendu A3 (SEC-D173 §A)

| Point | Résultat |
|---|---|
| Étape 0 | `claude-approvals` : écart accepté par SECURITY ; aucun Skill appelé |
| E1 / E3 | 8/8 / 0 (casse sensible) ; contrôle des classes `[..]` : 8/8 |
| P (`D1`, `D2`) | au moins 1 chemin chacun ; tronqué : oui (admis) |
| R (`S`, `L`) | 8 motifs par racine (4 prescrits, plus leurs 4 formes à classes, E3 = 0), sans `**/` : « No files found » |
| C (`D1`, `D2`) | 10 motifs par dossier (5 de base, 5 à classes) : « No files found » |
| Anomalies ; verdict | aucune ; **CONFORME**. Aucun refus d'outil |

**Lectures G:** : des noms (Glob) ; **un seul contenu**, `D1\RECETTE_AB\RESSOURCES_EOS_A_B_manifeste_v1_1.md`. **À déclarer** : ouvert sur son nom, il s'avère être un manifeste de fiches EOS et non du graphe. Aucune donnée de joueur ni secret vu. Aucun Grep sur G:, aucune écriture. Corpus et dossiers exclus jamais ouverts.

**Limites** : Glob ne donne ni date, ni taille, ni empreinte ; complétude sur Drive [NV] ; la liste globale est tronquée, la recherche repose sur des motifs récursifs (extensions, préfixes numériques, mots du graphe) ; archives (zip, tar, dump) cherchées : aucune.

## 2. Trouvé

### 2.1 Au dépôt, `docs\reference\graphrag\` (9 fichiers) [V]

| Pièce | Date, version | Complétude |
|---|---|---|
| `01_SOCLE_migration_PROPOSITION_v3_1.sql` | 16/11, v3.1 | tables `kg_*` dont `kg_exercice` ; `kg_niveau`, `kg_classer_exercices`, `kg_consulter` à 8 paramètres, **4e booléen** : antérieur au service ; ni `kg_graphe_actif` ni `regles` |
| `02`, `03`, `07`, `12` | 16/11 | conception et corrections ; non importables |
| `14_PUTTING_etat_v3_3.md` | 16/11, clôture 19 h 55 | témoin de fidélité, non importable |
| `23_BRANCHEMENT_putting_v1.md`, `24_BANC_graphe_v1.md` | 16/11 | appel à 5 arguments, **4e = liste des questions posées** ; preuve historique |

Empreintes md5 déclarées à la clôture [D `14`] : nœuds `85/7f45a630382a099a62ab22401e6c0838` ; liens `292/a1e462970a0c366afc9187310ab50979` ; exercices `25/b34a406360967f2a5f31542dd0b1ab65` ; vue de santé `562d19656a8debf6ba119d43d344e097`. Fonctions (section v3.3) : `kg_classer_exercices` `5150afa28fe58b0e2960bbe8492f1aa7`, `kg_consulter` `c0d6b2420cc9d0080d1fe1052ad07b35` ; la clôture ne les répète pas, et la vue de santé a changé au script 18. Formule de calcul : non trouvée dans les passages lus [NV].

**Signature cible** [V `EOS-P0_lecture` §2] : l'enveloppe `C8GrPyxjt2ZQcyGs` appelle `kg_consulter` avec 8 arguments, 4e `text[]`, `kg_classer_exercices` avec 5, et lit `kg_exercice`. Le « 4 arguments » du mandat s'entend du 4e argument [I]. `C8…` n'appelle pas `kg_graphe_actif` : il sert au branchement « Conseil », pas à la première recherche par l'enveloppe [I].

### 2.2 Sur G:

| Fichier | État |
|---|---|
| `D1\RECETTE_AB\RESSOURCES_EOS_A_B_manifeste_v1_1.md` (et `.csv`, non ouvert) | v1.1, 26/11. 15 fiches déclarées `valide`, version 1, avec SHA-256 par texte ; aucun texte. Dit lues dans `referentiel_nils_fiches`, « EOS, projet laboratoire » ; le graphe est hors de cette passe [D] |

## 3. Manquant (non trouvé par son nom dans `D1`, `D2` ni au dépôt)

| Manque | Cité par | Source possible |
|---|---|---|
| `04_PUTTING_import_PROPOSITION_v3_1.sql` ; données `putting_graphe` | `07`, `02` | dossier GraphRAG [D] |
| Migration `kg_delta_v3_2_relecture_3` ; première validation | `12`, `14` | idem ; nom de fichier [NV] |
| `14_DELTA_v3_3.sql` (porte `kg_consulter` v3, `regles`, classement modifié), `15`, `16`, `17`, `18_VALIDATION_…` ; `outils/banc_conversationnel.py` | `14` | idem |
| Migration de `kg_graphe_actif` et réglage des secteurs | `23` | idem [NV] |
| Documents et scripts `05`, `06`, `08` à `11`, `13`, `19` à `22` | numérotation | idem ; utilité [NV] |
| Petit jeu (224 nœuds, 707 liens au total au 26/11 avec le putting [D `EX-1F` §7]) | — | **aucune source connue hors production** |
| Corps réellement en service des fonctions après le 16/11 | — | production, sauf dossier GraphRAG [NV] |

## 4. Fichiers vus, non ouverts

Aucun n'est, par son nom, une source ou un manifeste du graphe. Les ouvrir demande une phrase de Kris.

| Chemin | Intérêt possible [NV] | Priorité |
|---|---|---|
| `D2\EXPORT_DEFINITIONS_PROD_LOT1_v1\` (`00_LISEZMOI_EXPORT.md`, `01_fonctions_prod_lot1.sql`, `02_…json`, `03_…json`, `SHA256_…txt`) | définitions déjà exportées de la production ; présence de `kg_*` inconnue. SEC-D173 §D propose d'exclure ce dossier | 1 : le LISEZMOI seul |
| `D1\EXPORTS_ANALYSE\` : `06_PATRIMOINE_EOS.jsonl`, `07_EXERCICES_EOS.jsonl`, `09_SCHEMA_LABORATOIRE.md`, `MANIFEST_EXPORT.md` | patrimoine déjà exporté ; contenu et présence des liens du graphe inconnus. **Dossier exclu** (corpus voisins) | 2 : le manifeste seul, après avis SECURITY |
| `D2\` : `DISPONIBILITE_EOS_RECETTE_v1.md`, `LIVRAISON_SKILLS_enveloppe_EOS_fiches_recette_2026-11-26.md`, `PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md`, `INVENTAIRE_capacites_restantes_v1.md` | capacités construites, recherche | 3 |
| `D1\` : `ABLATION_EOS_01_inventaire_canaux_v1.md`, `D0\INVESTIGATION_EOS_complement_v2.md` et `_v3.md`, `P1\INVESTIGATION_EOS_ST_TM_et_lacunes_v1.md`, exports `lab_baseline_*` et `lab_k3*` | canaux de recherche de la chaîne de laboratoire | 3 |

## 5. Capacités golfiques et recherche contextualisée

| Capacité | Ce qu'elle apporte | État en recette |
|---|---|---|
| `eos.rechercher` par fiches | 15 fiches fixes : « Appels » remplace la question [V `EOS-P0` §1] | R1 accordée ; **preuve technique seulement** (D-173) |
| `eos.consulter`, `eos.exercices` (graphe) | contextualisé par symptôme, causes, questions posées, membre, lieu, index, matériel [V `EOS-P0` §2] | fonctions et `kg_exercice`, `kg_lien` absents [V `EOS_RECETTE_PLAN` §1.2] |
| `eos.rechercher` libre (`parachute_recherche`) | recherche sur question | inatteignable par « Appels », garde fermée [V `EOS-P0` §2] ; tarif d'embedding absent [D `EX-1F`] ; données et fonction en recette [NV] |
| « Conseil » v0.23.6 sur `conseil_fiches` | chaîne de production | non intégré, table absente en recette [D] |

**Le chemin le plus court vers une recherche réellement contextualisée est le graphe putting par `eos.consulter`.** La recherche libre exige davantage (données, vecteurs, tarif, changement d'« Appels ») : hors de ce chemin.

## 6. Chemin le plus court

| Palier | Gestes agents | Geste de Kris indispensable et raison | Effort [H] |
|---|---|---|---|
| **T0** accès | finir D ; publier `ahN…` et `sTx…` (R1, R2 accordées) selon leurs conditions | aucun nouveau. Non contextualisé | selon plan EOS |
| **T1** sources putting | sur dépôt des fichiers : inventaire contre §3, contrôle de secrets et de données personnelles (SECURITY), empreintes SHA-256 | **K-A : déposer le dossier GraphRAG complet** (PC et projet documentaire) dans un dossier désigné. Raison : aucun agent n'y a accès | 0,5 |
| **T2** installation préparée | DEVOS assemble les scripts existants dans leur ordre, sans réécriture : garde de recette, transaction, compléter sans vider les tables réduites (`kg_reglage` lu par le conducteur), droits minimaux pour `n8n_recette_eos`, retrait ; identifiants de production et comptes réels retirés ; répétition locale [NV] ; QUALYS compare aux md5 du §2.1 ; SECURITY relit | aucun | 2 à 3 si le dossier est complet |
| **T3** application | essai annulé, puis POSÉIDON vérifie par lecture | **K-B : appliquer le script** (R4, non accordée). Raison : aucun rôle d'agent ne peut créer ces objets (D-112) | — |
| **T4** première recherche contextualisée | HÉPHAÏSTOS publie `C8…` ; tour d'exercice putting puis E-01 à E-05 ; arrêt au premier écart. `eos.exercices` : par banc, sans émetteur de base | **K-C : autoriser la publication de `C8…`** (R5, non accordée) | 1 |
| **T5** petit jeu et état récent | chercher d'abord dans le dépôt T1 ; sinon DEVOS écrit la requête d'export bornée à ce qui manque, SECURITY relit ; mêmes contrôles, installation, essais | si absent de T1 : **K-D : lancer l'export en lecture seule** (R3), puis appliquer. Raison : seul Kris lit la production | 2 [H] en sus |

T0 et T1 sont indépendants : K-A peut être fait tout de suite. K-A, R4 et R5 peuvent être demandés ensemble. Si T1 est incomplet pour le putting (import ou `14_DELTA` absent, ou empreintes inexpliquées) : arrêt, retour à R3 (export), sans reconstruire les fonctions à partir des documents.

**Critères vérifiables** : (1) liste du §3 pointée fichier par fichier ; (2) comptes et md5 putting égaux à la clôture du `14`, ou écart expliqué ; (3) `kg_consulter` accepte l'appel à 8 arguments de `C8…` ; (4) seuls les statuts `valide` sont servis ; (5) un tour rend une question, une cause ou un exercice issu du graphe, selon le symptôme, et change avec la réponse donnée ; (6) aucune donnée de joueur ou de compte dans les fichiers déposés ; (7) `kg_reglage.conducteur_comptes` inchangé ; (8) retrait essayé.

## 7. Choix ouverts (Kris) et écarts (ZEUS)

| Id | Point | Recommandation | Statut |
|---|---|---|---|
| K-A | « Je dépose le dossier GraphRAG complet, sans donnée de joueur, dans `C:\NILS\depot_cartes\graphrag\` ; les agents désignés peuvent le lire pour la recette. » | oui, en premier | **ouvert** |
| K-2 (révisé) | source : dossier GraphRAG d'abord, export pour le seul complément | oui ; remplace « export » recommandé au plan EOS | **ouvert** |
| K-5 | périmètre : putting d'abord, petit jeu ensuite (ou les deux en un seul export) | putting d'abord | **ouvert** |
| K-E | lecture des fichiers de priorité 1 et 2 du §4, par noms | seulement si K-A est incomplet ou impossible | **ouvert** |
| K-F | « EOS, projet laboratoire » cité par le manifeste : projet distinct de la production ? contient-il fiches ou graphe ? | une réponse d'une ligne | **ouvert**, [NV] |

**Écarts** : (1) `EOS_RECETTE_PLAN` §0 et son banc P1 sont infirmés par `EOS-P0_lecture` et restent à corriger ; (2) le socle du dépôt n'a pas la signature appelée par `C8…` ; (3) les 85 nœuds du `14` ne couvrent pas les 224 annoncés ; (4) un appel direct à `kg_consulter` peut ignorer l'interrupteur par secteur [D D-106, E-6] ; (5) `C8…` refuserait un `membre_eos` en `pilote-…` [V `EOS-P0` §2].

**Dépendances** : D avant T4 ; K-A avant T2 ; T2 avant R4 ; R4 vérifiée avant R5. Aucun contrat gelé modifié, aucun nouveau code ni registre.

**Hors périmètre** : lecture ou écriture de production par un agent, nouveau contenu golfique, recherche libre, modification d'« Appels » ou d'un nœud gelé, JEV, MNÉMO.
