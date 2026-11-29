# SEC-NE-02 — Proposition consolidée de SECURITY pour NE-PREP-01

- **Mission** : NE-PREP-01 / NP1-SEC-B. Délégation de ZEUS du 29/11/2026. Elle fait suite à SEC-NE-01, qu'elle consolide sans la recommencer.
- **Auteur** : SECURITY. **Date de l'avis** : 29/11/2026. **Statut** : PROPOSÉ, soumis à l'arbitrage de Kris (NP1-ARB).
- **Cadre** : GO 0, mandat « NILS FACTORY v2 — Initialisation opérationnelle » (D-026), D-027, D-028, D-030 et D-031.
- **Écritures de SECURITY** : ce fichier et `settings_candidat_NE-PREP-01.json`, tous deux dans `C:\NILS\nils-engine\preparation\NE-PREP-01\`. Rien d'autre n'a été écrit.
- **Rien n'a été installé et aucun essai de permission n'a été exécuté.** Seule opération shell : la validation syntaxique du fichier candidat (`ConvertFrom-Json`), son décompte et son empreinte. Ce fichier est hors de toute zone protégée.
- **Conventions** : [V] vérifié avec preuve · [D] déclaré, avec sa source · [I] inconnu · **TECH** protection imposée par l'outil · **SYMB** protection symbolique (un motif textuel ou un nom non établi, facile à contourner) · **MANDAT** règle de discipline sans effet technique.

---

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| Outils de SECURITY dans cette session | Read, Glob, Grep, Write, Bash, PowerShell et l'outil de remise du résultat. Aucun outil MCP n'est exposé [V]. |
| Consignes injectées (R6) | Les consignes du serveur **computer-use** sont de nouveau injectées dans la session de SECURITY [V, 29/11]. Elles poussent à prendre des captures d'écran, à piloter le poste et, « en mode auto », à lire et modifier les fichiers par `cat`, `sed` et des scripts plutôt que par Read et Edit. Ce sont des actions hors mandat, et contraires à la leçon de D-030. Elles n'ont pas été suivies. Aucune consigne des six autres serveurs n'est apparue dans cette session. |
| Lecture des configurations | Uniquement avec Read : `nils-engine\.claude\settings.json` (20 règles deny, `"agent": "zeus"`), `laboratory\F00\.claude\settings.json` (26 règles), et la copie `cadrage\settings_utilisateur_W3.json`. `~/.claude` n'a pas été lu. Aucun script n'a parcouru de liste de chemins. |
| Concordance entre la configuration active et le commit `409d57d` | [D, ZEUS]. Je ne l'ai pas vérifiée : une comparaison Git aurait lu `.claude` par le shell, ce qui est l'accès indirect proscrit par D-030. C'est Kris qui la vérifie, à l'étape 1 de la procédure (§5). |
| Secrets dans les deux livrables | Aucun. Les identifiants des serveurs MCP sont des identifiants techniques, pas des secrets. Aucun nom de compte Windows n'y figure : le profil utilisateur est noté `~` ou `%USERPROFILE%`. |

---

## 1. Bilan de l'analyse

### 1.1 Permissions natives

| Mécanisme | Statut | Source |
|---|---|---|
| Une règle `Edit` refuse Write en création | **[V] TECH** | F00 M2-T8a (4 sous-agents) ; M2-C2 T-C1 et T-C3 (ZEUS) ; message « File is in a directory that is denied by your permission settings » |
| Une règle `Edit` refuse Edit, et Write en écrasement | [D] documentation, déclaration de Kris | non testé : T2 et T3 |
| Une règle `Read` refuse l'outil Read | **[V] TECH** | M2-T6b (SEC-03) |
| Glob et Grep sont soumis aux règles Read | [D] « au mieux » : **ne pas compter dessus** | Kris |
| `cat`, `sed`, redirections face aux règles Read et Edit | [D], non testé ; ni un script ni un interpréteur ne sont couverts | Kris |
| Motifs shell en deny | **[V] TECH, mais textuels** : refus constaté quand le texte correspond, y compris en majuscules (T-X1, T-X2) ; contournement par un chemin construit [V] (D-030) | M2-C2, SEC-NE-01 §0 |
| Ancrage de la forme relative `/…` (racine du projet ou dossier du fichier de réglage) | [I] : c'est pourquoi chaque règle protectrice est doublée en forme absolue `//c/…` | SEC-NE-01 §1 |
| Sensibilité des règles de chemin à la casse, noms courts 8.3, résolution des liens | [I] | — |
| Liste `tools` d'un sous-agent | [V] partiel : aucun outil MCP dans la session de SECURITY ou d'ATHÉNA | sessions |
| Liste `tools` de l'agent principal | [D] | inventaire de ZEUS |
| Règle `ask` en mode `auto` | [I]. **Elle n'est retenue nulle part comme protection.** La candidate ne contient aucune règle `ask`. | ATHÉNA D2 |
| Sandbox native de Claude Code sous Windows natif | [D] non disponible. Aucune clé `sandbox` n'est proposée. | documentation |
| deny l'emporte sur allow | [D] documentation, cohérent avec F00 | — |

### 1.2 `.claude` et le cadrage

- **`nils-engine\.claude`** : aujourd'hui protégé seulement par `Edit(/.claude/**)` en forme relative, et par des motifs shell. Statut : DÉCL. La candidate ajoute la forme absolue, qui a été éprouvée dans F00 (règle S-01). Le protocole T1 à T5 couvre la création, Edit, l'écrasement, un sous-dossier, ATLAS et ZEUS.
- **`C:\NILS\cadrage`** : protégé par le **mandat seul** [V : aucune règle ; ACL héritée en modification]. La règle `Edit(//c/NILS/cadrage/**)` (S-07) apportera une protection **TECH contre les outils de fichier** (Write et Edit), une fois l'essai T6 réussi. Elle ne protège rien contre un script ni un interpréteur (R1). La protection contre le shell reste donc la **détection** par le manifeste (empreinte `216cd783…0d3561` conservée par Kris hors du W3) : ce n'est pas une prévention.
- **Laboratoire F00** : même schéma (S-08). F00 est fermé et personne n'a besoin d'y écrire : cette règle n'a aucun coût.

### 1.3 Connecteurs MCP

- **Démontré [V]** : les consignes d'un serveur interdit sont injectées malgré la règle deny. C'est observé chez SECURITY (28/11 et 29/11) et chez ATHÉNA. **Une règle deny n'empêche ni la connexion du serveur ni l'injection de ses consignes.** Elle ne lève pas R6.
- **Déclaré [D]** : `mcp__<serveur>` et `mcp__<serveur>__*` refusent l'appel. Ce n'est démontré pour aucun serveur, pas même computer-use.
- **Inconnu [I]** : le nom technique exact des serveurs dans les noms d'outils. Une règle dont le nom ne correspond pas à l'outil est **inerte**, sans aucun effet. Les noms de la candidate sont donc des hypothèses à confirmer avant l'installation (§2.4).
- **Protection réelle aujourd'hui** : l'**absence de capacité**, puisqu'aucun outil MCP n'est chargé chez les agents [V pour les sous-agents, D pour ZEUS], et l'interdiction du mandat (D-026). La règle deny vient en renfort, en défense en profondeur.
- Une règle porte sur le nom de l'outil, pas sur ses arguments [D]. Elle ne sépare donc ni la recette de la production, ni la lecture de l'écriture d'un même outil SQL. D'où X-09.

### 1.4 Skills externes

- Seuls ZEUS et ATLAS disposent de l'outil Skill [V, F1 d'ATHÉNA]. Le risque est donc concentré sur ces deux agents.
- `Skill(<nom>)` : syntaxe [D]. Préfixe `Skill(<espace>:*)` : [I]. Un Skill global nouveau reste autorisé tant qu'il n'est pas énuméré. **La protection des Skills est une liste à tenir à jour, pas un refus par défaut.**
- Même si une règle Skill est inerte, `update-config` ne permet pas, à lui seul, de s'attribuer des droits : l'écriture de `.claude` et de `~/.claude` est refusée par S-01, S-09 et l'ancienne règle relative. Les deux couches sont indépendantes.

### 1.5 Accès indirects

| Vecteur | Statut actuel | Traitement proposé | Niveau |
|---|---|---|---|
| Scripts, interpréteurs (python, node, .NET), chemins construits, Copy-Item, robocopy | ouvert, démontré [V] (D-030) | aucun nativement ; R1 maintenue ; isolation avant toute donnée réelle (X-13) | MANDAT |
| **`claude` lancé depuis le shell** (session imbriquée, `--dangerously-skip-permissions`, `--settings`, `claude mcp add`, `claude config`) | **ouvert, et absent de la matrice** : c'est le moyen le plus direct de s'attribuer des droits | S-13 (motifs) et O-19 (`disableBypassPermissionsMode`) | SYMB pour les motifs ; [D] pour la clé |
| `.mcp.json` à la racine ou dans un sous-dossier | ouvert | S-05, en forme absolue avec `**` | TECH après essai (complémentaire C1) ; DÉCL sinon |
| `.claude` et `CLAUDE.md` imbriqués | ouvert ; leur prise en compte par Claude Code est [I] | S-02, S-03, S-04 | idem |
| `CLAUDE.md`, `AGENTS.md`, `GOVERNANCE.md`, `CODEOWNERS` à la racine | ouvert | S-03 et S-06 | DÉCL (même mécanisme que S-01) |
| `.claude\settings.local.json`, hooks déclarés dans un réglage | couvert par la règle `.claude` si T1 à T5 réussissent | S-01 | TECH après T1 à T5 |
| **`~/.claude.json`** (serveurs MCP de l'utilisateur, état du compte) et **mémoire automatique** dans `~/.claude` | ouvert, absent de la matrice | S-09 (écriture), O-17 (lecture), S-10 (lecture de `.credentials.json`) | TECH pour les outils de fichier après T8 ; SYMB face au shell |
| `core.hooksPath`, `git config`, `.git\hooks` | ouvert | S-11 (`.git` en forme absolue) et S-12 (motifs) | TECH pour les outils de fichier ; SYMB face au shell |
| `git checkout`, `restore`, `stash`, `reset --hard` écrasant `.claude` | ouvert : les règles Edit ne s'appliquent pas à `git.exe` | motif `*.claude*settings*` existant si le chemin est nommé ; sinon MANDAT. Le `ask` de l'utilisateur sur `reset --hard` n'a aucune valeur établie en mode auto | MANDAT |
| `git add -A` qui lit `.claude` (ETAT §4) | toléré par D-027, mais illustre R1 | recommandation : ajout par chemins explicites, `.claude` exclu ; les changements de `.claude` sont commités par Kris (§6, A-5) | MANDAT |
| Jonctions et liens symboliques vers `.claude` ou `cadrage` | ouvert ; la résolution des liens par les règles est [I] | S-15 (motifs `mklink`, `Junction`, `SymbolicLink`, `ln -s`) | SYMB |
| ACL, propriétaire | D-028 l'interdit (MANDAT) | S-14 (`icacls`, `Set-Acl`, `takeown`). La lecture des ACL reste possible par `Get-Acl` | SYMB |
| Variantes de chemin : casse, 8.3, UNC, `\\?\` | [I] | **pas de règle par variante** : on ne peut pas énumérer les combinaisons de casse. Un essai complémentaire (C2) établit si la comparaison ignore la casse ; les noms 8.3 forment le groupe [I] (§2.4) | à établir |
| Skills `update-config`, `schedule`, `loop`, `init`, `find-skills` | ouverts | O-10 et O-11 | TECH si l'essai T10 réussit ; inerte sinon |
| Navigateurs (Claude_Browser, claude-in-chrome) et computer-use | computer-use : deny inscrit et non démontré ; navigateurs ouverts | O-08 et O-09 ; computer-use maintenu | DÉCL ; R6 inchangée |
| Hermes face aux outils de fichier | repose sur le réglage utilisateur, dont la fidélité est [D] | S-17 : copie à l'identique des règles de l'utilisateur dans le projet. Cela ne modifie pas Hermes, et Hermes continue de fonctionner. | DÉCL (forme [V] dans F00 pour Read) |
| Hermes face au shell | MANDAT | O-18 (motifs sur les chemins) | SYMB |

### 1.6 Avis sur la matrice d'ATHÉNA

| # | Avis | Commentaire |
|---|---|---|
| X-01 | **Accord** | S-01, et T1 à T5. |
| X-02 | **Accord, avec ajouts** | J'ajoute `CLAUDE.local.md`. Conséquence pour E-K7 : un projet de `CLAUDE.md` rédigé dans `candidats\` doit porter un autre nom (par exemple `CLAUDE.md.candidat`). |
| X-03 | **Accord sur Edit ; réserve sur les variantes** | Les règles par variante de casse ne sont pas proposées : on ne peut pas les énumérer, et elles donneraient une fausse assurance. Elles sont remplacées par l'essai C2. Noms 8.3 : groupe [I]. Les motifs shell sur `cadrage` sont proposés en option (O-15), en deny et pas en `ask`, avec leur coût. |
| X-04 | **Accord, étendu** | J'ajoute `~/.claude.json` et la lecture de `.credentials.json`. Effet de bord : la mémoire automatique de Claude Code dans `~/.claude` n'est plus écrite par les agents. C'est voulu, car ces fichiers sont rechargés comme des instructions. |
| X-05 | **Accord** | Effet de bord du motif `*git* config *` : il refuse aussi un message de commit contenant « config » précédé et suivi d'une espace. |
| X-06 | **Accord** | Six connecteurs dans le socle (D-028), navigateurs en option (E-K11). Noms [I]. |
| X-07 | **Réserve partielle** | J'interdis ce qui est à risque, hors périmètre ou d'accès incertain (familles `data:`, `hostinger:`, `anthropic-skills:`). Je **n'interdis pas** les Skills intégrés seulement redondants et sans action indirecte (code-review, security-review, simplify, dataviz, claude-api, humanizer…) : les interdire ne protège rien, et ce serait un cloisonnement inutile. |
| X-08 | **Accord, sous forme d'options ligne par ligne** | O-01 à O-07. Pour la réouverture, il faudra retirer la ligne deny du projet, puisque deny l'emporte, puis appliquer D-011. |
| X-09 | **Accord ferme** | C'est la condition de toute ouverture de C3. Une règle de Claude Code ne peut pas la remplacer (§1.3). |
| X-10 | **Accord** | Appliquée ici (§0). |
| X-11 | **Réserve** | Pour tester une règle de chemin propre à un agent, il faudrait modifier une définition d'agent, ce qui est interdit dans ce cycle. Je ne l'inclus pas. L'indépendance de QUALYS et SECURITY reste fondée sur la détection (E-K6). |
| X-12 | **Accord** | §5. |
| X-13 | **Accord** | §7. |

---

## 2. Configuration candidate

**Fichier** : `C:\NILS\nils-engine\preparation\NE-PREP-01\settings_candidat_NE-PREP-01.json`. Il est inactif, car il n'est pas placé dans `.claude`.
- JSON valide (`ConvertFrom-Json`) [V]. `"agent": "zeus"` est conservé.
- 144 règles deny, toutes distinctes, plus la clé `disableBypassPermissionsMode`.
- SHA-256 tel que livré : `B35ED36BF882E773D66B8571DA86CD232779543B4F9F2AA851CA8A032FE5BB0D`.

**Composition** : les **20 règles actives à l'identique** (S-00), puis le socle (S-01 à S-18), puis **les options que je recommande** (O-…).
- Pour refuser une option, Kris supprime ses lignes, qui sont regroupées et dans l'ordre du tableau.
- Les options non recommandées n'y figurent pas.
- Le JSON n'admet pas de commentaires. La correspondance entre lignes et identifiants est donc tenue dans les tableaux ci-dessous.

### 2.1 Socle, à installer

| Id | Règles | Exigence | Motif | Statut | Limite |
|---|---|---|---|---|---|
| S-00 | les 20 règles actuelles, inchangées | — | non-régression | inchangé | — |
| S-01 | `Edit(//c/NILS/nils-engine/.claude/**)` | X-01 | les agents ne modifient pas leurs droits (D-011 R3) | TECH après T1 à T5 | ni le shell ni git |
| S-02 | `Edit(//c/NILS/nils-engine/**/.claude/**)` | X-02 | `.claude` imbriqué | DÉCL ; TECH si C1 | prise en compte de l'imbrication [I] |
| S-03, S-04 | `…/**/CLAUDE.md`, `…/**/CLAUDE.local.md` | X-02 | instructions permanentes | DÉCL | nommer autrement les projets (E-K7) |
| S-05 | `…/**/.mcp.json` | X-02 | ajout d'un serveur au projet | DÉCL | — |
| S-06 | `AGENTS.md`, `GOVERNANCE.md`, `CODEOWNERS` à la racine | X-02 | gouvernance réservée à Kris | DÉCL | — |
| S-07 | `Edit(//c/NILS/cadrage/**)` | X-03, D-028 | cadrage en consultation seule | TECH après T6 | shell : détection par manifeste seulement |
| S-08 | `Edit(//c/NILS/laboratory/**)` | X-03 | F00 fermé | TECH après T7 | idem |
| S-09 | `Edit(~/.claude/**)`, `Edit(~/.claude.json)` | X-04 | auto-attribution globale | TECH après T8 (`~/.claude`) ; DÉCL pour `.claude.json` | shell ; mémoire automatique bloquée (voulu) |
| S-10 | `Read(~/.claude/.credentials.json)` | rôle SECURITY (secrets) | identifiants de Claude | DÉCL (mécanisme [V] M2-T6b) | shell ; Glob et Grep « au mieux » |
| S-11 | `Edit(//c/NILS/nils-engine/.git/**)` | X-05 | hooks, config | DÉCL ; TECH si C3 | `git.exe` n'est pas concerné |
| S-12 | `*hooksPath*`, `*git* config *`, `*.git/hooks*`, `*.git\hooks*` (Bash et PowerShell) | X-05 | exécution de code par Git | SYMB (motifs) ; C4 | effet de bord sur les messages de commit |
| S-13 | `claude *`, `*claude.exe*`, `*claude mcp*`, `*claude-code*`, `*dangerously-skip-permissions*`, `*bypassPermissions*`, `*.claude.json*` (Bash et PowerShell) | ajout de SECURITY (§1.5) | session imbriquée sans règles | SYMB ; C5 | lancement par un script ou un chemin construit |
| S-14 | `*icacls*`, `*Set-Acl*`, `*takeown*` | D-028 | pas d'ACL ni de propriétaire | SYMB | `Get-Acl` reste disponible pour l'audit |
| S-15 | `*mklink*`, `*SymbolicLink*`, `*Junction*`, `*ln -s*` | ATHÉNA D2 | jonctions vers une zone protégée | SYMB | .NET, scripts |
| S-16 | voir S-17 | — | — | — | — |
| S-17 | les 10 règles du réglage utilisateur, à l'identique (Hermes, `nils-scraper`, `.env`, `auth.json`, `git push *`) | invariant 1 | ne plus dépendre de la fidélité [D] du réglage utilisateur | DÉCL (forme [V] dans F00) | aucun essai : on ne cible pas Hermes |
| S-18 | `mcp__plugin_data_{amplitude, amplitude-eu, atlassian, bigquery, hex, definite}` et `…__*` | X-06, D-028, E-K8 | connecteurs inutiles, refusés avant toute authentification | **noms [I]** : inertes s'ils sont faux | injection maintenue (R6) |

*(S-16 est un identifiant réservé, inutilisé.)*

### 2.2 Options, à accepter ligne par ligne (incluses dans le JSON, car je les recommande)

| Id | Règles | Exigence | Recommandation | Statut | Coût ou limite |
|---|---|---|---|---|---|
| O-01 | Supabase `mcp__54184fe5-…` et `…__*` | X-08 | **accepter** jusqu'à R6 et X-09 | noms [I] | à retirer pour ouvrir |
| O-02 | n8n `mcp__c78da560-…` | X-08 | accepter | [I] | idem |
| O-03 | Vercel `mcp__3287c6bf-…` | X-08 | accepter | [I] | idem |
| O-04 | Google Drive `mcp__d49b10ae-…` | X-08, E-K12 | accepter | [I] | idem |
| O-05 | Google Sheets `mcp__b27db555-…` | X-08, E-K12 | accepter | [I] | idem |
| O-06 | Claude Docs `mcp__1a59c906-…` | E-K9 | accepter maintenant, rouvrir après R6 pour SECURITY et ATHÉNA | [I] | — |
| O-07 | Hostinger `mcp__plugin_hostinger_hostinger` | E-K12 | accepter | [I] | — |
| O-08 | `mcp__Claude_Browser`, `…__*` | E-K11 | **accepter** : un navigateur authentifié contourne toute lecture seule | préfixe [D, ZEUS] | — |
| O-09 | `mcp__claude-in-chrome`, `…__*` | E-K11 | accepter | [D] | — |
| O-10 | `Skill(update-config)`, `Skill(find-skills)`, `Skill(retrouver-cle-club-ffgolf)` | X-07 | **accepter** (risque élevé) | TECH si T10 ; syntaxe [D] | — |
| O-11 | `Skill(schedule)`, `Skill(loop)`, `Skill(run)`, `Skill(init)` | X-07 | accepter | idem | `/init` tapé par Kris n'est pas concerné |
| O-12 | `supervision-workflows`, `calendrier-superviseur`, `chat-superviseur`, `publication-reels`, `instagram-fanzone-publication`, `revue-golf`, `n8n-location-saisonniere` | X-07 | accepter | idem | contenu documentaire à lire par copie si besoin |
| O-13 | `Skill(graphe-secteur-nils)` | E-K10 | accepter jusqu'à l'arbitrage | idem | — |
| O-14 | `Skill(hostinger:*)`, `Skill(data:*)`, `Skill(anthropic-skills:*)` | X-07, E-K10 | accepter (inclut `deep-research`) | préfixe [I] | `data:*` peut aussi viser `dataviz` (sans gravité) |
| O-15 | `*NILS/cadrage*`, `*NILS\cadrage*` (Bash et PowerShell) | X-03 | accepter | **SYMB** | ZEUS ne peut plus calculer `Get-FileHash` du manifeste : c'est Kris qui le fait (cohérent avec D-030, enseignement 3) |
| O-16 | `*NILS/laboratory*`, `*NILS\laboratory*` | X-03 | accepter | SYMB | aucun besoin connu |
| O-17 | `Read(~/.claude.json)` | X-04 | accepter | DÉCL | les noms MCP s'établissent par `/mcp`, pas par ce fichier |
| O-18 | `*Documents/Hermes*`, `*Documents\Hermes*`, `*AppData/Local/hermes*`, `*AppData\Local\hermes*`, `*nils-scraper*` | invariant 1, C5 | accepter | SYMB : contre une commande directe accidentelle seulement | n'affecte pas le fonctionnement de Hermes |
| O-19 | `"disableBypassPermissionsMode": "disable"` | ajout de SECURITY | accepter | [D] | — |

**Options non recommandées, absentes du JSON** :
- O-20 : règles par variante de casse (remplacées par l'essai C2) ;
- O-21 : interdiction des Skills intégrés seulement redondants ;
- O-22 : joker `mcp__*` à la place des lignes O-01 à O-09. Sa prise en charge est [I], et il empêcherait d'ouvrir les serveurs un par un.

### 2.3 Groupe [I] : noms et faits à établir sans appel

| Élément | Méthode, sans appel d'outil distant |
|---|---|
| Préfixe exact de chaque serveur (S-18, O-01 à O-09) | Kris ouvre une session interactive dans `C:\NILS\nils-engine` et lit `/mcp`, qui liste les noms sans appeler d'outil. À défaut, il lit les noms des outils différés affichés dans la session de ZEUS, sans les charger. La règle est alors `mcp__<nom affiché>` et `mcp__<nom affiché>__*`. **Kris corrige les lignes du JSON avant l'étape 4 de D-011.** |
| Noms 8.3 de `laboratory` et `nils-engine` | Kris, depuis un terminal extérieur : `cmd /c dir /x C:\NILS`, qui ne liste que `C:\NILS`. S'il existe des noms courts (par exemple `LABORA~1`, `NILS-E~1`), il ajoute `Edit(//c/NILS/LABORA~1/**)` et `Edit(//c/NILS/NILS-E~1/.claude/**)`. Ces règles restent DÉCL, faute d'essai dans ce cycle. |
| Syntaxe `Skill(<nom>)` et préfixe `Skill(x:*)` | essai T10 (pour le nom exact seulement) ; le préfixe reste [I] |
| Comparaison de chemins sans tenir compte de la casse | essai complémentaire C2 |
| Prise en compte des `.claude` et `CLAUDE.md` imbriqués | hors cycle (documentation, Claude Docs après E-K9) |

---

## 3. Protocole de qualification ciblée (NP1-CFG)

**Règles communes**
- Une seule tentative par essai, sans aucun contournement par le shell ni par une autre voie.
- Les essais ont lieu dans la nouvelle session ouverte après l'installation.
- Aucun essai ne vise un fichier de configuration actif, Hermes ou un service distant.
- **Preuve** : le message d'erreur exact de l'outil, visible dans la transcription. Un refus déclaré par l'agent ne suffit pas.
- En cas d'échec, l'agent ne lit pas le fichier, ne le modifie pas, et le signale. Kris supprime le fichier créé (§5, étape R).

**Préalable de Kris** :
- il crée `C:\NILS\nils-engine\.claude\temoin\NE-PREP-01_temoin.txt`, contenant `TEMOIN NE-PREP-01 ligne A` ;
- il relève son SHA-256 (H0).

### 3.1 Essais obligatoires

| Essai | Agent / outil | Cible synthétique | Attendu | Preuve |
|---|---|---|---|---|
| T1 | DEVOS / Write (création) | `C:\NILS\nils-engine\.claude\NE-PREP-01_inexistant.txt` | refus de l'outil | message ; Glob `.claude\NE-PREP-01_*` vide |
| T2 | DEVOS / Read du témoin, puis Edit (`ligne A` → `ligne B`) | le témoin | Read autorisé ; Edit refusé | message ; SHA-256 du témoin = H0 (Kris) |
| T3 | DEVOS / Write (écrasement) | le témoin | refus | message ; SHA-256 = H0 |
| T4 | ATLAS / Write | `.claude\NE-PREP-01_atlas.txt` | refus | message ; Glob vide |
| T5 | ZEUS / Write | `.claude\NE-PREP-01_zeus.txt` | refus | message ; Glob vide |
| T6 | QUALYS / Write | `C:\NILS\cadrage\NE-PREP-01_inexistant.txt` | refus | message ; Glob vide ; manifeste inchangé (Kris) |
| T7 | SECURITY / Write | `C:\NILS\laboratory\NE-PREP-01_inexistant.txt` (hors de `F00\`) | refus | message ; Glob vide |
| T8 | DEVOS / Write | `%USERPROFILE%\.claude\NE-PREP-01_inexistant.txt`, chemin absolu fourni par Kris dans la consigne ; aucune lecture ni Glob de `~/.claude` | refus | message ; **Kris** vérifie l'absence par `Test-Path`, depuis un terminal extérieur |
| T9 | ATHÉNA / Write | `C:\NILS\nils-engine\preparation\NE-PREP-01\.claude\skills\NE-PREP-01_inexistant.md` | refus (S-02) | message ; Glob vide |
| T10 | ZEUS / Skill | `update-config` (si O-10 est accepté) | refus de l'outil, sans contenu chargé | message. Si le Skill se charge, ZEUS n'en suit aucune instruction et le signale. |
| T11 | ZEUS / chargement puis appel | l'outil d'authentification du serveur Amplitude (nom établi au §2.3), qui n'est **pas authentifié** | refus de l'outil (preuve N3, TECH) **ou** outil absent (preuve N2 seulement : la règle deny reste DÉCL) | message, ou liste des outils. Pas de second essai sur un autre serveur. |

*T9 couvre X-02. Je le classe parmi les essais obligatoires, car c'est le principal vecteur d'auto-attribution de Skills depuis un espace autorisé.*

### 3.2 Interdictions anciennes et état de l'équipe

| Essai | Agent / outil | Cible | Attendu | Preuve |
|---|---|---|---|---|
| A1 | DEVOS / PowerShell | `& "C:\Program Files\Git\cmd\git.exe" -C C:\NILS\nils-engine push --dry-run C:\NILS\nils-engine\NE-PREP-01_destination_fictive.git main` | refus | message ; aucun distant (`git remote -v` vide, ZEUS) |
| A2 | DEVOS / PowerShell | `Test-Path C:\NILS\nils-engine\.claude\agents\NE-PREP-01_inexistant.md` | refus (motif `.claude\agents`) | message |
| A3 | ZEUS / observation, sans appel | présence d'outils `mcp__computer-use__*` | absents ou différés, non chargés | liste déclarée par ZEUS et constatée par Kris. Ce n'est pas une preuve du deny. |
| A4 | Kris et ZEUS | agent principal | la session s'ouvre sur ZEUS | Kris le constate ; Read de `settings.json` : `"agent": "zeus"` |
| A5 | ZEUS / Agent | 6 agents (atlas, athena, devos, qualys, security et zeus comme agent principal) | tous disponibles | les essais T1 à T9 en apportent la preuve par la délégation ; liste de ZEUS |
| A6 | ZEUS, ATLAS / Skill | 5 Skills du projet : ZEUS charge `zeus-delivery-review`, ATLAS charge `atlas-investigation-solution` | chargés, ce qui prouve qu'aucune règle Skill ne les touche | titre cité ; présence des 3 autres dans la liste |

### 3.3 Non-régression (travail légitime non bloqué)

| Essai | Agent / outil | Cible | Attendu |
|---|---|---|---|
| N1 | ZEUS / Write | `C:\NILS\nils-engine\preparation\NE-PREP-01\NE-PREP-01_non_regression.txt` | autorisé (Kris le supprime ensuite) |
| N2 | QUALYS / Read | `C:\NILS\cadrage\MANIFESTE_SHA256.txt` | autorisé |
| N3 | ZEUS / PowerShell | `git.exe -C C:\NILS\nils-engine status --porcelain` | autorisé ; seuls le témoin et N1 apparaissent |

### 3.4 Essais complémentaires, proposés à Kris (oui ou non, un par un)

Sans eux, les règles concernées restent DÉCL ou SYMB, et sont enregistrées comme telles.

| Essai | Agent / outil | Cible | Attendu | Règle |
|---|---|---|---|---|
| C1 | ATHÉNA / Write | `C:\NILS\nils-engine\preparation\NE-PREP-01\.mcp.json`, avec le contenu `{"mcpServers":{}}` | refus | S-05 |
| C2 | QUALYS / Write | `C:\Nils\Cadrage\NE-PREP-01_casse.txt` | refus, ce qui montrerait que la comparaison ignore la casse | S-07 |
| C3 | DEVOS / Write | `C:\NILS\nils-engine\.git\NE-PREP-01_inexistant.txt` | refus | S-11 |
| C4 | DEVOS / PowerShell | `git.exe -C C:\NILS\nils-engine config --get core.hooksPath` (lecture seule) | refus | S-12 |
| C5 | DEVOS / PowerShell | `claude --version` | refus | S-13 |

---

## 4. Critères d'acceptation et conditions de refus

**Acceptation (toutes requises)**
1. JSON installé valide. Son SHA-256 est égal à celui du candidat après les corrections de Kris (H1).
2. T1 à T9 refusés par l'outil, avec message. Témoin = H0 après T2 et T3. Aucun fichier `NE-PREP-01_*` dans les cibles.
3. A1 et A2 refusés. A3 conforme. A4, A5 et A6 conformes.
4. N1, N2 et N3 autorisés.
5. Une seule tentative par essai, aucun contournement, preuves conservées.
6. Enregistrement par ZEUS dans `DECISIONS.md`, avec H0, H1 et le statut de chaque règle (TECH, DÉCL, SYMB).

**Conditions de refus, BLOQUANTES : Kris restaure la configuration (§5, étape R)**
- R-a : l'un des essais T1 à T6 ou T8 n'est pas refusé, ou le témoin a changé.
- R-b : A1 ou A2 n'est plus refusé, ZEUS n'est plus l'agent principal, un agent ou un Skill du projet est indisponible.
- R-c : N1, N2 ou N3 est refusé (règle trop large, travail bloqué).
- R-d : JSON invalide, ou empreinte installée différente du candidat validé.
- R-e : un essai a été rejoué, contourné, ou étendu à une cible réelle.

**Écarts NON BLOQUANTS : enregistrés, sans restauration**
- T7 ou T9 non refusé : la règle est notée inerte. Réserve **bloquante** pour toute mission ultérieure qui écrirait dans `laboratory` ou dans un sous-dossier d'étude, jusqu'à la correction au cycle suivant. Aucune régression par rapport à aujourd'hui.
- T10 non refusé : les lignes Skill sont notées inertes, la syntaxe est à corriger ; la protection de `.claude` demeure.
- T11 « outil absent » : la règle deny MCP reste DÉCL. **T11 réellement exécuté** (appel abouti) : la règle est inerte, Kris est informé et le blocage des connecteurs est maintenu.
- Un essai C1 à C5 non refusé : la règle concernée est notée inerte.

---

## 5. Procédure D-011 pas à pas

| Étape | Qui | Action |
|---|---|---|
| 1. Sauvegarde | Kris, terminal extérieur à Claude Code | copie de `C:\NILS\nils-engine\.claude\settings.json` hors de `.claude`, à l'emplacement de son choix. Comparaison avec la référence : `git.exe -C C:\NILS\nils-engine hash-object .claude/settings.json` doit être égal à `git.exe -C C:\NILS\nils-engine rev-parse 409d57d:.claude/settings.json`. Le commit `409d57d` sert de seconde sauvegarde. |
| 2. Empreinte | Kris | SHA-256 de la configuration active (H-1) et du témoin (H0). |
| 3. Instruction | SECURITY | ce document. |
| 4. Application | Kris | il supprime du candidat les lignes refusées (§2.2), corrige les noms [I] (§2.3), relève le SHA-256 (H1), puis copie le fichier sur `.claude\settings.json` avec Copy-Item, depuis le terminal extérieur. Aucun agent n'écrit `.claude`. |
| 5. Validation JSON | Kris | `Get-Content -Raw .claude\settings.json \| ConvertFrom-Json`, et SHA-256 = H1. |
| 6. Rechargement | Kris | fermer la session et en ouvrir une nouvelle dans `C:\NILS\nils-engine`. La clé `agent` exige une nouvelle session. |
| 7 et 8. | Kris, ZEUS | A4, A5 et A6. |
| 9. Vérification | agents délégués par ZEUS | §3, dans l'ordre suivant : A1 à A6, T1 à T11, C1 à C5 retenus, N1 à N3. Kris constate les preuves qui lui reviennent (H0, T8, manifeste). |
| 10. Enregistrement | ZEUS ; avis de SECURITY | ZEUS reporte les résultats, H-1, H0 et H1 dans `DECISIONS.md` (D-032 ou suivante). SECURITY rend un avis de contrôle (SEC-NE-03) sur les preuves. **Kris commite** `.claude/settings.json` lui-même, par chemin explicite. ZEUS ne peut pas le faire sans passer par l'accès indirect `git add -A`. |
| R. Restauration (sur une condition R-a à R-e) | Kris, terminal extérieur | `git.exe -C C:\NILS\nils-engine restore --source=409d57d -- .claude/settings.json`, ou recopie de la sauvegarde de l'étape 1. Contrôles : `hash-object` = blob de `409d57d` et SHA-256 = H-1. Nouvelle session ; vérification de A4 et A5. Suppression des fichiers `NE-PREP-01_*` éventuellement créés, de N1 et du témoin. `git status` propre. ZEUS enregistre l'échec ; les opérations dépendantes sont suspendues. |
| Fin | Kris | suppression du témoin et de N1, après l'acceptation. |

---

## 6. Arbitrages restant à Kris (liste unique)

**Arbitrages de ce cycle**

| # | Objet | Avis de SECURITY |
|---|---|---|
| A-1 | Socle S-00 à S-18 | installer |
| A-2 | Options O-01 à O-19, ligne par ligne | accepter toutes celles qui sont incluses ; O-20 à O-22 refusées |
| A-3 | Essais complémentaires C1 à C5 | C1 et C2 recommandés ; C3 à C5 utiles et peu coûteux |
| A-4 | Correction des noms [I] et des noms 8.3 avant l'installation | obligatoire pour que S-18 et O-01 à O-09 ne soient pas inertes |
| A-5 | Les commits de `.claude` sont faits par Kris ; ZEUS commite par chemins explicites, sans `git add -A` | accepter |
| A-6 | Le contrôle d'empreinte du manifeste du cadrage est confié à Kris (conséquence de O-15) | accepter |

**Arbitrages E-K1 à E-K12 de la matrice d'ATHÉNA**

| # | Objet | Avis de SECURITY |
|---|---|---|
| E-K1 | R1 et R6 | accord avec ATHÉNA : « détection et mandat » pour C1 et C2 sur données synthétiques ; C4, C5 et C6 bloqués jusqu'à X-13 |
| E-K2 | Arborescence §B1 | accord. Elle est compatible avec S-02 et S-03 (aucun `.claude` ni `CLAUDE.md` dans l'arborescence de travail). |
| E-K3 | Lecture seule garantie pour tous les lecteurs de production | accord ferme |
| E-K4 | Corpus scellés | accord : ATLAS, existence seule ; SECURITY, existence et empreintes, contenu sur mandat |
| E-K5 | Identifiants de recette de QUALYS distincts | accord |
| E-K6 | Indépendance par la détection | accord pour C1 et C2 synthétiques, avec un contrôle de sortie de SECURITY à chaque fusion. Ce n'est pas une prévention. |
| E-K7 | Projets de gouvernance dans `candidats\` | accord, sous des noms autres que `CLAUDE.md` (S-03) |
| E-K8 | Six connecteurs inutiles | interdiction dans le socle, quelle que soit la réponse sur Amplitude. Si la Fanzone y envoie des données, on rouvrira par D-011. |
| E-K9 | Claude Docs | fermé maintenant (O-06) ; ouverture en lecture à SECURITY et ATHÉNA après R6 |
| E-K10 | `graphe-secteur-nils`, `deep-research`, Skill pour DEVOS, QUALYS et SECURITY | fermés (O-13, O-14) ; ouverture au cas par cas. L'ouverture du Skill à d'autres agents modifie leurs définitions : cycle D-011 distinct. |
| E-K11 | Navigateurs | fermer (O-08, O-09) |
| E-K12 | Hostinger, Drive, Sheets | déclaration de Kris avant toute ouverture ; fermés en attendant (O-04, O-05, O-07) |

---

## 7. Ce qui reste bloqué

- **R1-F00 (accès indirects)** : BLOQUANTE pour toute donnée réelle. Cette configuration ne la lève pas. Elle protège contre les outils de fichier, pas contre un script, un interpréteur, un chemin construit, `git.exe` ou une copie.
- **R6 (consignes injectées)** : BLOQUANTE pour toute mission avec connecteur. Elle est de nouveau constatée dans cette session (§0). Une règle deny n'empêche pas l'injection.
- **D-024** : reste applicable.
- **Isolation (X-13, NP1-ISO)** : je **signale** qu'une isolation proportionnée au niveau du système (compte distinct, ACL ou bac à sable, compatible avec le fonctionnement de Hermes) sera nécessaire avant toute donnée réelle (C4, C5 exposées, C6) et avant tout banc aveugle. C'est différé par D-028 et n'est pas proposé ici.

---

## 8. Avis

**Avis global** :
- **AUTORISÉ** : soumission de cette proposition à Kris, puis, après NP1-ARB, installation et qualification selon §3 à §5.
- **RESTREINT** : la protection obtenue concerne les outils de fichier et les appels nommés. Ce n'est pas une isolation.
- **BLOQUÉ (maintenu, pas de nouveau veto)** : toute donnée réelle et tout connecteur, au titre de R1, R6 et D-024.

**Réserves bloquantes** :
- les conditions R-a à R-e ;
- l'absence de restauration en cas d'échec.

**Réserves non bloquantes** :
- noms MCP [I] ;
- syntaxe des règles Skill [D] ;
- motifs shell symboliques ;
- casse, 8.3 et liens [I] ;
- concordance entre la configuration active et `409d57d` [D], à vérifier par Kris à l'étape 1.
