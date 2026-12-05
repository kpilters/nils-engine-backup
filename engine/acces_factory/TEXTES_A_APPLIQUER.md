# ACC-FACTORY : textes exacts (PRÉPARÉS, NON APPLIQUÉS)

Source : `preparation\SOURCES\ACC-FACTORY_proposition.md` §4 et §9. Un seul ajout de DEVOS, marqué **[ajout D-486]**, à faire juger par SECURITY. À n'appliquer qu'après la phrase de Kris et l'avis de SECURITY.

## 1. Doctrine (`preparation\MAINTENANCE\DOCTRINE_NILS_FACTORY.md`, nouveau paragraphe, après la phrase)

> « §8 Lecture métier de la production (ACC-FACTORY). NILS FACTORY n'est pas NILS ENGINE. Par accord permanent de Kris, POSÉIDON, DEVOS et QUALYS lisent seuls les vues `nils_lecture` et le catalogue de FanZone et EOS Production par `outils\pg_prod_lecture.ps1`, en SQL libre ; ATHÉNA lit leurs extraits. Ni GO ni avis par requête. Sont arbitrés, pour ce seul périmètre : `SRC-S1` §0 (accès et SQL des agents) et §2 (données de production en session). Restent au niveau 3 : toute écriture, tout autre accès, rôle ou connecteur, toute colonne écartée, tout appel d'une fonction métier de production, tout transfert de données vers une recette, G:, Git ou un service tiers. Extension du périmètre ou changement du script : avis SECURITY ; extension en base : Kris. Pas de requête lourde pendant une fenêtre de mise en service. Donnée non prévue (secret, contact, nom) rencontrée : arrêt, sans la reproduire. »

**[ajout D-486]**, à la suite :

> « Les résultats individuels reconnus comme ceux de mineurs sont écartés des vues par défaut. Kris seul les ouvre, lorsque leur utilisation est nécessaire et autorisée, pour un motif nommé, puis les referme. Ce filtre repose sur des libellés, non sur l'âge : un résultat de mineur rencontré alors que le filtre est fermé est signalé sans être reproduit. »

Alinéa « recettes » (§9), à la fin du §8 :

> « Recettes, tant qu'elles existent : POSÉIDON et QUALYS consultent seuls structure, catalogue (y compris les déclencheurs et fonctions liés à `auth`) et données métier par `pg_acces.ps1` (`verifier`, `lire`), sans GO ni avis par requête et sans geste de Kris ; DEVOS et ATHÉNA passent par eux. Restent exclus : lignes de comptes et d'authentification, secrets, compte historique et compte réservé des bancs. Les écritures en recette restent sous leurs règles actuelles. Cet alinéa tombe au retrait des recettes. »

## 2. Point commun (production)

> « **Production, lecture métier** (doctrine §8) : `outils\pg_prod_lecture.ps1` seul, jamais `psql`, jamais les paramètres de connexion. Lis le nécessaire : agrégats d'abord, lignes seulement si la tâche l'exige. Les extraits restent sous `extraits_prod\` ; aucune ligne par joueur dans Git, un rapport, un journal ou un message. Ne cherche pas à réidentifier une personne. »

## 3. Définitions d'agents (Kris applique)

### `.claude\agents\poseidon.md`

| Remplacer | Par |
|---|---|
| `exclusivement sur EOS Recette et FanZone Recette, par le script d'accès PostgreSQL` | `sur les deux recettes par `pg_acces.ps1`, et en lecture sur la production par `pg_prod_lecture.ps1` (doctrine §8)` |
| `## Ton seul accès aux bases` | `## Tes accès aux bases` |
| `- Tu passes **uniquement** par` | `- En recette, tu passes **uniquement** par` |
| `jamais une base de production` | `aucune base de production hors de la doctrine §8` |
| `- Données synthétiques seulement.` | `- En recette, données synthétiques seulement.` |

Ajouter à la fin de la section « Tes accès aux bases » le point commun (puce), puis :

> « **Recettes, consultation** (doctrine §8) : par `pg_acces.ps1 -Operation lire`, sans solliciter Kris. Pour `auth` et tout schéma non accordé, interroge le catalogue par jointure sur les noms, jamais le schéma lui-même. Aucune ligne de compte ; aucun secret ni donnée réelle recopié. Après un refus : arrêt et compte rendu. »

### `.claude\agents\qualys.md`

Sous « ## Méthode de qualification » : le point commun, puis le même ajout « **Recettes, consultation** » que `poseidon.md`.

### `.claude\agents\devos.md`

| Remplacer | Par |
|---|---|
| `- Aucun envoi distant, aucune action en recette distante ou en production.` | `- Aucun envoi distant, aucune action en recette distante ou en production, hors la lecture de la doctrine §8.` |

Ajouter à la suite le point commun, puis :

> « En recette, demande à ZEUS une lecture par POSÉIDON ou QUALYS, jamais à Kris. »

### `.claude\agents\athena.md`

Ajouter :

> « **Patrimoine technique et données** : tu lis les extraits de production sous `extraits_prod\` (doctrine §8) ; tu demandes à ZEUS un extrait manquant. Tu ne recopies aucune ligne par joueur dans un livrable. »

> « En recette, demande à ZEUS une lecture par POSÉIDON ou QUALYS, jamais à Kris. »

## 4. `.gitignore` (racine du dépôt ; DEVOS ou ZEUS, avant ouverture ; non appliqué)

```
# Extraits de production (ACC-FACTORY) : jamais sous version
extraits_prod/
```

Tant que la ligne `extraits_prod/` manque, le script refuse `extraire` et `catalogue`. Aucune modification des réglages ni de `.claude`, aucune règle `allow`.

## 5. Phrase de Kris (§7)

La proposition porte « résultats sportifs des mineurs **inclus** et pseudonymisés ». Le SQL préparé les **exclut par défaut** avec ouverture explicite (D-486). ZEUS ajuste la phrase avant de la présenter ; DEVOS ne la réécrit pas.
