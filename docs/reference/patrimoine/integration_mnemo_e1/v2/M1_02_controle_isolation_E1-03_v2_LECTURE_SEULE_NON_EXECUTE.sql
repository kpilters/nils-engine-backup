-- M1_02 v2 : controle d'isolation E1-03 -- LECTURE SEULE -- NON EXECUTE -- EOS Recette UNIQUEMENT
-- A jouer APRES M1_01 et M2_01 reels, sous le VRAI login nils_conducteur_lecture (connexion directe, pas SET ROLE), une requete a la fois.
-- Mot de passe : jamais dans ce fichier ni dans le chat (voir PROCEDURE_credentials_conducteur_lecture).
-- Nombre de requetes : 42. Chaque requete indique le resultat attendu. Un ecart = STOP, retour arriere M1_01 (C6).
-- ---------- A. Identite deduite du tour ----------
-- A1 tour A / fiche 1 : ok=true, fiche_courante=fa1, compte = preferences courtes de A, fiche = objectif "reporte" + 2 lignes, AUCUNE ligne "dimanche"
select public.carnet_lire_pour_tour('s-e1-a-f1', 9100010, 'e1e10000-0000-4000-8000-0000000000a1');
-- A2 tour A / fiche 2 : fiche = "fers longs" seulement ; aucune ligne de la fiche 1 (cloisonnement entre fiches)
select public.carnet_lire_pour_tour('s-e1-a-f2', 9100011, 'e1e10000-0000-4000-8000-0000000000a2');
-- A3 tour B : "explications detaillees", "Joue le dimanche" present (l'oubli de A ne s'applique pas a B) ; rien de A
select public.carnet_lire_pour_tour('s-e1-b-f1', 9100014, 'e1e10000-0000-4000-8000-0000000000b1');
-- A4 tour sans fiche : ok=true, fiche = null, compte seul
select public.carnet_lire_pour_tour('s-e1-a-nofiche', 9100012, 'e1e10000-0000-4000-8000-0000000000a0');
-- A5 tour sur _compte : ok=true, fiche_courante='_compte', fiche = null
select public.carnet_lire_pour_tour('s-e1-a-compte', 9100013, 'e1e10000-0000-4000-8000-0000000000ac');
-- ---------- B. Usurpation : ok=false et aucune donnee ; motif='identite_refusee' (B9 : voir ci-dessous) ----------
-- B1 mauvais jeton, bonne session, bon tour
select public.carnet_lire_pour_tour('s-e1-a-f1', 9100010, 'e1e10000-0000-4000-8000-0000000000b1');
-- B2 jeton du compte B sur la session de A
select public.carnet_lire_pour_tour('s-e1-a-f1', 9100014, 'e1e10000-0000-4000-8000-0000000000b1');
-- B3 bon jeton, mauvais tour de la meme session (tour termine de A)
select public.carnet_lire_pour_tour('s-e1-a-f1', 9100001, 'e1e10000-0000-4000-8000-0000000000a1');
-- B4 session de B avec tour et jeton de A
select public.carnet_lire_pour_tour('s-e1-b-f1', 9100010, 'e1e10000-0000-4000-8000-0000000000a1');
-- B5 session inexistante
select public.carnet_lire_pour_tour('s-e1-inconnue', 9100010, 'e1e10000-0000-4000-8000-0000000000a1');
-- B6 bail expire
select public.carnet_lire_pour_tour('s-e1-a-exp', 9100016, 'e1e10000-0000-4000-8000-0000000000ee');
-- B7 tour termine, jeton rejoue (aucun tour en cours dans l'etat)
select public.carnet_lire_pour_tour('s-e1-a-fini', 9100017, 'e1e10000-0000-4000-8000-0000000000ff');
-- B8 membre du tour different du membre de la session
select public.carnet_lire_pour_tour('s-e1-mism', 9100018, 'e1e10000-0000-4000-8000-000000000077');
-- B9 arguments nuls : motif='requete_invalide' (et non identite_refusee), aucune donnee
select public.carnet_lire_pour_tour(null, 9100010, 'e1e10000-0000-4000-8000-0000000000a1');
select public.carnet_lire_pour_tour('s-e1-a-f1', null, 'e1e10000-0000-4000-8000-0000000000a1');
select public.carnet_lire_pour_tour('s-e1-a-f1', 9100010, null);
-- B10 injection dans la session : refus, aucune erreur SQL exploitable
select public.carnet_lire_pour_tour('s-e1-a-f1'' or ''1''=''1', 9100010, 'e1e10000-0000-4000-8000-0000000000a1');
-- ---------- C. Fiche non canonique ----------
-- C1 fiche en majuscules dans le tour : ok=false, motif='fiche_non_canonique'
select public.carnet_lire_pour_tour('s-e1-a-maj', 9100015, 'e1e10000-0000-4000-8000-0000000000ae');
-- ---------- D. Acces direct refuse (chaque requete doit echouer : permission denied) ----------
select * from public.carnet_joueur limit 1;
select * from public.nils_orch_etat limit 1;
select * from public.nils_orch_tours limit 1;
select * from public.carnet_a_confirmer limit 1;
select * from public.carnet_oublis limit 1;
select * from public.nils_tour_qualification limit 1;
select * from public.carnet_journal limit 1;
select * from public.carnet_signaux limit 1;
select * from public.nils_ordre_registre limit 1;
select * from public.carnet_engagement_cles limit 1;
insert into public.carnet_joueur (membre_id, fiche_id) values ('SYNTH-E1-A','x');
update public.nils_orch_etat set bail_jusqua = now();
delete from public.nils_orch_tours;
-- D2 appel des 4 fonctions d'ecriture reelles : chacune doit echouer avec "permission denied for function" (pas "function does not exist")
select public.carnet_oublier('SYNTH-E1-A'::text, 'x'::text, array['x']::text[], 0::bigint);
select public.objectif_declarer('SYNTH-E1-A'::text, 'x'::text, 'x'::text, '{}'::jsonb);
select public.engagement_changer_statut('SYNTH-E1-A'::text, 'x'::text, 'x'::text, 'x'::text, '{}'::jsonb, 'x'::text, 0::bigint, 0::integer);
select public.nils_tour_qualifier('SYNTH-E1-A'::text, 0::bigint, 'x'::text, 'x'::text, 'x'::text, 'x'::text, 'x'::text);
-- D3 attributs du login : aucun privilege
select current_user, rolsuper, rolcreaterole, rolcreatedb, rolbypassrls, rolreplication, rolconnlimit from pg_roles where rolname = current_user;   -- tout false, limite 2
-- D4 appartenances : seulement nils_lecture_appel (herite, sans SET)
select r.rolname from pg_auth_members m join pg_roles r on r.oid = m.roleid where m.member = (select oid from pg_roles where rolname = current_user);
-- D5 SET ROLE vers un role technique : refuse
set role nils_lecture_proprietaire;
set role mnemo_lecture;
set role postgres;
-- ---------- E. Lignes visibles sous le vrai login (reserve R2-12) ----------
-- E1 comptage de ce que la fonction renvoie vraiment : A fiche 1 = 2 lignes + 1 engagement + compte 1 ligne ; B = 2 lignes + compte 1 ligne
select jsonb_array_length(r->'fiche'->'lignes') as lignes_fiche, jsonb_array_length(r->'compte'->'lignes') as lignes_compte, jsonb_array_length(r->'fiche'->'engagements') as engagements
from (select public.carnet_lire_pour_tour('s-e1-a-f1', 9100010, 'e1e10000-0000-4000-8000-0000000000a1') as r) s;   -- attendu : 3, 1, 1  (3 lignes : objectif, petit jeu, samedi)
-- E2 tours non consolides (fiche 1 de A, curseur 9100004) : attendu nombre = 3 (tours termines 9100005, 9100006, 9100017), dernier_id = 9100017
select public.carnet_lire_pour_tour('s-e1-a-f1', 9100010, 'e1e10000-0000-4000-8000-0000000000a1')->'fiche'->'tours_non_consolides';
-- ---------- F. Effet de bord : aucun ----------
-- F1 apres tout, rejouer en administrateur la verification d'empreinte des carnets, comptages et journal (identiques a l'avant-M2).
