# SEC-GR-FINAL : avis final de SECURITY sur les scripts du lot A (B-c ; D-230, D-244)

03/12/2026. SECURITY, mandat ZEUS, doctrine MAINT-01. Local ; aucun accès n8n ni base. [V] vérifié ici ; [D] déclaré ; [H] hypothèse ; [NV] non vérifié.

## 1. Avis

| Objet | Avis |
|---|---|
| Gel des huit fichiers aux empreintes du §2 | **AUTORISÉ** |
| Fusion : commit au dépôt local (`main`) | **AUTORISÉ**, périmètre du §5 ; aucun envoi distant |
| Geste SQL de Kris : `GR_A_essai.sql` puis `GR_A_install.sql`, EOS Recette | **AUTORISÉ**, aux conditions du §3, jusqu'au 10/12/2026 inclus (GO GR-A) |
| `GR_A_retrait.sql` (Kris, sur anomalie) | **AUTORISÉ** à son empreinte (retour arrière du GO) |
| `GR_A_fermeture.sql` : exécution | **NON AUTORISÉE** à ce stade ; gel et commit comme proposition seulement. Si le retrait refuse : nouvel avis daté et accord de Kris |
| Après installation : fidélité `52f8fc25…e3a2` et L-2 figée `195090bd…8af` par `pg_acces.ps1 lire` | **AUTORISÉ** (O-2, `SEC-GR-REVUE` §2) ; B03 non passé |

La B-c de `SEC-GR-CHANTIER` est levée par cet avis dès que le commit est fait. B-d, B-e et B-f restent. Rien n'est autorisé en production ni pour MNÉMO.

## 2. Empreintes (SHA-256), recalculées une par une [V]

| Fichier (`preparation\GRAPHRAG\scripts\`) | SHA-256 | = `QUAL-GR-2` |
|---|---|---|
| `GR_A_essai.sql` | `fa12b1f69f23f28060e8a3e6e1ebc2b89cbd7b841a1c4db8f9043ecabbbd6cc3` | oui |
| `GR_A_install.sql` | `46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9` | oui |
| `GR_A_retrait.sql` | `8dad0083b89605238f3fd6d2b24a55e477b048285c7396dbb5f6d4c29710552a` | oui |
| `GR_A_fidelite.sql` | `52f8fc25d6d5696c6d9b225f85c280772b93b4e03ea85f7498f894fd5b75e3a2` | oui |
| `GR_A_fermeture.sql` | `df0542ab719cb14a14b00582f59f5aa0a4e8853f0c79fd1310882510bbfc428a` | oui |
| `generer_GR_A.ps1` | `e428d870b9a95e2966bb0f20eb527df61b0b037865044c4f19179a2fec8df8ff` | oui |
| `tests_statiques_GR_A.ps1` | `04ddd0b8cd22f14ac26a7571a5426d076955beeff71564a99665e9c5501ba95c` | oui |
| `GR_A_etat_L1.json` | `ccc9181b4103b5b4c7a846eab909a7234966a86326fb87b46e42e747758e94e7` | oui |

## 3. Conditions du geste SQL

1. Commit fait avant la séance ; Kris constate l'empreinte de chaque fichier juste avant de le copier.
2. Projet EOS Recette lu à l'écran ; essai d'abord ; installation seulement si le message d'essai exact s'affiche.
3. Script entier, non modifié, non découpé, en une exécution ; sans assistant de l'éditeur.
4. Toute erreur, tout autre résultat ou un état incertain : arrêt, sans relance.
5. Aucun chargement NPE dans le graphe pendant le chantier (E-2 : une seule écriture bloque le retrait).
6. O-5 reste due avant publication de `C8…` (credential `RnVmtAcnLn3TDf0f` relu). Publication non couverte ici.

## 4. Contrôles

| Contrôle | Constat |
|---|---|
| QUALYS (B-c, point 2) | accepté, aucun écart bloquant ; cinq JSON égaux à `GR-02` §4.5 ; 182 tests livrés et 163 + 19 contrôles indépendants sans échec [D `QUAL-GR-2`] |
| Ordres de l'installation (relevé par début de ligne) | tables, colonnes, index, RLS, retraits, politiques `SELECT`, `EXECUTE`, six fonctions, cinq déclencheurs `kg_*`, secteurs : couverts par O-3 [V] |
| Une transaction ; fins différentes | installation : `commit` puis message ; essai : retrait, retours, `rollback` puis message [V] |
| Essai, retrait inclus (relu de C3 à la fin) | suppressions bornées aux objets du lot, sans `CASCADE` ; `objectif_cellule` en lecture d'existence seule [V] |
| Ajouts depuis `SEC-GR-REVUE` | C3 refuse la lecture de `kg_historique`, `kg_ontologie`, `conseil_secteurs` au connecteur ; `note` chargée à NULL et contrôlée en C1 [V]. Mon point non bloquant 1 est traité |
| Fermeture | onze retraits au seul `n8n_recette_eos` [V ordres] |
| Secrets (motifs clés, jetons, mots de passe, chaînes de connexion, courriels, URL, IPv4 sur `scripts\` ; sans URL ni IPv4 sur les `.md` de `GRAPHRAG`) | 0 [V] |
| Chaînes hexadécimales de 24 caractères ou plus | installation : les neuf md5 attendus ; générateur et tests : md5 de données ; autres fichiers : comptes concordants (essai 12, retrait 3, fidélité 9), valeurs non relues une à une [V] |
| Fins de ligne | `.gitattributes` = `* -text` [V, Read] : le commit conserve les octets |

Non relus par moi ligne à ligne : données embarquées, corps des fonctions, générateur et tests finals.

## 5. Périmètre du commit

- **Couvert** : les huit fichiers de `preparation\GRAPHRAG\scripts\`, `GR-03_rapport.md`, `QUAL-GR.md`, `QUAL-GR-2.md`, `SEC-GR-FINAL.md`, `SEANCE_SQL_KRIS.md`, nommés un par un.
- **Non couvert** (hors de cet avis) : `.claude\` et ses copies, `etudes\ATLAS-E02`, `.worktrees\`. Pas de `git add -A` ni `git add .`. `DECISIONS.md` relève de ZEUS et n'a pas été examiné pour ce commit.
- Contenus de tiers (`pelz`, `devore`) et UUID de références présents dans les scripts : admis en Git local ; droits non vérifiés (réserve non bloquante maintenue).

## 6. Éditeur SQL et taille (environ 600 Ko)

Précautions utiles, reprises dans la fiche :
- copier par PowerShell en UTF-8 (une lecture sans `-Encoding UTF8` abîmerait les accents ; les empreintes C1 arrêteraient le script) ;
- vérifier la dernière ligne collée et le nombre de lignes (essai 20673, installation 20451) ;
- ne rien sélectionner avant d'exécuter [H : l'éditeur n'exécuterait que la sélection] ;
- fenêtre de confirmation possible pour opérations destructrices [H] : confirmer ; toute proposition de modifier le script (dont activer la RLS à sa place) se refuse ;
- refus pour la taille, blocage ou coupure : arrêt, aucun découpage sans nouvel avis. Après une coupure à l'installation, l'état se lit par la fidélité, pas par une relance ;
- l'éditeur peut garder la requête en brouillon dans le projet : ne pas la partager.

L'acceptation des 600 Ko, la durée et la syntaxe sont [NV] : l'essai annulé les éprouvera.

## 7. Réserves

**Bloquantes** : aucune sur le gel et le commit. Pour le geste SQL : le commit et les conditions 1 à 4 du §3.

**Non bloquantes**
1. Aucun PostgreSQL n'a exécuté ces scripts.
2. Fermeture non éprouvée.
3. RLS sous `n8n_recette_eos` établie seulement au banc.
4. `kg_exercice`, `kg_essai`, `kg_declaration` lus sans filtre par le connecteur : à revoir avant toute donnée réelle.
5. Rôle partagé : la restriction à `C8…` est un mandat.
6. L'enchaînement essai puis installation et la constatation des empreintes ne sont imposés par aucun outil.

## 8. Garanties, session, écarts

- **Imposé par un outil** : rien à ce jour en recette. Les gardes SQL sont du code de nos scripts, non éprouvé. **Mandat** : commit borné, déroulé de la séance, absence de chargement NPE. **Non contrôlé** : état actuel de la base et de n8n ; traces d'accès à Hermes ou aux corpus réservés (non examinées).
- **Session** : aucun outil `mcp__` parmi mes fonctions ; deux notices injectées (`claude-artifacts`, qui pousse à publier sans demande ; `computer-use`, pilotage du poste), hors mandat, non suivies.
- **Exécution** : aucun refus d'autorisation. Un motif de recherche rejeté pour syntaxe par l'outil (assertion non prise en charge), remplacé par un motif plus simple. `DECISIONS.md` et `GR_A_install.sql` trop gros pour une lecture entière : lus par parties ou par motifs. Un `git status` borné à `preparation/GRAPHRAG` et un `git log -1`. Aucune recherche depuis la racine, ni `git config`, ni accès aux chemins interdits ; recherche de noms bornée à `preparation`.
