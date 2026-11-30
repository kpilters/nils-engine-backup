# QUAL-OUT1-R1 : requalification d'OUT-1 après le cycle de correction n° 1

- **Mission** : QUAL-OUT1-R1. **Mandant** : ZEUS (GO 3). **Auteur** : QUALYS. **Date** : 30/11/2026. **Statut** : rapport non suivi, non commité.
- **Candidat** : branche `eng/out-1`, commit `ad2df19706384c6e8629038807f2385638db1a3b` (base `96a86ba`), § 7 « Cycle 1 » de `RAPPORT_OUT-1.md`. Rejeu sur une extraction `git archive ad2df19` hors dépôt (archive SHA-256 `4efcce6e…c3da`) ; `campagne.ps1`, `campagne_commun.ps1`, `dialoguer.ps1`, fiche 05, suite de tests et JSON de l'appelant identiques à la copie de travail (SHA-256).
- **Référentiel** : QUAL-OUT1 (D1 à D5), SEC-NE-20b § 6 et § 7 (R1, R2, R4), contrat d'OUT-1 tel que qualifié en QUAL-OUT1 (D-085, D-086, SEC-NE-20 E1 à E8, QUAL-S2b).
- **Indépendance** : fonctionnelle seulement (même compte Windows que DEVOS). Valeurs de référence établies par mes propres scripts, pas par la suite de DEVOS.
- **Légende** : [V] vérifié par QUALYS ; [D] déclaré ; [I] inconnu.

## Verdict : ACCEPTÉ

D1 (bloquant) est levé ; D2 à D5 sont levés ; R1 est conforme et prouvé (tests de DEVOS et banc dynamique indépendant de QUALYS) ; R2 est conforme à SEC-NE-20b § 6 ; R4 est traité par D5. Aucune régression : 233/233 au rejeu, 58 + 26 cas indépendants d'origine et 34 cas R1 nouveaux conformes. Une observation non bloquante (O1) et un incident de méthode de QUALYS (§ 6) sont consignés.

## 1. Intégrité [V]

- 686 fichiers suivis : SHA-256 avant et après requalification **identiques** ; HEAD `ad2df19`, branche `eng/out-1` inchangés.
- Node : `C:\NILS\outils-externes\node-v22.22.3\node.exe`, SHA-256 `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` (conforme).
- Diff `96a86ba..ad2df19` : 6 fichiers (`outils/campagne.ps1`, `outils/campagne_commun.ps1`, `outils/dialoguer.ps1`, `INTERVENTION_KRIS_05.md`, `RAPPORT_OUT-1.md`, `tests_hors_ligne_campagne.js`). Diff **vide** sur `engine/`, `contrats/`, `.claude/`, `campagnes/noeuds/`, `workflow_appelant_campagne.json`, `codes_noeuds_campagne.json`, `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`. Candidat v0.4.1 : `715e4388…95ca` (conforme).
- Empreintes des 5 nœuds (recalculées par `ctrl_json.js`, aucune reprise de DEVOS) : identiques à QUAL-OUT1 § 3.1 (8ac846ee…, d22ca31d…, 05bd3a2a…, 8ae2aa11…, 647cded1…) ; 14 nœuds, inactif, `availableInMCP: false`, `pinData` vide, aucun `headers`.
- Fichier apparu pendant la requalification : `preparation/K2/SEC-NE-20c_cycle1_OUT-1.md` (non suivi, SECURITY, **non ouvert**). Aucun nouveau dossier `%TEMP%\nils-camp-test-*` laissé par le rejeu (les deux présents sont antérieurs).

## 2. Suite de DEVOS, rejouée [V]

- **233 OK, 0 échec, code 0**, en **39 s**. Commande : `git archive -o <scratch>\qout1r1\ad2df19.tar ad2df19` ; `tar -xf … -C <scratch>\qout1r1\ext` ; `C:\NILS\outils-externes\node-v22.22.3\node.exe <scratch>\qout1r1\ext\preparation\K2\campagnes\tests_hors_ligne_campagne.js` (journal : `<scratch>\qout1r1\rejeu.log`).
- **Attendus** : 4 appels `attendu(` retirés du diff, tous réintroduits à l'identique ou renforcés : test 202 (clause `tarif_competence_absent` rétablie, D3) ; test 359 (même clauses + « jamais obligatoire », D5) ; « refus : aucune requête… » (texte identique, recollé sur la ligne 359) ; test 525 (libellé seul, D4). 13 appels nouveaux, dont 2 dans une boucle sur deux scripts : 15 tests R1, compte vérifié dans le journal (15 lignes « R1 : »). Aucun attendu supprimé ni affaibli.
- **Aucun test ne lit ni ne crée de fichier sous `C:\NILS\restreint\`** (lecture du code des tests, 12 occurrences du mot) : chemins sous `restreint` passés seulement à `Resolve-FichierJeton` (calcul de chaîne `GetFullPath`, sans `~`) ou cités dans des expressions régulières ; fichiers d'hôte tous temporaires (test qui le vérifie) ; les deux lancements de script hors `-ModeTest` s'arrêtent avant `Assert-HoteRecette` (URL `http` de boucle locale refusée par `Test-UrlWebhook` ; `-FichierJeton` temporaire refusé par `Resolve-FichierJeton`). Preuve statique : la surveillance des accès disque n'a pas été faite, car consulter `C:\NILS\restreint` est hors mandat.

## 3. Défauts de QUAL-OUT1

| N° | Constat | État |
|---|---|---|
| D1 | Étape 10 bis : `GO_CAMP_K4A`. Reproduction sur l'extraction, en `-SimulationSeule` (aucun jeton lu) : `GO_CAMP_K4` → code 1, refus `-GoRef` ; `GO_CAMP_K4A` → code 0. Autres références de la fiche : `GO_CAMP_INT01_SIM`, `GO_CAMP_DLG01`, `GO_CAMP_INT01_A` (forme valide). | **Levé** [V] |
| D2 | 10 bis (a) : « une seule ligne, sans espace », au moins 16 caractères ; commande de création sans affichage et commande de suppression. La valeur produite `'FAUX-' + [Guid]::NewGuid().ToString('N')` fait 37 caractères sans espace [V] ; fichier sous `C:\NILS\restreint\K2\`, seul dossier admis par R1. | **Levé** [V] |
| D3 | Test 202 : clause rétablie ; test au vert. | **Levé** [V] |
| D4 | Test 525 : libellé conforme au contrôle. | **Levé** [V] |
| D5 / R4 | Test 359 lancé en `-ModeTest` sans `-FichierJeton` : une régression de l'ordre de sortie produirait un refus (URL `https` refusée en `-ModeTest`, ou « `-FichierJeton` obligatoire »), donc un échec du test, sans jamais résoudre le chemin officiel. Le contrôle statique de l'ordre hors `-ModeTest` (test 357) est conservé. | **Levé** [V] |

## 4. R1 (SEC-NE-20b) : destination du jeton [V]

### 4.1 Code (lecture)

- `campagne.ps1` l. 86-90 et `dialoguer.ps1` l. 46-50 : `Test-UrlWebhook`, `Resolve-FichierJeton`, `Assert-HoteRecette -Url $Webhook -FichierHote $script:FichierHoteOfficiel -ModeTest:$ModeTest`, `Resolve-RacineSorties`, `Lire-Jeton`. Une seule occurrence de chaque appel (aucune dans les commentaires d'en-tête : le contrôle statique de DEVOS par `indexOf` porte donc bien sur le code).
- `Assert-HoteRecette` : `-Url` et `-FichierHote` obligatoires ; comparaison d'égalité insensible à la casse (`-ine`, pas de joker) avec `[Uri]::Host` ; messages de refus fixes, sans hôte ni contenu du fichier. `Envoyer-Tour` utilise la même `$Webhook` avec `-MaximumRedirection 0` : une redirection ne peut pas porter l'en-tête vers un autre hôte.

### 4.2 Suite de DEVOS

Couvre au niveau des fonctions (chaînes pures et fichiers d'hôte temporaires) : chemins du jeton admis et refusés, hôte égal, absent, vide, deux lignes, URL, autre hôte, `-ModeTest` sans lecture, aucun hôte dans les messages ; au niveau des scripts : refus code 1 d'un `-FichierJeton` hors `K2`, ordre statique des appels.

### 4.3 Cas indépendants de QUALYS : 34 conformes, 0 écart

`powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File <scratch>\qout1r1\cas_r1.ps1 -Depot <scratch>\qout1r1\ext -Travail <scratch>\qout1r1\trav` (journal `cas_r1.log`).

- **Fonction (H01-H14)** : port dans l'URL accepté ; casse indifférente ; fichier UTF-8 avec BOM et UTF-16 LE (sortie d'`Out-File` en 5.1) acceptés ; `hote:443`, tabulation → refus « une seule ligne » ; point final, `*`, suffixe seul (`exemple.invalid`), hôte de l'URL préfixe d'un autre domaine → refus « ne correspond pas » ; dossier à la place du fichier → refus « absent » ; aucun message de refus ne contient l'hôte ; `-ModeTest` sans lecture ; paramètres obligatoires.
- **`Resolve-FichierJeton` hors `-ModeTest`** : admis `C:\NILS\restreint\K2\x.txt`, `C:/NILS/restreint/K2/../K2/x.txt`, majuscules ; refusés UNC `\\localhost\C$\…\K2\x.txt`, `K2x`, `K2\..\x.txt`, chemin relatif, `C:\NILS\restreint`, autre disque.
- **Preuve dynamique de l'ordre (D1-D5, pour `campagne.ps1` et `dialoguer.ps1`)**, sur une **copie de banc** des scripts dans mon espace : les 4 constantes officielles (racine des sorties, jeton par défaut, dossier `K2`, fichier d'hôte) remplacées par des chemins temporaires, le reste du code identique (contrôle B0, arrêt du script sinon). Le candidat n'est pas modifié. Résultats :
  - fichier d'hôte absent + jeton absent → code 1, refus d'hôte, jamais « introuvable » : l'hôte est contrôlé **avant** `Lire-Jeton` ;
  - hôte différent + jeton absent → code 1, « ne correspond pas », hôte enregistré non affiché ;
  - hôte différent + jeton canari présent → refus, canari jamais affiché, aucune sortie créée ;
  - témoin positif : hôte égal + jeton absent → la chaîne continue jusqu'à `Lire-Jeton` (« introuvable »), aucune requête ;
  - `-FichierJeton` hors `K2` avec hôte valide → code 1 avant le contrôle d'hôte.

### 4.4 Observation O1 (non bloquante, ZEUS et ATHÉNA)

La suite de DEVOS ne prouve pas **dynamiquement**, au niveau des scripts, le refus d'hôte (fichier absent ou hôte différent) : le chemin du fichier d'hôte est une constante officielle, et la tester par le script lirait `C:\NILS\restreint`. L'ordre est couvert statiquement, les refus le sont au niveau de la fonction ; mon banc (§ 4.3) montre que le comportement est conforme. Proposition pour un cycle ultérieur (pas une condition) : intégrer à la suite un banc du même type (copie des scripts avec constantes remplacées). Sans effet sur le verdict.

## 5. Fiche 05 : exécutabilité par Kris [V, lecture et reproduction locale]

- **6.4 (R2)** : liste identique à SEC-NE-20b § 6 (`Read`/`Edit` `//c/NILS/restreint/**` ; `Bash`/`PowerShell` `*NILS/restreint*` et `*NILS\\restreint*` ; `*RESTRE~1*` ; variantes en minuscules) ; mot nu `*restreint*` déconseillé ; décision de Kris, aucun agent ne touche `.claude/settings.json`. Conforme.
- **6.5 (R1)** : commande `[IO.File]::WriteAllText('C:\NILS\restreint\K2\hote_recette.txt', '<hote-de-l-instance-n8n>')`, hôte seul sans schéma, chemin ni port. Exécutable ; écrit en UTF-8 sans BOM (accepté). Si Kris collait le texte d'exemple tel quel, le fichier serait accepté comme nom mais l'hôte ne correspondrait pas : refus, sans danger.
- **10 bis** : `GO_CAMP_K4A` valide ; prérequis du fichier d'hôte (6.5) rappelé ; (a) jeton fictif sous `K2` (admis par R1), 37 caractères sans espace, puis suppression ; (b) et (c) inchangés, avec le jeton par défaut. Les commandes des étapes 9 (simulation), 11 (`dialoguer.ps1`) et 12 n'utilisent ni `-FichierJeton` ni `-RacineSorties` : compatibles avec R1, à condition que l'hôte du webhook soit celui de 6.5.
- Hors contrôle hors ligne [I] : import n8n, webhook réel, constats K1 à K4 de Kris.

## 6. Incident de méthode de QUALYS (à consigner)

Lors du premier passage de `cas_r1.ps1` (copie conservée : `<scratch>\qout1r1\cas_r1_run1.ps1`), un cas appelait `Resolve-FichierJeton -Fichier 'C:\NILS\RESTRE~1\K2\x.txt'`. `GetFullPath` de .NET Framework développe les composants 8.3 existants : ce calcul « de chaîne » a interrogé les **métadonnées de noms** de `C:\NILS` (résolution du nom court du dossier `restreint`). Aucun fichier n'a été ouvert, lu ni créé sous `C:\NILS\restreint` ; aucun contenu n'a été affiché ; le seul résultat est que le nom court se développe vers le dossier attendu (le chemin a été admis, ce qui est correct : c'est le dossier légitime). J'ai retiré ce cas et rejoué sans lui. Aucun refus d'outil.

Conséquences utiles :
- un chemin contenant `~` n'est **pas** un calcul pur : les tests de DEVOS n'en contiennent aucun (vérifié) ; à garder ainsi ;
- en `-ModeTest`, le développement 8.3 par `GetFullPath` ferait **refuser** la forme courte du dossier `restreint` lorsqu'il existe, ce qui réduit le contournement 8.3 signalé par SECURITY. Je ne l'ai pas vérifié (cela consulterait de nouveau le dossier) : [I], à apprécier par SECURITY.

## 7. Non-régression : cas indépendants de QUAL-OUT1, rejoués sur `ad2df19` [V]

| Script | Commande | Résultat |
|---|---|---|
| `ctrl_json.js` | `node <scratch>\qout1\ctrl_json.js <scratch>\qout1r1\ext\preparation\K2\campagnes` | 5 nœuds CONFORMES, empreintes inchangées, JSON conforme |
| `cas_noeuds.js` | `node <scratch>\qout1\cas_noeuds.js <même dossier>` | **58 conformes, 0 écart** |
| `cas_ps.ps1` | `powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File <scratch>\qout1\cas_ps.ps1 -Depot <scratch>\qout1r1\ext -Travail <scratch>\qout1r1\trav_ps` | **26 conformes, 0 écart** (L4, E8, E5 en `-ModeTest`, E4, verrous V1 à V6) |

`<scratch>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad` (forme longue `C:\Users\KT Server\…` pour `cas_r1.ps1`, dont la racine épinglée est comparée après `GetFullPath`).

## 8. Décompte

| Série | OK | Écart |
|---|---|---|
| Suite de DEVOS (rejouée) | 233 | 0 |
| Nœuds (QUALYS) | 58 | 0 |
| PowerShell (QUALYS) | 26 | 0 |
| R1 (QUALYS, nouveau) | 34 | 0 |
| Contrôles JSON et empreintes | 5 nœuds conformes | 0 |
| Reproduction D1 | 2 | 0 |

## 9. Non exécuté ou inconnu

- Import n8n, Header Auth, webhook réel, fichier d'hôte réel, constats K1 à K4 [I] (Kris).
- Surveillance des accès disque pendant les tests (preuve d'absence d'accès à `restreint` par observation) : non faite, hors mandat ; preuve statique seulement (§ 2).
- Contournements de `-ModeTest` (8.3, liens, partages) : non essayés au-delà de l'incident du § 6.
- Hôte internationalisé (IDN) : non testé (hors usage prévu).
- Mutation du code de la suite : non faite ; remplacée par le banc dynamique du § 4.3.

## 10. Positions

- Le candidat `ad2df19` peut passer à la fusion (décision de ZEUS), sous les conditions de SECURITY qui ne relèvent pas de QUALYS (C2 : constats K1 et K4 de Kris sans écart avant l'étape 12).
- O1 : à arbitrer par ZEUS et ATHÉNA (amélioration de la suite, non requise).
- § 6 : à transmettre à SECURITY (nature de l'accès, effet possible sur le contournement 8.3).
