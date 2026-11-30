# RAPPORT PG-ACCES : script d'accès PostgreSQL de recette (livraison pour qualification)

- **Mission** : PG-ACCES. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Responsable** : DEVOS. **Contrat** : `preparation/AGENTS/SEC-NE-27_agents_et_acces_pg.md` §2 (P1 à P20, R1 à R8), décision D-112.
- **Branche** : `eng/n8n-acces` (D-105), partie de `e8d4f96`. Aucune fusion. Les commits livrés sont donnés dans le message de remise à ZEUS ; les empreintes des quatre scripts sont en fin de document.
- **Non touché** : `engine/`, `contrats/`, `.claude/`, `qualification/`, `etudes/ATLAS-E02/`, scripts n8n, `preparation/AGENTS/*.md` (agents), `DECISIONS.md`. Aucun fichier non commité de QUALYS indexé.
- **Légende** : [V] vérifié par exécution ou lecture ; [D] déclaré par une source ; [I] inféré ; [NV] connaissance PostgreSQL ou Supabase non vérifiée ici.

## 1. Livrables

| Fichier | Contenu |
|---|---|
| `outils/pg_acces.ps1` | point d'entrée, six paramètres (`Agent`, `Operation`, `Cible`, `Fichier`, `Requete`, `Essai`) |
| `outils/pg_acces_commun.ps1` | garde, enveloppe, politique, expurgation, journal, verrou, exécuteur `psql` |
| `outils/pg_acces_preparer.ps1`, `outils/pg_acces_preparer_commun.ps1` | script de Kris : mots de passe, SCRAM local, fichiers de connexion, presse-papiers |
| `outils/pg_acces/autorises.json` | liste des fichiers SQL autorisés (vide), lue sur `main` |
| `outils/PG_ACCES_LISEZMOI.md` | notice |
| `preparation/AGENTS/pg_acces/ROLES_EOS_RECETTE.sql`, `ROLES_FANZONE_RECETTE.sql` | création des rôles (R1 à R6) |
| `…_RETOUR.sql` (×2), `ROLES_URGENCE_RECETTE.sql` | retour arrière et arrêt d'urgence (R7) |
| `politique_pg_modele.json` | politique modèle (copiée par Kris) |
| `tests_hors_ligne_pg_acces.ps1` | 375 tests (259 à la livraison initiale, +103 au cycle 1, +13 au cycle ACCES-C3), `psql` simulé |
| `FICHE_KRIS_SEANCE_PG.md`, ce rapport | |

## 2. Preuves d'exécution [V]

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1`. Résultat à la livraison initiale : **259 tests, 0 échec**. **Après le cycle 1 (§9) : 362 tests, 0 échec**, code de sortie 0 (PowerShell 5.1.26100). Aucune connexion, aucune base, `psql` absent du W3 et non installé par DEVOS.

Trois tests lancent un **vrai processus local inoffensif** (`cmd.exe /c set`, `findstr`, `powershell.exe Start-Sleep`) à la place de `psql` pour exercer l'exécuteur réel : environnement reconstruit (variable `PGHOST` héritée absente du processus enfant), entrée standard, destruction au délai. Aucun processus réseau.

Un test local a aussi vérifié que `git show main:outils/pg_acces/autorises.json` échoue tant que le fichier n'est pas sur `main` : l'opération `executer` est donc refusée (code 1) jusqu'à la fusion [V].

## 3. Décompte des tests par exigence

Décompte **après le cycle 1** (362 tests ; à la livraison initiale : P7 18, P10 25, P11 16, P12 5, P13 15, P15 9, P20 4, R2 4, R6 6, R8 4) :

| P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|
| 16 | 15 | 7 | 13 | 13 | 9 | 32 | 5 | 11 | 82 |

| P11 | P12 | P13 | P14 | P15 | P16 | P17 | P18 | P19 | P20 |
|---|---|---|---|---|---|---|---|---|---|
| 20 | 7 | 18 | 6 | 14 | 9 | 7 | 17 | 2 | 8 |

| R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
|---|---|---|---|---|---|---|---|
| 4 | 6 | 2 | 4 | 8 | 17 | 5 | 5 |

Les tests R sont comptés par fichier (EOS et FanZone) : R1 = 2 + 2, etc. Les numéros de ligne du §4 sont ceux de la livraison initiale (`bf65bba`) ; le cycle 1 les a décalés. Le script de test refuse (code 1, « LACUNE ») toute exigence sans test.

## 4. Traçabilité : exigence, code, test

Lignes de `outils/pg_acces_commun.ps1` (« commun ») sauf indication. Tests : `tests_hors_ligne_pg_acces.ps1` (« tests », section par exigence, lignes de départ indiquées).

| Exigence | Code | Tests (section, ligne de départ) |
|---|---|---|
| **P1** paramètres, pas de réseau | `pg_acces.ps1` l. 30-36 ; commun `Invoke-PgAcces` l. 574-606 (agent l. 595, cible l. 598, combinaisons l. 602-606) | tests P1, l. 128 : liste exacte des paramètres par analyse syntaxique, aucun paramètre d'hôte, d'utilisateur, de mot de passe, de chemin ou de `psql` ; aucun `node`, `python`, appel réseau PowerShell ; agent et cible invalides |
| **P2** chemins constants, rien affiché | commun l. 22-23 (constantes), `Resolve-PgRacine` l. 165 ; `Read-PgPolitique` l. 192 ; `Read-PgServices` l. 244 (liste fermée de clés) ; `Get-PgService` l. 282 | tests P2, l. 168 : chemin constant, `-RacineTest` refusé hors `-ModeTest`, racine restreinte ou dans le dépôt refusée, clé `options` et `hostaddr` refusées, politique invalide |
| **P3** environnement | `Get-PgEnvironnement` l. 317 ; exécuteur réel `EnvironmentVariables.Clear()` l. 348 | tests P3, l. 236 : neuf à quatorze variables `PG*` et `PSQL*` fictives absentes ; exactement les cinq variables fixes ; valeurs ; exécuteur réel |
| **P4** `psql`, arguments, version, délai | commun l. 640-652 ; `Invoke-PgPsqlReel` l. 335 ; `Read-PgPolitique` l. 200-201 | tests P4, l. 268 : chemin de la politique, arguments exacts, version 15 refusée / 16 acceptée / illisible, délai 90 s et 330 s, tué au délai |
| **P5** opération → rôle ; QUALYS | commun l. 29-33 (tables), l. 597 ; aide de `pg_acces.ps1` | tests P5, l. 329 : service par opération et par cible ; QUALYS refusé pour `verifier_ecriture`, `executer`, `synthetique` ; aide |
| **P6** TLS | `Get-PgService` l. 301-310 | tests P6, l. 352 : `disable`, `prefer`, `require` sans/avec `tls_degrade` (journalisé), certificat absent ou autre |
| **P7** garde G1 à G4, enveloppe | `New-PgGarde` l. 376-430 ; `New-PgEnveloppe` l. 431 ; échecs → code 2 l. 657 | tests P7, l. 385 : ordre, chaque test G1 à G4 présent dans le texte, échec simulé de chaque garde = code 2 et aucun contenu exécuté, non-régression « marqueur absent » sur 5 opérations × 2 cibles |
| **P8** délais | `New-PgEnveloppe` l. 431-440 | tests P8, l. 464 : trois `SET LOCAL` avant la garde, 300 s pour `executer`, valeurs de la politique, hors bornes |
| **P9** refus du `\` | `Test-PgTexteSql` l. 455 | tests P9, l. 487 : `\!`, `\o`, `\copy`, `\i`, `\g`, `\setenv`, `\gexec`, litéral, fichier liste, `synthetique`, et texte envoyé sans `\` |
| **P10** mots refusés | `$script:MotifsP10` l. 41-61 ; `Test-PgTexteSql` l. 456 | tests P10, l. 501 : un test par mot (19 dont les deux ajouts), casse, commentaire, fichier liste, faux négatif évité (`endpoint`) |
| **P11** liste sur `main` | `Read-PgAutorisesMain` l. 465 ; `ConvertFrom-PgAutorises` l. 483 ; `Test-PgFichierAutorise` l. 500 ; `Invoke-PgAcces` l. 613-625 (lecture du fichier l. 618-620) | tests P11, l. 523 : octets exacts envoyés, fichier modifié d'un octet, absent de la liste, mauvaise cible, migration sans retour / retour absent / retour d'un autre type ou d'une autre cible, liste illisible, BOM, `git show` sur `main` |
| **P12** essai | `Invoke-PgAcces` l. 647 (`$annuler`), enveloppe l. 431-450 | tests P12, l. 602 : `ROLLBACK` sans `COMMIT`, journal `essai`, refus pour `lire`/`verifier` |
| **P13** `synthetique` | `$script:MotifP13` l. 63 ; `Test-PgTexteSql` l. 459-462 | tests P13, l. 632 : un test par mot refusé (12), INSERT accepté avec le rôle d'écriture |
| **P14** `lire` | `Invoke-PgAcces` l. 646-647 (lecture seule, annulation) ; `Format-PgSortie` l. 556 | tests P14, l. 648 : `BEGIN READ ONLY` + `ROLLBACK`, troncature par lignes et par octets, rien écrit hors journal |
| **P15** expurgation | `Hide-PgSecrets` l. 142 ; secrets alimentés par `Get-PgService` l. 288-295 | tests P15, l. 673 : hôte, référence, utilisateur, mots de passe, `*.supabase.co/.com`, IPv4, IPv6 ; erreur de connexion simulée ; journal ; absence dans **toutes** les sorties de la série |
| **P16** journal | `Write-PgJournal` l. 516 ; politique `Read-PgPolitique` l. 236-241 (dossier hors dépôt et hors dossier restreint) | tests P16, l. 711 : champs fixes, valeurs, aucun SQL, refus et garde journalisés, journal dans le dépôt ou le dossier restreint refusé |
| **P17** codes, verrou, pas de `COMMIT` en erreur | `Lock-PgAcces` l. 538 ; `Invoke-PgAcces` l. 654-673 | tests P17, l. 744 : codes 0, 1, 2 ; verrou ; `COMMIT` en dernière position et `ON_ERROR_STOP=1` |
| **P18** préparation | `pg_acces_preparer_commun.ps1` `Get-PgScramVerifier` l. 52, `New-PgMotDePasse` l. 12, `Invoke-PgPreparer` l. 74 ; `pg_acces_preparer.ps1` | tests P18, l. 767 : **vecteur RFC 7677** (`pencil`, sel et itérations de l'exemple : ServerSignature et ClientProof), format, mot de passe de 43 caractères, fichiers, presse-papiers, cohérence verificateur ↔ mot de passe, sortie sans secret, remplacement, entrées invalides, intégration avec `pg_acces` |
| **P19** tests | `tests_hors_ligne_pg_acces.ps1` | tests P19, l. 862 + régression P7 + contrôle « LACUNE » en fin de script |
| **P20** processus | `outils/pg_acces/autorises.json`, `PG_ACCES_LISEZMOI.md` | tests P20, l. 862 : liste valide et vide, script sans écriture de la liste ni de la politique, lisezmoi |
| **R1** à **R7** | `ROLES_*_RECETTE.sql`, `_RETOUR.sql`, `ROLES_URGENCE_RECETTE.sql` | tests R, l. 885 |
| **R8** | opérations `verifier`, `verifier_ecriture` | tests R8, l. 885 et suivantes : 2 opérations × 2 cibles ; QUALYS ; cohérence SQL ↔ politique ; fichiers ASCII, LF |

## 5. Écarts, ajouts et choix de DEVOS à faire valider

1. **Opération `verifier_ecriture` (ajout à P5).** Le contrat range `verifier` dans le rôle de lecture, et §3.3 demande « `verifier` sur les deux cibles et avec les deux rôles ». Sans opération dédiée, le rôle d'écriture ne serait contrôlable que par `synthetique`. QUALYS ne peut pas l'utiliser. À confirmer ou à retirer par ZEUS et SECURITY.
2. **Deux motifs ajoutés à P10** : `set_config` et `SET TRANSACTION` (ils permettraient de lever `statement_timeout` ou la lecture seule). Plus strict que le contrat, jamais plus permissif.
3. **Paramètres de test** : `-ModeTest`, `-RacineTest`, `-Executeur`, `-AutorisesRef` sont des paramètres de la **fonction** `Invoke-PgAcces`, absents de `pg_acces.ps1` (le script n'en a que six). Un agent qui appelle la fonction par dot-sourcing peut les utiliser, comme il peut modifier le script : c'est le risque R-A accepté. Hors `-ModeTest`, `-Executeur` et `-AutorisesRef` sont refusés et `-RacineTest` aussi.
4. **Objets d'identité de G3** (constantes de la politique, N3) : EOS = `supervision.ia_tarifs` (inventaire I-06, EOS Recette) ; FanZone = `public.nils_lecture_contexte` ([V] présent dans les relevés FanZone de ENG-04). **[I]** : que chacun soit absent de l'autre projet. `ia_tarifs` n'apparaît pas dans les écarts FanZone, `nils_lecture_contexte` n'apparaît pas dans ceux d'EOS, mais ENG-04 ne le démontre pas. La **première opération `verifier`** (G3) tranche ; si elle échoue pour G3, il faut changer l'objet dans la politique modèle et dans le garde R1 du SQL concerné.
5. **Listes explicites de R5 et R6 (choisies par DEVOS d'après l'inventaire ENG-04, à confirmer par SECURITY).** Cycle 1 (S1) : la création n'est plus permise que dans `nils_m` (EOS et FanZone) ; ne plus lire « Création EOS : `public`, `nils_m` » ni « Création FanZone : `public` » ci-dessous.
   - Lecture EOS : `public`, `supervision`, `analytics`, `resultats`, `nils_m`. Création EOS : `public`, `nils_m`. Tables synthétiques EOS : `public.nils_orch_tours`, `public.nils_orch_etat`, `public.carnet_joueur`, `public.mnemo_v_tours`.
   - Lecture FanZone : `public`, `supervision`, `analytics`, `resultats`, `fanzone`, `club`, `merite`. Création FanZone : `public`. Table synthétique FanZone : `public.nils_lecture_contexte`.
   - Les schémas ou tables absents sont ignorés avec un `NOTICE`. **Aucune table de configuration** (`comptes_test`, `kg_reglage`, marqueur, tarifs) n'a de droit d'écriture. Le choix des tables « synthétiques » est une décision de ZEUS/SECURITY : seul l'inventaire dit quelles tables existent, pas lesquelles portent des données synthétiques. **R-C** reste vrai : des lignes réelles du compte historique, si elles sont dans un schéma de lecture, sont lisibles ; c'est une règle de mandat (A4).
6. **Une empreinte = une entrée** dans `autorises.json` : un fichier identique pour deux cibles ne peut être listé qu'une fois. Il faut deux fichiers distincts (limite documentée dans le lisezmoi).
7. **`END` et `BEGIN` refusés partout (P10)** (levé pour `executer` d'un fichier listé au cycle 1, C5 : voir §9) : les corps de fonctions `plpgsql` et `CASE … END` sont refusés dans `lire`, `synthetique` et `executer`, même listés. Les migrations qualifiées doivent écrire leurs fonctions en `LANGUAGE sql`, ou être exécutées par Kris. Le contrat accepte le faux positif ; l'effet pratique pour POSÉIDON est à connaître. `DO` dans P13 refuse aussi `ON CONFLICT DO NOTHING` (lisezmoi).
8. **Date de `VALID UNTIL`** : `2027-02-28 23:59:59+00` (J+90 depuis le 30/11/2026) ; au cycle 1, date unique, la clé n8n expire à cette date au plus tard (N2).
9. **Fiche de séance** : nom de fichier du certificat à télécharger non connu ; la fiche demande de l'adapter.

## 6. Limites et points non vérifiés

- **Aucune connexion réelle** : le pooler en mode session pour des rôles personnalisés (`rôle.référence`), le format de l'utilisateur, l'échange SCRAM avec le serveur et le certificat sont **[NV]**. `verifier`, après la séance, est la première preuve.
- **Format du vérificateur SCRAM** : conforme au format de PostgreSQL pour `SCRAM-SHA-256$<itérations>:<sel>$<StoredKey>:<ServerKey>` et au vecteur de la RFC 7677 [V]. Son acceptation par `ALTER ROLE … PASSWORD` sur Supabase est **[NV]**.
- **SQL des rôles non exécuté** : syntaxe PostgreSQL non vérifiée contre un serveur (aucun serveur). Les tests R sont des contrôles de texte, pas une exécution. Points à surveiller à la séance :
  - `ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture` exige que `postgres` puisse agir pour ce rôle ; le fichier émet un `WARNING` si c'est refusé (R5, tables futures du rôle d'écriture) ;
  - `REASSIGN OWNED BY nils_poseidon_ecriture` dans le retour arrière a la même exigence (R7). Rien n'est contourné : en cas de refus, arrêt (fiche).
- **RLS** : les rôles ne contournent pas la RLS, donc une table protégée sans politique pour eux paraît vide en lecture. À constater au premier `lire`.
- **Garde G4** : les tests `has_table_privilege` / `has_function_privilege` ne sont pas exécutés ici. Si `net.http_post` ou `cron.schedule` était exécutable par `PUBLIC` sur ces projets, G4 échouerait en sûreté (refus, pas d'escalade).
- **Sortie volumineuse de `lire`** : tronquée après lecture du flux (bornée par le délai de 60 s et la mémoire du processus). Pas de lecture ligne à ligne.
- **Droits NTFS** de `pgpass.conf` non réglés par le script ; la protection est celle du dossier restreint.
- **Journal** : `C:\NILS\journaux\pg_acces` est créé au premier appel s'il n'existe pas.
- **Revue** : QUALYS qualifie, SECURITY relit le code (B2) et le SQL (B3) avant la séance, puis fusion sur `main` par ZEUS. Ce rapport n'est pas une recette.

## 7. Ce que Kris fait en séance (partie PostgreSQL)

Détail et commandes dans `FICHE_KRIS_SEANCE_PG.md` : vérifier les empreintes (V) ; installer les seuls outils clients PostgreSQL 17 (E0) ; créer le dossier de connexion ; copier le certificat (G1) ; exécuter les deux SQL de rôles dans l'éditeur des projets de recette (G2) ; lancer `pg_acces_preparer.ps1`, saisir hôte, port et référence, coller et exécuter les `ALTER ROLE` (G3) ; copier la politique (G4) ; vider le presse-papiers (C1). Rien d'autre.

## 8. Empreintes des scripts livrés (SHA-256, à recalculer à la fusion)

Livraison initiale (`bf65bba`), **remplacées au cycle 1 pour `pg_acces_commun.ps1`** (voir §9.4) :

- `outils/pg_acces.ps1` : `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` (inchangé)
- `outils/pg_acces_commun.ps1` : `5eb238dc7f1c81305ce1d33681e56f5816828732b3ed06a5c1e2e215100a5581` (initiale)
- `outils/pg_acces_preparer.ps1` : `c3d947fdd6c196c1dbb48effc95518de519173804c57301990fd9321eb0830c1` (inchangé)
- `outils/pg_acces_preparer_commun.ps1` : `9e98b0eab98735416f044e3287e683ced180175961ca1d9b9f7f5e995e309e89` (inchangé)

## 9. Cycle de correction n° 1 (mission PG-C1, 30/11/2026)

Contrats : `SEC-NE-27b_revue_code_sql.md` (C1 à C6, S1 à S3, N2, N3) et `QUAL-PG_qualification.md` (B-1, B-2, E-1 à E-5). Branche `eng/n8n-acces`, aucune fusion. Les commits sont donnés dans le message de remise à ZEUS.

### 9.1 Corrections du code (`outils/pg_acces_commun.ps1`)

| Point | Correction | Tests (extrait) |
|---|---|---|
| **C1** | `git --no-replace-objects -C <dépôt> show refs/heads/main:<liste>` ; toute variable `GIT_*` retirée de l'environnement de `git` ; lecture de la sortie d'erreur asynchrone (N11, au passage) | dépôt git synthétique : étiquette `main` ignorée, objet `git replace` ignoré, `GIT_DIR` du parent ignoré (3 tests, avec contraste : l'ancienne commande lit bien la mauvaise liste) |
| **C2, E-1** | motif `SET (instruction)` : `SET` en tête d'instruction refusé (après `;`, au début, ou après des commentaires) ; `UPDATE … SET` admis | 6 formes refusées, `synthetique` et fichier listé, `UPDATE … SET` admis |
| **C3** | garde G4 : aucune écriture (ni `TRUNCATE`, `REFERENCES`, `TRIGGER`) sur `public.nils_environnement_recette`, `supervision.comptes_test`, `public.kg_reglage`, `supervision.ia_tarifs` ; aucun schéma où le rôle a `CREATE` hors de la liste ; nouvelle clé de politique `creation` par cible (EOS et FanZone : `["nils_m"]` ; liste vide pour le rôle de lecture) validée `^[a-z_][a-z0-9_]{0,62}$`, 10 noms au plus, sans doublon, **obligatoire** (absente : code 1) | texte de la garde, liste vide en lecture, échec simulé, injection, majuscules, doublon, type, clé absente |
| **C4** | tests : +103 | voir §3 |
| **C5** | `executer` d'un fichier listé seulement (après l'empreinte) : `BEGIN` et `END` retirés des motifs bruts ; résidu de niveau supérieur (commentaires, littéraux, identifiants, corps `$tag$`, le `$` ouvrant ne suivant pas un caractère d'identifiant) ; refus de toute instruction avec `BEGIN` ou plus de `END` que de `CASE` ; construction non refermée refusée. Tous les autres motifs restent sur le texte brut | 7 fichiers admis, 24 refusés, `lire`/`synthetique` inchangés |
| **C6** | sentinelle : nonce de 16 octets (CSPRNG) ; `SET LOCAL nils.enveloppe` après la garde ; bloc `DO $nils_fin$` entre le contenu et `COMMIT`/`ROLLBACK` ; `NILS_ENVELOPPE_ROMPUE` sur la sortie d'erreur : refus code 2, motif `ENVELOPPE`, message « la transaction a été terminée par le contenu : des écritures ont pu être conservées, même en essai », journalisé ; le nonce est ajouté à la liste d'expurgation | 5 opérations, nonce différent à chaque appel, rupture simulée (aussi en essai), nonce absent des sorties et du journal |
| **B-1** | dans les motifs de plusieurs mots, chaque `\s+` ou `\s*` devient une suite d'espaces **et de commentaires** (`--` jusqu'à la fin de ligne, `/* */` imbriqué, groupes d'équilibrage .NET, délai de 5 s : un dépassement est une erreur technique sans envoi). Choix : élargir les motifs plutôt que de retirer les commentaires du texte, car un retrait naïf se laisserait tromper par un littéral (`'/*'`) | 10 constructions refusées (dont `PREPARE/**/TRANSACTION`, `SET/**/ROLE`, `SET -- x` + saut de ligne + `ROLE`, commentaires imbriqués), motifs isolés de C2, faux positifs évités |
| **B-2** | `Hide-PgSecrets` appliqué **avant** `Format-PgSortie` (sortie standard et erreurs) ; l'expurgation finale par `Write-PgLigne` est conservée | secret à cheval sur 1 024 octets et sur 4 000 octets : aucun fragment |
| **E-3** | expurgation des secrets insensible à la casse | hôte, référence, mot de passe en majuscules |
| **E-4** | `verifier` et `verifier_ecriture` se terminent par `ROLLBACK` | 2 tests |
| **N3** | `ON CONFLICT DO NOTHING` et `DO UPDATE` admis en `synthetique` : motif `DO(?!\s+(?:NOTHING\|UPDATE)\b)` | 3 tests |

### 9.2 Corrections du SQL des rôles

- **S1** : EOS `v_schemas_creation := ARRAY['nils_m']` ; FanZone : `CREATE SCHEMA IF NOT EXISTS nils_m AUTHORIZATION postgres;` avant le bloc R5, `nils_m` ajouté aux schémas de lecture et seul schéma de création. Aucun `GRANT CREATE ON SCHEMA public`.
- **S2** : `ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC`, dans le bloc R5 après la boucle de lecture, avec `WARNING` « Migration M-00 obligatoire avant toute autre » si le droit manque.
- **S3** : écriture seulement si `relkind IN ('r', 'p')` (sinon `NOTICE` et la table est ignorée).
- **VALID UNTIL** : `2027-02-28 23:59:59+00` (déjà présent, désormais la date unique, vérifiée par test).
- Les retours arrière et l'arrêt d'urgence sont **inchangés** (blobs identiques à `bf65bba`, vérifiés par test).

### 9.3 Fiche de Kris (E-5)

Étape V : onze fichiers hachés (les quatre scripts, la liste, les deux SQL de création, les deux retours arrière, l'arrêt d'urgence, la politique modèle) ; contrôle de la branche `main` avant l'étape V (`git branch --show-current` doit afficher `main`, `git status --short` sur les deux dossiers ne doit rien afficher, sinon arrêt) ; l. 6 corrigée (les retours arrière et l'arrêt d'urgence ne contrôlent que le marqueur) ; attendus de G2 complétés (nouveau `WARNING` de S2, création de `nils_m` pour FanZone) ; échéance unique.

### 9.4 Empreintes après le cycle 1 (SHA-256)

- `outils/pg_acces.ps1` : `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` (inchangé)
- `outils/pg_acces_commun.ps1` : `b8e6f8a22fa609d26f5644ab3eee615a754d43e68530856724351d49019ccc73`
- `outils/pg_acces_preparer.ps1` : `c3d947fdd6c196c1dbb48effc95518de519173804c57301990fd9321eb0830c1` (inchangé)
- `outils/pg_acces_preparer_commun.ps1` : `9e98b0eab98735416f044e3287e683ced180175961ca1d9b9f7f5e995e309e89` (inchangé)
- `outils/pg_acces/autorises.json` : `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` (inchangé)
- `ROLES_EOS_RECETTE.sql` : `12e01883cbea0f4f1270c94cc69d24a1a156dcc84df1853d991715cf6dbd2ace`
- `ROLES_FANZONE_RECETTE.sql` : `fd041e0d98e51d8545ad6746b637c995692680178cfd0b60b16989864da375c1`
- `ROLES_EOS_RECETTE_RETOUR.sql` : `c70b10ab04c913fe3c725a30eafe96538c6dcc6d8035aa5bd772c0cfdbf55f40` (inchangé)
- `ROLES_FANZONE_RECETTE_RETOUR.sql` : `bf11d82a2d7fa36bf061c79ea6de1caf838f0ac80507739d5fbba49695508962` (inchangé)
- `ROLES_URGENCE_RECETTE.sql` : `19ba7283a44d2d8353c3470a8701c8a6123a91fc2246b4aeb3d759e21c1b125a` (inchangé)
- `politique_pg_modele.json` : `968253b7ea43c17ecac3d48fe35148c92d6e4b7541060394f69dede1618e8ac7`
- `tests_hors_ligne_pg_acces.ps1` : `3cd92ee738fdea906f5ab1a8d3e9fee051b94d29515f7a25973875c7b89a616a`

Les empreintes de la fiche, du rapport et de `PG_ACCES_LISEZMOI.md` ne sont pas données (documents). Si la date de la clé n8n impose de changer `VALID UNTIL`, les deux SQL, la fiche et leurs empreintes changent.

### 9.5 Écarts et choix à connaître

1. **Test existant modifié** (un seul attendu) : le test P11 « la liste est lue sur main par git show » vérifiait le texte `show main:` ; il vérifie maintenant `show refs/heads/main:`. C'est la conséquence exacte de C1 (aucun autre attendu n'a été changé).
2. **Motif C2 élargi** par rapport au texte de SEC-NE-27b : les commentaires entre `;` et `SET` sont tolérés par la même fonction que B-1 (imbriqués compris), au lieu du motif non imbriqué proposé. Mêmes cas refusés et admis que ceux listés par SECURITY.
3. **N3** : `DO` refusé sauf s'il est suivi de `NOTHING` ou `UPDATE` (lookahead), au lieu du lookbehind `CONFLICT` proposé, pour admettre aussi `ON CONFLICT (colonne) DO UPDATE`. Un `DO` valide exige un texte entre guillemets ou `$..$` ; `DO NOTHING` et `DO UPDATE` n'en sont pas.
4. **`creation` est une clé obligatoire de la politique** : une copie de politique sans cette clé est refusée (code 1). Kris copie la politique modèle mise à jour.
5. **C5, lecture du résidu** : `/* */` est lu non imbriqué (lecture prudente demandée) : un commentaire imbriqué est donc parfois traité comme du code et refusé. Faux positif accepté.
6. **C6** : la recherche de `NILS_ENVELOPPE_ROMPUE` ne porte que sur la sortie d'erreur ; la recherche `NILS_GARDE_G[1-4]` reste sur les deux flux (non modifiée, N11 partiel : la lecture asynchrone de l'erreur de `git` est faite, la restriction à stderr pour G1-G4, la détection des doublons de `autorises.json` et la journalisation du commit de `main` ne le sont pas).
7. **FanZone, retour arrière** : le schéma `nils_m`, créé par le SQL des rôles et propriété de `postgres`, **n'est pas supprimé** par `ROLES_FANZONE_RECETTE_RETOUR.sql` (inchangé, avis AUTORISÉ de SECURITY). Il reste vide, sans droit pour personne d'autre ; à supprimer par Kris si on le souhaite.
8. **Séquences** : `GRANT USAGE ON ALL SEQUENCES IN SCHEMA` est conservé (N6 non fait) ; il ne porte plus que sur `nils_m`.
9. **Ordre des commits** : le commit du code contient aussi les tests et la notice ; les tests du SQL et de la politique ne passent qu'avec le second commit (SQL, politique, fiche, rapport). La série complète est verte au second commit.
10. **Non fait, non demandé** : N4, N5, N6, N7 à N10, N11 (en partie), N12 ; non exécuté : tout ce qui exige PostgreSQL ou `psql` (syntaxe des SQL, `has_*_privilege` de G4, comportement réel du pooler et de `PREPARE TRANSACTION`), toujours **[NV]**.
11. **Méthode** : une lecture de contexte a été faite par l'outil Bash (`git status`, `wc`) au début de la mission, en écart de la consigne « PowerShell uniquement » ; aucun effet. Tout le reste est passé par PowerShell, Read, Edit, Write.

### 9.6 Reproduction

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1
```

Résultat : `Total : 362 tests, 0 échec(s).`, code 0 (environ 15 s, y compris quatre dépôts `git` synthétiques créés sous le dossier temporaire et supprimés en fin de série).

## 10. Cycle ACCES-C3 (SEC-NE-27c : R-C5a, N13)

- **R-C5a** : `Test-PgResidu` (donc `executer` d'un fichier listé seulement) refuse le texte brut qui contient un `$` précédé d'un chiffre ou d'un caractère `U+0080` à `U+FFFF` (motif `[0-9\u0080-\uFFFF]\$`, refus `P10`, faux positifs acceptés, y compris dans un commentaire ou un littéral). `$1`, `$12` et les corps `$$..$$` / `$tag$..$tag$` ordinaires restent admis. Vérifié à la main : sans la règle, le résidu de `SELECT 1 AS é$a$; END; SELECT 1 AS é$a$;` masque `END;` (le défaut est réel) ; avec la règle, refus P10. Aucun autre fichier de code touché (`pg_acces.ps1`, scripts de préparation, SQL, `autorises.json` inchangés).
- **N13** : notice `PG_ACCES_LISEZMOI.md` corrigée (N18, D-R2-1, O-R2-1, O-R2-2) : les délais et la lecture seule par défaut sont des valeurs par défaut de session modifiables par `SET`, donc un contrôle du script et non une garantie de la base, pour les deux rôles ; la lecture seule du rôle de lecture repose sur ses privilèges (SELECT seulement), les attributs `NO*`, `CONNECTION LIMIT`, `VALID UNTIL` et l'absence des rôles en production. La notice prévient aussi les auteurs de migrations que R-C5a refuse `$` après un chiffre, un caractère non ASCII ou `i`/`I` (éviter `$i$`, `$multi$`).
- **Tests ajoutés (13)** : 6 refus (lettre non ASCII avant `$a$` avec `END;` entre deux occurrences, avant `$$`, `U+FFFF`, chiffre avant `$a$`, chiffre avant `$a$` avec `END;` entre deux occurrences, combinaison), 6 admissions (`$1`, `$12`, `$$` et `$f$` ordinaires, lettre non ASCII sans `$`, chiffre sans `$`), 1 test de position du motif (dans `Test-PgResidu` seulement, une occurrence). Aucun attendu existant modifié. Les caractères non ASCII sont construits par code (`[char]0x00E9`) : les fichiers restent en ASCII.
- **Résultat** : `Total : 375 tests, 0 échec(s).` (362 + 13), code 0.
- **Non fait** (N11, partiel) : recherche `NILS_GARDE_G[1-4]` sur la sortie standard, doublons de `autorises.json`, journalisation du commit de `main`. Non demandés dans cette mission. À ajouter à la grille de qualification des migrations (règle de mandat, sans code) : aucun `EXECUTE` dynamique qui compose `SET` ou `set_config` ; aucun `ALTER ROLE`.
- Statut : livré par DEVOS ; non recetté. Empreintes : voir le message de livraison à ZEUS.
