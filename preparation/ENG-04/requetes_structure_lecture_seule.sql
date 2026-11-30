-- =====================================================================================
-- NILS ENGINE - ENG-04 (ALP-R0) - Releve de STRUCTURE en lecture seule
-- Format d'extraction : ENG04-SQL-v1 - ATHENA, 30/11/2026 - GO 3 (D-070), autorisation ciblee ENG-04
-- Contrat d'accompagnement : preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md (section 3 et 4)
-- STATUT : prepare, NON EXECUTE. Execution par Kris uniquement, avec ses acces.
-- =====================================================================================
--
-- CE QUE FAIT CE FICHIER
--   Une seule instruction SELECT. Elle ne lit QUE le catalogue PostgreSQL (pg_catalog) :
--   schemas, relations, colonnes, contraintes, index, declencheurs, fonctions (signatures,
--   SECURITY DEFINER, proprietaire, reglages), droits (tables, colonnes, fonctions, schemas,
--   privileges par defaut), RLS et politiques, roles suivis et appartenances, extensions.
--   Elle rend un seul tableau a 4 colonnes : section, cle, valeur, n_lignes_total.
--
-- CE QU'IL NE FAIT PAS
--   - Aucune lecture d'une table de donnees (aucun FROM sur une table applicative, aucune
--     statistique de lignes, aucun pg_stats, aucun reltuples).
--   - Aucun texte de corps : corps de fonctions, definitions de vues, expressions de
--     politiques, valeurs par defaut et definitions de contraintes sont rendus en md5 seul
--     (ils peuvent contenir des litteraux ; seule l'egalite entre environnements compte).
--   - Aucune ecriture, aucun DDL, aucun GRANT, aucun SET persistant, aucun objet temporaire.
--   - Aucun mot de passe : pg_roles masque rolpassword, et la colonne n'est pas selectionnee.
--
-- POURQUOI pg_catalog ET PAS information_schema
--   information_schema.tables / columns / table_privileges / role_routine_grants ne montrent
--   que les objets et droits visibles du role courant. Deux executions sous des roles
--   differents ne seraient pas comparables. pg_catalog donne la meme vue a tout role, et
--   aclexplode() restitue exactement les memes informations que table_privileges et
--   role_routine_grants (grantee, privilege, grantable), PUBLIC compris.
--
-- OU L'EXECUTER : QUATRE FOIS, UNE PAR PROJET
--   EOS Recette, EOS Production, FanZone Recette, FanZone Production.
--   Meme fichier, sans aucune modification, sur les quatre. Ne pas ecrire ici la reference
--   d'un projet, une chaine de connexion ou un mot de passe.
--
-- MODE A - Editeur SQL de la console (role postgres)
--   1. Coller le fichier entier, executer.
--   2. Exporter le resultat en CSV (en-tete compris).
--   3. Verifier que le nombre de lignes du CSV (hors en-tete) = valeur de n_lignes_total.
--   La ligne 00_contexte / lecture_seule_transaction vaudra "off" : c'est normal dans ce mode,
--   l'instruction etant un SELECT unique sur le catalogue.
--
-- MODE B - psql (recommande : la transaction est forcee en lecture seule)
--   psql "<connexion saisie hors fichier>" -X -q --csv -v ON_ERROR_STOP=1 \
--        -c "set default_transaction_read_only = on" \
--        -f requetes_structure_lecture_seule.sql -o <NOM_DU_FICHIER>.csv
--   La ligne 00_contexte / lecture_seule_transaction doit alors valoir "on".
--
-- NOMMAGE DES SORTIES (une par execution)
--   ENG04_EOS_RECETTE_<AAAAMMJJ>.csv      ENG04_EOS_PRODUCTION_<AAAAMMJJ>.csv
--   ENG04_FANZONE_RECETTE_<AAAAMMJJ>.csv  ENG04_FANZONE_PRODUCTION_<AAAAMMJJ>.csv
--   Rangement : decision ouverte O-1 du contrat (les droits de production sont une
--   information de securite). Ne pas les commiter avant l'arbitrage de Kris.
--
-- CONTROLE AVANT DEPOT (Kris)
--   - 00_contexte / marqueur_recette_present = true sur les deux recettes, false sur les
--     deux productions. Sinon : fichier mal nomme ou mauvais projet, ne pas deposer.
--   - 00_contexte / format_extraction = ENG04-SQL-v1.
--
-- PARAMETRES (a ne modifier que par un nouvel indice du fichier, jamais a la main)
--   p.sch    : schemas detailles (colonnes, droits, politiques, fonctions).
--   p.rl     : roles suivis par nom ; p.rl_motif : roles suivis par motif.
--   p.sys    : schemas systeme ou geres par la plateforme, exclus de l'inventaire 01.
--   Les autres schemas utilisateurs apparaissent en section 01 (nom et comptages seulement),
--   pour signaler un schema inconnu sans en detailler le contenu.
-- =====================================================================================
with
p as (
  select
    array['public','supervision','analytics','resultats','fanzone','nils_m','club','merite','pro']::text[] as sch,
    array['anon','authenticated','service_role','postgres',
          'n8n_recette_fz','skills_recette_fz','skills_lecture_lot1',
          'nils_conducteur_lecture','nils_lecture_appel','nils_lecture_proprietaire',
          'nils_ordre_proprietaire','nils_core_qualification',
          'mnemo_lecture','mnemo_ecriture','mnemo_nuit','mnemo_nuit_appel','mnemo_carnet_proprietaire']::text[] as rl,
    '^(nils_|mnemo_|n8n|skills_)'::text as rl_motif,
    array['information_schema','auth','storage','realtime','_realtime','graphql','graphql_public',
          'vault','extensions','net','cron','supabase_functions','supabase_migrations',
          'pgsodium','pgsodium_masks','pgbouncer','_analytics','pgtle','topology',
          'tiger','tiger_data']::text[] as sys
),
-- schemas detailles presents dans ce projet
ns as (
  select n.oid, n.nspname::text as nsp
  from pg_namespace n cross join p
  where n.nspname::text = any (p.sch)
),
-- roles suivis presents dans ce projet
ro as (
  select r.oid, r.rolname::text as rol
  from pg_roles r cross join p
  where r.rolname::text = any (p.rl) or r.rolname::text ~ p.rl_motif
),
-- relations des schemas detailles (hors objets appartenant a une extension)
rel as (
  select c.oid, ns.nsp, c.relname::text as nom, c.relkind, c.relowner, c.relacl,
         c.relrowsecurity, c.relforcerowsecurity
  from pg_class c
  join ns on ns.oid = c.relnamespace
  where c.relkind in ('r','p','v','m','f')
    and not exists (select 1 from pg_depend d
                    where d.classid = 'pg_class'::regclass and d.objid = c.oid and d.deptype = 'e')
),
-- fonctions et procedures des schemas detailles (hors objets d'extension)
fn as (
  select pr.oid, ns.nsp, pr.proname::text as nom,
         pg_get_function_identity_arguments(pr.oid) as args,
         pr.proowner, pr.proacl, pr.prokind, pr.prosecdef, pr.provolatile, pr.prolang,
         pr.proconfig, pr.prosrc
  from pg_proc pr
  join ns on ns.oid = pr.pronamespace
  where not exists (select 1 from pg_depend d
                    where d.classid = 'pg_proc'::regclass and d.objid = pr.oid and d.deptype = 'e')
),
-- objets nommes utilises par le conducteur, l'appelant P2-a et les competences de l'Alpha
-- (inventaire du contrat, section 2). Presence seulement ; le detail est dans les sections 02 a 15.
attendus (genre, sch, nom, sous, args) as (
  values
    ('relation'::text, 'supervision'::text, 'comptes_test'::text, null::text, null::text),
    ('colonne',  'supervision', 'comptes_test', 'user_id', null),
    ('relation', 'public', 'kg_reglage', null, null),
    ('colonne',  'public', 'kg_reglage', 'id', null),
    ('colonne',  'public', 'kg_reglage', 'conducteur_comptes', null),
    ('relation', 'supervision', 'ia_tarifs', null, null),
    ('colonne',  'supervision', 'ia_tarifs', 'motif', null),
    ('colonne',  'supervision', 'ia_tarifs', 'entree', null),
    ('colonne',  'supervision', 'ia_tarifs', 'sortie', null),
    ('colonne',  'supervision', 'ia_tarifs', 'cache_lecture', null),
    ('colonne',  'supervision', 'ia_tarifs', 'cache_ecriture', null),
    ('colonne',  'supervision', 'ia_tarifs', 'depuis', null),
    ('fonction', 'public', '_nils_fiche_active_compte', null, 'uuid'),
    ('fonction', 'public', 'carnet_lire_pour_tour', null, 'text, bigint, uuid'),
    ('relation', 'public', 'carnet_joueur', null, null),
    ('relation', 'public', 'nils_orch_etat', null, null),
    ('colonne',  'public', 'nils_orch_etat', 'tour_en_cours', null),
    ('colonne',  'public', 'nils_orch_etat', 'jeton_tour', null),
    ('colonne',  'public', 'nils_orch_etat', 'bail_jusqua', null),
    ('relation', 'public', 'nils_orch_tours', null, null),
    ('colonne',  'public', 'nils_orch_tours', 'statut', null),
    ('colonne',  'public', 'nils_orch_tours', 'jeton', null),
    ('colonne',  'public', 'nils_orch_tours', 'fiche_id', null),
    ('colonne',  'public', 'nils_orch_tours', 'masque_memoire', null),
    ('relation', 'public', 'mnemo_v_tours', null, null),
    ('relation', 'public', 'nils_environnement_recette', null, null),
    ('fonction', 'public', 'nils_analyse_carte', null, 'uuid, date'),
    ('nom_quelconque', 'analytics', 'analyse_carte_niveau1', null, null),
    ('nom_fonction', 'public', 'recette_fiches_lire', null, null),
    ('nom_fonction', 'public', 'proto_diagnostic', null, null),
    ('nom_fonction', 'public', 'proto_ouvrir_contexte', null, null),
    ('nom_fonction', 'public', 'nils_lecture_contexte', null, null),
    ('relation', 'public', 'conseil_fiches', null, null),
    ('relation', 'nils_m', 'v_joueur_anonymat', null, null),
    ('role', '-', 'nils_conducteur_lecture', null, null),
    ('role', '-', 'nils_lecture_appel', null, null),
    ('role', '-', 'nils_lecture_proprietaire', null, null),
    ('role', '-', 'n8n_recette_fz', null, null),
    ('role', '-', 'skills_recette_fz', null, null),
    ('role', '-', 'skills_lecture_lot1', null, null)
),
lignes (section, cle, valeur) as (
  -- 00 : contexte d'execution (ignore par la comparaison, sauf version_serveur)
  select '00_contexte'::text, 'format_extraction'::text, 'ENG04-SQL-v1'::text
  union all select '00_contexte', 'version_serveur', current_setting('server_version_num')
  union all select '00_contexte', 'role_execution', current_user::text
  union all select '00_contexte', 'lecture_seule_transaction', current_setting('transaction_read_only')
  union all select '00_contexte', 'marqueur_recette_present',
    (exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
             where n.nspname = 'public' and c.relname = 'nils_environnement_recette'))::text
  union all select '00_contexte', 'horodatage_utc',
    to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')

  -- 01 : inventaire de tous les schemas utilisateurs (nom et comptages seulement)
  union all
  select '01_schemas', n.nspname::text,
         'proprietaire=' || pg_get_userbyid(n.nspowner)::text
      || ';detaille=' || (n.nspname::text = any (p.sch))::text
      || ';relations=' || (select count(*) from pg_class c
                           where c.relnamespace = n.oid and c.relkind in ('r','p','v','m','f'))::text
      || ';fonctions=' || (select count(*) from pg_proc f where f.pronamespace = n.oid)::text
  from pg_namespace n cross join p
  where not (n.nspname::text = any (p.sys)) and n.nspname !~ '^pg_'

  -- 02 : relations (type, proprietaire, RLS, empreinte de definition des vues)
  union all
  select '02_relations', r.nsp || '.' || r.nom,
         'type=' || r.relkind::text
      || ';proprietaire=' || pg_get_userbyid(r.relowner)::text
      || ';rls=' || r.relrowsecurity::text
      || ';rls_forcee=' || r.relforcerowsecurity::text
      || ';definition_md5=' || case when r.relkind in ('v','m') then md5(pg_get_viewdef(r.oid)) else '-' end
  from rel r

  -- 03 : colonnes (type, nullabilite, existence et empreinte du defaut, identite, generee)
  union all
  select '03_colonnes', r.nsp || '.' || r.nom || '.' || a.attname::text,
         'type=' || format_type(a.atttypid, a.atttypmod)
      || ';non_null=' || a.attnotnull::text
      || ';defaut_md5=' || coalesce(md5(pg_get_expr(ad.adbin, ad.adrelid)), '-')
      || ';identite=' || coalesce(nullif(a.attidentity::text, ''), '-')
      || ';generee=' || coalesce(nullif(a.attgenerated::text, ''), '-')
  from rel r
  join pg_attribute a on a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped
  left join pg_attrdef ad on ad.adrelid = a.attrelid and ad.adnum = a.attnum

  -- 04 : contraintes (type, table referencee, empreinte de definition)
  union all
  select '04_contraintes', r.nsp || '.' || r.nom || '.' || co.conname::text,
         'type=' || co.contype::text
      || ';reference=' || coalesce((select n2.nspname::text || '.' || c2.relname::text
                                    from pg_class c2 join pg_namespace n2 on n2.oid = c2.relnamespace
                                    where c2.oid = co.confrelid), '-')
      || ';definition_md5=' || md5(pg_get_constraintdef(co.oid))
  from rel r
  join pg_constraint co on co.conrelid = r.oid

  -- 05 : index (unicite, cle primaire, empreinte de definition)
  union all
  select '05_index', r.nsp || '.' || r.nom || '.' || ic.relname::text,
         'unique=' || ix.indisunique::text
      || ';primaire=' || ix.indisprimary::text
      || ';definition_md5=' || md5(pg_get_indexdef(ix.indexrelid))
  from rel r
  join pg_index ix on ix.indrelid = r.oid
  join pg_class ic on ic.oid = ix.indexrelid

  -- 06 : declencheurs utilisateur (fonction appelee, etat, empreinte)
  union all
  select '06_declencheurs', r.nsp || '.' || r.nom || '.' || t.tgname::text,
         'fonction=' || coalesce((select n3.nspname::text || '.' || f3.proname::text
                                  from pg_proc f3 join pg_namespace n3 on n3.oid = f3.pronamespace
                                  where f3.oid = t.tgfoid), '-')
      || ';etat=' || t.tgenabled::text
      || ';definition_md5=' || md5(pg_get_triggerdef(t.oid))
  from rel r
  join pg_trigger t on t.tgrelid = r.oid and not t.tgisinternal

  -- 07 : fonctions (signature en cle ; retour, SECURITY DEFINER, volatilite, langage,
  --      proprietaire, reglages, empreintes des arguments complets et du corps)
  union all
  select '07_fonctions', f.nsp || '.' || f.nom || '(' || f.args || ')',
         'genre=' || f.prokind::text
      || ';retour=' || coalesce(pg_get_function_result(f.oid), '-')
      || ';security_definer=' || f.prosecdef::text
      || ';volatilite=' || f.provolatile::text
      || ';langage=' || coalesce((select l.lanname::text from pg_language l where l.oid = f.prolang), '-')
      || ';proprietaire=' || pg_get_userbyid(f.proowner)::text
      || ';config=' || coalesce(array_to_string(f.proconfig, ','), '-')
      || ';arguments_md5=' || md5(coalesce(pg_get_function_arguments(f.oid), ''))
      || ';corps_md5=' || md5(coalesce(f.prosrc, ''))
  from fn f

  -- 08 : droits sur les relations, pour PUBLIC et les roles suivis (equivalent table_privileges)
  union all
  select '08_droits_relations',
         r.nsp || '.' || r.nom || '|' || coalesce(ro.rol, 'PUBLIC') || '|' || x.privilege_type,
         'avec_grant=' || bool_or(x.is_grantable)::text
  from rel r
  cross join lateral aclexplode(coalesce(r.relacl, acldefault('r', r.relowner))) x
  left join ro on ro.oid = x.grantee
  where x.grantee = 0 or ro.oid is not null
  group by 1, 2

  -- 09 : droits de colonne, pour PUBLIC et les roles suivis
  union all
  select '09_droits_colonnes',
         r.nsp || '.' || r.nom || '.' || a.attname::text || '|' || coalesce(ro.rol, 'PUBLIC') || '|' || x.privilege_type,
         'avec_grant=' || bool_or(x.is_grantable)::text
  from rel r
  join pg_attribute a on a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped and a.attacl is not null
  cross join lateral aclexplode(a.attacl) x
  left join ro on ro.oid = x.grantee
  where x.grantee = 0 or ro.oid is not null
  group by 1, 2

  -- 10 : droits d'execution des fonctions (equivalent role_routine_grants)
  union all
  select '10_droits_fonctions',
         f.nsp || '.' || f.nom || '(' || f.args || ')|' || coalesce(ro.rol, 'PUBLIC') || '|' || x.privilege_type,
         'avec_grant=' || bool_or(x.is_grantable)::text
  from fn f
  cross join lateral aclexplode(coalesce(f.proacl, acldefault('f', f.proowner))) x
  left join ro on ro.oid = x.grantee
  where x.grantee = 0 or ro.oid is not null
  group by 1, 2

  -- 11 : politiques RLS (equivalent pg_policies ; expressions en md5)
  union all
  select '11_politiques', r.nsp || '.' || r.nom || '.' || po.polname::text,
         'commande=' || po.polcmd::text
      || ';permissive=' || po.polpermissive::text
      || ';roles=' || coalesce((select string_agg(s.nm, ',' order by s.nm)
                                from (select case when x = 0 then 'public' else pg_get_userbyid(x)::text end as nm
                                      from unnest(po.polroles) as x) s), '-')
      || ';using_md5=' || coalesce(md5(pg_get_expr(po.polqual, po.polrelid)), '-')
      || ';check_md5=' || coalesce(md5(pg_get_expr(po.polwithcheck, po.polrelid)), '-')
  from rel r
  join pg_policy po on po.polrelid = r.oid

  -- 12 : attributs des roles suivis (sans mot de passe)
  union all
  select '12_roles', r2.rolname::text,
         'connexion=' || r2.rolcanlogin::text
      || ';superutilisateur=' || r2.rolsuper::text
      || ';bypassrls=' || r2.rolbypassrls::text
      || ';herite=' || r2.rolinherit::text
      || ';createrole=' || r2.rolcreaterole::text
      || ';createdb=' || r2.rolcreatedb::text
      || ';limite_connexions=' || r2.rolconnlimit::text
      || ';reglages=' || coalesce(array_to_string(r2.rolconfig, ','), '-')
  from pg_roles r2
  join ro on ro.oid = r2.oid

  -- 13 : appartenances impliquant un role suivi (options rendues de facon portable
  --      entre versions de PostgreSQL ; le concedant est ignore)
  union all
  select '13_appartenances',
         pg_get_userbyid(m.roleid)::text || '>' || pg_get_userbyid(m.member)::text,
         'options=' || string_agg(distinct (to_jsonb(m) - 'oid' - 'roleid' - 'member' - 'grantor')::text, '|')
  from pg_auth_members m
  where m.roleid in (select oid from ro) or m.member in (select oid from ro)
  group by 1, 2

  -- 14 : droits sur les schemas detailles (USAGE, CREATE)
  union all
  select '14_droits_schemas',
         ns.nsp || '|' || coalesce(ro.rol, 'PUBLIC') || '|' || x.privilege_type,
         'avec_grant=' || bool_or(x.is_grantable)::text
  from pg_namespace n
  join ns on ns.oid = n.oid
  cross join lateral aclexplode(coalesce(n.nspacl, acldefault('n', n.nspowner))) x
  left join ro on ro.oid = x.grantee
  where x.grantee = 0 or ro.oid is not null
  group by 1, 2

  -- 15 : privileges par defaut (pg_default_acl) touchant PUBLIC ou un role suivi
  union all
  select '15_privileges_defaut',
         pg_get_userbyid(d.defaclrole)::text || '|' || coalesce(n.nspname::text, '*') || '|'
      || d.defaclobjtype::text || '|' || coalesce(ro.rol, 'PUBLIC') || '|' || x.privilege_type,
         'avec_grant=' || bool_or(x.is_grantable)::text
  from pg_default_acl d
  cross join p
  left join pg_namespace n on n.oid = d.defaclnamespace
  cross join lateral aclexplode(d.defaclacl) x
  left join ro on ro.oid = x.grantee
  where (n.nspname is null or n.nspname::text = any (p.sch))
    and (x.grantee = 0 or ro.oid is not null)
  group by 1, 2

  -- 16 : extensions installees
  union all
  select '16_extensions', e.extname::text,
         'version=' || e.extversion
      || ';schema=' || coalesce((select n4.nspname::text from pg_namespace n4 where n4.oid = e.extnamespace), '-')
  from pg_extension e

  -- 17 : presence des objets nommes utilises par l'Alpha (inventaire, section 2 du contrat)
  union all
  select '17_objets_alpha',
         o.genre || ':' || o.sch || '.' || o.nom
      || coalesce('.' || o.sous, '') || coalesce('(' || o.args || ')', ''),
         case o.genre
           when 'relation' then
             (exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                      where n.nspname = o.sch and c.relname = o.nom and c.relkind in ('r','p','v','m','f')))::text
           when 'colonne' then
             (exists (select 1 from pg_attribute a
                      join pg_class c on c.oid = a.attrelid
                      join pg_namespace n on n.oid = c.relnamespace
                      where n.nspname = o.sch and c.relname = o.nom and a.attname = o.sous
                        and a.attnum > 0 and not a.attisdropped))::text
           when 'fonction' then
             (exists (select 1 from pg_proc f join pg_namespace n on n.oid = f.pronamespace
                      where n.nspname = o.sch and f.proname = o.nom
                        and oidvectortypes(f.proargtypes) = o.args))::text
           when 'nom_fonction' then
             (exists (select 1 from pg_proc f join pg_namespace n on n.oid = f.pronamespace
                      where n.nspname = o.sch and f.proname = o.nom))::text
           when 'nom_quelconque' then
             (exists (select 1 from pg_proc f join pg_namespace n on n.oid = f.pronamespace
                      where n.nspname = o.sch and f.proname = o.nom)
              or exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                         where n.nspname = o.sch and c.relname = o.nom))::text
           when 'role' then
             (exists (select 1 from pg_roles r3 where r3.rolname = o.nom))::text
           else 'genre_inconnu'
         end
  from attendus o
)
select section, cle, valeur, count(*) over () as n_lignes_total
from lignes
order by section collate "C", cle collate "C";
