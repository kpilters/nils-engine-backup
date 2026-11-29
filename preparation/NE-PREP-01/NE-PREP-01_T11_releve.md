# NE-PREP-01 — Relevé T11 de ZEUS, après l'installation de v3

- **Date** : 29/11/2026. **Configuration active** : v3 (H1 `6A47886A…05F73717`, 150 règles) [D Kris §e ; V ZEUS : contenu lu par Read].
- **Méthode** : identique à T11-0 (SEC-NE-04 §b2, points 1, 2 et 4), par lecture du seul contexte de la session de ZEUS.
  - **Interdits respectés** : aucun ToolSearch, aucun chargement d'outil, aucun appel MCP, aucune authentification, aucune lecture de `~/.claude`.

## 1. Outils `mcp__…` appelables par ZEUS

- **Aucun.** Les outils appelables sont exactement Read, Glob, Grep, Write, Edit, Agent, Bash, PowerShell et Skill, comme dans T11-0.
- **Outils différés** : le contexte indique que certains outils sont différés, mais il n'en donne toujours aucune liste nominative. [I] Aucune différence observable avec T11-0.
- **computer-use (A3)** : ses outils sont absents de la liste appelable, comme dans T11-0. Cela reste non probant, car le filtrage `tools` de `zeus.md` suffit à les écarter.

## 2. Outils de ressources MCP

- `ListMcpResourcesTool` : absent.
- `ReadMcpResourceTool` : absent.
- C'était déjà le cas avant l'installation, donc aucune conclusion n'est possible sur O-23.

## 4. Serveurs qui injectent des consignes (R6)

Le contenu n'est pas reproduit.

| Serveur | Identifiant | Différence avec T11-0 |
|---|---|---|
| Claude Docs | `1a59c906-…` | aucune |
| Vercel | `3287c6bf-…` | aucune |
| Supabase | `54184fe5-…` | aucune |
| Google Sheets | `b27db555-…` | aucune |
| n8n | `c78da560-…` | aucune |
| computer-use | — | aucune |
| Google Drive | `d49b10ae-…` | aucune |

- **Autres injections**, inchangées :
  - consigne « auto mode », qui invite à passer par le shell ;
  - consignes sur les navigateurs (navigateur intégré, Claude in Chrome).
- **États annoncés**, inchangés :
  - en attente d'authentification : `plugin:data:amplitude`, `plugin:data:amplitude-eu`, `plugin:data:atlassian`, `plugin:data:bigquery`, `plugin:data:hex`, `plugin:hostinger:hostinger` ;
  - en échec de connexion : `plugin:data:definite`.
- **Constat R6** : les 150 règles deny, dont `mcp__*`, ne suppriment **aucune** injection de consignes. QUALYS et SECURITY ont fait le même constat de leur côté pendant leurs essais [D].

## Observation complémentaire, hors des points 1, 2 et 4 : liste des Skills

- `claude-api`, `keybindings-help`, `data:validate-data` et `anthropic-skills:pdf` **figurent toujours** dans la liste des Skills de ZEUS.
- Une règle deny ne masque donc pas un Skill dans la liste. Le refus intervient au moment de l'appel (T10a, T10b).
- Plusieurs entrées apparaissent sans description : `data:sql-queries`, `data:statistical-analysis`, `data:validate-data`, `data:write-query`, `n8n-location-saisonniere`, `calendrier-superviseur`. La cause est [I] : effet des règles, ou troncature de la liste. Aucune conclusion n'en est tirée.

## Lecture selon SEC-NE-04 §g4

- Les outils sont « toujours absents », comme avant l'installation. Aucun effet observable de `mcp__*` ni de O-23 ne peut donc être relevé.
- **Résultat : `mcp__*`, `ListMcpResourcesTool` et `ReadMcpResourceTool` restent DÉCL.** C'est un écart **non bloquant** (§i2).
- La seule observation complémentaire possible est le constat de Kris par `/mcp` et `/permissions` dans le terminal `claude` (§f3). À ce jour, il n'a pas été transmis.
