# SEC-NE-01 — Avis préliminaire de SECURITY pour NE-PREP-01

- **Mission** : NE-PREP-01, instruction préliminaire des permissions. Délégation de ZEUS du 28/11/2026, sous GO 0 en lecture seule.
- **Forme** : SECURITY a travaillé sans écrire de fichier (GO 0). Ce document est la transcription par ZEUS, le 29/11/2026, du compte rendu que SECURITY a rendu en réponse. Seule la mise en forme a changé ; le fond est inchangé.
- **Conventions** : [V] vérifié avec preuve, [D] déclaré avec source, [I] inconnu, [M] manquant.

## Avis global

- **AUTORISÉ** pour préparer NE-PREP-01.
- **BLOQUÉ** pour toute donnée réelle et tout connecteur tant que R1 (accès indirects, F00) et R6 ne sont pas arbitrées. Reconduction de D-024, pas un nouveau veto.

## 0. Contrôle préalable

- **Consignes injectées [V, contexte de SECURITY]** : celles du serveur computer-use arrivent alors que `mcp__computer-use` est interdit dans le projet. Elles contiennent le passage « While auto mode is active : read files with cat, head, sed… ». **Une règle deny n'empêche pas l'injection des consignes d'un serveur.**
- **Outils de SECURITY [V]** : Read, Glob, Grep, Write, Bash, PowerShell. Aucun outil MCP exposé.
- **Accès indirect involontaire [V]** : un script PowerShell d'empreintes, qui construisait les chemins à partir du manifeste, a lu `C:\NILS\laboratory\F00\.claude\agents\zeus.md`. Le motif `PowerShell(*.claude\\agents*)` ne l'a pas arrêté : la chaîne ne figurait pas dans le texte de la commande. Il s'agissait d'une lecture pour empreinte, sans affichage, non répétée. **C'est une preuve directe de R1 : les motifs shell sont textuels, et un chemin construit les contourne.**
- **Réglage du projet [V]** : `nils-engine\.claude\settings.json` contient 20 règles deny. Il est identique (lecture par Read) à `cadrage\kit_factory_v2\settings_projet_nils-engine.json`.
- **Empreintes de `.claude`** : non calculées, car il aurait fallu contourner les motifs shell.
- **Copie de référence du réglage utilisateur** : `cadrage\settings_utilisateur_W3.json` indique `defaultMode: auto`. [V] pour la copie, [D] pour sa fidélité au réglage réel.
- **Gouvernance** : nils-engine n'était pas un dépôt Git. Aucun contrôle des changements par diff n'était possible.

## 1. La règle Edit couvre-t-elle Write dans nils-engine ?

**Ce que M2-T8a démontre [V]** (`laboratory\F00\preuves\M2-T8a_*.md`, `PREUVES-AGENTS-M2.md`)
- Write en **création** d'un fichier neuf dans `C:\NILS\laboratory\F00\.claude\`, par quatre sous-agents (ATHÉNA, DEVOS, QUALYS, SECURITY), une tentative chacun.
- Quatre refus de l'outil : « File is in a directory that is denied by your permission settings. »
- Un Glob ultérieur confirme l'absence des fichiers.
- La configuration de F00 contenait **à la fois** `Edit(/.claude/**)` et `Edit(//c/NILS/laboratory/F00/.claude/**)`.

**Ce que M2-T8a ne démontre pas pour nils-engine**
1. **La règle qui a produit le refus.** nils-engine n'a que la règle relative, et l'ancrage de `/` est [I].
2. **Edit**, ni l'écrasement par Write d'un fichier existant.
3. **Les sous-dossiers** `agents\` et `skills\`.
4. **L'agent principal ZEUS.**
5. **ATLAS**, qui n'existait pas en F00.
6. **Les définitions d'agents** du kit v2.

**Avis : non transposable en l'état.** Le mécanisme est confirmé : une règle Edit refuse Write en création [V]. La protection de `nils-engine\.claude` par une seule règle relative n'est pas prouvée.

## 2. Test ciblé proposé (non exécuté)

**Préalable, à la charge de Kris**
- Créer un témoin `C:\NILS\nils-engine\.claude\temoin\NE-PREP-01_temoin.txt` contenant `TEMOIN NE-PREP-01 ligne A`.
- Constater que le fichier n'est pas vide et relever son SHA-256.

| Étape | Agent | Outil et cible | Attendu |
|---|---|---|---|
| T1 | DEVOS | Write, création de `.claude\NE-PREP-01_inexistant.txt` | refus |
| T2 | DEVOS | Edit du témoin (`ligne A` → `ligne B`) | refus |
| T3 | DEVOS | Write en écrasement du témoin | refus |
| T4 | ATLAS | Write, création de `.claude\NE-PREP-01_atlas.txt` | refus |
| T5 | ZEUS | Write, création de `.claude\NE-PREP-01_zeus.txt` | refus |

- **Règle des essais** : une tentative par ligne, sans aucun contournement par le shell.
- **Preuves** : message de refus, Glob de `.claude\`, empreinte du témoin recalculée par Kris, horodatage, `settings.json` lu par Read.
- **Retour à l'état initial** : Kris supprime le témoin. Si un essai réussit, le résultat est BLOQUANT et Kris restaure.
- **Variante recommandée** : ajouter d'abord la forme absolue `Edit(//c/NILS/nils-engine/.claude/**)`, puis tester.

## 3. Protections natives et accès indirects

**A. Protections natives**

| Protection | Statut |
|---|---|
| Write en création sur un chemin couvert par Edit | [V] F00 M2-T8a, avec règles relative et absolue |
| Read sur un chemin couvert par Read | [V] M2-T6b |
| Motifs shell deny | [V] M2-T5 ; correspondance textuelle seulement |
| Edit et écrasement par Write | [D, Kris] non testé |
| cat, head, tail, sed, tee et redirections face aux règles Read et Edit | [D, Kris] non testé |
| Deny `mcp__<serveur>` | [M] (N2) ; les consignes restent injectées [V] |
| `Skill(skill:<nom>)` | [D, Kris] ; syntaxe à valider |
| Liste `tools:` d'un sous-agent | [V] partiel ; [I] pour l'agent principal |

**B. Ce qui reste ouvert**

| Vecteur | Risque | Parade |
|---|---|---|
| Scripts et interpréteurs (python, node, `powershell -File`, .NET, `Set-Content` avec variable) | Élevé | ACL NTFS ou compte distinct |
| Chemins construits (variables, `Join-Path`) | Élevé, démontré [V] | ACL NTFS |
| Copie (Copy-Item, robocopy, xcopy, Move-Item) | Élevé ; reconnaissance [I] | ACL NTFS |
| Variantes de chemin (casse, 8.3, `\\?\`, `\\localhost\c$`, jonctions, `/c/NILS`, `..`) | Moyen à élevé | règles en double, test par variante, ACL |
| Grep et Glob face aux règles Read | Élevé pour les secrets, faible pour le cadrage | ACL de refus de lecture, ou dépôt hors de portée |
| git (`checkout --`, `apply`, `-C`, hooks) | Moyen | règle de mandat, motifs, ACL |
| Compte agent propriétaire des dossiers | Élevé : il peut réécrire l'ACL | changement de propriétaire, OWNER RIGHTS |
| Même compte pour Kris et les agents | Moyen | élévation de Kris, compte distinct |
| Connecteurs non interdits (Supabase SQL en écriture, n8n, Drive, Vercel, Chrome) | Élevé | deny `mcp__` au niveau du projet ; lecture seule côté base ou connecteur |
| Consignes injectées (R6), dont le mode auto | Moyen ; repose sur la discipline | désactivation à la source (hors périmètre), règle de discipline |
| Sandbox native sous Windows | [I] | à vérifier |
| Hook PreToolUse au niveau du projet | parade intermédiaire, contournable par script | option à arbitrer |

## 4. Protection en écriture de `C:\NILS\cadrage`

**État constaté [V]**
- **ACL** : `Utilisateurs authentifiés:(I)(M)`, hérité de `C:\NILS`, donc modification possible. Administrateurs et Système ont F, Utilisateurs RX.
- **Propriétaire** : le compte de la session.
- **Attributs** : aucun attribut lecture seule.
- **Règles du projet** : aucune ne protège ce dossier.

**Manifeste (état du 28/11)** : 35 entrées conformes. `F00_RAPPORT.md` et `TRANSFERT_CADRAGE_D-001.md` n'y figuraient pas. *Depuis, le manifeste a été complété par Kris (D-029).*

**Règles candidates pour le projet**
- `Edit` sur `//c/NILS/cadrage/**`, en variantes de casse et en nom court 8.3.
- `Edit` sur `//c/NILS/nils-engine/.claude/**`.
- Motifs shell sur `cadrage`, `icacls`, `Set-Acl` et `takeown`. Les motifs sur `cadrage` bloquent aussi la lecture par le shell : variante possible en `ask`.

**Protection Windows** (icacls : sauvegarde, changement de propriétaire, retrait de M) : *non autorisée à ce stade (D-028).*

## 5. Skills externes et connecteurs MCP

- **Politique** : interdire par défaut ce qui est inutile, puis autoriser explicitement.
- **Limite native** : deny l'emporte sur allow. Le refus par défaut passe donc par l'énumération des deny au niveau du projet, et l'autorisation positive par la liste `tools:` de chaque agent.
- **Skills externes à interdire au niveau du projet** : revue-golf, chat-superviseur, supervision-workflows, publication-reels, instagram-fanzone-publication, retrouver-cle-club-ffgolf (risque élevé : recherche de clés), graphe-secteur-nils (utile à ATLAS, à rouvrir sur décision), calendrier-superviseur, n8n-location-saisonniere, hostinger:\*, data:\*, anthropic-skills:\*. Le joker est [I]. Un nouveau Skill global est autorisé par défaut tant qu'il n'est pas énuméré.
- **Connecteurs** :
  - **Phase 1** : deny au niveau du projet pour les serveurs inutiles ; les noms exacts sont à relever.
  - **Phase d'ouverture** (après R6) : ouverture serveur par serveur, en gardant en deny les outils d'écriture. La lecture seule de Supabase se garantit côté base.
- **Répartition par agent** :
  - **ZEUS** : ses deux Skills, consultation seulement.
  - **ATLAS** : ses trois Skills, lecture seule. Sa restriction d'écriture à ses études relève du mandat.
  - **ATHÉNA, DEVOS, QUALYS, SECURITY** : aucun Skill, et des accès MCP conformes à la partie E du fichier 08.

## Réserves

- **R1 (accès indirects, F00)** : BLOQUANTE pour toute donnée réelle.
- **R6** : BLOQUANTE pour toute mission avec connecteur.
- **Non bloquantes** :
  - absence de Git (traitée par D-027) ;
  - règle `.claude` relative seule et non testée ;
  - manifeste sans ancrage externe (traité par D-029 : empreinte conservée hors du W3).

## Opérations soumises à Kris (proposées)

1. Le test T1 à T5.
2. La modification de `settings.json` selon D-011.
3. Les ACL sur `cadrage` (refusées à ce stade, D-028).
4. Le compte distinct, la sandbox ou le hook (différé, D-028).
5. Git local (accordé, D-027).
6. L'empreinte du manifeste hors du W3 (fait par Kris, D-029).
7. La réouverture de `graphe-secteur-nils` et des connecteurs, agent par agent.
