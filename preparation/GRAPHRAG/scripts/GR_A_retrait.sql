-- GR_A_retrait : lot A du graphe EOS, EOS RECETTE seulement (GO GR-A, D-230). Genere par generer_GR_A.ps1 : ne pas modifier a la main.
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
-- R1 : l'installation presente est exactement celle du lot A, sans ligne inattendue
do $nils_r1$
declare x text;
begin
  foreach x in array array['kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[] loop
    if to_regclass('public.' || x) is null then raise exception 'GR-A retrait : table % absente. Arret.', x; end if;
  end loop;
  -- E-1 : aucune ligne d'objectif_cellule ne doit referencer le graphe (existence seule, aucune valeur lue ni affichee ;
  -- la cle etrangere, sans action a la suppression, ferait de toute facon echouer le retrait entier)
  if exists (select 1 from public.objectif_cellule where question_noeud is not null) then
    raise exception 'GR-A retrait : objectif_cellule reference un noeud du graphe. Arret, table non modifiee.';
  end if;
  -- E-2 : traces d'un chargement NPE
  if exists (select 1 from public.kg_noeud where id like 'SYNTH-NPE-%') then
    raise exception 'GR-A retrait : noeuds SYNTH-NPE presents (chargement s_npe pendant le chantier). Arret.';
  end if;
  if (select count(*) from public.kg_essai) + (select count(*) from public.kg_declaration) + (select count(*) from public.kg_poids)
     + (select count(*) from public.kg_poids_version) + (select count(*) from public.kg_historique) <> 0 then
    raise exception 'GR-A retrait : lignes inattendues (essais, declarations, poids ou historique). Arret.';
  end if;
  if (select count(*) from public.kg_noeud) <> 224 or (select md5(string_agg(concat_ws(chr(31), id, type, coalesce(secteur,''), libelle, statut), chr(10) order by id collate "C")) from public.kg_noeud) is distinct from 'f09a4723edd1ec30a8452d1d43a9e245' then raise exception 'GR-A retrait : kg_noeud differe du lot installe. Arret.'; end if;
  if (select count(*) from public.kg_lien) <> 707 or (select md5(string_agg(concat_ws(chr(31), id::text, source, type, coalesce(cible,''), coalesce(cible_type,''), coalesce(cible_ref,''), trim_scale(poids)::text, coalesce(condition->>'reponse',''), statut), chr(10) order by id)) from public.kg_lien) is distinct from '05ae0ed9e58a8fc9351898dcf2597558' then raise exception 'GR-A retrait : kg_lien differe du lot installe. Arret.'; end if;
  if (select count(*) from public.kg_exercice) <> 83 or (select md5(string_agg(concat_ws(chr(31), noeud_id, consigne, coalesce(dispositif,''), coalesce(materiel_texte,''), difficulte::text, coalesce(duree_min::text,''), coalesce(critere_reussite,''), coalesce(variante_facile,''), coalesce(variante_difficile,''), array_to_string(lieu,','), array_to_string(niveau,','), array_to_string(materiel,',')), chr(10) order by noeud_id collate "C")) from public.kg_exercice) is distinct from '34432b3ccd9aff6030138cb532fcafe6' then raise exception 'GR-A retrait : kg_exercice differe du lot installe. Arret.'; end if;
  if (select count(*) from public.kg_ontologie) <> 1 then raise exception 'GR-A retrait : kg_ontologie differe. Arret.'; end if;
  if (select count(*) from public.nils_reglages) <> 3 or (select count(*) from public.nils_reglages where cle in ('graphe_apprentissage','graphe_secteurs_actifs','graphe_dialogue')) <> 3 then
    raise exception 'GR-A retrait : nils_reglages porte des lignes inattendues. Arret.';
  end if;
  if coalesce(obj_description('public.kg_lien'::regclass, 'pg_class'), '') not like '%"lot": "GR-A"%' then raise exception 'GR-A retrait : trace d''installation absente. Arret.'; end if;
end
$nils_r1$;
create temp table gr_a_trace on commit drop as
  select jsonb_array_elements_text(obj_description('public.kg_lien'::regclass, 'pg_class')::jsonb -> 'secteurs_inseres') as secteur;
do $nils_r1b$
begin
  if exists (select 1 from gr_a_trace where secteur <> all (array['petit_jeu', 'putting']::text[])) then
    raise exception 'GR-A retrait : trace des secteurs inseres hors du lot. Arret.';
  end if;
end
$nils_r1b$;
-- Photographie interne des objets a laisser intacts (aucune valeur affichee ; isolation repeatable read)
create temp table gr_a_retrait_avant (cle text primary key, valeur text) on commit drop;
insert into gr_a_retrait_avant values ('kg_reglage', (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))));
insert into gr_a_retrait_avant values ('nils_orch_etat', (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))));

-- Declencheurs puis fonctions, par signature
drop trigger kg_noeud_doublon on public.kg_noeud;
drop trigger kg_lien_plafond on public.kg_lien;
drop trigger kg_noeud_hist on public.kg_noeud;
drop trigger kg_lien_hist on public.kg_lien;
drop trigger kg_exercice_hist on public.kg_exercice;
drop function public.kg_consulter(text, text, text[], text[], text, text, numeric, text[]);
drop function public.kg_classer_exercices(text, text, text, numeric, text[]);
drop function public.kg_niveau(text, text, numeric);
drop function public.kg_marquer_doublon();
drop function public.kg_controle_plafond();
drop function public.kg_journaliser();
-- Politiques et droits ajoutes sur les tables preexistantes
drop policy kg_noeud_lecture_poseidon on public.kg_noeud;
drop policy kg_noeud_lecture_c8 on public.kg_noeud;
drop policy kg_ontologie_lecture_poseidon on public.kg_ontologie;
-- Tables creees, dans l'ordre des dependances
drop table public.kg_poids;
drop table public.kg_poids_version;
drop table public.kg_declaration;
drop table public.kg_essai;
drop table public.kg_exercice;
drop table public.kg_lien;
drop table public.kg_historique;
drop table public.nils_reglages;
delete from public.kg_noeud;
delete from public.conseil_secteurs c where c.secteur in (select secteur from gr_a_trace);
alter table public.kg_noeud drop column embedding;
alter table public.kg_ontologie drop column types_noeud;
alter table public.kg_ontologie drop column types_lien;
alter table public.kg_ontologie drop column plafonds;
alter table public.kg_ontologie drop column note;
alter table public.kg_ontologie drop column decide_par;
alter table public.kg_ontologie drop column decide_le;
-- Droits et RLS anterieurs (L-1) ; service_role et les autres roles ne sont pas touches
revoke select on table public.kg_noeud from n8n_recette_eos;
revoke select on table public.kg_ontologie from n8n_recette_eos;

-- R2 : retour constate a l'etat initial (L-1)
do $nils_r2$
declare r record; v text[]; v_n bigint; x text;
begin
  foreach x in array array['kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages', 'kg_lien_id_seq', 'kg_historique_id_seq', 'kg_essai_id_seq', 'kg_declaration_id_seq', 'kg_lien_source', 'kg_lien_cible', 'kg_lien_unique', 'kg_essai_membre', 'kg_declaration_membre', 'kg_poids_une_seule_active']::text[] loop
    if to_regclass('public.' || x) is not null then raise exception 'GR-A etat : objet % deja present.', x; end if;
  end loop;
  if exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kg\_%') then raise exception 'GR-A etat : fonction kg_* deja presente.'; end if;
  -- kg_ontologie : etat releve en L-1
  select c.oid, c.relrowsecurity, c.relforcerowsecurity, pg_get_userbyid(c.relowner) as prop, c.relacl, c.relowner into r
    from pg_class c where c.oid = to_regclass('public.kg_ontologie') and c.relkind = 'r';
  if not found then raise exception 'GR-A etat : table kg_ontologie absente.'; end if;
  if r.prop <> 'postgres' or r.relrowsecurity <> true or r.relforcerowsecurity then raise exception 'GR-A etat : kg_ontologie, proprietaire ou RLS inattendu.'; end if;
  select coalesce(array_agg(a.attname || ':' || t.typname || case when t.typname = 'vector' then '(' || a.atttypmod || ')' else '' end || ':' || a.attnotnull::int), '{}') into v
    from pg_attribute a join pg_type t on t.oid = a.atttypid where a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped;
  if not (v @> array['version:int4:1']::text[] and v <@ array['version:int4:1']::text[]) then raise exception 'GR-A etat : kg_ontologie, colonnes differentes de L-1.'; end if;
  select coalesce(array_agg(k.conname || '|' || pg_get_constraintdef(k.oid)), '{}') into v from pg_constraint k where k.conrelid = r.oid and k.contype <> 'n';
  if not (v @> array['kg_ontologie_pkey|PRIMARY KEY (version)']::text[] and v <@ array['kg_ontologie_pkey|PRIMARY KEY (version)']::text[]) then raise exception 'GR-A etat : kg_ontologie, contraintes differentes de L-1.'; end if;
  select coalesce(array_agg(i.relname::text), '{}') into v from pg_index ix join pg_class i on i.oid = ix.indexrelid
    where ix.indrelid = r.oid and not exists (select 1 from pg_constraint k where k.conindid = ix.indexrelid and k.conrelid = r.oid);
  if not (v @> array[]::text[] and v <@ array[]::text[]) then raise exception 'GR-A etat : kg_ontologie, index differents de L-1.'; end if;
  select coalesce(array_agg(p.polname::text), '{}') into v from pg_policy p where p.polrelid = r.oid;
  if not (v @> array[]::text[] and v <@ array[]::text[]) then raise exception 'GR-A etat : kg_ontologie, politiques differentes de L-1.'; end if;
  select coalesce(array_agg(case when a.grantee = 0 then 'PUBLIC' else g.rolname::text end || ':' || a.privilege_type || case when a.is_grantable then '*' else '' end), '{}') into v
    from aclexplode(coalesce(r.relacl, acldefault('r', r.relowner))) a left join pg_roles g on g.oid = a.grantee
    where a.grantee = 0 or g.rolname in ('anon', 'authenticated', 'nils_poseidon_lecture', 'n8n_recette_eos');
  if not (v @> array['nils_poseidon_lecture:SELECT']::text[] and v <@ array['nils_poseidon_lecture:SELECT']::text[]) then raise exception 'GR-A etat : kg_ontologie, droits differents de L-1.'; end if;
  if exists (select 1 from pg_attribute a where a.attrelid = r.oid and a.attacl is not null) then raise exception 'GR-A etat : kg_ontologie, droits de colonne non prevus.'; end if;
  if exists (select 1 from pg_trigger g where g.tgrelid = r.oid and not g.tgisinternal) then raise exception 'GR-A etat : kg_ontologie, declencheur non prevu.'; end if;
  -- kg_noeud : etat releve en L-1
  select c.oid, c.relrowsecurity, c.relforcerowsecurity, pg_get_userbyid(c.relowner) as prop, c.relacl, c.relowner into r
    from pg_class c where c.oid = to_regclass('public.kg_noeud') and c.relkind = 'r';
  if not found then raise exception 'GR-A etat : table kg_noeud absente.'; end if;
  if r.prop <> 'postgres' or r.relrowsecurity <> true or r.relforcerowsecurity then raise exception 'GR-A etat : kg_noeud, proprietaire ou RLS inattendu.'; end if;
  select coalesce(array_agg(a.attname || ':' || t.typname || case when t.typname = 'vector' then '(' || a.atttypmod || ')' else '' end || ':' || a.attnotnull::int), '{}') into v
    from pg_attribute a join pg_type t on t.oid = a.atttypid where a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped;
  if not (v @> array['id:text:1', 'type:text:1', 'secteur:text:0', 'libelle:text:1', 'description:text:0', 'attributs:jsonb:1', 'statut:text:1', 'version:int4:1', 'ontologie_version:int4:1', 'propose_par:text:1', 'origine:jsonb:0', 'valide_par:text:0', 'valide_le:timestamptz:0', 'doublon_de:text:0', 'similarite_doublon:numeric:0', 'cree_le:timestamptz:1', 'maj_le:timestamptz:1']::text[] and v <@ array['id:text:1', 'type:text:1', 'secteur:text:0', 'libelle:text:1', 'description:text:0', 'attributs:jsonb:1', 'statut:text:1', 'version:int4:1', 'ontologie_version:int4:1', 'propose_par:text:1', 'origine:jsonb:0', 'valide_par:text:0', 'valide_le:timestamptz:0', 'doublon_de:text:0', 'similarite_doublon:numeric:0', 'cree_le:timestamptz:1', 'maj_le:timestamptz:1']::text[]) then raise exception 'GR-A etat : kg_noeud, colonnes differentes de L-1.'; end if;
  select coalesce(array_agg(k.conname || '|' || pg_get_constraintdef(k.oid)), '{}') into v from pg_constraint k where k.conrelid = r.oid and k.contype <> 'n';
  if not (v @> array['kg_noeud_pkey|PRIMARY KEY (id)', 'kg_noeud_check|CHECK (((statut <> ''valide''::text) OR (valide_par IS NOT NULL)))', 'kg_noeud_statut_check|CHECK ((statut = ANY (ARRAY[''propose''::text, ''valide''::text, ''retire''::text])))', 'kg_noeud_type_check|CHECK ((type = ANY (ARRAY[''symptome''::text, ''cause''::text, ''question''::text, ''levier''::text, ''famille''::text, ''exercice''::text])))', 'kg_noeud_doublon_de_fkey|FOREIGN KEY (doublon_de) REFERENCES kg_noeud(id)', 'kg_noeud_ontologie_version_fkey|FOREIGN KEY (ontologie_version) REFERENCES kg_ontologie(version)', 'kg_noeud_secteur_fkey|FOREIGN KEY (secteur) REFERENCES conseil_secteurs(secteur)']::text[] and v <@ array['kg_noeud_pkey|PRIMARY KEY (id)', 'kg_noeud_check|CHECK (((statut <> ''valide''::text) OR (valide_par IS NOT NULL)))', 'kg_noeud_statut_check|CHECK ((statut = ANY (ARRAY[''propose''::text, ''valide''::text, ''retire''::text])))', 'kg_noeud_type_check|CHECK ((type = ANY (ARRAY[''symptome''::text, ''cause''::text, ''question''::text, ''levier''::text, ''famille''::text, ''exercice''::text])))', 'kg_noeud_doublon_de_fkey|FOREIGN KEY (doublon_de) REFERENCES kg_noeud(id)', 'kg_noeud_ontologie_version_fkey|FOREIGN KEY (ontologie_version) REFERENCES kg_ontologie(version)', 'kg_noeud_secteur_fkey|FOREIGN KEY (secteur) REFERENCES conseil_secteurs(secteur)']::text[]) then raise exception 'GR-A etat : kg_noeud, contraintes differentes de L-1.'; end if;
  select coalesce(array_agg(i.relname::text), '{}') into v from pg_index ix join pg_class i on i.oid = ix.indexrelid
    where ix.indrelid = r.oid and not exists (select 1 from pg_constraint k where k.conindid = ix.indexrelid and k.conrelid = r.oid);
  if not (v @> array['kg_noeud_type_secteur']::text[] and v <@ array['kg_noeud_type_secteur']::text[]) then raise exception 'GR-A etat : kg_noeud, index differents de L-1.'; end if;
  select coalesce(array_agg(p.polname::text), '{}') into v from pg_policy p where p.polrelid = r.oid;
  if not (v @> array[]::text[] and v <@ array[]::text[]) then raise exception 'GR-A etat : kg_noeud, politiques differentes de L-1.'; end if;
  select coalesce(array_agg(case when a.grantee = 0 then 'PUBLIC' else g.rolname::text end || ':' || a.privilege_type || case when a.is_grantable then '*' else '' end), '{}') into v
    from aclexplode(coalesce(r.relacl, acldefault('r', r.relowner))) a left join pg_roles g on g.oid = a.grantee
    where a.grantee = 0 or g.rolname in ('anon', 'authenticated', 'nils_poseidon_lecture', 'n8n_recette_eos');
  if not (v @> array['nils_poseidon_lecture:SELECT']::text[] and v <@ array['nils_poseidon_lecture:SELECT']::text[]) then raise exception 'GR-A etat : kg_noeud, droits differents de L-1.'; end if;
  if exists (select 1 from pg_attribute a where a.attrelid = r.oid and a.attacl is not null) then raise exception 'GR-A etat : kg_noeud, droits de colonne non prevus.'; end if;
  if exists (select 1 from pg_trigger g where g.tgrelid = r.oid and not g.tgisinternal) then raise exception 'GR-A etat : kg_noeud, declencheur non prevu.'; end if;
  select count(*) into v_n from public.kg_noeud;
  if v_n <> 0 then raise exception 'GR-A etat : kg_noeud non vide.'; end if;
  select count(*) into v_n from public.kg_ontologie;
  if v_n <> 1 or not exists (select 1 from public.kg_ontologie where version = 1) then raise exception 'GR-A etat : contenu de kg_ontologie inattendu.'; end if;
  select coalesce(array_agg(a.attname || ':' || t.typname || ':' || a.attnotnull::int), '{}') into v
    from pg_attribute a join pg_type t on t.oid = a.atttypid where a.attrelid = to_regclass('public.conseil_secteurs') and a.attnum > 0 and not a.attisdropped;
  if not (v @> array['secteur:text:1']::text[] and v <@ array['secteur:text:1']::text[]) then raise exception 'GR-A etat : conseil_secteurs, colonnes differentes de L-1.'; end if;
  if not exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0]
      where i.indrelid = to_regclass('public.conseil_secteurs') and i.indisunique and i.indnkeyatts = 1 and i.indpred is null and a.attname = 'secteur') then
    raise exception 'GR-A etat : conseil_secteurs.secteur sans unicite.';
  end if;
  if exists (select 1 from pg_attribute a where a.attrelid = to_regclass('public.conseil_secteurs') and a.attnum > 0 and not a.attisdropped
      and a.attname <> 'secteur' and a.attnotnull and not a.atthasdef and a.attidentity = '') then
    raise exception 'GR-A etat : conseil_secteurs porte une autre colonne obligatoire.';
  end if;
  if not exists (select 1 from pg_extension e where e.extname = 'vector' and e.extnamespace = to_regnamespace('extensions')) then
    raise exception 'GR-A etat : extension vector absente du schema attendu (aucune extension n''est creee).';
  end if;
  -- E-1 : cles etrangeres posees par d'autres tables que kg_noeud sur les tables completees (catalogue seul)
  select coalesce(array_agg(k.relnamespace::regnamespace::text || '.' || k.relname || '|' || c.conname || '|' || f.relname || '|' || c.confdeltype::text || c.confupdtype::text), '{}') into v
    from pg_constraint c join pg_class k on k.oid = c.conrelid join pg_class f on f.oid = c.confrelid
    where c.contype = 'f' and c.confrelid in (to_regclass('public.kg_noeud'), to_regclass('public.kg_ontologie'), to_regclass('public.conseil_secteurs'))
      and c.conrelid <> to_regclass('public.kg_noeud');
  if not (v @> array['public.objectif_cellule|objectif_cellule_question_noeud_fkey|kg_noeud|aa']::text[] and v <@ array['public.objectif_cellule|objectif_cellule_question_noeud_fkey|kg_noeud|aa']::text[]) then raise exception 'GR-A etat : cles etrangeres referentes differentes de L-1.'; end if;
  if not exists (select 1 from pg_trigger g where g.tgrelid = to_regclass('public.objectif_cellule') and g.tgname = 'objectif_cellule_controle_t' and not g.tgisinternal) then
    raise exception 'GR-A etat : declencheur de controle d''objectif_cellule absent.';
  end if;
end
$nils_r2$;

do $nils_r3$
begin
  if (select valeur from gr_a_retrait_avant where cle = 'kg_reglage') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : kg_reglage n''est plus intacte.';
  end if;
  if (select valeur from gr_a_retrait_avant where cle = 'nils_orch_etat') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : nils_orch_etat n''est plus intacte.';
  end if;
end
$nils_r3$;

commit;
select 'GR_A_retrait : retrait valide' as resultat;
