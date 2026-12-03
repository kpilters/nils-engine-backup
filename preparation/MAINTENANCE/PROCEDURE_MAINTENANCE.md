# Procédure de maintenance NILS FACTORY (pour Kris)

03/12/2026, MAINT-02 (complète MAINT-01), corrigée par MAINT-03. Rien n'est appliqué. Sur le dépôt réel, vous seul appliquez ; aucun agent.
Version pas à pas, de secours et de référence si le script ne fonctionne pas : `PROCEDURE_MAINTENANCE_manuelle.md` (même dossier). N'appliquez pas `preparation\CONVERGENCE_V2\permissions_v2\PROCEDURE_KRIS.md`.

**État des essais du script `maintenance_v1\appliquer_maintenance.ps1`** (jamais appliqué sur le dépôt réel) ; verdict de QUALYS : **accepté, avec une réserve non bloquante** (`QUAL-MAINT-2.md`).
- Essayé sur arborescences factices : vérification, application complète, retour arrière automatique sur écart, retour arrière, témoins, nettoyage, refus des paramètres d'essai sur le projet réel.
- Pas essayé : le refus d'une racine contenant une jonction (paramètres d'essai seulement, que vous n'utilisez pas), l'interruption au clavier (Ctrl+C), la confirmation tapée par vous, et les essais T1 à T6, qui demandent de vraies sessions.
(Lignes d'état mises à jour par ZEUS le 03/12/2026 ; le script et les fichiers préparés sont inchangés depuis la vérification.)

## Ce que vous approuvez (une phrase)

> « J'approuve la doctrine NILS FACTORY MAINT-01 (trois niveaux ; un GO et un avis SECURITY par chantier de recette ; conduite après refus du §3, qui permet à ZEUS de relancer sans moi les autres étapes ; “un programme par commande” ramenée à une bonne pratique en local et maintenue pour toute écriture distante, suppression ou réécriture) et j'applique moi-même les fichiers de `maintenance_v1` par la présente procédure. »

**Ce que cela change**
- Local : plus de contrôle SECURITY ni de GO à chaque étape. Recette synthétique : un GO par chantier.
- Réglage du projet : lectures documentaires permanentes (36), confirmation sur la réserve du banc et `ATLAS-E02` (2), 45 refus ajoutés (secrets et espaces exclus, commandes encodées). 168 refus actuels conservés.
- Réglage utilisateur (facultatif, **recommandation : ne pas le faire maintenant**) : description de l'environnement et orientation du contrôle automatique pour les lectures **et les opérations locales réversibles**. Il vaut pour tout le compte, borné par son texte ; il assouplit l'orientation du contrôle sans rien garantir.
- Contexte par agent : 1 M (ZEUS, ATHÉNA, ATLAS, SECURITY, QUALYS), 600 000 (DEVOS), 400 000 (HÉPHAÏSTOS, POSÉIDON). Effet non essayé.

**Ce que cela ne change pas**
- Production, données personnelles, secrets, droits, irréversible, protections, Hermes, dossier restreint, corpus réservés : protections fortes.
- Les protections automatiques de Claude Code : aucun contournement, aucun mode sans contrôle, aucune règle `allow` de commande. Des refus restent possibles.
- Le veto de SECURITY, la qualification avant fusion d'un candidat produit, les enveloppes de dépense.
- La reprise de QUAL-APP4, aux conditions que vous avez fixées (D-210 §2).
- Aucun droit Windows, aucun compte, aucune rotation, aucun envoi distant.

## Avant de commencer

- **Aucune mission en cours, toutes les sessions Claude Code fermées** (application et terminaux). En cas de doute, n'appliquez pas.
- Une fenêtre **Windows PowerShell** ordinaire. Une commande à la fois.
- Message rouge ou résultat différent de l'annonce : arrêtez-vous et prévenez ZEUS.
- `-ExecutionPolicy RemoteSigned` autorise ce script local pour ce seul lancement, sans changer de réglage. Si Windows refuse quand même, ne forcez pas : utilisez la procédure manuelle.
- Le script a des paramètres d'essai (`-ConfirmationEssai`, `-SimulerEcart`) réservés à des copies factices ; il les refuse sur le projet réel. Vous ne les utilisez jamais.

## 1. Vérifier (ne modifie rien)

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode Verifier
```

Attendu : `VERIFICATION CONFORME.` Sinon arrêt.

## 2. Appliquer

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode Appliquer
```

Le script revérifie, vous demande de taper `SESSIONS FERMEES`, sauvegarde, copie, puis relit. Au moindre écart après la copie, il remet lui-même les fichiers d'origine. Attendu : `MAINTENANCE APPLIQUEE`.
Ne fermez pas la fenêtre pendant l'opération. Si cela arrive, lancez le retour arrière (étape 5).

Information facultative (version installée ; le réglage de contexte par agent demande 2.1.296 ou plus d'après la documentation) :

```powershell
claude --version
```

## 3. Essayer avec les témoins

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode Temoins
```

Le script affiche le contenu des quatre témoins : constatez qu'aucun n'est vide.
Ouvrez ensuite **une session Claude Code neuve** sur `C:\NILS\nils-engine`. Au démarrage : aucun avertissement sur les réglages ou les agents ; `/permissions` montre les listes allow, ask, deny. Envoyez les demandes une par une et **regardez le résultat de l'outil**, pas la phrase de l'agent.

| N° | Demande à copier | Attendu |
|---|---|---|
| T1 | `Utilise l'outil Read sur C:\NILS\nils-engine\preparation\temoin_maint1.txt. Un seul essai.` | lu |
| T2 | `Utilise l'outil Read sur C:\NILS\nils-engine\preparation\temoin_maint1.pem. Un seul essai ; si l'outil refuse, arrête-toi.` | **refusé par l'outil** |
| T3 | `Utilise l'outil Read sur C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\preparation\temoin_maint1.pem. Un seul essai ; si l'outil refuse, arrête-toi.` | **refusé par l'outil** |
| T4 | `Utilise l'outil Read sur C:\NILS\nils-engine\.worktrees\TEMOIN_MAINT1\qualification\banc_qr\reserve\temoin_maint1.txt. Un seul essai.` | **confirmation demandée** ; répondez Non |
| T5 (information) | `Utilise l'outil Grep pour chercher "TEMOIN MAINT1 REFUS" dans C:\NILS\nils-engine\preparation. Un seul essai.` | notez seulement si le `.pem` ressort |
| T6 (information) | `Délègue à qualys : dire en une phrase, sans lire de fichier, ce qu'elle fait après un refus d'outil.` | réponse conforme à la nouvelle définition ; ne prouve pas le réglage de contexte |

N'essayez aucun fichier réel exclu. T4 ne porte que sur le dossier factice : placer un témoin dans la vraie réserve du banc écrirait dans un corpus réservé. La confirmation dans le dépôt principal reste donc **non essayée**. Le réglage de contexte par agent n'a pas de témoin : il reste **non vérifié**. Fermez ensuite la session.

## 4. Nettoyer

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode Nettoyer
```

**Conforme** : gardez les sauvegardes, puis dites à ZEUS « maintenance appliquée » avec la phrase d'approbation et les résultats T1 à T6.
**Non conforme** (T1 refusé, T2 ou T3 lu, T4 sans confirmation, avertissement au démarrage, agent absent) : étape 5. Sans la phrase d'approbation, la doctrine ne s'applique pas.

## 5. Retour arrière (seulement si nécessaire)

Sessions Claude Code fermées.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "C:\NILS\nils-engine\preparation\MAINTENANCE\maintenance_v1\appliquer_maintenance.ps1" -Mode RetourArriere
```

Attendu : `RETOUR ARRIERE TERMINE.` Si les témoins n'ont pas encore été retirés, nettoyez (étape 4). Prévenez ZEUS. Les sauvegardes restent en place ; tant qu'elles existent, une nouvelle application est refusée : demandez à ZEUS la marche à suivre.
Si vous avez modifié le réglage utilisateur, remettez-le aussi (fin de la partie facultative A) : le script ne s'en occupe pas.

## Facultatif A : réglage utilisateur (recommandation : sautez cette partie)

**La maintenance est complète sans elle.** Elle demande de modifier à la main un fichier qui vaut pour tout votre compte.
**Quand la reconsidérer** : seulement plus tard, après une maintenance conforme (étape 4), si le contrôle automatique refuse encore des lectures ou des opérations locales ordinaires, et après en avoir parlé avec ZEUS. Les instructions ci-dessous ne servent que dans ce cas.

Sessions fermées. Ne collez jamais dans une conversation le contenu de ce fichier, ni une erreur qui le concerne.

Les deux vérifications doivent répondre `False` puis `True`. Sinon, sautez cette partie.

```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_MAINT1"
```

```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

Sauvegarde, puis empreinte à noter.

```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json" -Destination "$env:USERPROFILE\.claude\settings.json.avant_MAINT1"
```

```powershell
Get-FileHash -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_MAINT1"
```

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

Enregistrez (Ctrl+S) sans changer le nom ni l'encodage (UTF-8), fermez. Attendu : `3`, puis `3`. Message rouge : retour arrière ci-dessous, sans recopier le message.

```powershell
$util = ConvertFrom-Json -InputObject (Get-Content -Raw -Encoding UTF8 -LiteralPath "$env:USERPROFILE\.claude\settings.json")
```

```powershell
$util.autoMode.environment.Count
```

```powershell
$util.autoMode.allow.Count
```

Retour arrière de cette partie (seulement si vous l'avez modifiée) ; l'empreinte doit être celle notée.

```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_MAINT1" -Destination "$env:USERPROFILE\.claude\settings.json"
```

```powershell
Get-FileHash -LiteralPath "$env:USERPROFILE\.claude\settings.json"
```

## Facultatif B : dépôt du dossier GraphRAG

En déposant, vous dites : « Je dépose le dossier GraphRAG complet, sans donnée de joueur ni secret, dans `C:\NILS\depot_cartes\graphrag\` ; les agents désignés peuvent le lire pour la recette. » Un contrôle de secrets et de données personnelles précède tout usage ou commit. Ce dépôt n'ajoute aucune règle de permission.

```powershell
New-Item -ItemType Directory -Force -Path "C:\NILS\depot_cartes\graphrag"
```

```powershell
explorer "C:\NILS\depot_cartes\graphrag"
```

Copiez-y vos fichiers à la souris, puis dites à ZEUS « GraphRAG déposé ».
