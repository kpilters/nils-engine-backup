# SEC-GR-P4 : revue P-4 de la définition écrite de `C8GrPyxjt2ZQcyGs` (GO GR-A ; D-230, D-289)

03/12/2026. SECURITY, mandat ZEUS, doctrine MAINT-01. Local : aucun appel n8n, aucun script d'accès lancé ni chargé, aucune clé lue, aucun commit. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| (a) P-4 se conclut sans nouvelle lecture | **oui**, par déduction (§2), avec les limites du §4 |
| **P-4** (`SEC-PUB-C8` §5), état `1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3` | **SATISFAITE** ; réserve bloquante : aucune |
| (b) autre copie de lecture | non nécessaire ; aucun lancement désigné ni autorisé ici |
| Publication (`-Mode ecrire`) | **NON AUTORISÉE par cet avis** : P-3 et P-6 manquent |

Cet avis ne vaut que pour cet état. Tout autre état le rend caduc. La valeur exacte de l'état finit par `faa3`.

## 2. Chaîne de preuve

| N° | Maillon | Nature |
|---|---|---|
| 1 | Copie antérieure `lecture_20261203T010551466Z\C8GrPyxjt2ZQcyGs.json`, SHA-256 `41540bbcbf622d5b139e9ee07665e6c9413e3bbd7cc400b8daa1e97ada1550c6` | [V] |
| 2 | Empreinte d'état recalculée sur cette copie : `6f677736bf76cb5a24a4b33713ffd864364d9b538e6041446a925ff9dc60f146`, **égale** à l'état lu sur l'instance avant écriture (`GR-LIRE-C8`, `GR-ECR1` lancements 1 et 2). La copie est donc la définition d'avant écriture sur les huit champs couverts. La réserve [NV] de `SEC-GR-S2` §6.1 est levée pour ces champs | calcul [V] ; état distant [D] |
| 3 | Fichiers des deux codes livrés : `275ad9e2…6676` (CC-1), `6444a4b2…5314` (CC-2) ; codes « avant » de la copie : `dfd8259d…8448`, `048ee8c4…57be` | [V] |
| 4 | Outil d'écriture (`c8_noeuds_commun.ps1` `6e281828…c3c4`) : corps tiré de la lecture directe, seuls les deux `jsCode` remplacés ; relecture comparée sur nœuds, nom, liaisons, réglages, archivage, étiquettes, inactivité, données épinglées et statiques | code [V lecture] |
| 5 | Écriture code 0 `ECRITURE CONFIRMEE`, état après `1b13e9c8…faa3` ; observation puis `lire` : même état, `publie=non`, `conditions_non_remplies=aucune` | [D `GR-ECR1`, `GR-LIRE-C8-2`] |
| 6 | Définition sous `1b13e9c8…faa3` = copie antérieure avec les deux `jsCode` livrés, au changement de version près | [I] |

Limite du calcul : l'empreinte d'après **n'est pas reproduite** localement. La copie avec les deux codes substitués et l'ancien `versionId` donne `29e2d223e94f9666d28ba417ca5e8c63eae2408746484d3094f8ec0e6a817ea9` [V] ; le nouveau `versionId` n'est dans aucune pièce lue. L'égalité du reste repose sur le maillon 4 et le code de sortie rapporté, non sur mon calcul.

Méthode : fonctions pures de canonisation recopiées dans `scratchpad\secp4\etat.ps1` ; aucun module d'accès chargé. L'égalité du maillon 2 éprouve cette recopie.

Autres empreintes recalculées [V], égales à `SEC-PUB-C8` §2 : `appels_publier.ps1` `faea36fc…28a6`, `appels_publier_commun.ps1` `10477854…d550`, `appels_lire_commun.ps1` `faf31311…1e5d`, `n8n_acces_commun.ps1` `d86ca5b6…6f78`.

## 3. Revue de la définition (copie, avec les codes livrés) [V lecture]

Dix nœuds : un `executeWorkflowTrigger`, trois `code`, deux `if`, un `httpRequest`, deux `postgres`, une note. Aucun désactivé. Seul déclencheur : l'appel par un autre workflow.

| Objet P-4 | Constat | Jugement |
|---|---|---|
| `httpRequest` « Embedding question » (unique) | `POST https://api.openai.com/v1/embeddings`, adresse littérale ; credential `openAiApi` `WSQpdzVhUBRiXYDs` ; corps : modèle fixe et la seule question ; aucun en-tête saisi ; délai 10 s | admis |
| Atteignabilité | seule entrée : « Garde budget (embedding) », dont `RECHERCHE_RECETTE_ACTIVE = false` lève une erreur sans condition, sans `onError` sur ce nœud | appel et requête de recherche inatteignables par les liaisons [I] |
| `code` : CC-1, CC-2 (lus en entier), garde budget | aucun appel réseau, `require`, accès à l'environnement ni `helpers` ; lectures des seules entrées et de nœuds du même workflow | admis |
| `postgres` « Lire EOS » | credential `RnVmtAcnLn3TDf0f` ; requête = `{{ $json.sql }}`, paramètres = `{{ $json.params }}` ; l'élément vient de CC-1 par les deux `if` ; le texte SQL y est fait de constantes, chacune précédée de `set transaction read only;` ; les valeurs de l'appelant passent en paramètres, contrôlées par CC-1 | admis ; réserve R-1 |
| `postgres` « Recherche (lecture seule) » | même credential ; requête constante en lecture seule, paramétrée | admis ; inatteignable aujourd'hui |
| `errorWorkflow` | **absent** ; réglages : `executionOrder`, `availableInMCP`, `saveDataSuccessExecution`, `executionTimeout` (30), `callerPolicy` | admis |
| Liaisons | de type `main` seul, entre ces nœuds | admis |

Réglages encore ouverts (connecteur, conservation des succès, politique par propriétaire) : fermés et relus par l'outil de publication (`SEC-PUB-C8` §3).

## 4. Ce que cette revue ne couvre pas

1. Champs hors de l'empreinte et non envoyés : description, `meta`, partage et projet propriétaire, historique des versions : préservation et contenu [NV]. Les étiquettes ont été comparées à l'écriture seulement ; données épinglées et statiques vides à l'écriture et au `lire` [D]. Aucun de ces champs n'est un objet de P-4.
2. Contenu des credentials, clé OpenAI visée, droits du rôle PostgreSQL, corps des fonctions appelées : non lus. Les droits et la base relèvent de P-3 (B-b établie sur pièce).
3. État de l'instance après le `lire` : seul `-EtatAttendu`, à la publication, le contrôle.
4. Comportement à l'exécution des codes et des nœuds (dont la transaction réellement ouverte par le nœud `postgres`) : [NV].
5. Texte de la note adhésive : non revu (non exécuté). Pas de nouvelle recherche de secrets sur la définition entière ; les outils la contrôlent à la copie et avant écriture [D]. Un motif ne prouve pas l'absence de tout secret.

## 5. Réserves non bloquantes

- R-1 : le texte SQL de « Lire EOS » est dynamique. Toute modification de CC-1 ou des liaisons amont impose une nouvelle revue ; la barrière effective reste le rôle en base.
- R-2 : réactiver la recherche (drapeau de la garde) ouvre un appel payant vers un tiers avec la question de l'appelant : nouvelle revue avant.
- R-3 : les réserves de `SEC-GR-S2` §3 et §6 (dont `trace.erreur`) et de `SEC-PUB-C8` §7 demeurent.

## 6. P-1 à P-8

| N° | État au 03/12 |
|---|---|
| P-1 | satisfaite : fusion faite ; quatre lignes `outil … sha256=` égales au §2 (`GR-LIRE-C8-2`) [D] ; fichiers égaux [V] ; à revoir sur la sortie de publication |
| P-2 | satisfaite |
| P-3 | **non satisfaite** d'après D-289 : séance SQL de Kris puis fidélité et L-2 restent à faire |
| P-4 | **satisfaite** par le présent avis, pour `1b13e9c8…faa3` |
| P-5 | satisfaite : correction O-4 qualifiée (`QUAL-GR-D1`, `QUAL-GR-D4`) [D], revue (`SEC-GR-S2`, `SEC-GR-D4`), écrite avant la présente revue ; aucun type refusé au `lire` [D] |
| P-6 | **à faire** |
| P-7 | à tenir (mandat) ; aucun lancement de publication rapporté dans les pièces lues |
| P-8 | à tenir (mandat) |

## 7. Reste avant publication

1. Kris : essai puis installation SQL aux conditions de `SEC-GR-FINAL` §3, jusqu'au 10/12 inclus.
2. HÉPHAÏSTOS, sous mandat : fidélité `52f8fc25…e3a2` et L-2 figée `195090bd…8af` par `pg_acces.ps1 lire` (`SEC-GR-FINAL` §1) ; écart : arrêt.
3. Aucune modification ni campagne concurrente sur `C8…`. Un `lire` juste avant P-6 est déjà couvert par `SEC-PUB-C8` §1 ; état attendu `1b13e9c8…faa3`.
4. Avis P-6 daté (empreintes, `-GoRef`, `-EtatAttendu`), GO de ZEUS, lancement par HÉPHAÏSTOS seul.
5. Après publication, avant le premier appel : revue des réglages et journaux autorisés. B-e et le sort d'APP-4 (`SEC-PUB-C8` §5) restent bloquants pour les tours ou fenêtres qu'ils visent ; non réexaminés.

## 8. Garanties, session, écarts

- **Imposé par un outil** : aucun refus rencontré ; rien d'établi à distance. **Code des outils** : égalité `-EtatAttendu`, relectures. **Mandat** : acteur, ordre, échéance, absence de concurrence. **Non contrôlé** : état actuel de n8n et de la base, traces d'accès à Hermes ou aux corpus réservés (non examinées).
- **Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices injectées, `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Hors inventaire** (non bloquant) : `c8_noeuds_commun.ps1` lu, extraits de `n8n_acces_commun.ps1`, `appels_publier_commun.ps1` (début), recherches et extraits dans `DECISIONS.md` et `SEC-GR-FINAL.md`.
- **Exécution** : huit `Get-FileHash`, un par appel ; deux scripts PowerShell dans `scratchpad\secp4\` (`etat.ps1`, `voir.ps1`), lecture de la copie seule ; Node non utilisé ; pas de `git`. La sauvegarde de `GR-ECR1` n'a pas été ouverte. Aucun accès à G:, Hermes, `etudes\ATLAS-E02`, dossier restreint, corpus réservés, `_qualys`. Aucun secret ni contenu du graphe reproduit.
