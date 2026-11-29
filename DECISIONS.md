# DECISIONS — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Une entrée par décision, sans réécriture des entrées passées.

**Continuité.** Les décisions D-000 à D-024 de F00 font foi dans `C:\NILS\cadrage\F00_DECISIONS.md` (copie du laboratoire). Ce registre prend leur suite à partir de D-025. Restent applicables, en particulier :
- **D-001** : accès des agents aux outils selon leurs responsabilités ;
- **D-011** : procédure de modification d'une configuration ;
- **D-024** : clôture de F00, R1 et R6 bloquantes avant toute donnée réelle.

---

## D-025. Validation du contrôle d'installation de NILS FACTORY v2

- **Date** : 29/11/2026. **Décideur** : Kris (« Je valide le bilan du contrôle d'installation de NILS FACTORY v2 »).
- **Résultats retenus** :
  - ZEUS est l'agent principal [V : `settings.json`, `"agent": "zeus"`].
  - Les six agents sont disponibles [V : `.claude/agents/`, outil Agent].
  - Les cinq Skills du projet sont visibles. `zeus-delivery-review` est chargé [V]. `atlas-investigation-solution` est chargé par ATLAS [D : ATLAS cite le titre « Investiguer l'existant et choisir la solution »].
  - Les interdictions du réglage du projet ont été relevées [V, par lecture].
  - SoloFounder est absent du projet [V]. Son absence n'a pas pu être vérifiée dans le réglage utilisateur, car la lecture a été refusée et n'a pas été contournée.
  - Le répertoire est `C:\NILS\nils-engine` [V].
- **ATLAS** : sa première délégation est positive. Il a confirmé son identité et son rôle, déclaré ses outils (Read, Glob, Grep, Write, Edit, Skill) et chargé son Skill. Il a respecté le cadre : aucune écriture, aucun appel MCP, aucune délégation.
- **Écarts relevés dans la session** :
  - ZEUS a d'abord signalé à tort l'absence de règle Write comme une faille. C'est corrigé par la précision de Kris sur la documentation, qui reste déclarée.
  - ZEUS avait annoncé 17 documents dans `cadrage` au lieu de 16 plus le manifeste.

## D-026. Mandat « NILS FACTORY v2 — Initialisation opérationnelle »

- **Date** : 29/11/2026. **Décideur** : Kris.
- **GO** : GO 0 maintenu.
- **Autorisé** :
  - la création et la tenue de `ETAT.md`, `BACKLOG.md` et `DECISIONS.md` dans `C:\NILS\nils-engine`. Ce n'est ni le GO 2 ni une autorisation de développement ;
  - NE-PREP-01, en préparation : instruction de SECURITY poursuivie sans être recommencée, mobilisation d'ATHÉNA pour la matrice des accès ;
  - la consultation du cadrage permanent `C:\NILS\cadrage` ;
  - la préparation de F01-R, sans l'exécuter ;
  - la proposition d'une première étude réelle pour ATLAS.
- **Interdit** :
  - les appels MCP externes et les données opérationnelles ;
  - l'import du patrimoine technique et le développement ;
  - les modifications de Hermes ou de Windows ;
  - les modifications des agents, Skills et permissions ;
  - les écritures dans le cadrage ;
  - toute suppression ou désactivation d'un connecteur ou d'un Skill ;
  - Git avant le GO 2, sauf D-027.
- **Laboratoire F00** : fermé, conservé intact.

## D-027. Exception au GO 0 : dépôt Git strictement local

- **Date** : 29/11/2026. **Décideur** : Kris (sections 8.1 et 8.8).
- **Autorisé** : un dépôt local dans `C:\NILS\nils-engine`, limité :
  - aux fichiers de pilotage ;
  - aux définitions d'agents et de Skills après contrôle de leur contenu ;
  - aux réglages projet non sensibles ;
  - au fichier `.gitignore` ;
  - aux documents de préparation expressément autorisés.
- **Conditions** :
  - vérification de l'absence de secrets avant toute mise sous version ;
  - usage exclusif de `C:\Program Files\Git\cmd\git.exe`, jamais du Git de Hermes ;
  - aucun dépôt distant, aucun push, aucun import du patrimoine, aucun développement.
- **Effet sur le séquencement** : la traçabilité du pilotage est assurée dès maintenant. Le contenu des GO 1 à 3 est inchangé.
- **Modalité retenue par ZEUS** :
  - identité locale `ZEUS <zeus@nils-engine.local>`, sur le modèle de F00 ;
  - messages de commit en ASCII, UTF-8 sans BOM ;
  - commits de pilotage regroupés.

## D-028. Permissions, protection Windows, connecteurs et isolation

- **Date** : 29/11/2026. **Décideur** : Kris (sections 8.2, 8.3, 8.5, 8.6 et 8.8).
- **Cycle unique** : une seule proposition consolidée de configuration, puis un seul cycle d'installation et de qualification ciblée, selon D-011.
- **Contenu de la proposition** :
  - la règle absolue sur `.claude`, sur le modèle de F00 ;
  - une règle Edit sur `C:\NILS\cadrage` ;
  - les restrictions complémentaires de SECURITY et d'ATHÉNA ;
  - le protocole T1 à T5, les critères d'acceptation et la restauration.
- **Préalable** : SECURITY termine son analyse avant de soumettre la proposition. Elle porte sur les permissions natives, `.claude` et le cadrage, les MCP, les Skills externes, les accès indirects et la matrice d'ATHÉNA.
- **Tests** :
  - Kris crée le fichier témoin ;
  - aucun test ne vise un fichier de configuration actif ;
  - aucune installation ni exécution sans autorisation de Kris.
- **Windows** :
  - aucune modification d'ACL, de propriétaire ou de compte ;
  - la protection documentaire repose provisoirement sur les permissions natives de Claude Code et les contrôles d'intégrité. Ce n'est pas une isolation, et cela ne lève pas R1.
- **Connecteurs et Skills** :
  - ils sont conservés, sans suppression ni désactivation sans accord de Kris ;
  - SECURITY peut proposer des interdictions au niveau du projet pour les connecteurs sans utilité identifiée (Amplitude, Amplitude EU, Atlassian, BigQuery, Hex, Definite), après confirmation par ATHÉNA ;
  - la configuration globale reste intacte. Ce n'est pas une levée de R6.
- **Isolation** : la décision sur un compte distinct est différée. SECURITY et ATHÉNA proposeront une solution proportionnée avant toute ouverture aux données réelles. Hermes doit continuer de fonctionner normalement. R1, R6 et D-024 restent applicables.

## D-029. Manifeste du cadrage permanent

- **Date** : 29/11/2026. **Source** : Kris (section 8.4).
- **Cadrage** : il a été complété le 29/11/2026.
- **Manifeste** : 51 entrées [D, Kris], dont `F00_RAPPORT.md`, `F00_DECISIONS.md` et `TRANSFERT_CADRAGE_D-001.md`.
- **Empreinte de référence** : SHA-256 `216cd783f36cbd0c6f7c6d8274b31226683858e151fa78352345b0c76e0d3561`, conservée par Kris hors du W3.
- **Contrôle de ZEUS** : `Get-FileHash` sur `C:\NILS\cadrage\MANIFESTE_SHA256.txt` donne la même empreinte [V, 29/11/2026]. Le transfert documentaire ne doit pas être refait.

## D-030. Accès indirect involontaire constaté par SECURITY

- **Date du constat** : 28/11/2026. Il est rapporté dans SEC-NE-01, §0.
- **Fait [D, SECURITY, compte rendu SEC-NE-01 ; ZEUS ne l'a pas rejoué]** : un script PowerShell d'empreintes qui construisait ses chemins à partir du manifeste a lu `laboratory\F00\.claude\agents\zeus.md`. L'interdiction `PowerShell(*.claude\\agents*)` ne l'a pas arrêté, car elle ne s'applique qu'au texte de la commande. Rien n'a été affiché, rien n'a été répété, et le fichier se trouvait dans le laboratoire, pas dans nils-engine.
- **Enseignements** :
  1. Les motifs shell ne protègent pas contre un chemin construit. C'est la preuve directe de R1-F00.
  2. Tout script qui itère sur une liste de chemins doit exclure explicitement les zones protégées.
  3. Les contrôles d'intégrité sur des zones protégées se font par Read ou par Kris.
- **Consigne** : cet accès n'est pas reproduit. Il n'y a pas de test dédié.

## D-031. Organisation de NE-PREP-01 et espace de préparation

- **Date** : 29/11/2026. **Décideur** : ZEUS, dans le cadre de D-026.
- **Espace de préparation** : `C:\NILS\nils-engine\preparation\NE-PREP-01\`. C'est un document de préparation expressément autorisé au sens de D-027.
  - SEC-NE-01 : avis préliminaire de SECURITY, transcrit par ZEUS.
  - ATH-NE-01 : matrice des accès, écrite par ATHÉNA.
  - SEC-NE-02 : proposition consolidée de SECURITY.
- **Séquence** :
  1. NP1-ATH-A (ATHÉNA) ;
  2. NP1-SEC-B (SECURITY), qui consolide la configuration candidate et le protocole sans rien installer ;
  3. NP1-ARB (Kris) ;
  4. NP1-CFG : application et qualification ciblée, après autorisation.
- **Homonymie de R1** : la R1 de `DECISIONS_ET_BLOCAGES_v4` (coexistence avec Hermes) est acceptée et levée. La R1 de F00 (accès indirects) reste bloquante avant toute donnée réelle. Dans le pilotage, « R1 » désigne R1-F00.
