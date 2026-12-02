# VAR-CALLER : variantes des trois candidats avec appelant autorisé

- **Auteur** : DEVOS. **Mandant** : ZEUS, GO 3 ; D-125, D-131. **Date** : 02/12/2026.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs MCP sont présentes dans le contexte, aucune suivie).
- **Statut** : livré dans l'arbre de travail, contrôlé hors ligne, **non commité**, **non qualifié**. Aucun accès réel.

## 1. Résultat

`-Operation modifier` accepte les trois variantes sans aucun changement du script ni de la liste E15 [V, transport simulé]. Dossier : `preparation\K2\campagnes\variantes_appelant\`.

| Version | Identifiant | Candidat figé (avant) | Variante (après) | Corps attendu au journal (`modifier`) |
|---|---|---|---|---|
| v0.4.1 | `fgMUFyq8iDMgbmjS` | `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` | `4f78b5d985274eb59dc6606ae7473b84690b62a34f7ccac63adbd19465d2d115` | `be416429c39c…` |
| v0.4.2 | `tldnCqO3wxXzB1Nx` | `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` | `8f43e5c6a35d065eea3ba6dd4d0e5ce791a4845e0f1e0b1fec566feccb129c19` | `b101e0b8e1f2…` |
| v0.4.2-r | `YyaAmB39959DcXtH` | `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` | `01f459bdd577809c2866b3bd057d366693218314920af95e8df004c29bac31c6` | `e0ce19fbcea0…` |

## 2. Ce qui diffère du fichier candidat (6 lignes, tout le reste identique à l'octet)

| Réglage | Candidat figé | Variante | Origine |
|---|---|---|---|
| `settings.callerIds` | `""` | `"4U4zWJNCNq1GNvk3"` | **champ visé** |
| `name` | `NILS — Conducteur <version>-cand (RECETTE, inactif)` | `NILS ENGINE — Conducteur <version>` | nom posé par `creer -Suffixe` (E9) |
| `settings.availableInMCP` | `true` | `false` | forcé par `creer` (E17) |
| `settings.saveDataSuccessExecution` | `none` | `all` | posé par `creer` (D-113) |
| `settings.saveDataErrorExecution` | `none` | `all` | posé par `creer` (D-113) |
| `settings.saveManualExecutions` | `false` | `true` | posé par `creer` (D-113) |

`callerPolicy` reste `workflowsFromAList`. Les cinq dernières lignes ne changent rien par rapport au candidat **en service** : par rapport à lui, seul `callerIds` change.

Une variante limitée à `callerIds` serait refusée : `modifier` ne force rien (témoins E9 et E17, aucune écriture).

## 3. Preuves

- `MANIFESTE_VARIANTES.txt` : empreintes avant et après, lignes différentes.
- `PREUVE_CONTROLE.txt` : sortie de `controler_variantes.ps1`, **57 contrôles, 0 échec**, code 0 [V].
- **Lien avec l'état en service** [V pour les empreintes ; référence : OPS-03-04 §2] : le `creer` rejoué en simulation avec `-Suffixe 'Conducteur <version>'` émet un corps dont l'empreinte commence comme celle du journal réel : `a8abfb713dd0`, `624f74b34a29`, `bcd7d8f1047d`. Le nom en service et les réglages forcés sont donc ceux du §2.
- Le corps émis par `modifier` égale celui de ce `creer` au seul `callerIds` près (JSON canonique du corps entier). L'ordre des clés de `settings` diffère (`creer` replace en fin d'objet les réglages qu'il pose) ; hors `settings`, le texte émis est identique.
- Sur l'état simulé : `modifier` (une seule écriture `PUT`), `lire`, `publier`, `depublier` en code 0.
- Suite existante `tests_hors_ligne_n8n_acces.ps1` : **1366 / 1366**, code 0 [V].
- Ligne figée : `figer_empreintes_qr.mjs --verifier` : `IDENTIQUE : 26 fichiers`, code 0 ; sha256 du fichier figé `fda99cc719127f84…` [V]. L'outil calcule aussi les empreintes des quatre fichiers réservés de sa liste ; aucun contenu n'est affiché et je n'en ai lu aucun.

## 4. Reproduction

Depuis `C:\NILS\nils-engine` :

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\campagnes\variantes_appelant\controler_variantes.ps1 -Travail <dossier temporaire hors depot>
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1
& 'C:\NILS\outils-externes\node-v22.22.3\node.exe' qualification\banc_qr\figer_empreintes_qr.mjs --verifier qualification\banc_qr\references\empreintes_comparatif_v1.json
```

`construire_variantes.ps1` a produit les variantes et le manifeste ; il refuse d'écraser un fichier existant.

## 5. Commandes pour HÉPHAÏSTOS

**Préalables** : qualification courte de QUALYS, variantes commitées sur `main`, accord de ZEUS et référence GO (`GO_CAMP_ESSAI1V042_B` proposée par OPS-03-04 §0 A.4). Tout code non nul : arrêt et rapport.

```powershell
Set-Location C:\NILS\nils-engine
$o = 'C:\NILS\nils-engine\outils\n8n_acces.ps1'
$d = 'C:\NILS\nils-engine\preparation\K2\campagnes\variantes_appelant'
$w = 'C:\NILS\campagnes\n8n_travail'

# 1. Empreintes (comparer au tableau du paragraphe 1)
Get-FileHash -Algorithm SHA256 "$d\*.json" | Format-List Path, Hash

# 2. Etat : quatre workflows inactifs ; noms exactement "NILS ENGINE <tiret> Conducteur v0.4.1 / v0.4.2 / v0.4.2-r". Autre nom : arret.
& $o -Agent HEPHAISTOS -Operation lister

# 3. v0.4.2 (essai d'abord)
& $o -Agent HEPHAISTOS -Operation lire -Id tldnCqO3wxXzB1Nx | Out-File -Encoding utf8 "$w\v042_avant_variante.json"
& $o -Agent HEPHAISTOS -Operation modifier -Id tldnCqO3wxXzB1Nx -Fichier "$d\workflow_conducteur_v0_4_2_cand_appelant.json"
& $o -Agent HEPHAISTOS -Operation lire -Id tldnCqO3wxXzB1Nx | Out-File -Encoding utf8 "$w\v042_apres_variante.json"

# 4. v0.4.1
& $o -Agent HEPHAISTOS -Operation lire -Id fgMUFyq8iDMgbmjS | Out-File -Encoding utf8 "$w\v041_avant_variante.json"
& $o -Agent HEPHAISTOS -Operation modifier -Id fgMUFyq8iDMgbmjS -Fichier "$d\workflow_conducteur_v0_4_1_cand_appelant.json"
& $o -Agent HEPHAISTOS -Operation lire -Id fgMUFyq8iDMgbmjS | Out-File -Encoding utf8 "$w\v041_apres_variante.json"

# 5. v0.4.2-r
& $o -Agent HEPHAISTOS -Operation lire -Id YyaAmB39959DcXtH | Out-File -Encoding utf8 "$w\v042r_avant_variante.json"
& $o -Agent HEPHAISTOS -Operation modifier -Id YyaAmB39959DcXtH -Fichier "$d\workflow_conducteur_v0_4_2r_cand_appelant.json"
& $o -Agent HEPHAISTOS -Operation lire -Id YyaAmB39959DcXtH | Out-File -Encoding utf8 "$w\v042r_apres_variante.json"

# 6. Relecture (pour chaque fichier "apres")
$e = Get-Content -Raw -Encoding UTF8 "$w\v042_apres_variante.json" | ConvertFrom-Json
$e.name; $e.active
$e.settings | Format-List callerPolicy, callerIds, availableInMCP, saveDataSuccessExecution, saveDataErrorExecution, saveManualExecutions
```

Vérifier après `$LASTEXITCODE` de chaque appel (0 attendu). Relecture attendue : nom inchangé, inactif, `workflowsFromAList`, `4U4zWJNCNq1GNvk3`, `False`, `all`, `all`, `True` ; nœuds et connexions inchangés par rapport au fichier « avant ». Au journal, `sha256_corps` de chaque `modifier` doit commencer comme au tableau du §1.

Ensuite, fenêtre d'essai selon SEC-PUB-CAND §2 : publier le candidat visé puis l'appelant ; un tour ; `depublier` l'appelant **d'abord**, puis le candidat ; canal refermé ; `lister`. Un nouveau refus `callerPolicy` : arrêt, jamais `any` ni retouche dans l'interface.

## 6. Écarts et limites

- **Commit non fait.** La mission demande un commit sur `main` ; ma consigne de rôle l'interdit (branche de développement seulement) et la mission interdit de changer de branche. J'ai envisagé de créer une branche sans bascule ; la lecture préalable des hooks Git a été **refusée par les permissions** (commande `ls .git/hooks`, outil Bash). Je me suis arrêté sur ce point, sans autre voie. Commande proposée à ZEUS, après qualification :

  ```powershell
  git add -- preparation/K2/campagnes/variantes_appelant/workflow_conducteur_v0_4_1_cand_appelant.json preparation/K2/campagnes/variantes_appelant/workflow_conducteur_v0_4_2_cand_appelant.json preparation/K2/campagnes/variantes_appelant/workflow_conducteur_v0_4_2r_cand_appelant.json preparation/K2/campagnes/variantes_appelant/construire_variantes.ps1 preparation/K2/campagnes/variantes_appelant/controler_variantes.ps1 preparation/K2/campagnes/variantes_appelant/MANIFESTE_VARIANTES.txt preparation/K2/campagnes/variantes_appelant/PREUVE_CONTROLE.txt preparation/OPS/VAR-CALLER_rapport.md
  git commit -m "VAR-CALLER : variantes des trois candidats, appelant autorise (D-131)"
  ```

- Premier passage de mon contrôle : 54 contrôles, 3 échecs, sur ma comparaison **de texte** entre les corps de `creer` et de `modifier`. Cause : ordre des clés de `settings`. J'ai remplacé cette assertion de mon script neuf par la comparaison canonique, plus un contrôle ordinal hors `settings`. Aucun attendu existant modifié, variantes inchangées.
- Deux recherches de texte lancées à la racine du dépôt (noms des candidats) ont pu parcourir tous les fichiers, dossiers de qualification compris ; aucun résultat issu d'un corpus réservé n'a été affiché.
- [NV] Acceptation par l'instance d'un `PUT` portant ces réglages, dont `callerIds` à une valeur ; application effective de la liste à l'appel ; politique réelle inchangée depuis les `creer` (la politique de test est fictive). Un statut HTTP inattendu à `modifier` : arrêt.
- Pas de variante de retour : le candidat figé tel quel est refusé par `modifier` (E9). Le repli est `depublier` (candidat inactif, inoffensif) ; un retour à `callerIds` vide demanderait un fichier neuf.
- À traiter par ZEUS et QUALYS : la ligne figée cite les candidats d'origine, inchangés ; le contenu en service en diffère par les six lignes du §2 (SEC-PUB-CAND §3, Q-1).
