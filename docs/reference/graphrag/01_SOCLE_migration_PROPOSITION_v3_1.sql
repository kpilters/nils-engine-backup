-- ============================================================
-- NILS — Graphe de connaissance — Socle v3.1 (remplace la v3)
-- PROPOSITION : NE PAS APPLIQUER SANS VALIDATION DE KRIS
-- Cible : base EOS ([REF-EOS-MASQUEE])
-- Purement additif : aucune table existante n'est modifiée,
-- hormis 5 colonnes nullables ajoutées à nils_orch_etat
-- et une ligne dans nils_reglages.
--
-- v2 = v1 + six garde-fous pour la pertinence dans le temps :
--   G1 ontologie fermée et versionnée
--   G2 anti-doublon à la proposition
--   G3 plafonds de structure
--   G4 traçabilité et historique
--   G5 l'usage règle les poids, jamais la structure
--   G6 bilan de santé (vue lue par Maât)
-- v3 = v2 + relecture du 16/11 :
--   quatre signaux séparés (offert, accepté, réalisé, résultat) ; suivi des essais du joueur (kg_essai) ;
--   maîtrise par levier (kg_maitrise) ; classement déterministe des exercices (kg_classer_exercices) ;
--   apprentissage des poids COUPÉ par défaut, poids versionnés, seuil et bornes ; causes hors secteur.
-- v3.1 = consolidation (2e relecture du 16/11) :
--   historique RÉCENT dans le classement ; matériel en liste fermée et filtré ; niveau calculé depuis des
--   observations datées, difficulté de l'exercice séparée ; poids fondés sur le GAIN ; activation par fonction
--   réservée, une seule version active ; kg_consulter() : le graphe obéit à l'intention de la conversation.
-- ============================================================

begin;

-- ------------------------------------------------------------
-- G1. Ontologie fermée et versionnée
-- Les types d'entités et de liens sont figés par des CHECK.
-- Toute évolution passe par une nouvelle ligne ici, décidée par Kris,
-- puis une migration qui élargit les CHECK.
-- ------------------------------------------------------------
create table if not exists public.kg_ontologie (
  version      int primary key,
  types_noeud  text[] not null,
  types_lien   text[] not null,
  plafonds     jsonb  not null,
  note         text,
  decide_par   text not null,
  decide_le    timestamptz not null default now()
);

insert into public.kg_ontologie (version, types_noeud, types_lien, plafonds, note, decide_par) values
 (1,
  array['symptome','cause','question','levier','famille','exercice'],
  array['revele','departage','se_corrige_par','appartient_a','s_entraine_par','appuye_sur','exprime_par','voir_aussi'],
  '{"revele":5,"se_corrige_par":2,"appartient_a":2,"departage_reponses":4}'::jsonb,
  'Ontologie initiale du graphe NILS (secteur pilote : putting)',
  'kris (à valider)')
on conflict do nothing;

-- ------------------------------------------------------------
-- Secteurs : correspondance avec les branches vidéo
-- ------------------------------------------------------------
create table if not exists public.kg_secteur_branche (
  secteur     text not null references public.conseil_secteurs(secteur),
  branch_code text not null,
  principal   boolean not null default true,
  primary key (secteur, branch_code)
);

insert into public.kg_secteur_branche (secteur, branch_code, principal) values
  ('depart','driving',true), ('depart','bois_hybrides',false),
  ('fers','jeu_de_fers',true), ('fers','bois_hybrides',true),
  ('petit_jeu','chipping',true), ('petit_jeu','pitching',true),
  ('petit_jeu','bunker_de_green',true), ('petit_jeu','bunker_de_fairway',true),
  ('putting','putting',true),
  ('strategie','strategie_mental',true), ('mental','strategie_mental',true),
  ('conditions','strategie_mental',false), ('conditions','jeu_de_fers',false),
  ('materiel_physique','physique_echauffement',true)
on conflict do nothing;

-- ------------------------------------------------------------
-- Nœuds
-- ------------------------------------------------------------
create table if not exists public.kg_noeud (
  id            text primary key,              -- ex. PUT-01, C-PUT-FACE, Q-PUT-DEPART, LV_PUT_LIGNE, L06, EX-PUT-01
  type          text not null check (type in ('symptome','cause','question','levier','famille','exercice')),  -- G1
  secteur       text references public.conseil_secteurs(secteur),  -- null = transversal
  libelle       text not null,
  description   text,
  attributs     jsonb not null default '{}'::jsonb,
  statut        text not null default 'propose' check (statut in ('propose','valide','retire')),
  version       int  not null default 1,
  ontologie_version int not null default 1 references public.kg_ontologie(version),
  propose_par   text not null,                 -- claude | maat | kris | nils (exercice généré en conversation)
  origine       jsonb,                         -- G4 : d'où vient la proposition (tour, passage, document)
  valide_par    text,
  valide_le     timestamptz,
  doublon_de    text references public.kg_noeud(id),   -- G2 : rempli automatiquement
  similarite_doublon numeric,
  embedding     vector(1536),                  -- même modèle que referentiel_nils_fiches
  cree_le       timestamptz not null default now(),
  maj_le        timestamptz not null default now(),
  check (statut <> 'valide' or valide_par is not null)
);
create index if not exists kg_noeud_type_secteur on public.kg_noeud(type, secteur) where statut = 'valide';

-- ------------------------------------------------------------
-- Liens
-- ------------------------------------------------------------
create table if not exists public.kg_lien (
  id           bigserial primary key,
  source       text not null references public.kg_noeud(id),
  type         text not null check (type in ('revele','departage','se_corrige_par','appartient_a',
                                             's_entraine_par','appuye_sur','exprime_par','voir_aussi')),  -- G1
  cible        text references public.kg_noeud(id),
  cible_type   text check (cible_type in ('video_chunk','referentiel','claim','livre_golf','livre_psy','lexique','secteur')),
  cible_ref    text,
  poids        numeric not null default 1.0,   -- poids posé par l'humain (structure)
  condition    jsonb,                          -- ex. {"reponse":"part à droite dès le départ"}
  statut       text not null default 'propose' check (statut in ('propose','valide','retire')),
  propose_par  text not null,
  origine      jsonb,                          -- G4
  valide_par   text,
  valide_le    timestamptz,
  cree_le      timestamptz not null default now(),
  check ((cible is not null) <> (cible_ref is not null)),
  check ((cible_ref is null) = (cible_type is null)),
  check (statut <> 'valide' or valide_par is not null)
);
create index if not exists kg_lien_source on public.kg_lien(source, type) where statut = 'valide';
create index if not exists kg_lien_cible  on public.kg_lien(cible, type)  where statut = 'valide';
create unique index if not exists kg_lien_unique
  on public.kg_lien(source, type, coalesce(cible, cible_type||':'||cible_ref), coalesce(condition->>'reponse',''));

-- ------------------------------------------------------------
-- Fiche typée d'un exercice (avec variantes)
-- ------------------------------------------------------------
create table if not exists public.kg_exercice (
  noeud_id           text primary key references public.kg_noeud(id),
  consigne           text not null,
  dispositif         text,
  materiel           text[] not null default '{}',   -- matériel REQUIS en plus du putter et d'une balle (liste fermée)
  materiel_texte     text,                           -- libellé affiché (« tees ou deux pièces »)
  difficulte         smallint not null default 1 check (difficulte between 1 and 3),  -- propre à l'exercice, distincte du niveau du joueur
  lieu               text[] not null default '{}',
  niveau             text[] not null default '{}',
  duree_min          int,
  critere_reussite   text,
  variante_facile    text,
  variante_difficile text,
  check (lieu   <@ array['green','practice','maison','parcours']),
  check (materiel <@ array['tees','club','miroir','metronome','plusieurs_balles']),
  check (niveau <@ array['debutant','intermediaire','confirme']),
  check (array_length(regexp_split_to_array(trim(consigne), '\s+'), 1) <= 60)
);

-- ------------------------------------------------------------
-- G2. Anti-doublon : à l'insertion d'un nœud proposé avec embedding,
-- on cherche le nœud valide le plus proche du même type et du même secteur.
-- On ne bloque pas : on marque, et la validation montre le doublon probable.
-- ------------------------------------------------------------
create or replace function public.kg_marquer_doublon() returns trigger
language plpgsql as $$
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
end $$;

drop trigger if exists kg_noeud_doublon on public.kg_noeud;
create trigger kg_noeud_doublon before insert or update of embedding on public.kg_noeud
  for each row execute function public.kg_marquer_doublon();

-- ------------------------------------------------------------
-- G3. Plafonds de structure : refus de VALIDER un lien qui dépasse le plafond.
-- (Proposer reste possible : le dépassement remonte à Kris comme signal de mauvais découpage.)
-- ------------------------------------------------------------
create or replace function public.kg_controle_plafond() returns trigger
language plpgsql as $$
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
end $$;

drop trigger if exists kg_lien_plafond on public.kg_lien;
create trigger kg_lien_plafond before insert or update of statut on public.kg_lien
  for each row execute function public.kg_controle_plafond();

-- ------------------------------------------------------------
-- G4. Historique : toute modification d'un nœud, d'un lien ou d'un exercice est journalisée.
-- ------------------------------------------------------------
create table if not exists public.kg_historique (
  id        bigserial primary key,
  table_nom text not null,
  cle       text not null,
  operation text not null,
  avant     jsonb,
  apres     jsonb,
  par       text,
  le        timestamptz not null default now()
);

create or replace function public.kg_journaliser() returns trigger
language plpgsql as $$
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
end $$;

drop trigger if exists kg_noeud_hist on public.kg_noeud;
create trigger kg_noeud_hist after insert or update or delete on public.kg_noeud
  for each row execute function public.kg_journaliser();
drop trigger if exists kg_lien_hist on public.kg_lien;
create trigger kg_lien_hist after insert or update or delete on public.kg_lien
  for each row execute function public.kg_journaliser();
drop trigger if exists kg_exercice_hist on public.kg_exercice;
create trigger kg_exercice_hist after insert or update or delete on public.kg_exercice
  for each row execute function public.kg_journaliser();

-- ------------------------------------------------------------
-- G5 (v3.1). Signaux séparés, suivi des essais, maîtrise par observations,
-- poids fondés sur le GAIN du joueur, activation réservée, classement déterministe,
-- et point d'entrée unique kg_consulter() piloté par l'intention de la conversation.
-- ------------------------------------------------------------
create table if not exists public.kg_usage (
  id         bigserial primary key,
  session_id text not null,
  membre_id  text,
  tour_id    bigint,
  noeud_id   text references public.kg_noeud(id),
  lien_id    bigint references public.kg_lien(id),
  evenement  text not null check (evenement in (
      'aucun_noeud','noeud_atteint','graphe_silencieux','question_posee','cause_confirmee','cause_ecartee','renvoi_secteur',
      'exercice_offert','exercice_accepte','exercice_refuse',
      'exercice_realise','exercice_resultat','exercice_ressenti',
      'idee_conversation')),
  detail     jsonb,
  test       boolean not null default false,
  cree_le    timestamptz not null default now()
);
create index if not exists kg_usage_noeud on public.kg_usage(noeud_id, evenement, cree_le);

-- Suivi des essais d'exercice d'un joueur
create table if not exists public.kg_essai (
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
create index if not exists kg_essai_membre on public.kg_essai(membre_id, exercice_id, offert_le desc);

-- Ce que le joueur DIT de son niveau sur un levier (historique daté, jamais écrasé)
create table if not exists public.kg_declaration (
  id         bigserial primary key,
  membre_id  text not null,
  levier_id  text not null references public.kg_noeud(id),
  niveau     text not null check (niveau in ('debutant','intermediaire','confirme')),
  dit        text,                         -- les mots du joueur
  declare_le timestamptz not null default now(),
  test       boolean not null default false
);
create index if not exists kg_declaration_membre on public.kg_declaration(membre_id, levier_id, declare_le desc);

-- Niveau du joueur sur un levier, calculé à la demande (rien n'est stocké, donc rien ne dérive) :
--   base      = dernière déclaration du joueur, sinon l'index (simple point de départ) ;
--   résultats = critère atteint sur 2 jours différents (120 derniers jours) à une difficulté D
--               (difficulté de l'exercice, +1 en variante difficile, -1 en variante facile)
--               → niveau adapté = D + 1 (plafonné) ;
--   niveau    = le plus haut des deux. Les échecs ne font jamais descendre :
--               seuls une nouvelle déclaration du joueur ou l'ancienneté des résultats le font.
create or replace function public.kg_niveau(p_membre text, p_levier text, p_index numeric default null)
returns table(niveau text, source text, jours_probants int)
language sql stable as $$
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
$$;

-- Apprentissage des poids : COUPÉ par défaut
insert into public.nils_reglages (cle, valeur, note, maj_le)
select 'graphe_apprentissage',
       '{"actif": false, "seuil_joueurs": 10, "borne_min": 0.5, "borne_max": 1.5}'::jsonb,
       'Apprentissage des poids des exercices : coupé tant que Kris ne l''active pas ; seuil = joueurs ayant au moins 2 résultats sur 2 jours pour un exercice ; bornes', now()
where not exists (select 1 from public.nils_reglages where cle = 'graphe_apprentissage');

create table if not exists public.kg_poids_version (
  version      int primary key,
  methode      text not null default 'gain_moyen',
  calcule_le   timestamptz not null default now(),
  active       boolean not null default false,
  active_par   text,
  active_le    timestamptz,
  desactive_le timestamptz,
  check (not active or active_par is not null)
);
-- une seule version active à la fois, garantie par la base
create unique index if not exists kg_poids_une_seule_active on public.kg_poids_version ((true)) where active;

create table if not exists public.kg_poids (
  version    int not null references public.kg_poids_version(version),
  lien_id    bigint not null references public.kg_lien(id),
  poids      numeric not null,
  n_joueurs  int not null,
  gain_moyen numeric not null,
  primary key (version, lien_id)
);

-- Intérêt, réalisation, résultat : côte à côte, jamais confondus
create or replace view public.kg_v_efficacite with (security_invoker = true) as
with e as (select * from public.kg_essai where not test)
select n.id as exercice_id, n.libelle,
  count(e.*)                                               as offerts,
  count(e.*) filter (where e.accepte)                      as acceptes,
  count(e.*) filter (where e.realise_le is not null)       as realises,
  count(e.*) filter (where e.critere_atteint is not null)  as resultats,
  round(avg(case when e.critere_atteint then 1.0 when e.critere_atteint is not null then 0.0 end), 3) as taux_critere,
  count(e.*) filter (where e.utile)                        as juges_utiles
from public.kg_noeud n left join e on e.exercice_id = n.id
where n.type = 'exercice'
group by n.id, n.libelle;

-- GAIN : progression du même joueur, sur le même exercice et la même variante,
-- entre son premier et son dernier résultat (au moins 2 jours différents).
create or replace view public.kg_v_gain_joueur with (security_invoker = true) as
select membre_id, exercice_id, variante,
  (array_agg(reussites::numeric / essais order by realise_le))[1]      as premier,
  (array_agg(reussites::numeric / essais order by realise_le desc))[1] as dernier,
  count(*) as n_resultats, count(distinct realise_le::date) as jours
from public.kg_essai
where not test and realise_le is not null and essais is not null and reussites is not null
group by membre_id, exercice_id, variante
having count(distinct realise_le::date) >= 2;

create or replace view public.kg_v_gain with (security_invoker = true) as
select exercice_id, count(distinct membre_id)::int as n_joueurs,
       round(avg(premier), 3) as depart_moyen, round(avg(dernier), 3) as arrivee_moyenne,
       round(avg(dernier - premier), 3) as gain_moyen
from public.kg_v_gain_joueur group by exercice_id;

-- Calcule une nouvelle version de poids (n'active RIEN) :
-- poids = poids de structure × (1 + gain moyen), borné ; seulement au-delà du seuil de joueurs.
create or replace function public.kg_calculer_poids() returns int
language plpgsql security definer set search_path = public as $$
declare v_reg jsonb; v_version int;
begin
  select valeur into v_reg from public.nils_reglages where cle = 'graphe_apprentissage';
  select coalesce(max(version),0) + 1 into v_version from public.kg_poids_version;
  insert into public.kg_poids_version(version) values (v_version);
  insert into public.kg_poids(version, lien_id, poids, n_joueurs, gain_moyen)
  select v_version, l.id,
         least((v_reg->>'borne_max')::numeric, greatest((v_reg->>'borne_min')::numeric,
               round(l.poids * (1 + g.gain_moyen), 3))),
         g.n_joueurs, g.gain_moyen
  from public.kg_lien l join public.kg_v_gain g on g.exercice_id = l.cible
  where l.type = 's_entraine_par' and l.statut = 'valide'
    and g.n_joueurs >= (v_reg->>'seuil_joueurs')::int;
  return v_version;
end $$;

-- Activation : fonction réservée (voir les droits en fin de script). Désactive la version précédente.
create or replace function public.kg_activer_poids(p_version int, p_par text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(trim(p_par),'') = '' then raise exception 'Activation refusée : nom du valideur obligatoire'; end if;
  if not exists (select 1 from public.kg_poids_version where version = p_version) then
    raise exception 'Version % inconnue', p_version; end if;
  update public.kg_poids_version set active = false, desactive_le = now() where active;
  update public.kg_poids_version set active = true, active_par = p_par, active_le = now(), desactive_le = null
   where version = p_version;
  insert into public.kg_historique(table_nom, cle, operation, apres, par)
  values ('kg_poids_version', p_version::text, 'ACTIVATION', jsonb_build_object('version', p_version), p_par);
end $$;

-- Retour arrière : plus aucune version active, le classement revient aux poids de structure.
create or replace function public.kg_desactiver_poids(p_par text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(trim(p_par),'') = '' then raise exception 'Désactivation refusée : nom obligatoire'; end if;
  insert into public.kg_historique(table_nom, cle, operation, avant, par)
  select 'kg_poids_version', version::text, 'DESACTIVATION', jsonb_build_object('version', version), p_par
  from public.kg_poids_version where active;
  update public.kg_poids_version set active = false, desactive_le = now() where active;
end $$;

-- Classement DÉTERMINISTE des exercices pour une cause et un joueur
create or replace function public.kg_classer_exercices(
  p_cause text, p_membre text default null, p_lieu text default null,
  p_index numeric default null, p_materiel text[] default null)
returns table(exercice_id text, libelle text, rang int, adequation numeric, niveau_joueur text, niveau_ok boolean,
              historique text, variante text, dernier_offert timestamptz)
language sql stable as $$
  with reg as (
    select coalesce((valeur->>'actif')::boolean, false) as appr
    from public.nils_reglages where cle = 'graphe_apprentissage'),
  cause as (select id from public.kg_noeud where id = p_cause and statut = 'valide'
            and coalesce((attributs->>'hors_secteur')::boolean, false) = false),
  lv as (
    select l.cible as levier, l.poids as p1 from public.kg_lien l join cause c on c.id = l.source
    where l.type = 'se_corrige_par' and l.statut = 'valide'),
  cand as (
    select l.cible as ex, lv.levier,
           lv.p1 * coalesce(case when (select appr from reg) then
                      (select p.poids from public.kg_poids p join public.kg_poids_version v on v.version = p.version
                        where v.active and p.lien_id = l.id) end, l.poids) as adeq
    from lv join public.kg_lien l on l.source = lv.levier and l.type = 's_entraine_par' and l.statut = 'valide'),
  best as (select ex, max(adeq) as adeq, (array_agg(levier order by adeq desc, levier))[1] as levier from cand group by ex),
  niv as (
    select b.ex, (select k.niveau from public.kg_niveau(p_membre, b.levier, p_index) k) as niveau from best b),
  res as (  -- résultats RÉCENTS (90 jours) du joueur, du plus récent au plus ancien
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
      case when h.d1 and h.d2 and h.v1 <> 'facile' and h.v2 <> 'facile' then 'acquis'   -- deux derniers résultats réussis, hors variante facile
           when h.d1 = false then 'en_cours'                                           -- dernier résultat sous le critère
           when h.d1 then 'en_cours'                                                   -- réussi une fois : à confirmer
           else 'neutre' end as etat
    from hist h)
  select b.ex, n.libelle,
         (row_number() over (order by
             b.adeq desc,                                                        -- 1. le diagnostic
             (nv.niveau is null or nv.niveau = any(x.niveau)) desc,              -- 2. le niveau sur ce levier
             (case e.etat when 'en_cours' then 0 when 'neutre' then 1 else 2 end) asc,  -- 3. en cours, puis nouveau, puis acquis
             e.dernier asc nulls first,                                          -- 4. départage : le moins récemment offert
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
    and (p_materiel is null or x.materiel <@ p_materiel)        -- filtre strict quand le joueur a dit ce qu'il a
    and not e.refuse_recent
$$;

-- ------------------------------------------------------------
-- CONTRAT ENTRE LES DEUX MOTEURS
-- Le moteur conversationnel décide de ce dont le joueur a besoin MAINTENANT (p_intention).
-- Le graphe ne répond que si on l'interroge, et il sait répondre « silence ».
--   raconter / chiffres / autre → silence (le graphe n'intervient pas)
--   comprendre                  → une question au plus, puis une explication ; jamais d'exercice poussé
--   sentrainer                  → une question au plus, puis un exercice, ou « rien à proposer »
-- ------------------------------------------------------------
create or replace function public.kg_consulter(
  p_intention text, p_symptome text, p_causes text[] default null, p_question_posee boolean default false,
  p_membre text default null, p_lieu text default null, p_index numeric default null, p_materiel text[] default null)
returns jsonb
language plpgsql stable as $$
declare v_causes text[]; v_cause text; v_n record; v_q text; v_nb int; v_ex record;
begin
  if p_intention not in ('raconter','comprendre','sentrainer','chiffres','autre') then
    raise exception 'Intention inconnue : %', p_intention; end if;
  if p_intention not in ('comprendre','sentrainer') then
    return jsonb_build_object('action','silence','motif','intention : '||p_intention);
  end if;

  v_causes := p_causes;
  if v_causes is null then
    select array_agg(l.cible order by l.poids desc, l.cible) into v_causes
    from public.kg_lien l join public.kg_noeud s on s.id = l.source and s.statut = 'valide'
    where l.source = p_symptome and l.type = 'revele' and l.statut = 'valide' and l.poids >= 1;
  end if;
  if v_causes is null or cardinality(v_causes) = 0 then
    return jsonb_build_object('action','silence','motif','aucun nœud');
  end if;

  if cardinality(v_causes) > 1 and not p_question_posee then
    select attributs->>'question_entree' into v_q from public.kg_noeud where id = p_symptome and statut = 'valide';
    if v_q is not null and exists (select 1 from public.kg_noeud where id = v_q and statut = 'valide') then
      return jsonb_build_object('action','question','question_id', v_q,
        'libelle', (select libelle from public.kg_noeud where id = v_q),
        'reponses', (select jsonb_agg(jsonb_build_object('reponse', rep, 'causes', causes) order by rep)
                     from (select l.condition->>'reponse' as rep, jsonb_agg(l.cible order by l.cible) as causes
                           from public.kg_lien l where l.source = v_q and l.type = 'departage' and l.statut = 'valide'
                           group by 1) z));
    end if;
  end if;

  -- une seule question au plus : s'il reste plusieurs causes, on prend la plus probable pour ce symptôme
  select c into v_cause from unnest(v_causes) c
  left join public.kg_lien l on l.source = p_symptome and l.cible = c and l.type = 'revele' and l.statut = 'valide'
  order by coalesce(l.poids, 0) desc, c limit 1;

  select id, libelle, attributs into v_n from public.kg_noeud where id = v_cause and statut = 'valide';
  if v_n.id is null then return jsonb_build_object('action','silence','motif','cause non validée'); end if;

  if coalesce((v_n.attributs->>'hors_secteur')::boolean, false) then
    return jsonb_build_object('action','renvoi_secteur','cause', v_n.id, 'libelle', v_n.libelle,
                              'secteurs', coalesce(v_n.attributs->'renvoi', '[]'::jsonb));
  end if;

  select count(*) into v_nb from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel);

  if p_intention = 'comprendre' then
    return jsonb_build_object('action','explication','cause', v_n.id, 'libelle', v_n.libelle,
      'leviers', (select jsonb_agg(l.cible order by l.poids desc, l.cible) from public.kg_lien l
                  where l.source = v_cause and l.type = 'se_corrige_par' and l.statut = 'valide'),
      'exercice_disponible', v_nb > 0);
  end if;

  if v_nb = 0 then
    return jsonb_build_object('action','rien_a_proposer','cause', v_n.id, 'libelle', v_n.libelle);
  end if;
  select * into v_ex from public.kg_classer_exercices(v_cause, p_membre, p_lieu, p_index, p_materiel) order by rang limit 1;
  return jsonb_build_object('action','exercice','cause', v_n.id, 'libelle', v_n.libelle,
    'exercice', jsonb_build_object('id', v_ex.exercice_id, 'nom', v_ex.libelle, 'variante', v_ex.variante,
                                   'historique', v_ex.historique, 'niveau_joueur', v_ex.niveau_joueur),
    'autres_candidats', v_nb - 1);
end $$;

-- ------------------------------------------------------------
-- G6. Bilan de santé (lu chaque semaine par Maât)
-- ------------------------------------------------------------
create or replace view public.kg_v_sante with (security_invoker = true) as
-- symptômes sans cause, causes sans levier, leviers sans exercice, exercices sans passage
select 'trou' as probleme, n.secteur, n.type, n.id, n.libelle, null::text as detail
from public.kg_noeud n
where n.statut = 'valide' and (
     (n.type='symptome' and not exists (select 1 from public.kg_lien l where l.source=n.id and l.type='revele' and l.statut='valide'))
  or (n.type='cause'    and not coalesce((n.attributs->>'hors_secteur')::boolean,false)
                        and not exists (select 1 from public.kg_lien l where l.source=n.id and l.type='se_corrige_par' and l.statut='valide'))
  or (n.type='levier'   and not exists (select 1 from public.kg_lien l where l.source=n.id and l.type='s_entraine_par' and l.statut='valide'))
  or (n.type='exercice' and not exists (select 1 from public.kg_lien l where l.source=n.id and l.type='appuye_sur' and l.statut='valide')))
union all
-- orphelins : nœud valide que rien n'atteint (hors symptômes et familles, qui sont des entrées)
select 'orphelin', n.secteur, n.type, n.id, n.libelle, null
from public.kg_noeud n
where n.statut='valide' and n.type not in ('symptome','famille','question')
  and not exists (select 1 from public.kg_lien l where l.cible=n.id and l.statut='valide')
union all
-- liens valides jamais traversés depuis 90 jours (et validés depuis plus de 90 jours)
select 'inutilise_90j', s.secteur, l.type, l.source||' → '||coalesce(l.cible, l.cible_ref), s.libelle, null
from public.kg_lien l join public.kg_noeud s on s.id = l.source
where l.statut='valide' and l.valide_le < now() - interval '90 days'
  and l.type in ('revele','se_corrige_par','s_entraine_par')
  and not exists (select 1 from public.kg_usage u where (u.lien_id=l.id or u.noeud_id=l.cible)
                    and not u.test and u.cree_le > now() - interval '90 days')
union all
-- contradictions : deux réponses d'une même question qui gardent exactement les mêmes causes
select 'contradiction', q.secteur, 'question', q.id, q.libelle, a.rep||' = '||b.rep
from public.kg_noeud q
join (select source, condition->>'reponse' rep, array_agg(cible order by cible) causes
        from public.kg_lien where type='departage' and statut='valide' group by 1,2) a on a.source=q.id
join (select source, condition->>'reponse' rep, array_agg(cible order by cible) causes
        from public.kg_lien where type='departage' and statut='valide' group by 1,2) b
  on b.source=q.id and a.rep < b.rep and a.causes = b.causes
union all
-- doublons probables en attente
select 'doublon_probable', n.secteur, n.type, n.id, n.libelle, 'proche de '||n.doublon_de||' ('||n.similarite_doublon||')'
from public.kg_noeud n where n.statut='propose' and n.doublon_de is not null
union all
-- propositions en attente depuis plus de 14 jours
select 'proposition_ancienne', n.secteur, n.type, n.id, n.libelle, 'proposé le '||to_char(n.cree_le,'DD/MM')
from public.kg_noeud n where n.statut='propose' and n.cree_le < now() - interval '14 days';

-- Chiffre de santé : part des messages de conseil arrivés sur un nœud (7 jours)
create or replace view public.kg_v_couverture_messages with (security_invoker = true) as
select date_trunc('day', cree_le) jour,
  count(*) filter (where evenement='noeud_atteint') atteints,
  count(*) filter (where evenement='aucun_noeud')   manques,
  round(100.0 * count(*) filter (where evenement='noeud_atteint')
        / nullif(count(*) filter (where evenement in ('noeud_atteint','aucun_noeud')),0), 1) pct_atteints
from public.kg_usage where not test and cree_le > now() - interval '7 days'
group by 1 order by 1;

-- ------------------------------------------------------------
-- État de conversation (colonnes nullables, sans effet tant que le graphe n'est pas branché)
-- ------------------------------------------------------------
alter table public.nils_orch_etat
  add column if not exists noeud_courant    text,
  add column if not exists causes_restantes text[],
  add column if not exists question_posee   text,
  add column if not exists exercice_offert  text[],
  add column if not exists graphe_maj_le    timestamptz;

-- Interrupteur par secteur (désactivé)
insert into public.nils_reglages (cle, valeur, note, maj_le)
select 'graphe_secteurs_actifs', '[]'::jsonb, 'Secteurs servis par le graphe de connaissance (vide = aucun)', now()
where not exists (select 1 from public.nils_reglages where cle = 'graphe_secteurs_actifs');

-- RLS : lecture et écriture par le rôle de service uniquement (comme les autres tables de contenu d'EOS)
alter table public.kg_ontologie       enable row level security;
alter table public.kg_secteur_branche enable row level security;
alter table public.kg_noeud           enable row level security;
alter table public.kg_lien            enable row level security;
alter table public.kg_exercice        enable row level security;
alter table public.kg_historique      enable row level security;
alter table public.kg_usage           enable row level security;
alter table public.kg_essai           enable row level security;
alter table public.kg_declaration     enable row level security;
alter table public.kg_poids_version   enable row level security;
alter table public.kg_poids           enable row level security;

-- Supabase donne par défaut tous les droits sur les nouveaux objets de public aux rôles anon et authenticated :
-- les vues sont donc en security_invoker (les règles RLS des tables s'appliquent), et les fonctions sensibles sont retirées une à une.
-- Droits : l'activation des poids n'est possible que par le propriétaire de la base (Kris, via l'éditeur SQL).
-- Ni le chat, ni n8n, ni un agent (rôle de service) ne peuvent activer une version ni écrire les poids directement.
revoke all on function public.kg_activer_poids(int, text)  from public;
revoke all on function public.kg_desactiver_poids(text)    from public;
revoke all on function public.kg_calculer_poids()          from public;
do $$
declare r text;
begin
  foreach r in array array['anon','authenticated','service_role'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on function public.kg_activer_poids(int, text) from %I', r);
      execute format('revoke all on function public.kg_desactiver_poids(text) from %I', r);
      if r <> 'service_role' then execute format('revoke all on function public.kg_calculer_poids() from %I', r); end if;
      execute format('revoke insert, update, delete, truncate on public.kg_poids_version, public.kg_poids, public.kg_ontologie from %I', r);
    end if;
  end loop;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.kg_calculer_poids() to service_role;   -- calculer est sans effet tant que rien n'est activé
  end if;
end $$;

commit;
