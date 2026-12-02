# OPS-01H : accès n8n après la séance 06, confirmation D-113, politique et dépendances (lecture seule)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3, D-114. **Date** : 02/12/2026.
- **Branche** : `main`, HEAD `4fd486514bd5c007d76c147adef4ec9d1eeedf86`.
- **Opérations** : `lister`, `lire`, `executions`, `execution`. Aucune écriture, aucune campagne, aucun appel de webhook, coût LLM nul. Rien n'est commité.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié ou inconnu.

## 0. Synthèse

| Point | Résultat |
|---|---|
| Empreintes et accord avec `main` | conformes [V] |
| Périmètre | un seul workflow, l'appelant, **actif (publié)** [V] |
| D-113 sur l'appelant | **écart** : `saveDataSuccessExecution` absent ; les deux autres réglages conformes [V] |
| Candidats v0.4.2 et v0.4.2-r | aucun motif de refus statique trouvé contre la politique **modèle** ; la politique réelle n'est pas lue [V] / [NV] |
| 12 bis tel qu'écrit | **non exécutable à la lettre** (deux défauts de texte certains, un prérequis non rempli, des risques non vérifiés), voir §6 |
| Retour arrière vers v0.4.1 par le script | **impossible en l'état** (E12) [V code] |
| Sortie d'`execution` et de `lire` | des éléments sensibles restent visibles à l'agent, voir §7 |

## 1. Contrôles préalables [V]

`Get-FileHash -Algorithm SHA256` :

| Fichier | SHA-256 | Attendu (fiche 06) |
|---|---|---|
| `outils\n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` | identique |
| `outils\n8n_acces_commun.ps1` | `d5b6eff5deb53ad7757aa9d3b1e0938666a88091c32d3e4e8c38ea1d644f23c0` | identique |
| `CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | identique |
| `politique_modele.json` | `463a8671237652a4f3c36f4c8b3260b2a45201b074dd9c9df4db6d02a9815dd8` | identique |
| `workflow_appelant_campagne.json` | `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` | identique |
| `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` | identique |
| candidat v0.4.2 | `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` | identique |
| candidat v0.4.2-r | `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` | identique |

- Prérequis 3 de la procédure : pour les trois fichiers de référence (et aussi pour les deux scripts, le modèle et les deux candidats), `git hash-object --no-filters` de la copie de travail égale `git --no-replace-objects rev-parse refs/heads/main:<chemin>` ; `git diff --stat refs/heads/main` vide sur ces chemins.
- Manque déjà consigné en D-114 : la clé a été créée avant le contrôle des empreintes mises à jour avec D-113. Les contrôles ci-dessus portent sur l'état d'aujourd'hui ; ils ne prouvent pas la version présente au moment de la création [NV].

## 2. Opérations et codes de sortie [V]

Journal `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl` (12 lignes à la fin de la mission, aucune écriture, aucun `sha256_corps`).

| Heure UTC (02/12) | Opération | Cible | Résultat | Auteur |
|---|---|---|---|---|
| 17:45:48 | `lister` | | ok | séance de Kris [I] |
| 17:46:30 | `lire` | `9RK9O2DbtINKm12l` | refus E8 | séance de Kris [I] |
| 18:01:08 | `lister` | | ok, code 0 | cette mission |
| 18:01:27 | `lire` | `4U4zWJNCNq1GNvk3` | ok, code 0 | cette mission |
| 18:02:41 | `executions` | `4U4zWJNCNq1GNvk3` | ok, code 0 | cette mission |
| 18:02:53 à 18:04:56 | `execution` (7 appels) | 249153, 249154, 249157 (2 fois), 249167 (3 fois) | ok, code 0 | cette mission |

Les deux premières lignes concordent avec les contrôles déclarés par Kris en D-114 (`lister` code 0, `REFUS E8` code 2).

### Inventaire (`lister`) [V]

| Identifiant | Actif | Mise à jour | Nom |
|---|---|---|---|
| `4U4zWJNCNq1GNvk3` | **oui** | 2026-12-02T16:24:33Z | `NILS ENGINE — Appelant de campagne candidat v0.4.1 (inactif, non exécuté)` |

`1 workflow(s) dans le perimetre.` Conforme à l'attendu. Le nom dit « inactif » mais le workflow est publié ; la version publiée (nœuds et connexions) égale le brouillon.

## 3. Appelant en service (`lire`)

Sortie conservée hors dépôt : `C:\NILS\campagnes\n8n_travail\OPS-01H_appelant_lire.json` (SHA-256 `e3a34ab558a7f61837a5fbfac93c9d7f3e73d6d63d9e2b355a83eccb3f3ac004`, aucun AVERTISSEMENT d'expurgation, `pinData` vide). **Ce fichier contient le chemin du webhook et des métadonnées de compte** (§7).

### 3.1 Réglages [V]

| Réglage | Lu | Attendu | Verdict |
|---|---|---|---|
| `saveDataSuccessExecution` | **absent** | `all` | **écart D-113** |
| `saveDataErrorExecution` | `all` | `all` | conforme |
| `saveManualExecutions` | `true` | `true` | conforme |
| `availableInMCP` | `false` | `false` | conforme |
| `callerPolicy` | `workflowsFromSameOwner` | jamais `any` | conforme |
| `errorWorkflow` | absent | absent ou périmètre | conforme |

Autres clés : `executionOrder` `v1`, `binaryMode` `separate`, `timeSavedMode` `fixed`, `saveExecutionProgress` `true`. Tag porté : `MU6m9lalhdOYer6V` (`nils-engine`).

- Cause de l'absence de `saveDataSuccessExecution` : [NV]. Hypothèse [I] : n8n n'enregistre pas une valeur égale au défaut de l'instance, ou le réglage est resté sur « défaut ». Des exécutions réussies sont conservées (30/11), mais elles précèdent la mise à jour du 02/12.
- Conséquence [V code] : en l'état, `publier` refuserait ce workflow (E17 ; il serait aussi refusé par E12 et E19).

### 3.2 Nœuds, credentials, cibles [V]

14 nœuds : `webhook` 1 (`headerAuth`), `code` 5, `if` 2, `dataTable` 2, `postgres` 1, `executeWorkflow` 1, `respondToWebhook` 2.

| Nœud | Credential (type) | Identifiant | Nom |
|---|---|---|---|
| Webhook campagne | `httpHeaderAuth` | `bazhbIjWqQl78CsJ` | NILS Campagne - jeton |
| Lire tarifs (lecture seule) | `postgres` | `RnVmtAcnLn3TDf0f` | NILS EOS Recette - n8n |

- Même credential EOS que dans les deux candidats.
- `executeWorkflow` (« Conducteur visé (candidat v0.4.1) ») : expression vers `Paramètres.conducteur_id`, forme admise par E12 ; `onError = continueRegularOutput`.
- Tables : « Lire registre » et « Inscrire registre » visent `Paramètres.table_registre_id`.

### 3.3 « Paramètres » (forme canonique : oui)

| Clé | En service | Référence de `main` (APP-3) |
|---|---|---|
| `conducteur_id` | `9RK9O2DbtINKm12l` | à renseigner |
| `table_registre_id` | `l5r56rChrVT8xgo8` | à renseigner |
| `enveloppes_usd` | DEVOS 10, QUALYS 15, BENCH 15, KRIS 10 | identique |
| `bornes_jetons` | entrée 40000, sortie 4000 | identique |
| `fenetre_requete_usd` | 5 | identique |
| `tarif_embedding_usd_par_million` | 0.13 | `null` (à reprendre : 0.13) |
| `campagne_enveloppe` | **3 entrées** : CAMP-INT-01, CAMP-EVAL-01, CAMP-DIALOGUE-KRIS | **7 entrées** (+ CAMP-QR-01, QR-02, QR-01R, QR-02R) |
| `campagnes_ouvertes` | **`['CAMP-DIALOGUE-KRIS']`** | `[]` |
| `ouvert_jusqu_au` | `2026-11-30T23:00:00+01:00` (**passée**) | `null` |

- Le canal est publié avec une campagne restée ouverte. L'échéance est passée : la garde en service répond `canal_expire` avant d'examiner la campagne [V code ; aucun appel fait].
- La fiche 05 (fin de l'étape 12, prérequis de 12 bis) attend `campagnes_ouvertes: []`, `ouvert_jusqu_au: null` et un appelant désactivé : **non rempli**.

### 3.4 Comparaison avec la référence de `main` (écarts attendus avant 12 bis) [V]

Méthode : fonctions de signature de `n8n_acces_commun.ps1` chargées hors ligne, sans réseau ni opération.

- Mêmes 14 noms de nœuds ; **connexions identiques** ; `Webhook campagne`, `Répondre (tour)` et `Répondre (refus)` de signature identique.
- Le code des 4 nœuds hors « Paramètres » de l'appelant en service est **identique à la version du dépôt `96a86ba`** (OUT-1, 30/11) : l'appelant est celui d'avant APP-2. « Garde campagne », « Préparer l'appel » et « Mesurer » diffèrent d'APP-3 (attendu) ; « Entrée du conducteur » est identique.
- La référence APP-3 concorde avec les empreintes de `main` sur ses 5 nœuds de code.
- Différences de forme sur d'autres nœuds : l'appelant en service n'a pas `mode`, `language` (les 5 nœuds de code, « Paramètres » compris) ni `source`, `mode` (« Conducteur visé »), ni `resource` / `operation` sur certains nœuds de table ; il porte en plus `options: {}` (« Garde ok ? », « Appel autorisé ? », « Lire tarifs », « Inscrire registre ») et `conditions.options.version: 1`. [I] Normalisation par l'interface n8n (valeurs par défaut retirées).
- Chemin du webhook : forme admise, différent de la référence (attendu ; à reporter, E16). Les identifiants de credentials de la référence sont vides (à reporter).

Ces écarts seraient tous effacés par le `modifier` de 12 bis.4 avec le fichier de travail. Ils reviendraient si n8n normalisait aussi à l'écriture par API [NV], ou si quelqu'un enregistrait l'appelant dans l'interface : `modifier` / `publier` refuseraient alors en E19.

## 4. Politique et dépendances de recette

La politique et la clé n'ont pas été lues.

### 4.1 Ce que les sorties prouvent [V]

- Politique **acceptée au démarrage** (`lister` code 0) : entrée tag complétée et bien formée ; préfixe exact ; **une seule entrée à rôle `jeton`**, complétée, `httpHeaderAuth`, réservée au nœud `webhook` ; aucun autre credential `httpHeaderAuth` ; plafonds, bornes, fenêtre et hôtes bien formés ; dossier du journal absolu, hors dépôt et hors dossier restreint.
- **Tag** : l'identifiant de tag de la politique est celui que porte l'appelant (`MU6m9lalhdOYer6V`), sans quoi il ne serait pas listé.
- Journal : il s'écrit dans le dossier prévu par le modèle.
- `9RK9O2DbtINKm12l` (v0.4.1) est hors périmètre (E8, journal de 17:46:30).

### 4.2 Ce qui ne se constatera qu'à l'écriture

| Contrôle | Quand | Ce qu'il établira |
|---|---|---|
| E10 : `RnVmtAcnLn3TDf0f`, `eOLfM3kwqqTQl6TG`, `WSQpdzVhUBRiXYDs` | `creer` des candidats | les 3 credentials de recette sont dans la politique réelle |
| E12 : `QsgMYbHgIoSNeYG2` | `creer` | la cible « Appels » est admise |
| E13 : hôte des 2 nœuds HTTP | `creer` | l'hôte du modèle est admis |
| E11, E15, E17, E20 | `creer` | contrôles de contenu (statiquement conformes) |
| E10 / E16 : jeton `bazhbIjWqQl78CsJ` | `modifier` de l'appelant seulement | l'identifiant du jeton de la politique est le bon (**non prouvé aujourd'hui**) |
| E14 : table `l5r56rChrVT8xgo8` | `modifier` | la table est admise |
| E18 : plafonds, bornes, fenêtre, tarif, échéance | `modifier`, `publier` | cohérence avec la politique et l'état |
| E19, C3 | `modifier`, `publier` | code et structure conformes à `main` |

E16, E18 et E19 ne s'appliquent pas aux candidats (ni webhook, ni « Paramètres », ni jeton) ; les candidats n'ont aucune table (E14 sans objet).

### 4.3 Ce qui reste non vérifiable par le script

- **4e credential** : la fiche 05 en annonce 4, le dépôt en montre 3 de recette (plus le jeton). Aucun des trois contenus examinés (appelant, deux candidats) n'en utilise d'autre. Son existence et la présence éventuelle d'une 4e entrée dans la politique restent [NV] ; D-114 ne consigne pas la réponse.
- Que les identifiants de credentials désignent bien des ressources de recette, et l'absence d'entrée de production dans la politique : [NV] par le script.
- **Workflows hors périmètre** (« Appels » et les compétences) : le script ne les lit pas (E8). Sources déclarées : **EC-11, D-088** [D Kris, 30/11] : `data` (`1SHVmSS8…`) et `debrief` (`BaAmCopT…`) ont chacun deux nœuds en lecture seule, tous sur « NILS FanZone Recette - n8n », qui vise FanZone Recette ; aucun sous-workflow, aucune base de production. **C11-2** [D Kris, 30/11] : les cibles de la table `WF` d'Appels ne sont que de la recette. Leur état au 02/12 est [NV].
- Droits de la clé (création, tag, suppression), contraintes de l'API sur les réglages : [NV].
- Fichiers de jeton et d'URL de recette utilisés par `campagne.ps1` : non consultés, [NV].

### 4.4 Candidats lus sur `main` : analyse statique [V]

| | v0.4.2 | v0.4.2-r |
|---|---|---|
| Nœuds (noms uniques) | 51 | 53 |
| Types hors liste E11 | aucun | aucun |
| Credentials | EOS (1 nœud), FanZone (1), OpenAI (2), tous au modèle | idem |
| `executeWorkflow` | `QsgMYbHgIoSNeYG2` (2 nœuds), au modèle | idem |
| HTTP | 2, URL littérales https, hôte au modèle, ni proxy ni certificats non vérifiés | idem |
| `require(` | 4 nœuds, tous admis par `CODES_ADMIS_E15.txt` | 6 nœuds, tous admis |
| Autres motifs E15, `pinData`, `errorWorkflow`, webhook, table | aucun | aucun |
| Taille du fichier | 519 226 octets | 606 775 octets |
| Réglages du fichier | `availableInMCP: true` ; journalisation `none` / `none` / `false` ; `callerPolicy: workflowsFromAList`, `callerIds: ""` | idem |

Ce qui **pourrait faire échouer `creer`** :

1. politique réelle sans l'un des 3 credentials (E10), sans `QsgMYbHgIoSNeYG2` (E12) ou sans l'hôte (E13) : [NV] ;
2. oubli de `-Suffixe` : le nom des fichiers commence par « NILS — » et non « NILS ENGINE — » (E9) ; la procédure donne bien `-Suffixe` ;
3. refus de l'API n8n sur des réglages (`binaryMode`, `callerIds`, ...) : code 1, [NV] ;
4. droits de la clé insuffisants pour poser le tag (le script tente alors de supprimer le workflow créé) : [NV] ;
5. `main` modifié avant l'appel (liste E15).

`availableInMCP` sera forcé à `false` et les trois réglages D-113 posés par `creer` [V code]. L'entrée `A_COMPLETER` « compétence de recette » du modèle n'est requise par aucun appel direct des candidats.

**`callerPolicy` des candidats** : liste explicite vide. Le candidat v0.4.1, dont le fichier du dépôt porte les mêmes valeurs (SEC-NE-21c), a été appelé avec succès par l'appelant le 30/11 (exécution 249167, sous-exécution de `9RK9O2DbtINKm12l`) [V]. Le réglage effectif de ce workflow et le comportement pour un workflow créé par API restent [NV]. En cas de refus d'appel : arrêt, aucun élargissement (SEC-NE-21c) ; à détecter dans `execution`, car le nœud continue sur erreur.

## 5. Exécutions de l'appelant [V]

8 exécutions listées, toutes du 30/11, mode `webhook`, aucune depuis. [I] Dialogue de Kris.

| Exécution | Début UTC | Statut | Constat |
|---|---|---|---|
| 249153 | 15:36:21 | erreur | « Lire tarifs » : `permission denied for table ia_tarifs` |
| 249154 | 15:37:29 | erreur | même erreur |
| 249157 | 15:40:13 | succès | « Lire tarifs » rend **0 ligne** ; le workflow s'arrête là, sans nœud de réponse |
| 249158, 249160, 249163, 249165 | 15:42 à 15:44 | succès | détail non ouvert |
| 249167 | 15:45:10 | succès | chaîne complète jusqu'à « Répondre (tour) » ; « Lire tarifs » rend 2 lignes |

- Le défaut de droit sur la table de tarifs (écart V-1 d'ENG-04) ne se reproduit plus dans la dernière exécution. [I] Droit puis politique de lignes corrigés entre 15:37 et 15:42. L'état de la base au 02/12 est [NV].
- Observation : « 0 ligne de tarif » produit un succès muet ; l'appelant ne répond pas par un refus explicite.
- Aucune exécution ne permet de constater D-113 après la mise à jour du 02/12.

## 6. Exécutabilité de 12 bis, 12 ter et de la fenêtre

### 6.1 Étape 12 bis

| Pas | Avis |
|---|---|
| 1. `lister`, `creer` v0.4.2 | exécutable, sous les réserves du §4.4 |
| 2. `lire`, constats | exécutable |
| 3. E19 / C3 | automatique |
| 4. Appelant APP-3 sur place | **à corriger** (ci-dessous) |
| 5. Contrôle à coût nul | **à corriger** |

Défauts certains :

1. **Nom du fichier de travail** : le JSON de référence s'appelle « NILS — Appelant ... » ; `modifier` exige « NILS ENGINE — » (**E9**). 12 bis.4 ne le dit pas. `-Suffixe` n'admet pas les accents : il faut soit écrire dans le fichier de travail le nom complet actuel, soit donner un suffixe ASCII (renommage). Le nom n'entre pas dans la comparaison C3.
2. **12 bis.5** : la commande donnée porte `-SimulationSeule` (aucun réseau) et ne peut pas produire l'attendu `refus:campagne_non_ouverte`. Il faut deux commandes : (a) le test (b) de l'étape 10 bis, sans `-SimulationSeule`, avec `-MaxTours 1`, une référence `GO_CAMP_...` de ZEUS et **une échéance valide** (avec `null`, la garde répond `canal_sans_echeance`) ; (b) la simulation `CAMP-EVAL-01`.
3. **12 bis.4.1 bis** est périmé sans effet : la référence de `main` porte déjà `all` / `all` / `true`.

Prérequis à lever avant écriture :

- appelant à désactiver (`depublier`) et campagne à refermer (§3.3). `depublier` ne contrôle pas le contenu. L'ancien état ne pourra pas être republié ensuite par le script (E12, E17, E19) ;
- **C-24.3 (D-109)** : acceptation explicite par Kris du risque `callerPolicy` (C12-3) : je ne l'ai pas trouvée consignée dans `DECISIONS.md` ; à vérifier par ZEUS. Le volet B1 est remplacé par D-113.

Risques non vérifiables avant la première écriture :

- n8n pourrait ne pas restituer `saveDataSuccessExecution: all` (absent aujourd'hui) : `publier` serait alors refusé (E17). **Relire après `modifier`**, avant `publier` ; si le réglage manque : arrêt, retour à ZEUS (DEVOS) ;
- n8n pourrait normaliser les paramètres à l'écriture (§3.4) : `publier` refusé (E19) ;
- comportement de n8n lors d'un `PUT` (réglages refusés ; republication automatique d'un workflow actif) : d'où l'intérêt de `depublier` d'abord ;
- jeton ou table absents de la politique (E10, E14) : correction par Kris seul.

**Retour arrière vers v0.4.1** (fiche 05, 12 bis) : remettre `conducteur_id = 9RK9O2DbtINKm12l` serait refusé (**E12** : une cible par expression doit être dans le périmètre ; la liste des cibles ne s'applique pas) [V code]. De plus, la structure de l'appelant d'avant 12 bis ne peut plus être réécrite (E19). Pour garder un retour arrière ou un rejeu v0.4.1 : soit Kris renomme et tague `9RK9O2DbtINKm12l` (fiche 06 dit aujourd'hui de ne pas le faire), soit un v0.4.1 est recréé par le script (admission de ses `require(` non vérifiée). Arbitrage de ZEUS.

### 6.2 Étape 12 ter

Exécutable telle qu'écrite une fois 12 bis réussie : fichier et lignes E15 présents sur `main`, aucun motif de refus statique. Réserves identiques pour `modifier` / `publier` (relire avant de publier ; le fichier issu de `lire` contient des clés de réglages dont l'acceptation par l'API est [NV]). La qualification complète de v0.4.2-r relève de QUALYS et n'est pas revérifiée ici. Le retour arrière vers v0.4.2 est possible (candidat dans le périmètre).

### 6.3 Ouverture, jeu, fermeture d'une fenêtre

- Exécutable en principe après 12 bis : `lire`, deux lignes de « Paramètres » (`campagnes_ouvertes`, `ouvert_jusqu_au` avec décalage, 7 jours au plus), `modifier`, **relire**, `publier`, puis `campagne.ps1 -GoRef`.
- Le script ne vérifie pas que la campagne ouverte figure dans `campagne_enveloppe` ; la garde le fait (`campagne_sans_enveloppe`) : le vérifier avant d'ouvrir.
- En incident : `depublier` d'abord (aucun contrôle de contenu), puis la remise à neutre.
- Les constats d'exécution passent par `executions` / `execution` : « aucune ligne `tour` » se constate par l'absence du nœud « Inscrire registre » dans l'exécution ; la table elle-même n'est pas lisible.

### 6.4 Gestes que seul Kris peut faire

| Geste | Quand |
|---|---|
| Corriger la politique (jeton, table, credentials, cible, hôte, plafonds) | seulement sur refus E10, E12, E13, E14 ou E18 |
| Accepter le risque `callerPolicy` (C12-3, C-24.3) | avant 12 bis, sauf s'il est déjà acquis |
| Renommer et taguer `9RK9O2DbtINKm12l` | seulement si un retour arrière ou un rejeu v0.4.1 est voulu |
| Revérifier « Appels » (cibles de `WF`, credentials, conservation) | hors périmètre du script ; si ces workflows ont changé depuis le 30/11 |
| Rotation du jeton de campagne (credential et fichier, K6) | à la fin de la séance 2a puis tous les 30 jours au plus ; état [NV] |
| Rétablir l'ancien appelant par l'interface | seulement en cas d'échec sans autre issue |
| Éviter d'enregistrer l'appelant dans l'interface après 12 bis | risque de refus E19 |
| Rapporter le 4e credential (oui ou non) | confirmation D-114 |

Activer ou désactiver l'appelant et ouvrir une fenêtre ne demandent pas Kris.

## 7. Expurgation et exposition : à reprendre dans l'avis d'activation (SECURITY)

Constats par comptage et booléens ; aucune valeur n'a été affichée ni recopiée.

- [V] L'en-tête `x-nils-campagne` est expurgé dans chacune des exécutions ouvertes (1 occurrence, 1 expurgée sur 249153, 249154, 249157).
- [V] **`execution` laisse en clair** les en-têtes de la requête reçue `host`, `x-forwarded-host`, `x-forwarded-server` (noms d'hôte) et `x-real-ip`, `x-forwarded-for` (adresses IP) ; contrôlé sur 249157 et 249167.
- [V] Dans `webhookUrl`, la base est masquée mais **le chemin du webhook reste visible**.
- [V] **`lire`** rend le chemin du webhook (nécessaire à 12 bis.4) et les champs `shared` et `activeVersion.authors`, avec au moins une adresse de courriel de compte.
- Effet : un agent qui affiche ces sorties telles quelles enfreint C4. Mesure immédiate (mandat) : toujours capturer la sortie et n'en extraire que les champs utiles. Correction proposée : DEVOS étend l'expurgation (en-têtes d'hôte et d'adresse, chemin, métadonnées de compte), avec revue de SECURITY.
- Fichier hors dépôt à supprimer ou protéger après 12 bis : `C:\NILS\campagnes\n8n_travail\OPS-01H_appelant_lire.json` (il garde aussi la seule copie, faite par les agents, de l'état d'avant 12 bis).

## 8. Prochaine action proposée

1. ZEUS : vérifier C12-3 ; décider du retour arrière v0.4.1 ; faire corriger 12 bis.4 (nom) et 12 bis.5 (DEVOS ou ZEUS, hors qualification en cours).
2. SECURITY : avis d'activation avec les §1 (ordre de création de la clé), §3.1 (D-113), §7 (exposition).
3. Mandat d'écriture à HÉPHAÏSTOS, dans cet ordre : `depublier` l'appelant ; `creer` v0.4.2 ; `lire` ; `modifier` l'appelant (APP-3, campagnes fermées) ; **`lire` et contrôle des trois réglages** ; `publier` ; test (b) et simulation ; puis 12 ter.
