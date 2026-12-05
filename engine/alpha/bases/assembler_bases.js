'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const OUT_DIR = __dirname;
const REPO_ROOT = path.resolve(OUT_DIR, '..', '..', '..');
const DEPOT_MIG = path.resolve(REPO_ROOT, '..', 'depot_cartes', 'core', 'consultation', 'corrections', 'migrations');
const IDENT_MIG = path.join(REPO_ROOT, 'engine', 'identite', 'migrations');
const RELEVE_DIR = path.join(REPO_ROOT, 'engine', 'releve_prod');
const RELEVE_SQL = path.join(RELEVE_DIR, 'sql');

// Liste exacte des 25 fonctions mode L + analytics.mon_joueur_id() (CONTRAT_ALPHA §1.3, O-9).
// Aucune des 9 fonctions mode A n'est accordee.
const FONCTIONS_MODE_L = [
  'public.nils_calendrier(jsonb)',
  'public.nils_analyse_carte(uuid,date)',
  'public.nils_referentiels(jsonb)',
  'public.nils_mes_fiches_liees()',
  'public.nils_merite_contexte()',
  'public.chat_index_joue(integer)',
  'public.chat_index_par_mois(integer)',
  'public.chat_index_par_type()',
  'public.chat_classements(integer)',
  'public.chat_points_merite(integer)',
  'public.chat_mes_tournois(integer)',
  'public.chat_mes_tournois_bilan(integer)',
  'public.chat_evolution(integer,integer)',
  'public.chat_evolution_parties(integer)',
  'public.chat_forme_moment()',
  'public.chat_analyse_epreuve(text)',
  'public.chat_aller_retour_tournoi(text,integer)',
  'public.chat_gros_trous(text,integer)',
  'public.chat_cout_gros_trous(text)',
  'public.chat_tour1_tour2()',
  'public.chat_ou_je_perds(integer[],uuid)',
  'public.chat_repere_nils_index(numeric,text,text)',
  'public.chat_referentiel_carte_score(integer,text,text)',
  'public.proto_dossier_epreuve(uuid,text,text)',
  'public.proto_lecture_contexte(uuid)',
  'analytics.mon_joueur_id()'
];

const SCHEMAS_SYSTEME_SQL = [
  'information_schema', 'auth', 'storage', 'realtime', 'supabase_functions', 'extensions',
  'graphql', 'graphql_public', 'pgbouncer', 'vault', 'net', 'cron', 'pgsodium',
  'pgsodium_masks', 'supabase_migrations', '_realtime', '_analytics', 'pgmq'
].map((s) => `'${s}'`).join(',');

function readSourceStripped(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');
  const kept = lines.filter((line) => {
    const t = line.trim().toLowerCase();
    return t !== 'begin;' && t !== 'commit;' && t !== 'set transaction read only;';
  });
  return kept.join('\n').trim();
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function buildBlocRoleDeploiementFz() {
  const fnArraySql = FONCTIONS_MODE_L.map((s) => `    '${s}'`).join(',\n');
  return [
    '-- =====================================================================================================',
    '-- 3. Role de deploiement FanZone et transfert de propriete de la porte (CONTRAT_ALPHA §1.3, O-3, O-9)',
    '-- =====================================================================================================',
    'do $$',
    'begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then",
    "    raise exception 'Installation arretee : role nils_deploiement_fz deja present';",
    '  end if;',
    'end $$;',
    '',
    'create role nils_deploiement_fz login noinherit nocreatedb nocreaterole noreplication connection limit 3;',
    "alter role nils_deploiement_fz set statement_timeout = '30s';",
    "alter role nils_deploiement_fz set lock_timeout = '5s';",
    "alter role nils_deploiement_fz set idle_in_transaction_session_timeout = '30s';",
    'grant nils_deploiement_fz to postgres with set true, inherit true;',
    'alter default privileges for role nils_deploiement_fz revoke execute on functions from public;',
    '',
    '-- Propriete limitee aux deux fonctions de la porte (schema et comptes_alpha restent a postgres)',
    'alter function nils_consultation.consulter(uuid, text, jsonb) owner to nils_deploiement_fz;',
    'alter function nils_consultation._appeler(text, jsonb, uuid, uuid) owner to nils_deploiement_fz;',
    'grant usage, create on schema nils_consultation to nils_deploiement_fz;',
    'grant select on nils_consultation.comptes_alpha to nils_deploiement_fz;',
    'create policy comptes_alpha_lecture_deploiement on nils_consultation.comptes_alpha for select to nils_deploiement_fz using (true);',
    '',
    '-- Droits hors schema : USAGE sur public et analytics, EXECUTE sur les 25 fonctions mode L + mon_joueur_id()',
    'grant usage on schema public, analytics to nils_deploiement_fz;',
    'do $$',
    'declare',
    '  s text;',
    '  p oid;',
    '  v_secdef boolean;',
    '  v_owner text;',
    '  v_src text;',
    "  accordees text[] := '{}';",
    'begin',
    '  foreach s in array array[',
    fnArraySql,
    '  ]',
    '  loop',
    '    p := to_regprocedure(s);',
    '    if p is null then',
    "      raise exception 'Precontrole porte : fonction absente : %', s;",
    '    end if;',
    '    select prosecdef, pg_get_userbyid(proowner), prosrc into v_secdef, v_owner, v_src',
    '      from pg_proc where oid = p;',
    "    if not v_secdef or v_owner <> 'postgres' then",
    "      raise exception 'Precontrole porte : fonction % non SECURITY DEFINER ou proprietaire <> postgres (owner=%)', s, v_owner;",
    '    end if;',
    "    if v_src ~* '\\m(insert\\s+into|update\\s+\\S+\\s+set|delete\\s+from|truncate|merge\\s+into)\\M' then",
    "      if s in ('public.nils_calendrier(jsonb)', 'analytics.mon_joueur_id()') then",
    "        raise exception 'Precontrole porte : fonction critique % repond au critere ecriture', s;",
    '      end if;',
    "      raise notice 'Fonction mode L non accordee (critere ecriture) : %', s;",
    '      continue;',
    '    end if;',
    "    execute format('grant execute on function %s to nils_deploiement_fz', s);",
    '    accordees := accordees || s;',
    '  end loop;',
    '',
    "  if not has_schema_privilege('nils_deploiement_fz', 'public', 'USAGE')",
    "     or not has_schema_privilege('nils_deploiement_fz', 'analytics', 'USAGE') then",
    "    raise exception 'Postcontrole porte : USAGE manquant sur public ou analytics';",
    '  end if;',
    '  foreach s in array accordees loop',
    "    if not has_function_privilege('nils_deploiement_fz', to_regprocedure(s), 'EXECUTE') then",
    "      raise exception 'Postcontrole porte : EXECUTE non effectif sur %', s;",
    '    end if;',
    '  end loop;',
    'end $$;'
  ].join('\n');
}

function buildBlocControlesFz() {
  return [
    '-- =====================================================================================================',
    '-- 5. Controles bloquants (CONTRAT_ALPHA §1.5 : nils_passerelle et nils_deploiement_fz)',
    '-- =====================================================================================================',
    'do $$',
    'declare',
    '  r record;',
    '  v_app bigint;',
    '  v_actifs bigint;',
    '  v_ecr bigint;',
    '  v_bad bigint;',
    'begin',
    '  -- 5a. Controle C sur nils_passerelle',
    "  select * into r from pg_roles where rolname = 'nils_passerelle';",
    '  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolinherit then',
    "    raise exception 'Controle C nils_passerelle : attributs invalides';",
    '  end if;',
    '  select count(*) into v_app from pg_auth_members m where m.member = r.oid;',
    '  if v_app <> 0 then',
    "    raise exception 'Controle C nils_passerelle : appartenances = % (attendu 0)', v_app;",
    '  end if;',
    '  select count(*) into v_actifs from nils_consultation.comptes_alpha where actif;',
    '  if v_actifs <> 1 then',
    "    raise exception 'Controle C nils_passerelle : comptes_actifs = % (attendu 1)', v_actifs;",
    '  end if;',
    '  select count(*) into v_ecr',
    '    from pg_proc p join pg_namespace n on n.oid = p.pronamespace',
    "   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)",
    `     and n.nspname !~ '^pg_' and n.nspname not in (${SCHEMAS_SYSTEME_SQL},'nils_consultation')`,
    "     and p.prosrc ~* '\\m(insert\\s+into|update\\s+\\S+\\s+set|delete\\s+from|truncate|merge\\s+into)\\M'",
    "     and has_function_privilege(r.oid, p.oid, 'execute');",
    '  if v_ecr <> 0 then',
    "    raise exception 'Controle C nils_passerelle : fonctions ecrivantes executables = % (attendu 0)', v_ecr;",
    '  end if;',
    '',
    '  -- 5b. Controle §1.5 sur nils_deploiement_fz (exception nommee : net._http_response, net.http_request_queue)',
    "  select * into r from pg_roles where rolname = 'nils_deploiement_fz';",
    '  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolreplication or r.rolinherit then',
    "    raise exception 'Controle §1.5 nils_deploiement_fz : attributs invalides';",
    '  end if;',
    '  select count(*) into v_app from pg_auth_members m where m.member = r.oid;',
    '  if v_app <> 0 then',
    "    raise exception 'Controle §1.5 nils_deploiement_fz : appartenances = % (attendu 0)', v_app;",
    '  end if;',
    '  select count(*) into v_bad',
    '    from pg_class c join pg_namespace n on n.oid = c.relnamespace',
    "   where c.relkind in ('r','p','v','m','f')",
    "     and n.nspname <> 'nils_consultation'",
    "     and not (n.nspname = 'net' and c.relname in ('_http_response', 'http_request_queue'))",
    "     and (has_table_privilege(r.oid, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')",
    "          or has_any_column_privilege(r.oid, c.oid, 'INSERT,UPDATE,REFERENCES'));",
    '  if v_bad <> 0 then',
    "    raise exception 'Controle §1.5 nils_deploiement_fz : privilege ecriture hors nils_consultation (%)', v_bad;",
    '  end if;',
    '  if exists (',
    '    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace',
    "     where n.nspname = 'nils_consultation' and c.relname = 'comptes_alpha'",
    "       and (has_table_privilege(r.oid, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')",
    "            or has_any_column_privilege(r.oid, c.oid, 'INSERT,UPDATE,REFERENCES'))",
    '  ) then',
    "    raise exception 'Controle §1.5 nils_deploiement_fz : ecriture possible sur comptes_alpha';",
    '  end if;',
    '  select count(*) into v_ecr',
    '    from pg_proc p join pg_namespace n on n.oid = p.pronamespace',
    "   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)",
    `     and n.nspname !~ '^pg_' and n.nspname not in (${SCHEMAS_SYSTEME_SQL},'nils_consultation')`,
    "     and p.prosrc ~* '\\m(insert\\s+into|update\\s+\\S+\\s+set|delete\\s+from|truncate|merge\\s+into)\\M'",
    "     and has_function_privilege(r.oid, p.oid, 'execute');",
    '  if v_ecr <> 0 then',
    "    raise exception 'Controle §1.5 nils_deploiement_fz : fonctions ecrivantes executables hors schema = %', v_ecr;",
    '  end if;',
    '  if exists (',
    '    select 1 from pg_namespace n',
    "     where n.nspname <> 'nils_consultation' and has_schema_privilege(r.oid, n.oid, 'CREATE')",
    '  ) then',
    "    raise exception 'Controle §1.5 nils_deploiement_fz : CREATE hors nils_consultation';",
    '  end if;',
    '  if exists (select 1 from pg_namespace where nspowner = r.oid)',
    "     or exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relowner = r.oid)",
    "     or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proowner = r.oid and n.nspname <> 'nils_consultation') then",
    "    raise exception 'Controle §1.5 nils_deploiement_fz : propriete inattendue';",
    '  end if;',
    'end $$;'
  ].join('\n');
}

function buildBlocPorteDernierFz() {
  return [
    '-- =====================================================================================================',
    '-- 6. Verification finale de la porte (EN DERNIER : passe la transaction en lecture seule, §1.1)',
    '--    Remplacer <MON_COMPTE> et <MA_FICHE> dans l editeur seulement.',
    '-- =====================================================================================================',
    'do $$',
    'declare',
    '  v_res jsonb;',
    'begin',
    "  v_res := nils_consultation.consulter('<MON_COMPTE>'::uuid, 'identite', '{}'::jsonb);",
    "  if coalesce((v_res->>'ok')::boolean, false) is not true then",
    "    raise exception 'Verification porte identite en echec : %', v_res;",
    '  end if;',
    "  if (v_res->'resultat'->>'joueur_id') is distinct from '<MA_FICHE>' then",
    "    raise exception 'Verification porte identite : joueur_id attendu <MA_FICHE>, recu %', v_res->'resultat'->>'joueur_id';",
    '  end if;',
    'end $$;'
  ].join('\n');
}

function buildAlphaFz(variante) {
  const src01c = variante === 'A'
    ? path.join(DEPOT_MIG, '20261204_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql')
    : path.join(RELEVE_DIR, '20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql');
  const src01v12 = path.join(IDENT_MIG, '20261204_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql');
  const src02 = path.join(RELEVE_SQL, '02_fanzone_inscription.sql');

  const parts = [
    `-- =====================================================================================================`,
    `-- NILS ENGINE — Installation Alpha FanZone, variante ${variante} (CONTRAT_ALPHA §1.1)`,
    `-- Assemble par engine\\alpha\\bases\\assembler_bases.js. Aucun mot de passe, aucune valeur reelle.`,
    `-- Reperes a remplacer dans l editeur seulement : <MON_COMPTE>, <MA_FICHE>.`,
    `-- =====================================================================================================`,
    'begin;',
    '',
    readSourceStripped(src01c),
    '',
    readSourceStripped(src01v12),
    '',
    buildBlocRoleDeploiementFz(),
    '',
    '-- =====================================================================================================',
    '-- 4. Inscription du seul compte Alpha (releve_prod\\sql\\02_fanzone_inscription.sql)',
    '-- =====================================================================================================',
    readSourceStripped(src02),
    '',
    buildBlocControlesFz(),
    '',
    buildBlocPorteDernierFz(),
    '',
    'commit;',
    ''
  ];
  return parts.join('\n');
}

function buildBlocRoleDeploiementEos() {
  return [
    '-- =====================================================================================================',
    '-- 4. Role de deploiement EOS et transfert de propriete du schema engine (CONTRAT_ALPHA §1.2, §1.4)',
    '-- =====================================================================================================',
    'do $$',
    'begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then",
    "    raise exception 'Installation arretee : role nils_deploiement_eos deja present';",
    '  end if;',
    'end $$;',
    '',
    'create role nils_deploiement_eos login noinherit nocreatedb nocreaterole noreplication connection limit 3;',
    "alter role nils_deploiement_eos set statement_timeout = '30s';",
    "alter role nils_deploiement_eos set lock_timeout = '5s';",
    "alter role nils_deploiement_eos set idle_in_transaction_session_timeout = '30s';",
    'grant nils_deploiement_eos to postgres with set true, inherit true;',
    'alter default privileges for role nils_deploiement_eos revoke execute on functions from public;',
    '',
    'alter schema engine owner to nils_deploiement_eos;',
    'do $$',
    'declare',
    '  r record;',
    'begin',
    '  for r in',
    '    select c.relname',
    '      from pg_class c join pg_namespace n on n.oid = c.relnamespace',
    "     where n.nspname = 'engine' and c.relkind in ('r','p','v','m','f')",
    '     order by c.relname',
    '  loop',
    "    execute format('alter table engine.%I owner to nils_deploiement_eos', r.relname);",
    '  end loop;',
    '  for r in',
    '    select p.oid::regprocedure as sig',
    '      from pg_proc p join pg_namespace n on n.oid = p.pronamespace',
    "     where n.nspname = 'engine'",
    '     order by p.oid::regprocedure::text',
    '  loop',
    "    execute format('alter function %s owner to nils_deploiement_eos', r.sig);",
    '  end loop;',
    'end $$;'
  ].join('\n');
}

function buildBlocControlesEos() {
  return [
    '-- =====================================================================================================',
    '-- 6. Controles bloquants (CONTRAT_ALPHA §1.5 : nils_engine et nils_deploiement_eos)',
    '-- =====================================================================================================',
    'do $$',
    'declare',
    '  r record;',
    '  v_app bigint;',
    '  v_ecr bigint;',
    '  v_bad bigint;',
    'begin',
    '  -- 6a. Controle C sur nils_engine',
    "  select * into r from pg_roles where rolname = 'nils_engine';",
    '  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolinherit then',
    "    raise exception 'Controle C nils_engine : attributs invalides';",
    '  end if;',
    '  select count(*) into v_app from pg_auth_members m where m.member = r.oid;',
    '  if v_app <> 0 then',
    "    raise exception 'Controle C nils_engine : appartenances = % (attendu 0)', v_app;",
    '  end if;',
    '  select count(*) into v_ecr',
    '    from pg_proc p join pg_namespace n on n.oid = p.pronamespace',
    "   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)",
    `     and n.nspname !~ '^pg_' and n.nspname not in (${SCHEMAS_SYSTEME_SQL},'nils_consultation')`,
    "     and p.prosrc ~* '\\m(insert\\s+into|update\\s+\\S+\\s+set|delete\\s+from|truncate|merge\\s+into)\\M'",
    "     and has_function_privilege(r.oid, p.oid, 'execute');",
    '  if v_ecr <> 0 then',
    "    raise exception 'Controle C nils_engine : fonctions ecrivantes executables = % (attendu 0)', v_ecr;",
    '  end if;',
    '',
    '  -- 6b. Controle §1.5 sur nils_deploiement_eos (aucune exception net sur EOS)',
    "  select * into r from pg_roles where rolname = 'nils_deploiement_eos';",
    '  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolreplication or r.rolinherit then',
    "    raise exception 'Controle §1.5 nils_deploiement_eos : attributs invalides';",
    '  end if;',
    '  select count(*) into v_app from pg_auth_members m where m.member = r.oid;',
    '  if v_app <> 0 then',
    "    raise exception 'Controle §1.5 nils_deploiement_eos : appartenances = % (attendu 0)', v_app;",
    '  end if;',
    '  select count(*) into v_bad',
    '    from pg_class c join pg_namespace n on n.oid = c.relnamespace',
    "   where c.relkind in ('r','p','v','m','f')",
    "     and n.nspname <> 'engine'",
    "     and (has_table_privilege(r.oid, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')",
    "          or has_any_column_privilege(r.oid, c.oid, 'INSERT,UPDATE,REFERENCES'));",
    '  if v_bad <> 0 then',
    "    raise exception 'Controle §1.5 nils_deploiement_eos : privilege ecriture hors engine (%)', v_bad;",
    '  end if;',
    '  select count(*) into v_ecr',
    '    from pg_proc p join pg_namespace n on n.oid = p.pronamespace',
    "   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)",
    `     and n.nspname !~ '^pg_' and n.nspname not in (${SCHEMAS_SYSTEME_SQL},'engine')`,
    "     and p.prosrc ~* '\\m(insert\\s+into|update\\s+\\S+\\s+set|delete\\s+from|truncate|merge\\s+into)\\M'",
    "     and has_function_privilege(r.oid, p.oid, 'execute');",
    '  if v_ecr <> 0 then',
    "    raise exception 'Controle §1.5 nils_deploiement_eos : fonctions ecrivantes executables hors engine = %', v_ecr;",
    '  end if;',
    '  if exists (',
    '    select 1 from pg_namespace n',
    "     where n.nspname <> 'engine' and has_schema_privilege(r.oid, n.oid, 'CREATE')",
    '  ) then',
    "    raise exception 'Controle §1.5 nils_deploiement_eos : CREATE hors engine';",
    '  end if;',
    "  if not exists (select 1 from pg_namespace where nspname = 'engine' and nspowner = r.oid) then",
    "    raise exception 'Controle §1.5 nils_deploiement_eos : schema engine non detenu par nils_deploiement_eos';",
    '  end if;',
    "  if exists (select 1 from pg_namespace where nspowner = r.oid and nspname <> 'engine')",
    "     or exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relowner = r.oid and n.nspname <> 'engine')",
    "     or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proowner = r.oid and n.nspname <> 'engine') then",
    "    raise exception 'Controle §1.5 nils_deploiement_eos : propriete inattendue hors engine';",
    '  end if;',
    "  if not exists (select 1 from engine.parametres where cle = 'conducteur_comptes') then",
    "    raise exception 'Controle §1.5 EOS : conducteur_comptes absent';",
    '  end if;',
    'end $$;'
  ].join('\n');
}

function buildAlphaEos() {
  const src02 = path.join(DEPOT_MIG, '20261204_02_eos_engine_NON_APPLIQUEE.sql');
  const src03v12 = path.join(IDENT_MIG, '20261204_03_eos_engine_orchestration_tours_v1_2_NON_APPLIQUEE.sql');
  const src02d = path.join(RELEVE_DIR, '20261204_02d_eos_definer_sans_public_NON_APPLIQUEE.sql');

  const parts = [
    '-- =====================================================================================================',
    '-- NILS ENGINE — Installation Alpha EOS (CONTRAT_ALPHA §1.2)',
    '-- Assemble par engine\\alpha\\bases\\assembler_bases.js. Aucun mot de passe, aucune valeur reelle.',
    '-- Les tarifs ne sont plus saisis ici (inseres ensuite par POSEIDON via pg_alpha ajuster).',
    '-- Repere a remplacer dans l editeur seulement : <MON_COMPTE>.',
    '-- =====================================================================================================',
    'begin;',
    '',
    readSourceStripped(src02),
    '',
    readSourceStripped(src03v12),
    '',
    readSourceStripped(src02d),
    '',
    buildBlocRoleDeploiementEos(),
    '',
    '-- =====================================================================================================',
    '-- 5. Inscription conducteur_comptes (seule insertion : tarifs poses ensuite via pg_alpha ajuster)',
    '-- =====================================================================================================',
    "insert into engine.parametres (cle, valeur) values ('conducteur_comptes', jsonb_build_array('<MON_COMPTE>'));",
    '',
    buildBlocControlesEos(),
    '',
    'commit;',
    ''
  ];
  return parts.join('\n');
}

function buildAlphaFzCoupure() {
  const src90 = path.join(RELEVE_SQL, '90_fanzone_coupure.sql');
  return [
    '-- =====================================================================================================',
    '-- NILS ENGINE — Coupure Alpha FanZone (CONTRAT_ALPHA §1.6) : nologin + arret sessions, rien efface.',
    '-- =====================================================================================================',
    'begin;',
    '',
    readSourceStripped(src90),
    '',
    '-- Coupure du role de deploiement FanZone',
    'do $$ begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then",
    "    execute 'alter role nils_deploiement_fz nologin';",
    "    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_fz';",
    '  end if;',
    'end $$;',
    '',
    'commit;',
    ''
  ].join('\n');
}

function buildAlphaEosCoupure() {
  const src91 = path.join(RELEVE_SQL, '91_eos_coupure.sql');
  return [
    '-- =====================================================================================================',
    '-- NILS ENGINE — Coupure Alpha EOS (CONTRAT_ALPHA §1.6) : nologin + arret sessions, rien efface.',
    '-- =====================================================================================================',
    'begin;',
    '',
    readSourceStripped(src91),
    '',
    '-- Coupure du role de deploiement EOS',
    'do $$ begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then",
    "    execute 'alter role nils_deploiement_eos nologin';",
    "    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_eos';",
    '  end if;',
    'end $$;',
    '',
    'commit;',
    ''
  ].join('\n');
}

function buildAlphaFzRetour() {
  const src01b = path.join(DEPOT_MIG, '20261204_01b_fanzone_nils_consultation_RETOUR.sql');
  return [
    '-- =====================================================================================================',
    '-- NILS ENGINE — Retour Alpha FanZone (CONTRAT_ALPHA §1.6) : DESTRUCTIF pour la porte et comptes_alpha.',
    '-- Ne touche pas a 01c (retour existant separe sur regression seulement).',
    '-- =====================================================================================================',
    'begin;',
    '',
    'do $$ begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_passerelle') then",
    "    execute 'alter role nils_passerelle nologin';",
    "    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_passerelle';",
    '  end if;',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then",
    "    execute 'alter role nils_deploiement_fz nologin';",
    "    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_fz';",
    '  end if;',
    'end $$;',
    '',
    readSourceStripped(src01b),
    '',
    'do $$ begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then",
    "    execute 'revoke nils_deploiement_fz from postgres';",
    "    execute 'drop owned by nils_deploiement_fz';",
    "    execute 'drop role nils_deploiement_fz';",
    '  end if;',
    'end $$;',
    '',
    'commit;',
    ''
  ].join('\n');
}

function buildAlphaEosRetour() {
  const src03b = path.join(IDENT_MIG, '20261204_03b_eos_engine_orchestration_tours_v1_2_RETOUR.sql');
  const src02c = path.join(DEPOT_MIG, '20261204_02c_eos_engine_DESTRUCTION_RETOUR.sql');
  return [
    '-- =====================================================================================================',
    '-- NILS ENGINE — Retour Alpha EOS (CONTRAT_ALPHA §1.6) : DESTRUCTIF ET IRREVERSIBLE (accord distinct).',
    '-- Ne touche pas a 02d (retour existant separe sur regression seulement).',
    '-- =====================================================================================================',
    'begin;',
    '',
    'do $$ begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_engine') then",
    "    execute 'alter role nils_engine nologin';",
    "    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_engine';",
    '  end if;',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then",
    "    execute 'alter role nils_deploiement_eos nologin';",
    "    perform pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_deploiement_eos';",
    '  end if;',
    'end $$;',
    '',
    readSourceStripped(src03b),
    '',
    readSourceStripped(src02c),
    '',
    'do $$ begin',
    "  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_eos') then",
    "    execute 'revoke nils_deploiement_eos from postgres';",
    "    execute 'drop owned by nils_deploiement_eos';",
    "    execute 'drop role nils_deploiement_eos';",
    '  end if;',
    'end $$;',
    '',
    'commit;',
    ''
  ].join('\n');
}

function assembleAll(targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });
  const files = [
    ['ALPHA_FZ_A.sql', buildAlphaFz('A')],
    ['ALPHA_FZ_B.sql', buildAlphaFz('B')],
    ['ALPHA_EOS.sql', buildAlphaEos()],
    ['ALPHA_FZ_COUPURE.sql', buildAlphaFzCoupure()],
    ['ALPHA_EOS_COUPURE.sql', buildAlphaEosCoupure()],
    ['ALPHA_FZ_RETOUR.sql', buildAlphaFzRetour()],
    ['ALPHA_EOS_RETOUR.sql', buildAlphaEosRetour()]
  ];

  const hashes = [];
  for (const [name, content] of files) {
    const outPath = path.join(targetDir, name);
    const buf = Buffer.from(content, 'utf8');
    fs.writeFileSync(outPath, buf);
    hashes.push(`${sha256Buffer(buf)}  ${name}`);
  }

  const empContent = [
    '# Empreintes SHA-256 des fichiers produits par engine\\alpha\\bases\\assembler_bases.js',
    '# (seuls les fichiers produits sont empreintes ; aucune comparaison aux sources)',
    ...hashes,
    ''
  ].join('\n');
  fs.writeFileSync(path.join(targetDir, 'EMPREINTES_BASES.txt'), Buffer.from(empContent, 'utf8'));
  return hashes;
}

if (require.main === module) {
  const hashes = assembleAll(OUT_DIR);
  for (const line of hashes) {
    process.stdout.write(line + '\n');
  }
}

module.exports = { assembleAll, FONCTIONS_MODE_L, readSourceStripped };
