# QUAL-APP3 : qualification d'APP-3 (profil `redaction`, CAMP-QR-02, `/profil redaction`, étape 12 ter)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Fichier non suivi.**
- **Candidat** : `2093d05a7a205d492506b599f57497330269db5e` (parent `7b96f5956dbb438bf700426a785baf0c1a09a2b4`), rapport DEVOS `preparation/K2/campagnes/RAPPORT_APP-3.md`.
- **Contrat applicable** : D-110, partie APP-3 : profil `redaction` (étape 1 allumée, sans identité) ; `CAMP-QR-02` avec les mêmes cas publics que QR-01, sur v0.4.2-r et `@5`, `ENV-QUALYS` ; `/profil redaction` dans le dialogue de Kris ; étape 12 ter de la fiche. S'y ajoutent K3-8 (AV-1 v1.3), le contrat v0.4.2-r v1 §10 (profils comparés) et RB-22.4 (SEC-NE-22).
- **Banc** : extraction `git archive 2093d05` dans l'espace temporaire de QUALYS. Copies séparées : `ext` (rejeu), `ext2` (régénération), `ext_parent` (`7b96f59`, non-régression). Node `C:\NILS\outils-externes\node-v22.22.3\node.exe`. Aucun réseau, aucun n8n, aucun LLM.

## Verdict : **REFUSÉ**

Le refus porte **uniquement sur la fiche 05 (étape 12 ter et son prérequis 12 bis)**. Je n'ai relevé aucun défaut dans le code, les tests, CAMP-QR-02, le profil ou RB-22.4. Le contrat demande une étape 12 ter exécutable. Je ne peux pas le démontrer : dans la séquence documentée, l'opérateur s'arrête (D-1) ou obtient un refus (D-2). Ces deux échecs ne coûtent rien et sont sûrs, mais l'étape n'aboutit pas.

### D-1. Étape 12 bis.2 inexécutable sur l'arbre livré, alors qu'elle est le prérequis de 12 ter
- **Fait vérifié.** La fiche livrée exige à l'étape 12 bis.2 « sha256 attendu `9bf8de1c…` ; autre valeur : arrêt » pour `preparation\K2\campagnes\workflow_appelant_campagne.json`. Or ce fichier vaut `1be3d328…` dans le candidat, comme dans la copie de travail actuelle. L'étape 12 ter repose sur 12 bis : « Même méthode que 12 bis », « les autres valeurs restent celles de 12 bis », réimport « comme en 12 bis.2 ».
- **Conséquence.** D-109 a ouvert l'étape 12 bis à Kris, en précisant que la fiche était identique sur `eng/v042r`. Si Kris lit la copie de travail actuelle, il s'arrête à 12 bis.2. Le candidat ne dit ni que 12 bis doit précéder la fusion d'APP-3, ni comment retrouver le fichier `9bf8de1c`. La ligne « Dépendances » n'est pas mise à jour non plus : elle ne contient ni 12 ter ni CAMP-QR-02.
- **Reproduction** : `git show 2093d05:preparation/K2/campagnes/workflow_appelant_campagne.json | sha256sum` donne `1be3d328…`. `git show 2093d05:preparation/K2/INTERVENTION_KRIS_05.md | grep -o 'sha256 attendu .[0-9a-f]\{8\}'` donne `9bf8de1c` (12 bis.2) et `0da0d185` (12 ter).

### D-2. Étape 12 ter, point (2) : « les autres valeurs restent celles de 12 bis » fait refuser CAMP-QR-02
- **Fait vérifié.** Le JSON de l'appelant a changé. Le réimport est donc obligatoire, alors que la fiche le présente comme conditionnel. Le nœud « Paramètres » repart des valeurs du nouveau JSON. Si Kris reprend la table `campagne_enveloppe` de 12 bis (celle d'APP-2), CAMP-QR-02 n'y figure pas : la garde répond `campagne_sans_enveloppe` et rien n'est joué. C'est le même piège que la réserve R-1 de D-109, sur 12 bis.2. La fiche devait être corrigée à la fusion ; elle ne l'est pas, et 12 ter reproduit le défaut.
- **Preuve** : `verif_12ter_params.mjs`. La table de 12 bis ne contient pas CAMP-QR-02 (`false`). Avec les Paramètres d'APP-3, la garde répond `ok = true`. Avec `campagne_enveloppe` reprise de 12 bis, elle répond `ok = false campagne_sans_enveloppe`.
- **Commande** : `node.exe verif_12ter_params.mjs <extraction 2093d05> <parametres.js de 7b96f59>`. Le second fichier s'obtient par `git show 7b96f59:preparation/K2/campagnes/noeuds/parametres.js`.

**Correction attendue, à l'appréciation de DEVOS et ZEUS.** Dire explicitement ce que Kris reprend en 12 ter : `conducteur_id`, table de registre, tarif d'embedding, `enveloppes_usd`, `bornes_jetons`. Préciser que `campagne_enveloppe` reste celle du nouveau JSON, soit 5 entrées. Lever l'impasse de 12 bis.2, par exemple de l'une de ces façons :
- ordre imposé : « 12 bis avant la fusion d'APP-3, sur le fichier de `2fb5ab3`/`7b96f59` » ;
- ou acceptation de `1be3d328…` en 12 bis.

Mettre à jour la ligne « Dépendances ». La requalification portera sur toute la série ci-dessous.

## Points conformes (vérifiés)

| # | Contrôle | Résultat | Preuve / commande |
|---|---|---|---|
| 1 | Rejeu complet des tests livrés sur l'extraction | **341 OK, 0 échec**, code 0 | `cd <ext>\preparation\K2\campagnes` ; `node.exe tests_hors_ligne_campagne.js` |
| 2 | Non-régression : parent `7b96f59` rejoué sur extraction | 330 OK. Les 330 intitulés du parent se retrouvent à l'identique dans le candidat ; 11 intitulés s'ajoutent | comparaison triée des lignes `OK` (comm) |
| 3 | Banc QR (inchangé par le commit) rejoué sur l'extraction | `test_noter_qr.mjs` 21 OK, `test_coherence_campagne.mjs` 6 OK | `node.exe qualification\banc_qr\tests\…` |
| 4 | Contrôles indépendants QUALYS (`verif_app3.mjs`) | **50/50 OK** | `node.exe verif_app3.mjs <ext> <sorties> <réserve QR>` |
| 5 | Régénération hors ligne (`construire_campagnes.js`, `construire_appelant_campagne.js`) dans une seconde extraction | sorties identiques à l'octet aux fichiers livrés (`diff -rq` vide) ; appelant `1be3d328…` | idem |
| 6 | Simulation de l'étape 12 ter (commande de la fiche, sans `-ModeTest`) | 4 passes (R1-R3 `redaction`, T1 `demo_selection`), 15 scénarios, **128 tours, 1.408 à 3.456 USD**, code 0. Aucun jeton lu, aucun fichier écrit ; `-SimulationSeule` sort avant toute résolution du jeton ou de l'URL (`campagne.ps1` l. 85-90) | `campagne.ps1 -Campagne <ext>\…\CAMP-QR-02.json -GoRef GO_CAMP_SIM12C -SimulationSeule` |
| 7 | Empreintes déclarées | candidat `0da0d185…` et appelant `1be3d328…` recalculés ; code des 5 nœuds = `noeuds/*.js` = `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` ; 14 nœuds, workflow inactif | `verif_app3.mjs` D1-D4 |

Détail de `verif_app3.mjs` (moyens indépendants : égalité profonde maison, parseur maison de `PROFILS`, mini-harnais maison pour la garde et la préparation, différent de celui des tests livrés) :

- **A. CAMP-QR-02 fidèle à QR-01** (A1-A12) :
  - les scénarios sont profondément égaux (15 scénarios, mêmes identifiants, même ordre, 32 tours par passe, messages identiques à l'octet) ;
  - chaque scénario est un cas de `cas_qr_publics.json` ;
  - `enveloppe`, `niveau`, `version`, `mode` et `enveloppe_usd` sont identiques ;
  - `ENV-QUALYS`, `nils.conducteur@0.4.2-r-cand`, `nils.v04.drapeaux@5` ;
  - l'estimation recalculée (128 × 0,011 / 0,027) est égale au fichier ;
  - le fichier ne contient aucune clé d'identité ni d'attendu ;
  - par rapport à QR-01, seule la clé `drapeaux_version_attendue` s'ajoute.
- **Étanchéité avec la réserve QR (F1)** : la réserve a été lue, comptes seulement, rien n'a été recopié. Sur 2 fichiers et 42 messages réservés, aucun ne figure dans QR-02, et aucun identifiant public n'est repris dans la réserve.
- **`noter_qr.mjs` note QR-02 comme QR-01 (E1-E5).** La lecture du code montre que la notation est indexée par l'identifiant de scénario et de passe, et indépendante du profil. Contrôle empirique : j'ai produit des sorties synthétiques identiques pour les deux campagnes, seuls les identifiants de passe et le profil changeant. Résultats :
  - 60 conversations, toutes reconnues ;
  - contrôles par conversation, bilan par cas, agrégats et seuils globaux identiques ;
  - notation non triviale : 236 contrôles, PASSE 121, ECHEC 79, NON_APPLICABLE 36.
- **B. Profil `redaction` et `drapeaux.js` @5 (B1-B9)** :
  - les drapeaux propres à @5 par rapport à @4, hors `NON_LIVRES` et `BANC_SEUL`, sont exactement `redaction_v04`, `savoir_modele_v04` et `mesures_latence_v04` ;
  - `redaction` = `demo_selection` + ces trois drapeaux, tous vrais ;
  - `lireDrapeaux` @5 ne renvoie aucune erreur, en chaîne `banc`, en chaîne non banc comme sans chaîne ;
  - le prérequis `savoir_modele_v04` → `redaction_v04` est appliqué (contrôle négatif) ;
  - @4 rejette le profil (`drapeau_inconnu`) : QR-02 ne peut viser que v0.4.2-r ;
  - `drapeaux_attendus_par_profil` de QR-02 est égal aux `PROFILS` de la garde ;
  - le moteur v0.4.2-r trace `nils.conducteur@0.4.2-r-cand` et `@5` (`n_validation.js`, `n_aiguillage.js`), ce qui est cohérent avec QR-02.
- **C. RB-22.4 intacte (C1-C9)** :
  - `eval` reste le seul profil qui allume `chiffres_v04`, et les quatre profils historiques sont inchangés ;
  - la garde accepte `CAMP-QR-02`/`redaction`, refuse toute clé d'identité avec `redaction`, et refuse `eval` + identité par `identite_interdite_profil_chiffres` ;
  - la garde refuse aussi une enveloppe incohérente et un profil inconnu ;
  - « Préparer l'appel » produit pour `redaction` : chaîne `banc`, `v04.v` = 2, 5 drapeaux, aucune identité ;
  - la seconde barrière RB-22.4 reste active (`eval` + identité injectée : refus) ;
  - `git diff 7b96f59 2093d05` sur `garde.js` ne touche que la ligne `PROFILS` et un commentaire ; « Préparer l'appel » est inchangé (`2de6f388…`).
- **`dialoguer.ps1`** : le diff se limite à l'ajout de `redaction` aux deux listes fermées (paramètre et `/profil`). `eval` reste refusé. Le test livré (3 tours redaction / demo_selection / redaction) passe dans mon rejeu.

## Attendu existant modifié : **confirmé**

Dans le test « APP-2 : profil eval … les trois profils existants sont inchangés », seule la chaîne de la liste fermée change : `demo,demo_selection,eteint,eval` devient `…,eval,redaction`. Toutes les autres conjonctions sont identiques (vérifié dans le diff). L'ajout du profil demandé par D-110 rendait l'ancienne valeur fausse par construction. L'intention du test est conservée : `eval` reste le seul porteur de `chiffres_v04`, et `demo` et `eteint` sont vérifiés. Le nouveau test APP-3 revérifie à l'identique les quatre profils historiques. L'ajout de `CAMP-QR-02` à la table `CAMP_ENV` du harnais est une donnée de harnais, pas un attendu.

## Observations (non bloquantes)

- **O-1.** QR-02 n'a pas de passe `eteint`, alors que §10 du contrat v1 la compare. Sa référence `eteint` vient de QR-01 sur v0.4.2, où les drapeaux éteints sont identiques (D-110). C'est un choix de ZEUS, à garder en tête au dépouillement.
- **O-2.** `noter_qr.mjs` agrège `par_cas` et `agregats` sur **toutes** les passes, témoin compris, comme pour QR-01. Pour mesurer `redaction` seul, il faudra noter un dossier filtré sur R1 à R3. C'est le comportement du banc, pas un défaut d'APP-3.
- **O-3.** `CAMP-DIALOGUE-KRIS` ne déclare pas `redaction` dans `drapeaux_attendus_par_profil`. C'est sans effet : `dialoguer.ps1` n'appelle pas `Get-Verification`. K3-8 prévoit l'allumage dans les profils de dialogue de Kris « après un rejeu conforme » ; D-110 demande pourtant `/profil redaction` dès maintenant. C'est conforme à D-110, mais Kris peut l'utiliser avant le rejeu QR-02 : à arbitrer par ZEUS si nécessaire.

## Non exécuté

Import n8n, webhook réel, LLM, rejeu réel de CAMP-QR-02, exploitation de `mesures_latence_v04` par « Mesurer » (hors périmètre, selon DEVOS). Je n'ai pas lancé `dialoguer.ps1` moi-même : le seul contrôle est le test livré, rejoué par moi.

## Intégrité et environnement

- L'extraction `ext` est identique à l'octet avant tests, après tests et après mes contrôles (manifeste sha256 de 817 fichiers). Les tests livrés écrivent sous `os.tmpdir()`.
- **Changement par un tiers pendant la qualification.** À 18:29:05, le commit `260d1a9` (« ROAD TO ALPHA: D-108 a D-110 ») a été ajouté sur `eng/v042r`. À 18:29:31, la copie de travail est passée sur `eng/n8n-acces` (reflog). `DECISIONS.md` a aussi été modifié hors de mon action, et `QUAL-V042R-E1_qualification.md` est apparu. `260d1a9` ne touche aucun fichier d'APP-3. Mon verdict porte sur `2093d05`, objet immuable, qualifié sur extraction.
- **Mon propre écart.** Une redirection mal ordonnée a créé deux fichiers vides, `p.txt` et `c.txt`, à la racine du dépôt. Je les ai supprimés aussitôt, après avoir vérifié qu'ils étaient vides. Rien d'autre n'a été écrit hors de mon espace, sauf ce rapport.
- **Indépendance.** Elle est fonctionnelle et non technique : même compte Windows que DEVOS. La réserve QR est lisible depuis ce compte.
- **Scripts** (espace temporaire de QUALYS, session `d156457b…`) : `scripts\verif_app3.mjs` (sha256 `728fad5a…bbf1`) et `scripts\verif_12ter_params.mjs` (`a786b881…5703`). Ils sont à reconserver hors de l'espace temporaire si ZEUS souhaite les garder.
