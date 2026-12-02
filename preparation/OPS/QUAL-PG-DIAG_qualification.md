# QUAL-PG-DIAG : qualification hors ligne de PG-DIAG

- **Date** : 02/12/2026. **Auteur** : QUALYS. **Mandant** : ZEUS (GO 3, D-117).
- **Candidat** : branche `eng/pg-diag`, HEAD `51bbf61` (code `ce12279`, base `a9b6a8a`). Rien n'est commité, aucune branche changée.
- **Périmètre** : hors ligne seulement. `pg_acces.ps1` n'a été lancé contre aucune base ; psql est simulé. **Aucun SQL n'a été exécuté par PostgreSQL** : la relecture SQL est une analyse, pas une preuve.
- **Notation** : [V] vérifié par moi ; [I] inféré (connaissance de PostgreSQL, lecture) ; [D] déclaré par DEVOS, non repris comme preuve.
- **MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs MCP sont présentes dans le contexte, sans outil ; non suivies).
- **Indépendance** : fonctionnelle seulement (même compte Windows que DEVOS, même machine).

## Verdict : **ACCEPTÉ hors ligne**

Le livrable respecte les quatre critères du mandat sur tout ce qui est vérifiable hors ligne. Aucun défaut bloquant. Deux remarques non bloquantes pour SECURITY (§5). **La qualification en exploitation reste à faire** : seul un `verifier` réel prouvera que PL/pgSQL compile et exécute le bloc de diagnostic.

## 1. Intégrité [V]

| Fichier | SHA-256 avant = après qualification | Rapport DEVOS |
|---|---|---|
| `outils\pg_acces_commun.ps1` | `a15a2e125fd40b5c00ae2b17901cba2d70ec40e013fb5699dd9897cc293fe177` | identique |
| `outils\PG_ACCES_LISEZMOI.md` | `81181827fe5d6af687ffb65db23b88701b5291f6f679347bd4d62aa8eccc2469` | identique |
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | `b1a784a17f0711dc6e6fb35dafa1b87c2bb2a8524037f520f5f8a650987e5310` | identique |
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | inchangé |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` | inchangé |
| `ROLES_EOS_RECETTE.sql`, `ROLES_FANZONE_RECETTE.sql` et les deux `_RETOUR` | `12e01883…`, `fd041e0d…`, `c70b10ab…`, `bf11d82a…` | inchangés |
| `preparation\OPS\PG-DIAG_rapport.md` | `3a0a20834aad87eb0af94173061b410f37bb1bc38847f566c55d4c3f78c5f075` | sans objet |

**Empreinte de `pg_acces_commun.ps1`** : la valeur complète compte bien **64** caractères ; celle du rapport (§4, ligne 92) en compte aussi **64** et lui est identique. Le soupçon d'une valeur à 63 caractères n'est pas confirmé. Blob Git : `36bcb09c…`.

`git diff --name-only a9b6a8a..51bbf61` : 4 fichiers seulement (code, notice, tests, rapport). Le dépôt n'a pas changé pendant la qualification (`git status` identique au début, rien sous `outils\` ni `preparation\AGENTS\pg_acces\` par rapport à HEAD).

## 2. Suites rejouées [V]

| Commande | Résultat |
|---|---|
| `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | **428/428**, 0 échec, code 0 (le chiffre déclaré est confirmé) |
| Mes cas : `powershell -NoProfile -ExecutionPolicy Bypass -File <scratchpad>\qual_pg_diag.ps1` | **14/14**, code 0 (deux cas sont des constats, §5) |

Mon script est indépendant de la suite livrée. Il ne charge que `pg_acces_commun.ps1` et `politique_pg_modele.json`, en lecture. Il utilise son propre simulateur, ses propres valeurs fictives (hôte, référence, mot de passe) et un dossier temporaire, supprimé à la fin. Les deux premières exécutions ont donné 1 et 2 écarts, tous dus à mon script : une collision de nom de variable, un test trop large sur `G4` qui attrapait `G1 a G4` dans le message de succès, et un jeton imbriqué à tort classé comme fuite. Je les ai corrigés dans mon script ; le candidat n'a pas été touché.

Non exécutés : toute connexion PostgreSQL ; les suites n8n, appelant et banc QR (fichiers non touchés par le diff).

## 3. Critères

### 3.1 Rien n'est assoupli [V]

- Garde : le diff ne change que la boucle des appartenances (R-5). L'ancien `to_regrole(x) IS NOT NULL AND pg_has_role(...)` devient deux `IF` imbriqués. Le seul cas où le résultat change est celui d'un rôle interdit inexistant, qui pouvait donner une erreur technique et qui passe maintenant ce sous-contrôle. Un rôle qui n'existe pas ne peut pas être une appartenance : ce n'est pas un assouplissement.
- Listes (11 rôles, 5 relations, 2 fonctions, 4 objets de configuration, 5 attributs), privilèges testés et conditions : les mêmes dans le diagnostic et dans la garde. Je l'ai vérifié sur le SQL généré pour `verifier` (`ARRAY[]::text[]`) et pour `verifier_ecriture` (`ARRAY['nils_m']::text[]`).
- Code 2 : `Stop-PgRefus` est inchangé, ainsi que `pg_acces.ps1`. G1, G2 et G3 restent prioritaires. Le diagnostic ne contient ni `RAISE EXCEPTION` ni sortie anticipée, et un refus G1, G2 ou G3 ne restitue rien de G4 (cas QUALYS 5 à 7).
- Deux refus **s'ajoutent** : le verdict, et un sous-contrôle non évaluable.

### 3.2 Le contenu ne s'exécute jamais si un sous-contrôle échoue ou n'est pas évaluable [V sur le texte, I sur l'exécution]

Ordre dans l'enveloppe, vérifié : diagnostic, garde, verdict, sentinelle, contenu.

| Situation | Effet |
|---|---|
| La garde lève | `ON_ERROR_STOP` : arrêt, refus |
| Le diagnostic voit un échec que la garde ne voit pas (divergence) | compte > 0, le verdict lève `NILS_GARDE_G4` : code 2 (cas QUALYS 1) |
| La garde voit un échec que le diagnostic ne voit pas | la garde lève, avec la mention `aucun diagnostic recu` |
| Sous-contrôle en erreur | `WHEN OTHERS` compte un échec (`NONEVALUABLE`) ; le compte est poussé même si l'erreur survient au milieu d'une boucle, car les variables PL/pgSQL ne sont pas annulées avec la sous-transaction |
| Origine non calculable | `indetermine`, l'échec reste compté |
| Erreur hors sous-bloc, annulation ou délai dépassé (`QUERY_CANCELED`, non capté par `OTHERS`) | erreur technique, code 1, aucun contenu |
| `WARNING` non transmis | `set_config` est indépendant du message : le verdict refuse quand même |
| Compte absent | `IS DISTINCT FROM '0'` : refus |

### 3.3 Aucune fuite [V, hors ligne]

Cas adverses, avec mes propres valeurs fictives : hôte dans l'origine ; référence dans le `SQLSTATE` et dans le compte `TRONQUE` ; référence nue, en majuscules, préfixée ou suffixée en nom de schéma ; rôle suffixé (`role.ref`) en `APPARTENANCE` et en `CREATE` ; mot de passe en origine et en schéma ; origine mixte (`public,<hôte>`) ; contrôle en minuscules ; caractère accentué ; tabulation ; jeton imbriqué ; nom de plus de 63 caractères ; texte libre hors jeton ; jeton coupé par un retour à la ligne ; 200 entrées.

Résultat : rien n'apparaît ni dans la sortie ni dans le journal. Les origines hors vocabulaire deviennent `indetermine`, les noms non conformes `(nom non restitue)`, les jetons non reconnus `ILLISIBLE`. Au plus 80 entrées sont gardées. La ligne brute `NILS_G4_DIAG` n'est jamais recopiée, y compris en erreur technique, où le reste est expurgé puis tronqué. En `lire`, les jetons ne sont pas interprétés lors d'une erreur technique. Côté serveur, un nom de schéma hors motif est déjà remplacé par `?`.

### 3.4 Relecture SQL, comme PostgreSQL le compilerait et l'exécuterait sans `USAGE` sur auth, storage, vault, net et cron [I]

Le texte relu est le SQL généré, en entier : `sql_verifier.txt` et `sql_verifier_ecriture.txt` dans le scratchpad.

- **Compilation PL/pgSQL** : `DECLARE` valide (`pg_catalog.pg_roles%ROWTYPE`, `record`, `oid`, `text`, `integer`). `BEGIN`, `EXCEPTION`, `END`, `IF`, `FOREACH` et `FOR ... LOOP` sont équilibrés. `RAISE WARNING 'NILS_G4_DIAG%', v_d` a 1 `%` pour 1 paramètre (contrôle fait à la compilation). Le `$` de la regex `'...{0,62}$'` est dans un littéral et ne ferme pas `$nils_diag$`. psql n'interpole pas les `:` dans un corps entre dollars.
- **Variables** : `v_d`, `v_k`, `v_nc`, `v_obj`, `v_org`, `v_moi`, `v_r`, `v_s`. Aucune collision avec une colonne ni avec un alias (`a`, `c`, `n`, `p`, `m`, `r`, `s`, `t`). `v_s.ident` et `v_s.nom` sont lus dans un `FOR` sur requête.
- **Types et signatures** : `oid = 0` (conversion implicite d'`int4` vers `oid`). `pg_has_role(name, text, text)` et `pg_has_role(name, oid, text)`. `has_table_privilege`, `has_any_column_privilege`, `has_function_privilege` et `has_schema_privilege` sont appelées en `(name, oid, text)`. `acldefault("char", oid)` avec `'r'`, `'f'` et `'n'`. `aclexplode(aclitem[])`, qui ne rend aucune ligne sur `attacl` NULL. `string_agg(DISTINCT s.o, ',' ORDER BY s.o)` est valide, puisque l'expression triée figure dans les arguments. `CASE` à littéraux résolu en `text` dans les deux branches de `UNION ALL`. `name = text` et `name <> ALL (text[])` (déjà franchis en réel par la garde). `set_config(text, text, boolean)` et `current_setting(text, boolean)`. `(v_nc - 30)::text`.
- **Sans `USAGE`** : aucun nom qualifié n'est résolu. Il n'y a ni `to_regclass` ni conversion `::reg*` dans le diagnostic, et tous les tests de privilège passent par OID. Les fonctions `has_*_privilege` par OID ne contrôlent pas l'`USAGE` du schéma. `to_regrole` et `pg_has_role` ne portent que sur des rôles. Les catalogues lus (`pg_class`, `pg_namespace`, `pg_attribute`, `pg_proc`, `pg_auth_members`, `pg_roles`) sont lisibles par `PUBLIC`.
- **Transaction en lecture seule** : les sous-transactions des blocs `EXCEPTION` et `set_config` sont admises. Le paramètre `nils.g4_diag` ne porte pas un préfixe réservé.
- **`SQLSTATE`** est utilisé dans les seuls gestionnaires `EXCEPTION` : correct.
- **Risque résiduel** : je ne trouve aucune erreur de compilation. Une erreur sémantique non prévue, détectée seulement à l'exécution dans un sous-bloc, donnerait `NONEVALUABLE` et un refus systématique, donc un cycle de plus mais sans danger. Une erreur hors sous-bloc donnerait le code 1. Seul le `verifier` réel l'exclura.

## 4. Notice [V]

`PG_ACCES_LISEZMOI.md` est conforme au code : format des lignes, champ `g4`, vocabulaire des contrôles et des origines, motif des schémas, limite de 30, `aucun diagnostic recu`, interprétation en erreur technique limitée à `verifier*`.

## 5. Remarques non bloquantes (pour SECURITY)

1. **Jetons imités par le contenu** [V, cas QUALYS 6b]. En `lire`, `executer` ou `synthetique`, un contenu qui émet un faux `WARNING NILS_G4_DIAG` puis une erreur contenant `NILS_GARDE_G4` fait restituer ses jetons, en sortie et dans le champ `g4` du journal. Le contenu peut toujours imiter un code de refus : ce n'est pas nouveau. Ce qui est nouveau, c'est que le journal peut porter jusqu'à 80 identifiants choisis par le contenu, bornés aux listes fermées et au motif des schémas. Aucun secret connu ne passe, et la sortie du contenu est déjà visible par l'agent. Piste possible : n'interpréter les jetons que pour `verifier*`, comme en erreur technique.
2. **Référence fragmentée** [V, cas QUALYS 14]. Un schéma qui porterait une référence coupée par `_` (par exemple `xxxxxxxxxx_yyyyyyyyyy`) passerait `Format-PgNomSchema`. Il faudrait qu'un tel schéma existe sur le serveur. Risque faible.
3. **Observation** [I]. Le diagnostic s'exécute avant G1 à G3, donc aussi sur un projet non reconnu. Il ne fait que des lectures de catalogue et un `set_config` local, et rien n'en est restitué : sans effet sur la sûreté.

## 6. Écarts au rapport de DEVOS

Aucun écart de fond. Les empreintes, le 428/428, l'absence de changement des listes et de `pg_acces.ps1`, et la forme de R-5 sont confirmés.

## 7. Suite proposée

1. SECURITY : revue du diff, avec les remarques 1 et 2 du §5.
2. ZEUS : fusion ; reporter `a15a2e125fd40b5c00ae2b17901cba2d70ec40e013fb5699dd9897cc293fe177` (64 caractères) dans la fiche 06.
3. POSÉIDON, sur nouveau GO : `verifier` EOS depuis `main`. C'est la seule preuve de compilation et d'exécution. Un `NONEVALUABLE` systématique ou un code 1 renverrait à DEVOS.
