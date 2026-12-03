-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119072106 · nom eos_banque_exercices_golf_v1_1_format_graphe
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

alter table public.exercices_golf
  add column libelle            text,
  add column symptome_joueur    text,
  add column cause              text,
  add column levier             text,
  add column consigne_tu        text,
  add column critere_reussite   text,
  add column critere_source     text check (critere_source in ('texte','proposition')),
  add column variante_facile    text,
  add column variante_difficile text,
  add column variantes_source   text check (variantes_source in ('texte','proposition')),
  add column materiel           text[] not null default '{}',
  add column materiel_texte     text,
  add column lieu               text[] not null default '{}',
  add column niveaux            text[] not null default '{}',
  add column duree_min          integer check (duree_min is null or duree_min between 1 and 60),
  add column difficulte         smallint check (difficulte is null or difficulte between 1 and 3);

alter table public.exercices_golf
  add constraint exg_exercice_complet check (
    type_exercice not in ('exercice','routine')
    or (consigne_tu is not null and critere_reussite is not null and cardinality(lieu) >= 1)
  );

create index idx_exg_levier on public.exercices_golf (levier);
create index idx_exg_symptome on public.exercices_golf (symptome_joueur) where symptome_joueur is not null;

comment on column public.exercices_golf.consigne_tu is 'Consigne d exercice au format graphe kg_exercice : tutoiement NILS, 60 mots max, unites metriques.';
comment on column public.exercices_golf.critere_source is 'texte = present dans le passage source ; proposition = propose par NILS (creation assumee, a relire).';
comment on column public.exercices_golf.symptome_joueur is 'Formulation joueur (Je ...) du defaut que l element aide a corriger, si le passage le decrit. Matiere du squelette du graphe.';
