# QUAL-PG-R2 : requalification ciblée de l'accès PostgreSQL après R-C5a

- **Mission** : QUAL-PG-R2. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Qualification** : QUALYS.
- **Candidat** : branche `eng/n8n-acces`, commit `6399e0e` (`6399e0e5cf98c5ae60eb2ebc16d4809d27362562`), lot PostgreSQL d'ACCES-C3. Qualifié sur une **extraction `git archive 6399e0e`** (860 fichiers, tar sha256 `368bc1f2…8e6f`) dans le dossier temporaire de QUALYS, pas sur la copie de travail.
- **Contrats** : R-C5a et N13 de SEC-NE-27c (`SEC-NE-27b_revue_code_sql.md`, blob de `6399e0e`) ; D-R1-1 de `QUAL-PG-R1_requalification.md` ; non-régression de SEC-NE-27 (P1 à P20, R1 à R8) et des corrections C1 à C6, S1 à S3, B-1, B-2, E-1 à E-5.
- **Indépendance** : la séparation est **fonctionnelle** (même compte Windows que DEVOS). Références de QUALYS : `Get-FileHash` et `git hash-object` pour les empreintes, simulateur de `psql` de QUALYS, balayage exhaustif des 65 536 unités UTF-16, cas d'attaque écrits par QUALYS. Aucune valeur reprise des tests ni du rapport de DEVOS. SEC-NE-27d (ajouté par SECURITY dans la copie de travail, non commité) n'a été lu **qu'après** l'exécution des séries ; voir D-R2-1 pour le point commun.
- **Légende** : [V] vérifié par exécution ; [L] vérifié par lecture ; [NV] comportement de PostgreSQL non vérifié (pas de serveur) ; [I] inféré.

## Verdict

| Objet | Verdict |
|---|---|
| **`executer` (R-C5a, levée de D-R1-1)** | **ACCEPTÉ — `executer` est qualifié.** D-R1-1 est corrigé et ne se reproduit plus [V]. Les conditions de P20 restent : toute inscription dans `autorises.json` passe par la revue du fichier par SECURITY et une fusion par ZEUS, avec la grille de qualification des migrations (aucun `ALTER ROLE`, aucun `SET`/`set_config` composé par `EXECUTE` dynamique). |
| Non-régression du code et des SQL (`verifier`, `verifier_ecriture`, `lire`, `synthetique`, préparateur, SQL, politique, fiche) | **ACCEPTÉ** [V] |
| **Notice N13** (`outils/PG_ACCES_LISEZMOI.md`, ligne « Technique, côté base ») | **REFUSÉE (D-R2-1)** : la notice reprend N13 à la lettre, mais elle reste inexacte sur les garanties de la base. Ce refus est **non bloquant pour `executer`** et pour le code (aucune protection n'en dépend, la notice n'est pas dans l'étape V). Correction : notice seule, puis contrôle par QUALYS à la lecture du diff. |

Ce verdict est explicite : ce n'est pas une acceptation avec réserve implicite.

| Série | Résultat |
|---|---|
| Tests livrés `tests_hors_ligne_pg_acces.ps1` (sha256 `1e770232…6fad`), rejoués sur l'extraction (`$Depot` = racine de l'extraction) | **375 / 375**, code 0 [V] (le nombre déclaré par DEVOS est confirmé) |
| `qual_pg_r1.ps1` (inchangé, sha256 `08b5f3b0…b68b`) rejoué sur `6399e0e` | **327 / 327**, code 0, 12 constats [V]. `OBS-C5na` (é, cyrillique) et `OBS-C6na` : maintenant **code 2, 0 envoi**, `REFUS P10 : fichier : un $ precede d un chiffre ou d un caractere non ASCII est refuse` |
| `qual_main_r1.ps1` (inchangé, sha256 `b9f4c03e…a216`) rejoué sur `6399e0e` | **11 / 11**, code 0, 1 constat (OBS-M11, limite R-A inchangée) [V]. Sortie identique octet pour octet à R1 (`700b16a5…eb04`) |
| `qual_pg_r2.ps1` (nouveau ; recharge R1 puis ajoute R2) | **463 / 463**, code 0 : 327 cas R1 + **136 cas R2**, 16 constats (12 R1 + 4 R2) [V] |
| Contrôle de discrimination (`discrimination_r2.ps1`) | Sur 30 attaques non ASCII, le résidu du candidat (`Get-PgResidu`) **masque `END` dans 30 cas sur 30** : le refus vient bien de la règle R-C5a [V] |

## R-C5a : constats [V]

- **Code [L]** : une seule ligne ajoutée, en tête de `Test-PgResidu`, sur le texte brut, **avant** `Get-PgResidu` : `Test-PgMotif -Texte $Texte -Motif '[0-9\u0080-\uFFFF]\$'` → `Stop-PgRefus 'P10'`. `Test-PgResidu` n'est appelé qu'avec `-FichierAutorise`, donc en `executer` d'un fichier listé, après le contrôle de l'empreinte, le refus du BOM et un décodage UTF-8 strict (`UTF8Encoding($false, $true)`). `git diff 371f11f 6399e0e` : quatre fichiers PG seulement (code +3 lignes, notice 1 ligne, tests +32, rapport §10).
- **Refus (R2-A, 100 cas)** : 25 caractères placés avant `$` × 4 formes d'attaque (`X$a$; END; X$a$` sur plusieurs lignes ou sur une seule, `X$$; END; X$$`, `end/**/;` en minuscules avec l'étiquette `$Tag_1$`). Tous donnent code 2, refus P10 avec le libellé exact, 0 envoi. Caractères testés :
  - `é` U+00E9 et cyrillique U+0436 (OBS-C5na) ;
  - U+00A0, U+0080 (borne basse), U+00FF, U+0100, U+200B, U+3000, U+FEFF placé au milieu, U+FFFD ;
  - U+1F600 et U+10FFFF (paires de substitution) ;
  - U+4E2D, U+03B1, U+212A ;
  - les chiffres 0 à 9.
- **Refus (R2-B, 15 cas)** : faux positifs acceptés par le contrat (non ASCII avant `$` dans `--`, dans `/* */`, dans un littéral, dans un identifiant entre guillemets, dans un corps `$$`) ; étiquette non ASCII `$é$…$é$` (pour PostgreSQL, `dolq_start` inclut `\200-\377` [NV]) ; `$a1$` ; `SELECT 1$a$x$a$` ; `1.5$a$` ; `$1$a$` ; `$` final ; `-Essai` ; cible FANZONE. Ordre conservé : un fichier **non** listé est refusé P11, pas P10, sans envoi.
- **Octets bruts (R2-C, 4 cas)** : un octet `0xA0` isolé (Latin-1), la forme surlongue `C0 A4`, le substitut CESU `ED A0 80` et un BOM donnent tous un refus, 0 envoi. Un fichier non UTF-8 strict ne contourne pas le motif.
- **Admis (R2-D, 13 cas, contenu transmis intact)** : `$1`, `$12`, `f($1, $2)`, `=$3` ; `DO $$…$$` ; `length($$abc$$)` ; fonction plpgsql `$f$` ; `$body$` ; `$_x$` ; `$q$` avec `CASE…END` ; non ASCII sans `$` (é, ж, emoji) ; `$$é $$` (non ASCII **après** le `$`) ; `12` ; espace ASCII avant `$a$`.
- **Portée (R2-E)** : `lire` admet `SELECT 1 AS "é$x"`, et `synthetique` admet `UPDATE … SET cle = 'é$'` : la règle ne s'applique pas hors `executer`.
- **Balayage exhaustif (R2-F)** : on teste chaque unité U+0000 à U+FFFF suivie de `$`, par la fonction `Test-PgMotif` du candidat.
  - Les **65 408** unités U+0080 à U+FFFF sont toutes reconnues, demi-codets compris.
  - Parmi les caractères ASCII, sont reconnus `0-9`, ainsi que **`I` et `i`** (voir O-R2-1).
- **Complétude face au lexeur [L + NV]** : `ident_cont` de PostgreSQL vaut `[A-Za-z\200-\377_0-9$]`. Le résidu exclut déjà `[A-Za-z0-9_$]` avant un `$` ouvrant, et R-C5a couvre `0-9` et tout ce qui est ≥ U+0080. Aucun caractère d'identifiant de PostgreSQL ne peut donc plus précéder un `$` qui serait lu comme ouvrant par le résidu. Le texte de SECURITY (`[0-9\u0080-\uFFFF]\$`) est appliqué tel quel.

## Écarts

### D-R2-1 (notice N13, non bloquant pour `executer`) : garanties de la base surestimées

- **Constat [L]** : `PG_ACCES_LISEZMOI.md`, l. 13, ligne « **Technique, côté base** (résiste à un script modifié) ». La notice y range « lecture seule par défaut du rôle de lecture ». Elle y affirme aussi : « Les délais […] ne sont une garantie de la base que pour le rôle de lecture (lecture seule : il ne peut pas les modifier) ».
- **Règle PostgreSQL [NV, lecture de la documentation, pas de serveur]** :
  - `statement_timeout`, `lock_timeout`, `idle_in_transaction_session_timeout` et `default_transaction_read_only`, posés par `ALTER ROLE … SET` (`ROLES_EOS_RECETTE.sql`, l. 30 à 33), ne sont que des **valeurs par défaut de session**, modifiables par l'utilisateur.
  - Un script modifié, ou une connexion directe avec le `pgpass.conf`, peut donc, **même avec le rôle de lecture**, faire `SET statement_timeout = 0`, ou `SET default_transaction_read_only = off` puis `ALTER ROLE <lui-même> SET …`.
  - La lecture seule du rôle de lecture tient à ses **privilèges**, pas à `default_transaction_read_only`. L'impossibilité de modifier les délais n'existe que dans le `BEGIN READ ONLY` posé par le script : c'est un contrôle du script.
- **Écart avec la demande** : le texte est conforme à la lettre de N13. C'est le texte de SECURITY qui est inexact. SECURITY l'a reconnu de son côté dans SEC-NE-27d (réserve N18, copie de travail), que QUALYS n'a lu qu'après avoir formé ce constat [déclaré par QUALYS : l'ordre n'est pas prouvable par une trace].
- **Correction attendue (DEVOS, notice seule)** : retirer de la ligne « résiste à un script modifié » les délais et la « lecture seule par défaut » ; les ranger en contrôle du script (valeurs par défaut du rôle, remises en `SET LOCAL` à chaque appel) ; écrire que la lecture seule du rôle de lecture repose sur ses privilèges. Aucune empreinte de l'étape V n'est touchée.

### Observations non bloquantes

- **O-R2-1, faux positif `I`/`i` [V]** : `Test-PgMotif` applique `IgnoreCase` et `CultureInvariant`. Avec .NET Framework, la classe `\u0080-\uFFFF` reconnaît alors aussi `I` et `i` devant `$`, sans doute par U+0130 et U+0131 [I]. Conséquences :
  - les corps `$I$…$I$` et `$i$…$i$` sont refusés (OBS-R2G) ;
  - une étiquette qui se termine par `i`, comme `$multi$`, l'est aussi ;
  - `$block$` et `$check$` restent admis (OBS-R2H).

  Le refus va dans le sens sûr, et le contrat accepte les faux positifs. Mais le §10 du rapport (« `$tag$..$tag$` ordinaires restent admis ») est trop général. Aucune correction n'est exigée.
- **O-R2-2, notice** : la section « `executer` : `BEGIN` et `END` dans un fichier listé » ne mentionne pas le refus R-C5a. Un auteur de migration ne sait donc pas que `$a1$`, une étiquette en `…i$`, ou un `é$` dans un commentaire font refuser le fichier. À ajouter lors de la correction de D-R2-1.
- **O-R2-3, tests livrés** : les 6 refus R-C5a vérifient le code `P10`, pas le libellé. Le cas « chiffre avant `$a$` avec `END;` » serait refusé même sans la règle (le résidu voit `END`). Les cas non ASCII de DEVOS restent discriminants. Les cas R2 de QUALYS vérifient le libellé, et leur discrimination est démontrée (30/30). Défaut de test à remonter à ZEUS et ATHÉNA, sans effet sur le verdict.
- **Hors périmètre, rappel** : N11 (partiel) et N14 à N17 restent ouverts, comme le déclare le §10 du rapport.

## Intégrité

- **Extraction** : 18 fichiers protégés contrôlés avant et après la qualification (`r2\integrite_avant.txt` et `r2\integrite_apres.txt`, identiques, sha256 `fe0ab529…9e20`). Ce sont :
  - les 4 scripts, la liste, la notice et les 5 SQL ;
  - la politique, les tests, le rapport et la fiche ;
  - SEC-NE-27b, QUAL-PG et le contrat SEC-NE-27.

  Pour chacun, le blob `git hash-object` est égal au blob de `6399e0e` [V].
- **Fichiers de l'étape V** : les 10 fichiers autres que `pg_acces_commun.ps1` ont un blob **égal à celui de `676b5ab`**, et leurs sha256 sont égaux au tableau de SEC-NE-27c [V]. `pg_acces_commun.ps1` vaut `62f76d9de2149f9ad605e4e746cbdd858759c34fc4c695b36aabd25f7a3dd5ee` (annoncé `62f76d9d…`). Les tests valent `1e7702326dbe8f38d21ecef990d46e94ef38ac19f2fbb3bcfb6ac56bda9f6fad` (annoncé `1e770232…`). En dehors de l'étape V, les fichiers différents de `676b5ab` sont la notice, les tests, le rapport et SEC-NE-27b (SEC-NE-27c, commit `131896b`).
- **Copie de travail en fin de mission** : `HEAD` = `6399e0e`, branche `eng/n8n-acces`. Les 17 fichiers du candidat sont identiques à `6399e0e` [V]. Seul `SEC-NE-27b_revue_code_sql.md` diffère : SECURITY y a ajouté SEC-NE-27d, non commité, ce qui n'est pas le fait de QUALYS. `git status` montre aussi `DECISIONS.md`, `outils/n8n_acces_commun.ps1` et `SEC-NE-26b_controle_code.md` modifiés : hors périmètre, non lus, sauf `git diff --stat`.
- QUALYS n'a modifié aucun fichier du candidat, aucun test livré ni aucun attendu. `qual_pg.ps1` (`948269f1…5fc1`), `qual_pg_r1.ps1` et `qual_main_r1.ps1` sont inchangés.
- **Transparence (espace de QUALYS)** :
  - Le sous-dossier `r2` du dossier temporaire contenait déjà des fichiers d'une mission antérieure de la session (11:57 à 12:04 : `cmp_*.json`, `oracle.json`, etc.). Ils n'ont pas été touchés, sauf `r2\integrite_avant.txt`, **écrasé** par cette mission.
  - L'extraction (`r2\ext`) et les dossiers de travail sont neufs.
  - Une relance de `qual_pg_r2.ps1` a été nécessaire à cause d'un défaut de **mon** script : la variable `$s` écrasait `$S`, le simulateur, avec la même erreur qu'en R1. Seuls les constats OBS-R2G et OBS-R2H étaient touchés. Aucun critère n'a été assoupli.

## Non exécuté

- **Aucune connexion, aucun `psql`, aucun serveur**. Restent [NV] :
  - le lexeur de PostgreSQL (`ident_cont`, `dolq_start`) ;
  - le comportement réel de `END` dans un fichier ;
  - la règle « paramètres de session modifiables par l'utilisateur » de D-R2-1 ;
  - tous les [NV] de QUAL-PG-R1.
- **Commandes de la fiche de Kris** : non exécutées.
- **Qualification aveugle** : non réalisée. Les cas de QUALYS sont dans un espace lisible par DEVOS (même compte). Pour les futures migrations, la proposition de R1 reste valable : un corpus de cas de lexique produit avec SECURITY au moment de la recette.

## Reproduction

`<S>` = `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad`. Ce dossier peut être effacé : c'est à ZEUS de décider s'il faut conserver les scripts ailleurs.

```powershell
git -C C:\NILS\nils-engine archive --format=tar -o <S>\r2\6399e0e.tar 6399e0e ; tar -xf <S>\r2\6399e0e.tar -C <S>\r2\ext
$env:TEMP='<S>\r2\tmp'; $env:TMP='<S>\r2\tmp'
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r2\ext\preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r1\scripts\qual_pg_r1.ps1 -Ext <S>\r2\ext -Travail <S>\r2\travail -Ancien <S>\qual\qual_pg.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r1\scripts\qual_main_r1.ps1 -ExtOrig <S>\r2\ext -Travail <S>\r2\travail_main -Ancien <S>\qual\qual_pg.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r2\scripts\qual_pg_r2.ps1 -Ext <S>\r2\ext -Travail <S>\r2\travail_r2 -Ancien <S>\qual\qual_pg.ps1 -R1 <S>\r1\scripts\qual_pg_r1.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r2\scripts\discrimination_r2.ps1 -Ext <S>\r2\ext
powershell -NoProfile -ExecutionPolicy Bypass -File <S>\r2\scripts\integrite_r2.ps1 -Ext <S>\r2\ext -Sortie <S>\r2\integrite_apres.txt
```

Empreintes (sha256) :

- `r2\scripts\qual_pg_r2.ps1` : `76d430a35cf7b44a641db788b2e352fe8a9d9a003192df7da513e934bd8da72c`
- `r2\scripts\discrimination_r2.ps1` : `55057ec73ec13ac00ee3e6bd7945459d81d5cc769f00506dcc50c701a32bc1a4`
- `r2\scripts\integrite_r2.ps1` : `faedb591de30b9bf61ef198a06db8123a1864e0349308c938f69551976505cf0`
- `r2\rejeu_tests_livres.txt` : `36fc327b6d0b5fd1af2426737a3f44681fac36ab524f54e91582d0f24c15ddf2`
- `r2\resultat_qual_pg_r1_sur_6399e0e.txt` : `f2b3ed82d94b637bf861ff67cbbb6bd47aae1945eaf990bb46a5ba7f1395e5b1`
- `r2\resultat_qual_main_r1_sur_6399e0e.txt` : `700b16a56a3327864e86ef26365e39379e7ec43d45c4ef00780c9c30a778eb04`
- `r2\resultat_qual_pg_r2.txt` : `ea7052e5e806086622ab2f54d6775f410e28e208c85cec664fc5e6012fe57eb2`
- `r2\resultat_discrimination.txt` : `f392a910e5ff4edc6ec18690e3a8c6a9a32fbf8e5aa0dca94cad45cc8d0bb784`
- `r2\integrite_avant.txt` = `r2\integrite_apres.txt` : `fe0ab52983e3434466c6b699f8c33f64248f8fc41557d1a2bfd54edf3c069e20`

Toutes les valeurs de test sont synthétiques : hôtes en `.invalid`, références et mots de passe fictifs.

## Prochaine action proposée

1. ZEUS consigne dans `DECISIONS.md` :
   - `executer` est qualifié sur `6399e0e` (D-R1-1 levé) ;
   - les empreintes de l'étape V de SEC-NE-27d sont confirmées par QUALYS (10 inchangées, `pg_acces_commun.ps1` = `62f76d9d…`) ;
   - D-R2-1 (= N18) est ouvert, non bloquant.
2. DEVOS corrige la notice (D-R2-1, avec O-R2-2), sans toucher au code. QUALYS contrôle le diff à la lecture et vérifie que les 11 empreintes sont inchangées.
3. Première inscription dans `autorises.json` : seulement après la revue du fichier par SECURITY, l'application de la grille de qualification et une fusion (P20).
4. ZEUS et ATHÉNA décident s'il faut renforcer les tests livrés de R-C5a : vérifier le libellé et ajouter un cas non ASCII sur une seule ligne (O-R2-3).
