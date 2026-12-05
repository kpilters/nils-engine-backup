-- INT-ALIAS : retour arriere de alias_aller.sql (RECETTE SEULEMENT). Version 2 (INT-ALIAS2). NON EXECUTE. NON QUALIFIE.
-- Le Product Owner seul, editeur SQL, UN BLOC A LA FOIS. Ordre : R-B (EOS Recette) PUIS R-A (FanZone Recette).
-- Prealable : aucun essai de conversation en cours ; entree pilote inactive.
-- Livre en essai a blanc (v_test := true). Execution reelle : changer la seule ligne v_test.


-- =====================================================================================
-- BLOC R-B : EOS Recette (retrait de l'admission ; tarif seulement s'il a ete insere par l'aller)
-- <TARIF_INSERE> : 'oui' seulement si l'essai a blanc de l'aller a annonce TARIF_INSERE ; sinon 'non'.
-- Avec 'oui', saisir les quatre tarifs et le <FOURNISSEUR> inseres. Avec 'non', les laisser tels quels.
-- =====================================================================================
do $q$
declare
 v_test boolean := true;
 t_alias  constant text := '<ALIAS>';
 t_insere constant text := '<TARIF_INSERE>';
 t_te     constant text := '<T_ENTREE>';
 t_ts     constant text := '<T_SORTIE>';
 t_cl     constant text := '<T_CACHE_LECTURE>';
 t_ce     constant text := '<T_CACHE_ECRITURE>';
 t_four   constant text := '<FOURNISSEUR>';
 c_modele constant text := 'gpt-6.2-sol';
 c_uuid   constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
 c_nombre constant text := '^[0-9]+(\.[0-9]+)?$';
 v_type text; v_n int; j0 jsonb; j1 jsonb; l0 text[]; l1 text[];
begin
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'STOP : marqueur recette absent'; end if;
 if not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette vide'; end if;
 if to_regclass('supervision.ia_tarifs') is null or to_regclass('public.kg_reglage') is null or to_regclass('public.nils_lecture_contexte') is not null
    then raise exception 'STOP : identite EOS Recette non reconnue'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if t_alias !~ c_uuid then raise exception 'STOP : <ALIAS> non saisi'; end if;
 if t_insere not in ('oui', 'non') then raise exception 'STOP : <TARIF_INSERE> attend oui ou non'; end if;

 set local lock_timeout = '5s';
 lock table public.kg_reglage, supervision.ia_tarifs in share row exclusive mode;

 -- aucun declencheur autre que celui constate (E2) ne doit s'executer sur la modification
 select count(*) into v_n from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass and not g.tgisinternal;
 if v_n <> 1 or not exists (select 1 from pg_trigger g where g.tgrelid = 'public.kg_reglage'::regclass
      and g.tgname = 'kg_reglage_p1_comptes_controle' and g.tgenabled = 'O')
    then raise exception 'STOP : declencheurs de kg_reglage differents du constat E2'; end if;

 select format_type(t.typelem, null) into v_type from pg_attribute a join pg_type t on t.oid = a.atttypid
  where a.attrelid = 'public.kg_reglage'::regclass and a.attname = 'conducteur_comptes' and not a.attisdropped;
 if v_type is null or v_type not in ('uuid', 'text') then raise exception 'STOP : colonne conducteur_comptes absente ou de type inattendu'; end if;
 select to_jsonb(r), coalesce(r.conducteur_comptes::text[], '{}') into j0, l0 from public.kg_reglage r where r.id;
 select count(*) into v_n from unnest(l0) x where x = t_alias;
 if v_n <> 1 then raise exception 'STOP : alias present % fois dans la liste (1 attendue)', v_n; end if;

 execute format('update public.kg_reglage set conducteur_comptes = array_remove(conducteur_comptes, $1::%s) where id', v_type) using t_alias;
 get diagnostics v_n = row_count;
 if v_n <> 1 then raise exception 'ECHEC : % ligne(s) de reglage modifiee(s)', v_n; end if;
 select to_jsonb(r), coalesce(r.conducteur_comptes::text[], '{}') into j1, l1 from public.kg_reglage r where r.id;
 if l1 is distinct from array_remove(l0, t_alias) then raise exception 'ECHEC : autre chose que l''alias a quitte la liste'; end if;
 if (j1 - 'conducteur_comptes') is distinct from (j0 - 'conducteur_comptes') then raise exception 'ECHEC : une autre colonne du reglage a change'; end if;

 if t_insere = 'oui' then
  if t_te !~ c_nombre or t_ts !~ c_nombre or t_cl !~ c_nombre or t_ce !~ c_nombre then raise exception 'STOP : saisir les quatre tarifs inseres'; end if;
  if t_four ~ '^<' or t_four = '' then raise exception 'STOP : saisir le <FOURNISSEUR> insere'; end if;
  delete from supervision.ia_tarifs t where t.motif = c_modele and t.fournisseur = t_four and t.entree = t_te::numeric and t.sortie = t_ts::numeric
    and t.cache_lecture = t_cl::numeric and t.cache_ecriture = t_ce::numeric;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'ECHEC : % ligne(s) de tarif visee(s) (1 attendue)', v_n; end if;
  if exists (select 1 from supervision.ia_tarifs t where t.motif = c_modele) then raise exception 'ECHEC : une autre ligne au meme motif existe : l''aller ne l''avait pas vue'; end if;
 end if;

 if v_test then raise exception 'TEST_ANNULE : retour R-B conforme (alias retire, tarif insere retire : %), tout est annule', t_insere; end if;
end $q$;


-- =====================================================================================
-- BLOC R-A : FanZone Recette (retrait du rattachement, du profil ou de son lien, et de la fiche synthetique)
-- <PROFIL_CREE> : 'oui' si l'essai a blanc du bloc A a annonce PROFIL_CREE (la ligne public.profiles est
-- alors supprimee ici) ; 'non' s'il a annonce PROFIL_COMPLETE (seuls les trois champs de lien sont vides).
-- Aucune cle etrangere ne lie public.profiles a auth.users en recette (F4) : supprimer le compte a la
-- console ne retire pas le profil.
-- Ensuite, geste du Product Owner : supprimer le compte <ALIAS> a la console (Authentication), puis F10.
-- =====================================================================================
do $q$
declare
 v_test boolean := true;
 t_alias constant text := '<ALIAS>';
 t_fiche constant text := '<FICHE_ALIAS>';
 t_cree  constant text := '<PROFIL_CREE>';
 c_prenom  constant text := 'Pilote';
 c_nom     constant text := 'SYNTH-ALIAS';
 c_licence constant text := 'SYNTH-ALIAS-01';
 c_slug    constant text := 'synth-alias-pilote';
 c_uuid    constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
 v_alias uuid; v_fiche uuid; v_n int; r record;
begin
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'STOP : marqueur recette absent'; end if;
 if not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette vide'; end if;
 if to_regclass('resultats.joueurs') is null or to_regclass('public.fanzone_user_linked_players') is null
    or to_regclass('public.profiles') is null or to_regclass('public.nils_lecture_contexte') is null
    then raise exception 'STOP : identite FanZone Recette non reconnue'; end if;
 if exists (select 1 from pg_attribute a where a.attrelid = 'public.fanzone_user_linked_players'::regclass and a.attname = 'verification' and not a.attisdropped)
    then raise exception 'STOP : colonne verification presente sur le rattachement : mauvaise base ou structure changee depuis le releve'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if t_alias !~ c_uuid or t_fiche !~ c_uuid then raise exception 'STOP : <ALIAS> ou <FICHE_ALIAS> non saisi'; end if;
 if t_cree not in ('oui', 'non') then raise exception 'STOP : <PROFIL_CREE> attend oui ou non'; end if;
 v_alias := t_alias::uuid; v_fiche := t_fiche::uuid;

 set local lock_timeout = '5s';

 select count(*) into v_n from resultats.joueurs j where j.id = v_fiche and j.nom = c_nom and j.licence = c_licence;
 if v_n <> 1 then raise exception 'STOP : la fiche synthetique attendue n''est pas trouvee (rien n''est retire)'; end if;
 select count(*) into v_n from public.fanzone_user_linked_players l where l.user_id = v_alias;
 if v_n <> 1 then raise exception 'STOP : % rattachement(s) pour l''alias (1 attendu)', v_n; end if;

 delete from public.fanzone_user_linked_players l where l.user_id = v_alias and l.player_slug = c_slug and l.player_licence = c_licence
   and l.player_name = c_nom || ' ' || c_prenom and l.relation = 'self';
 get diagnostics v_n = row_count;
 if v_n <> 1 then raise exception 'ECHEC : % rattachement(s) retire(s)', v_n; end if;

 if t_cree = 'oui' then
  -- aucune ligne d'une autre table ne doit referencer le profil (cles etrangeres a une colonne vers profiles.id)
  for r in
   select c.conrelid::regclass::text as rel, a.attname as col
     from pg_constraint c
     join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
     join pg_attribute f on f.attrelid = c.confrelid and f.attnum = c.confkey[1]
    where c.contype = 'f' and c.confrelid = 'public.profiles'::regclass and array_length(c.conkey, 1) = 1 and f.attname = 'id'
  loop
   execute format('select count(*) from %s where %I = $1', r.rel, r.col) into v_n using v_alias;
   if v_n <> 0 then raise exception 'STOP : % ligne(s) de % referencent le profil ; rien n''est retire', v_n, r.rel; end if;
  end loop;
  delete from public.profiles p where p.id = v_alias and p.linked_player_slug = c_slug
    and p.linked_player_licence = c_licence and p.linked_player_name = c_nom || ' ' || c_prenom;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'ECHEC : % profil(s) supprime(s)', v_n; end if;
  if exists (select 1 from public.profiles p where p.id = v_alias) then raise exception 'ECHEC : le profil de l''alias subsiste'; end if;
 else
  update public.profiles set linked_player_slug = null, linked_player_name = null, linked_player_licence = null
   where id = v_alias and linked_player_slug = c_slug and linked_player_licence = c_licence
     and linked_player_name = c_nom || ' ' || c_prenom;
  get diagnostics v_n = row_count;
  if v_n <> 1 then raise exception 'ECHEC : % profil(s) delie(s)', v_n; end if;
 end if;
 if exists (select 1 from public.fanzone_user_linked_players l where l.user_id = v_alias) then raise exception 'ECHEC : un rattachement de l''alias subsiste'; end if;

 -- aucune autre ligne ne doit referencer la fiche (cles etrangeres a une colonne vers resultats.joueurs.id) :
 -- une suppression en cascade ne doit rien emporter
 for r in
  select c.conrelid::regclass::text as rel, a.attname as col
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    join pg_attribute f on f.attrelid = c.confrelid and f.attnum = c.confkey[1]
   where c.contype = 'f' and c.confrelid = 'resultats.joueurs'::regclass and array_length(c.conkey, 1) = 1 and f.attname = 'id'
 loop
  execute format('select count(*) from %s where %I = $1', r.rel, r.col) into v_n using v_fiche;
  if v_n <> 0 then raise exception 'STOP : % ligne(s) de % referencent la fiche ; rien n''est retire', v_n, r.rel; end if;
 end loop;

 delete from resultats.joueurs j where j.id = v_fiche and j.nom = c_nom and j.licence = c_licence;
 get diagnostics v_n = row_count;
 if v_n <> 1 then raise exception 'ECHEC : % fiche(s) retiree(s)', v_n; end if;

 if v_test then raise exception 'TEST_ANNULE : retour R-A conforme (rattachement et fiche retires ; profil supprime : %), tout est annule', t_cree; end if;
end $q$;
