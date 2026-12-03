-- GR_A (essai et installation) : lot A du graphe EOS, EOS RECETTE seulement (GO GR-A, D-230). Genere par generer_GR_A.ps1 : ne pas modifier a la main.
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
-- G2 : etat initial exact (L-1), kg_noeud vide
do $nils_g2$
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
$nils_g2$;

-- Photographie interne des objets a laisser intacts (aucune valeur affichee ; isolation repeatable read)
create temp table gr_a_avant (cle text primary key, valeur text) on commit drop;
insert into gr_a_avant values ('kg_reglage', (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))));
insert into gr_a_avant values ('nils_orch_etat', (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))));

insert into gr_a_avant select 'conseil_secteurs', coalesce(string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text), '') from public.conseil_secteurs t;

-- 2. Tables : completer kg_ontologie et kg_noeud, creer les autres
alter table public.kg_ontologie add column types_noeud text[];
alter table public.kg_ontologie add column types_lien text[];
alter table public.kg_ontologie add column plafonds jsonb;
alter table public.kg_ontologie add column note text;
alter table public.kg_ontologie add column decide_par text;
alter table public.kg_ontologie add column decide_le timestamptz default now();
alter table public.kg_noeud add column embedding extensions.vector(1536);
create table public.kg_lien (
 id           bigserial primary key,
 source       text not null references public.kg_noeud(id),
 type         text not null check (type in ('revele','departage','se_corrige_par','appartient_a','s_entraine_par','appuye_sur','exprime_par','voir_aussi')),
 cible        text references public.kg_noeud(id),
 cible_type   text check (cible_type in ('video_chunk','referentiel','claim','livre_golf','livre_psy','lexique','secteur')),
 cible_ref    text,
 poids        numeric not null default 1.0,
 condition    jsonb,
 statut       text not null default 'propose' check (statut in ('propose','valide','retire')),
 propose_par  text not null,
 origine      jsonb,
 valide_par   text,
 valide_le    timestamptz,
 cree_le      timestamptz not null default now(),
 check ((cible is not null) <> (cible_ref is not null)),
 check ((cible_ref is null) = (cible_type is null)),
 check (statut <> 'valide' or valide_par is not null)
);
create index kg_lien_source on public.kg_lien(source, type) where statut = 'valide';
create index kg_lien_cible on public.kg_lien(cible, type) where statut = 'valide';
create unique index kg_lien_unique on public.kg_lien(source, type, coalesce(cible, cible_type||':'||cible_ref), coalesce(condition->>'reponse',''));
create table public.kg_exercice (
 noeud_id           text primary key references public.kg_noeud(id),
 consigne           text not null,
 dispositif         text,
 materiel           text[] not null default '{}',
 materiel_texte     text,
 difficulte         smallint not null default 1 check (difficulte between 1 and 3),
 lieu               text[] not null default '{}',
 niveau             text[] not null default '{}',
 duree_min          int,
 critere_reussite   text,
 variante_facile    text,
 variante_difficile text,
 check (lieu <@ array['green','practice','maison','parcours']),
 constraint kg_exercice_materiel_check check (materiel <@ array['tees','club','miroir','metronome','plusieurs_balles','marqueur_face']),
 check (niveau <@ array['debutant','intermediaire','confirme']),
 check (array_length(regexp_split_to_array(trim(consigne), '\s+'), 1) <= 60)
);
create table public.kg_historique (
 id bigserial primary key, table_nom text not null, cle text not null, operation text not null,
 avant jsonb, apres jsonb, par text, le timestamptz not null default now()
);
create table public.kg_essai (
 id              bigserial primary key,
 membre_id       text not null,
 session_id      text,
 exercice_id     text not null references public.kg_noeud(id),
 cause_id        text references public.kg_noeud(id),
 variante        text not null default 'standard' check (variante in ('standard','facile','difficile')),
 offert_le       timestamptz not null default now(),
 accepte         boolean,
 realise_le      timestamptz,
 reussites       int check (reussites >= 0),
 essais          int check (essais > 0),
 critere_atteint boolean,
 ressenti        text check (ressenti in ('facile','adapte','difficile')),
 utile           boolean,
 rappel_fait_le  timestamptz,
 test            boolean not null default false,
 check (reussites is null or essais is null or reussites <= essais)
);
create index kg_essai_membre on public.kg_essai(membre_id, exercice_id, offert_le desc);
create table public.kg_declaration (
 id bigserial primary key, membre_id text not null, levier_id text not null references public.kg_noeud(id),
 niveau text not null check (niveau in ('debutant','intermediaire','confirme')),
 dit text, declare_le timestamptz not null default now(), test boolean not null default false
);
create index kg_declaration_membre on public.kg_declaration(membre_id, levier_id, declare_le desc);
create table public.kg_poids_version (
 version int primary key, methode text not null default 'gain_moyen', calcule_le timestamptz not null default now(),
 active boolean not null default false, active_par text, active_le timestamptz, desactive_le timestamptz,
 check (not active or active_par is not null)
);
create unique index kg_poids_une_seule_active on public.kg_poids_version ((true)) where active;
create table public.kg_poids (
 version int not null references public.kg_poids_version(version), lien_id bigint not null references public.kg_lien(id),
 poids numeric not null, n_joueurs int not null, gain_moyen numeric not null, primary key (version, lien_id)
);
create table public.nils_reglages (
 cle text primary key, valeur jsonb not null, note text, maj_le timestamptz not null default now()
);

-- 3. Droits fermes avant les donnees
revoke all on table public.kg_ontologie from public, anon, authenticated;
alter table public.kg_ontologie enable row level security;
revoke all on table public.kg_noeud from public, anon, authenticated;
alter table public.kg_noeud enable row level security;
revoke all on table public.kg_lien from public, anon, authenticated;
alter table public.kg_lien enable row level security;
revoke all on table public.kg_exercice from public, anon, authenticated;
alter table public.kg_exercice enable row level security;
revoke all on table public.kg_historique from public, anon, authenticated;
alter table public.kg_historique enable row level security;
revoke all on table public.kg_essai from public, anon, authenticated;
alter table public.kg_essai enable row level security;
revoke all on table public.kg_declaration from public, anon, authenticated;
alter table public.kg_declaration enable row level security;
revoke all on table public.kg_poids_version from public, anon, authenticated;
alter table public.kg_poids_version enable row level security;
revoke all on table public.kg_poids from public, anon, authenticated;
alter table public.kg_poids enable row level security;
revoke all on table public.nils_reglages from public, anon, authenticated;
alter table public.nils_reglages enable row level security;
revoke all on sequence public.kg_lien_id_seq from public, anon, authenticated;
revoke all on sequence public.kg_historique_id_seq from public, anon, authenticated;
revoke all on sequence public.kg_essai_id_seq from public, anon, authenticated;
revoke all on sequence public.kg_declaration_id_seq from public, anon, authenticated;

-- 4. Donnees : sources JSON validees, statuts, auteurs et dates repris tels quels
create temp table gr_a_src (nom text primary key, doc jsonb not null) on commit drop;
insert into gr_a_src values ('ontologie', $nils_kg$[
 {
  "note": "Ontologie initiale du graphe NILS (secteur pilote : putting)",
  "version": 1,
  "plafonds": {
   "revele": 5,
   "appartient_a": 2,
   "se_corrige_par": 2,
   "departage_reponses": 4
  },
  "decide_le": "2026-11-16T11:57:23.693538+00:00",
  "decide_par": "kris (à valider)",
  "types_lien": [
   "revele",
   "departage",
   "se_corrige_par",
   "appartient_a",
   "s_entraine_par",
   "appuye_sur",
   "exprime_par",
   "voir_aussi"
  ],
  "types_noeud": [
   "symptome",
   "cause",
   "question",
   "levier",
   "famille",
   "exercice"
  ]
 }
]$nils_kg$::jsonb);
insert into gr_a_src values ('noeuds', $nils_kg$[
 {
  "id": "C-PJ-BOUNCE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le rebond de la semelle (bounce) n'est pas adapté au sol : il fait sauter le club sur sol dur, il manque pour glisser dans le sable ou l'herbe épaisse",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "principe": "ST147"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-CHUTE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le point de chute n'est pas choisi, ou il tombe sur une pente, une bosse ou la frange",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-COUP",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le coup choisi est plus difficile que nécessaire (lever au lieu de rouler)",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-DECEL",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le club ralentit avant la balle (montée souvent trop longue)",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-FORCE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La distance se règle à la force, pas à la longueur du swing",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-FW-CONTACT",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le club touche le sable avant la balle, ou trop haut par peur du sable",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "source": "fiche PJ-12 et vidéos bunker_de_fairway, Pelz muet"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-HABITUDE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Toujours le même club ou le même coup, quelle que soit la situation",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-HERBE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "L'herbe se glisse entre la face et la balle et change le contact",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-MAINS",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Les mains et les poignets prennent le dessus sur le mouvement du corps",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-PENTE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le lie en pente change le contact et la direction",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-PEUR",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La peur du résultat freine ou détourne le geste",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "a_ne_pas_conclure": "jamais déduite d'une seule réponse ; retenue si le joueur parle de peur ou d'appréhension"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-POIDS",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le poids ne reste pas sur le pied avant pendant le geste",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-POSBALLE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La balle n'est pas au bon endroit dans le stance (souvent trop en avant : le club touche le sol avant elle)",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-PRESSION",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Sous pression, les mains reprennent le contrôle du geste",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-RAINURES",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Les rainures du wedge sont usées : la face accroche moins la balle",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "renvoi": [
    "materiel_physique"
   ],
   "exercices_directs_seulement": true
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-REPERES",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Il n'y a pas de repère de distance par wedge et par longueur de swing",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-RISQUE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le coup est choisi sans tenir compte de ses chances de réussite",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-ROULE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La réaction de la balle après le rebond est mal anticipée (effet, pente, herbe du green)",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-SABLE-ENTREE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le club n'entre pas au même endroit dans le sable",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-SABLE-FACE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La face n'est pas assez ouverte : le club creuse au lieu de glisser",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-SABLE-LIE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Balle enfoncée, sable dur ou pente demandent un autre coup",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-SABLE-TRAVERSEE",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le geste s'arrête dans le sable, sans traversée",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-SOCKET",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le club passe trop loin du corps et la balle sort du talon",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-SOLDUR",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Sur sol dur ou lie serré, la semelle rebondit avant la balle",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PJ-TRANSFERT",
  "type": "cause",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "L'entraînement ne ressemble pas au parcours (un seul lie, pas de cible, pas de retour)",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-ADAPT",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le réglage ne suit pas d'un parcours à l'autre (vitesse, grain)",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-ALIGN",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "L'alignement de la face ou du corps est décalé à l'adresse",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-AMPLITUDE",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "L'amplitude ou le rythme du geste varient d'un putt à l'autre",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-ARRIVEE",
  "type": "cause",
  "maj_le": "2026-11-16T18:21:45.430302+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La vitesse d'arrivée au trou ne va pas avec la ligne choisie",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "exercices_directs_seulement": true
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-ATTENTES",
  "type": "cause",
  "maj_le": "2026-11-16T18:21:45.430302+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les attentes sont trop hautes pour la distance",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "exercices_directs_seulement": true
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-CIBLE",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le premier putt vise le trou au lieu d'une zone",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-CONTACT",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le contact est décentré (talon ou pointe)",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-FACE",
  "type": "cause",
  "maj_le": "2026-11-16T18:58:25.524192+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La face n'est pas square à l'impact",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-PENTE",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La pente est mal lue (sens ou quantité)",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-PRESSION",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La pression crispe le geste",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-PROXIMITE",
  "type": "cause",
  "maj_le": "2026-11-16T18:21:45.430302+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les premiers putts partent souvent de loin : le putting n'est peut-être pas seul en cause",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "renvoi": [
    "fers",
    "petit_jeu"
   ],
   "amont_possible": true,
   "exercices_directs_seulement": true
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-ROUTINE",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La routine change et la décision n'est pas prise avant de se placer",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-VITLUE",
  "type": "cause",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La vitesse du green est mal évaluée",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "C-PUT-YIPS",
  "type": "cause",
  "maj_le": "2026-11-16T18:21:45.430302+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Une gêne dans le geste, même sans enjeu",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "message": "Si cette gêne te suit même sans enjeu, c'est utile d'en parler à un pro. En attendant, voici des essais, pas un traitement.",
   "a_ne_pas_conclure": "jamais déduite d'une réponse : retenue seulement si le joueur en parle lui-même ; aucun terme médical dans le texte affiché au joueur",
   "exercices_en_essais": true,
   "sur_parole_du_joueur": true
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-01",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Trouver le point bas du swing",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "98334b79-ed48-461c-b6e9-c5be46afa6ad",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-02",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Trois positions de balle au chip",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "ff0c39cf-fcfa-4f6a-92e2-b0450ea95197",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-03",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le poids reste devant",
  "origine": {
   "source": "creation_nils",
   "document": "03_petit_jeu_matrice"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-04",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Rotation devant le miroir",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "3e63f555-0a3a-4d9a-bd33-15b467eef28a",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-05",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le club le long de l'avant-bras",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "e7bace9f-8326-4b68-b747-ce004c3f96ef",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-06",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le chip bras gauche seul",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "d2868aeb-f365-465b-92cd-dd359b1bf472",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-07",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Lancer de ballon lesté",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "075620bf-4df4-4653-ad9a-b8333d173755",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-08",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La balle imaginaire sur le tee",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "902cebec-0b70-4e95-8bac-8f9fa9f15876",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-09",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le swing court en deux sons",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "995b5482-0e46-45f9-972a-babf0d0869e6",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-10",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le mur anti-shank",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "0b228796-52bd-431d-bbec-8aed99c939eb",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-11",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Graver les swings 9h et 7h30",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "b4b5c73f-c271-4465-8f1f-7ff03814f815",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-12",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le backswing à 7h30 au miroir",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "88307b17-6542-4f98-8eb4-4c926d9f6e85",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-13",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Les douze distances de wedge",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "41d26975-854a-4591-9ccc-ce17d49787ea",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-14",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La serviette à distance connue",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "105f07ba-135c-4238-b615-798f55448c84",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-15",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Trois balles, trois distances",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "604c05a6-34d4-46ae-aeea-23bf72266cc3",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-16",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Carry et roulé de chaque club",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "6aa9c492-da02-429a-bf00-7a15c6626c4c",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-17",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le pitch de 14 mètres à trois balles",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "0e68f181-eb3e-48d7-b335-f674a1324506",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-18",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Chaque wedge sur le même point",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "ef1168df-a0bc-49ff-a3cd-7c9d4efe5424",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-19",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Observer la chute puis la réaction",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "af5fb3c0-0fde-4ede-858d-82a409227d0b",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-20",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Comparer wedge et fer moyen",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "2ce246ae-6c9b-49b9-91ad-8ca89a04a8fc",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-21",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Une balle en plus avant chaque green",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "f96ed470-690e-488e-a0b5-b3957523030a",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-22",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Chipper avec plusieurs clubs",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "4e8d04ee-0bb3-41f0-a025-b02aa62c7811",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-23",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Répertoire de chips personnel",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "2db547b0-7bb9-4b5a-8419-cdadcf0c49e3",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-24",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Swings d'essai dans le même lie",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "538ed719-038a-4ef8-91b3-205988198432",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-25",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Les balles écrasées au practice",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "9acec7e3-9c92-4b8a-a245-c4b88f722a27",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-26",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Pitchs depuis le rough long",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "0dc91170-572f-4050-9dea-55a64396e7d9",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-27",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Pitchs les yeux fermés",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "b4f27f2c-fef5-459e-bd0e-3e986be96631",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-28",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Lob coupé sur lie dur",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "e7b97de3-6074-458a-8bd8-b43f8e4019f9",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-29",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Les paniers en pente",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "003583d0-9900-43ed-a3bc-e53617543c93",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-30",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Les divots de balle imaginaire",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "texte",
   "exercices_golf": "8cb3eb01-bfc4-4709-983d-4bd3f080c238",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-31",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Six balles sur la ligne",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "texte",
   "exercices_golf": "74a47370-ee1a-444c-b9a0-01382e4a3dba",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-32",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Deux lignes tracées dans le sable",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "dcbe6e17-0f33-4e13-8d2d-0bf8d6a4040f",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-33",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Calibrer son angle de visée",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "ae849277-cba8-45c5-a5f0-7075c062df60",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-34",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tête de club deux fois plus vite",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "fa625c72-3e31-4c38-8763-eac4c6b21e69",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-35",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Fabriquer un œuf au plat",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "735b16b4-a551-4a1a-bc3b-988788267552",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-36",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tester les lies au bunker d'entraînement",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "7cc5e800-6647-41d5-8e9b-03b738deadd1",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-37",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La balle avant le sable",
  "origine": {
   "source": "creation_nils",
   "document": "03_petit_jeu_matrice"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-38",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Swings d'essai mains passives",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "8dfc54b8-ae83-4bb4-a447-b28a5a646420",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-39",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Des swings d'essai avant le coup sous pression",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "9f101056-d541-4b7d-9b51-371e40ef8998",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-40",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le rituel avant chaque coup",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "5df53876-cc26-45d5-a263-c27db7de44b4",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-41",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Chip au salon avec balle plastique",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "7623ee57-fa77-4d07-8056-2c5ed2b45c8e",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-42",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Lobs par-dessus le bunker",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "texte",
   "exercices_golf": "35c8a0be-c008-4515-9ffd-a00ff840fa12",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-43",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Test noté de dix balles",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "texte",
   "exercices_golf": "22dcce1f-b9fc-4d54-b58b-3580b2e7a5d6",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-44",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Regarder le vol de chaque balle",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "proposition",
   "exercices_golf": "c48cee77-8975-400d-b517-7d9199c37aab",
   "consigne_source": "adaptation"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-45",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Trois d'affilée pour finir",
  "origine": {
   "source": "pelz",
   "document": "03_petit_jeu_matrice",
   "critere_source": "texte",
   "exercices_golf": "02525f7a-fba4-4032-8b3f-48a01f9e813c",
   "consigne_source": "texte"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-46",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Deux sols, deux wedges",
  "origine": {
   "source": "creation_nils",
   "document": "03_petit_jeu_matrice"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-47",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Lire la semelle de ses wedges",
  "origine": {
   "source": "creation_nils",
   "document": "03_petit_jeu_matrice"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-48",
  "type": "exercice",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Vérifier ses rainures",
  "origine": {
   "source": "creation_nils",
   "document": "03_petit_jeu_matrice"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-49",
  "type": "exercice",
  "maj_le": "2026-11-19T09:53:04.111112+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "libelle": "Le chip roulé sur sol dur",
  "origine": {
   "appui": "fiche PJ-17 (variante sol dur validée) et principe ST143",
   "source": "creation_nils",
   "document": "05_petit_jeu_banc"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PJ-50",
  "type": "exercice",
  "maj_le": "2026-11-19T09:53:04.111112+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "libelle": "Putter ou chip, le duel",
  "origine": {
   "appui": "drill vidéo Texas wedge",
   "source": "creation_nils",
   "document": "05_petit_jeu_banc"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-01",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La porte",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-02",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La porte du putter",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-03",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le point devant la balle",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-04",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le club au sol",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-05",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le miroir à la maison",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-06",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "L'échelle",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-07",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La zone d'un mètre",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-08",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le tee derrière le trou",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-09",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les yeux sur le trou",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-10",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le même rythme",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-11",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les trois balles vers la frange",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-12",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Montée et descente",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-13",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "L'horloge à un mètre",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-14",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La série sans faute",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-15",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le jeu à score",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-16",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Trouver le putt droit",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-17",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les tees côté haut",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-18",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Lire en trois temps",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-19",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "La main du bas seule",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-20",
  "type": "exercice",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les yeux fermés",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-21",
  "type": "exercice",
  "maj_le": "2026-11-16T18:33:57.342249+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "libelle": "Le contact sur la face",
  "origine": {
   "document": "Putting : corrections proposées (v3, 16/11/2026)"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "auteur": "kris"
  },
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "kris",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-22",
  "type": "exercice",
  "maj_le": "2026-11-16T18:33:57.342249+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "libelle": "Compter ses premiers putts",
  "origine": {
   "document": "Putting : corrections proposées (v3, 16/11/2026)"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "auteur": "kris"
  },
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "kris",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-23",
  "type": "exercice",
  "maj_le": "2026-11-16T18:45:43.499231+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "libelle": "Les repères de réussite par distance",
  "origine": {
   "document": "Putting : corrections proposées (v3, 16/11/2026)"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "auteur": "kris",
   "repere": {
    "table": "eos.referentiel_externe (base FanZone)",
    "source": "Learn Golf (Shot Scope), 2026",
    "valeurs": "16 à 25 % de réussite entre 3,7 et 5,5 m, de l'index 25 à l'index 0",
    "fiabilite": "moyenne",
    "conditions": "mesures sur le parcours, un seul essai par putt",
    "indicateur": "putt_pct_3_7_5_5m"
   },
   "a_ne_pas_conclure": "le repère situe les attentes, il ne juge pas le joueur : aucune conclusion à partir d'une seule série de dix putts ; on compare les séries du joueur entre elles"
  },
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "kris",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-24",
  "type": "exercice",
  "maj_le": "2026-11-16T18:33:57.342249+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "libelle": "Pression à la maison",
  "origine": {
   "document": "Putting : corrections proposées (v3, 16/11/2026)"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "auteur": "kris"
  },
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "kris",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-25",
  "type": "exercice",
  "maj_le": "2026-11-16T18:45:43.499231+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "libelle": "Greens lents",
  "origine": {
   "document": "Putting : corrections proposées (v3, 16/11/2026)"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "auteur": "kris",
   "source": {
    "video": "How To Putt On Slow Cored Greens - 3 Steps",
    "appuye": "allonger l'amplitude au lieu de frapper plus fort sur green lent",
    "original_nils": "les distances (6 m, puis 3 m et 9 m) et la zone entre le trou et 50 cm derrière"
   }
  },
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "kris",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-26",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "La règle de la ligne de départ",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "texte",
   "exercices_golf": "912bfa99-0033-46fc-ace6-395c0352ce8d",
   "consigne_source": "texte"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-27",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Le tee derrière la balle",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "texte",
   "exercices_golf": "8b848db3-012b-4233-8d29-18539afdb9f0",
   "consigne_source": "adaptation"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-28",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Encadrer le bon élan",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "proposition",
   "exercices_golf": "4b9e285e-50c1-43c3-a0a0-d650e6d00160",
   "consigne_source": "texte"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-29",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Une routine courte, toujours la même",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "proposition",
   "exercices_golf": "19706ac6-579f-4308-8576-d2a1a64f7772",
   "consigne_source": "adaptation"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-30",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Le H-O-R-S-E à un putt",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "proposition",
   "exercices_golf": "4a65a7ac-c8aa-497a-b6c4-80e7a7ecb7bf",
   "consigne_source": "adaptation"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-31",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Le trou qui se remplit d'eau",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "proposition",
   "exercices_golf": "7ada2abc-8013-4526-b7af-8c169f0f846d",
   "consigne_source": "adaptation"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-32",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Vérifier la position des yeux",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "proposition",
   "exercices_golf": "c10082d3-64bb-4586-8d20-d7580a03b340",
   "consigne_source": "texte"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "EX-PUT-33",
  "type": "exercice",
  "maj_le": "2026-11-19T11:22:40.877115+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "libelle": "Huit putts courts, trois vitesses",
  "origine": {
   "source": "devore",
   "document": "07_putting_elite_putting",
   "critere_source": "proposition",
   "exercices_golf": "f9c11081-6a21-4f9e-bdee-dacdc8821c4c",
   "consigne_source": "texte"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L01",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Décision",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L02",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Intention",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L03",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Attention",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L04",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Routine",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L05",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Contact",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L06",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Trajectoire",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L07",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Calibration",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L08",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Adaptation",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L09",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Gestion du risque",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "L10",
  "type": "famille",
  "maj_le": "2026-11-16T12:00:21.949189+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Entraînement",
  "origine": null,
  "secteur": null,
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T12:00:21.949189+00:00",
  "doublon_de": null,
  "valide_par": "kris (familles existantes conseil_leviers)",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_CHOIX",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Jouer le coup le plus simple",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_CHUTE",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Choisir son point de chute",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_CONTACT",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Toucher la balle avant le sol",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_CORPS",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Laisser le corps mener le geste",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_DOSAGE",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Doser par la longueur du swing",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_LIE",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Lire le lie et adapter le coup",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_PRESSION",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Garder le même geste sous pression",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_SABLE",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Faire glisser le club dans le sable",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_SEMELLE",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Se servir du rebond de la semelle",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PJ_TRANSFERT",
  "type": "levier",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "S'entraîner comme on joue",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_CALIBRAGE",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Régler la vitesse du jour",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_DOSAGE",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Le dosage",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_FINITION",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les petits putts",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_LECTURE",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Lire la pente avec la vitesse",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_LIGNE",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Faire partir la balle sur ta ligne",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_PRESSION",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Rester libre sous pression",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "LV_PUT_STRATEGIE",
  "type": "levier",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Jouer le bon premier putt",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-00",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Mon petit jeu ne va pas (sans plus de précision)",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-00",
   "question_entree": "Q-PJ-OU"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-01",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je fais des sockets au chipping",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-01",
   "question_entree": "Q-PJ-SOCKET"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-02",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je prends deux chips pour atteindre le green",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-02",
   "question_entree": "Q-PJ-PREMIERE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-03",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je manque de spin sur mes wedges",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-03",
   "question_entree": "Q-PJ-SPIN"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-04",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Mes chips ne s'arrêtent pas",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-04",
   "question_entree": "Q-PJ-REBOND"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-05",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je laisse souvent la balle courte",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-05",
   "question_entree": "Q-PJ-RALENTIS"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-06",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je rate les approches en descente",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-06",
   "question_entree": "Q-PJ-PENTE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-07",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "J'ai peur de passer au-dessus d'un bunker",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-07",
   "question_entree": "Q-PJ-PORTER"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-08",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je n'arrive pas à faire de lob",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-08",
   "question_entree": "Q-PJ-LEVER"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-09",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je rate les sorties de bunker courtes",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-09",
   "question_entree": "Q-PJ-SABLE-SORT"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-10",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je sors trop long du bunker",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-10",
   "question_entree": "Q-PJ-SABLE-QTE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-11",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je reste dans le bunker",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-11",
   "question_entree": "Q-PJ-SABLE-VOL"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-12",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je rate les bunkers de fairway",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-12",
   "question_entree": "Q-PJ-FW"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-13",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je n'arrive pas à jouer le rough épais",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-13",
   "question_entree": "Q-PJ-VISIBLE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-14",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je suis mauvais depuis les lies serrés",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-14",
   "question_entree": "Q-PJ-SERRE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-15",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je réussis mes chips au practice mais pas en partie",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-15",
   "question_entree": "Q-PJ-PRACTICE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-16",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je prends rarement un putter hors du green",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-16",
   "question_entree": "Q-PJ-ROULER"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-17",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je gratte ou je tope mes chips",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-17",
   "question_entree": "Q-PJ-LIE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-18",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je dose mal mes chips",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-18",
   "question_entree": "Q-PJ-ROULE-LEVE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-19",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je ne sais pas quel coup choisir autour du green",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-19",
   "question_entree": "Q-PJ-OBSTACLE"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-20",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Mon petit jeu me lâche sous pression",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-20",
   "question_entree": "Q-PJ-ENJEU"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-21",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je gratte ou je tope mes pitchs",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-21",
   "question_entree": "Q-PJ-CONTACT"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PJ-22",
  "type": "symptome",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Je ne contrôle pas la distance de mes pitchs",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {
   "fiche": "PJ-22",
   "question_entree": "Q-PJ-SENS"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-00",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Mon putting ne va pas (sans plus de précision)",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-00",
   "question_entree": "Q-PUT-OU"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-01",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je rate toujours à droite",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-01",
   "question_entree": "Q-PUT-DEPART"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-02",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je rate toujours à gauche",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-02",
   "question_entree": "Q-PUT-DEPART"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-03",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je ne rentre rien à 1 m",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-03",
   "question_entree": "Q-PUT-COTE"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-04",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je laisse les putts en montée courts",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-04",
   "question_entree": "Q-PUT-SENS"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-05",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Les putts en descente m'échappent",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-05",
   "question_entree": "Q-PUT-PENTEVIT"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-06",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je prends des virgules",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-06",
   "question_entree": "Q-PUT-ARRIVEE"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-07",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je rate les putts droite-gauche",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-07",
   "question_entree": "Q-PUT-PENTEVIT"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-08",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je suis mauvais à 3–5 m",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-08",
   "question_entree": "Q-PUT-ECART"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-09",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "J'ai beaucoup de putts mais peu de GIR",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-09",
   "question_entree": "Q-PUT-DISTANCE"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-10",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je fais trois putts après un GIR",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-10",
   "question_entree": "Q-PUT-PREMIER"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-11",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je putte mieux sur greens rapides",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-11",
   "question_entree": "Q-PUT-REGLAGE"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-12",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je perds mes repères d'un parcours à l'autre",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-12",
   "question_entree": "Q-PUT-REGLAGE"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-13",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je putte mieux en match play",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-13",
   "question_entree": "Q-PUT-ENJEU"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-14",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je tremble sur les putts courts",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-14",
   "question_entree": "Q-PUT-ENJEU"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-15",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je fais trop de trois putts",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-15",
   "question_entree": "Q-PUT-PREMIER"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-16",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je ne sais pas lire les greens",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-16",
   "question_entree": "Q-PUT-PENTEVIT"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "PUT-17",
  "type": "symptome",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Je dose mal mes longs putts",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "fiche": "PUT-17",
   "question_entree": "Q-PUT-SENS"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-CONTACT",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu touches plutôt le sol avant la balle, ou la balle trop haut ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-ENJEU",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Ça t'arrive aussi à l'entraînement, sans enjeu ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-FW",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu rates plutôt en prenant trop de sable, ou en topant ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-LEVER",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Pourquoi faut-il lever plutôt que rouler ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-LIE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Sur bon lie ou dans le rough ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-OBSTACLE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Y a-t-il un obstacle à passer ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-OU",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Qu'est-ce qui te coûte le plus autour du green : le contact, la distance ou le choix du coup ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-PENTE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Le green descend-il aussi vers le trou ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-PORTER",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Quelle distance faut-il réellement porter ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-PRACTICE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "T'entraînes-tu aussi sur différents lies ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-PREMIERE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La première balle est grattée, topée ou juste trop courte ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-RALENTIS",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu ralentis à l'impact ou elle roule moins que prévu ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-REBOND",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Où la balle atterrit-elle par rapport au trou ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-ROULE-LEVE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu joues un coup roulé ou levé ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-ROULER",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Qu'est-ce qui empêche de faire rouler la balle ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SABLE-QTE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu prends beaucoup de sable ou très peu ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SABLE-SORT",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La balle sort-elle trop peu ou trop loin ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SABLE-VOL",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La balle sort-elle basse ou ne décolle-t-elle pas ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SENS",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu restes plutôt court, plutôt long, ou les deux ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SERRE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Ton erreur est-elle plutôt une gratte ou une balle fine ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SOCKET",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "C'est avec les petits chips ou aussi les pitches ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-SPIN",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "Tu joues depuis le fairway ou le rough ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PJ-VISIBLE",
  "type": "question",
  "maj_le": "2026-11-19T09:31:39.493859+00:00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:31:39.493859+00:00",
  "libelle": "La balle est-elle visible et dégagée ?",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "secteur": "petit_jeu",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-ARRIVEE",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Quand ça rate, la balle arrive vite au trou ou elle meurt avant ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-COTE",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Tu rates toujours du même côté, ou des deux ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-DEPART",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Ta balle part-elle sur la ligne que tu avais choisie ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-DISTANCE",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "De quelle distance part ton premier putt, en général ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-ECART",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Tu les rates largement, ou ils passent près du trou ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-ENJEU",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Ça t'arrive aussi à l'entraînement, sans enjeu ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-OU",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Qu'est-ce qui te coûte le plus sur le green : les longs putts, les petits, ou la lecture ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-PENTEVIT",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Tu te trompes plutôt sur la pente ou sur la vitesse ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-PREMIER",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Ton premier putt reste loin, ou c'est le deuxième qui rate ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-REGLAGE",
  "type": "question",
  "maj_le": "2026-11-16T18:21:45.430302+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Tu fais quelques putts de réglage avant de partir ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {
   "reponses_sans_cause": [
    "oui, toujours"
   ]
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 },
 {
  "id": "Q-PUT-SENS",
  "type": "question",
  "maj_le": "2026-11-16T15:00:06.855785+00:00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "libelle": "Tu restes plutôt court, plutôt long, ou les deux ?",
  "origine": {
   "document": "14_PUTTING_etat_v3_3"
  },
  "secteur": "putting",
  "version": 1,
  "attributs": {},
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "doublon_de": null,
  "valide_par": "kris",
  "description": null,
  "propose_par": "claude",
  "ontologie_version": 1,
  "similarite_doublon": null
 }
]$nils_kg$::jsonb);
insert into gr_a_src values ('exercices', $nils_kg$[
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Au practice, pose une ligne de repère au sol face au milieu de ton stance (un club ou un tee). Joue dix pitchs d'environ 25 m. Après chaque coup, regarde où commence et où finit ton divot : le fond du divot est ton point bas. Vérifie s'il tombe environ 5 cm devant le milieu du stance.",
  "materiel": [
   "club",
   "plusieurs_balles",
   "tees"
  ],
  "noeud_id": "EX-PJ-01",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "un wedge, un seau de balles, un club ou deux tees comme repère au sol",
  "variante_facile": "Sur un sol dur, utiliser un spray de craie ou une bande de sable fin pour lire la marque du club.",
  "critere_reussite": "8 divots sur 10 démarrent en avant du repère placé au milieu du stance",
  "variante_difficile": "Alterner les longueurs de swing et vérifier que le point bas reste au même endroit."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place un repère au sol pour le centre de ton stance. Joue cinq chips balle au centre, cinq avec la balle un diamètre en arrière, cinq avec deux diamètres en arrière. Observe la hauteur de vol et le roulement de chaque série. Garde la combinaison club et position avec laquelle tes balles finissent le plus groupées.",
  "materiel": [
   "club",
   "plusieurs_balles",
   "tees"
  ],
  "noeud_id": "EX-PJ-02",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "une quinzaine de balles, deux ou trois clubs, deux tees comme repères de stance",
  "variante_facile": "Ne comparer que deux positions : centre et un diamètre en arrière.",
  "critere_reussite": "Sur une série de cinq, les balles finissent dans un cercle d'un pas de rayon",
  "variante_difficile": "Refaire les trois séries avec deux clubs d'ouverture différente et comparer les groupements."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Mets-toi en position de chip, pieds rapprochés, environ deux tiers du poids sur le pied avant. Soulève légèrement le talon arrière pour le sentir. Joue dix chips sans reporter le poids en arrière : bras et épaules bougent ensemble, comme pour un putt. Le but : finir chaque coup encore appuyé sur le pied avant.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-03",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Sans balle, dix mouvements de chip en gardant le talon arrière décollé.",
  "critere_reussite": "8 chips sur 10 finis avec le poids sur le pied avant et un contact balle puis sol",
  "variante_difficile": "Alterne trois distances de chip sans changer la répartition du poids."
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place-toi devant un miroir, mains sur les hanches, épaules ramenées en arrière. Ouvre la pointe du pied avant d'environ 30 degrés vers la cible. Tourne lentement en arrière puis en avant, épaules et hanches ensemble, jusqu'au finish complet : presque tout le poids sur le pied avant, pied arrière dressé sur le gros orteil. Observe chaque position.",
  "materiel": [
   "miroir"
  ],
  "noeud_id": "EX-PJ-04",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "un miroir en pied, ou une vitre",
  "variante_facile": "Faire le mouvement sans miroir, en se contentant de sentir le finish complet.",
  "critere_reussite": "À chaque passage, le finish est atteint avec le poids sur le pied avant et le pied arrière sur le gros orteil",
  "variante_difficile": "Reprendre la même rotation en tenant un wedge, en gardant les positions de finish identiques."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Glisse un second club le long de ton avant-bras avant, manche vers l'épaule, et tiens-le avec ta main du bas. Joue dix chips. Garde ce manche parallèle à ton avant-bras. Le but : qu'il ne vienne jamais toucher ton flanc pendant la traversée.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-05",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "deux clubs et une dizaine de balles",
  "variante_facile": "Faire d'abord des mouvements d'essai sans balle, au ralenti.",
  "critere_reussite": "8 chips sur 10 sans que le manche vienne toucher le flanc avant",
  "variante_difficile": "Enchaîner dix chips vers un drapeau à distances variées en gardant le repère en place."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prépare-toi comme pour un chip, puis pose ta main droite sur ta cuisse droite. Garde le coude gauche collé au haut du ventre. Fais dix chips en balançant l'épaule gauche en arrière puis en avant, sans rien faire avec la main gauche. Le but : sentir le club suivre la poitrine et les hanches.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-06",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Réduire la longueur du mouvement et viser une cible à 5 m.",
  "critere_reussite": "7 chips sur 10 frappés proprement avec la seule main gauche sur le club",
  "variante_difficile": "Alterner un chip bras gauche seul et un chip à deux mains en gardant la même sensation."
 },
 {
  "lieu": [
   "maison",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends un objet lourd mais confortable (un ballon lesté, un sac rempli). Tiens-le par en dessous, coudes collés au ventre, en position d'adresse, genoux légèrement fléchis. Tourne d'environ 30 degrés en arrière, puis lance l'objet vers l'avant avec la seule rotation du corps, sans forcer des bras. Répète 25 fois, une fois sur deux les yeux fermés.",
  "materiel": [],
  "noeud_id": "EX-PJ-07",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "un objet lourd tenu à deux mains (ballon lesté ou sac rempli), un partenaire si possible",
  "variante_facile": "Utiliser un objet plus léger et lancer à courte distance contre un mur ou un filet.",
  "critere_reussite": "Les coudes restent collés au ventre sur les 25 répétitions et l'objet part le long de la ligne de jeu",
  "variante_difficile": "Enchaîner le lancer puis un swing de petit jeu de 25 mètres en gardant la même sensation de rotation."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Plante un tee à 30 cm devant ta balle, vers la cible. Imagine une seconde balle posée dessus. Place la vraie balle vers l'arrière de ton stance. Joue dix pitchs en gardant une montée plus courte que ta traversée, comme si tu accélérais vers la balle imaginaire. Le but : sentir la vitesse arriver après l'impact.",
  "materiel": [
   "club",
   "plusieurs_balles",
   "tees"
  ],
  "noeud_id": "EX-PJ-08",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge, un tee, une dizaine de balles",
  "variante_facile": "Faire d'abord cinq swings d'essai sans balle, en frôlant l'herbe au niveau du tee.",
  "critere_reussite": "8 balles sur 10 jouées sans ralentissement, avec une traversée plus longue que la montée",
  "variante_difficile": "Alterner les longueurs de coup en gardant à chaque fois la montée plus courte que la traversée."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends ton wedge et dix balles. Fais des swings où tes mains montent à peine au-dessus des cuisses. Dis à voix basse un son long pendant la montée, un son bref pendant la descente. Garde les hanches et le buste synchronisés. Le but : que la montée dure nettement plus longtemps que la descente, sur chaque balle.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-09",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Faire d'abord dix swings d'essai sans balle, en répétant seulement les deux sons",
  "critere_reussite": "8 balles sur 10 jouées avec une montée visiblement plus lente que la descente, sans à-coup des mains",
  "variante_difficile": "Alterner un swing court et un swing moyen en gardant le même rapport de durée entre montée et descente"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose un sac de golf debout ou une planche verticale à 15 cm au-delà de ta balle, côté extérieur. Joue dix petits coups sans toucher l'obstacle. Dès qu'un coup part du talon, replace-toi contre l'obstacle pour deux balles. Puis éloigne-toi et joue cinq balles libres en gardant la même sensation.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-10",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un sac de golf ou une planche posée debout, plusieurs balles",
  "variante_facile": "Éloigner l'obstacle à 25 cm et jouer des coups très courts.",
  "critere_reussite": "8 balles sur 10 frappées sans toucher l'obstacle et avec un contact au centre de la face",
  "variante_difficile": "Rapprocher l'obstacle à 10 cm et alterner une balle contre le mur, une balle libre."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Au practice, choisis une cible repérée. Joue dix balles avec un backswing s'arrêtant à hauteur de hanches, puis dix autres à mi-hauteur. Garde le même rythme et laisse les mains passives. Note la distance de chaque balle avant de jouer la suivante.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-11",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "un wedge et un panier de balles",
  "variante_facile": "Jouer seulement la longueur la plus courte jusqu'à obtenir une distance régulière",
  "critere_reussite": "8 balles sur 10 de chaque série arrivent dans un couloir de 5 mètres autour de la distance moyenne",
  "variante_difficile": "Alterner pitching wedge et sand wedge sur les mêmes longueurs et annoncer la distance avant chaque balle"
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place-toi devant un miroir, sans balle. Monte le bras jusqu'à 7h30 et regarde la position. Ferme les yeux, fais ta routine, monte à 7h30, rouvre les yeux et vérifie. Traverse chaque fois jusqu'à un finish complet et équilibré. Enchaîne jusqu'à retrouver la position sans regarder.",
  "materiel": [
   "club",
   "miroir"
  ],
  "noeud_id": "EX-PJ-12",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "un club et un miroir",
  "variante_facile": "Commencer par la longueur 9h00, plus facile à sentir, avant de passer à 7h30.",
  "critere_reussite": "Sur 10 montées les yeux fermés, 7 arrivent à la hauteur 7h30 vérifiée au miroir",
  "variante_difficile": "Alterner une montée à 9h00 et une montée à 7h30 sans regarder entre les deux."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends tes wedges. Avec chacun, joue cinq balles en backswing 7h30, cinq en 9h00, cinq en 10h30. Note la distance de vol moyenne de chaque série. Construis ainsi ton tableau de distances. Le but : connaître chaque distance avant de la jouer sur le parcours.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-13",
  "duree_min": 30,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "plusieurs wedges et un panier de balles",
  "variante_facile": "Travailler un seul wedge avec les trois longueurs de backswing",
  "critere_reussite": "Pour chaque combinaison club/longueur, 4 balles sur 5 atterrissent dans un couloir de 5 m de profondeur",
  "variante_difficile": "Annoncer la distance visée avant chaque balle et la valider sur trois clubs d'affilée"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose une serviette sur une légère montée au practice. Marche la distance ou mesure-la au télémètre. Joue dix balles au wedge vers cette serviette. Après chaque balle, juge seulement la longueur de vol : court, long ou bon. Ignore la direction.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-14",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "une serviette comme cible, plusieurs balles, un wedge",
  "variante_facile": "Élargir la cible à une zone de 5 m de large et jouer un seul wedge.",
  "critere_reussite": "7 balles sur 10 touchent le sol à moins de 3 m de la serviette.",
  "variante_difficile": "Alterner trois distances connues différentes à chaque balle."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends trois balles et un fer 7 ou 8. Joue trois chips vers un drapeau à 9 m, puis trois à 13 m, puis trois à 18 m. Ramasse tes balles et recommence la série. Le but : connaître la longueur de swing de chacune de ces trois distances.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-15",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un fer 7 ou 8 et trois balles",
  "variante_facile": "Ne travailler que la distance la plus courte jusqu'à ce que les trois balles restent groupées.",
  "critere_reussite": "Les trois balles d'une même série finissent dans un rayon de 2 m du drapeau.",
  "variante_difficile": "Changer de distance à chaque série, sans répéter deux fois la même longueur."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose une serviette comme point de chute à quelques mètres du bord du green. Joue cinq balles avec ton fer 8, puis cinq avec ton fer 9, puis cinq avec ton wedge. Fais atterrir chaque balle sur la serviette. Note où chaque club finit de rouler.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-16",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "trois clubs, une dizaine de balles, une serviette comme point de chute",
  "variante_facile": "Travailler avec un seul club et une seule distance de chute.",
  "critere_reussite": "Pour chaque club, au moins 3 balles sur 5 atterrissent sur la serviette et le roulement obtenu est noté.",
  "variante_difficile": "Varier la longueur du swing avec chaque club et noter les roulements obtenus."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends trois balles seulement. Pose un mouchoir ou une serviette sur le green comme zone de chute. Joue tes trois pitchs d'environ 14 mètres : 9 à 11 mètres de portée, puis la roule jusqu'au drapeau. Ramasse, change d'endroit autour du green et recommence avec un nouveau repère.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-17",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge, trois balles, un mouchoir ou une serviette comme repère de chute",
  "variante_facile": "Rester sur un lie régulier et plat en fairway tondu court",
  "critere_reussite": "La balle touche le green dans la zone marquée sur au moins 2 séries de 3 sur 5",
  "variante_difficile": "Choisir à chaque série un lie plus difficile : herbe longue, pente, rough"
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Choisis un point de chute sur le green et marque-le avec une serviette. Joue cinq pitchs avec ton premier wedge, puis cinq avec chacun des autres. À chaque coup, note où la balle rebondit et où elle finit. But : connaître la roule de chaque wedge depuis le même point de chute.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-18",
  "duree_min": 25,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "les wedges du sac, une dizaine de balles, une serviette comme repère de chute",
  "variante_facile": "N'utiliser que deux wedges et une seule distance.",
  "critere_reussite": "Pour chaque wedge, au moins 3 balles sur 5 touchent la zone de chute visée et la roule observée est annoncée avant le coup.",
  "variante_difficile": "Changer de point de chute à chaque série et annoncer la distance de roule avant de jouer."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Avant chaque pitch, choisis un point de chute précis et annonce la roule attendue. Après le coup, note deux choses : l'écart entre la chute réelle et ton point visé, puis la distance réellement roulée. Compare à ta prévision. Fais-le sur chaque balle, sans exception.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-19",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et quelques balles",
  "variante_facile": "N'observer que le point de chute pendant la première série",
  "critere_reussite": "Les deux observations sont formulées à voix haute ou notées sur 10 balles consécutives",
  "variante_difficile": "Annoncer la roule en nombre de pas avant le coup et vérifier l'écart"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place-toi à environ 65 mètres d'un green. Joue dix balles au sand wedge, puis dix balles au fer moyen en chip roulé à mi-amplitude. Repère le point d'arrêt de chaque balle. Le but : voir quel club regroupe le mieux tes balles autour du drapeau.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-20",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un sand wedge, un fer moyen, une vingtaine de balles",
  "variante_facile": "Réduire la distance à 40 mètres et viser une large zone du green.",
  "critere_reussite": "Le groupe du fer moyen tient dans une zone plus petite que celui du wedge",
  "variante_difficile": "Refaire la comparaison par vent de face ou depuis une pente latérale."
 },
 {
  "lieu": [
   "parcours"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "En approchant de chaque green, sors une balle de ta poche et pose-la entre 27 et 45 mètres avant la surface. Visualise d'abord la zone de chute, plate et rase. Joue un chip roulé vers le drapeau avec ton fer 5 ou 6. Fais-le sur les dix-huit trous.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-21",
  "duree_min": 30,
  "difficulte": 2,
  "dispositif": "Partie d'entraînement uniquement : jouer une seconde balle est interdit en compétition.",
  "materiel_texte": "une balle supplémentaire dans la poche, un fer 5 ou 6",
  "variante_facile": "Partir de 20 mètres du green et viser simplement la surface.",
  "critere_reussite": "Sur 18 trous, au moins 12 balles touchent d'abord la zone de chute visée",
  "variante_difficile": "Annoncer à l'avance la zone de chute et la distance de roulement attendue."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Place-toi à cinq mètres du bord du green. Joue trois balles avec ton fer 7, puis trois avec ton fer 9, puis trois avec ton pitching wedge, vers le même drapeau. Garde le même point de chute à un mètre dans le green. Observe le roulement obtenu avec chaque club.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-22",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "plusieurs fers du 4 au pitching wedge, une dizaine de balles",
  "variante_facile": "Travailler avec deux clubs seulement, un fer moyen et un wedge.",
  "critere_reussite": "Chaque club touche le point de chute visé au moins 2 fois sur 3 et tu sais dire lequel roule le plus.",
  "variante_difficile": "Ajouter le fer 4 et annoncer à l'avance le club adapté à chaque distance de drapeau."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Choisis un emplacement autour du green. Joue cinq balles avec trois coups différents : chip roulé bas, chip moyen, chip lofté. Note pour chaque série combien de balles finissent à moins de deux mètres du trou. Garde le coup qui te donne le meilleur score : c'est ton coup de base depuis ce type de lie.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-23",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "deux ou trois wedges et une quinzaine de balles",
  "variante_facile": "Ne comparer que deux coups, depuis un bon lie et une seule distance.",
  "critere_reussite": "Les trois séries sont jouées et le joueur peut nommer son coup le plus fiable depuis ce lie",
  "variante_difficile": "Refaire la comparaison depuis le rough, en pente et en descente."
 },
 {
  "lieu": [
   "parcours",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place-toi à côté de ta balle, sur la même pente et la même herbe. Fais trois swings d'essai en regardant et en sentant le club traverser l'herbe. Note la résistance rencontrée. Puis joue le coup en reproduisant ce swing d'essai. Répète sur dix balles depuis des lies variés.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-24",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Travailler seulement depuis un lie plat et une herbe courte.",
  "critere_reussite": "Sur 10 coups, 8 swings d'essai sont faits dans un lie identique à celui de la balle",
  "variante_difficile": "Varier pente et hauteur d'herbe à chaque balle, sans swing d'essai supplémentaire."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Laisse tomber six balles dans l'herbe haute autour d'un green d'entraînement. Écrase chacune du pied pour former un petit cratère. Joue-les vers le drapeau en changeant de club : putter, fer court, wedge. Note à chaque fois la hauteur de sortie et la longueur de roule. Le but : savoir quel club sort le mieux ces balles enfoncées.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-25",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "plusieurs balles, plusieurs clubs (putter, fers courts, wedges), une serviette comme cible",
  "variante_facile": "Écraser les balles à moitié seulement, pour un lie moins sévère.",
  "critere_reussite": "À la fin de la série, un club est identifié comme sortant la balle le plus bas et la faisant rouler le plus loin.",
  "variante_difficile": "Jouer depuis un lie enfoncé avec un obstacle d'herbe devant la balle et viser une serviette posée sur le green."
 },
 {
  "lieu": [
   "green",
   "parcours",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trouve une zone de rough long entre 25 et 90 mètres d'un green d'entraînement. Avant chaque coup, regarde dans quel sens l'herbe pousse. Joue dix balles vers le green, depuis les deux orientations de grain. Le but : annoncer avant chaque coup si la balle ira plus court ou plus loin, puis vérifier.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-26",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Jouer toutes les balles depuis la même orientation de grain, à une seule distance",
  "critere_reussite": "L'effet annoncé avant le coup (plus court ou plus long) se vérifie sur 7 balles sur 10",
  "variante_difficile": "Changer de distance et de lie à chaque balle, et viser un drapeau avec une zone d'arrêt de 3 mètres"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Choisis un endroit où le sol est ras et dur. Joue d'abord dix pitchs les yeux ouverts, en vérifiant la position de balle dans ton stance. Puis joue dix pitchs les yeux fermés, mains passives, vers un drapeau à 20 mètres. Rouvre les yeux après l'impact et observe le contact.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-27",
  "duree_min": 15,
  "difficulte": 3,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge à faible rebond et une dizaine de balles",
  "variante_facile": "Fermer les yeux seulement au moment du backswing, après avoir pris ses repères.",
  "critere_reussite": "8 pitchs sur 10 les yeux fermés touchent la balle avant le sol, sans coup lamé",
  "variante_difficile": "Alterner les distances de cible à chaque balle, toujours les yeux fermés."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trouve une zone de sol dur ou d'herbe rase près du green. Ouvre la face, resserre ton stance, balle entre les chevilles. Joue dix lobs coupés vers un drapeau à une quinzaine de mètres. Garde les mains et les bras souples : laisse le club faire le travail.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-28",
  "duree_min": 20,
  "difficulte": 3,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge très ouvert, une dizaine de balles",
  "variante_facile": "Rejouer la même série depuis un bon lie d'herbe fournie.",
  "critere_reussite": "7 balles sur 10 frappées sans toucher le sol avant la balle et qui montent haut",
  "variante_difficile": "Alterner un lob depuis le sol dur et un lob depuis le rough sans coup d'essai supplémentaire."
 },
 {
  "lieu": [
   "parcours",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trouve un talus ou une pente. Pose un panier à 20 mètres. Joue cinq balles balle au-dessus des pieds, cinq en dessous, cinq en montée, cinq en descente. But : poser chaque balle dans le panier ou juste à côté.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-29",
  "duree_min": 20,
  "difficulte": 3,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un panier à linge, un seau de balles, un terrain en pente",
  "variante_facile": "Travaille une seule pente par séance, avec une pente douce.",
  "critere_reussite": "Au moins 2 balles sur 5 dans un rayon de 2 mètres du panier pour chacune des quatre pentes.",
  "variante_difficile": "Alterne les quatre pentes au hasard et change la distance du panier."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trace une ligne dans le sable. Pose le talon de ton pied avant sur la ligne et imagine une balle dessus. Fais un swing de wedge à 9 heures et entre dans le sable 10 à 12 cm derrière cette balle. Recule de 15 cm et recommence trois fois. Compare ensuite tes quatre traces.",
  "materiel": [
   "club"
  ],
  "noeud_id": "EX-PJ-30",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge, un râteau pour lisser le sable",
  "variante_facile": "Ne faire que deux traces et viser d'abord la régularité du point d'entrée.",
  "critere_reussite": "Les quatre traces mesurent environ 20 à 25 cm de long et démarrent au même endroit par rapport à la balle imaginaire.",
  "variante_difficile": "Enchaîner six traces sans relever la tête entre chaque et exiger une longueur identique."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Lisse le sable et trace une ligne. Pose six balles dessus, espacées de 15 cm. Garde le talon de ton pied avant sur la ligne. Joue six swings de wedge à 9 heures d'affilée. Ne regarde pas où partent les balles : cherche juste une sortie propre à chaque coup.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-31",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge, six balles, un râteau",
  "variante_facile": "Jouer trois balles seulement, en reprenant son installation entre chaque.",
  "critere_reussite": "Les six balles sortent du bunker sur un coup explosé correct.",
  "variante_difficile": "Exiger que les six balles finissent sur le green après la sortie."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Dans un bunker d'entraînement, trace avec ton club une ligne qui vise le drapeau. Trace une seconde ligne perpendiculaire à la première. Lisse le sable au croisement et pose la balle là. Installe-toi : balle juste à l'intérieur du talon avant, pieds, hanches et épaules parallèles à la ligne. Pied avant ouvert, face ouverte. Répète dix mises en place.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-32",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge pour tracer les lignes, quelques balles",
  "variante_facile": "Faire seulement les mises en place, sans frapper de balle.",
  "critere_reussite": "Sur 10 mises en place, la balle se trouve à chaque fois juste à l'intérieur du talon avant sur la ligne perpendiculaire.",
  "variante_difficile": "Jouer la sortie après chaque mise en place et viser une zone de 3 m autour du drapeau."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Dans un bunker de green, vise un drapeau. Ratisse, puis joue six sorties avec la face ouverte à 45 degrés et la balle au talon du pied avant. Ratisse et recommence six fois. Mesure l'écart moyen à droite du drapeau : c'est l'angle dont tu viseras à gauche la prochaine fois.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-33",
  "duree_min": 20,
  "difficulte": 3,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge de sable, une douzaine de balles, un râteau",
  "variante_facile": "Fais six balles seulement et vise une large zone plutôt qu'un drapeau.",
  "critere_reussite": "Les douze balles sortent du bunker et l'écart à droite reste régulier d'une balle à l'autre",
  "variante_difficile": "Rejoue douze balles en appliquant l'angle trouvé : cherche la balle à moins de 3 m du drapeau."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place dix balles dans le bunker, sur bon lie. Pose ton téléphone sur un sac, à hauteur de taille, de face. Filme chaque sortie au ralenti. Au visionnage, compare l'avance de la tête de club et celle de la balle juste après l'impact : la tête doit aller au moins deux fois plus loin.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-34",
  "duree_min": 20,
  "difficulte": 3,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge, dix balles, un téléphone pour filmer",
  "variante_facile": "Sans vidéo, faire dix swings d'essai dans le sable et vérifier que la traversée est toujours plus longue que le backswing",
  "critere_reussite": "Sur 7 sorties sur 10, la tête de club parcourt au moins le double de la distance de la balle juste après l'impact",
  "variante_difficile": "Alterner balle courte et balle longue en gardant à chaque fois une traversée complète"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Dans le bunker, pose une balle et fais-la tourner en petit cercle pour repousser le sable vers l'extérieur : tu obtiens un cratère réaliste. Refais-le pour dix balles. Avance chaque balle de 5 cm devant le milieu du stance, ouvre la face seulement de moitié, et joue vers le drapeau en acceptant du roulement.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-35",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge de sable et une dizaine de balles",
  "variante_facile": "Creuse un cratère moins marqué et vise seulement la sortie du bunker.",
  "critere_reussite": "7 balles sur 10 sortent du bunker et finissent sur le green",
  "variante_difficile": "Enfonce davantage la balle et vise une zone de 3 m autour du drapeau."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Va dans un bunker d'entraînement. Joue d'abord dix balles depuis de bons lies, jusqu'à sortir régulièrement. Enterre ensuite cinq balles à moitié et joue-les. Change la hauteur de ton finish et la vitesse du club pour voir la trajectoire changer. Garde ces repères pour le parcours.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-36",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "un wedge de sable et une dizaine de balles",
  "variante_facile": "Ne jouer que des bons lies et viser simplement la sortie du bunker",
  "critere_reussite": "8 balles sur 10 sortent du bunker depuis un bon lie, puis 3 sur 5 depuis un lie dégradé",
  "variante_difficile": "Ajouter des lies en pente et des lèvres hautes"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Dans un bunker plat, trace une ligne dans le sable et pose la balle juste devant. Prends un club de plus que la distance, descends un peu ta prise, balle au centre du stance. Garde la poitrine haute et joue dix balles. Le but : que le sable ne soit touché qu'après la ligne, jamais avant.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-37",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : bunker d'entraînement.",
  "materiel_texte": "deux clubs (fer moyen et fer plus ouvert), une dizaine de balles",
  "variante_facile": "Joue des demi-swings, balle un peu plus en arrière dans le stance.",
  "critere_reussite": "7 balles sur 10 sans trace de sable avant la ligne",
  "variante_difficile": "Choisis un bunker avec une lèvre et un club assez ouvert pour la passer, sans perdre le contact."
 },
 {
  "lieu": [
   "parcours",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place dix balles autour du green. Avant chaque coup, fais deux swings d'essai mains passives, copie exacte du coup voulu. Attends de sentir le bon mouvement, puis joue la balle sans rien modifier. Garde les mains et les poignets hors du mouvement : c'est le rythme du corps qui mène.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-38",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Enchaîner un seul swing d'essai puis la balle, sur des chips courts à 5 m",
  "critere_reussite": "8 coups sur 10 joués après des swings d'essai identiques au coup réel, sans coup de mains à l'impact",
  "variante_difficile": "Jouer les dix balles en comptant un score, en se donnant une seule tentative par cible"
 },
 {
  "lieu": [
   "parcours",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Avant chaque coup de petit jeu sur le parcours, fais deux ou trois swings d'essai. Ne regarde ni le club ni tes mains : ferme à demi les yeux et ressens la longueur et la vitesse du mouvement. Répète jusqu'à ce que le swing te paraisse juste pour la distance visée, puis joue sans rien changer.",
  "materiel": [
   "club"
  ],
  "noeud_id": "EX-PJ-39",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un club",
  "variante_facile": "Faire les swings d'essai sur la zone de petit jeu, sans enjeu de score",
  "critere_reussite": "Sur 9 trous, la routine de swings d'essai ressentis est menée avant chaque coup de petit jeu",
  "variante_difficile": "Appliquer la routine sur un coup décisif en compétition ou en match"
 },
 {
  "lieu": [
   "parcours",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Choisis une suite fixe de trois gestes avant le coup : un regard sur la cible, un mouvement d'essai, un pas dans la balle. Compte « un, deux, trois, go ». Joue dix balles d'affilée avec exactement le même ordre et le même tempo. Regarde où part chaque balle avant la suivante.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-40",
  "duree_min": 15,
  "difficulte": 1,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un club et une dizaine de balles",
  "variante_facile": "Répéter le rituel sans balle, cinq fois de suite, pour fixer l'ordre et le tempo.",
  "critere_reussite": "Les dix coups sont précédés du même ordre de gestes, avec une durée très proche d'un coup à l'autre",
  "variante_difficile": "Appliquer le rituel sur chaque coup d'un parcours de neuf trous, sans jamais l'abréger."
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Chez toi, prends une balle en plastique ajourée. Fais un swing d'essai, puis installe-toi à l'adresse. Un seul regard le long de la ligne, puis chippe. Ne vise rien, le résultat n'a aucune importance. Répète dix minutes par jour pendant deux semaines.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-41",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "un wedge et des balles en plastique ajourées, puis une balle réelle",
  "variante_facile": "Réduire à cinq minutes par jour en gardant le même enchaînement",
  "critere_reussite": "L'enchaînement swing d'essai, mise en place, un regard, coup se déroule sans arrêt ni hésitation sur dix répétitions",
  "variante_difficile": "Ajouter une vraie balle après la balle plastique, avec le même rythme d'enchaînement"
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place-toi de façon à avoir un bunker entre toi et le drapeau, avec le drapeau juste derrière le sable. Joue des lobs hauts avec dix balles. Vise une portée courte après le bunker. Ne quitte pas la zone avant d'avoir réussi trois lobs de suite sur le green.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-42",
  "duree_min": 20,
  "difficulte": 3,
  "dispositif": "Lieu : zone de petit jeu, bunker d'entraînement.",
  "materiel_texte": "un wedge très ouvert et dix balles",
  "variante_facile": "Reculer le drapeau visé pour laisser plus de green après le sable.",
  "critere_reussite": "trois lobs consécutifs franchissent le sable et s'arrêtent sur le green",
  "variante_difficile": "Rapprocher encore la cible du bord du bunker."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trouve une zone de petit jeu autorisée près d'un green. Joue dix balles vers un drapeau. Compte : zéro point au-delà d'1,80 m, un point entre 90 cm et 1,80 m, deux points à moins de 90 cm, quatre points si la balle rentre. Note ton total et refais le test régulièrement pour suivre tes progrès.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-43",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge, dix balles, un drapeau ou une cible au sol",
  "variante_facile": "Réduire la distance du coup pour rentrer plus souvent dans les zones à points.",
  "critere_reussite": "Le total des dix balles est noté à chaque séance et progresse d'une session à l'autre",
  "variante_difficile": "Changer de lie et de distance à chaque balle de la série."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends dix balles seulement. Avant chaque coup, choisis une cible précise. Après l'impact, garde les yeux sur la balle jusqu'à l'arrêt complet. Dis à voix haute la hauteur et la distance obtenues avant de replacer une balle. Si tu ne sais pas répondre, la balle ne compte pas.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-44",
  "duree_min": 20,
  "difficulte": 1,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge et une dizaine de balles",
  "variante_facile": "Travailler sur 5 balles vers une seule cible unique.",
  "critere_reussite": "Sur 10 balles, être capable de décrire hauteur et distance de chacune sans regarder à nouveau",
  "variante_difficile": "Jouer vers un green entretenu et décrire en plus le rebond et le roulé, surtout en dessous de 27 mètres."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Garde cinq minutes à la fin de ta séance. Choisis une distance déjà travaillée. Enchaîne des chips jusqu'à en réussir trois d'affilée à moins d'un mètre du drapeau. Recommence autant de fois qu'il le faut. Passe ensuite à la distance suivante.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-45",
  "duree_min": 10,
  "difficulte": 3,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un fer et quelques balles",
  "variante_facile": "Viser trois balles d'affilée à moins de deux mètres du drapeau.",
  "critere_reussite": "Trois chips consécutifs s'arrêtent à moins d'un mètre du drapeau.",
  "variante_difficile": "Choisir trois nouvelles situations à chaque séance : montée, descente, pente latérale."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Prends ton sand wedge et ton wedge le moins ouvert. Joue cinq petits pitchs avec chacun depuis une herbe épaisse, puis cinq avec chacun depuis un sol ras ou dur. Observe le contact : où le club glisse, où il rebondit avant la balle. Le but : savoir quel wedge prendre selon le sol.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-46",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "deux wedges, une vingtaine de balles",
  "variante_facile": "Commence par l'herbe épaisse seulement.",
  "critere_reussite": "Pour chaque sol, le wedge au contact le plus net est identifié sur au moins 4 balles sur 5",
  "variante_difficile": "Refais la série face ouverte et observe ce que ça change sur chaque sol."
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose chaque wedge sur une table, face square, et regarde la semelle de profil, à hauteur d'yeux. Repère de combien l'arrière descend sous le bord d'attaque. Ouvre ensuite la face et regarde à nouveau. Classe tes wedges du plus rebondi au moins rebondi.",
  "materiel": [
   "club"
  ],
  "noeud_id": "EX-PJ-47",
  "duree_min": 5,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "tes wedges et une table",
  "variante_facile": "Compare seulement deux wedges.",
  "critere_reussite": "Les wedges sont classés et le joueur sait dire lequel prendre sur sol dur et lequel dans le sable",
  "variante_difficile": "Note pour chaque wedge les lies où tu le préfères, puis vérifie-le au practice."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Avant ta séance, brosse les rainures de tes wedges. Passe l'ongle en travers de la face : il doit accrocher dans chaque rainure. Joue cinq pitchs face propre, puis cinq après avoir frotté de la terre humide sur la face. Compare la façon dont la balle s'arrête.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-48",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": "Lieu : zone de petit jeu.",
  "materiel_texte": "un wedge, une brosse, une dizaine de balles",
  "variante_facile": "Contente-toi du test de l'ongle et du nettoyage avant chaque séance.",
  "critere_reussite": "La différence d'arrêt est constatée et le joueur sait si ses rainures accrochent encore",
  "variante_difficile": "Refais la comparaison entre un wedge ancien et un wedge récent."
 },
 {
  "lieu": [
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur un sol dur ou une herbe très rase, prends un fer 8 ou 9. Balle au centre, mains légèrement devant, poids sur le pied avant. Pose une serviette à une largeur de main derrière la balle. Joue dix chips roulés sans toucher la serviette. Le but : la semelle frôle le sol sans rebondir avant la balle.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-49",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": "Lieu : zone de petit jeu, sol dur ou herbe rase.",
  "materiel_texte": "un fer 8 ou 9, une serviette, une dizaine de balles",
  "variante_facile": "Commence sur une herbe courte mais souple, avant de passer au sol dur.",
  "critere_reussite": "8 chips sur 10 sans toucher la serviette, la balle prise avant le sol",
  "variante_difficile": "Alterne fer 9 et sand wedge sur le même sol et compare le contact."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose cinq balles sur l'avant-green, à deux ou trois mètres du bord. Joue chaque balle deux fois : une au putter, comme un putt un peu plus appuyé, une en chip. Note laquelle finit le plus près du trou. Le but : savoir quand le putter est le coup le plus simple.",
  "materiel": [
   "club",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PJ-50",
  "duree_min": 15,
  "difficulte": 1,
  "dispositif": "Lieu : avant-green d'un green d'entraînement.",
  "materiel_texte": "un putter, un wedge, cinq balles",
  "variante_facile": "Commence à un mètre du bord, sur une herbe rase et plate.",
  "critere_reussite": "Sur les cinq paires, le joueur sait dire de quelles positions le putter finit plus près que le chip",
  "variante_difficile": "Recule à cinq mètres du bord ou choisis un avant-green en pente."
 },
 {
  "lieu": [
   "green",
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Plante deux tees à 50 cm devant ta balle, à peine plus écartés qu'une balle ; à la maison, pose deux pièces. Joue dix putts de 2 m : la balle doit passer la porte sans toucher. À 8 sur 10, resserre la porte.",
  "materiel": [],
  "noeud_id": "EX-PUT-01",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "deux tees, ou deux pièces à la maison",
  "variante_facile": "Porte plus large et putts d'un mètre.",
  "critere_reussite": "8 balles sur 10 passent la porte",
  "variante_difficile": "Porte à peine plus large que la balle, putts de 3 m."
 },
 {
  "lieu": [
   "green",
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Plante un tee contre le talon et un contre la pointe de ton putter, à peine plus larges que la tête. Putte sans toucher les tees. Si tu en touches un, ton putter semble dévier pendant le geste.",
  "materiel": [],
  "noeud_id": "EX-PUT-02",
  "duree_min": 5,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "deux tees, ou deux petits objets",
  "variante_facile": "Tees un peu plus écartés.",
  "critere_reussite": "10 putts sans toucher un tee",
  "variante_difficile": "Tees serrés à un demi-centimètre de chaque côté de la tête."
 },
 {
  "lieu": [
   "green",
   "parcours"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Choisis ta ligne, puis pose une pièce à 30 cm devant la balle, dessus. Oublie le trou : ton seul but est de faire rouler la balle sur la pièce. Sur le parcours, choisis une tache d'herbe.",
  "materiel": [],
  "noeud_id": "EX-PUT-03",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "une pièce",
  "variante_facile": "Pièce à 20 cm, putts droits.",
  "critere_reussite": "la balle passe sur la pièce 8 fois sur 10",
  "variante_difficile": "Pièce à 50 cm sur un putt en dévers."
 },
 {
  "lieu": [
   "green",
   "practice"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Pose un club au sol pointé vers le trou, à côté de ta balle. Place ton putter perpendiculaire au club et tes pieds parallèles. Puis regarde de derrière : tu sais enfin où tu vises vraiment.",
  "materiel": [
   "club"
  ],
  "noeud_id": "EX-PUT-04",
  "duree_min": 5,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "club",
  "variante_facile": "Vérifie seulement la face.",
  "critere_reussite": "face et pieds parallèles au club à chaque mise en place",
  "variante_difficile": "Mets-toi en place sans le club, puis pose-le pour contrôler."
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose un miroir au sol, la balle dessus. À l'adresse, note où sont tes yeux par rapport à la balle et vérifie que tes épaules suivent la ligne. Le but : retrouver exactement la même position à chaque putt.",
  "materiel": [
   "miroir"
  ],
  "noeud_id": "EX-PUT-05",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "miroir",
  "variante_facile": "Cinq minutes, sans balle.",
  "critere_reussite": "même position des yeux et des épaules sur 10 mises en place",
  "variante_difficile": "Avec balle et une porte de tees sur le miroir."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Plante des tees à 3, 6 et 9 m. Joue deux balles vers chaque tee, en montant puis en redescendant. Le but n'est pas le trou : chaque balle doit s'arrêter à moins d'une longueur de putter du tee.",
  "materiel": [
   "tees",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-06",
  "duree_min": 15,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "balles, tees",
  "variante_facile": "Tees à 2, 4 et 6 m.",
  "critere_reussite": "5 balles sur 6 à moins d'une longueur de putter",
  "variante_difficile": "Tees à 5, 10 et 15 m, une seule balle par tee."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trace autour du trou un cercle d'une longueur de putter avec quelques tees. Joue des putts de 8 à 15 m : chaque balle doit finir dans le cercle, devant ou derrière le trou, peu importe.",
  "materiel": [
   "tees",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-07",
  "duree_min": 15,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "balles, club",
  "variante_facile": "Cercle de deux longueurs de putter.",
  "critere_reussite": "7 balles sur 10 dans le cercle",
  "variante_difficile": "Cercle d'une longueur de putter, putts de 15 à 20 m."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Plante un tee 40 cm derrière le trou. Joue des putts de 2 à 5 m : la balle doit passer le trou sans atteindre le tee. Tu apprends la bonne vitesse d'arrivée, ni courte ni trop forte.",
  "materiel": [
   "tees"
  ],
  "noeud_id": "EX-PUT-08",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "tees",
  "variante_facile": "Tee à 60 cm, putts de 2 m.",
  "critere_reussite": "8 balles sur 10 entre le trou et le tee",
  "variante_difficile": "Tee à 30 cm, putts de 5 m en descente."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur des putts de 6 à 10 m, mets-toi en place, puis regarde le trou pendant tout le putt. Compare avec tes putts habituels : beaucoup de joueurs dosent mieux comme ça. Vois si c'est ton cas.",
  "materiel": [],
  "noeud_id": "EX-PUT-09",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "aucun",
  "variante_facile": "Putts de 4 à 6 m.",
  "critere_reussite": "la distance moyenne restante baisse sur 3 séries de 5 putts",
  "variante_difficile": "Putts de 10 à 15 m, en alternant montée et descente."
 },
 {
  "lieu": [
   "green",
   "maison"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Règle un métronome vers 75 battements. Le recul part sur un battement, l'impact tombe sur le suivant, quelle que soit la distance. Seule l'amplitude change, jamais le rythme.",
  "materiel": [
   "metronome"
  ],
  "noeud_id": "EX-PUT-10",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "métronome (téléphone)",
  "variante_facile": "Sans balle, juste le rythme.",
  "critere_reussite": "impact sur le battement 8 fois sur 10",
  "variante_difficile": "Trois distances d'affilée au même rythme."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Avant de partir, choisis un repère à dix pas (une tache d'herbe ou la frange), sans trou. Joue trois balles avec ton geste habituel pour cette distance. Courtes ou longues : tu connais la vitesse du jour. Ajuste, puis refais-le en montée et en descente.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-11",
  "duree_min": 5,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "balles",
  "variante_facile": "Repère à cinq pas, sur le plat.",
  "critere_reussite": "après réglage, les trois balles à moins d'un mètre du repère",
  "variante_difficile": "Repères à dix et vingt pas, en montée et en descente."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Choisis un trou sur une pente. Joue trois balles de 5 m en montée, puis trois de 5 m en descente. Remarque combien ton geste change pour la même distance : c'est ce qui te manque sur le parcours.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-12",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "balles",
  "variante_facile": "Putts de 3 m.",
  "critere_reussite": "toutes les balles à moins d'un mètre",
  "variante_difficile": "Putts de 8 m, une seule balle de chaque côté."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place huit balles autour du trou, à un mètre, comme les heures d'une horloge. Rentre-les une par une avec ta routine complète. Chaque balle a sa pente : tu travailles la ligne et la décision.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-13",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "balles, tees",
  "variante_facile": "Six balles à 60 cm.",
  "critere_reussite": "faire le tour sans rater",
  "variante_difficile": "Huit balles à 1,20 m sur un trou en pente."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Rentre dix putts d'un mètre d'affilée. Au premier raté, tu repars à zéro. Les derniers putts deviennent difficiles : c'est voulu, tu t'entraînes à jouer avec l'enjeu.",
  "materiel": [],
  "noeud_id": "EX-PUT-14",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "aucun",
  "variante_facile": "Cinq d'affilée.",
  "critere_reussite": "10 d'affilée (confirmé : 20 à 1,20 m)",
  "variante_difficile": "Vingt d'affilée à 1,20 m."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Six balles à 2 m autour du trou. Putt rentré : +1 point. Putt raté : −1 point. Il faut finir à +2 ou plus (4 réussis sur 6) pour gagner, sinon tu recommences. Joue chaque putt comme en partie.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-15",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "balles",
  "variante_facile": "Finir à 0 (3 sur 6).",
  "critere_reussite": "finir à +2 ou plus",
  "variante_difficile": "Balles à 3 m, finir à +4 (5 sur 6)."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire"
  ],
  "consigne": "Fais le tour du trou à 2 m et cherche l'endroit d'où le putt est droit : il est en dessous ou au-dessus du trou. Une fois trouvé, tu sais de quel côté tout le reste penche.",
  "materiel": [],
  "noeud_id": "EX-PUT-16",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "aucun",
  "variante_facile": "Sur un green presque plat.",
  "critere_reussite": "le putt droit rentre 3 fois sur 3",
  "variante_difficile": "À 4 m du trou, sur un green très pentu."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur un putt en dévers, plante deux tees côté bas du trou. La balle doit entrer par le haut, sans jamais passer côté bas. Tu apprends à jouer assez de pente.",
  "materiel": [
   "tees"
  ],
  "noeud_id": "EX-PUT-17",
  "duree_min": 10,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "tees",
  "variante_facile": "Pente légère, putts de 2 m.",
  "critere_reussite": "aucune balle côté bas sur 10",
  "variante_difficile": "Forte pente, putts de 4 m."
 },
 {
  "lieu": [
   "green",
   "parcours"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Avant chaque putt : la pente (montée, plat, descente), puis la vitesse, puis la ligne. Une fois au-dessus de la balle, c'est décidé, tu ne relis plus. Fais-le sur chaque putt d'entraînement.",
  "materiel": [],
  "noeud_id": "EX-PUT-18",
  "duree_min": null,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "aucun",
  "variante_facile": "Seulement la pente et la vitesse.",
  "critere_reussite": "décision prise avant de se placer, à chaque putt",
  "variante_difficile": "Les trois temps en moins de 20 secondes."
 },
 {
  "lieu": [
   "green",
   "maison"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Joue des putts d'un à deux mètres avec ta main du bas seule (la droite pour un droitier), sans serrer. Observe si la balle part droit quand ta main reste relâchée. Puis reprends le grip à deux mains en gardant cette sensation.",
  "materiel": [],
  "noeud_id": "EX-PUT-19",
  "duree_min": 5,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "aucun",
  "variante_facile": "Putts de 50 cm.",
  "critere_reussite": "la balle part droit 8 fois sur 10",
  "variante_difficile": "Putts de 3 m, main du bas seule."
 },
 {
  "lieu": [
   "green",
   "maison"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur des putts d'un mètre, mets-toi en place, puis ferme les yeux avant de lancer le geste. Sans le regard sur la balle, la crispation à l'impact peut diminuer. Ouvre les yeux pour voir le résultat.",
  "materiel": [],
  "noeud_id": "EX-PUT-20",
  "duree_min": 5,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "aucun",
  "variante_facile": "Putts de 50 cm.",
  "critere_reussite": "geste fluide, balle rentrée 7 fois sur 10",
  "variante_difficile": "Putts d'1,50 m, yeux fermés dès la mise en place."
 },
 {
  "lieu": [
   "green",
   "maison"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Marque la face du putter, puis joue dix putts de 2 m sans changer ton geste entre les balles. Regarde où la marque s'efface : le centre est la zone visée. Si l'empreinte est souvent vers le talon ou la pointe, ton contact est décentré.",
  "materiel": [
   "marqueur_face"
  ],
  "noeud_id": "EX-PUT-21",
  "duree_min": null,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "spray ou poudre pour pieds, ou ruban adhésif de peintre sur la face",
  "variante_facile": "Putts de 1 m.",
  "critere_reussite": "8 impacts sur 10 dans la zone centrale (environ un centimètre autour du centre)",
  "variante_difficile": "Putts de 4 m, impact au centre 9 fois sur 10."
 },
 {
  "lieu": [
   "parcours"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pendant une partie, note pour chaque trou la distance de ton premier putt : moins de 3 m, 3 à 8 m, 8 à 10 m, plus de 10 m. Après 9 ou 18 trous, regarde la répartition. Si la plupart partent de plus de 10 m, le levier est aussi dans tes approches, pas seulement dans ton putting.",
  "materiel": [],
  "noeud_id": "EX-PUT-22",
  "duree_min": null,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "carte de score et crayon",
  "variante_facile": "Noter seulement « court / long » (plus ou moins de 5 m).",
  "critere_reussite": "la distance du premier putt est notée sur au moins 9 trous",
  "variante_difficile": "Noter aussi si le premier putt a fini à moins d'un mètre."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Joue 10 putts de 4 m et note combien rentrent. Garde ce chiffre et compare-le à tes prochaines séries, jamais à une seule. Pour situer tes attentes : sur le parcours, les amateurs en rentrent environ deux sur dix à cette distance, quel que soit leur index. Ton repère, ce n'est pas la télévision.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-23",
  "duree_min": null,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "balles, tees",
  "variante_facile": "10 putts à 2 m (sur le parcours : environ quatre sur dix).",
  "critere_reussite": "ta série est notée et tu la compares à tes séries précédentes, sans jugement",
  "variante_difficile": "Refaire à 4 m et 6 m, puis comparer les trois distances."
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Joue dix putts d'un mètre avec ta routine complète. Mise une petite récompense ou un petit gage : tout raté coûte un point. Termine avec 8 points ou plus, sinon recommence : chaque putt compte, comme en partie. Observe si ton geste, ta respiration ou ton attention changent lorsque l'enjeu augmente.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-24",
  "duree_min": null,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "tapis de putting ou moquette, un verre ou une pièce comme trou, 10 balles",
  "variante_facile": "Putts de 50 cm.",
  "critere_reussite": "8 réussis sur 10, avec une routine identique à chaque putt",
  "variante_difficile": "20 d'affilée, ou 10 d'affilée sans raté."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur un green lent ou humide, joue trois balles de 6 m avec ton geste habituel : elles restent sans doute courtes. Allonge un peu le recul et rejoue trois balles, jusqu'à ce qu'elles s'arrêtent entre le trou et 50 cm derrière. Retiens ce recul, puis teste-le sur 3 m et 9 m.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-25",
  "duree_min": null,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "balles, tees",
  "variante_facile": "4 m.",
  "critere_reussite": "trois balles de 6 m passent le trou, sans dépasser 50 cm",
  "variante_difficile": "10 m en montée."
 },
 {
  "lieu": [
   "maison"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Pose une règle d'environ 90 cm à plat sur une surface bien plane, la balle à un bout. Putte pour que la balle roule jusqu'à l'autre bout sans tomber. Vise dix balles d'affilée ; si une tombe, tu repars de zéro. Quelques minutes chaque jour, pendant cinq semaines.",
  "materiel": [],
  "noeud_id": "EX-PUT-26",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": "Lieu : maison, sur une surface bien plane.",
  "materiel_texte": "une règle d'environ 90 cm (recouverte de feutrine si possible), quelques balles, ton putter",
  "variante_facile": "Commencer sur une règle plus large ou deux règles côte à côte.",
  "critere_reussite": "Dix balles d'affilée roulent jusqu'au bout de la règle sans tomber.",
  "variante_difficile": "Placer la règle sur le green d'entraînement, avec un trou au bout."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur un putt de un mètre, plante un tee à 30 cm derrière ta balle, dans le prolongement de la ligne. Putte sans toucher le tee au backswing. Joue dix putts ainsi, puis dix avec ton backswing habituel, et compare le nombre de putts rentrés.",
  "materiel": [
   "tees",
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-27",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "un tee, dix balles, ton putter",
  "variante_facile": "Commencer à 60 cm.",
  "critere_reussite": "Sur deux séries de dix putts, tu compares le nombre rentré avec le tee et sans le tee.",
  "variante_difficile": "Reculer à 1,5 m en gardant le tee à 30 cm."
 },
 {
  "lieu": [
   "green",
   "parcours"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Avant un long putt, fais trois swings d'essai en regardant le trou. Le premier trop court : « ça finirait court ». Le deuxième trop long : « ça passerait loin ». Le troisième entre les deux : « c'est juste ». Puis place-toi et putte sans chercher à recopier ce dernier swing.",
  "materiel": [],
  "noeud_id": "EX-PUT-28",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": "Sur le parcours, avant chaque long putt ; à répéter d'abord au green d'entraînement.",
  "materiel_texte": "quelques balles, ton putter",
  "variante_facile": "Faire seulement le swing trop court et le juste.",
  "critere_reussite": "Sur 10 longs putts, tu fais les trois swings d'essai à chaque fois, sans en ajouter.",
  "variante_difficile": "Jouer la routine sur des putts de 15 m en descente."
 },
 {
  "lieu": [
   "green",
   "parcours"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur le green d'entraînement, chronomètre ta routine : lecture, point de visée, deux swings d'essai, placement, deux regards au trou, frappe. Garde la même durée sur chaque putt, court ou long. Au moment de frapper, dis-toi : « regarde, regarde, va ».",
  "materiel": [],
  "noeud_id": "EX-PUT-29",
  "duree_min": 15,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "un chronomètre (téléphone), dix balles, ton putter",
  "variante_facile": "Chronométrer seulement le temps passé au-dessus de la balle.",
  "critere_reussite": "Sur 10 putts, l'écart entre ta routine la plus courte et la plus longue reste sous 5 secondes.",
  "variante_difficile": "Faire chronométrer ta routine par un partenaire pendant une partie."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "À deux, choisis un putt entre 2 et 3 m et joue-le. S'il rentre, ton partenaire doit le rentrer aussi ; s'il le rate, il prend une lettre. Celui qui a rentré le dernier putt choisit le suivant. Le premier à épeler H-O-R-S-E perd. Joue ta routine complète sur chaque putt.",
  "materiel": [],
  "noeud_id": "EX-PUT-30",
  "duree_min": 20,
  "difficulte": 2,
  "dispositif": "À deux joueurs.",
  "materiel_texte": "deux balles, ton putter, un partenaire",
  "variante_facile": "Jouer à un putt entre 1,5 et 2 m.",
  "critere_reussite": "Une partie complète est jouée avec ta routine sur chaque putt.",
  "variante_difficile": "Jouer uniquement des putts en pente."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Sur le green d'entraînement, place-toi du côté bas d'un trou. Imagine qu'il se remplit d'eau : par où déborde-t-elle en premier ? C'est l'entrée de ton putt. Note ta lecture, puis vérifie la pente avec un niveau ou une appli. Recommence sur cinq trous.",
  "materiel": [],
  "noeud_id": "EX-PUT-31",
  "duree_min": 15,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "un niveau à bulle ou une appli de pente sur téléphone",
  "variante_facile": "Choisir des trous à pente évidente.",
  "critere_reussite": "Sur 5 trous, le sens de pente que tu as lu est confirmé par le niveau au moins 4 fois.",
  "variante_difficile": "Lire aussi la quantité de pente et la vérifier en jouant le putt."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "intermediaire",
   "confirme"
  ],
  "consigne": "Trace une ligne sur une balle et pointe-la vers le trou, sur un putt droit de 3 m. Place-toi et tourne la tête vers le trou. Si la ligne paraît décalée, rapproche ou éloigne ta tête, ou incline-la un peu, jusqu'à ce qu'elle paraisse droite. Puis joue dix putts depuis cette position.",
  "materiel": [],
  "noeud_id": "EX-PUT-32",
  "duree_min": 15,
  "difficulte": 2,
  "dispositif": null,
  "materiel_texte": "un marqueur pour tracer une ligne sur la balle, dix balles, un miroir de putting (variante)",
  "variante_facile": "Faire la vérification sur un putt droit de 1,5 m.",
  "critere_reussite": "Depuis l'adresse, la ligne paraît pointer le trou et 8 putts sur 10 rentrent.",
  "variante_difficile": "Vérifier ensuite avec un miroir de putting posé au sol."
 },
 {
  "lieu": [
   "green"
  ],
  "niveau": [
   "debutant",
   "intermediaire",
   "confirme"
  ],
  "consigne": "Place huit balles en cercle à 60 cm autour d'un trou. Rentre-les toutes en changeant de vitesse : certaines fermes et droit dans le trou, d'autres très lentes par le côté haut, d'autres à vitesse moyenne. Note la vitesse où tu te sens le plus à l'aise.",
  "materiel": [
   "plusieurs_balles"
  ],
  "noeud_id": "EX-PUT-33",
  "duree_min": 10,
  "difficulte": 1,
  "dispositif": null,
  "materiel_texte": "huit balles, ton putter",
  "variante_facile": "Rester sur un green plat, avec seulement deux vitesses.",
  "critere_reussite": "Les huit putts rentrent, et tu sais dire quelle vitesse te met le plus en confiance.",
  "variante_difficile": "Refaire le cercle sur une pente, en gardant les trois vitesses."
 }
]$nils_kg$::jsonb);
insert into gr_a_src values ('liens', $nils_kg$[
 {
  "id": 1,
  "type": "appartient_a",
  "cible": "L06",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 2,
  "type": "appartient_a",
  "cible": "L05",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 3,
  "type": "appartient_a",
  "cible": "L07",
  "poids": 1,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 4,
  "type": "appartient_a",
  "cible": "L08",
  "poids": 1,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 5,
  "type": "appartient_a",
  "cible": "L02",
  "poids": 1,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 6,
  "type": "appartient_a",
  "cible": "L07",
  "poids": 1,
  "source": "LV_PUT_CALIBRAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 7,
  "type": "appartient_a",
  "cible": "L08",
  "poids": 1,
  "source": "LV_PUT_CALIBRAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 8,
  "type": "appartient_a",
  "cible": "L01",
  "poids": 1,
  "source": "LV_PUT_STRATEGIE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 9,
  "type": "appartient_a",
  "cible": "L09",
  "poids": 1,
  "source": "LV_PUT_STRATEGIE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 10,
  "type": "appartient_a",
  "cible": "L04",
  "poids": 1,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 11,
  "type": "appartient_a",
  "cible": "L03",
  "poids": 1,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 12,
  "type": "appartient_a",
  "cible": "L03",
  "poids": 1,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 13,
  "type": "appartient_a",
  "cible": "L04",
  "poids": 1,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 14,
  "type": "se_corrige_par",
  "cible": "LV_PUT_LIGNE",
  "poids": 1,
  "source": "C-PUT-FACE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 15,
  "type": "se_corrige_par",
  "cible": "LV_PUT_LIGNE",
  "poids": 1,
  "source": "C-PUT-ALIGN",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 16,
  "type": "se_corrige_par",
  "cible": "LV_PUT_LIGNE",
  "poids": 1,
  "source": "C-PUT-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 17,
  "type": "se_corrige_par",
  "cible": "LV_PUT_DOSAGE",
  "poids": 0.5,
  "source": "C-PUT-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 18,
  "type": "se_corrige_par",
  "cible": "LV_PUT_LECTURE",
  "poids": 1,
  "source": "C-PUT-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 19,
  "type": "se_corrige_par",
  "cible": "LV_PUT_CALIBRAGE",
  "poids": 1,
  "source": "C-PUT-VITLUE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 20,
  "type": "se_corrige_par",
  "cible": "LV_PUT_LECTURE",
  "poids": 0.5,
  "source": "C-PUT-VITLUE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 21,
  "type": "se_corrige_par",
  "cible": "LV_PUT_DOSAGE",
  "poids": 1,
  "source": "C-PUT-AMPLITUDE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 22,
  "type": "se_corrige_par",
  "cible": "LV_PUT_DOSAGE",
  "poids": 1,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 23,
  "type": "se_corrige_par",
  "cible": "LV_PUT_LECTURE",
  "poids": 0.5,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 24,
  "type": "se_corrige_par",
  "cible": "LV_PUT_STRATEGIE",
  "poids": 1,
  "source": "C-PUT-CIBLE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 25,
  "type": "se_corrige_par",
  "cible": "LV_PUT_DOSAGE",
  "poids": 0.5,
  "source": "C-PUT-CIBLE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 26,
  "type": "se_corrige_par",
  "cible": "LV_PUT_STRATEGIE",
  "poids": 1,
  "source": "C-PUT-ATTENTES",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 27,
  "type": "se_corrige_par",
  "cible": "LV_PUT_FINITION",
  "poids": 1,
  "source": "C-PUT-ROUTINE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 28,
  "type": "se_corrige_par",
  "cible": "LV_PUT_PRESSION",
  "poids": 0.5,
  "source": "C-PUT-ROUTINE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 29,
  "type": "se_corrige_par",
  "cible": "LV_PUT_PRESSION",
  "poids": 1,
  "source": "C-PUT-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 30,
  "type": "se_corrige_par",
  "cible": "LV_PUT_PRESSION",
  "poids": 1,
  "source": "C-PUT-YIPS",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 31,
  "type": "se_corrige_par",
  "cible": "LV_PUT_CALIBRAGE",
  "poids": 1,
  "source": "C-PUT-ADAPT",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 32,
  "type": "departage",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "Q-PUT-OU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "les longs putts"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 33,
  "type": "departage",
  "cible": "C-PUT-CIBLE",
  "poids": 1,
  "source": "Q-PUT-OU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "les longs putts"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 34,
  "type": "departage",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "Q-PUT-OU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "les petits putts"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 35,
  "type": "departage",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "Q-PUT-OU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "les petits putts"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 36,
  "type": "departage",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "Q-PUT-OU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "la lecture"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 37,
  "type": "departage",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "Q-PUT-DEPART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "non, elle part à côté"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 38,
  "type": "departage",
  "cible": "C-PUT-ALIGN",
  "poids": 1,
  "source": "Q-PUT-DEPART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "non, elle part à côté"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 39,
  "type": "departage",
  "cible": "C-PUT-CONTACT",
  "poids": 1,
  "source": "Q-PUT-DEPART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "non, elle part à côté"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 40,
  "type": "departage",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "Q-PUT-DEPART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "oui, elle part bien"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 41,
  "type": "departage",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "Q-PUT-DEPART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "oui, elle part bien"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 42,
  "type": "departage",
  "cible": "C-PUT-ARRIVEE",
  "poids": 1,
  "source": "Q-PUT-DEPART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "oui, elle part bien"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 43,
  "type": "departage",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "Q-PUT-COTE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "toujours du même côté"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 44,
  "type": "departage",
  "cible": "C-PUT-ALIGN",
  "poids": 1,
  "source": "Q-PUT-COTE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "toujours du même côté"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 45,
  "type": "departage",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "Q-PUT-COTE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "des deux côtés"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 46,
  "type": "departage",
  "cible": "C-PUT-ROUTINE",
  "poids": 1,
  "source": "Q-PUT-COTE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "des deux côtés"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 48,
  "type": "departage",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "Q-PUT-SENS",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "les deux"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 49,
  "type": "departage",
  "cible": "C-PUT-CONTACT",
  "poids": 1,
  "source": "Q-PUT-SENS",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "les deux"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 50,
  "type": "departage",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "Q-PUT-SENS",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "toujours dans le même sens"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 51,
  "type": "departage",
  "cible": "C-PUT-ADAPT",
  "poids": 1,
  "source": "Q-PUT-SENS",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "toujours dans le même sens"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 52,
  "type": "departage",
  "cible": "C-PUT-CIBLE",
  "poids": 1,
  "source": "Q-PUT-PREMIER",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "le premier reste loin"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 53,
  "type": "departage",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "Q-PUT-PREMIER",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "le premier reste loin"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 54,
  "type": "departage",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "Q-PUT-PREMIER",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "le premier reste loin"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 55,
  "type": "departage",
  "cible": "C-PUT-ROUTINE",
  "poids": 1,
  "source": "Q-PUT-PREMIER",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "c'est le deuxième qui rate"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 56,
  "type": "departage",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "Q-PUT-PREMIER",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "c'est le deuxième qui rate"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 57,
  "type": "departage",
  "cible": "C-PUT-PROXIMITE",
  "poids": 1,
  "source": "Q-PUT-DISTANCE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "souvent plus de 10 m"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 58,
  "type": "departage",
  "cible": "C-PUT-CIBLE",
  "poids": 1,
  "source": "Q-PUT-DISTANCE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt de 3 à 8 m"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 59,
  "type": "departage",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "Q-PUT-DISTANCE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt de 3 à 8 m"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 61,
  "type": "departage",
  "cible": "C-PUT-ROUTINE",
  "poids": 1,
  "source": "Q-PUT-ENJEU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "oui, même à l'entraînement"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 62,
  "type": "departage",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "Q-PUT-ENJEU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "non, seulement quand ça compte"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 63,
  "type": "departage",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "Q-PUT-PENTEVIT",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "sur la pente"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 64,
  "type": "departage",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "Q-PUT-PENTEVIT",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "sur la vitesse"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 65,
  "type": "departage",
  "cible": "C-PUT-ARRIVEE",
  "poids": 1,
  "source": "Q-PUT-PENTEVIT",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "sur la vitesse"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 66,
  "type": "departage",
  "cible": "C-PUT-ARRIVEE",
  "poids": 1,
  "source": "Q-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "elle arrive vite"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 67,
  "type": "departage",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "Q-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "elle meurt avant"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 69,
  "type": "departage",
  "cible": "C-PUT-ATTENTES",
  "poids": 1,
  "source": "Q-PUT-ECART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "ils passent près"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 70,
  "type": "departage",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "Q-PUT-ECART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "largement"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 71,
  "type": "departage",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "Q-PUT-ECART",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "largement"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 72,
  "type": "departage",
  "cible": "C-PUT-ADAPT",
  "poids": 1,
  "source": "Q-PUT-REGLAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "non, rarement"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 73,
  "type": "departage",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "Q-PUT-REGLAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "non, rarement"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 75,
  "type": "revele",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "PUT-00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 76,
  "type": "revele",
  "cible": "C-PUT-CIBLE",
  "poids": 1,
  "source": "PUT-00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 77,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "PUT-00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 78,
  "type": "revele",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "PUT-00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 79,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "PUT-00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 80,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 81,
  "type": "revele",
  "cible": "C-PUT-ALIGN",
  "poids": 1,
  "source": "PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 82,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 0.5,
  "source": "PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 83,
  "type": "revele",
  "cible": "C-PUT-ARRIVEE",
  "poids": 0.5,
  "source": "PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 84,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 85,
  "type": "revele",
  "cible": "C-PUT-ALIGN",
  "poids": 1,
  "source": "PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 86,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 0.5,
  "source": "PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 87,
  "type": "revele",
  "cible": "C-PUT-ARRIVEE",
  "poids": 0.5,
  "source": "PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 88,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 89,
  "type": "revele",
  "cible": "C-PUT-ALIGN",
  "poids": 0.5,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 90,
  "type": "revele",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 91,
  "type": "revele",
  "cible": "C-PUT-ROUTINE",
  "poids": 1,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 92,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 0.5,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 93,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 94,
  "type": "revele",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 95,
  "type": "revele",
  "cible": "C-PUT-ARRIVEE",
  "poids": 0.5,
  "source": "PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 96,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 97,
  "type": "revele",
  "cible": "C-PUT-ARRIVEE",
  "poids": 1,
  "source": "PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 98,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 0.5,
  "source": "PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 99,
  "type": "revele",
  "cible": "C-PUT-ARRIVEE",
  "poids": 1,
  "source": "PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 100,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 0.5,
  "source": "PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 101,
  "type": "revele",
  "cible": "C-PUT-CONTACT",
  "poids": 0.5,
  "source": "PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 102,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 103,
  "type": "revele",
  "cible": "C-PUT-ARRIVEE",
  "poids": 1,
  "source": "PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 104,
  "type": "revele",
  "cible": "C-PUT-ALIGN",
  "poids": 0.5,
  "source": "PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 105,
  "type": "revele",
  "cible": "C-PUT-ATTENTES",
  "poids": 1,
  "source": "PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 106,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 0.5,
  "source": "PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 107,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 0.5,
  "source": "PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 108,
  "type": "revele",
  "cible": "C-PUT-PROXIMITE",
  "poids": 1,
  "source": "PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 109,
  "type": "revele",
  "cible": "C-PUT-CIBLE",
  "poids": 0.5,
  "source": "PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 110,
  "type": "revele",
  "cible": "C-PUT-CIBLE",
  "poids": 1,
  "source": "PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 111,
  "type": "revele",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 112,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 0.5,
  "source": "PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 113,
  "type": "revele",
  "cible": "C-PUT-ROUTINE",
  "poids": 0.5,
  "source": "PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 114,
  "type": "revele",
  "cible": "C-PUT-ADAPT",
  "poids": 1,
  "source": "PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 115,
  "type": "revele",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 0.5,
  "source": "PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 116,
  "type": "revele",
  "cible": "C-PUT-ADAPT",
  "poids": 1,
  "source": "PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 117,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 118,
  "type": "revele",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 119,
  "type": "revele",
  "cible": "C-PUT-CIBLE",
  "poids": 0.5,
  "source": "PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 120,
  "type": "revele",
  "cible": "C-PUT-ROUTINE",
  "poids": 0.5,
  "source": "PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 121,
  "type": "revele",
  "cible": "C-PUT-PRESSION",
  "poids": 1,
  "source": "PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 122,
  "type": "revele",
  "cible": "C-PUT-YIPS",
  "poids": 0.5,
  "source": "PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 123,
  "type": "revele",
  "cible": "C-PUT-ROUTINE",
  "poids": 1,
  "source": "PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 124,
  "type": "revele",
  "cible": "C-PUT-CIBLE",
  "poids": 1,
  "source": "PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 125,
  "type": "revele",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 126,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 0.5,
  "source": "PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 127,
  "type": "revele",
  "cible": "C-PUT-ROUTINE",
  "poids": 0.5,
  "source": "PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 128,
  "type": "revele",
  "cible": "C-PUT-PROXIMITE",
  "poids": 0.5,
  "source": "PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 129,
  "type": "revele",
  "cible": "C-PUT-PENTE",
  "poids": 1,
  "source": "PUT-16",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 130,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "PUT-16",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 131,
  "type": "revele",
  "cible": "C-PUT-AMPLITUDE",
  "poids": 1,
  "source": "PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 132,
  "type": "revele",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 133,
  "type": "revele",
  "cible": "C-PUT-CIBLE",
  "poids": 0.5,
  "source": "PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 134,
  "type": "s_entraine_par",
  "cible": "EX-PUT-01",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 135,
  "type": "s_entraine_par",
  "cible": "EX-PUT-02",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 136,
  "type": "s_entraine_par",
  "cible": "EX-PUT-03",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 137,
  "type": "s_entraine_par",
  "cible": "EX-PUT-03",
  "poids": 0.5,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 138,
  "type": "s_entraine_par",
  "cible": "EX-PUT-04",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 139,
  "type": "s_entraine_par",
  "cible": "EX-PUT-05",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 140,
  "type": "s_entraine_par",
  "cible": "EX-PUT-06",
  "poids": 1,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 141,
  "type": "s_entraine_par",
  "cible": "EX-PUT-07",
  "poids": 1,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 142,
  "type": "s_entraine_par",
  "cible": "EX-PUT-07",
  "poids": 0.5,
  "source": "LV_PUT_STRATEGIE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 143,
  "type": "s_entraine_par",
  "cible": "EX-PUT-08",
  "poids": 1,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 144,
  "type": "s_entraine_par",
  "cible": "EX-PUT-09",
  "poids": 1,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 145,
  "type": "s_entraine_par",
  "cible": "EX-PUT-10",
  "poids": 1,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 146,
  "type": "s_entraine_par",
  "cible": "EX-PUT-11",
  "poids": 1,
  "source": "LV_PUT_CALIBRAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 147,
  "type": "s_entraine_par",
  "cible": "EX-PUT-12",
  "poids": 1,
  "source": "LV_PUT_CALIBRAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 148,
  "type": "s_entraine_par",
  "cible": "EX-PUT-12",
  "poids": 0.5,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 149,
  "type": "s_entraine_par",
  "cible": "EX-PUT-13",
  "poids": 1,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 150,
  "type": "s_entraine_par",
  "cible": "EX-PUT-14",
  "poids": 1,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 151,
  "type": "s_entraine_par",
  "cible": "EX-PUT-14",
  "poids": 0.5,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 152,
  "type": "s_entraine_par",
  "cible": "EX-PUT-15",
  "poids": 1,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 153,
  "type": "s_entraine_par",
  "cible": "EX-PUT-16",
  "poids": 1,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 154,
  "type": "s_entraine_par",
  "cible": "EX-PUT-17",
  "poids": 1,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 155,
  "type": "s_entraine_par",
  "cible": "EX-PUT-18",
  "poids": 1,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 156,
  "type": "s_entraine_par",
  "cible": "EX-PUT-18",
  "poids": 0.5,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 157,
  "type": "s_entraine_par",
  "cible": "EX-PUT-19",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 158,
  "type": "s_entraine_par",
  "cible": "EX-PUT-19",
  "poids": 0.5,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 159,
  "type": "s_entraine_par",
  "cible": "EX-PUT-20",
  "poids": 1,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 160,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PUT-PROXIMITE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "fers",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 161,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PUT-PROXIMITE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "petit_jeu",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 162,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "0a775f34-52c8-4d6a-973f-b66b32dd35a5",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 163,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "14c8b629-4035-480e-8db0-40ced9e769f5",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 164,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "19d76afb-1633-4080-a4d1-bf02c61dcbb0",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 165,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "242e3b3b-4871-4c17-b8ea-1c9c6c280ddc",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 166,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "33887c84-a90c-4a7a-945b-e964dc40ea41",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 167,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "a0a3dd00-8240-4a69-8619-3b740a76a5de",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 168,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1a2bf8f5-e0a6-4faa-9b9a-f9b8f5754cea",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 169,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "39f2f0a3-26aa-438a-b1da-6574ee3f292c",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 170,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "3c1da654-38c0-4fdd-9b2b-0af5a8e28664",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 171,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "a1e93b65-415d-4f11-bf23-e59a4880ec83",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 172,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "2947f329-470c-4a2a-b06e-83610b3809cf",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 173,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1d84942f-dd66-4527-9563-81f4301683d6",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 174,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "53efef05-0830-4d7c-8cbc-6203a6f7ed55",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 175,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "730c2ebd-d27f-4482-83e2-46e0dd25b236",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 176,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "8877a1f3-01c7-45ac-b673-7d06a11ac2ae",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 177,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "145ff470-4a56-4225-b177-7ec3303700d1",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 178,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "29232f32-71cc-4030-ac8c-0743ec64ecff",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 179,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "42b0d9fb-f2ea-46da-8866-12dfe9c8e456",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 180,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "24de512f-e0d0-465f-98ea-73ef7535a383",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 181,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "2a68b275-f8e4-4d95-85ed-4e3b3aa8dcf3",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 182,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1a8dbc25-4221-400e-9a5d-349f99733d0c",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 183,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "268eec50-e99a-465a-b129-5c36f5953513",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 184,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "3e67de9c-fa89-4591-bd77-55e81e0d7f23",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 185,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4e12fbb0-1d1d-4864-88d3-ef66c214ea8b",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 186,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "57fbeed3-9f9e-4c81-9d23-eeb803fee43b",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 187,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "49c4d582-a932-4109-9e91-243cd0c4abe8",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 188,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "2268bc7c-a225-4ec4-a048-7ae5cebdd578",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 189,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "339cc389-d0a8-457a-a1ca-17e3a84e3a82",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 190,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "3b484d9e-91a8-46b3-a520-8dbffe45c843",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 191,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "41ff0841-5157-4003-9b61-f9428707b673",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 192,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "dbc65fd2-2b22-49e9-a687-26082a07e59a",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 193,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4a3f5467-fe1e-4bd2-acd4-f4950aff966e",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 194,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "0e16dd32-b640-4ef0-a744-718d1cdea27d",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 195,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "47a83e8c-08c1-4064-987c-6dcc72a3c3a3",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 196,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "5606887e-fafa-4e0c-8215-4b51de31d33c",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 197,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "9c77ba43-5e24-46e6-996c-2b7dc9d176b4",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 198,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "d26c1f37-c258-485a-9809-a92e54065922",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 199,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "610ff9bd-8b5f-4cef-83d2-7d1617250b7a",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 200,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "abd4f656-d04f-4af4-8130-578fa4748bf9",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 201,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "52f721ce-91fe-45e3-bcd0-499d6d69035e",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 202,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "35e1c681-17d1-4b5f-a0d5-ee99fcc69cf3",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 203,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1d7fcfd9-b21a-46ac-9159-79850d10ceca",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 204,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "2ecdbb1f-3d68-4d04-8b55-4bc5096b0cad",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 205,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "cce584fb-7afb-4ad9-98e9-2f4c74b14737",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 206,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "b94c4cab-98fe-45b1-8398-fb1be320c4f9",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 207,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "043a7126-97eb-454a-8fde-c50def56676d",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 208,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "053c6dcd-67ac-497c-8b5d-1d801f47b2c5",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 209,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "24bc95cf-a65d-4541-8c0f-998aa4f05d91",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 210,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "78f9ac13-0668-418f-a7c7-29b36aed2531",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 211,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "891c551b-e702-4619-b51a-792a366593cc",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 212,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "8691141c-1374-4a13-ad93-503716e87725",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 213,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "043a7126-97eb-454a-8fde-c50def56676d",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 214,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "364ad9d4-00ce-4999-a296-f60feb54c214",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 215,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "5f986e8c-84e0-4c6f-9b4e-e3cd1cae9106",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 216,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "81108334-6618-47c4-99d2-509f0d6ec4e2",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 217,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "a95dbec4-30ee-4db2-87c6-293fdfc4edf7",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 218,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "e9a6c054-62ca-4e86-ac22-11eff1a9f896",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 219,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "e09e8938-a6d0-41fd-973c-b23c7717f951",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 220,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "e1d184b1-85eb-4295-b13e-2933f2551b7a",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 221,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4deef8e5-5d24-4687-ac31-b63450ce0c8c",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 222,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "d5902b59-2369-41bd-a6f8-4b65e6ff16da",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 223,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "11af4083-615e-4123-a0aa-4c13a5198c94",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 224,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "db224a67-a559-4aa0-97a8-ea8b2eea240c",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 225,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "b68956d7-1a30-40b8-9a5e-9f22fbc01454",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 226,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "db05fc68-0361-4cd2-930d-92613e6ad345",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 227,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4e5c8c72-aef5-4364-842b-129243861634",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 228,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "ad7ec99d-0149-489e-a104-65590c3061df",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 229,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4d547fb5-317c-4916-aea3-c07c1bb714b9",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 230,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "0b859faa-264e-48f4-85d7-a2fe32e11ff6",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 231,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1ccfc445-1f5a-425b-bf30-7d7cd9845e21",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 232,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4eb20c86-677c-4609-8421-7ea86f214fea",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 233,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1d7fcfd9-b21a-46ac-9159-79850d10ceca",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 234,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "6c560713-50d4-40c3-aa0e-652f20894859",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 235,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-16",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "dfe88893-1c33-49d8-8179-b557d0e87cf3",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 236,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-16",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "2f32221e-bb81-4ad7-a2a6-0dfbb465f78f",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 237,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "10612086-dd4a-4d0f-a54e-7583e392f7f0",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 238,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1e4fdf25-0aaf-455b-b66b-5324ea50169f",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 239,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "11af4083-615e-4123-a0aa-4c13a5198c94",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 240,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-18",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "0f9848a9-48a3-4fbb-a1bb-03b51c5943f6",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 241,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-18",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "d26c1f37-c258-485a-9809-a92e54065922",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 242,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-18",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "1142d500-6aab-4248-97d0-b413c0298d2f",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 243,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-19",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "2558d462-d703-43ee-b36e-93c5455f3103",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 244,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-19",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "4b90e30c-366c-45c7-b5f9-267b86e8c47e",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 245,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-19",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "a1e93b65-415d-4f11-bf23-e59a4880ec83",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 246,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-19",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "ee25da60-11f1-41c8-ab7b-a7932963961b",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 247,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-19",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "7c27ab45-ca57-4efe-87d5-9ee29b5aa6e1",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 248,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-20",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "d33ae73c-1428-4c2a-b70b-9624c5fad016",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 249,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-20",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "06685953-3d91-4499-b32b-4c4950c4d833",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 250,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-15",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX016",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 251,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-10",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX137",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 252,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX073",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 253,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX138",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 254,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX139",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 255,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-17",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX139",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 256,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-04",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX140",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 257,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-05",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX141",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 258,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX074",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 259,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-08",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX079",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 260,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-01",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX142",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 261,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-02",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX143",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 262,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "C-PUT-FACE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX078",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 263,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "C-PUT-FACE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX144",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 264,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "C-PUT-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX144",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 265,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX145",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 266,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-06",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX146",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 267,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-16",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX075",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 268,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-07",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX147",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 269,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-11",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX076",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 270,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-12",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX148",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 271,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX077",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 272,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-03",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX077",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 273,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-13",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX149",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 274,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-09",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX150",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 275,
  "type": "exprime_par",
  "cible": null,
  "poids": 1,
  "source": "PUT-00",
  "statut": "valide",
  "cree_le": "2026-11-16T12:00:21.949189+00:00",
  "origine": null,
  "cible_ref": "LX151",
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": "lexique",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 276,
  "type": "se_corrige_par",
  "cible": "LV_PUT_DOSAGE",
  "poids": 1,
  "source": "C-PUT-PROXIMITE",
  "statut": "valide",
  "cree_le": "2026-11-16T12:19:40.305055+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 277,
  "type": "departage",
  "cible": "C-PUT-FACE",
  "poids": 1,
  "source": "Q-PUT-ENJEU",
  "statut": "valide",
  "cree_le": "2026-11-16T12:19:40.305055+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "oui, même à l'entraînement"
  },
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 278,
  "type": "revele",
  "cible": "C-PUT-FACE",
  "poids": 0.5,
  "source": "PUT-14",
  "statut": "valide",
  "cree_le": "2026-11-16T12:19:40.305055+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T15:00:06.855785+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 279,
  "type": "se_corrige_par",
  "cible": "LV_PUT_STRATEGIE",
  "poids": 0.5,
  "source": "C-PUT-PROXIMITE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 280,
  "type": "departage",
  "cible": "C-PUT-VITLUE",
  "poids": 1,
  "source": "Q-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": {
   "reponse": "elle meurt avant"
  },
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 281,
  "type": "s_entraine_par",
  "cible": "EX-PUT-21",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 282,
  "type": "s_entraine_par",
  "cible": "EX-PUT-22",
  "poids": 1,
  "source": "LV_PUT_STRATEGIE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 283,
  "type": "s_entraine_par",
  "cible": "EX-PUT-23",
  "poids": 1,
  "source": "LV_PUT_STRATEGIE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 284,
  "type": "s_entraine_par",
  "cible": "EX-PUT-24",
  "poids": 1,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 285,
  "type": "s_entraine_par",
  "cible": "EX-PUT-25",
  "poids": 1,
  "source": "LV_PUT_CALIBRAGE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 286,
  "type": "s_entraine_par",
  "cible": "EX-PUT-21",
  "poids": 1.2,
  "source": "C-PUT-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 287,
  "type": "s_entraine_par",
  "cible": "EX-PUT-06",
  "poids": 1,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 288,
  "type": "s_entraine_par",
  "cible": "EX-PUT-08",
  "poids": 1,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 289,
  "type": "s_entraine_par",
  "cible": "EX-PUT-03",
  "poids": 0.8,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 290,
  "type": "s_entraine_par",
  "cible": "EX-PUT-16",
  "poids": 0.8,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 291,
  "type": "s_entraine_par",
  "cible": "EX-PUT-22",
  "poids": 1,
  "source": "C-PUT-PROXIMITE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:33:57.342249+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 292,
  "type": "s_entraine_par",
  "cible": "EX-PUT-07",
  "poids": 0.8,
  "source": "C-PUT-PROXIMITE",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 293,
  "type": "s_entraine_par",
  "cible": "EX-PUT-23",
  "poids": 1,
  "source": "C-PUT-ATTENTES",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 294,
  "type": "s_entraine_par",
  "cible": "EX-PUT-07",
  "poids": 0.8,
  "source": "C-PUT-ATTENTES",
  "statut": "valide",
  "cree_le": "2026-11-16T18:21:45.430302+00:00",
  "origine": null,
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-16T18:21:50.042242+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "kris"
 },
 {
  "id": 295,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-25",
  "statut": "valide",
  "cree_le": "2026-11-16T18:43:56.558143+00:00",
  "origine": null,
  "cible_ref": "10f66417-2561-4382-9647-fa7b9cf788b1",
  "condition": null,
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 296,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-25",
  "statut": "valide",
  "cree_le": "2026-11-16T18:43:56.558143+00:00",
  "origine": null,
  "cible_ref": "777961fa-4376-4dbc-ba1b-ccb156acf029",
  "condition": null,
  "valide_le": "2026-11-16T18:45:43.499231+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 297,
  "type": "appartient_a",
  "cible": "L05",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 298,
  "type": "appartient_a",
  "cible": "L05",
  "poids": 1,
  "source": "LV_PJ_CORPS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 299,
  "type": "appartient_a",
  "cible": "L07",
  "poids": 1,
  "source": "LV_PJ_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 300,
  "type": "appartient_a",
  "cible": "L07",
  "poids": 1,
  "source": "LV_PJ_CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 301,
  "type": "appartient_a",
  "cible": "L01",
  "poids": 1,
  "source": "LV_PJ_CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 302,
  "type": "appartient_a",
  "cible": "L01",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 303,
  "type": "appartient_a",
  "cible": "L09",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 304,
  "type": "appartient_a",
  "cible": "L08",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 305,
  "type": "appartient_a",
  "cible": "L01",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 306,
  "type": "appartient_a",
  "cible": "L05",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 307,
  "type": "appartient_a",
  "cible": "L05",
  "poids": 1,
  "source": "LV_PJ_SEMELLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 308,
  "type": "appartient_a",
  "cible": "L08",
  "poids": 1,
  "source": "LV_PJ_SEMELLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 309,
  "type": "appartient_a",
  "cible": "L04",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 310,
  "type": "appartient_a",
  "cible": "L03",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 311,
  "type": "appartient_a",
  "cible": "L10",
  "poids": 1,
  "source": "LV_PJ_TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 312,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CONTACT",
  "poids": 1,
  "source": "C-PJ-POSBALLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 313,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CONTACT",
  "poids": 1,
  "source": "C-PJ-POIDS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 314,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CORPS",
  "poids": 1,
  "source": "C-PJ-POIDS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 315,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CORPS",
  "poids": 1,
  "source": "C-PJ-MAINS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 316,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CORPS",
  "poids": 1,
  "source": "C-PJ-DECEL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 317,
  "type": "se_corrige_par",
  "cible": "LV_PJ_DOSAGE",
  "poids": 1,
  "source": "C-PJ-DECEL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 318,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CONTACT",
  "poids": 1,
  "source": "C-PJ-SOCKET",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 319,
  "type": "se_corrige_par",
  "cible": "LV_PJ_DOSAGE",
  "poids": 1,
  "source": "C-PJ-FORCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 320,
  "type": "se_corrige_par",
  "cible": "LV_PJ_DOSAGE",
  "poids": 1,
  "source": "C-PJ-REPERES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 321,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CHUTE",
  "poids": 1,
  "source": "C-PJ-CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 322,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CHUTE",
  "poids": 1,
  "source": "C-PJ-ROULE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 323,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-ROULE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 324,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CHOIX",
  "poids": 1,
  "source": "C-PJ-COUP",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 325,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CHOIX",
  "poids": 1,
  "source": "C-PJ-HABITUDE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 326,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CHOIX",
  "poids": 1,
  "source": "C-PJ-RISQUE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 327,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-HERBE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 328,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-SOLDUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 329,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SEMELLE",
  "poids": 1,
  "source": "C-PJ-SOLDUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 330,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 331,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SABLE",
  "poids": 1,
  "source": "C-PJ-SABLE-ENTREE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 332,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SABLE",
  "poids": 1,
  "source": "C-PJ-SABLE-FACE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 333,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SEMELLE",
  "poids": 1,
  "source": "C-PJ-SABLE-FACE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 334,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SABLE",
  "poids": 1,
  "source": "C-PJ-SABLE-TRAVERSEE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 335,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SABLE",
  "poids": 1,
  "source": "C-PJ-SABLE-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 336,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-SABLE-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 337,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CONTACT",
  "poids": 1,
  "source": "C-PJ-FW-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 338,
  "type": "se_corrige_par",
  "cible": "LV_PJ_PRESSION",
  "poids": 1,
  "source": "C-PJ-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 339,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CORPS",
  "poids": 1,
  "source": "C-PJ-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 340,
  "type": "se_corrige_par",
  "cible": "LV_PJ_PRESSION",
  "poids": 1,
  "source": "C-PJ-PEUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 341,
  "type": "se_corrige_par",
  "cible": "LV_PJ_CHOIX",
  "poids": 1,
  "source": "C-PJ-PEUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 342,
  "type": "se_corrige_par",
  "cible": "LV_PJ_TRANSFERT",
  "poids": 1,
  "source": "C-PJ-TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 343,
  "type": "se_corrige_par",
  "cible": "LV_PJ_SEMELLE",
  "poids": 1,
  "source": "C-PJ-BOUNCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 344,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-BOUNCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 345,
  "type": "se_corrige_par",
  "cible": "LV_PJ_LIE",
  "poids": 1,
  "source": "C-PJ-RAINURES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 346,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-OU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "le contact"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 347,
  "type": "departage",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "Q-PJ-OU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "le contact"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 348,
  "type": "departage",
  "cible": "C-PJ-FORCE",
  "poids": 1,
  "source": "Q-PJ-OU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la distance"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 349,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-OU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la distance"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 350,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-OU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "le choix du coup"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 351,
  "type": "departage",
  "cible": "C-PJ-SOCKET",
  "poids": 1,
  "source": "Q-PJ-SOCKET",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "seulement les petits chips"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 352,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-SOCKET",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "seulement les petits chips"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 353,
  "type": "departage",
  "cible": "C-PJ-SOCKET",
  "poids": 1,
  "source": "Q-PJ-SOCKET",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "aussi les pitchs"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 354,
  "type": "departage",
  "cible": "C-PJ-POIDS",
  "poids": 1,
  "source": "Q-PJ-SOCKET",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "aussi les pitchs"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 355,
  "type": "departage",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "Q-PJ-PREMIERE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "grattée"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 356,
  "type": "departage",
  "cible": "C-PJ-POIDS",
  "poids": 1,
  "source": "Q-PJ-PREMIERE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "grattée"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 357,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-PREMIERE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "topée"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 358,
  "type": "departage",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "Q-PJ-PREMIERE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "topée"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 359,
  "type": "departage",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "Q-PJ-PREMIERE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "juste trop courte"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 360,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-PREMIERE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "juste trop courte"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 361,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-SPIN",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "depuis le rough"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 362,
  "type": "departage",
  "cible": "C-PJ-RAINURES",
  "poids": 1,
  "source": "Q-PJ-SPIN",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "depuis le fairway"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 363,
  "type": "departage",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "Q-PJ-SPIN",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "depuis le fairway"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 364,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-REBOND",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "loin avant le trou"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 365,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-REBOND",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "loin avant le trou"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 366,
  "type": "departage",
  "cible": "C-PJ-ROULE",
  "poids": 1,
  "source": "Q-PJ-REBOND",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "près du trou, puis elle file"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 367,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-REBOND",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je ne regarde pas où elle tombe"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 368,
  "type": "departage",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "Q-PJ-RALENTIS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je ralentis"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 369,
  "type": "departage",
  "cible": "C-PJ-PEUR",
  "poids": 1,
  "source": "Q-PJ-RALENTIS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je ralentis"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 370,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-RALENTIS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "elle roule moins"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 371,
  "type": "departage",
  "cible": "C-PJ-ROULE",
  "poids": 1,
  "source": "Q-PJ-RALENTIS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "elle roule moins"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 372,
  "type": "departage",
  "cible": "C-PJ-ROULE",
  "poids": 1,
  "source": "Q-PJ-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 373,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 374,
  "type": "departage",
  "cible": "C-PJ-PENTE",
  "poids": 1,
  "source": "Q-PJ-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "non, c'est mon lie qui est en pente"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 375,
  "type": "departage",
  "cible": "C-PJ-REPERES",
  "poids": 1,
  "source": "Q-PJ-PORTER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je ne sais pas vraiment"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 376,
  "type": "departage",
  "cible": "C-PJ-RISQUE",
  "poids": 1,
  "source": "Q-PJ-PORTER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je ne sais pas vraiment"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 377,
  "type": "departage",
  "cible": "C-PJ-PEUR",
  "poids": 1,
  "source": "Q-PJ-PORTER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je le sais, mais j'ai peur"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 378,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-LEVER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "il y a un obstacle"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 379,
  "type": "departage",
  "cible": "C-PJ-RISQUE",
  "poids": 1,
  "source": "Q-PJ-LEVER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "il y a un obstacle"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 380,
  "type": "departage",
  "cible": "C-PJ-HABITUDE",
  "poids": 1,
  "source": "Q-PJ-LEVER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "je lève par habitude"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 381,
  "type": "departage",
  "cible": "C-PJ-SOLDUR",
  "poids": 1,
  "source": "Q-PJ-LEVER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la balle est sur du dur"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 382,
  "type": "departage",
  "cible": "C-PJ-BOUNCE",
  "poids": 1,
  "source": "Q-PJ-LEVER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la balle est sur du dur"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 383,
  "type": "departage",
  "cible": "C-PJ-SABLE-TRAVERSEE",
  "poids": 1,
  "source": "Q-PJ-SABLE-SORT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "trop peu, elle reste courte"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 384,
  "type": "departage",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "Q-PJ-SABLE-SORT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "trop peu, elle reste courte"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 385,
  "type": "departage",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "Q-PJ-SABLE-SORT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "trop loin"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 386,
  "type": "departage",
  "cible": "C-PJ-SABLE-FACE",
  "poids": 1,
  "source": "Q-PJ-SABLE-SORT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "trop loin"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 387,
  "type": "departage",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "Q-PJ-SABLE-QTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "très peu de sable"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 388,
  "type": "departage",
  "cible": "C-PJ-SABLE-FACE",
  "poids": 1,
  "source": "Q-PJ-SABLE-QTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "beaucoup de sable"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 389,
  "type": "departage",
  "cible": "C-PJ-SABLE-TRAVERSEE",
  "poids": 1,
  "source": "Q-PJ-SABLE-QTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "beaucoup de sable"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 390,
  "type": "departage",
  "cible": "C-PJ-SABLE-FACE",
  "poids": 1,
  "source": "Q-PJ-SABLE-VOL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "elle sort basse et tape la lèvre"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 391,
  "type": "departage",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "Q-PJ-SABLE-VOL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "elle sort basse et tape la lèvre"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 392,
  "type": "departage",
  "cible": "C-PJ-SABLE-TRAVERSEE",
  "poids": 1,
  "source": "Q-PJ-SABLE-VOL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "elle ne décolle pas, elle reste dans le sable"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 393,
  "type": "departage",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "Q-PJ-SABLE-VOL",
  "statut": "retire",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "elle ne décolle pas, elle reste dans le sable"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 394,
  "type": "departage",
  "cible": "C-PJ-SABLE-LIE",
  "poids": 1,
  "source": "Q-PJ-SABLE-VOL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "ça dépend du sable (dur, mouillé, balle enfoncée)"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 395,
  "type": "departage",
  "cible": "C-PJ-BOUNCE",
  "poids": 1,
  "source": "Q-PJ-SABLE-VOL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "ça dépend du sable (dur, mouillé, balle enfoncée)"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 396,
  "type": "departage",
  "cible": "C-PJ-FW-CONTACT",
  "poids": 1,
  "source": "Q-PJ-FW",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "en prenant trop de sable"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 397,
  "type": "departage",
  "cible": "C-PJ-FW-CONTACT",
  "poids": 1,
  "source": "Q-PJ-FW",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "en topant"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 398,
  "type": "departage",
  "cible": "C-PJ-PEUR",
  "poids": 1,
  "source": "Q-PJ-FW",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "en topant"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 399,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-FW",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la balle tape la lèvre"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 400,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-VISIBLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "visible"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 401,
  "type": "departage",
  "cible": "C-PJ-BOUNCE",
  "poids": 1,
  "source": "Q-PJ-VISIBLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "visible"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 402,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-VISIBLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "enfoncée dans l'herbe"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 403,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-VISIBLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "enfoncée dans l'herbe"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 404,
  "type": "departage",
  "cible": "C-PJ-SOLDUR",
  "poids": 1,
  "source": "Q-PJ-SERRE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "une gratte"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 405,
  "type": "departage",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "Q-PJ-SERRE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "une gratte"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 406,
  "type": "departage",
  "cible": "C-PJ-SOLDUR",
  "poids": 1,
  "source": "Q-PJ-SERRE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "une balle fine"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 407,
  "type": "departage",
  "cible": "C-PJ-BOUNCE",
  "poids": 1,
  "source": "Q-PJ-SERRE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "une balle fine"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 408,
  "type": "departage",
  "cible": "C-PJ-TRANSFERT",
  "poids": 1,
  "source": "Q-PJ-PRACTICE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "non, toujours le même coin"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 409,
  "type": "departage",
  "cible": "C-PJ-PRESSION",
  "poids": 1,
  "source": "Q-PJ-PRACTICE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui, mais en partie ça change"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 410,
  "type": "departage",
  "cible": "C-PJ-PEUR",
  "poids": 1,
  "source": "Q-PJ-PRACTICE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui, mais en partie ça change"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 411,
  "type": "departage",
  "cible": "C-PJ-HABITUDE",
  "poids": 1,
  "source": "Q-PJ-ROULER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "par habitude"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 412,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-ROULER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "l'avant-green est en mauvais état"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 413,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-ROULER",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "il y a un obstacle"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 414,
  "type": "departage",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "Q-PJ-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "sur bon lie"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 415,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "sur bon lie"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 416,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "dans le rough"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 417,
  "type": "departage",
  "cible": "C-PJ-SOLDUR",
  "poids": 1,
  "source": "Q-PJ-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "sur sol dur ou terrain sec"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 418,
  "type": "departage",
  "cible": "C-PJ-PENTE",
  "poids": 1,
  "source": "Q-PJ-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "sur terrain gras ou en pente"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 419,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-ROULE-LEVE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt un coup levé"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 420,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-ROULE-LEVE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt un coup levé"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 421,
  "type": "departage",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "Q-PJ-ROULE-LEVE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt un coup roulé"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 422,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-ROULE-LEVE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "ça dépend du terrain"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 423,
  "type": "departage",
  "cible": "C-PJ-RISQUE",
  "poids": 1,
  "source": "Q-PJ-OBSTACLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 424,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-OBSTACLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 425,
  "type": "departage",
  "cible": "C-PJ-HABITUDE",
  "poids": 1,
  "source": "Q-PJ-OBSTACLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "non"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 426,
  "type": "departage",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "Q-PJ-OBSTACLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "non"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 427,
  "type": "departage",
  "cible": "C-PJ-PRESSION",
  "poids": 1,
  "source": "Q-PJ-ENJEU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "non, seulement en partie"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 428,
  "type": "departage",
  "cible": "C-PJ-PEUR",
  "poids": 1,
  "source": "Q-PJ-ENJEU",
  "statut": "retire",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "non, seulement en partie"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 429,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-ENJEU",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "oui, aussi"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 430,
  "type": "departage",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "Q-PJ-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "le sol avant la balle"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 431,
  "type": "departage",
  "cible": "C-PJ-POIDS",
  "poids": 1,
  "source": "Q-PJ-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "le sol avant la balle"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 432,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la balle trop haut"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 433,
  "type": "departage",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "Q-PJ-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "la balle trop haut"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 434,
  "type": "departage",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "Q-PJ-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "ça dépend du lie"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 435,
  "type": "departage",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "Q-PJ-SENS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt court"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 436,
  "type": "departage",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "Q-PJ-SENS",
  "statut": "retire",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt court"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 437,
  "type": "departage",
  "cible": "C-PJ-FORCE",
  "poids": 1,
  "source": "Q-PJ-SENS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "plutôt long"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 438,
  "type": "departage",
  "cible": "C-PJ-REPERES",
  "poids": 1,
  "source": "Q-PJ-SENS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": {
   "reponse": "les deux"
  },
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 439,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "PJ-00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 440,
  "type": "revele",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "PJ-00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 441,
  "type": "revele",
  "cible": "C-PJ-FORCE",
  "poids": 1,
  "source": "PJ-00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 442,
  "type": "revele",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "PJ-00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 443,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "PJ-00",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 444,
  "type": "revele",
  "cible": "C-PJ-SOCKET",
  "poids": 1,
  "source": "PJ-01",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 445,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 0.5,
  "source": "PJ-01",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 446,
  "type": "revele",
  "cible": "C-PJ-POIDS",
  "poids": 0.5,
  "source": "PJ-01",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 447,
  "type": "revele",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "PJ-02",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 448,
  "type": "revele",
  "cible": "C-PJ-POIDS",
  "poids": 0.5,
  "source": "PJ-02",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 449,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 0.5,
  "source": "PJ-02",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 450,
  "type": "revele",
  "cible": "C-PJ-DECEL",
  "poids": 0.5,
  "source": "PJ-02",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 451,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 0.5,
  "source": "PJ-02",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 452,
  "type": "revele",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "PJ-03",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 453,
  "type": "revele",
  "cible": "C-PJ-RAINURES",
  "poids": 0.5,
  "source": "PJ-03",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 454,
  "type": "revele",
  "cible": "C-PJ-DECEL",
  "poids": 0.5,
  "source": "PJ-03",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 455,
  "type": "revele",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "PJ-04",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 456,
  "type": "revele",
  "cible": "C-PJ-ROULE",
  "poids": 0.5,
  "source": "PJ-04",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 457,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 0.5,
  "source": "PJ-04",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 458,
  "type": "revele",
  "cible": "C-PJ-DECEL",
  "poids": 1,
  "source": "PJ-05",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 459,
  "type": "revele",
  "cible": "C-PJ-PEUR",
  "poids": 0.5,
  "source": "PJ-05",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 460,
  "type": "revele",
  "cible": "C-PJ-CHUTE",
  "poids": 0.5,
  "source": "PJ-05",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 461,
  "type": "revele",
  "cible": "C-PJ-ROULE",
  "poids": 0.5,
  "source": "PJ-05",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 462,
  "type": "revele",
  "cible": "C-PJ-PENTE",
  "poids": 0.5,
  "source": "PJ-06",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 463,
  "type": "revele",
  "cible": "C-PJ-ROULE",
  "poids": 1,
  "source": "PJ-06",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 464,
  "type": "revele",
  "cible": "C-PJ-CHUTE",
  "poids": 0.5,
  "source": "PJ-06",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 465,
  "type": "revele",
  "cible": "C-PJ-PEUR",
  "poids": 1,
  "source": "PJ-07",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 466,
  "type": "revele",
  "cible": "C-PJ-RISQUE",
  "poids": 0.5,
  "source": "PJ-07",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 467,
  "type": "revele",
  "cible": "C-PJ-REPERES",
  "poids": 0.5,
  "source": "PJ-07",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 468,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "PJ-08",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 469,
  "type": "revele",
  "cible": "C-PJ-RISQUE",
  "poids": 0.5,
  "source": "PJ-08",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 470,
  "type": "revele",
  "cible": "C-PJ-HABITUDE",
  "poids": 0.5,
  "source": "PJ-08",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 471,
  "type": "revele",
  "cible": "C-PJ-SOLDUR",
  "poids": 0.5,
  "source": "PJ-08",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 472,
  "type": "revele",
  "cible": "C-PJ-BOUNCE",
  "poids": 0.5,
  "source": "PJ-08",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 473,
  "type": "revele",
  "cible": "C-PJ-SABLE-TRAVERSEE",
  "poids": 1,
  "source": "PJ-09",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 474,
  "type": "revele",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 0.5,
  "source": "PJ-09",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 475,
  "type": "revele",
  "cible": "C-PJ-SABLE-FACE",
  "poids": 0.5,
  "source": "PJ-09",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 476,
  "type": "revele",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "PJ-10",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 477,
  "type": "revele",
  "cible": "C-PJ-SABLE-FACE",
  "poids": 0.5,
  "source": "PJ-10",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 478,
  "type": "revele",
  "cible": "C-PJ-SABLE-TRAVERSEE",
  "poids": 0.5,
  "source": "PJ-10",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 479,
  "type": "revele",
  "cible": "C-PJ-SABLE-FACE",
  "poids": 0.5,
  "source": "PJ-11",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 480,
  "type": "revele",
  "cible": "C-PJ-SABLE-ENTREE",
  "poids": 1,
  "source": "PJ-11",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 481,
  "type": "revele",
  "cible": "C-PJ-SABLE-TRAVERSEE",
  "poids": 1,
  "source": "PJ-11",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 482,
  "type": "revele",
  "cible": "C-PJ-SABLE-LIE",
  "poids": 0.5,
  "source": "PJ-11",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 483,
  "type": "revele",
  "cible": "C-PJ-BOUNCE",
  "poids": 0.5,
  "source": "PJ-11",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 484,
  "type": "revele",
  "cible": "C-PJ-FW-CONTACT",
  "poids": 1,
  "source": "PJ-12",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 485,
  "type": "revele",
  "cible": "C-PJ-PEUR",
  "poids": 0.5,
  "source": "PJ-12",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 486,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 0.5,
  "source": "PJ-12",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 487,
  "type": "revele",
  "cible": "C-PJ-HERBE",
  "poids": 1,
  "source": "PJ-13",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 488,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 0.5,
  "source": "PJ-13",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 489,
  "type": "revele",
  "cible": "C-PJ-BOUNCE",
  "poids": 0.5,
  "source": "PJ-13",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 490,
  "type": "revele",
  "cible": "C-PJ-SOLDUR",
  "poids": 1,
  "source": "PJ-14",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 491,
  "type": "revele",
  "cible": "C-PJ-POSBALLE",
  "poids": 0.5,
  "source": "PJ-14",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 492,
  "type": "revele",
  "cible": "C-PJ-BOUNCE",
  "poids": 1,
  "source": "PJ-14",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 493,
  "type": "revele",
  "cible": "C-PJ-TRANSFERT",
  "poids": 1,
  "source": "PJ-15",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 494,
  "type": "revele",
  "cible": "C-PJ-PRESSION",
  "poids": 0.5,
  "source": "PJ-15",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 495,
  "type": "revele",
  "cible": "C-PJ-PEUR",
  "poids": 0.5,
  "source": "PJ-15",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 496,
  "type": "revele",
  "cible": "C-PJ-HABITUDE",
  "poids": 1,
  "source": "PJ-16",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 497,
  "type": "revele",
  "cible": "C-PJ-HERBE",
  "poids": 0.5,
  "source": "PJ-16",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 498,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 0.5,
  "source": "PJ-16",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 499,
  "type": "revele",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "PJ-17",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 500,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "PJ-17",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 501,
  "type": "revele",
  "cible": "C-PJ-HERBE",
  "poids": 0.5,
  "source": "PJ-17",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 502,
  "type": "revele",
  "cible": "C-PJ-SOLDUR",
  "poids": 0.5,
  "source": "PJ-17",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 503,
  "type": "revele",
  "cible": "C-PJ-PENTE",
  "poids": 0.5,
  "source": "PJ-17",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 504,
  "type": "revele",
  "cible": "C-PJ-CHUTE",
  "poids": 1,
  "source": "PJ-18",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 505,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 0.5,
  "source": "PJ-18",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 506,
  "type": "revele",
  "cible": "C-PJ-HERBE",
  "poids": 0.5,
  "source": "PJ-18",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 507,
  "type": "revele",
  "cible": "C-PJ-ROULE",
  "poids": 0.5,
  "source": "PJ-18",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 508,
  "type": "revele",
  "cible": "C-PJ-COUP",
  "poids": 1,
  "source": "PJ-19",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 509,
  "type": "revele",
  "cible": "C-PJ-HABITUDE",
  "poids": 0.5,
  "source": "PJ-19",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 510,
  "type": "revele",
  "cible": "C-PJ-RISQUE",
  "poids": 0.5,
  "source": "PJ-19",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 511,
  "type": "revele",
  "cible": "C-PJ-PRESSION",
  "poids": 1,
  "source": "PJ-20",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 512,
  "type": "revele",
  "cible": "C-PJ-PEUR",
  "poids": 0.5,
  "source": "PJ-20",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 513,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 0.5,
  "source": "PJ-20",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 514,
  "type": "revele",
  "cible": "C-PJ-POSBALLE",
  "poids": 1,
  "source": "PJ-21",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 515,
  "type": "revele",
  "cible": "C-PJ-POIDS",
  "poids": 0.5,
  "source": "PJ-21",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 516,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 1,
  "source": "PJ-21",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 517,
  "type": "revele",
  "cible": "C-PJ-DECEL",
  "poids": 0.5,
  "source": "PJ-21",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 518,
  "type": "revele",
  "cible": "C-PJ-HERBE",
  "poids": 0.5,
  "source": "PJ-21",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 519,
  "type": "revele",
  "cible": "C-PJ-FORCE",
  "poids": 1,
  "source": "PJ-22",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 520,
  "type": "revele",
  "cible": "C-PJ-REPERES",
  "poids": 1,
  "source": "PJ-22",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 521,
  "type": "revele",
  "cible": "C-PJ-DECEL",
  "poids": 0.5,
  "source": "PJ-22",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 522,
  "type": "revele",
  "cible": "C-PJ-MAINS",
  "poids": 0.5,
  "source": "PJ-22",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 523,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "PJ-16",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "putting",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 524,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "PJ-22",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "fers",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 525,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PJ-RISQUE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "strategie",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 526,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PJ-TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "entrainement",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 527,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "PJ-15",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "entrainement",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 528,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PJ-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "mental",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 529,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "PJ-20",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "mental",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 530,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PJ-BOUNCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "materiel_physique",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 531,
  "type": "voir_aussi",
  "cible": null,
  "poids": 1,
  "source": "C-PJ-RAINURES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "02_petit_jeu_squelette"
  },
  "cible_ref": "materiel_physique",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "secteur",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 532,
  "type": "s_entraine_par",
  "cible": "EX-PJ-01",
  "poids": 1.2,
  "source": "C-PJ-POSBALLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 533,
  "type": "s_entraine_par",
  "cible": "EX-PJ-01",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 534,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-01",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "98334b79-ed48-461c-b6e9-c5be46afa6ad",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 535,
  "type": "s_entraine_par",
  "cible": "EX-PJ-02",
  "poids": 1.2,
  "source": "C-PJ-POSBALLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 536,
  "type": "s_entraine_par",
  "cible": "EX-PJ-02",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 537,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-02",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "ff0c39cf-fcfa-4f6a-92e2-b0450ea95197",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 538,
  "type": "s_entraine_par",
  "cible": "EX-PJ-03",
  "poids": 1.2,
  "source": "C-PJ-POIDS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 539,
  "type": "s_entraine_par",
  "cible": "EX-PJ-03",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 540,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-03",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "8b553999-abde-4d9a-8399-baec29c62253",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 541,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-03",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "1b0bf4c5-4e74-405f-875e-9afb0b63c791",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 542,
  "type": "s_entraine_par",
  "cible": "EX-PJ-04",
  "poids": 1.2,
  "source": "C-PJ-POIDS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 543,
  "type": "s_entraine_par",
  "cible": "EX-PJ-04",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 544,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-04",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "3e63f555-0a3a-4d9a-bd33-15b467eef28a",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 545,
  "type": "s_entraine_par",
  "cible": "EX-PJ-05",
  "poids": 1.2,
  "source": "C-PJ-MAINS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 546,
  "type": "s_entraine_par",
  "cible": "EX-PJ-05",
  "poids": 1,
  "source": "LV_PJ_CORPS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 547,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-05",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "e7bace9f-8326-4b68-b747-ce004c3f96ef",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 548,
  "type": "s_entraine_par",
  "cible": "EX-PJ-06",
  "poids": 1.2,
  "source": "C-PJ-MAINS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 549,
  "type": "s_entraine_par",
  "cible": "EX-PJ-06",
  "poids": 1,
  "source": "LV_PJ_CORPS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 550,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-06",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "d2868aeb-f365-465b-92cd-dd359b1bf472",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 551,
  "type": "s_entraine_par",
  "cible": "EX-PJ-07",
  "poids": 1.2,
  "source": "C-PJ-MAINS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 552,
  "type": "s_entraine_par",
  "cible": "EX-PJ-07",
  "poids": 1,
  "source": "LV_PJ_CORPS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 553,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-07",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "075620bf-4df4-4653-ad9a-b8333d173755",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 554,
  "type": "s_entraine_par",
  "cible": "EX-PJ-08",
  "poids": 1.2,
  "source": "C-PJ-DECEL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 555,
  "type": "s_entraine_par",
  "cible": "EX-PJ-08",
  "poids": 1,
  "source": "LV_PJ_CORPS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 556,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-08",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "902cebec-0b70-4e95-8bac-8f9fa9f15876",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 557,
  "type": "s_entraine_par",
  "cible": "EX-PJ-09",
  "poids": 1.2,
  "source": "C-PJ-DECEL",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 558,
  "type": "s_entraine_par",
  "cible": "EX-PJ-09",
  "poids": 1,
  "source": "LV_PJ_CORPS",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 559,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-09",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "995b5482-0e46-45f9-972a-babf0d0869e6",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 560,
  "type": "s_entraine_par",
  "cible": "EX-PJ-10",
  "poids": 1.2,
  "source": "C-PJ-SOCKET",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 561,
  "type": "s_entraine_par",
  "cible": "EX-PJ-10",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 562,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-10",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "0b228796-52bd-431d-bbec-8aed99c939eb",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 563,
  "type": "s_entraine_par",
  "cible": "EX-PJ-11",
  "poids": 1.2,
  "source": "C-PJ-FORCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 564,
  "type": "s_entraine_par",
  "cible": "EX-PJ-11",
  "poids": 1,
  "source": "LV_PJ_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 565,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-11",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "b4b5c73f-c271-4465-8f1f-7ff03814f815",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 566,
  "type": "s_entraine_par",
  "cible": "EX-PJ-12",
  "poids": 1.2,
  "source": "C-PJ-FORCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 567,
  "type": "s_entraine_par",
  "cible": "EX-PJ-12",
  "poids": 1,
  "source": "LV_PJ_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 568,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-12",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "88307b17-6542-4f98-8eb4-4c926d9f6e85",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 569,
  "type": "s_entraine_par",
  "cible": "EX-PJ-13",
  "poids": 1.2,
  "source": "C-PJ-REPERES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 570,
  "type": "s_entraine_par",
  "cible": "EX-PJ-13",
  "poids": 1,
  "source": "LV_PJ_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 571,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-13",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "41d26975-854a-4591-9ccc-ce17d49787ea",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 572,
  "type": "s_entraine_par",
  "cible": "EX-PJ-14",
  "poids": 1.2,
  "source": "C-PJ-REPERES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 573,
  "type": "s_entraine_par",
  "cible": "EX-PJ-14",
  "poids": 1,
  "source": "LV_PJ_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 574,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-14",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "105f07ba-135c-4238-b615-798f55448c84",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 575,
  "type": "s_entraine_par",
  "cible": "EX-PJ-15",
  "poids": 1.2,
  "source": "C-PJ-REPERES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 576,
  "type": "s_entraine_par",
  "cible": "EX-PJ-15",
  "poids": 1,
  "source": "LV_PJ_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 577,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-15",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "604c05a6-34d4-46ae-aeea-23bf72266cc3",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 578,
  "type": "s_entraine_par",
  "cible": "EX-PJ-16",
  "poids": 1.2,
  "source": "C-PJ-CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 579,
  "type": "s_entraine_par",
  "cible": "EX-PJ-16",
  "poids": 1,
  "source": "LV_PJ_CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 580,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-16",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "6aa9c492-da02-429a-bf00-7a15c6626c4c",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 581,
  "type": "s_entraine_par",
  "cible": "EX-PJ-17",
  "poids": 1.2,
  "source": "C-PJ-CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 582,
  "type": "s_entraine_par",
  "cible": "EX-PJ-17",
  "poids": 1,
  "source": "LV_PJ_CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 583,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-17",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "0e68f181-eb3e-48d7-b335-f674a1324506",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 584,
  "type": "s_entraine_par",
  "cible": "EX-PJ-18",
  "poids": 1.2,
  "source": "C-PJ-ROULE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 585,
  "type": "s_entraine_par",
  "cible": "EX-PJ-18",
  "poids": 1,
  "source": "LV_PJ_CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 586,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-18",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "ef1168df-a0bc-49ff-a3cd-7c9d4efe5424",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 587,
  "type": "s_entraine_par",
  "cible": "EX-PJ-19",
  "poids": 1.2,
  "source": "C-PJ-ROULE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 588,
  "type": "s_entraine_par",
  "cible": "EX-PJ-19",
  "poids": 1,
  "source": "LV_PJ_CHUTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 589,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-19",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "af5fb3c0-0fde-4ede-858d-82a409227d0b",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 590,
  "type": "s_entraine_par",
  "cible": "EX-PJ-20",
  "poids": 1.2,
  "source": "C-PJ-COUP",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 591,
  "type": "s_entraine_par",
  "cible": "EX-PJ-20",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 592,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-20",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "2ce246ae-6c9b-49b9-91ad-8ca89a04a8fc",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 593,
  "type": "s_entraine_par",
  "cible": "EX-PJ-21",
  "poids": 1.2,
  "source": "C-PJ-COUP",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 594,
  "type": "s_entraine_par",
  "cible": "EX-PJ-21",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 595,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-21",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "f96ed470-690e-488e-a0b5-b3957523030a",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 596,
  "type": "s_entraine_par",
  "cible": "EX-PJ-22",
  "poids": 1.2,
  "source": "C-PJ-HABITUDE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 597,
  "type": "s_entraine_par",
  "cible": "EX-PJ-22",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 598,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-22",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "4e8d04ee-0bb3-41f0-a025-b02aa62c7811",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 599,
  "type": "s_entraine_par",
  "cible": "EX-PJ-23",
  "poids": 1.2,
  "source": "C-PJ-RISQUE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 600,
  "type": "s_entraine_par",
  "cible": "EX-PJ-23",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 601,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-23",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "2db547b0-7bb9-4b5a-8419-cdadcf0c49e3",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 602,
  "type": "s_entraine_par",
  "cible": "EX-PJ-24",
  "poids": 1.2,
  "source": "C-PJ-HERBE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 603,
  "type": "s_entraine_par",
  "cible": "EX-PJ-24",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 604,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-24",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "538ed719-038a-4ef8-91b3-205988198432",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 605,
  "type": "s_entraine_par",
  "cible": "EX-PJ-25",
  "poids": 1.2,
  "source": "C-PJ-HERBE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 606,
  "type": "s_entraine_par",
  "cible": "EX-PJ-25",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 607,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-25",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "9acec7e3-9c92-4b8a-a245-c4b88f722a27",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 608,
  "type": "s_entraine_par",
  "cible": "EX-PJ-26",
  "poids": 1.2,
  "source": "C-PJ-HERBE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 609,
  "type": "s_entraine_par",
  "cible": "EX-PJ-26",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 610,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-26",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "0dc91170-572f-4050-9dea-55a64396e7d9",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 611,
  "type": "s_entraine_par",
  "cible": "EX-PJ-27",
  "poids": 1.2,
  "source": "C-PJ-SOLDUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 612,
  "type": "s_entraine_par",
  "cible": "EX-PJ-27",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 613,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-27",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "b4f27f2c-fef5-459e-bd0e-3e986be96631",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 614,
  "type": "s_entraine_par",
  "cible": "EX-PJ-28",
  "poids": 1.2,
  "source": "C-PJ-SOLDUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 615,
  "type": "s_entraine_par",
  "cible": "EX-PJ-28",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 616,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-28",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "e7b97de3-6074-458a-8bd8-b43f8e4019f9",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 617,
  "type": "s_entraine_par",
  "cible": "EX-PJ-29",
  "poids": 1.2,
  "source": "C-PJ-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 618,
  "type": "s_entraine_par",
  "cible": "EX-PJ-29",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 619,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-29",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "003583d0-9900-43ed-a3bc-e53617543c93",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 620,
  "type": "s_entraine_par",
  "cible": "EX-PJ-30",
  "poids": 1.2,
  "source": "C-PJ-SABLE-ENTREE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 621,
  "type": "s_entraine_par",
  "cible": "EX-PJ-30",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 622,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-30",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "8cb3eb01-bfc4-4709-983d-4bd3f080c238",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 623,
  "type": "s_entraine_par",
  "cible": "EX-PJ-31",
  "poids": 1.2,
  "source": "C-PJ-SABLE-ENTREE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 624,
  "type": "s_entraine_par",
  "cible": "EX-PJ-31",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 625,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-31",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "74a47370-ee1a-444c-b9a0-01382e4a3dba",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 626,
  "type": "s_entraine_par",
  "cible": "EX-PJ-32",
  "poids": 1.2,
  "source": "C-PJ-SABLE-FACE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 627,
  "type": "s_entraine_par",
  "cible": "EX-PJ-32",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 628,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-32",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "dcbe6e17-0f33-4e13-8d2d-0bf8d6a4040f",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 629,
  "type": "s_entraine_par",
  "cible": "EX-PJ-33",
  "poids": 1.2,
  "source": "C-PJ-SABLE-FACE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 630,
  "type": "s_entraine_par",
  "cible": "EX-PJ-33",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 631,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-33",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "ae849277-cba8-45c5-a5f0-7075c062df60",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 632,
  "type": "s_entraine_par",
  "cible": "EX-PJ-34",
  "poids": 1.2,
  "source": "C-PJ-SABLE-TRAVERSEE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 633,
  "type": "s_entraine_par",
  "cible": "EX-PJ-34",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 634,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-34",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "fa625c72-3e31-4c38-8763-eac4c6b21e69",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 635,
  "type": "s_entraine_par",
  "cible": "EX-PJ-35",
  "poids": 1.2,
  "source": "C-PJ-SABLE-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 636,
  "type": "s_entraine_par",
  "cible": "EX-PJ-35",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 637,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-35",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "735b16b4-a551-4a1a-bc3b-988788267552",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 638,
  "type": "s_entraine_par",
  "cible": "EX-PJ-36",
  "poids": 1.2,
  "source": "C-PJ-SABLE-LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 639,
  "type": "s_entraine_par",
  "cible": "EX-PJ-36",
  "poids": 1,
  "source": "LV_PJ_SABLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 640,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-36",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "7cc5e800-6647-41d5-8e9b-03b738deadd1",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 641,
  "type": "s_entraine_par",
  "cible": "EX-PJ-37",
  "poids": 1.2,
  "source": "C-PJ-FW-CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 642,
  "type": "s_entraine_par",
  "cible": "EX-PJ-37",
  "poids": 1,
  "source": "LV_PJ_CONTACT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 643,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-37",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "ffecb667-c72f-4d3a-b6bf-f8a65b46c6b5",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 644,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-37",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "b787b8e8-0981-461e-a8e2-767a24a650aa",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 645,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-37",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "e6f4950e-18e2-4254-af09-69816703c014",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 646,
  "type": "s_entraine_par",
  "cible": "EX-PJ-38",
  "poids": 1.2,
  "source": "C-PJ-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 647,
  "type": "s_entraine_par",
  "cible": "EX-PJ-38",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 648,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-38",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "8dfc54b8-ae83-4bb4-a447-b28a5a646420",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 649,
  "type": "s_entraine_par",
  "cible": "EX-PJ-39",
  "poids": 1.2,
  "source": "C-PJ-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 650,
  "type": "s_entraine_par",
  "cible": "EX-PJ-39",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 651,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-39",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "9f101056-d541-4b7d-9b51-371e40ef8998",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 652,
  "type": "s_entraine_par",
  "cible": "EX-PJ-40",
  "poids": 1.2,
  "source": "C-PJ-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 653,
  "type": "s_entraine_par",
  "cible": "EX-PJ-40",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 654,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-40",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "5df53876-cc26-45d5-a263-c27db7de44b4",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 655,
  "type": "s_entraine_par",
  "cible": "EX-PJ-41",
  "poids": 1.2,
  "source": "C-PJ-PEUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 656,
  "type": "s_entraine_par",
  "cible": "EX-PJ-41",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 657,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-41",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "7623ee57-fa77-4d07-8056-2c5ed2b45c8e",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 658,
  "type": "s_entraine_par",
  "cible": "EX-PJ-42",
  "poids": 1.2,
  "source": "C-PJ-PEUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 659,
  "type": "s_entraine_par",
  "cible": "EX-PJ-42",
  "poids": 1,
  "source": "LV_PJ_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 660,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-42",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "35c8a0be-c008-4515-9ffd-a00ff840fa12",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 661,
  "type": "s_entraine_par",
  "cible": "EX-PJ-43",
  "poids": 1.2,
  "source": "C-PJ-TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 662,
  "type": "s_entraine_par",
  "cible": "EX-PJ-43",
  "poids": 1,
  "source": "LV_PJ_TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 663,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-43",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "22dcce1f-b9fc-4d54-b58b-3580b2e7a5d6",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 664,
  "type": "s_entraine_par",
  "cible": "EX-PJ-44",
  "poids": 1.2,
  "source": "C-PJ-TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 665,
  "type": "s_entraine_par",
  "cible": "EX-PJ-44",
  "poids": 1,
  "source": "LV_PJ_TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 666,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-44",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "c48cee77-8975-400d-b517-7d9199c37aab",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 667,
  "type": "s_entraine_par",
  "cible": "EX-PJ-45",
  "poids": 1.2,
  "source": "C-PJ-TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 668,
  "type": "s_entraine_par",
  "cible": "EX-PJ-45",
  "poids": 1,
  "source": "LV_PJ_TRANSFERT",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 669,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-45",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "02525f7a-fba4-4032-8b3f-48a01f9e813c",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 670,
  "type": "s_entraine_par",
  "cible": "EX-PJ-46",
  "poids": 1.2,
  "source": "C-PJ-BOUNCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 671,
  "type": "s_entraine_par",
  "cible": "EX-PJ-46",
  "poids": 1,
  "source": "LV_PJ_SEMELLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 672,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-46",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "2962cc60-4443-4ee3-b743-e74c017e79bb",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 673,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-46",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "67df85f3-0853-4c25-845a-cd50e6020ecf",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 674,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-46",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "3780329e-249c-49a5-bca8-b8af61caa54e",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 675,
  "type": "s_entraine_par",
  "cible": "EX-PJ-47",
  "poids": 1.2,
  "source": "C-PJ-BOUNCE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 676,
  "type": "s_entraine_par",
  "cible": "EX-PJ-47",
  "poids": 1,
  "source": "LV_PJ_SEMELLE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 677,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-47",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "e5b6ffb5-7b66-4aaa-b98a-823690c5df42",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 678,
  "type": "s_entraine_par",
  "cible": "EX-PJ-48",
  "poids": 1.2,
  "source": "C-PJ-RAINURES",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 679,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-48",
  "statut": "valide",
  "cree_le": "2026-11-19T09:33:31.395115+00:00",
  "origine": {
   "document": "03_petit_jeu_matrice"
  },
  "cible_ref": "257128cd-0ed2-400a-a696-cb759bc8dd6a",
  "condition": null,
  "valide_le": "2026-11-19T09:36:33.780838+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 680,
  "type": "s_entraine_par",
  "cible": "EX-PJ-49",
  "poids": 1.3,
  "source": "C-PJ-SOLDUR",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 681,
  "type": "s_entraine_par",
  "cible": "EX-PJ-49",
  "poids": 1,
  "source": "LV_PJ_LIE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 682,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-49",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": "ST143",
  "condition": null,
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "cible_type": "referentiel",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 683,
  "type": "s_entraine_par",
  "cible": "EX-PJ-50",
  "poids": 1.3,
  "source": "C-PJ-HABITUDE",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 684,
  "type": "s_entraine_par",
  "cible": "EX-PJ-50",
  "poids": 1,
  "source": "LV_PJ_CHOIX",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 685,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PJ-50",
  "statut": "valide",
  "cree_le": "2026-11-19T09:53:04.111112+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": "7fb81454-8bc3-4d05-9b29-c5c41753fc8a",
  "condition": null,
  "valide_le": "2026-11-19T09:53:04.111112+00:00",
  "cible_type": "video_chunk",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 686,
  "type": "s_entraine_par",
  "cible": "EX-PJ-31",
  "poids": 1.3,
  "source": "C-PJ-SABLE-TRAVERSEE",
  "statut": "valide",
  "cree_le": "2026-11-19T10:20:23.675695+00:00",
  "origine": {
   "document": "05_petit_jeu_banc"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T10:20:23.675695+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 687,
  "type": "s_entraine_par",
  "cible": "EX-PUT-26",
  "poids": 1,
  "source": "C-PUT-FACE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 688,
  "type": "s_entraine_par",
  "cible": "EX-PUT-26",
  "poids": 1,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 689,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-26",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "912bfa99-0033-46fc-ace6-395c0352ce8d",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 690,
  "type": "s_entraine_par",
  "cible": "EX-PUT-27",
  "poids": 0.8,
  "source": "C-PUT-FACE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 691,
  "type": "s_entraine_par",
  "cible": "EX-PUT-27",
  "poids": 1,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 692,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-27",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "8b848db3-012b-4233-8d29-18539afdb9f0",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 693,
  "type": "s_entraine_par",
  "cible": "EX-PUT-28",
  "poids": 1,
  "source": "C-PUT-AMPLITUDE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 694,
  "type": "s_entraine_par",
  "cible": "EX-PUT-28",
  "poids": 0.5,
  "source": "LV_PUT_DOSAGE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 695,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-28",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "4b9e285e-50c1-43c3-a0a0-d650e6d00160",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 696,
  "type": "s_entraine_par",
  "cible": "EX-PUT-29",
  "poids": 1.2,
  "source": "C-PUT-ROUTINE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 697,
  "type": "s_entraine_par",
  "cible": "EX-PUT-29",
  "poids": 0.8,
  "source": "C-PUT-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 698,
  "type": "s_entraine_par",
  "cible": "EX-PUT-29",
  "poids": 0.5,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 699,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-29",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "19706ac6-579f-4308-8576-d2a1a64f7772",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 700,
  "type": "s_entraine_par",
  "cible": "EX-PUT-30",
  "poids": 1,
  "source": "C-PUT-PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 701,
  "type": "s_entraine_par",
  "cible": "EX-PUT-30",
  "poids": 1,
  "source": "LV_PUT_PRESSION",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 702,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-30",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "4a65a7ac-c8aa-497a-b6c4-80e7a7ecb7bf",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 703,
  "type": "s_entraine_par",
  "cible": "EX-PUT-31",
  "poids": 1,
  "source": "C-PUT-PENTE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 704,
  "type": "s_entraine_par",
  "cible": "EX-PUT-31",
  "poids": 1,
  "source": "LV_PUT_LECTURE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 705,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-31",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "7ada2abc-8013-4526-b7af-8c169f0f846d",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 706,
  "type": "s_entraine_par",
  "cible": "EX-PUT-32",
  "poids": 1,
  "source": "C-PUT-ALIGN",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 707,
  "type": "s_entraine_par",
  "cible": "EX-PUT-32",
  "poids": 0.5,
  "source": "LV_PUT_LIGNE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 708,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-32",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "c10082d3-64bb-4586-8d20-d7580a03b340",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 709,
  "type": "s_entraine_par",
  "cible": "EX-PUT-33",
  "poids": 0.8,
  "source": "C-PUT-ARRIVEE",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 710,
  "type": "s_entraine_par",
  "cible": "EX-PUT-33",
  "poids": 0.5,
  "source": "LV_PUT_FINITION",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": null,
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": null,
  "valide_par": "kris",
  "propose_par": "claude"
 },
 {
  "id": 711,
  "type": "appuye_sur",
  "cible": null,
  "poids": 1,
  "source": "EX-PUT-33",
  "statut": "valide",
  "cree_le": "2026-11-19T11:21:19.240415+00:00",
  "origine": {
   "document": "07_putting_elite_putting"
  },
  "cible_ref": "f9c11081-6a21-4f9e-bdee-dacdc8821c4c",
  "condition": null,
  "valide_le": "2026-11-19T11:22:40.877115+00:00",
  "cible_type": "livre_golf",
  "valide_par": "kris",
  "propose_par": "claude"
 }
]$nils_kg$::jsonb);
insert into gr_a_src values ('reglages', $nils_kg$[
 {
  "cle": "graphe_apprentissage",
  "valeur": {
   "actif": false,
   "borne_max": 1.5,
   "borne_min": 0.5,
   "seuil_joueurs": 10
  }
 },
 {
  "cle": "graphe_secteurs_actifs",
  "valeur": []
 },
 {
  "cle": "graphe_dialogue",
  "valeur": {
   "questions_max": 2
  }
 }
]$nils_kg$::jsonb);
update public.kg_ontologie o set types_noeud = s.types_noeud, types_lien = s.types_lien, plafonds = s.plafonds, note = s.note, decide_par = s.decide_par, decide_le = s.decide_le from jsonb_populate_recordset(null::public.kg_ontologie, (select doc from gr_a_src where nom = 'ontologie')) s where o.version = s.version;
alter table public.kg_ontologie alter column types_noeud set not null;
alter table public.kg_ontologie alter column types_lien set not null;
alter table public.kg_ontologie alter column plafonds set not null;
alter table public.kg_ontologie alter column decide_par set not null;
alter table public.kg_ontologie alter column decide_le set not null;
do $nils_secteurs$
declare v text[];
begin
  select coalesce(array_agg(s order by s), '{}') into v from unnest(array['petit_jeu', 'putting']::text[]) s where not exists (select 1 from public.conseil_secteurs c where c.secteur = s);
  insert into public.conseil_secteurs (secteur) select unnest(v);
  -- trace des seuls secteurs inseres, lue par le retrait
  execute format('comment on table public.kg_lien is %L', jsonb_build_object('lot', 'GR-A', 'secteurs_inseres', to_jsonb(v))::text);
end
$nils_secteurs$;
insert into public.kg_noeud (id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le)
 select id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le from jsonb_populate_recordset(null::public.kg_noeud, (select doc from gr_a_src where nom = 'noeuds')) s;
insert into public.kg_exercice (noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile)
 select noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile from jsonb_populate_recordset(null::public.kg_exercice, (select doc from gr_a_src where nom = 'exercices')) s;
insert into public.kg_lien (id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le)
 select id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le from jsonb_populate_recordset(null::public.kg_lien, (select doc from gr_a_src where nom = 'liens')) s order by s.id;
select setval('public.kg_lien_id_seq', (select max(id) from public.kg_lien), true);
insert into public.nils_reglages (cle, valeur, note)
 select s.cle, s.valeur, null from jsonb_populate_recordset(null::public.nils_reglages, (select doc from gr_a_src where nom = 'reglages')) s;

-- 5. Fonctions : texte exact des fichiers exportes ; droits fermes aussitot
CREATE OR REPLACE FUNCTION public.kg_niveau(p_membre text, p_levier text, p_index numeric DEFAULT NULL::numeric)
 RETURNS TABLE(niveau text, source text, jours_probants integer)
 LANGUAGE sql
 STABLE
AS $function$
 with ev as (
 select greatest(1, least(3, x.difficulte + case e.variante when 'difficile' then 1 when 'facile' then -1 else 0 end)) as d,
 e.realise_le::date as j
 from public.kg_essai e
 join public.kg_exercice x on x.noeud_id = e.exercice_id
 join public.kg_lien l on l.cible = e.exercice_id and l.type = 's_entraine_par' and l.statut = 'valide' and l.source = p_levier
 where e.membre_id = p_membre and not e.test and e.critere_atteint
 and e.realise_le > now() - interval '120 days'),
 res as (
 select max(n) as d, (select count(distinct j) from ev)::int as jours
 from generate_series(1,3) n
 where (select count(distinct j) from ev where ev.d >= n) >= 2),
 decl as (
 select case d.niveau when 'debutant' then 1 when 'intermediaire' then 2 else 3 end as n
 from public.kg_declaration d
 where d.membre_id = p_membre and d.levier_id = p_levier and not d.test
 order by d.declare_le desc limit 1),
 idx as (
 select case when p_index is null then null when p_index <= 10 then 3 when p_index <= 24 then 2 else 1 end as n),
 base as (select coalesce((select n from decl), (select n from idx)) as n,
 case when exists (select 1 from decl) then 'declare' when p_index is not null then 'index' end as src),
 fin as (
 select case when res.d is null then base.n else greatest(coalesce(base.n, 0), least(3, res.d + 1)) end as n,
 case when res.d is not null and least(3, res.d + 1) > coalesce(base.n, 0) then 'resultat' else base.src end as src,
 coalesce(res.jours, 0) as jours
 from base left join res on true)
 select case fin.n when 1 then 'debutant' when 2 then 'intermediaire' when 3 then 'confirme' end, fin.src, fin.jours
 from fin where fin.n is not null
$function$
;
revoke all on function public.kg_niveau(text, text, numeric) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kg_classer_exercices(p_cause text, p_membre text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[])
 RETURNS TABLE(exercice_id text, libelle text, rang integer, adequation numeric, niveau_joueur text, niveau_ok boolean, historique text, variante text, dernier_offert timestamp with time zone)
 LANGUAGE sql
 STABLE
AS $function$
 with reg as (
 select coalesce((valeur->>'actif')::boolean, false) as appr
 from public.nils_reglages where cle = 'graphe_apprentissage'),
 cause as (select id, coalesce((attributs->>'exercices_directs_seulement')::boolean, false) as directs_seuls
 from public.kg_noeud where id = p_cause and statut = 'valide'
 and coalesce((attributs->>'hors_secteur')::boolean, false) = false),
 lv as (
 select l.cible as levier, l.poids as p1 from public.kg_lien l join cause c on c.id = l.source
 join public.kg_noeud n on n.id = l.cible and n.type = 'levier'
 where l.type = 'se_corrige_par' and l.statut = 'valide'),
 direct as (
 select l.cible as ex,
 (select l2.source from public.kg_lien l2 join public.kg_noeud n2 on n2.id = l2.source and n2.type = 'levier'
 where l2.cible = l.cible and l2.type = 's_entraine_par' and l2.statut = 'valide'
 order by l2.poids desc, l2.source limit 1) as levier,
 l.poids as adeq
 from public.kg_lien l join cause c on c.id = l.source
 where l.type = 's_entraine_par' and l.statut = 'valide'),
 parlevier as (
 select l.cible as ex, lv.levier,
 lv.p1 * coalesce(case when (select appr from reg) then
 (select p.poids from public.kg_poids p join public.kg_poids_version v on v.version = p.version
 where v.active and p.lien_id = l.id) end, l.poids) as adeq
 from lv join public.kg_lien l on l.source = lv.levier and l.type = 's_entraine_par' and l.statut = 'valide'
 where not (select directs_seuls from cause)),
 cand as (select * from direct union all select * from parlevier),
 best as (select ex, max(adeq) as adeq, (array_agg(levier order by adeq desc, levier))[1] as levier from cand group by ex),
 niv as (
 select b.ex, (select k.niveau from public.kg_niveau(p_membre, b.levier, p_index) k) as niveau from best b),
 res as (
 select e.exercice_id as ex, e.critere_atteint, e.variante, e.ressenti,
 row_number() over (partition by e.exercice_id order by e.realise_le desc) as rn
 from public.kg_essai e
 where e.membre_id = p_membre and not e.test and e.critere_atteint is not null
 and e.realise_le > now() - interval '90 days'),
 hist as (
 select b.ex,
 (select critere_atteint from res r where r.ex = b.ex and r.rn = 1) as d1,
 (select critere_atteint from res r where r.ex = b.ex and r.rn = 2) as d2,
 (select variante from res r where r.ex = b.ex and r.rn = 1) as v1,
 (select variante from res r where r.ex = b.ex and r.rn = 2) as v2,
 (select ressenti from res r where r.ex = b.ex and r.rn = 1) as r1,
 (select max(e.offert_le) from public.kg_essai e where e.membre_id = p_membre and e.exercice_id = b.ex and not e.test) as dernier,
 exists (select 1 from public.kg_essai e where e.membre_id = p_membre and e.exercice_id = b.ex and not e.test
 and e.accepte = false and e.offert_le > now() - interval '30 days') as refuse_recent
 from best b),
 etat as (
 select h.*,
 case when h.d1 and h.d2 and h.v1 <> 'facile' and h.v2 <> 'facile' then 'acquis'
 when h.d1 = false then 'en_cours'
 when h.d1 then 'en_cours'
 else 'neutre' end as etat
 from hist h)
 select b.ex, n.libelle,
 (row_number() over (order by
 b.adeq desc,
 (nv.niveau is null or nv.niveau = any(x.niveau)) desc,
 (case e.etat when 'en_cours' then 0 when 'neutre' then 1 else 2 end) asc,
 e.dernier asc nulls first,
 b.ex))::int,
 round(b.adeq, 3), nv.niveau,
 (nv.niveau is null or nv.niveau = any(x.niveau)),
 case e.etat when 'acquis' then 'acquis (2 derniers résultats réussis)'
 when 'en_cours' then case when e.d1 then 'réussi une fois, à confirmer' else 'en cours, critère pas encore atteint' end
 else case when e.dernier is not null then 'déjà offert, pas de résultat' else 'jamais essayé' end end,
 case when e.etat = 'acquis' then 'difficile'
 when e.d1 = false and (e.r1 = 'difficile' or e.v1 = 'facile') then 'facile'
 when e.etat = 'en_cours' then coalesce(e.v1, 'standard')
 else 'standard' end,
 e.dernier
 from best b
 join public.kg_noeud n on n.id = b.ex and n.statut = 'valide'
 join public.kg_exercice x on x.noeud_id = b.ex
 join etat e on e.ex = b.ex
 left join niv nv on nv.ex = b.ex
 where (p_lieu is null or p_lieu = any(x.lieu))
 and (p_materiel is null or x.materiel <@ p_materiel)
 and not e.refuse_recent
$function$
;
revoke all on function public.kg_classer_exercices(text, text, text, numeric, text[]) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kg_consulter(p_intention text, p_symptome text, p_causes text[] DEFAULT NULL::text[], p_questions_posees text[] DEFAULT NULL::text[], p_membre text DEFAULT NULL::text, p_lieu text DEFAULT NULL::text, p_index numeric DEFAULT NULL::numeric, p_materiel text[] DEFAULT NULL::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
AS $function$
declare v_causes text[]; v_cause text; v_n record; v_q text; v_nb int; v_ex record;
 v_max int; v_posees text[] := coalesce(p_questions_posees, '{}'); v_etat text; v_prudent boolean; v_base jsonb; v_pool text[];
 v_filtrer boolean := p_causes is not null;
begin
 if p_intention not in ('raconter','comprendre','sentrainer','chiffres','autre') then
 raise exception 'Intention inconnue : %', p_intention; end if;
 if p_intention not in ('comprendre','sentrainer') then
 return jsonb_build_object('action','silence','motif','intention : '||p_intention);
 end if;
 if p_causes is not null and cardinality(p_causes) = 0 then
 return jsonb_build_object('action','sans_cause','motif','la réponse ne retient aucune cause');
 end if;
 select coalesce((valeur->>'questions_max')::int, 2) into v_max from public.nils_reglages where cle = 'graphe_dialogue';
 v_max := coalesce(v_max, 2);
 v_causes := p_causes;
 if v_causes is null then
 select array_agg(l.cible order by l.poids desc, l.cible) into v_causes
 from public.kg_lien l join public.kg_noeud s on s.id = l.source and s.statut = 'valide'
 where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide' and l.poids >= 1;
 end if;
 if v_causes is null or cardinality(v_causes) = 0 then
 return jsonb_build_object('action','silence','motif','aucun nœud');
 end if;
 v_pool := p_causes;
 if v_pool is null then
 select array_agg(l.cible order by l.poids desc, l.cible) into v_pool
 from public.kg_lien l where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide';
 end if;
 if cardinality(v_pool) > 1 and cardinality(v_posees) < v_max then
 select q.id into v_q
 from public.kg_noeud q
 join lateral (
 select count(*) + coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0) as groupes,
 count(distinct g.c) + coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0) as distincts
 from (select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
 from public.kg_lien l
 where l.source = q.id and l.type = 'departage' and l.statut = 'valide'
 and (not v_filtrer or l.cible = any(v_pool))
 group by 1) g) s on true
 where q.type = 'question' and q.statut = 'valide' and not (q.id = any(v_posees))
 and s.groupes >= 2 and s.distincts >= 2
 and (v_filtrer or q.id = (select attributs->>'question_entree' from public.kg_noeud where id = p_symptome))
 order by s.groupes desc, coalesce((q.attributs->>'priorite')::int, 100),
 coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0), q.id
 limit 1;
 if v_q is not null then
 return jsonb_build_object('action','question','question_id', v_q,
 'libelle', (select libelle from public.kg_noeud where id = v_q),
 'reponses', (select jsonb_agg(jsonb_build_object('reponse', rep, 'causes', causes) order by rep)
 from (select l.condition->>'reponse' as rep, jsonb_agg(l.cible order by l.cible) as causes
 from public.kg_lien l
 where l.source = v_q and l.type = 'departage' and l.statut = 'valide'
 and (not v_filtrer or l.cible = any(v_pool))
 group by 1
 union all
 select r.rep, '[]'::jsonb
 from jsonb_array_elements_text(coalesce((select attributs->'reponses_sans_cause' from public.kg_noeud where id = v_q), '[]'::jsonb)) r(rep)) z),
 'questions_restantes', v_max - cardinality(v_posees) - 1);
 end if;
 end if;
 select c into v_cause from unnest(v_causes) c
 left join public.kg_lien l on l.source = p_symptome and l.cible = c and l.type = 'revele' and l.statut = 'valide'
 order by coalesce(l.poids, 0) desc, c limit 1;
 select id, libelle, attributs into v_n from public.kg_noeud where id = v_cause and statut = 'valide';
 if v_n.id is null then return jsonb_build_object('action','silence','motif','cause non validée'); end if;
 v_etat := case when p_causes is not null and cardinality(v_posees) > 0 then 'renforcee' else 'possible' end;
 v_prudent := cardinality(v_causes) > 1;
 v_base := jsonb_build_object('cause', v_n.id, 'libelle', v_n.libelle, 'etat_cause', v_etat, 'hypothese_prudente', v_prudent);
 if coalesce((v_n.attributs->>'amont_possible')::boolean, false) then
 v_base := v_base || jsonb_build_object('peut_aussi_venir_de', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
 end if;
 if v_n.attributs ? 'message' or v_n.attributs ? 'a_ne_pas_conclure' or v_n.attributs ? 'exercices_en_essais' then
 v_base := v_base || jsonb_build_object('regles', jsonb_strip_nulls(jsonb_build_object(
 'message', v_n.attributs->'message', 'a_ne_pas_conclure', v_n.attributs->'a_ne_pas_conclure',
 'exercices_en_essais', v_n.attributs->'exercices_en_essais')));
 end if;
 if coalesce((v_n.attributs->>'hors_secteur')::boolean, false) then
 return v_base || jsonb_build_object('action','renvoi_secteur','secteurs', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
 end if;
 select count(*) into v_nb from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel);
 if p_intention = 'comprendre' then
 return v_base || jsonb_build_object('action','explication',
 'leviers', (select jsonb_agg(l.cible order by l.poids desc, l.cible) from public.kg_lien l
 where l.source = v_cause and l.type = 'se_corrige_par' and l.statut = 'valide'),
 'exercice_disponible', v_nb > 0);
 end if;
 if v_nb = 0 then return v_base || jsonb_build_object('action','rien_a_proposer'); end if;
 select * into v_ex from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel) order by rang limit 1;
 return v_base || jsonb_build_object('action','exercice',
 'exercice', jsonb_build_object('id', v_ex.exercice_id, 'nom', v_ex.libelle, 'variante', v_ex.variante,
 'historique', v_ex.historique, 'niveau_joueur', v_ex.niveau_joueur),
 'autres_candidats', v_nb - 1);
end $function$
;
revoke all on function public.kg_consulter(text, text, text[], text[], text, text, numeric, text[]) from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kg_marquer_doublon()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare v_id text; v_sim numeric;
begin
 if new.embedding is null or new.statut <> 'propose' then return new; end if;
 select n.id, 1 - (n.embedding <=> new.embedding)
 into v_id, v_sim
 from public.kg_noeud n
 where n.statut = 'valide' and n.type = new.type
 and coalesce(n.secteur,'') = coalesce(new.secteur,'')
 and n.id <> new.id and n.embedding is not null
 order by n.embedding <=> new.embedding
 limit 1;
 if v_sim is not null and v_sim >= 0.88 then
 new.doublon_de := v_id; new.similarite_doublon := round(v_sim, 3);
 end if;
 return new;
end $function$
;
revoke all on function public.kg_marquer_doublon() from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kg_controle_plafond()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare v_max int; v_nb int; v_cle text;
begin
 if new.statut <> 'valide' then return new; end if;
 v_cle := case when new.type = 'departage' then 'departage_reponses' else new.type end;
 select (plafonds->>v_cle)::int into v_max
 from public.kg_ontologie order by version desc limit 1;
 if v_max is null then return new; end if;
 if new.type = 'departage' then
 select count(distinct condition->>'reponse') into v_nb from public.kg_lien
 where source = new.source and type = 'departage' and statut = 'valide' and id <> coalesce(new.id,-1);
 if (new.condition->>'reponse') not in (select condition->>'reponse' from public.kg_lien
 where source = new.source and type='departage' and statut='valide') then v_nb := v_nb + 1; end if;
 else
 select count(*) + 1 into v_nb from public.kg_lien
 where source = new.source and type = new.type and statut = 'valide' and id <> coalesce(new.id,-1);
 end if;
 if v_nb > v_max then
 raise exception 'Plafond % atteint pour % (% > %) : découpage à revoir par Kris', v_cle, new.source, v_nb, v_max;
 end if;
 return new;
end $function$
;
revoke all on function public.kg_controle_plafond() from public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.kg_journaliser()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare v_cle text; v_par text;
begin
 v_cle := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'noeud_id', to_jsonb(old)->>'id', to_jsonb(old)->>'noeud_id');
 v_par := coalesce(to_jsonb(new)->>'valide_par', to_jsonb(new)->>'propose_par', current_user);
 insert into public.kg_historique(table_nom, cle, operation, avant, apres, par)
 values (tg_table_name, v_cle, tg_op,
 case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
 case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end,
 v_par);
 return coalesce(new, old);
end $function$
;
revoke all on function public.kg_journaliser() from public, anon, authenticated;

-- Politiques et droits de lecture, aux deux roles nommes
grant select on table public.kg_ontologie to nils_poseidon_lecture;
create policy kg_ontologie_lecture_poseidon on public.kg_ontologie for select to nils_poseidon_lecture using (true);
grant select on table public.kg_noeud to nils_poseidon_lecture;
create policy kg_noeud_lecture_poseidon on public.kg_noeud for select to nils_poseidon_lecture using (true);
grant select on table public.kg_noeud to n8n_recette_eos;
create policy kg_noeud_lecture_c8 on public.kg_noeud for select to n8n_recette_eos using (statut = 'valide');
grant select on table public.kg_lien to nils_poseidon_lecture;
create policy kg_lien_lecture_poseidon on public.kg_lien for select to nils_poseidon_lecture using (true);
grant select on table public.kg_lien to n8n_recette_eos;
create policy kg_lien_lecture_c8 on public.kg_lien for select to n8n_recette_eos using (statut = 'valide');
grant select on table public.kg_exercice to nils_poseidon_lecture;
create policy kg_exercice_lecture_poseidon on public.kg_exercice for select to nils_poseidon_lecture using (true);
grant select on table public.kg_exercice to n8n_recette_eos;
create policy kg_exercice_lecture_c8 on public.kg_exercice for select to n8n_recette_eos using (true);
grant select on table public.kg_historique to nils_poseidon_lecture;
create policy kg_historique_lecture_poseidon on public.kg_historique for select to nils_poseidon_lecture using (true);
grant select on table public.kg_essai to nils_poseidon_lecture;
create policy kg_essai_lecture_poseidon on public.kg_essai for select to nils_poseidon_lecture using (true);
grant select on table public.kg_essai to n8n_recette_eos;
create policy kg_essai_lecture_c8 on public.kg_essai for select to n8n_recette_eos using (true);
grant select on table public.kg_declaration to nils_poseidon_lecture;
create policy kg_declaration_lecture_poseidon on public.kg_declaration for select to nils_poseidon_lecture using (true);
grant select on table public.kg_declaration to n8n_recette_eos;
create policy kg_declaration_lecture_c8 on public.kg_declaration for select to n8n_recette_eos using (true);
grant select on table public.kg_poids_version to nils_poseidon_lecture;
create policy kg_poids_version_lecture_poseidon on public.kg_poids_version for select to nils_poseidon_lecture using (true);
grant select on table public.kg_poids_version to n8n_recette_eos;
create policy kg_poids_version_lecture_c8 on public.kg_poids_version for select to n8n_recette_eos using (true);
grant select on table public.kg_poids to nils_poseidon_lecture;
create policy kg_poids_lecture_poseidon on public.kg_poids for select to nils_poseidon_lecture using (true);
grant select on table public.kg_poids to n8n_recette_eos;
create policy kg_poids_lecture_c8 on public.kg_poids for select to n8n_recette_eos using (true);
grant select on table public.nils_reglages to nils_poseidon_lecture;
create policy nils_reglages_lecture_poseidon on public.nils_reglages for select to nils_poseidon_lecture using (true);
grant select on table public.nils_reglages to n8n_recette_eos;
create policy nils_reglages_lecture_c8 on public.nils_reglages for select to n8n_recette_eos using (true);
grant execute on function public.kg_niveau(text, text, numeric) to nils_poseidon_lecture, n8n_recette_eos;
grant execute on function public.kg_classer_exercices(text, text, text, numeric, text[]) to nils_poseidon_lecture, n8n_recette_eos;
grant execute on function public.kg_consulter(text, text, text[], text[], text, text, numeric, text[]) to nils_poseidon_lecture, n8n_recette_eos;

-- 6. Declencheurs, apres le chargement (aucun historique fabrique)
create trigger kg_noeud_doublon before insert or update of embedding on public.kg_noeud for each row execute function public.kg_marquer_doublon();
create trigger kg_lien_plafond before insert or update of statut on public.kg_lien for each row execute function public.kg_controle_plafond();
create trigger kg_noeud_hist after insert or update or delete on public.kg_noeud for each row execute function public.kg_journaliser();
create trigger kg_lien_hist after insert or update or delete on public.kg_lien for each row execute function public.kg_journaliser();
create trigger kg_exercice_hist after insert or update or delete on public.kg_exercice for each row execute function public.kg_journaliser();

-- 7. Controles en transaction : tout ecart leve une exception
do $nils_c1$
declare v_n bigint; v_m text; v_s record; v jsonb;
begin
  if (select count(*) from public.kg_noeud) <> 224 or (select count(*) from public.kg_noeud where statut = 'valide') <> 224 then raise exception 'GR-A C1 : compte des noeuds.'; end if;
  if (select count(*) from public.kg_lien) <> 707 or (select count(*) from public.kg_lien where statut = 'valide') <> 704
     or (select count(*) from public.kg_lien where statut = 'retire') <> 3 then raise exception 'GR-A C1 : compte des liens.'; end if;
  if (select count(*) from public.kg_exercice) <> 83
     or (select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'putting') <> 33
     or (select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'petit_jeu') <> 50 then raise exception 'GR-A C1 : compte des exercices.'; end if;
  if (select count(*) from public.kg_essai) + (select count(*) from public.kg_declaration) + (select count(*) from public.kg_poids)
     + (select count(*) from public.kg_poids_version) + (select count(*) from public.kg_historique) <> 0 then raise exception 'GR-A C1 : table attendue vide.'; end if;
  if (select count(*) from public.nils_reglages) <> 3 then raise exception 'GR-A C1 : reglages.'; end if;
  if exists (select 1 from public.nils_reglages where note is not null) then raise exception 'GR-A C1 : note de reglage non nulle.'; end if;
  v_m := (select md5(string_agg(concat_ws(chr(31), id, type, coalesce(secteur,''), libelle, statut), chr(10) order by id collate "C")) from public.kg_noeud);
  if v_m is distinct from 'f09a4723edd1ec30a8452d1d43a9e245' then raise exception 'GR-A C1 : empreinte des noeuds.'; end if;
  v_m := (select md5(string_agg(concat_ws(chr(31), id::text, source, type, coalesce(cible,''), coalesce(cible_type,''), coalesce(cible_ref,''), trim_scale(poids)::text, coalesce(condition->>'reponse',''), statut), chr(10) order by id)) from public.kg_lien);
  if v_m is distinct from '05ae0ed9e58a8fc9351898dcf2597558' then raise exception 'GR-A C1 : empreinte des liens.'; end if;
  v_m := (select md5(string_agg(concat_ws(chr(31), noeud_id, consigne, coalesce(dispositif,''), coalesce(materiel_texte,''), difficulte::text, coalesce(duree_min::text,''), coalesce(critere_reussite,''), coalesce(variante_facile,''), coalesce(variante_difficile,''), array_to_string(lieu,','), array_to_string(niveau,','), array_to_string(materiel,',')), chr(10) order by noeud_id collate "C")) from public.kg_exercice);
  if v_m is distinct from '34432b3ccd9aff6030138cb532fcafe6' then raise exception 'GR-A C1 : empreinte des exercices.'; end if;
  -- egalite complete avec les donnees embarquees, dans les deux sens
  if exists ((select id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le from public.kg_noeud) except (select id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le from jsonb_populate_recordset(null::public.kg_noeud, (select doc from gr_a_src where nom = 'noeuds')) s)) or exists ((select id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le from jsonb_populate_recordset(null::public.kg_noeud, (select doc from gr_a_src where nom = 'noeuds')) s) except (select id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le from public.kg_noeud)) then raise exception 'GR-A C1 : kg_noeud differe de la source.'; end if;
  if exists ((select id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le from public.kg_lien) except (select id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le from jsonb_populate_recordset(null::public.kg_lien, (select doc from gr_a_src where nom = 'liens')) s)) or exists ((select id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le from jsonb_populate_recordset(null::public.kg_lien, (select doc from gr_a_src where nom = 'liens')) s) except (select id, source, type, cible, cible_type, cible_ref, poids, condition, statut, propose_par, origine, valide_par, valide_le, cree_le from public.kg_lien)) then raise exception 'GR-A C1 : kg_lien differe de la source.'; end if;
  if exists ((select noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile from public.kg_exercice) except (select noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile from jsonb_populate_recordset(null::public.kg_exercice, (select doc from gr_a_src where nom = 'exercices')) s)) or exists ((select noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile from jsonb_populate_recordset(null::public.kg_exercice, (select doc from gr_a_src where nom = 'exercices')) s) except (select noeud_id, consigne, dispositif, materiel, materiel_texte, difficulte, lieu, niveau, duree_min, critere_reussite, variante_facile, variante_difficile from public.kg_exercice)) then raise exception 'GR-A C1 : kg_exercice differe de la source.'; end if;
  if exists ((select version, types_noeud, types_lien, plafonds, note, decide_par, decide_le from public.kg_ontologie) except (select version, types_noeud, types_lien, plafonds, note, decide_par, decide_le from jsonb_populate_recordset(null::public.kg_ontologie, (select doc from gr_a_src where nom = 'ontologie')) s)) or exists ((select version, types_noeud, types_lien, plafonds, note, decide_par, decide_le from jsonb_populate_recordset(null::public.kg_ontologie, (select doc from gr_a_src where nom = 'ontologie')) s) except (select version, types_noeud, types_lien, plafonds, note, decide_par, decide_le from public.kg_ontologie)) then raise exception 'GR-A C1 : kg_ontologie differe de la source.'; end if;
  if exists ((select cle, valeur from public.nils_reglages) except (select cle, valeur from jsonb_populate_recordset(null::public.nils_reglages, (select doc from gr_a_src where nom = 'reglages')) s)) or exists ((select cle, valeur from jsonb_populate_recordset(null::public.nils_reglages, (select doc from gr_a_src where nom = 'reglages')) s) except (select cle, valeur from public.nils_reglages)) then raise exception 'GR-A C1 : nils_reglages differe de la source.'; end if;
  v_n := (select count(*) from (
 select n.id from public.kg_noeud n where n.statut = 'valide' and (
     (n.type = 'symptome' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'revele' and l.statut = 'valide'))
  or (n.type = 'cause' and not coalesce((n.attributs->>'hors_secteur')::boolean, false) and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'se_corrige_par' and l.statut = 'valide'))
  or (n.type = 'levier' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 's_entraine_par' and l.statut = 'valide'))
  or (n.type = 'exercice' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'appuye_sur' and l.statut = 'valide') and not (n.attributs ? 'auteur' and n.valide_par is not null)))
 union all
 select n.id from public.kg_noeud n where n.statut = 'valide' and n.type not in ('symptome','famille','question')
   and not exists (select 1 from public.kg_lien l where l.cible = n.id and l.statut = 'valide')
 union all
 select q.id from public.kg_noeud q
  join (select source, condition->>'reponse' as rep, array_agg(cible order by cible) as causes from public.kg_lien where type = 'departage' and statut = 'valide' group by 1, 2) a on a.source = q.id
  join (select source, condition->>'reponse' as rep, array_agg(cible order by cible) as causes from public.kg_lien where type = 'departage' and statut = 'valide' group by 1, 2) b on b.source = q.id and a.rep < b.rep and a.causes = b.causes
 union all
 select n.id from public.kg_noeud n where n.statut = 'propose' and (n.doublon_de is not null or n.cree_le < now() - interval '14 days')
) s);
  if v_n <> 0 then raise exception 'GR-A C1 : controle de sante, % ligne(s).', v_n; end if;
  -- fumee en lecture, membre fictif
  if public.kg_consulter('raconter', null) ->> 'action' is distinct from 'silence' then raise exception 'GR-A C1 : fumee raconter.'; end if;
  if public.kg_consulter('sentrainer', null, array[]::text[]) ->> 'action' is distinct from 'sans_cause' then raise exception 'GR-A C1 : fumee sans_cause.'; end if;
  for v_s in select id from public.kg_noeud where type = 'symptome' order by id loop
    v := public.kg_consulter('sentrainer', v_s.id, null, null, 'banc-gr-a');
    if v ->> 'action' is null then raise exception 'GR-A C1 : fumee, symptome % sans action.', v_s.id; end if;
  end loop;
end
$nils_c1$;
do $nils_c2$
declare r record;
begin
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('public.kg_niveau(text, text, numeric)');
  if not found then raise exception 'GR-A C2 : kg_niveau absente.'; end if;
  if r.prosecdef or r.vol <> 's' or r.lang <> 'sql' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de kg_niveau.'; end if;
  if r.m <> 'd4b21cfc0c3f755e316f0c41fc21ca7f' then
    if r.prosrc is distinct from $nils_src$
 with ev as (
 select greatest(1, least(3, x.difficulte + case e.variante when 'difficile' then 1 when 'facile' then -1 else 0 end)) as d,
 e.realise_le::date as j
 from public.kg_essai e
 join public.kg_exercice x on x.noeud_id = e.exercice_id
 join public.kg_lien l on l.cible = e.exercice_id and l.type = 's_entraine_par' and l.statut = 'valide' and l.source = p_levier
 where e.membre_id = p_membre and not e.test and e.critere_atteint
 and e.realise_le > now() - interval '120 days'),
 res as (
 select max(n) as d, (select count(distinct j) from ev)::int as jours
 from generate_series(1,3) n
 where (select count(distinct j) from ev where ev.d >= n) >= 2),
 decl as (
 select case d.niveau when 'debutant' then 1 when 'intermediaire' then 2 else 3 end as n
 from public.kg_declaration d
 where d.membre_id = p_membre and d.levier_id = p_levier and not d.test
 order by d.declare_le desc limit 1),
 idx as (
 select case when p_index is null then null when p_index <= 10 then 3 when p_index <= 24 then 2 else 1 end as n),
 base as (select coalesce((select n from decl), (select n from idx)) as n,
 case when exists (select 1 from decl) then 'declare' when p_index is not null then 'index' end as src),
 fin as (
 select case when res.d is null then base.n else greatest(coalesce(base.n, 0), least(3, res.d + 1)) end as n,
 case when res.d is not null and least(3, res.d + 1) > coalesce(base.n, 0) then 'resultat' else base.src end as src,
 coalesce(res.jours, 0) as jours
 from base left join res on true)
 select case fin.n when 1 then 'debutant' when 2 then 'intermediaire' when 3 then 'confirme' end, fin.src, fin.jours
 from fin where fin.n is not null
$nils_src$ then raise exception 'GR-A C2 : texte de kg_niveau different de la source.'; end if;
    raise notice 'GR-A C2 : kg_niveau, rendu de definition different, corps identique.';
  end if;
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('public.kg_classer_exercices(text, text, text, numeric, text[])');
  if not found then raise exception 'GR-A C2 : kg_classer_exercices absente.'; end if;
  if r.prosecdef or r.vol <> 's' or r.lang <> 'sql' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de kg_classer_exercices.'; end if;
  if r.m <> 'ed7853e66f2475c73c7a8aef53965dca' then
    if r.prosrc is distinct from $nils_src$
 with reg as (
 select coalesce((valeur->>'actif')::boolean, false) as appr
 from public.nils_reglages where cle = 'graphe_apprentissage'),
 cause as (select id, coalesce((attributs->>'exercices_directs_seulement')::boolean, false) as directs_seuls
 from public.kg_noeud where id = p_cause and statut = 'valide'
 and coalesce((attributs->>'hors_secteur')::boolean, false) = false),
 lv as (
 select l.cible as levier, l.poids as p1 from public.kg_lien l join cause c on c.id = l.source
 join public.kg_noeud n on n.id = l.cible and n.type = 'levier'
 where l.type = 'se_corrige_par' and l.statut = 'valide'),
 direct as (
 select l.cible as ex,
 (select l2.source from public.kg_lien l2 join public.kg_noeud n2 on n2.id = l2.source and n2.type = 'levier'
 where l2.cible = l.cible and l2.type = 's_entraine_par' and l2.statut = 'valide'
 order by l2.poids desc, l2.source limit 1) as levier,
 l.poids as adeq
 from public.kg_lien l join cause c on c.id = l.source
 where l.type = 's_entraine_par' and l.statut = 'valide'),
 parlevier as (
 select l.cible as ex, lv.levier,
 lv.p1 * coalesce(case when (select appr from reg) then
 (select p.poids from public.kg_poids p join public.kg_poids_version v on v.version = p.version
 where v.active and p.lien_id = l.id) end, l.poids) as adeq
 from lv join public.kg_lien l on l.source = lv.levier and l.type = 's_entraine_par' and l.statut = 'valide'
 where not (select directs_seuls from cause)),
 cand as (select * from direct union all select * from parlevier),
 best as (select ex, max(adeq) as adeq, (array_agg(levier order by adeq desc, levier))[1] as levier from cand group by ex),
 niv as (
 select b.ex, (select k.niveau from public.kg_niveau(p_membre, b.levier, p_index) k) as niveau from best b),
 res as (
 select e.exercice_id as ex, e.critere_atteint, e.variante, e.ressenti,
 row_number() over (partition by e.exercice_id order by e.realise_le desc) as rn
 from public.kg_essai e
 where e.membre_id = p_membre and not e.test and e.critere_atteint is not null
 and e.realise_le > now() - interval '90 days'),
 hist as (
 select b.ex,
 (select critere_atteint from res r where r.ex = b.ex and r.rn = 1) as d1,
 (select critere_atteint from res r where r.ex = b.ex and r.rn = 2) as d2,
 (select variante from res r where r.ex = b.ex and r.rn = 1) as v1,
 (select variante from res r where r.ex = b.ex and r.rn = 2) as v2,
 (select ressenti from res r where r.ex = b.ex and r.rn = 1) as r1,
 (select max(e.offert_le) from public.kg_essai e where e.membre_id = p_membre and e.exercice_id = b.ex and not e.test) as dernier,
 exists (select 1 from public.kg_essai e where e.membre_id = p_membre and e.exercice_id = b.ex and not e.test
 and e.accepte = false and e.offert_le > now() - interval '30 days') as refuse_recent
 from best b),
 etat as (
 select h.*,
 case when h.d1 and h.d2 and h.v1 <> 'facile' and h.v2 <> 'facile' then 'acquis'
 when h.d1 = false then 'en_cours'
 when h.d1 then 'en_cours'
 else 'neutre' end as etat
 from hist h)
 select b.ex, n.libelle,
 (row_number() over (order by
 b.adeq desc,
 (nv.niveau is null or nv.niveau = any(x.niveau)) desc,
 (case e.etat when 'en_cours' then 0 when 'neutre' then 1 else 2 end) asc,
 e.dernier asc nulls first,
 b.ex))::int,
 round(b.adeq, 3), nv.niveau,
 (nv.niveau is null or nv.niveau = any(x.niveau)),
 case e.etat when 'acquis' then 'acquis (2 derniers résultats réussis)'
 when 'en_cours' then case when e.d1 then 'réussi une fois, à confirmer' else 'en cours, critère pas encore atteint' end
 else case when e.dernier is not null then 'déjà offert, pas de résultat' else 'jamais essayé' end end,
 case when e.etat = 'acquis' then 'difficile'
 when e.d1 = false and (e.r1 = 'difficile' or e.v1 = 'facile') then 'facile'
 when e.etat = 'en_cours' then coalesce(e.v1, 'standard')
 else 'standard' end,
 e.dernier
 from best b
 join public.kg_noeud n on n.id = b.ex and n.statut = 'valide'
 join public.kg_exercice x on x.noeud_id = b.ex
 join etat e on e.ex = b.ex
 left join niv nv on nv.ex = b.ex
 where (p_lieu is null or p_lieu = any(x.lieu))
 and (p_materiel is null or x.materiel <@ p_materiel)
 and not e.refuse_recent
$nils_src$ then raise exception 'GR-A C2 : texte de kg_classer_exercices different de la source.'; end if;
    raise notice 'GR-A C2 : kg_classer_exercices, rendu de definition different, corps identique.';
  end if;
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])');
  if not found then raise exception 'GR-A C2 : kg_consulter absente.'; end if;
  if r.prosecdef or r.vol <> 's' or r.lang <> 'plpgsql' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de kg_consulter.'; end if;
  if r.m <> '71b9d9b4f83f1a2cd85c6d67628ec6e8' then
    if r.prosrc is distinct from $nils_src$
declare v_causes text[]; v_cause text; v_n record; v_q text; v_nb int; v_ex record;
 v_max int; v_posees text[] := coalesce(p_questions_posees, '{}'); v_etat text; v_prudent boolean; v_base jsonb; v_pool text[];
 v_filtrer boolean := p_causes is not null;
begin
 if p_intention not in ('raconter','comprendre','sentrainer','chiffres','autre') then
 raise exception 'Intention inconnue : %', p_intention; end if;
 if p_intention not in ('comprendre','sentrainer') then
 return jsonb_build_object('action','silence','motif','intention : '||p_intention);
 end if;
 if p_causes is not null and cardinality(p_causes) = 0 then
 return jsonb_build_object('action','sans_cause','motif','la réponse ne retient aucune cause');
 end if;
 select coalesce((valeur->>'questions_max')::int, 2) into v_max from public.nils_reglages where cle = 'graphe_dialogue';
 v_max := coalesce(v_max, 2);
 v_causes := p_causes;
 if v_causes is null then
 select array_agg(l.cible order by l.poids desc, l.cible) into v_causes
 from public.kg_lien l join public.kg_noeud s on s.id = l.source and s.statut = 'valide'
 where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide' and l.poids >= 1;
 end if;
 if v_causes is null or cardinality(v_causes) = 0 then
 return jsonb_build_object('action','silence','motif','aucun nœud');
 end if;
 v_pool := p_causes;
 if v_pool is null then
 select array_agg(l.cible order by l.poids desc, l.cible) into v_pool
 from public.kg_lien l where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide';
 end if;
 if cardinality(v_pool) > 1 and cardinality(v_posees) < v_max then
 select q.id into v_q
 from public.kg_noeud q
 join lateral (
 select count(*) + coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0) as groupes,
 count(distinct g.c) + coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0) as distincts
 from (select l.condition->>'reponse' as rep, array_agg(l.cible order by l.cible) as c
 from public.kg_lien l
 where l.source = q.id and l.type = 'departage' and l.statut = 'valide'
 and (not v_filtrer or l.cible = any(v_pool))
 group by 1) g) s on true
 where q.type = 'question' and q.statut = 'valide' and not (q.id = any(v_posees))
 and s.groupes >= 2 and s.distincts >= 2
 and (v_filtrer or q.id = (select attributs->>'question_entree' from public.kg_noeud where id = p_symptome))
 order by s.groupes desc, coalesce((q.attributs->>'priorite')::int, 100),
 coalesce(jsonb_array_length(q.attributs->'reponses_sans_cause'), 0), q.id
 limit 1;
 if v_q is not null then
 return jsonb_build_object('action','question','question_id', v_q,
 'libelle', (select libelle from public.kg_noeud where id = v_q),
 'reponses', (select jsonb_agg(jsonb_build_object('reponse', rep, 'causes', causes) order by rep)
 from (select l.condition->>'reponse' as rep, jsonb_agg(l.cible order by l.cible) as causes
 from public.kg_lien l
 where l.source = v_q and l.type = 'departage' and l.statut = 'valide'
 and (not v_filtrer or l.cible = any(v_pool))
 group by 1
 union all
 select r.rep, '[]'::jsonb
 from jsonb_array_elements_text(coalesce((select attributs->'reponses_sans_cause' from public.kg_noeud where id = v_q), '[]'::jsonb)) r(rep)) z),
 'questions_restantes', v_max - cardinality(v_posees) - 1);
 end if;
 end if;
 select c into v_cause from unnest(v_causes) c
 left join public.kg_lien l on l.source = p_symptome and l.cible = c and l.type = 'revele' and l.statut = 'valide'
 order by coalesce(l.poids, 0) desc, c limit 1;
 select id, libelle, attributs into v_n from public.kg_noeud where id = v_cause and statut = 'valide';
 if v_n.id is null then return jsonb_build_object('action','silence','motif','cause non validée'); end if;
 v_etat := case when p_causes is not null and cardinality(v_posees) > 0 then 'renforcee' else 'possible' end;
 v_prudent := cardinality(v_causes) > 1;
 v_base := jsonb_build_object('cause', v_n.id, 'libelle', v_n.libelle, 'etat_cause', v_etat, 'hypothese_prudente', v_prudent);
 if coalesce((v_n.attributs->>'amont_possible')::boolean, false) then
 v_base := v_base || jsonb_build_object('peut_aussi_venir_de', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
 end if;
 if v_n.attributs ? 'message' or v_n.attributs ? 'a_ne_pas_conclure' or v_n.attributs ? 'exercices_en_essais' then
 v_base := v_base || jsonb_build_object('regles', jsonb_strip_nulls(jsonb_build_object(
 'message', v_n.attributs->'message', 'a_ne_pas_conclure', v_n.attributs->'a_ne_pas_conclure',
 'exercices_en_essais', v_n.attributs->'exercices_en_essais')));
 end if;
 if coalesce((v_n.attributs->>'hors_secteur')::boolean, false) then
 return v_base || jsonb_build_object('action','renvoi_secteur','secteurs', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
 end if;
 select count(*) into v_nb from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel);
 if p_intention = 'comprendre' then
 return v_base || jsonb_build_object('action','explication',
 'leviers', (select jsonb_agg(l.cible order by l.poids desc, l.cible) from public.kg_lien l
 where l.source = v_cause and l.type = 'se_corrige_par' and l.statut = 'valide'),
 'exercice_disponible', v_nb > 0);
 end if;
 if v_nb = 0 then return v_base || jsonb_build_object('action','rien_a_proposer'); end if;
 select * into v_ex from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel) order by rang limit 1;
 return v_base || jsonb_build_object('action','exercice',
 'exercice', jsonb_build_object('id', v_ex.exercice_id, 'nom', v_ex.libelle, 'variante', v_ex.variante,
 'historique', v_ex.historique, 'niveau_joueur', v_ex.niveau_joueur),
 'autres_candidats', v_nb - 1);
end $nils_src$ then raise exception 'GR-A C2 : texte de kg_consulter different de la source.'; end if;
    raise notice 'GR-A C2 : kg_consulter, rendu de definition different, corps identique.';
  end if;
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('public.kg_marquer_doublon()');
  if not found then raise exception 'GR-A C2 : kg_marquer_doublon absente.'; end if;
  if r.prosecdef or r.vol <> 'v' or r.lang <> 'plpgsql' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de kg_marquer_doublon.'; end if;
  if r.m <> 'fc5e7da004ca71b76d83aa2c23440fb3' then
    if r.prosrc is distinct from $nils_src$
declare v_id text; v_sim numeric;
begin
 if new.embedding is null or new.statut <> 'propose' then return new; end if;
 select n.id, 1 - (n.embedding <=> new.embedding)
 into v_id, v_sim
 from public.kg_noeud n
 where n.statut = 'valide' and n.type = new.type
 and coalesce(n.secteur,'') = coalesce(new.secteur,'')
 and n.id <> new.id and n.embedding is not null
 order by n.embedding <=> new.embedding
 limit 1;
 if v_sim is not null and v_sim >= 0.88 then
 new.doublon_de := v_id; new.similarite_doublon := round(v_sim, 3);
 end if;
 return new;
end $nils_src$ then raise exception 'GR-A C2 : texte de kg_marquer_doublon different de la source.'; end if;
    raise notice 'GR-A C2 : kg_marquer_doublon, rendu de definition different, corps identique.';
  end if;
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('public.kg_controle_plafond()');
  if not found then raise exception 'GR-A C2 : kg_controle_plafond absente.'; end if;
  if r.prosecdef or r.vol <> 'v' or r.lang <> 'plpgsql' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de kg_controle_plafond.'; end if;
  if r.m <> '1443be0cbbd38cb6e7921d66df226097' then
    if r.prosrc is distinct from $nils_src$
declare v_max int; v_nb int; v_cle text;
begin
 if new.statut <> 'valide' then return new; end if;
 v_cle := case when new.type = 'departage' then 'departage_reponses' else new.type end;
 select (plafonds->>v_cle)::int into v_max
 from public.kg_ontologie order by version desc limit 1;
 if v_max is null then return new; end if;
 if new.type = 'departage' then
 select count(distinct condition->>'reponse') into v_nb from public.kg_lien
 where source = new.source and type = 'departage' and statut = 'valide' and id <> coalesce(new.id,-1);
 if (new.condition->>'reponse') not in (select condition->>'reponse' from public.kg_lien
 where source = new.source and type='departage' and statut='valide') then v_nb := v_nb + 1; end if;
 else
 select count(*) + 1 into v_nb from public.kg_lien
 where source = new.source and type = new.type and statut = 'valide' and id <> coalesce(new.id,-1);
 end if;
 if v_nb > v_max then
 raise exception 'Plafond % atteint pour % (% > %) : découpage à revoir par Kris', v_cle, new.source, v_nb, v_max;
 end if;
 return new;
end $nils_src$ then raise exception 'GR-A C2 : texte de kg_controle_plafond different de la source.'; end if;
    raise notice 'GR-A C2 : kg_controle_plafond, rendu de definition different, corps identique.';
  end if;
  select md5(pg_get_functiondef(p.oid)) as m, p.prosrc, p.prosecdef, p.provolatile::text as vol, l.lanname::text as lang, p.proconfig into r
    from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = to_regprocedure('public.kg_journaliser()');
  if not found then raise exception 'GR-A C2 : kg_journaliser absente.'; end if;
  if r.prosecdef or r.vol <> 'v' or r.lang <> 'plpgsql' or r.proconfig is not null then raise exception 'GR-A C2 : attributs de kg_journaliser.'; end if;
  if r.m <> '00baef48fcace5ba1d4289ee3627f316' then
    if r.prosrc is distinct from $nils_src$
declare v_cle text; v_par text;
begin
 v_cle := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'noeud_id', to_jsonb(old)->>'id', to_jsonb(old)->>'noeud_id');
 v_par := coalesce(to_jsonb(new)->>'valide_par', to_jsonb(new)->>'propose_par', current_user);
 insert into public.kg_historique(table_nom, cle, operation, avant, apres, par)
 values (tg_table_name, v_cle, tg_op,
 case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
 case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end,
 v_par);
 return coalesce(new, old);
end $nils_src$ then raise exception 'GR-A C2 : texte de kg_journaliser different de la source.'; end if;
    raise notice 'GR-A C2 : kg_journaliser, rendu de definition different, corps identique.';
  end if;
  if (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'kg\_%') <> 6 then raise exception 'GR-A C2 : nombre de fonctions kg_*.'; end if;
  if exists (select 1 from pg_proc p where p.proname like 'kg\_%' and p.prosecdef) then raise exception 'GR-A C2 : SECURITY DEFINER sur une fonction kg_*.'; end if;
end
$nils_c2$;
-- droits effectifs
do $nils_c3$
declare t text; ro text; pr text; v_privs text[] := array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'];
begin
  if current_setting('server_version_num')::int >= 170000 then v_privs := v_privs || 'MAINTAIN'::text; end if;
  foreach t in array array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[] loop
    if not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.' || t)) then raise exception 'GR-A C3 : RLS absente sur %.', t; end if;
    foreach pr in array v_privs loop
      foreach ro in array array['public','anon','authenticated'] loop
        if has_table_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : % a % sur %.', ro, pr, t; end if;
      end loop;
      if pr <> 'SELECT' then
        foreach ro in array array['n8n_recette_eos','nils_poseidon_lecture','nils_poseidon_ecriture'] loop
          if exists (select 1 from pg_roles g where g.rolname = ro) and has_table_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : % a % sur %.', ro, pr, t; end if;
        end loop;
      end if;
    end loop;
    foreach pr in array array['SELECT','INSERT','UPDATE','REFERENCES'] loop
      foreach ro in array array['public','anon','authenticated'] loop
        if has_any_column_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : droit de colonne de % sur %.', ro, t; end if;
      end loop;
      if pr <> 'SELECT' then
        foreach ro in array array['n8n_recette_eos','nils_poseidon_lecture'] loop
          if has_any_column_privilege(ro, 'public.' || t, pr) then raise exception 'GR-A C3 : droit de colonne de % sur %.', ro, t; end if;
        end loop;
      end if;
    end loop;
    if not has_table_privilege('nils_poseidon_lecture', 'public.' || t, 'SELECT') then raise exception 'GR-A C3 : lecture manquante sur %.', t; end if;
  end loop;
  foreach t in array array['kg_noeud', 'kg_lien', 'kg_exercice', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[] loop
    if not has_table_privilege('n8n_recette_eos', 'public.' || t, 'SELECT') then raise exception 'GR-A C3 : connecteur sans lecture sur %.', t; end if;
  end loop;
  foreach t in array array['kg_historique', 'kg_ontologie', 'conseil_secteurs']::text[] loop
    if has_any_column_privilege('n8n_recette_eos', 'public.' || t, 'SELECT') then raise exception 'GR-A C3 : connecteur lit %.', t; end if;
  end loop;
  -- aucun beneficiaire non prevu sur les tables creees
  if exists (select 1 from unnest(array['kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) n join pg_class c on c.oid = to_regclass('public.' || n)
      cross join lateral aclexplode(c.relacl) a left join pg_roles g on g.oid = a.grantee
      where a.grantee = 0 or g.rolname not in ('postgres','service_role','n8n_recette_eos','nils_poseidon_lecture','nils_poseidon_ecriture')) then
    raise exception 'GR-A C3 : beneficiaire non prevu sur une table creee.';
  end if;
  foreach t in array array['kg_lien_id_seq', 'kg_historique_id_seq', 'kg_essai_id_seq', 'kg_declaration_id_seq']::text[] loop
    foreach ro in array array['public','anon','authenticated','n8n_recette_eos','nils_poseidon_lecture'] loop
      if has_sequence_privilege(ro, 'public.' || t, 'USAGE') or has_sequence_privilege(ro, 'public.' || t, 'UPDATE') then raise exception 'GR-A C3 : % agit sur la sequence %.', ro, t; end if;
    end loop;
  end loop;
  foreach t in array array['public.kg_niveau(text, text, numeric)', 'public.kg_classer_exercices(text, text, text, numeric, text[])', 'public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])', 'public.kg_marquer_doublon()', 'public.kg_controle_plafond()', 'public.kg_journaliser()']::text[] loop
    foreach ro in array array['public','anon','authenticated'] loop
      if has_function_privilege(ro, t, 'EXECUTE') then raise exception 'GR-A C3 : % execute %.', ro, t; end if;
    end loop;
  end loop;
  foreach t in array array['public.kg_niveau(text, text, numeric)', 'public.kg_classer_exercices(text, text, text, numeric, text[])', 'public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])']::text[] loop
    if not has_function_privilege('n8n_recette_eos', t, 'EXECUTE') or not has_function_privilege('nils_poseidon_lecture', t, 'EXECUTE') then raise exception 'GR-A C3 : execution manquante sur %.', t; end if;
  end loop;
  foreach t in array array['public.kg_marquer_doublon()', 'public.kg_controle_plafond()', 'public.kg_journaliser()']::text[] loop
    if has_function_privilege('n8n_recette_eos', t, 'EXECUTE') or has_function_privilege('nils_poseidon_lecture', t, 'EXECUTE') then raise exception 'GR-A C3 : execution non prevue sur %.', t; end if;
  end loop;
  if exists (select 1 from pg_proc p cross join lateral aclexplode(p.proacl) a left join pg_roles g on g.oid = a.grantee
      where p.pronamespace = 'public'::regnamespace and p.proname like 'kg\_%' and (a.grantee = 0 or g.rolname not in ('postgres','service_role','n8n_recette_eos','nils_poseidon_lecture'))) then
    raise exception 'GR-A C3 : beneficiaire non prevu sur une fonction.';
  end if;
  if not has_schema_privilege('n8n_recette_eos', 'public', 'USAGE') or not has_schema_privilege('nils_poseidon_lecture', 'public', 'USAGE') then raise exception 'GR-A C3 : USAGE sur public manquant (non accorde par ce script).'; end if;
  -- E-7 : le role d'ecriture des agents herite d'un SELECT (droits par defaut) ; aucune politique ne doit lui ouvrir de ligne
  if exists (select 1 from pg_policy p where p.polrelid in (select to_regclass('public.' || n) from unnest(array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) n)
      and (0 = any (p.polroles) or exists (select 1 from pg_roles g where g.rolname = 'nils_poseidon_ecriture' and g.oid = any (p.polroles)))) then
    raise exception 'GR-A C3 : politique ouverte a public ou au role d''ecriture.';
  end if;
end
$nils_c3$;
do $nils_c4$
begin
  if (select valeur from gr_a_avant where cle = 'kg_reglage') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : kg_reglage n''est plus intacte.';
  end if;
  if (select valeur from gr_a_avant where cle = 'nils_orch_etat') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : nils_orch_etat n''est plus intacte.';
  end if;
end
$nils_c4$;

-- ===== FIN COMMUNE : ce qui suit differe entre essai et installation =====
-- Essai : retrait dans la meme transaction, puis annulation.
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

do $nils_e1$
begin
  if (select valeur from gr_a_avant where cle = 'conseil_secteurs') is distinct from (select coalesce(string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text), '') from public.conseil_secteurs t) then
    raise exception 'GR-A essai : conseil_secteurs non revenue a l''etat initial.';
  end if;
end
$nils_e1$;
do $nils_e2$
begin
  if (select valeur from gr_a_avant where cle = 'kg_reglage') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.kg_reglage t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.kg_reglage'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.kg_reglage'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.kg_reglage'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : kg_reglage n''est plus intacte.';
  end if;
  if (select valeur from gr_a_avant where cle = 'nils_orch_etat') is distinct from (select md5(
    coalesce((select string_agg(to_jsonb(t)::text, chr(10) order by to_jsonb(t)::text) from public.nils_orch_etat t), '')
 || '#' || coalesce((select string_agg(a.attname || ':' || a.atttypid::text || ':' || a.attnotnull::text, ',' order by a.attnum) from pg_attribute a where a.attrelid = 'public.nils_orch_etat'::regclass and a.attnum > 0 and not a.attisdropped), '')
 || '#' || (select coalesce(c.relacl::text, '') || c.relrowsecurity::text || c.relforcerowsecurity::text || c.relowner::text from pg_class c where c.oid = 'public.nils_orch_etat'::regclass)
 || '#' || coalesce((select string_agg(p.polname || ':' || p.polcmd::text || ':' || p.polroles::text, ',' order by p.polname) from pg_policy p where p.polrelid = 'public.nils_orch_etat'::regclass), '')
 || '#' || coalesce((select string_agg(g.tgname, ',' order by g.tgname) from pg_trigger g where g.tgrelid = 'public.nils_orch_etat'::regclass and not g.tgisinternal), ''))) then
    raise exception 'GR-A : nils_orch_etat n''est plus intacte.';
  end if;
end
$nils_e2$;

rollback;
select 'GR_A_essai : installation et retrait passes, transaction annulee' as resultat;
