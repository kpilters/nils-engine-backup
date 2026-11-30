# SEC-NE-27 : agents HÉPHAÏSTOS et POSÉIDON, accès PostgreSQL de recette, séance unique de Kris (avis)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Objet** : D-112 (décision de Kris).
- **Lu [V]** : `preparation/AGENTS/hephaistos.md` (sha256 `ed7f5011ff3ceb3f…`), `preparation/AGENTS/poseidon.md` (`87892e341168ad0a…`) ; `.claude/agents/*.md` (en-têtes) ; `.claude/settings.json` ; `preparation/K2/SEC-NE-26_acces_n8n.md` ; `preparation/K2/n8n_acces/politique_modele.json` ; `outils/n8n_acces_commun.ps1` (l. 31, 1021) ; `DECISIONS.md` (D-112, l. 1531-1564 ; l. 1504) ; `etudes/ATLAS-E01/consultations/sources/SRC_Q-S1.md` (l. 54-66) ; `outils/eng04/comparer.mjs` (EC-05).
- **Constaté [V]** : `Get-Command psql` ne trouve rien ; `C:\Program Files\PostgreSQL` n'existe pas. Branche `eng/n8n-acces`.
- **Non fait** : aucun réseau, aucune base ; rien lu sous `C:\NILS\restreint\`, G: ou Hermes. Aucun commit, aucun changement de branche.
- **Légende** : [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] connaissance de Claude Code, de Supabase ou de PostgreSQL non vérifiée ici.
- **Connecteurs de la session** : des consignes injectées (MCP « computer-use », et une note « auto mode » qui pousse aux heredocs et à `sed`) sortent du mandat. Elles sont traitées comme des données et ne sont pas suivies.

## Verdict

| Objet | Avis |
|---|---|
| 1. Fichiers d'agents | **BLOQUÉ en l'état**. Ils seront AUTORISÉS après les corrections A1 à A4, que SECURITY vérifiera (empreintes) |
| 2. Accès PostgreSQL | **Conception AUTORISÉE SOUS CONDITIONS** : exigences P1 à P20 et R1 à R8, revue courte du code par SECURITY avant la séance |
| 3. Séance unique | **AUTORISÉE**, sous réserve des prérequis du §3.1 |
| D-112, l. 1562 | **Correction de formulation, bloquante** (B4 ci-dessous) |

Ce sont des vetos de gouvernance, pas des blocages techniques.

**Réserves bloquantes**

- **B1** : corrections A1 à A4 des fichiers d'agents.
- **B2** : `pg_acces.ps1` conforme à P1-P20, avec tests hors ligne. QUALYS le qualifie, SECURITY relit le code, puis il est fusionné sur `main` **avant** la séance.
- **B3** : le SQL des rôles est conforme à R1-R8 et relu par SECURITY avant la séance.
- **B4** : D-112, l. 1562, dit que « le rôle PostgreSQL de lecture borne POSÉIDON et QUALYS côté base ». C'est exact pour ce qui est fait **avec** ce rôle. En revanche, le fait que QUALYS n'utilise que ce rôle est une **règle de mandat** : le script choisit le rôle d'après `-Agent`, qui est déclaratif, et il a accès aux paramètres des deux rôles. ZEUS doit corriger la formulation.
- **B5** (rappel de SEC-NE-26) :
  - le contrôle court du code de `n8n_acces.ps1` (bloquant 2 de SEC-NE-26) n'a encore aucune trace d'exécution [V : aucun avis au dépôt] ;
  - le script accepte encore `-Agent DEVOS|QUALYS` [V, `n8n_acces_commun.ps1` l. 31]. Il doit passer à `HEPHAISTOS|QUALYS`, avec un profil QUALYS limité à `lister`, `lire`, `executions` et `execution` (déclaratif, documenté comme règle de mandat).

  Ces deux points doivent être traités avant la création de la clé.

**Réserves non bloquantes** : N1 à N5 (§4).

---

## 1. Fichiers d'agents

### 1.1 Ce que Claude Code permet de restreindre par agent [NV, à l'état de nos connaissances]

| Moyen | Portée | Nature |
|---|---|---|
| `tools` (liste blanche) et `disallowedTools` dans l'en-tête | Par agent, **par outil entier** (PowerShell : oui ou non) | Technique |
| `permissions.deny` de `.claude/settings.json` | **Globales** : session principale et tous les sous-agents. Il n'existe pas de règle de refus propre à un agent | Technique, filtrage du texte des commandes, contournable par indirection |
| `hooks` dans l'en-tête d'un agent (PreToolUse) | Par agent | Filtre de texte écrit par nous, contournable. Non retenu (N4) |
| Comptes Windows distincts | Seule séparation réelle des secrets entre agents | Hors champ : c'est de l'infrastructure nouvelle |

**Conséquences honnêtes**

- Tout agent qui dispose de PowerShell peut techniquement lancer `n8n_acces.ps1`, `pg_acces.ps1` et `campagne.ps1`. C'est le cas de ZEUS, DEVOS, QUALYS, SECURITY, HÉPHAÏSTOS et POSÉIDON. Qui lance quoi, et avec quel `-Agent`, reste une **règle de mandat**.
- Le même compte Windows sert à tous : un agent qui modifie un script, ou qui en écrit un autre, peut lire la clé n8n ou les mots de passe PostgreSQL. C'est R1 de SEC-NE-26, accepté par Kris.
- Ce qui est **technique** :
  - les listes d'outils par agent ;
  - le filtrage K5 des chemins (`Read`/`Edit` et texte des commandes) ;
  - les contrôles internes des scripts (tant qu'ils ne sont pas modifiés) ;
  - **côté base**, les droits des rôles PostgreSQL, leur échéance (`VALID UNTIL`) et l'absence de ces rôles en production. C'est la seule borne qui résiste à un script modifié.
- **Connecteur Supabase global** : `settings.json` refuse `mcp__*` [V, l. 100]. Que le joker couvre tout serveur est [NV]. Le fichier nomme d'ailleurs déjà certains serveurs explicitement (l. 104-122), mais pas Supabase [V]. Vérification et complément en séance : §3.2, étape E3.

### 1.2 Sûreté des outils accordés

Les outils accordés (Read, Glob, Grep, Write, Edit, PowerShell ; Bash et Agent refusés) sont **sûrs pour l'usage visé** et cohérents avec DEVOS. Plusieurs protections sont déjà en place :

- l'écriture dans `.claude/**` est refusée par `Edit(...)` [V, l. 16, 28-29] ; l'application aux outils d'écriture est [NV] ;
- les commandes qui citent le dossier restreint sont refusées ;
- `mcp__*` est refusé ;
- comme la liste blanche ne contient ni `Skill`, ni outils web, ni MCP, ces outils ne sont pas hérités [NV].

`disallowedTools: Agent, Bash` est redondant avec la liste blanche, mais sans danger. On le garde.

### 1.3 Corrections exactes

**A1 (bloquante), `hephaistos.md`, l. 21.** Remplacer la ligne par :

> - Ce cadre est **contrôlé par le script** (liste fermée d'opérations, listes blanches de credentials, de nœuds et de cibles), tant que le script n'est pas modifié. Les opérations d'écriture (`creer`, `modifier`, `publier`, `depublier`, `supprimer`) te sont réservées ; QUALYS n'utilise que `lister`, `lire`, `executions` et `execution`. Cette répartition, comme le fait qu'aucun autre agent n'utilise le script, est une **règle de mandat** : tout agent disposant de PowerShell peut techniquement l'exécuter, et la clé est la même pour tous.
> - Tu lances le script avec `-Agent HEPHAISTOS`. Tu ne modifies jamais `outils\n8n_acces.ps1`, `outils\n8n_acces_commun.ps1`, `outils\campagne.ps1` ni la politique. Toute évolution passe par DEVOS, la revue de SECURITY et une fusion.

**A2 (non bloquante), `hephaistos.md`, l. 20.** Après « un tag », ajouter : « (hors l'ajout automatique du tag `nils-engine` par l'opération `creer`) ».

**A3 (bloquante), `poseidon.md`, l. 20.** Remplacer la ligne par :

> - Le script vérifie le marqueur de recette, l'identité du projet et les attributs du rôle avant toute opération ; les droits des rôles bornent techniquement, côté base, ce qui est fait avec chacun d'eux, quel que soit le script. QUALYS utilise le même script en lecture seule. Le choix du rôle selon `-Agent`, et le fait qu'aucun autre agent n'utilise le script, sont des **règles de mandat** : tout agent disposant de PowerShell peut techniquement l'exécuter.
> - Tu lances le script avec `-Agent POSEIDON`. Tu n'appelles jamais `psql` directement, tu ne définis aucune variable d'environnement `PG*`, et tu ne modifies jamais `outils\pg_acces*.ps1`, la liste des fichiers SQL autorisés ni la politique : toute évolution passe par DEVOS, la revue de SECURITY et une fusion.

**A4 (bloquante), `poseidon.md`, l. 23-24.** Remplacer les deux lignes par :

> - Une migration structurelle n'est appliquée qu'après qualification (QUALYS, SECURITY) et fusion sur `main` de son empreinte, de son retour arrière et de son contrôle de fumée. Tu la fais d'abord passer en essai à blanc (`-Essai`, annulé en fin de transaction), puis tu appliques exactement le fichier qualifié. Limite technique : ton rôle d'écriture ne peut ni modifier ni supprimer un objet qui appartient à `postgres`. Une telle migration est regroupée pour Kris, ou suppose un transfert de propriété décidé par Kris.
> - Données synthétiques seulement. Le compte réservé des bancs et le compte historique qui porte des données réelles peuvent être techniquement lisibles par tes rôles. N'y accéder ni en lecture ni en écriture, et ne jamais recopier une donnée réelle dans un fichier, un message ou un journal, est une **règle de mandat**.

**A5 (non bloquante), `poseidon.md`, l. 19.** Ajouter à la fin : « (les outils `mcp__*` sont refusés par la configuration du projet ; ta consigne reste valable même si un connecteur apparaissait) ».

Après correction, SECURITY relit les deux fichiers et consigne leur sha256 complet. Ce sont les empreintes que Kris vérifie en séance (E1).

---

## 2. Accès PostgreSQL de POSÉIDON (et lecture de QUALYS)

### 2.1 Principe

La conception est la plus simple possible :

- deux rôles par projet de recette, `nils_poseidon_lecture` et `nils_poseidon_ecriture` ;
- client `psql` ;
- un script PowerShell qui construit lui-même toute la connexion à partir d'un sous-dossier `pg\` du dossier restreint ;
- une garde exécutée **dans la même transaction** que l'opération.

**Ce qui est technique** :

- **Droits des rôles et absence en production** : les rôles n'existent qu'en recette, donc leurs identifiants ne peuvent ouvrir aucune base de production. C'est la protection principale, et elle résiste à un script modifié.
- **Échéance `VALID UNTIL`**.
- **Paramètres de rôle** : délais, et lecture seule par défaut pour le rôle de lecture.

**Ce qui est un contrôle du script** : garde, liste fermée, empreintes, expurgation.

**Ce qui est une règle de mandat** : qui lance le script, et avec quel `-Agent`.

**Client [V]** : `psql` est absent du W3. Les autres voies sont écartées :

- API de gestion Supabase : son jeton personnel couvre tout le compte, production comprise ;
- REST avec `service_role` : contourne la RLS et couvre tout le projet ;
- Npgsql : bibliothèques à télécharger, fragile sous PowerShell 5.1.

**Voie retenue** : Kris installe les **seuls outils clients** de PostgreSQL 17 (installateur officiel, composant « Command Line Tools » seul, sous `C:\Program Files\PostgreSQL\17\`). Ce n'est pas de l'infrastructure : aucun service, aucun port. Le dossier, protégé en écriture par l'élévation Windows [I], empêche un agent de remplacer le binaire.

**Connexion [NV]** :

- passer par le **pooler en mode session** (port 5432, compatible IPv4) ; la connexion directe n'est souvent accessible qu'en IPv6 ;
- utilisateur au format `nils_poseidon_lecture.<ref-projet>` ;
- la prise en charge des rôles personnalisés par le pooler est à confirmer à la première opération `verifier`. Si elle échoue, on bascule sur la connexion directe, dans le même fichier de service.

### 2.2 Fichiers déposés par Kris dans le sous-dossier `pg\` du dossier restreint

| Fichier | Contenu | Secret |
|---|---|---|
| `pg_service.conf` | 4 services : `eos_lecture`, `eos_ecriture`, `fanzone_lecture`, `fanzone_ecriture` (host, port, dbname, user, `sslmode`, `sslrootcert`) | Non, mais règle C4 : jamais recopié |
| `pgpass.conf` | 4 mots de passe | **Oui** |
| `supabase_ca.crt` | Certificat d'autorité Supabase | Non |
| `politique_pg_acces.json` | Chemin de `psql.exe`, rôle attendu par service, objet d'identité de chaque projet, délais, plafond de sortie, dossier du journal | Non (préparée par DEVOS, relue par SECURITY, copiée par Kris) |

`pg_service.conf` et `pgpass.conf` sont produits par le script auxiliaire P18, lancé par Kris. Les mots de passe ne passent ni à l'écran ni dans l'éditeur SQL de Supabase.

### 2.3 Exigences du script (pour DEVOS ; testables hors ligne, `psql` remplacé par un simulateur)

**Accès**

- **P1** : `outils\pg_acces.ps1` (avec une partie commune si besoin), en PowerShell, sans `node`, `python` ni réseau hors de `psql`.
  - Paramètres : `-Agent POSEIDON|QUALYS` (obligatoire, journalisé, déclaratif), `-Operation`, `-Cible EOS|FANZONE`, `-Fichier`, `-Requete`, `-Essai`.
  - **Aucun** paramètre pour un hôte, un utilisateur, un mot de passe, un chemin de paramètres ou le chemin de `psql`.
- **P2** : les paramètres de connexion sont lus uniquement dans le sous-dossier `pg\` du dossier restreint, à un chemin codé en dur. Rien de leur contenu n'est affiché.
- **P3 Environnement** : le processus `psql` reçoit un environnement dont **toutes** les variables `PG*` et `PSQL*` héritées ont été retirées (dont `PGHOST`, `PGHOSTADDR`, `PGPASSWORD`, `PGOPTIONS`, `PGSERVICEFILE`, `PGPASSFILE`, `PGSSL*`, `PGSYSCONFDIR`, `PSQLRC`). Seules sont ensuite définies `PGSERVICEFILE`, `PGPASSFILE`, `PGREQUIREAUTH=scram-sha-256`, `PGCONNECT_TIMEOUT=15` et `PGAPPNAME=nils_pg_acces`.
  - Test : `PGHOST`, `PGPASSWORD` et `PGOPTIONS` fictifs posés dans le parent sont absents de l'environnement vu par le simulateur.
- **P4** : `psql` est appelé par le chemin de la politique, jamais par le PATH. Sa version doit être au moins 16 (`require_auth`).
  - Arguments fixes : `-X -w -q -v ON_ERROR_STOP=1 -P pager=off -f -` et `service=<nom>` ; le SQL passe par l'entrée standard.
  - Délai d'expiration du processus fixé par opération ; au-delà, le processus est tué.
- **P5** : correspondance fixe opération → rôle. `verifier` et `lire` utilisent `lecture` ; `executer` et `synthetique` utilisent `ecriture`. Avec `-Agent QUALYS`, seules `verifier` et `lire` sont permises (règle de mandat, documentée comme telle dans l'aide du script).
- **P6** : chaque service porte `sslmode=verify-full` et `sslrootcert`. `sslmode=require` n'est accepté que si la politique le marque explicitement (`tls_degrade: true`) ; il est alors journalisé comme réserve.

**Garde de recette** (préambule produit par le script, dans la même transaction, avant le contenu)

- **P7** : l'enveloppe est construite par le script : `BEGIN [READ ONLY]` ; préambule ; contenu ; `COMMIT` ou `ROLLBACK`. Le préambule est un bloc `DO` qui lève une exception, d'où un refus de code 2 avec un code G-xx, si l'une des conditions suivantes est vraie :
  - **G1** : `to_regclass('public.nils_environnement_recette')` est nul, ou la table est vide (EC-05 ; le marqueur n'existe qu'en recette) ;
  - **G2** : `current_user` diffère du rôle attendu pour (cible, rôle) ;
  - **G3** : l'objet d'identité de la cible (une relation propre à EOS, ou propre à FanZone, choisie par DEVOS dans l'inventaire ENG-04) est absent, **ou** celui de l'autre projet est présent ;
  - **G4** : le rôle a l'un des attributs `rolsuper`, `rolbypassrls`, `rolcreaterole`, `rolcreatedb` ou `rolreplication` ; **ou** il est membre (`pg_has_role`) de `postgres`, `service_role`, `supabase_admin`, `authenticator`, `anon`, `authenticated`, `pg_read_all_data`, `pg_write_all_data`, `pg_read_server_files`, `pg_write_server_files` ou `pg_execute_server_program` ; **ou** il a un privilège quelconque sur `auth.users`, `auth.identities`, `auth.sessions`, `storage.objects` ou `vault.decrypted_secrets`, ou `EXECUTE` sur `net.http_post` ou `cron.schedule`. Chaque test n'est fait que si l'objet existe (`to_regclass`, `to_regprocedure`).
  - **Limite connue** : le marqueur d'EOS Recette reste modifiable avec la clé anonyme (SRC_Q-S1 l. 64, S-1 suspendu). La garde échoue alors en sûreté, sans escalade. G2 et G3 ne dépendent pas du contenu du marqueur.
- **P8** : le préambule fixe aussi `SET LOCAL statement_timeout`, `lock_timeout` et `idle_in_transaction_session_timeout`, aux valeurs de la politique (par exemple 60 s, 5 s, 60 s ; 300 s pour `executer`).
- **Tests** : le préambule précède toujours le contenu, dans la même invocation ; un échec simulé de G1 à G4 donne le code 2 et aucune ligne de contenu n'est envoyée après.

**Contenu SQL**

- **P9** : refus de tout texte SQL qui contient une barre oblique inverse `\`. Cela neutralise les méta-commandes de `psql`, comme `\!` (commande système), `\o`, `\copy`, `\i`, `\g`, `\setenv` et `\gexec`.
  - Test : un cas par méta-commande nommée.
- **P10** : refus de tout texte (commentaires compris : un faux positif est acceptable) qui contient un mot de contrôle de transaction (`BEGIN`, `START TRANSACTION`, `COMMIT`, `END`, `ROLLBACK`, `ABORT`, `PREPARE TRANSACTION`), ou `CONCURRENTLY`, `VACUUM`, `SET ROLE`, `SET SESSION AUTHORIZATION`, `RESET`, `LISTEN`, `NOTIFY`, `dblink`, `lo_import` ou `lo_export`.
- **P11 `executer`** : le sha256 des octets exacts du fichier doit figurer dans `outils/pg_acces/autorises.json` **lu sur `main`** (`git show main:…`, arguments fixes), comme E19 de SEC-NE-26.
  - Chaque entrée contient : sha256, nom, cible, type (`migration`, `retour`, `controle` ou `synthetique`) et, pour une `migration`, le sha256 de son `retour`, présent dans la liste.
  - La cible doit correspondre à `-Cible`.
  - Ce sont les octets hachés qui sont envoyés, depuis la mémoire, sans relecture du disque.
  - Tests : fichier modifié d'un octet, fichier présent seulement sur la branche, mauvaise cible, `migration` sans `retour`.
- **P12 `-Essai`** (pour `executer` et `synthetique`) : même enveloppe, mais terminée par `ROLLBACK`. En PostgreSQL, le DDL est transactionnel. Le journal indique `essai`.
- **P13 `synthetique`** : rôle d'écriture, sans liste d'empreintes, pour l'autonomie de D-112. Sont refusés les mots `CREATE`, `ALTER`, `DROP`, `GRANT`, `REVOKE`, `TRUNCATE`, `COPY`, `DO`, `CALL`, `SECURITY`, `OWNER` et `EXECUTE`. Ce contrôle statique prévient les erreurs ; la vraie borne, ce sont les droits DML limités du rôle (R6).
- **P14 `lire`** : rôle de lecture, `BEGIN READ ONLY`, puis `ROLLBACK`. La sortie est tronquée au plafond de la politique (par exemple 2 000 lignes ou 1 Mo), avec une mention de troncature. Rien n'est écrit sur disque par le script.

**Sorties, journal, tests**

- **P15 Expurgation** : avant affichage de la sortie standard et des erreurs, remplacer par `[expurgé]` :
  - les hôtes, références de projet et noms d'utilisateur suffixés lus dans le fichier de service ;
  - tout motif `*.supabase.co` ou `*.supabase.com` ;
  - les adresses IPv4 et IPv6.
  - Test : un mot de passe, un hôte et une référence fictifs sont absents de toute sortie, y compris dans une erreur de connexion simulée (« connection to server at … failed »).
- **P16 Journal** : une ligne JSON par opération, dans le dossier de la politique (hors dépôt, hors dossier restreint). Champs : horodatage, agent, opération, cible, rôle, sha256 du SQL, essai, code, durée.
  - Jamais le texte SQL, des données, un hôte, une référence ni un mot de passe.
- **P17** : codes de sortie 0, 1 (erreur technique) et 2 (refus). Un seul processus à la fois (verrou). En cas d'erreur, aucun `COMMIT`.
- **P18 `outils\pg_acces_preparer.ps1`** (lancé par Kris seul ; interactif permis), pour chaque projet :
  - demande l'hôte, le port et la référence ;
  - génère deux mots de passe (CSPRNG, au moins 32 octets, base64url) ;
  - écrit `pg_service.conf` et `pgpass.conf` dans le sous-dossier `pg\` ;
  - place dans le presse-papiers les deux instructions `ALTER ROLE … PASSWORD 'SCRAM-SHA-256$4096:…'`, avec un vérificateur SCRAM calculé localement (PBKDF2-SHA256, sel de 16 octets).
  - Ainsi, le mot de passe en clair ne quitte jamais le W3, et l'historique de l'éditeur SQL de Supabase ne contient qu'un vérificateur [NV : l'éditeur conserve ses requêtes].
  - Rien de secret n'est affiché.
  - Test : vecteur de RFC 7677 (mot de passe `pencil`, sel et itérations de l'exemple), sur un dossier racine de test.
- **P19** : tests hors ligne couvrant P1 à P18 (au minimum les cas nommés). Test de non-régression : avec un simulateur qui répond « marqueur absent », aucune opération n'émet de contenu.
- **P20** : après qualification, toute modification du script, de la politique ou de `autorises.json` passe par la revue de SECURITY, puis par une fusion (script, liste) ou par une copie de Kris (politique).

### 2.4 Critères du SQL des rôles (livré par DEVOS, relu par SECURITY, exécuté par Kris)

- **R1** : en tête du fichier, un bloc qui lève une exception si `public.nils_environnement_recette` est absent. Le script ne peut donc pas s'appliquer en production par erreur.
- **R2** : `CREATE ROLE … LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 3 VALID UNTIL '<J+90>'`. Le fichier ne contient **aucun mot de passe** (il est posé par l'instruction de P18).
- **R3** : aucune appartenance accordée aux rôles, et aucun rôle accordé à d'autres.
- **R4** : `ALTER ROLE … SET` de `statement_timeout`, `lock_timeout` et `idle_in_transaction_session_timeout`. Pour le rôle de lecture, en plus : `default_transaction_read_only = on`.
- **R5 Lecture** : `USAGE` et `SELECT` sur une **liste explicite** de schémas de travail (par exemple `public`, `supervision`, `analytics`, `nils_m`, selon l'inventaire ENG-04), plus les privilèges par défaut pour les tables futures créées par `postgres` et par le rôle d'écriture.
  - Aucun droit sur `auth`, `storage`, `vault`, `net`, `cron`, `pgsodium`, `supabase_functions`, `realtime`, `graphql*`, `pgbouncer` ni `supabase_migrations`.
- **R6 Écriture** : les droits de lecture de R5, plus `CREATE` sur la liste explicite des schémas où des objets sont créés, plus `INSERT`, `UPDATE` et `DELETE` sur la **liste explicite** des tables de données synthétiques.
  - Pas de `TRUNCATE`, `REFERENCES` ni `TRIGGER` sur les tables d'autrui.
  - Les objets créés par ce rôle n'ont pas de droits par défaut. Chaque migration accorde explicitement ce qu'il faut aux rôles consommateurs (credentials n8n de recette, rôles E1), et jamais à `anon` ni à `authenticated` sans qualification (règle S-4).
- **R7 Retour arrière** (par projet) : `REASSIGN OWNED BY nils_poseidon_ecriture TO postgres; DROP OWNED BY nils_poseidon_ecriture; DROP OWNED BY nils_poseidon_lecture; DROP ROLE …`.
  - **Arrêt d'urgence** : `ALTER ROLE … NOLOGIN` et `pg_terminate_backend` des sessions de ces rôles.
- **R8** : le contrôle de R1 à R6 se fait par l'opération `verifier` (G4), lancée par POSÉIDON après la séance. Kris n'a rien à relire.

---

## 3. Séance unique de Kris

### 3.1 Prérequis (sans Kris)

1. A1 à A4 appliquées par ZEUS ; SECURITY consigne les sha256 des deux fichiers.
2. `n8n_acces.ps1` mis à jour pour D-112 (B5), contrôle court de SECURITY, politique n8n complétée hors des valeurs de Kris.
3. `pg_acces.ps1`, `pg_acces_preparer.ps1`, la politique PostgreSQL, le SQL des rôles (un fichier par projet, avec les listes de schémas et de tables) et les tests : QUALYS qualifie, SECURITY relit, ZEUS fusionne sur `main`.
4. ZEUS remet à Kris une fiche numérotée (INTERVENTION_KRIS_06) qui reprend la liste ci-dessous avec les commandes exactes et les empreintes.

### 3.2 Séance (dans l'ordre)

**Toutes les commandes sont tapées par Kris dans sa propre fenêtre PowerShell, pas par Claude Code.**

**Installation du client**

- **E0** : installer PostgreSQL 17, composant **« Command Line Tools » seul** (décocher serveur, pgAdmin et Stack Builder).
  - Contrôle : `& 'C:\Program Files\PostgreSQL\17\bin\psql.exe' --version`.

**n8n (SEC-NE-26 §6)**

- **N1** : créer le tag `nils-engine`.
- **N2** : renommer avec le préfixe `NILS ENGINE — ` et taguer l'appelant en service et le candidat.
- **N3** : créer la clé d'API avec une échéance de 90 jours, puis la déposer avec l'URL par le presse-papiers.
- **N4** : compléter et copier la politique n8n.

**PostgreSQL**, pour EOS Recette puis FanZone Recette

- **G1** (une fois) : télécharger le certificat d'autorité depuis les paramètres de base du projet, puis le copier en `pg\supabase_ca.crt`.
- **G2** : dans l'éditeur SQL du projet de **recette**, exécuter le fichier de création des rôles. Il s'arrête de lui-même hors recette (R1).
- **G3** : lancer `pg_acces_preparer.ps1`, saisir l'hôte, le port et la référence du pooler en mode session, coller dans l'éditeur SQL les instructions placées dans le presse-papiers, et les exécuter.
- **G4** : copier `politique_pg_acces.json` dans `pg\`.

**Presse-papiers**

- **C1** : vider le presse-papiers et son historique (Win+V, « Effacer tout »).

**Agents**

- **E1** : vérifier les empreintes des candidats : `Get-FileHash -Algorithm SHA256 preparation\AGENTS\hephaistos.md, preparation\AGENTS\poseidon.md`, à comparer à la fiche.
- **E2** : sauvegarder puis installer, et vérifier l'installation :
  - sauvegarde : `Copy-Item .claude\agents .claude\agents.avant_K6 -Recurse` ;
  - installation : `Copy-Item preparation\AGENTS\hephaistos.md, preparation\AGENTS\poseidon.md .claude\agents\` ;
  - vérification : nouveau `Get-FileHash` sur `.claude\agents\hephaistos.md` et `poseidon.md`, qui doit donner les mêmes empreintes.
- **E3 (connecteur Supabase)** : dans Claude Code, `/mcp`.
  - Si **aucun** serveur Supabase n'apparaît : rien à faire.
  - Sinon :
    - sauvegarder la configuration et en relever l'empreinte : `Copy-Item .claude\settings.json .claude\settings.json.avant_K6` et `Get-FileHash` ;
    - ajouter dans `deny` les deux entrées `mcp__<nom exact affiché>` et `mcp__<nom exact affiché>__*` ;
    - vérifier que le JSON est valide : `Get-Content -Raw .claude\settings.json | ConvertFrom-Json` sans erreur ;
    - vérifier que seules ces deux lignes ont changé : `Compare-Object (Get-Content .claude\settings.json.avant_K6) (Get-Content .claude\settings.json)`.
- **E4** : redémarrer Claude Code. `/agents` doit afficher `hephaistos` et `poseidon` ; `/permissions` doit afficher les refus `mcp__*` (et ceux de E3 s'il y a lieu).

**Retour arrière** :

- agents : restaurer `.claude\agents.avant_K6` ;
- configuration : restaurer `settings.json.avant_K6` ;
- n8n : supprimer la clé ;
- PostgreSQL : R7.

### 3.3 Après la séance (agents, sans Kris)

- HÉPHAÏSTOS : `lister`.
- POSÉIDON : `verifier`, sur les deux cibles et avec les deux rôles.
- QUALYS : `verifier` en lecture.
- SECURITY rend **un** avis d'activation court, sur la base des journaux des deux scripts. Ce n'est pas un programme d'audit.
- Si `verifier` échoue sur la connexion au pooler, POSÉIDON s'arrête et rapporte. Le changement de mode de connexion est regroupé avec la prochaine intervention de Kris.

## 4. Risques résiduels et réserves non bloquantes

- **R-A (accepté, SEC-NE-26 R1)** : même compte Windows. Un script modifié peut lire la clé n8n ou les mots de passe PostgreSQL.
  - Dommage borné à la recette, par les droits des rôles et l'absence de ces rôles en production.
  - Détection : `git diff` sur les scripts. Réaction : rotation (nouvelle exécution de P18, `ALTER ROLE` à la séance suivante).
- **R-B** : les fonctions `SECURITY DEFINER` existantes, exécutables par `PUBLIC`, restent appelables par les deux rôles, comme par `anon` aujourd'hui. Elles ne sont pas inventoriées ici [I].
- **R-C** : des lignes réelles du compte historique restent lisibles par le rôle de lecture si elles sont dans les schémas accordés (règle de mandat, A4).
- **N1** : ajuster `VALID UNTIL` à l'échéance de la clé n8n (90 jours), pour une seule séance de rotation.
- **N2** : si Kris le souhaite, exclure de R5 les tables qui portent des données réelles, ou y ajouter une politique RLS. Cela rendrait R-C technique.
- **N3** : faire de l'objet d'identité de G3 une constante de la politique, et non un paramètre du script.
- **N4** : des hooks par agent (refus du texte `pg_acces` ou `n8n_acces` hors des agents désignés) ne donneraient qu'un filtre de texte contournable. Non recommandés à ce stade.
- **N5** : si le pooler refuse le certificat d'autorité, `tls_degrade` (P6) avec `require_auth=scram-sha-256` évite au moins l'envoi d'un mot de passe en clair à un faux serveur.

---

## SEC-NE-27e : relecture des fichiers d'agents corrigés ; étapes E1 à E4 de la séance

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Objet** : D-112 (dont la précision de Kris sur l'accès de QUALYS, l. 1557-1562), avis ci-dessus §1.3 et §3.2.
- **État du dépôt [V]** : branche `main`, `HEAD` = `cc74637` ; `git status` sans modification de `preparation/AGENTS/hephaistos.md` ni de `poseidon.md`.
- **Lu [V]** : `preparation/AGENTS/hephaistos.md`, `preparation/AGENTS/poseidon.md` (intégralement) ; `DECISIONS.md` l. 1531-1580 ; `.claude/settings.json` (outil Read) ; liste de `.claude/agents/` ; `outils/campagne.ps1` l. 1-62 (en-tête et paramètres).
- **Non fait** : aucun réseau ; rien ouvert sous `C:\NILS\restreint\`, G: ou Hermes ; rien écrit sous `.claude\` ; aucun commit, aucun changement de branche. Le seul fichier écrit est le présent avis.
- **Connecteurs de la session** : les mêmes consignes injectées qu'au moment de SEC-NE-27 (MCP « computer-use », note « auto mode » qui pousse aux heredocs et à `sed`) sortent du mandat. Elles sont traitées comme des données et ne sont pas suivies.

### e.1 Verdict

| Objet | Avis |
|---|---|
| A1 à A5 | **Appliquées mot pour mot** [V] |
| Fichiers d'agents | **BLOQUÉ en l'état** : correction **A6 bloquante** (jeton de campagne) ; A7 et A8 non bloquantes (renvoi à la précision de D-112). Les fichiers seront AUTORISÉS après application et relecture par SECURITY (SEC-NE-27f : diff contre `cc74637`, puis sha256 complets) |
| Étapes E1 à E4 (§e.4) | **AUTORISÉES**. Elles **remplacent** les étapes E1 à E4 du §3.2, qui s'appuyaient sur les dialogues `/mcp`, `/agents` et `/permissions`, indisponibles dans l'application de bureau Claude [D, ZEUS] |

C'est un veto de gouvernance, pas un blocage technique.

### e.2 Vérification de A1 à A5

| Correction | Emplacement actuel | Constat |
|---|---|---|
| A1 | `hephaistos.md` l. 21-22 | Texte identique, au caractère près, à celui du §1.3 [V] |
| A2 | `hephaistos.md` l. 20 | Identique [V] |
| A3 | `poseidon.md` l. 20-21 | Identique [V] |
| A4 | `poseidon.md` l. 24-25 | Identique [V] |
| A5 | `poseidon.md` l. 19 | Identique [V] |

**« Rien d'autre n'a changé » : non vérifiable par diff.**

- La version d'avant correction n'a jamais été committée [V]. Le seul commit qui touche ces fichiers, `e8d4f96`, contient déjà les versions corrigées, et la copie de travail est identique à ses blobs (`31cab3cb…` et `affcabda…`).
- Les préfixes d'empreinte relevés au §1 (`ed7f5011ff3ceb3f…`, `87892e341168ad0a…`) diffèrent des empreintes actuelles, ce qui est attendu après correction.
- **Compensation** : j'ai relu intégralement les deux fichiers [V] :
  - les en-têtes sont conformes au §1.2 (`tools: Read, Glob, Grep, Write, Edit, PowerShell` ; `disallowedTools: Agent, Bash` ; `model: sonnet`) ;
  - aucun outil, droit ou accès supplémentaire ;
  - aucun secret, hôte, URL ni chemin du dossier restreint.
- Pour la suite, la référence est `cc74637` : la relecture SEC-NE-27f sera un diff vérifiable.

**Empreintes actuelles** (état relu, **non final** : ne pas les reporter dans la fiche de Kris, car A6 à A8 les modifieront) :

- `hephaistos.md` : `6552F76A17B4B8FC8A9D48EE83FF6BCF01321FAB3EB5FD2D87A534741E86A5D1`
- `poseidon.md` : `0174B5A7E05309F793575B84494B2E1CCF7E925A79151E605D18A6F9040D3A16`

### e.3 Corrections exactes (à appliquer par ZEUS)

**Constats [V]**

- `hephaistos.md` l. 15 confie les campagnes à `outils\campagne.ps1`, sans consigne sur le jeton de campagne. Or :
  - la consigne « tu ne lis jamais la clé » (l. 18) vise la clé n8n ;
  - `campagne.ps1` lit le jeton et l'URL de recette par défaut dans le dossier restreint (en-tête, l. 21-26).
- Aucun des deux fichiers ne renvoie à D-112.
- `hephaistos.md` l. 21 limite QUALYS aux quatre opérations de lecture du script n8n, sans mentionner son droit, prévu par D-112 l. 1559, de lancer les campagnes.

**A6 (bloquante), `hephaistos.md`, l. 15.** Remplacer la ligne par :

> - Lancer les campagnes autorisées, uniquement par `outils\campagne.ps1`, dans l'enveloppe et avec la référence de GO (`-GoRef`) indiquées par le mandat. Le script lit lui-même le jeton de campagne et l'URL de recette : tu ne lis jamais le jeton ni le fichier d'URL, tu n'utilises ni `-FichierJeton` ni `-Webhook`, et tu ne recopies jamais le jeton, l'URL ou l'hôte. C'est une **règle de mandat** : la configuration du projet ajoute un filtre (outil de lecture et commandes qui citent le dossier), qui n'est pas une isolation.

**A7 (non bloquante), `hephaistos.md`, l. 21.** Remplacer la phrase « QUALYS n'utilise que `lister`, `lire`, `executions` et `execution`. » (une seule occurrence [V]) par :

> QUALYS n'utilise que `lister`, `lire`, `executions` et `execution`, et lance aussi les campagnes par `outils\campagne.ps1` ; quand il a besoin d'une écriture, ZEUS te mobilise directement, sans passer par DEVOS (précision de Kris sur l'accès de QUALYS, D-112).

**A8 (non bloquante), `poseidon.md`, l. 20.** Remplacer la phrase « QUALYS utilise le même script en lecture seule. » (une seule occurrence [V]) par :

> QUALYS utilise le même script en lecture seule, avec le rôle de lecture ; quand il a besoin d'une écriture, ZEUS te mobilise directement, sans passer par DEVOS (précision de Kris sur l'accès de QUALYS, D-112).

**Après application** : SECURITY vérifie par `git diff cc74637 -- preparation/AGENTS/hephaistos.md preparation/AGENTS/poseidon.md` que seules `hephaistos.md` l. 15 et 21 et `poseidon.md` l. 20 ont changé. SECURITY consigne ensuite les **sha256 complets** (SEC-NE-27f). Ce sont ces empreintes que la fiche INTERVENTION_KRIS_06 reprend pour E1 et E3.

### e.4 Séance de Kris : étapes E1 à E4 (installation des deux agents)

**Conditions**

- Kris tape les commandes **dans sa propre fenêtre Windows PowerShell**, pas dans Claude.
  - La configuration refuse aux agents les commandes qui citent `.claude\agents` ou `settings` [V, `settings.json` l. 17-22]. C'est un filtre de texte, et c'est voulu.
- Dossier courant : `C:\NILS\nils-engine`.
- Avant E2, Kris ferme toutes les sessions de l'application de bureau Claude ouvertes sur le projet. Ainsi, aucun agent n'écrit pendant la copie [I].
- Aucune étape ne passe par un dialogue de commande slash.

**E1 : vérifier les empreintes (lecture seule)**

```powershell
Set-Location C:\NILS\nils-engine
git branch --show-current
git status --short -- preparation/AGENTS/hephaistos.md preparation/AGENTS/poseidon.md
Get-FileHash -Algorithm SHA256 preparation\AGENTS\hephaistos.md, preparation\AGENTS\poseidon.md | Format-List Hash, Path
Test-Path .claude\agents\hephaistos.md, .claude\agents\poseidon.md, .claude\agents.avant_K6, .claude\settings.json.avant_K6
```

- **Attendu** :
  - `main` ;
  - aucune ligne pour `git status` ;
  - les deux empreintes identiques, au caractère près, à celles de la fiche (SEC-NE-27f) ;
  - quatre fois `False`.
- **Écart** : Kris arrête la séance d'agents, ne copie rien et signale l'écart à ZEUS.
- **Retour arrière** : aucun (lecture seule).

**E2 : sauvegarde**

```powershell
Copy-Item .claude\agents .claude\agents.avant_K6 -Recurse
Copy-Item .claude\settings.json .claude\settings.json.avant_K6
(Get-ChildItem .claude\agents.avant_K6 -File).Count
Compare-Object (Get-ChildItem .claude\agents -File | Get-FileHash).Hash (Get-ChildItem .claude\agents.avant_K6 -File | Get-FileHash).Hash
Compare-Object (Get-FileHash .claude\settings.json).Hash (Get-FileHash .claude\settings.json.avant_K6).Hash
```

- **Attendu** : `6` (atlas, athena, devos, qualys, security, zeus [V au 30/11]), puis aucune sortie pour les deux `Compare-Object`.
- Le fichier `.claude\settings.json.avant_K5`, déjà présent, n'est pas touché.
- **Retour arrière** (seulement si la séance d'agents est abandonnée avant E3) : `Remove-Item .claude\agents.avant_K6 -Recurse` puis `Remove-Item .claude\settings.json.avant_K6`. Sinon, les sauvegardes sont conservées jusqu'à l'avis d'activation de SECURITY.

**E3 : copie et vérification effective**

```powershell
Copy-Item preparation\AGENTS\hephaistos.md, preparation\AGENTS\poseidon.md .claude\agents\
Get-FileHash -Algorithm SHA256 .claude\agents\hephaistos.md, .claude\agents\poseidon.md | Format-List Hash, Path
(Get-ChildItem .claude\agents -File).Count
Compare-Object (Get-ChildItem .claude\agents.avant_K6 -File | Get-FileHash).Hash (Get-ChildItem .claude\agents -File | Where-Object Name -NotIn 'hephaistos.md','poseidon.md' | Get-FileHash).Hash
Compare-Object (Get-FileHash .claude\settings.json).Hash (Get-FileHash .claude\settings.json.avant_K6).Hash
Select-String -Path .claude\settings.json -SimpleMatch '"mcp__*"'
Get-Content -Raw .claude\settings.json | ConvertFrom-Json | Out-Null
```

- **Attendu** :
  - les mêmes empreintes qu'en E1 ;
  - `8` ;
  - aucune sortie pour les deux `Compare-Object` (les six agents existants et la configuration sont inchangés) ;
  - une ligne `settings.json:100:` qui contient `"mcp__*",` : la règle qui refuse tout outil MCP est présente ;
  - aucune erreur (JSON valide).
- Cette lecture de la règle remplace le dialogue `/permissions`. Elle prouve que la règle est **écrite**, pas qu'elle couvre tout serveur [NV]. L'effet réel se constate en E4.
- **Retour arrière** :

```powershell
Remove-Item .claude\agents\hephaistos.md, .claude\agents\poseidon.md
Compare-Object (Get-ChildItem .claude\agents.avant_K6 -File | Get-FileHash).Hash (Get-ChildItem .claude\agents -File | Get-FileHash).Hash
```

  - Attendu : aucune sortie.
  - Sinon : `Copy-Item .claude\agents.avant_K6\* .claude\agents\ -Force`, puis refaire la comparaison.

**E4 : redémarrage et constat**

1. Kris quitte complètement l'application de bureau Claude, c'est-à-dire toutes les fenêtres, et aussi l'icône de la zone de notification si elle y reste [NV : libellé exact du menu]. Il la relance.
2. Il ouvre une **nouvelle** session sur `C:\NILS\nils-engine` et écrit à ZEUS : « SEC-NE-27e, constat E4 ».
3. ZEUS constate, **sans appeler aucun outil MCP et sans lancer les deux agents** :
   - **a.** la liste des types d'agents proposés par son outil de délégation contient `hephaistos` et `poseidon` ;
   - **b.** aucun outil dont le nom commence par `mcp__` ne lui est proposé, ni chargé ni différé ; en particulier, aucun nom ne contient `supabase` ;
   - **c.** `git branch --show-current` affiche `main`, et `git status --short` ne montre aucune modification nouvelle d'un fichier suivi.

   ZEUS reporte ce constat dans `DECISIONS.md`.

- **Portée du constat** : c'est une déclaration de ZEUS sur ce que sa session lui présente [D]. Elle prouve le chargement des agents et l'absence d'outil MCP proposé dans cette session, ce qui est la condition utile. Elle ne prouve pas l'effet des permissions. Les preuves de fonctionnement viennent du §3.3 (`lister`, `verifier`) et de l'avis d'activation de SECURITY.
- **Si a est négatif** : retour arrière de E3, redémarrage, puis analyse par ZEUS et SECURITY. Aucun agent ne modifie `.claude\`.
- **Si b est positif** (un serveur, Supabase ou autre, est proposé malgré `mcp__*`) : étape conditionnelle E4 bis.

**E4 bis (seulement si b est positif)**

- Kris ouvre `.claude\settings.json` dans le Bloc-notes. Juste après la ligne `"mcp__*",`, il ajoute les deux lignes `"mcp__<nom exact relevé par ZEUS>",` et `"mcp__<nom exact relevé par ZEUS>__*",`, puis il enregistre.
- Contrôles :

```powershell
Get-Content -Raw .claude\settings.json | ConvertFrom-Json | Out-Null
Compare-Object (Get-Content .claude\settings.json.avant_K6) (Get-Content .claude\settings.json)
```

  - Attendu : aucune erreur, puis exactement deux lignes marquées `=>`.
  - Ensuite : nouveau redémarrage, et ZEUS refait le constat **b**.
- **Retour arrière** : `Copy-Item .claude\settings.json.avant_K6 .claude\settings.json -Force`, puis `Compare-Object (Get-FileHash .claude\settings.json).Hash (Get-FileHash .claude\settings.json.avant_K6).Hash`, qui ne doit rien afficher. Puis redémarrage.

**Retour arrière de E4** : retour arrière de E3, redémarrage, puis ZEUS constate que `hephaistos` et `poseidon` ne sont plus proposés. Ce retour arrière ne révoque ni la clé n8n ni les rôles PostgreSQL : ceux-ci ont leur propre retour arrière (§3.2 ; R7).

### e.5 Réserves et observations

**Bloquante** : A6.

**Non bloquantes**

- **A7, A8** : voir §e.3.
- **O1 (hors périmètre de cette mission)** : `.claude/agents/qualys.md` ne mentionne ni `n8n_acces`, ni `pg_acces`, ni `campagne.ps1`, ni D-112 [V, recherche dans `.claude/agents/`]. QUALYS ne connaîtra donc ses accès que par chaque mandat de ZEUS. Si ZEUS veut le corriger, il faut le faire avant la séance, avec une relecture de SECURITY, et l'ajouter à la même copie E3, pour regrouper les interventions.
- **O2** : D-112 l. 1568 mentionne un « contrôle `/mcp` ». ZEUS remplace cette mention par « constat de ZEUS après redémarrage (SEC-NE-27e, E4) ».
- **Limites [NV]** :
  - que le joker `mcp__*` couvre tout serveur ;
  - que l'application de bureau charge `.claude/agents/` du projet comme Claude Code [I : les six agents actuels sont chargés] ;
  - que le Bloc-notes enregistre en UTF-8 sans BOM (le contrôle `ConvertFrom-Json` couvre la validité).

## SEC-NE-27f — Relecture des corrections A6 à A8 (30/11/2026)

**Mandant** : ZEUS. **GO** : 3. **Objet** : vérifier l'application de A6, A7 et A8 (§e.3) dans le commit `2c838dc` sur `main`, puis consigner les empreintes finales des deux fichiers d'agents.

### f.1 Contrôles exécutés [V]

- `git diff cc74637 2c838dc -- preparation/AGENTS/hephaistos.md preparation/AGENTS/poseidon.md` :
  - `hephaistos.md` : 2 lignes retirées, 2 ajoutées (`--numstat` : `2 2`), aux lignes 15 et 21, et rien d'autre ;
  - `poseidon.md` : 1 ligne retirée, 1 ajoutée (`1 1`), à la ligne 20, et rien d'autre ;
  - nombre de lignes inchangé (34 et 34, avant comme après).
- Texte exact, comparé caractère pour caractère par le shell (pas à l'œil) :
  - **A6** : `hephaistos.md` l. 15 est identique à la citation du §e.3 (l. 357 de cet avis, sans le préfixe `> `) ;
  - **A7** : `hephaistos.md` l. 21 est identique à la ligne 21 de `cc74637` où la seule phrase visée a été remplacée par la citation du §e.3 (l. 361) ; le reste de la ligne est inchangé ;
  - **A8** : `poseidon.md` l. 20 est identique à la ligne 20 de `cc74637` où la seule phrase visée a été remplacée par la citation du §e.3 (l. 365) ; le reste de la ligne est inchangé.
- Aucun ajout d'URL, d'hôte, de jeton, de mot de passe ni de chemin du dossier restreint dans le diff (recherche de motifs, aucun résultat). Les en-têtes (`tools`, `disallowedTools`, `model`) ne sont pas touchés.
- Copie de travail identique au commit pour `preparation/AGENTS/` (`git diff --quiet HEAD`), et l'empreinte de chaque fichier de travail est égale à celle du blob de `2c838dc` (pas de conversion de fins de ligne).
- Contrôle de cohérence : l'empreinte de `poseidon.md` à `cc74637` est égale à celle consignée au §e.2 (`0174B5A7…`) : la référence de départ est bien l'état relu.

### f.2 Empreintes finales (à reporter dans INTERVENTION_KRIS_06 pour E1 et E3)

SHA-256 complets, état `2c838dc`, en majuscules comme les affiche `Get-FileHash` :

- `preparation/AGENTS/hephaistos.md` : `02E3B4464D90560820DF7F9C553EB40905D2A0D95802AFBF8817E6F76F9F688A`
- `preparation/AGENTS/poseidon.md` : `F17589879D53D99043C5DC9F85FD9ED5B02673B585A4ED919611427DC75C6CE0`

Ces valeurs remplacent les empreintes « non finales » du §e.2. Toute modification ultérieure des deux fichiers les rend caduques et demande une nouvelle relecture de SECURITY.

### f.3 Avis

**AUTORISÉ.** Le blocage des fichiers d'agents (§e.5, réserve bloquante A6) est **levé** : la condition qui le motivait est vérifiée. A7 et A8 sont appliquées.

**Réserves bloquantes** : aucune.

**Réserves non bloquantes** (inchangées) :

- O1 (`qualys.md`) et O2 (mention « contrôle `/mcp` » dans D-112) restent ouvertes, hors de ce contrôle.
- A6 reste une **règle de mandat** : le filtre de la configuration sur le dossier restreint n'est pas une isolation. Aucune garantie technique n'empêche un agent disposant de PowerShell de faire lire le jeton par un autre moyen.
- Les limites [NV] du §e.5 restent valables.

**Portée de l'avis** : il couvre le contenu des deux fichiers dans le dépôt. L'installation (E1 à E4) reste à faire par Kris, dans sa propre fenêtre. Après E3, le constat de ZEUS doit montrer des empreintes égales à celles du §f.2 pour les copies installées.
