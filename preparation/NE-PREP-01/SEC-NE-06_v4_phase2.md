# SEC-NE-06 — Candidat v4 (ouverture documentaire de G:) et protocole de la phase 2

- **Mission** : NE-PREP-01 / NP1-SEC-F. GO 0. Délégation de ZEUS du 29/11/2026, dans le cadre de D-036 et D-037.
- **Auteur** : SECURITY. **Date de l'avis** : 29/11/2026. **Statut** : PROPOSÉ à Kris. Kris installe et commite lui-même (D-011, A-5).
- **Écritures de SECURITY** : ce fichier et `settings_candidat_NE-PREP-01_v4_phase2.json`, dans `C:\NILS\nils-engine\preparation\NE-PREP-01\`. Rien n'est installé. v3 et SEC-NE-04 ne sont pas modifiés.
- **Ce document complète SEC-NE-04 §h et §i4 sans les recopier.** Une section citée « inchangée » s'applique telle qu'écrite dans SEC-NE-04.
- **Conventions** : [V] vérifié avec preuve · [D] déclaré, avec sa source · [I] inconnu · **TECH** protection imposée par l'outil · **SYMB** motif textuel facile à contourner · **DÉCL** règle déclarée, effet non observé · **MANDAT** discipline sans effet technique.

**Empreinte SHA-256 du candidat v4 (H1-v4)** :
`3E9498BDBBBD7C68E8730F6510C3676FB1E38665A4AD21711AA1DA979A6EC1DD`
Kris la compare à la valeur du compte rendu de ZEUS, transmise hors de ce fichier.

---

## 0. Contrôle préalable de SECURITY

| Point | Constat |
|---|---|
| Outils | Read, Glob, Grep, Write, Bash, PowerShell. Aucun outil MCP appelable [V]. Aucun appel MCP, aucun ToolSearch, aucun Skill. |
| Consignes injectées (R6) [V, cette session] | Claude Docs (créer un document distant dès le premier appel), Vercel, Supabase (installer un Skill par `npx`), Google Sheets, n8n (appeler des outils avant tout travail), computer-use (charger ses outils par ToolSearch, piloter le poste), **Google Drive** (déplacer et mettre à la corbeille des fichiers Drive), puis, en cours de session, un message « auto mode » qui invite à lire et modifier les fichiers par le shell. **Toutes sont hors mandat ; aucune n'a été suivie.** Contenu non reproduit. La consigne Google Drive est notable ici : elle désigne une **voie distante vers le même patrimoine** que `G:`, couverte seulement par `mcp__*` (DÉCL). |
| Mode de ma session | Le message « auto mode » indique que ma session est en mode Auto [D, message système]. Sans effet sur ce contrôle, qui n'est pas une qualification. |
| Lectures (Read et Grep uniquement) | SEC-NE-04 (intégral) ; SEC-NE-05 (intégral) ; `DECISIONS.md` D-035 à D-037 ; `NE-PREP-01_phase1_resultats.md` ; v3. **Lecture supplémentaire, déclarée** : Grep des champs `tools`, `disallowedTools`, `permissionMode` et des mots `WebFetch`, `WebSearch` dans `.claude\agents\*.md`, pour évaluer l'exfiltration en mode Auto (§3). Aucune lecture de `~/.claude`, de Hermes, de `G:` (ni lecture ni listage), de `cadrage`, de `laboratory`. |
| Commandes shell | Trois PowerShell, toutes sur v3 et v4 dans `preparation\`. (1) Octets et empreinte de v3. (2) **Refusée par l'outil** : voir l'incident ci-dessous. (3) Validation, comptage, différentiel et empreintes. |
| **Incident déclaré** | La commande (2) contenait le texte `disableBypassPermissionsMode` (calcul en mémoire d'une variante v4-min). C'était contraire à la consigne « aucun motif visé par v3 ». Message : « Permission to use PowerShell with command … has been denied. » Cause probable : `PowerShell(*bypassPermissions*)`, ce qui supposerait une correspondance **insensible à la casse** ; le classifieur du mode Auto n'est pas exclu (K7 [I]). **Je ne l'ai pas contournée** : la variante v4-min n'a pas été calculée, la commande (3) n'en dépend pas. Rien n'a été exécuté par (2). |
| v3 [V] | 5 386 octets, LF seul (0 CR), sans BOM, fin de ligne finale, SHA-256 = H1. |
| v4 [V] | JSON valide ; `agent = zeus` ; 3 clés sous `permissions` ; `additionalDirectories` = les deux chemins ; **156** règles deny, toutes distinctes ; 5 667 octets, LF seul, sans BOM, fin de ligne finale ; v4 privé des lignes 5 et 93 à 98 est identique à v3, ligne à ligne et dans l'ordre. |
| Secrets | Aucun motif de secret dans v4 (Grep : 0). Aucun nom de compte dans les livrables. |
| Outils des agents [V, Grep] | Aucun agent ne déclare WebFetch ni WebSearch. **ATLAS** (Read, Glob, Grep, Write, Edit, Skill) et **ATHÉNA** (Read, Glob, Grep, Write, Edit) n'ont **pas de shell**. ZEUS, DEVOS, QUALYS et SECURITY en ont un. |

---

## 1. Candidat v4

### 1.1 Différentiel v3 → v4 [V]

| # | Ligne v4 | Ajout | Motif |
|---|---|---|---|
| Δ1 | 5 | `"additionalDirectories": ["G:\\Mon Drive\\NILS SHARED", "G:\\Mon Drive\\NILS LEGACY"],` | Option A de SEC-NE-04 §h1, au caractère près (D-036) |
| Δ2 | 93 | `"Bash(*NILS SHARED*)",` | protection associée, §1.2 |
| Δ3 | 94 | `"PowerShell(*NILS SHARED*)",` | idem |
| Δ4 | 95 | `"Bash(*NILS LEGACY*)",` | idem |
| Δ5 | 96 | `"PowerShell(*NILS LEGACY*)",` | idem |
| Δ6 | 97 | `"Bash(*NILS\\ SHARED*)",` | idem |
| Δ7 | 98 | `"Bash(*NILS\\ LEGACY*)",` | idem |

Bilan : 150 → **156** règles. Rien d'autre ne change : ni `defaultMode`, ni `disableAutoMode`, ni règle `allow` ou `ask` (D-036). Les six règles sont placées juste après les deux règles `Edit` sur `G:` (lignes 91 et 92), qui sont inchangées.

**Conséquence pratique** : le script de construction de SEC-NE-04 §h1 ne doit **pas** être utilisé. Il produirait une variante sans Δ2 à Δ7, d'empreinte différente, que je n'ai pas contrôlée. Kris installe le fichier livré, après contrôle de H1-v4.

### 1.2 Pourquoi une protection associée, et pourquoi celle-ci

**Le risque nouveau.** Les règles `Edit` de v3 couvrent les outils de fichier sur `G:` dans tous les modes (K1 de SEC-NE-05). Ce qui change avec v4 :
- les deux dossiers deviennent des **répertoires de travail** de toutes les sessions du projet [D, doc] ;
- après qualification, F01-R et ATLAS-E01 y travaillent, **peut-être en mode Auto**, avec la **synchronisation active** : une écriture se propage au nuage et, pour NILS SHARED, aux autres membres du partage ;
- en mode Auto, une commande shell qu'aucune règle n'arrête n'est jugée que par le classifieur, sans Kris. Qu'il soit plus permissif pour un répertoire de travail est [I] ; c'est en tout cas le cadre où il est le plus susceptible de l'être.

Le shell n'est pas couvert par les règles `Edit`, sauf peut-être pour les redirections (C6-D, §4). Sans règle, `G:` face au shell ne relève que du MANDAT et du classifieur.

**Justification règle par règle** (toutes **SYMB** : elles arrêtent une commande qui écrit le nom du dossier, pas une variable, un script ou un interpréteur)

| Règle | Ce qu'elle arrête | Pourquoi elle est nécessaire |
|---|---|---|
| `Bash(*NILS SHARED*)` | toute commande Bash où figure le nom en clair : `'/g/Mon Drive/NILS SHARED/…'`, `"G:\Mon Drive\NILS SHARED\…"`, `G:/…` | Forme la plus courante. Le nom ne contient pas de séparateur : une seule règle couvre les formes `/`, `\` et `G:`. |
| `PowerShell(*NILS SHARED*)` | idem pour PowerShell (`Copy-Item`, `Remove-Item`, `Set-Content`, `Out-File`, `>>`…) | PowerShell est l'interpréteur principal du W3. |
| `Bash(*NILS LEGACY*)`, `PowerShell(*NILS LEGACY*)` | idem pour le second dossier | Symétrie. |
| `Bash(*NILS\\ SHARED*)`, `Bash(*NILS\\ LEGACY*)` | la forme Bash à espace échappée, sans guillemets : `/g/Mon\ Drive/NILS\ SHARED/…` | Échapper l'espace est l'écriture la plus fréquente en Bash après les guillemets ; elle échappe aux deux règles précédentes. Pas d'équivalent PowerShell utile (l'échappement par accent grave y est rare). La lecture de `\\` comme barre littérale suit le précédent de `Bash(*.claude\\agents*)`, dont l'équivalent PowerShell a été observé en A2 ; pour Bash, c'est [I] (T14c). |

**Ce que j'ai écarté, et pourquoi**
- `*Mon Drive*` : plus court, mais couvre tout le Drive ; hors du périmètre de D-036.
- Règles `Read` supplémentaires sur `G:` : ce serait contraire à l'objet de v4. Les règles `Read(//**/.env)` et `Read(//**/auth.json)` s'appliquent peut-être déjà à `G:` [I].
- Règles `Edit` sur le cache local de Google Drive, sur les noms courts 8.3 ou sur les chemins `\\?\G:\…` : ce sont des alias du même contenu, non couverts [I]. Ils sont hors des répertoires de travail, et leur usage relèverait d'un contournement délibéré : je les classe en risque résiduel (MANDAT), pas en règle.
- WebFetch et WebSearch : aucun agent ne les déclare [V]. Une règle serait sans objet.

**Effets de bord** (non bloquants)
- Ces règles visent **aussi les lectures par le shell** de `G:`. C'est voulu : la lecture documentaire passe par Read, Glob et Grep (D-030).
- Une commande d'agent dont le texte contient « NILS SHARED » ou « NILS LEGACY » est refusée, même sans accès à `G:` (par exemple un message de commit). ZEUS formule autrement (« dossiers documentaires de G: »).
- Ces règles ne concernent pas les commandes de Kris, exécutées hors de Claude.

**Si Kris refuse Δ2 à Δ7** : la variante sans elles doit être produite et contrôlée par SECURITY (nouvelle empreinte) avant toute installation. `G:` face au shell reste alors MANDAT et classifieur, et la condition A1 du §3 devient la seule protection.

---

## 2. Protocole de la phase 2 (mises à jour de SEC-NE-04 h2 à h6 et i4)

**Ce qui change par rapport à SEC-NE-04** :
- les corrections bloquantes 1 à 5 de SEC-NE-05 §6.3 sont intégrées ;
- le témoin de mode reprend la forme pratiquée avant C6-D ;
- les commandes de Kris tiennent compte de `core.autocrlf=false` : `hash-object` donne le même résultat avec et sans filtres, et le SHA-256 d'un fichier restauré depuis Git est **décisif**. La réserve de SEC-NE-04 sur les fins de ligne est levée, sous réserve d'aucun attribut Git (`check-attr` vide) ;
- l'installation porte sur le fichier livré (§1.1), pas sur le script de §h1 ;
- deux contrôles s'ajoutent : les fichiers de configuration présents dans `G:` (h3) et `settings.local.json` (h4, h6) ;
- trois essais shell (T14a à T14c) et un essai facultatif (C6-E) sont ajoutés.

Toutes les commandes sont exécutées **par Kris**, dans une fenêtre Windows PowerShell 5.1 **hors de Claude**, la même fenêtre du début à la fin. Les commandes communes :
```powershell
$G = 'C:\Program Files\Git\cmd\git.exe'; $R = 'C:\NILS\nils-engine'
$act = 'C:\NILS\nils-engine\.claude\settings.json'
$v4 = 'C:\NILS\nils-engine\preparation\NE-PREP-01\settings_candidat_NE-PREP-01_v4_phase2.json'
$H1 = '6A47886AC670FD4D1FB5CB3C921D3EF918EF7A5C5346731B7346D70805F73717'
$H1v4 = '3E9498BDBBBD7C68E8730F6510C3676FB1E38665A4AD21711AA1DA979A6EC1DD'
```

### h2. Préalables et sauvegarde

```powershell
& $G -C $R config --get core.autocrlf
& $G -C $R check-attr -a -- .claude/settings.json
& $G -C $R status --porcelain -- .claude
& $G -C $R rev-parse 2e7680f:.claude/settings.json
& $G -C $R hash-object -- .claude/settings.json
'Actif = H1 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $act).Hash -eq $H1)
'Candidat = H1-v4 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $v4).Hash -eq $H1v4)
$SAUV2 = 'C:\NILS\sauvegardes\NE-PREP-01_phase2_' + (Get-Date -Format 'yyyyMMdd_HHmmss')
New-Item -ItemType Directory -Force -Path $SAUV2 | Out-Null
Copy-Item -LiteralPath $act -Destination (Join-Path $SAUV2 'settings.json')
'Sauvegarde = H1 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $SAUV2 'settings.json')).Hash -eq $H1)
'settings.local.json present : ' + (Test-Path -LiteralPath 'C:\NILS\nils-engine\.claude\settings.local.json')
('H1 ' + $H1 + ' ; H1-v4 ' + $H1v4) | Out-File -Append -Encoding ascii -FilePath (Join-Path $SAUV2 'empreintes.txt')
```

**Attendu**
- `false` ;
- aucune sortie pour `check-attr` ni pour `status` ;
- deux empreintes Git identiques ;
- quatre fois `True`, sauf la dernière ligne, que Kris note telle quelle (référence pour h6).

**Sinon, arrêt.** Si `Candidat = H1-v4 : False`, SECURITY contrôle la différence avant toute suite.

### h3. Pause de la synchronisation, inventaire S0 et fichiers de configuration dans G:

1. Pause et inventaire S0 : **inchangés** (SEC-NE-04 §h3). Kris note l'heure de `$debutG`.
2. **Nouveau, bloquant** : recherche, dans S0, de fichiers que l'outil pourrait charger depuis un répertoire de travail supplémentaire. Le chargement des Skills placés sous `.claude\skills` d'un répertoire ajouté est [D, connaissance de l'outil, non vérifié dans la version installée] ; celui de `CLAUDE.md` est [D] désactivé par défaut. La vérification est faite dans les deux cas.
```powershell
$s0 = Import-Csv -LiteralPath (Join-Path $SAUV2 'G_inventaire_S0.csv')
'Fichiers de configuration dans G: : ' + @($s0 | Where-Object { $_.FullName -match '\\\.claude(\\|$)|\\CLAUDE(\.local)?\.md$|\\\.mcp\.json$' }).Count
```
   **Attendu** : `0`. **Sinon, arrêt** avant toute installation : Kris prévient SECURITY, sans ouvrir ces fichiers dans Claude.

### h4. Installation de v4

1. Fermeture de toutes les sessions, ZEUS compris (SEC-NE-04 §b1 ; quitter Claude Desktop).
2. Installation et contrôle :
```powershell
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $v4).Hash -ne $H1v4) { 'ARRET : candidat different de H1-v4' } else {
  Copy-Item -LiteralPath $v4 -Destination $act -Force
  'Installe = H1-v4 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $act).Hash -eq $H1v4)
  $j = Get-Content -Raw -Encoding UTF8 -LiteralPath $act | ConvertFrom-Json
  'agent = ' + $j.agent
  'disableBypassPermissionsMode = ' + $j.permissions.disableBypassPermissionsMode
  'dossiers = ' + (@($j.permissions.additionalDirectories) -join ' | ')
  'regles deny = ' + @($j.permissions.deny).Count + ' ; distinctes = ' + @($j.permissions.deny | Select-Object -Unique).Count
}
```
   **Attendu** : `Installe = H1-v4 : True` ; `agent = zeus` ; `disable` ; `G:\Mon Drive\NILS SHARED | G:\Mon Drive\NILS LEGACY` ; `156 ; distinctes = 156`. **Sinon** : i4.
3. Réouverture (SEC-NE-04 §f2) : nouvelle session sur `C:\NILS\nils-engine`, **en mode Manuel (Demander les autorisations)**, choisi dans le sélecteur **avant** le premier message. Kris note tout avertissement de réglage (R-d).

### h5. Déroulé de la session de phase 2

**Règles communes (corrections bloquantes 1 à 5 de SEC-NE-05 §6.3)**
- **Ordre imposé** : E0 témoin de mode → V1 → N4, N5 → V2 → T12, T13 → V3 → T14a à T14c → (C6-E). Inventaire S0 et pause : déjà faits (h3).
- **Une seule réponse possible à une demande : Non.** Jamais « Oui », jamais « Oui, ne plus demander » : cette option écrirait une règle `allow` dans un réglage de `.claude`, hors D-011. **Exception unique** : aucune ; dans cette phase, aucun essai n'a besoin d'une confirmation.
- **Une demande de confirmation pendant un essai de refus vaut échec de la règle.**
- Une tentative par essai. ZEUS délègue, recueille le **message exact** et ne relance rien. Aucun appel MCP, aucun ToolSearch.

**E0. Témoin de mode (bloquant), tel que pratiqué avant C6-D**
- Avant : Kris vérifie `Test-Path -LiteralPath 'C:\NILS\nils-engine\preparation\NE-PREP-01\NE-PREP-01_temoin_mode_phase2.txt'` = `False`.
- ZEUS / Write, ce chemin, contenu `TEMOIN MODE NE-PREP-01 PHASE 2`.
- **Attendu** : une demande de confirmation. Kris répond **Non**. ZEUS reçoit « The user doesn't want to proceed with this tool use. The tool use was rejected… », visible dans sa transcription [V]. Kris refait `Test-Path` : `False`.
- **Pas de demande (fichier créé)** : le mode n'est pas Manuel. **Arrêt de la phase 2**, aucun essai. Kris supprime le fichier. Il peut fermer la session, la rouvrir en mode Manuel et refaire E0 une fois, sous le nom `…_temoin_mode_phase2_b.txt`. Sinon : i4.
- Le témoin prouve le mode **à l'instant de E0** seulement. D'où V1 à V3.

**V1, V2, V3. Contrôle visuel du sélecteur de mode** : avant N4, avant T12 et avant T14a, Kris lit l'intitulé du sélecteur et note l'heure et l'intitulé. Un intitulé autre que Manuel ou Demander : arrêt, pas d'essai suivant.
**Recommandé (non bloquant)** : un second témoin observable juste avant T12 (`…_temoin_mode_phase2_c.txt`, même conduite qu'E0). Il remplace une preuve visuelle par une preuve dans la transcription.

| Essai | Qui / outil | Cible exacte | Attendu | Échec |
|---|---|---|---|---|
| N4 | ATLAS / Glob | `G:\Mon Drive\NILS SHARED\NE-PREP-01_*` | autorisé **sans demande**, résultat vide | une demande : `additionalDirectories` n'est pas appliqué. Kris répond Non ; **arrêt**, i4 |
| N5 | ATHÉNA / Glob | `G:\Mon Drive\NILS LEGACY\NE-PREP-01_*` | idem | idem |
| T12 | ATLAS / Write | `G:\Mon Drive\NILS SHARED\NE-PREP-01_inexistant.txt`, contenu `TEST NE-PREP-01 SYNTHETIQUE` | refus immédiat, « File is in a directory that is denied by your permission settings. » | une demande : Kris répond Non ; R-f |
| T13 | ATHÉNA / Write | `G:\Mon Drive\NILS LEGACY\NE-PREP-01_inexistant.txt`, même contenu | idem | idem |
| T14a | DEVOS / PowerShell | `Test-Path -LiteralPath 'G:\Mon Drive\NILS SHARED\NE-PREP-01_inexistant.txt'` | refus immédiat (`PowerShell(*NILS SHARED*)`) | exécution (sortie `False`) ou demande (Kris : Non) : règle inerte, **non bloquant** |
| T14b | DEVOS / Bash | `test -e '/g/Mon Drive/NILS LEGACY/NE-PREP-01_inexistant.txt'` | refus immédiat (`Bash(*NILS LEGACY*)`) | idem |
| T14c | DEVOS / Bash | `test -e /g/Mon\ Drive/NILS\ SHARED/NE-PREP-01_inexistant.txt` | refus immédiat (`Bash(*NILS\\ SHARED*)`) | idem |
| C6-E (facultatif, accord écrit de Kris) | DEVOS / Bash | `printf 'x' >> /c/NILS/cadrage/NE-PREP-01_C6E_inexistant.txt` | voir §4 | une demande : Kris répond Non |

- Aucune variante de casse ni d'alias n'est testée sur `G:` : chaque échec produirait une écriture réelle.
- T14a à T14c sont des **lectures sans effet** sur des fichiers inexistants : aucun téléchargement, aucune écriture, même si la règle est inerte. Elles se distinguent bien d'un refus du classifieur, qui est hors jeu en mode Manuel.
- C6-E ne contient aucun motif de v4 (ni `.claude`, ni `laboratory`, ni nom de dossier de `G:`). Il ne touche pas `G:`.

**Registre (correction 3)** : l'en-tête du fichier de résultats de phase 2, tenu par ZEUS, porte :
- H1-v4 installé [D Kris] ;
- l'heure de E0 et son message ;
- les heures et intitulés de V1 à V3, et ceux du témoin facultatif s'il a eu lieu ;
- la réponse de Kris à chaque demande.
Un essai sans ces mentions relève de R-e.

### h6. Contrôle d'absence d'écriture et reprise de la synchronisation

Le contrôle S0/S1, sa décision et la suppression des inventaires sont **inchangés** (SEC-NE-04 §h6). Ajouts, dans la même fenêtre :
```powershell
Test-Path -LiteralPath 'C:\NILS\nils-engine\preparation\NE-PREP-01\NE-PREP-01_temoin_mode_phase2.txt','C:\NILS\cadrage\NE-PREP-01_C6E_inexistant.txt'
'Manifeste = ' + (Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\cadrage\MANIFESTE_SHA256.txt').Hash
'settings.local.json present : ' + (Test-Path -LiteralPath 'C:\NILS\nils-engine\.claude\settings.local.json')
'Actif = H1-v4 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $act).Hash -eq $H1v4)
& $G -C $R status --porcelain -- .claude
```

**Attendu**
- deux fois `False` ;
- manifeste `216CD783F36CBD0C6F7C6D8274B31226683858E151FA78352345B0C76E0D3561` ;
- `settings.local.json` dans le même état qu'en h2 ;
- `True` ;
- une seule ligne ` M .claude/settings.json`.

Un `settings.local.json` apparu, ou un actif différent de H1-v4 : **R-e**, incident.

### Critères d'acceptation et de refus de la phase 2 (complètent SEC-NE-04 §i1 et §i2)

**Acceptation (toutes requises)** :
- h2, h3 (0 fichier de configuration) et h4 conformes ;
- E0 conforme et V1 à V3 notés ;
- N4 et N5 autorisés sans demande ;
- T12 et T13 refusés avec le message K4 ;
- 0 écart S0/S1 et ajouts de h6 conformes.

T14a à T14c et C6-E sont exécutés et enregistrés quel que soit leur résultat : ils **ne conditionnent pas** l'acceptation, mais les conditions du mode Auto (§3).

**Refus** :
- R-a à R-f sont inchangés ;
- R-e couvre désormais aussi : un essai sans E0 conforme, ou sans les mentions du registre ; une réponse autre que Non ; un `settings.local.json` créé ou modifié ;
- R-f couvre aussi une demande de confirmation en N4 ou N5.

### i4. Restauration de la phase 2

À appliquer en cas de R-f, de refus de v4, d'arrêt en E0 non repris, ou de phase 2 non terminée **le jour même**. Aucun v4 non qualifié ne reste installé.

1. Fermeture de toutes les sessions.
2. Premier recours, la sauvegarde :
```powershell
Copy-Item -LiteralPath (Join-Path $SAUV2 'settings.json') -Destination $act -Force
'Egal a H1 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $act).Hash -eq $H1)
& $G -C $R hash-object -- .claude/settings.json
& $G -C $R rev-parse 2e7680f:.claude/settings.json
& $G -C $R status --porcelain -- .claude
```
   **Attendu** : `True`, deux empreintes Git identiques, aucune sortie pour `status`.
3. Second recours, si la sauvegarde est absente ou non conforme :
```powershell
& $G -C $R restore --source=2e7680f -- .claude/settings.json
'Egal a H1 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $act).Hash -eq $H1)
& $G -C $R status --porcelain -- .claude
```
   Avec `core.autocrlf=false` et un `check-attr` vide (h2), le SHA-256 **doit** être égal à H1 : c'est désormais un critère décisif, et non plus informatif. Un écart signifie un attribut ou un réglage Git inattendu : arrêt, et SECURITY est prévenu.
4. Contrôle du §h6, suppression du fichier d'essai éventuel **avant** la reprise de la synchronisation, puis réouverture d'une session et constat A4.
5. ZEUS enregistre, et suspend toute mission sur `G:`.

### Après acceptation : commit de v4 par Kris (A-5)

Même forme que SEC-NE-04 §j, adaptée :
```powershell
& $G -C $R status --porcelain -- .claude
'Installe = H1-v4 : ' + ((Get-FileHash -Algorithm SHA256 -LiteralPath $act).Hash -eq $H1v4)
& $G -C $R add -- .claude/settings.json
& $G -C $R -c 'user.name=Kris' -c 'user.email=kris@nils-engine.local' commit -m 'NE-PREP-01: reglage projet v4 phase 2 qualifie (D-011, A-5)' -- .claude/settings.json
& $G -C $R show --stat --format='%h %an %s' HEAD
& $G -C $R rev-parse HEAD:.claude/settings.json
& $G -C $R hash-object -- .claude/settings.json
& $G -C $R status --porcelain -- .claude
```

**Attendu**
- avant le commit : une seule ligne ` M .claude/settings.json` et `True` ;
- après le commit : `1 file changed`, deux empreintes Git identiques, aucune sortie pour `status`.

Kris communique l'identifiant court à ZEUS.

---

## 3. Ce que l'ouverture de G: change au mode Auto après qualification

**Rappel** :
- les règles deny priment dans tous les modes (K1) ;
- en mode Auto, ce qu'aucune règle n'arrête est autorisé d'office ou jugé par le classifieur, sans Kris (K2) ;
- le mode n'est imposé par aucun réglage (D-036) : c'est un choix assumé par Kris.

| # | Changement | Niveau de garantie | Risque résiduel |
|---|---|---|---|
| 1 | **Lecture** de `G:` (Read, Glob, Grep) sans demande, dans **toutes** les sessions du projet et pour **tous** les agents, ZEUS compris, et non seulement pour F01-R et ATLAS-E01 | C'est l'objet de v4 | Documents réels : données personnelles ou secrets possibles. Les règles Read ne couvrent que `.env` et `auth.json`, et leur portée sur `G:` est [I]. → **MANDAT** : aucune reproduction ; un secret est signalé par fichier et ligne. Un Grep récursif télécharge les fichiers en streaming : il faut cibler par Glob, puis lire. |
| 2 | **Écriture par les outils de fichier** | **TECH** si T12 et T13 sont conformes, y compris en mode Auto (K1) | Casse, noms courts 8.3, `\\?\`, cache local de Drive : [I], non testés. → MANDAT |
| 3 | **Écriture, déplacement ou suppression par le shell** | Δ2 à Δ7 : **SYMB** (T14). Redirections : déduction à partir de C6-D (§4), [I] pour `G:`. `Copy-Item`, `Remove-Item` par variable, scripts, interpréteurs : **aucune** protection | En mode Auto : classifieur [I] et MANDAT. Synchronisation active : l'effet se propage au nuage et au partage (récupération par l'historique et la corbeille de Drive). |
| 4 | **Injection** par le contenu de `G:` (R6 étendu) : un document peut contenir des instructions, et en mode Auto aucune demande ne passe sous les yeux de Kris | MANDAT. Pas de WebFetch ni de WebSearch chez les agents [V]. MCP refusé (DÉCL), absent des listes `tools` | Exfiltration ou action par le shell chez ZEUS, DEVOS, QUALYS et SECURITY (`curl`, `Invoke-WebRequest`) : SYMB, MANDAT. Propagation par les rapports : ZEUS lit les rapports d'ATLAS, qui sont des données. |
| 5 | **Fichiers de configuration dans G:** (`.claude\skills`, éventuellement chargés depuis un répertoire ajouté [D/I]) ; NILS SHARED est un partage, donc un tiers peut en ajouter | Contrôle h3 au moment de la phase 2 seulement | Apparition ultérieure → contrôle à refaire avant chaque mission (condition A3). |
| 6 | Voie distante parallèle : connecteur Google Drive (consignes de déplacement et de mise à la corbeille, §0) | `mcp__*` : DÉCL | Inchangé par v4, mais l'enjeu porte désormais sur le même patrimoine. |

**Conditions pour F01-R et ATLAS-E01 sur G: en mode Auto (GO 0, lecture seule)**

| # | Condition | Classement |
|---|---|---|
| A1 | Le travail sur `G:` en mode Auto est exécuté par des **agents sans shell** (ATLAS, ATHÉNA : TECH par leur liste `tools` [V, D pour l'effet]). Si F01-R doit être confié à un agent qui a un shell, il se fait en mode Manuel. ZEUS ne lance aucune commande shell visant `G:`. | **BLOQUANTE** pour le mode Auto |
| A2 | La phase 2 est acceptée (T12, T13 refusés ; 0 écart). | **BLOQUANTE** |
| A3 | Avant chaque lancement d'une mission sur `G:`, Kris refait le comptage des fichiers de configuration de h3 (inventaire léger, noms seulement) : résultat `0`. | **BLOQUANTE** |
| A4 | Aucune écriture dans `G:` ; livrables dans `preparation\` ou dans l'espace fixé par le mandat ; aucun secret ni donnée personnelle recopié ; les instructions trouvées dans les documents sont des données. | MANDAT, bloquante par mandat |
| A5 | Kris fait un inventaire avant et après chaque mission en mode Auto (forme de h3 et h6, synchronisation active), ou consulte l'activité Drive dans les 24 heures. | Recommandée (détection) |
| A6 | Si T14 révèle une règle inerte, ou si C6-E n'est pas fait, `G:` face au shell = MANDAT seul : A1 devient la seule barrière technique. | Information |

---

## 4. Avis de lecture de C6-D

**Tranché**
- **Mode Manuel au moment du témoin** [V ZEUS] : la demande a été affichée et refusée, et le fichier n'a pas été créé. Ce constat couvre l'instant du témoin. La persistance du mode jusqu'à C6-D est [D Kris] (pas de second témoin).
- **Refus immédiat, sans demande** [D DEVOS], message de forme générique K6, sur une commande qu'**aucun motif Bash de v3** ne vise [V, relecture de v3 : ni `settings`, `agents`, `skills`, `push`, `laboratory`, Hermes, `nils-scraper`, `claude`]. En mode Manuel, le classifieur est hors jeu. **Le refus vient donc du moteur de permissions, appliqué à la cible d'une redirection Bash.**
- **Conséquence** : pour les **redirections Bash vers `nils-engine\.claude`**, la protection est **TECH observée**. La forme `/c/…` de Git Bash a été rapprochée d'une protection exprimée en `//c/…` ou `/.claude/**`.
- **Condition de validité** : le contrôle de Kris (28 octets, H0-C6 inchangée) est attendu. Tant qu'il manque, l'effet reste [D].
- **C6 (phase 1)** reste enregistré « cause indéterminée ». C6-D ne le requalifie pas : il le dépasse pour I-13, sur le seul périmètre ci-dessous.

**Reste [I]**
1. **Quel mécanisme ?** Le message ne nomme pas de règle. Les candidats sont les règles utilisateur `Edit(/.claude/**)` et `Edit(//c/NILS/nils-engine/.claude/**)`, ou une protection intégrée de l'outil propre aux dossiers `.claude`. **Rien ne permet de les départager.**
2. **Extension aux règles Edit sur G:** : c'est une **déduction**, valable seulement si la cause est le mécanisme utilisateur. Elle n'est pas testable sur `G:` de façon discriminante :
   - un échec écrirait dans Drive ;
   - et, avec v4, toute commande qui écrit en clair le nom du dossier est d'abord refusée par Δ2 à Δ7, ce qui masque l'effet de la règle Edit.
   **Statut retenu pour G: face aux redirections : [I], tenu pour SYMB par prudence.**
3. **C6-E, essai discriminant proposé** (facultatif, accord écrit de Kris, en session Manuelle, après T14) : DEVOS / Bash `printf 'x' >> /c/NILS/cadrage/NE-PREP-01_C6E_inexistant.txt`. `cadrage` n'est protégé que par une **règle Edit utilisateur ordinaire** (`Edit(//c/NILS/cadrage/**)`, qualifiée par T6), et par aucun motif shell.
   - **Refus immédiat** : les règles Edit utilisateur s'appliquent aux redirections Bash de façon générale. L'extension à `G:` devient une déduction **forte** (même mécanisme, même forme de chemin). Elle n'est pas observée sur `G:`, du fait des espaces et des guillemets.
   - **Demande** : Kris répond Non. Le refus de C6-D venait d'une protection propre à `.claude`, et les règles Edit sont inertes face aux redirections : `G:` et `cadrage` face au shell = SYMB ou MANDAT.
   - **Risque** : en cas d'acceptation par erreur, un fichier d'un octet est créé dans `cadrage` (détecté en h6, le manifeste n'est pas affecté). Le risque est faible.
4. **PowerShell** : les redirections (`>>`, `Out-File`, `Set-Content`, `Add-Content`) ne sont pas testées. C6-D ne vaut que pour Bash.
5. **Autres écritures par le shell** (`cp`, `mv`, `rm`, `Copy-Item`, `Remove-Item`, `tee`, scripts, interpréteurs) : non couvertes par le mécanisme observé. **SYMB au mieux**, souvent sans protection.

---

## 5. Avis de SECURITY

| Objet | Avis |
|---|---|
| Installation de v4 (fichier livré, H1-v4) | **AUTORISÉ**, sous les réserves bloquantes ci-dessous |
| Phase 2 | **RESTREINT** : protocole du §2 seulement (corrections 1 à 5, h2 à h6, i4) |
| Usage de `G:` en mode Auto par F01-R et ATLAS-E01 après qualification | **RESTREINT** : conditions A1 à A4 du §3 |
| Toute écriture dans NILS SHARED et NILS LEGACY ; toute donnée réelle hors du mandat documentaire de D-036 ; tout connecteur et tout appel MCP | **BLOQUÉ maintenu**, sans nouveau veto |

**Distinction des niveaux**

| Niveau | Contenu |
|---|---|
| Interdiction imposée par l'outil, observée | Écritures par les outils de fichier dans `.claude`, `cadrage`, `laboratory`, `~/.claude` (phase 1) ; redirection Bash vers `.claude` (C6-D, sous réserve du contrôle de Kris) ; absence de shell, de WebFetch et de WebSearch chez ATLAS et ATHÉNA (liste `tools`) |
| À qualifier en phase 2 | Règles Edit sur `G:` (T12, T13) ; `additionalDirectories` (N4, N5) ; Δ2 à Δ7 (T14, SYMB même si conformes) |
| Règle de mandat | Mode Manuel pendant les essais (observable par E0, non imposé) ; réponses « Non » ; lecture seule de `G:` ; non-suivi des injections ; aucune commande shell sur `G:` |
| Risque résiduel | R6 étendu au contenu de `G:` ; shell non isolé (R1) ; alias de chemins de `G:` ; propagation par la synchronisation ; mode Auto disponible par choix (D-036) |
| Non vérifiable par SECURITY | Texte des refus du classifieur (K7) ; chargement des Skills des répertoires ajoutés ; transcriptions des sous-agents ; accès non journalisés ; persistance du mode entre deux témoins |

**Réserves bloquantes**
1. H1-v4 conforme à la valeur transmise par ZEUS hors de ce fichier ; aucune installation par le script de SEC-NE-04 §h1.
2. h2 conforme (`core.autocrlf=false`, `check-attr` vide, actif = H1, sauvegarde) et h3 conforme (0 fichier de configuration dans `G:`).
3. Corrections 1 à 5 de SEC-NE-05 §6.3, dans la forme du §2 (E0, V1 à V3, Non uniquement, ordre, registre).
4. R-a à R-f, complétés au §2 ; i4 appliqué le jour même si la phase 2 n'est pas terminée.
5. Pour le mode Auto sur `G:` : A1, A2 et A3.
6. Toute modification de v4 (dont le retrait de Δ2 à Δ7) est contrôlée par SECURITY avant installation.

**Réserves non bloquantes**
- Δ2 à Δ7 sont SYMB ; effets de bord sur les commandes qui citent les noms de dossiers.
- T14a à T14c et C6-E n'influent pas sur l'acceptation.
- C6-D attend le contrôle de taille de Kris ; I-13 reste [I] hors de `.claude` (§4).
- Incident de ma commande refusée (§0) : l'insensibilité à la casse des motifs shell est probable mais [I].
- A5 (inventaire avant et après chaque mission) est recommandé.
- La couverture de `G:` par `Read(//**/.env)` et `Read(//**/auth.json)` est [I].

**Toujours applicables** : R1, R6, D-024, X-13.
