# PG-REPRISE : reprise des vérifications PostgreSQL de recette après correction de la garde G4

- **Date** : 02/12/2026. **Auteur** : POSÉIDON. **Mandant** : ZEUS (GO 3, D-116 ; avis OPS-02 §B.6).
- **Résultat** : **première vérification refusée** (`verifier` EOS, code de sortie **2**, garde **G4**). Arrêt, aucune relance. PostgreSQL n'est pas activable.
- **Notation** : [V] vérifié ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs sont présentes, sans outil ; non suivies).

## 1. Préalables [V]

Branche `main`, HEAD = `refs/heads/main` = `b45998a`. Aucun fichier suivi modifié au contrôle ; non suivis déjà présents (`.claude/...`, `etudes/ATLAS-E02/`).

| Fichier | SHA-256 | Conforme |
|---|---|---|
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | oui |
| `outils\pg_acces_commun.ps1` | `e4ee32544d461313a6426f199af13a724628b4adc0ee846b9977f0d8725d180e` | oui (blob `6a91c80c…` identique à celui de `main`) |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` | oui |

## 2. Vérifications

| # | Opération (`-Agent POSEIDON`) | Cible | Résultat |
|---|---|---|---|
| 1 | `verifier` | EOS | **refus**, sortie 2, code `G4` |
| 2 | `verifier` | FANZONE | **non lancée** |
| 3 | `verifier_ecriture` | EOS | **non lancée** |
| 4 | `verifier_ecriture` | FANZONE | **non lancée** |

Sortie du script [V] : `REFUS G4 : le role a des attributs, des appartenances ou des privileges interdits.`

Journal `C:\NILS\journaux\pg_acces\pg_acces_journal.jsonl`, 5e ligne [V] : `2026-12-02T18:46:45Z`, rôle `nils_poseidon_lecture`, `resultat` = `refus`, `code` = `G4`, `essai` faux, `reserve` nulle, 737 ms, `sha256_sql` `3533b3a7…`.

Arrêt au premier échec (§B.6 : « échec : arrêt, pas de relance »). Les trois autres opérations n'ont jamais été lancées depuis la correction ; elles demandent une instruction de ZEUS.

## 3. Sous-contrôle : **non restitué par le script**

- [V, lecture du code] Le bloc de garde lève une exception qui nomme le sous-contrôle, mais `pg_acces_commun.ps1` (lignes 859-860) n'en garde que `G1` à `G4` et affiche un message générique. Ni la sortie ni le journal ne portent le texte. Je ne peux donc pas rapporter le sous-contrôle.
- [I] La garde corrigée s'est exécutée sur un serveur jusqu'à un `RAISE` G4, sans l'erreur `permission denied for schema` d'OPS-01P. G1, G2 et G3, placés avant dans le même bloc, sont passés pour ce rôle sur EOS. Les contrôles G4 placés après celui qui a levé n'ont pas été évalués.

| Ligne | Sous-contrôle G4 possible | Appréciation [I], non prouvée |
|---|---|---|
| 457 | attributs du rôle | peu probable (SQL des rôles sans attribut interdit) |
| 461 | appartenance interdite | peu probable (aucune accordée par le SQL des rôles) |
| 469 | privilège sur une relation sensible | possible, via `PUBLIC` ou un droit hérité |
| 477 | `EXECUTE` sur `net.http_post` ou `cron.schedule` | **hypothèse la plus plausible** : PostgreSQL donne par défaut `EXECUTE` à `PUBLIC` sur une fonction ; le test par OID ne dépend pas de `USAGE` ; le SQL des rôles retire des droits sur les schémas, pas ce droit de fonction |
| 484 | écriture sur un objet de configuration | possible, moins probable |
| 490 | `CREATE` hors des schémas prévus (aucun pour le rôle de lecture) | possible |

**Point à instruire (non constaté)** : un éventuel privilège détenu par `PUBLIC`. S'il faut changer un droit, la décision revient à Kris. Aucun droit accordé ni retiré, garde inchangée.

## 4. Non fait

- N14 (propriétaire de `nils_m` et du schéma de création FanZone, `search_path` de S1) : **non fait**.
- Relevé de structure FanZone Recette (liste B-1/B-2, voie A) : **non fait**.
- Aucune opération `lire`, `executer` ni `synthetique`. Aucune écriture en base, aucune donnée lue.
- Le `verifier` de QUALYS (§B.6, point 3) reste conditionné au succès des quatre : ne pas le lancer.

## 5. Suite proposée

**Identifier le sous-contrôle**, par l'une de ces voies :

1. **DEVOS** (cycle court, QUALYS puis SECURITY, fusion) : faire restituer par le script le libellé littéral du sous-contrôle (texte fixe, sans hôte ni référence) et, de préférence, tous les sous-contrôles G4 en échec avec le nom des objets, pour éviter un cycle par cause.
2. **Kris** (plus direct, si ZEUS le retient) : exécuter dans l'éditeur SQL d'**EOS Recette** la requête de catalogue ci-dessous. Elle reprend les tests de la garde et n'écrit rien. **Proposition non exécutée et non qualifiée** [NV]. Les lignes `create` de `nils_m` pour le rôle d'écriture sont attendues.

```sql
WITH r(role) AS (VALUES ('nils_poseidon_lecture'), ('nils_poseidon_ecriture'))
SELECT r.role, 'attributs' AS controle, r.role AS objet, NULL::boolean AS via_public
FROM r JOIN pg_catalog.pg_roles p ON p.rolname = r.role
WHERE p.rolsuper OR p.rolbypassrls OR p.rolcreaterole OR p.rolcreatedb OR p.rolreplication
UNION ALL
SELECT r.role, 'appartenance', m.rolname::text, NULL
FROM r JOIN pg_catalog.pg_roles m ON m.rolname IN ('postgres','service_role','supabase_admin','authenticator','anon','authenticated','pg_read_all_data','pg_write_all_data','pg_read_server_files','pg_write_server_files','pg_execute_server_program')
WHERE pg_catalog.pg_has_role(r.role, m.oid, 'MEMBER')
UNION ALL
SELECT r.role, 'relation sensible', n.nspname || '.' || c.relname,
  EXISTS (SELECT 1 FROM pg_catalog.aclexplode(c.relacl) a WHERE a.grantee = 0)
FROM r CROSS JOIN pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname || '.' || c.relname IN ('auth.users','auth.identities','auth.sessions','storage.objects','vault.decrypted_secrets')
  AND (pg_catalog.has_table_privilege(r.role, c.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    OR pg_catalog.has_any_column_privilege(r.role, c.oid, 'SELECT,INSERT,UPDATE,REFERENCES'))
UNION ALL
SELECT r.role, 'execute', p.oid::pg_catalog.regprocedure::text,
  EXISTS (SELECT 1 FROM pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE')
FROM r CROSS JOIN pg_catalog.pg_proc p JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE ((n.nspname = 'net' AND p.proname = 'http_post') OR (n.nspname = 'cron' AND p.proname = 'schedule'))
  AND pg_catalog.has_function_privilege(r.role, p.oid, 'EXECUTE')
UNION ALL
SELECT r.role, 'ecriture configuration', n.nspname || '.' || c.relname,
  EXISTS (SELECT 1 FROM pg_catalog.aclexplode(c.relacl) a WHERE a.grantee = 0 AND a.privilege_type <> 'SELECT')
FROM r CROSS JOIN pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname || '.' || c.relname IN ('public.nils_environnement_recette','supervision.comptes_test','public.kg_reglage','supervision.ia_tarifs')
  AND (pg_catalog.has_table_privilege(r.role, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    OR pg_catalog.has_any_column_privilege(r.role, c.oid, 'INSERT,UPDATE,REFERENCES'))
UNION ALL
SELECT r.role, 'create', n.nspname::text,
  EXISTS (SELECT 1 FROM pg_catalog.aclexplode(n.nspacl) a WHERE a.grantee = 0 AND a.privilege_type = 'CREATE')
FROM r CROSS JOIN pg_catalog.pg_namespace n
WHERE pg_catalog.has_schema_privilege(r.role, n.oid, 'CREATE')
ORDER BY 1, 2, 3;
```

La colonne `via_public` ne voit pas les droits de colonne accordés à `PUBLIC`.

Ensuite : instruction de la cause (SECURITY ; Kris si un droit doit changer), puis nouveau GO de ZEUS pour les quatre vérifications, N14 et le relevé FanZone.
