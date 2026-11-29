# NE-PREP-01 — Relevé T11-0 de ZEUS, avant l'installation de v3

- **Date** : 29/11/2026. **Configuration active** : le réglage du projet à 20 règles (commit `409d57d`).
- **Méthode** : lecture du contexte de la session de ZEUS uniquement.
  - **Interdits respectés** : aucun ToolSearch, aucun chargement d'outil, aucun appel, aucune authentification, aucune lecture de `~/.claude`.
  - **Statut** : [V] pour ce que le contexte montre. Ce qu'il ne montre pas est signalé.

## 1. Outils `mcp__…` appelables par ZEUS

- **Aucun.** Les outils appelables sont exactement : Read, Glob, Grep, Write, Edit, Agent, Bash, PowerShell et Skill. C'est la liste `tools` de `zeus.md`.
- **Outils différés** : le contexte annonce que certains outils sont différés, mais n'en donne **aucune liste nominative**. Leur nombre par serveur est donc [I]. Il ne peut être établi sans ToolSearch, ce qui est interdit.
- **Outils computer-use** (A3) : absents de la liste appelable. Le réglage actif les interdit déjà, mais le filtrage par `tools` suffit à les écarter. Cette absence ne prouve donc pas l'effet d'une règle deny.

## 2. Outils de ressources MCP

- `ListMcpResourcesTool` : **absent** de la liste appelable.
- `ReadMcpResourceTool` : **absent** de la liste appelable.

## 3. Skills présents dans la liste de ZEUS (cibles de T10 et de A6)

| Skill | Présent avant l'installation |
|---|---|
| `claude-api` (T10a) | oui |
| `keybindings-help` (T10b) | oui |
| `data:validate-data` (T10c) | oui |
| `anthropic-skills:pdf` (T10d) | oui |
| `zeus-delivery-review` (A6) | oui |
| `atlas-investigation-solution` (A6, pour ATLAS) | oui, dans la liste de ZEUS. Le chargement par ATLAS a été démontré le 28/11 (D-025). |

## 4. Serveurs qui injectent des consignes dans la session de ZEUS (R6)

Le contenu de ces consignes n'est pas reproduit.

| Serveur | Identifiant |
|---|---|
| Claude Docs | `1a59c906-…` |
| Vercel | `3287c6bf-…` |
| Supabase | `54184fe5-…` |
| Google Sheets | `b27db555-…` |
| n8n | `c78da560-…` |
| computer-use | — |
| Google Drive | `d49b10ae-…` |

- **Autres injections** :
  - un message « auto mode » invite à travailler par le shell ;
  - des consignes génériques sur les navigateurs (navigateur intégré, Claude in Chrome).
- **États annoncés** :
  - en attente d'authentification : `plugin:data:amplitude`, `plugin:data:amplitude-eu`, `plugin:data:atlassian`, `plugin:data:bigquery`, `plugin:data:hex`, `plugin:hostinger:hostinger` ;
  - en échec de connexion : `plugin:data:definite`.

## 5. Conséquence pour T11

- Avant l'installation, aucun outil MCP n'est appelable chez ZEUS.
- Si le relevé T11 donne le même résultat, **aucune conclusion** ne sera possible sur l'effet de `mcp__*`. La règle restera DÉCL. Écart non bloquant (SEC-NE-04, §g4).
- Le constat de Kris par `/mcp` dans le terminal `claude` reste la seule observation complémentaire.
