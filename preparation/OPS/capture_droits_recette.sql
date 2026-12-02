-- NILS - capture des droits, recette seulement (EOS Recette, FanZone Recette).
-- Jamais en production. Une seule instruction de lecture des catalogues PostgreSQL.
-- Resultat attendu : une seule ligne (nombre_de_lignes, capture).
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
),
lignes AS (
  SELECT '00 contexte'::text AS section, 'serveur'::text AS objet, current_user::text AS sujet,
         pg_catalog.format('version=%s ; bypassrls=%s ; surcharges_visees=%s ; roles_nils=%s',
           pg_catalog.current_setting('server_version'),
           (SELECT p.rolbypassrls FROM pg_catalog.pg_roles p WHERE p.rolname = current_user),
           (SELECT pg_catalog.count(*) FROM f),
           (SELECT pg_catalog.count(*) FROM nils)) AS detail
  UNION ALL
  SELECT '01 surcharge', f.signature, '',
         pg_catalog.format('proprietaire=%s ; prosecdef=%s ; proacl=%s',
           pg_catalog.pg_get_userbyid(f.proowner), f.prosecdef,
           COALESCE(f.proacl::text, 'NULL (droits par defaut)'))
  FROM f
  UNION ALL
  SELECT '02 acl fonction', f.signature,
         CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(a.grantee)::text END,
         pg_catalog.format('privilege=%s ; accorde_par=%s ; option_octroi=%s',
           a.privilege_type, pg_catalog.pg_get_userbyid(a.grantor), a.is_grantable)
  FROM f CROSS JOIN LATERAL pg_catalog.aclexplode(f.acl) a
  UNION ALL
  SELECT '03a schema', s.nom, '',
         pg_catalog.format('proprietaire=%s ; nspacl=%s',
           pg_catalog.pg_get_userbyid(s.nspowner),
           COALESCE(s.nspacl::text, 'NULL (droits par defaut)'))
  FROM s
  UNION ALL
  SELECT '03b acl schema', s.nom,
         CASE WHEN a.grantee = 0 THEN 'PUBLIC' ELSE pg_catalog.pg_get_userbyid(a.grantee)::text END,
         pg_catalog.format('privilege=%s ; accorde_par=%s ; option_octroi=%s',
           a.privilege_type, pg_catalog.pg_get_userbyid(a.grantor), a.is_grantable)
  FROM s CROSS JOIN LATERAL pg_catalog.aclexplode(s.acl) a
  UNION ALL
  SELECT '03c usage effectif nils', s.nom, nils.nom,
         pg_catalog.format('usage=%s', pg_catalog.has_schema_privilege(nils.oid, s.oid, 'USAGE'))
  FROM nils CROSS JOIN s
  UNION ALL
  SELECT '03d appartenance nils', s.nom, nils.nom,
         pg_catalog.format('membre_de=%s ; usage_de_ce_role=%s',
           r.nom, pg_catalog.has_schema_privilege(r.oid, s.oid, 'USAGE'))
  FROM nils
  JOIN r ON r.oid <> nils.oid AND pg_catalog.pg_has_role(nils.oid, r.oid, 'MEMBER')
  CROSS JOIN s
  UNION ALL
  SELECT '04 execute par PUBLIC seul', f.signature, r.nom,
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
  SELECT '05 fonction qui cite', q.oid::pg_catalog.regprocedure::text, '',
         pg_catalog.format('proprietaire=%s ; prosecdef=%s ; appelable_par_nils=%s',
           pg_catalog.pg_get_userbyid(q.proowner), q.prosecdef,
           (SELECT pg_catalog.string_agg(
                     nils.nom || ':' || CASE WHEN pg_catalog.has_function_privilege(nils.oid, q.oid, 'EXECUTE')
                                              AND pg_catalog.has_schema_privilege(nils.oid, q.pronamespace, 'USAGE')
                                             THEN 'oui' ELSE 'non' END,
                     ',' ORDER BY nils.nom)
            FROM nils))
  FROM pg_catalog.pg_proc q
  JOIN pg_catalog.pg_namespace n ON n.oid = q.pronamespace
  CROSS JOIN motif
  WHERE n.nspname NOT IN ('pg_catalog', 'information_schema')
    AND q.prosrc ~* motif.m
  UNION ALL
  SELECT '06 declencheur', t.tgrelid::pg_catalog.regclass::text, t.tgname::text,
         pg_catalog.format('fonction=%s ; etat=%s', q.oid::pg_catalog.regprocedure::text, t.tgenabled)
  FROM pg_catalog.pg_trigger t
  JOIN pg_catalog.pg_proc q ON q.oid = t.tgfoid
  JOIN pg_catalog.pg_namespace n ON n.oid = q.pronamespace
  CROSS JOIN motif
  WHERE NOT t.tgisinternal
    AND (n.nspname = 'supabase_functions' OR q.prosrc ~* motif.m)
  UNION ALL
  SELECT '07a dependance catalogue', f.signature, d.deptype::text,
         pg_catalog.pg_describe_object(d.classid, d.objid, d.objsubid)
  FROM f
  JOIN pg_catalog.pg_depend d
    ON d.refclassid = 'pg_catalog.pg_proc'::pg_catalog.regclass AND d.refobjid = f.oid
  UNION ALL
  SELECT '07b appartenance extension', f.signature, d.deptype::text,
         pg_catalog.pg_describe_object(d.refclassid, d.refobjid, d.refobjsubid)
  FROM f
  JOIN pg_catalog.pg_depend d
    ON d.classid = 'pg_catalog.pg_proc'::pg_catalog.regclass AND d.objid = f.oid AND d.deptype = 'e'
  UNION ALL
  SELECT '08 extension', e.extname::text, '',
         pg_catalog.format('version=%s ; proprietaire=%s', e.extversion, pg_catalog.pg_get_userbyid(e.extowner))
  FROM pg_catalog.pg_extension e
  WHERE e.extname IN ('pg_net', 'pg_cron')
  UNION ALL
  SELECT '09a capacite de retrait', f.signature, current_user::text,
         pg_catalog.format('superutilisateur=%s ; droits_du_proprietaire=%s ; membre_du_proprietaire=%s ; option_octroi=%s',
           (SELECT p.rolsuper FROM pg_catalog.pg_roles p WHERE p.rolname = current_user),
           pg_catalog.pg_has_role(f.proowner, 'USAGE'),
           pg_catalog.pg_has_role(f.proowner, 'MEMBER'),
           pg_catalog.has_function_privilege(f.oid, 'EXECUTE WITH GRANT OPTION'))
  FROM f
  UNION ALL
  SELECT '09b octroi a PUBLIC', f.signature, pg_catalog.pg_get_userbyid(a.grantor)::text,
         pg_catalog.format('editeur_a_les_droits_de_ce_role=%s ; editeur_membre=%s',
           pg_catalog.pg_has_role(a.grantor, 'USAGE'), pg_catalog.pg_has_role(a.grantor, 'MEMBER'))
  FROM f CROSS JOIN LATERAL pg_catalog.aclexplode(f.acl) a
  WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE'
  UNION ALL
  SELECT '10 table des taches', 'cron.job', '',
         pg_catalog.format('presente=%s', EXISTS (
           SELECT 1 FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
           WHERE n.nspname = 'cron' AND c.relname = 'job'))
  UNION ALL
  SELECT '11 autre fonction ouverte a PUBLIC', p.oid::pg_catalog.regprocedure::text, '',
         pg_catalog.format('proprietaire=%s ; prosecdef=%s',
           pg_catalog.pg_get_userbyid(p.proowner), p.prosecdef)
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname IN ('net', 'cron')
    AND p.oid NOT IN (SELECT f.oid FROM f)
    AND EXISTS (SELECT 1
                FROM pg_catalog.aclexplode(COALESCE(p.proacl, pg_catalog.acldefault('f', p.proowner))) a
                WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE')
)
SELECT pg_catalog.count(*) AS nombre_de_lignes,
       pg_catalog.string_agg(
         pg_catalog.concat_ws(' | ', section, objet, sujet, detail),
         pg_catalog.chr(10) ORDER BY section, objet, sujet, detail) AS capture
FROM lignes;
