# SEC-PUB-C8 : revue SECURITY de l'extension de `appels_publier.ps1` à `C8GrPyxjt2ZQcyGs`, avant fusion (GO GR-A, O-5 ; D-230, D-255)

03/12/2026. SECURITY, mandat ZEUS, doctrine MAINT-01. Local ; aucun accès n8n ni base. Arbre `.worktrees\pub-c8`, branche `eng/v2-pub-c8`, non commité. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| Outil étendu : conformité à O-5 et à la condition ajoutée (`SEC-GR-REVUE` §1) | **conforme sur le texte** |
| Commit sur `eng/v2-pub-c8`, périmètre du §6 | **AUTORISÉ** |
| Fusion locale sur `main` (O-1) | **AUTORISÉE**, aucun envoi distant |
| `-Mode lire -Cible C8GrPyxjt2ZQcyGs` après fusion (un GET, HÉPHAÏSTOS, mandat de ZEUS) | **AUTORISÉ** jusqu'au 10/12/2026 inclus |
| `-Mode ecrire` sur `C8…` (publication) | **NON AUTORISÉE par cet avis** : conditions du §5, puis avis daté nommant empreintes, `-GoRef` et `-EtatAttendu` |

Réserves bloquantes pour le commit et la fusion : **aucune**. Cet avis ne vaut que pour les empreintes du §2.

## 2. Empreintes (SHA-256), un appel par fichier [V]

| Fichier | SHA-256 | = `QUAL-PUB-C8-2` §1 |
|---|---|---|
| `outils\appels_publier.ps1` | `faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6` | oui |
| `outils\appels_publier_commun.ps1` | `1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550` | oui |
| `outils\APPELS_PUBLIER_LISEZMOI.md` | `00c29b61d997fcff17c102b7a85f26cf51e5eb812c06227ebe5d928a6f6b3f30` | oui |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` | `a9dece125692c9f2713de77d93c6cd6e02045afd1ee7675422f5e75c350724ef` | oui |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1` | `f54d5e264609540c754c4127521d1be6bc2b729cbc2e320298a95abd5c071dc7` | oui |
| `preparation\GRAPHRAG\GR-PUB-C8_rapport.md` | `9052b6a05fd4efa083218e2a5331f5225e9d884228c824d482b70fe87ad21ae8` | oui |
| `preparation\GRAPHRAG\QUAL-PUB-C8.md` | `e3767ea069d6ef4300d0d18ae0cd9758720c9b30df6b88ba887912dcd1817778` | oui |
| `preparation\GRAPHRAG\QUAL-PUB-C8-2.md` | `04cf8443ae3ec48d17e4d2713ef39d5c974c2327605b731b542bdd82c3be491b` | sans objet |
| `outils\appels_lire_commun.ps1` (chargé, non modifié) | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` | oui |
| `outils\n8n_acces_commun.ps1` (chargé, non modifié) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` | oui |

Fins de ligne : `.gitattributes` = `* -text` [V, Read] ; le commit conserve les octets. `git status` : quatre fichiers modifiés, quatre nouveaux, exactement l'inventaire de ZEUS [V]. `git diff --name-status HEAD main` sur `outils`, `preparation/AGENTS/appels` et les pièces nommées : aucune différence commitée [V].

## 3. Conformité (lecture du code et de la différence ; aucun test rejoué par moi)

| Exigence | Constat [V lecture] |
|---|---|
| Cible fixe | troisième identifiant en constante ; reverifiée au point unique d'écriture ; aucun paramètre d'URL ni de clé |
| Appelant `QsgMYbHgIoSNeYG2` seul | `callerPolicy` et `callerIds` forcés par `PUT`, relus après `PUT` et après publication |
| `availableInMCP` faux relu | égalité exacte exigée ; connecteur maintenu refusé sur `C8…` (P2, avant tout réseau) |
| Conservation coupée | les quatre réglages aux valeurs d'O-5, relus |
| Aucun autre déclencheur | contrôle par le nom, plus liste fermée de six types ; refus P6 avant écriture ; nœuds relus ensuite |
| Condition ajoutée : credential `RnVmtAcnLn3TDf0f` | exigé sur chaque nœud PostgreSQL et tout nœud portant `postgres`, au moins un ; contrôlé avant écriture, puis par comparaison des nœuds relus |
| Retour sans activation | `Invoke-PubliRetour` n'émet que `depublier` et `remplacer` ; `PUT` seulement sur cible relue non publiée |
| Fiches et mémoire | comportement inchangé |
| Deux lancements au plus, échéance du 10/12 | **non imposés par le code** : mandat |

Résultats des suites (117 et 77 sans échec), épreuves et mutations : [D `QUAL-PUB-C8-2`].

**Secrets** : recherche de motifs (jetons, clés, chaînes de connexion, clé privée, URL, courriels, IPv4, UUID) sur les huit fichiers : seules occurrences, le préfixe `https://` d'adresses fictives dans les deux suites (existante l.14 ; neuve l.16 et l.159) [V]. Les identifiants de workflows et de credential ne sont pas des secrets. Un motif ne prouve pas l'absence de tout secret.

## 4. Angles morts de la liste fermée (`QUAL-PUB-C8` §5)

La liste est **admise** : plus stricte qu'O-5, elle ferme par défaut. Elle ne dit rien de ce que font les nœuds admis.

| Angle mort | Jugement |
|---|---|
| `httpRequest` : destination et credential non contrôlés (un nœud pourrait appeler l'API n8n, un webhook d'un autre workflow, ou porter une clé de service) | hors outil : condition P-4 du §5 |
| `code` : paramètres libres, appel sortant possible [I] | idem |
| `postgres` : requête non contrôlée ; identifiant du credential, pas son contenu ni son rôle | requêtes : P-4. Rôle : B-b établie sur pièce ; un changement ultérieur du contenu ne serait pas détecté |
| `typeVersion`, paramètres, nœuds désactivés | couverts par la revue de l'état exact ; désactivé compté, plus strict |
| Réglages conservés à l'octet, dont `errorWorkflow` : un workflow d'erreur recevrait des éléments d'une exécution en échec hors de la conservation coupée [I] | P-4 |
| Clés en double (E14) | sans chemin d'ouverture relevé [I, accord avec QUALYS] |
| Conformité de la vraie définition à la liste | [D DEVOS, copie du 03/12], non contrôlée par QUALYS ni par moi ; recontrôlée par l'outil (P6) |

L'empreinte `-EtatAttendu` lie la publication à la définition relue : c'est ce qui rend ces angles morts maîtrisables par revue.

## 5. Conditions de publication de `C8…` (bloquantes pour `-Mode ecrire`)

| N° | Condition | État |
|---|---|---|
| P-1 | Commit et fusion faits ; sur `main`, les quatre lignes `outil … sha256=` en tête de sortie égales au §2 | à faire |
| P-2 | B-d, part outil : étendu, qualifié, relu | satisfaite dès P-1 |
| P-3 | B-d, part base : essai puis installation par Kris, fidélité et L-2 conformes (`SEC-GR-FINAL` §1 et §3) | non établi dans les pièces lues |
| P-4 | `lire` récent : `conditions_non_remplies=aucune` ; revue SECURITY de la définition correspondant à cette empreinte (copie de lecture autorisée par le mandat) : destinations et credentials des `httpRequest`, nœuds `code`, requêtes `postgres`, `errorWorkflow` | à faire |
| P-5 | Si O-4 modifie `C8…` : candidat qualifié et relu, appliqué avant P-4. Un type nouveau sera refusé tant que l'outil n'est pas requalifié et relu | à décider |
| P-6 | Avis SECURITY daté nommant empreintes, `-GoRef`, `-EtatAttendu` ; GO de ZEUS ; HÉPHAÏSTOS seul ; aucune modification ni campagne concurrente sur `C8…` | à faire |
| P-7 | Au plus deux lancements `ecrire` (tout lancement ayant consommé une `-GoRef` compte) ; le second après correction et nouvel avis, `-RelanceKris` renvoyant à GR-A (D-230) ; un troisième exige un nouvel accord de Kris ; rien après le 10/12/2026 hors retour arrière | mandat |
| P-8 | Connecteur non relu à faux, code différent de 0, ou refus : arrêt (K-e, doctrine §3) | mandat |

Après publication, avant le premier appel : revue des réglages et journaux autorisés (`SEC-GR-CHANTIER` §4.9, §5.5). B-e (anti-recopie, `cc2.sources`) et le sort d'APP-4 sur `main` (D-247, D-252 P-0) restent bloquants pour les tours ou fenêtres qu'ils visent ; ils ne sont pas levés ici.

## 6. Périmètre du commit

- **Couvert**, nommés un par un (neuf) : les huit premiers fichiers du §2 et `preparation\GRAPHRAG\SEC-PUB-C8.md`.
- **Non couvert** : tout autre chemin, dont `.claude\` et ses copies, `.worktrees\`, `etudes\ATLAS-E02`, `DECISIONS.md` (ZEUS, non examiné pour ce commit). Pas de `git add -A` ni `git add .`.
- Fusion : si `main` a avancé, fusion ordinaire sans résolution manuelle sur ces fichiers ; tout conflit : arrêt. Retour arrière : annulation locale du commit.

## 7. Réserves non bloquantes

1. Aucun comportement réel de n8n vérifié (`PUT` sur `C8…`, `activate`, réglages ajoutés ou fusionnés par l'instance). Les cas décrits vont vers le refus ou le code 4.
2. La publication précède sa relecture : brève exposition possible en cas d'écart, close par la dépublication si elle réussit ; code 4 `NON_CONFIRME` : la cible peut rester publiée.
3. Le retour et `restaurer` rétablissent les réglages antérieurs, plus ouverts (connecteur, conservation, politique), sur une cible non publiée.
4. Le `PUT` recopie la définition lue : une modification faite à l'écran entre la lecture et le `PUT` serait écrasée.
5. « Appels », appelant unique, garde `availableInMCP` (`SEC-GR-CHANTIER` §1) ; effet réel [NV] ; K-c reste facultatif.
6. La conservation coupée sur `C8…` n'efface pas ses contenus des exécutions parentes ; contenus de tiers : droits non vérifiés.
7. L'outil change pour les trois cibles : tout avis antérieur nommant ses anciennes empreintes ne vaut pas pour un nouveau lancement sur les fiches ou la mémoire.
8. Notice §1 : la liste des conditions avant lancement date de V2-PUB (dont « écriture D ») ; pour `C8…`, le §5 ci-dessus la complète.

## 8. Garanties, session, écarts

- **Imposé par un outil** : aucun refus rencontré ; rien d'établi à distance. **Code de l'outil** (contournable par qui peut le modifier ou appeler l'API autrement) : cibles, verbes, préalables, relectures, retour. **Mandat** : acteur, nombre, échéance, ordre, revue de la définition. **Non contrôlé** : état actuel de n8n et de la base ; traces d'accès à Hermes ou aux corpus réservés (non examinées).
- **Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices injectées : `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste), hors mandat, non suivies.
- **Écarts de SECURITY** (non bloquants) : un listage par `Glob` du sous-dossier `outils` de l'arbre (récursif, noms seulement) et une recherche de noms `SEC*` dans `preparation\GRAPHRAG`, alors que le mandat excluait les commandes d'inventaire et que l'inventaire était fourni. Rien d'interdit ouvert.
- **Exécution** : `git status` et deux `git diff` sur l'arbre ; dix appels `Get-FileHash`. Une lecture entière de `DECISIONS.md` rejetée pour sa taille, puis lue par recherche et par partie. Pas de `git config`, pas de commit, aucun accès à n8n, `C:\NILS\apports`, G:, Hermes, `etudes\ATLAS-E02`, dossier restreint. Aucun secret affiché.
