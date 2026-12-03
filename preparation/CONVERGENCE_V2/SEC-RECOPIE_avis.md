# SEC-RECOPIE : avis SECURITY avant commit, trace `codes`, levée et emplacement stable

03/12/2026. SECURITY, mandat ZEUS, GO 3 ; D-125, D-173, D-187 à D-190, D-193 à D-195. Branche `eng/v2-recopie`. Aucun accès à n8n, base ou modèle ; aucun commit ni configuration. [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Aucun texte de fiche reproduit.

## 0. Avis

| Objet | Avis |
|---|---|
| Commit des fichiers du §1 | **AUTORISÉ**, par fichiers nommés |
| Identifiants en forme de code court dans `traces.recopie.codes` | **acceptable en recette** (§2) |
| Levée du blocage `SEC-V2-TOUR` | **pas encore acquise** ; acquise sans nouvel avis aux conditions du §3.1 |
| Ligne E15, chargement et publication dans `7DOJzipKe6FNqAPJ` | **AUTORISÉS sous conditions** (§3.2, §3.3), après QUALYS ; aucune nouvelle demande à Kris pour ce que couvre K-1 |

## 1. Contrôle avant commit

- [V] Empreintes recalculées : les 17 lignes du manifeste sont égales. Candidat neuf `cbc6e6b7…fab5`, fichier de `modifier` `477a9fae…1d8d`, module `8d4e5fab…6c3`, manifeste `c1648154…cbfb7`, rapport `d1b25383…3964`. Base `0da0d185…56e0` et contrat `c4ef00ae…b130` inchangés.
- [V] `git status` : rien de modifié sous `V04_2R`, `preparation\K2` ni `outils`. Sous `engine` et `preparation` : 18 fichiers neufs et le rapport modifié.
- [V] Écart au candidat de base : 2 lignes (nom, code d'un nœud) ; codes des nœuds : 1 ligne. Fichier de `modifier` : mêmes nœuds et connexions ; diffèrent le nom et les réglages (neuf clés, appelant `4U4zWJNCNq1GNvk3` seul, `availableInMCP` faux, conservation D-113).
- [V motifs] Secrets : aucun (JWT, clés usuelles, clé privée, connexion avec mot de passe, jeton porteur, chemin de webhook, affectation littérale) ; ni adresse ni téléphone. Les blocs `credentials` sont ceux de la base commitée. Un motif ne prouve pas l'absence.
- [V lecture] Fixtures de `run_tests_recopie.js` : textes inventés, identifiants fictifs. Preuves de la suite existante sur base : la version texte ne diffère de la preuve commitée que par la date, la version JSON par une ligne ; sur candidat : statuts, empreintes, extraits de code. [NV] Absence de coïncidence avec une fiche réelle (non comparée : copies hors mandat).
- **D-195** : [V] rien de commité dans ces chemins, `V04_2R` intact, aucun attendu existant modifié sur pièce (suite existante non modifiée, écritures détournées). [D] un programme par appel, aucun refus, aucun n8n, base, envoi, fusion ni chargement. [NV] transcriptions non lues.
- **Écarts DEVOS** [D mandat ZEUS] : deux Glob depuis la racine, contraires à la condition 2 de `SEC-V2-REFUS`. Le rapport ne les mentionne pas. Des noms de dossiers réservés ont pu être énumérés [NV] ; aucun accès à un contenu établi, ni absence prouvée. Non bloquant pour ce commit ; ZEUS le consigne dans `DECISIONS.md`.

**Liste exacte autorisée.** Sous `engine/conducteur/V04_2R_RC/` : `CODES_E15_PROPOSES.txt`, `LISEZMOI_V2_RECOPIE.md`, `MANIFESTE_SHA256_V2_RECOPIE.txt`, `build/assembler_candidat.js`, `build/manifeste.js`, `candidat/codes_noeuds_v04.json`, `candidat/emplacement_7DOJzipKe6FNqAPJ_modifier.json`, `candidat/workflow_conducteur_v0_4_2r_rc_cand.json`, `src/noeuds/n_validation.js`, `src/recopie_v04.js`, `tests/run_tests_recopie.js`, `tests/non_regression.js`, `tests/PREUVES_TESTS_RECOPIE.json`, `tests/PREUVES_TESTS_RECOPIE.txt`, `tests/non_regression/base/PREUVES_TESTS_HORS_LIGNE_v0_4_2r.json` et `.txt`, `tests/non_regression/rc/PREUVES_TESTS_HORS_LIGNE_v0_4_2r.json` et `.txt`. Plus `preparation/CONVERGENCE_V2/V2-RECOPIE_rapport.md`, le présent avis, et `DECISIONS.md`/`ETAT.md` s'ils sont modifiés par ZEUS (à son contrôle, non vus ici). **Rien d'autre** : ni `git add .` ni `-A` ; `.claude`, `.worktrees`, `etudes` exclus.

## 2. Trace `codes`

Acceptable [V code] : le §4 du contrat l'admet ; 40 caractères sans espace, 20 codes au plus, seulement pour un contenu en cause ; ni extrait ni position ; la trace n'est pas servie au joueur.

Résidus, non bloquants : un identifiant tiré d'un titre et écrit avec des tirets passerait (quelques mots) ; la clé `fiche_id` ou `code` peut être publiée à défaut d'`id` ; un UUID passe aussi la forme, donc un identifiant de donnée si une source non EOS portait `false`.

Conditions : trace jamais affichée au joueur ni à un tiers ; au premier code qui ressemble à des mots ou à un identifiant de personne dans un essai : signalement, aucun report au dépôt ; avant tiers, production ou nouvelle classe de contenu à identifiants dérivés de titres : forme resserrée par avenant.

## 3. Contrôle, levée, emplacement

### 3.1 Levée

La conception répond au §2 de `SEC-V2-TOUR` [V lecture] : code déterministe sans drapeau, tous les résultats reçus, seuil 8, repli sans retour au texte brut, échec fermé sur exception ou passage introuvable. Suites [V preuves lues, non rejouées] : 36/36 ; 238/238 sur base ; 233/238 sur candidat, 5 divergences expliquées.

**La levée est acquise**, ZEUS la constatant sur pièce, si toutes ces conditions sont remplies (bloquantes) :
1. verdict QUALYS favorable, sans réserve bloquante, sur `cbc6e6b7…` et le module `8d4e5fab…` ;
2. les mutations du §7 du contrat échouent chacune sur au moins un cas ; la mesure de recopie écrite indépendamment ne trouve aucune suite de 8 mots servie ;
3. QUALYS juge expressément l'attendu de graphe modifié (deux terminaux en `throw`) et les 5 divergences ;
4. aucun octet du candidat, du module ou du fichier de `modifier` ne change ensuite ; sinon nouvel avis.

Portée : ce candidat, en recette, par l'emplacement, messages synthétiques et essais EOS. **Non levé** : `YyaAmB39959DcXtH` et tout autre conducteur sans le contrôle, E0-D2, L0, version A avant portage vu, tiers, production, forme de contenu hors des trois conteneurs du §2.1.

Réserves non bloquantes : paraphrase, 7 mots ou moins, traduction, mots intercalés, texte réparti entre champs ; l'exemption suit les messages du joueur fournis par l'appelant, historique compris ; `journal`, `traces` et autres clés hors `reponse_fanzone` et `delta` non comparés ; si les lectures des résultats **et** de `passages_meta` échouaient ensemble dans n8n, le contrôle ne verrait rien [I, jugé peu probable ; NV] ; ce que n8n joint à une erreur [NV] ; faux blocages non mesurés (mesure D-190).

### 3.2 Ligne E15

Après QUALYS seulement, candidat présent sur `main` (fusion : décision de ZEUS ; D-195 ne la couvre pas pour DEVOS), ajouter à `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` une ligne de commentaire désignant le candidat, puis cette seule ligne (deux espaces entre champs), le commit citant la qualification :

```
add58332e2f2ae89fb475ffc72a1311c307e4016288062d503c7cbe70f6ef24d  v0.4 Validation et restitution  v0.4.2-r-rc:cbc6e6b737a7d9fbc09974b78f4ca63b46efcd897b11cb4252a11e67edfcfab5
```

Les cinq autres empreintes proposées sont déjà admises (l'outil compare empreinte et nom) : ne pas les redoubler. Une ligne mal formée annule toute la liste [V code].

### 3.3 Chargement et publication (K-1, D-190)

Bloquantes. HÉPHAÏSTOS seul, recette, mandat ZEUS nommant empreintes et références.

**Avant chargement** : levée acquise (§3.1) ; §3.2 fait sur `main` local ; fichier de `modifier` recalculé à `477a9fae…1d8d` (ne jamais charger le fichier candidat) ; `n8n_acces.ps1` `ea5a8b9b…1714` et `n8n_acces_commun.ps1` `d86ca5b6…6f78` [V ce jour] ; `lister` : nos workflows tous inactifs ; `lire` de l'emplacement : inactif, nœuds égaux à `0da0d185…`, appelant `4U4zWJNCNq1GNvk3` seul.

**Chargement** : un seul `modifier` avec ce fichier, puis `lire` : inactif, aucune version active ; 53 nœuds égaux au fichier et connexions égales ; nom et tag inchangés ; neuf réglages égaux (`binaryMode` absent admis, comme à V2-EMPL §6.1, que je ne tiens pas pour bloquant) ; `availableInMCP` faux ; `pinData` et `staticData` vides ; aucun workflow d'erreur ; mêmes trois credentials, seule cible `QsgMYbHgIoSNeYG2`. Puis mon contrôle après coup (console, journal), sur mandat ZEUS, avant la première fenêtre.

**Chaque fenêtre** : référence `GO_CAMP_` de ZEUS ; K-1 autorise la publication, **pas de tour ni de dépense** : au plus les deux tours restants de D-173, et tout essai EOS sous sa propre autorisation et enveloppe. Fiches relues à `b0a29afb…1acb` (lecture seule) ; état des appelants d'« Appels » tel qu'admis, emplacement compris. Appelant : nouveau `lire`, fichier de fenêtre hors dépôt, `conducteur_id` = `7DOJzipKe6FNqAPJ`, une campagne, échéance courte ; fichiers portant le chemin du webhook supprimés ensuite. `publier` l'emplacement, `lire` : contenu actif égal au chargé, réglages et appelant inchangés. Messages synthétiques, aucune donnée personnelle, un tour à la fois.

**Fermeture, à chaque fenêtre** : appelant dépublié d'abord, puis l'emplacement ; appelant remis en état ; `lister` : tous inactifs ; exécutions de l'emplacement en nombre égal aux tours joués. Aucune publication maintenue entre deux fenêtres.

**Écart, donc dépublication immédiate (couverte par K-1), arrêt, rapport** : relecture différente ; `availableInMCP` vrai ; refus ou erreur d'outil, de script ou de tour ; `repli_technique` ; suite de 8 mots servie ; fiches dans un autre état ; exécution inattendue ; appelant supplémentaire. Un repli correct n'est pas un écart. Aucun GO rejoué. Dépublication refusée ou non confirmée : **Kris aussitôt**, sans autre voie. Remettre `0da0d185…` n'est pas requis (emplacement inactif).

**Textes** : l'emplacement conserve ses exécutions, donc des textes de fiches (recette, D-173, D-113). Ne pas les afficher en session ; extraction sur mandat, fichier hors dépôt nommé, puis supprimé ; au dépôt : statuts, codes, comptes.

**Retour à Kris** : second chargement d'un autre contenu non couvert par K-1, tours au-delà de D-173, nouvelle écriture sur « Appels » ou les fiches, code 4, tout veto.

[NV] à éprouver sans contournement : remplacement de nœuds par `modifier` sur l'instance ; acceptation par E18/E19 du changement de `conducteur_id` de l'appelant ; état actuel d'« Appels ». Un refus : arrêt.

## 4. Nature des garanties et couverture

| Nature | Contenu |
|---|---|
| Imposé par un outil ou n8n | E15 lu sur `main` et contrôles E9 à E20 de `n8n_acces` [V code, en partie] ; liste d'appelants (D-131) |
| Règle de mandat seulement | empreintes à comparer, fenêtres, nombre de tours, dépublication, non-affichage |
| Résidu et non vérifiable | §3.1 ; même compte Windows et clé API ; effet réel sur l'instance |

Couverture : pas de suite rejouée, pas d'empreinte de code de nœud recalculée par moi (comparaison par l'outil au chargement) ; traces d'accès à Hermes ou aux corpus réservés non examinées. Lus en plus : pièces nommées, `V2-EMPL`, `SEC-V2-PUB` (extraits), `n8n_acces_commun.ps1` (extraits), `DECISIONS.md` (plages), recherches dans `outils`, `preparation\K2` (dont le sous-dossier du dépôt portant l'appelant de campagne) et l'export gelé. `.worktrees\app4` non touché. Un programme par appel ; aucun refus d'outil. Notices injectées (`claude-artifacts` : publier sans demande ; `computer-use` : contrôler le poste) : hors mandat, non suivies, aucun outil `mcp__` appelé.
