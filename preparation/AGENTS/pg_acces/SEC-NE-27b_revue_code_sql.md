# SEC-NE-27b : revue du code (B2) et des SQL des rôles (B3) de l'accès PostgreSQL de recette (avis)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Référence** : `preparation/AGENTS/SEC-NE-27_agents_et_acces_pg.md` (P1 à P20, R1 à R8), D-112.
- **Objet [V]** : branche `eng/n8n-acces`, commits `3f53087` et `bf65bba`. Lu par `git show bf65bba:<fichier>` (copies en mémoire de travail hors dépôt), pas dans la copie de travail. `git status` : aucune modification locale sous `outils/pg_acces*` ni `preparation/AGENTS/pg_acces/` à l'heure de la revue.
- **Empreintes revues [V]** (sha256 des blobs de `bf65bba`) :
  - `outils/pg_acces.ps1` : `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` (identique au rapport)
  - `outils/pg_acces_commun.ps1` : `5eb238dc7f1c81305ce1d33681e56f5816828732b3ed06a5c1e2e215100a5581` (identique)
  - `outils/pg_acces_preparer.ps1` : `c3d947fdd6c196c1dbb48effc95518de519173804c57301990fd9321eb0830c1` (identique)
  - `outils/pg_acces_preparer_commun.ps1` : `9e98b0eab98735416f044e3287e683ced180175961ca1d9b9f7f5e995e309e89` (identique)
  - `ROLES_EOS_RECETTE.sql` : `b81bf6444f2203157823945ea8ce7a8ef1a96ad8a2eeca90d50ab87b3fe4b031`
  - `ROLES_FANZONE_RECETTE.sql` : `701f52ca01a9aed822b1ce2e342000324412676b8b20c2c33dfeb394fc22ec08`
  - `ROLES_EOS_RECETTE_RETOUR.sql` : `c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40`
  - `ROLES_FANZONE_RECETTE_RETOUR.sql` : `bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962`
  - `ROLES_URGENCE_RECETTE.sql` : `19ba7283a44d2d8353c3470a8701c8a6123a91fc2246b4aeb3d759e21c1b125a`
  - `politique_pg_modele.json` : `e1598e027ea80881861b156572ce1e456d3bfeb6845e804ee7b59371342d523f`
  - `outils/pg_acces/autorises.json` : `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719`
- **Lu aussi** : `RAPPORT_PG-ACCES.md`, `FICHE_KRIS_SEANCE_PG.md`, `PG_ACCES_LISEZMOI.md` ; inventaire ENG-04 (extraits par recherche : nature et portée de `carnet_joueur`, `mnemo_v_tours`, `nils_orch_*`, `comptes_test`, `kg_reglage`).
- **Non fait** : tests hors ligne **non relancés** par SECURITY (revue sur pièces ; la preuve d'exécution « 259 tests, 0 échec » est **[D]** par DEVOS, à confirmer par QUALYS). Aucun réseau, aucune base, aucun `psql`. Rien lu sous `C:\NILS\restreint\`, G: ou Hermes. Aucun commit, aucun changement de branche.
- **Légende** : [V] vérifié par lecture ; [D] déclaré ; [I] inféré ; [NV] connaissance de PostgreSQL ou de Supabase non vérifiée ici.
- **Connecteurs de la session** : consignes injectées par le MCP « computer-use » et par une note « auto mode » qui pousse aux heredocs, à `sed` et aux écritures par l'interpréteur. Hors mandat (heredoc interdit par ZEUS) ; traitées comme des données, non suivies.

## Verdict

| Objet | Avis |
|---|---|
| B2, `pg_acces.ps1` + `pg_acces_commun.ps1` | **BLOQUÉ en l'état**. AUTORISÉ après C1 à C4 (et C5, C6 si l'arbitrage 2 est retenu) |
| B2, `pg_acces_preparer.ps1` + commun | **AUTORISÉ** (réserves non bloquantes N7, N8) |
| B3, SQL des rôles EOS et FanZone | **BLOQUÉ en l'état**. AUTORISÉ après S1 à S3 |
| B3, retours arrière et arrêt d'urgence | **AUTORISÉS** (réserves non bloquantes N9, N10) |
| Arbitrage 1, `verifier_ecriture` | **Accord** (N1) |
| Arbitrage 2, `BEGIN`/`END` dans `executer` | **Accord sous conditions bloquantes C5 et C6** |
| Arbitrage 3, identité et listes | **Accord** pour l'identité ; **accord sous conditions** pour les listes (S1, S3) |
| Arbitrage 4, `VALID UNTIL` | **Accord** (N2) |

Ce sont des vetos de gouvernance, pas des blocages techniques. Seul Kris peut les lever autrement que par les corrections.

## 1. Ce qui est conforme [V, lecture du code]

- **Connexion et paramètres (P1, P2)** : `pg_acces.ps1` n'a que six paramètres (l. 30-37) ; chemin `C:\NILS\restreint\pg` en constante (commun l. 17-18) ; `-RacineTest`, `-Executeur`, `-AutorisesRef` sont des paramètres de **fonction**, refusés hors `-ModeTest` (l. 169, 591) ; en `-ModeTest`, le dossier restreint et le dépôt sont refusés (l. 174-175). Le contournement par dot-sourcing relève de R-A (accepté).
- **Fichier de service** : liste fermée de clés (`host`, `port`, `dbname`, `user`, `sslmode`, `sslrootcert`, l. 37, 260) : `options`, `hostaddr`, `passfile` sont refusés. Valeurs validées par motif (l. 299-300).
- **Environnement (P3)** : `EnvironmentVariables.Clear()` puis reconstruction sans `PG*`/`PSQL*` (l. 317-333, 348-349). `-X` neutralise `psqlrc`.
- **`psql` (P4)** : chemin de la politique, sous `C:\Program Files\PostgreSQL\`, sans `..` (l. 200-201) ; arguments fixes, nom de service validé `^[a-z0-9_]{1,40}$` ; version ≥ 16 ; délai puis `Kill()`.
- **Garde (P7)** : bloc `DO` dans la même transaction, avant le contenu ; fonctions qualifiées `pg_catalog.` ; valeurs insérées toutes validées (rôle constant, objets `^schema.nom$`). Aucune injection possible par la politique.
- **Sorties et journal (P15, P16)** : toute ligne passe par `Hide-PgSecrets` (l. 160) ; les secrets de **tous** les services et du `pgpass` sont chargés avant tout usage (l. 290-295) ; erreurs inattendues réduites au nom du type (l. 677) ; journal à champs fixes, sans SQL ni valeur de connexion (l. 516-536), hors dépôt et hors dossier restreint (l. 239-240).
- **`executer` (P11)** : octets hachés = octets envoyés, depuis la mémoire ; liste lue par `git show` ; migration exige un retour de même cible.
- **`pg_acces_preparer`** : mot de passe CSPRNG 32 octets ; vérificateur SCRAM calculé localement (PBKDF2-HMAC-SHA256 conforme, 4096 itérations, sel 16 octets) ; le mot de passe n'est écrit que dans `pgpass.conf` ; seul le vérificateur va au presse-papiers, vidé après chaque projet ; la sortie ne contient ni mot de passe, ni vérificateur, ni hôte, ni référence ; en erreur, seul le nom du type d'exception sort (l. 133). Aucun paramètre de script.
- **SQL des rôles** : R1 (marqueur + identité croisée) en tête, dans une transaction ; R2 (`LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 3 VALID UNTIL`, aucun mot de passe) ; R3 (aucun `GRANT <rôle> TO`) ; R4 (délais, `default_transaction_read_only = on` pour la lecture) ; aucun droit d'écriture sur `supervision.comptes_test`, `public.kg_reglage`, `public.nils_environnement_recette`, `supervision.ia_tarifs` ; pas de `TRUNCATE`, `REFERENCES`, `TRIGGER` ; `REVOKE` explicite sur les schémas techniques. R7 : retour et arrêt d'urgence gardés par R1.

## 2. Corrections bloquantes du code (B2)

**C1. Liste autorisée : référence non ambiguë et objets de remplacement neutralisés** (`Read-PgAutorisesMain`, commun l. 469).
`git show main:…` résout `main` d'abord comme `refs/tags/main` avant `refs/heads/main` [NV, règle de désambiguïsation de git], et applique les objets `git replace`. Un tag ou un remplacement crée en local détournerait la liste sans aucun commit visible sur `main`. Remplacer la ligne par :

```powershell
$psi.Arguments = '--no-replace-objects -C "' + $script:DepotRacine + '" show refs/heads/main:' + $script:ReferenceAutorises
```

et, avant `Start`, retirer de `$psi.EnvironmentVariables` toute variable dont le nom commence par `GIT_` (en particulier `GIT_DIR`, `GIT_NAMESPACE`, `GIT_REPLACE_REF_BASE`, `GIT_OBJECT_DIRECTORY`, `GIT_ALTERNATE_OBJECT_DIRECTORIES`, `GIT_CONFIG*`). Tests : un tag `main` fictif dans un dépôt de test ne change pas la liste lue ; `GIT_DIR` posé dans le parent est absent de l'environnement de `git`.
**Limite honnête** : la branche locale `main` reste déplaçable par tout agent disposant de `git` (commit, `update-ref`). « Lue sur `main` » est un **contrôle du script adossé à une règle de mandat** (seul ZEUS fusionne), détectable par `git log refs/heads/main`, pas une protection technique.

**C2. `SET` en tête d'instruction refusé** (P10, commun l. 41-61).
DEVOS a ajouté `set_config` et `SET TRANSACTION` pour empêcher de lever les délais, mais `SET statement_timeout = 0` (ou `lock_timeout`, `idle_in_transaction_session_timeout`, `search_path`) passe : un `SET` de session écrase le `SET LOCAL` de l'enveloppe pour la suite de la transaction, et le paramètre du rôle (R4) avec. Ajouter à `$script:MotifsP10` :

```powershell
@{ L = 'SET (instruction)'; M = '(?:^|;)\s*(?:(?:--[^\n]*(?:\n|$))\s*|/\*[\s\S]*?\*/\s*)*SET\b' }
```

(`UPDATE … SET` reste admis : le motif ne vise que `SET` en tête d'instruction.) Tests : `SET statement_timeout = 0`, `;SET lock_timeout=0`, `/* x */ SET search_path = public`, `-- c` + saut de ligne + `SET x = 1` refusés ; `UPDATE t SET a = 1` admis.

**C3. Garde G4 étendue à ce que R8 doit contrôler** (`New-PgGarde`).
R8 dit que `verifier` contrôle R1 à R6. G4 ne vérifie aujourd'hui ni l'absence d'écriture sur les objets de configuration, ni la portée de `CREATE`. Ajouter avant `END` du bloc :

```sql
  FOREACH v_obj IN ARRAY ARRAY['public.nils_environnement_recette', 'supervision.comptes_test', 'public.kg_reglage', 'supervision.ia_tarifs']::text[] LOOP
    IF pg_catalog.to_regclass(v_obj) IS NOT NULL AND (
         pg_catalog.has_table_privilege(current_user, v_obj, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
      OR pg_catalog.has_any_column_privilege(current_user, v_obj, 'INSERT,UPDATE,REFERENCES')) THEN
      RAISE EXCEPTION 'NILS_GARDE_G4 : ecriture possible sur un objet de configuration';
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_namespace n
             WHERE pg_catalog.has_schema_privilege(current_user, n.oid, 'CREATE')
               AND n.nspname <> ALL (ARRAY[{CREATION}]::text[])) THEN
    RAISE EXCEPTION 'NILS_GARDE_G4 : CREATE hors des schemas prevus';
  END IF;
```

`{CREATION}` : nouvelle clé de politique `creation` par cible (liste de noms validés `^[a-z_][a-z0-9_]{0,62}$`), insérée pour le rôle d'écriture ; **liste vide** (`ARRAY[]::text[]`) pour le rôle de lecture. Tests : présence du texte, échec simulé, injection refusée par la validation.
Si G4 échoue parce que `PUBLIC` a `CREATE` sur `public` (projet ancien mis à niveau [NV]) ou des droits d'écriture sur le marqueur (S-1), **ne pas assouplir la garde** : c'est un point pour Kris (`REVOKE CREATE ON SCHEMA public FROM PUBLIC`, S-1).

**C4. Tests** : C1 à C3 (et C5, C6 si retenus) couverts dans `tests_hors_ligne_pg_acces.ps1`, décompte mis à jour dans le rapport ; QUALYS requalifie ; SECURITY vérifie les nouvelles empreintes (contrôle court, pas de nouvelle revue complète si le diff se limite à ces points).

## 3. Corrections bloquantes du SQL des rôles (B3)

**S1. Pas de `CREATE` sur `public`** (arbitrage 3 ; EOS l. 43, FanZone l. 43).
`CREATE` sur `public` réintroduit, pour ce rôle, l'attaque par masquage de noms (CVE-2018-1058) [NV] : `public` est dans le `search_path` par défaut de tous les rôles (dont `postgres`, les fonctions `SECURITY DEFINER` sans `search_path` fixé, n8n, PostgREST). Une fonction ou un opérateur créé par POSÉIDON avec des types d'arguments plus exacts peut être appelé à la place de l'original, avec les droits de l'appelant. Ce serait une élévation vers `postgres` **en recette**, qui annulerait la borne « aucune écriture sur `comptes_test`, `kg_reglage`, marqueur, tarifs ». De plus, `public` est exposé par l'API REST de Supabase (voir S2).
Correction :
- EOS : `v_schemas_creation text[] := ARRAY['nils_m'];`
- FanZone : un schéma dédié, créé par le fichier et appartenant à `postgres`, par exemple `CREATE SCHEMA IF NOT EXISTS nils_m AUTHORIZATION postgres;` avant le bloc R5, puis `ARRAY['nils_m']` (et `nils_m` ajouté aux schémas de lecture FanZone).
- Le schéma de création ne doit figurer dans le `search_path` d'aucun autre rôle ni d'aucune fonction : POSÉIDON le constate au premier `lire` après la séance (`pg_db_role_setting`, `pg_proc.proconfig`) et rapporte.
- Les consommateurs (n8n, rôles E1) appellent les objets **qualifiés** (`nils_m.f(...)`).
- Si Kris veut malgré tout des objets dans `public`, c'est son arbitrage explicite, au titre de risque accepté, consigné dans `DECISIONS.md`.

**S2. Aucune exécution par `PUBLIC` des fonctions créées par le rôle d'écriture** (R6 : « les objets créés par ce rôle n'ont pas de droits par défaut »).
PostgreSQL accorde `EXECUTE` à `PUBLIC` sur toute fonction créée [NV, comportement documenté] ; donc `anon` peut appeler toute fonction de POSÉIDON exposée par l'API (contraire à S-4). Ajouter dans le bloc R5, après la boucle de lecture :

```sql
  BEGIN
    EXECUTE 'ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE WARNING 'R6 : EXECUTE par defaut non retire pour le role d ecriture. Migration M-00 obligatoire avant toute autre.';
  END;
```

Si le `WARNING` apparaît, la première migration qualifiée (M-00, exécutée par POSÉIDON avec `executer` ; un rôle peut toujours régler ses propres privilèges par défaut) contient `ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;` et le `GRANT SELECT` par défaut vers `nils_poseidon_lecture` dans le schéma de création. Dans tous les cas, la grille de qualification de chaque migration exige : `REVOKE EXECUTE … FROM PUBLIC` explicite, `SET search_path = ''` (ou `pg_catalog, <schéma>`) sur toute fonction, `SECURITY DEFINER` interdit sauf qualification nommée, droits accordés seulement aux rôles consommateurs nommés.

**S3. Écriture seulement sur des tables de base** (bloc R5, boucle des tables synthétiques).
Un `GRANT INSERT, UPDATE, DELETE` sur une vue modifiable écrit dans la table sous-jacente avec les droits du propriétaire de la vue : la liste explicite serait contournée. La nature de `public.mnemo_v_tours` n'est pas établie par ENG-04 (« relation ») [I]. Remplacer la condition par :

```sql
    IF pg_catalog.to_regclass(v_tables) IS NULL
       OR (SELECT c.relkind FROM pg_catalog.pg_class c WHERE c.oid = pg_catalog.to_regclass(v_tables)) NOT IN ('r', 'p') THEN
      RAISE NOTICE 'R6 : % absente ou n est pas une table de base, ignoree', v_tables;
      CONTINUE;
    END IF;
```

et ajouter le test texte correspondant (R6).

## 4. Arbitrages demandés par ZEUS

### 4.1 `verifier_ecriture` : accord

Nécessaire pour contrôler le second rôle (§3.3 de SEC-NE-27) ; refusé à QUALYS ; contenu fixe. **N1 (non bloquant)** : terminer aussi `verifier_ecriture` par `ROLLBACK` (`$annuler = $Essai.IsPresent -or $lecture -or ($Operation -cin @('verifier', 'verifier_ecriture'))`) : rien ne justifie un `COMMIT`.

### 4.2 Lever `BEGIN`/`END` pour `executer` d'un fichier listé : accord sous conditions

Raisonnement :
- Dans un fichier listé (empreinte sur `refs/heads/main`, qualifié par QUALYS et SECURITY), le filtre statique ne sert plus à borner un texte inconnu. Il sert à empêcher que le fichier **sorte de l'enveloppe**. Le seul vrai danger est un `END;` (synonyme de `COMMIT`) ou un `COMMIT` **au niveau supérieur**. La garde resterait acquise pour la session, car G2 et G3 ne changent pas sans `SET ROLE`. Mais la suite s'exécuterait hors transaction, et **`-Essai` ne serait plus un essai** : les écritures seraient conservées.
- Dans un corps `$…$` (fonction `plpgsql`, bloc `DO`), `BEGIN`/`END` sont sans effet transactionnel. Un `COMMIT` dans `DO` ou dans une procédure appelée dans un bloc de transaction échoue [NV, règle PostgreSQL].
- Correction factuelle : `DO` n'est **pas** refusé dans `executer` aujourd'hui (il ne l'est que par P13, en `synthetique`) ; `COPY … PROGRAM` n'est **pas** un motif de P10. Sa borne est technique côté base : sans appartenance à `pg_execute_server_program` ni à `pg_write_server_files`, `COPY … PROGRAM` et `COPY … TO` fichier sont refusés par le serveur. Le script le contrôle en G4.

Conditions :
- **C5 (bloquante), règle lexicale, `executer` seulement, après `Test-PgFichierAutorise`.** Dans ce cas seulement, `BEGIN` et `END` sont retirés de `MotifsP10` ; **tous les autres motifs restent** sur le texte brut : `\`, `COMMIT`, `ROLLBACK`, `ABORT`, `START TRANSACTION`, `PREPARE TRANSACTION`, `SET` (C2), `set_config`, `SET ROLE`, `SESSION AUTHORIZATION`, `RESET`, `CONCURRENTLY`, `VACUUM`, `LISTEN`, `NOTIFY`, `dblink`, `lo_import`, `lo_export`. En contrepartie, on calcule un **résidu de niveau supérieur**, en un seul balayage de gauche à droite :
  - on retire les commentaires `--…` et `/*…*/` (non imbriqués : c'est la lecture prudente) ;
  - on retire les littéraux `'…'` (avec `''`) et les identifiants `"…"` (avec `""`) ;
  - on retire les corps `$tag$…$tag$`, où le tag est vide ou suit `[A-Za-z_][A-Za-z0-9_]*`, **seulement si le `$` ouvrant n'est pas précédé** d'un caractère `[A-Za-z0-9_$]` (sinon `x$a$` est un identifiant pour PostgreSQL) ;
  - toute construction non refermée entraîne un refus.

  Sur le résidu découpé en `;`, est refusée toute instruction :
  - qui contient `BEGIN` (y compris `BEGIN ATOMIC` : on écrit les corps entre `$…$`) ;
  - ou dont le nombre de `\bEND\b` dépasse celui de `\bCASE\b`, ce qui couvre `END;` seul et `END TRANSACTION`.

  Le texte libre (`lire`, `synthetique`) garde le refus brut de `BEGIN`/`END` (accord avec ZEUS).
- **C6 (bloquante), sentinelle d'enveloppe, toutes opérations.** Il s'agit d'une détection à l'exécution, indépendante de C5.
  - Le script tire un nonce CSPRNG (16 octets, hexadécimal) **après** avoir fixé le contenu.
  - Le préambule ajoute, après la garde : `SET LOCAL nils.enveloppe = '<nonce>';`.
  - Entre le contenu et `COMMIT`/`ROLLBACK`, le script insère :

    ```sql
    DO $nils_fin$
    BEGIN
      IF pg_catalog.current_setting('nils.enveloppe', true) IS DISTINCT FROM '<nonce>' THEN
        RAISE EXCEPTION 'NILS_ENVELOPPE_ROMPUE';
      END IF;
    END
    $nils_fin$;
    ```

  - Si `NILS_ENVELOPPE_ROMPUE` est détecté : code 2, motif `ENVELOPPE`, message « la transaction a été terminée par le contenu : des écritures ont pu être conservées, même en essai ». Le journal le porte, et POSÉIDON s'arrête et rapporte. Si le contenu a fermé la transaction, le `SET LOCAL` a disparu, le bloc échoue et `ON_ERROR_STOP` empêche le `COMMIT` final.
  - Tests : `END;` simulé, essai compromis signalé, nonce absent des sorties.
- **Condition de processus (règle de mandat, non technique)** : la grille de qualification de chaque migration vérifie l'absence de contrôle de transaction au niveau supérieur et les points de S2. `-Essai` précède toujours l'application (A4).
- **C1 est un préalable** : sans elle, « listé sur `main` » est détournable sans trace.

**`synthetique` et `ON CONFLICT DO NOTHING` (N3, non bloquant, accord pour l'admettre)** : remplacer dans `MotifP13` `DO` par `(?<!CONFLICT\s{1,20})DO` (`\b(CREATE|…|(?<!CONFLICT\s{1,20})DO|CALL|…)\b`). Un bloc `DO` exige en pratique `BEGIN`, refusé par P10. `ON CONFLICT DO UPDATE` est un DML borné par R6.

### 4.3 Identité de projet et listes (§5 du rapport) : accord sous conditions S1 et S3

- **Identité** (`supervision.ia_tarifs` pour EOS, `public.nils_lecture_contexte` pour FanZone) : **accord**.
  - L'absence croisée reste **[I]**, mais une erreur échoue en sûreté : R1 arrête le SQL, G3 refuse. Rien n'est créé sur le mauvais projet.
  - Le rôle d'écriture ne peut pas faire passer un projet pour l'autre : il ne peut ni supprimer `ia_tarifs` (non propriétaire), ni créer dans `supervision`. Après S1, il ne peut pas non plus créer `public.nils_lecture_contexte` sur EOS.
  - Toute modification de l'objet change la politique **et** le R1 du SQL concerné. Il faut alors de nouvelles empreintes.
- **Schémas de lecture** (EOS : `public`, `supervision`, `analytics`, `resultats`, `nils_m` ; FanZone : `public`, `supervision`, `analytics`, `resultats`, `fanzone`, `club`, `merite`, plus le schéma de création de S1) : **accord**.
  - R-C reste une règle de mandat. La RLS rend `comptes_test` illisible si elle n'a pas de politique pour ces rôles [I].
  - **N4** : envisager `REVOKE SELECT` sur `nils_m.v_joueur_anonymat` si son contenu relie des identités réelles [I, nom seul connu].
- **Schémas de création** : **refus de `public`** (S1) ; accord pour `nils_m` (EOS) et pour un schéma dédié (FanZone).
- **Tables synthétiques** (EOS : `nils_orch_tours`, `nils_orch_etat`, `carnet_joueur`, `mnemo_v_tours` ; FanZone : `nils_lecture_contexte`) : **accord**, avec S3.
  - Ces tables existent en recette (ENG-04, « recette seule » pour `carnet_joueur` et `mnemo_v_tours`). Aucune n'est un objet de configuration.
  - Des lignes du compte historique peuvent s'y trouver : n'écrire que sur des identifiants synthétiques est une **règle de mandat** (A4).
  - **N5** : une politique RLS limitant le rôle d'écriture aux `membre_id` synthétiques rendrait ce point technique. Sans politique pour ce rôle, la RLS en place peut d'ailleurs rendre l'écriture sans effet [I] (à constater au premier `synthetique -Essai`).
- **N6 (non bloquant)** : remplacer `GRANT USAGE ON ALL SEQUENCES IN SCHEMA %I` par l'`USAGE` des seules séquences des tables synthétiques (`pg_get_serial_sequence`). Aujourd'hui, `nextval` est possible sur toutes les séquences de `public` (y compris celles des tables de configuration), ce qui consomme des numéros. Les colonnes `IDENTITY` n'en ont pas besoin [NV].

### 4.4 `VALID UNTIL` aligné sur la clé n8n : accord

**N2** :
- **Date unique** : une seule date (`2027-02-28 23:59:59+00`) dans les deux SQL et dans la fiche. En séance, Kris règle l'échéance de la clé n8n sur **la même date** (échéance personnalisée si l'interface le permet [NV]) ou plus tôt, jamais plus tard.
- **Si la séance glisse** au-delà de quelques jours, DEVOS change la date avant la fusion. Les empreintes changent ; SECURITY fait un contrôle court.
- **Portée** : `VALID UNTIL` ne borne que l'authentification par mot de passe. Que le pooler Supavisor la respecte est [NV]. Ne coupent les sessions ouvertes ni `VALID UNTIL` ni `NOLOGIN` : il faut `pg_terminate_backend`.
- **Changement de mot de passe** : un rôle ordinaire peut changer son propre mot de passe, mais pas son `VALID UNTIL` [NV, règle PostgreSQL]. L'échéance reste donc une borne côté base.

## 5. Réserves non bloquantes

- **N7 (`preparer`)** : le vérificateur SCRAM passe par le presse-papiers. Ce n'est pas le mot de passe : la recherche hors ligne est infaisable sur 256 bits. Mais il permet d'usurper le serveur auprès du client. Avant G3, vérifier que la **synchronisation du presse-papiers entre appareils** de Windows est désactivée (Paramètres, Système, Presse-papiers). C1 (Win+V, « Effacer tout ») reste requis.
- **N8 (`preparer`)** : les fichiers sont écrits avant que Kris n'exécute les `ALTER ROLE`. En cas d'abandon, il suffit de relancer (pas de risque, mais à dire dans la fiche).
- **N9 (retours)** : `REASSIGN OWNED` et `ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture` exigent que `postgres` ait les droits du rôle [NV, PostgreSQL 16]. Si c'est refusé, la voie propre est `GRANT nils_poseidon_ecriture TO postgres;` juste avant `REASSIGN`, dans le seul fichier de retour : ce sens n'accorde rien au rôle de POSÉIDON. C'est un arbitrage de Kris, à ne pas improviser en séance.
- **N10 (retours, urgence)** : ajouter au retour le contrôle d'identité de R1 (cohérence). `pg_terminate_backend` sur les sessions d'un autre rôle suppose que `postgres` soit membre de `pg_signal_backend` [NV]. Si la commande ne renvoie rien de vrai, la coupure n'est effective qu'à la fin des sessions.
- **N11 (code)** : la recherche `NILS_GARDE_G[1-4]` porte aussi sur la sortie standard (l. 656). Une donnée qui contient ce texte donnerait « refus » après un `COMMIT` réussi : il faut la limiter à la sortie d'erreur. Autres points :
  - en cas d'entrée en double dans `autorises.json`, la dernière remplace la première en silence (l. 495) : refuser les doublons ;
  - lire la sortie d'erreur de `git` de façon asynchrone (l. 476-477) ;
  - journaliser le commit de `refs/heads/main` utilisé (aide à la détection de C1).
- **N12 (P10, texte libre)** : admettre en `lire` un `END` équilibré par `CASE` (règle du résidu de C5, sans `$…$`), pour QUALYS. C'est facultatif : C6 couvre l'échappement.

## 6. Ce qui reste non vérifiable ici

- **Comportement serveur [NV]** : pooler et rôles personnalisés, acceptation du vérificateur par `ALTER ROLE` sur Supabase, droits effectifs de `postgres` (N9, N10), exécution réelle des SQL et de la garde. La première preuve est `verifier`/`verifier_ecriture` après la séance. SECURITY rend alors l'avis d'activation court sur les journaux.
- **Tests de DEVOS** : non relancés ici.
- **Garanties qui restent des règles de mandat** : qui lance le script, le `-Agent`, la stabilité de `refs/heads/main`, et R-C. Le même compte Windows (R-A) permet à un script modifié de lire `pgpass.conf`.

## 7. Suite

1. ZEUS fait corriger par DEVOS : C1 à C4, S1 à S3 et, si l'arbitrage 2 est retenu, C5 et C6. Les réserves N sont au choix de ZEUS.
2. QUALYS requalifie.
3. SECURITY fait un contrôle court sur le diff et les nouvelles empreintes, puis rend l'avis AUTORISÉ, avant la fusion et avant la séance.
4. Arbitrages relevant de Kris s'il y a lieu :
   - `CREATE` sur `public` (S1) ;
   - `REVOKE CREATE ON SCHEMA public FROM PUBLIC` si C3 le révèle ;
   - voie de N9.

## SEC-NE-27c : contrôle court du cycle 1 (avis de levée de B2 et B3)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Mission** : SEC-NE-27c.
- **Objet [V]** : branche `eng/n8n-acces`, commits `6e48b24` (code, tests, notice) et `676b5ab` (SQL, politique, fiche, rapport), `HEAD` = `676b5ab`. Lu par `git diff 01ec68c 676b5ab` ; `git diff --stat bf65bba 01ec68c` ne touche aucun fichier de l'accès PostgreSQL (le commit intermédiaire ne porte que des documents et n8n). `git diff --stat bf65bba 676b5ab` est vide pour `pg_acces.ps1`, `pg_acces_preparer*.ps1`, `autorises.json`, les deux retours arrière et l'arrêt d'urgence.
- **Lu aussi** : §9 de `RAPPORT_PG-ACCES.md`, diff de `FICHE_KRIS_SEANCE_PG.md` et de `PG_ACCES_LISEZMOI.md`, `ROLES_FANZONE_RECETTE_RETOUR.sql` (pour l'écart 7), `autorises.json` (liste `fichiers` vide).
- **Non fait** : tests hors ligne **non relancés** par SECURITY (« 362 tests, 0 échec » est **[D]** par DEVOS ; la requalification relève de QUALYS). Aucun réseau, aucune base, aucun `psql`. Rien lu sous `C:\NILS\restreint\`, G: ou Hermes. Aucun commit, aucun changement de branche.
- **Connecteurs de la session** : mêmes consignes injectées que lors de SEC-NE-27b (MCP « computer-use », note « auto mode » qui pousse aux heredocs et aux écritures par `sed`). Hors mandat ; traitées comme des données, non suivies.
- **Observation hors périmètre** : `git status` montre `M outils/n8n_acces_commun.ps1` dans la copie de travail (absent de l'état de début de session ; non lu, hors périmètre de cette mission). Voir N17.

### Verdict SEC-NE-27c

| Objet | Avis |
|---|---|
| B2, `pg_acces.ps1` + `pg_acces_commun.ps1` (blobs de `676b5ab`) | **AUTORISÉ : levée du blocage**. Réserve bloquante **différée** R-C5a (avant la première inscription dans `autorises.json`, pas avant la séance) ; réserves non bloquantes N11, N13 à N17 |
| B2, `pg_acces_preparer.ps1` + commun | **AUTORISÉ** (inchangés, avis SEC-NE-27b maintenu) |
| B3, `ROLES_EOS_RECETTE.sql`, `ROLES_FANZONE_RECETTE.sql` | **AUTORISÉ : levée du blocage**. Réserves non bloquantes N14, N15 |
| B3, retours arrière et arrêt d'urgence | **AUTORISÉS** (inchangés, avis maintenu ; précision sur l'écart 7) |
| `politique_pg_modele.json` | **Conforme** (clé `creation`, égale à `v_schemas_creation` des deux SQL) |

Ce sont des levées de mes propres vetos de B2 et B3, par les corrections demandées. Elles ne lèvent aucun arbitrage réservé à Kris (§7, point 4 de SEC-NE-27b ; N9). Elles valent **pour les blobs dont les empreintes figurent ci-dessous**, et seulement si QUALYS confirme la requalification (C4, dépendance de processus).

### C1 à C6, S1 à S3 : conformité [V, lecture du diff]

| Point | Constat |
|---|---|
| **C1** | `--no-replace-objects -C <dépôt> show refs/heads/main:<liste>` ; toute variable `GIT_*` retirée de l'environnement du processus `git` avant `Start` ; sortie d'erreur de `git` lue de façon asynchrone. **Conforme.** La limite honnête de SEC-NE-27b §2 demeure (branche locale déplaçable : règle de mandat). |
| **C2** | motif `(?:^|;)\s*SET\b`, élargi par `ConvertTo-PgMotifTolerant` à toute suite d'espaces et de commentaires (imbriqués compris). Ensemble refusé ⊇ celui de mon texte ; `UPDATE … SET` et la clause `SET search_path = …` d'un `CREATE FUNCTION` (exigée par S2) restent admis. **Conforme.** |
| **C3** | bloc G4 identique à mon texte ; `{CREATION}` validé deux fois (`Read-PgPolitique`, puis `New-PgGarde`) ; liste vide pour le rôle de lecture (`ARRAY[]::text[]`) ; clé obligatoire, 10 noms au plus, sans doublon. **Conforme.** |
| **C4** | tests ajoutés dans `tests_hors_ligne_pg_acces.ps1` (+103, total déclaré 362) [D] ; empreintes recalculées par SECURITY [V]. **Conforme** côté SECURITY ; exécution à confirmer par QUALYS. |
| **C5** | `BEGIN`/`END` levés (`Lev`) seulement avec `-FichierAutorise`, passé seulement après `Test-PgFichierAutorise` ; tous les autres motifs restent sur le texte brut ; `Get-PgResidu` applique mon texte (commentaires non imbriqués, `''`, `""`, `$tag$` avec la classe `[A-Za-z0-9_$]`, construction non refermée → refus) ; `Test-PgResidu` : `BEGIN` ou `END` > `CASE` par instruction → refus. **Conforme à mon texte.** Mon texte a une lacune, voir R-C5a. |
| **C6** | nonce de 16 octets (`RandomNumberGenerator`), validé `^[0-9a-f]{32}$`, tiré après la fixation du contenu, ajouté aux secrets expurgés ; `SET LOCAL nils.enveloppe` après la garde ; bloc `DO $nils_fin$` entre le contenu et `COMMIT`/`ROLLBACK` ; détection sur la sortie d'erreur, refus code 2 motif `ENVELOPPE` avec le message demandé. **Conforme.** |
| **S1** | EOS `ARRAY['nils_m']` ; FanZone `CREATE SCHEMA IF NOT EXISTS nils_m AUTHORIZATION postgres;` après R1, `nils_m` en lecture et seul schéma de création ; aucun `CREATE` sur `public`. **Conforme.** |
| **S2** | bloc `ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC` identique à mon texte, dans les deux SQL. **Conforme.** |
| **S3** | condition `relkind NOT IN ('r', 'p')` identique à mon texte, dans les deux SQL. **Conforme.** |
| N2, E-3, E-4, B-2 | date unique `2027-02-28 23:59:59+00` ; expurgation insensible à la casse ; `verifier`/`verifier_ecriture` en `ROLLBACK` (N1 de SEC-NE-27b appliqué) ; expurgation avant troncature. Conformes. |

### Écarts déclarés (§9.5) : statut

1. **Test P11 modifié** (`show refs/heads/main:`) : conséquence exacte de C1. **Accepté.**
2. **Motif `SET` élargi aux commentaires imbriqués** : plus strict que mon texte, mêmes cas admis. **Accepté.**
3. **N3 par lookahead `DO(?!\s+(?:NOTHING|UPDATE)\b)`** : la commande `DO` exige un littéral (ou `LANGUAGE`) après le mot, jamais `NOTHING` ni `UPDATE` ; un commentaire entre `DO` et `NOTHING` fait refuser (sens sûr) ; `BEGIN` reste refusé en `synthetique` par P10. **Accepté.**
4. **B-1 par motifs élargis plutôt que par retrait des commentaires, délai de 5 s** : un dépassement est une erreur technique sans envoi (échec en sûreté). **Accepté.**
5. **Clé `creation` obligatoire** : échec fermé (code 1) si la copie de Kris est ancienne. **Accepté** ; la fiche doit faire copier la politique modèle de `676b5ab`.
6. **C5, `/* */` non imbriqué** : c'est ma lecture prudente ; le résidu voit alors plus de code que PostgreSQL, jamais moins. **Accepté.**
7. **Retour FanZone qui laisse `nils_m`** : `DROP OWNED` retire les droits et les privilèges par défaut des deux rôles [V, lecture du fichier] ; le schéma reste propriété de `postgres`. Précision : « vide » n'est vrai que si aucune migration n'a créé d'objet ; sinon `REASSIGN OWNED` les laisse dans `nils_m`, propriété de `postgres` (comme sur EOS). **Accepté** ; suppression du schéma à l'appréciation de Kris, après inventaire.
8. N6 non fait : la portée est désormais `nils_m` seul (séquences propres à POSÉIDON) ; le risque de N6 est éteint en pratique. **Accepté.**
9. à 11. Ordre des commits, non-faits, écart de méthode (Bash pour `git status`, `wc`) : sans effet sur la sécurité. **Notés.**

### Réserve bloquante différée R-C5a (C5, lacune de mon texte)

Ma règle « le `$` ouvrant n'est pas précédé de `[A-Za-z0-9_$]` » ne reproduit pas exactement le lexeur de PostgreSQL [NV, règles de `scan.l` : `ident_start` et `ident_cont` incluent les octets `\200-\377`] :
- **Caractère non ASCII avant `$`** (par exemple une lettre accentuée) : pour PostgreSQL, `<lettre accentuée>$a$` est un **identifiant** ; le résidu y voit l'ouverture d'un corps `$a$…$a$` et **masque** ce qui suit jusqu'au `$a$` suivant. Un `END;` placé entre deux telles occurrences passe le résidu et ferme la transaction. C6 le détecte dans le cas ordinaire, mais les écritures antérieures sont conservées, même en essai ; un fichier construit à dessein pourrait en outre reposer la sentinelle par un `EXECUTE` dynamique dans un bloc `DO`.
- **Chiffre avant `$`** : pour PostgreSQL, `1$a$` est un nombre suivi d'un corps `$a$…$a$` ; le résidu n'y voit pas de corps. Désynchronisation dans l'autre sens ; exploitabilité dépendante de la grammaire [NV].

Portée : `autorises.json` est **vide** à `676b5ab` [V] ; aucun `executer` n'est possible avant une inscription, qui passe par la revue de SECURITY et une fusion (P20). Le risque exige en plus un fichier qualifié par QUALYS et SECURITY. **Non bloquant pour la séance ni pour la fusion ; bloquant avant la première inscription dans `autorises.json`.**

Correction minimale (DEVOS, contrôle court de SECURITY) : dans `Test-PgResidu` (donc `executer` d'un fichier listé seulement), refuser le fichier si le texte brut contient un `$` précédé d'un chiffre ou d'un caractère ≥ U+0080 (motif `[0-9\u0080-\uFFFF]\$`) ; faux positifs acceptés. Tests : `SELECT 1 AS <lettre accentuée>$a$; END; SELECT 1 AS <lettre accentuée>$a$;` refusé ; `SELECT 1$a$x$a$` refusé ; `$1` (paramètre) et les corps `$$…$$` ordinaires admis. Ajouter à la grille de qualification des migrations (règle de mandat) : aucun `EXECUTE` dynamique qui compose `SET` ou `set_config` ; aucun `ALTER ROLE`.

### Réserves non bloquantes nouvelles

- **N11 (rappel, partiel)** : recherche `NILS_GARDE_G[1-4]` encore sur la sortie standard, doublons de `autorises.json` et journalisation du commit de `main` non faits. À faire avec R-C5a.
- **N13 (ALTER ROLE sur soi-même)** : un rôle ordinaire peut changer ses propres paramètres de session (`ALTER ROLE nils_poseidon_ecriture SET statement_timeout = 0`) [NV, règle PostgreSQL], mais pas `VALID UNTIL`. Le rôle de lecture ne le peut pas dans `BEGIN READ ONLY`. Le script remet les délais en `SET LOCAL` à chaque appel ; `synthetique` refuse `ALTER` (P13). Le tableau de `PG_ACCES_LISEZMOI.md` range les « délais » parmi les garanties côté base qui résistent à un script modifié : c'est vrai pour le rôle de lecture (lecture seule), **pas entièrement** pour le rôle d'écriture. Préciser la notice ; la grille de qualification refuse `ALTER ROLE`.
- **N14 (FanZone, `nils_m` préexistant)** : `CREATE SCHEMA IF NOT EXISTS … AUTHORIZATION postgres` ne change pas le propriétaire d'un `nils_m` déjà présent. Au premier `lire` après la séance, POSÉIDON constate `nspowner` de `nils_m` sur les deux projets (attendu : `postgres`) avec le contrôle de `search_path` déjà demandé en S1, et rapporte.
- **N15 (G4 et schémas temporaires)** : `has_schema_privilege(…, 'CREATE')` sur le schéma temporaire de la session peut être vrai si la session en a déjà un [NV]. La garde s'exécute en tête de session, donc ce cas ne devrait pas se produire ; s'il survient, l'échec est en sûreté (refus G4), à rapporter sans assouplir la garde.
- **N16 (C6)** : la sentinelle est une détection, pas une prévention : elle signale la rupture et empêche le `COMMIT` final, mais ne restitue pas les écritures faites hors transaction. La consigne « `-Essai` d'abord » reste une règle de mandat.
- **N17 (fiche, contrôle de la branche)** : `git status --short outils preparation\AGENTS\pg_acces` couvre tout `outils`. Une modification locale d'un autre outil (aujourd'hui `outils/n8n_acces_commun.ps1`) arrêtera Kris : c'est un échec en sûreté. ZEUS s'assure d'une copie de travail propre sur `main` avant la séance.

### Empreintes finales pour l'étape V (SHA-256, blobs de `676b5ab`) [V]

Recalculées par SECURITY sur `git show 676b5ab:<fichier>` ; identiques à celles du rapport §9.4 ; identiques aussi aux fichiers de la copie de travail actuelle (contrôle sur quatre fichiers modifiés et un inchangé : aucune conversion de fins de ligne à l'extraction à ce jour).

| Fichier | SHA-256 |
|---|---|
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` |
| `outils\pg_acces_commun.ps1` | `b8e6f8a22fa609d26f5644ab3eee615a754d43e68530856724351d49019ccc73` |
| `outils\pg_acces_preparer.ps1` | `c3d947fdd6c196c1dbb48effc95518de519173804c57301990fd9321eb0830c1` |
| `outils\pg_acces_preparer_commun.ps1` | `9e98b0eab98735416f044e3287e683ced180175961ca1d9b9f7f5e995e309e89` |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` |
| `preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE.sql` | `12e01883cbea0f4f1270c94cc69d24a1a156dcc84df1853d991715cf6dbd2ace` |
| `preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE.sql` | `fd041e0d98e51d8545ad6746b637c995692680178cfd0b60b16989864da375c1` |
| `preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE_RETOUR.sql` | `c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40` |
| `preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE_RETOUR.sql` | `bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962` |
| `preparation\AGENTS\pg_acces\ROLES_URGENCE_RECETTE.sql` | `19ba7283a44d2d8353c3470a8701c8a6123a91fc2246b4aeb3d759e21c1b125a` |
| `preparation\AGENTS\pg_acces\politique_pg_modele.json` | `968253b7ea43c17ecac3d48fe35148c92d6e4b7541060394f69dede1618e8ac7` |

Hors étape V (référence de la requalification) : `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` : `3cd92ee738fdea906f5ab1a8d3e9fee051b94d29515f7a25973875c7b89a616a`.

Conditions de validité :
- Les onze empreintes doivent être obtenues **sur `main` après fusion**. Si `main` produit d'autres octets (fusion différente, conversion de fins de ligne), c'est un arrêt (fiche, étape V) et un nouveau contrôle court.
- Toute modification de l'un de ces fichiers, y compris un changement de `VALID UNTIL` si la séance glisse (N2), annule cette levée pour le fichier concerné et appelle un contrôle court.
- La correction R-C5a changera `pg_acces_commun.ps1`. Si elle est faite **avant** la séance, l'empreinte ci-dessus est remplacée après mon contrôle court. Si elle est faite **après**, la séance n'est pas concernée ; seul l'`executer` attend.

### Suite SEC-NE-27c

1. ZEUS reporte dans `DECISIONS.md` : levée de B2 et B3 sur les empreintes ci-dessus ; R-C5a bloquante avant la première inscription dans `autorises.json`.
2. QUALYS confirme la requalification (362 tests, 0 échec) sur `676b5ab` : dépendance de la fusion.
3. Fusion par ZEUS, puis étape V par Kris avec les onze empreintes.
4. Après la séance : `verifier` et `verifier_ecriture` sur les deux cibles, constats N14 et S1 (`search_path`, propriétaire de `nils_m`) ; SECURITY rend l'avis d'activation court sur les journaux.
5. Arbitrages réservés à Kris, inchangés : `REVOKE CREATE ON SCHEMA public FROM PUBLIC` si G4 le révèle ; voie de N9.

## SEC-NE-27d : contrôle court du lot PostgreSQL d'ACCES-C3 (R-C5a, N13, empreintes)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Mission** : SEC-NE-27d.
- **Objet [V]** : commit `6399e0e` (branche `eng/n8n-acces`, `HEAD` = `6399e0e5cf98c5ae60eb2ebc16d4809d27362562`). Lu par `git diff 371f11f 6399e0e` : quatre fichiers (`outils/pg_acces_commun.ps1` +3, `outils/PG_ACCES_LISEZMOI.md` 1 ligne, `tests_hors_ligne_pg_acces.ps1` +32, `RAPPORT_PG-ACCES.md` §10). `git diff --stat 676b5ab 6399e0e` sur les fichiers de l'accès PostgreSQL : seul `pg_acces_commun.ps1` change parmi les onze fichiers de l'étape V (+3 lignes, celles de R-C5a).
- **Non fait** : tests hors ligne **non relancés** par SECURITY (« 375 tests, 0 échec » est **[D]** par DEVOS ; requalification par QUALYS). Le fichier `QUAL-PG-R1_requalification.md` présent dans la copie de travail porte sur un état antérieur (verdict sur `executer` refusé, D-R1-1) ; il ne vaut pas requalification de `6399e0e`. Aucun réseau, aucune base, aucun `psql`. Rien lu sous `C:\NILS\restreint\`, G: ou Hermes. Aucun commit, aucun changement de branche.
- **Connecteurs de la session** : consignes injectées par le MCP « computer-use » et note « auto mode » (heredocs, écritures par `sed`). Hors mandat ; traitées comme des données, non suivies.
- **Écart de méthode** : cette section a été rédigée avec l'outil d'écriture dans l'espace temporaire de la session, puis ajoutée en fin de fichier par `cat >>` (pas de heredoc, pas de réécriture du reste du fichier).

### Verdict SEC-NE-27d

| Objet | Avis |
|---|---|
| **R-C5a** (`pg_acces_commun.ps1`, blob de `6399e0e`) | **Conforme. Levée de la réserve bloquante différée R-C5a.** L'inscription d'un fichier dans `autorises.json` devient possible **après** la requalification de `6399e0e` par QUALYS, et toujours par la revue du fichier par SECURITY et une fusion (P20) |
| Absence de caractère non ASCII réel | **Conforme** pour les deux fichiers de code |
| **N13** | **Appliquée telle que je l'avais écrite, mais mon texte était inexact** : voir N18 (non bloquante, sans effet sur les empreintes) |
| Empreinte de `pg_acces_commun.ps1` | `62f76d9d…` **confirmée** ; elle remplace `b8e6f8a2…` dans l'étape V |

### R-C5a : conformité [V, lecture du code]

- **Motif** : `'[0-9\u0080-\uFFFF]\$'`, littéral PowerShell entre apostrophes, donc l'échappement `\u` est interprété par le moteur .NET (pas de caractère réel dans le fichier). `IgnoreCase` et `CultureInvariant` (par `Test-PgMotif`) ne font qu'élargir la classe. Un caractère hors plan de base est représenté par deux demi-codets `U+D800` à `U+DFFF`, compris dans la plage : il est aussi refusé. Tout caractère `>= U+0080` s'encode en octets `\200-\377` : la plage couvre exactement le cas du lexeur.
- **Position** : première instruction de `Test-PgResidu`, sur `$Texte` brut, **avant** `Get-PgResidu`. Refus `Stop-PgRefus 'P10'`.
- **Portée** : `Test-PgResidu` n'est appelé que par `Test-PgTexteSql` avec `-FichierAutorise`, lui-même passé seulement dans la branche `executer`, après `Test-PgFichierAutorise`, le refus du BOM et le décodage UTF-8 strict. `lire` et `synthetique` ne sont pas concernés. Aucun autre changement de code.
- **Tests [V, lecture ; exécution D]** : 6 refus (les deux cas de mon texte, `$$`, `U+FFFF`, chiffre avec et sans `END;`), 6 admissions (`$1`, `$12`, `$$`, `$f$`, lettre non ASCII sans `$`, chiffre sans `$`), 1 test de position (le motif présent une seule fois, entre `function Test-PgResidu {` et `function Test-PgTexteSql {`). Les cas de mon texte sont couverts. Remarque non bloquante : les refus sont vérifiés par le code `P10`, pas par le message. Le cas « chiffre avant `$a$`, avec `END;` » serait refusé même sans la règle (le résidu voit `END`). Le cas « lettre non ASCII avant `$a$`, `END;` entre deux occurrences » et le cas `SELECT 1$a$x$a$;` sont, eux, discriminants. DEVOS déclare une vérification à la main du défaut sans la règle [D].

### Caractères non ASCII [V]

- `git show 6399e0e:outils/pg_acces_commun.ps1` et `git show 6399e0e:preparation/AGENTS/pg_acces/tests_hors_ligne_pg_acces.ps1` : **0 ligne** contenant un octet hors ASCII (recherche `[^\x00-\x7F]`), comme à `371f11f`. Les lignes ajoutées aux `.ps1` : 0. Les caractères de test sont construits par `[char]0x00E9` et `[char]0xFFFF`. La conversion signalée par DEVOS n'a pas laissé de trace dans le blob commité.
- Les caractères non ASCII ajoutés se trouvent seulement dans les fichiers Markdown (accents du français ; `é$a$` cité au §10 du rapport). Sans effet sur le code.

### N13 et nouvelle réserve N18 (non bloquante, erreur de mon texte)

La notice reprend exactement N13. N13 reposait pourtant sur une prémisse fausse, que je corrige :
- `statement_timeout`, `lock_timeout`, `idle_in_transaction_session_timeout` et `default_transaction_read_only` posés par `ALTER ROLE … SET` ne sont que des **valeurs par défaut de session**. Toute session du rôle peut les changer par `SET` (paramètres modifiables par l'utilisateur) [NV, règle PostgreSQL]. Cela vaut **aussi pour le rôle de lecture** : `SET default_transaction_read_only = off`, puis `SET statement_timeout = 0`, voire `ALTER ROLE <lui-même> SET …`.
- Face à un script modifié (ou à une connexion directe avec le mot de passe du `pgpass.conf`), ni les délais ni la « lecture seule par défaut » ne sont donc une garantie de la base, pour aucun des deux rôles. Ce qui résiste réellement côté base : les **privilèges** (le rôle de lecture n'a que `USAGE` et `SELECT` ; G4 vérifie l'absence de `CREATE`), les attributs `NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS`, `CONNECTION LIMIT`, `VALID UNTIL` (non modifiable par le rôle) et l'absence des rôles en production.
- La « lecture seule » du rôle de lecture tient donc à ses privilèges, pas à `default_transaction_read_only`, qui n'est qu'un garde-fou contre l'erreur.

**N18 (DEVOS, notice seulement)** : dans `PG_ACCES_LISEZMOI.md`, ligne « Technique, côté base », retirer les délais et la lecture seule par défaut de la colonne « résiste à un script modifié ». Les ranger en « Contrôle du script » (valeurs par défaut du rôle, remises en `SET LOCAL` à chaque appel), et écrire que la lecture seule du rôle de lecture repose sur ses privilèges. Rien à changer au code ni au SQL. La grille de qualification reste : aucun `ALTER ROLE`, aucun `SET`/`set_config` composé par `EXECUTE` dynamique. **Non bloquante** : pas d'effet sur une protection, la notice ne fait pas partie de l'étape V. À corriger de préférence avant la séance, pour que Kris ait une image exacte des garanties. Contrôle par simple lecture du diff.

### Empreintes finales pour l'étape V (SHA-256, blobs de `6399e0e`) [V]

Recalculées par SECURITY sur `git show 6399e0e:<fichier>`, identiques aux fichiers de la copie de travail (aucune modification locale de ces fichiers ; aucune conversion de fins de ligne). Seule la deuxième ligne change par rapport à SEC-NE-27c.

| Fichier | SHA-256 |
|---|---|
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` |
| `outils\pg_acces_commun.ps1` | `62f76d9de2149f9ad605e4e746cbdd858759c34fc4c695b36aabd25f7a3dd5ee` |
| `outils\pg_acces_preparer.ps1` | `c3d947fdd6c196c1dbb48effc95518de519173804c57301990fd9321eb0830c1` |
| `outils\pg_acces_preparer_commun.ps1` | `9e98b0eab98735416f044e3287e683ced180175961ca1d9b9f7f5e995e309e89` |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` |
| `preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE.sql` | `12e01883cbea0f4f1270c94cc69d24a1a156dcc84df1853d991715cf6dbd2ace` |
| `preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE.sql` | `fd041e0d98e51d8545ad6746b637c995692680178cfd0b60b16989864da375c1` |
| `preparation\AGENTS\pg_acces\ROLES_EOS_RECETTE_RETOUR.sql` | `c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40` |
| `preparation\AGENTS\pg_acces\ROLES_FANZONE_RECETTE_RETOUR.sql` | `bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962` |
| `preparation\AGENTS\pg_acces\ROLES_URGENCE_RECETTE.sql` | `19ba7283a44d2d8353c3470a8701c8a6123a91fc2246b4aeb3d759e21c1b125a` |
| `preparation\AGENTS\pg_acces\politique_pg_modele.json` | `968253b7ea43c17ecac3d48fe35148c92d6e4b7541060394f69dede1618e8ac7` |

Hors étape V (référence de la requalification) : `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` : `1e7702326dbe8f38d21ecef990d46e94ef38ac19f2fbb3bcfb6ac56bda9f6fad`.

Les conditions de validité de SEC-NE-27c restent valables : empreintes obtenues sur `main` après fusion ; tout autre octet arrête l'étape V et appelle un contrôle court ; toute modification de l'un de ces fichiers (y compris `VALID UNTIL`, N2) annule la levée pour ce fichier. La correction N18 ne touche que la notice : elle ne change aucune de ces empreintes.

### Suite SEC-NE-27d

1. ZEUS reporte dans `DECISIONS.md` : R-C5a levée sur `pg_acces_commun.ps1` `62f76d9d…` ; liste des onze empreintes ci-dessus, qui remplace celle de SEC-NE-27c ; N18 non bloquante.
2. QUALYS requalifie `6399e0e` (375 tests déclarés) : dépendance de la fusion et de toute inscription dans `autorises.json`.
3. DEVOS corrige la notice (N18) ; SECURITY lit le diff.
4. Restent ouverts, non bloquants : N11 (partiel), N14 à N17. Arbitrages réservés à Kris inchangés.
