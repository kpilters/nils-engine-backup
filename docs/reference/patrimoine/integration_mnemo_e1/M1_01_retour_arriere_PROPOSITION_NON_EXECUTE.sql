-- M1_01 retour arriere : supprime la fonction, les 3 policies, les droits de colonne et les 3 roles crees par M1_01 -- EOS Recette UNIQUEMENT -- NON EXECUTE
-- v_test := true : tout est annule. Arreter d'abord toute utilisation du credential n8n du login (les connexions ouvertes empechent la suppression du role).
do $q$
declare
 v_test boolean := true;
 c_prop  constant text := 'nils_lecture_proprietaire';
 c_appel constant text := 'nils_lecture_appel';
 c_login constant text := 'nils_conducteur_lecture';
 mem0 text; mem1 text; nsp0 text; nsp1 text; acl0 text; acl1 text; fn0 text; fn1 text; pol0 text; pol1 text; npol0 int; npol1 int; car0 text; car1 text; rol0 text; rol1 text;
begin
 if to_regclass('public.nils_environnement_recette') is null or not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette absent'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if (select count(*) from pg_roles where rolname in (c_prop,c_appel,c_login)) <> 3 then raise exception 'STOP : les 3 roles ne sont pas tous presents'; end if;
 if exists (select 1 from pg_stat_activity where usename = c_login) then raise exception 'STOP : une connexion du login est ouverte'; end if;
 mem0 := (select coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') from pg_auth_members where roleid::regrole::text not in (c_prop,c_appel,c_login) and member::regrole::text not in (c_prop,c_appel,c_login));
 nsp0 := (select nspacl::text from pg_namespace where nspname='public');
 rol0 := (select string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) from pg_roles where rolname not in (c_prop,c_appel,c_login));
 acl0 := (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p'));
 fn0 := (select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname <> 'carnet_lire_pour_tour');
 pol0 := (select coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') from pg_policies where policyname not in ('carnet_joueur_lecture_conducteur','nils_orch_etat_lecture_conducteur','nils_orch_tours_lecture_conducteur'));
 npol0 := (select count(*) from pg_policies);
 car0 := (select coalesce(string_agg(membre_id||'/'||fiche_id||'/'||version||'/'||curseur_lecture||'/'||md5(lignes::text||engagements::text), ';' order by membre_id, fiche_id),'-') from public.carnet_joueur);
 -- suppression de la fonction (propriete du role : SET temporaire)
 grant nils_lecture_proprietaire to postgres with admin false, inherit true, set true granted by postgres;
 drop function public.carnet_lire_pour_tour(text,bigint,uuid);
 revoke nils_lecture_proprietaire from postgres granted by postgres;
 drop policy carnet_joueur_lecture_conducteur on public.carnet_joueur;
 drop policy nils_orch_etat_lecture_conducteur on public.nils_orch_etat;
 drop policy nils_orch_tours_lecture_conducteur on public.nils_orch_tours;
 revoke select (membre_id, fiche_id, lignes, engagements, version, curseur_lecture, maj_le) on public.carnet_joueur from nils_lecture_proprietaire;
 revoke select (session_id, membre_id, tour_en_cours, jeton_tour, bail_jusqua) on public.nils_orch_etat from nils_lecture_proprietaire;
 revoke select (id, session_id, membre_id, fiche_id, statut, jeton, masque_memoire) on public.nils_orch_tours from nils_lecture_proprietaire;
 revoke nils_lecture_appel from nils_conducteur_lecture;
 drop role nils_conducteur_lecture;
 drop role nils_lecture_appel;
 drop role nils_lecture_proprietaire;
 -- controles
 if current_user <> 'postgres' then raise exception 'ECHEC : role courant non restitue'; end if;
 if exists (select 1 from pg_roles where rolname in (c_prop,c_appel,c_login)) then raise exception 'ECHEC : un role subsiste'; end if;
 if to_regprocedure('public.carnet_lire_pour_tour(text,bigint,uuid)') is not null then raise exception 'ECHEC : la fonction subsiste'; end if;
 npol1 := (select count(*) from pg_policies);
 if npol1 <> npol0 - 3 then raise exception 'ECHEC : nombre de policies % -> %', npol0, npol1; end if;
 pol1 := (select coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') from pg_policies);
 if pol0 is distinct from pol1 then raise exception 'ECHEC : une autre policy a change'; end if;
 mem1 := (select coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') from pg_auth_members);
 if mem0 is distinct from mem1 then raise exception 'ECHEC : appartenances modifiees'; end if;
 nsp1 := (select nspacl::text from pg_namespace where nspname='public');
 if nsp0 is distinct from nsp1 then raise exception 'ECHEC : droits du schema public'; end if;
 rol1 := (select string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) from pg_roles);
 if rol0 is distinct from rol1 then raise exception 'ECHEC : liste des roles'; end if;
 acl1 := (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p'));
 if acl0 is distinct from acl1 then raise exception 'ECHEC : ACL, proprietaires ou RLS des tables'; end if;
 fn1 := (select md5(string_agg(p.oid::regprocedure::text||':'||p.proowner::regrole::text||':'||coalesce(p.proacl::text,''), '|' order by p.oid::regprocedure::text)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public');
 if fn0 is distinct from fn1 then raise exception 'ECHEC : fonctions preexistantes modifiees'; end if;
 car1 := (select coalesce(string_agg(membre_id||'/'||fiche_id||'/'||version||'/'||curseur_lecture||'/'||md5(lignes::text||engagements::text), ';' order by membre_id, fiche_id),'-') from public.carnet_joueur);
 if car0 is distinct from car1 then raise exception 'ECHEC : carnets modifies'; end if;
 if exists (select 1 from pg_attribute a where a.attacl is not null and a.attacl::text like '%nils_lecture_proprietaire%') then raise exception 'ECHEC : droit de colonne residuel'; end if;
 if v_test then raise exception 'TEST_ANNULE : retour arriere de M1_01 joue puis annule ; policies % -> %', npol0, npol1; end if;
end $q$;
