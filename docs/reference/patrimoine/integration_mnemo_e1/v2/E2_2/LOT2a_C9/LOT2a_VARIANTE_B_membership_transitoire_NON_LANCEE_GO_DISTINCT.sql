-- LOT 2a — VARIANTE B (changement transitoire d'appartenance de role). NON LANCEE, NON RATIFIEE : exige GO distinct de Kris + ratification SECURITY.
-- A jouer d'abord en transaction ANNULEE (rollback) avec preuve que pg_auth_members a le meme md5 avant/apres. Aucune membership permanente.
begin;
set local lock_timeout = '3s';
grant mnemo_carnet_proprietaire to postgres with set true;   -- transitoire, annule par le rollback (essai) ou par le revoke ci-dessous (application)
set local role mnemo_carnet_proprietaire;
revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;
reset role;
-- verification identique a l'application atomique, puis retrait de la membership ajoutee :
do $$ begin
  if has_function_privilege('mnemo_nuit','public.carnet_oublier(text,text,text[],bigint)','EXECUTE') then raise exception 'C-9 non applique'; end if;
end $$;
revoke mnemo_carnet_proprietaire from postgres;   -- l'etat d'origine (inherit=false,set=false,admin=true) est a RESTAURER explicitement : voir pg_auth_members avant/apres
-- ATTENTION : si postgres etait membre (admin=true) avant, ce revoke retire aussi cette appartenance : re-grant a l'identique requis (grant ... with inherit false, set false, admin true). A valider en essai annule.
commit;
