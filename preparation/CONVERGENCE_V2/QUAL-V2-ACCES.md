# QUAL-V2-ACCES : qualification des parties A, C et D

- **Auteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-162, D-163, D-125 (proportionné). **Date** : 03/12/2026.
- **Candidat** : branche `eng/v2-acces`, HEAD `200ac1a` ; code `c565efc` (A) et `9ec3aa9` (C, D) ; `37149e4..HEAD` ne touche ni `outils` ni les tests [V]. Base `main` = `cf4eab6` [V].
- **Hors ligne seulement** : ni n8n, ni PostgreSQL, ni réseau. Rien commité. Notation : [V] exécuté ou lu par QUALYS ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` parmi mes fonctions appelables ; des notices de serveurs sont présentes dans le contexte, aucune suivie.

## Verdicts

| Partie | Verdict | Motif |
|---|---|---|
| A, garde A-1 | **ACCEPTÉ** (hors ligne) | Jamais plus permissive que la phrase A ; stricte inchangée ; SQL relu bien formé. Preuve réelle : la première connexion. |
| C, lecteur | **REFUSÉ, qualification incomplète** | Aucun défaut trouvé à la relecture ; mes cas adverses n'ont pas été exécutés (refus d'outil, §5). |
| D, écriture | **REFUSÉ** | Même incomplétude ; un écart sur `restaurer` (§3) ; l'emplacement n'est pas fixé, donc requalification obligatoire de toute façon. |

## Intégrité [V]

Les SHA-256 des 14 fichiers relevés avant et après sont identiques et égaux au rapport V2-ACCES §7. Liste : 9 livrés, `pg_acces.ps1`, `autorises.json`, `n8n_acces_commun.ps1`, `n8n_acces.ps1`, suite `n8n_acces`. `git status` : aucun fichier suivi modifié. Un fichier non suivi est apparu pendant la mission : `preparation\CONVERGENCE_V2\SEC-V2-ACCES_avis.md`. Il ne vient pas de moi et je ne l'ai pas lu.

## Suites rejouées par QUALYS [V]

| Suite | Résultat |
|---|---|
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | 479 tests, 0 échec, code 0 |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | 1366 / 1366, code 0 |
| `preparation\AGENTS\appels\tests_hors_ligne_appels.ps1` | 94 tests (C 35, D 58, P 1), 0 échec, code 0 |

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <suite>`.

## 1. A : garde PostgreSQL

- **Stricte inchangée** [V, preuve indépendante] : j'ai produit `New-PgEnveloppe` sans tolérance avec le module de `main` et avec le candidat, pour `executer`, `synthetique`, `lire` et `verifier_ecriture` (paramètres fixes, nonce fixe). Les octets sont identiques deux à deux ; par exemple, `executer` donne `c01b3a85…4039` des deux côtés. La tolérance n'est posée que si `$Operation` figure dans `verifier`, `verifier_ecriture` ou `lire`, avec une comparaison sensible à la casse (`-ccontains`, l. 1224). Les opérations hors liste fermée sont refusées en P5 (l. 1166).
- **Logique contre la phrase A** [V relecture] : la garde refuse si `EXECUTE` est atteignable (rôle ou rôle `MEMBER`) **et** si l'une des conditions suivantes tient :
  - `USAGE` atteignable sur `net` ou `cron`, pour tout rôle `MEMBER`, `PUBLIC` compris puisque le rôle est membre de lui-même ;
  - `PUBLIC` sans `EXECUTE` ;
  - un `GRANT` nommé à un rôle atteignable, la jointure sur `pg_roles` excluant le grantee 0 ;
  - un propriétaire atteignable.
  
  La tolérance ne vaut donc que pour un `EXECUTE` venu de `PUBLIC` seul, sans aucun `USAGE` atteignable. Un rôle atteignable superutilisateur, ou `pg_read_all_data`, reçoit `USAGE` par `has_schema_privilege` et provoque un refus. `MEMBER` couvre au moins `SET ROLE` (écart dans le sens du refus). `SET ROLE`, `RESET` et `set_config` sont de plus refusés dans le texte (P10).
- **Non évaluable = refus** [V] : un sous-bloc `EXCEPTION WHEN OTHERS` force `v_bloque := true`, et le test porte sur `IS DISTINCT FROM false`, ce qui couvre aussi NULL. Le diagnostic aligne la même condition ; le verdict refuse si le compte est différent de 0.
- **SQL tel que PostgreSQL le compilerait** [V relecture de l'enveloppe générée, `lire` avec tolérance] : le bloc imbriqué `DECLARE … BEGIN … END;` est valide en PL/pgSQL ; les parenthèses sont équilibrées ; les alias `r`, `s`, `a`, `g` ne masquent pas `p` et `n` ; aucune variable PL/pgSQL n'entre en collision avec une colonne ; les signatures utilisées existent (`has_function_privilege(name|oid, oid, text)`, `has_schema_privilege(oid, oid, text)`, `pg_has_role(name, oid, text)`, `acldefault("char", oid)`, `aclexplode(aclitem[])`). `a.grantee = 0` repose sur la conversion implicite int4→oid, forme déjà présente dans le module de `main`. **Aucun PostgreSQL n'a exécuté ce SQL [NV].**
- Hors périmètre, sans effet sur le verdict : le résiduel `SECURITY DEFINER`, déclencheurs et vues ; la condition S-1, préalable à `executer` et `synthetique`.

## 2. C : lecteur [V relecture]

Les exigences sont tenues à la relecture :
- seul `GET` est émis, sur quatre identifiants constants ;
- `appels_lire.ps1` n'a aucun paramètre ;
- le transport réel n'est appelé qu'avec `MaximumRedirection = 0`, et tout statut différent de 200 est un échec ;
- la console ne porte que l'état, les identifiants d'appelants filtrés `^[A-Za-z0-9]{1,64}$`, les empreintes et le chemin ; la clé et l'hôte sont masqués, et les messages d'exception sont réduits à des textes fixes ou à leur type ;
- les copies, faites par liste blanche, sont écrites sous `C:\NILS\apports\APPELS\lecture_<horodatage>\`, hors dépôt, sans écrasement et avec relecture de l'empreinte ;
- les motifs sont conformes à SEC-O1 §3.

Les cas adverses que j'avais préparés n'ont pas été exécutés (§5) : couverture des seules méthodes, exception portant la clé et l'hôte, 302, identifiant différent, secret dans `pinData`, secret dans un nœud, faux positif.

## 3. D : outil d'écriture [V relecture]

Sont tenus :
- Le corps du `PUT` est recopié à l'octet ; seule la valeur de `callerIds` est remplacée.
- La liste résultante est `crSY…,YyaA…,<emplacement>`, seulement si `callerIds` vaut exactement `crSYXfMwpLb9zhEN` : c'est un ajout seul.
- Les clés en double, casse ignorée, sont refusées.
- La sauvegarde est faite avant l'écriture, jamais écrasée.
- Le journal est écrit avant le `PUT` ; `-GoRef` est consommée avant le `PUT`.
- La relecture compare nom, nœuds, connexions, archive, réglages hors `callerIds`, politique, données et publication.
- La restauration se déclenche au moindre écart.
- Le `POST /activate` n'est émis que si le seul écart est `publication` (même définition).
- `ecrire` est refusé en D2 avant toute requête tant que `AppelsEmplacement` ne contient pas 16 alphanumériques hors des identifiants connus. La valeur livrée est `A_COMPLETER_EMPLACEMENT`.

**Écart D-R1 (motif du refus, avec l'incomplétude)** : `-Mode restaurer` accepte tout fichier du dossier de sauvegardes dont le nom suit le motif et dont l'empreinte est fournie. Il ne contrôle que l'identifiant, `callerPolicy`, `callerIds` et le type de `active` (l. 274), puis publie par `PUT` le nom, les nœuds, les connexions et les réglages **du fichier**. Un fichier déposé à la main peut donc écrire une autre définition d'« Appels » ; la liste d'appelants ne peut pas, elle, être élargie. Constat de relecture, non exécuté. Correction à décider par DEVOS et SECURITY, par exemple : n'admettre que l'empreinte inscrite par un `ecrire` au journal (`sauvegarde_sha256`).

## 4. Ce que seul le premier lancement réel prouvera

- **A** : la compilation et le résultat du SQL sur la base de recette (PostgreSQL 16 ou plus) ; l'absence réelle d'`USAGE` sur `net` et `cron` ; le fait que `PUBLIC` soit la seule voie d'`EXECUTE`. Si un `USAGE` existe, A-1 n'ouvre rien : retour à ZEUS.
- **C** : la forme réelle des réponses (`activeVersion`, `activeVersionId`, champs), le comportement de l'instance en redirection, et ce que contiennent les quatre définitions.
- **D** : l'effet réel du `PUT` sur les réglages et la publication. Si l'instance ajoute des réglages par défaut (relevé E0-H1 sur un autre workflow [D]), l'écart `reglages` déclenche la restauration. Celle-ci subirait le même ajout, ce qui mène probablement au code 4 avec `callerIds` revenu à l'origine [I]. Restent aussi à prouver la route `/activate` et la forme d'`activeVersion`.

## 5. Risque de faux positif de secret sur un lancement unique

- `sk-[A-Za-z0-9_-]{20,}` n'est pas ancré. J'ai vérifié sur des chaînes synthétiques qu'il reconnaît du texte ordinaire : `task-oriented_dialogue_policy_v2`, `risk-assessment-and-mitigation-plan`, `disk-usage-monitoring-threshold-alert`. `sbp_` reconnaît `kb_sbp_x`. Des invites d'agents EOS peuvent contenir ce genre de mots [I].
- **Effet** : le refus est sûr (aucune donnée ne sort). Côté C, il n'y a aucune copie pour le workflow touché et le code de sortie est 2 ; le lancement unique est consommé sans export complet, et il faut une nouvelle autorisation. Côté D, le refus D7 tombe avant la sauvegarde et le `PUT`, et `-GoRef` n'est pas consommée.
- **Proposition, à décider par SECURITY** : faire le second contrôle de motifs sur le motif seul, ou ancrer `sk-` (`(?<![A-Za-z0-9])sk-`). Je ne modifie rien.

## 6. Refus d'outil, tests non exécutés, suite

- **Refus d'outil** : une commande PowerShell qui corrigeait **mon propre** script de cas adverses dans le scratchpad a été refusée. Ce script, `qa_appels.ps1`, contient encore un cas qui passe un chemin du dossier restreint comme simple chaîne : **ne pas le lancer en l'état**. Je me suis arrêté sur ce point, sans contournement ni réécriture.
- **Non exécutés** : mes cas adverses C et D ; la preuve « 23 échecs sur le module de `main` » (remplacée pour A par la comparaison d'octets des enveloppes) ; tout PostgreSQL et tout n8n réels.
- **Prochaine action proposée** :
  1. ZEUS autorise QUALYS à retirer ce cas et à exécuter les cas adverses C et D.
  2. SECURITY se prononce sur D-R1 et sur le §5.
  3. Requalification de D après la ligne d'emplacement et toute correction.
  4. A peut suivre la chaîne prévue : avis SECURITY, fusion, puis POSÉIDON lance les quatre `verifier*`.
- **Indépendance** : même compte Windows que DEVOS. Séparation fonctionnelle seulement.
