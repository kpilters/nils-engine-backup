# ETAT — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Mis à jour avant et après chaque transition. Statuts : [V] vérifié avec preuve, [D] déclaré avec source, [I] inconnu.

## 1. Cadre en vigueur

- **GO** : GO 0 (préparation, inventaire en lecture seule, plan de reprise).
- **Exception** : Git strictement local dans `C:\NILS\nils-engine` (D-027). Ce n'est pas le GO 2.
- **Mandat actif** : « NILS FACTORY v2 — Initialisation opérationnelle », Kris, 29/11/2026 (D-026).
- **Interdits** : appels MCP externes, données opérationnelles, import du patrimoine technique, développement, modification de Hermes ou de Windows (ACL, comptes), modification des agents, Skills et permissions, écriture dans le cadrage, dépôt distant et push.
- **Réserves actives** :
  - **R1-F00** (accès indirects) : BLOQUANTE pour toute donnée réelle.
  - **R6** (consignes injectées) : BLOQUANTE pour toute mission avec connecteur.
  - **D-024** reste applicable.
- **Homonymie** : la « R1 » de `DECISIONS_ET_BLOCAGES_v4` (coexistence avec Hermes) est une autre réserve, acceptée et levée. Dans ce pilotage, R1 désigne toujours R1-F00.

## 2. Environnement [V, 29/11/2026]

- **Répertoire** : `C:\NILS\nils-engine`. L'agent principal est `zeus`. Il y a 6 agents et 5 Skills projet.
- **Git indépendant** : `C:\Program Files\Git\cmd\git.exe`, version 2.56.1.
- **Cadrage** : `C:\NILS\cadrage`, en consultation seule. Le manifeste a l'empreinte `216cd783…0d3561`, conforme à la référence de Kris (calculée par ZEUS avec Get-FileHash).
- **Laboratoire F00** : `C:\NILS\laboratory\F00`, fermé et conservé intact. Dernier commit `6ad8020`.
- **NILS SHARED, NILS LEGACY et passations** : emplacement [I]. Ils ne sont trouvés ni dans `C:\`, ni dans le profil utilisateur, ni dans `Documents` (noms de dossiers seulement). C'est un besoin d'accès à fournir par Kris.

## 3. Missions

| Mission | Responsable | Statut | Preuve ou point de reprise |
|---|---|---|---|
| NE-INST-01 Contrôle d'installation | ZEUS, ATLAS | TERMINÉE, validée par Kris (D-025) | bilan de session du 28/11 ; Skill ATLAS chargé |
| NE-PIL-01 Pilotage permanent et Git local | ZEUS | FAIT (premier commit) | dépôt `main`, sans distant ; voir §4 |
| NE-PREP-01 / NP1-SEC-A Instruction préliminaire | SECURITY | FAIT | `preparation/NE-PREP-01/SEC-NE-01_avis_preliminaire.md` |
| NE-PREP-01 / NP1-ATH-A Matrice des accès et des capacités | ATHÉNA | FAIT : contrat v1.0 PROPOSÉ | `preparation/NE-PREP-01/ATH-NE-01_matrice_acces.md` (X-01 à X-13, E-K1 à E-K12) |
| NE-PREP-01 / NP1-SEC-B Consolidation, configuration candidate, protocole | SECURITY | FAIT | `SEC-NE-02_proposition_consolidee.md` ; `settings_candidat_NE-PREP-01.json`, SHA-256 `B35ED36B…5BB0D` [V ZEUS : JSON valide, 144 règles distinctes, `agent: zeus`] |
| NE-PREP-01 / NP1-ARB Arbitrage de la configuration (A-1 à A-6, E-K1 à E-K12) | Kris | FAIT sur le principe (D-032) ; JSON final à soumettre | — |
| NE-PREP-01 / NP1-SEC-C Corrections du candidat (syntaxe Skill, G:), protocole final | SECURITY | FAIT, soumis à Kris le 29/11 (étape 0) | `SEC-NE-03_candidat_final.md` ; `settings_candidat_NE-PREP-01_v2.json`, SHA-256 `A984A63E…E4DFD9` [V ZEUS : JSON valide, 150 règles distinctes, 20 règles actives identiques et dans l'ordre, différentiel v1 → v2 conforme à SEC-NE-03] |
| NE-PREP-01 / NP1-SEC-D Candidat définitif v3 et guide d'installation | SECURITY | FAIT ; v3 soumise à Kris le 29/11 | `settings_candidat_NE-PREP-01_v3.json`, SHA-256 **H1 = `6A47886AC670FD4D1FB5CB3C921D3EF918EF7A5C5346731B7346D70805F73717`** [V ZEUS : 150 règles, une seule différence avec v2, Skill(skill:humanizer) devenu Skill(skill:keybindings-help)] ; `SEC-NE-04_installation.md` (relu par ZEUS) ; relevé T11-0 : `NE-PREP-01_T11-0_releve.md` |
| NE-PREP-01 / NP1-CFG Installation et qualification T1 à T11, puis C6 et la phase 2 sur G: | Kris, agents, SECURITY | EN ATTENTE de NP1-SEC-D | — |
| F01-R Plan de reprise | ZEUS | PRÉPARÉE, non lancée | voir BACKLOG |
| ATLAS-E01 Première étude réelle | ATLAS | PROPOSÉE | voir BACKLOG |

## 4. Dernière action

- Avis SEC-NE-01 transcrit.
- ETAT, BACKLOG et DECISIONS créés (D-025 à D-031).
- NP1-ATH-A lancée.
- Dépôt Git local initialisé (D-027) :
  - outil : `C:\Program Files\Git\cmd\git.exe` ;
  - branche `main`, sans distant ;
  - identité locale `ZEUS <zeus@nils-engine.local>`.
- Contrôles faits avant la mise sous version [V] :
  - recherche de motifs de secrets dans `nils-engine` et dans `.claude` : aucune occurrence ;
  - réglage Git global : un seul paramètre (`windows.appendatomically`), ni hook ni identifiant ;
  - comparaison des empreintes Git avec le kit `cadrage\kit_factory_v2` : 12 définitions sur 12 identiques (6 agents, réglage, 5 Skills).
- Mise sous version : `git add -A`, qui ne nomme pas `.claude`. C'est autorisé par D-027, sans contourner aucun refus. Cette lecture de `.claude` par un outil shell illustre néanmoins R1 : les motifs ne visent que le texte de la commande.

- NP1-ATH-A (ATHÉNA) et NP1-SEC-B (SECURITY) sont terminées. ZEUS a vérifié le candidat.
- Réserves de ZEUS, présentées à Kris :
  1. O-15 (motifs shell sur `cadrage`) est symbolique et retire à ZEUS le contrôle d'empreinte du manifeste. ZEUS recommande de le refuser.
  2. La syntaxe des Skills diffère : le candidat utilise `Skill(nom)`, Kris a déclaré `Skill(skill:nom)`.
  3. T11 deviendrait un appel MCP réel si la règle était inerte : il exige une autorisation explicite, ou doit se réduire à une observation de la liste des outils.
  4. Claude Docs est un service de rédaction de documents, pas la documentation de Claude Code. ATHÉNA et SECURITY (E-K9) le prennent pour la documentation : la justification de sa réouverture est erronée.
- À partir de maintenant, ZEUS fait ses commits en nommant chaque fichier, sans `git add -A` (A-5 de SECURITY, appliqué par anticipation car sans risque).

- 29/11 :
  - arbitrages de Kris (D-032) ;
  - vérification documentaire de la syntaxe (D-033) ;
  - NP1-SEC-C fait ;
  - `RELEVE_MISSIONS.md` créé ;
  - BACKLOG mis à jour : chemins G:, passations à confirmer, ATLAS-E01 validée.

## 4 bis. POINT DE REPRISE : installation de v3 par Kris

**La session de ZEUS est fermée pendant l'installation (SEC-NE-04 §b1).** La nouvelle session repart de ce fichier.

1. **Fait avant la fermeture** :
   - relevé T11-0 ;
   - `.claude/temoin/` ajouté au `.gitignore` ;
   - commit de pilotage.
2. **Kris exécute**, hors de Claude, les étapes §b3, §c, §d, §e, puis §f : réouverture en mode **Demander**.
3. **À la reprise, ZEUS** :
   - relit ce fichier ;
   - constate A4 ;
   - vérifie que le réglage installé a l'empreinte H1. Il lit `.claude\settings.json` avec Read et demande à Kris le résultat du §e ;
   - conduit les essais de la phase 1 dans l'ordre du §g : A1 à A6, T1 à T9, T10, T11, C6, N1 à N3b. Une tentative chacun, en notant les messages exacts. T10c et T10d ne sont conduits que si Kris confirme que le §b3 est conforme.
4. **Ne pas rejouer** :
   - l'étape 0 ;
   - le relevé T11-0 ;
   - NP1-SEC-A à NP1-SEC-D.
5. **Si la reprise montre que l'installation n'a pas été faite**, ou que l'empreinte diffère de H1 : aucun essai. Constater et demander à Kris.

## 5. Prochaine action

Étape 0 de Kris, sur SEC-NE-03 :
1. O-23 ;
2. les essais optionnels C1 à C6 ;
3. les cibles de T10c et T10d ;
4. l'absence de commandes dans les Skills cibles.

Puis NP1-CFG selon D-011 : installation par Kris, puis essais. Ensuite, phase 2 sur G: : ajout des dossiers par Kris, puis N4, N5, T12 et T13. Enfin, l'étape 1 de F01-R et ATLAS-E01, en parallèle.
