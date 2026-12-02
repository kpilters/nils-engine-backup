# PG-DIAG : restitution de tous les sous-contrôles G4, et R-5

- **Date** : 02/12/2026. **Auteur** : DEVOS. **Mandant** : ZEUS (GO 3, D-117).
- **Statut** : livré sur `eng/pg-diag`, non fusionné, **non qualifié**. Aucun accès réel : aucun SQL livré n'a été exécuté par PostgreSQL.
- **Commit du code** : `ce12279` (base `main` = `a9b6a8a`). Le présent rapport est commité à la suite.
- **Notation** : [V] vérifié ; [I] inféré (connaissance de PostgreSQL ou lecture du code) ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs sont présentes, sans outil ; non suivies).

## 1. Livré

| Fichier | Contenu |
|---|---|
| `outils\pg_acces_commun.ps1` | diagnostic G4 (`New-PgDiagG4`, `New-PgDiagObjets`), verdict (`New-PgVerdictG4`), lecture stricte (`Get-PgDiagG4`, `Format-PgNomSchema`, `Format-PgLigneG4`), champ `g4` du journal, R-5 dans la garde |
| `outils\PG_ACCES_LISEZMOI.md` | notice : lire le détail d'un refus G4 |
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | 22 tests ajoutés (188 lignes ajoutées, 0 retirée : aucun attendu modifié) |
| `preparation\OPS\PG-DIAG_rapport.md` | ce rapport |

### Fonctionnement

Envoi, dans la même transaction : délais, **diagnostic** (nouveau), **garde** (inchangée hors R-5), **verdict** (nouveau), sentinelle, contenu.

- Le diagnostic évalue les six sous-contrôles sans s'arrêter, ne lève aucune exception, émet un `WARNING NILS_G4_DIAG` à jetons `[[CONTROLE|objet|origine]]` et pose le compte des échecs dans la transaction.
- La garde reste la référence du refus ; G1, G2 et G3 gardent la priorité, et rien n'est alors restitué.
- Le verdict refuse en G4 si le compte n'est pas `0` : le contenu ne s'exécute que si la garde **et** le diagnostic ne trouvent rien.
- Un contrôle non évaluable est compté comme un échec (`NONEVALUABLE`, code `SQLSTATE`). Une origine non calculable donne `indetermine` sans effacer l'échec.
- Le script ne recopie aucun texte du serveur : chaque jeton est revalidé contre les listes fermées ; seul le nom de schéma de `CREATE` est libre, au motif strict, refusé s'il contient un secret connu ou 20 lettres ou chiffres consécutifs.

### Choix à examiner

1. **Diagnostic séparé plutôt que garde réécrite.** Des tests existants figent le texte exact des boucles de la garde (`RAISE` au premier échec) et le nombre d'appels de privilège. Réécrire la garde exigeait de modifier ces attendus. Contrepartie : les conditions existent deux fois ; un test compare les listes et les conditions, et le verdict ferme le cas d'une divergence qui ferait voir au diagnostic un échec que la garde ne voit pas.
2. **R-5 : forme différente de celle proposée par QUALYS.** Deux `IF` imbriqués (`to_regrole` puis `pg_has_role`) au lieu d'un `EXISTS` sur `pg_roles`. L'ordre est garanti par PL/pgSQL, les deux appels sont ceux déjà franchis en réel, et l'attendu existant qui les cite reste intact.

### Refus : rien n'est assoupli

Listes, privilèges testés, conditions et code 2 inchangés [V, diff : dans la garde, seule la boucle des appartenances change]. Aucun droit accordé ou retiré, `ROLES_*.sql`, `pg_acces.ps1` et `autorises.json` inchangés [V, empreintes]. Deux refus **s'ajoutent** : le verdict, et un contrôle non évaluable.

## 2. Tests

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1`

| Passage | Résultat [V] |
|---|---|
| Avant modification (code et tests de `a9b6a8a`) | 406/406, code 0 |
| Nouveaux tests sur l'**ancien** code | 428 tests, **21 échecs**, code 1. Le 22e (G1, G2, G3 : rien de G4 restitué) est une non-régression, vraie aussi avant |
| Code livré (`ce12279`) | **428/428**, 0 échec, code 0 |

Non exécutés : toute connexion PostgreSQL ; les suites n8n, appelant et banc QR (fichiers non touchés). La ligne figée du comparatif n'a pas été éditée.

### Relecture SQL [I, non exécutée]

- Privilèges : appels par OID, aucune résolution d'un nom qualifié (`to_regclass` absent du diagnostic). `to_regrole` et `pg_has_role` par nom ne portent que sur des rôles.
- Origine : `aclexplode(COALESCE(relacl|proacl|nspacl, acldefault('r'|'f'|'n', propriétaire)))` et `pg_attribute.attacl` ; catalogues lisibles sans `USAGE` sur les schémas sensibles. `grantee = 0` désigne `PUBLIC` ; `pg_has_role(current_user, grantee, 'USAGE')` n'est atteint, par `CASE`, que pour un autre rôle.
- Texte généré relu en entier ; équilibre `IF`, `LOOP`, `BEGIN`, `CASE`, parenthèses et apostrophes contrôlé par test ; ASCII.

### Limites

- Une erreur d'analyse que PL/pgSQL détecte à la compilation du bloc de diagnostic donnerait une erreur technique (code 1), sans contenu exécuté et sans diagnostic. Seule la preuve réelle l'exclura.
- Le détail dépend de la transmission du `WARNING` (`client_min_messages` par défaut) ; sinon : `G4 detail : aucun diagnostic recu`, refus maintenu.
- Les surcharges d'une fonction sont réunies sous `schéma.nom` ; les signatures et les privilèges précis ne sont pas restitués (voir la capture avant au §3).
- `indetermine` : droit sans ACL explicative (rôle prédéfini, superutilisateur) ou origine non calculable.

## 3. Causes plausibles et ce qu'il faudrait pour les lever

**Rien n'est appliqué.** Tout changement de droit : décision de **Kris**, après avis de SECURITY, exécuté par Kris dans l'éditeur SQL de la **recette** concernée, avec capture avant. Les instructions ci-dessous sont des propositions [I], non exécutées et non qualifiées.

**Capture avant (lecture seule)**, pour construire le retour arrière à l'identique : propriétaire et ACL de l'objet visé (`pg_proc.proacl` avec `oid::regprocedure` ; `pg_class.relacl` et `pg_attribute.attacl` ; `pg_namespace.nspacl`). Le retour arrière ne ré-accorde que ce qui figurait dans la capture.

**Point commun** : un `REVOKE` lancé par un rôle qui n'est ni propriétaire ni titulaire de l'option d'octroi n'a pas d'effet (avertissement seulement). Les objets de `net`, `auth`, `storage`, `vault` appartiennent sans doute à des rôles gérés par Supabase [NV] : revérifier par un nouveau `verifier`. Une mise à jour d'extension ou de plateforme peut rétablir un droit [NV].

| Sortie observée | Pour lever | Effet à instruire avant | Retour arrière |
|---|---|---|---|
| `EXECUTE net.http_post - public` (hypothèse la plus plausible, non prouvée) | accorder d'abord `EXECUTE` nommément aux rôles qui l'utilisent réellement, puis `REVOKE EXECUTE ON FUNCTION net.http_post(<signature capturée>) FROM PUBLIC` | tout appelant qui ne tient son droit que de `PUBLIC` (déclencheurs, webhooks de base, tâches planifiées, rôles de l'API) échouerait | `GRANT EXECUTE ON FUNCTION net.http_post(<signature>) TO PUBLIC`, puis retrait des seuls droits nommés ajoutés |
| `EXECUTE cron.schedule - public` | idem, pour **chaque** surcharge | planification de tâches par les autres rôles | idem, surcharge par surcharge |
| `EXECUTE ... - direct` ou `appartenance` | `REVOKE EXECUTE ... FROM <rôle nils>` ; pour `appartenance`, identifier le rôle intermédiaire et retirer l'appartenance | le SQL des rôles n'accorde rien de tel : origine à expliquer d'abord | `GRANT` symétrique |
| `RELATION <objet> - public` | `REVOKE <privilèges capturés> ON TABLE <objet> FROM PUBLIC` (colonnes : `REVOKE <priv> (<colonnes>)`) | anomalie sérieuse (tout rôle y accède) : SECURITY d'abord | `GRANT` des mêmes privilèges |
| `RELATION <objet> - direct` ou `appartenance` | `REVOKE` sur le rôle concerné, ou retrait de l'appartenance | origine à expliquer | `GRANT` symétrique |
| `CONFIG <objet> - public` | `REVOKE <INSERT, UPDATE, ... capturés> ON TABLE <objet> FROM PUBLIC` | écritures applicatives qui reposent sur `PUBLIC` ; pour le marqueur, lien avec S-1 suspendu | `GRANT` des mêmes privilèges |
| `CREATE public - public` | `REVOKE CREATE ON SCHEMA public FROM PUBLIC` | rôles qui créent dans `public` sans droit nommé | `GRANT CREATE ON SCHEMA public TO PUBLIC` |
| `CREATE <autre schéma> - public` ou `direct` | même forme sur ce schéma. Ajouter le schéma à `creation` dans la politique serait un **élargissement** : arbitrage, pas une correction | à instruire schéma par schéma | `GRANT` symétrique |
| `APPARTENANCE <rôle>` | `REVOKE <rôle> FROM <rôle nils>` (indirecte : au maillon intermédiaire) | qui l'a accordée | `GRANT <rôle> TO <rôle nils>`, avec les options capturées dans `pg_auth_members` |
| `ATTRIBUT <attribut>` | `ALTER ROLE <rôle nils> NO...` | contraire au SQL des rôles : à expliquer | `ALTER ROLE` inverse |
| `ATTRIBUT role_introuvable`, `NONEVALUABLE`, `ILLISIBLE`, `indetermine` | aucun droit à changer : instruction technique (DEVOS), avec le `SQLSTATE` | | sans objet |

Si Kris refuse de retirer un `EXECUTE` détenu par `PUBLIC`, la seule autre voie serait de changer la règle G4 : contrat d'ATHÉNA et revue de SECURITY, hors de cette mission. Je ne la propose pas.

Alternative globale écartée : relancer `ROLES_*.sql` ne lève rien venant de `PUBLIC`.

## 4. Empreintes SHA-256 [V]

| Fichier | Avant (`a9b6a8a`) | Après (`ce12279`) |
|---|---|---|
| `outils\pg_acces_commun.ps1` | `e4ee32544d461313a6426f199af13a724628b4adc0ee846b9977f0d8725d180e` | `a15a2e125fd40b5c00ae2b17901cba2d70ec40e013fb5699dd9897cc293fe177` |
| `outils\PG_ACCES_LISEZMOI.md` | `b7edcee187124b45026586920ef93ffc625603706aad94d69db8d8bbea56a21e` | `81181827fe5d6af687ffb65db23b88701b5291f6f679347bd4d62aa8eccc2469` |
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | `0731704d7cae150a64a36f1897085980e8cb202004a5722dde652bbe4f475055` | `b1a784a17f0711dc6e6fb35dafa1b87c2bb2a8524037f520f5f8a650987e5310` |
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | inchangé |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` | inchangé |
| `ROLES_EOS_RECETTE.sql` | `12e01883cbea0f4f1270c94cc69d24a1a156dcc84df1853d991715cf6dbd2ace` | inchangé |
| `ROLES_FANZONE_RECETTE.sql` | `fd041e0d98e51d8545ad6746b637c995692680178cfd0b60b16989864da375c1` | inchangé |
| `ROLES_EOS_RECETTE_RETOUR.sql` | `c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40` | inchangé |
| `ROLES_FANZONE_RECETTE_RETOUR.sql` | `bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962` | inchangé |

## 5. Dépendances et suite proposée

1. **QUALYS** : qualification hors ligne de `ce12279`.
2. **SECURITY** : revue du diff (deux blocs SQL ajoutés, noms d'objets désormais restitués et journalisés).
3. **ZEUS** : fusion ; nouvelle empreinte de `pg_acces_commun.ps1` à reporter là où l'ancienne est citée (fiche 06).
4. **POSÉIDON**, sur nouveau GO : un `verifier` EOS depuis `main`, puis rapport des lignes `G4 sous-controle`.
5. **Kris** : décision sur tout changement de droit (§3).
