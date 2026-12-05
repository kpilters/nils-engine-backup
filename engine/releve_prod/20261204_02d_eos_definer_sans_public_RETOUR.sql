-- NILS — EOS Production : retour de 02d
-- RETOUR, NON APPLIQUÉ. Il rouvre PUBLIC : couper d’abord le rôle (alter role nils_engine nologin ; SRC-PROC §3).
-- Produit par engine\mise_en_service\build\generer_02d.js, à partir du CSV Q2 EOS (SHA-256 a78fe6b91bc3a58e4624b97df9a4fcf5cb35be0b2420a735d3dd2215315032bf).
-- Fonctions : 8 traitées ; 0 déclencheurs écartés ; 0 lignes « ecrit_probable » seules, NON traitées.
-- AJUSTÉ (REL-AN, D-489) par engine\releve_prod\build\ajuster_02d_appelants.js : accès nommés supplémentaires à
-- lab_dev, lab_eval_rw (EOS_APPELANTS.csv, SHA-256 98e035e428eab4a249317ab59b916e9373f422faf07c9c339b0d198e92ea1fe3).
-- Ils tenaient leur droit d'exécuter de PUBLIC. Que ces deux rôles appellent CES fonctions n'est PAS établi par le relevé.
-- JAMAIS ESSAYÉ SUR UNE BASE. À relire avant l'avis unique.
begin;
grant execute on function lab_eval.creer_unites_b(text[]) to public;
revoke execute on function lab_eval.creer_unites_b(text[]) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.d0_enregistrer(jsonb) to public;
revoke execute on function lab_eval.d0_enregistrer(jsonb) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.d0_prendre() to public;
revoke execute on function lab_eval.d0_prendre() from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.p4_enregistrer(jsonb) to public;
revoke execute on function lab_eval.p4_enregistrer(jsonb) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.p4_prendre(text) to public;
revoke execute on function lab_eval.p4_prendre(text) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.p4q_ecrire_entree(jsonb) to public;
revoke execute on function lab_eval.p4q_ecrire_entree(jsonb) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.p4q_enregistrer(jsonb) to public;
revoke execute on function lab_eval.p4q_enregistrer(jsonb) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
grant execute on function lab_eval.p4q_prendre(text) to public;
revoke execute on function lab_eval.p4q_prendre(text) from anon, authenticated, service_role, lab_dev, lab_eval_rw;   -- non nommé avant 02d
commit;
