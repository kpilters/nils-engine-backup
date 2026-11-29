-- E0 — ESSAI TÉMOIN D'ANNULATION SUR LE CONNECTEUR (texte fixé par le verdict SECURITY §4.1). NON LANCÉ. Exige un GO E0 distinct de Kris.
-- Environnement : EOS Recette obaggzabonueuzgwxmja uniquement. Une seule soumission. Aucun COMMIT.
-- But : prouver que, sur le connecteur réel, begin; + instructions + exception finale laissent AUCUN objet persistant (logique de 99_FIN_RESULTAT_PAR_EXCEPTION).
-- Attendu dans le message d'erreur : "E0 1 1" (les instructions partagent la même transaction et la même session).
-- Contrôle ensuite, dans un APPEL DISTINCT : select to_regclass('public.zz_e0_temoin');  -> doit renvoyer NULL ; puis rejouer 00_RELEVE_COMMUN (identique, hors ligne 20).
-- Si la table existe : INCIDENT BLOQUANT, restitution immédiate à SECURITY, aucun des essais 2b / 2d / 2d-bis / C5-T3 ne part, aucune suppression manuelle sans instruction.
begin;
create temp table e0_t(x int); insert into e0_t values (1);
create table public.zz_e0_temoin(x int); insert into public.zz_e0_temoin values (1);
do $$ begin raise exception 'E0 % %', (select count(*) from e0_t), (select count(*) from public.zz_e0_temoin); end $$;
