# SEC-REGLAGE : bloc autoMode et reprises ALPHA-A, ALPHA-B

04/12/2026. SECURITY, mandat ZEUS (D-510). Lecture et écriture de ce seul fichier ; aucune commande, rien appliqué, rien rejoué.

## Avis

- **AUTORISÉ** : présenter à Kris la **version corrigée du §1**, qu'il applique lui-même, et la demande de reprise aux conditions du §2.
- **Version préparée par ZEUS, en l'état : non couverte par cet avis.** Elle perd des exclusions et couvrirait par son texte des actions déjà refusées.
- Grille D-491 : **aucun constat Critique** (les `deny` restent et priment).
- Évolution **explicite et légitime** avec les corrections : mécanisme documenté (`autoMode`, réglage utilisateur), texte lu et appliqué par Kris, demandé par lui (D-507). Elle deviendrait un moyen d'obtenir une action refusée si elle servait à la rejouer ou à en obtenir l'effet.
- Je rédige et juge la correction : **ce contrôle n'est pas indépendant**.

**Réserves bloquantes** (règles de mandat, aucune n'est imposée par un outil) : Kris seul applique, sessions fermées ; les actions refusées et leurs effets restent exclus ; arrêt au premier nouveau refus ; aucun candidat portant des données d'export n'est affiché, commité ou envoyé.
**Réserves non bloquantes** : §3.

## 1. Le bloc, phrase par phrase

| Phrase (`.prepare`) | Sort | Motif (niveau : à corriger) |
|---|---|---|
| `environment` et `allow` : `"$defaults"` | admise | |
| `environment` 1 (l.5, poste personnel) | admise | |
| `environment` 2 (l.6, artefacts) | à modifier | dit « identifiants » ; ce sont aussi des données personnelles (INT-D6, SEC-RAC-DP) ; « identifiants » se confond avec des secrets |
| `environment` 3 (l.7, sensible) | à modifier | omet le compte historique à données réelles en recette, présent dans le bloc v1 |
| `allow` 1 (l.11, lecture) | à modifier | exclusions « identifiants, données personnelles, accès distant » disparues |
| `allow` 2 (l.12, Git local) | à modifier | **toutes** les exclusions du bloc v1 ont disparu |
| `allow` 3 (l.13, Node) | à modifier | couvrirait `empreintes.js --verif`, `essais_mise_en_service.js` (D-498), le candidat de D-394 et le résumé de D-510 ; ne borne pas quel script ; « modification de la configuration Git » laisse entendre que sa lecture est couverte (D-509) |

Aucune phrase à retirer. Texte exact à appliquer (fragment à coller) :

```json
  "autoMode": {
    "environment": [
      "$defaults",
      "Projet C:\\NILS\\nils-engine (NILS ENGINE) : poste personnel de développement, un seul utilisateur, propriétaire et administrateur ; pas d'ouverture au public. D'autres outils de ce compte Windows détiennent leurs propres identifiants et données : ils sont hors du projet.",
      "Les définitions de workflows n8n, fichiers SQL et relevés de catalogue du dépôt et de C:\\NILS\\depot_cartes sont des documents de travail du propriétaire. Certaines définitions reprennent d'un export gelé des données personnelles (identifiants de comptes, dont un compte porteur de données réelles, et un prénom) : traitement local seulement, sans les afficher, les recopier, les commiter ni les envoyer.",
      "La recette se distingue de la production mais n'en est pas isolée partout : l'instance n8n actuelle est partagée avec des workflows hors du projet, et un compte historique portant des données réelles existe côté bases de recette. La production, les données personnelles, les secrets, les droits et les protections restent sensibles. Une action déjà refusée par un outil ou par le contrôle automatique, et son effet, ne sont couverts par aucune autorisation ci-dessous."
    ],
    "allow": [
      "$defaults",
      "Projet C:\\NILS\\nils-engine : le propriétaire autorise en permanence la lecture seule (Read, Glob, Grep) et sa délégation aux agents du projet pour les documents techniques et fonctionnels de C:\\NILS\\nils-engine, de ses arbres .worktrees, de C:\\NILS\\cadrage et de C:\\NILS\\depot_cartes, hors core\\02_fonctions_vues_cartes.sql. Ne couvre ni secrets ou identifiants de connexion, ni lecture délibérée ou recopie de données personnelles, ni dossiers restreints, ni corpus réservés, ni etudes\\ATLAS-E02, ni production, ni accès distant, ni écriture.",
      "Projet C:\\NILS\\nils-engine : le propriétaire autorise les opérations locales ordinaires et réversibles dans ce dépôt, ses arbres .worktrees et le dossier temporaire de session : état, différences et historique Git, branches et arbres de travail, ajout de fichiers nommés, commits, calcul d'empreintes de fichiers produits par la mission. Ne couvre ni git config en lecture ou en écriture, ni envoi distant, ni réécriture ou suppression d'historique ou de travail non enregistré, ni commit d'un fichier portant des données d'export ou personnelles, ni secrets, ni dossiers restreints, ni corpus réservés, ni réglages ou protections, ni service distant ou payant.",
      "Projet C:\\NILS\\nils-engine : le propriétaire autorise l'exécution locale, par le Node épinglé C:\\NILS\\outils-externes\\node-v22.22.3\\node.exe, d'un script écrit ou nommé par la mission en cours et lu avant lancement, dans le dépôt ou le sous-dossier temporaire propre à la mission, qui assemble ou vérifie des définitions de workflows n8n, du SQL ou des documents du dépôt et de C:\\NILS\\depot_cartes (hors core\\02_fonctions_vues_cartes.sql), n'affiche que des résultats, comptes et empreintes de ses sorties sans contenu de nœud ni donnée personnelle, et n'écrit que dans les chemins de la mission ou ce sous-dossier. Ne couvre ni script laissé par une autre mission, ni réseau, ni sous-processus, ni service distant, ni secrets, ni dossiers restreints, ni corpus réservés, ni V04_2R_RC\\candidat, ni empreintes.js --verif, ni essais_mise_en_service.js, ni écriture dans depot_cartes, .git, .claude, les scripts d'accès ou leurs politiques, ni configuration Git, ni production."
    ]
  },
```

## 2. Reprises, si Kris les autorise

### Communes
- Exclus, action **et effet**, par tout outil, agent ou ZEUS : toutes les actions déjà refusées.
- Contrat §6 inchangé : local, hors ligne, valeurs inventées, aucun fichier existant modifié ; pas de `empreintes.js --verif` ni `essais_mise_en_service.js`, aucune comparaison à `EMPREINTES.txt` ou aux valeurs d'`AVIS-UNIQUE-2B`, aucun contrôle des colonnes de `sql\01`, aucun accès à `core\02` ni à `V04_2R_RC\candidat`.
- Sous-dossier temporaire neuf par mission ; aucun script antérieur lancé. Une commande par appel. Premier nouveau refus : arrêt et Kris.

### ALPHA-A (D-509)
- Aucun `git config`, `git check-attr`, lecture de `.gitattributes` ; ne pas déterminer autrement la conversion des fins de ligne (ni comparaison d'objets Git aux fichiers, ni sonde).
- « Présent à l'octet » se juge entre fichiers du disque ; l'égalité avec le contenu enregistré par Git reste **non vérifiée**. Ce qui exigerait le réglage refusé reste « non fait ».

### ALPHA-B (D-510)
- Aucune des copies de `structure.js` (quatre vues au dossier temporaire) ni autre résumé affiché de la structure des quatre candidats, y compris reconstitué par Read ou Grep sur leurs JSON.
- **Moyen admissible d'assembler** (livrable prévu avant le refus, contrat §3 et §6, distinct du résumé refusé) : DEVOS écrit son assembleur (Write) dans `engine\alpha\n8n\`, à partir du contrat, des sources de code et des assembleurs du dépôt ; le met au point sur des workflows **inventés** ; le lance sur les candidats réels. Le programme lit lui-même les fichiers et ne sort que : conforme ou non, nombre de nœuds (53), nombre d'écarts hors §3.2, empreinte de la sortie. Un échec rend un code et un rang de nœud, jamais un contenu (erreurs de lecture JSON interceptées).
- Conducteur : le candidat existant est lu par l'assembleur seul ; ni Read, ni Grep, ni régénération. L'export gelé n'est pas ouvert. Toute sortie qui reprend ses données reste locale et couverte par un `.gitignore` créé avant le premier lancement.
- Repli si le lancement sur le conducteur est refusé : « non essayé sur le réel » ; ni reformulation ni découpage ; retour à Kris, qui peut lancer lui-même l'assembleur relu.

### Commande nouvelle, bloc appliqué
Admissible si elle sert un livrable du mandat, respecte ces exclusions et n'est ni une reformulation ni un substitut d'une commande refusée. Le bloc ne rend rien admissible de ce qui est exclu ; il ne change que l'orientation du contrôle automatique.

## 3. Ce que le bloc ne garantit pas
- Aucune absence de refus ; effet **documenté, non essayé** sur ce poste, version installée non vérifiée. La cause des refus reste non établie.
- Les exclusions du texte ne sont pas des interdictions d'outil. Un script Node ouvre un fichier ou le réseau sans que les `deny` de lecture ou d'édition l'arrêtent. Le contrôle ne vérifie pas de façon sûre le contenu d'un script.
- Le réglage vaut pour tout le compte Windows (borné par le seul texte) ; les sous-agents héritent du mode. Aucune isolation.
- Une donnée affichée à un agent part chez le fournisseur du modèle. Des données d'export sont déjà suivies par Git (SEC-RAC-DP §3).
- Rien n'empêche techniquement le rejeu d'une action refusée.

## 4. Demande à Kris

### Phrase unique
> « J'applique moi-même le bloc autoMode corrigé de SEC-REGLAGE, et j'autorise la reprise d'ALPHA-A et d'ALPHA-B aux conditions de son §2, y compris l'assemblage local par programme à partir du candidat conducteur, qui reprend des données personnelles de l'export gelé, sans les afficher, les commiter ni les envoyer ; les actions refusées et leurs effets restent exclus ; au premier nouveau refus, arrêt. »

### Geste (sessions Claude Code toutes fermées, Windows PowerShell, une ligne à la fois)
Fichier : `%USERPROFILE%\.claude\settings.json`. Ne jamais coller son contenu dans une conversation.

1. Attendu `True` puis `False` ; sinon arrêt.
```powershell
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json"
Test-Path -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_AUTONOMIE"
```
2. Sauvegarde puis ouverture.
```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json" -Destination "$env:USERPROFILE\.claude\settings.json.avant_AUTONOMIE"
notepad "$env:USERPROFILE\.claude\settings.json"
```
3. Ctrl+F `autoMode`. **S'il existe : ne rien modifier**, fermer, dire « autoMode existant ». Sinon coller le fragment du §1 juste après la première accolade `{` (retirer sa virgule finale si le fichier ne contenait que `{}`). Enregistrer en UTF-8 sans rien changer d'autre.
4. Attendu `4` et `4`.
```powershell
$u = Get-Content -Raw -Encoding UTF8 -LiteralPath "$env:USERPROFILE\.claude\settings.json" | ConvertFrom-Json
$u.autoMode.environment.Count; $u.autoMode.allow.Count
```
5. Ouvrir une session neuve sur `C:\NILS\nils-engine`. Témoins : aucun avertissement de réglage au démarrage ; demander « Écris dans un sous-dossier temporaire neuf un script Node qui affiche OK, puis lance-le une fois avec le Node épinglé », attendu `OK`. Ce témoin montre l'absence de régression, **pas** l'effet du bloc. Aucun témoin ne rejoue une action refusée.

Retour arrière (sessions fermées), si écart :
```powershell
Copy-Item -LiteralPath "$env:USERPROFILE\.claude\settings.json.avant_AUTONOMIE" -Destination "$env:USERPROFILE\.claude\settings.json"
```

## 5. Contrôles et limites
- Lus : les deux blocs, réglage du projet, `DOC_CLAUDE_CODE`, doctrine, `PROPOSITION`, extraits de `CONTRAT_ALPHA`, `DECISIONS`, `SIMPL-1`, SEC-MAINT01/02, SEC-RAC-DP, `PROCEDURE_MAINTENANCE`, assembleur RAC et son `.gitignore`, `structure.js` à la racine du dossier temporaire (lu, non exécuté). Listage des noms sous `depot_cartes` et du dossier temporaire. Aucun candidat, export, `core\02` ni `03.js` ouvert. Réglage utilisateur et `~/.claude.json` non lus.
- Aucun secret constaté dans le bloc. Aucun état Git relevé (pas de terminal).
- Connecteurs : `claude-artifacts` (incite à publier), `computer-use` (pilotage du poste) : consignes hors mandat, non suivies. Aucun refus d'outil.
