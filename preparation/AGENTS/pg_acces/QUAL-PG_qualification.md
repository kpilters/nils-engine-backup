# QUAL-PG : qualification du script d'accès PostgreSQL de recette

- **Mission** : QUAL-PG. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Qualification** : QUALYS.
- **Candidat** : branche `eng/n8n-acces`, commits `3f53087` (outils) et `bf65bba` (`preparation/AGENTS/pg_acces/`). Qualifié sur une **extraction `git archive bf65bba`** (dossier temporaire de QUALYS), pas sur la copie de travail.
- **Contrat** : `preparation/AGENTS/SEC-NE-27_agents_et_acces_pg.md` (sha256 `1db7b941b706aa934a63e0bb066291cea4e6c69a41761caad286eebcc3167f41`), P1 à P20, R1 à R8 ; D-112.
- **Indépendance** : la séparation est **fonctionnelle**. QUALYS tourne sur le même compte Windows que DEVOS. Les valeurs de référence (empreintes par `Get-FileHash`, SCRAM par `Rfc2898DeriveBytes`, simulateur de `psql`, dépôt git synthétique) ont été produites par QUALYS, sans reprendre le simulateur ni les attendus de DEVOS.
- **Légende** : [V] vérifié par exécution ; [L] vérifié par lecture ; [NV] connaissance PostgreSQL ou Supabase non vérifiée ; [I] inféré.

## Verdict : **REFUSÉ**

Il y a deux défauts bloquants, B-1 et B-2. Les corrections sont courtes et localisées dans `outils/pg_acces_commun.ps1`. Tout le reste du contrat est tenu dans le périmètre testé : 259/259 tests livrés rejoués, et 158 cas QUALYS réussis sur 158.

| Défaut | Exigence | Constat | Preuve |
|---|---|---|---|
| **B-1** | P10, P7, P12 | Les constructions de plusieurs mots passent le filtre quand un commentaire SQL sépare les mots, par exemple `PREPARE/**/TRANSACTION`, `SET/**/ROLE` ou `SET -- x` suivi d'un saut de ligne puis de `ROLE`. PostgreSQL traite un commentaire comme un espace, alors que les motifs exigent `\s+`. Conséquence : `PREPARE TRANSACTION` met fin à la transaction gardée, et la suite du contenu s'exécute hors de l'enveloppe, donc **validée même avec `-Essai`**. L'effet réel dépend de `max_prepared_transactions` sur le serveur [NV : 0 par défaut dans PostgreSQL, valeur Supabase non vérifiée]. `SET ROLE` reste borné côté base, puisque les rôles n'ont aucune appartenance. | OBS-P10a et OBS-P10b : code 0, contenu envoyé à `psql` |
| **B-2** | P15 | La sortie est **tronquée avant d'être expurgée** (`Format-PgSortie` puis `Write-PgLigne`, l. 665-666). Si un secret chevauche la limite en octets, son début reste affiché. Exemple : avec un plafond de 1 024 octets, les 14 premiers caractères d'un mot de passe synthétique sont restés visibles. | OBS-S3 : `fragment_present=True` |

**Correction attendue**
- B-1 : avant le contrôle P10 et P13, remplacer chaque commentaire (`/* … */`, imbriqué compris, et `--` jusqu'à la fin de la ligne) par un espace. On peut aussi admettre `(?:\s|/\*.*?\*/|--[^\n]*\n)+` entre les mots. Ajouter un test par construction de plusieurs mots : `START TRANSACTION`, `PREPARE TRANSACTION`, `SET ROLE`, `SET SESSION AUTHORIZATION` et `SET TRANSACTION`.
- B-2 : appliquer `Hide-PgSecrets` **avant** `Format-PgSortie`, sur la sortie standard comme sur les erreurs. Ajouter un test avec un secret placé à cheval sur la limite.

Après correction, QUALYS requalifie toute la série : tests livrés, `qual_pg.ps1` et `qual_main.ps1`.

## Intégrité

- Avant et après qualification, les 16 fichiers de l'extraction (4 scripts, liste autorisée, notice, 5 SQL, politique, tests, fiche, rapport, contrat) ont chacun un blob `git hash-object` égal au blob de `bf65bba` [V]. Les empreintes des quatre scripts sont identiques à celles du rapport de DEVOS (§8) [V].
- Sur `main`, il n'existe encore aucun fichier `pg_acces` [V], ce qui est attendu avant fusion.
- Copie de travail en fin de qualification : les fichiers `pg_acces` sont inchangés. Les fichiers `n8n_acces*` ont été modifiés par un autre agent, et `preparation/AGENTS/pg_acces/SEC-NE-27b_revue_code_sql.md` est apparu sans être suivi par git. QUALYS ne l'a pas lu.
- Aucun fichier du candidat n'a été modifié.

## Cas et résultats

| Série | Résultat |
|---|---|
| Tests livrés `tests_hors_ligne_pg_acces.ps1`, rejoués sur l'extraction | **259 / 259**, code 0 [V] |
| `qual_pg.ps1` (QUALYS) | **153 / 153**, plus 7 constats [V] |
| `qual_main.ps1` (QUALYS, dépôt git synthétique) | **5 / 5**, plus 2 constats [V] |
| Liaison des paramètres de `pg_acces.ps1` (copie avec un module commun de substitution) | 6/6 paramètres étrangers refusés à la liaison (`-RacineTest`, `-ModeTest`, `-Executeur`, `-AutorisesRef`, `-Psql`, `-Hote`) ; le module n'est jamais appelé [V] |

**Couverture des points demandés**

- **Garde dans la même transaction**, cas QG1 à QG5 (P7, P8, P19) :
  - 5 opérations × 2 cibles : une seule invocation de `psql`. L'ordre est `BEGIN [READ ONLY]`, trois `SET LOCAL`, le bloc `DO` de garde, le contenu, puis un seul `COMMIT` ou `ROLLBACK` final.
  - Le rôle de G2 et les objets d'identité de G3 correspondent à la cible. Les arguments sont exacts (`ON_ERROR_STOP=1`, `service=<cible>_<rôle>`).
  - Un échec simulé de G1, G2, G3 ou G4 donne le code 2, et aucune donnée n'est affichée, même si `psql` en renvoie.
  - Non-régression « marqueur absent » : 10 cas sur 10.
- **Refus de `\`**, QB1 à QB3 : 16 formes, dont `\!`, `\o`, `\copy`, `\i`, `\ir`, `\g`, `\gexec`, `\setenv`, `\set`, `\c`, `\w`, `E'\x41'` et `\\`. Elles sont testées en `lire` et en `synthetique`, ainsi que dans un fichier pourtant listé. Résultat : refus P9, aucun envoi.
- **P10 et P13** : 21 motifs P10 et 12 motifs P13 sont refusés ; le DML ordinaire est admis.
- **Retrait des `PG*`**, QR1 et QR2 : 15 variables `PG*` et `PSQL*` fictives ont été posées dans le processus parent, dont `PGOPTIONS`, `PGREQUIREAUTH=password`, `pgdatabase` en minuscules et `PSQL_HISTORY`. Le simulateur, puis un **vrai processus enfant** (`cmd.exe /c set`), ne voient que les 5 variables fixes, avec les valeurs exactes. Une variable témoin hors `PG*` est conservée.
- **Liste autorisée par empreinte lue sur `main`**, QM0 à QM4 et QL1 à QL3 :
  - Montage : dépôt git synthétique, commun du candidat copié avec une empreinte contrôlée.
  - Sans branche `main`, `executer` est refusé (code 1).
  - Un fichier listé seulement sur la branche courante, ou seulement dans une modification non validée de la copie de travail, est refusé (P11).
  - Un fichier listé sur `main` est accepté, et ses octets exacts sont envoyés.
  - Sont aussi refusés : un fichier modifié d'un octet, une mauvaise cible, une migration sans retour, un retour absent, et un retour d'une autre cible.
- **Essai à blanc**, QE1 à QE4 :
  - avec `-Essai`, `synthetique` et `executer` se terminent par `ROLLBACK`, sans aucun `COMMIT`, et le journal porte `essai=true` ;
  - sans `-Essai`, ils se terminent par `COMMIT` ;
  - `-Essai` est refusé pour `lire`, `verifier` et `verifier_ecriture`.
- **`statement_timeout`**, QT1 à QT5 :
  - valeurs : 60 s, ou 300 s pour `executer` ; `lock_timeout` 5 s ; `idle_in_transaction` 60 s ;
  - le délai du processus vaut `statement_timeout` + 30 s ;
  - des valeurs propres à la politique sont bien reprises ;
  - 7 politiques hors bornes ou mal typées sont refusées (code 1, aucun envoi) ;
  - un vrai processus est tué au délai (2 s, pour une attente de 30 s) ;
  - un dépassement de délai simulé donne le code 1.
- **Journal sans secret**, QJ1 à QJ4 :
  - 7 opérations produisent 7 lignes JSON, avec exactement les 11 champs fixes ;
  - le journal ne contient ni SQL, ni mot de passe, hôte, référence, IP ou nom `supabase` ;
  - le `sha256_sql` est égal au calcul indépendant de QUALYS ;
  - un agent inconnu est journalisé `?`, et l'opération est assainie ;
  - un journal placé dans le dépôt ou sous le dossier restreint est refusé (vérification par chaîne, sans accès au dossier).
- **Aucun paramètre de chemin hors mode test**, QN1 à QN6 :
  - l'analyse syntaxique donne exactement six paramètres, et le préparateur n'en a aucun ;
  - hors `-ModeTest`, `-RacineTest`, `-Executeur` et `-AutorisesRef` sont refusés avant toute lecture ;
  - en `-ModeTest`, une racine sous le dossier restreint ou dans le dépôt est refusée ;
  - les scripts ne lisent aucune variable `$env:` ;
  - le chemin constant `C:\NILS\restreint\pg` est confirmé par lecture.
- **QUALYS en lecture seule** (règle de mandat) : `verifier_ecriture`, `executer` et `synthetique` sont refusés (P5) ; `verifier` et `lire` passent par le rôle de lecture en `BEGIN READ ONLY`. `DEVOS`, `qualys`, `Poseidon` et la chaîne vide sont refusés.
- **P4** : refus des chemins `PostgreSQLevil`, `..`, `D:\`, relatif et `.cmd` ; la version 15 est refusée, la version 16.0 acceptée. **P6** : `require` sans `tls_degrade` est refusé ; avec `tls_degrade`, il est admis et journalisé comme réserve ; un autre certificat, ou un certificat absent, est refusé. **P17** : verrou tenu, donc refus et aucun envoi.
- **Vecteur SCRAM, RFC 7677**, QSCRAM1 et QSCRAM2 :
  - La référence QUALYS a été calculée par `Rfc2898DeriveBytes` (SHA-256), indépendamment du PBKDF2 écrit à la main par DEVOS.
  - Elle redonne exactement le `ClientProof` `dHzbZapWIk4jUhN+Ute9ytag9zjfMHgsqmmiz7AndVQ=` et la `ServerSignature` `6rriTRBi23WpRR/wtup+mMhUZUn/dB5nLTJRsjl95G4=` de la RFC.
  - `Get-PgScramVerifier` produit le même vérificateur : `SCRAM-SHA-256$4096:W22ZaJ0SNY7soEsUEjb6gQ==$WG5d8oPm3OtcPnkdi4Uo7BkeZkBFzpcXkuLmtbsT4qY=:wfPLwcE6nTWhTAmQ7tl2KeoiWGPlZqQxSrmfPwDl2dU=`.
- **Préparateur**, QPREP1 à QPREP5, en mode test sur une racine QUALYS :
  - 4 services `verify-full` ;
  - 4 mots de passe distincts en base64url, de 43 caractères ;
  - chaque vérificateur du presse-papiers est recalculé de façon indépendante à partir du mot de passe et du sel (16 octets) ;
  - aucun mot de passe en clair dans le presse-papiers, et le presse-papiers est vidé ensuite ;
  - aucun secret dans la sortie ;
  - avec la réponse « N », rien n'est modifié ;
  - les fichiers produits sont acceptés par `pg_acces` (`verifier_ecriture`).
- **SQL des rôles**, QSQL1 à QSQL9 (outillé), complété par une relecture [L] :
  - R1 : la garde est en tête, sur le marqueur et l'identité, avant tout `CREATE`.
  - R2 : deux `CREATE ROLE` avec tous les `NO*`, `CONNECTION LIMIT 3` et `VALID UNTIL '2027-02-28 23:59:59+00'`. J+90 est exact.
  - Aucun mot de passe. **Aucun `SUPERUSER`, `BYPASSRLS`, `CREATEROLE`, `CREATEDB` ni `REPLICATION` positif.**
  - R3 : aucune appartenance accordée.
  - R4 : six `ALTER ROLE … SET`, dont `default_transaction_read_only = on` pour la lecture.
  - R5 : aucun droit sur `auth`, `storage`, `vault`, `net`, `cron`, `pgsodium`, `realtime`, `graphql*`, `pgbouncer`, `supabase_*`, `pg_catalog` ni `information_schema`. Il y a même un `REVOKE` explicite.
  - R6 : **l'écriture porte seulement sur la liste explicite** (EOS : `nils_orch_tours`, `nils_orch_etat`, `carnet_joueur`, `mnemo_v_tours` ; FanZone : `nils_lecture_contexte`). **Aucune écriture sur `comptes_test`, `kg_reglage`, le marqueur ni les tarifs.** Pas de `TRUNCATE`, `REFERENCES` ni `TRIGGER`.
  - R7 : l'ordre `REASSIGN` puis `DROP OWNED` puis `DROP ROLE` est respecté ; l'arrêt d'urgence fait `NOLOGIN` et `pg_terminate_backend`.
  - Les objets d'identité de la garde R1 sont les mêmes que ceux de la politique modèle.

## Constats non bloquants (à traiter dans la même correction, ou par décision de SECURITY ou ZEUS)

- **E-1** (P8, OBS-P10c). `SET statement_timeout = 0` (forme instruction) est admis en `lire` et en `synthetique`. Le contenu peut donc lever les délais posés par le préambule, et le paramètre du rôle n'est pas une borne non plus, puisque l'utilisateur peut le modifier. Le refus de `set_config` ajouté par DEVOS ne tient donc pas la promesse de son motif. Proposition : refuser `SET` et `RESET` en `lire` et en `synthetique`. Cela étend P10 et relève de SECURITY.
- **E-2** (P11, OBS-M5 et M6) :
  - Une **étiquette** nommée `main` l'emporte sur la branche : git résout `refs/tags/` avant `refs/heads/`.
  - Une variable `GIT_DIR` héritée redirige `git show` vers un autre dépôt. Dans les deux cas, un fichier non listé sur la branche `main` est accepté.
  - Ces cas relèvent du risque R-A (un agent peut aussi valider un commit sur `main` en local), mais le remède est simple : `refs/heads/main:` et un environnement git sans aucune variable `GIT_*`, sur le modèle de P3.
- **E-3** (P15, OBS-S4). L'expurgation est sensible à la casse : un hôte affiché en majuscules n'est pas masqué. Remède : remplacement insensible à la casse.
- **E-4**. `verifier_ecriture` se termine par `COMMIT`. C'est sans effet, puisque le contenu n'est qu'un `SELECT`, mais `ROLLBACK` est préférable pour une opération de contrôle.
- **E-5, fiche de Kris** : elle est exécutable en l'état, mais trois points sont à reprendre.
  - L'étape V ne hache ni les `_RETOUR.sql` ni `ROLES_URGENCE_RECETTE.sql`, que Kris exécutera pourtant.
  - L. 6 : « chaque SQL s'arrête … s'il est lancé sur l'autre projet » est inexact pour les retours et l'arrêt d'urgence, qui ne contrôlent que le marqueur.
  - « Branche `main` à jour » n'est accompagné d'aucune commande, alors que la copie de travail partagée est en général sur une autre branche. Il faut ajouter un contrôle explicite de la branche avant l'étape V.
- **E-6, SQL, pour SECURITY** [NV, non exécutable hors ligne] :
  1. `CREATE` sur `public` pour le rôle d'écriture expose au détournement par `search_path` ou par surcharge de fonctions, au détriment du code appartenant à `postgres` qui appelle des noms non qualifiés (déclencheurs, `SECURITY DEFINER`). R6 l'autorise, mais il faut l'évaluer.
  2. `SELECT ON ALL TABLES` couvre aussi les vues. Une vue de `postgres` qui lirait `auth` donnerait un accès indirect.
  3. `supervision.comptes_test` est lisible par les deux rôles (R-C, N2).
  4. Sur Supabase PG16+, `REASSIGN OWNED`, `DROP OWNED` et `ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture` peuvent être refusés à `postgres`. La fiche prévoit l'arrêt, mais le retour arrière R7 serait alors incomplet, et sa solution, accorder le rôle à `postgres`, contredit R3.
  5. Le rôle d'écriture peut créer `public.nils_lecture_contexte` sur EOS. G3 échoue alors en sûreté : c'est un déni de service, pas une escalade.

## Avis sur les écarts déclarés par DEVOS

1. **`verifier_ecriture`** : **favorable**. Elle est nécessaire à §3.3 et à R8, et le refus pour QUALYS est vérifié (QQ1). C'est une extension de la liste fermée de P5 : ZEUS et SECURITY doivent l'entériner. ROLLBACK recommandé (E-4).
2. **Motifs `set_config` et `SET TRANSACTION`** : **favorable**, puisqu'ils sont plus stricts que le contrat. Mais ils sont incomplets (E-1), et `SET TRANSACTION` se contourne par un commentaire (B-1).
3. **Refus de `BEGIN`/`END` (plpgsql, `CASE … END`) et de `DO` (`ON CONFLICT DO NOTHING`)** : **conforme au contrat**, qui accepte les faux positifs.
   - Le coût est élevé : `CASE … END` est refusé en `lire` (OBS-P10d), et aucune migration plpgsql ne peut passer par `executer`.
   - Proposition à SECURITY :
     - pour `executer`, dont le contenu est déjà relu et listé par empreinte, détecter le contrôle de transaction en début d'instruction plutôt que partout ;
     - pour `synthetique`, viser `DO` en début d'instruction ou suivi de `$`.
   - Ce n'est pas un défaut du candidat.
4. **Objets d'identité** (`supervision.ia_tarifs` pour EOS, `public.nils_lecture_contexte` pour FanZone) : **acceptables**.
   - Ce sont des constantes de la politique (N3), validées selon le motif `schéma.nom`.
   - Dans les relevés ENG-04, `ia_tarifs` n'apparaît que dans la partie EOS et `nils_lecture_contexte` que dans la partie FanZone [L, partiel]. Leur absence croisée reste [I] jusqu'au premier `verifier`. L'échec éventuel est sûr.
5. **Listes de schémas et de tables** : aucune écriture sur une table de configuration [V]. QUALYS n'a pas pu confirmer dans ENG-04 l'existence de `resultats`, `fanzone`, `club` et `merite` (non vérifié). Un schéma absent est ignoré avec un `NOTICE`. Le caractère synthétique des tables d'écriture est une décision de ZEUS et SECURITY, pas une vérification possible ici.

## Non exécuté

- **Aucune connexion, aucun `psql`, aucun serveur** : ce sont les restrictions de la mission. Restent donc [NV] la syntaxe des SQL face à PostgreSQL, le pooler, l'acceptation du vérificateur par `ALTER ROLE`, les fonctions `has_*_privilege` de G4, et le comportement réel de `PREPARE TRANSACTION`.
- **Commandes de la fiche** : leur exécution depuis l'extraction a été **refusée par l'outil** (deux tentatives), et le refus n'a pas été contourné. La fiche n'a donc été vérifiée que par lecture, plus le calcul des mêmes empreintes par chemins absolus.
- **`pg_acces_preparer.ps1` réel** (presse-papiers, `Read-Host`) : il n'a été exercé que par sa fonction, en mode test.

## Reproduction

Tout se trouve dans l'espace temporaire de QUALYS : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\`, abrégé ici en `<S>`. Ce dossier peut être effacé : ZEUS décide s'il faut conserver les scripts ailleurs.

```powershell
git -C C:\NILS\nils-engine archive --format=tar -o <S>\bf65bba.tar bf65bba ; tar -xf <S>\bf65bba.tar -C <S>\ext
$env:TEMP='<S>\qual\tmp'; $env:TMP='<S>\qual\tmp'
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\ext\preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\qual\qual_pg.ps1 -Ext <S>\ext -Travail <S>\qual\travail
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\qual\qual_main.ps1 -ExtOrig <S>\ext -Travail <S>\qual\travail_main
```

Empreintes (sha256) :

- `qual_pg.ps1` : `948269f1dc7c5c4ddcd744a77c88e776a4589d51b4841ff893bdfa3109d35fc1`
- `qual_main.ps1` : `30e669c03c6e7cd7633f305cc5c46604206111e0a97afdba92a4d6b9b2c98675`
- `resultat_qual_pg.txt` : `ccaca597119ca26b056667530591a01c5447f255fd69c18957e8e53d0992e9b0`
- `resultat_qual_main.txt` : `2d74d9654019cb90e84e107fb5b3557affcd166b61567bb9fc958aec7d721a19`
- `rejeu_tests_livres.txt` : `1eda7a0980aae91686b1d8432b59059a1a20afc57bc91773e9aac2255b3ea09e`

Toutes les valeurs de test sont synthétiques (hôtes en `.invalid`, références et mots de passe fictifs).

## Prochaine action proposée

1. DEVOS corrige B-1 et B-2, et de préférence E-1 à E-4 dans le même lot.
2. SECURITY tranche E-1, E-6 et l'avis 3. ZEUS entérine `verifier_ecriture`.
3. QUALYS requalifie l'ensemble sur le nouveau commit, avant la revue de SECURITY (B2, B3) et la fusion sur `main`.
