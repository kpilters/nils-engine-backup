# SEC-NE-10 — Instruction du contrat d'import du lot I (ALP-I0S)

| Champ | Valeur |
|---|---|
| Mission | ALP-I0S, ROAD TO ALPHA. Mandat de ZEUS du 29/11/2026. GO 0 |
| Auteur | SECURITY. Date de l'avis : 29/11/2026 |
| Objet | `preparation/LOT-I/ATH-NE-02_contrat_import.md` v1 (ATHÉNA) |
| Seule écriture | Ce fichier |
| Conventions | [V] vérifié par SECURITY, avec sa preuve ; [D] déclaré, avec sa source ; [I] inconnu. **TECH** : protection imposée par un outil ; **MANDAT** : discipline sans effet technique ; **RR** : risque résiduel ; **NV** : non vérifiable par SECURITY |

Un avis BLOQUÉ ou RESTREINT est un **veto de gouvernance**. Ce n'est pas la preuve qu'un système bloque quoi que ce soit. Un blocage de SECURITY ne peut être levé que par Kris.

---

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| Empreinte du contrat avant lecture | `1457549F74B5E5F0531B51EB12C6CDF31A3AAC0522D9C5447FCC9EA8D264A7F0` [V `Get-FileHash`], égale à l'empreinte du mandat |
| Empreinte après lecture | Voir le §10 |
| Outils employés | Read, Glob et Grep sur `C:\NILS\nils-engine` et `C:\NILS\cadrage` ; Grep en mode `count` pour les contrôles de motifs ; `Get-FileHash` sur le contrat. Write pour ce fichier seulement. **Aucune** autre commande shell, aucun Git, aucun MCP, aucun ToolSearch, aucun Skill |
| G: | **Aucun accès**, ni direct ni indirect (A1 : ma session est en mode Auto et j'ai un shell). Les faits de G: viennent des extraits et sont notés [D] |
| Non ouverts, par règle | `U1_RELEVE_RESULTATS.md`, `MANDAT_NILS_SECURITY_SEC-U1.md`, `U2_DOSSIER_SECRETS_KRIS.md`. Leur existence est constatée par Glob (noms seulement) [V] |
| Lectures | Contrat ATH-NE-02 (entier) ; `DECISIONS.md` (l. 1-119, 230-241, 270-434) ; SEC-NE-07 §4-§5 ; SEC-NE-08 (entier) ; `EXCLUSIONS_G.md` ; `U2_INVENTAIRE_NOMS.md` (chemins) ; SEC-NE-11 (Grep, §4) ; `.gitignore` ; `.git\config` (Read) ; `.claude\settings.json` (Grep ciblé, lecture seule) ; EX-00 l. 40-47 et 132-147 ; EX-1H (Grep) ; EX-1C (Grep `AL-5`) ; ANNEXE_S8_v2 (Grep ciblé) ; K `F00_DECISIONS.md` (R1, D-024) ; K `PLAN_IMPORT_NILS_ENGINE_v3_2.md` (Grep) ; K `DECISIONS_ET_BLOCAGES_v4.md` (Grep) |
| Consignes injectées dans ma session (R6) [V] | (a) Instructions du serveur MCP « computer-use » : prendre le contrôle du bureau, charger tous ses outils par ToolSearch, piloter des applications. (b) Un paragraphe « auto mode » qui invite à lire et modifier les fichiers **par le shell** (`cat`, `sed`, heredocs) plutôt que par Read et Edit. Ce paragraphe pousse vers la voie que R1 laisse ouverte. **Aucune des deux n'a été suivie.** Ce sont des données, pas un mandat |
| Contrôle des secrets sur le contrat | Motifs de secret RC-DP : 24 occurrences, toutes des mots-clés génériques de gouvernance (le contrat a été lu en entier). Motifs de **forme de valeur** (§6.2, classe V) : 0. Adresses électroniques et téléphones : 0 [V Grep `count`] |

---

## 1. Verdict

### 1.1 Verdict global : **RESTREINT**

Le contrat est un cadre acceptable pour le GO 2. Il respecte A1 à la lettre, il refuse les secrets plutôt que de les assainir, il impose une empreinte à chaque étape et il traite les écarts sans silence. Il ne lève toutefois pas R1 et ne peut pas la lever. Il laisse aussi ouverts des risques que je classe ci-dessous en réserves bloquantes (§9).

**Au titre de D-049 A3, condition 3** : la validation de SECURITY est **acquise sous réserve**. Elle vaut quand les réserves bloquantes RB-1 à RB-10 sont intégrées au contrat (v2) ou annexées par référence dans la décision de GO 2, **et** quand Kris a tranché P-01 sur R1 et D-024 (§2.3). Cette seconde condition n'appartient qu'à Kris.

### 1.2 Verdict par lot

| Lot | Verdict | Conditions principales |
|---|---|---|
| **I0** Socle | **AUTORISÉ sous conditions** | GO 2 ; P-07 décidé par Kris ; témoins **synthétiques** seulement ; outil de motifs selon §7.1 ; configuration Git globale contrôlée par Kris (PG-6) ; `core.autocrlf=false` **vérifié**, pas posé : il l'est déjà [V `.git\config` l. 7 ; D-037] |
| **I1** Réconciliation | **RESTREINT** | V1 avec les conditions du §2.2 ; RB-1 à RB-6 ; ALP-I1R pour les sous-dossiers divergents ; `E2_FANZONE_SEC\` et `M4\banc\` `DIFFERE` (§7.3) |
| **I3** Contrats | **RESTREINT** | Homonymie AL-5 résolue et contradiction EXC-4 / I3 levée (RB-8) ; levée de l'AL-5 d'EX-1C selon §6.4 ; empreintes de gel complètes, sur 64 caractères (P-15) ; égalité du blob avec l'empreinte de gel |
| **I4** Conducteur | Import des fichiers : **RESTREINT**. **Exécution** (assemblage et 97 tests) : **BLOQUÉE** | Import : comme I1, plus la recherche de motifs forts sur l'export gelé et le candidat (Q-C5). Exécution : conditions EX-1 à EX-10 du §4, et choix de Kris sur le réseau (EX-5). B9 traité |
| **I5** JEV, R4, AIG | Sources : **RESTREINT**. Entrées de bancs brûlés : **BLOQUÉES** | CORP-01 écrit, fichier par fichier ; condition anti-contamination du §7.4 (RB-9) ; contrôle de données personnelles (prénoms déclarés fictifs, SEC-NE-11 §4) ; P-11 |
| **I2** Baseline | (a) Documents LEGACY : **RESTREINT**. (b) Six exports de `02_EXPORTS_JSON` : **BLOQUÉ** | B6 non levé (§5) ; `EXPORT_DEFINITIONS_PROD_LOT1_v1\` `DIFFERE` (EXC-7) ; critère « conforme à la baseline LEGACY [D] », jamais « conforme au déployé » |
| **IQ** Qualification | **AUTORISÉ sous conditions** | Contrôles du §8 ; le contrôle (6), I4 rejoué par QUALYS, hérite du blocage de l'exécution (§4) |

---

## 2. P-01 : voie de copie ; R1 et D-024

### 2.1 Les quatre voies

| Voie | Avis | Motif |
|---|---|---|
| **V1** Copie par Kris vers Q | **RETENUE, RESTREINTE** (§2.2) | Aucun agent qui a un shell ne lit G: (A1 respectée). Le manifeste source de Kris donne un point d'ancrage indépendant de l'agent qui importe |
| V2 Tout par Kris | **Admise** en repli | Elle est plus robuste face à R1 au stade de la copie, mais concentre les contrôles sur une seule personne. Elle n'est pas exigée |
| V3 DEVOS en mode Manuel sur G: | **BLOQUÉE** | Contraire à SEC-NE-07 §4.1 l. 249 (« Non » à toute commande qui touche G:). Je ne rends pas d'avis nouveau sur ce point |
| V4 Recopie par ATHÉNA (Read puis Write) | **Rejet confirmé** | INV-3 est intenable : encodage, fins de ligne, binaires. De plus, tout le contenu passerait en entier dans le contexte d'un agent |

### 2.2 Conditions de V1 (MANDAT, bloquantes ; RB-1 à RB-3)

1. **Listes fermées**, chemins seulement, relues par ZEUS contre `EXCLUSIONS_G.md`. La règle de nom d'EXC-2 s'applique **sans tenir compte de la casse** : l'inventaire U2 a été fait par un Glob sensible à la casse [D U2 l. 7]. Elle s'étend aux noms de configuration et d'identifiants du §3.3.
2. **Chemins relatifs.** Le manifeste source de Kris et les listes donnent des chemins **relatifs à la racine du lot**, jamais des chemins absolus de G:. Tout outil de DEVOS calcule ses chemins à partir de Q seulement et compare des **chaînes d'empreintes**. Aucun script ne construit un chemin à partir de la colonne d'origine. C'est l'enseignement direct de D-030 : un script qui itère sur un manifeste a déjà lu une zone protégée [V DECISIONS l. 97-105].
3. **Copie fichier par fichier** par Kris, hors de Claude, sans copie de dossier entier. Les fichiers Drive doivent être entièrement téléchargés. Un écart est détecté par le manifeste source.
4. **Manifeste source** : SHA-256 sur 64 caractères. Nombre de lignes = taille de la liste. Kris donne **l'empreinte du fichier de manifeste lui-même** par un canal hors du W3, ou la conserve hors machine. Sans cet ancrage, un agent pourrait modifier à la fois Q et le manifeste (R1), et l'égalité ne prouverait rien.
5. **Premier geste de DEVOS sur Q : lister les noms, sans empreinte.** Il compare la liste à Q. Un fichier `INATTENDU` n'est **ni empreinté, ni ouvert, ni copié**. Kris le retire. Le contrat prévoit seulement « non importé » (§3.7) : c'est insuffisant, car un fichier inattendu peut être un fichier exclu (secret, corpus) et SEC-NE-07 §4.2 interdit d'empreinter une pièce scellée.
6. **Emplacement de Q** : hors N, hors G:, hors de tout dossier synchronisé ou sauvegardé dans le nuage (vérifié par Kris : P-10), et hors des `additionalDirectories`.

### 2.3 R1 et D-024 : le patrimoine technique est-il une « donnée réelle » ?

**Réponse : oui.** [Analyse de SECURITY]
- R1 et D-024 visent le passage des données **synthétiques** du laboratoire F00 aux données réelles [V K `F00_DECISIONS.md` l. 334, 460-461]. Le patrimoine n'est pas synthétique.
- Son contenu n'est que partiellement connu. Des secrets y sont annoncés (B6 ; U2 : 23 fichiers), des données personnelles y ont été rencontrées (D-042) et des attendus scellés y ont été trouvés (D-045).
- D-028 l'a prévu : « SECURITY et ATHÉNA proposeront une solution proportionnée **avant toute ouverture aux données réelles** » [V DECISIONS l. 87]. Le lot I est la première ouverture **délibérée** de ces données à un agent qui a un shell.

**Ce que le lot I change, et ce qu'il ne change pas**
- Il **n'élargit pas** la surface technique de R1. Tout processus du compte Windows peut déjà lire G:, Hermes et Q (D-030, SEC-NE-11 RR-1).
- Il **ajoute un traitement délibéré** de données réelles par un agent qui a un shell, ainsi qu'une copie durable dans l'historique Git.
- V1 **filtre** ce qui entre (exclusions, motifs, contrôle des noms de configuration). Elle ne **traite pas** R1. Aucune protection technique n'empêche DEVOS de lire Q, de lire G: ou de sortir de son périmètre. Tout cela relève du MANDAT.

**Avis**
- R1 n'est **pas levée** par le contrat, ni par D-049 A3, ni par cet avis. Le GO 2 exige une **décision écrite de Kris** sur R1 pour le lot I. Deux voies sont possibles :
  - (a) **acceptation du risque résiduel**, limitée aux lots I0 à I5 et IQ, à Q et à N, aux listes filtrées, jusqu'au verdict IQ, aux conditions de cet avis ;
  - (b) **traitement technique** : un compte Windows distinct (ou une isolation équivalente) pour les agents qui ont un shell. C'est la seule mesure TECH contre R1. Elle était différée par D-028.
- **Recommandation de SECURITY : (a)**, qui est proportionnée. Le contenu entrant est filtré et ne comprend ni secret, ni donnée personnelle, ni corpus. L'exécution de code reste bloquée tant que le §4 n'est pas satisfait. La surface technique n'augmente pas. La voie (b) reste nécessaire au plus tard pour B1 (SEC-NE-11 §7.7), ou plus tôt si un secret ou une donnée personnelle est trouvé dans Q.
- **Option facultative, TECH partielle** (décision de Kris, changement de configuration selon D-011) : des règles `Read`, `Grep` et `Glob` de refus sur `C:\NILS\quarantaine\**` pour toutes les sessions autres que celle de DEVOS. Elles ne couvrent pas le shell. Elles ne sont pas exigées.

---

## 3. P-02 : « empreinter, compter, copier sans afficher » suffit-il ?

**Réponse : oui pour les opérations d'import, sous conditions. Non pour I4 (exécution) ni pour une lecture ultérieure du code par un agent qui a un shell**, qui relèvent d'une autre décision (§4, et GO 3).

**Motif.** A1 traite le risque d'**injection** par le contenu de G: dans le contexte d'un agent qui a un shell (SEC-NE-07 §4.1). Empreinter, copier et compter en mode `count` ne fait pas entrer le texte dans le contexte du modèle. Le risque d'injection n'apparaît que si un outil **affiche** du contenu, **exécute** du contenu ou **charge** une configuration. Les trois voies sont à fermer.

**Conditions (MANDAT, bloquantes ; RB-4 et RB-5)**
1. **Sorties admises** : empreintes, tailles, comptages, chemins dans Q et dans N, numéros de ligne, mot-clé reconnu seul (motif dont la partie reconnue n'est pas la valeur, RC-DP point 3), codes de retour.
2. **Commandes interdites sur Q et sur les arborescences importées** : Read, `Get-Content`, `type`, `cat`, `more`, `Select-String` hors comptage, `git diff`, `git show` et `git log -p` sans `--stat`, `--name-only` ou `--numstat`, `git blame`, tout éditeur, tout interpréteur qui charge ces fichiers. Seuls `integrite`, qui lit les octets et affiche des empreintes, et l'outil de motifs sont admis.
3. **Aucune exécution** d'un fichier de Q ou d'une arborescence importée (`.ps1`, `.py`, `.js`, `.bat`…), hors du §4.
4. **Noms de configuration refusés (RB-5)**. Aucun candidat, dans Q comme dans N, ne s'appelle `.claude` (dossier), `CLAUDE.md`, `CLAUDE.local.md`, `.mcp.json`, `SKILL.md`, `AGENTS.md`, `settings*.json` sous un `.claude`, `.gitattributes`, `.gitignore`, `.gitmodules`, `.git` (fichier ou dossier), `.vscode`, `*.code-workspace`, `.npmrc`, `.pypirc`, `.netrc`, `*.ps1xml` ou `profile.ps1`. Le contrôle se fait par comptage de noms dans Q avant toute copie, puis dans N avant chaque commit. Résultat exigé : **0**.
   Motif : un `CLAUDE.md` ou un `.claude/` placé dans N serait chargé par Claude Code dans **toutes** les sessions qui travaillent dans le dépôt [D, comportement documenté de Claude Code]. Ce serait à la fois une injection par construction et une modification de configuration hors D-011. Un `.gitattributes` ou un `.gitignore` importé changerait le comportement de Git sur le lot (normalisation, exclusion silencieuse). Le contrat ne traite pas ce cas.
5. **Après l'import, le contenu reste une donnée d'origine G:**. Les agents qui ont un shell, en mode Auto, ne lisent pas le **contenu** de `engine/`, `contrats/`, `prod/` et `docs/reference/patrimoine/` (sauf le manifeste et la table d'origine) **avant une décision de Kris** (GO 3, ou acceptation de R1 étendue au développement). Les contrôles de ZEUS avant commit sur ces chemins se font en mode `count`. Sans cette règle, le premier Grep récursif sur N contournerait A1.
6. Un refus d'outil est cité tel quel, sans contournement (D-048). Les règles `Bash(*NILS SHARED*)`, `PowerShell(*NILS SHARED*)` et leurs pendants pour LEGACY [V `.claude\settings.json` l. 93-96] refuseront toute commande qui cite ces noms. Les chemins dans N, les noms de fichiers des listes passés en ligne de commande et les messages de commit ne doivent pas les contenir. Si un refus survient, on s'arrête et on demande à Kris. Pas de contournement par un fichier de chemins.

| Niveau | Contenu |
|---|---|
| TECH | Mode `count` de Grep (ne renvoie que des nombres) ; absence de shell chez ATHÉNA ; règles de refus sur les noms de G: dans les commandes (SYMB face à un chemin construit) |
| MANDAT | Conditions 1 à 6 |
| RR | DEVOS peut lire Q par le shell (R1) ; un nom de fichier venu de G: peut porter une consigne ; un message d'erreur d'outil peut citer un fragment de contenu |
| NV | Respect effectif des conditions en dehors des déclarations et des transcriptions ; accès non journalisés |

---

## 4. P-12 : exécution de l'assemblage et des 97 tests de I4 sur le W3

**Avis : BLOQUÉ** tant que les conditions EX-1 à EX-6 ne sont pas prouvées et que Kris n'a pas tranché EX-5. Il s'agit d'exécuter du code venu de G: sur un poste où coexistent Hermes, G: synchronisé et des secrets d'utilisateur [I]. L'environnement d'exécution n'est pas connu (version de Node [I]).

| # | Condition | Preuve attendue | Niveau |
|---|---|---|---|
| EX-1 | B9 traité de façon que les tests ne lisent **que** l'extraction neuve du dépôt (voie (a) ou (b) du contrat ; la voie (c) est incompatible) | Décision écrite (JEV, CORE, ZEUS) | MANDAT |
| EX-2 | Déclaration de CORE (passation) : moteur et version exacte ; dépendances externes (aucune, ou embarquées et empreintées dans le manifeste) ; commandes exactes d'assemblage et de test ; fichiers lus et écrits ; usage du réseau, de sous-processus et de variables d'environnement | Passation CORE | [D] |
| EX-3 | **Comptages statiques** sur les sources importées dans N (Grep `count`, sans affichage) : API réseau (`http`, `https`, `net`, `tls`, `dgram`, `dns`, `fetch(`, `WebSocket`, `XMLHttpRequest`, `axios`, `undici`) ; sous-processus (`child_process`, `exec`, `spawn`) ; chemins absolus (`[A-Za-z]:\\`, `Mon Drive`, `hermes` sans casse) ; `process.env` ; `eval(`, `new Function` ; écritures (`writeFile`, `appendFile`, `unlink`, `rm`). Chaque occurrence est localisée par le mot-clé seul et rapprochée de EX-2 | Tableau des comptages dans le rapport de I4 | TECH (mode `count`) et MANDAT |
| EX-4 | **Lieu et moteur** : extraction neuve (`clone --no-hardlinks` local) dans un dossier dédié hors N, hors G:, hors Q. Moteur appelé par chemin absolu, **jamais celui de Hermes**, version relevée. Aucune installation : ni `npm install`, ni `npx`, ni téléchargement. Si la version le permet, modèle de permissions de Node (`--permission`, lecture et écriture limitées à l'extraction et à un dossier de sortie, sous-processus refusés). Le contour exact de ce modèle selon la version est [I] et doit être vérifié dans la documentation de la version installée. Il ne couvre pas le réseau dans les versions que je connais [I à confirmer] | Commande exacte et sortie de version dans le rapport | TECH partiel |
| EX-5 | **Réseau** : aucune garantie technique sur le W3 sans changement de système. Kris choisit : (a) une règle temporaire de pare-feu sortant sur le seul binaire employé (changement de système, réversible ; effet sur Hermes [I]) ; (b) l'acceptation du risque si EX-2 déclare « aucun réseau » **et** si EX-3 donne 0 sur les API réseau ; (c) une exécution sur un autre poste ou dans un bac à sable Windows (disponibilité [I]). **Recommandation : (b) si les deux conditions sont réunies, sinon (a)** | Décision de Kris | Décision |
| EX-6 | **Exécutant** : pour la première exécution, DEVOS dans une session en mode **Manuel** où Kris voit et approuve chaque commande, ou Kris lui-même. Sortie limitée à l'empreinte de l'assemblage et aux nombres de tests réussis, échoués et ignorés, avec le nom des tests en échec. Le journal détaillé va dans un fichier que les agents ne lisent pas (les traces d'échec peuvent citer des entrées de banc) | Rapport ; mention du mode | MANDAT |
| EX-7 | Empreinte de l'arborescence de l'extraction avant et après, égale hors du dossier de sortie déclaré ; `git status --porcelain` vide hors de ce dossier | Deux manifestes `integrite` | MANDAT ; écriture hors extraction : NV |
| EX-8 | Arrêt sur toute erreur de connexion, tout refus du modèle de permissions, toute lecture hors de l'extraction ou tout test qui ne s'exécute pas | Rapport | MANDAT |
| EX-9 | Le contrôle (6) de IQ (rejeu par QUALYS) suit les mêmes conditions | Rapport QUALYS | MANDAT |
| EX-10 | Avant toute exécution : recherche de motifs forts **et** de motifs de forme de valeur sur l'export gelé `792622d8…` et sur le candidat `daf83f8b…` (réponse à Q-C5). Un motif fort arrête I4 : un artefact gelé ne s'assainit pas (INV-1) | Comptages | TECH (`count`) |

---

## 5. P-13 et B6 : exports « sanitisés » contre « secrets en dur »

**Faits disponibles**
- LEGACY déclare que ses empreintes portent sur des fichiers « déposés et sanitisés », pas sur la source n8n [D EX-1H l. 41].
- Un fichier d'origine contenant des clés publishable a pu rester dans l'historique des révisions de Drive [D EX-1H l. 109, L-8, hypothèse de LEGACY].
- B6 : « secrets en dur signalés dans les workflows de production » [D K `DECISIONS_ET_BLOCAGES_v4.md` l. 64]. Les exports n'ont pas été ouverts (B6) [D EX-00 l. 44].
- Objet exact de B6, workflows déployés dans n8n ou exports déposés : [I].

**Analyse.** Les deux déclarations peuvent être vraies ensemble : B6 viserait les workflows **déployés**, et LEGACY aurait assaini les exports **avant dépôt**. C'est une hypothèse, pas un fait. « Sanitisé » est une déclaration. L'égalité d'empreinte avec le manifeste LEGACY prouve qu'un fichier est identique à celui que LEGACY a empreinté. Elle ne prouve pas l'absence de secret. Une clé « publishable » est conçue pour être publique, mais elle est reconnue par un motif fort (jeton signé) et elle est `REFUSE_SECRET` au sens du contrat jusqu'à un classement de SECURITY. Il faut aussi tenir compte de l'alerte `club.mes_golfs(text)` appelable par `anon` (D-043).

**Avis : B6 n'est pas levé. I2 (b) est BLOQUÉ.** Pour le lever, export par export :
1. LEGACY déclare, par passation transmise par Kris, l'objet et la méthode de l'assainissement (champs traités, outil, empreintes avant et après, emplacement des originaux).
2. **Kris**, hors de Claude et **avant toute copie dans Q**, lance sur les six exports la recherche de motifs en **comptage seul** (motifs forts et de forme de valeur, §6.2, fournis sous forme de fichier de motifs). Il remet les nombres par fichier et par catégorie, jamais une valeur.
3. Si tout est à 0 : SECURITY lève B6 pour l'export, sur ces preuves. L'export suit ensuite la voie V1 normale.
4. Sinon : l'export n'est pas importé. Un assainissement exige un outil (P-06 bis) sous SECURITY, des originaux dans l'espace restreint (emplacement [I]) et une double empreinte. Kris est informé que des secrets ont séjourné dans Drive (AR-3 : vérification et rotation, par Kris seulement).
5. Les brouillons `26c4315e` et `3b42059f` ne sont pas importés : accord. L'export « Règles reconstitué » porte la mention « reconstitué » dans la table d'origine.

**I2 (a) : RESTREINT.** Les références de projets et l'adresse interne de l'inventaire hors n8n [D EX-1H l. 18] ne sont pas des secrets. Ce sont des **informations d'infrastructure**, admissibles dans N tant que le dépôt n'a pas de distant. Elles sont marquées « infra » dans la table d'origine et réexaminées avant tout premier envoi distant (I10). `05_SKILLS\EXPORT_DEFINITIONS_PROD_LOT1_v1\` est un **export** au sens d'EXC-7 (données personnelles par défaut), et `05_SKILLS` a déjà donné deux rencontres de données personnelles (D-042). Ce dossier est `DIFFERE` jusqu'à un comptage RC-DP et une décision de ZEUS. Le contrat le classe en entrée de I2 (a) : c'est un écart à corriger.

---

## 6. P-05 : mots-clés génériques ; interprétation de RC-DP en attente

### 6.1 Constat

RC-DP §2.2 point 4, que j'ai rédigé, dit : « si un motif de secret est trouvé, le fichier n'est pas lu ». La liste de motifs contient les mots-clés génériques `secret`, `token`, `service_role` et `mot de passe`. **L'interprétation appliquée en F01-R (un mot-clé générique exclut la fenêtre, pas le fichier) s'écarte donc du texte** [V SEC-NE-08 l. 80-82 ; `EXCLUSIONS_G.md` l. 47]. Le texte, pris à la lettre, est inapplicable : le mot « secret » figure dans presque tous les documents de gouvernance, ce contrat compris (24 occurrences, §0).

### 6.2 Règle validée (applicable dès maintenant, aux lectures comme à l'import)

| Classe | Motifs | Lecture (ATHÉNA, ATLAS) | Import (lot I) |
|---|---|---|---|
| **F** forts | Préfixes de jetons, `eyJ` suivi de 10 caractères ou plus, `-----BEGIN`, `bearer` suivi d'une valeur, `password=`, `api_key=` ou `apikey:` suivis d'une valeur, chaînes de connexion avec identifiants (`://…:…@`) | Fichier non lu, chemin seul, ajouté à U2, remontée | `REFUSE_SECRET` ; artefact gelé : arrêt du lot |
| **V** forme de valeur | Mot-clé générique suivi, à moins de 5 caractères (`:`, `=`, guillemet, espace), d'une suite de 16 caractères ou plus de `[A-Za-z0-9+/_.-]`. **Comptage seulement** | Comme F | Comme F |
| **G+** proche d'un identifiant | `service_role`, `mot de passe`, `password` ou `api_key` sans valeur sur la ligne | Fenêtre exclue (ligne ± 2), signalement à Kris (complément U2) | `DIFFERE` jusqu'à ce que **Kris** examine la ligne hors de Claude, ou que le propriétaire déclare par écrit qu'elle ne contient pas de valeur. Motif : la valeur peut être sur la ligne suivante (JSON ou YAML sur plusieurs lignes), ce que V ne voit pas |
| **G** générique | `secret`, `token` (hors `max_tokens`), `credential` | **Interprétation VALIDÉE** : fenêtre exclue (ligne ± 2), **à condition que F = 0 et V = 0 sur le fichier**, comptages notés | `IMPORTE` admis si F = 0 et V = 0, avec au manifeste « fichier:ligne:mot-clé:G, F=0, V=0 » |

**EXC-8 précisé.** Une exclusion de lecture due à un mot-clé G ne rend pas le fichier inimportable : les octets sont importés entiers, et la ligne n'a été exclue que par précaution de lecture. En revanche, une exclusion de **contenu** (données personnelles, attendus, G+ non levé) rend le fichier `EXCLU` ou `DIFFERE`. L'import est entier ou n'a pas lieu. La correction éventuelle de la source revient à son propriétaire, hors des agents, et produit une nouvelle empreinte.

**Garanties.** TECH : le mode `count` de Grep. MANDAT : le choix des motifs et leur application. **RR** : un secret sans préfixe connu et éloigné de tout mot-clé n'est pas détecté ; un fichier en UTF-16 sans marque d'ordre des octets, ou un secret encodé (base64 dans du JSON), peut échapper aux motifs.

### 6.3 Cas actuel : ANNEXE_S8_v2 et la l. 458 du contrat commun v2

- Faits [V ANNEXE_S8_v2 l. 410-412] : comptage de secret = 1, l. 458, mot-clé « token », 0 `max_tokens` ; fenêtres lues l. 281-310, 371-387 et 403-435, disjointes de l. 456-460 ; écart signalé par l'auteur.
- La v2 ne rapporte **pas** de comptage F ni V sur le contrat [I]. Selon la règle du §6.2, la lecture passée est **régularisable**, pas encore régularisée.
- Contrôle de recopie [V] : ANNEXE_S8_v2 donne 0 en motifs F et V (Grep `count`).
- **Avis : écart non bloquant.** Il est régularisé par un comptage F et V sur le contrat (ATHÉNA, Grep `count` sur le fichier nommé de G:, ou DEVOS sur la copie de Q après le GO 2). Si F ou V ≠ 0 : incident à remonter à Kris (fichier et ligne), et les lectures v1 et v2 sont requalifiées.
- **Point à éclaircir** : la v1 relevait 2 occurrences, la v2 en relève 3 (cause [I] selon l'auteur). Si les groupes de motifs sont identiques, le fichier de G: a changé, alors que le contrat est gelé (`41dc385e…`). Le contrôle d'empreinte de I3 tranchera. Une inégalité arrête I3.

### 6.4 Levée de l'« AL-5 » d'EX-1C (contrat R4/AIG v2), préalable à I3

1. Comptage F et V sur le contrat : 0 exigé.
2. l. 458 (G, « token ») : levée si F = 0 et V = 0.
3. l. 83 et 392 (« naissance », motif de données personnelles) : un artefact gelé ne s'assainit pas. Il faut une déclaration écrite de JEV ou de CORE (auteurs) ou un examen par Kris, hors de Claude : « aucune donnée d'une personne réelle ». Sinon, le contrat ne peut pas entrer dans N sans décision de Kris.
4. L'empreinte de la copie de Q est égale à `41dc385e…` (empreinte complète).

---

## 7. Autres points du §8 et écarts du §9

### 7.1 Points du §8

| # | Avis de SECURITY |
|---|---|
| P-03 | Pas de décision de SECURITY. Condition : RB-9 (§7.4). Le nom `BANC_AIG_A0_ENTREES_R3_v1_1.json` déclenche la règle de doute d'EXC-5 (« banc ») : `DIFFERE` sans CORP-01 |
| P-04 | Les listes sont établies par ATHÉNA (Glob, sans shell) ou par CORE (passation), puis relues par ZEUS. **DEVOS ne produit pas de liste** : il faudrait lister G: |
| P-06 | **Pas de nouvel outil à développer.** La recherche de motifs se fait avec Grep en mode `count` et localisation par mot-clé (comme RC-DP), et avec `git grep -c` pour l'historique (IQ 4 : sortie `rev:fichier:nombre`, sans contenu). Les motifs F, V, G+ et G sont versionnés dans un fichier `outils/motifs_secrets.txt` relu par SECURITY. Les témoins d'I0 sont synthétiques (sur le modèle de F00 SEC-03). Un outil d'**assainissement** (I2) est un développement : GO 3, sous SECURITY |
| P-07 | **Favorable** à `.gitattributes` (`* -text`) : il protège INV-3 sans effet sur la sécurité. **Favorable** à `outils/integrite/`, copie à l'octet de l'outil qualifié en F00 : il s'agit de lire le laboratoire, sans le modifier. `integrite` est lancé par chemin absolu, avec un interpréteur qui n'est pas celui de Hermes, et `python -I`. Décision de Kris (extension de D-027) |
| P-08 | Sans objet pour la sécurité. Condition : le manifeste et la table ne contiennent aucun chemin absolu de G: utilisé par un script (§2.2, point 2) |
| P-09 | Indifférent pour la sécurité. Préférence pour une identité DEVOS distincte, locale, sans adresse réelle, pour la traçabilité. Décision de ZEUS |
| P-10 | Q : `C:\NILS\quarantaine\LOT-I\` admis si Kris vérifie qu'elle n'est ni synchronisée ni sauvegardée dans le nuage. Après le verdict IQ : **vidage par Kris**, hors de Claude. Le manifeste source est conservé hors machine. Q n'est jamais commitée |
| P-11 | Tant que ce n'est pas précisé, la lecture la plus stricte s'applique (contrat q1.6 `DIFFERE`) : accord |
| P-14 | Décision de Kris. Pour la sécurité : quelle que soit la copie retenue, les fichiers U2 (n° 2 à 8, 19, 20), AL-1, le verdict de réconciliation V5 et le verdict de qualification R3 restent `EXCLU`. Les verdicts de SECURITY de la copie B ne sont pas du patrimoine technique : ils restent dans G: |
| P-15 | Exigé : empreintes complètes sur 64 caractères. Un préfixe ne vaut pas empreinte de gel. Sans empreinte complète, I3 ou I4 est arrêté pour le fichier |

### 7.2 Écarts du §9

| Écart | Avis |
|---|---|
| 1. D-024 et le lot I | Confirmé. Traité au §2.3 : il revient à Kris |
| 2. D-050 et `EXCLUSIONS_G.md` §3 | La règle la plus stricte (`DIFFERE`) est la bonne. Il faut aussi tenir compte du motif de maintien donné par SEC-NE-11 §4 : prénoms déclarés fictifs à vérifier et contamination des auteurs (RB-9) |
| 3. « Conforme au déployé » sous R6 | Accord avec la reformulation, à condition qu'elle soit portée telle quelle : « conforme à la baseline LEGACY du 23/11 [D], non revérifié contre le déployé ». `prod/` n'est jamais présenté comme conforme à la production. I2 reste hors du chemin critique |
| 4. `.gitignore` | Accord : `check-ignore` ne remplace pas un contrôle, et un fichier ignoré est une anomalie. Fait connexe [V] : `ignorecase = true` (`.git\config` l. 6), donc `*secret*` couvre `U2_DOSSIER_SECRETS_KRIS.md` par la casse. Ce fichier n'a **pas** de ligne dédiée dans `.gitignore`, contrairement à U1. Recommandation non bloquante : ZEUS vérifie `check-ignore` et `ls-files` sur ce fichier, et ajoute une ligne nominative, comme pour U1 |
| 5. `INTEGRATION_MNEMO_E1` | Accord : A4 est insuffisante. Voir P-14 et le §7.3 |
| 6. Pas de contradiction avec un contrat gelé | Constat partagé, sous réserve du §6.3 (2 ou 3 occurrences) |

### 7.3 Points nouveaux relevés par SECURITY

1. **Homonymie AL-5 (RB-8, bloquante pour I3).** « AL-5 » désigne deux choses : le contrat R4/AIG v2 [V EX-1C l. 20] et `VERDICT_SECURITY_RECONCILIATION_V5` [V `EXCLUSIONS_G.md` l. 16 ; EX-1D l. 40]. EXC-4 exclut « AL-1 à AL-5 », alors que I3 importe le contrat v2 « une fois AL-5 levé ». Le contrat se contredit. ZEUS renomme l'un des deux (proposé : AL-C1 pour le contrat v2) et l'avenant au contrat le reprend.
2. **`E2_FANZONE_SEC\` (copie A) et `M4\banc\`** : le premier évoque des vulnérabilités de Fanzone en production (D-047) ; le second, un banc (règle de doute d'EXC-5). Ils sont `DIFFERE` jusqu'à un classement, par SECURITY sous mandat pour le premier, et par CORP-01 pour le second.
3. **La note sur les secrets en clair dans n8n** se trouve sous `E2_2\C4_C5\` de la copie B [D U2 n° 8]. Elle est `EXCLU` (EXC-1), mais elle est rangée dans l'arborescence que I4 conserve. La complétude d'I4 la porte comme `EXCLU`, sans jamais l'empreinter.
4. **Configuration Git globale et système** : [I]. La règle `PowerShell(*git* config *)` refuse `git config` aux agents (D-037). Kris vérifie lui-même l'absence de `core.hooksPath`, de `filter.*`, d'`include` et de `url.*.insteadOf` (PG-6). Dépôt local [V] : aucun `remote`, `autocrlf = false`, crochets d'exemple seulement (`*.sample`).

### 7.4 Anti-contamination des auteurs de corpus neufs (RB-9)

SEC-NE-11 §4 maintient l'exclusion de R3, M3 et `R4_AIG_DEV`, notamment pour ne pas contaminer les auteurs des corpus neufs. Une fois dans N, ces bancs seraient lisibles par toute session qui travaille dans le dépôt. **Condition** : les entrées de bancs brûlés (I5, et I4 par la voie B9-a) ne sont importées qu'après le gel du corpus R4/AIG officiel et de NR-LEG CONT, **ou** après une déclaration de Kris que les sessions d'auteur (JEV, QUALYS dédiée) n'ont pas accès à N. Elles passent aussi le contrôle RC-DP des prénoms.

---

## 8. Contrôles exigés, lot par lot

| Lot | Avant | Après |
|---|---|---|
| Tous | Liste relue par ZEUS ; noms comparés sans tenir compte de la casse (EXC-2 étendu, RB-5) ; Q listée par noms avant toute empreinte (INATTENDU non empreinté) ; manifeste source ancré hors machine ; comptages F, V, G+, G et RC-DP (adresse, téléphone, suites de chiffres, licence) sur chaque candidat ; `check-ignore` ; `git remote` vide ; liste exacte par `git diff --cached --name-only`, sans `git add -A` | Empreinte du blob `HEAD:<chemin>` et d'une extraction neuve = manifeste source = Q = référence ; complétude des statuts ; noms de configuration dans N = 0 ; `git grep -c` des motifs F et V sur le commit = 0 ; aucun chemin de G: dans les messages de commit |
| I0 | `.git\config` relu (Read) ; configuration globale vérifiée par Kris (PG-6) | Témoins synthétiques : CRLF et LF conservés ; faux secret synthétique détecté, **sans valeur affichée** ; `check-ignore` détecte un nom piégé ; un faux `CLAUDE.md` synthétique placé dans un dossier de test **hors N** est détecté par le comptage de noms |
| I1 | Q-A et Q-B séparées ; fichiers U2 et AL absents des listes (comptage par nom) | Somme des statuts = taille des listes ; 25/25, 29/29 et 9/9 retrouvés ; `DIVERGENT` listés par sous-dossier |
| I3 | Homonymie AL-5 résolue ; levée selon §6.4 ; empreintes de gel complètes | Blob = empreinte de gel ; une seule version par contrat |
| I4 | Comme I1, plus EX-10 ; pour l'exécution, EX-1 à EX-6 | Assemblage = `daf83f8b…` ; 97/97 ou critère redéfini par écrit (B9-b) ; EX-7 et EX-8 |
| I5 | CORP-01 écrit, fichier par fichier ; RB-9 ; RC-DP sur les prénoms | Recherche par nom (EXC-5) et par empreinte (attendus R3 `a01d78c7…` et toute empreinte scellée lisible) = 0 |
| I2 | (a) Comptages F, V et RC-DP ; `EXPORT_DEFINITIONS_PROD_LOT1_v1\` `DIFFERE`. (b) Bloqué : levée de B6 selon §5 | Marquage « infra » ; double empreinte quand des assainis existent (GO 3) |
| IQ | Tous les rapports de lot présents | Contrôles (1) à (8) du contrat, plus noms de configuration = 0, plus `git grep -c` F et V sur **tout** l'historique = 0 ; CB-2 par nom et par empreinte ; vidage de Q par Kris constaté |

### 8.1 Preuves à réunir avant le GO 2

| # | Preuve | Qui | État |
|---|---|---|---|
| PG-1 | Décision écrite de Kris sur R1 et D-024 pour le lot I : acceptation limitée (a) ou isolation (b) (§2.3) | Kris | [I] à obtenir |
| PG-2 | Réserves RB-1 à RB-10 intégrées au contrat (v2), ou annexées par référence dans la décision de GO 2 | ATHÉNA, ZEUS | À faire |
| PG-3 | Homonymie AL-5 résolue dans `EXCLUSIONS_G.md` et dans le contrat (RB-8) | ZEUS | À faire |
| PG-4 | Décision P-07 (`.gitattributes`, `outils/`) | Kris | [I] |
| PG-5 | Q non synchronisée et non sauvegardée dans le nuage (P-10) | Kris | [I] |
| PG-6 | Configuration Git globale et système sans `hooksPath`, `filter`, `include` ni `insteadOf` | Kris | [I] |
| PG-7 | Configuration locale : aucun distant, `autocrlf=false`, aucun crochet actif | SECURITY | **[V]** ce jour (§7.3, point 4) |
| PG-8 | Fichier de motifs F, V, G+ et G rédigé et relu par SECURITY (P-06) | ATHÉNA ou DEVOS après le GO 2, relu par SECURITY | Peut être livré en I0 ; non requis avant le GO 2 |
| — | Passation CORE et arbitrage ALP-I1R (conditions 1 et 2 de D-049 A3) | CORE, Kris | Hors de cet avis |

**Non requis avant le GO 2, mais requis avant le lot concerné** : B6 (I2 b), B9 et EX-1 à EX-10 (exécution d'I4), CORP-01 et RB-9 (I5, B9-a), levée de l'AL-5 d'EX-1C et P-15 (I3, I4), ALP-I1R par sous-dossier (I1).

---

## 9. Réserves

### 9.1 Bloquantes

| # | Réserve | Porte sur |
|---|---|---|
| RB-1 | V1 seulement. V3 bloquée, V4 rejetée. Les conditions 1, 3 et 6 du §2.2 sont respectées | Tous les lots |
| RB-2 | Chemins relatifs ; aucun chemin construit à partir de l'origine (§2.2, point 2 ; D-030) | Tous les lots |
| RB-3 | Manifeste source ancré hors machine ; un fichier `INATTENDU` n'est ni empreinté ni ouvert (§2.2, points 4 et 5) | Tous les lots |
| RB-4 | Sorties sans contenu ; commandes interdites ; aucune exécution hors du §4 ; contenu importé non lu par un agent qui a un shell avant une décision de Kris (§3, conditions 1 à 3 et 5) | Tous les lots |
| RB-5 | Noms de configuration = 0 dans Q et dans N ; EXC-2 appliquée sans tenir compte de la casse (§3, condition 4) | Tous les lots |
| RB-6 | Règle P-05 du §6.2 (F, V, G+, G) ; EXC-8 précisé | I1 à I5 |
| RB-7 | Exécution de l'assemblage et des tests : BLOQUÉE jusqu'à EX-1 à EX-6 et à la décision de Kris sur EX-5 | I4, IQ (6) |
| RB-8 | Homonymie AL-5 résolue ; levée de l'AL-5 d'EX-1C selon §6.4 ; empreintes complètes (P-15) | I3, I4 |
| RB-9 | Entrées de bancs brûlés : CORP-01 et anti-contamination (§7.4) | I4 (B9-a), I5 |
| RB-10 | I2 (b) bloqué tant que B6 n'est pas levé selon le §5 ; `EXPORT_DEFINITIONS_PROD_LOT1_v1\` `DIFFERE` | I2 |
| — | **PG-1 : décision de Kris sur R1 et D-024.** Ce n'est pas une réserve de SECURITY : c'est un préalable que seul Kris peut lever | GO 2 |

### 9.2 Non bloquantes

- NB-1 : règles `Read`, `Grep` et `Glob` de refus sur Q pour les sessions autres que celle de DEVOS. Option de Kris, TECH partielle (§2.3).
- NB-2 : ligne nominative pour `U2_DOSSIER_SECRETS_KRIS.md` dans `.gitignore`, avec vérification `check-ignore` et `ls-files` par ZEUS (§7.2, point 4).
- NB-3 : « `core.autocrlf=false` posé en I0 » devient « vérifié en I0 » : il est déjà en place (D-037).
- NB-4 : comptage F et V sur le contrat commun v2 pour régulariser les lectures d'ANNEXE_S8 v1 et v2 (§6.3) ; explication de l'écart entre 2 et 3 occurrences.
- NB-5 : A5 (consultation de l'activité Drive par Kris) recommandée après chaque copie V1.
- NB-6 : classement par SECURITY, sous mandat, de `E2_FANZONE_SEC\` avant tout import (§7.3, point 2).

### 9.3 Distinction des niveaux

| Niveau | Contenu |
|---|---|
| Interdiction imposée par un outil | Absence de shell chez ATHÉNA et ATLAS ; écriture dans G: refusée aux outils de fichier ; refus des commandes qui citent les noms de G: (SYMB face à un chemin construit) ; refus de `git config` ; mode `count` de Grep |
| Règle de mandat | Toutes les réserves RB-1 à RB-10 ; A1 à A4-ter ; RC-DP ; exclusions |
| Risque résiduel | R1 : tout processus du compte lit Q, G: et Hermes ; injection par des noms de fichiers ou des messages d'erreur ; secrets non détectables par motif ; réseau pendant l'exécution si EX-5 (b) ; transcriptions |
| Non vérifiable par SECURITY | Accès non journalisés ; application effective des règles hors des déclarations ; état de la configuration Git globale ; synchronisation de Q ; contenu réel des fichiers de G: |

**Toujours applicables** : R1, R6, D-024, A1 à A4-ter, X-13, RC-DP, `EXCLUSIONS_G.md`, SEC-NE-11. GO 0 jusqu'à la confirmation de Kris.

---

## 10. Contrôle de sortie

- Empreinte du contrat après lecture : voir le compte rendu à ZEUS (recalculée par `Get-FileHash` après l'écriture de ce fichier).
- Ce fichier ne contient aucune valeur de secret, aucune donnée personnelle et aucun attendu. Les empreintes citées viennent de documents déjà lisibles.
