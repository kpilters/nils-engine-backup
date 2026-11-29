-- LOT 2d-bis — neutralisation des réinitialisations s_memory.reinitialiser() et s_core.reinitialiser() (verdict SECURITY complément A §3, position 2). NON APPLIQUÉ.
-- Propriétaire (postgres), ACL (postgres seul), signature, langage et search_path inchangés (CREATE OR REPLACE les conserve). s_npe.reinitialiser() N'EST PAS TOUCHÉE (elle ne touche pas aux tours).
-- Prérequis : lot 2d appliqué ; DISPONIBILITE_EOS_RECETTE_v2 publiée ; déclarations écrites « aucun usage actif » de CORE, MEMORY, JEV, NPE et du responsable W3 ; essai annulé conforme ; ratification SECURITY ; GO distinct.
-- Empreintes attendues APRÈS : s_memory e363b022eb825beca95e0c14bb916a58 · s_core f4309b6429d5f2cd5422f63f9e80067f · s_npe inchangée 57c49e28723d9a24218bae362126e489. E1-13 'public' (acl_fonctions, corps_fonctions, contraintes) inchangés : ces fonctions sont hors schéma public.
begin;
set local lock_timeout = '3s';
create or replace function s_memory.reinitialiser()
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
begin
  raise exception 's_memory.reinitialiser() desactivee (lot 2d-bis)'
    using hint = 'Utiliser la procedure d''effacement legitime : LOT2d_procedure_effacement_legitime_compte.md';
end $function$;
create or replace function s_core.reinitialiser()
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
begin
  raise exception 's_core.reinitialiser() desactivee (lot 2d-bis)'
    using hint = 'Utiliser la procedure d''effacement legitime : LOT2d_procedure_effacement_legitime_compte.md';
end $function$;
commit;
