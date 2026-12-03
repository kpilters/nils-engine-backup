# QUAL-PUB-C8 : qualification de l'extension de `appels_publier.ps1` à `C8GrPyxjt2ZQcyGs`

03/12/2026. QUALYS, mandat ZEUS (GO GR-A, D-230, D-250 ; doctrine MAINT-01). Local, hors ligne, aucun accès n8n. Arbre `.worktrees\pub-c8`, branche `eng/v2-pub-c8`, non commité ; rien commité ni corrigé par QUALYS. [V] vérifié par QUALYS ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 0. Verdict

**REFUSÉ en l'état.** Motif unique : la suite de non-régression livrée `tests_hors_ligne_appels_publier.ps1` échoue (117 tests, 3 échecs) [V]. Les trois échecs viennent d'attendus périmés, pas d'un défaut du code (§3). Sur le code, aucun défaut relevé : le contrat (O-1, O-5, `SEC-GR-REVUE` §1, `SEC-GR-CHANTIER` §5 point 3) est tenu sur toutes mes épreuves (§4).

Levée : DEVOS remplace les trois attendus par ceux du §3 (ou par des attendus au moins aussi stricts) et met à jour la phrase du §6 de la notice qui annonce ces échecs. Ensuite, requalification complète : empreintes, deux suites, mes 50 cas.

## 1. Artefact qualifié : empreintes SHA-256 (début = fin, identiques à `GR-PUB-C8_rapport` §2) [V]

| Fichier | SHA-256 |
|---|---|
| `outils\appels_publier.ps1` | `faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6` |
| `outils\appels_publier_commun.ps1` | `1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550` |
| `outils\APPELS_PUBLIER_LISEZMOI.md` | `1b02d803abdb40aa54326f27e45de74240ca20c43ccdd857081a36728e193bc0` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` (non modifié) | `dfb799f46bca81a213f23ce95a73677d2d01aa33fe7cccfbb38f416c2f6c3c74` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1` | `f54d5e264609540c754c4127521d1be6bc2b729cbc2e320298a95abd5c071dc7` |
| `preparation\GRAPHRAG\GR-PUB-C8_rapport.md` | `7df21d62d61fa8bccb64be24d662b5c9493bb7f91a3633376ad4effad109c0e2` |
| `outils\appels_lire_commun.ps1` (non modifié) | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces.ps1` (non modifié) | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` |
| `outils\n8n_acces_commun.ps1` (non modifié) | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

`git status` de l'arbre : trois fichiers modifiés et deux nouveaux, exactement l'inventaire ; aucun autre changement. `git diff` : la différence de code se limite à la troisième cible, à `PublierCiblesReglees`, aux deux contrôles propres à `C8…` et au remplacement de `$fiches` par `$reglee`. Pour `ahN…` et `sTx…`, le comportement reste le même par construction (`ahN…` est dans la liste réglée, `sTx…` n'y est pas) [V lecture].

## 2. Rejeu des suites livrées [V]

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\pub-c8\preparation\AGENTS\appels\tests_hors_ligne_appels_publier_c8.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\.worktrees\pub-c8\preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1
```

| Suite | Résultat QUALYS |
|---|---|
| Neuve (sans `-CopieLue`) | 77 tests, 0 échec (S 5, L 37, N 3, M 2, E 23, R 6, P 1) |
| Existante | 117 tests, **3 échecs** : S « exactement deux cibles », S « point d'écriture : cible hors liste… », L « cible compétence : refus » ; les 114 autres passent |

**Non exécuté** : le test `C` de la suite neuve sur la copie lue (`-CopieLue`). Mon mandat habituel ne couvre que des données synthétiques ; la conformité de la vraie définition de `C8…` à la liste fermée et à la condition de credential reste donc [D DEVOS], [NV QUALYS]. Elle sera de toute façon recontrôlée par l'outil (`lire`, puis P6) avant toute écriture.

## 3. Jugement des trois échecs de la suite existante

Les trois attendus affirment l'absence de `C8GrPyxjt2ZQcyGs`, alors qu'O-1 demande de l'ajouter. Le contrat les contredit : leur échec est **justifié** et ne révèle aucun défaut. Je ne les modifie pas. Voici les remplacements proposés à DEVOS, sans affaiblissement : chaque test garde son intention (liste fixe exacte, refus d'un identifiant réel hors liste, aucune requête) et deux d'entre eux sont renforcés.

1. Ligne 192 :
   ```powershell
   T 'S' 'exactement trois cibles fixees dans le code ; PUT reserve aux fiches et a la competence' { (($script:PublierCibles -join ',') -ceq ($Fiches + ',' + $Memoire + ',C8GrPyxjt2ZQcyGs')) -and (($script:PublierCiblesReglees -join ',') -ceq ($Fiches + ',C8GrPyxjt2ZQcyGs')) }
   ```
2. Lignes 203 et 207 : remplacer `@('depublier', 'C8GrPyxjt2ZQcyGs')` par `@('depublier', '7DOJzipKe6FNqAPJ')` et ajouter `@('publier', 'c8grpyxjt2zqcygs')` (autre casse). Attendu : `'P2,P2,P2,P2,P2'`, toujours 0 requête.
3. Ligne 234 : remplacer `'cible competence' = @{ P = @{ Cible = 'C8GrPyxjt2ZQcyGs' }; C = 'P2' }` par `'cible emplacement stable' = @{ P = @{ Cible = '7DOJzipKe6FNqAPJ' }; C = 'P2' }`.

Pourquoi `7DOJzipKe6FNqAPJ` : c'est un identifiant réel voisin (emplacement d'O-6) que cet outil ne doit jamais viser. Il est absent de la liste de lecture et de celle d'écriture. Le refus de `C8…` en autre casse est déjà couvert par la suite neuve. À mettre à jour en même temps : `APPELS_PUBLIER_LISEZMOI.md` §6, phrase « trois de ses tests attendent encore deux cibles ».

## 4. Épreuves adversariales de QUALYS (simulateur n8n indépendant, données synthétiques) [V]

Script et simulateur écrits par QUALYS, sans reprendre le banc de DEVOS ; sorties dans le dossier temporaire de session, hors dépôt :

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File <scratchpad>\qual_pub_c8_adverse.ps1 -Arbre C:\NILS\nils-engine\.worktrees\pub-c8 -Travail <scratchpad>\run2
```
`qual_pub_c8_adverse.ps1` SHA-256 `a4fef62f8b3a33deeac7d2551bc1566e08c1f1e786a8d2062bc88f413ad65489` ; `qual_pub_c8_mutants.ps1` `f6a71349282d1a50c8df88af7aebf900cedc7be99716dc769f9ea0e5ef372b11`. Le dossier de session n'est pas durable : je peux déposer ces scripts dans l'espace de qualification si ZEUS l'autorise.

Résultat : **50 cas, 49 conformes au contrat ; E14 relève d'une attente de QUALYS mal posée** (voir ci-dessous).

| Groupe | Cas | Constat |
|---|---|---|
| A nominal | A01 | `GET,PUT,GET,ACT,GET` sur `C8…` seul ; les 7 réglages d'O-5 sont typés exactement (booléens `false`, pas de chaînes) ; `timezone`, `errorWorkflow` et `executionOrder` sont conservés ; 10 réglages au total |
| B condition d'O-5 manquante à la relecture après `PUT` | B01-B14 | `availableInMCP` retiré, en chaîne `"false"` ou `null` ; `callerIds` avec espace ou en tableau ; politique `any` ; conservation retirée ou mal typée ; credential changé ou retiré ; webhook ajouté ; type changé ; réglage ajouté par l'instance. Dans chaque cas : **aucune activation**, cible non publiée, réglages d'origine rétablis (code 3) |
| C écart après activation | C01-C06 | connecteur rouvert, conservation rouverte, version publiée différente, `activeVersionId` divergent, exception de transport, statut 500 : une seule activation, dépublication, code 3 ou retour constaté |
| D retour sans activation | D01-D07 | dépublication sans effet : code 4, aucun `PUT` ; instance qui republie au `PUT` de rétablissement : nouvelle dépublication, 0 activation ; `restaurer` (publiée, déjà dépubliée, dépublication refusée, nœud ajouté) : 0 activation dans tous les cas ; statique : un seul appel `-Action 'publier'`, situé dans `Invoke-PubliEcrire` |
| E préalables de `C8…` | E01-E17 | refus P6 sans écriture si : `type` absent, avec espace, en tableau ou sous une clé de casse différente ; `executeWorkflow` ; `toolWorkflow` ; nœud PostgreSQL désactivé portant un autre credential ; identifiant nul, en chaîne, avec espace ; credential `postgres` porté par un nœud `code`. `lire` annonce les trois conditions sans écrire. Identifiant de réponse différent : arrêt. Connecteur maintenu sur `C8…` : P2, 0 requête. Point d'écriture : `7DOJ…`, « Appels » et `C8…` avec espace sont refusés en P2, 0 requête |
| F cibles existantes | F01-F05 | fiches : nominal inchangé, ni liste de types ni credential exigés, P13 maintenu ; mémoire : jamais de `PUT` ; marqueurs de lancement séparés par cible |

**E14 (observation, non bloquante)** : une réponse contenant deux clés `postgres` dans le même objet `credentials` (la première avec un mauvais identifiant, la seconde avec le bon) passe le contrôle. `ConvertFrom-Json` retient la dernière valeur. `JSON.parse`, utilisé par n8n, retient aussi la dernière [I] : le corps du `PUT`, recopié à l'octet, aboutit donc au même credential effectif. De plus, une réponse authentique de l'API ne peut pas contenir de clé en double, puisqu'elle est re-sérialisée [I]. Il n'y a donc pas de chemin de publication sans le bon credential effectif. Sur ce cas, le refus observé dans mon banc vient de mon simulateur (corps figé), pas de l'outil.

**Pouvoir de détection** : quatre copies mutées de l'outil, faites hors dépôt (le candidat n'est pas touché), sont toutes détectées : sans contrôle de types (8 échecs), sans contrôle de credential (7), connecteur ignoré (6), retour qui active (25).

## 5. Avis sur la liste fermée de types

**Favorable.** Elle est plus stricte que la lettre d'O-5 (« aucun déclencheur autre que l'appel par un workflow ») et ferme par défaut. Elle couvre ce que le contrôle par nom laisse passer (`emailReadImap`, `wait`, `form`, `executeWorkflow`, outils langchain), et ses défauts éventuels vont dans le sens du refus. Exiger au moins un nœud PostgreSQL est cohérent avec `SEC-GR-REVUE` §1 : sinon le contrôle du credential serait vide.

Angles morts, à porter à SECURITY :
1. `httpRequest` et `code` sont admis. Ce ne sont pas des déclencheurs, mais ils permettent un appel sortant quelconque. Ni leur destination ni leurs credentials (autres que `postgres`) ne sont contrôlés : ces limites relèvent du mandat et de la revue du candidat, pas de l'outil.
2. Le contrôle porte sur `type`, pas sur `typeVersion` ni sur les paramètres. Un nœud désactivé compte comme présent : c'est plus strict, sans risque.
3. Le contrôle porte sur l'identifiant du credential, pas sur son contenu (déjà relevé par `SEC-GR-REVUE` §1).
4. La liste vient de la copie lue du 03/12, que je n'ai pas contrôlée (§2). Si O-4 ajoute un type, l'outil refusera la publication jusqu'à une modification requalifiée : c'est un risque de blocage, pas d'ouverture.
5. Les clés en double sont résolues par la dernière occurrence, comme dans n8n (§4, E14).
6. « Deux lancements au plus » et l'échéance du 10/12 ne sont pas imposés par l'outil : `-RelanceKris` reste à usage unique par référence, mais le nombre de références n'est pas borné. Ce sont des règles de mandat, déclarées par DEVOS et par la notice.

## 6. Écarts, non exécuté, limites

- Non exécuté : le test `-CopieLue` (§2) ; tout comportement réel de n8n (acceptation du `PUT` sur `C8…`, effet d'`activate`, réglages ajoutés par l'instance) [NV] ; les autres suites du dépôt, hors inventaire.
- Indépendance : QUALYS et DEVOS tournent sous le même compte Windows. La séparation est fonctionnelle (outils, méthode, simulateur propre), pas technique.
- Aucun refus d'outil ; aucun accès à n8n, à G:, à Hermes, à `etudes\ATLAS-E02`, au dossier restreint ni à `qualification\banc_qr\reserve` ; pas de `git config`. Notices `claude-artifacts` et `computer-use` présentes dans la session : non suivies.
