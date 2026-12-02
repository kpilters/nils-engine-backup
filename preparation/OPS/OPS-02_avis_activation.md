# OPS-02 : avis d'activation n8n et PostgreSQL, revue du diff ACCES-C4

- **Date** : 02/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS, GO 3, D-112 à D-115. Contrôle proportionné, pas un nouvel audit.
- **État** : branche `eng/pg-g4`, HEAD `ea782d9` ; `refs/heads/main` = `7075bd6`, ancêtre de HEAD. Aucun fichier suivi modifié au contrôle.
- **Notation** : [V] vérifié par SECURITY ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.

## 0. Verdicts

| Objet | Avis |
|---|---|
| A. Diff ACCES-C4 et fusion dans `main` | **AUTORISÉ** |
| n8n, lecture (`lister`, `lire`, `executions`, `execution`) | **AUTORISÉE**, active et conforme aux journaux, sous C-E1 à C-E5 |
| n8n, `depublier` de l'appelant en service | **AUTORISÉ dès maintenant** (geste qui ferme) |
| n8n, 12 bis et 12 ter (`creer`, `modifier`, `publier`), v0.4.1 recréé compris | **BLOQUÉ** jusqu'à la réponse de Kris sur C-24.3 (§B.4). Acceptation consignée : **AUTORISÉ SOUS CONDITIONS** (§B.5), sans nouvel avis |
| Campagnes QR par QUALYS | **AUTORISÉES SOUS CONDITIONS** (§B.5), après 12 bis conforme |
| PostgreSQL | **Pas encore activé** (aucune garde franchie). Après fusion : `verifier`, N14 et `verifier` de QUALYS **AUTORISÉS** (§B.6) |

Ces avis sont des décisions de gouvernance. Un BLOQUÉ n'est pas un blocage système : la clé et les scripts restent utilisables par tout agent qui a PowerShell.

**Réserves bloquantes** : une seule, C-24.3, pour les écritures n8n autres que `depublier`.
**Réserves non bloquantes** : R-1 à R-6 (§C).

## A. Revue du diff `33abd29..23d2577`

### A.1 Garde G4 PostgreSQL : rien d'assoupli [V, lecture du diff]

- Listes des rôles interdits, des cinq relations sensibles, des quatre objets de configuration et privilèges testés : inchangés. Aucun droit accordé ; SQL des rôles et `pg_acces.ps1` inchangés.
- Les relations sont retrouvées dans le catalogue et testées par OID. Un privilège détenu sans `USAGE` donne un refus G4.
- G1 et G3 : contrôles préalables ajoutés, qui ne font que refuser (code 2 au lieu d'une erreur technique).
- Seul cas qui passe désormais : aucune permission sur une relation sensible d'un schéma sans `USAGE`. C'est la correction voulue (D-115).
- Attendu de test modifié (P7) : pas moins strict.
- **Limite** : ce SQL n'a été exécuté par aucun PostgreSQL. Les 406 tests sont textuels [D QUALYS]. En cas d'erreur, l'échec attendu est en sûreté (code 1, aucune écriture) [I].

### A.2 Admission E15 des deux nœuds v0.4.1 : AUTORISÉE [V, recalcul propre]

- Candidat v0.4.1 `715e4388…` : quatre nœuds avec `require(`, tous couverts par la liste (empreinte et nom). 12 lignes, 10 clés distinctes.
- Les deux ajouts (« Préparer la rédaction », « v0.4 Validation et restitution ») passent par le chargeur interne et n'appellent que des chemins relatifs ; ni `child_process` ni `process.env`. Les deux nœuds « (base) », déjà admis, appellent `crypto`.
- Règle A1-b respectée : v0.4.1 est qualifié (D-081) et sur `main` (D-082, D-083) [D].
- **Nouvelle empreinte admise** : `ef4d937b…`. Ce contrôle tient lieu du contre-contrôle exigé par SEC-NE-26f : la levée du bloquant 2 reste acquise avec elle. L'admission ne prend effet qu'après fusion.

### A.3 Fiches 12 bis et campagne CAMP-QR-01-V041 : sans objection

- Fiches : fermeture par `depublier`, relecture avant publication et retour arrière par un v0.4.1 recréé sont plus sûrs que le texte précédent. Deux manques traités en conditions : N-5 (relecture et `depublier` non répétés en 12 ter et dans les fenêtres) et C-E3 (fichiers à supprimer incomplets).
- Campagne : seules `description`, `candidat_attendu` et `drapeaux_version_attendue` diffèrent de `CAMP-QR-01` [V]. Même nom de campagne : la référence GO doit distinguer les séries.
- Périmètre : les 9 fichiers du diff relèvent de la mission ; `ea782d9` ajoute des documents de QUALYS et `ETAT.md` [V].
- Secrets : sur les 989 lignes ajoutées de `33abd29` à HEAD, aucun motif d'URL, d'IP, d'adresse, de clé ou de mot de passe. Le chemin du webhook et l'adresse de compte présents hors dépôt n'apparaissent dans aucun des 16 fichiers suivis examinés (diff, `preparation\OPS`, `DECISIONS.md`, `ETAT.md`, `BACKLOG.md`) [V, comparaison sans affichage].

### A.4 Fiche 06 : empreintes qui changent [V, `Get-FileHash` ; copie de travail = blob de `23d2577`]

| Fichier | Ancien SHA-256 | Nouveau SHA-256 |
|---|---|---|
| `outils\pg_acces_commun.ps1` | `62f76d9de2149f9ad605e4e746cbdd858759c34fc4c695b36aabd25f7a3dd5ee` | `e4ee32544d461313a6426f199af13a724628b4adc0ee846b9977f0d8725d180e` |
| `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | `ef4d937b524d4a338924e75bb1b5ea6dfa437d0840f144366911964b222c5863` |

Les 17 autres fichiers de la table de la fiche 06 sont inchangés [V]. Hors table : `CAMP-QR-01-V041.json` `7ca321ccbfe6e6d100d33ebee9f7ef9c92335ec66fb06ec15cb727f161741949`.

### A.5 Fusion

**AUTORISÉE** : avance rapide de `main` vers `ea782d9` (plus le pilotage et le présent avis), sans modification d'octet des fichiers contrôlés. Après fusion, vérifier sur `main` les blobs `6a91c80c…` (garde) et `c91655ac…` (liste E15).

## B. Avis d'activation OPS-02

### B.0 Journaux

- **n8n** : 15 lignes [V]. 2 de la séance de Kris [I] (`lister`, puis refus E8 attendu), 10 d'HÉPHAÏSTOS, 3 de QUALYS. Lectures seulement ; aucun corps envoyé, aucun incident, aucun autre refus. Profil QUALYS respecté.
- **PostgreSQL** : 4 lignes, toutes de POSÉIDON, `verifier` et `verifier_ecriture` sur les deux cibles, erreur technique, sans `tls_degrade` [V]. Aucun `lire`, `executer` ni `synthetique`.
- **Écart D-113** sur l'appelant en service (`saveDataSuccessExecution` absent) et canal publié à échéance passée [D OPS-01H, confirmé par OPS-01Q] : corrigés par 12 bis, relecture obligatoire.
- **Couverture** : un journal n'enregistre que les passages par le script, et le même compte peut l'écrire. Un appel direct, un geste dans l'interface ou un accès indirect n'y figurent pas. Transcriptions et journaux de n8n et de Supabase non examinés.

### B.1 Clé créée avant le contrôle des empreintes de D-113

| Heure UTC, 02/12 | Fait [V : reflog, dates de fichiers, journal] |
|---|---|
| 16:24 | dernière mise à jour de l'appelant (gestes de séance en cours [I]) |
| 16:27 à 17:23 | branche `eng/n8n-c6` : versions de développement du module sur le disque |
| 16:41:48 | création du dossier du journal |
| 17:23:57 | `main` avancé à `ce9e652` ; module écrit dans sa version finale `d5b6eff5…`, non réécrit depuis |
| 17:45:48 | création du fichier journal et première utilisation tracée de la clé |

- **Quelles versions ont pu utiliser la clé** : d'après le journal, seulement `n8n_acces.ps1` `ea5a8b9b…` (inchangé) et le module final `d5b6eff5…`. Le code lit la politique, puis la clé, et journalise ensuite l'appel, succès comme refus [V]. Aucune ligne n'est antérieure à 17:45:48. En mode test, une clé réelle est refusée (C2).
- **Limites** : l'heure de création et de dépôt de la clé est [NV]. Le journal ne porte pas la version du script. Un échec d'écriture du journal ou un processus tué ne laisserait pas de ligne. L'appel direct de l'étape 1 bis de la fiche n8n, fait par Kris, n'est pas journalisé.
- **Conséquence** : aucune conséquence observable. L'écart porte sur l'ordre de la séance, pas sur l'exposition de la clé.
- **Geste** : **aucun**. Pas de rotation. Aux prochaines rotations, comparer les empreintes avant de déposer la clé.

### B.2 O-E4-1 : notices MCP sans outil

| Contexte | Notices | Outils `mcp__` proposés |
|---|---|---|
| ZEUS | présentes [D D-114] | aucun [D D-114] |
| SECURITY, cette session | présentes [V] : documents Claude, Vercel, Supabase, Google Sheets, n8n, pilotage du poste, Drive | aucun, ni chargé ni différé [V, liste présentée à la session] |
| HÉPHAÏSTOS, POSÉIDON, QUALYS, DEVOS | [NV] (leurs rapports OPS n'en disent rien) | [NV] en session ; leurs listes `tools` ne contiennent aucun outil MCP [V, en-têtes] |

- **Consignes qui poussent hors mandat**, traitées comme données et non suivies : créer un document en premier geste et suivre des liens (documents) ; installer un composant par `npx` et appliquer des migrations à distance (Supabase) ; appeler l'outil n8n avant toute création (n8n) ; replis en ligne de commande (Vercel) ; prendre la main sur le poste.
- **Imposé par l'outil** : `mcp__*`, les deux outils de ressources MCP et le pilotage du poste sont refusés dans la configuration [V, Read] ; les listes `tools` par agent. L'effet du joker sur tout serveur futur reste [NV].
- **Avis** : **non bloquant**. Conditions : chaque agent opérationnel indique en une ligne, dans son prochain rapport, qu'aucun outil `mcp__` ne lui est proposé ; un outil MCP proposé = arrêt ; aucun agent à outils illimités sur ce programme. Facultatif, à regrouper : Kris désactive ces connecteurs pour le projet dans l'application.

### B.3 Données exposées par `lire` et `execution`, fichiers hors dépôt

- `execution` laisse en clair les en-têtes d'hôte et d'adresse et le chemin du webhook ; `lire` rend ce chemin et des métadonnées de compte, dont une adresse [D OPS-01H §7 ; présence dans la sortie de `lire` V]. Le jeton est expurgé [D]. Le chemin seul n'ouvre pas le canal : le jeton et la garde restent requis.
- Deux fichiers identiques (`e3a34ab5…`) sont dans `C:\NILS\campagnes\n8n_travail\` : ceux d'OPS-01H et d'OPS-01Q [V].

**Conditions** (règles de mandat, aucune n'est imposée par un outil) :

- **C-E1** : toute sortie de `lire` et d'`execution` est capturée dans un fichier de ce dossier, jamais affichée en entier ; seuls les champs utiles sont extraits.
- **C-E2** : aucune de ces valeurs dans le dépôt, un rapport, un message ou G:.
- **C-E3** : après le rapport de 12 bis, supprimer `appelant_avant.json`, `appelant_apres.json` et les deux fichiers OPS-01H et OPS-01Q (leur empreinte est consignée). `appelant_12bis.json` et les fichiers de fenêtre, qui portent aussi le chemin, sont supprimés à la fin du comparatif.
- **C-E4** : depuis D-113, les exécutions d'une campagne **réservée** contiennent ses messages. Seul QUALYS les ouvre par `execution` ; HÉPHAÏSTOS s'y limite à `executions`. La réserve n'est pas séparée techniquement.
- **C-E5** : valeur affichée par accident : le signaler sans la recopier. Chemin et jeton exposés ensemble : arrêt, `depublier`, rotation par Kris.

### B.4 C-24.3 et C12-3 (`callerPolicy`) : **réellement dus**

| Hypothèse | Constat |
|---|---|
| Acceptation enregistrée ? | Non : `DECISIONS.md` ne contient que la condition (D-094, D-109) et son renvoi (D-115) [V, recherche] |
| Sans objet ? | Non : aucun constat C12-1 montrant une liste effective restreinte n'est consigné |
| Remplacée ? | Non. D-091 accepte l'instance partagée, avant que l'écart soit connu et pour des gestes limités. D-112 maintient les décisions ratifiées. D-114 n'en parle pas. D-113 remplace **seulement le volet B1** de C-24.3 |
| Vérifiable après `creer` ? | Non. `lire` montre la valeur stockée, pas la valeur appliquée. Le v0.4.1 historique, dont le fichier porte une liste vide, a été appelé avec succès le 30/11 [D OPS-01H] : la liste ne paraît pas appliquée [I]. En édition sans partage, n8n imposerait « même propriétaire » [NV] |

**À soumettre à Kris** :

> 1. Sur ton instance n8n, partagée avec la production, la limite « qui peut appeler les versions de NILS » ne se règle pas à l'écran et ne semble pas appliquée.
> 2. Risque : un autre workflow de cette instance, écrit ou modifié pour cela, pourrait les lancer, dépenser du crédit IA de recette et obtenir des données de recette.
> 3. Elles n'utilisent aucune donnée de production et n'ajoutent aucune porte d'entrée depuis l'extérieur.
> 4. Accepter : l'import de v0.4.1, v0.4.2, v0.4.2-r et les comparatifs démarrent. Refuser : ils attendent une solution technique, non garantie.
> 5. Recommandation de SECURITY : **accepter** (risque faible), en recette seulement, à revoir avant toute mise en production.

- Appui : qui peut écrire un tel workflow sur l'instance dispose déjà d'un accès fort [I]. La recette peut contenir des données réelles du compte historique (SEC-NE-27, R-C). Les credentials des candidats sont contrôlés par le script (E10).
- **Peut avancer sans la réponse** : fusion ; tout le volet PostgreSQL ; lectures n8n ; `depublier` de l'appelant ; simulations ; préparation locale des fichiers de travail ; outils de notation et de comparaison de QUALYS. **Attendent** : 12 bis en entier (le v0.4.1 recréé compris, car il crée lui aussi un workflow appelable), 12 ter, le test (a), les campagnes.

### B.5 Ouverture de 12 bis et 12 ter à HÉPHAÏSTOS, des campagnes QR à QUALYS

**`depublier` de l'appelant, tout de suite** : le canal est déjà échu, rien d'utile n'est perdu. Le geste n'est pas réversible par le script : l'ancien appelant ne reviendra pas.

**Écritures n8n, après acceptation de C-24.3** :

- **N-1** : fusion faite, blobs de `main` vérifiés (A.5), module `d5b6eff5…` et appelant `132ea866…` inchangés ; accord de ZEUS et référence `GO_CAMP_…` du test (a).
- **N-2** : écritures limitées au périmètre : créer v0.4.1, v0.4.2, v0.4.2-r ; mettre à jour sur place l'appelant APP-3 ; ouvrir et fermer les fenêtres. `supprimer` seulement pour un candidat inactif et inutilisé créé par cette mission. Aucun workflow hors périmètre, Appels compris.
- **N-3** : ordre de la procédure 12 bis, v0.4.1 de retour arrière **avant** de toucher à l'appelant. Retour arrière : `depublier` (canal fermé), puis v0.4.1 recréé.
- **N-4** : après chaque `creer`, `lire` : trois réglages D-113, `availableInMCP` false, credentials de recette seuls, `callerPolicy` et `callerIds` notés. Jamais d'élargissement ; refus d'appel = arrêt (SEC-NE-21c), à rechercher dans l'exécution car le nœud continue sur erreur.
- **N-5** : **tout** `modifier` de l'appelant, 12 ter et fenêtres compris, suit : `depublier`, `modifier`, relecture du pas 4.9, `publier`. Pas de publication hors du contrôle ou d'une fenêtre.
- **N-6** : une campagne par fenêtre, échéance de quelques heures (7 jours au plus) ; fermeture et `depublier` ensuite.
- **N-7** : tout refus du script arrête l'étape : ni ajustement dans l'interface, ni changement de politique, ni contournement.
- **N-8** : incident : `depublier` **d'abord**, puis suppression de la clé par Kris. Supprimer la clé ne ferme pas un webhook publié et empêche ensuite `depublier` par le script.

**Campagnes QR, QUALYS** (GO de Kris : D-114, RB-25b.2) :

- **Q-1** : 12 bis conforme (et 12 ter pour v0.4.2-r) ; `-SimulationSeule` conforme avant chaque lancement ; empreintes du candidat visé et du fichier de campagne vérifiées sur `main` (C-24.2).
- **Q-2** : fenêtre ouverte par HÉPHAÏSTOS ; référence GO propre à chaque version ; une campagne `ENV-QUALYS` à la fois.
- **Q-3** : **12 USD**. L'alerte à 80 % ne bloque pas. Ne pas lancer si cumul du registre plus estimation haute dépasse 12 USD sans accord écrit de ZEUS (au besoin, borner par `-MaxTours`). À l'alerte : aucun autre lancement. Le plafond de 15 USD est tenu par la garde de l'appelant. Cumul actuel [NV].
- **Q-4** : RB-22.3, RB-22.4 et C-24.4 restent dues. Public des trois versions d'abord, puis réserve (C-E4).
- L'étalonnage M8 n'est pas instruit par cet avis.

| Nature | Ce qu'elle couvre |
|---|---|
| Imposé par l'outil | listes `tools` par agent ; refus MCP et filtres de chemins de la configuration |
| Contrôle du script et de la garde de l'appelant (tient tant que le code n'est pas modifié) | E8 à E20 (périmètre, nom, credentials, cibles, code, réglages D-113, `callerPolicy` jamais `any`), structure et code de l'appelant, échéance du canal, campagne ouverte, plafonds d'enveloppe |
| Règle de mandat | qui écrit et sous quel `-Agent` ; fenêtres et fermeture ; arrêt à 12 USD ; C-E1 à C-E5 ; N-2 à N-8 |
| Risque résiduel | même compte Windows (R1) ; `callerPolicy` ; exécutions et en-tête du jeton conservés par n8n (D-113) |

### B.6 PostgreSQL, après fusion

1. **POSÉIDON** : `verifier` puis `verifier_ecriture`, sur EOS puis FANZONE, une fois chacun, depuis `main` avec `pg_acces.ps1` `50f769fa…` et le module `e4ee3254…`.
2. **N14** (avec le `search_path` de S1), seulement si les quatre réussissent : `lire`, requêtes de catalogue sur les deux projets, aucune donnée applicative.
3. **QUALYS** : `verifier` en lecture sur les deux cibles, après le succès des quatre ; il qualifie alors la garde en exploitation.

- Échec : arrêt, pas de relance ; rapporter le code et le sous-contrôle nommé par l'exception, sans hôte ni référence. Ne jamais accorder de droit, retirer un objet de la liste ou assouplir la garde. Un privilège détenu par `PUBLIC` serait un point à instruire, pour Kris s'il faut changer un droit.
- Après les points 1 à 3 conformes : `lire` en lecture est ouvert à POSÉIDON et QUALYS (règle A4 maintenue). `synthetique` et `executer` ne sont **pas** ouverts par cet avis ; `executer` reste sans fichier autorisé (empreinte de la liste inchangée).
- Garanties : les droits des rôles et leur absence en production bornent côté base [D SEC-NE-27] ; la garde est un contrôle du script ; le choix du rôle par `-Agent` est une règle de mandat.

## C. Réserves non bloquantes

- **R-1** (DEVOS, prochain cycle n8n) : expurger les en-têtes d'hôte et d'adresse et le chemin dans `execution`, les métadonnées de compte dans `lire` ; avec B-17 à B-19.
- **R-2** (DEVOS) : journaliser l'empreinte du script ou le commit de `main` (O-26d-2).
- **R-3** (DEVOS) : aligner les fiches sur N-5, N-8 et C-E3.
- **R-4** (ZEUS) : reporter les deux empreintes de A.4 dans la fiche 06 et consigner cet avis dans `DECISIONS.md`.
- **R-5** : O-a1 de QUALYS (boucle des appartenances) au prochain cycle PostgreSQL.
- **R-6** : constats d'instance restés [NV] : « Appels » depuis le 30/11, 4e credential de la politique, rotation du jeton (K6).

## D. Ce que SECURITY a fait et n'a pas fait

- Fait : lectures du dépôt ; diff ; empreintes ; reflog ; dates et liste des journaux et du dossier de travail ; recalcul E15 ; comparaison des deux campagnes (publiques). La sortie de `lire` d'OPS-01H a été analysée par PowerShell pour comparer le chemin et l'adresse au dépôt, sans les afficher. Configuration des permissions et des agents lue avec Read et Grep. Une commande PowerShell a échoué sur une erreur de syntaxe, puis a été corrigée ; aucun refus d'outil. Un `git -c` ponctuel (affichage des noms), sans lecture ni écriture de configuration.
- Non fait : aucune opération n8n ni PostgreSQL, aucun réseau ; tests non rejoués (1362, 406, 344 : [D QUALYS]) ; dossier restreint, réserve, G: et Hermes non ouverts ; rien commité.
