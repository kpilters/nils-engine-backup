# QUAL-PG-R1 : requalification de l'accès PostgreSQL de recette après le cycle 1

- **Mission** : QUAL-PG-R1. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Qualification** : QUALYS.
- **Candidat** : branche `eng/n8n-acces`, commits `6e48b24` (code, tests, notice) et `676b5ab` (SQL, politique, fiche, rapport). Qualifié sur une **extraction `git archive 676b5ab`** (859 fichiers, dossier temporaire de QUALYS), pas sur la copie de travail.
- **Contrats** : `SEC-NE-27_agents_et_acces_pg.md` (sha256 `1db7b941…3f41`, P1 à P20, R1 à R8) ; corrections C1 à C6 et S1 à S3 de `SEC-NE-27b_revue_code_sql.md` (texte de `676b5ab`) ; défauts B-1, B-2 et constats E-1 à E-5 de `QUAL-PG_qualification.md`.
- **Indépendance** : la séparation est **fonctionnelle**. QUALYS tourne sur le même compte Windows que DEVOS. Les références viennent de QUALYS : empreintes par `Get-FileHash`, simulateur de `psql`, simulateur sémantique de rupture d'enveloppe, dépôts git synthétiques. Aucune n'a été reprise des tests de DEVOS.
- **Légende** : [V] vérifié par exécution ; [L] vérifié par lecture ; [NV] comportement de PostgreSQL non vérifié (pas de serveur) ; [I] inféré.

## Verdict : **ACCEPTÉ, sauf l'opération `executer`, qui est REFUSÉE (D-R1-1)**

Le verdict est explicite : ce n'est pas une acceptation avec réserve implicite.

- **ACCEPTÉ** pour la fusion et pour la séance de Kris. Périmètre : `verifier`, `verifier_ecriture`, `lire`, `synthetique`, le préparateur, les SQL des rôles, les retours arrière, l'arrêt d'urgence, la politique modèle et la fiche. Toutes les corrections demandées sont vérifiées par exécution : B-1, B-2, C1 à C6, S1 à S3, E-1, E-3, E-4, E-5.
- **REFUSÉ pour `executer`** : le résidu de niveau supérieur de C5 laisse passer un `END;` réel (défaut D-R1-1 ci-dessous). C'est la réserve R-C5a de SECURITY (SEC-NE-27c), que QUALYS a reproduite **de façon indépendante**. Le cas OBS-C5na a été écrit et exécuté **avant** la lecture de SEC-NE-27c, découverte en fin de mission dans un commit postérieur. Aujourd'hui, l'exposition est nulle : `outils/pg_acces/autorises.json` à `676b5ab` a une liste `fichiers` **vide** [V], donc tout `executer` est refusé (P11). **Condition** : correction de D-R1-1, puis requalification par QUALYS, **avant la première inscription dans `autorises.json`**.

| Série | Résultat |
|---|---|
| Tests livrés `tests_hors_ligne_pg_acces.ps1`, rejoués sur l'extraction | **362 / 362**, code 0 [V] (le nombre déclaré par DEVOS est confirmé) |
| `qual_pg.ps1` de QUAL-PG, rejoué (153 cas reconduits) + 174 cas R1 (`qual_pg_r1.ps1`) | **327 / 327**, code 0, plus 12 constats [V] |
| `qual_main.ps1` adapté à `refs/heads/main` (`qual_main_r1.ps1`, dépôt git synthétique) | **11 / 11**, code 0, plus 1 constat [V] |

### D-R1-1 (bloquant pour `executer` seulement) : le résidu C5 masque un `END;` placé après un caractère non ASCII suivi de `$`

- **Constat [V]**. Un fichier listé est **admis**, puis envoyé à `psql` (code 0, 1 envoi), s'il contient :
  - `SELECT 1 AS é$a$;`
  - `END;`
  - `SELECT 1 AS é$a$;`

  Le même résultat est obtenu avec une lettre cyrillique ou avec une espace insécable (U+00A0) placée avant le `$`. `Get-PgResidu` considère que le `$` ouvre un corps `$a$…$a$`, puisque le caractère précédent n'appartient pas à `[A-Za-z0-9_$]`. Il masque donc `END;`.
- **Lecture de PostgreSQL [NV]** : dans `scan.l` et `psqlscan.l`, `ident_cont` contient les octets `\200-\377`. Pour le lexeur, `é$a$` est donc un identifiant et `END;` une instruction de niveau supérieur, c'est-à-dire un `COMMIT`.
- **Effet [V, simulateur sémantique QUALYS]** : C6 détecte la rupture (OBS-C6na : code 2, `REFUS ENVELOPPE`, aussi en essai). Mais les écritures antérieures sont conservées, même avec `-Essai`. C'est exactement ce que C5 doit empêcher avant l'envoi.
- **Lien avec les règles écrites** : le candidat applique **la lettre** de C5 (classe `[A-Za-z0-9_$]`), mais il n'en atteint pas **l'objet** déclaré (« sinon `x$a$` est un identifiant pour PostgreSQL »). La lacune vient du texte de SECURITY, qui la reconnaît (R-C5a).
- **Correction** : DEVOS applique celle de R-C5a : refuser, pour `executer` d'un fichier listé, tout `$` précédé d'un chiffre ou d'un caractère ≥ U+0080. Les faux positifs sont acceptés. Il ajoute ensuite les tests correspondants (cas accentué, cyrillique et U+00A0 refusés ; `$1` et `$$…$$` ordinaires admis). QUALYS rejoue alors toute la série.
- **Reproduction** : constats `OBS-C5na` et `OBS-C6na` de `qual_pg_r1.ps1`. Le cas du chiffre avant `$` (`1$a$`) est refusé dans les deux variantes essayées (corps « non refermé ») ; son exploitabilité reste [NV], comme l'indique SECURITY.

## Points demandés

| Point | Résultat | Cas |
|---|---|---|
| **B-1** (commentaires entre les mots-clés, y compris imbriqués et à l'intérieur de littéraux) | Conforme [V]. 20 constructions sont refusées en `lire` et en `synthetique`, avec le libellé exact du motif (40 cas) : `PREPARE`, `START`, `SET [LOCAL] ROLE`, `SET SESSION AUTHORIZATION` et `SET [SESSION] TRANSACTION`, séparés par `/**/`, `/* /* */ */`, `/*/**/*/`, `--` puis un saut de ligne (`\n` ou `\r\n`), ou des tabulations. Restent refusés même quand un marqueur de commentaire est placé dans un littéral ou un identifiant (`'/*'`, `'--'`, `"/*"`). En `executer` d'un fichier listé : refus après le contrôle de l'empreinte, y compris dans un corps `$$`. Faux positifs évités : `start_x /* transaction */`, `'prepare'`, `-- prepare` suivi de `transaction_id`. Robustesse : 4 000 `/*` non fermés donnent un refus sans envoi en moins d'1 s ; 90 000 caractères licites avec 3 000 commentaires sont admis en moins d'1 s. `OBS-P10a` et `OBS-P10b` de QUAL-PG donnent maintenant code 2 et aucun envoi. | R-B1, R-B1f, R-B1g, R-B1n, R-B1t, R-B1u |
| **B-2** (expurgation avant la troncature) | Conforme [V]. Sortie standard, plafond de 1 024 octets : 4 types de secret (mot de passe, hôte, référence, utilisateur suffixé) × 3 positions à cheval sur la limite donnent 0 fragment de 4 caractères. Même résultat pour la sortie d'erreur (code 0, plafond de 4 000 octets), pour une erreur `psql` coupée à 800 caractères, et pour un hôte en majuscules à cheval sur la limite. `OBS-S3` vaut maintenant `fragment_present=False`. | R-B2o, R-B2e, R-B2x, R-B2l |
| **C1** (`refs/heads/main`, `--no-replace-objects`, retrait des `GIT_*`) | Conforme [V]. Arguments exacts et retrait des `^GIT_` vérifiés à la lecture (QM4). Dans un dépôt synthétique, avec un **contraste** qui prouve que `git` seul lit la mauvaise liste : une étiquette `main` pointant sur `dev` est ignorée (QM5) ; `GIT_DIR` hérité est ignoré (QM6) ; un objet de remplacement `git replace` est ignoré (QM7). Sans contraste établi, donc non discriminants : `GIT_CONFIG_PARAMETERS` (`core.useReplaceRefs=true`), `GIT_REPLACE_REF_BASE` et `GIT_NAMESPACE` sont sans effet (QM8 à QM10). Limite assumée (R-A) : un commit sur `refs/heads/main` local déplace la liste (OBS-M11, code 0). | QM0 à QM10 |
| **C2 / E-1** (`SET` en tête d'instruction) | Conforme [V]. 11 formes sont refusées en `lire` et en `synthetique` avec le libellé `SET (instruction)` (22 cas) : début de texte, `;`, commentaires simples et imbriqués, `\r\n`, tabulation, casse mixte, `SET LOCAL`. Refusé aussi en `executer` d'un fichier listé. Restent admis : `UPDATE … SET` (sur une ou deux lignes), `CREATE FUNCTION … SET search_path = ''`, `set_x`, `reset_y_z`. `OBS-P10c` donne maintenant code 2. | R-C2, R-C2f, R-C2a, R-C2b, R-C2c |
| **C3** (G4 étendue, clé `creation`) | Conforme [V]. Texte de G4 pour les 3 opérations d'écriture × 2 cibles : 4 objets de configuration, 6 privilèges, `has_any_column_privilege`, `ARRAY['nils_m']`. Le rôle de lecture reçoit `ARRAY[]::text[]`. 10 politiques invalides donnent code 1 sans envoi (clé absente, cible absente, injection, majuscules, doublon, 11 noms, chaîne, nombre, chiffre en tête, guillemet). Une liste vide et une liste de deux noms sont admises. Un échec G4 simulé donne un refus. | R-C3a à R-C3f |
| **C5** (levée de `BEGIN`/`END` seulement pour `executer` d'un fichier listé) | Conforme à la lettre, **objet non atteint (D-R1-1)**. 7 contenus sont admis : fonction plpgsql, `DO $q$`, `CASE…END`, `CASE` imbriqué, `END`/`BEGIN` en commentaire, littéral ou identifiant, `$a$…$b$END;$b$…$a$`, `x$y`. 27 sont refusés (P10), notamment : `END;` en tête, `END;` après une instruction, `END TRANSACTION`, `end work`, `END` final sans `;`, `/* x */ END;`, `END/**/;`, `BEGIN;`, `begin isolation level`, `BEGIN ATOMIC`, `CASE END END`, `x$a$` puis `END`, 4 constructions non refermées, commentaire imbriqué (faux positif déclaré au §9.5.5), `COMMIT` (aussi dans `$$`), `ROLLBACK`, `ABORT`, `START`/`PREPARE TRANSACTION`, `COMMIT AND CHAIN`, `SET ROLE`, `RESET`, `set_config`. Portée : rien n'est levé en `lire` ni en `synthetique`. Un fichier **non** listé contenant `END;` est refusé P11 (pas P10), sans envoi. | R-C5a, R-C5r, R-C5s, R-C5o, OBS-C5na |
| **C6** (sentinelle) | Conforme [V]. Pour les 5 opérations : un seul `SET LOCAL nils.enveloppe = '<32 hex>'` après la garde ; un bloc `DO $nils_fin$` après le contenu, avec le même nonce et `RAISE EXCEPTION 'NILS_ENVELOPPE_ROMPUE'` ; puis un seul `COMMIT` ou `ROLLBACK`. 20 nonces sont distincts. Le `sha256_sql` porte sur le contenu seul. Rupture simulée (5 opérations, et `synthetique -Essai`) : code 2, `REFUS ENVELOPPE`, « même en essai », journal `code=ENVELOPPE`, `essai=true`, données non affichées. Le nonce est absent de la sortie et du journal, même quand `psql` renvoie tout le texte envoyé (stdout et stderr, codes 0 et 3). Avec le simulateur sémantique, un contenu admis ne provoque aucune rupture. | R-C6a à R-C6h, OBS-C6f, OBS-C6na |
| **E-3** (casse) | Conforme [V]. Hôtes, références, mots de passe et utilisateurs en MAJUSCULES, en minuscules et en casse alternée sont masqués, sur stdout comme sur stderr. `OBS-S4` donne `False`. | R-E3 |
| **E-4** | Conforme [V]. `verifier` et `verifier_ecriture` (EOS, FANZONE) se terminent par `ROLLBACK`, sans aucun `COMMIT`. Non-régression : `synthetique` et `executer` sans `-Essai` se terminent toujours par `COMMIT`. QG1 reconduit avec la fin `ROLLBACK` pour `verifier_ecriture`. | R-E4, R-E4b, QG1 |
| **S1** | Conforme [L outillé]. Le seul schéma de création est `nils_m` (EOS et FanZone). Il n'y a aucun `GRANT CREATE` sur `public` ; un seul `GRANT CREATE` existe, en `format %I`, dans la boucle de création. FanZone : `CREATE SCHEMA IF NOT EXISTS nils_m AUTHORIZATION postgres;` après R1 et avant R5, et `nils_m` figure dans la lecture. La politique modèle `creation` est égale à `v_schemas_creation`, cible par cible. | R-S1, R-S1p, R-S1f, R-S1e |
| **S2** | Conforme [L outillé]. Un seul `ALTER DEFAULT PRIVILEGES FOR ROLE nils_poseidon_ecriture REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC` par fichier. Il se trouve dans le bloc R5, après la boucle de lecture et avant la boucle de création, sous `EXCEPTION WHEN insufficient_privilege`, avec un `WARNING` qui cite M-00. Effet réel [NV]. | R-S2 |
| **S3** | Conforme [L outillé]. Le `GRANT INSERT, UPDATE, DELETE` n'est exécuté qu'après `to_regclass IS NULL OR relkind NOT IN ('r', 'p')` → `NOTICE` et `CONTINUE`. | R-S3 |
| **N2** | Une seule date `VALID UNTIL` dans les deux SQL (`2027-02-28 23:59:59+00`), reprise par la fiche. | R-N2 |
| **E-5** (fiche de Kris) | Conforme [L outillé]. L'étape V hache 11 fichiers, qui existent tous dans le candidat, dont les deux retours arrière et l'arrêt d'urgence. Un contrôle explicite précède l'étape V : `git -C C:\NILS\nils-engine branch --show-current` doit afficher `main`, et `status --short` sur `outils` et `pg_acces` doit être vide, sinon arrêt. L. 6 corrigée. | R-E5a à R-E5c |
| **Attendu P11 modifié** (§9.5.1) | **Non affaibli** [V]. C'est la seule ligne d'attendu retirée du fichier de tests entre `01ec68c` et `676b5ab`. L'attendu passe de `show main:' \+ …` à `show refs/heads/main:' \+ …`, avec le même opérateur et le même ancrage : il est strictement plus précis. Le test C1 ajouté vérifie en plus `--no-replace-objects -C`, `^GIT_` et `EnvironmentVariables.Remove`. | `git diff 01ec68c 6e48b24 -- …tests_hors_ligne_pg_acces.ps1` |

## Écarts déclarés au §9.5 : avis de QUALYS

1. **Attendu P11** : **favorable** (voir ci-dessus).
2. **Motif C2 élargi aux commentaires imbriqués** : **favorable**. Il est plus strict, et les mêmes formes sont admises (R-C2a, R-C2b).
3. **N3 par lookahead `DO(?!\s+(?:NOTHING|UPDATE)\b)`** : **favorable**. Sont admis `ON CONFLICT DO NOTHING`, `ON CONFLICT (cle) DO UPDATE SET …` et la forme en minuscules avec deux espaces. Sont refusés P13 : `DO $$…$$`, `DO LANGUAGE sql '…'`, `do/**/'x'`, `DO 'x'` et `DO` suivi d'un saut de ligne puis de `'x'`. Le cas QP13 de QUAL-PG (`ON CONFLICT DO NOTHING` refusé) a été remplacé par un vrai `DO` (remplacement R5 ci-dessous).
4. **`creation` obligatoire** : **favorable** (échec fermé, R-C3c « clé absente »). Kris doit copier la politique modèle de `676b5ab`.
5. **C5, `/* */` lu sans imbrication** : **favorable**. Le sens est sûr : un faux positif a été constaté (R-C5r).
6. **C6 sur stderr seulement ; N11 partiel** : **acceptable**. Une donnée `NILS_ENVELOPPE_ROMPUE` sur stdout ne provoque pas de refus (OBS-C6f, code 0). La recherche `NILS_GARDE_G[1-4]` reste faite sur les deux flux (sens sûr).
7. à 11. Notés. Les blobs des retours arrière, de l'arrêt d'urgence et de `autorises.json` sont identiques entre `bf65bba` et `676b5ab` [V]. `git diff 6e48b24 676b5ab -- outils` est vide [V].

## Intégrité

- **Extraction** : 18 fichiers protégés ont été contrôlés avant et après la qualification : les 4 scripts, la liste, la notice, la fiche, le rapport, les 5 SQL, la politique, les tests, SEC-NE-27b, QUAL-PG et le contrat. Pour chacun, le blob `git hash-object` est égal au blob de `676b5ab`, et les deux relevés sont identiques. Les sha256 sont égaux au §9.4 du rapport et au tableau de SEC-NE-27c [V].
- **Copie de travail** en fin de mission : les 17 fichiers du candidat sont identiques à `676b5ab` [V]. Seul `SEC-NE-27b_revue_code_sql.md` diffère : SECURITY y a ajouté SEC-NE-27c dans le commit `131896b`. `git status` montre `M outils/n8n_acces.ps1` et `M outils/n8n_acces_commun.ps1`, hors périmètre et non lus.
- **HEAD a bougé pendant la mission** : `676b5ab` est devenu `131896b`, via `e3e2454` (n8n) puis `131896b` (documents). Ce n'est pas le fait de QUALYS. `git diff 676b5ab HEAD` ne touche aucun fichier du candidat [V].
- **Dépôt réel, en lecture seule** : aucune étiquette `main`, aucune référence `refs/replace`. `refs/heads/main` ne contient pas encore `outils/pg_acces/autorises.json`, ce qui est attendu avant la fusion.
- QUALYS n'a modifié aucun fichier du candidat, aucun test livré, aucun attendu. `qual_pg.ps1` de QUAL-PG est inchangé (sha256 `948269f1…5fc1`) : il est chargé et adapté en mémoire.

## Adaptations de `qual_pg.ps1` (en mémoire, chaque remplacement contrôlé à une occurrence unique)

- R1 : ajout de `creation` (`nils_m`) à la politique synthétique, puisque la clé est devenue obligatoire.
- R2 : `verifier_ecriture` se termine par `ROLLBACK` (E-4).
- R3 et R4 : le bloc de la sentinelle est exclu du décompte des contrôles de transaction, et sa position (après le contenu) est vérifiée.
- R5 : le cas `ON CONFLICT DO NOTHING` est remplacé par `DO LANGUAGE plpgsql $q$…$q$` (N3).
- `qual_main.ps1` : seul R1 s'applique. QM4 vise les nouveaux arguments, et OBS-M5 et M6 deviennent des cas assertifs (QM5, QM6).

**Mise au point des scripts de QUALYS (transparence)** : trois relances ont été nécessaires à cause de défauts de **mes** scripts, pas du candidat.

- Collisions de variables avec `$S` et `$R`.
- Un `@()` manquant.
- Script enregistré sans BOM, ce qui faussait les accents de la fiche.
- Regex S3 trop étroite.
- Un critère B-2 mal posé : à la position 1 010, une fois le secret expurgé, la sortie ne dépasse plus le plafond, donc aucune mention de troncature n'est attendue. Le critère de sécurité, « aucun fragment », n'a pas changé.

Aucun critère portant sur le candidat n'a été assoupli pour obtenir un succès.

## Non exécuté

- **Aucune connexion, aucun `psql`, aucun serveur**, conformément à la mission. Restent donc [NV] :
  - la syntaxe des SQL ;
  - l'effet de S2 et la levée réelle de `insufficient_privilege` ;
  - `relkind` ;
  - les `has_*_privilege` de G4, y compris N15 (schéma temporaire) ;
  - le comportement réel de `PREPARE TRANSACTION`, de `END` et de `SET` de session ;
  - le lexeur PostgreSQL de D-R1-1 (lu dans `scan.l`, non exécuté).
- **Commandes de la fiche** : non exécutées par Kris ; vérifiées à la lecture, et existence des 11 fichiers contrôlée.
- **`pg_acces_preparer.ps1` réel** (presse-papiers, `Read-Host`) : exercé seulement par sa fonction, en mode test (QPREP1 à QPREP5, reconduits).
- **Variables git** : modifier `.git/config` (par exemple `core.useReplaceRefs`) n'a pas été testé, car `git config` est interdit par la mission. L'écrire à la main serait un contournement. Le risque relève de R-A.

## Reproduction

`<S>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad`. Ce dossier peut être effacé : c'est à ZEUS de décider s'il faut conserver les scripts ailleurs.

```powershell
git -C C:\NILS\nils-engine archive --format=tar -o <S>\r1\676b5ab.tar 676b5ab ; tar -xf <S>\r1\676b5ab.tar -C <S>\r1\ext
$env:TEMP='<S>\r1\tmp'; $env:TMP='<S>\r1\tmp'
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r1\ext\preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r1\scripts\qual_pg_r1.ps1 -Ext <S>\r1\ext -Travail <S>\r1\travail -Ancien <S>\qual\qual_pg.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r1\scripts\qual_main_r1.ps1 -ExtOrig <S>\r1\ext -Travail <S>\r1\travail_main -Ancien <S>\qual\qual_pg.ps1
```

Empreintes (sha256) :

- `r1\scripts\qual_pg_r1.ps1` : `08b5f3b0a6724caeded7abd18b3a75f14c10a3832accf0ce6a0e4a94f647b68b`
- `r1\scripts\qual_main_r1.ps1` : `b9f4c03e1b13d2eb5ad53783329d6532d5044ad89f6e02f6434c69468a83a216`
- `r1\resultat_qual_pg_r1.txt` : `ea45026b16e1d4d34bdf395ec3d510812deb94b42cb07a792378a52847b2c5cc`
- `r1\resultat_qual_main_r1.txt` : `700b16a56a3327864e86ef26365e39379e7ec43d45c4ef00780c9c30a778eb04`
- `r1\rejeu_tests_livres.txt` : `1f713b107ea6484887600b73566af4ba7733c6855bdb74379006eab950f1a823`
- `r1\integrite_avant.txt` et `r1\integrite_apres.txt` (identiques) : `7aeb4a2aa2b7bca01fe305d153ee2cbd33958ddb0dc6ac8ce1ced487bc3a24e3`
- `qual\qual_pg.ps1` (QUAL-PG, inchangé) : `948269f1dc7c5c4ddcd744a77c88e776a4589d51b4841ff893bdfa3109d35fc1`

Toutes les valeurs de test sont synthétiques : hôtes en `.invalid`, références et mots de passe fictifs.

## Prochaine action proposée

1. ZEUS peut fusionner `676b5ab` (périmètre ACCEPTÉ) et préparer la séance avec les 11 empreintes de SEC-NE-27c, qui sont identiques à celles de QUALYS.
2. ZEUS consigne dans `DECISIONS.md` : `executer` est non qualifié (D-R1-1 = R-C5a) tant que la correction n'a pas été faite et requalifiée ; aucune inscription dans `autorises.json` d'ici là.
3. DEVOS corrige D-R1-1 en même temps que N11 (G1-G4 sur stderr, doublons, commit de `main` journalisé), avec les tests correspondants. SECURITY fait un contrôle court, puis QUALYS requalifie toute la série.
4. Pour une qualification réellement aveugle des futures migrations, proposer avec SECURITY un corpus de cas de lexique (non ASCII, `$`, commentaires) produit au moment de la recette et tenu hors de portée du développement.
