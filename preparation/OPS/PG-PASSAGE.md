# PG-PASSAGE : passage réel de diagnostic G4 sur les deux recettes

- **Date** : 02/12/2026 (horodatages du journal en UTC). **Auteur** : POSÉIDON. **Mandant** : ZEUS (GO 3, D-118 ; conditions de `SEC-PG-DIAG_avis.md` §2).
- **Résultat** : **quatre refus G4 diagnostiqués** (code de sortie **2**), même cause partout : `EXECUTE` sur `net.http_post` et `cron.schedule`, hérité de `PUBLIC`. PostgreSQL par `pg_acces` reste fermé.
- **Notation** : [V] vérifié ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs sont présentes, sans outil ; non suivies).

## 1. Préalables [V]

Branche `main`, HEAD = `refs/heads/main` = `b61706a`. Aucun fichier suivi modifié au contrôle (`git diff --name-only HEAD` vide) ; non suivis déjà présents (`.claude\...`, `etudes\ATLAS-E02\`).

| Fichier | SHA-256 | Conforme |
|---|---|---|
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` | oui |
| `outils\pg_acces_commun.ps1` | `a15a2e125fd40b5c00ae2b17901cba2d70ec40e013fb5699dd9897cc293fe177` | oui (blob `36bcb09cc3c5eecdea83ebc4d57f8df00884367b` identique à celui de `main`) |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` | oui |

## 2. Les quatre appels [V]

Tous avec `-Agent POSEIDON`, l'un après l'autre, une fois chacun, sans relance.

| # | Opération | Cible | Heure UTC | Sortie | Durée |
|---|---|---|---|---|---|
| 1 | `verifier` | EOS | 19:24:40 | 2, `G4` | 867 ms |
| 2 | `verifier` | FANZONE | 19:24:46 | 2, `G4` | 830 ms |
| 3 | `verifier_ecriture` | EOS | 19:24:52 | 2, `G4` | 800 ms |
| 4 | `verifier_ecriture` | FANZONE | 19:24:57 | 2, `G4` | 853 ms |

Sortie de chacun des quatre appels, recopiée telle quelle (identique les quatre fois) :

```
REFUS G4 : le role a des attributs, des appartenances ou des privileges interdits.
  G4 sous-controle EXECUTE - EXECUTE sur une fonction interdite - objet net.http_post - origine public
  G4 sous-controle EXECUTE - EXECUTE sur une fonction interdite - objet cron.schedule - origine public
```

Journal `C:\NILS\journaux\pg_acces\pg_acces_journal.jsonl` : lignes 6 à 9 ajoutées (5 avant, 9 après). Chacune : `resultat` = `refus`, `code` = `G4`, `g4` = `["EXECUTE|net.http_post|public","EXECUTE|cron.schedule|public"]`, `essai` faux, `reserve` nulle, `sha256_sql` `3533b3a7...` (identique : aucun contenu). Rôle de lecture aux lignes 6 et 7, rôle d'écriture aux lignes 8 et 9.

Aucun motif d'arrêt de série : pas de G1, G2, G3, autre code, code 1, `aucun diagnostic recu`, `ILLISIBLE` ; journal écrit ; aucun hôte, référence ni mot de passe affiché.

## 3. La cause, par cible et par rôle

| Cible | Rôle | `net.http_post` | `cron.schedule` | Origine | Autres sous-contrôles G4 signalés |
|---|---|---|---|---|---|
| EOS Recette | lecture | exécutable | exécutable | `public` seul | aucun |
| EOS Recette | écriture | exécutable | exécutable | `public` seul | aucun |
| FanZone Recette | lecture | exécutable | exécutable | `public` seul | aucun |
| FanZone Recette | écriture | exécutable | exécutable | `public` seul | aucun |

En clair : sur les deux recettes, ces deux fonctions (l'une lance un appel réseau, l'autre planifie une tâche) sont ouvertes à `PUBLIC`, c'est-à-dire à tout rôle de la base. Les rôles NILS ne les ont pas reçues en propre : ils les tiennent de ce droit commun. La garde interdit ce droit, elle refuse donc avant tout contenu.

Ce que cela établit :

- [V] La cause du refus G4 est nommée sur les quatre couples. Le bloc de diagnostic s'est compilé et exécuté sur un serveur réel (première fois).
- [V sur la sortie] Aucun échec signalé pour `ATTRIBUT`, `APPARTENANCE`, `RELATION`, `CONFIG`, `CREATE`, et aucune entrée `NONEVALUABLE`.
- [I] G1, G2 et G3 passent pour les quatre couples (ils ont priorité sur G4).

Ce que cela n'établit pas :

- [NV] L'`USAGE` des rôles NILS sur les schémas `net` et `cron`, donc le fait que les fonctions soient réellement appelables. La garde ne le mesure pas.
- [NV] Le nombre de surcharges (réunies sous un seul nom), leur propriétaire, leur ACL, `prosecdef`, les usages, la possibilité de retirer le droit.
- [NV] Le résultat des vérifications complètes une fois ce droit traité.

**Écart avec la documentation** : `cron.schedule` existe et est exécutable sur EOS Recette [V], alors que `pg_cron` y est déclaré absent [D `ECARTS_RECETTE_PRODUCTION_v1.md`, EC-12 ; reprise dans l'avis §3.1]. La présence de la fonction ne prouve pas à elle seule celle de l'extension ; la section 8 de la requête du §5 tranchera. EC-12 est à réexaminer.

**Observation hors garde** [I] : seules `net.http_post` et `cron.schedule` sont dans la liste interdite. D'éventuelles autres fonctions de ces schémas ouvertes à `PUBLIC` ne sont ni contrôlées ni couvertes par la capture ci-dessous. À l'appréciation de SECURITY.

## 4. Quoi capturer, quoi changer (cadre du §3 de l'avis)

**Rien n'est autorisé à l'exécution. Rien n'a été accordé, retiré ni appliqué.**

1. **Capturer d'abord** (Kris, éditeur SQL de chaque recette, requête du §5 après relecture).
2. **Option A (recommandée par SECURITY)**, si la capture montre que le retrait est possible et les usages couverts : recette seule, surcharge par surcharge, `GRANT EXECUTE` nommé aux rôles qui en ont besoin, puis `REVOKE EXECUTE ON FUNCTION <signature capturée> FROM PUBLIC`, puis un `verifier`. Retour arrière : `GRANT EXECUTE ... TO PUBLIC` selon la capture, puis retrait des seuls droits nommés ajoutés. Risques : appelant oublié qui échoue ; `REVOKE` sans effet (simple avertissement) ; droit rétabli par la plateforme.
3. **Option B (repli)** : la garde ne refuse que si la fonction est aussi atteignable (`USAGE` sur le schéma). C'est un assouplissement : contrat d'ATHÉNA, DEVOS, QUALYS, SECURITY, preuve réelle ; possible seulement si la capture ne montre aucun `USAGE`, y compris par les rôles atteignables par `SET ROLE`.
4. **Option C** : ne rien changer ; PostgreSQL, N14 et le relevé FanZone attendent.

Non proposés : retirer les fonctions de la liste interdite, supprimer une extension, contourner un `REVOKE` sans effet. Rien en production. Tout `GRANT`, `REVOKE`, `ALTER ROLE` ou assouplissement revient à Kris.

Question à poser à Kris (texte de l'avis §3.4, crochets remplis) :

> 1. En recette (EOS Recette et FanZone Recette), PostgreSQL est refusé parce que les rôles NILS héritent d'un droit ouvert à tous (`PUBLIC`) d'exécuter `net.http_post` (appel réseau) et `cron.schedule` (tâche planifiée). Aucune production touchée.
> 2. A (recommandé) : tu retires ce droit à `PUBLIC` en recette et le redonnes nommément à ceux qui s'en servent. Risque : un webhook ou une tâche de recette oublié cesse de marcher ; retour par une ligne `GRANT`. Peut rester sans effet sur Supabase.
> 3. B : on tolère ce droit quand le schéma reste inaccessible aux rôles NILS. Risque : la garde devient moins stricte ; un cycle de développement.
> 4. C : on ne change rien ; ces accès PostgreSQL attendent.
> 5. D'abord, acceptes-tu de lancer une requête de lecture seule qui photographie les droits ? Puis : A, B ou C ? Si A est sans effet, nous revenons vers toi avant toute autre chose.

## 5. Requête de capture (catalogue seul) : **non exécutée, à faire relire**

Une seule instruction `WITH ... SELECT`, aucune écriture, aucune table applicative lue. À lancer par Kris sur **chaque** recette, après relecture (DEVOS, SECURITY). Écrite sans exécution : syntaxe et résultat [NV].

Avant tout report dans le dépôt : un nom de rôle, de schéma, de fonction, de table ou de déclencheur qui désigne une personne, un client ou une référence de projet (dont tout rôle suffixé) est remplacé par un numéro. Le résultat brut ne se copie pas tel quel.

```sql
WITH f AS (
  SELECT p.oid, p.proowner, p.prosecdef, p.proacl, n.oid AS nsoid,
         p.oid::pg_catalog.regprocedure::text AS signature,
         COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner)) AS acl
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  WHERE (n.nspname = 'net' AND p.proname = 'http_post')
     OR (n.nspname = 'cron' AND p.proname = 'schedule')
),
s AS (
  SELECT oid, nspname::text AS nom, nspowner, nspacl,
         COALESCE(nspacl, pg_catalog.acldefault('n', nspowner)) AS acl
  FROM pg_catalog.pg_namespace
  WHERE nspname IN ('net', 'cron')
),
r AS (
  SELECT oid, rolname::text AS nom, rolsuper, rolcanlogin, rolinherit
  FROM pg_catalog.pg_roles
  WHERE rolname !~ '^pg_'
),
nils AS (
  SELECT oid, nom FROM r WHERE nom IN ('nils_poseidon_lecture', 'nils_poseidon_ecriture')
),
motif AS (
  SELECT '(net"?\s*\.\s*"?http_post|cron"?\s*\.\s*"?schedule)'::text AS m
)
SELECT '1 surcharge' AS section, f.signature AS objet, ''::text AS sujet,
       pg_catalog.format('proprietaire=%s ; prosecdef=%s ; proacl=%s',
         pg_catalog.pg_get_userbyid(f.proowner), f.prosecdef,
         COALESCE(f.proacl::text, 'NULL (droits par defaut)')) AS detail
FROM f
UNION ALL
SELECT '2 acl fonction', f.signature,
       CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(a.grantee)::text END,
       pg_catalog.format('privilege=%s ; accorde_par=%s ; option_octroi=%s',
         a.privilege_type, pg_catalog.pg_get_userbyid(a.grantor), a.is_grantable)
FROM f CROSS JOIN LATERAL pg_catalog.aclexplode(f.acl) a
UNION ALL
SELECT '3a schema', s.nom, '',
       pg_catalog.format('proprietaire=%s ; nspacl=%s',
         pg_catalog.pg_get_userbyid(s.nspowner),
         COALESCE(s.nspacl::text, 'NULL (droits par defaut)'))
FROM s
UNION ALL
SELECT '3b acl schema', s.nom,
       CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(a.grantee)::text END,
       pg_catalog.format('privilege=%s ; accorde_par=%s ; option_octroi=%s',
         a.privilege_type, pg_catalog.pg_get_userbyid(a.grantor), a.is_grantable)
FROM s CROSS JOIN LATERAL pg_catalog.aclexplode(s.acl) a
UNION ALL
SELECT '3c usage effectif nils', s.nom, nils.nom,
       pg_catalog.format('usage=%s', pg_catalog.has_schema_privilege(nils.oid, s.oid, 'USAGE'))
FROM nils CROSS JOIN s
UNION ALL
SELECT '3d appartenance nils', s.nom, nils.nom,
       pg_catalog.format('membre_de=%s ; usage_de_ce_role=%s',
         r.nom, pg_catalog.has_schema_privilege(r.oid, s.oid, 'USAGE'))
FROM nils
JOIN r ON r.oid <> nils.oid AND pg_catalog.pg_has_role(nils.oid, r.oid, 'MEMBER')
CROSS JOIN s
UNION ALL
SELECT '4 execute par PUBLIC seul', f.signature, r.nom,
       pg_catalog.format('usage_schema=%s ; connexion=%s ; heritage=%s',
         pg_catalog.has_schema_privilege(r.oid, f.nsoid, 'USAGE'), r.rolcanlogin, r.rolinherit)
FROM f CROSS JOIN r
WHERE EXISTS (SELECT 1 FROM pg_catalog.aclexplode(f.acl) a
              WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE')
  AND NOT r.rolsuper
  AND NOT pg_catalog.pg_has_role(r.oid, f.proowner, 'USAGE')
  AND NOT EXISTS (SELECT 1 FROM pg_catalog.aclexplode(f.acl) a
                  WHERE a.privilege_type = 'EXECUTE'
                    AND CASE WHEN a.grantee = 0 THEN false
                             ELSE pg_catalog.pg_has_role(r.oid, a.grantee, 'USAGE') END)
UNION ALL
SELECT '5 fonction qui cite', q.oid::pg_catalog.regprocedure::text, '',
       pg_catalog.format('proprietaire=%s ; prosecdef=%s',
         pg_catalog.pg_get_userbyid(q.proowner), q.prosecdef)
FROM pg_catalog.pg_proc q
JOIN pg_catalog.pg_namespace n ON n.oid = q.pronamespace
CROSS JOIN motif
WHERE n.nspname NOT IN ('pg_catalog', 'information_schema')
  AND q.prosrc ~* motif.m
UNION ALL
SELECT '6 declencheur', t.tgrelid::pg_catalog.regclass::text, t.tgname::text,
       pg_catalog.format('fonction=%s ; etat=%s', q.oid::pg_catalog.regprocedure::text, t.tgenabled)
FROM pg_catalog.pg_trigger t
JOIN pg_catalog.pg_proc q ON q.oid = t.tgfoid
JOIN pg_catalog.pg_namespace n ON n.oid = q.pronamespace
CROSS JOIN motif
WHERE NOT t.tgisinternal
  AND (n.nspname = 'supabase_functions' OR q.prosrc ~* motif.m)
UNION ALL
SELECT '7 dependance catalogue', f.signature, d.deptype::text,
       pg_catalog.pg_describe_object(d.classid, d.objid, d.objsubid)
FROM f
JOIN pg_catalog.pg_depend d
  ON d.refclassid = 'pg_catalog.pg_proc'::pg_catalog.regclass AND d.refobjid = f.oid
UNION ALL
SELECT '7b appartenance extension', f.signature, d.deptype::text,
       pg_catalog.pg_describe_object(d.refclassid, d.refobjid, d.refobjsubid)
FROM f
JOIN pg_catalog.pg_depend d
  ON d.classid = 'pg_catalog.pg_proc'::pg_catalog.regclass AND d.objid = f.oid AND d.deptype = 'e'
UNION ALL
SELECT '8 extension', e.extname::text, '',
       pg_catalog.format('version=%s ; proprietaire=%s', e.extversion, pg_catalog.pg_get_userbyid(e.extowner))
FROM pg_catalog.pg_extension e
WHERE e.extname IN ('pg_net', 'pg_cron')
UNION ALL
SELECT '9 capacite REVOKE', f.signature, current_user::text,
       pg_catalog.format('superutilisateur=%s ; droits_du_proprietaire=%s ; membre_du_proprietaire=%s ; option_octroi=%s',
         (SELECT p.rolsuper FROM pg_catalog.pg_roles p WHERE p.rolname = current_user),
         pg_catalog.pg_has_role(f.proowner, 'USAGE'),
         pg_catalog.pg_has_role(f.proowner, 'MEMBER'),
         pg_catalog.has_function_privilege(f.oid, 'EXECUTE WITH GRANT OPTION'))
FROM f
UNION ALL
SELECT '9b octroi a PUBLIC', f.signature, pg_catalog.pg_get_userbyid(a.grantor)::text,
       pg_catalog.format('editeur_a_les_droits_de_ce_role=%s ; editeur_membre=%s',
         pg_catalog.pg_has_role(a.grantor, 'USAGE'), pg_catalog.pg_has_role(a.grantor, 'MEMBER'))
FROM f CROSS JOIN LATERAL pg_catalog.aclexplode(f.acl) a
WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE'
UNION ALL
SELECT '10 table des taches', 'cron.job', '',
       pg_catalog.format('presente=%s', EXISTS (
         SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
         WHERE n.nspname = 'cron' AND c.relname = 'job'))
ORDER BY 1, 2, 3, 4;
```

### Complément facultatif, hors catalogue : tâches planifiées

Seulement si la section 10 indique `presente=t`, et si la relecture l'admet. Compte par rôle ; **le texte des commandes n'est jamais affiché** (il peut porter des adresses ou des clés).

```sql
SELECT username::text AS role, active, count(*) AS taches,
       count(*) FILTER (WHERE command ~* 'net\.http_post') AS citant_http_post,
       count(*) FILTER (WHERE command ~* 'cron\.schedule') AS citant_schedule
FROM cron.job
GROUP BY 1, 2
ORDER BY 1, 2;
```

### Lecture du résultat [I]

- **Capacité à retirer** : un `REVOKE ... FROM PUBLIC` n'agit en principe que sur l'octroi fait par le rôle au nom duquel il s'exécute (le propriétaire, pour un superutilisateur ou un rôle qui en a les droits). La seule option d'octroi ne suffit pas si l'octroi à `PUBLIC` vient d'un autre rôle : comparer les sections 9 et 9b. C'est une précision au point 4 du §3.2 de l'avis, à confirmer à la relecture.
- **Dépendants** (section 4) : ceux qui perdraient le droit ; l'effet n'est immédiat que pour ceux avec `usage_schema=t`, ou qui atteignent ce droit par `SET ROLE` ou une fonction `SECURITY DEFINER`.
- **Limites** : la recherche des usages (sections 5 à 7) ne voit pas un appel non qualifié ou construit dynamiquement, ni un appelant extérieur à la base ; `cron.job` peut masquer par RLS les tâches d'autres rôles. Elle ne garantit pas de tout trouver.

## 6. Non fait

- **N14** (propriétaire de `nils_m` et du schéma de création FanZone, `search_path` de S1) : **non fait**.
- **Relevé des noms d'objets B-1/B-2** sur FanZone Recette (`preparation\ENG-04\`) : **non fait**.
- Aucune opération `lire`, `executer` ni `synthetique`. Aucune donnée lue, aucun droit accordé ou retiré, rien d'appliqué. Rien commité.
- Les requêtes du §5 n'ont été exécutées nulle part.
- Le `verifier` de QUALYS reste conditionné au succès des quatre : ne pas le lancer.

## 7. Suite proposée

1. **ZEUS** : faire relire la requête du §5 (DEVOS, SECURITY) ; consigner ce résultat ; signaler l'écart EC-12.
2. **Kris** : question du §4 ; si accord, capture sur les deux recettes.
3. Selon la décision de Kris, puis nouveau GO : les quatre vérifications, puis N14 et le relevé FanZone.
4. **DEVOS** : la remarque 1 de QUALYS (D-118) reste à corriger avant toute ouverture de `synthetique` ou `executer`.
