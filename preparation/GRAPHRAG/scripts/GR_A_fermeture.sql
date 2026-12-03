-- GR_A_fermeture (PROPOSE, separe) : lot A du graphe EOS, EOS RECETTE seulement (GO GR-A, D-230). Genere par generer_GR_A.ps1 : ne pas modifier a la main.
-- Etat initial L-1 integre : oui. Role du connecteur etabli (B-b) : oui.
-- A executer par Kris (postgres) dans l'editeur SQL, en un seul passage, apres qualification.
begin isolation level repeatable read;
set local lock_timeout = '5s';
set local statement_timeout = '300s';
set local search_path = public;
set local standard_conforming_strings = on;
-- G0 : parametres L-1 integres
do $nils_g0$
begin
  if not true then
    raise exception 'GR-A G0 : etat initial L-1 non integre (GR_A_etat_L1.json). Arret, rien n''a ete modifie.';
  end if;
end
$nils_g0$;

-- G0b : role du connecteur de C8 etabli (B-b)
do $nils_g0b$
begin
  if not true then
    raise exception 'GR-A G0b : role du connecteur de C8 non etabli (B-b, role_c8 vide). Arret, rien n''a ete modifie.';
  end if;
end
$nils_g0b$;

-- G1 : recette, identite EOS (convention de ROLES_EOS_RECETTE.sql), executant, version, role du connecteur
do $nils_g1$
declare v_ok boolean; r record;
begin
  if pg_catalog.to_regclass('public.nils_environnement_recette') is null then
    raise exception 'GR-A G1 : marqueur de recette absent. Arret.';
  end if;
  execute 'select exists (select 1 from public.nils_environnement_recette)' into v_ok;
  if not v_ok then raise exception 'GR-A G1 : marqueur de recette vide ou illisible. Arret.'; end if;
  if pg_catalog.to_regclass('supervision.ia_tarifs') is null or pg_catalog.to_regclass('public.nils_lecture_contexte') is not null then
    raise exception 'GR-A G1 : ce projet n''a pas l''identite d''EOS. Arret.';
  end if;
  if current_user <> 'postgres' then raise exception 'GR-A G1 : execution attendue en tant que postgres.'; end if;
  if current_setting('server_version_num')::int < 130000 then raise exception 'GR-A G1 : version de PostgreSQL non prevue.'; end if;
  select rolsuper, rolbypassrls into r from pg_roles where rolname = 'n8n_recette_eos';
  if not found then raise exception 'GR-A G1 : role du connecteur absent.'; end if;
  if r.rolsuper or r.rolbypassrls or pg_has_role('n8n_recette_eos', 'postgres', 'member')
     or (exists (select 1 from pg_roles where rolname = 'service_role') and pg_has_role('n8n_recette_eos', 'service_role', 'member')) then
    raise exception 'GR-A G1 : role du connecteur trop puissant (B-b).';
  end if;
  if not exists (select 1 from pg_roles where rolname = 'nils_poseidon_lecture') then raise exception 'GR-A G1 : role de lecture absent.'; end if;
  if pg_catalog.to_regclass('public.kg_reglage') is null or pg_catalog.to_regclass('public.nils_orch_etat') is null then
    raise exception 'GR-A G1 : table preexistante attendue absente.';
  end if;
end
$nils_g1$;
-- PROPOSE : ni qualifie ni inclus dans l'essai. Repli seulement si GR_A_retrait refuse, apres depublication de C8.
-- Ne retire que SELECT et EXECUTE donnes par le lot au role du connecteur. Aucune ligne, table, fonction ni politique
-- n'est supprimee ; le role de lecture garde ses droits. Rejouable.
-- F1 : le lot A est present
do $nils_f1$
declare x text;
begin
  foreach x in array array['kg_noeud', 'kg_lien', 'kg_exercice', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[] loop
    if to_regclass('public.' || x) is null then raise exception 'GR-A fermeture : table % absente. Arret.', x; end if;
  end loop;
  foreach x in array array['public.kg_niveau(text, text, numeric)', 'public.kg_classer_exercices(text, text, text, numeric, text[])', 'public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])']::text[] loop
    if to_regprocedure(x) is null then raise exception 'GR-A fermeture : fonction % absente. Arret.', x; end if;
  end loop;
  if coalesce(obj_description(to_regclass('public.kg_lien'), 'pg_class'), '') not like '%"lot": "GR-A"%' then raise exception 'GR-A fermeture : trace d''installation absente. Arret.'; end if;
end
$nils_f1$;
-- Photographie interne des objets a laisser intacts (aucune valeur affichee ; isolation repeatable read)
create temp table gr_a_fermeture_avant (cle text primary key, valeur text) on commit drop;
insert into gr_a_fermeture_avant values ('kg_reglage', (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))));
insert into gr_a_fermeture_avant values ('nils_orch_etat', (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))));

revoke execute on function public.kg_niveau(text, text, numeric) from n8n_recette_eos;
revoke execute on function public.kg_classer_exercices(text, text, text, numeric, text[]) from n8n_recette_eos;
revoke execute on function public.kg_consulter(text, text, text[], text[], text, text, numeric, text[]) from n8n_recette_eos;
revoke select on table public.kg_noeud from n8n_recette_eos;
revoke select on table public.kg_lien from n8n_recette_eos;
revoke select on table public.kg_exercice from n8n_recette_eos;
revoke select on table public.kg_essai from n8n_recette_eos;
revoke select on table public.kg_declaration from n8n_recette_eos;
revoke select on table public.kg_poids_version from n8n_recette_eos;
revoke select on table public.kg_poids from n8n_recette_eos;
revoke select on table public.nils_reglages from n8n_recette_eos;

-- F2 : droits effectifs fermes ; tout ecart leve une exception
do $nils_f2$
declare x text;
begin
  foreach x in array array['kg_noeud', 'kg_lien', 'kg_exercice', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages', 'kg_historique', 'kg_ontologie', 'conseil_secteurs']::text[] loop
    if has_any_column_privilege('n8n_recette_eos', 'public.' || x, 'SELECT') then raise exception 'GR-A fermeture : le connecteur lit encore %.', x; end if;
  end loop;
  foreach x in array array['public.kg_niveau(text, text, numeric)', 'public.kg_classer_exercices(text, text, text, numeric, text[])', 'public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])']::text[] loop
    if has_function_privilege('n8n_recette_eos', x, 'EXECUTE') then raise exception 'GR-A fermeture : le connecteur execute encore %.', x; end if;
  end loop;
end
$nils_f2$;
do $nils_f3$
begin
  if (select valeur from gr_a_fermeture_avant where cle = 'kg_reglage') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : kg_reglage n''est plus intacte.';
  end if;
  if (select valeur from gr_a_fermeture_avant where cle = 'nils_orch_etat') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : nils_orch_etat n''est plus intacte.';
  end if;
end
$nils_f3$;

commit;
select 'GR_A_fermeture : droits du connecteur fermes' as resultat;
