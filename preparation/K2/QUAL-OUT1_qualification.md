# QUAL-OUT1 : qualification indépendante d'OUT-1 (outillage des campagnes de recette)

- **Mission** : QUAL-OUT1. **Mandant** : ZEUS (GO 3). **Auteur** : QUALYS. **Date** : 30/11/2026. **Statut** : rapport non suivi, non commité.
- **Candidat** : branche `eng/out-1`, commit `96a86ba962e60cd00198b2382d4e5e5c3bfbe2ca` (depuis `main` `6477d31`), livré par DEVOS. Rejeu sur une extraction `git archive 96a86ba` hors dépôt (archive `ff20782a…c4f2`) ; fichiers clés de l'extraction identiques à la copie de travail (SHA-256).
- **Référentiel** : D-085 (règles budgétaires), D-086, SEC-NE-20 §6 (E1 à E8), QUAL-S2b (E7, L4, attendus E3/E7), fiche 05 v3 (exécutable pas à pas, fiche 04 réduite aux étapes 1 à 3, EC-11 levé avant 2a, K1 à K6).
- **Indépendance** : fonctionnelle seulement (même compte Windows que DEVOS) ; mes valeurs de référence sont calculées à la main et vérifiées par mes propres scripts, pas par la suite de DEVOS. Je n'ai pas lu le rapport parallèle de SECURITY (`SEC-NE-20b_sortie_OUT-1.md`, apparu pendant ma qualification).
- **Légende** : [V] vérifié par QUALYS ; [D] déclaré ; [I] inconnu.

## Verdict : REFUSÉ

Un seul défaut bloquant, dans la fiche 05 (élément du contrat d'OUT-1, D-086) : **l'étape 10 bis (constat K4, bloquant pour l'étape 12 et l'usage autonome) n'est pas exécutable telle qu'écrite**. Tout le code (D-085 a et b, E1 à E8, E7, L4) est conforme sur pièces et au rejeu ; la correction attendue est d'une ligne de fiche. La requalification portera sur la série complète (environ 5 minutes).

## 1. Intégrité [V]

- 686 fichiers suivis : SHA-256 avant et après qualification **identiques** ; HEAD `96a86ba`, branche `eng/out-1` inchangés ; aucun fichier suivi modifié.
- Node : `C:\NILS\outils-externes\node-v22.22.3\node.exe`, SHA-256 `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` (conforme).
- `engine/`, `contrats/`, `.claude/` : aucun changement entre `6477d31` et `96a86ba`. Candidat v0.4.1 sur la copie de travail : `715e4388…95ca` (conforme).
- Base de comparaison : `6477d31` = `ebeb9f9` (qualifié en QUAL-S2b) pour `outils/` et `preparation/K2/campagnes/` (diff vide).
- Fichiers apparus pendant la qualification : `preparation/K2/SEC-NE-20b_sortie_OUT-1.md` (non suivi, SECURITY, non ouvert). Deux dossiers `%TEMP%\nils-camp-test-*` antérieurs à mon rejeu (13:17 et 13:56), sans rapport avec lui.
- Aucun accès à `C:\NILS\restreint\`, G:, Hermes, réseau, n8n, Supabase ou LLM. Les chemins sous `restreint` n'apparaissent que comme chaînes refusées par un calcul de chaîne (aucun accès au fichier).

## 2. Tests hors ligne de DEVOS, rejoués [V]

- **218 OK, 0 échec, code 0**, en **38 s** (DEVOS déclare 5 à 6 min : écart de déclaration sans effet ; une seule attente de 9 s existe dans la suite).
- Commande : `git archive -o <scratch>\c96a86ba.tar 96a86ba` ; `tar -xf … -C <scratch>\ext` ; `C:\NILS\outils-externes\node-v22.22.3\node.exe <scratch>\ext\preparation\K2\campagnes\tests_hors_ligne_campagne.js`.
- **Attendus d'origine (130, sur 123 lignes de source)** : comparaison ligne à ligne `6477d31` → `96a86ba` : **121 lignes d'attendus identiques à l'octet** ; 2 remplacées (E3, E7), conservées en variante ; fixtures modifiées (`PARAMS_TEST.ouvert_jusqu_au`, bornes minimales pour ENV-PLAF, entrée de compétence de forme réelle). Aucun attendu supprimé. Les fixtures ne changent pas le sens des attendus existants (vérifié : le test « plafond côté registre » garde son attendu, refus au 5e tour, code 2).
  - E3 : variante (test 182) = condition d'origine à l'identique sur une entrée portant `parametres`. Conforme.
  - E7 : variante (test 202) **perd la clause `!anomalies.includes('tarif_competence_absent')`** de l'attendu d'origine. Le comportement n'est pas régressé (mon cas E7g : anomalies vides sur cette forme), mais la déclaration « attendu d'origine conservé » est inexacte sur une clause (défaut D3).
- **Chaque test prouve-t-il ce qu'il annonce** : oui pour les exigences du contrat, avec ces réserves de libellé ou de conception (non bloquantes) : D3 ; D4 (le test 525 annonce « aucun fichier sous C:\NILS\campagnes\_enveloppes » mais contrôle la racine temporaire de test) ; D5 (le test 359 lance `-SimulationSeule` sans `-ModeTest` ni `-FichierJeton` : en cas de régression de l'ordre de sortie, il lirait le fichier officiel du jeton ; le contrôle statique 357 couvre l'ordre aujourd'hui).
- Fidélité du faux webhook : « Répondre (refus) » renvoie `JSON.stringify($json.reponse)` (objet complet, avec `alerte_enveloppe` et `campagne_registre`) : le harnais qui renvoie `pp.reponse` est fidèle sur ce point [V sur le JSON].

## 3. Cas indépendants de QUALYS [V]

Scripts hors dépôt : `<scratch>\qout1\` (`ctrl_json.js`, `cas_noeuds.js`, `cas_ps.ps1`), `<scratch>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad`.

### 3.1 Empreintes et JSON (E7 de SEC-NE-20) : conforme

`node <scratch>\qout1\ctrl_json.js C:\NILS\nils-engine\preparation\K2\campagnes` et calcul séparé par coreutils (`tr -d '\r'`, dernier saut de ligne retiré, `sha256sum`) : pour les 5 nœuds de code, `noeuds/*.js` normalisé = `jsCode` du workflow = `codes_noeuds_campagne.json` = `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (8ac846ee…, d22ca31d…, 05bd3a2a…, 8ae2aa11… inchangé, 647cded1…). JSON : 14 nœuds, inactif, `availableInMCP: false`, `pinData` vide, aucun `headers` ni dans le JSON ni dans `noeuds/`. Le diff du JSON ne touche que les 4 `jsCode` attendus.

### 3.2 Nœuds (code déployé, valeurs réelles de « Paramètres ») : 58 conformes, 0 écart

`node <scratch>\qout1\cas_noeuds.js <extraction>\preparation\K2\campagnes`

| Exigence | Cas | Résultat |
|---|---|---|
| E1 | valeur livrée `null`, clé présente | conforme |
| E2, E3 | G01-G22 : null, vide, sans décalage, date seule, `z` minuscule, nombre, objet Date, RFC 2822, `+0100`, heure 25 → `canal_sans_echeance` ; passé, −1 s, −1 h écrit en +09:00 → `canal_expire` ; +1 h en Z, −05:00, +14:00, sans secondes, avec espaces → ok ; +7 j −1 min ok ; +7 j +2 s, +8 j, +30 j → `echeance_trop_lointaine` | conforme |
| E2 ordre | installation prime ; corps absent + échéance passée → `canal_expire` ; `campagnes_ouvertes: []` + passée → `canal_expire`, + valide → `campagne_non_ouverte` ; refus d'échéance : seuls « Webhook » et « Paramètres » lus ; aucune erreur levée | conforme |
| D-085 b | prévisionnel 0,36 = 3 × (40 000 × 2 + 4 000 × 10) / 1e6 ; ENV-DEVOS 9,60 → autorisé (fenêtre 0,4), 9,65 → `cout_previsionnel_depasse` sans entrée ni coût ; cumul toutes campagnes de l'enveloppe, autre enveloppe et événement non `tour` ignorés ; 10 → `plafond_enveloppe_atteint` ; ENV-QUALYS 14,60 / 14,70 ; tarif d'entrée vide → `tarif_illisible` (aucun NaN qui laisserait passer) ; suit le tarif (0,084) | conforme |
| D-085 a | 7,98 + 0,01 → pas d'alerte ; 7,99 + 0,01 = 8,00 → alerte 80 % (ENV-DEVOS, plafond 10), tour rendu ; autre enveloppe à 99 % sans effet ; tour en erreur 0,36 compté (80,6 %) ; alerte dans les refus (96,5 %, 100 %) ; ligne de registre inchangée (13 colonnes) | conforme |
| E7 | 0/0 avec `appels_llm` ou `modele` → inconnu (tarif connu ou non) ; 0/0 + `jetons` rendus → calculé 0,0025 ; `haiku_in` 2000 / `haiku_out` 0 → calculé 0,002 ; `appels_llm` 0 → rien ; champs absents → estimé 0,24 (position n° 3) ; forme `trace` → 0,0035 sans `tarif_competence_absent` ; embedding inchangé | conforme |

Information (sans défaut) : `2026-02-30T10:00:00Z` est accepté par V8 comme le 2 mars (report de jour) ; effet borné par la fenêtre de 7 jours. Égalité exacte cumul + prévisionnel = plafond (9,64 + 0,36) : autorisée.

### 3.3 Scripts PowerShell : 26 conformes, 0 écart

`powershell -NoProfile -ExecutionPolicy Bypass -File <scratch>\qout1\cas_ps.ps1 -Depot <extraction> -Travail <scratch>\qout1\trav`

- L4 : `Get-Centile @(0)` = 0, `@(0,0)` = 0, `@(10,20,30,40)` p50 = 20, `$null` = null.
- E8 racine épinglée hors `-ModeTest` : `C:\NILS\campagnes`, `C:\NILS\CAMPAGNES\`, `C:\NILS\campagnes\.`, `c:/nils/campagnes` acceptés ; `…\_enveloppes`, `…\CAMP-INT-01`, `C:\NILS\campagnes.old`, `C:\NILS`, `C:\Temp\campagnes` refusés.
- E5 (calcul de chaîne seulement) : en `-ModeTest`, majuscules, dossier `restreint` lui-même, `.\`, `..\` → refus « chemin officiel » ; voisin `C:\NILS\restreint2` non confondu ; défaut hors `-ModeTest` = chemin officiel.
- E4 : `Test-RefusEcheance` vrai pour les 3 codes, faux pour `campagne_non_ouverte` et `cout_previsionnel_depasse`.
- D-085 b / E8 (processus séparés, verrou d'ENV-KRIS tenu par QUALYS) : `dialoguer.ps1` et `campagne.ps1` d'une autre campagne de la même enveloppe refusés (verrou d'enveloppe, code non nul, aucune requête) ; verrou de campagne du refusé libéré ; jeton fictif absent de la console ; libération retire les deux fichiers ; une autre enveloppe tenue n'empêche pas ENV-KRIS. (Cas `dialoguer.ps1` contre verrou d'enveloppe : absent de la suite de DEVOS, ajouté ici.)

### 3.4 Lecture du code [V]

- Garde : contrôle d'échéance juste après l'installation (ligne 12-18), avant tout jugement du corps ; aucune exception.
- Préparer : prévisionnel calculé après le refus `tarif_illisible` ; `tarif.entree` et `tarif.sortie` > 0 garantis par la lecture de la table.
- Scripts : `Resolve-FichierJeton` puis `Resolve-RacineSorties` avant `Lire-Jeton` ; `-GoRef` contrôlé avant toute lecture ; marqueur `ALERTE_ENVELOPPE_80_POURCENT … A REMONTER A ZEUS` écrit après la libération des verrous ; ASCII seulement.

## 4. Fiche 05 v3

- Conforme : prérequis (OUT-1 qualifié, SECURITY, séance 1 réduite aux étapes 1 à 3, EC-11 levé avant 2a) ; 9.2 `ouvert_jusqu_au` ≤ 7 jours et K3 ; K1 en 9.1 ; K2 en 9.3 et 9.5 ; K5 en 6.4 ; K6 et rotation ≤ 30 jours en 12.4 ; étapes 11 et 12 sur la fenêtre ; arrêts, exception D-086 et alerte à 80 % décrits ; commandes sans `-FichierJeton` ni `-RacineSorties`. Note de l'appelant cohérente avec le code.
- **D1 (BLOQUANT)** : étape 10 bis, commande de base `-GoRef GO_CAMP_K4`. `campagne.ps1` ligne 56 exige `^GO_CAMP_[A-Za-z0-9_-]{3,40}$` (la garde aussi) : `K4` n'a que 2 caractères. Les trois tests K4 s'arrêtent sur un refus local (`REFUS : -GoRef de la forme GO_CAMP_<reference>`, code 1), sans requête : `acces_refuse`, `campagne_non_ouverte` et `canal_expire` ne peuvent pas être constatés ; Kris s'arrête (règle de la fiche 04 §0) et l'étape 11 et suivantes restent bloquées (prérequis K4).
  - Reproduction (aucun jeton lu, aucun réseau) : `powershell -NoProfile -File <extraction>\outils\campagne.ps1 -Campagne <extraction>\preparation\K2\campagnes\CAMP-INT-01.json -Webhook https://exemple.invalid/webhook/x -GoRef GO_CAMP_K4 -MaxTours 1 -SimulationSeule` → code 1, refus `-GoRef` ; même commande avec `GO_CAMP_K4A` → code 0.
  - Correction attendue : une référence d'au moins 3 caractères après `GO_CAMP_` (par exemple `GO_CAMP_K4A`) à l'étape 10 bis.
- **D2 (non bloquant)** : étape 10 bis (a), le fichier de jeton fictif doit tenir sur une seule ligne **sans espace** (`Lire-Jeton` refuse sinon, refus local et non `acces_refuse`) ; la fiche ne le dit pas et ne donne pas de commande, contrairement aux autres étapes. À préciser pour l'exécution pas à pas.

## 5. Positions de ZEUS sur les écarts de DEVOS

- n° 1 (message sans accents) : constaté ; cohérent avec l'exigence ASCII. Pas de contestation.
- n° 2 (prévisionnel à 3 étapes, 0,36) : **soutenu** ; égal au coût estimé maximal d'un tour en erreur (cas M07). Limite à connaître : il ne borne pas un tour **mesuré** dont les jetons réels dépassent les bornes K2-8 (40 000 en entrée, hypothèse à revoir sur les premières mesures), ni d'éventuels coûts de compétences modèle (aucune en recette, D-083). Le plafond dur reste tenu au tour suivant.
- n° 3 (absent → estimé ; 0/0 avec appel déclaré → inconnu) : **vérifié** (E7a, E7b, E7f, E7h).
- n° 4 (verrou local) : **vérifié** sur ce poste (V1, V2, V6 et tests 519-536) ; contournement par un autre poste ou un appel direct non testable hors ligne [I].
- n° 5 (racine épinglée ; lien symbolique ou nom court 8.3 non couverts) : vérifié pour les formes de chaîne (§3.3) ; les formes de contournement n'ont **pas** été essayées, car elles conduiraient à lire le fichier officiel [non exécuté, volontairement].
- n° 6 (`dialoguer.ps1` code 2 pour l'échéance seulement) : constaté ; la fiche (étape 11) fait remonter `cout_previsionnel_depasse` à ZEUS. Pas de contestation.

## 6. Défauts

| N° | Gravité | Objet | Destinataire |
|---|---|---|---|
| D1 | **Bloquant** | Fiche 05, étape 10 bis : `GO_CAMP_K4` refusé par le script, constat K4 impossible | DEVOS (correction), ZEUS |
| D2 | Non bloquant | Fiche 05, 10 bis (a) : « sans espace » et commande de création du jeton fictif absents | DEVOS |
| D3 | Non bloquant | Test 202 : clause `tarif_competence_absent` de l'attendu E7 d'origine non reprise (comportement intact, cas E7g) ; §4 du rapport de DEVOS inexact sur ce point | ZEUS, ATHÉNA |
| D4 | Non bloquant | Test 525 : libellé « C:\NILS\campagnes\_enveloppes », contrôle sur la racine de test | ZEUS, ATHÉNA |
| D5 | Non bloquant | Test 359 : simulation sans `-ModeTest` ni `-FichierJeton` ; une régression lirait le fichier officiel | SECURITY, ZEUS |
| D6 | Information | Durée déclarée 5 à 6 min, mesurée 38 s | — |

## 7. Non exécuté ou inconnu

- Import n8n, Header Auth, webhook réel, traitement concurrent des exécutions, comportement de n8n sur la modification d'un workflow actif [I] (relève des constats K1 à K4 de Kris).
- Contournements du refus du chemin officiel (lien symbolique, 8.3, partage administratif) : non essayés, par construction (ils liraient le fichier du jeton).
- Mutation du code (vérifier que chaque test échoue si l'exigence est retirée) : non faite ; remplacée par des cas indépendants aux limites (§3).

## 8. Requalification

Après correction de D1 (et de préférence D2), sur le nouveau commit : intégrité avant/après, rejeu complet de la suite de DEVOS, `ctrl_json.js`, `cas_noeuds.js`, `cas_ps.ps1`, reproduction de D1 avec la nouvelle référence, relecture du diff de la fiche. Si seule la fiche change, les empreintes des nœuds doivent rester identiques à celles du §3.1.
