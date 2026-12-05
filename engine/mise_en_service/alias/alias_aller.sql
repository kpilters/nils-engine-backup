-- INT-ALIAS : alias pilote synthetique reserve de la premiere conversation (RECETTE SEULEMENT)
-- Auteur : POSEIDON, 04/12/2026. Version 2 (INT-ALIAS2, d'apres RELEVE_RECETTE.md).
-- NON EXECUTE. NON QUALIFIE (QUALYS, SECURITY). Ordre et attendus : NOTICE.md.
-- Execution : le Product Owner seul, editeur SQL, UN BLOC A LA FOIS (copier de "do $q$" a "end $q$;").
-- Bloc A : FanZone Recette. Bloc B : EOS Recette. Chaque bloc refuse la mauvaise base.
-- Chaque bloc est livre en essai a blanc (v_test := true) : il fait tout, controle, puis annule (message TEST_ANNULE).
-- Execution reelle : changer la seule ligne v_test. Ne noter aucune valeur saisie dans le depot.
-- Donnees entierement inventees : nom SYNTH-ALIAS, prenom Pilote, licence SYNTH-ALIAS-01, slug synth-alias-pilote.


-- =====================================================================================
-- BLOC A : FanZone Recette (fiche synthetique de l'alias)
-- Prealable : compte cree par le Product Owner a la console (Authentication), adresse
-- inventee de la forme synth-alias-<mot>@<mot>.invalid. Son identifiant est <ALIAS>.
-- =====================================================================================
do $q$
declare
 v_test boolean := true;
 -- saisies du Product Owner (minuscules)
 t_alias constant text := '<ALIAS>';
 t_fiche constant text := '<FICHE_ALIAS>';
 -- valeurs inventees (identiques dans alias_retour.sql et lectures_de_controle.sql)
 c_nom     constant text := 'SYNTH-ALIAS';
 c_prenom  constant text := 'Pilote';
 c_licence constant text := 'SYNTH-ALIAS-01';
 c_slug    constant text := 'synth-alias-pilote';
 c_motif   constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
 v_alias uuid; v_fiche uuid; v_n int; v_fz jsonb; v_profil text;
begin
 -- gardes : recette, FanZone, role
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'STOP : marqueur recette absent'; end if;
 if not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette vide'; end if;
 if to_regclass('resultats.joueurs') is null or to_regclass('public.fanzone_user_linked_players') is null
    or to_regclass('public.profiles') is null or to_regclass('public.nils_lecture_contexte') is null
    then raise exception 'STOP : identite FanZone Recette non reconnue'; end if;
 -- structure constatee en recette (F3) : le rattachement n'a pas de colonne verification
 if exists (select 1 from pg_attribute a where a.attrelid = 'public.fanzone_user_linked_players'::regclass and a.attname = 'verification' and not a.attisdropped)
    then raise exception 'STOP : colonne verification presente sur le rattachement : mauvaise base ou structure changee depuis le releve'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if to_regprocedure('public._nils_fiche_active_compte(uuid)') is null then raise exception 'STOP : _nils_fiche_active_compte(uuid) absente'; end if;
 if pg_get_function_result(to_regprocedure('public._nils_fiche_active_compte(uuid)')::oid) not in ('json', 'jsonb')
    then raise exception 'STOP : type rendu par _nils_fiche_active_compte inattendu'; end if;

 -- saisies
 if t_alias !~ c_motif or t_fiche !~ c_motif then raise exception 'STOP : <ALIAS> ou <FICHE_ALIAS> non saisi, ou pas un uuid en minuscules'; end if;
 v_alias := t_alias::uuid; v_fiche := t_fiche::uuid;
 if v_alias = v_fiche then raise exception 'STOP : alias et fiche identiques'; end if;
 -- plages et comptes reserves des bancs connus (PROFILS_TEST_RECETTE R-4, R-10 ; LOT2dbis)
 if t_alias ~ '^(5e17c0|a5a5a5a5|11111111-1111-4111|22222222-2222-4222)' or t_fiche ~ '^(5e17d0|a5a5a5a5|11111111-1111-4111|22222222-2222-4222)'
    then raise exception 'STOP : identifiant dans une plage reservee a un banc'; end if;

 set local lock_timeout = '5s';

 -- le compte doit etre le compte synthetique cree pour cet usage ; l'adresse n'est jamais affichee
 select count(*) into v_n from auth.users u where u.id = v_alias and lower(u.email) like 'synth-alias-%@%.invalid';
 if v_n <> 1 then raise exception 'STOP : <ALIAS> n''est pas un compte au marquage synth-alias-...@....invalid ; rien n''est ecrit'; end if;
 -- compte libre : aucun rattachement, aucun profil deja lie, absent des comptes de test de ce projet
 select count(*) into v_n from public.fanzone_user_linked_players l where l.user_id = v_alias;
 if v_n <> 0 then raise exception 'STOP : le compte a deja un rattachement (rien n''est ecrase)'; end if;
 select count(*) into v_n from public.profiles p where p.id = v_alias
   and (p.linked_player_slug is not null or p.linked_player_licence is not null or p.linked_player_name is not null);
 if v_n <> 0 then raise exception 'STOP : le profil du compte est deja lie (rien n''est ecrase)'; end if;
 if to_regclass('supervision.comptes_test') is not null then
  execute 'select count(*) from supervision.comptes_test c where position($1 in to_jsonb(c)::text) > 0' into v_n using t_alias;
  if v_n <> 0 then raise exception 'STOP : le compte figure deja dans supervision.comptes_test (compte de banc)'; end if;
 end if;
 -- valeurs inventees libres
 select count(*) into v_n from resultats.joueurs j where j.id = v_fiche or j.licence = c_licence or j.nom = c_nom;
 if v_n <> 0 then raise exception 'STOP : % fiche(s) portent deja cet identifiant, cette licence ou ce nom', v_n; end if;
 select count(*) into v_n from public.fanzone_user_linked_players l where l.player_licence = c_licence or l.player_slug = c_slug;
 if v_n <> 0 then raise exception 'STOP : licence ou slug synthetique deja rattaches'; end if;
 select count(*) into v_n from public.profiles p where p.linked_player_licence = c_licence or p.linked_player_slug = c_slug;
 if v_n <> 0 then raise exception 'STOP : licence ou slug synthetique deja portes par un profil'; end if;

 -- ecritures : une fiche, un profil, un rattachement ; rien d'autre
 insert into resultats.joueurs (id, nom, prenom, licence, actif) values (v_fiche, c_nom, c_prenom, c_licence, true);

 if exists (select 1 from public.profiles p where p.id = v_alias) then
  update public.profiles set linked_player_slug = c_slug, linked_player_name = c_nom || ' ' || c_prenom, linked_player_licence = c_licence
   where id = v_alias;
  get diagnostics v_n = row_count; v_profil := 'PROFIL_COMPLETE';
 else
  insert into public.profiles (id, linked_player_slug, linked_player_name, linked_player_licence)
   values (v_alias, c_slug, c_nom || ' ' || c_prenom, c_licence);
  get diagnostics v_n = row_count; v_profil := 'PROFIL_CREE';
 end if;
 if v_n <> 1 then raise exception 'ECHEC : % ligne(s) de profil (1 attendue)', v_n; end if;

 -- en recette, aucun statut de confirmation n'est stocke : le lien est la ligne elle-meme (relation 'self') ;
 -- il n'est tenu pour etabli que si la fonction rend ensuite la fiche avec est_moi vrai
 insert into public.fanzone_user_linked_players (user_id, player_slug, player_licence, player_name, relation, created_at)
  values (v_alias, c_slug, c_licence, c_nom || ' ' || c_prenom, 'self', now());

 -- controle : la fonction lue par le conducteur rend cette fiche, est_moi vrai
 v_fz := (public._nils_fiche_active_compte(v_alias))::jsonb;
 if v_fz is null then raise exception 'ECHEC : aucune fiche rendue'; end if;
 if lower(v_fz ->> 'joueur_id') is distinct from t_fiche then raise exception 'ECHEC : joueur_id rendu different de <FICHE_ALIAS>'; end if;
 if (v_fz -> 'est_moi') is distinct from 'true'::jsonb then raise exception 'ECHEC : est_moi n''est pas vrai'; end if;
 if (select count(*) from public.fanzone_user_linked_players l where l.user_id = v_alias) <> 1 then raise exception 'ECHEC : nombre de rattachements different de 1'; end if;

 -- noter PROFIL_CREE ou PROFIL_COMPLETE : saisie <PROFIL_CREE> du retour
 if v_test then raise exception 'TEST_ANNULE : bloc A conforme (%, fiche et rattachement crees, est_moi vrai), tout est annule', v_profil; end if;
end $q$;


-- =====================================================================================
-- BLOC B : EOS Recette (tarif si absent, puis admission de l'alias par le conducteur)
-- Prealable : bloc A execute reellement, lecture F9 conforme ; lectures E4, E4b et E8 faites et jugees.
-- Les quatre tarifs sont ceux du modele gpt-6.2-sol, USD par million de jetons.
-- <T_CACHE_LECTURE>, <T_CACHE_ECRITURE> et <FOURNISSEUR> ne servent que si la ligne est absente.
-- <FOURNISSEUR> : colonne obligatoire de supervision.ia_tarifs ; valeur NON ETABLIE a ce jour, a reprendre
-- telle qu'ecrite dans le resultat des lectures E4 / E4b du Product Owner. Ne pas l'inventer.
-- =====================================================================================
do $q$
declare
 v_test boolean := true;
 t_alias constant text := '<ALIAS>';
 t_te    constant text := '<T_ENTREE>';
 t_ts    constant text := '<T_SORTIE>';
 t_cl    constant text := '<T_CACHE_LECTURE>';
 t_ce    constant text := '<T_CACHE_ECRITURE>';
 t_four  constant text := '<FOURNISSEUR>';
 c_modele constant text := 'gpt-6.2-sol';
 c_uuid   constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
 c_nombre constant text := '^[0-9]+(\.[0-9]+)?$';
 c_texte  constant text := '^[A-Za-z0-9]([A-Za-z0-9 ._-]*[A-Za-z0-9._-])?$';
 v_type text; v_n int; v_membre text; v_tarif text;
 j0 jsonb; j1 jsonb; l0 text[]; l1 text[]; v_l jsonb; a0 text; a1 text;
begin
 -- gardes : recette, EOS, role (modele ECH_E1_01)
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'STOP : marqueur recette absent'; end if;
 if not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette vide'; end if;
 if to_regclass('supervision.ia_tarifs') is null or to_regclass('public.kg_reglage') is null or to_regclass('public.nils_lecture_contexte') is not null
    then raise exception 'STOP : identite EOS Recette non reconnue'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;

 -- saisies
 if t_alias !~ c_uuid then raise exception 'STOP : <ALIAS> non saisi, ou pas un uuid en minuscules'; end if;
 if t_alias ~ '^(5e17c0|a5a5a5a5|11111111-1111-4111|22222222-2222-4222)' then raise exception 'STOP : identifiant dans une plage reservee a un banc'; end if;
 if t_te !~ c_nombre or t_ts !~ c_nombre then raise exception 'STOP : <T_ENTREE> ou <T_SORTIE> non saisi'; end if;
 if t_te::numeric <= 0 or t_ts::numeric <= 0 then raise exception 'STOP : tarif d''entree et de sortie strictement positifs exiges'; end if;

 set local lock_timeout = '5s';
 lock table public.kg_reglage, supervision.ia_tarifs in share row exclusive mode;

 -- contraintes et declencheur de kg_reglage tels que constates (E2) ; tout ajout, retrait ou desactivation : arret
 select count(*) into v_n from pg_constraint c where c.conrelid = 'public.kg_reglage'::regclass;
 if v_n <> 4 or (select count(*) from pg_constraint c where c.conrelid = 'public.kg_reglage'::regclass
      and c.conname in ('kg_reglage_pkey', 'kg_reglage_id_check', 'kg_reglage_p1_sans_compte_des_bancs', 'kg_reglage_p1_sans_tous')) <> 4
    then raise exception 'STOP : contraintes de kg_reglage differentes du constat E2'; end if;
 select count(*) into v_n from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal;
 if v_n <> 1 or not exists (select 1 from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass
      and g.tgname = 'kg_reglage_p1_comptes_controle' and g.tgenabled = 'O')
    then raise exception 'STOP : declencheurs de kg_reglage differents du constat E2'; end if;
 -- l'alias ne doit ni etre le compte exclu par la contrainte des bancs ni en partager les huit premiers caracteres
 -- (comparaison dans le catalogue ; l'identifiant exclu n'est ni ecrit ici ni affiche)
 if exists (select 1 from pg_constraint c where c.conrelid = 'public.kg_reglage'::regclass
      and c.conname = 'kg_reglage_p1_sans_compte_des_bancs' and position(left(t_alias, 8) in lower(pg_get_constraintdef(c.oid))) > 0)
    then raise exception 'STOP : alias en collision avec le compte exclu de kg_reglage ; creer un autre compte alias'; end if;

 select format_type(t.typelem, null) into v_type from pg_attribute a join pg_type t on t.oid = a.atttypid
  where a.attrelid = 'public.kg_reglage'::regclass and a.attname = 'conducteur_comptes' and not a.attisdropped;
 if v_type is null or v_type not in ('uuid', 'text') then raise exception 'STOP : colonne conducteur_comptes absente ou de type inattendu'; end if;
 select count(*) into v_n from public.kg_reglage r where r.id;
 if v_n <> 1 then raise exception 'STOP : % ligne(s) de reglage (1 attendue ; aucune n''est creee ici)', v_n; end if;
 select to_jsonb(r), coalesce(r.conducteur_comptes::text[], '{}') into j0, l0 from public.kg_reglage r where r.id;

 -- alias libre : ni deja admis, ni compte de banc, ni collision sur le membre derive "pilote-<8 caracteres>"
 if exists (select 1 from unnest(l0) x where lower(x) = t_alias) then raise exception 'STOP : alias deja admis (rien n''est ecrit)'; end if;
 if exists (select 1 from supervision.comptes_test c where lower(c.user_id::text) = t_alias) then raise exception 'STOP : alias present dans supervision.comptes_test (compte de banc)'; end if;
 if exists (select 1 from unnest(l0) x where left(lower(x), 8) = left(t_alias, 8))
    or exists (select 1 from supervision.comptes_test c where left(lower(c.user_id::text), 8) = left(t_alias, 8))
    then raise exception 'STOP : huit premiers caracteres deja portes par un autre compte ; creer un autre compte alias'; end if;
 v_membre := 'pilote-' || left(t_alias, 8);
 if to_regclass('public.carnet_joueur') is not null then
  select count(*) into v_n from public.carnet_joueur c where c.membre_id = v_membre;
  if v_n <> 0 then raise exception 'STOP : un carnet existe deja pour le membre derive de l''alias'; end if;
 end if;

 -- tarif : la ligne existante n'est jamais modifiee ; elle n'est creee que si aucune ligne au motif exact n'existe
 select count(*) into v_n from supervision.ia_tarifs t where t.motif = c_modele;
 select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) into a0 from supervision.ia_tarifs t where t.motif <> c_modele;
 if v_n = 0 then
  if t_cl !~ c_nombre or t_ce !~ c_nombre then raise exception 'STOP : ligne de tarif absente : saisir <T_CACHE_LECTURE> et <T_CACHE_ECRITURE>'; end if;
  if t_ce::numeric <= 0 then raise exception 'STOP : tarif d''ecriture de cache strictement positif exige'; end if;
  if t_four !~ c_texte then raise exception 'STOP : ligne de tarif absente : saisir <FOURNISSEUR> d''apres les lectures E4 / E4b'; end if;
  insert into supervision.ia_tarifs (motif, fournisseur, entree, sortie, cache_lecture, cache_ecriture, depuis)
   values (c_modele, t_four, t_te::numeric, t_ts::numeric, t_cl::numeric, t_ce::numeric, now());
  v_tarif := 'TARIF_INSERE';
 else
  v_tarif := 'TARIF_DEJA_PRESENT';
 end if;
 -- ligne effectivement lue (requete de la fiche de saisie, paragraphe 7.0)
 select to_jsonb(x) into v_l from (select t.entree, t.sortie, t.cache_lecture, t.cache_ecriture from supervision.ia_tarifs t
   where t.motif = c_modele order by t.depuis desc nulls last limit 1) x;
 if v_l is null
    or ((v_l ->> 'entree')::numeric > 0 and (v_l ->> 'sortie')::numeric > 0
        and (v_l ->> 'cache_lecture')::numeric >= 0 and (v_l ->> 'cache_ecriture')::numeric > 0) is not true
    then raise exception 'STOP : ligne de tarif lue inutilisable (rien n''est modifie)'; end if;
 if (v_l ->> 'entree')::numeric <> t_te::numeric or (v_l ->> 'sortie')::numeric <> t_ts::numeric
    then raise exception 'STOP : ligne existante differente des saisies (entree %, sortie %) ; elle n''est pas ecrasee', v_l ->> 'entree', v_l ->> 'sortie'; end if;
 select md5(coalesce(string_agg(t::text, '|' order by t::text), '')) into a1 from supervision.ia_tarifs t where t.motif <> c_modele;
 if a0 is distinct from a1 then raise exception 'ECHEC : une autre ligne de tarif a change'; end if;

 -- admission : ajout d'un seul element a la liste, rien n'est remplace ni vide
 execute format('update public.kg_reglage set conducteur_comptes = array_append(coalesce(conducteur_comptes, ''{}''::%1$s[]), $1::%1$s) where id', v_type) using t_alias;
 get diagnostics v_n = row_count;
 if v_n <> 1 then raise exception 'ECHEC : % ligne(s) de reglage modifiee(s)', v_n; end if;
 select to_jsonb(r), r.conducteur_comptes::text[] into j1, l1 from public.kg_reglage r where r.id;
 if l1 is distinct from array_append(l0, t_alias) then raise exception 'ECHEC : la liste n''est pas l''ancienne suivie du seul alias'; end if;
 if (j1 - 'conducteur_comptes') is distinct from (j0 - 'conducteur_comptes') then raise exception 'ECHEC : une autre colonne du reglage a change'; end if;

 if v_test then raise exception 'TEST_ANNULE : bloc B conforme (%, % comptes admis avant, un ajoute), tout est annule', v_tarif, cardinality(l0); end if;
end $q$;
