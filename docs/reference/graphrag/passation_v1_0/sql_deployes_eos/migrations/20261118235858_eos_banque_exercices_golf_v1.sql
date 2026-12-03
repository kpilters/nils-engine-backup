-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261118235858 · nom eos_banque_exercices_golf_v1
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create table public.exercices_golf (
  exercice_id        uuid primary key default gen_random_uuid(),
  books_metadata_id  uuid not null references public.books_metadata(books_metadata_id),
  source_locator     text not null check (length(btrim(source_locator)) > 0),
  chapitre_key       text not null,
  chunk_index        integer not null check (chunk_index > 0),
  rang               smallint not null default 1 check (rang between 1 and 5),
  branch_code        v7_branch_code not null,
  secteur            text not null,
  type_exercice      text not null check (type_exercice in ('cle_technique','exercice','routine','choix_de_coup')),
  situation          text not null check (length(btrim(situation)) > 0),
  cle_fr             text not null check (length(btrim(cle_fr)) > 0),
  consigne_pratique  text,
  niveau             text check (niveau in ('debutant','intermediaire','confirme')),
  contenu_verbatim   text not null check (length(btrim(contenu_verbatim)) > 0),
  fidelite           numeric not null check (fidelite between 0 and 1),
  audit_confidence   numeric not null check (audit_confidence between 0 and 1),
  token_count        integer not null check (token_count > 0),
  servable           boolean not null default true,
  embedding          vector(1536),
  needs_review       boolean not null default false,
  review_reason      text,
  tags               text[] not null default '{}',
  metadata           jsonb not null default '{}',
  cree_le            timestamptz not null default now(),
  constraint exg_servable_exige_embedding check (not servable or embedding is not null),
  constraint exg_servable_exige_fidelite  check (not servable or fidelite >= 0.85),
  constraint exg_unique_passage unique (books_metadata_id, chapitre_key, chunk_index, rang)
);

comment on table  public.exercices_golf is 'EOS banque d exercices golf : technique et exercices par secteur, hors corpus mental (pas de mecanisme requis). Cf. claude/EOS_banque_exercices_golf_v1.md';
comment on column public.exercices_golf.contenu_verbatim is 'Passage source, interne uniquement : jamais servi, jamais vectorise (I7).';
comment on column public.exercices_golf.cle_fr is 'Re-expression FR impersonnelle, une cle, cadree decision. Seul texte servi et vectorise.';

create index idx_exg_meta      on public.exercices_golf (books_metadata_id);
create index idx_exg_branch    on public.exercices_golf (branch_code);
create index idx_exg_secteur   on public.exercices_golf (secteur);
create index idx_exg_type      on public.exercices_golf (type_exercice);
create index idx_exg_review    on public.exercices_golf (needs_review) where needs_review;
create index idx_exg_embedding on public.exercices_golf using hnsw (embedding vector_cosine_ops) with (m = 16, ef_construction = 128);

create trigger trg_exg_fidelite before insert or update on public.exercices_golf
  for each row execute function public.books_chunk_flag_fidelite();
create trigger trg_exg_seuil before insert or update on public.exercices_golf
  for each row execute function public.books_chunk_check_seuil();
create trigger trg_exg_secteur before insert or update of branch_code on public.exercices_golf
  for each row execute function public.books_golf_sync_secteur();

alter table public.exercices_golf enable row level security;

create or replace function public.exercices_recherche(
  p_embedding  vector,
  p_branche    v7_branch_code default null,
  p_secteur    text default null,
  p_type       text default null,
  p_nb         integer default 3
)
returns table (
  exercice_id uuid, branch_code text, secteur text, type_exercice text,
  situation text, cle_fr text, consigne_pratique text, niveau text, similarite double precision
)
language sql stable
set search_path to 'public', 'pg_temp'
as $$
  select e.exercice_id, e.branch_code::text, e.secteur, e.type_exercice,
         e.situation, e.cle_fr, e.consigne_pratique, e.niveau,
         1 - (e.embedding <=> p_embedding) as similarite
  from public.exercices_golf e
  where e.servable
    and not e.needs_review
    and (p_branche is null or e.branch_code = p_branche)
    and (p_secteur is null or e.secteur = p_secteur)
    and (p_type    is null or e.type_exercice = p_type)
  order by e.embedding <=> p_embedding
  limit greatest(1, least(p_nb, 10));
$$;

comment on function public.exercices_recherche is 'Banque d exercices golf : renvoie les cles servables les plus proches (jamais le verbatim). Une cle a la fois cote compagnon.';
