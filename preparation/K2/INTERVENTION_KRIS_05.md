# Intervention n° 5 de Kris : séance 2 en deux parties (2a, 2b)

- **Mission** : S2-CAMPAGNES. **Auteur** : DEVOS. **Date** : 30/11/2026. **Version** : 1. **Statut** : brouillon pour relecture d'ATHÉNA et de ZEUS ; **non qualifié, non exécuté**. Remplace la séance 2 de `INTERVENTION_KRIS_04.md` (étapes 6 et suivantes) pour l'import de v0.4.1 et les campagnes.
- **Sources** : `PAQUET_K2.md` (K2-3, K2-5, K2-6), `campagnes/NOTE_APPELANT_CAMPAGNE.md`, `engine/conducteur/V04_1/` (branche `eng/q-v041-r2` : candidat v0.4.1 `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca`).
- **Exécutant** : Kris seul pour n8n, Supabase et le fournisseur du modèle. Les agents ne s'y connectent pas. Les campagnes se lancent ensuite avec `outils\campagne.ps1`.
- **Règles de la fiche 04 (§0) valables ici** : en cas d'écart, ne rien corriger, arrêter et transmettre à ZEUS le numéro d'étape, l'attendu et l'obtenu, sans secret ; ne jamais noter ni transmettre mot de passe, clé, jeton ni contenu de conversation ; libellés n8n variables (la fiche décrit le geste).
- **Dossiers** : `C:\NILS\restreint\K2\` (jeton, exports), `C:\NILS\campagnes\` (sorties des campagnes). Jamais dans le dépôt, jamais sur G:.

---

## PARTIE 2a : installation, import de v0.4.1, dialogue de Kris, CAMP-INT-01 (sans identité)

**Prérequis** : v0.4.1 qualifiée et fusionnée (accord de ZEUS) ; K2-3 et K2-5 accordés ; séance 1 terminée (étapes 1 à 3 sans écart).

### Étape 6 : jeton de campagne (K2-5)
1. Créer le fichier du jeton, sans l'afficher (PowerShell) :
   `$b = New-Object byte[] 32; (New-Object Security.Cryptography.RNGCryptoServiceProvider).GetBytes($b); [IO.File]::WriteAllText('C:\NILS\restreint\K2\jeton_campagne.txt', ([BitConverter]::ToString($b) -replace '-','').ToLower())`
2. Dans n8n : nouveau credential **Header Auth** nommé exactement `NILS Campagne - jeton` ; nom d'en-tête `X-NILS-Campagne` ; valeur = contenu du fichier (copier avec `Get-Content C:\NILS\restreint\K2\jeton_campagne.txt | Set-Clipboard`, coller, puis vider le presse-papiers). Ne pas afficher le jeton à l'écran.
- **Attendu** : credential créé ; fichier présent hors dépôt. **Révocation** : changer la valeur du credential et du fichier.

### Étape 7 : table de registre des campagnes
Créer une table de données vide, **propre aux campagnes**, colonnes : `evenement`, `campagne`, `go_ref`, `session_id`, `tour_id` (nombre), `cout_usd` (nombre), `cout_competences_estime_usd` (nombre), `statut`, `horodatage`. Noter son identifiant. Ne pas réutiliser les tables de P2-a ni de la démonstration.

### Étape 8 : import du candidat v0.4.1
1. Vérifier l'empreinte du fichier de la branche livrée avant import :
   `(Get-FileHash -Algorithm SHA256 "<extraction de eng/q-v041-r2>\engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json").Hash.ToLower()` = `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca`. Autre valeur : arrêt.
2. Importer dans un **nouveau workflow inactif** ; noter son identifiant (`conducteur_id`). Ne pas toucher au gel `crSYXfMwpLb9zhEN`. Les 4 credentials « Recette » (RN-17.1) ; aucun agent sur le MCP de l'instance (RB-17.7).
3. **`callerIds`** : ajouter l'identifiant de l'appelant de campagne (étape 9) à `callerIds` du candidat et d'**Appels** pour la durée des campagnes ; les retirer ensuite.

### Étape 9 : import de l'appelant de campagne
1. Importer `preparation\K2\campagnes\workflow_appelant_campagne.json` dans un **nouveau workflow inactif** ; noter son identifiant. Dans « Lire tarifs », choisir le credential « NILS EOS Recette - n8n » ; dans « Webhook campagne », choisir `NILS Campagne - jeton`.
2. Dans le nœud **« Paramètres (à renseigner par Kris) »** seulement : `conducteur_id` (étape 8), `table_registre_id` (étape 7), `tarif_embedding_usd_par_million` (**tarif d'embedding publié par le fournisseur, en USD par million de jetons : à lire chez le fournisseur ; si inconnu, laisser `null` : la garde du conducteur refusera alors tout appel d'embedding indirect**). `campagnes_ouvertes` reste `[]` pour l'instant.
3. Remplacer le chemin du webhook par un chemin long et non devinable (le noter ; il fait partie de l'URL du webhook). Ne rien exécuter, ne pas activer.
4. Vérifier hors ligne que le code des 5 nœuds de code correspond à `campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (seul « Paramètres » doit différer).
- **Écart** : un nœud absent à l'import, un credential refusé, une expression de table non résolue : arrêt, transmettre (repli : choisir la table à la main dans les trois nœuds de table).

### Étape 10 : contrôle sans réseau (sur le poste de Kris)
`powershell -File C:\NILS\nils-engine\outils\campagne.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-INT-01.json -Webhook https://<hote>/webhook/<chemin> -GoRef GO_CAMP_INT01_SIM -SimulationSeule`
- **Attendu** : 6 passes, 10 scénarios, 210 tours, estimation 2,31 à 5,67 USD, enveloppe 10 USD ; aucun fichier créé.

### Étape 11 : dialogue de Kris (CAMP-DIALOGUE-KRIS, enveloppe proposée 5 USD)
1. Dans « Paramètres », mettre `campagnes_ouvertes: ['CAMP-DIALOGUE-KRIS']` ; activer le workflow de l'appelant et celui du candidat si l'instance l'exige.
2. `powershell -File C:\NILS\nils-engine\outils\dialoguer.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-DIALOGUE-KRIS.json -Webhook https://<hote>/webhook/<chemin> -FichierJeton C:\NILS\restreint\K2\jeton_campagne.txt -GoRef GO_CAMP_DLG01`
3. Dialoguer librement (profil `demo_selection` par défaut ; `/profil eteint` pour comparer) ; `/cout` pour le coût ; `/fin` pour quitter. Sans identité : pas de carnet, pas de données de jeu.
4. Fin : remettre `campagnes_ouvertes: []`, désactiver l'appelant.
- **Attendu** : un transcript sous `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\...` ; coût affiché ; ligne de registre par tour. **Si une réponse indique une erreur `garde_indirect_non_tarife`** : la compétence a appelé un modèle (point 6 de la note) ; le noter, sans contenu.

### Étape 12 : CAMP-INT-01 (niveau 2, enveloppe 10 USD, GO distinct)
1. Au GO de ZEUS et de Kris : `campagnes_ouvertes: ['CAMP-INT-01']`, activer.
2. Lancer (ZEUS peut déléguer le lancement à DEVOS ou QUALYS dans l'enveloppe, K2-5) :
   `powershell -File C:\NILS\nils-engine\outils\campagne.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-INT-01.json -Webhook https://<hote>/webhook/<chemin> -FichierJeton C:\NILS\restreint\K2\jeton_campagne.txt -GoRef GO_CAMP_INT01_A`
3. Fin : `campagnes_ouvertes: []`, désactiver, retirer l'identifiant de l'appelant de `callerIds`, rapprocher `synthese.json` du tableau de bord du fournisseur (coût réel).
- **Attendu** : `rapport.md` avec tours joués, coût, erreurs, anomalies. Un dépassement prévisible de plus de 20 % revient à ZEUS avant d'être engagé.

### Récapitulatif de 2a (à envoyer à ZEUS, sans contenu de conversation)
Étapes 6 à 12 : fait / écart ; identifiants (appelant, candidat, table, noms seulement), empreinte de l'étape 8, coût réel contre estimé, nombre de tours, erreurs par code, `arret` du rapport.

---

## PARTIE 2b : profils de test et CAMP-EVAL-01 (après EC-11 et K2-6)

**Conditions** : EC-11 levé (étape 3, aucune base de production lue par `data` ni `debrief`) ; K2-6 accordé ; profils `SYNTH-G01` à `G08` définis (`PROFILS_TEST_RECETTE_v1.md`) et leurs données préparées par DEVOS.

### Étape 13 : profils de test
Appliquer en recette les profils synthétiques (fiche, index, carnet, cartes, préférences) selon la fiche K2-6 de DEVOS, **en recette seulement**, jamais sur le compte réservé `a5a5a5a5-…` ni sur les données SYNTH-E1 existantes ; retrait après les campagnes (§4.3 des profils).

### Étape 14 : identité dans l'appelant (**[À PRÉCISER], dépendance**)
Le webhook livré **refuse tout champ d'identité** (`champ_non_admis`) : la sélection d'un profil `SYNTH-G0N` et la fourniture de `memoire_e1` exigent une évolution de l'appelant (mission ultérieure de DEVOS, après EC-11 et la fiche K2-6) ; cette fiche ne la précise pas.

### Étape 15 : CAMP-EVAL-01 (niveau 3, enveloppe 60 USD)
Après étape 14, avec `-InclurePrerequis` : 50 cas CONT et 40 scénarios de golfeurs, 3 passes (estimation 17 à 42 USD ; le script refuse si l'estimation haute dépasse 72 USD). Sans identité, seuls les 17 cas CONT sans prérequis K2-6 se jouent (sans `-InclurePrerequis`). Mêmes ouverture et fermeture que l'étape 12 ; textes des conversations conservés en recette selon K2-6 et lisibles par QUALYS après comptage F, V, G+.

### Récapitulatif de 2b
Même forme que 2a ; plus la liste des profils appliqués et retirés (noms seulement).

---

## Dépendances
6 → 9 ; 7 → 9 ; 8 → 11, 12 ; 9 → 10, 11, 12 ; 12 indépendante de 11 ; 13, 14 → 15.
