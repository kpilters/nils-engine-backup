-- LOT 2b (C-9) — retrait de EXECUTE de mnemo_nuit_appel sur carnet_oublier(4 args). NON APPLIQUÉ.
-- Preuve d'usage : MEMORY E2C9_01 (aucun composant de nuit en service). Prérequis : scan W3 (Kris) + confirmation CORE absence d'appelant n8n/service_role.
revoke execute on function public.carnet_oublier(text,text,text[],bigint) from mnemo_nuit_appel;
