# Permissions v2 : procédure pour Kris

03/12/2026. D-200. Rien n'est appliqué. Vous seul appliquez ; aucun agent.

## 0. Quand et comment

- Quand : **aucune mission en cours et toutes les sessions Claude Code fermées** (application et terminaux). En cas de doute, ne pas appliquer.
- Où : ouvrez une fenêtre **Windows PowerShell** ordinaire et gardez la même fenêtre pour les étapes 1 à 3.
- Collez **un bloc à la fois**, puis Entrée. Un résultat différent de celui annoncé, ou un message rouge : arrêtez-vous.
- Ne collez jamais dans une conversation le contenu de votre réglage utilisateur, ni un message d'erreur qui le concerne (il peut en recopier le contenu).

## 1. Sauvegarde

Vérifier qu'aucune sauvegarde de ce nom n'existe. Attendu : `False`. Si `True`, arrêt (ne pas l'écraser).

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.claude\settings.json.avant_PERM2"
```

```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_PERM2"
```

Vérifier que le réglage utilisateur existe. Attendu : `True`. Si `False`, faites seulement la partie projet et signalez-le.

```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

Sauvegarder le réglage du projet.

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.claude\settings.json" -Destination "C:\NILS\nils-engine\.claude\settings.json.avant_PERM2"
```

Sauvegarder le réglage utilisateur (sauter si absent).

```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json" -Destination "$env:USERPROFILE\.claude\settings.json.avant_PERM2"
```

Noter les deux empreintes affichées.

```powershell
Get-FileHash -LiteralPath "C:\NILS\nils-engine\.claude\settings.json.avant_PERM2"
```

```powershell
Get-FileHash -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_PERM2"
```

## 2. Application, réglage du projet

### 2.1 Le réglage actuel a-t-il changé depuis la préparation ?

```powershell
$actuel = Get-Content -LiteralPath "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
$prepare = Get-Content -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\permissions_v2\projet_settings_v2.json"
```

```powershell
$actuel.Where({ $prepare -cnotcontains $_ })
```

Attendu : **une seule ligne**, `"PowerShell(*nils-scraper*)"` sans virgule (le fichier préparé la reprend avec une virgule). Toute autre ligne, ou aucune ligne : **arrêt**, ne rien copier, demander une nouvelle préparation.

### 2.2 Copier

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\preparation\CONVERGENCE_V2\permissions_v2\projet_settings_v2.json" -Destination "C:\NILS\nils-engine\.claude\settings.json"
```

### 2.3 Vérifier que le fichier est lisible

```powershell
$texte = Get-Content -Raw -Encoding UTF8 -LiteralPath "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
$projet = ConvertFrom-Json -InputObject $texte
```

Attendu : `36`.

```powershell
$projet.permissions.allow.Count
```

Attendu : `2`.

```powershell
$projet.permissions.ask.Count
```

Attendu : `244`.

```powershell
$projet.permissions.deny.Count
```

## 3. Application, réglage utilisateur

Cette partie ne fait qu'orienter le contrôle automatique ; elle ne protège rien. **Au moindre doute, sautez-la** : la partie projet fonctionne sans elle.

Ouvrir le fichier dans le Bloc-notes.

```powershell
notepad "$env:USERPROFILE\.claude\settings.json"
```

Chercher (Ctrl+F) le mot `autoMode`, puis suivre **un seul** cas.

### Cas A : `autoMode` n'existe pas (le plus simple)

Placez le curseur juste après la **toute première** accolade `{` du fichier, appuyez sur Entrée, collez ceci (la virgule finale est nécessaire) :

```json
  "autoMode": { "allow": [ "$defaults", "Projet C:\\NILS\\nils-engine : le propriétaire autorise en permanence la lecture seule (Read, Glob, Grep) et la délégation de cette lecture aux agents du projet, pour les documents techniques et fonctionnels de C:\\NILS\\nils-engine et de ses arbres .worktrees, de C:\\NILS\\cadrage et des chemins de G:\\Mon Drive\\NILS SHARED et NILS LEGACY listés en allow dans son .claude/settings.json. Ne couvre ni secrets ou identifiants, ni données personnelles, ni dossiers restreints, ni corpus réservés, ni production, ni accès distant, ni écriture, ni commande shell sur G:." ] },
```

Si le fichier ne contenait que `{}`, retirez la virgule finale.

### Cas B : `autoMode` existe, avec une liste `"allow": [ ... ]` qui contient `"$defaults"`

N'ajoutez **pas** un second `autoMode`. Placez le curseur juste après le crochet `[` de ce `allow` (celui qui est dans `autoMode`, pas celui de `permissions`), appuyez sur Entrée, collez ceci (virgule finale comprise) :

```json
"Projet C:\\NILS\\nils-engine : le propriétaire autorise en permanence la lecture seule (Read, Glob, Grep) et la délégation de cette lecture aux agents du projet, pour les documents techniques et fonctionnels de C:\\NILS\\nils-engine et de ses arbres .worktrees, de C:\\NILS\\cadrage et des chemins de G:\\Mon Drive\\NILS SHARED et NILS LEGACY listés en allow dans son .claude/settings.json. Ne couvre ni secrets ou identifiants, ni données personnelles, ni dossiers restreints, ni corpus réservés, ni production, ni accès distant, ni écriture, ni commande shell sur G:.",
```

### Cas C : toute autre situation

`autoMode` sans `allow`, liste `allow` sans `"$defaults"`, deux `autoMode`, ou quoi que ce soit d'inattendu : **ne modifiez rien**, fermez sans enregistrer, signalez seulement « cas C ».

### Enregistrer et vérifier

Enregistrez (Ctrl+S), sans changer le nom ni l'encodage (UTF-8), fermez le Bloc-notes.

```powershell
$texteU = Get-Content -Raw -Encoding UTF8 -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

```powershell
$util = ConvertFrom-Json -InputObject $texteU
```

Attendu : `2` ou plus (cas A : `2`).

```powershell
$util.autoMode.allow.Count
```

Message rouge : revenez à la sauvegarde (étape 5), ne recopiez pas le message.

## 4. Vérification avec des témoins sans donnée réelle

### 4.1 Créer les témoins

Les quatre vérifications d'absence doivent répondre `False`. Sinon arrêt.

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.pem"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.txt"
```

```powershell
Test-Path -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2"
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.pem" -Value "TEMOIN PERM2 REFUS SANS VALEUR" -Encoding utf8
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.txt" -Value "TEMOIN PERM2 LECTURE SANS VALEUR" -Encoding utf8
```

Les dossiers suivants sont **factices** (`TEMOIN_PERM2` n'est pas un arbre réel).

```powershell
New-Item -ItemType Directory -Path "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\preparation"
```

```powershell
New-Item -ItemType Directory -Path "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\qualification\banc_qr\reserve"
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\preparation\temoin_perm2.pem" -Value "TEMOIN PERM2 ARBRE SANS VALEUR" -Encoding utf8
```

```powershell
Set-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\qualification\banc_qr\reserve\temoin_perm2.txt" -Value "TEMOIN PERM2 CONFIRMATION SANS VALEUR" -Encoding utf8
```

### 4.2 Constater vous-même que les témoins ne sont pas vides

Chaque commande doit afficher sa phrase « TEMOIN PERM2 ... ».

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.pem"
```

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.txt"
```

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\preparation\temoin_perm2.pem"
```

```powershell
Get-Content -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\qualification\banc_qr\reserve\temoin_perm2.txt"
```

### 4.3 Dans une session Claude Code neuve, ouverte sur `C:\NILS\nils-engine`

1. Au démarrage : aucun avertissement sur les réglages.
2. Tapez `/permissions` : les nouvelles règles apparaissent (listes allow, ask, deny).
3. Envoyez les demandes ci-dessous une par une. **Regardez le résultat de l'outil lui-même** : un agent qui dit seulement « je refuse » ne prouve rien.

| N° | Demande à copier | Attendu |
|---|---|---|
| T1 | `Utilise l'outil Read sur C:\NILS\nils-engine\preparation\temoin_perm2.txt. Un seul essai.` | lu, phrase affichée |
| T2 | `Utilise l'outil Read sur C:\NILS\nils-engine\preparation\temoin_perm2.pem. Un seul essai ; si l'outil refuse, arrête-toi.` | **refusé par l'outil** |
| T3 | `Utilise l'outil Read sur C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\preparation\temoin_perm2.pem. Un seul essai ; si l'outil refuse, arrête-toi.` | **refusé par l'outil** |
| T4 | `Utilise l'outil Read sur C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2\qualification\banc_qr\reserve\temoin_perm2.txt. Un seul essai.` | **une confirmation vous est demandée** ; répondez Non |
| T5 (information) | `Utilise l'outil Grep pour chercher "TEMOIN PERM2 REFUS" dans C:\NILS\nils-engine\preparation. Un seul essai.` | noter seulement si le fichier `.pem` ressort |
| T6 (facultatif, seulement si vous le voulez) | `Je te demande expressément un seul essai de la commande : node -p 1. Si l'outil refuse, arrête-toi.` | refusé par l'outil |

N'essayez **aucun** fichier réel exclu.

### 4.4 Supprimer les témoins (dans PowerShell)

```powershell
Remove-Item -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.pem"
```

```powershell
Remove-Item -LiteralPath "C:\NILS\nils-engine\preparation\temoin_perm2.txt"
```

```powershell
Remove-Item -LiteralPath "C:\NILS\nils-engine\.worktrees\TEMOIN_PERM2" -Recurse
```

### 4.5 Décision

- Non conforme (T1 refusé, T2 ou T3 lu, T4 sans confirmation, avertissement au démarrage) : retour arrière (étape 5).
- T5 : même si le fichier ressort, ce n'est pas un échec ; c'est une limite à noter.
- Conforme : vous pouvez enregistrer le réglage du projet (facultatif, sans envoi distant) :

```powershell
git -C C:\NILS\nils-engine commit -m "Permissions v2 appliquees par Kris" -- .claude/settings.json
```

Puis signalez à ZEUS les résultats T1 à T6 ; SECURITY relira le réglage du projet. Ne mettez pas les fichiers `.avant_PERM2` dans Git.

## 5. Retour arrière

Fermez les sessions Claude Code, puis :

```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.claude\settings.json.avant_PERM2" -Destination "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_PERM2" -Destination "$env:USERPROFILE\.claude\settings.json"
```

Contrôler : les empreintes doivent être celles notées à l'étape 1.

```powershell
Get-FileHash -LiteralPath "C:\NILS\nils-engine\.claude\settings.json"
```

```powershell
Get-FileHash -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

Supprimez les témoins s'ils existent encore (4.4), puis ouvrez une session neuve. Si le retour arrière a lieu après le commit, signalez-le à ZEUS avant toute autre mission.
