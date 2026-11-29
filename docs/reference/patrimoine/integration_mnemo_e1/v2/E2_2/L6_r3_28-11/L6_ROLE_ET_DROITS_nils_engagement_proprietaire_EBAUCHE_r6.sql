-- L6 r6 (28/11, réconciliation du verdict SECURITY v4 ; remplace r5, dont l'en-tête portait « r3 » : seule l'empreinte identifie la version) — RÔLE DÉDIÉ nils_engagement_proprietaire, DROITS, POLITIQUES RLS, PROPRIÉTÉ ET EXECUTE. ÉBAUCHE. NON APPLIQUÉE, NON ESSAYÉE, NON RATIFIÉE. Aucun CREATE ROLE n'a été lancé.
-- Origine : D3 (arbitrage de l'architecte + verdict SECURITY §7). Faits relevés en lecture seule le 28/11 qui changent la liste de droits du dossier d'origine :
--  (1) RLS ACTIVE sur nils_orch_tours, carnet_joueur, carnet_engagement_cles, carnet_journal (avec politiques par rôle) et sur nils_ordre_registre, nils_ordre_evenements, nils_tour_qualification, nils_comptes_supprimes (RLS active, ZÉRO politique : seul le propriétaire nils_ordre_proprietaire y accède). Un GRANT seul ne suffit donc pas : le rôle dédié a besoin de POLITIQUES.
--  (2) nils_ordre_appliquer est SECURITY INVOKER (propriétaire postgres) : elle s'exécute avec les droits du propriétaire de P3, qui doit donc voir et écrire le registre ; EXECUTE sur nils_ordre_appliquer est aujourd'hui accordé à postgres, service_role, nils_ordre_proprietaire : à ajouter pour le nouveau rôle.
--  (3) SELECT … FOR SHARE (P3) / FOR UPDATE (P1) exigent UPDATE sur au moins une colonne ET que la ligne passe la politique d'UPDATE (USING). Parade proposée pour le nouveau rôle : UPDATE (fiche_id) + politique UPDATE USING (true) WITH CHECK (false) : le rôle peut verrouiller, jamais modifier.
--  (4) La création d'un rôle par postgres (CREATEROLE, createrole_self_grant vide) ajoute une ligne de membership : postgres ADMIN vrai, INHERIT faux, SET faux, octroyant supabase_admin (même forme que mnemo_carnet_proprietaire). Changer le propriétaire d'une fonction exige SET sur le rôle cible : même mécanique transitoire que le lot 2a (variante B).
-- Effets prédits (CALCULÉS PAR SIMULATION EN LECTURE SEULE, INDICATIFS, NON ÉTABLIS) : memberships 45 -> 46 avec md5 fb4693869bf7defe7b1a7d52a4b36a42 (formule du relevé commun, simulée en ajoutant la ligne modèle ; la formule retrouve bien 5de1c4ea… sur l'état actuel) ; attributs de rôles md5 e36e5e41… -> ba278778bf5b91ed5dc2436d4f9c2bf9 (NOLOGIN, NOINHERIT, aucun attribut, connlimit -1) ; pg_policies 26 -> 26 + 15 (rôle) + 1 (P1) = 42 ; acl_tables, acl_fonctions, corps_fonctions changent avec les GRANT et les fonctions (valeurs à constater à l'essai annulé, non simulables sans exécuter). Le nouveau jeu de références deviendra celui du relevé commun après ce lot.
-- Séquence proposée : un lot propre avec essai annulé PUIS GO distinct, AVANT P1/P2/P3. Rien ici ne s'applique sans ratification SECURITY.

-- ===== A. P1 (propriétaire nils_ordre_proprietaire) : écrire fiche_id d'un tour en cours, une seule fois
grant update (fiche_id) on public.nils_orch_tours to nils_ordre_proprietaire;
create policy nils_orch_tours_portee_ordre on public.nils_orch_tours for update to nils_ordre_proprietaire using (true) with check (fiche_id is not null);
-- Limite connue : la politique ne distingue pas NULL -> valeur de valeur -> autre valeur ; la garde est dans le code de P1 (seule voie, fiche_id inscrite une seule fois) et dans la contrainte du lot 2e.

-- ===== B. Création du rôle (SECURITY n'accepte aucun droit hérité : NOINHERIT, aucune appartenance à un autre rôle)
create role nils_engagement_proprietaire nologin nosuperuser nocreatedb nocreaterole noinherit noreplication nobypassrls;
-- (postgres reçoit ADMIN sur ce rôle par le mécanisme CREATEROLE : voir fait (4).)

-- ===== C. Droits de table minimaux + politiques RLS (une politique par table et par opération nécessaire, au rôle seul)
-- C1. nils_orch_tours : lecture des colonnes utiles ; verrou FOR SHARE sans modification possible
grant select (id, membre_id, session_id, statut, fiche_id, masque_memoire) on public.nils_orch_tours to nils_engagement_proprietaire;
grant update (fiche_id) on public.nils_orch_tours to nils_engagement_proprietaire;
create policy nils_orch_tours_lecture_engagement on public.nils_orch_tours for select to nils_engagement_proprietaire using (true);
create policy nils_orch_tours_verrou_engagement on public.nils_orch_tours for update to nils_engagement_proprietaire using (true) with check (false);
-- C2. carnet_engagement_cles : lire et créer la clé (PAS de DELETE : l'oubli reste l'affaire de carnet_oublier)
grant select, insert on public.carnet_engagement_cles to nils_engagement_proprietaire;
create policy carnet_cles_lecture_engagement2 on public.carnet_engagement_cles for select to nils_engagement_proprietaire using (true);
create policy carnet_cles_insertion_engagement on public.carnet_engagement_cles for insert to nils_engagement_proprietaire with check (true);
-- C3. carnet_joueur : lecture, création de la ligne si absente, mise à jour des seules colonnes de l'engagement
grant select, insert on public.carnet_joueur to nils_engagement_proprietaire;
grant update (engagements, version, maj_le, maj_par) on public.carnet_joueur to nils_engagement_proprietaire;
create policy carnet_joueur_lecture_engagement2 on public.carnet_joueur for select to nils_engagement_proprietaire using (true);
create policy carnet_joueur_insertion_engagement on public.carnet_joueur for insert to nils_engagement_proprietaire with check (true);
create policy carnet_joueur_maj_engagement2 on public.carnet_joueur for update to nils_engagement_proprietaire using (true) with check (true);
-- C4. carnet_journal : écriture seule (la valeur n'est jamais lue) + séquence
grant insert on public.carnet_journal to nils_engagement_proprietaire;
grant usage on sequence public.carnet_journal_id_seq to nils_engagement_proprietaire;
create policy carnet_journal_ecriture_engagement2 on public.carnet_journal for insert to nils_engagement_proprietaire with check (true);
-- C5. registre d'ordre (écrit par nils_ordre_appliquer, SECURITY INVOKER) : tables dont le propriétaire est nils_ordre_proprietaire ; les GRANT sont donnés par le propriétaire (postgres en hérite)
grant select, insert, update on public.nils_ordre_registre to nils_engagement_proprietaire;
grant select, insert on public.nils_ordre_evenements to nils_engagement_proprietaire;
grant select on public.nils_tour_qualification to nils_engagement_proprietaire;
grant select on public.nils_comptes_supprimes to nils_engagement_proprietaire;
create policy nils_ordre_registre_engagement on public.nils_ordre_registre for select to nils_engagement_proprietaire using (true);
create policy nils_ordre_registre_engagement_ins on public.nils_ordre_registre for insert to nils_engagement_proprietaire with check (true);
create policy nils_ordre_registre_engagement_upd on public.nils_ordre_registre for update to nils_engagement_proprietaire using (true) with check (true);
create policy nils_ordre_evenements_engagement on public.nils_ordre_evenements for select to nils_engagement_proprietaire using (true);
create policy nils_ordre_evenements_engagement_ins on public.nils_ordre_evenements for insert to nils_engagement_proprietaire with check (true);
create policy nils_tour_qualification_engagement on public.nils_tour_qualification for select to nils_engagement_proprietaire using (true);
create policy nils_comptes_supprimes_engagement on public.nils_comptes_supprimes for select to nils_engagement_proprietaire using (true);
-- C6. fonctions appelées par P3
grant execute on function public.nils_ordre_appliquer(text,text,text,text,text,bigint,integer,text,text) to nils_engagement_proprietaire;

-- ===== D. Propriété et EXECUTE (APRÈS création de P1 et P3 par postgres)
-- Le changement de propriétaire exige SET sur le rôle cible : membership transitoire, retirée dans la même transaction (comme 2a variante B) ; INTERDIT : re-GRANT « à l'identique ».
--   grant nils_engagement_proprietaire to postgres with inherit false, set true, admin false;
--   alter function public.objectif_declarer(text,text,text,jsonb,text,bigint,integer) owner to nils_engagement_proprietaire;
--   revoke nils_engagement_proprietaire from postgres;
--   (attendu : memberships 46 / fb469386… indicatif ; une ligne transitoire de plus pendant la fenêtre : 47)
-- P1 : alter function public.nils_tour_inscrire_portee(text,bigint,text,text,text) owner to nils_ordre_proprietaire;   (postgres a SET sur ce rôle : relevé)
revoke all on function public.objectif_declarer(text,text,text,jsonb,text,bigint,integer) from public;
revoke all on function public.nils_tour_inscrire_portee(text,bigint,text,text,text) from public;
grant execute on function public.objectif_declarer(text,text,text,jsonb,text,bigint,integer) to service_role;
grant execute on function public.nils_tour_inscrire_portee(text,bigint,text,text,text) to service_role;
-- Vérifier ensuite : aucun EXECUTE pour anon, authenticated, mnemo_*, PUBLIC sur ces deux fonctions.

-- ===== E. RETOUR ARRIÈRE (ordre inverse, sous GO distinct)
--   drop function public.objectif_declarer(text,text,text,jsonb,text,bigint,integer);
--   drop function public.nils_tour_inscrire_portee(text,bigint,text,text,text);
--   drop policy ... (les 16 politiques ci-dessus) ; revoke des GRANT ci-dessus ;
--   drop owned by nils_engagement_proprietaire ; drop role nils_engagement_proprietaire ;
--   attendu après retour : memberships 45 / 5de1c4ea…, attributs de rôles e36e5e41…, pg_policies 26.

-- ===== F. r4 : droits propres à P5 objectif_oublier (arbitrage CORE 28/11 03:37). À appliquer avec la section C, avant D.
grant delete on public.carnet_engagement_cles to nils_engagement_proprietaire;
create policy carnet_cles_suppression_engagement on public.carnet_engagement_cles for delete to nils_engagement_proprietaire using (true);   -- 16e politique du rôle
-- P5 ne touche aucune autre table que P3 : mêmes droits sur carnet_joueur (update engagements/version/maj_le/maj_par), carnet_journal (insert), registre, évènements, qualification (select).
-- Propriété et EXECUTE de P5 (comme P3) : alter function public.objectif_oublier(text,text,text,text,bigint,integer) owner to nils_engagement_proprietaire;
--   revoke all on function public.objectif_oublier(text,text,text,text,bigint,integer) from public; grant execute on function public.objectif_oublier(text,text,text,text,bigint,integer) to service_role;
-- Retour arrière F : drop policy carnet_cles_suppression_engagement on public.carnet_engagement_cles; revoke delete on public.carnet_engagement_cles from nils_engagement_proprietaire;
-- Prédiction (SIMULÉE, indicative) : pg_policies 26 -> 43 (et non 42) ; fonctions 45 -> 48 (P1, P3, P5) ; empreintes de rôles/memberships à recalculer par SECURITY.

-- ===== G. r5 : P6 engagements_oublier_tout et P7 carnet_oublier convergée (arbitrage CORE 28/11 03:46). Aucun droit de table supplémentaire : P6 n'utilise que les droits déjà accordés (registre select/update via nils_ordre_appliquer, cles delete, carnet_joueur update, journal insert).
-- Propriété de P6 : nils_engagement_proprietaire ; revoke all from public ; EXECUTE : aucun rôle applicatif (appelée uniquement par P7).
--   alter function public.engagements_oublier_tout(text,text,bigint) owner to nils_engagement_proprietaire; revoke all on function public.engagements_oublier_tout(text,text,bigint) from public;
-- P7 (carnet_oublier) garde son propriétaire mnemo_carnet_proprietaire : celui-ci devrait donc recevoir EXECUTE sur P6 (grant execute on function public.engagements_oublier_tout(text,text,bigint) to mnemo_carnet_proprietaire) — appartenance et droits à arbitrer par SECURITY (D3 : aucun héritage entre rôles propriétaires).
-- Avenant à engagement_changer_statut (existante, owner nils_ordre_proprietaire, EXECUTE service_role) : à aligner dans un lot ultérieur (rang 1..999, maj_par = session_user, vérification explicite du tour via le registre déjà faite) ; non modifiée ici.


-- ===== H. r6 : droits propres aux corrections du verdict SECURITY v4 (C-P5-4, C-CV-1, C-RLS-1..3). NON APPLIQUÉ.
-- H1. 17e politique (C-P5-4, C-RLS-3) : neutralisation des empreintes de contenu des évènements 'fait' d'un objet oublié, colonne contenu_hash SEULE, vers NULL seulement. Aucun autre UPDATE sur nils_ordre_evenements.
grant update (contenu_hash) on public.nils_ordre_evenements to nils_engagement_proprietaire;
create policy nils_ordre_evenements_neutralisation on public.nils_ordre_evenements for update to nils_engagement_proprietaire using (nature = 'fait') with check (contenu_hash is null);
-- H2. P8 engagement_changer_statut (7 arguments) : autorité unique de statut (C-CV-1). Mêmes tables et droits que P3 (carnet_joueur update, journal insert, registre via nils_ordre_appliquer, qualification select) : aucun droit de plus.
--   alter function public.engagement_changer_statut(text,text,text,text,text,bigint,integer) owner to nils_engagement_proprietaire;
--   revoke all on function public.engagement_changer_statut(text,text,text,text,text,bigint,integer) from public; grant execute on function public.engagement_changer_statut(text,text,text,text,text,bigint,integer) to service_role;
-- La surcharge à 8 arguments (propriétaire nils_ordre_proprietaire, EXECUTE service_role, fusion de contenu, sans masque ni plage de rang) est à FERMER à service_role (revoke execute) par un lot ultérieur, après disponibilité effective de P8 : point N-1, non préparé ici.
-- H3. P6 engagements_oublier_tout : EXECUTE à service_role (route d'oubli total des engagements, frontière incluse, qualifiée) ; carnet_oublier(4) (P7, propriétaire mnemo_carnet_proprietaire) garde son appel à P6 : grant execute on function public.engagements_oublier_tout(text,text,bigint) to mnemo_carnet_proprietaire (à arbitrer par SECURITY, D3 : aucun héritage).
-- H4. Politique n° 2 (verrou) : acceptée par SECURITY seulement après VER-1 en essai annulé (C-RLS-1) ; références du relevé commun à ajouter : RLS activée sur les 8 tables, 0 politique TO PUBLIC. Toute politique d'UPDATE ajoutée sur nils_orch_tours rouvre la question (C-RLS-2).
-- H5. Recommandation SECURITY non bloquante (politique P1 : using (fiche_id is null)) : NON retenue en r6, car elle exige que P1 lise sans FOR UPDATE puis mette à jour avec « where fiche_id is null » ; à décider avec l'essai VER si SECURITY la maintient.
-- Prédiction (SIMULÉE, indicative) : pg_policies 26 -> 44 (16 politiques du rôle + P1 + politique H1) ; fonctions 45 -> 50 (P1, P3, P5, P6, P8 ; P2 et P7 remplacent des corps existants).
