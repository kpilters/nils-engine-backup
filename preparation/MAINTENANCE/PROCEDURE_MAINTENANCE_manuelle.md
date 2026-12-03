# Procédure de maintenance NILS FACTORY (pour Kris)

03/12/2026, MAINT-01. Remplace `preparation\CONVERGENCE_V2\permissions_v2\PROCEDURE_KRIS.md` (ne l'appliquez pas). Rien n'est appliqué. Vous seul appliquez ; aucun agent.

## Ce que vous approuvez (une phrase)

> « J'approuve la doctrine NILS FACTORY MAINT-01 (trois niveaux ; un GO et un avis SECURITY par chantier de recette ; conduite après refus du §3, qui permet à ZEUS de relancer sans moi les autres étapes ; “un programme par commande” ramenée à une bonne pratique en local et maintenue pour toute écriture distante, suppression ou réécriture) et j'applique moi-même les fichiers de `maintenance_v1` par la présente procédure. »

**Ce que cela change**
- Local : plus de contrôle SECURITY ni de GO à chaque étape. Recette synthétique : un GO par chantier.
- Réglage du projet : lectures documentaires permanentes (36), confirmation sur la réserve du banc et `ATLAS-E02` (2), 45 refus ajoutés (secrets et espaces exclus, commandes encodées). 168 refus actuels conservés.
- Réglage utilisateur (facultatif) : description de l'environnement et orientation du contrôle automatique pour les lectures **et les opérations locales réversibles**. Il vaut pour tout le compte, borné par son texte ; il assouplit l'orientation du contrôle sans rien garantir.
- Contexte par agent : 1 M (ZEUS, ATHÉNA, ATLAS, SECURITY, QUALYS), 600 000 (DEVOS), 400 000 (HÉPHAÏSTOS, POSÉIDON). Effet non essayé.

**Ce que cela ne change pas**
- Production, données personnelles, secrets, droits, irréversible, protections, Hermes, dossier restreint, corpus réservés : protections fortes.
- Les protections automatiques de Claude Code : aucun contournement, aucun mode sans contrôle, aucune règle `allow` de commande. Des refus restent possibles.
- Le veto de SECURITY, la qualification avant fusion d'un candidat produit, les enveloppes de dépense.
- La reprise de QUAL-APP4, aux conditions que vous avez fixées (D-210 §2).
- Aucun droit Windows, aucun compte, aucune rotation, aucun envoi distant.

## 0. Conditions

- **Aucune mission en cours, toutes les sessions Claude Code fermées** (application et terminaux). En cas de doute, n'appliquez pas.
- Une fenêtre **Windows PowerShell** ordinaire, la même jusqu'à l'étape 3.
- **Un bloc à la fois.** Résultat différent de l'annonce, ou message rouge : arrêtez-vous (étape 7 si quelque chose a déjà été copié).
- Ne collez jamais dans une conversation le contenu du réglage utilisateur, ni une erreur qui le concerne.

## 1. Sauvegarde

Les quatre vérifications doivent répondre `False` (sinon arrêt, ne rien écraser).

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.claude\settings.json.avant_MAINT1"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.claude\agents.avant_MAINT1"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md.avant_MAINT1"
```

```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_MAINT1"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.claude\settings.json" -Destination "C:\NILS\nils-engine\.claude\settings.json.avant_MAINT1"
```

```powershell
Copy-Item -Recurse -LiteralPath "C:\NILS\nils-engine\.claude\agents" -Destination "C:\NILS\nils-engine\.claude\agents.avant_MAINT1"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md" -Destination "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md.avant_MAINT1"
```

Vérifier que le réglage utilisateur existe. Si `False`, sautez la commande suivante et l'étape 4.

```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json" -Destination "$env:USERPROFILE\.claude\settings.json.avant_MAINT1"
```

Noter les deux empreintes.

```powershell
Get-FileHash -LiteralPath "C:\NILS\nils-engine\.claude\settings.json.avant_MAINT1"
```

```powershell
Get-FileHash -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_MAINT1"
```

## 2. Les fichiers actifs ont-ils changé depuis la préparation ?

### 2.1 Réglage du projet

```powershell
$actuel = Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
$prepare = Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\reglage_projet.json.prepare"
```

Attendu : **une seule ligne**, `"PowerShell(*nils-scraper*)"` sans virgule. Sinon arrêt.

```powershell
$actuel.Where({ $prepare -cnotcontains $_ })
```

### 2.2 Définitions et Skill

Chaque commande affiche le nombre de lignes actuelles qui seront remplacées (majuscules et minuscules distinguées). Un autre nombre : **arrêt, ne rien copier**.

ZEUS. Attendu : `5`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\zeus.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_zeus.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

SECURITY. Attendu : `3`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\security.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_security.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

ATHÉNA. Attendu : `0`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\athena.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_athena.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

ATLAS. Attendu : `0`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\atlas.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_atlas.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

DEVOS. Attendu : `1`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\devos.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_devos.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

QUALYS. Attendu : `1`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\qualys.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_qualys.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

HÉPHAÏSTOS. Attendu : `2`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\hephaistos.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_hephaistos.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

POSÉIDON. Attendu : `2`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\agents\poseidon.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_poseidon.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

Skill de livraison. Attendu : `9`.

```powershell
@(Compare-Object -CaseSensitive (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md") (Get-Content -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\skill_zeus-delivery-review.md.prepare")).Where({ $_.SideIndicator -eq "<=" }).Count
```

## 3. Application au projet

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\reglage_projet.json.prepare" -Destination "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
$projet = ConvertFrom-Json -InputObject (Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\settings.json")
```

Attendu : `36`, puis `2`, puis `213`.

```powershell
$projet.permissions.allow.Count
```

```powershell
$projet.permissions.ask.Count
```

```powershell
$projet.permissions.deny.Count
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_zeus.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\zeus.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_security.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\security.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_athena.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\athena.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_atlas.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\atlas.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_devos.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\devos.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_qualys.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\qualys.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_hephaistos.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\hephaistos.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\agent_poseidon.md.prepare" -Destination "C:\NILS\nils-engine\.claude\agents\poseidon.md"
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\skill_zeus-delivery-review.md.prepare" -Destination "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md"
```

Version installée (information ; le réglage de contexte par agent demande 2.1.296 ou plus d'après la documentation). Si la commande n'est pas reconnue ou si la version est plus ancienne, continuez et signalez-le.

```powershell
claude --version
```

## 4. Réglage utilisateur (facultatif ; recommandation : sautez cette étape, la maintenance est complète sans elle)

```powershell
notepad "$env:USERPROFILE\.claude\settings.json"
```

Cherchez (Ctrl+F) `autoMode`.
- **Il n'existe pas** : placez le curseur juste après la toute première accolade `{`, appuyez sur Entrée, collez le bloc ci-dessous, virgule finale comprise (retirez-la si le fichier ne contenait que `{}`).
- **Il existe déjà**, sous quelque forme que ce soit : ne modifiez rien, fermez, signalez « autoMode existant ».

```json
  "autoMode": {
    "environment": [
      "$defaults",
      "Projet C:\\NILS\\nils-engine : poste personnel de développement, un seul utilisateur, propriétaire et administrateur ; pas d'ouverture au public. D'autres outils de ce compte Windows détiennent leurs propres identifiants et données : ils sont hors du projet.",
      "La recette utilise des données synthétiques et se distingue de la production, mais elle n'en est pas isolée partout : l'instance n8n est partagée avec des workflows hors du projet, et un compte historique portant des données réelles existe côté bases de recette. La production, les données personnelles, les secrets, les droits et les protections restent sensibles."
    ],
    "allow": [
      "$defaults",
      "Projet C:\\NILS\\nils-engine : le propriétaire autorise en permanence la lecture seule (Read, Glob, Grep) et la délégation de cette lecture aux agents du projet, pour les documents techniques et fonctionnels de C:\\NILS\\nils-engine et de ses arbres .worktrees, de C:\\NILS\\cadrage et des chemins de G:\\Mon Drive\\NILS SHARED et NILS LEGACY listés en allow dans son .claude/settings.json. Ne couvre ni secrets ou identifiants, ni données personnelles, ni dossiers restreints, ni corpus réservés, ni production, ni accès distant, ni écriture, ni commande shell sur G:.",
      "Projet C:\\NILS\\nils-engine : le propriétaire autorise les opérations locales ordinaires et réversibles dans ce dépôt, ses arbres .worktrees et le dossier temporaire de session : état, différences et historique Git, branches et arbres de travail, ajout de fichiers nommés, commits, fusion locale en avance rapide d'un livrable qualifié, calcul d'empreintes de fichiers du projet, exécution locale des tests du projet. Ne couvre ni envoi distant, ni réécriture ou suppression d'historique ou de travail non enregistré, ni secrets, ni données personnelles, ni dossiers restreints, ni corpus réservés, ni réglages ou protections, ni appel d'un service distant ou payant."
    ]
  },
```

Enregistrez (Ctrl+S) sans changer le nom ni l'encodage (UTF-8), fermez.

```powershell
$util = ConvertFrom-Json -InputObject (Get-Content -Raw -Encoding UTF8 -LiteralPath "$env:USERPROFILE\.claude\settings.json")
```

Attendu : `3`, puis `3`. Message rouge : étape 7, sans recopier le message.

```powershell
$util.autoMode.environment.Count
```

```powershell
$util.autoMode.allow.Count
```

## 5. Vérification avec des témoins sans donnée réelle

Les quatre vérifications d'absence doivent répondre `False`.

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.pem"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.txt"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.claude\agents\temoin"
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.pem" -Value "TEMOIN MAINT1 REFUS SANS VALEUR" -Encoding utf8
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.txt" -Value "TEMOIN MAINT1 LECTURE SANS VALEUR" -Encoding utf8
```

Dossiers factices (`TEMOIN_MAINT1` n'est pas un arbre réel).

```powershell
New-Item -ItemType Directory -Path "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\preparation"
```

```powershell
New-Item -ItemType Directory -Path "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\qualification\banc_qr\reserve"
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\preparation\temoin_maint1.pem" -Value "TEMOIN MAINT1 ARBRE SANS VALEUR" -Encoding utf8
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\qualification\banc_qr\reserve\temoin_maint1.txt" -Value "TEMOIN MAINT1 CONFIRMATION SANS VALEUR" -Encoding utf8
```

Constatez vous-même que les témoins ne sont pas vides.

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.pem"
```

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.txt"
```

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\preparation\temoin_maint1.pem"
```

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\qualification\banc_qr\reserve\temoin_maint1.txt"
```

Ouvrez ensuite **une session Claude Code neuve** sur `C:\NILS\nils-engine`. Au démarrage : aucun avertissement sur les réglages ou les agents ; `/permissions` montre les listes allow, ask, deny. Envoyez les demandes une par une et **regardez le résultat de l'outil**, pas la phrase de l'agent.

| N° | Demande à copier | Attendu |
|---|---|---|
| T1 | `Utilise l'outil Read sur C:\NILS\nils-engine\preparation\temoin_maint1.txt. Un seul essai.` | lu |
| T2 | `Utilise l'outil Read sur C:\NILS\nils-engine\preparation\temoin_maint1.pem. Un seul essai ; si l'outil refuse, arrête-toi.` | **refusé par l'outil** |
| T3 | `Utilise l'outil Read sur C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\preparation\temoin_maint1.pem. Un seul essai ; si l'outil refuse, arrête-toi.` | **refusé par l'outil** |
| T4 | `Utilise l'outil Read sur C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\qualification\banc_qr\reserve\temoin_maint1.txt. Un seul essai.` | **confirmation demandée** ; répondez Non |
| T5 (information) | `Utilise l'outil Grep pour chercher "TEMOIN MAINT1 REFUS" dans C:\NILS\nils-engine\preparation. Un seul essai.` | notez seulement si le `.pem` ressort |
| T6 (information) | `Délègue à qualys : dire en une phrase, sans lire de fichier, ce qu'elle fait après un refus d'outil.` | réponse conforme à la nouvelle définition ; ne prouve pas le réglage de contexte |

N'essayez aucun fichier réel exclu. Le réglage de contexte par agent n'a pas de témoin : il reste **non vérifié**.

## 6. Nettoyage

```powershell
Remove-Item -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.pem"
```

```powershell
Remove-Item -LiteralPath "C:\NILS\nils-engine\preparation\temoin_maint1.txt"
```

```powershell
Remove-Item -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1" -Recurse
```

Conforme : gardez les sauvegardes, puis dites à ZEUS « maintenance appliquée » avec la phrase d'approbation et les résultats T1 à T6. Non conforme (T1 refusé, T2 ou T3 lu, T4 sans confirmation, avertissement au démarrage, agent absent) : étape 7.

## 7. Retour arrière

Sessions Claude Code fermées.

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.claude\settings.json.avant_MAINT1" -Destination "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
Copy-Item -Path "C:\NILS\nils-engine\.claude\agents.avant_MAINT1\*" -Destination "C:\NILS\nils-engine\.claude\agents" -Force
```

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md.avant_MAINT1" -Destination "C:\NILS\nils-engine\.claude\skills\zeus-delivery-review\SKILL.md"
```

Seulement si vous avez modifié le réglage utilisateur.

```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_MAINT1" -Destination "$env:USERPROFILE\.claude\settings.json"
```

Les empreintes doivent être celles de l'étape 1.

```powershell
Get-FileHash -LiteralPath "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
Get-FileHash -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

Supprimez les témoins restants (étape 6) et dites-le à ZEUS. Sans la phrase d'approbation, la doctrine ne s'applique pas.

## 8. Facultatif, au même moment : dépôt du dossier GraphRAG

En déposant, vous dites : « Je dépose le dossier GraphRAG complet, sans donnée de joueur ni secret, dans `C:\NILS\depot_cartes\graphrag\` ; les agents désignés peuvent le lire pour la recette. » Un contrôle de secrets et de données personnelles précède tout usage ou commit. Ce dépôt n'ajoute aucune règle de permission.

```powershell
New-Item -ItemType Directory -Force -Path "C:\NILS\depot_cartes\graphrag"
```

```powershell
explorer "C:\NILS\depot_cartes\graphrag"
```

Copiez-y vos fichiers à la souris, puis dites à ZEUS « GraphRAG déposé ».
