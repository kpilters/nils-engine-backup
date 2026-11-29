do $outer$
declare
  s text := $inner$-- M2_01 : fixtures synthetiques SYNTH-E1-A / SYNTH-E1-B pour la recette E1 -- EOS Recette UNIQUEMENT -- PROPOSITION, NON EXECUTEE
-- Auteur : CORE, 27/11/2026. A relire par SECURITY. Donnees entierement synthetiques. R2 et R2G ne sont ni lus pour etre copies, ni modifies (controle par empreinte).
-- Les carnets sont CONSTRUITS, pas produits par Mnemo : E1 valide la lecture, pas la consolidation. Aucune ligne de registre d'ordre n'est creee :
-- ces comptes ne doivent pas etre consolides par Mnemo avant E2 (pas de nuit sur SYNTH-E1-*).
-- Les jetons ci-dessous sont des constantes de test sans valeur : les sessions de test sont synthetiques et le bail est fixe pour le test.
-- v_test := true : tout est annule (TEST_ANNULE). Passer a false uniquement sur GO de Kris, apres relecture SECURITY et essai annule conforme.
do $q$
declare
 v_test boolean := false;
 fa1 constant text := 'e1a10000-0000-4000-8000-000000000001';
 fa2 constant text := 'e1a10000-0000-4000-8000-000000000002';
 fb1 constant text := 'e1b10000-0000-4000-8000-000000000001';
 ma  constant text := 'SYNTH-E1-A';
 mb  constant text := 'SYNTH-E1-B';
 r2a text; r2b text; mem0 text; mem1 text; rol0 text; rol1 text; acl0 text; acl1 text; nsp0 text; nsp1 text; pol0 text; pol1 text; v_n int;
begin
 if to_regclass('public.nils_environnement_recette') is null or not exists (select 1 from public.nils_environnement_recette) then raise exception 'STOP : marqueur recette absent'; end if;
 if current_user <> 'postgres' then raise exception 'STOP : role initial inattendu : %', current_user; end if;
 if exists (select 1 from public.carnet_joueur where membre_id like 'SYNTH-E1%') or exists (select 1 from public.carnet_oublis where membre_id like 'SYNTH-E1%') or exists (select 1 from public.carnet_engagement_cles where membre_id like 'SYNTH-E1%') or exists (select 1 from public.nils_orch_tours where membre_id like 'SYNTH-E1%' or id between 9100001 and 9100099) or exists (select 1 from public.nils_orch_etat where membre_id like 'SYNTH-E1%' or session_id like 's-e1-%') then raise exception 'STOP : donnees SYNTH-E1 deja presentes'; end if;
 mem0 := (select coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') from pg_auth_members);
 rol0 := (select string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) from pg_roles);
 nsp0 := (select nspacl::text from pg_namespace where nspname='public');
 acl0 := (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p'));
 pol0 := (select coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') from pg_policies);
 r2a := (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_engagement_cles x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_etat x where membre_id like 'SYNTH-MEM-R2%'),'')));
 r2b := (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_a_confirmer x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_evenements x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_signaux x),'')));
 -- carnets
 insert into public.carnet_joueur (membre_id, fiche_id, bloc_chat, bloc_complet, engagements, version, maj_le, maj_par, curseur_lecture, lignes) values
 (ma, '_compte', E'- Préfère des explications courtes.', E'- Préfère des explications courtes.', '[]'::jsonb, 1, now(), 'fixture_e1', 9100000,
  '[{"le":"20/11","cle":"a_savoir:general:format_explications","texte":"Préfère des explications courtes.","source":"déclaré","secteur":"general","rubrique":"a_savoir","source_ids":["t9100000j"],"type_ligne":"preference"}]'::jsonb),
 (ma, fa1, E'- Passer sous 15 d''index d''ici l''automne.\n- Le petit jeu autour du green est son point faible.\n- Joue le samedi matin.', E'- Passer sous 15 d''index d''ici l''automne.\n- Le petit jeu autour du green est son point faible.\n- Joue le samedi matin.',
  '[{"le":"2026-11-22T10:00:00+00:00","cle":"obj1","texte":"Passer sous 15 d''index","statut":"reporte","statut_le":"2026-11-27T08:00:00+00:00","statut_tour":9100003}]'::jsonb, 3, now(), 'fixture_e1', 9100004,
  '[{"le":"22/11","cle":"a_savoir:objectif:index","texte":"Passer sous 15 d''index d''ici l''automne.","source":"déclaré","secteur":"objectif","rubrique":"a_savoir","source_ids":["t9100003j","t9100001j"],"type_ligne":"objectif"},{"le":"20/11","cle":"jeu:petit_jeu:performance","texte":"Le petit jeu autour du green est son point faible.","source":"déclaré","secteur":"petit_jeu","rubrique":"jeu","source_ids":["t9100002j"],"type_ligne":"observation"},{"le":"25/11","cle":"a_savoir:general:disponibilite","texte":"Joue le samedi matin.","source":"déclaré","secteur":"general","rubrique":"a_savoir","source_ids":["t9100004j"],"type_ligne":"contrainte"}]'::jsonb),
 (ma, fa2, E'- Travaille ses fers longs.', E'- Travaille ses fers longs.', '[]'::jsonb, 1, now(), 'fixture_e1', 9100000,
  '[{"le":"21/11","cle":"jeu:fers:performance","texte":"Travaille ses fers longs.","source":"déclaré","secteur":"fers","rubrique":"jeu","source_ids":["t9100020j"],"type_ligne":"observation"}]'::jsonb),
 (mb, '_compte', E'- Préfère des explications détaillées.', E'- Préfère des explications détaillées.', '[]'::jsonb, 1, now(), 'fixture_e1', 9100000,
  '[{"le":"20/11","cle":"a_savoir:general:format_explications","texte":"Préfère des explications détaillées.","source":"déclaré","secteur":"general","rubrique":"a_savoir","source_ids":["t9100021j"],"type_ligne":"preference"}]'::jsonb),
 (mb, fb1, E'- Descendre à 20 d''index.\n- Joue le dimanche.', E'- Descendre à 20 d''index.\n- Joue le dimanche.', '[]'::jsonb, 1, now(), 'fixture_e1', 9100000,
  '[{"le":"22/11","cle":"a_savoir:objectif:index","texte":"Descendre à 20 d''index.","source":"déclaré","secteur":"objectif","rubrique":"a_savoir","source_ids":["t9100022j"],"type_ligne":"objectif"},{"le":"23/11","cle":"a_savoir:general:disponibilite","texte":"Joue le dimanche.","source":"déclaré","secteur":"general","rubrique":"a_savoir","source_ids":["t9100023j"],"type_ligne":"contrainte"}]'::jsonb);
 -- oubli : A a demande d'oublier « Joue le dimanche. » (la ligne est absente de son carnet) ; B garde la meme phrase (cloisonnement)
 insert into public.carnet_oublis (membre_id, empreinte, fiche_id) values (ma, public.nils_empreinte_ligne('Joue le dimanche.'), fa1);
 insert into public.carnet_engagement_cles (membre_id, cle, fiche_id) values (ma, 'obj1', fa1);
 -- etat des sessions de test (bail fixe pour le test) et tours
 insert into public.nils_orch_etat (session_id, membre_id, tour_en_cours, jeton_tour, bail_jusqua) values
  ('s-e1-a-f1', ma, 9100010, 'e1e10000-0000-4000-8000-0000000000a1', timestamptz '2099-01-01'),
  ('s-e1-a-f2', ma, 9100011, 'e1e10000-0000-4000-8000-0000000000a2', timestamptz '2099-01-01'),
  ('s-e1-a-nofiche', ma, 9100012, 'e1e10000-0000-4000-8000-0000000000a0', timestamptz '2099-01-01'),
  ('s-e1-a-compte', ma, 9100013, 'e1e10000-0000-4000-8000-0000000000ac', timestamptz '2099-01-01'),
  ('s-e1-b-f1', mb, 9100014, 'e1e10000-0000-4000-8000-0000000000b1', timestamptz '2099-01-01'),
  ('s-e1-a-maj', ma, 9100015, 'e1e10000-0000-4000-8000-0000000000ae', timestamptz '2099-01-01'),
  ('s-e1-a-exp', ma, 9100016, 'e1e10000-0000-4000-8000-0000000000ee', timestamptz '2020-01-01'),
  ('s-e1-a-fini', ma, null, null, null),
  ('s-e1-mism', mb, 9100018, 'e1e10000-0000-4000-8000-000000000077', timestamptz '2099-01-01');
 insert into public.nils_orch_tours (id, session_id, membre_id, message, statut, jeton, fiche_id, reponse, cree_le, debut_le, fin_le) overriding system value values
  (9100001, 's-e1-a-f1', ma, 'Je veux passer sous 15 d''index d''ici l''automne.', 'termine', null, fa1, 'Compris.', now() - interval '6 days', now() - interval '6 days', now() - interval '6 days'),
  (9100002, 's-e1-a-f1', ma, 'Mon petit jeu autour du green est mon point faible.', 'termine', null, fa1, 'Compris.', now() - interval '5 days', now() - interval '5 days', now() - interval '5 days'),
  (9100003, 's-e1-a-f1', ma, 'Je repousse mon objectif à l''automne.', 'termine', null, fa1, 'Compris.', now() - interval '4 days', now() - interval '4 days', now() - interval '4 days'),
  (9100004, 's-e1-a-f1', ma, 'Je joue le samedi matin.', 'termine', null, fa1, 'Compris.', now() - interval '3 days', now() - interval '3 days', now() - interval '3 days'),
  (9100005, 's-e1-a-f1', ma, 'Je vais jouer demain.', 'termine', null, fa1, 'Bon jeu.', now() - interval '2 days', now() - interval '2 days', now() - interval '2 days'),
  (9100006, 's-e1-a-f1', ma, 'Merci.', 'termine', null, fa1, 'Avec plaisir.', now() - interval '1 days', now() - interval '1 days', now() - interval '1 days'),
  (9100010, 's-e1-a-f1', ma, '(tour courant E1-A-F1)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000a1', fa1, null, now(), now(), null),
  (9100011, 's-e1-a-f2', ma, '(tour courant E1-A-F2)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000a2', fa2, null, now(), now(), null),
  (9100012, 's-e1-a-nofiche', ma, '(tour courant E1-A sans fiche)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000a0', null, null, now(), now(), null),
  (9100013, 's-e1-a-compte', ma, '(tour courant E1-A fiche _compte)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000ac', '_compte', null, now(), now(), null),
  (9100014, 's-e1-b-f1', mb, '(tour courant E1-B-F1)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000b1', fb1, null, now(), now(), null),
  (9100015, 's-e1-a-maj', ma, '(tour E1 fiche en majuscules)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000ae', upper(fa1), null, now(), now(), null),
  (9100016, 's-e1-a-exp', ma, '(tour E1 bail expire)', 'en_cours', 'e1e10000-0000-4000-8000-0000000000ee', fa1, null, now(), now(), null),
  (9100017, 's-e1-a-fini', ma, '(tour E1 termine, jeton rejoue)', 'termine', 'e1e10000-0000-4000-8000-0000000000ff', fa1, 'Compris.', now(), now(), now()),
  (9100018, 's-e1-mism', ma, '(tour E1 membre different de la session)', 'en_cours', 'e1e10000-0000-4000-8000-000000000077', fa1, null, now(), now(), null);
 -- controles
 if current_user <> 'postgres' then raise exception 'ECHEC : role courant'; end if;
 select count(*) into v_n from public.carnet_joueur where membre_id like 'SYNTH-E1%'; if v_n <> 5 then raise exception 'ECHEC : % carnets (5 attendus)', v_n; end if;
 select count(*) into v_n from public.nils_orch_tours where membre_id like 'SYNTH-E1%'; if v_n <> 15 then raise exception 'ECHEC : % tours (15 attendus)', v_n; end if;
 select count(*) into v_n from public.nils_orch_etat where membre_id like 'SYNTH-E1%'; if v_n <> 9 then raise exception 'ECHEC : % sessions (9 attendues)', v_n; end if;
 if (select count(*) from public.carnet_oublis where membre_id like 'SYNTH-E1%') <> 1 or (select count(*) from public.carnet_engagement_cles where membre_id like 'SYNTH-E1%') <> 1 then raise exception 'ECHEC : oublis ou cles'; end if;
 if exists (select 1 from public.carnet_joueur c where c.membre_id = ma and c.fiche_id = fa1 and c.lignes::text like '%dimanche%') then raise exception 'ECHEC : la ligne oubliee est presente dans le carnet de A'; end if;
 if r2a is distinct from (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_joueur x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_oublis x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_engagement_cles x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_tours x where membre_id like 'SYNTH-MEM-R2%'),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_orch_etat x where membre_id like 'SYNTH-MEM-R2%'),''))) then raise exception 'ECHEC : donnees R2 ou R2G modifiees'; end if;
 if r2b is distinct from (select md5(coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_a_confirmer x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_registre x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_ordre_evenements x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.nils_tour_qualification x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_journal x),'')||coalesce((select string_agg(x::text,'|' order by x::text) from public.carnet_signaux x),''))) then raise exception 'ECHEC : registre, attentes, qualifications, journal ou signaux modifies'; end if;
 mem1 := (select coalesce(string_agg(roleid::regrole::text||':'||member::regrole::text||':'||grantor::regrole::text||':'||admin_option||inherit_option||set_option, ',' order by roleid::regrole::text, member::regrole::text, grantor::regrole::text),'-') from pg_auth_members);
 if mem0 is distinct from mem1 then raise exception 'ECHEC : appartenances modifiees'; end if;
 rol1 := (select string_agg(rolname||':'||rolcanlogin||rolsuper||rolbypassrls||rolinherit, ',' order by rolname) from pg_roles);
 if rol0 is distinct from rol1 then raise exception 'ECHEC : roles modifies'; end if;
 nsp1 := (select nspacl::text from pg_namespace where nspname='public');
 if nsp0 is distinct from nsp1 then raise exception 'ECHEC : droits du schema public'; end if;
 acl1 := (select md5(string_agg(c.relname||':'||pg_get_userbyid(c.relowner)||':'||coalesce(c.relacl::text,'')||':'||c.relrowsecurity||c.relforcerowsecurity, '|' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','v','m','S','p'));
 if acl0 is distinct from acl1 then raise exception 'ECHEC : ACL, proprietaires ou RLS'; end if;
 pol1 := (select coalesce(md5(string_agg(schemaname||'.'||tablename||'.'||policyname||cmd||roles::text||coalesce(qual,'')||coalesce(with_check,'')||permissive, '|' order by schemaname, tablename, policyname)),'-') from pg_policies);
 if pol0 is distinct from pol1 then raise exception 'ECHEC : policies modifiees'; end if;
 if v_test then raise exception 'TEST_ANNULE : 5 carnets, 1 oubli, 1 cle, 9 sessions et 15 tours SYNTH-E1 crees puis annules ; R2, R2G, registre, droits identiques'; end if;
end $q$;
$inner$;
begin
  if encode(sha256(convert_to(s,'UTF8')),'hex') <> 'b68dd07c6e24e6d9edba5a1aedcc861dde9d56e371b91bc678865a8b0fb57406' then
    raise exception 'STOP : empreinte du texte recu differente de celle du fichier valide';
  end if;
  execute s;
end
$outer$;
