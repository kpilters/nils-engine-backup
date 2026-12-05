-- ACC-FACTORY : creation du role de lecture nils_lecture et des vues. NON EXECUTE, NON EPROUVE.
-- Reference : preparation\SOURCES\ACC-FACTORY_proposition.md §2, §3. Mission ACC-PREP (D-486).
-- Le MEME fichier sert aux deux bases : la base (FanZone ou EOS) est reconnue a ses tables.
-- A executer par Kris seulement, apres avis SECURITY, epreuve locale, prealables du §6 et P0 (01_P0.sql) a 0.
-- Mineurs : resultats individuels identifies comme "jeunes" EXCLUS par defaut (voir 05_mineurs.sql). Filtre sur libelles, pas sur l'age.
-- Essai a blanc : remplacer le dernier "commit;" par "rollback;".

begin;

do $g$
begin
 if to_regclass('public.nils_environnement_recette') is not null then
  raise exception 'ACC-FACTORY : base de recette reconnue, ce fichier vise la production';
 end if;
 if (to_regclass('resultats.joueurs') is null) = (to_regclass('public.conseil_fiches') is null) then
  raise exception 'ACC-FACTORY : base non reconnue (ni FanZone ni EOS, ou les deux)';
 end if;
end $g$;

create role nils_lecture login noinherit connection limit 3;          -- echoue s'il existe
alter role nils_lecture set default_transaction_read_only = on;       -- confort, pas une barriere
alter role nils_lecture set statement_timeout = '15s';                -- idem
alter role nils_lecture set lock_timeout = '1s';
alter role nils_lecture set idle_in_transaction_session_timeout = '30s';
alter role nils_lecture set search_path = nils_lecture, pg_catalog;
create schema nils_lecture;                                           -- echouent s'ils existent
create schema nils_lecture_prive;
revoke all on schema nils_lecture, nils_lecture_prive from public, anon, authenticated, service_role;
grant usage on schema nils_lecture to nils_lecture;

-- Sel des pseudonymes : tire UNE FOIS ici, jamais recree par regenerer(). Il est perdu par 90_retour.sql.
create table nils_lecture_prive.sel as select gen_random_uuid()::text || gen_random_uuid()::text as v;
create table nils_lecture_prive.identite_ouverte (joueur_id uuid primary key, motif text not null);
create table nils_lecture_prive.reglage (
 unique_ligne boolean primary key default true check (unique_ligne),
 mineurs_ouverts boolean not null default false,
 motif text,
 modifie_le timestamptz not null default now(),
 check (not mineurs_ouverts or length(btrim(coalesce(motif,''))) >= 10));
insert into nils_lecture_prive.reglage default values;
create table nils_lecture_prive.perimetre (
 objet text primary key,
 garder text[] not null default '{}',        -- noms qui ne designent pas une personne
 ecarter text[] not null default '{}',       -- colonnes ecartees en plus du filtre par nom
 individuel boolean not null default false,  -- lignes par joueur : filtre mineurs
 col_joueur text not null default 'joueur_id');

do $p$
begin
 if to_regclass('resultats.joueurs') is not null then
  -- PERIMETRE FANZONE (debut)
  insert into nils_lecture_prive.perimetre (objet, garder, ecarter, individuel, col_joueur) values
   ('analytics.cg_trou','{}','{}',true,'joueur_id'),
   ('analytics.cg_tour','{}','{}',true,'joueur_id'),
   ('analytics.niveau_joue_tour','{}','{}',true,'joueur_id'),
   ('analytics.perf_epreuve','{}','{}',true,'joueur_id'),
   ('analytics.tour_differentiel','{}','{motif_anomalie}',true,'joueur_id'),
   ('analytics.tours_valides','{}','{}',true,'joueur_id'),
   ('analytics.repere_carte_palier','{}','{}',false,'joueur_id'),
   ('analytics.parcours_analytics','{}','{}',false,'joueur_id'),
   ('club.analyse_tour','{}','{info_releves}',true,'joueur_id'),
   ('club.cartes','{}','{demande_id,numero_carte}',true,'joueur_id'),
   ('club.cartes_refusees','{}','{}',true,'joueur_id'),
   ('club.parcours','{}','{}',false,'joueur_id'),
   ('club.epreuves','{nom}','{}',false,'joueur_id'),
   ('club.calendrier','{nom}','{}',false,'joueur_id'),
   ('club.calendrier_lots','{}','{}',false,'joueur_id'),
   ('club.golfs','{}','{}',false,'joueur_id'),
   ('club.eclairages','{}','{}',false,'joueur_id'),
   ('club.repere_ffgolf','{}','{}',false,'joueur_id'),
   ('resultats.joueurs','{}','{}',true,'id'),
   ('resultats.resultats','{}','{statut_texte}',true,'joueur_id'),
   ('resultats.cartes','{}','{}',true,'joueur_id'),
   ('resultats.parcours','{}','{}',false,'joueur_id'),
   ('resultats.epreuves','{nom}','{}',false,'joueur_id'),
   ('resultats.epreuves_cal','{nom}','{}',false,'joueur_id'),
   ('resultats.epreuves_type_force','{}','{}',false,'joueur_id'),
   ('resultats.categories_calculees','{}','{}',false,'joueur_id'),
   ('resultats.interclubs_epreuves','{}','{}',false,'joueur_id'),
   ('resultats.clubs','{nom}','{}',false,'joueur_id'),
   ('resultats.clubs_alias','{}','{}',false,'joueur_id'),
   ('resultats.ligues','{nom}','{}',false,'joueur_id'),
   ('resultats.types_competition','{}','{}',false,'joueur_id'),
   ('resultats.statuts_carte','{}','{}',false,'joueur_id'),
   ('resultats.correspondance_serie','{}','{}',false,'joueur_id'),
   ('resultats.regle_repere','{}','{}',false,'joueur_id'),
   ('resultats.repere_exception','{}','{}',false,'joueur_id'),
   ('public.carte_saisie','{}','{}',true,'joueur_id'),
   ('public.carte_trou_cause','{}','{}',true,'joueur_id'),
   ('public.stat_declaree','{}','{}',true,'joueur_id'),
   ('public.nils_lecture_contexte','{}','{symptome}',true,'joueur_id'),
   ('public.fanzone_hole_stats','{}','{}',true,'joueur_id'),
   ('public.merit_players','{}','{}',true,'joueur_id'),
   ('public.clubs','{}','{}',false,'joueur_id'),
   ('public.golf_courses','{}','{acces_competitions}',false,'joueur_id'),
   ('public.ref_ordre_trous','{}','{}',false,'joueur_id'),
   ('public.ref_ordre_trous_club_manuel','{}','{}',false,'joueur_id'),
   ('public.ref_parcours_trous','{}','{}',false,'joueur_id'),
   ('public.ref_slope_ffgolf','{}','{}',false,'joueur_id'),
   ('eos.referentiel_carte_score','{}','{}',false,'joueur_id'),
   ('eos.referentiel_externe','{}','{}',false,'joueur_id'),
   ('eos.referentiel_index','{}','{}',false,'joueur_id'),
   ('eos.referentiel_score','{}','{}',false,'joueur_id'),
   ('eos.entonnoir_reperes','{}','{}',false,'joueur_id'),
   ('compagnon.ligues','{}','{}',false,'joueur_id'),
   ('compagnon.ligues_alias','{}','{}',false,'joueur_id'),
   ('compagnon.geo_alias','{}','{}',false,'joueur_id'),
   ('compagnon.geo_communes','{nom}','{}',false,'joueur_id'),
   ('compagnon.geo_departements','{nom}','{}',false,'joueur_id'),
   ('compagnon.golfs_geo_manuel','{}','{}',false,'joueur_id'),
   ('compagnon.mv_calendrier_federal','{nom}','{}',false,'joueur_id'),
   ('compagnon.mv_editions_federales','{}','{}',false,'joueur_id'),
   ('compagnon.mv_golfs_geo','{nom}','{}',false,'joueur_id');
  -- PERIMETRE FANZONE (fin)
 else
  -- PERIMETRE EOS (debut)
  insert into nils_lecture_prive.perimetre (objet, garder, ecarter, individuel, col_joueur) values
   ('public.conseil_fiches','{}','{}',false,'joueur_id'),
   ('public.conseil_secteurs','{}','{}',false,'joueur_id'),
   ('public.conseil_leviers','{nom}','{}',false,'joueur_id'),
   ('public.profils','{}','{}',false,'joueur_id'),
   ('public.referentiel_nils_fiches','{}','{}',false,'joueur_id'),
   ('public.videos_metadata','{}','{}',false,'joueur_id'),
   ('public.videos_chunks_coach','{}','{}',false,'joueur_id'),
   ('public.kg_noeud','{}','{}',false,'joueur_id'),
   ('public.kg_exercice','{}','{}',false,'joueur_id'),
   ('public.reperes_externes','{}','{}',false,'joueur_id');
  -- PERIMETRE EOS (fin)
 end if;
end $p$;

-- Mineurs. Il n'y a aucune date de naissance dans les definitions disponibles : le filtre repose sur des libelles.
create function nils_lecture_prive.motif_jeune() returns text language sql immutable as
$m$ select '(\mu ?(8|9|1[0-9]|2[01])( ?[gf])?\M|jeune|enfant|poussin|poucet|benj|minime|cadet|junior|cole de golf|\medg\M|\m(bg|bf|mg|mf|bnj)\M)'::text $m$;

-- Cree (une fois) puis rafraichit les listes. FanZone seulement ; sans effet ailleurs.
create function nils_lecture_prive.actualiser_mineurs() returns bigint language plpgsql as $f$
declare re text := nils_lecture_prive.motif_jeune(); n bigint;
begin
 if to_regclass('resultats.joueurs') is null then return 0; end if;
 -- epreuves jeunes : vue vivante (une nouvelle epreuve est filtree sans rafraichissement)
 execute format($q$create or replace view nils_lecture_prive.jeune_epreuve as
  select e.trn_id::text as trn_id from resultats.epreuves e
    left join resultats.epreuves_type_force t on t.trn_id = e.trn_id
    left join resultats.epreuves_cal c on c.id = e.calendrier_id
   where e.type_code = '03'
      or coalesce(t.type_gp_force, e.type_gp) in ('jeunes_bm','jeunes_bm_f','jeunes_u12','cf_jeunes','ligue_jeunes')
      or c.categorie_principale = 'jeunes'
      or coalesce(e.ef_tranche_age,'') ~* %1$L
      or e.nom ~* %1$L
  union
  select k.trn_id::text from club.epreuves k where k.nom ~* %1$L$q$, re);
 -- participants passes a une epreuve ou une serie jeunes : table, a rafraichir (grosses tables)
 create table if not exists nils_lecture_prive.jeune_participant (joueur_id uuid, licence text);
 revoke all on nils_lecture_prive.jeune_participant from public, anon, authenticated, service_role;
 delete from nils_lecture_prive.jeune_participant;
 execute format($q$insert into nils_lecture_prive.jeune_participant (joueur_id, licence)
  select r.joueur_id, upper(btrim(r.licence)) from resultats.resultats r
   where r.trn_id::text in (select trn_id from nils_lecture_prive.jeune_epreuve)
      or coalesce(r.serie,'') ~* %1$L or coalesce(r.serie_normalisee,'') ~* %1$L
  union
  select c.joueur_id, upper(btrim(c.licence)) from resultats.cartes c
   where c.trn_id::text in (select trn_id from nils_lecture_prive.jeune_epreuve)
      or coalesce(c.serie_libelle,'') ~* %1$L
  union
  select k.joueur_id, upper(btrim(k.licence)) from club.cartes k
   where k.trn_id::text in (select trn_id from nils_lecture_prive.jeune_epreuve)
      or coalesce(k.serie_libelle,'') ~* %1$L$q$, re);
 execute format($q$create or replace view nils_lecture_prive.jeune_joueur as
  select j.id as joueur_id from resultats.joueurs j
   where coalesce(j.categorie,'') ~* %1$L
      or j.id in (select p.joueur_id from nils_lecture_prive.jeune_participant p where p.joueur_id is not null)
      or upper(btrim(j.licence)) in (select p.licence from nils_lecture_prive.jeune_participant p where p.licence is not null)
  union
  select p.joueur_id from nils_lecture_prive.jeune_participant p where p.joueur_id is not null$q$, re);
 execute $q$create or replace view nils_lecture_prive.jeune_licence as
  select upper(btrim(j.licence)) as licence from resultats.joueurs j
   where j.licence is not null and j.id in (select joueur_id from nils_lecture_prive.jeune_joueur)
  union
  select p.licence from nils_lecture_prive.jeune_participant p where p.licence is not null$q$;
 revoke all on nils_lecture_prive.jeune_epreuve, nils_lecture_prive.jeune_joueur, nils_lecture_prive.jeune_licence
  from public, anon, authenticated, service_role;
 select count(*) into n from nils_lecture_prive.jeune_joueur;
 return n;
end $f$;

create function nils_lecture_prive.regenerer()
returns table(vue text, exposees text, ecartees text, mineurs text)
language plpgsql as $f$
declare p record; c record; o record; cols text[]; hors text[]; noms text[]; filtre text[]; ident text[];
 ouverts boolean; clause text; options text;
 re text := nils_lecture_prive.motif_jeune();
 ban constant text := '(mail|phone|telephone|adresse|address|token|secret|passw|stripe|naissance|birth|iban|endpoint|p256dh|^auth|avatar|invoice|contact|pseudo|full_name|prenom|^nom$|nom_ffgolf|nom_norm|nom_saisi|nom_fiche|joueur_texte|joueur_slug|player_|user_id|valide_par|saisi_par|^note$|^motif$|^precision$|message|^detail|valeur_texte|question_texte|^mot$|ligne_brute|^body$|facebook)';
begin
 select r.mineurs_ouverts into strict ouverts from nils_lecture_prive.reglage r;
 perform nils_lecture_prive.actualiser_mineurs();
 -- toutes les vues sont refaites : un objet retire du perimetre perd sa vue
 for o in select k.relname from pg_class k join pg_namespace s on s.oid = k.relnamespace
           where s.nspname = 'nils_lecture' and k.relkind = 'v' loop
  execute format('drop view nils_lecture.%I', o.relname);
 end loop;
 for p in select * from nils_lecture_prive.perimetre q order by q.objet loop
  vue := replace(p.objet,'.','__'); cols := '{}'; hors := '{}'; noms := '{}'; filtre := '{}'; ident := '{}';
  mineurs := null;
  if to_regclass(p.objet) is null then exposees := 'ABSENT'; ecartees := null; return next; continue; end if;
  for c in select a.attname::text as n, format_type(a.atttypid,null) as t from pg_attribute a
            where a.attrelid = to_regclass(p.objet) and a.attnum > 0 and not a.attisdropped order by a.attnum loop
   noms := noms || c.n;
   if c.n ~ 'licence' then cols := cols || format('md5(s.v || upper(btrim(x.%I::text))) as %I', c.n, c.n || '_p');
   elsif c.n = 'membre_id' then cols := cols || 'md5(s.v || x.membre_id::text) as membre_p'::text;
   elsif c.n = any(p.ecarter) then hors := hors || c.n;
   elsif c.n = any(p.garder) then cols := cols || format('x.%I', c.n);
   elsif c.n ~ ban or c.t ~ '^json' then hors := hors || c.n;
   else cols := cols || format('x.%I', c.n); end if;
  end loop;
  clause := ''; options := '';
  if p.individuel and ouverts then mineurs := 'OUVERTS';
  elsif p.individuel then
   if p.col_joueur = any(noms) then
    ident := ident || format('x.%I is not null', p.col_joueur);
    filtre := filtre || format('not exists (select 1 from nils_lecture_prive.jeune_joueur m where m.joueur_id = x.%I)', p.col_joueur);
   end if;
   for c in select u as n from unnest(noms) u where u ~ 'licence' loop
    ident := ident || format('x.%I is not null', c.n);
    filtre := filtre || format('not exists (select 1 from nils_lecture_prive.jeune_licence l where l.licence = upper(btrim(x.%I::text)))', c.n);
   end loop;
   -- aucune colonne pour reconnaitre le joueur : l'objet n'est pas expose
   if cardinality(ident) = 0 then exposees := 'REFUSE : filtre mineurs non etablissable'; ecartees := null; return next; continue; end if;
   -- ligne sans aucun identifiant de joueur : minorite non jugeable, ecartee
   filtre := filtre || ('(' || array_to_string(ident, ' or ') || ')');
   if 'membre_id' = any(noms) and p.col_joueur = any(noms) then filtre := filtre || format('x.%I is not null', p.col_joueur); end if;
   if 'trn_id' = any(noms) then
    filtre := filtre || 'not exists (select 1 from nils_lecture_prive.jeune_epreuve e where e.trn_id = x.trn_id::text)'::text;
   end if;
   for c in select u as n from unnest(noms) u where u in ('serie','serie_normalisee','serie_libelle','categorie') loop
    filtre := filtre || format('coalesce(x.%I::text, %L) !~* %L', c.n, '', re);
   end loop;
   clause := ' where ' || array_to_string(filtre, ' and ');
   options := ' with (security_barrier = true)';
   mineurs := 'exclus';
  end if;
  execute format('create view nils_lecture.%I%s as select %s from %s x cross join nils_lecture_prive.sel s%s',
                 vue, options, array_to_string(cols, ', '), to_regclass(p.objet)::text, clause);
  execute format('revoke all on nils_lecture.%I from public, anon, authenticated, service_role', vue);
  execute format('grant select on nils_lecture.%I to nils_lecture', vue);
  exposees := array_to_string(cols, ', '); ecartees := array_to_string(hors, ', '); return next;
 end loop;
 -- identite reelle : seuls les joueurs inscrits par Kris ; vide a la creation (FanZone)
 if to_regclass('resultats.joueurs') is not null then
  execute 'create view nils_lecture.identites with (security_barrier = true) as select j.id as joueur_id, j.prenom, j.nom '
       || 'from resultats.joueurs j join nils_lecture_prive.identite_ouverte o on o.joueur_id = j.id'
       || case when ouverts then '' else ' where not exists (select 1 from nils_lecture_prive.jeune_joueur m where m.joueur_id = j.id)' end;
  execute 'revoke all on nils_lecture.identites from public, anon, authenticated, service_role';
  execute 'grant select on nils_lecture.identites to nils_lecture';
 end if;
end $f$;

revoke all on function nils_lecture_prive.motif_jeune(), nils_lecture_prive.actualiser_mineurs(), nils_lecture_prive.regenerer()
 from public, anon, authenticated, service_role;
revoke all on all tables in schema nils_lecture_prive from public, anon, authenticated, service_role;

select * from nils_lecture_prive.regenerer();   -- relire les colonnes (aussi par 04_constats.sql)

commit;                                          -- essai a blanc : rollback;

-- Ensuite, dans psql (jamais dans un fichier ni un message) :
--   \password nils_lecture
--   alter role nils_lecture valid until '<aujourd''hui + 12 mois>';
