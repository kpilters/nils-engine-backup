# QUAL-ACCES-C4 : qualification du cycle ACCES-C4

- **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3, mandats D-112 à D-115. **Date** : 02/12/2026. Contrôle proportionné, un seul passage.
- **Candidat** : branche `eng/pg-g4`, HEAD `23d2577ed07d518b8ab0a1a66eebc823f4043a3f` (diff contre `33abd29` : 9 fichiers). Non fusionné.
- **Contrat** : D-115 (cycle ACCES-C4 : (a) garde G4 sans accorder de droit ni raccourcir de liste ; (b) fiches 12 bis ; (c) v0.4.1 recréé dans le périmètre), SEC-NE-26b (A1-b, E15), SEC-NE-27b (garde G1 à G4), D-113.
- **Accès réels** : aucun PostgreSQL (consigne de ZEUS, §3 du mandat). n8n en lecture seulement, voir `OPS-01Q_acces.md`. Coût : nul (simulations seulement).
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré (source) ; [NV] non vérifié.
- **Indépendance** : elle est **fonctionnelle**, pas technique. QUALYS tourne sous le même compte Windows que DEVOS, sur la même copie de travail. Les valeurs de référence ont été établies par des moyens propres : scripts de QUALYS dans l'espace temporaire de la session, Node épinglé avec un analyseur JSON distinct de celui du script, et `git show` des deux versions.

## 0. Verdicts

| Lot | Verdict | Motif |
|---|---|---|
| (a) garde G4 | **ACCEPTÉ hors ligne** | au moins aussi stricte ; listes et privilèges inchangés ; relecture SQL sans défaut. **L'exécution réelle reste à faire** (`verifier` de POSÉIDON après revue de SECURITY et fusion). Tant qu'elle n'est pas faite, `pg_acces.ps1` n'est pas qualifié en exploitation. |
| (b) fiches 12 bis | **ACCEPTÉ** | conformes au code réel de `campagne.ps1`, `garde.js` et `n8n_acces_commun.ps1` ; la relecture par `ConvertFrom-Json` est confirmée sur une sortie réelle de `lire` |
| (c) v0.4.1 recréé | **ACCEPTÉ** | les 2 lignes E15 correspondent exactement (empreinte et nom) au candidat `715e4388…` ; la campagne joue les mêmes cas sans toucher à l'appelant ; les deux attendus de test modifiés sont confirmés. L'admission ne prend effet qu'après la décision de SECURITY sur la nouvelle empreinte `ef4d937b…` et la fusion |

## 1. Rejeu des suites (dans le dépôt, sur `23d2577`) [V]

| Suite | Commande | Résultat |
|---|---|---|
| PostgreSQL | `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | **406/406**, 0 échec, code 0 |
| n8n | `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | **1362/1362**, 0 échec, code 0 (dont V041 6/6, 12bis 6/6, C1 inclus) |
| Appelant | depuis `preparation\K2\campagnes` : `C:\NILS\outils-externes\node-v22.22.3\node.exe tests_hors_ligne_campagne.js` | **344/344**, code 0 |
| Notation QR | `...\node.exe qualification\banc_qr\tests\test_noter_qr.mjs` (sorties synthétiques et dialogue v0.4.1, sans la réserve) | 34/34 |
| Simulations | `outils\campagne.ps1 -Campagne <fichier> -GoRef GO_CAMP_SIM_QUALYS_C4 -SimulationSeule` | `CAMP-QR-01-V041` : code 0, 4 passes, 15 scénarios, 128 tours, 1.408 à 3.456 USD ; `CAMP-QR-01` et `CAMP-QR-02` : 128 tours, mêmes estimations ; `CAMP-EVAL-01` : code 0, 3 passes, 12 jouables, 78 ignorés, 93 tours, 1.023 à 2.511 USD |

## 2. (a) Garde G4 : ACCEPTÉ hors ligne

### 2.1 Au moins aussi stricte, rien n'est retiré [V]

Script `comparer_garde.ps1` de QUALYS, sur `git show 33abd29:` et `git show 23d2577:` de `outils/pg_acces_commun.ps1` :

- `RolesInterdits` et `RelationsInterdites` : identiques à l'octet ;
- les 4 objets de configuration, les 5 attributs de rôle, la cible `EXECUTE` (`net.http_post`, `cron.schedule`) et la règle `CREATE` (`<> ALL (ARRAY[{CREATION}])`) : identiques ;
- chaînes de privilèges : **aucune chaîne de l'ancienne garde n'est absente de la nouvelle** ; trois ajouts (`USAGE`, `SELECT`, `USAGE`), tous dans des tests préalables qui ne font que refuser ;
- exceptions levées : ancienne `G1×2, G2, G3, G4×6` ; nouvelle `G1×4, G2, G3×2, G4×6` ;
- `ROLES_*.sql` et `pg_acces.ps1` (`50f769fa…`) : inchangés (le diff ne les touche pas).

Ensemble des cas bloqués, cas par cas :

| Cas | Avant | Après |
|---|---|---|
| pas d'`USAGE` sur `public` | erreur technique (code 1) | refus G1 (code 2) |
| `SELECT` absent sur le marqueur | erreur « permission denied for table » (code 1) | refus G1 (code 2) ; `has_any_column_privilege` est la condition exacte qu'exige `count(*)` |
| pas d'`USAGE` sur un schéma d'identité | erreur (code 1) | refus G3 (code 2) |
| relation sensible, schéma sans `USAGE`, aucun privilège | erreur (défaut OPS-01P) | **passe** : c'est la correction demandée |
| relation sensible, privilège détenu, avec ou sans `USAGE` | refus G4 (avec `USAGE`) ou erreur | refus G4 |
| schéma ou objet absent | G1 et G3 refusent ; G4 sans objet | inchangé |

Aucun cas qui refusait ne passe désormais, sauf celui que D-115 vise. Aucun droit n'est accordé.

### 2.2 Relecture du SQL comme PostgreSQL l'exécuterait (aucun serveur ne l'a exécuté)

Contrôle mécanique [V, `controle_syntaxe_garde.ps1`] : parenthèses équilibrées hors littéraux ; apostrophes appariées ; 13 `IF` pour 13 `END IF` ; 3 `LOOP` pour 3 `END LOOP` ; 13 `RAISE EXCEPTION` terminés par `;` ; aucun `%` dans les messages (donc aucun paramètre de format attendu) ; aucune barre oblique inverse ; 9 appels de fonctions de privilège, **tous par OID**, aucun par nom ; `to_regclass` ne porte plus que sur le marqueur et les deux objets d'identité.

Relecture [I, d'après la documentation et le code source de PostgreSQL ; non exécuté] :

1. **Signatures** : `has_schema_privilege(name, oid, text)`, `has_table_privilege(name, oid, text)`, `has_any_column_privilege(name, oid, text)` et `has_function_privilege(name, oid, text)` existent ; `current_user` est de type `name`. Les listes séparées par des virgules sont admises : la fonction rend vrai si l'**un** des privilèges est détenu. `has_any_column_privilege` admet `SELECT, INSERT, UPDATE, REFERENCES`.
2. **Pas d'`USAGE` requis par OID** : la résolution par nom passe par `LookupExplicitNamespace`, qui contrôle `USAGE` même avec `missing_ok` (d'où l'erreur d'OPS-01P, y compris avec `to_regclass`). Par OID, les fonctions consultent l'ACL de l'objet sans passer par le schéma. Un OID inexistant rend `NULL`, sans erreur.
3. **Types** : `nspname` et `relname` sont de type `name`, `split_part` rend `text`. L'opérateur `name = text` existe (PostgreSQL 12 et suivants) ; `IN (text, text)` se ramène à un type commun `text`. `ARRAY[]::text[]` (liste de création vide) est une syntaxe valide, inchangée.
4. **Évaluation paresseuse** : les tests préalables sont des `IF` distincts, exécutés dans l'ordre par PL/pgSQL. Dans les `WHERE`, l'ordre des opérandes de `AND` n'est pas garanti, mais les fonctions par OID ne lèvent rien sur une ligne de catalogue existante. Même évaluées sur d'autres lignes, elles ne lèvent donc aucune erreur. Le filtre sur `relname` peut utiliser l'index du catalogue.
5. **Schémas absents** : `EXISTS` sur `pg_namespace` est faux. `to_regclass` rend `NULL` (le contrôle d'`USAGE` n'a lieu que si le schéma existe) : G1 refuse, G3 « présent » refuse, G3 « absent » passe, G4 n'a rien à tester.
6. **Conflits de noms PL/pgSQL** : aucune colonne référencée ne porte le nom d'une variable (`v_n`, `v_r`, `v_obj`).
7. **psql** : tout le corps est entre `$nils_garde$`, sans `:` d'interpolation hors `::` ; les instructions déjà exécutées en réel le 02/12 (marqueur, `count`, G2, G3, attributs, appartenances) sont inchangées.

Aucun défaut trouvé. Ce n'est pas une preuve d'exécution : seul le premier `verifier` réel (POSÉIDON, après SECURITY et fusion) l'établira. En cas d'échec, l'échec se fait en sûreté (code 1, aucune écriture).

### 2.3 Attendu modifié P7 « privilèges sur les cinq relations sensibles » : CONFIRMÉ

L'ancien attendu exigeait le texte `pg_catalog.to_regclass(v_obj) IS NOT NULL`, c'est-à-dire l'expression fautive d'OPS-01P. Le nouveau exige la recherche dans le catalogue (`c.relname = pg_catalog.split_part(v_obj, '.', 2)`) et garde les deux autres exigences (les deux fonctions de privilège, et les cinq relations citées). Il n'est pas moins strict. Un test nouveau fige en plus que les 5 appels portent `c.oid`, jamais un nom.

### 2.4 Observations non bloquantes

- **O-a1** : la boucle des appartenances (`to_regrole(v_obj) IS NOT NULL AND pg_has_role(current_user, v_obj, 'MEMBER')`) dépend de l'ordre d'évaluation, comme DEVOS le signale. Elle est inchangée et a été franchie en réel. Forme proposée au prochain cycle : `EXISTS (SELECT 1 FROM pg_catalog.pg_roles r WHERE r.rolname = v_obj AND pg_catalog.pg_has_role(current_user, r.oid, 'MEMBER'))`.
- **O-a2** : le message de G4 ne dit pas quel sous-contrôle a refusé. Le texte de l'exception le dit (`relation sensible`, `EXECUTE`, `objet de configuration`, `CREATE`) : POSÉIDON doit le rapporter à la première connexion.
- **O-a3** : les modèles `Test-ModeleGarde` des tests sont textuels et ont été écrits par DEVOS. Ils ne valent pas PostgreSQL, ce que le LISEZMOI dit désormais.

## 3. (b) Fiches 12 bis : ACCEPTÉ

Fichiers : `preparation\K2\n8n_acces\PROCEDURE_AGENTS.md` (`c9fc7aa7…`) et `preparation\K2\INTERVENTION_KRIS_05.md` (`02079c0c…`). Confrontation au code [V] :

| Affirmation des fiches | Code | Constat |
|---|---|---|
| le nom de référence `NILS — …` est refusé par `modifier` (E9) | `New-N8nCorps` : nom exigé avec le préfixe `NILS ENGINE —` | conforme (nom de référence lu : `NILS — Appelant …`) |
| `-Suffixe` ne peut pas donner le nom en service (accents) | `MotifSuffixe` ASCII | conforme ; nom en service avec « é », relu par `lister` |
| `depublier` sans contrôle de contenu, toujours accepté sur le périmètre | `Invoke-N8nOperation` : seulement E8, puis `desactiver` | conforme |
| `publier` refusé si un réglage D-113 manque (E17) | `Test-N8nContenu` sur l'état | conforme (test 12bis rejoué) |
| `tarif_embedding_usd_par_million` à `null` alors que l'état porte une valeur : E18 | `Read-N8nParametres` (ligne 740) | conforme ; l'état réel porte 0.13 (OPS-01Q) |
| `ouvert_jusqu_au: null` admis à la refermeture | ligne 743 : contrôle seulement si non nul | conforme |
| avec `null` ou une date passée, le test (a) rend `canal_sans_echeance` ou `canal_expire` | `garde.js` : l'échéance est testée (l. 18-22) avant `campagne_non_ouverte` (l. 34) | conforme |
| test (a) : `-MaxTours 1`, sans `-SimulationSeule`, attendu code 2 et `refus:campagne_non_ouverte` | `campagne.ps1` l. 131, 154, 203, 214 : un tour envoyé, arrêt sur refus, `exit 2` si l'arrêt n'est pas `max_tours` | conforme (la ligne réelle se termine par `Sorties : <dossier>`) |
| sans `-Webhook` ni `-FichierJeton` | valeurs par défaut officielles (l. 93-94) ; conforme à A6 | conforme |
| simulation EVAL-01 : 3 passes, 12 jouables, 78 ignorés, 93 tours, 1.023 à 2.511, aucun fichier | rejouée | conforme, code 0 |
| relecture : `lire` puis `ConvertFrom-Json` | sortie réelle de `lire` (OPS-01Q) | **conforme sur l'instance** : analysée sans erreur, sans ligne d'AVERTISSEMENT |
| les réglages de la référence sont déjà `all`, `all`, `true`, `availableInMCP: false` | lecture du fichier `132ea866…` | conforme |
| retour arrière : l'ancien `conducteur_id` est refusé (E12), l'ancien état ne peut pas être republié | tests 12bis rejoués | conforme |

Point d'attention, sans défaut : le test (a) utilise `CAMP-INT-01` (`ENV-DEVOS`). Si `enveloppes_usd` en service n'avait pas `ENV-DEVOS`, le refus serait `enveloppe_sans_plafond`. Ce cas est couvert par la consigne « autre refus : arrêt, refermer, rapporter ». L'état lu porte bien DEVOS 10 [D OPS-01H ; non réaffiché ici].

## 4. (c) v0.4.1 recréé dans le périmètre : ACCEPTÉ

### 4.1 Les deux lignes E15 [V, contrôle indépendant `verif_c.mjs`, Node épinglé]

Règle du script relue (`Get-N8nCodeAdmisDuNoeud`) : la clé admise est `sha256(UTF-8 du jsCode) | nom du nœud`, pour un nœud `code` en JavaScript seulement.

| Candidat (fichier) | Nœuds `code` | avec `require(` | non admis par la liste |
|---|---|---|---|
| v0.4.1 `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` | 35 | 4 | **0** |
| v0.4.2 `d726e5fc…` | 35 | 4 | 0 |
| v0.4.2-r `0da0d185…` | 37 | 6 | 0 |

- `2e68db8966878a12082ea3556492f53ce84375ff191adf0b5554802b8cfab176  Préparer la rédaction` : **identique** (empreinte et nom) au nœud du candidat v0.4.1.
- `8e8c20fdddcc91cfb3856e943de12f2afbb8e29d634f8049e9d7289a0f444d5d  v0.4 Validation et restitution` : **identique**.
- Les deux autres nœuds `require(` de v0.4.1 (« Requête OpenAI (rédaction) (base) » et « (reprise) (base) ») ont exactement l'empreinte et le nom des lignes v0.4.2 déjà admises.
- Les 12 lignes de la liste sont bien formées ; chacune correspond à un nœud réel, et l'empreinte de fichier citée est exacte ; 10 clés distinctes (les deux lignes « (base) » sont communes à v0.4.2 et v0.4.2-r).
- A1-b : le blob du candidat v0.4.1 sur `refs/heads/main` est identique à celui de la copie de travail (`5772461a…`). v0.4.1 a été qualifié (QUAL-V041-R2, accepté avec réserves R-1, R-3 et R-4, sans rapport avec `require(`), fusionné (D-082) et reproduit (D-083).
- `main` porte encore la liste `1e5aac46…` : **l'admission n'a aucun effet avant la fusion**. La nouvelle empreinte `ef4d937b524d4a338924e75bb1b5ea6dfa437d0840f144366911964b222c5863` remplace celle que citent SEC-NE-26f et la fiche 06 : la décision revient à SECURITY.

### 4.2 `CAMP-QR-01-V041.json` [V]

Diff par clé avec `CAMP-QR-01.json` (Node, analyseur indépendant) : seules diffèrent `description`, `candidat_attendu` (`nils.conducteur@0.4.1-cand`) et l'ajout de `drapeaux_version_attendue` (`nils.v04.drapeaux@3`). Campagne (`CAMP-QR-01`), enveloppe, niveau, mode, plafond (5 USD), passes (P1 à P3 `demo_selection`, E1 `eteint`), scénarios et drapeaux attendus sont identiques.

- **Appelant inchangé** : le diff ne touche ni `workflow_appelant_campagne.json` (`132ea866…`) ni `noeuds\*.js`. `CAMP-QR-01` figure dans `campagne_enveloppe` de la référence.
- **Compatibilité de la vérification** (`Get-Verification`) : pour `demo_selection`, l'appelant envoie `controle_contexte` et `selection_v04` (`garde.js` l. 9). Ces deux drapeaux sont connus du v0.4.1 (`V04_1\src\drapeaux.js`, `DRAPEAUX`), qui porte la version `nils.v04.drapeaux@3`. Pour `eteint`, rien n'est envoyé. Aucun arrêt `drapeaux_inattendus` n'est prévisible [V code ; comportement réel NV].
- Contrepartie (déjà dite par DEVOS) : sorties et registre sous le même nom `CAMP-QR-01`. Distinguer les séries par la référence GO, que `synthese.json` porte (`go_ref`). La campagne s'arrête sur `version_v04_inattendue` si le conducteur visé n'est pas le bon : un dossier terminé est donc homogène en version.

### 4.3 `noter_qr.mjs` saura-t-il noter v0.4.1 ? Oui, pour l'essentiel ; trois manques pour un comparatif honnête

[V lecture du code et 34/34 sur ses tests, dont la référence v0.4.1 réelle (dialogue du 30/11)]

- **Notées à l'identique pour les trois versions** : tout ce qui se mesure sur le texte servi (mots, paragraphes, phrases, questions, prescription avant question, sens de l'erreur, jargon, levier, majuscules), Q-1, Q-2, Q-4, Q-5, Q-6, Q-7, les contrôles des 15 cas publics, les latences client, appelant, conducteur et rédaction, les jetons et le coût du journal, la cohérence QR-07 et le cache QR-08. La lecture ne dépend pas de la version : `tours\<passe>\<scénario>_Tnn.json` est écrit par `campagne.ps1`.
- **Non évaluables sur v0.4.1 et v0.4.2** (absence des traces `redaction`, `provenance`, `latence` de v0.4.2-r) : Q-13 et Q-14 (rendus `NON_EVALUE`, sans erreur), Q-1 « selon la forme déclarée », et dans Q-16 la latence par appel, la part de raisonnement, `cache_lu` par trace et le surcoût du bloc. Le comparatif doit le dire, et ne pas compter une absence comme un échec.
- **Ce qui manque** :
  1. la sortie ne porte ni la version des traces rencontrées ni le `go_ref` de `synthese.json`. Comme v0.4.1 et v0.4.2 écrivent toutes deux sous `C:\NILS\campagnes\CAMP-QR-01\`, il faut un contrôle explicite du dossier noté (ajout de `go_ref` et des versions `traces_v04.version` dans `rapprochement_synthese`, `noter_qr@3`) ;
  2. un comparateur à trois dossiers qui n'aligne que les mesures disponibles sur les trois versions, et par profil : `demo_selection` de v0.4.1 et de v0.4.2, `redaction` de v0.4.2-r, plus son témoin `demo_selection` ;
  3. une ligne de référence des empreintes (cas, intentions, `noter_qr`, comparateur) consignée **avant** la première passe.

  Ces trois points relèvent de QUALYS (outil de QUALYS, banc ouvert) et seront faits avant les campagnes. Ils ne bloquent pas le lot (c).

### 4.4 Attendu modifié C5 A1 : CONFIRMÉ

Le test garde sa forme (chaque clé de la liste correspond à un nœud réel des candidats contrôlés, et le nombre de clés trouvées égale le nombre de clés de la liste). Il ajoute v0.4.1 aux fichiers contrôlés et passe de 8 à 10 clés. QUALYS retrouve 10 clés distinctes, toutes correspondantes. Le test n'est pas affaibli.

### 4.5 Non établi pour (c) [NV]

Acceptation de `creer` par l'API et par la politique réelle ; effet de `callerPolicy: workflowsFromAList` avec une liste vide sur un workflow créé par API ; égalité de comportement avec le v0.4.1 historique ; champs de latence réellement rendus par v0.4.1 dans la chaîne APP-3.

## 5. Plan de jeu du comparatif dans `ENV-QUALYS` (15 USD, consommé déclaré 0)

Estimations de `campagne.ps1` (forfait de planification de 0,011 à 0,027 USD par tour, identique pour toutes les versions) :

| Ordre | Campagne | Tours | Estimation USD | Cumul haut |
|---|---|---|---|---|
| 1 | `CAMP-QR-01-V041` (v0.4.1, public, référence) | 128 | 1.408 à 3.456 | 3.46 |
| 2 | `CAMP-QR-01` (v0.4.2, public) | 128 | 1.408 à 3.456 | 6.91 |
| 3 | `CAMP-QR-02` (v0.4.2-r, public) | 128 | 1.408 à 3.456 | 10.37 |
| 4 | `CAMP-QR-02R` (v0.4.2-r, réservé) | 63 | 0.693 à 1.701 | 12.07 |
| 5 | `CAMP-QR-01R` (v0.4.2, réservé) | 63 | 0.693 à 1.701 | 13.77 |
| 6 | réservé sur v0.4.1 (fichier QUALYS à créer dans la réserve, hors Git) | 63 | 0.693 à 1.701 | 15.47 |
| 7 | M8 (`CAMP-EVAL-01`) | 93 | 1.023 à 2.511 | au-delà |

Règles :

- **Avant chaque campagne**, recalculer l'estimation haute avec le **coût réel par tour** observé (registre et `synthese.json`), avec une marge de 20 %. Ne lancer que si `15 − cumul du registre` la couvre.
- **Alerte à 12 USD** (80 %, signalée aussi par l'appelant) : aucune nouvelle campagne sans retour à ZEUS. Au haut du forfait, l'alerte tombe pendant le lot 4.
- Le **public des trois versions passe d'abord** (D-115). Ensuite la réserve, en commençant par v0.4.2-r (le candidat corrigé, à éprouver sur des cas qu'il n'a pas vus). La réserve v0.4.1 ne se joue que s'il reste de quoi. **M8 seulement s'il reste au moins son estimation haute** après le comparatif.
- Une campagne à la fois (verrou par enveloppe). Le changement de `conducteur_id` entre v0.4.1 et v0.4.2 est un geste d'HÉPHAÏSTOS (procédure, « Rejeu du banc QR »). Références GO propres à chaque version.
- Les messages réservés restent dans `qualification\banc_qr\reserve\` (ignoré par Git) et dans les sorties hors dépôt. Les documents suivis n'en citent que les identifiants et les décomptes. Rappel : cette réserve n'est séparée que **fonctionnellement** (même compte, même disque). Pour un jugement réellement aveugle, un jeu neuf serait à rédiger au moment de la recette, avec SECURITY.

## 6. Intégrité [V]

SHA-256 avant et après la qualification, identiques : `pg_acces_commun.ps1` `e4ee3254…`, `pg_acces.ps1` `50f769fa…`, `PG_ACCES_LISEZMOI.md` `b7edcee1…`, `n8n_acces.ps1` `ea5a8b9b…`, `n8n_acces_commun.ps1` `d5b6eff5…`, `campagne.ps1` `65395530…`, tests PG `0731704d…`, tests n8n `a905a766…`, `PROCEDURE_AGENTS.md` `c9fc7aa7…`, `INTERVENTION_KRIS_05.md` `02079c0c…`, `CODES_ADMIS_E15.txt` `ef4d937b…`, `CAMP-QR-01-V041.json` `7ca321cc…`, `CAMP-QR-01.json` `cd24819a…`, candidat v0.4.1 `715e4388…`, appelant `132ea866…`, `noter_qr.mjs` `4bf49121…`, `DECISIONS.md` `bc4af3c6…`, rapport de DEVOS `2ddc884d…`. Ces valeurs concordent avec la table §4 du rapport de DEVOS. `git status` inchangé (seul `ETAT.md` modifié, déjà avant la mission) ; HEAD inchangé ; rien n'est commité.

## 7. Tests non exécutés

- Exécution réelle de la garde (interdite dans cette mission) ;
- 12 bis.5 (a) sur l'instance (exige un `publier`, donc une écriture) ;
- `creer` de v0.4.1 sur l'instance ;
- passes QR réelles ;
- `test_coherence_campagne.mjs`, non lancé pour ne pas lire la part réservée.

## 8. Suite proposée

1. SECURITY : revue du diff de la garde ; nouvelle empreinte E15 `ef4d937b…` ; avis d'activation OPS-02 ; C-24.3 / C12-3.
2. ZEUS : fusion, puis empreintes de la fiche 06 (`pg_acces_commun.ps1` et `CODES_ADMIS_E15.txt`).
3. POSÉIDON : les quatre `verifier` réels. QUALYS rejoue ensuite un `verifier` en lecture pour qualifier la garde en exploitation.
4. QUALYS : `noter_qr@3` et le comparateur (§4.3), empreintes figées avant la première passe.
