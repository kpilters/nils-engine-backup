-- INT-ALIAS : lectures de controle (RECETTE SEULEMENT, LECTURE SEULE). Version 2 (INT-ALIAS2). NON QUALIFIE.
-- Etat au 04/12/2026 (RELEVE_RECETTE.md) : E0, E1, E2, E5, E6, F0 a F4 lues (version 1).
-- RESTENT AU PRODUCT OWNER, editeur SQL (role postgres) : F5, F8 (FanZone Recette), E4, E4b, E8 (EOS Recette).
-- E3, F6, F7, F9, F10 : au fil de la procedure (NOTICE.md). F11 : avant le retour.
-- Une requete a la fois (selectionner de "set transaction read only;" au point-virgule du select).
-- Les saisies <ALIAS>, <FICHE_ALIAS> se font dans l'editeur ; aucune n'est notee dans le depot.
-- Aucune ligne de joueur reel n'est affichee : catalogue, booleens et comptes bornes aux valeurs de l'alias.


-- ################################ EOS Recette ################################

-- E0. Base reconnue. Attendu : marqueur t, ia_tarifs t, kg_reglage t, lecture_contexte_absente t.
set transaction read only;
select to_regclass('public.nils_environnement_recette') is not null as marqueur,
       to_regclass('supervision.ia_tarifs') is not null as ia_tarifs,
       to_regclass('public.kg_reglage') is not null as kg_reglage,
       to_regclass('public.nils_lecture_contexte') is null as lecture_contexte_absente;

-- E1. Constate : ia_tarifs.fournisseur obligatoire sans defaut ; depuis de type date ; conducteur_comptes text[].
set transaction read only;
select a.attrelid::regclass::text as relation, a.attname, format_type(a.atttypid, a.atttypmod) as type,
       a.attnotnull as obligatoire, a.atthasdef as defaut, a.attidentity as identite, a.attgenerated as generee
  from pg_attribute a
 where a.attrelid in (to_regclass('public.kg_reglage'), to_regclass('supervision.ia_tarifs')) and a.attnum > 0 and not a.attisdropped
 order by 1, a.attnum;

-- E2. Constate : kg_reglage porte quatre contraintes (dont deux exclusions) et un declencheur actif ;
-- ia_tarifs : cle primaire sur motif seule. La definition d'une exclusion contient un identifiant : ne pas la recopier.
set transaction read only;
select 'contrainte' as nature, conrelid::regclass::text as relation, conname as nom, pg_get_constraintdef(oid) as detail
  from pg_constraint where conrelid in (to_regclass('public.kg_reglage'), to_regclass('supervision.ia_tarifs'))
union all
select 'declencheur', tgrelid::regclass::text, tgname, tgenabled::text
  from pg_trigger where tgrelid in (to_regclass('public.kg_reglage'), to_regclass('supervision.ia_tarifs')) and not tgisinternal
 order by 1, 2, 3;

-- E3. Alias libre (avant l'aller). Attendu : lignes_reglage 1 ; admis f ; compte_de_banc f ; huit_deja_pris f.
set transaction read only;
select (select count(*) from public.kg_reglage where id) as lignes_reglage,
       (select cardinality(conducteur_comptes) from public.kg_reglage where id limit 1) as comptes_admis,
       (select '<ALIAS>' = any(conducteur_comptes::text[]) from public.kg_reglage where id limit 1) as admis,
       exists (select 1 from supervision.comptes_test c where lower(c.user_id::text) = '<ALIAS>') as compte_de_banc,
       exists (select 1 from public.kg_reglage r, unnest(r.conducteur_comptes::text[]) x where left(lower(x), 8) = left('<ALIAS>', 8) and lower(x) <> '<ALIAS>')
         or exists (select 1 from supervision.comptes_test c where left(lower(c.user_id::text), 8) = left('<ALIAS>', 8) and lower(c.user_id::text) <> '<ALIAS>') as huit_deja_pris;

-- E4. RESTE AU PRODUCT OWNER. Tarif (fiche de saisie 7.0). Une ligne declaree presente par D-088 (30/11) ;
-- non concluant au role de lecture (aucune politique pour lui). Noter aussi fournisseur.
-- Apres l'aller : une ligne ; entree et sortie > 0 ; cache_lecture >= 0 ; cache_ecriture > 0.
set transaction read only;
select motif, fournisseur, entree, sortie, cache_lecture, cache_ecriture, depuis,
       count(*) over () as lignes_au_motif_exact
  from supervision.ia_tarifs where motif = 'gpt-6.2-sol' order by depuis desc nulls last limit 1;

-- E4b. RESTE AU PRODUCT OWNER, utile si E4 ne rend aucune ligne : ecriture exacte des valeurs de fournisseur
-- deja employees. <FOURNISSEUR> = celle des modeles du meme fournisseur. Aucune ne convient : arret.
set transaction read only;
select fournisseur, count(*) as lignes, string_agg(motif, ', ' order by motif) as motifs
  from supervision.ia_tarifs group by fournisseur order by fournisseur;

-- E5. A CONSTATER (V-1, ENG-04 v2 AC-8) : droits du role n8n de recette sur ce que lisent le conducteur et l'entree.
set transaction read only;
select r.rolname,
       has_column_privilege(r.rolname, 'public.kg_reglage', 'conducteur_comptes', 'select') as lit_liste,
       has_table_privilege(r.rolname, 'supervision.ia_tarifs', 'select') as lit_tarifs
  from pg_roles r where r.rolname = 'n8n_recette_eos';

-- E6. A CONSTATER : politiques RLS des deux tables (une lecture n8n sans politique rend zero ligne).
set transaction read only;
select schemaname, tablename, policyname, roles, cmd from pg_policies
 where (schemaname, tablename) in (('public', 'kg_reglage'), ('supervision', 'ia_tarifs')) order by 1, 2, 3;

-- E7. Apres l'aller (fiche de saisie 7.0). Attendu : admis t.
set transaction read only;
select '<ALIAS>' = any(conducteur_comptes::text[]) as admis from public.kg_reglage where id limit 1;

-- E8. RESTE AU PRODUCT OWNER, AVANT le bloc B : declencheur de controle des comptes et sa fonction.
-- Lire a l'ecran ; ne rien verser au depot (la definition peut porter un identifiant de compte).
-- Verifier : evenements et moment ; un compte ajoute a conducteur_comptes est-il refuse, et sur quel critere
-- (par exemple inscription exigee dans une autre liste) ; la fonction change-t-elle une autre colonne
-- (maj_le, maj_par) ou la liste ; ecrit-elle ailleurs ou appelle-t-elle l'exterieur ; effet au retrait.
set transaction read only;
select pg_get_triggerdef(g.oid) as declencheur, pg_get_functiondef(g.tgfoid) as fonction
  from pg_trigger g
 where g.tgrelid = to_regclass('public.kg_reglage') and g.tgname = 'kg_reglage_p1_comptes_controle';


-- ################################ FanZone Recette ################################

-- F0. Base reconnue. Attendu : cinq t.
set transaction read only;
select to_regclass('public.nils_environnement_recette') is not null as marqueur,
       to_regclass('resultats.joueurs') is not null as joueurs,
       to_regclass('public.fanzone_user_linked_players') is not null as rattachements,
       to_regclass('public.profiles') is not null as profils,
       to_regclass('public.nils_lecture_contexte') is not null as lecture_contexte;

-- F1. Fonction lue par le conducteur. Attendu : une ligne ; rendu json ou jsonb ; definer t ; n8n_execute t.
set transaction read only;
select pg_get_function_identity_arguments(p.oid) as arguments, pg_get_function_result(p.oid) as rendu, p.prosecdef as definer,
       pg_get_userbyid(p.proowner) as proprietaire,
       (select has_function_privilege(r.oid, p.oid, 'execute') from pg_roles r where r.rolname = 'n8n_recette_fz') as n8n_execute
  from pg_proc p where p.oid = to_regprocedure('public._nils_fiche_active_compte(uuid)');

-- F2. Constate (jointures par slug ou licence, joueur_id et est_moi, pas de filtre ecartant la fiche synthetique).
-- Corps en recette (il differe de la production, ENG-04 v2 G-F6). Lire a l'ecran, ne pas verser au depot.
-- Verifier : conditions de jointure (slug, licence), cles joueur_id et est_moi, tout filtre supplementaire.
set transaction read only;
select pg_get_functiondef(to_regprocedure('public._nils_fiche_active_compte(uuid)'));

-- F3. Constate : pas de colonne verification sur le rattachement ; colonnes obligatoires sans defaut couvertes
-- par la version 2. A rejouer seulement si la structure a pu changer.
set transaction read only;
select a.attrelid::regclass::text as relation, a.attname, format_type(a.atttypid, a.atttypmod) as type,
       a.attnotnull as obligatoire, a.atthasdef as defaut, a.attidentity as identite, a.attgenerated as generee
  from pg_attribute a
 where a.attrelid in (to_regclass('resultats.joueurs'), to_regclass('public.profiles'), to_regclass('public.fanzone_user_linked_players'))
   and a.attnum > 0 and not a.attisdropped
 order by 1, a.attnum;

-- F4. Constate : cles primaires de profiles et resultats.joueurs seulement ; aucune cascade depuis auth.users.
set transaction read only;
select conrelid::regclass::text as relation, conname, pg_get_constraintdef(oid) as detail
  from pg_constraint
 where conrelid in (to_regclass('resultats.joueurs'), to_regclass('public.profiles'), to_regclass('public.fanzone_user_linked_players'))
 order by 1, 2;

-- F5. RESTE AU PRODUCT OWNER, AVANT de creer le compte : declencheurs sur auth.users et sur les trois tables
-- (creation automatique de profil, envoi, recopie ailleurs).
-- Le schema auth est necessaire : c'est la creation du compte a la console qui ecrit dans auth.users, donc ses
-- declencheurs disent ce que ce geste provoque. Le role de lecture de l'equipe n'a pas acces a ce schema
-- (refus du 04/12) ; le role postgres de l'editeur SQL l'a. A lancer telle quelle, une seule fois.
set transaction read only;
select t.tgrelid::regclass::text as relation, t.tgname, t.tgenabled, t.tgfoid::regproc::text as fonction
  from pg_trigger t
 where t.tgrelid in (to_regclass('auth.users'), to_regclass('resultats.joueurs'), to_regclass('public.profiles'), to_regclass('public.fanzone_user_linked_players'))
   and not t.tgisinternal
 order by 1, 2;

-- F5b. Seulement si F5 rend au moins une ligne : corps des fonctions de ces declencheurs.
-- Lire a l'ecran ; ne rien verser au depot.
set transaction read only;
select t.tgrelid::regclass::text as relation, t.tgname, pg_get_triggerdef(t.oid) as declencheur, pg_get_functiondef(t.tgfoid) as fonction
  from pg_trigger t
 where t.tgrelid in (to_regclass('auth.users'), to_regclass('resultats.joueurs'), to_regclass('public.profiles'), to_regclass('public.fanzone_user_linked_players'))
   and not t.tgisinternal
 order by 1, 2;

-- F6. Compte alias, apres sa creation et avant le bloc A. Attendu : compte_synthetique 1 ; rattachements 0 ; profil_deja_lie 0.
-- profil_present : 0 annonce PROFIL_CREE, 1 annonce PROFIL_COMPLETE.
set transaction read only;
select (select count(*) from auth.users u where u.id = '<ALIAS>'::uuid and lower(u.email) like 'synth-alias-%@%.invalid') as compte_synthetique,
       (select count(*) from public.profiles p where p.id = '<ALIAS>'::uuid) as profil_present,
       (select count(*) from public.profiles p where p.id = '<ALIAS>'::uuid
          and (p.linked_player_slug is not null or p.linked_player_licence is not null or p.linked_player_name is not null)) as profil_deja_lie,
       (select count(*) from public.fanzone_user_linked_players l where l.user_id = '<ALIAS>'::uuid) as rattachements;

-- F7. Valeurs inventees. Avant le bloc A : 0, 0, 0. Apres le bloc A : 1, 1, 1. Apres le retour R-A : 0, 0, 0.
set transaction read only;
select (select count(*) from resultats.joueurs j where j.id = '<FICHE_ALIAS>'::uuid or j.licence = 'SYNTH-ALIAS-01' or j.nom = 'SYNTH-ALIAS') as fiches,
       (select count(*) from public.fanzone_user_linked_players l where l.player_licence = 'SYNTH-ALIAS-01' or l.player_slug = 'synth-alias-pilote') as rattachements,
       (select count(*) from public.profiles p where p.linked_player_licence = 'SYNTH-ALIAS-01' or p.linked_player_slug = 'synth-alias-pilote') as profils;

-- F8. RESTE AU PRODUCT OWNER : tables qui referencent resultats.joueurs et leur effet a la suppression.
set transaction read only;
select conrelid::regclass::text as relation, conname, pg_get_constraintdef(oid) as detail
  from pg_constraint where contype = 'f' and confrelid = to_regclass('resultats.joueurs') order by 1, 2;

-- F9. Apres le bloc A (fiche de saisie 7.0). Attendu : non nul ; meme_fiche t ; est_moi true.
set transaction read only;
select f is not null as non_nul, lower(f ->> 'joueur_id') = '<FICHE_ALIAS>' as meme_fiche, f ->> 'est_moi' as est_moi
  from (select (public._nils_fiche_active_compte('<ALIAS>'::uuid))::jsonb as f) x;

-- F10. Apres le retour R-A puis la suppression du compte a la console. Attendu : rattachements 0 ; profils 0 si
-- <PROFIL_CREE> = 'oui'. Avec 'non', un profil sans lien peut subsister (aucune cascade) : le signaler.
set transaction read only;
select (select count(*) from public.profiles p where p.id = '<ALIAS>'::uuid) as profils,
       (select count(*) from public.fanzone_user_linked_players l where l.user_id = '<ALIAS>'::uuid) as rattachements;

-- F11. Avant le retour R-A : tables qui referencent public.profiles par cle etrangere et leur effet a la suppression.
set transaction read only;
select conrelid::regclass::text as relation, conname, pg_get_constraintdef(oid) as detail
  from pg_constraint where contype = 'f' and confrelid = to_regclass('public.profiles') order by 1, 2;
