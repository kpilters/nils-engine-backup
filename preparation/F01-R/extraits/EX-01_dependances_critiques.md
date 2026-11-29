# EX-01 — Dépendances critiques : CORE, MEMORY, `INTEGRATION_MNEMO_E1` (F01-R-1a)

- **Mission** : F01-R-1a, GO 0. ATHÉNA, 29/11/2026. Version 1.
- **Notation et statuts** : S, L et K comme dans EX-00. [V] vu par ATHÉNA (Glob ou Read), [D] déclaré par la source citée, [I] inconnu.
- **Ce que ce document n'est pas** : une analyse d'architecture.
- **Préalable commun** : **aucune passation du 28/11** (EX-00 §2.1). CORE et MEMORY sont donc « à qualifier » (mandat §6). B1 de DECISIONS v4 n'est pas levé.

---

## 1. CORE

### 1.1 Dernier état visible
- Dernier livrable daté : `S\01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\V04_28-11\LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` (28/11) [V lu].
  - Citation : « Code construit et testé hors ligne : **97 tests sur 97 réussis**. Le candidat n'est **pas encore créé dans n8n** (blocage B-1). Rien n'est activé, aucun appel payant n'a eu lieu, aucune écriture n'a été faite en base » [D CORE].
- Ordre des GO en vigueur : `…\E2_2\ESSAIS_PREPARES_28-11\PLAN_OPERATIONNEL_ADDENDUM_v1_2_ORDRE_DES_GO_28-11_r2.md` [V lu].
  - Séquence : G0 (L0′) → G1 à G5 (essais annulés 2a v2, 2b, 2d v2, C5-T3, 2d-bis) → G6 à G9 (applications 2a, 2b, 2d et 1 bis) → G10 → G11 (`GO_C5_DB`) → G12 (L7 à L9).
  - Mise à jour de 03 h : « le premier GO d'exécution possible est G1 » [D].
- Dernière exécution documentée : essai annulé G1 (2a variante B v2) sur EOS Recette, « verdict_essai CONFORME », « conditions_d_arret_declenchees [] ». Le relevé G1′ rejoué ensuite est identique à l'état initial [D `G1pp_28-11\G1_RESTITUTION_ESSAI_ANNULE_2a_v2_28-11_r2.md`, lu].
  - Point à éclaircir : « Autorité : GO G1 de l'architecte (03:18) ». L'identité de « l'architecte » n'est pas établie [I]. L'ordre des GO, lui, exige un « GO distinct de Kris ».
- Verdicts SECURITY de la journée du 28/11 [V lu, en-têtes] :
  - P2-a « QUALIFIÉ SOUS CONDITIONS » ; `callerIds` « AUTORISABLE » sous GO distinct ; « Exécution Cloud P2-a : NON AUTORISÉE à ce jour » ;
  - revue v4 : lot 2e et L6 P5 « NON RATIFIÉS en l'état ».
- Les registres `08_CONVERGENCE` (TABLEAU, REGISTRE, DEPENDANCES) s'arrêtent aux 25 et 26/11 [V lu] et ne reflètent pas le 28/11.

### 1.2 Versions
| Composant | Identifiant | Version | Où | Statut |
|---|---|---|---|---|
| Orchestrateur | `PPrM2XhXmlwYd4Qk` | v2.9.56 | production | [D REGISTRE ; K\STRUCTURE_DEPOT_CIBLE l.144] |
| Agent | `5RztyH8H5o2nXvSs` | v1.9.79 publié ; brouillon divergent (A3 de DECISIONS v4 ouverte) | production | [D] ; exports dans `L\02_EXPORTS_JSON\` [V, non ouverts] |
| Conseil de jeu | `v2SkjsYXoFsN9aAw` | v0.23.6 | production (GI) | [D] |
| Jev | — | `jev-1.14.0`, contrat q1.6 en ombre | production | [D REGISTRE ; ETAT_JEV_lotB] |
| Conducteur gelé | `crSYXfMwpLb9zhEN`, export `ea0847e1` (fichier `792622d8…`) | v0.3.2 (v0.3.2-mem) | recette, `active: false`, `callerIds` = `OEwRQPincYgeh6m9` | [D VERDICT P2A §1 ; LISEZMOI v0.4] |
| Conducteur candidat | aucun identifiant n8n | v0.4.0-cand, `workflow_conducteur_v0_4_0_cand.json`, SHA-256 `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` | développement (fichier), **non importé** | [V manifeste lu ; D LISEZMOI] |
| Appelant P2-a | `CoJJjOVxD2ls1WUz` | version `cb33b966-…`, 0 exécution | recette, inactif | [D VERDICT P2A] |
| Anciens pilotes | `KUVKyjc9kYigVMkk` v0.3.0/0.3.1 ; `sDVy7GeWKj9vdMMN` v0.2.0 ; référence `zPq4kmvWHiU60lsR` v0.1.9 | — | recette, inactifs | [D REGISTRE, 26/11] ; état actuel [I] |
| Module C5 | gel `GEL_C5_v0_1_1\` (`SHA256_GEL_C5_v0_1_1.txt`) | v0.1.1 | développement | [V existence] |

### 1.3 Contrats gelés ou faisant autorité
| Contrat | Empreinte | Gel | Statut |
|---|---|---|---|
| Contrat commun R4/AIG v2 consolidé (`S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\`) | `41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1` | CORE : accord (28/11) ; JEV : accord « sans réserve » (28/11) ; « Kris : gel. » sans date ni preuve visible | [V lu] ; acte de gel par Kris [I] ; dit « gelé » par CORE [D LISEZMOI v0.4] |
| Contrat du conducteur candidat v0.4 et critères (`…\ARBITRAGE_POST_R3\CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md`) | `461dccd6…` (préfixe seul) | « GEL CONTRACTUEL ET GO DÉVELOPPEMENT V0.4 (11:34) » | [D LISEZMOI v0.4] ; non lu |
| D0-v1 | `fd850d0d…56b3` | gelé | [D REGISTRE] |
| Gel M1/M2 E1 | `SHA256_M1_M2_GEL.txt` (9 lignes, identiques dans les deux copies) | 27/11 | [V lu] |
| CC1/CC2 v1 ; ordre conversationnel et avenant v1.1 | — | [I] | [V existence] |

**Écarts au contrat v0.4 déclarés par CORE, à arbitrer** [D LISEZMOI §7] :
- **E-1** : « `v04.v = 2` au lieu de `v = 2` ». Respecter le contrat imposerait de modifier une ligne gelée.
- **E-2** : contexte mémoriel (C) non câblé dans le conducteur.

Les deux touchent un contrat gelé : **arbitrage de Kris**, à ne pas trancher ici.

### 1.4 Autorité sur le conducteur
- Le mandat §6 dit « CORE garde l'autorité technique sur le conducteur » [V lu]. Le REGISTRE confirme : « Conducteur et recette (propriétaire CORE) » ; « Branchement = CORE seul » [D].
- Les actions sur n8n restent à Kris : import manuel du candidat, `callerIds`, GO Cloud [D LISEZMOI §7 et §8].

### 1.5 Ce qui manque
- `PASSATION_CORE_2026-11-28.md` (et donc pour CONVERGENCE) : absente.
- Un état CORE consolidé au 28/11. Les registres de `08_CONVERGENCE` sont en retard.
- La preuve du gel du contrat v2 par Kris.
- La liste des GO consommés et en cours du 28/11 : seul G1 est documenté comme exécuté ; [I] pour les suivants.
- L'état n8n réel. Lecture n8n bloquée en F01-R (SEC-NE-07 §4.1).

### 1.6 Points classés
| # | Point | Classement | Interlocuteur | Question précise |
|---|---|---|---|---|
| C-1 | Passation CORE absente | **Blocage réel** pour classer CORE « prêt » (mandat §6) ; n'empêche pas les fiches « à qualifier » | CORE | Déposer `PASSATION_CORE_2026-11-28.md` selon le gabarit 03, rubriques 4, 10 et 11 en priorité. Quels GO du 28/11 sont consommés, en cours ou expirés ? |
| C-2 | Conducteur v0.4.0-cand non importé (B-1 = B8 de DECISIONS v4) | **Blocage réel** pour P2 en recette et pour tout banc en ligne | Kris (import), puis CORE (`verifier_import.js`) | Kris autorise-t-il l'import manuel, inactif, du fichier `daf83f8b…` ? |
| C-3 | Écarts E-1 et E-2 au contrat v0.4 gelé | **Blocage réel** pour qualifier v0.4 au contrat ; condition d'arrêt du mandat §7 si le plan devait modifier le contrat | Kris (arbitrage), CORE (proposition d'avenant) | E-1 : avenant au contrat v0.4 ou maintien de l'enveloppe `v04.v` ? E-2 : drapeau à ajouter plus tard ou contrat à amender ? |
| C-4 | Gel du contrat R4/AIG v2 par Kris non tracé | **Information à compléter** | Kris | Le gel `41dc385e…` est-il prononcé ? À quelle date, et où est-il consigné ? |
| C-5 | « GO G1 de l'architecte » | **Information à compléter** (régularité des autorisations, mandat §6) | CORE, Kris | Qui est « l'architecte » ? Ce GO vaut-il GO de Kris ? |
| C-6 | Registres `08_CONVERGENCE` arrêtés aux 25 et 26/11 | **Information à compléter** (non bloquant selon DECISIONS v4 §4) | CORE | Quel document fait foi pour les versions au 28/11 ? |
| C-7 | B9 : tests du conducteur dépendants d'un fichier du banc R3 (`BANC_AIG_A0_ENTREES_R3_v1_1.json`, entrées R3 recopiées sous `CONDUCTEUR_28-11\R3_RESULTATS\entrees_reference\`) | **Blocage réel** pour l'import du conducteur (DECISIONS v4 B9, A5) | JEV (statut du corpus), CORE | Quel est le statut des entrées R3 v1.1 (`4a5d49ee…`) : développement, banc ouvert ou scellé ? |

---

## 2. MEMORY

### 2.1 Dernier état visible
- Dernier livrable daté : `S\03_MEMORY_PROGRESSION\C4_C5_finalisation\ADDENDUM_03_C4_VERDICT_W3_FINAL_2026-11-28.md` [V lu, l. 1 à 120]. Citations :
  - « Périmètre W3 : aucun appelant actif des anciennes signatures n'a été trouvé » ;
  - « Verdict argumenté MEMORY : "W3 acquis avec réserves nommées" […] une proposition à SECURITY, pas une ratification » [D MEMORY].
- Garanties déclarées dans le même document : « aucun scan, aucune v4, aucune écriture base, aucun REVOKE […] moteur v0.2.3 (sha 06ec31b7…) et pilote v2.4.1 inchangés, aucun appel Cloud » [D].
- Neutralisation de `phase_a_longitudinal.py` : « procédure préparée, non exécutée, GO distinct requis ». CORE retient N-A [D ORDRE_DES_GO §1].
- Autre dépôt du 28/11 : `DECLARATION_MEMORY_absence_usage_actif_lot2d-bis_2026-11-28.md` (prérequis de G5) [V existence].

### 2.2 Versions
| Composant | Version, empreinte | Où | Statut |
|---|---|---|---|
| Moteur Mnémo | `mnemo_v0_2_3_candidat.py`, sha `06ec31b774cc9a4cbdc7965dc03fe88612bf2965587b8a2fbca2e86df3cfc59b` | W3 `C:\NILS\mnemo\v0_2_3\` | [D ADDENDUM_03 §4.3] |
| Pilote | v2.4.1 (banc 202/202) | développement et recette | [D] ; détail dans la copie SECURITY `…\E2_1\pilote_v2_4\` [V existence] |
| Carnet SQL | v1.2 (e2616575f101) ; R2 v3.1, candidat et 10b « APPLIQUÉ et CONSERVÉ » en EOS Recette (26/11) ; R2 v3.4 revC appliqué (`R2_v3_4_revC_APPLIQUE\`), puis « RESTAURATION_R2_etat_phase_A_avant_remise_2026-11-27 » | EOS Recette | [D REGISTRE] ; état R2 actuel [I] |
| Modèle Mnémo | « Ollama Cloud cible unique » (`DECISION_Ollama_Cloud_cible_unique_2026-11-26.md`) ; aucun candidat éligible en C5 au 25/11 | — | [D] ; état actuel [I] |
| Kit Mnémo | v0.1 ; « rien installé sur W3 » (25/11) | — | [D TABLEAU] ; état actuel [I] |
| NPE 33C | v0.1, préparé | — | [D] |

### 2.3 Contrats gelés
- `CONTRAT_MEMORY_R2_v3_4.md` et `C5_CONTRAT_UNIFIE_v1_2_CORRECTIONS_28-11_r2.md` (CORE) [V existence]. Statut de gel [I].
- `C5_CONTRAT_PORTEE_COMPTE_v1_28-11.md` [V existence], statut [I].
- MEMORY dépend du contrat R4/AIG v2 §8 (`memoire` : « intégrée (lecture E1) », « recette E1 ») [V lu].

### 2.4 Ce qui manque
- `PASSATION_MEMORY_2026-11-28.md` : absente. Il n'existe aucun `ETAT_MEMORY`.
- Ratification par SECURITY du verdict « W3 acquis avec réserves » : `VERDICT_SECURITY_CONSOLIDE_C4_C5_PLAN_L0_L9_2026-11-28.md` existe [V], mais n'a pas été lu (lot 1b-D).
- L'état R2 réel en EOS Recette après restauration et remise, et l'incident `R2_verification_etat_reel_et_incident_2026-11-26.md` (non lu) [I].
- Réserve R-1 : `.deleted` non lu. Fermeture : « Kris donne le nom du fichier » [D].

### 2.5 Points classés
| # | Point | Classement | Interlocuteur | Question précise |
|---|---|---|---|---|
| M-1 | Passation MEMORY absente | **Blocage réel** pour classer MEMORY « prêt » | MEMORY | Déposer `PASSATION_MEMORY_2026-11-28.md`, avec l'état exact de R2 et R2G en EOS Recette et la liste des opérations suspendues (rubrique 11) |
| M-2 | Verdict W3 « acquis avec réserves » non ratifié | **Blocage réel** pour G5 (2d-bis) et L7 | SECURITY | Le verdict consolidé C4/C5 du 28/11 ratifie-t-il « W3 acquis avec réserves R-1 à R-8 » ? |
| M-3 | Réserve R-1 (`.deleted`) | **Information à compléter** | Kris | Quel est le nom (pas le contenu) du fichier de `profiles\.deleted` ? |
| M-4 | Incident R2 du 26/11 et remise à l'état initial du 27/11 | **Information à compléter** ; à requalifier en condition d'arrêt (§7, opération laissée à moitié faite) si l'état n'est pas clos | MEMORY, CORE | L'état R2 en EOS Recette est-il stable et conforme à un manifeste ? Une opération est-elle restée ouverte ? |
| M-5 | Neutralisation `phase_a` (N-A) | **Information à compléter** (G0 documentaire) | Kris | GO L0′ donné ? |

---

## 3. Divergence `INTEGRATION_MNEMO_E1`

### 3.1 Les copies
| Copie | Chemin | Taille, date |
|---|---|---|
| A (CORE) | `S\01_CORE\INTEGRATION_MNEMO_E1\` (v1 à la racine, `v2\`) | [I] (Glob ne donne ni taille ni date) ; noms datés du 27 et du 28/11 |
| B (SECURITY) | `S\06_SECURITY\INTEGRATION_MNEMO_E1\` (v1 à la racine, `v2\`) | [I] ; noms datés du 27 et du 28/11 |

Il n'existe pas d'autre copie sous `0[02-9]*` [V Glob]. Glob `**/*MNEMO_E1*` ne renvoie aucun fichier : c'est un nom de dossier, non trouvé par motif de fichier.

### 3.2 Empreintes déjà présentes dans des documents lisibles
Comparaison par lecture des manifestes, sans calcul :
- `SHA256_M1_M2_GEL.txt` : **identique** dans A et B (9 lignes) [V lu].
- `v2\E2_2\SHA256_E2-2.txt` : **identique** (29 lignes) [V lu].
- `v2\E2_2\V04_28-11\MANIFESTE_SHA256_v0_4_0_cand.txt` : **identique** (25 lignes) [V lu].
- Les empreintes des fichiers eux-mêmes n'ont **pas** été recalculées (pas de shell, interdiction de calcul sur G:) : [I].

### 3.3 Différences visibles (par les noms, Glob)
**Aucune copie n'est complète par rapport au manifeste de gel qu'elle contient** [V] :
- `SHA256_M1_M2_GEL.txt` liste `DEMANDE_SECURITY_E1_M1_M2_arbitrages_2026-11-27.md`, **absent de A** et présent dans B ;
- il liste aussi `PLAN_E1_v1_1_ADDENDUM_amendements_2026-11-27.md`, **absent de B** et présent dans A.

**Présents dans B seulement** [V] :
- environ 35 `VERDICT_SECURITY_*` et `CONFIRMATION_SECURITY_*` (racine v1, `v2\`, sous-dossiers essais et installations, E1_B1, M3_M4…) ;
- dépôts de MEMORY : `v2\E2_1\pilote_v2_4\`, `E2P_00…05`, `E2L1B_01`, `E2C9_01`, `scenarios_a_venir\` ; `v2\E2_2\C4_C5\MEMORY_*` (environ 10) ; `C4_MEMORY_…`, `C5_MEMORY_…`, `REINITIALISER_MEMORY_…` ;
- `v2\E2_2\C4_C5\NOTE_SECURITY_secrets_en_clair_n8n_28-11.md` (non ouvert) ;
- `v2\S1_FANZONE_RECETTE_marqueur_droits_v1.sql`, `S1_EOS_RECETTE_…_SUSPENDU.sql`, `RAPPORT_SECURITY_GO_S1_S2_SKILLS_LOT1_2026-11-28.md`, `CTRL_TRJ_T2_ACL_AVANT_APRES_v1.sql`.

**Présents dans A seulement** [V] :
- racine : `BLOC_MEMOIRE_CONSIGNE_E1_A_VALIDER_KRIS_2026-11-27.md` et `PLAN_E1_v1_1_ADDENDUM…` ;
- `v2\M4\BANC_CONVERSATIONNEL_E1_preparation_2026-11-27.md`, `v2\M4\banc\**`, `v2\M4\code\**`, `v2\M4\diffs\conducteur_v0.3.2-mem_dump_effectif.json` ;
- `v2\E1_B2\VERDICT_SECURITY_E1_confirmation_finale_avant_lancement_2026-11-27.md` ;
- `v2\E2_0\REPONSE_CORE_JEV_…` et `REPONSE_FANZONE_E2-0_…` ;
- `v2\E2_1\LOT1_APPLICATION\NOMMAGE_fixtures_SYNTH-E2_…` ;
- `v2\E2_FANZONE_SEC\` (dossier entier) ;
- `v2\E2_2\C4_C5\{C4_couverture_n8n_par_workflow_28-11, C4_preuve_Fanzone_cloture_28-11, HERMES_lignes_preparees_FANZONE_C4…, C4_transmission_officielle_Fanzone…, SHA256_C4_preuve_Fanzone*}`.

**Disposition différente** [V] : dans B, `DIFF_*` et `NOEUDS_et_CREDENTIALS_*` sont à la racine de `v2\M4\` ; dans A, ils sont sous `v2\M4\diffs\`.

**Contenus communs par les noms** [V] : `CONDUCTEUR_28-11\`, `ARBITRAGE_POST_R3\`, `V04_28-11\`, `P2A_28-11\`, `ESSAIS_PREPARES_28-11\`, `G1pp_28-11\`, `L6_*`, `LOT2a…2e`, `E1_B3…B5`. L'identité des contenus est [I], sauf pour les trois manifestes du §3.2.

**Lecture factuelle** : B semble servir de dépôt commun à SECURITY et à MEMORY, et A de dépôt CORE. Les deux sont enrichies en parallèle : ce sont deux arborescences de travail, pas une copie et sa sauvegarde. C'est une inférence, à confirmer par CORE et SECURITY.

### 3.4 Autorité qui tranche
- DECISIONS v4 A4 : « Copie de `INTEGRATION_MNEMO_E1` qui fait foi — GO 2 — Celle de CORE, après comparaison par empreinte » ; B2 : « CORE et SECURITY » [V lu].
- PLAN_IMPORT I1 : « sources à CORE, preuves et contrôles à SECURITY » [V Grep].
- **Constat** : la proposition « celle de CORE » ne suffit pas telle quelle. La copie A n'a ni les verdicts SECURITY, ni les dépôts MEMORY, ni le fichier `DEMANDE_SECURITY_…` de son propre manifeste de gel.

### 3.5 Points classés
| # | Point | Classement | Interlocuteur | Question précise |
|---|---|---|---|---|
| D-1 | Deux arborescences divergentes ; aucune n'est conforme à elle seule au manifeste de gel M1/M2 | **Blocage réel pour GO 2 (I1)** ; pas pour F01-R | CORE (sources), SECURITY (preuves et verdicts), puis Kris (A4) | CORE : pour chaque sous-dossier, quelle copie fait foi ? A4 doit-il devenir « sources = A, verdicts et dépôts MEMORY = B » ? SECURITY : B est-il votre dépôt officiel de verdicts ? |
| D-2 | Empreintes des fichiers non recalculées | **Information à compléter** | Kris ou SECURITY (shell hors Claude), CORE | Qui produit le manifeste SHA-256 complet des deux arborescences (I1) ? |
| D-3 | `NOTE_SECURITY_secrets_en_clair_n8n_28-11.md` dans B (B6) | **Information à compléter** ; condition d'arrêt du mandat §7 si un secret y figurait en clair | SECURITY | La note contient-elle des valeurs ? Peut-elle rester dans un dossier lisible par toutes les sessions ? |

---

## 4. Synthèse des blocages réels
1. **C-1 et M-1** : passations CORE et MEMORY absentes. Plus largement, aucune passation du 28/11 n'existe.
2. **C-2** : conducteur v0.4.0-cand non importé. Import par Kris.
3. **C-3** : écarts E-1 et E-2 au contrat v0.4 gelé. Arbitrage de Kris ; condition d'arrêt §7 si le plan impose de modifier le contrat.
4. **C-7** : statut des entrées R3 utilisées par les tests du conducteur (B9, A5). JEV.
5. **M-2** : ratification SECURITY du verdict W3 de MEMORY.
6. **D-1** : référence de `INTEGRATION_MNEMO_E1`, avant GO 2.

**Aucune condition d'arrêt du mandat §7 n'est constatée à ce stade.** Deux points restent à surveiller : M-4 (opération R2 éventuellement ouverte) et D-3 (secret éventuel), [I].
